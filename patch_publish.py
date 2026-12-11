#!/usr/bin/env python3
"""Patch singing-minutes.html for GitHub Pages publish: email contact,
service-worker registration, build stamp bump. Run from project folder."""
import pathlib, re

p = pathlib.Path(__file__).parent / "singing-minutes.html"
src = p.read_text(encoding="utf-8")

# 1. Footer: phone -> SimpleLogin email
old_line = '<div class="cred">Need help or have an idea? Max Walker · <a href="tel:+18019990491">+1-801-999-0491</a></div>'
new_line = '<div class="cred">Need help or have an idea? Max Walker · <a href="mailto:sacredharpminutesapp.9iiep@simplelogin.com">email</a></div>'
assert old_line in src, "footer phone line not found"
src = src.replace(old_line, new_line)

# 2. Build stamp bump
assert "build 2026-12-11.1" in src
src = src.replace("build 2026-12-11.1", "build 2026-12-11.2")

# 3. Register service worker (http/https only; silently skipped on file://)
reg = """if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
"""
anchor = "load(); bookChipsInit(); render();"
assert anchor in src, "script tail anchor not found"
src = src.replace(anchor, anchor + "\n" + reg, 1)

p.write_text(src, encoding="utf-8")
print("patched:", p.name, "| stamp .2 | SW registration added | email contact")
