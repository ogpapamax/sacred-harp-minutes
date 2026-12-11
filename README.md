# Sacred Harp Singing Minutes App

Single-file offline web app for taking minutes at shape-note singings.
Utah Sacred Harp · CC BY-SA 4.0 · vibe coded by Max Walker and Lumo.

## Main artifact
`singing-minutes.html` — self-contained (all CSS/JS/book data inline, ~120KB).
Build stamp in footer (e.g. "build 2026-12-11.1").

## Files
- `books_raw.json` — tune indexes for 6 books (extracted from minutes-tune-names.vercel.app bundle):
  SH 2025 (Ivey), SH 1991, Cooper 2012, Christian Harmony 2010, Shenandoah Harmony, Valley Pocket Harmonist (3,289 tunes)
- `build.py` — regenerates singing-minutes.html from /tmp/app_template.html + books_raw.json + xref inverse table (/tmp/xref_inv.json; NOTE: /tmp copies may be gone — template and xref need to be reconstructed or the built HTML patched directly)
- `test_html_smoke.py` — validates book data parses inside the built HTML
- `js_parse_check.py` — esprima syntax check of the embedded JS (requires `pip3 install --user --break-system-packages esprima`)
- `logo_*.svg`, `logo_draft*.html` — abandoned logo experiments (kept for reference)
- Staged copy for phone: `/data/singing-minutes.html`

## Features
- Book chips (tap one; change anytime for multi-book singings; tags SH/SH91/CB/CH/ShH/VPH shown constantly)
- Parser: "25t Max" or "Max 25t", bare numbers, "Opener 146"/"Closer 178t" labels, "(Break)" rows,
  name-only note rows; suffix leniency (25->25t when unambiguous); 1991->2025 page remap via XREF91
- Autosave to localStorage every entry; entries survive crashes
- Facebook post builder: intro (*Singing Name* — On DATE, N singers sang M songs in DURATION at LOCATION.
  Hosted by HOST; We sang from BOOKS; KEYERS keyed.) + tagged minutes list; copy-all button
- Footer: org name, CC BY-SA 4.0, credit to minutes-tune-names source, vibe-code credit, help contact

## Known state / next step
NEXT: publish to GitHub Pages. Deployment constraints decided:
- Must run fully offline on device (no LAN server dependency)
- iOS Files preview cannot run JS; Android local-file works
- Plan: GitHub Pages URL + small service worker for guaranteed offline
- Open questions: public repo vs private-contact footer (Max's phone number is in footer),
  repo name, whether to soften personal info for public code
