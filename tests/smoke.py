"""Run with the ComfyUI interpreter from the repository root."""
import importlib, json, shutil, sys, tempfile, types
from pathlib import Path
from aiohttp import web

with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)
    nodes = root / "portable/ComfyUI/custom_nodes"
    shutil.copytree(Path("altera_studio"), nodes / "altera_studio")
    sys.path.insert(0, str(nodes))
    sys.modules["server"] = types.SimpleNamespace(
        PromptServer=types.SimpleNamespace(instance=types.SimpleNamespace(routes=web.RouteTableDef(), app=web.Application())))
    sys.modules["folder_paths"] = types.SimpleNamespace(models_dir=str(root / "models"))
    studio = importlib.import_module("altera_studio")
    projects = studio.projects
    assert projects.read_json(projects.CAT) == {"rev": 0, "items": []}
    uid, pid, ref, product = (str(i) * 32 for i in range(1, 5))
    item = dict(group=9, productId=pid, key=product, sku="PRIVATE-CODE",
                name="Wallet", views=[dict(key=product, name="Front")],
                commercial=dict(category="portofel", cta="Buy PRIVATE-CODE"))
    catalog = dict(rev=7, items=[item])
    projects.write_json(projects.CAT, catalog)
    projects.initialize_catalog()
    assert projects.read_json(projects.CAT) == catalog
    projects.write_json(studio.ROOT / (uid + ".json"), dict(name="Test", refs=[dict(key=ref)]))
    for k in (ref, product):
        (studio.ROOT / (k + ".png")).touch()
    for seconds in range(5, 61):
        for lang in ("ambient", "ro", "it", "en"):
            job = studio.auto_ugc.prepare(uid, dict(productId=pid, seconds=seconds, language=lang))
            assert sum(s["seconds"] for s in job["scenes"]) == seconds
            for scene in job["scenes"]:
                assert bool(scene["line"]) == (lang != "ambient")
                graph = studio.auto_ugc.graph(job, scene, job["refs"])
                assert "PRIVATE-CODE" not in json.dumps(graph)
                assert graph["21"]["inputs"]["audio"] == ["18", 0]
    print("Catalog initialization, preservation and 224 plans passed.")

    from PIL import Image
    import subprocess
    from unittest import TestCase
    check = TestCase()
    m = studio.auto_ugc
    logo = "5"*32
    Image.new("RGBA", (132, 76), "red").save(studio.ROOT / (logo+".png"))
    brand = dict(name="Sample", tone="premium", color="#122334", accent="#445566",
                 avoid="sale, card", logo=logo)
    lib = m.save_brand(dict(rev=0, brand=brand))
    bid = lib["saved"]
    with check.assertRaises(web.HTTPConflict):
        m.save_brand(dict(rev=0, brand=brand))
    with check.assertRaises(ValueError):
        m.save_brand(dict(rev=1, brand=brand))
    base = dict(productId=pid, seconds=8, format="demo", language="ambient")
    with check.assertRaises(ValueError):
        m.prepare(uid, dict(base, showLogo=True))
    base.update(brandId=bid, showLogo=True)
    with check.assertRaisesRegex(ValueError, "exclusă"):
        m.prepare(uid, dict(base, language="en"))
    preview = m.prepare(uid, dict(base, language="ro"))
    assert "cardul" in preview["scenes"][0]["line"]
    locked = dict(base, language="ro", planKey=preview["planKey"], seeds=[preview["scenes"][0]["seed"]])
    assert m.prepare(uid, locked)["scenes"] == preview["scenes"]
    m.save_brand(dict(rev=1, brand=dict(brand, id=bid, tone="calm", avoid="")))
    assert preview["brand"]["tone"] == "premium"
    with check.assertRaisesRegex(ValueError, "schimbat"):
        m.prepare(uid, locked)
    for style in m.FORMATS:
        for seconds in range(5, 61):
            for lang in ("ambient", "ro", "it", "en"):
                plan = m.prepare(uid, dict(base, format=style, seconds=seconds, language=lang))
                assert sum(s["seconds"] for s in plan["scenes"]) == seconds
                assert all(bool(s["line"]) == (lang != "ambient") for s in plan["scenes"])
                assert "PRIVATE-CODE" not in json.dumps(plan["scenes"])
                actions = " ".join(s["action"] for s in plan["scenes"])
                if style == "detail":
                    assert "card" not in actions
                elif seconds == 8 and style in ("auto", "demo"):
                    assert "card slot" in actions
    assert projects.read_json(projects.CAT) == catalog
    print("Brand revisions, preview consistency and 1120 branded plans passed.")
    if shutil.which("ffmpeg"):
        clip = "6"*32+".mp4"
        subprocess.run(["ffmpeg","-v","error","-f","lavfi","-i","color=black:s=360x640:r=24:d=2",
                        "-f","lavfi","-i","sine=frequency=440:duration=2","-c:v","libx264",
                        "-c:a","aac",str(m.DATA/clip)],check=True)
        out = m.finish(dict(seconds=2, scenes=[dict(file=clip, seconds=2)],
                            brand=preview["brand"], showLogo=True))
        with m.av.open(str(m.DATA/out)) as video:
            for i, frame in enumerate(video.decode(video=0)):
                if i in (0,47):
                    assert frame.to_image().getpixel((42,62))[0] > 220
            assert i == 47 and video.streams.audio
        print("Logo and audio export passed.")

    # A validated board drives H3 directly, with no second model call.
    for duration in range(5,61):
        request = dict(base, seconds=duration)
        draft = m.prepare(uid, request)
        fields = ("camera","note","beats","line")
        request.update(board=[{k:s[k] for k in fields} for s in draft["scenes"]],
                       seeds=[s["seed"] for s in draft["scenes"]])
        assert m.prepare(uid, request)["planKey"] == draft["planKey"]
    request["board"][0].update(camera="portrait", note="Glance at the lens.")
    request["board"][0]["beats"][1]="Turn the wallet slightly."
    edited=m.prepare(uid, request)
    request["planKey"]=edited["planKey"]
    replay=m.prepare(uid, request)
    assert edited["scenes"] == replay["scenes"]
    prompt=m.graph(replay,replay["scenes"][0],replay["refs"])["6"]["inputs"]["prompt"]
    assert "Glance at the lens." in prompt and "Turn the wallet slightly." in prompt
    with check.assertRaises(ValueError):
        m.prepare(uid, dict(request, guide="New brief"))
    del request["planKey"]
    for change in (dict(line="hello"),dict(note="Private code"),dict(beats=["One"]),
                   dict(camera="unknown"),dict(note="x"*321)):
        with check.assertRaises(ValueError):
            m.prepare(uid,dict(request,board=[dict(request["board"][0],**change),*request["board"][1:]]))
    import asyncio
    from unittest.mock import patch
    class Reply:
        def __init__(self,result):self.result=result
        async def __aenter__(self):return self
        async def __aexit__(self,*args):pass
        def raise_for_status(self):pass
        async def json(self):return self.result
        def get(self,path):
            return Reply(dict(models=[dict(name="qwen-32k:latest")]))
        def post(self,path,json):
            assert path == "/api/generate" and json["keep_alive"]==0
            assert "PRIVATE-CODE" not in json["prompt"]
            return Reply(dict(response='{"shot1":{"camera":"hands","note":"Hold steady.","move":"in","angle":"high","lens":"50","focus":"hands","speed":"slow"}}'))
    with patch.object(m.aiohttp,"ClientSession",return_value=Reply(None)):
        directed=asyncio.run(m.direct(uid,dict(base,preview=True,guide="Calm")))
        assert "Hold steady." in directed["scenes"][0]["motion"]
        assert "card slot" in directed["scenes"][0]["action"]
        with check.assertRaises(ValueError):
            asyncio.run(m.direct(uid,dict(base,seconds=20,preview=True)))
    print("Director, editable storyboard, 56 round trips and validation passed.")
    shot=directed["scenes"][0]
    assert shot["cameraMode"]=="ai" and "Dolly forward" in shot["motion"]
    row={k:shot[k] for k in ("camera","rig","aiCamera","cameraMode","note","line","beats")}
    req=dict(base,board=[row],seeds=[shot["seed"]],guide="Calm",model=directed["model"])
    assert m.prepare(uid,req)["planKey"]==directed["planKey"]
    row.update(cameraMode="manual",rig=dict(row["rig"]))
    for setting,options in m.CAMERA_OPTIONS.items():
        for value,text in options.items():
            row["rig"][setting]=value
            plan=m.prepare(uid,req)
            actual=m.graph(plan,plan["scenes"][0],plan["refs"])["6"]["inputs"]["prompt"]
            assert text in actual and "nearly stationary" not in actual
            assert "card slot" in actual and "No dialogue" in actual
        row["rig"][setting]="invalid"
        with check.assertRaises(ValueError):
            m.prepare(uid,req)
        row["rig"][setting]=shot["rig"][setting]
    with check.assertRaises(ValueError):
        m.prepare(uid,dict(req,planKey=directed["planKey"]))
    row.update(cameraMode="ai")
    assert m.prepare(uid,req)["planKey"]==directed["planKey"]
    print("Camera Director presets, manual controls, prompts and replay passed.")
