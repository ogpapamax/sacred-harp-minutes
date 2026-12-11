import re, json
html = open('singing-minutes.html').read()
assert '__BOOKS__' not in html
for probe in ['The Sacred Harp (2025)','The Sacred Harp (Cooper, 2012)','Christian Harmony (2010)','The Shenandoah Harmony','Valley Pocket Harmonist']:
    assert probe in html, probe
assert 'The Sacred Harp (1991)' not in html  # dropped in build 2026-12-11.7

def grab_block(marker):
    i = html.index(marker)
    start = html.index('{', i)
    depth=0; j=start; instr=False
    while True:
        c=html[j]
        if instr:
            if c=='\\': j+=2; continue
            if c=='"': instr=False
        else:
            if c=='"': instr=True
            elif c=='{': depth+=1
            elif c=='}':
                depth-=1
                if depth==0: return html[start:j+1]
        j+=1

# extract each data object and XREF91, all pure JSON
blocks = []
for m in re.finditer(r'data: ', html):
    start = html.index('{', m.end()-1)
    depth=0; j=start; instr=False
    while True:
        c=html[j]
        if instr:
            if c=='\\': j+=2; continue
            if c=='"': instr=False
        else:
            if c=='"': instr=True
            elif c=='{': depth+=1
            elif c=='}':
                depth-=1
                if depth==0: break
        j+=1
    blocks.append(json.loads(html[start:j+1]))
print('book blocks parsed:', len(blocks), [len(b) for b in blocks])
assert len(blocks) == 5
x = json.loads(grab_block('const XREF91 = '))
print('xref entries:', len(x))
assert x.get('330b-1991')
b2025 = blocks[0]
assert b2025['225b'] == 'Christmas Anthem'
assert blocks[1]['594'].startswith('National Blessings')
assert blocks[4]['1'] == "Agur's Wish"
print('SMOKE PASS')
