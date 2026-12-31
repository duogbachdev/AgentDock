"""Pack a clean, unpacked Windows build. Never ship per-user state or a setup marker."""
import hashlib
import json
from pathlib import Path
import sys
import zipfile

out = Path(sys.argv[1])
version = json.loads(Path("package.json").read_text(encoding="utf-8"))["version"]
base = out / "win-unpacked"
prefix = f"AgentDock-{version}-win-x64"
setup = out / (prefix + "-setup.exe")
portable = out / (prefix + "-portable.zip")
blockmap = setup.with_suffix(".exe.blockmap")
for item in (setup, blockmap, base / "AgentDock.exe", base / "resources/app-update.yml", base / "resources/app.asar"):
    if not item.is_file():
        raise RuntimeError(f"Missing {item}")
files = sorted(p for p in base.rglob("*") if p.is_file())
if any(p.is_symlink() or p.name.lower() in ("auth.json", "accounts.json", "desktop-options.json", "agentdock-nsis.txt") or p.suffix.lower() in (".dpapi", ".pem", ".key", ".jsonl", ".log") for p in files):
    raise RuntimeError("Unexpected files in the portable folder")
with zipfile.ZipFile(portable, "w", zipfile.ZIP_DEFLATED, compresslevel=5) as archive:
    for file in files:
        archive.write(file, file.relative_to(base).as_posix())
with zipfile.ZipFile(portable) as archive:
    if archive.testzip() or len(archive.namelist()) != len(files):
        raise RuntimeError("ZIP verification failed")
print("ZIP verified", len(files), "files")
with (out / "SHA256SUMS.txt").open("w", encoding="ascii", newline="\n") as sums:
    for file in (setup, portable, blockmap):
        with file.open("rb") as stream:
            digest = hashlib.file_digest(stream, "sha256").hexdigest()
        sums.write(f"{digest}  {file.name}\n")
        print(digest, file.name)
