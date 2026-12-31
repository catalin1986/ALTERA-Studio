"""Install the ALTERA evaluation extension into a Windows Portable distribution."""
import argparse
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time
import uuid

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent / 'altera_studio'
MODELS = json.loads((HERE / 'models.json').read_text('utf8'))
GIB = 1024 ** 3


def select(packs):
    names = {p.strip().lower() for p in packs.split(',')}
    groups = {m['pack'] for m in MODELS}
    bad = names - groups - {'core', 'all'}
    if bad:
        raise ValueError('Unknown model pack: ' + ', '.join(bad))
    if 'all' in names:
        names.update(groups)
    if 'motion' in names:
        names.add('ugc')
    selected = []
    for m in MODELS:
        path = m['path']
        shared = ('32b_minimax' in path and names & {'photo', 'h3video'})
        shared = shared or ('/vae/minimax_h3_' in path and m['pack'] == 'ugc' and 'h3video' in names)
        if m['pack'] in names or shared:
            selected.append(m)
    return selected


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def valid(path, spec, verify=False):
    return (path.is_file() and path.stat().st_size == spec['size']
            and (not verify or digest(path) == spec['sha256']))


def alternates(comfy):
    import yaml
    config = comfy / 'extra_model_paths.yaml'
    result = {}
    if config.is_file():
        for entry in (yaml.safe_load(config.read_text('utf-8-sig')) or {}).values():
            if not isinstance(entry, dict):
                continue
            base = config.parent / os.path.expandvars(str(entry.get('base_path', '')))
            for key, values in entry.items():
                if key in ('base_path', 'is_default'):
                    continue
                for item in str(values).splitlines():
                    if item.strip():
                        result.setdefault(key, []).append(base / item.strip())
    return result


def locate(comfy, spec, extra, verify):
    path = Path(spec['path'])
    if path.parts[0] == 'node':
        target = comfy / 'custom_nodes/altera_studio' / path.relative_to('node')
    else:
        target = comfy / path
    if valid(target, spec, verify):
        return target, True
    if target.exists():
        raise ValueError(f'Unexpected file size or hash. Back up and move this file before retrying: {target}')
    if path.parts[0] == 'models' and spec['pack'] not in ('portrait', 'tracking'):
        for folder in extra.get(path.parts[1], []):
            alternate = folder.joinpath(*path.parts[2:])
            if valid(alternate, spec, verify):
                return alternate, True
    return target, False


def fetch(spec, target):
    target.parent.mkdir(parents=True, exist_ok=True)
    partial = target.with_name(target.name + '.part')
    if not partial.exists() or partial.stat().st_size < spec['size']:
        curl = Path(os.environ['SystemRoot']) / 'System32/curl.exe'
        subprocess.run([str(curl), '--fail', '--location', '--proto', '=https',
                        '--progress-bar', '--retry', '3', '--connect-timeout', '30',
                        '--speed-limit', '1024', '--speed-time', '180',
                        '--continue-at', '-', '--output', str(partial), spec['url']], check=True)
    print('SHA256:', target.name)
    if not valid(partial, spec, True):
        partial.rename(partial.with_suffix('.invalid-' + uuid.uuid4().hex))
        raise ValueError('Invalid download quarantined. Run setup again.')
    partial.rename(target)


def run(args, **kw):
    return subprocess.run([sys.executable, '-s', *args], check=True, **kw)


def packages(required, check):
    missing = [pkg for module, pkg in required.items() if not importlib.util.find_spec(module)]
    if missing:
        print('Missing Python packages:', ', '.join(missing))
        if check:
            return False
        run(['-m', 'pip', 'install', '--disable-pip-version-check', '--only-binary=:all:', *missing])
        importlib.invalidate_caches()
    run(['-c', 'import ' + ','.join(required)])
    return True


def ffmpeg(root, check):
    local = root / '.altera-tools' / 'ffmpeg.exe'
    binary = local if local.exists() else shutil.which('ffmpeg')
    if not binary:
        print('Missing FFmpeg. Local fallback: imageio-ffmpeg.')
        if check:
            return False
        packages({'imageio_ffmpeg': 'imageio-ffmpeg==0.6.0'}, False)
        import imageio_ffmpeg
        local.parent.mkdir(exist_ok=True)
        shutil.copy2(imageio_ffmpeg.get_ffmpeg_exe(), local)
        binary = local
    encoders = subprocess.check_output([binary, '-hide_banner', '-encoders'])
    if b'libx264' not in encoders or b' aac ' not in encoders:
        raise ValueError('FFmpeg requires libx264 and AAC.')
    print('FFmpeg OK:', binary)
    return True


def deploy(root, comfy, check):
    node = comfy / 'custom_nodes' / 'altera_studio'
    files = [(f, node / f.relative_to(SOURCE)) for f in SOURCE.rglob('*')
             if f.is_file() and f.suffix in ('.js', '.py', '.css', '.json')
             and 'dino' not in f.parts]
    artwork = node / 'web/elara.png'
    if not artwork.exists():
        files.append((HERE.parent / 'media/studio.png', artwork))
    launcher = 'Porneste ALTERA Studio.bat'
    files.append((HERE.parent / launcher, root / launcher))
    changes = [(src, dst) for src, dst in files if not dst.is_file() or digest(src) != digest(dst)]
    print('Extension and launcher:', len(changes), 'files to install/update')
    if check or not changes:
        return not changes
    backup = root / '.altera-cache' / ('backup-' + time.strftime('%Y%m%d-%H%M%S') + '-' + uuid.uuid4().hex[:6])
    for src, dst in changes:
        if dst.exists():
            old = backup / dst.relative_to(root)
            old.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(dst, old)
    if backup.exists():
        print('Previous files saved:', backup)
    for src, dst in changes:
        dst.parent.mkdir(parents=True, exist_ok=True)
        temp = dst.with_name(dst.name + '.' + uuid.uuid4().hex + '.tmp')
        shutil.copy2(src, temp)
        temp.replace(dst)
    return True


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--root', required=True, type=Path)
    parser.add_argument('--packs', required=True)
    for switch in ('check', 'verify', 'yes'):
        parser.add_argument('--' + switch, action='store_true')
    args = parser.parse_args()
    root = args.root.resolve()
    comfy = root / 'ComfyUI_windows_portable/ComfyUI'
    selected = select(args.packs)
    groups = {m['pack'] for m in selected}
    if sys.version_info < (3, 11):
        raise ValueError('Portable Python 3.11 or later required.')
    if not (comfy / 'main.py').is_file() or not (comfy / 'comfy_extras/nodes_minimax_h3.py').is_file():
        raise ValueError('H3-capable ComfyUI required. Install into a new empty directory with -Root.')
    if not importlib.util.find_spec('torch'):
        raise ValueError('Incomplete PyTorch runtime. Use a fresh NVIDIA Windows Portable folder.')
    run(['-c', 'import sys, torch; print("GPU:",torch.cuda.get_device_name(0) if torch.cuda.is_available() else "CUDA unavailable - check NVIDIA driver"); sys.exit(0 if torch.cuda.is_available() else 2)'])
    extra = alternates(comfy) if importlib.util.find_spec('yaml') else {}
    todo = []
    remaining = 0
    for spec in selected:
        if args.verify:
            print('Checking SHA256 if present:', Path(spec['path']).name)
        path, found = locate(comfy, spec, extra, args.verify)
        print('OK  ' if found else 'GET ', path.name)
        if not found:
            todo.append((spec, path))
            part = path.with_name(path.name + '.part')
            remaining += max(0, spec['size'] - (part.stat().st_size if part.is_file() else 0))
    free = shutil.disk_usage(root).free
    print(f'Models missing: {len(todo)}/{len(selected)}. Download: {remaining/GIB:.2f} GiB. Free: {free/GIB:.2f} GiB.')
    required = {'yaml':'PyYAML', 'PIL':'Pillow', 'aiohttp':'aiohttp', 'av':'av>=17.1', 'numpy':'numpy'}
    if 'tracking' in groups:
        required.update(cv2='opencv-contrib-python', scipy='scipy', transformers='transformers', mediapipe='mediapipe')
    if not args.check:
        if remaining + 2 * GIB > free:
            raise ValueError('Insufficient space. Keep 2 GiB free in addition to the download.')
        if not args.yes:
            print('Close ComfyUI before updating. See SETUP.md and model terms in installer/models.json.')
            if input('Install missing packages, models and extension? [D/N] ').strip().lower() not in ('d', 'y'):
                return 1
    ok = packages(required, args.check)
    ok = ffmpeg(root, args.check) and ok
    if ok and 'tracking' in groups:
        run(['-c', 'from transformers import Dinov2Model; from mediapipe.tasks.python.vision import PoseLandmarker'])
    if not args.check:
        # Keep a working base installation even if a large model transfer is interrupted.
        deploy(root, comfy, False)
        for i, (spec, target) in enumerate(todo, 1):
            print(f'[{i}/{len(todo)}] {target.name} ({spec["size"]/GIB:.2f} GiB)')
            fetch(spec, target)
    if args.check:
        ok = deploy(root, comfy, True) and ok
    if 'tracking' in groups:
        marker = root / '.altera-tools/tracking-enabled'
        if not args.check:
            marker.parent.mkdir(exist_ok=True)
            marker.touch()
        ok = marker.is_file() and ok
        if not (comfy / 'models/insightface/models/buffalo_l/w600k_r50.onnx').is_file():
            print('Optional legacy face correction disabled. Supply licensed buffalo_l weights separately.')
    if not ok or (args.check and todo):
        return 2
    print('Check OK.' if args.check else 'Ready. Run: ' + str(root / 'Porneste ALTERA Studio.bat'))
    return 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except (OSError, ValueError, subprocess.CalledProcessError, EOFError) as error:
        print('Setup failed:', error, file=sys.stderr)
        sys.exit(1)
