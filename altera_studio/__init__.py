from aiohttp import web
from server import PromptServer
from pathlib import Path
from PIL import Image,ImageOps
import io, json, uuid, re, asyncio, folder_paths

class SDPoseRawInput:
    '''
    Nod auxiliar care preia bytes-urile raw ale scheletului și le trimite
    direct către SDPoseKeypointExtractor fără să le reconstruiască prin video.
    '''
    def __init__(self, bytes, width=512, height=768):
        self.bytes = bytes
        self.width = width
        self.height = height

    @classmethod
    def INPUT_TYPES(s):
        return {
            'required': {
                'bytes': ('BYTES', { 'default': '', 'description': 'Bytes-uri ale scheletului (b64)'}),
                'width': ('INT', {'default': 512, 'min': 256, 'max': 1024, 'description': 'Lățimea imaginii'}),
                'height': ('INT', {'default': 768, 'min': 384, 'max': 1536, 'description': 'Înălțimea imaginii'})
            }
        }

    RETURN_TYPES = ('IMAGE',)
    RETURN_NAMES = ('raw_input',)
    FUNCTION = 'prepare'
    CATEGORY = 'altera_studio/Motion'

    def prepare(self, bytes, width, height):
        import base64
        decoded = base64.b64decode(bytes)
        # Creăm un buffer temporar pentru imagine
        from PIL import Image
        img = Image.frombytes('RGB', (width, height), decoded)
        return (img,)

NODE_CLASS_MAPPINGS = {
'SDPoseRawInput': SDPoseRawInput
}
WEB_DIRECTORY = "./web"
ROOT=Path(__file__).resolve().parents[4]/"Characters"
ROOT.mkdir(exist_ok=True)
import os
_models_file=ROOT.parent/'ALTERA-models.txt'
if _models_file.is_file():
    _models_path=Path(_models_file.read_text('utf-8-sig').strip())
    if _models_path.is_absolute() and _models_path.is_dir():
        os.environ.setdefault('ALTERA_MODELS',str(_models_path))
MODEL=Path(os.environ.get('ALTERA_MODELS',folder_paths.models_dir))/'checkpoints'/'sdxl'/'JuggernautXL_Ragnarok_ByRunDiffusion.safetensors'
if MODEL.is_file():
    folder_paths.add_model_folder_path("checkpoints", str(MODEL.parent))
routes=PromptServer.instance.routes

def valid(s):
    return isinstance(s,str) and re.fullmatch('[a-f0-9]{32}',s)

@routes.get('/altera/characters')
async def listing(request):
    profiles=[]
    for f in sorted(ROOT.glob('*.json'),key=lambda f:f.stat().st_mtime,reverse=True):
        if valid(f.stem):
            try: profiles.append(json.loads(f.read_text('utf8')))
            except (OSError,ValueError): continue
    return web.json_response(dict(profiles=profiles,model=MODEL.name if MODEL.is_file() else None),headers={'Cache-Control':'no-store'})

@routes.post('/altera/characters')
async def save(request):
    d=await request.json()
    try:
        uid=d.get('id') or uuid.uuid4().hex
        assert valid(uid)
        path=ROOT/(uid+'.json')
        rev=json.loads(path.read_text('utf8'))['rev'] if path.exists() else 0
        if d.get('rev',0)!=rev: return web.Response(status=409,text="Profil modificat în altă filă. Reîncarcă pagina.")
        obj={k:str(d.get(k,''))[:3000].strip() for k in ('name','features','story','style','age','prompt','seed')}
        assert 0<len(obj['name'])<=60 and 18<=int(obj['age'])<=100
        refs=d['refs']
        assert isinstance(refs,list) and len(refs)<=16
        entries=[]
        for r in refs:
            assert valid(r['key']) and (ROOT/(r['key']+'.png')).is_file()
            entries.append({k:str(r.get(k,''))[:3000] for k in ('key','label','prompt','seed')})
        obj.update(id=uid,rev=rev+1,refs=entries)
    except (ValueError,TypeError,KeyError,AssertionError):
        return web.Response(status=400,text='Verifică numele, vârsta și fotografiile.')
    temp=path.with_suffix('.tmp')
    temp.write_text(json.dumps(obj,ensure_ascii=False,indent=2),'utf8')
    temp.replace(path)
    return web.json_response(obj)

def ingest(raw):
    with Image.open(io.BytesIO(raw),formats=('PNG','JPEG','WEBP')) as im:
        if im.width*im.height>32000000: raise ValueError()
        key=uuid.uuid4().hex
        ImageOps.exif_transpose(im).convert('RGBA' if 'A' in im.getbands() else 'RGB').save(ROOT/(key+'.png'))
        return key

@routes.post('/altera/images')
async def upload(request):
    raw=bytearray()
    async for chunk in request.content.iter_chunked(262144):
        raw.extend(chunk)
        if len(raw)>25000000:return web.Response(status=413,text='Maximum 25 MB.')
    try: key=await asyncio.to_thread(ingest,bytes(raw))
    except (ValueError,OSError,Image.DecompressionBombError):return web.Response(status=400,text='Imagine invalidă sau peste 32 MP.')
    return web.json_response({'key':key})

@routes.get('/altera/images/{key}')
async def image(request):
    key=request.match_info['key']
    if not valid(key) or not (ROOT/(key+'.png')).exists():raise web.HTTPNotFound()
    return web.FileResponse(ROOT/(key+'.png'))


from . import projects
from . import tracking_api
from . import catalog_api

from . import production

from . import auto_ugc
from . import updater
updater.register(routes, web, ROOT, projects, auto_ugc, PromptServer.instance, updater.restart_comfy)
