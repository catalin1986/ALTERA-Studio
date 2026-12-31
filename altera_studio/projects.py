from . import routes, ROOT, web, asyncio, uuid, json, valid
import subprocess, shutil, tempfile
from pathlib import Path
DATA=ROOT.parent/'Projects'
DATA.mkdir(exist_ok=True)
lock=asyncio.Lock()

def project(req):
    uid=req.match_info['uid']
    if not valid(uid) or not (ROOT/(uid+'.json')).is_file():raise web.HTTPNotFound()
    return DATA/(uid+'.json')

from pathlib import Path
import json,uuid,re
COMMERCIAL_FIELDS=('brand', 'category', 'variant', 'color', 'material', 'dimensions', 'features', 'seller', 'source', 'market', 'price', 'currency', 'offer', 'checked', 'link', 'affiliate', 'commission', 'audience', 'language', 'benefit', 'approved', 'avoid', 'cta', 'proof')
CAT=ROOT.parent/'Products'/'catalog.json'

def initialize_catalog():
    CAT.parent.mkdir(exist_ok=True)
    try:
        with CAT.open("x", encoding="utf8") as f:
            json.dump({"rev": 0, "items": []}, f)
    except FileExistsError:
        pass

initialize_catalog()

def read_json(p):
    return json.loads(p.read_text(encoding='utf-8-sig'))

def write_json(p,value):
    tmp=p.with_suffix('.tmp')
    tmp.write_text(json.dumps(value,ensure_ascii=False,indent=2),encoding='utf8')
    tmp.replace(p)

def merged_project(p):
    doc=read_json(p) if p.exists() else {'rev':0}
    cat=read_json(CAT)
    assets=doc.get('assets',[])
    angles={x.get('productId',x['key']):x['key'] for x in assets if x.get('group')==9}
    angles.update(doc.get('productAngles',{}))
    shared=[]
    for item in cat['items']:
        pid=item['productId']
        key=angles.get(pid,item['key'])
        if key not in [v['key'] for v in item['views']]:key=item['key']
        shared.append(dict(item,key=key))
    doc['assets']=shared+[x for x in assets if x.get('group')!=9]
    doc['catalogRev']=cat['rev']
    doc.pop('productAngles',None)
    return doc

@routes.get('/altera/project/{uid}')
async def read_project(req):
    return web.json_response(merged_project(project(req)),headers={'Cache-Control':'no-store'})

@routes.post('/altera/project/{uid}')
async def save_project(req):
    p=project(req)
    obj=await req.json()
    if not isinstance(obj,dict) or not isinstance(obj.get('assets'),list):raise web.HTTPBadRequest()
    rev=read_json(p)['rev'] if p.exists() else 0
    cat=read_json(CAT)
    if obj.get('rev')!=rev or obj.get('catalogRev')!=cat['rev']:
        return web.Response(status=409,text='Versiune schimbată. Reîncarcă profilul.')
    old={x['productId']:x for x in cat['items']}
    local=[]; items=[]; angles={}; seen=set(); skus=set()
    for x in obj['assets']:
        if not isinstance(x,dict):raise web.HTTPBadRequest()
        if x.get('group')!=9:
            local.append(x)
            continue
        pid=x.get('productId')
        if not valid(pid) or pid in angles:raise web.HTTPBadRequest(text='ID produs invalid sau duplicat.')
        sku=str(x.get('sku','')).strip().casefold()
        if sku and sku in skus:raise web.HTTPBadRequest(text='SKU duplicat.')
        skus.add(sku)
        if not isinstance(x.get('views'),list):raise web.HTTPBadRequest()
        keys=[v.get('key') for v in x['views'] if isinstance(v,dict)]
        if x.get('key') not in keys or any(not valid(k) or k in seen or not (ROOT/(k+'.png')).is_file() for k in keys):
            raise web.HTTPBadRequest(text='Imagine de produs lipsă sau duplicată.')
        seen.update(keys)
        angles[pid]=x['key']
        if 'commercial' in x:
            spec=x['commercial']
            if not isinstance(spec,dict) or any(k not in COMMERCIAL_FIELDS or not isinstance(val,str) or len(val)>2800 for k,val in spec.items()):
                raise web.HTTPBadRequest(text='Fișa comercială este invalidă.')
            for k in ('affiliate','link'):
                if spec.get(k) and not spec[k].startswith('https://'):
                    raise web.HTTPBadRequest(text='Folosește linkuri HTTPS.')
            price=spec.get('price','').strip().replace(',','.')
            if price and not re.fullmatch(r'[0-9]{1,9}(?:[.][0-9]{1,2})?',price):
                raise web.HTTPBadRequest(text='Preț invalid.')
            if price:x['price']=float(price)
            for k in ('currency','source','seller','market'):
                if k in spec:x[k]=spec[k]
        if pid in old:
            if x['views']!=old[pid]['views']:raise web.HTTPConflict(text='Referințele au fost modificate.')
            item=dict(old[pid])
            for k in ('name','info','kind','sku','commercial','price','currency','source','seller','market'):
                if k in x:item[k]=x[k]
        else:
            item=dict(x,key=keys[0])
        if 'commercial' in x and not price:item.pop('price',None)
        items.append(item)
    if not old.keys()<=angles.keys():raise web.HTTPConflict(text='Produsele comune nu pot fi șterse prin salvarea profilului.')
    obj.pop('catalogRev')
    obj.update(rev=rev+1,assets=local,productAngles=angles)
    if len(json.dumps(obj))>4000000:raise web.HTTPBadRequest()
    changed=items!=cat['items']
    if changed:write_json(CAT,dict(cat,items=items,rev=cat['rev']+1))
    try:write_json(p,obj)
    except Exception:
        if changed:write_json(CAT,cat)
        raise
    return web.json_response({'rev':rev+1,'catalogRev':cat['rev']+int(changed)})


@routes.post('/altera/media/{kind}')
async def media(req):
    ext=req.match_info['kind']
    if ext not in ('mp4','wav','mp3','m4a'):raise web.HTTPBadRequest()
    path=DATA/(uuid.uuid4().hex+'.'+ext)
    with path.open('wb') as out:
        async for part in req.content.iter_chunked(262144):
            out.write(part)
            if out.tell()>500000000:break
    if path.stat().st_size>500000000:
        path.unlink()
        return web.Response(status=413,text='Maximum 500 MB.')
    return web.json_response({'file':path.name})

def media_path(name):
    stem,_,ext=name.partition('.')
    if not valid(stem) or ext not in ('mp4','mp3','wav','m4a') or not (DATA/name).is_file():raise web.HTTPNotFound()
    return DATA/name

@routes.get('/altera/file/{name}')
async def file(req):
    return web.FileResponse(media_path(req.match_info['name']))

def movie(data):
    ff=shutil.which('ffmpeg')
    if not ff:raise ValueError('FFmpeg indisponibil')
    w,h={'9:16':(720,1280),'16:9':(1280,720),'1:1':(960,960)}[data['format']]
    shots=data['shots']
    if not 1<=len(shots)<=40:raise ValueError('Selectează între 1 și 40 de scene.')
    def run(*args):
        subprocess.run([ff,'-nostdin','-v','error','-y',*map(str,args)],check=True,timeout=240,creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0),capture_output=True)
    with tempfile.TemporaryDirectory(dir=DATA) as td:
        tmp=Path(td)
        native=not data.get('audio') and any(v.get('key','').endswith('.mp4') for v in shots)
        import wave
        for i,s in enumerate(shots):
            dur=float(s['seconds'])
            if not 1<=dur<=30:raise ValueError('Durata trebuie să fie între 1 și 30 secunde.')
            k=s['key']
            if valid(k) and (ROOT/(k+'.png')).exists():
                src=['-loop','1','-framerate','24','-i',ROOT/(k+'.png')]
            elif k.endswith('.mp4'):
                src=['-f','mov','-enable_drefs','0','-i',media_path(k)]
            else:raise ValueError('Lipsește materialul pentru o scenă.')
            if native:
                # Match each PCM segment to its exact 24 fps video duration.
                samples=round(dur*24)*2000
                audio_path=tmp/f'{i}.wav'
                real=False
                if k.endswith('.mp4'):
                    import av
                    with av.open(str(media_path(k)),format='mov',options={'enable_drefs':'0'}) as container:
                        real=bool(container.streams.audio)
                inp=src if real else ['-f','lavfi','-i','anullsrc=r=48000:cl=stereo']
                run(*inp,'-map','0:a:0','-af',f'aresample=48000,apad,atrim=end_sample={samples}','-ac','2','-c:a','pcm_s16le',audio_path)
            scale=f'scale={w}:{h}:force_original_aspect_ratio=decrease,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2:color=0x141418'
            if s.get('crop'):scale=f'scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h}'
            run(*src,'-vf',scale+',setsar=1,fps=24,tpad=stop_mode=clone:stop_duration=30,format=yuv420p','-t',dur,'-an','-c:v','libx264','-preset','veryfast','-crf',18,tmp/f'{i}.mp4')
        (tmp/'list.txt').write_text(''.join(f'file {i}.mp4\n' for i in range(len(shots))),'ascii')
        args=['-f','concat','-safe','1','-i',tmp/'list.txt']
        if native:
            combined=tmp/'native.wav'
            with wave.open(str(combined),'wb') as out_audio:
                out_audio.setparams((2,2,48000,0,'NONE','not compressed'))
                for i in range(len(shots)):
                    with wave.open(str(tmp/f'{i}.wav'),'rb') as segment:
                        out_audio.writeframes(segment.readframes(segment.getnframes()))
            args+=['-i',combined,'-map','0:v:0','-map','1:a:0','-c:a','aac','-b:a','192k']
        audio=data.get('audio')
        if audio:
            a=media_path(audio)
            args+=['-f',{'.wav':'wav','.mp3':'mp3','.m4a':'mov'}[a.suffix],'-i',a,'-map','0:v:0','-map','1:a:0','-af','apad','-shortest','-c:a','aac']
        out=DATA/(uuid.uuid4().hex+'.mp4')
        run(*args,'-c:v','copy','-movflags','+faststart',tmp/'out.mp4')
        (tmp/'out.mp4').replace(out)
        return out.name

@routes.post('/altera/render/{uid}')
async def render(req):
    project(req)
    data=await req.json()
    async with lock:
        try:return web.json_response({'file':await asyncio.to_thread(movie,data)})
        except ValueError as ex:return web.Response(status=400,text=str(ex))
        except Exception as ex:
            print('ALTERA render:',str(ex),getattr(ex,'stderr',b'')[:400])
            return web.Response(status=400,text='Export nereușit. Verifică sursele și duratele.')
