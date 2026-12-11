# CHANGELOG — Sacred Harp Minutes

## 2026-12-11.11 — UX polish (auto-versioned from the .10 entry; this is the shipped stamp)
- Default book: first run auto-selects SH 2025 (previously zero selected -> every entry "not found").
- Examples updated: "25t Max" -> "334 Max" everywhere (placeholders, tests, README, hints); 25t doesn't exist in SH 2025 and XREF91 lacks a 25t-1991 entry.
- Docs: environment notes (node path, Playwright install) added to README.
## 2026-12-11.9 — audit remediation
- Dead code removed: esc() helper, unused QUICK_HINT_MAX, redundant mBare2 regex branch.
- Duplicate-entry marking: O(n²) scan replaced with a Set (linear).
- test_parser_harness.js: parser tests now run the REAL app.js under node (userland node installed at ~/.local/opt/node) — 12 cases + resolve/xref checks ALL PASS. Python-port tests kept as fallback.
- test_render.py added: headless-Chromium end-to-end render test (build stamp, chips, entries, error/note/break rows, delete, new-singing, localStorage) — RENDER PASS.
- Findings logged during test-writing: (1) "25t" does not exist in SH2025 (25a/b/c) and XREF91 lacks a 25t-1991 entry — README example predates the 2025 book; (2) fresh state with no book selected marks ALL entries "not found" — first-run UX sharp edge, consider defaulting to SH2025 selected.
## 2026-12-11.8 — restructured release
- Source split: src/template.html + src/app.js + src/books.json + src/xref91.json → tools/build.py renders the artifact. The built HTML is now a build output, not hand-edited.
- Hardened: all entry/stats rendering converted from innerHTML string-building to DOM textContent (eliminates persistent-XSS class from saved entries).
- localStorage schema v1→v2 with automatic migration of old saved singings.
- Parser regression tests added (test_parser.py, 12 cases + xref spot checks; JS-level harness ready for when node is installed).
- SH 1991 removed as selectable book (retained XREF91 1991→2025 remap).
- Smoke test rewritten to parse the minified build format.

## 2026-12-11.7
- Drop SH 1991 book chip; keep 1991→2025 page remap.

## 2026-12-11.6
- New Singing clears date/location too; keeps book chips.

## 2026-12-11.5
- Keyers label corrected (pitch-setters, not callers).

## 2026-12-11.4
- ✕ delete buttons: visible contrast (accent normal, white-on-red in error rows); header non-sticky on phones for keyboard room.

## 2026-12-11.3
- iOS keyboard: dock slides above keyboard (visualViewport), autoscroll to newest entry on focus.

## 2026-12-11.2 — first public release
- Email contact replaces phone; service worker (offline caching) added; GitHub Pages deploy via publish/deploy.sh.
