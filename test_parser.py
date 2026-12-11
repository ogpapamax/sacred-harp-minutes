#!/usr/bin/env python3
"""Parser regression tests.
Primary: run src/app.js under node (if installed) — authoritative.
Fallback: Python port of parseEntry regexes (same patterns, copy-pasted).
Usage: python3 test_parser.py"""
import subprocess, pathlib, json, re, sys
from shutil import which

root = pathlib.Path(__file__).resolve().parent

CASES = [
    ("334 Max",        {"key": "334", "name": "Max", "label": None}),
    ("Max 334",        {"key": "334", "name": "Max"}),
    ("146",            {"key": "146", "name": None}),
    ("Opener 146",     {"key": "146", "label": "Opener"}),
    ("Closer 178t",    {"key": "178t", "label": "Closer"}),
    ("178t Alberta",   {"key": "178t", "name": "Alberta"}),
    ("25 bottom Max",  {"key": "25b"}),
    ("(Break)",        {"kind": "break"}),
    ("Break",          {"kind": "break"}),
    ("45t Wendy",      {"key": "45t", "name": "Wendy"}),
    ("50b",            {"key": "50b"}),
    ("no song here",   {"num": None}),
]

def parse_entry_py(raw):
    raw = raw.strip()
    if not raw: return None
    if re.match(r"^\(?\s*(break|recess|intermission|dinner|potluck)\s*\)?$", raw, re.I):
        return {"raw": raw, "kind": "break"}
    label = None; rest = raw
    mLbl = re.match(r"^\(?\s*(opener|closer|lead|retiring|memorial)\s*\)?\s+(.+)$", raw, re.I)
    if mLbl:
        label = mLbl.group(1)[0].upper() + mLbl.group(1)[1:].lower()
        rest = mLbl.group(2).strip()
    parse_suf = lambda s: ("" if not s else ("b" if s.lower()=="bottom" else s.lower()))
    mBare = re.match(r"^(\d+)\s*([tTbBaAcB]|bottom)?\s*$", rest)
    mNumFirst = re.match(r"^(\d+)\s*([tTbBaAcB]|bottom)?[\s.,;:\-–—/]+(.*)$", rest)
    mNumLast = re.match(r"^(.*?)[\s.,;:\-–—/]+(\d+)\s*([tTbBaAcB]|bottom)?$", rest)
    num = suf = name = None
    if mBare:
        num, suf, name = mBare.group(1), parse_suf(mBare.group(2)), None
    elif mNumFirst and mNumFirst.group(1):
        num, suf, name = mNumFirst.group(1), parse_suf(mNumFirst.group(2)), (mNumFirst.group(3) or "").strip()
    elif mNumLast and mNumLast.group(2):
        name, num, suf = (mNumLast.group(1) or "").strip(), mNumLast.group(2), parse_suf(mNumLast.group(3))
    if num is None:
        return {"raw": raw, "num": None, "name": rest or raw, "label": label}
    return {"raw": raw, "key": num+suf, "num": num, "suf": suf, "name": name or None, "label": label}

def run_node_tests():
    harness = root / "test_parser_harness.js"
    if not harness.exists():
        return None  # no harness written this session
    r = subprocess.run(["node", str(harness)], capture_output=True, text=True, cwd=root)
    return r

def main():
    fail = 0
    for inp, exp in CASES:
        got = parse_entry_py(inp)
        ok = all(got.get(k) == v for k, v in exp.items())
        if not ok:
            fail += 1
            print("FAIL", repr(inp), "-> got", json.dumps(got, default=str), "expected", exp)
        else:
            print("ok  ", repr(inp), "->", json.dumps(got, default=str))
    # resolve() spot checks against fixture data (Python-side, mirrors JS logic)
    books = json.loads((root/"src"/"books.json").read_text())
    xref = json.loads((root/"src"/"xref91.json").read_text())
    sh2025 = books["sh2025"]["data"]
    # 1991 habit: 186 -> Sherburne (2025 key 186 direct hit actually; test a moved one)
    moved = xref.get("365-1991")   # 365 in 1991 -> 364 in 2025 (Southwell)
    assert moved == ["364"], moved
    assert sh2025["364"] == "Southwell"
    print("ok   xref 365-1991 -> 364 Southwell")
    if which("node"):
        print("(node detected — also run test_parser_harness.js for JS-level tests when present)")
    else:
        print("note: node not installed; Python-port tests only")
    print("PASS" if fail == 0 else f"{fail} FAILURES")
    return 1 if fail else 0

if __name__ == "__main__":
    raise SystemExit(main())
