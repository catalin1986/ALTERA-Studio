"""Local-only updater. Only the extension files explicitly listed here may change."""
import asyncio
import hashlib
import json
import os
from pathlib import Path
import re
import secrets
import ssl
import logging
import sys
import subprocess
import time
import urllib.request
import uuid

REPO = 'catalin1986/ALTERA-Studio'
NODE = Path(__file__).resolve().parent
VERSION = 'version.json'
FILES = (
    '__init__.py', 'auto_ugc.py', 'blocking.py', 'catalog_api.py', 'production.py',
    'projects.py', 'tracking_api.py', 'h3_template.json', 'tracking/auto.py',
    'tracking/identify.py', 'tracking/scan.py', 'tracking/tiny.py',
    'tracking/universal.py', 'web/studio.css', 'web/altera.js', 'updater.py',
)
LIMIT = 4 * 1024 * 1024


def digest(data):
    return hashlib.sha256(data.replace(b'\r\n', b'\n')).hexdigest()


def version(value):
    if not isinstance(value, str) or not re.fullmatch(r'[0-9]{1,6}\.[0-9]{1,6}\.[0-9]{1,6}', value):
        raise ValueError('Versiune invalidă.')
    return tuple(map(int, value.split('.')))


def manifest(raw):
    info = json.loads(raw)
    version(info['version'])
    if info.get('format') != 1 or set(info['files']) != set(FILES):
        raise ValueError('Structură nouă. Folosește Install-ALTERA.cmd pentru această versiune.')
    if any(not re.fullmatch('[a-f0-9]{64}', h) for h in info['files'].values()):
        raise ValueError('Listă de verificare invalidă.')
    return info


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def read_remote(url):
    client = urllib.request.build_opener(NoRedirect(), urllib.request.HTTPSHandler(context=ssl.create_default_context()))
    request = urllib.request.Request(url, headers={'User-Agent': 'ALTERA-Studio-Updater', 'Cache-Control': 'no-cache'})
    with client.open(request, timeout=20) as res:
        data = res.read(LIMIT + 1)
        if res.status != 200 or not data or len(data) > LIMIT:
            raise ValueError('Răspuns GitHub invalid.')
        return data


def remote_file(commit, name):
    if not re.fullmatch('[a-f0-9]{40}', commit) or name not in (*FILES, VERSION):
        raise ValueError('Referință GitHub invalidă.')
    return read_remote(f'https://raw.githubusercontent.com/{REPO}/{commit}/altera_studio/{name}')


def latest():
    head = json.loads(read_remote(f'https://api.github.com/repos/{REPO}/commits/main'))['sha']
    return head, manifest(remote_file(head, VERSION))


def stage(node, commit, info):
    result = {}
    for name in FILES:
        path = node / name
        if path.is_file() and digest(path.read_bytes()) == info['files'][name]:
            continue
        data = remote_file(commit, name)
        if digest(data) != info['files'][name]:
            raise ValueError('Fișier neverificat: ' + name)
        if name.endswith('.py'):
            compile(data, name, 'exec')
        elif name.endswith('.json'):
            json.loads(data)
        result[name] = data
    result[VERSION] = (json.dumps(info, indent=2, ensure_ascii=False) + '\n').encode()
    return result


def replace(path, data):
    tmp = path.with_name('.' + path.name + '.' + uuid.uuid4().hex + '.tmp')
    try:
        with tmp.open('xb') as f:
            f.write(data)
            f.flush()
            os.fsync(f.fileno())
        os.replace(tmp, path)
    finally:
        tmp.unlink(missing_ok=True)


def apply(node, backups, payload, old, new):
    # No directory replacement, model cleanup or project migration.
    if not set(payload) <= set(FILES) | {VERSION} or list(payload)[-1:] != [VERSION]:
        raise ValueError('Conținut nepermis.')
    backup = backups / (time.strftime('%Y%m%d-%H%M%S') + '-' + uuid.uuid4().hex[:8])
    backup.mkdir(parents=True)
    for name in payload:
        dst = node / name
        if dst.resolve() != node.resolve() / name or not dst.is_file():
            raise ValueError('Fișier absent sau redirecționat: ' + name)
        saved = backup / name
        saved.parent.mkdir(parents=True, exist_ok=True)
        data = dst.read_bytes()
        saved.write_bytes(data)
        if saved.read_bytes() != data:
            raise OSError('Backup incomplet.')
    (backup / 'restore.txt').write_text(
        f'ALTERA {old} -> {new}\nStop ComfyUI. Copy only the listed files back to custom_nodes/altera_studio, preserving paths.\n'
        + '\n'.join(payload), encoding='utf8')
    changed = []
    try:
        for name, data in payload.items():
            dst = node / name
            if dst.read_bytes() != (backup / name).read_bytes():
                raise OSError('Fișier modificat în timpul actualizării.')
            replace(dst, data)
            changed.append(name)
            if dst.read_bytes() != data:
                raise OSError('Verificarea instalării a eșuat.')
    except Exception:
        failed = []
        for name in reversed(changed):
            try:
                replace(node / name, (backup / name).read_bytes())
            except OSError:
                failed.append(name)
        if failed:
            raise ValueError('Restaurare incompletă. Verifică Backups/Updates/' + backup.name)
        raise ValueError('Instalare oprită. Fișierele înlocuite au fost restaurate.')
    return backup.name


def restart_args(argv):
    args = [arg for arg in argv if arg not in ('--auto-launch', '--disable-auto-launch')]
    return [*args, '--disable-auto-launch']


def restart_comfy():
    # Keep the original interpreter switches and ComfyUI options. No arguments from HTTP.
    args = restart_args([sys.executable, *sys.orig_argv[1:]])
    if os.name == 'nt':
        args = [subprocess.list2cmdline([a]) for a in args]
    logging.info('ALTERA: restarting ComfyUI after verified update')
    sys.stdout.flush()
    sys.stderr.flush()
    os.execv(sys.executable, args)


def register(routes, web, root, projects, auto_ugc, server, restart=None):
    current = manifest((NODE / VERSION).read_bytes())['version']
    cache = {}
    guard = asyncio.Lock()
    token = secrets.token_hex(24)
    result = {}
    instance = uuid.uuid4().hex
    writes = 0

    if restart is not None:
        @web.middleware
        async def quiesce(request, handler):
            nonlocal writes
            if request.method in ('GET', 'HEAD', 'OPTIONS') or request.path in ('/api/altera/update', '/altera/update'):
                return await handler(request)
            if result.get('automatic'):
                raise web.HTTPServiceUnavailable(text='ComfyUI se repornește.')
            writes += 1
            try:
                return await handler(request)
            finally:
                writes -= 1
        server.app.middlewares.append(quiesce)

    def local(req, post=False):
        hosts = {'127.0.0.1', 'localhost', '[::1]'}
        if req.remote not in ('127.0.0.1', '::1') or req.host.rsplit(':', 1)[0].lower() not in hosts:
            raise web.HTTPForbidden(text='Actualizările sunt disponibile local.')
        origin = req.headers.get('Origin')
        if (post or origin) and origin != 'http://' + req.host:
            raise web.HTTPForbidden(text='Origine invalidă.')
        if post and (req.content_type != 'application/json' or req.headers.get('X-Altera-Update') != token):
            raise web.HTTPForbidden(text='Reîncarcă pagina înainte de actualizare.')

    def idle():
        if writes or auto_ugc.active or projects.lock.locked() or server.prompt_queue.get_tasks_remaining():
            raise web.HTTPConflict(text='Așteaptă finalizarea generărilor și exporturilor.')

    def response(**values):
        return web.json_response(dict(current=current, instance=instance, **values), headers={'Cache-Control': 'no-store'})

    def reboot():
        try:
            idle()
            restart()
        except Exception:
            logging.exception('ALTERA: automatic restart failed')
            result.update(automatic=False, failed=True)

    @routes.get('/altera/update/status')
    async def status(req):
        local(req)
        return response(**result)

    @routes.get('/altera/update')
    async def check(req):
        local(req)
        if result:
            return response(**result)
        if guard.locked():
            raise web.HTTPConflict(text='Verificare sau actualizare în curs.')
        async with guard:
            age = time.monotonic() - cache.get('time', -1e9)
            if age >= (20 if req.query.get('refresh') == '1' else 21600):
                try:
                    commit, info = await asyncio.to_thread(latest)
                except ValueError as exc:
                    raise web.HTTPBadGateway(text=str(exc)[:160])
                except Exception:
                    raise web.HTTPBadGateway(text='GitHub indisponibil. Reîncearcă mai târziu.')
                cache.update(commit=commit, info=info, time=time.monotonic())
            info = cache['info']
            return response(latest=info['version'], available=version(info['version']) > version(current),
                            commit=cache['commit'], token=token)

    @routes.post('/altera/update')
    async def install(req):
        local(req, True)
        body = await req.json()
        if result or guard.locked():
            raise web.HTTPConflict(text='Actualizare în curs sau repornire necesară.')
        async with guard:
            if (not cache or body != {'commit': cache['commit']} or
                    version(cache['info']['version']) <= version(current)):
                raise web.HTTPConflict(text='Verifică din nou versiunea disponibilă.')
            idle()
            try:
                payload = await asyncio.to_thread(stage, NODE, cache['commit'], cache['info'])
                idle()
                # Short synchronous transaction. No request can start a render between the idle check and commit.
                new = cache['info']['version']
                backup = apply(NODE, root.parent / 'Backups/Updates', payload, current, new)
                result.update(restart=True, latest=new, backup=backup, automatic=restart is not None)
                if restart is not None:
                    # Allow aiohttp to flush the response. New writes are blocked until restart.
                    asyncio.get_running_loop().call_later(1.5, reboot)
                return response(**result)
            except web.HTTPException:
                raise
            except ValueError as exc:
                raise web.HTTPBadGateway(text=str(exc)[:200])
            except Exception:
                raise web.HTTPBadGateway(text='Actualizare nereușită. Verifică internetul și drepturile de scriere.')
