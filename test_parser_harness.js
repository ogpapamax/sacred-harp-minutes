/* Real-JS parser test harness: loads src/app.js under node, runs regression
   cases against the ACTUAL parseEntry/resolve implementations.
   Usage: node test_parser_harness.js   (needs src/books.json, src/xref91.json) */
const fs = require('fs');
const path = require('path');
const root = __dirname;

const booksJson = JSON.parse(fs.readFileSync(path.join(root, 'src/books.json'), 'utf8'));
const xrefJson = JSON.parse(fs.readFileSync(path.join(root, 'src/xref91.json'), 'utf8'));

// Minimal browser stubs for app.js import-time DOM wiring
function stubEl() {
  return { addEventListener(){}, value:'', textContent:'', style:{},
           classList:{add(){},remove(){}}, appendChild(){}, replaceChildren(){} };
}
global.document = { getElementById: () => stubEl(), createElement: () => stubEl(),
                    querySelector: () => stubEl() };
global.window = { innerHeight: 800 };
global.addEventListener = () => {};

let src = fs.readFileSync(path.join(root, 'src/app.js'), 'utf8');
src = src.replace('const BOOKS = /*__BOOKS__*/;', 'const BOOKS = ' + JSON.stringify(booksJson) + ';');
src = src.replace('const XREF91 = /*__XREF__*/;', 'const XREF91 = ' + JSON.stringify(xrefJson) + ';');
// expose internals, then prevent the DOM-wiring tail from running
src = src.split('load(); bookChipsInit(); render();')[0];
src += '\nmodule.exports = { parseEntry, resolve, setBooks: (b) => { state.books = b; } };';

const m = new module.constructor();
m._compile(src, 'app.js');
m.exports.setBooks(['sh2025','cooper','ch2010','shen','vph']);

const CASES = [
    ["334 Max",        {key:"334", name:"Max", label:null}],
    ["Max 334",        {key:"334", name:"Max"}],
    ["146",            {key:"146", name:null}],
    ["Opener 146",     {key:"146", label:"Opener"}],
    ["Closer 178t",    {key:"178t", label:"Closer"}],
    ["178t Alberta",   {key:"178t", name:"Alberta"}],
    ["25 bottom Max",  {key:"25b"}],
    ["(Break)",        {kind:"break"}],
    ["Break",          {kind:"break"}],
    ["45t Wendy",      {key:"45t", name:"Wendy"}],
    ["50b",            {key:"50b"}],
    ["no song here",   {num:null}],
];

let fail = 0;
for (const [input, expected] of CASES) {
  const got = m.exports.parseEntry(input);
  let ok = true;
  for (const [k,v] of Object.entries(expected)) {
    if (JSON.stringify(got[k]) !== JSON.stringify(v)) ok = false;
  }
  if (!ok) { fail++; console.log('FAIL', JSON.stringify(input), '->', JSON.stringify(got)); }
  else console.log('ok  ', JSON.stringify(input));
}

// resolve() checks
const r1 = m.exports.resolve('186', '186', '');
console.log('resolve 186 ->', r1.map(r=>r.book+':'+r.key+':'+r.tune).join(', '));
if (!r1.some(r=>r.book==='sh2025' && r.tune==='Sherburne')) { fail++; console.log('FAIL: 186 -> Sherburne'); }

const r2 = m.exports.resolve('45t', '45t', 't');
if (!r2.some(r=>r.book==='sh2025' && r.tune==='New Britain')) { fail++; console.log('FAIL: 45t -> New Britain'); }

const r3 = m.exports.resolve('365', '365', '');   // 1991 habit: 365 -> 364 Southwell
console.log('resolve 365 ->', r3.map(r=>r.book+':'+r.key+':'+r.tune).join(', '));
if (!r3.some(r=>r.book==='sh2025' && r.tune==='Southwell')) { fail++; console.log('FAIL: 365 -> Southwell via xref'); }

// suffix leniency: bare 50 in sh2025 has both 50t/50b -> should NOT fuzzy-resolve
const r4 = m.exports.resolve('50', '50', '');
if (r4.some(r=>r.book==='sh2025')) { fail++; console.log('FAIL: bare 50 should stay ambiguous in sh2025'); }
else console.log('ok   bare 50 ambiguous in sh2025 (as designed)');

console.log(fail ? `${fail} FAILURES` : 'ALL PASS');
process.exit(fail ? 1 : 0);
