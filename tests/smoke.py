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
