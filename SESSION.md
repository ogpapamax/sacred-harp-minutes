# SESSION INSTRUCTIONS — read this FIRST, before anything else

## 0. STARTUP CONTRACT — do this before ANY work
After reading this file, output a STARTUP REPORT answering these four facts, then WAIT
for the user to say "go" (or similar) before doing anything else:

1. **Current build stamp** and sw-cache version (from CHANGELOG.md top entry and sw.js).
2. **The five book names and tune counts** (from src/books.json), plus total tunes and xref entries.
3. **The test-gate commands** that must pass before any commit, and which need node.
4. **The two hard rules**: how singing-minutes.html may be changed, and what must be bumped on every deploy.

Any wrong or missing answer means you haven't actually read the files — go back and re-read.
Skipping this report or bluffing an answer is a contract violation; the user should paste
this section back at you.

---

You (the assistant) are resuming work on the Sacred Harp Minutes app. Follow this file
top to bottom before doing anything else. Last updated: 2026-12-11 (build 2026-12-11.11).

## 1. Orientation (do these in order)
1. Read `README.md` — project layout, features, edit→test→deploy runbook, environment notes.
2. Read the top entries of `CHANGELOG.md` — current version and recent decisions.
3. Read `src/` — that is the SOURCE OF TRUTH:
   - `src/template.html` — HTML + CSS with `/*__APP_JS__*/` and `build __BUILD__` markers
   - `src/app.js` — ALL app logic (contains `/*__BOOKS__*/` and `/*__XREF__*/` markers)
   - `src/books.json` — the 5 tune books (SH 2025, Cooper 2012, Christian Harmony 2010,
     Shenandoah, Valley Pocket Harmonist; 2,732 tunes)
   - `src/xref91.json` — 1991→2025 page remap (1,144 entries)

## 2. Hard rules
- **NEVER edit `singing-minutes.html` directly.** It is a BUILD OUTPUT. Edit `src/`, then rebuild:
  `python3 tools/build.py` (auto-versions from CHANGELOG; or `python3 tools/build.py 2026-12-11.N`).
- **Bump `shm-cache-vN` in `sw.js` on EVERY deploy** (sed one-liner in README). Without it, phones
  keep the stale version forever.
- `publish/` is exactly what GitHub Pages serves. Mirror changed files into it before committing.
- Don't resurrect removed features without asking: SH 1991 book chip was deliberately dropped
  (its xref remap STAYS); phone number in footer was deliberately replaced with a SimpleLogin
  email alias; commit identity is `ogpapamax@users.noreply.github.com` (email-privacy is ON).

## 3. Environment quirks (this machine)
- node lives at `~/.local/opt/node/bin` — NOT on default PATH. Run:
  `export PATH=~/.local/opt/node/bin:$PATH` before `node ...`
- Playwright + Chromium installed for the render test.
- esprima for `js_parse_check.py`: `pip3 install --user --break-system-packages esprima`.

## 4. Test gate — run ALL of these before any commit
```
export PATH=~/.local/opt/node/bin:$PATH
python3 tools/build.py
python3 js_parse_check.py          # refuses to pass on syntax errors (has caught one)
python3 test_html_smoke.py         # book/xref data integrity in the BUILT html
node test_parser_harness.js        # parser tests against the REAL app.js
python3 test_parser.py             # Python-port fallback (skip if node present)
python3 test_render.py             # headless end-to-end render test
```
Known-good expectations: 5 books [593, 613, 672, 468, 386 tunes], xref 1144 entries,
"334 Max" is the canonical example (NOT "25t Max" — 25t doesn't exist in SH 2025),
365→364 Southwell via xref, bare "50" stays ambiguous in SH 2025 by design,
first run auto-selects SH 2025.

## 5. Where things are elsewhere
- Home Computer Handbook → `How-To/github-pages-deployment.md`: account facts, 1Password TOTP,
  90-day PAT lifecycle, deploy command, iOS install/recovery, troubleshooting table.
- `publish/deploy.sh` needs `export GH_TOKEN='<token from 1Password>'` once per terminal session.
- Stale copy at `/data/singing-minutes.html` (phone staging) — refresh if user asks.

## 6. Conventions
- User is Max, PMO director, Salt Lake City Sacred Harp community. Committed to the project:
  Utah Sacred Harp, CC BY-SA 4.0, footer credit to minutes-tune-names project.
- Domain vocabulary: the person who chooses songs = caller/leader (per-entry, parsed from
  "334 Max"); keyers = pitch-setters (singing-level field). Don't conflate them.
- Write one `## version` CHANGELOG block per build (build.py reads it for auto-versioning).
- Tests failing = stop and fix; do not ship around them. The test gate has already caught
  two real defects — trust it.
