#!/usr/bin/env python3
"""Download only the explicitly reviewed open-license visual references.
No network access during normal game execution. Requires Pillow.
Run from any directory; never changes game assets or pushes to GitHub.
"""
import argparse
import hashlib
import io
import json
import os
import sys
import time
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent
INDEX = ROOT / "index.json"
MANIFEST = ROOT / "manifest.json"
MAX_BYTES = 20 * 1024 * 1024
ALLOWED_HOSTS = {"collectionapi.metmuseum.org", "images.metmuseum.org",
                 "thumb.wikimedia.org", "upload.wikimedia.org"}
LICENSES = {"CC0-1.0", "CC-BY-SA-4.0"}

def check_url(url):
    u = urlsplit(url)
    if u.scheme != "https" or u.hostname not in ALLOWED_HOSTS or u.username or u.password:
        raise ValueError("Unapproved image host: " + url)

def local_path(r):
    p = (ROOT / r["local_path"]).resolve()
    if ROOT / "images" not in p.parents or p.suffix.lower() not in (".jpg", ".jpeg", ".png"):
        raise ValueError("Invalid image path: " + str(p))
    return p

def describe(data):
    from PIL import Image
    if not data or len(data) > MAX_BYTES:
        raise ValueError("Invalid image byte length")
    with Image.open(io.BytesIO(data)) as im:
        fmt = im.format
        im.verify()
    with Image.open(io.BytesIO(data)) as im:
        im.load()
        w, h = im.size
    if fmt not in ("JPEG", "PNG") or min(w,h) < 128:
        raise ValueError("Unexpected format or size")
    return {"sha256": hashlib.sha256(data).hexdigest(),
            "bytes": len(data), "width": w, "height": h, "format": fmt}

def fetch(url):
    check_url(url)
    req = Request(url, headers={"User-Agent": "MartialClashHistoricalReference/1.0 (+https://github.com/m-of-ead/martial-clash-three-kingdoms)", "Accept": "image/jpeg,image/png"})
    with urlopen(req, timeout=25) as resp:
        check_url(resp.geturl())
        if resp.status != 200 or not resp.headers.get_content_type().startswith("image/"):
            raise ValueError("Not an image response")
        return resp.read(MAX_BYTES + 1)

def write_json(path, data):
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp, path)

def gallery(records, manifest):
    lines = ["# 本地历史参考图册", "", "仅包含已实际读取、解码并校验的本地文件。来源和许可见 [CREDITS](CREDITS.md)。", ""]
    by_id = {r["id"]: r for r in records}
    for row in manifest:
        if row.get("status") != "verified":
            continue
        r = by_id[row["id"]]
        lines += [f"## {r['id']} · {r['title']}", "",
                  f"![{r['title']}]({r['local_path']})", "",
                  f"{r['date']} · {r['evidence']} · {r['purpose']}", "",
                  f"{r['credit']} · [{r['license']}]({r['license_url']}) · [来源]({r['source_page']})", ""]
    (ROOT / "LOCAL-GALLERY.md").write_text("\n".join(lines) + "\n", encoding="utf-8")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--verify", action="store_true", help="Read and validate local files against manifest; never downloads.")
    args = ap.parse_args()
    records = json.loads(INDEX.read_text(encoding="utf-8"))["records"]
    old = {}
    if MANIFEST.exists():
        old = {r["id"]: r for r in json.loads(MANIFEST.read_text(encoding="utf-8"))["records"]}
    if args.verify and not MANIFEST.exists():
        print("No manifest; local images have not been materialized.", file=sys.stderr)
        return 1
    output = []
    failures = 0
    for r in records:
        row = {"id": r["id"], "path": r["local_path"], "source": r["source_page"],
               "image_url": r["image_url"], "license": r["license"],
               "license_url": r["license_url"], "credit": r["credit"]}
        try:
            if r["rights_status"] != "approved-for-reference-download" or r["license"] not in LICENSES:
                raise ValueError("Image rights not approved")
            p = local_path(r)
            prev = old.get(r["id"], {})
            if p.exists():
                meta = describe(p.read_bytes())
                if prev.get("status") != "verified" or prev.get("sha256") != meta["sha256"] or prev.get("image_url") != r["image_url"]:
                    raise ValueError("Existing file not verified against manifest; inspect manually, do not overwrite")
            else:
                if args.verify:
                    raise FileNotFoundError(str(p))
                data = fetch(r["image_url"])
                meta = describe(data)
                if p.suffix.lower() in (".jpg", ".jpeg") and meta["format"] != "JPEG":
                    raise ValueError("Unexpected PNG at JPEG destination")
                p.parent.mkdir(parents=True, exist_ok=True)
                tmp = p.with_suffix(p.suffix + ".tmp")
                tmp.write_bytes(data)
                os.replace(tmp, p)
                time.sleep(0.7)
            row.update(meta, status="verified")
            print("OK", r["id"], meta["width"], "x", meta["height"])
        except Exception as exc:
            failures += 1
            row.update(status="failed", error=str(exc))
            print("FAIL", r["id"], str(exc), file=sys.stderr)
        output.append(row)
    if not args.verify:
        write_json(MANIFEST, {"schema":"visual-reference-manifest-v1", "records": output})
        gallery(records, output)
    print(f"Verified {len(records)-failures}/{len(records)}; failed {failures}")
    return 1 if failures else 0

if __name__ == "__main__":
    raise SystemExit(main())
