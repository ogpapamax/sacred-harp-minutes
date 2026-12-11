# Sacred Harp Singing Minutes App

> **Assistant/new session: read `SESSION.md` first.** Human readers: start below.

Single-file offline web app for taking minutes at shape-note singings.
Utah Sacred Harp · CC BY-SA 4.0 · vibe coded by Max Walker and Lumo.

**Live: https://ogpapamax.github.io/sacred-harp-minutes/** · repo: ogpapamax/sacred-harp-minutes
Current build: 2026-12-11.8 · sw cache v7

## Source layout (since .8 — the artifact is a build output)

- `src/template.html` — HTML + CSS with `/*__APP_JS__*/` and `build __BUILD__` markers
- `src/app.js` — all app logic; `/*__BOOKS__*/` and `/*__XREF__*/` markers replaced at build
- `src/books.json` — 5 books, 2,732 tunes: SH 2025 (Ivey), Cooper 2012, Christian Harmony 2010,
  Shenandoah Harmony, Valley Pocket Harmonist (source: minutes-tune-names.vercel.app)
- `src/xref91.json` — 1,144-entry 1991→2025 page remap (SH 1991 book chip dropped in .7; remap retained)
- `tools/build.py` — `python3 tools/build.py` builds singing-minutes.html (auto-versions `date.N`
  from CHANGELOG, or pass explicit version). Then **manually bump `shm-cache-vN` in sw.js**.
- `singing-minutes.html` — THE ARTIFACT. Don't edit by hand anymore; edit src/ and rebuild.
- `sw.js` — service worker, stale-while-revalidate
- `test_html_smoke.py` — parses book/xref data out of the BUILT html (works on minified format)
- `test_parser.py` — parser regression tests (Python-port fallback)
- `test_parser_harness.js` — parser tests against the REAL app.js under node (preferred)
- `test_render.py` — headless-Chromium end-to-end render test (Playwright)

Environment notes (this machine):
- node v22 installed userland at `~/.local/opt/node` — add to PATH first:
  `export PATH=~/.local/opt/node/bin:$PATH`
- Playwright + Chromium installed for the render test: `python3 test_render.py`
- `js_parse_check.py` — esprima syntax check of embedded JS
- `publish/` — exactly what GitHub Pages serves (app + tests + books.json, index redirect, .nojekyll)
- `publish/deploy.sh` — the update flow: `bash deploy.sh "commit message"` (needs `export GH_TOKEN=<PAT>`,
  token in 1Password, fine-grained, Contents: read/write, expires every 90 days)
- `_scratch_archive/` — 41 one-off dev scripts, kept for archaeology only

## Edit → test → deploy

1. Edit `src/app.js` (or template/books/xref)
2. Bump sw cache: `sed -i 's/shm-cache-vN/shm-cache-vN+1/' sw.js`
3. `python3 tools/build.py`
4. `python3 test_html_smoke.py && python3 js_parse_check.py && python3 test_parser.py`
5. `cp singing-minutes.html sw.js test_html_smoke.py src/app.js src/books.json publish/`
6. `export GH_TOKEN=<token from 1Password>`
7. `bash publish/deploy.sh "what changed"`
8. On phones: reload the page twice (first fetches, second confirms SW picked it up).
   CHANGELOG.md gets a new `## version` block at top (build.py reads it for auto-versioning).

## Features
- Book chips (tap one; change anytime for multi-book singings; tags SH/CB/CH/ShH/VPH shown constantly)
- Parser: "334 Max" or "Max 334", bare numbers, "Opener 146"/"Closer 178t" labels, "(Break)" rows,
  name-only note rows; suffix leniency (bare 25 -> 25t/25b when unambiguous); 1991-number habit via XREF91
- Autosave to localStorage (schema v2, migrates v1); entries survive crashes and offline use
- Facebook post builder: intro (*Singing Name* — On DATE, N singers sang M songs in DURATION at LOCATION.
  Hosted by HOST; We sang from BOOKS; KEYERS keyed [keyers = pitch-setters]) + tagged minutes list; copy-all button
- Footer: org name, CC BY-SA 4.0, credit to minutes-tune-names source, vibe-code credit, email contact
  (SimpleLogin alias: sacredharpminutesapp.1fzxv@slmails.com — no phone in public code)
- iOS: keyboard-aware entry dock (visualViewport shift), non-sticky header on phones, New Singing
  clears all fields except book chips

## Known state
Published and verified on iOS. Offline load in Safari *tabs* is flaky (iOS evicts SW storage) —
Add to Home Screen is the recommended install path; recovery: wipe ogpapamax.github.io website
data, reload twice on Wi-Fi. Future work: node-based parser harness, per-song caller field if needed.
