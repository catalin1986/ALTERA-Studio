"""ALTERA: persistent local H3 ad jobs. Only local catalogue and profile IDs."""
import asyncio, json, math, time, uuid, secrets, shutil, subprocess, tempfile, re
from pathlib import Path
import aiohttp, av
from . import ROOT, valid, routes, web
from .projects import DATA, merged_project, read_json, write_json, movie, media_path, lock
HERE=Path(__file__).parent
JOBS=DATA.parent/'Campaigns'
JOBS.mkdir(exist_ok=True)
BASE='http://127.0.0.1:8190/api'
active={}
def ensure(ok,msg):
    if not ok: raise ValueError(msg)
def prepare(uid,body):
    pid=body.get('productId'); duration=body.get('seconds')
    ensure(valid(uid) and (ROOT/(uid+'.json')).is_file(),'Selectează un personaj salvat.')
    ensure(valid(pid) and type(duration)==int and 5<=duration<=60,'Alege un produs și între 5 și 60 de secunde.')
    person=read_json(ROOT/(uid+'.json'))
    data=merged_project(DATA/(uid+'.json'))
    item=next((x for x in data['assets'] if x.get('group')==9 and x.get('productId')==pid),None)
    ensure(item,'Produs indisponibil.')
    def exists(k):return valid(k) and (ROOT/(k+'.png')).is_file()
    views=[v for v in item['views'] if exists(v['key'])]
    ensure(views,'Produs fără fotografii valide.')
    requested=body.get('view') or item['key']
    first=next((v for v in views if v['key']==requested),None)
    ensure(first,'Selectează o fotografie validă.')
    c=item.get('commercial') or {}
    sku=item.get('sku','')
    kind=item.get('kind') or ('wear' if item.get('wear') else 'hold')
    iswallet=sku=='BA882' or 'portofel' in (item['name']+' '+c.get('category','')).lower()
    keys=[requested]
    if iswallet:
        kind='wallet'
        if sku=='BA882':keys=[views[0]['key']]
        keys += [v['key'] for v in views if 'interior' in v['name'].lower() and v['key'] not in keys]
    elif kind=='wear' and len(views)>1 and sku=='yinos-grey-set':
        keys+=[v['key'] for v in views[:2] if v['key'] not in keys]
    elif kind=='necklace' and sku=='karen-double-heart' and requested in [v['key'] for v in views[:2]]:
        keys+=[v['key'] for v in views[:2] if v['key'] not in keys]
    keys=keys[:2]
    base=next((p['key'] for p in data.get('photos',[]) if exists(p.get('key')) and requested in (p.get('sources') or [])),None)
    face=base or next((p['key'] for p in person.get('refs',[]) if exists(p.get('key'))),None)
    ensure(face,'Adaugă o fotografie a personajului.')
    mode=body.get('language','ambient')
    silent=mode=='ambient'
    lang='ro' if silent else mode
    if lang=='auto':
        hint=c.get('language','').lower()
        lang='it' if hint.startswith('ita') or (not hint and item.get('market')=='IT') else 'en' if hint.startswith('en') else 'ro'
    ensure(lang in ['it','ro','en'],'Limbă invalidă.')
    l=['it','ro','en'].index(lang)
    def tr(*args):return args[l]
    types={
      'wallet':('beige floral zip wallet' if sku=='BA882' else 'wallet','Hold the closed wallet facing the lens.','Unzip the wallet, slide a blank blue card inside, then tilt the open wallet towards the lens.','Show the open compartments in close-up.','Dove metti le tue carte?','Tu unde îți ții cardurile?','Where do you keep your cards?','Guarda, qui metto la carta. Ecco l’interno.','Uite, aici pun cardul. Așa arată interiorul.','Here goes my card. Look inside.'),
      'necklace':('necklace','Show the necklace worn at the neck.','Lift the pendant gently with two fingertips then release it.','Show how the pendant catches daylight.','Hai visto questo ciondolo?','Ai văzut pandantivul?','See this pendant?','Lo sollevo un attimo, guarda il dettaglio.','Îl ridic puțin. Uite detaliul.','Let me lift it so you can see the detail.'),
      'anklet':('anklet','Show the anklet worn on one ankle.','Tilt camera down, adjust the anklet and slowly turn the foot.','Close-up of the anklet moving at the ankle.','Un dettaglio alla caviglia?','Un detaliu la gleznă?','A little detail at the ankle?','Giro il piede per mostrarti il braccialetto.','Întorc piciorul ca să vezi brățara.','I’ll turn my foot so you can see the anklet.'),
      'wear':('outfit','Show full outfit from the front.','Take a slow step, smooth the fabric and turn sideways.','Show the outfit from the back and return to the front.','Come sta questo look?','Cum arată ținuta?','How does this outfit look?','Faccio un passo e ti mostro come cade.','Fac un pas ca să vezi cum se așază.','I’ll take a step so you can see the fit.'),
      'ear':('earrings','Show the earrings worn on the ears.','Tuck hair behind the ear and turn the head slowly.','Close-up of the earring from the side.','Vedi gli orecchini?','Vezi cerceii?','See the earrings?','Ti faccio vedere come stanno di lato.','Îți arăt cum arată din lateral.','Here is the side view.'),
      'wrist':('wrist accessory','Wear it at the wrist.','Rotate the wrist and bring it towards the lens.','Show the clasp.','Hai visto questo dettaglio?','Ai văzut acest detaliu?','See this detail?','Giro il polso, così lo vedi meglio.','Întorc mâna ca să vezi mai bine.','Let me turn my wrist for a closer look.'),
      'hold':('product','Hold the product next to the face.','Pick it up, slowly rotate in the hand, show the front.','Show the texture and shape in a close shot.','Vuoi vederlo da vicino?','Îl vezi de aproape?','Want a closer look?','Lo giro un attimo per mostrarti i dettagli.','Îl întorc puțin să vezi detaliile.','Let me turn it to show the details.')}
    obj,start,demo,detail,*lines=types.get(kind,types['hold'])
    hook=lines[l];show=lines[3+l]
    count=max(1,math.ceil(duration/8))
    scenes=[]
    for i in range(count):
        last=min(8,duration-5*(count-1)) if count>=3 else math.ceil(duration/count)
        sec=last if i==count-1 else (duration-last)//(count-1)+int(i<(duration-last)%(count-1))
        if count==1:
            role='Demonstrație';action=demo;line=show
        elif i==0:
            role='Prezentare';action=('Keep the closed wallet at waist height. Slowly angle it sideways to catch light on the zipper and reveal the slim profile. Keep the same distance from the lens.' if iswallet else start+' Hold at a natural distance. Keep the face visible.');line=hook
        elif i==1:
            role='Demonstrație';action=demo;line=show
        elif i==count-1:
            role='Invitație';action=detail+' Finish with a steady hero shot.';line=tr('Ti piace? Scopri tutti i dettagli.','Îți place? Vezi toate detaliile.','Like it? Take a closer look.')
        else:
            role='Detaliu'
            action,line=[
              (detail,tr('Eccolo da vicino.','Uite detaliul de aproape.','Here is a closer look.')),
              ('Slow side angle tracking shot. '+start,tr('E di lato? Guarda qui.','Din lateral arată așa.','Here is the side view.')),
              ('Natural movement, candid handheld medium shot. '+demo,tr('Te lo mostro in movimento.','Îți arăt și în mișcare.','See how it moves.')),
              ('Show a macro detail in soft natural light. '+detail,tr('Guarda come cambia alla luce.','Uite cum se vede la lumină.','Look at it in the light.')),
              ('Return to a steady front view. '+start,tr('Osserva questo dettaglio.','Privește acest detaliu.','Look at this detail.'))
            ][(i-2)%5]
        if sec<6 and len(line.split())>7:line=tr('Guarda qui.','Privește aici.','Look here.')
        closing=i==count-1 and (count!=2 or kind=='hold')
        held=kind in ('wallet','hold')
        if closing:
            role='Cadru final'
            action=('Move the product just a few centimeters forward, below the chin. Keep the full face visible above it. Keep the original grip, front orientation and grouping.' if held else detail)
            if count==1:line=hook
        if silent:line=''
        refs=f'<Subject 1>: Adult presenter from <Picture 1>. Preserve exact facial features, hair, outfit and setting.\n<Subject 2>: The {obj} from <Picture 2>. Preserve exact dimensions, colors, texture, original labels and item count.'
        if len(keys)>1 and not (iswallet and closing):refs+=' <Picture 3> shows the same item, '+('opened.' if iswallet else 'another angle.')
        intro=('Match <Picture 1> exactly. ' if base else '')+'Look into the lens. '+(start if held and closing and not base else 'Keep the product clearly visible.')
        end='Hold still with a subtle smile, face and product both visible.' if closing else 'Hold the resulting pose steady.'
        a,b=(2,sec-2) if sec>=7 else (1,sec-1)
        if role=='Prezentare' and iswallet:refs=refs.split(' <Picture 3>')[0]
        if iswallet and role=='Demonstrație':
            intro='Unzip the wallet with one hand while supporting it with the other.'
            action='Slide one blank card into a visible card slot.'
            end='Tilt the open wallet to show the interior to the camera.'
        timeline=f'00:00–00:{a:02}: {intro}\n00:{a:02}–00:{b:02}: {action}\n00:{b:02}–00:{sec:02}: {end}'
        sound='Quiet natural ambient sound, subtle clothing rustle and object handling only. No dialogue, voice-over or vocalizations. Lips remain closed.' if silent else 'Natural ambience. Speak exactly once in '+tr('Italian','Romanian','English')+f': "{line}" No other speech.'
        prompt=f"""subject_definitions:
{refs}
summary:
Natural vertical smartphone UGC {'closing product showcase' if closing else 'product demonstration'}. One continuous shot, nearly stationary camera.
retention_analysis:
Keep attention on the product through the gesture and a clear final hold.
detailed_description:
[Shot 1 — 00:00–00:{sec:02}]
{timeline}
Natural blinking, breathing and realistic hand anatomy. No facial morphing, distortion, extra fingers, product deformation, label changes, missing or duplicated items, wardrobe changes, captions or added text.
overall_soundscape:
{sound}
non_diegetic_music:
N/A. No music."""
        scenes.append(dict(name=role,seconds=sec,action=timeline,line=line,motion=prompt,seed=secrets.randbelow(2**30)))
    return dict(id=uuid.uuid4().hex,uid=uid,person=person['name'],productId=pid,sku=sku,product=item['name'],language=mode if silent else lang,cta="",seconds=duration,refs=[face,*keys],scenes=scenes,created=time.time(),state='plan',progress='Scenariu pregătit')

def store(j,status):
    j['progress']=status
    write_json(JOBS/(j['id']+'.json'),j)
def graph(j,s,names):
    if '<Picture 3>' not in s['motion']:names=names[:2]
    g=read_json(HERE/'h3_template.json')
    inp=g['6']['inputs']
    for i,k in enumerate(['1','32','33']):
        pin=f'ref_images.ref_image_{i+1}'
        if i<len(names):
            g[k]['inputs']['image']=names[i];inp[pin]=[k,0]
        else:
            del g[k];del inp[pin]
    inp.update(prompt=s['motion'],length=5+17*math.ceil((24*s['seconds']-5)/17))
    g['13']['inputs']['noise_seed']=s['seed']
    g['22']['inputs']['filename_prefix']='ALTERA/UGC-'+j['id'][:10]
    return g

async def call(client,path,**options):
    async with client.request('POST' if options else 'GET',BASE+path,**options) as resp:
        if resp.status!=200:raise ValueError(f'ComfyUI {resp.status} · '+(await resp.text())[:230])
        return await resp.json()
def validate(path,seconds):
    with av.open(str(path)) as v:
        ensure(v.streams.video and v.streams.audio,'Clip fără imagine sau sunet H3.')
        ensure(v.streams.video[0].frames>=seconds*24,'Clip incomplet.')
        ensure(any(max(abs(float(x)) for x in f.to_ndarray().flatten()[::12])>0.0002 for f in v.decode(audio=0)),'Sunet H3 mut.')
async def generate(j):
    async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=100),trust_env=False) as client:
        names=[]
        for k in j['refs']:
            form=aiohttp.FormData()
            form.add_field('image',(ROOT/(k+'.png')).read_bytes(),filename='auto-'+k+'.png',content_type='image/png')
            form.add_field('type','input')
            names.append((await call(client,'/upload/image',data=form))['name'])
        for i,s in enumerate(j['scenes']):
            if s.get('file') and (DATA/s['file']).exists():continue
            prefix=f"Scena {i+1}/{len(j['scenes'])} · {s['name']}"
            store(j,prefix+' · pregătire')
            if not s.get('prompt_id'):
                result=await call(client,'/prompt',json={'prompt':graph(j,s,names)})
                s['prompt_id']=result['prompt_id']
            token=s['prompt_id']
            store(j,prefix+' · MiniMax H3 cu sunet')
            missing=0
            while True:
                result=(await call(client,'/history/'+token)).get(token)
                if result:break
                queue=await call(client,'/queue')
                missing=0 if any(x[1]==token for x in queue['queue_running']+queue['queue_pending']) else missing+1
                if missing>4:
                    s.pop('prompt_id',None);raise ValueError('Execuția a dispărut din ComfyUI. Reia scena.')
                await asyncio.sleep(4)
            video=next((v for a in result['outputs'].get('22',{}).values() if isinstance(a,list) for v in a if isinstance(v,dict) and v.get('filename','').endswith('.mp4')),None)
            if not video:
                s.pop('prompt_id',None)
                err=next((x.get('exception_message','') for ev,x in result['status']['messages'] if ev=='execution_error'),'Generarea a fost întreruptă.')
                raise ValueError(prefix+' · '+err[:240])
            path=DATA/(uuid.uuid4().hex+'.mp4')
            async with client.get(BASE+'/view',params={k:video.get(k,'') for k in ['filename','subfolder','type']}) as res:
                res.raise_for_status()
                with path.open('xb') as f:
                    async for block in res.content.iter_chunked(262144):f.write(block)
            try:await asyncio.to_thread(validate,path,s['seconds'])
            except Exception:
                s.pop('prompt_id',None);raise
            s['file']=path.name
            store(j,prefix+' · salvată')
    store(j,'Montaj vertical · verificare audio și export')
    async with lock:
        final=await asyncio.to_thread(finish,j)
    j.update(state='done',file=final)
    store(j,'Reclamă finalizată')

def finish(j):
    out=DATA/(uuid.uuid4().hex+'.mp4')
    n=j['seconds']
    ff=shutil.which('ffmpeg')
    args=[ff,'-nostdin','-v','error']
    filters=[];links=''
    for i,scene in enumerate(j['scenes']):
        raw=media_path(scene['file'])
        length=scene['seconds']
        with av.open(str(raw)) as stream:ratio=stream.streams.video[0].frames/(24*length)
        args+=['-i',str(raw)]
        filters.append(f'[{i}:v]setpts=(PTS-STARTPTS)/{ratio},fps=24,scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,setsar=1,tpad=stop_mode=clone:stop_duration=1,trim=end_frame={length*24},setpts=PTS-STARTPTS[v{i}]')
        filters.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,atempo={ratio},apad,atrim=end_sample={length*48000},afade=t=in:d=0.04,afade=t=out:st={length-.04}:d=0.04,asetpts=PTS-STARTPTS[a{i}]')
        links+=f'[v{i}][a{i}]'
    count=len(j['scenes'])
    filters.append(links+f'concat=n={count}:v=1:a=1[allv][alla]')
    args+=['-filter_complex_threads','3','-filter_complex',';'.join(filters),'-map','[allv]','-pix_fmt','yuv420p','-map','[alla]','-c:a','aac','-b:a','192k','-c:v','libx264','-threads','4','-preset','veryfast','-crf','16','-movflags','+faststart','-t',str(n),str(out)]
    subprocess.run(args,capture_output=True,check=True,timeout=300)
    validate(out,n)
    with av.open(str(out)) as v:
        ensure(v.streams.video[0].frames==n*24,'Durata exportului nu corespunde.')

    return out.name

def public(j):
    x=dict(j)
    if x['state']=='running' and x['id'] not in active:
        x.update(state='error',progress='Server repornit. Poți relua de la ultima scenă salvată.')
    return x

async def run_job(j):
    try:
        await generate(j)
    except Exception as e:
        j['state']='error'
        store(j,'Oprit · '+str(e)[:320])
    finally:active.pop(j['id'],None)

def start(j):
    if active:raise web.HTTPConflict(text='O reclamă este deja în lucru. Verifică progresul.')
    j['state']='running';store(j,'Pornire MiniMax H3')
    active[j['id']]=asyncio.create_task(run_job(j))
    return web.json_response(j)

@routes.post('/altera/ugc/{uid}')
async def create_ugc(req):
    uid=req.match_info['uid']
    data=await req.json()
    try:
        if data.get('resume'):
            jid=data['resume']
            ensure(valid(jid) and (JOBS/(jid+'.json')).exists(),'Campanie inexistentă.')
            j=read_json(JOBS/(jid+'.json'))
            ensure(j['uid']==uid and j['state']!='done','Campania nu poate fi reluată.')
            return start(j)
        j=prepare(uid,data)
        if data.get('preview'):return web.json_response(j)
        return start(j)
    except (ValueError,TypeError) as e:raise web.HTTPBadRequest(text=str(e))

@routes.get('/altera/ugc/{uid}')
async def read_ugc(req):
    uid=req.match_info['uid']
    if not valid(uid):raise web.HTTPBadRequest()
    result=[]
    for f in sorted(JOBS.glob('*.json'),key=lambda f:f.stat().st_mtime,reverse=True):
        if not valid(f.stem):continue
        j=read_json(f)
        if j.get('uid')==uid:result.append(public(j))
    return web.json_response(result,headers={'Cache-Control':'no-store'})
