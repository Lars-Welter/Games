'use strict';
/* Deutsch und Englisch. Das Spiel ist auf Deutsch geschrieben. Diese Datei setzt jeden Text kurz vor dem Anzeigen ins
   Englische: auf der Seite über einen Beobachter, auf der Zeichenfläche in fillText. Die Übersetzungen stehen in english.js.
   In {n}, {m} und {k} stehen Zahlen, in allen anderen Klammern ein Text, der selbst übersetzt wird. {a_} im Ziel heißt: klein geschrieben.
*/
const LANG_KEY='lerex:lang'; /* dieselbe Wahl gilt für lerex.org und alle Spiele dort */
const LANG=(()=>{
  let l=(location.search.match(/[?&]lang=(de|en)\b/)||[])[1];
  if(!l)try{l=localStorage.getItem(LANG_KEY)||localStorage.getItem('blue-world-lang')}catch{/* dann entscheidet der Browser */}
  return l==='de'||l==='en'?l:/^de/i.test(navigator.language||'de')?'de':'en';
})();
const tr=(()=>{
  const gleich=s=>s;gleich.namen=gleich.sofort=()=>{};
  if(LANG==='de')return gleich;
  const fest=new Map(),formen=[];let gebaut=new Map(),eigen=new Set(),eigenS='';
  for(const g in ENGLISH){
    if(!/\{\w+\}/.test(g)){fest.set(g,ENGLISH[g]);continue}
    const namen=[],src=g.split(/(\{\w+\})/).map(p=>{const m=p.match(/^\{(\w+)\}$/);if(!m)return p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      const i=namen.indexOf(m[1]);if(i>=0)return'\\'+(i+1);namen.push(m[1]);return/^[nmk]$/.test(m[1])?'(-?[\\d.,:]+)':'(.+?)'}).join('');
    formen.push({re:new RegExp('^'+src+'$'),namen,ziel:ENGLISH[g],len:g.replace(/\{\w+\}/g,'').length});
  }
  formen.sort((a,b)=>b.len-a.len);
  const eins=t=>{
    if(eigen.has(t)||!/[A-Za-zÄÖÜäöüß]{2}/.test(t))return t; /* was sich jemand selbst ausgedacht hat, bleibt, wie es ist */
    let e=fest.get(t)??gebaut.get(t);if(e!==undefined)return e;e=t;
    for(const f of formen){const m=t.match(f.re);if(m){e=f.ziel.replace(/\{([A-Za-z]+)(_?)\}/g,(_,n,klein)=>{const w=m[f.namen.indexOf(n)+1],x=eins(w);return klein&&fest.has(w)?x.toLowerCase():x});break}}
    if(gebaut.size>3000)gebaut=new Map();gebaut.set(t,e);return e;
  };
  const tr=s=>{if(typeof s!=='string')return s;const t=s.trim();if(!t)return s;const k=t.replace(/[ \n\t]+/g,' '),e=eins(k);return e===k?s:s.replace(t,()=>e)};
  /* selbst gewählte Namen anmelden; die Namen, die das Spiel vorgibt, werden übersetzt */
  tr.namen=(liste,vorgabe=[])=>{const l=liste.filter(n=>n&&!vorgabe.includes(n)),s=l.join('|');if(s!==eigenS){eigenS=s;eigen=new Set(l);gebaut=new Map()}};
  return tr;
})();
function setLang(l){try{localStorage.setItem(LANG_KEY,l);localStorage.setItem('blue-world-lang',l)}catch{location.search='?lang='+l;return}if(/[?&]lang=/.test(location.search))location.href=location.pathname+location.hash;else location.reload()}
if(LANG==='en'){
  document.documentElement.lang='en';document.title=tr(document.title);
  const ATTR=['aria-label','placeholder','title'];
  const text=n=>{const e=tr(n.data);if(e!==n.data)n.data=e},attrs=n=>{for(const a of ATTR)if(n.hasAttribute(a)){const v=n.getAttribute(a),e=tr(v);if(e!==v)n.setAttribute(a,e)}};
  const alles=n=>{if(n.nodeType===3)return text(n);if(n.nodeType!==1||/^(SCRIPT|STYLE)$/.test(n.tagName))return;attrs(n);for(const k of n.childNodes)alles(k)};
  const neu=l=>{for(const m of l)if(m.type==='characterData')text(m.target);else if(m.type==='attributes')attrs(m.target);else m.addedNodes.forEach(alles)};
  const o=new MutationObserver(neu);o.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
  tr.sofort=()=>neu(o.takeRecords()); /* vor dem Ausmessen von Texten */
  for(const f of['fillText','strokeText','measureText']){const alt=CanvasRenderingContext2D.prototype[f];CanvasRenderingContext2D.prototype[f]=function(s,...r){return alt.call(this,tr(s),...r)}}
  alles(document.body);
}
