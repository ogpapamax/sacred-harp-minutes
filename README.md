# Sacred Harp Singing Minutes App

Single-file offline web app for taking minutes at shape-note singings.
Utah Sacred Harp · CC BY-SA 4.0 · vibe coded by Max Walker and Lumo.

**Live: https://ogpapamax.github.io/sacred-harp-minutes/** · repo: ogpapamax/sacred-harp-minutes

## Main artifact
`singing-minutes.html` — self-contained (all CSS/JS/book data inline, ~111KB).
Build stamp in footer (current: "build 2026-12-11.7").

## Files
- `books_raw.json` — tune indexes for 5 books (extracted from minutes-tune-names.vercel.app bundle):
  SH 2025 (Ivey), Cooper 2012, Christian Harmony 2010, Shenandoah Harmony, Valley Pocket Harmonist (2,732 tunes)
- `test_html_smoke.py` — validates book data parses inside the built HTML (expects 5 books since .7)
- `js_parse_check.py` — esprima syntax check of the embedded JS (requires `pip3 install --user --break-system-packages esprima`)
- `sw.js` — service worker (stale-while-revalidate). **Bump `shm-cache-vN` in this file on every deploy.**
- `publish/` — exactly what GitHub Pages serves (includes `index.html` redirect, `.nojekyll`, `deploy.sh`).
  Edits happen in the top-level files, then `cp singing-minutes.html sw.js publish/`.
- `publish/deploy.sh` — the whole update flow: `bash deploy.sh "commit message"` (needs `export GH_TOKEN=<PAT>`,
  token in 1Password, fine-grained, Contents: read/write). Renews every 90 days.
- `_scratch_archive/` — 41 one-off build/patch scripts from development, kept for archaeology only.
  The original build.py's /tmp template was lost; the built HTML is now patched directly (each fix is a
  patch_*.py script in the archive, applied once, already baked into the artifact).

## Features
- Book chips (tap one; change anytime for multi-book singings; tags SH/CB/CH/ShH/VPH shown constantly) —
  SH 1991 removed as a book in build .7; the XREF91 1991→2025 page remap is retained (1,144 entries)
- Parser: "25t Max" or "Max 25t", bare numbers, "Opener 146"/"Closer 178t" labels, "(Break)" rows,
  name-only note rows; suffix leniency (25->25t when unambiguous)
- Autosave to localStorage every entry; entries survive crashes and offline use
- Facebook post builder: intro (*Singing Name* — On DATE, N singers sang M songs in DURATION at LOCATION.
  Hosted by HOST; We sang from BOOKS; KEYERS keyed [keyers = pitch-setters]) + tagged minutes list; copy-all button
- Footer: org name, CC BY-SA 4.0, credit to minutes-tune-names source, vibe-code credit, email contact
  (SimpleLogin alias: sacredharpminutesapp.1fzxv@slmails.com — no phone in public code)
- iOS: keyboard-aware entry dock (visualViewport shift), non-sticky header on phones, New Singing
  clears all fields except book chips (build .6)

## Deployment / updating
1. Edit `singing-minutes.html` (and bump the footer build stamp).
2. Bump cache version in `sw.js` (shm-cache-v6 currently).
3. `cp singing-minutes.html sw.js publish/`
4. `python3 test_html_smoke.py && python3 js_parse_check.py`
5. `export GH_TOKEN=<token from 1Password>`
6. `bash publish/deploy.sh "what changed"`
7. On phones: reload the page twice (first fetches, second confirms SW picked it up).

## Known state / next step
Published and verified on iOS (offline load still flaky in Safari tabs — Add to Home Screen is the
recommended install path; recovery: wipe ogpapamax.github.io website data, reload twice on Wi-Fi).
Candidate future work: see "Improvement backlog" in this README.
