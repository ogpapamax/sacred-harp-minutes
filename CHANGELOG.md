# CHANGELOG — Sacred Harp Minutes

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
