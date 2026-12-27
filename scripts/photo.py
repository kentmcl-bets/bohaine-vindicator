#!/usr/bin/env python3
"""Find and prepare a public-domain photo for a story. Needs Pillow.

  photo.py search OUTDIR "query" ["query" ...]   short queries work best (2-3 words); numbered contact sheet (sheet.jpg) + candidates.json
  photo.py save OUTDIR N DEST.jpg [--crop L,T,R,B]   black and white, 1280px wide at most; prints the credit facts
                                                 (crop is in fractions of the picture, e.g. 0,0.1,1,0.8)
  photo.py attach EDITION.json ITEM_SLUG PHOTO.jpg CANDIDATES_DIR N "alt" "caption" "credit"
                                                 adds the photo to that story (writes the file in one step)

Source: Wikimedia Commons (it mirrors the National Archives, Library of Congress and many museums). Only public domain, CC0 and "no known restrictions".
Exits 2 when nothing was found, so a caller can go ahead without a photo.
"""
import io, json, os, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageOps

UA = {"User-Agent": "BohaineVindicator/1.0 (https://bohainevindicator.com)"}
OK = re.compile(r"public domain|^pd\b|^cc0|no (known )?restrictions|^pdm", re.I)
MAX = 16


def get(url, timeout=12):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout).read()


def strip(s):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s or "")).strip()[:200]


def commons(q):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({
        "action": "query", "format": "json", "generator": "search", "gsrnamespace": 6, "gsrsearch": q, "gsrlimit": 20,
        "prop": "imageinfo", "iiprop": "url|extmetadata|size|mime", "iiurlwidth": 1280})
    d = {}
    for wait in (0, 3, 6):
        time.sleep(wait)
        d = json.loads(get(url))
        if "error" not in d:
            break
    if "error" in d:
        raise RuntimeError(d["error"].get("code", "search error"))
    out = []
    for p in sorted(d.get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 0)):
        i = p["imageinfo"][0]
        m = {k: strip(v.get("value") if isinstance(v.get("value"), str) else "") for k, v in i.get("extmetadata", {}).items()}
        if not i["mime"].startswith("image/") or i["width"] < 800 or not OK.search(m.get("LicenseShortName", "")):
            continue
        out.append({"title": p["title"][5:], "image": i["thumburl"], "page": i["descriptionurl"], "license": m["LicenseShortName"],
                    "artist": m.get("Artist", ""), "date": m.get("DateTimeOriginal", ""), "via": "Wikimedia Commons"})
    return out


def search(out, queries):
    os.makedirs(out, exist_ok=True)
    found, seen = [], set()
    for q in queries:
        try:
            rows = commons(q)
        except Exception as e:
            print(f"search failed for {q!r}: {str(e)[:80]}", file=sys.stderr)
            continue
        print(f"{q!r}: {len(rows)} usable")
        for r in rows[: max(4, MAX // len(queries))]:
            if r["image"] not in seen:
                seen.add(r["image"])
                found.append(r)

    def load(r):
        try:
            return r, Image.open(io.BytesIO(get(r["image"]))).convert("L")
        except Exception:
            return r, None

    with ThreadPoolExecutor(6) as ex:
        got = [(r, im) for r, im in ex.map(load, found[:MAX]) if im]
    if not got:
        print("no candidates")
        sys.exit(2)
    rows = (len(got) + 3) // 4
    sheet = Image.new("L", (4 * 400, rows * 340), 70)
    for n, (r, im) in enumerate(got):
        im.save(f"{out}/{n}.png")
        t = im.copy()
        t.thumbnail((390, 305))
        sheet.paste(t, (n % 4 * 400 + 5, n // 4 * 340 + 28))
        ImageDraw.Draw(sheet).text((n % 4 * 400 + 8, n // 4 * 340 + 4), f"#{n}", fill=255, font_size=20)
        print(f"#{n} {r['title'][:90]} | {r['license']} | {r['artist'][:50]} | {r['via']}")
    sheet.save(f"{out}/sheet.jpg", quality=85)
    json.dump([r for r, _ in got], open(f"{out}/candidates.json", "w"), indent=1)
    print(f"sheet: {out}/sheet.jpg")


def save(out, n, dest, crop=None):
    r = json.load(open(f"{out}/candidates.json"))[int(n)]
    im = Image.open(f"{out}/{n}.png").convert("L")
    if crop:
        l, t, rt, b = (float(x) for x in crop.split(","))
        w, h = im.size
        im = im.crop((int(l * w), int(t * h), int(rt * w), int(b * h)))
    im = ImageOps.autocontrast(im, cutoff=1)
    im.thumbnail((1280, 1280))
    os.makedirs(os.path.dirname(dest) or ".", exist_ok=True)
    im.save(dest, quality=82, optimize=True, progressive=True)
    print(json.dumps({"size": im.size, "kb": os.path.getsize(dest) // 1024, **r}, indent=1))


def attach(edition, slug, photo, out, n, alt, caption, credit):
    d = json.load(open(edition))
    item = next((i for i in d["items"] if i["slug"] == slug), None)
    if not item:
        sys.exit(f"no story {slug!r} in {edition}")
    Image.open(photo).verify()
    page = json.load(open(f"{out}/candidates.json"))[int(n)]["page"]
    item["image"] = {"file": os.path.basename(photo), "alt": alt, "caption": caption, "credit": credit, "page": page}
    with open(edition + ".tmp", "w") as f:
        json.dump(d, f, indent=2, ensure_ascii=False)
        f.write("\n")
    os.replace(edition + ".tmp", edition)
    print(f"attached {os.path.basename(photo)} to {slug}")


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) >= 3 and a[0] == "search":
        search(a[1], a[2:])
    elif len(a) >= 4 and a[0] == "save":
        save(a[1], a[2], a[3], a[5] if len(a) > 5 and a[4] == "--crop" else None)
    elif len(a) == 9 and a[0] == "attach":
        attach(*a[1:])
    else:
        sys.exit(__doc__)
