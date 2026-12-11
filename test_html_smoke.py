import re, json
html = open('singing-minutes.html').read()
assert '__BOOKS__' not in html
for probe in ['The Sacred Harp (2025)','The Sacred Harp (Cooper, 2012)','Christian Harmony (2010)','The Shenandoah Harmony','Valley Pocket Harmonist']:
    assert probe in html, probe
assert 'The Sacred Harp (1991)' not in html  # dropped in build 2026-12-11.7

def grab_obj(text, start_idx):
    """Brace-scan a JS object literal starting at the '{' at start_idx.
    Handles one level of unquoted keys by quoting bare label:/data: keys."""
    depth=0; j=start_idx; instr=False; out=[]
    while True:
        c=text[j]
        if instr:
            if c=='\\': out.append(c); out.append(text[j+1]); j+=2; continue
            if c=='"': instr=False
        else:
            if c=='"': instr=True
            elif c=='{': depth+=1
            elif c=='}':
                depth-=1
                if depth==0:
                    out.append(c); return ''.join(out)
        out.append(c); j+=1

def to_json(obj_src):
    s = re.sub(r'([{,]\s*)(label)\s*:', r'\1"label":', obj_src)
    s = re.sub(r'([{,]\s*)(data)\s*:', r'\1"data":', s)
    s = re.sub(r',(\s*\})', r'\1', s)  # trailing commas (JS-ism)
    return json.loads(s)

# find each book block: `"bid": { label: ..., data: {...} }`
blocks = []
for m in re.finditer(r'"(\w+)":\s*\{\s*label:', html):
    outer = grab_obj(html, m.start() + html[m.start():].index('{'))
    bid = m.group(1)
    blocks.append((bid, to_json(outer)))
print('book blocks parsed:', len(blocks), [(b, len(o['data'])) for b,o in blocks])
assert len(blocks) == 5, blocks
byid = dict(blocks)
assert byid['sh2025']['data']['225b'] == 'Christmas Anthem'
assert byid['cooper']['data']['594'].startswith('National Blessings')
assert byid['vph']['data']['1'] == "Agur's Wish"
assert 'sh1991' not in byid

x = to_json(grab_obj(html, html.index('const XREF91 = ') + len('const XREF91 = ')))
print('xref entries:', len(x))
assert x.get('330b-1991')
assert x['365-1991'] == ['364']
print('SMOKE PASS')
