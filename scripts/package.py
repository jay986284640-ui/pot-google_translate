from json import loads
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parents[1]
manifest = loads((root / "info.json").read_text(encoding="utf-8"))
destination = root / "dist" / (manifest["id"] + ".potext")
destination.parent.mkdir(exist_ok=True)

members = ("info.json", "main.js", manifest["icon"], "LICENSE", "NOTICE")
with ZipFile(destination, "w", compression=ZIP_DEFLATED) as package:
    for filename in members:
        package.write(root / filename, filename)

with ZipFile(destination) as package:
    if package.testzip() is not None or set(package.namelist()) != set(members):
        raise RuntimeError("Invalid Pot plugin archive")
print(destination)
