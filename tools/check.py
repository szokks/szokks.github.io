"""Vérifie les deux sorties de Cléo sans modifier le dépôt."""
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
NODE = shutil.which("node")


def verify(folder, prefix):
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run([sys.executable, str(ROOT / "tools/build.py"), tmp, prefix], check=True)
        for file in Path(tmp).rglob("*"):
            if not file.is_file():
                continue
            tracked = folder / file.relative_to(tmp)
            if file.read_bytes() != tracked.read_bytes():
                raise ValueError(f"Sortie à reconstruire : {tracked}")
            source = file.read_text(encoding="utf-8")
            if file.suffix == ".js":
                if NODE:
                    subprocess.run([NODE, "--check", str(file)], check=True)
                descriptor, factory = source.split("window.__cleoDef(", 1)[1].split(", function(DCLogic)", 1)
                page = json.loads(descriptor)
                assert "class Component extends DCLogic" in factory
                assert "PROFILE_MENU" not in page["body"]
                assert "edit-profile" in page["body"]
                assert "new Function(" not in source
                if prefix:
                    assert not re.search(r"""['"]assets/img/""", factory)
                for asset in re.findall(r"assets/img/[a-f0-9]+\.webp", source):
                    assert (ROOT / asset).is_file(), asset
            if file.suffix == ".html":
                assert "{{COMPONENT}}" not in source
                assert "{{CHOIX}}" not in source
                if NODE:
                    for script in re.findall(r"<script>(.*?)</script>", source, re.S):
                        subprocess.run([NODE, "--check"], text=True, input=script, check=True)


if __name__ == "__main__":
    verify(ROOT, "")
    verify(ROOT / "v2", "../")
    print("Racine et aperçu vérifiés.")
