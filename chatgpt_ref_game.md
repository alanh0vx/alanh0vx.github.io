# Externally-authored reference games (ChatGPT sites + Claude artifacts)

Five games in this repo are **mirrors**. Their source of truth is either a site
built and hosted with ChatGPT (`*.chatgpt.site`) or a Claude artifact; the copy
here is what `https://alanh0vx.github.io/` serves. When the upstream game is
updated, re-sync the local copy and deploy.

| Local dir | Live URL | Upstream (source of truth) |
|---|---|---|
| `buzz/` | https://alanh0vx.github.io/buzz/ | https://buzz-mosquito-mission-94460.orbulat.chatgpt.site/ |
| `hkmj/` | https://alanh0vx.github.io/hkmj/ | https://mahjong-tea-house-hk.orbulat.chatgpt.site/ |
| `villainhitting/` | https://alanh0vx.github.io/villainhitting/ | https://villain-hitting-ritual-arcade.orbulat.chatgpt.site/ |
| `santa-mission/` | https://alanh0vx.github.io/santa-mission/ | https://claude.ai/artifact/27hN7xvYfUWAA6VsAk4vUg (Claude artifact, slug `09087a00-2317-4877-b490-325d3bef2b01`) |
| `santa-express/` | https://alanh0vx.github.io/santa-express/ | https://claude.ai/artifact/1udvb2MAKB62jfiKfhLdHt (Claude artifact, slug `07596e63-8793-4653-bfd5-98da2b0fe31b`) |

**Do not hand-edit game code in these directories** (`game.js`, `style.css`, game
markup, art, audio) — the next sync overwrites it. Gameplay changes belong
upstream. Anything that must differ locally goes into the sync script's config
(see "Local differences") so it is re-applied on every sync.

## Sync and deploy

When asked to "sync / update the ChatGPT games" (or told one of them changed):

```bash
python3 scripts/sync-chatgpt-games.py                  # 1. check the ChatGPT-hosted three, writes nothing
python3 scripts/sync-chatgpt-games.py --apply          # 2. write the changes (or name one game)
git diff --stat                                        # 3. review what changed
```

The plain run skips the Claude-artifact games (`santa-mission/`, `santa-express/`) — see "Syncing the Claude artifact" below.

4. **Smoke-test** each changed game in a browser (`python3 -m http.server 8377`
   from the repo root, then drive `http://localhost:8377/<dir>/` at desktop and
   phone size — recipe in `.claude/skills/verify/SKILL.md`). Pass = page renders,
   no JS errors, no failed requests other than `/favicon.ico`.
5. Commit (`<dir>: sync with upstream …`, one line on what changed) and
   `git push origin main` — GitHub Pages deploys automatically.

Exit codes of the script: `0` in sync / applied, `1` differences found (check
mode), `2` error. It never commits or pushes. Stdlib Python only.

Reading the report:

- `changed` / `new` — written by `--apply`.
- `gone upstream` — a local file upstream no longer serves. Kept by default;
  delete with `--apply --prune` once you have confirmed nothing still uses it.
- `BROKEN REF upstream` — upstream HTML/CSS/an `import` points at a file upstream
  itself does not have. Not ours to fix; mention it to the user.
- `ERROR … edit anchor matched 0x` — upstream changed the markup an
  `index_edits` entry hooks onto. Look at the new upstream `index.html`, update
  the anchor in `GAMES[...]["index_edits"]`, re-run.

## Syncing the Claude artifacts (`santa-mission/`, `santa-express/`)

A Claude artifact cannot be downloaded with `curl` (the page is a shell; the
content frame needs a token). Export it through the `claude-artifacts` MCP
server instead, then feed the export to the same script:

1. `list_files` with the slug (or the artifact URL) to see what it contains
   (`santa-mission`: 2 files; `santa-express`: 27 files, about 7.6 MB).
2. `read_file` with `slug` and **`paths: [every file listed]`** (not `path`, not
   `read_artifact`): each file is saved whole to disk and the result names the
   folder (`…/artifact-files/<slug>/`). Never retype the HTML from a
   `read_artifact` response. One `read_file` call carries at most 4 MiB, so
   split a large artifact across calls (for `santa-express`: text + audio +
   fonts in one, the `art/` images in two); all calls save into the same folder.
   Check the folder holds every listed file before syncing.
3. `python3 scripts/sync-chatgpt-games.py <dir> --from <that folder>`
   to see the diff, then again with `--apply`.
4. Smoke-test, commit, push — same as the other games.

Whether upstream changed is visible from `get_artifact` / `read_file`: compare
the reported `sha256` of `index.html` with
`shasum -a 256` of the export last synced (the local `index.html` differs by the
edits below, so compare via the script, which reports `in sync` or `changed`).

## How the script finds files

The host has no file listing, so `scripts/sync-chatgpt-games.py` crawls:

1. `index.html`, then everything it references (`src`/`href`, CSS `url()`, ES
   `import`s, and string literals in JS that look like asset paths), recursively.
2. Every file already in the local directory (catches anything the regexes miss).
3. Per-game `dynamic` hook for asset names built at runtime (see villainhitting).

Host quirk: an unknown path returns **`200 text/html`** (the app shell), not a
404. The script treats a `text/html` reply for a non-`.html` path as "missing".
Keep that in mind if you ever probe with `curl`.

**Blind spot:** a brand-new asset whose path is assembled by string
concatenation in JS, in a pattern no `dynamic` hook knows about, will not be
discovered. That is what the browser smoke test is for — a 404 there means:
add the pattern to the game's `dynamic` hook and re-sync.

## Local differences (re-applied automatically)

All games:

- **Cloudflare snippet stripped.** The host injects a
  `<script>(function(){function c(){…/cdn-cgi/challenge-platform/…</script>`
  block before `</body>`; it would 404 here.
- **Self-links re-hosted.** Every absolute upstream URL in text files becomes
  `https://alanh0vx.github.io/<dir>/` — canonical, `og:url`, `og:image`,
  `twitter:image`, and in-game share links (e.g. `GAME_LINK` in `buzz/game.js`).

- **Mobile guard linked.** `<link rel="stylesheet" href="../mobile-guard.css">`
  is added just before `</head>`: the site-wide stylesheet that turns off
  double-tap zoom (`touch-action: manipulation`) and accidental text selection
  on touch screens. Its selectors have minimal specificity, so a game's own
  `touch-action` / `user-select` rules still win.

Per game:

- **`buzz/`** — nothing else. 4 files; `og-buzz.jpg` comes from upstream.
- **`hkmj/`** — `index.html` gets `apple-mobile-web-app-capable` and a
  `favicon.svg` link added. Local-only files: `favicon.svg`, `.gitignore`,
  `progress.md` (git-ignored session notes). three.js is vendored under
  `vendor/` and comes from upstream.
- **`villainhitting/`** — upstream has no description/social tags, so the
  `VH_META` block in the script (description, canonical, Open Graph, Twitter
  card) is injected before the stylesheet link. Local-only files:
  `og-cover.jpg` (composed from the game's own art — regenerate if the look
  changes a lot) and `.nojekyll`. Most art/audio paths are built at runtime
  (`"action/hitter-"+asset+"-"+frame+".webp"`, `"portraits/"+kind+"-"+npc+".webp"`,
  `"audio/impact-"+sound+".wav"`, …); `villain_dynamic()` derives the candidates
  from the `HITTERS` / `WEAPONS` / `NPCS` tables in `game.js`. If the roster
  size or a counter in the description copy changes (4 hitters, 14 tools, 16
  villains), update the numbers in `VH_META` too.

- **`santa-mission/`** — registered in SimpleOS as **"Santa Mission"**; the
  upstream title *Santa: Operation Silent Night* is kept inside the game.
  three.js r128 is loaded from cdnjs upstream; here it is vendored as
  `vendor/three.min.js` (local-only, byte-identical to the cdnjs file) so the
  game makes no external requests. `index.html` also gets a canonical link,
  `og:url`, absolute `og:image` / `twitter:image` URLs and `viewport-fit=cover`.
  If upstream moves to another three.js version, the script aborts on the
  changed `<script>` anchor: vendor the new version and update the edit.
  Progress is saved in `localStorage` (`santa_ops_save`, `santa_ops_stage`).

- **`santa-express/`** — registered in SimpleOS as **"Santa Express"**. No
  external dependencies. Upstream has no social tags, so the `SE_META` block in
  the script (canonical, theme-color, Open Graph, Twitter card) is injected
  before the stylesheet link. Local-only file: `og-cover.jpg`, a 1200×630
  screenshot of the game's menu — retake it if the menu changes a lot.

`villianhitting/` (misspelled) is only a redirect stub to `villainhitting/` and
is not synced.

## Adding another ChatGPT-hosted game

1. Add an entry to `GAMES` in `scripts/sync-chatgpt-games.py` (`upstream`,
   `local_only`, `index_edits`, optional `dynamic`), create the directory, run
   `--apply <dir>`.
2. Smoke-test; add a `dynamic` hook if the browser shows 404s for assets.
3. Register it in SimpleOS (`os.registerApp` block in the root `index.html`,
   `category: 'external'`), add it to the table above and to `CLAUDE.md`.
