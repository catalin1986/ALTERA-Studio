"""Generate the extension manifest before publishing a version."""
import json
from pathlib import Path
import sys

node = Path(__file__).resolve().parents[1] / 'altera_studio'
sys.path.insert(0, str(node))
from updater import FILES, VERSION, digest, manifest, version

path = node / VERSION
data = dict(format=1, version=sys.argv[1],
            files={name: digest((node / name).read_bytes()) for name in FILES})
raw = json.dumps(data, indent=2) + '\n'
manifest(raw)
if path.exists():
    previous = json.loads(path.read_text('utf8'))
    if previous != data and version(previous['version']) >= version(data['version']):
        raise SystemExit('Increase the release version.')
path.write_bytes(raw.encode())
print(data['version'], len(FILES), 'files')
