from .projects import project, DATA, media_path, lock
from . import routes, ROOT, web, asyncio, uuid, json, valid
from pathlib import Path
import tempfile,subprocess,os,shutil
HOME=Path(__file__).parent/'tracking'
PYTHON=Path(os.environ.get('ALTERA_TRACKING_PYTHON',Path.home()/'miniconda3'/'python.exe'))
def run_local(src,ref,mode):
    models=Path(os.environ.get('ALTERA_MODELS',HOME.parents[2]/'models'))
    if not (models/'insightface/models/buffalo_l/w600k_r50.onnx').is_file():
        raise ValueError('Legacy face correction needs separately licensed buffalo_l/w600k_r50.onnx.')
    if mode=='all' and not all((HOME/f).is_file() for f in ('ank.png','heart.png','print.png')):
        raise ValueError('Legacy correction needs your own ank.png, heart.png and print.png in tracking.')
    video=src.suffix=='.mp4'
    with tempfile.TemporaryDirectory(dir=DATA) as d:
        path=Path(d)
        out,mask=[path/(name+src.suffix) for name in ('out','mask')]
        stats=path/'stats.json'
        env={k:v for k,v in os.environ.items() if k not in ('PYTHONHOME','PYTHONPATH')}
        env.update(MPLCONFIGDIR=d,OPENBLAS_NUM_THREADS='1',OMP_NUM_THREADS='2')
        result=subprocess.run([PYTHON,'-I',HOME/'auto.py',src,ref,out,mask,stats,mode],env=env,cwd=d,timeout=900,capture_output=True,creationflags=subprocess.CREATE_NO_WINDOW)
        if result.returncode:
            print('ALTERA tracking',result.stderr[-640:])
            raise ValueError('Analiza a eșuat. Verifică portretul și durata clipului (maximum 240 cadre).')
        r=json.loads(stats.read_text())
        if not any('before' in i for i in r['frames']):raise ValueError('Fața nu a fost detectată. Încearcă un cadru mai apropiat.')
        if video:
            audio=path/'final.mp4'
            subprocess.run([shutil.which('ffmpeg'),'-v','error','-i',out,'-i',src,'-map','0:v','-map','1:a?','-c:v','copy','-c:a','aac','-movflags','+faststart',audio],check=True,timeout=120,creationflags=subprocess.CREATE_NO_WINDOW)
            out=audio
        def keep(p):
            k=uuid.uuid4().hex
            p.replace((DATA if video else ROOT)/(k+p.suffix))
            return k+('.mp4' if video else '')
        return dict(after=keep(out),mask=keep(mask),frames=len(r['frames']) if video else 0,fps=r['fps'],audit=r['frames'])
@routes.post('/altera/track/{uid}')
async def track(req):
    p=project(req)
    profile=json.loads((ROOT/(p.stem+'.json')).read_text('utf8'))
    d=json.loads(p.read_text('utf8')) if p.exists() else {}
    args=await req.json()
    key=args.get('key')
    if not isinstance(key,str) or key not in [a.get('key') for a in d.get('photos',[])]+[a.get('before') for a in d.get('maskTests',[])]:raise web.HTTPBadRequest(text='Selectează un material salvat.')
    ref=args.get('ref')
    if not valid(ref) or ref not in [a['key'] for a in profile['refs']]:raise web.HTTPBadRequest(text='Alege un portret de referință.')
    if key.endswith('.mp4'):src=media_path(key)
    elif valid(key):src=ROOT/(key+'.png')
    else:raise web.HTTPBadRequest()
    if lock.locked():raise web.HTTPConflict(text='Procesare deja în curs.')
    async with lock:
        try:
            res=await asyncio.to_thread(run_local,src,ROOT/(ref+'.png'),'all' if args.get('products') else 'face')
            return web.json_response(dict(before=key,ref=ref,**res))
        except (ValueError,OSError,subprocess.SubprocessError) as e:
            return web.Response(status=422,text=str(e)[:200])
