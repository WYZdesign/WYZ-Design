"""Generate src/lib/data/minio-galleries.json from the local MinIO disk tree.

Why static: Vercel serverless fetch to the Cloudflare-tunneled asset host gets
a 403 bot challenge, while browsers load the same URLs directly at 200. So the
album-images route serves listings from this committed manifest instead of a
live S3 listing. Regenerate after every MinIO sync:

  python scripts/gen-minio-manifest.py

Output shape:
  {"models": {"<FOLDER>": [url, ...]}, "events": {"<folder>": [url, ...]}}
Full-size images only (thumbnail *_t files excluded), sorted by name.
"""
import json
from pathlib import Path

ROOT = Path(r"W:\WYZ_Design_Site\minio_storage\m9333")
BASE = "https://minio.wyzmind.tech/m9333"
OUT = Path(__file__).resolve().parent.parent / "src" / "lib" / "data" / "minio-galleries.json"
EXCLUDED = {"MAKAYLA", "JAKALA", "NIISHA_+_PATRICK", "KATARA"}


def gallery(folder: Path, prefix: str):
    urls = []
    if not folder.is_dir():
        return urls
    for f in sorted(folder.iterdir()):
        if not f.is_file():
            continue
        if f.suffix.lower() not in {".webp", ".jpg", ".jpeg", ".png", ".avif"}:
            continue
        if f.stem.endswith("_t"):
            continue
        urls.append(f"{BASE}/{prefix}/{f.name}")
    return urls


def main():
    models = {}
    mroot = ROOT / "models"
    if mroot.is_dir():
        for d in sorted(mroot.iterdir()):
            if not d.is_dir() or d.name.upper() in EXCLUDED:
                continue
            urls = gallery(d, f"models/{d.name}")
            if urls:
                models[d.name] = urls
    events = {}
    eroot = ROOT / "events"
    if eroot.is_dir():
        for d in sorted(eroot.iterdir()):
            if not d.is_dir():
                continue
            urls = gallery(d, f"events/{d.name}")
            if urls:
                events[d.name] = urls
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({"models": models, "events": events}), encoding="utf-8")
    total = sum(len(v) for v in models.values()) + sum(len(v) for v in events.values())
    print(f"wrote {OUT} models={len(models)} events={len(events)} images={total} bytes={OUT.stat().st_size}")


if __name__ == "__main__":
    main()
