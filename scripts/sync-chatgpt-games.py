#!/usr/bin/env python3
"""Sync the self-hosted copies of the games whose source of truth lives
elsewhere: ChatGPT-hosted sites (*.chatgpt.site, fetched over HTTP) and Claude
artifacts (not fetchable over HTTP; exported to a folder first and passed with
--from). See chatgpt_ref_game.md.

    python3 scripts/sync-chatgpt-games.py                 # check all, write nothing
    python3 scripts/sync-chatgpt-games.py villainhitting  # check one
    python3 scripts/sync-chatgpt-games.py --apply         # write changes into the repo
    python3 scripts/sync-chatgpt-games.py --apply --prune # ...and delete files upstream dropped
    python3 scripts/sync-chatgpt-games.py santa-mission --from <export-dir> [--apply]
                                                          # Claude artifact, from exported files

Exit code: 0 = in sync (or applied), 1 = differences found in check mode, 2 = error.
Stdlib only. The script never commits or pushes.
"""
import argparse
import posixpath
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
SITE = "https://alanh0vx.github.io"
UA = "Mozilla/5.0 (sync-chatgpt-games)"

TEXT_EXT = {".html", ".css", ".js", ".mjs", ".json", ".svg"}
ASSET_EXT = (
    "webp|png|jpe?g|gif|svg|ico|mp3|wav|ogg|m4a|mp4|webm|json|js|mjs|css|"
    "woff2?|ttf|otf|glb|gltf|wasm"
)

# Cloudflare injects this bot-detection snippet into every HTML response of
# the upstream host; it 404s anywhere else, so it is always stripped.
CF_SCRIPT = re.compile(r"<script>\(function\(\)\{function c\(\).*?</script>", re.S)

# Site-wide mobile guard (no double-tap zoom, no accidental text selection on
# touch screens). Linked last in <head> of every mirrored game; see
# /mobile-guard.css. Its rules have minimal specificity, so game CSS still wins.
GUARD_LINK = '<link rel="stylesheet" href="../mobile-guard.css">'

VH_META = """<meta name="description" content="鵝頸橋底打小人！揀選4位打手、14款法器同16個小人，行足請神、稟告、打小人、祭白虎到擲筊八個儀式階段，打走霉運迎好運。手機／電腦即玩，支援中英文。">
<link rel="canonical" href="https://alanh0vx.github.io/villainhitting/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="打小人 Villain Hitting">
<meta property="og:locale" content="zh_HK">
<meta property="og:locale:alternate" content="en_GB">
<meta property="og:title" content="打小人｜香港鵝頸橋儀式遊戲 Villain Hitting">
<meta property="og:description" content="鵝頸橋底打小人！揀選4位打手、14款法器同16個小人，行足請神、稟告、打小人、祭白虎到擲筊八個儀式階段，打走霉運迎好運。手機／電腦即玩，支援中英文。">
<meta property="og:url" content="https://alanh0vx.github.io/villainhitting/">
<meta property="og:image" content="https://alanh0vx.github.io/villainhitting/og-cover.jpg">
<meta property="og:image:secure_url" content="https://alanh0vx.github.io/villainhitting/og-cover.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="林婆婆坐喺鵝頸橋底，手執拖鞋打紙小人，打小人遊戲封面。">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="打小人｜香港鵝頸橋儀式遊戲 Villain Hitting">
<meta name="twitter:description" content="鵝頸橋底打小人！揀選4位打手、14款法器同16個小人，行足請神、稟告、打小人、祭白虎到擲筊八個儀式階段，打走霉運迎好運。手機／電腦即玩，支援中英文。">
<meta name="twitter:image" content="https://alanh0vx.github.io/villainhitting/og-cover.jpg">
<meta name="twitter:image:alt" content="林婆婆坐喺鵝頸橋底，手執拖鞋打紙小人，打小人遊戲封面。">
"""

SE_META = """<link rel="canonical" href="https://alanh0vx.github.io/santa-express/">
<meta name="theme-color" content="#8f1d24">
<meta property="og:type" content="website">
<meta property="og:site_name" content="聖誕狂送！ Santa Express!">
<meta property="og:locale" content="zh_HK">
<meta property="og:locale:alternate" content="en_GB">
<meta property="og:title" content="聖誕狂送！ Santa Express!｜聖誕禮物工場街機遊戲">
<meta property="og:description" content="平安夜大危機！揀個聖誕老人，睇清小朋友訂單，拎貨、整禮物、包裝再送出，三分鐘內送得幾多得幾多。手機／電腦即玩，支援中英文。">
<meta property="og:url" content="https://alanh0vx.github.io/santa-express/">
<meta property="og:image" content="https://alanh0vx.github.io/santa-express/og-cover.jpg">
<meta property="og:image:secure_url" content="https://alanh0vx.github.io/santa-express/og-cover.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="聖誕狂送！Santa Express! 遊戲封面：聖誕老人同小朋友喺禮物工場。">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="聖誕狂送！ Santa Express!">
<meta name="twitter:description" content="平安夜大危機！揀個聖誕老人，睇訂單、整禮物、包裝送出，三分鐘內送得幾多得幾多。">
<meta name="twitter:image" content="https://alanh0vx.github.io/santa-express/og-cover.jpg">
"""


def villain_dynamic(texts):
    """game.js builds most asset paths by concatenation, so derive them from
    its data tables. Over-probing is fine: candidates that upstream does not
    have are skipped silently."""
    js = texts.get("game.js", "")
    hitters = re.search(r"const HITTERS=\[(.*?)\];", js, re.S)
    hitters = hitters.group(1) if hitters else ""
    rows = re.findall(r"\{id:[^}]*\}", hitters)
    ids = [re.search(r'id:"([^"]+)"', r).group(1) for r in rows]
    # sprite files are named after `asset` when a hitter has one, else `id`
    assets = [(re.search(r'asset:"([^"]+)"', r) or re.search(r'id:"([^"]+)"', r)).group(1) for r in rows]
    sounds = set(re.findall(r'sound:"([^"]+)"', js))
    npcs = len(re.findall(r"gender:", js))
    out = []
    for a in assets:
        out += [f"action/hitter-{a}-{i}.webp" for i in range(16)]
        out += [f"action/hitter-{a}-portrait.webp", f"action/hitter-{a}-look.webp", f"action/cutin-{a}.webp"]
    out += [f"action/weapon-{i}.webp" for i in range(len(sounds) + 4)]
    out += [f"action/ritual-{i}.webp" for i in range(12)]
    out += [f"audio/impact-{s}.wav" for s in sounds]
    out += [f"audio/battle-{i}.mp3" for i in ids]
    kinds = set(re.findall(r'"(\w+)"', " ".join(re.findall(r"const spriteMode=\{(.*?)\}", js))))
    kinds |= {"villain", "light", "pain", "heavy", "shock", "ko"}
    out += [f"portraits/{k}-{i}.webp" for k in kinds for i in range(npcs + 2)]
    return out


# dir -> config
#   upstream:    origin of the ChatGPT-hosted source of truth, or
#   artifact:    URL of the Claude artifact that is the source of truth; these
#                are skipped unless --from <dir> points at an export of it
#   local_only:  files that exist only in this repo; never fetched, never pruned
#   index_edits: (find, replace) pairs applied to upstream index.html after the
#                generic transforms; each `find` must match exactly once, else
#                the sync aborts so a human/Claude can re-check the page layout
#   dynamic:     optional fn(texts) -> extra candidate paths for assets whose
#                names are built at runtime
GAMES = {
    "buzz": {
        "upstream": "https://buzz-mosquito-mission-94460.orbulat.chatgpt.site",
        "local_only": [],
        "index_edits": [],
    },
    "hkmj": {
        "upstream": "https://mahjong-tea-house-hk.orbulat.chatgpt.site",
        "local_only": [".gitignore", "progress.md", "favicon.svg"],
        "index_edits": [
            (
                '<link rel="stylesheet" href="style.css"></head>',
                '<meta name="apple-mobile-web-app-capable" content="yes">'
                '<link rel="icon" type="image/svg+xml" href="./favicon.svg">'
                '<link rel="stylesheet" href="style.css"></head>',
            ),
        ],
    },
    "santa-express": {
        "artifact": "https://claude.ai/artifact/1udvb2MAKB62jfiKfhLdHt",
        "local_only": ["og-cover.jpg"],
        "index_edits": [
            # upstream has no social tags or cover image
            ('<link rel="stylesheet" href="style.css">', SE_META + '<link rel="stylesheet" href="style.css">'),
        ],
    },
    "santa-mission": {
        "artifact": "https://claude.ai/artifact/27hN7xvYfUWAA6VsAk4vUg",
        "local_only": ["vendor/three.min.js"],
        "index_edits": [
            # three.js r128 is vendored so the game makes no external requests
            (
                '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>',
                '<script src="vendor/three.min.js"></script>',
            ),
            # crawlers need absolute image URLs; an artifact has no URL of its own to rewrite
            (
                '<meta property="og:type" content="website">',
                '<link rel="canonical" href="https://alanh0vx.github.io/santa-mission/">\n'
                '<meta property="og:type" content="website">\n'
                '<meta property="og:url" content="https://alanh0vx.github.io/santa-mission/">',
            ),
            (
                '<meta property="og:image" content="thumb.jpg">',
                '<meta property="og:image" content="https://alanh0vx.github.io/santa-mission/thumb.jpg">',
            ),
            (
                '<meta name="twitter:image" content="thumb.jpg">',
                '<meta name="twitter:image" content="https://alanh0vx.github.io/santa-mission/thumb.jpg">',
            ),
            (
                'content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"',
                'content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"',
            ),
        ],
    },
    "villainhitting": {
        "upstream": "https://villain-hitting-ritual-arcade.orbulat.chatgpt.site",
        "local_only": [".nojekyll", "og-cover.jpg"],
        "index_edits": [
            ('<link rel="stylesheet" href="style.css', VH_META + '<link rel="stylesheet" href="style.css'),
        ],
        "dynamic": villain_dynamic,
    },
}


def fetch(origin, path):
    """Return bytes, or None when upstream does not have the file. The host
    answers unknown paths with 200 + the HTML app shell, so a text/html reply
    for a non-HTML path means 'missing'."""
    url = origin + "/" + ("" if path == "index.html" else urllib.parse.quote(path))
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                ctype = r.headers.get("Content-Type", "")
                data = r.read()
            if ctype.startswith("text/html") and not path.endswith(".html"):
                return None
            return data
        except urllib.error.HTTPError as e:
            if 400 <= e.code < 500:
                return None
            if attempt == 2:
                raise
        except (urllib.error.URLError, TimeoutError):
            if attempt == 2:
                raise
    return None


def clean(ref):
    ref = ref.strip().split("#")[0].split("?")[0]
    if not ref or re.match(r"^([a-z][a-z0-9+.-]*:|//)", ref, re.I):
        return None
    return ref


def resolve(base_file, ref, file_relative):
    ref = clean(ref)
    if ref is None:
        return None
    if ref.startswith("/"):
        p = posixpath.normpath(ref.lstrip("/"))
    elif file_relative or ref.startswith("."):
        p = posixpath.normpath(posixpath.join(posixpath.dirname(base_file), ref))
    else:
        p = posixpath.normpath(ref)
    if p.startswith("..") or p in (".", ""):
        return None
    return "index.html" if p.endswith("/") else p


def refs_in(path, text):
    """Yield (path, required) for everything `path` references."""
    ext = posixpath.splitext(path)[1]
    if ext == ".html":
        for m in re.finditer(r'(?:src|href|poster)\s*=\s*["\']([^"\']+)["\']', text):
            p = resolve(path, m.group(1), True)
            if p and re.search(rf"\.(?:{ASSET_EXT})$", p):
                yield p, True
    if ext in (".html", ".css"):
        for m in re.finditer(r"url\(\s*['\"]?([^'\")]+)['\"]?\s*\)", text):
            if not m.group(1).startswith("data:"):
                p = resolve(path, m.group(1), True)
                if p:
                    yield p, True
    if ext in (".js", ".mjs", ".html"):
        for m in re.finditer(r'(?:\bfrom|\bimport)\s*\(?\s*["\'](\.{1,2}/[^"\']+)["\']', text):
            p = resolve(path, m.group(1), True)
            if p:
                yield p, True
        # Plain string literals that look like asset paths: document-relative.
        for m in re.finditer(rf'["\'`]([\w@./-]+\.(?:{ASSET_EXT}))(?:\?[^"\'`]*)?["\'`]', text):
            p = resolve(path, m.group(1), False)
            if p:
                yield p, False


def rehost(name, cfg, text):
    """Point absolute self-links (canonical, og:image, in-game share link...)
    at this site instead of the upstream host."""
    if "upstream" not in cfg:
        return text
    here = f"{SITE}/{name}/"
    return text.replace(cfg["upstream"] + "/", here).replace(cfg["upstream"], here)


def transform_index(name, cfg, html):
    html, n = CF_SCRIPT.subn("", html)
    if "cdn-cgi" in html:
        raise RuntimeError(f"{name}: Cloudflare snippet changed shape; update CF_SCRIPT")
    for find, repl in cfg["index_edits"]:
        if html.count(find) != 1:
            raise RuntimeError(
                f"{name}: index.html edit anchor matched {html.count(find)}x (expected 1): {find[:70]!r} "
                "- upstream markup changed, re-check index_edits"
            )
        html = html.replace(find, repl)
    if html.count("</head>") != 1:
        raise RuntimeError(f"{name}: expected exactly one </head> to hook the mobile guard onto")
    html = html.replace("</head>", GUARD_LINK + "\n</head>")
    if "chatgpt.site" in html or "claude.ai" in html or "claudeusercontent" in html:
        raise RuntimeError(f"{name}: index.html still references its upstream host after transforms")
    return html


def sync(name, cfg, apply, prune, from_dir=None):
    root = REPO / name
    if from_dir:
        src = Path(from_dir).resolve()
        if not (src / "index.html").is_file():
            raise RuntimeError(f"{name}: no index.html in {src}")
        origin = f"export {src}"

        def get(p):
            f = (src / p).resolve()
            return f.read_bytes() if src in f.parents and f.is_file() else None

        exported = {p.relative_to(src).as_posix() for p in src.rglob("*") if p.is_file() and p.name != ".DS_Store"}
    else:
        if "upstream" not in cfg:
            print(f"== {name}  <-  {cfg['artifact']}\n   skipped: Claude artifact, sync with --from <export-dir> (see chatgpt_ref_game.md)")
            return False
        origin = cfg["upstream"] + "/"
        get = lambda p: fetch(cfg["upstream"], p)  # noqa: E731
        exported = set()
    local_only = set(cfg["local_only"])
    local = {
        p.relative_to(root).as_posix()
        for p in root.rglob("*")
        if p.is_file() and p.name != ".DS_Store"
    } - local_only

    got, missing, required = {}, set(), {"index.html"}
    todo = {"index.html"} | local | exported
    seen = set()
    dynamic_done = False
    with ThreadPoolExecutor(8) as pool:
        while todo:
            batch = sorted(todo - seen)
            seen |= todo
            todo = set()
            for path, data in zip(batch, pool.map(get, batch)):
                if data is None:
                    missing.add(path)
                    continue
                got[path] = data
                if posixpath.splitext(path)[1] in TEXT_EXT:
                    for ref, req in refs_in(path, data.decode("utf-8", "replace")):
                        if req:
                            required.add(ref)
                        if ref not in seen and ref not in local_only:
                            todo.add(ref)
            if not todo and not dynamic_done and cfg.get("dynamic"):
                dynamic_done = True
                texts = {
                    p: d.decode("utf-8", "replace")
                    for p, d in got.items()
                    if posixpath.splitext(p)[1] in TEXT_EXT
                }
                todo = {p for p in cfg["dynamic"](texts) if p not in seen}

    if "index.html" not in got:
        raise RuntimeError(f"{name}: could not fetch upstream index.html")
    for p in got:
        if posixpath.splitext(p)[1] in TEXT_EXT and cfg.get("upstream", "\0").encode() in got[p]:
            got[p] = rehost(name, cfg, got[p].decode("utf-8")).encode("utf-8")
    got["index.html"] = transform_index(name, cfg, got["index.html"].decode("utf-8")).encode("utf-8")

    changed = sorted(p for p in got if p in local and (root / p).read_bytes() != got[p])
    added = sorted(p for p in got if p not in local)
    stale = sorted(local & missing)
    broken = sorted((required & missing) - local_only)

    print(f"== {name}  <-  {origin}   ({len(got)} upstream files)")
    for label, items in (("changed", changed), ("new", added), ("gone upstream", stale), ("BROKEN REF upstream", broken)):
        for p in items:
            print(f"   {label:>20}: {p}")
    if not (changed or added or stale):
        print("   in sync")
        return False

    if apply:
        for p in changed + added:
            dest = root / p
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(got[p])
        if prune:
            for p in stale:
                (root / p).unlink()
        print(f"   applied: {len(changed)} changed, {len(added)} new" + (f", {len(stale)} pruned" if prune else ""))
        if stale and not prune:
            print("   (stale files kept; re-run with --prune to delete them)")
    return True


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("games", nargs="*", help="default: all (" + ", ".join(GAMES) + ")")
    ap.add_argument("--apply", action="store_true", help="write changes into the repo")
    ap.add_argument("--from", dest="from_dir", metavar="DIR", help="sync one game from an exported folder instead of HTTP (Claude artifacts)")
    ap.add_argument("--prune", action="store_true", help="with --apply, delete files upstream no longer has")
    args = ap.parse_args()
    unknown = [g for g in args.games if g not in GAMES]
    if unknown:
        ap.error("unknown game(s): " + ", ".join(unknown))
    if args.from_dir and len(args.games) != 1:
        ap.error("--from needs exactly one game")
    dirty = False
    try:
        for name in args.games or GAMES:
            dirty |= sync(name, GAMES[name], args.apply, args.prune, args.from_dir)
    except Exception as e:  # noqa: BLE001 - report and fail loudly
        print(f"ERROR: {e}", file=sys.stderr)
        return 2
    return 0 if (args.apply or not dirty) else 1


if __name__ == "__main__":
    sys.exit(main())
