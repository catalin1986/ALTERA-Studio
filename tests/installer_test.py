"""Offline installer regression checks. Run from the repository root."""
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'installer'))
import install


class InstallerTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.comfy = self.root / 'ComfyUI_windows_portable/ComfyUI'

    def test_graph_coverage(self):
        graph = json.loads((install.SOURCE / 'h3_template.json').read_text())
        files = {v.replace('\\', '/') for node in graph.values()
                 for v in node['inputs'].values() if isinstance(v, str) and v.endswith('.safetensors')}
        self.assertEqual(files, {m['path'].split('/', 2)[2] for m in install.select('ugc')})
        self.assertEqual(len(install.select('photo')), 3)
        self.assertEqual(len(install.select('h3video')), 4)
        self.assertEqual(len(install.select('ugc,motion')), 7)
        self.assertEqual(len(install.select('core')), 0)
        self.assertRaises(ValueError, install.select, 'unknown')

    def test_integrity(self):
        all_files = install.select('all')
        self.assertEqual(len({m['path'] for m in all_files}), len(all_files))
        for m in all_files:
            self.assertRegex(m['sha256'], r'^[0-9a-f]{64}$')
            self.assertTrue(m['size'] > 0)
            self.assertTrue(m['url'].startswith(('https://huggingface.co/', 'https://storage.googleapis.com/')))
            self.assertNotIn('..', Path(m['path']).parts)
            self.assertFalse(Path(m['path']).is_absolute())

    def test_resume_and_existing_files(self):
        source = self.root / 'original'
        source.write_bytes(b'12345')
        m = dict(path='models/vae/test.bin', size=5, sha256=install.digest(source), pack='ugc', url='unused')
        dst, ready = install.locate(self.comfy, m, {}, True)
        self.assertFalse(ready)
        dst.parent.mkdir(parents=True)
        dst.with_name('test.bin.part').write_bytes(b'12345')
        with patch.object(install.subprocess, 'run', side_effect=AssertionError):
            install.fetch(m, dst)
        self.assertTrue(install.locate(self.comfy, m, {}, True)[1])
        dst.write_bytes(b'54321')
        self.assertRaises(ValueError, install.locate, self.comfy, m, {}, True)
        self.assertEqual(dst.read_bytes(), b'54321')
        extra = {'vae': [self.root]}
        source.rename(self.root / 'test.bin')
        self.assertTrue(install.locate(self.root / 'other', m, extra, True)[1])

    def test_update(self):
        self.assertFalse(install.deploy(self.root, self.comfy, True))
        self.assertFalse(self.comfy.exists())
        install.deploy(self.root, self.comfy, False)
        dest = self.comfy / 'custom_nodes/altera_studio'
        changed = dest / 'web/altera.js'
        changed.write_text('original')
        custom = dest / 'tracking/custom.png'
        custom.write_bytes(b'private')
        install.deploy(self.root, self.comfy, False)
        saved = list((self.root / '.altera-cache').rglob('altera.js'))
        self.assertEqual([f.read_text() for f in saved], ['original'])
        self.assertEqual(custom.read_bytes(), b'private')
        self.assertTrue(install.deploy(self.root, self.comfy, True))


if __name__ == '__main__':
    unittest.main()
