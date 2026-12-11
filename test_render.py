#!/usr/bin/env python3
"""Render smoke test: runs the BUILT singing-minutes.html in headless Chromium
via Playwright, exercises render/add/delete, checks for console errors.
Requires: playwright chromium. If unavailable, prints SKIP (manual checklist applies).
Usage: python3 test_render.py"""
import pathlib, sys

root = pathlib.Path(__file__).resolve().parent
html_path = root / "singing-minutes.html"

CHECKLIST = """MANUAL RENDER CHECKLIST (run if automated test skipped):
[ ] App loads, header + cards render
[ ] Footer shows current build stamp
[ ] Book chips: 5 books, tap toggles highlight
[ ] Add "334 Max" -> appears in list with SH tag, tune name, leader
[ ] Add "146" -> matched; add "zz" -> red error row with visible fix/delete buttons
[ ] Add "(Break)" -> break row
[ ] Delete (✕) removes an entry
[ ] Stats update (songs/matched/singers)
[ ] Preview textarea shows FB intro text
[ ] New Singing: clears entries + all fields except book chips
[ ] Keyboard open on iPhone: dock visible above keyboard, recent entries readable
"""

def main():
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("SKIP: playwright not installed. " + CHECKLIST)
        return 0
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page()
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(html_path.as_uri())
        page.wait_for_timeout(500)
        # build stamp present?
        stamp = page.locator(".foot").inner_text()
        assert "build " in stamp, stamp
        # first run: SH 2025 is selected by default (build .10) — assert, then also toggle Cooper on
        on = page.locator("#bookChips .chip.on")
        assert on.count() == 1 and "Sacred Harp (2025)" in on.first.inner_text(), "default book not selected"
        page.locator("#bookChips .chip").nth(1).click()  # add Cooper
        page.wait_for_timeout(100)
        # add entries via dock input
        for txt in ["45t Max", "146", "(Break)", "999", "note for later"]:
            page.fill("#dockEntry", txt)
            page.click(".dockbar .btn")
        page.wait_for_timeout(200)
        rows = page.locator("#entryList li").count()
        assert rows == 5, f"expected 5 rows, got {rows}"
        # error row styling present (999 doesn't resolve anywhere)
        assert page.locator("#entryList li.err").count() == 1, "missing error row"
        # note row present
        assert page.locator("#entryList li.info").count() == 1, "missing note row"
        # break row present
        assert page.locator("#entryList li.brk").count() == 1, "missing break row"
        # stats reflect 3 songs (resolved + matched counts; break excluded)
        stats = page.locator("#stats").inner_text()
        assert "songs" in stats and "matched" in stats, stats
        # delete first entry via ✕
        page.locator("#entryList li a").first.click()
        page.wait_for_timeout(100)
        assert page.locator("#entryList li").count() == 4
        # new singing clears (accept the confirm dialog)
        page.on("dialog", lambda d: d.accept())
        page.evaluate("newSinging()")
        page.wait_for_timeout(100)
        assert page.locator("#entryList li").count() == 0
        # localStorage empty-state persisted
        saved = page.evaluate("localStorage.getItem('singingMinutes.v2')")
        assert saved is not None
        browser.close()
    if errors:
        print("CONSOLE ERRORS:", errors)
        return 1
    print("RENDER PASS")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
