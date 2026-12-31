from .projects import merged_project, project, DATA, media_path, lock
from . import routes, ROOT, web, asyncio, uuid, json, valid
from pathlib import Path
import re
import tempfile,subprocess,os,sys
HOME=Path(__file__).parent/'tracking'
def category(a):
    if a.get('kind') in ('necklace','anklet','ear','wrist'):return a['kind']
    name=a.get('name','').lower()
    for kind,terms in [('anklet','anklet|caviglier|glezn'),('necklace','necklace|collana|colier|pandantiv|lănțișor|lantisor'),('ear','cercel|cercei|earring|orecchin'),('wrist','brățar|bratar|bracelet|braccial|ceas de mână|wristwatch')]:
        if re.search(terms,name):return kind
    return ''
def analyze(src,items):
    movie=src.suffix=='.mp4'
    with tempfile.TemporaryDirectory(dir=DATA) as d:
        path=Path(d)
        cfg=path/'in.json'
        cfg.write_text(json.dumps(dict(src=str(src),out=d,items=items,cpu=os.environ.get("ALTERA_TRACKING_PYTHON",str(Path.home()/"miniconda3"/"python.exe")))),encoding='utf8')
        env=dict(os.environ,HF_HUB_OFFLINE='1',TRANSFORMERS_OFFLINE='1',OMP_NUM_THREADS='3')
        r=subprocess.run([sys.executable,'-s',HOME/'identify.py',cfg],env=env,cwd=d,capture_output=True,timeout=1800,creationflags=subprocess.CREATE_NO_WINDOW)
        if r.returncode:
            print('ALTERA catalog',r.stderr[-1200:],flush=True)
            raise ValueError('Analiza nu a reușit. Verifică memoria GPU, fișierul și limita de 240 de cadre.')
        result=json.loads((path/'report.json').read_text())
        if not result['objects']:return result
        def keep(base):
            k=uuid.uuid4().hex;name=k+'.mp4' if movie else k+'.png'
            (path/(base+src.suffix)).replace((DATA if movie else ROOT)/name)
            return name if movie else k
        for i,obj in enumerate(result['objects']):
            obj['layer']=keep(str(i))
            if obj.get('tentative'):
                k=uuid.uuid4().hex
                (path/(obj['kind']+'.png')).replace(ROOT/(k+'.png'))
                obj['zoom']=k
        return dict(result,after=keep('out'),mask=keep('mask'))
@routes.post('/altera/catalog/{uid}')
async def catalog(req):
    p=project(req)
    d=merged_project(p)
    args=await req.json()
    key=args.get('key')
    if not isinstance(key,str) or key not in [a.get('key') for a in d.get('photos',[])]+[a.get('before') for a in d.get('maskTests',[])]:raise web.HTTPBadRequest(text='Selectează un material salvat.')
    if key.endswith('.mp4'):src=media_path(key)
    elif valid(key):src=ROOT/(key+'.png')
    else:raise web.HTTPBadRequest()
    items=[];names={}
    for a in d.get('assets',[]):
        k=a.get('key')
        if a.get('group') not in (7,9) or not valid(k) or args.get('only') not in (None,'',k):continue
        kind=category(a)
        if args.get('detailsOnly') and not kind:continue
        names[k]=str(a.get('name','Articol'))[:100]
        keys=list(dict.fromkeys([k]+[v.get('key') for v in a.get('views',[]) if valid(v.get('key'))]))
        for view in keys[:3]:
            ref=ROOT/(view+'.png')
            if ref.is_file():items.append(dict(path=str(ref),key=k,kind=kind))
    if not items:raise web.HTTPBadRequest(text='Adaugă imagini în Produse sau Garderobă.')
    if lock.locked():raise web.HTTPConflict(text='Procesare deja în curs.')
    async with lock:
        try:
            result=await asyncio.to_thread(analyze,src,items)
            for obj in result['objects']:obj['name']=names[obj['key']]
            return web.json_response(dict(before=key,total=len(names),**result))
        except (ValueError,OSError,subprocess.SubprocessError) as e:
            return web.Response(status=422,text=str(e)[:200])
