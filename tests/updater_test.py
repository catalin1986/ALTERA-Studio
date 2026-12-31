"""Run with the portable interpreter. Add --live to test against GitHub in a sandbox."""
import asyncio
import json
from pathlib import Path
import shutil
import sys
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import patch
from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'altera_studio'))
import updater as u

LIVE = '--live' in sys.argv
if LIVE:
    sys.argv.remove('--live')


class UpdateTest(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.src = u.NODE
        self.node = self.root / 'portable/ComfyUI/custom_nodes/altera_studio'
        shutil.copytree(self.src, self.node)
        self.info = u.manifest((self.src / u.VERSION).read_bytes())
        self.original = {name: (self.src/name).read_bytes() for name in u.FILES}
        for name, data in self.original.items():
            self.assertEqual(self.info['files'][name], u.digest(data), name)
        self.modified = ['web/altera.js', 'projects.py']
        for name in self.modified:
            (self.node / name).write_bytes(b'old')
        old = dict(self.info, version='0.0.1')
        (self.node / u.VERSION).write_text(json.dumps(old))
        self.private = []
        for relative in ('Characters/profile.json', 'Characters/ref.png', 'Projects/project.json',
                         'Products/catalog.json', 'Projects/video.mp4', 'Campaigns/ad.json',
                         'ALTERA-models.txt', 'portable/ComfyUI/custom_nodes/altera_studio/tracking/face.task'):
            f = self.root / relative
            f.parent.mkdir(exist_ok=True, parents=True)
            f.write_bytes(b'private')
            self.private.append(f)
        self.enterContext(patch.object(u, 'NODE', self.node))
        if not LIVE:
            self.enterContext(patch.object(u, 'latest', return_value=('a'*40, self.info)))
            self.enterContext(patch.object(u, 'remote_file', side_effect=lambda commit, name:self.original[name]))
        self.queue = 0
        self.projects = SimpleNamespace(lock=asyncio.Lock())
        self.active = {}
        server = SimpleNamespace(prompt_queue=SimpleNamespace(get_tasks_remaining=lambda:self.queue))
        routes = web.RouteTableDef()
        app = web.Application()
        server.app = app
        self.restarted = asyncio.Event()
        u.register(routes, web, self.root/'Characters', self.projects, SimpleNamespace(active=self.active),
                   server, self.restarted.set)
        app.add_routes(routes)
        self.client = TestClient(TestServer(app))
        await self.client.start_server()
        self.addAsyncCleanup(self.client.close)
        self.url = '/altera/update'

    async def asyncTearDown(self):
        for f in self.private:
            self.assertEqual(f.read_bytes(), b'private')

    async def test_install(self):
        status = await self.client.get(self.url)
        self.assertEqual(status.status, 200, await status.text())
        info = await status.json()
        self.assertTrue(info['available'])
        self.assertEqual(info['latest'], self.info['version'])
        body = {'commit':info['commit']}
        headers = {'Origin':str(self.client.make_url('/')).rstrip('/'), 'X-Altera-Update':info['token']}

        async def submit():
            return await self.client.post(self.url, json=body, headers=headers)

        self.assertEqual((await self.client.post(self.url, json=body)).status,403)
        self.assertEqual((await self.client.post(self.url, json=body, headers=dict(headers, Origin='https://invalid.example'))).status,403)
        self.queue = 1
        self.assertEqual((await submit()).status,409)
        self.queue = 0
        self.active['x'] = True
        self.assertEqual((await submit()).status,409)
        self.active.clear()
        async with self.projects.lock:
            self.assertEqual((await submit()).status,409)
        r = await submit()
        self.assertEqual(r.status,200,await r.text())
        result = await r.json()
        self.assertTrue(result['restart'])
        self.assertTrue(result['automatic'])
        pending = await (await self.client.get(self.url + '/status')).json()
        self.assertEqual(pending['instance'], info['instance'])
        self.assertEqual((await self.client.post('/api/prompt')).status, 503)
        self.assertFalse(self.restarted.is_set())
        await asyncio.wait_for(self.restarted.wait(), timeout=4)
        backup = self.root / 'Backups/Updates' / result['backup']
        for name in self.modified:
            self.assertEqual((backup/name).read_bytes(),b'old')
            self.assertEqual(u.digest((self.node/name).read_bytes()),u.digest(self.original[name]))
        self.assertEqual((await submit()).status,409)

    def test_flags(self):
        args = ['C:/My Studio/python.exe', '-s', 'ComfyUI/main.py', '--port', '8190']
        self.assertEqual(u.restart_args(args + ['--auto-launch', '--disable-auto-launch']),
                         args + ['--disable-auto-launch'])

    def test_bad_hash(self):
        with patch.object(u,'remote_file',return_value=b'wrong'):
            self.assertRaises(ValueError,u.stage,self.node,'a'*40,self.info)
        self.assertEqual((self.node/'web/altera.js').read_bytes(),b'old')

    def test_rollback(self):
        payload = {name:self.original[name] for name in self.modified}
        payload[u.VERSION] = (self.src/u.VERSION).read_bytes()
        real = u.replace
        def fail(path,data):
            if path.name=='projects.py':
                raise PermissionError()
            real(path,data)
        with patch.object(u,'replace',side_effect=fail):
            self.assertRaisesRegex(ValueError,'restaurate',u.apply,self.node,self.root/'snapshots',payload,'old','new')
        for name in self.modified:
            self.assertEqual((self.node/name).read_bytes(),b'old')
        self.assertRaises(ValueError,u.apply,self.node,self.root/'snapshots',{'../bad':b'x',u.VERSION:b'x'},'old','new')


if __name__ == '__main__':
    unittest.main()
