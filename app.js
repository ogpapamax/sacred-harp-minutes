/* ---------- book data ---------- */
const BOOKS = /*__BOOKS__*/;
// inverse cross-ref: 'KEY-1991' -> [smart 2025 keys]
// inverse cross-ref: 'KEY-1991' -> [smart 2025 keys]
const XREF91 = /*__XREF__*/;

/* ---------- state ---------- */
let state = { date:'', loc:'', eventName:'', keyers:'', duration:'', host:'', books:[], entries:[] };
const LS_KEY = 'singingMinutes.v2';   // v1 legacy data migrated in load()
const QUICK_HINT_MAX = 20;

function migrateV1(s){
  /* v1 -> v2: normalize entries, guarantee all fields exist. */
  if(Array.isArray(s.entries)){
    s.entries = s.entries.map(e=>{
      if(e && e.num===undefined && e.kind!=='break' && e.raw!=null){
        // legacy "note" entries lacked num:null marker
        if(!('key' in e)) e.num = null;
      }
      return e;
    });
  }
  return s;
}

function load(){
  try{
    const v2 = localStorage.getItem(LS_KEY);
    const v1 = localStorage.getItem('singingMinutes.v1');
    let s = null;
    if(v2) s = JSON.parse(v2);
    else if(v1) s = migrateV1(JSON.parse(v1));
    if(s) state = Object.assign(state, s);
  }catch(e){}
  if(!state.date){ state.date = new Date().toISOString().slice(0,10); }
}
function save(msg){
  try{ localStorage.setItem(LS_KEY, JSON.stringify(state));
    const el=document.getElementById('saveNote');
    if(el){ el.textContent = msg || ('Saved ' + new Date().toLocaleTimeString()); }
  }catch(e){}
}

/* ---------- parsing ---------- */
function normToken(t){ return t.trim().toLowerCase(); }

function parseEntry(raw){
  // returns {num, name} | {nameOnly} | null
  raw = raw.trim();
  if(!raw) return null;
  if(/^\(?\s*(break|recess|intermission|dinner|potluck)\s*\)?$/i.test(raw))
    return {raw, kind:'break'};
  let label = null, rest = raw;
  const mLbl = raw.match(/^\(?\s*(opener|closer|lead|retiring|memorial)\s*\)?\s+(.+)$/i);
  if(mLbl){ label = mLbl[1].charAt(0).toUpperCase()+mLbl[1].slice(1).toLowerCase(); rest = mLbl[2].trim(); }
  const mBare = rest.match(/^(\d+)\s*([tTbBaAcB]|bottom)?\s*$/);
  const mNumFirst = rest.match(/^(\d+)\s*([tTbBaAcB]|bottom)?[\s.,;:\-–—/]+(.*)$/);
  const mNumLast  = rest.match(/^(.*?)[\s.,;:\-–—/]+(\d+)\s*([tTbBaAcB]|bottom)?$/);
  const parseSuf = s => { if(!s) return ''; s=s.toLowerCase(); return s==='bottom'?'b':s; };
  let num=null, suf='', name='';
  if(mBare){ num=mBare[1]; suf=parseSuf(mBare[2]); name=''; }
  else if(mNumFirst && mNumFirst[1]){ num=mNumFirst[1]; suf=parseSuf(mNumFirst[2]); name=(mNumFirst[3]||'').trim(); }
  else if(mNumLast && mNumLast[2]){ name=(mNumLast[1]||'').trim(); num=mNumLast[2]; suf=parseSuf(mNumLast[3]); }
  if(num===null){
    const mBare2 = rest.match(/^(\d+)\s*([tTbBaAcB]|bottom)?\s*$/);
    if(mBare2){ return {raw, key:mBare2[1]+parseSuf(mBare2[2]), num:mBare2[1], suf:parseSuf(mBare2[2]), name:null, label}; }
    return {raw, num:null, name:rest||raw, label};
  }
  const key = num + suf;
  return {raw, key, num, suf, name: name || null, label};
}

/* find tune across selected books; returns {found:[{book,tune,key,fuzzy}], err} */
function resolve(key, num, suf){
  const res = [];
  for(const bid of state.books){
    const data = BOOKS[bid].data;
    if(data[key]){ res.push({book:bid, key:key, tune:data[key], fuzzy:false}); continue; }
    // lenient fallbacks when no suffix given (25 -> 25t if that's the only "25" on the page)
    if(!suf){
      const cands = Object.keys(data).filter(k => k === String(num)+'t' || k === String(num)+'b' || k===String(num)+'a' || k===String(num)+'c');
      if(cands.length===1){ res.push({book:bid, key:cands[0], tune:data[cands[0]], fuzzy:true}); continue; }
      if(cands.length===0 && data[String(num)]){}
    }
    // suffix given but only bare exists (25t when book says 25)
    if(suf && !data[key] && data[num]){ res.push({book:bid, key:String(num), tune:data[num], fuzzy:true}); continue; }
    // 1991-number habit: caller said a 1991-style page that moved in the 2025 book
    if(bid==='sh2025'){
      const sm = XREF91[key+'-1991'];
      if(sm){ for(const sk of sm){ if(data[sk]){ res.push({book:bid, key:sk, tune:data[sk], fuzzy:true}); break; } } }
      if(!res.some(r=>r.book==='sh2025')){
        const smb = XREF91[String(num)+'-1991'];
        if(smb){ for(const sk of smb){ if(data[sk]){ res.push({book:bid, key:sk, tune:data[sk], fuzzy:true}); break; } } }
      }
    }
  }
  return res;
}

/* ---------- rendering ---------- */
function bookChipsInit(){
  const holder = document.getElementById('bookChips');
  holder.innerHTML='';
  for(const bid in BOOKS){
    const c = document.createElement('div');
    c.className = 'chip' + (state.books.includes(bid)?' on':'');
    c.textContent = BOOKS[bid].label;
    c.onclick = ()=>{ toggleBook(bid); };
    holder.appendChild(c);
  }
}
function toggleBook(bid){
  const i = state.books.indexOf(bid);
  if(i>=0) state.books.splice(i,1); else state.books.push(bid);
  bookChipsInit(); render(); save();
}

function esc(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;'); }

function delLink(idx){
  const a = document.createElement('a'); a.href='#'; a.textContent='✕';
  a.onclick = (ev)=>{ev.preventDefault(); del_(idx);};
  return a;
}

function render(){
  document.getElementById('fDate').value = state.date;
  document.getElementById('fLoc').value = state.loc;
  document.getElementById('fEvent').value = state.eventName;
  document.getElementById('fKeyers').value = state.keyers;
  document.getElementById('fDuration').value = state.duration;
  document.getElementById('fHost').value = state.host;
  const ul = document.getElementById('entryList');
  ul.innerHTML='';
  if(state.entries.length===0){
    ul.innerHTML = '<div class="empty">No songs yet — type “25t Max” below.</div>';
  }
  state.entries.forEach((e,idx)=>{
    const li = document.createElement('li');
    if(e.kind==='break'){
      li.className='brk span';
      const num = document.createElement('span'); num.className='num'; num.textContent = e.raw;
      const nm = document.createElement('span'); nm.className='name'; nm.textContent = '— break —';
      li.append(num, nm, delLink(idx));
    } else if(e.num===null){
      li.className='info span';
      const nm = document.createElement('span'); nm.className='name';
      nm.textContent = (e.label? e.label+': ' : '')+'note — no song yet';
      const num = document.createElement('span'); num.className='num'; num.textContent = e.raw;
      li.append(num, nm, delLink(idx));
    } else if(!e.match){
      li.className='err span';
      const num = document.createElement('span'); num.className='num'; num.textContent = e.key;
      const nm = document.createElement('span'); nm.className='name';
      nm.textContent = (e.name||'')+' · not found — fix';
      li.append(num, nm, delLink(idx));
    } else {
      const numwrap = document.createElement('span'); numwrap.className='num';
      const bt = document.createElement('span'); bt.className='booktag'; bt.textContent=shortTag(e.match.book);
      numwrap.appendChild(bt);
      numwrap.appendChild(document.createTextNode((e.label? e.label+' ' : '') + e.match.key));
      const t = document.createElement('span'); t.className='tune'; t.textContent = e.match.tune;
      if(e.name){
        const nm = document.createElement('span'); nm.className='name';
        nm.textContent = '  — ' + e.name;
        t.appendChild(nm);
      }
      li.append(numwrap, t, delLink(idx));
      if(state.entries.slice(0,idx).some(p=>p.match && e.match && p.match.key===e.match.key && p.match.book===e.match.book)){
        li.style.opacity=.55;
      }
    }
    ul.appendChild(li);
  });
  // stats
  const sung = state.entries.filter(e=>e.kind!=='break' && e.num!==null);
  const ppl = state.entries.filter(e=>e.kind!=='break');
  const singers = new Set(ppl.filter(e=>e.name).map(e=>normName(e.name))).size;
  const n = sung.filter(e=>e.match).length;
  const stats = document.getElementById('stats');
  const mk = (lbl,val)=>{ const s=document.createElement('span'); const b=document.createElement('b'); b.textContent=val; s.appendChild(b); s.appendChild(document.createTextNode(' '+lbl)); return s; };
  stats.replaceChildren(mk('songs',sung.length), mk('matched',n), mk('singers',singers));
  document.getElementById('preview').textContent = buildFB();
}

function shortTag(bid){ return ({sh2025:'SH',cooper:'CB',ch2010:'CH',shen:'ShH',vph:'VPH'})[bid]||bid; }
function normName(n){ return n.trim().toLowerCase().split(/\s+/)[0]; }

function del_(i){ state.entries.splice(i,1); render(); save(); }
window.del = del_;

/* ---------- add ---------- */
function addEntry(raw){
  const p = parseEntry(raw);
  if(!p) return;
  if(p.kind==='break'){ state.entries.push(p); render(); save(); return; }
  if(p.num!==null){
    const found = resolve(p.key, p.num, p.suf);
    if(found.length>0){ p.match = found[0]; p.candidates = found; }
  }
  state.entries.push(p);
  render(); save();
}
function addQuick(){
  const el = document.getElementById('quickEntry');
  addEntry(el.value); el.value=''; el.focus();
}
function addDock(){
  const el = document.getElementById('dockEntry');
  addEntry(el.value); el.value=''; el.focus();
  toast('Added — '+state.entries.length+' songs');
}
document.getElementById('dockEntry').addEventListener('keydown', ev=>{
  if(ev.key==='Enter'){ ev.preventDefault(); addDock(); }
});
document.getElementById('quickEntry').addEventListener('keydown', ev=>{
  if(ev.key==='Enter'){ ev.preventDefault(); addQuick(); }
});

/* ---------- outputs ---------- */
function niceDate(iso){
  try{
    const d = new Date(iso+'T12:00:00');
    return d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
  }catch(e){ return iso; }
}
function bookPhrase(){
  const bs = state.books.map(b=>BOOKS[b].label);
  if(bs.length===0) return '';
  if(bs.length===1) return 'from '+bs[0];
  if(bs.length===2) return 'from '+bs[0]+' and '+bs[1];
  return 'from '+bs.slice(0,-1).join(', ')+', and '+bs[bs.length-1];
}
function buildIntro(){
  const singers = new Set(state.entries.filter(e=>e.name).map(e=>normName(e.name))).size;
  const n = state.entries.filter(e=>e.kind!=='break' && e.num!==null).length;
  const durBit = state.duration ? ' in ' + state.duration : '';
  const s1 = (state.eventName ? '*'+state.eventName+'*'+' — ' : '') +
    'On '+niceDate(state.date)+', '+singers+' singers sang '+n+' songs'+durBit+' at '+(state.loc||'[location]')+'.';
  const bits = [];
  const bp = bookPhrase().replace(/^from /,'from ');
  if(state.host) bits.push('Hosted by '+state.host);
  if(state.books.length) bits.push('We sang '+bp);
  if(state.keyers) bits.push(state.keyers+' keyed');
  const s2 = bits.join('; ');
  return s1 + (s2? ' '+s2+'.':'');
}
function buildList(){
  return state.entries.map(e=>{
    if(e.kind==='break') return '(Break)';
    if(!e.match) return (e.label? e.label+' ' : '')+(e.key||'')+' — '+(e.name||'')+' (FIX)';
    const tag = shortTag(e.match.book);
    const tunename = e.match.tune;
    return (e.label? e.label+' ' : '') + (tag? tag+' ' : '') + e.match.key + ', ' + tunename + (e.name? ' - '+e.name : '');
  }).join('\n');
}
function buildFB(){ return buildIntro() + '\n\n' + buildList(); }
function copyText(t, label){
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(t).then(()=>toast(label+' copied')).catch(()=>fallbackCopy(t,label));
  } else fallbackCopy(t,label);
}
function fallbackCopy(t,label){
  const ta=document.createElement('textarea'); ta.value=t;
  document.body.appendChild(ta); ta.select();
  try{ document.execCommand('copy'); toast(label+' copied'); }catch(e){ toast('Copy failed — select from Preview'); }
  document.body.removeChild(ta);
}
function copyAll(){ copyText(buildFB(),'Facebook post'); }
function copyList(){ copyText(buildList(),'Minutes list'); }
function exportMd(){
  const blob = new Blob([buildFB()],{type:'text/markdown'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'singing-'+ (state.date||'minutes') +'.md';
  a.click(); URL.revokeObjectURL(a.href);
  toast('Exported');
}
function newSinging(){
  if(!confirm('Start a new singing? Current minutes are cleared (they stay saved in this browser until you clear it).')) return;
  const keepBooks = state.books.slice();
  state = {date:'', loc:'', eventName:'', keyers:'', duration:'', host:'', books:keepBooks, entries:[]};
  render(); save();
}
function toast(msg){
  const t=document.getElementById('toast');
  t.textContent=msg; t.classList.add('show');
  clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('show'),1800);
}

document.getElementById('fDate').addEventListener('change', e=>{ state.date=e.target.value; render(); save(); });
document.getElementById('fLoc').addEventListener('input', e=>{ state.loc=e.target.value; save(); });
document.getElementById('fEvent').addEventListener('input', e=>{ state.eventName=e.target.value; save(); });
document.getElementById('fKeyers').addEventListener('input', e=>{ state.keyers=e.target.value; save(); });
document.getElementById('fDuration').addEventListener('input', e=>{ state.duration=e.target.value; save(); });
document.getElementById('fHost').addEventListener('input', e=>{ state.host=e.target.value; save(); });

load(); bookChipsInit(); render();
/* iOS keyboard: visual viewport doesn't resize, so slide dock above it */
const _dock = document.querySelector('.dockbar');
if (window.visualViewport) {
  const vv = window.visualViewport;
  const kbShift = () => {
    const overlap = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    _dock.style.transform = overlap > 0 ? `translateY(-${overlap}px)` : '';
  };
  vv.addEventListener('resize', kbShift);
  vv.addEventListener('scroll', kbShift);
}
document.getElementById('dockEntry').addEventListener('focus', () => {
  const last = document.querySelector('#entryList li:last-of-type');
  if (last) setTimeout(() => last.scrollIntoView({block:'nearest', behavior:'smooth'}), 250);
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
