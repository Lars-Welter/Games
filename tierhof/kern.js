'use strict';
/* Spielkern: Spielstand, Ton, Teilchen, Oberfläche, Eingabe */
const $=id=>document.getElementById(id), KEY='tierhof-save';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=(t,cls,...kids)=>{const e=document.createElement(t);if(cls)e.className=cls;e.append(...kids);return e};

/* ---------- Spielstand ---------- */
/* ---------- Heute auf dem Hof: jeden Tag drei kleine Aufgaben, danach gibt es ein Geschenk ----------
   [Zähler, Ziel, Bild, Text, Tier, das dafür schon da sein muss] */
const AUFGABEN=[
  ['feed',2,'bowl',()=>'Füttere 2 Tiere.'],['pet',2,'hand',()=>'Streichle 2 Tiere.'],['wunsch',2,'star',()=>'Erfülle 2 Wünsche.'],['sleep',1,'moon',()=>'Bring ein Tier ins Bett.'],
  ['patienten',1,'vet',()=>'Hilf einem Tier beim Tierarzt.'],['fotos',1,'camera',()=>'Mach ein Foto von einem Tier.'],['brush',1,'brush',p=>`Bürste ${p.cat.name}.`],['fische',3,'rod',p=>`Angle 3 Fische mit ${p.cat.name}.`],
  ['knaeuel',6,'yarn',p=>`Spiel mit ${p.cat.name} Wollknäuel.`],['walk',1,'leash',p=>`Geh mit ${p.dog.name} Gassi.`],['bath',1,'soap',p=>`Bade ${p.dog.name}.`],['baelle',3,'ball',p=>`Wirf ${p.dog.name} 3-mal den Ball.`],
  ['run',1,'meadow',p=>`Reite mit ${p.horse.name} aus.`],['groom',1,'striegel',p=>`Striegle ${p.horse.name}.`],['zoepfe',1,'braid',p=>`Flechte ${p.horse.name} einen Zopf.`],
  ['moehren',6,'carrot',()=>'Ernte 6 Möhren.','rabbit'],['hop',1,'clover',p=>`Hüpfe mit ${p.rabbit.name}.`,'rabbit'],['eier',4,'egg',()=>'Finde 4 Eier.','hen'],['koerner',8,'corn',()=>'Fange 8 Körner.','hen'],
  ['melodien',2,'note',()=>'Spiele 2 Melodien nach.','parrot'],['paare',4,'karten',()=>'Finde 4 Paare.','parrot']];
const aufg=k=>AUFGABEN.find(a=>a[0]===k);
const tagOk=t=>t&&typeof t.d==='string'&&Array.isArray(t.l)&&t.l.length===3&&t.l.every(a=>a&&aufg(a.k)&&Number.isFinite(a.z))?{d:t.d.slice(0,12),l:t.l.map(a=>({k:a.k,z:a.z,f:!!a.f})),auf:!!t.auf}:null;
const freshPet=(name,n)=>({name,fur:0,head:'',neck:'',braid:0,xp:0,needs:{satt:70,durst:70,sauber:70,spass:60,wach:85,...n},deco:{wall:0,top:'',left:'',right:''},baby:null});
const freshSlot=name=>({name,stars:10,sound:true,read:false,level:'normal',season:'',time:'',owned:['schleife','tuch'],stat:{},stickers:[],photos:[],ich:{...VORLAGE[Math.floor(Math.random()*VORLAGE.length)][1]},tag:null,t:Date.now(),pets:{
  cat:freshPet('Mimi',{satt:45}),dog:freshPet('Bello',{spass:40}),horse:freshPet('Sternchen',{sauber:38}),
  rabbit:freshPet('Hoppel',{satt:42}),hen:freshPet('Frieda',{spass:44}),parrot:freshPet('Kiwi',{spass:40})}});
const UNLOCK={cat:0,dog:0,horse:0,rabbit:4,hen:9,parrot:15};
const KN={cat:'Katze',dog:'Hund',horse:'Pferd',rabbit:'Hase',hen:'Huhn',parrot:'Papagei'};
const BN={cat:['Kätzchen','Krümel'],dog:['Welpe','Knuffel'],horse:['Fohlen','Wölkchen'],rabbit:['Häschen','Flöckchen'],hen:['Küken','Piepsi'],parrot:['Papageienküken','Pünktchen']};
/* alles, was aus dem Speicher kommt, in die erwartete Form bringen */
function clean(o){
  const s=freshSlot(''),num=(v,a,b,d)=>Number.isFinite(v)?clamp(v,a,b):d,str=(v,n)=>typeof v==='string'?v.slice(0,n):'';
  if(!o||typeof o!=='object')return s;
  s.name=str(o.name,14);s.stars=Math.floor(num(o.stars,0,99999,10));s.sound=o.sound!==false;s.read=!!o.read;
  s.level=['leicht','normal','schwer'].includes(o.level)?o.level:'normal';s.season=SEASONS[o.season]?o.season:'';s.time=['tag','nacht'].includes(o.time)?o.time:'';
  if(Array.isArray(o.owned))s.owned=[...new Set([...s.owned,...o.owned.filter(x=>typeof x==='string')])];
  if(Array.isArray(o.stickers))s.stickers=o.stickers.filter(x=>typeof x==='string');
  if(Array.isArray(o.photos))s.photos=o.photos.filter(x=>typeof x==='string'&&x.startsWith('data:image/jpeg')).slice(0,12);
  for(const k in o.stat||{})if(Number.isFinite(o.stat[k]))s.stat[k]=o.stat[k];
  for(const k of KINDS){const p=s.pets[k],q=o.pets?.[k];if(!q)continue;
    p.name=str(q.name,14)||p.name;p.fur=FUR[k][q.fur]?q.fur:0;p.head=accOf('head',q.head)?q.head:'';p.neck=accOf('neck',q.neck)?q.neck:'';p.braid=num(q.braid,0,5,0);p.xp=num(q.xp,0,1e6,0);
    for(const n in p.needs)p.needs[n]=num(q.needs?.[n],0,100,p.needs[n]);
    const d=q.deco||{};p.deco={wall:WALL[k][d.wall]?d.wall:0,top:DTOP.some(a=>a.id===d.top)?d.top:'',left:DITEM.some(a=>a.id===d.left)?d.left:'',right:DITEM.some(a=>a.id===d.right)?d.right:''};
    if(q.baby)p.baby={name:str(q.baby.name,14)||BN[k][1],g:num(q.baby.g,0,5,0),day:str(q.baby.day,12)}}
  s.ich=ichOk(o.ich);s.tag=tagOk(o.tag);
  if(!s.stat.pflege)s.stat.pflege=Math.round(KINDS.reduce((a,k)=>a+s.pets[k].xp,0)/10);
  /* In der Pause werden die Tiere nur ein bisschen hungrig, nie krank */
  const d=min(55,max(0,Date.now()-num(o.t,0,Date.now(),Date.now()))/300000);for(const k of KINDS)for(const n in s.pets[k].needs){const v=s.pets[k].needs[n];s.pets[k].needs[n]=max(min(v,22),v-d)}
  return s;
}
const Q={slot:0,slots:[null,null,null]};
let S;
{let o=null;try{o=JSON.parse(localStorage.getItem(KEY));if(!o){const alt=JSON.parse(localStorage.getItem('tierhof-v1'));if(alt)o={slot:0,slots:[alt]}}}catch{}
  if(o&&Array.isArray(o.slots)){for(let i=0;i<3;i++)Q.slots[i]=o.slots[i]?clean(o.slots[i]):null;Q.slot=[0,1,2].includes(o.slot)?o.slot:0}
  S=Q.slots[Q.slot]||(Q.slots[Q.slot]=freshSlot(''));}
let full=false;
const save=()=>{S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(Q));localStorage.setItem('lerex:tierhof',`${S.stickers.length} Sticker`);full=false}catch{full=true}namenMelden()};
/* Diese Namen hat sich jemand ausgedacht, sie werden nicht übersetzt */
function namenMelden(){tr.namen(Q.slots.filter(Boolean).flatMap(s=>[s.name,...KINDS.flatMap(k=>[s.pets[k].name,s.pets[k].baby?.name])]),[...KINDS.map(k=>freshSlot('').pets[k].name),...KINDS.map(k=>BN[k][1])])}
namenMelden();
const applyLook=()=>{LOOK.season=S.season;LOOK.time=S.time;ichSein(S.ich)};applyLook();
const EASY=()=>({leicht:.76,normal:1,schwer:1.24})[S.level];
const today=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
const open_=k=>(S.stat.pflege||0)>=UNLOCK[k];

/* die drei Aufgaben von heute; an einem neuen Tag werden neue gezogen, nie zwei vom selben Tier */
function heute(){
  if(S.tag?.d===today())return S.tag;
  const von=a=>a[4]||/p\.([a-z]+)/.exec(a[3].toString())?.[1]||a[0],l=[],weg=new Set;
  for(const a of AUFGABEN.filter(a=>!a[4]||open_(a[4])).sort(()=>Math.random()-.5)){if(l.length===3)break;if(weg.has(von(a))||S.tag?.l.some(b=>b.k===a[0]))continue;weg.add(von(a));l.push({k:a[0],z:S.stat[a[0]]||0,f:false})}
  return S.tag={d:today(),l,auf:false};
}
const tagStand=a=>clamp((S.stat[a.k]||0)-a.z,0,aufg(a.k)[1]), tagFertig=()=>heute().l.every(a=>a.f);
function tagCheck(k){for(const a of heute().l)if(a.k===k&&!a.f&&tagStand(a)>=aufg(k)[1]){a.f=true;tagFertig()?tell('geschenk','Alles geschafft!','Auf dem Hof wartet ein Geschenk auf dich.'):tell('check','Aufgabe geschafft!',aufg(k)[3](S.pets))}}

/* ---------- Ton ---------- */
let AC,purrG,nb;
const noiseBuf=()=>{if(!nb){nb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return nb};
function audio(){
  if(AC){if(AC.state!=='running'&&AC.state!=='closed')AC.resume()?.catch?.(()=>{});return} /* iPads melden nach einem Anruf 'interrupted' */
  try{AC=new(window.AudioContext||window.webkitAudioContext)();
    const n=AC.createBufferSource();n.buffer=noiseBuf();n.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=170;
    const am=AC.createGain(),lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=24;lg.gain.value=.5;am.gain.value=.5;lfo.connect(lg).connect(am.gain);lfo.start();
    purrG=AC.createGain();purrG.gain.value=0;n.connect(f).connect(am).connect(purrG).connect(AC.destination);n.start()}catch{AC=null}
}
function tone(f,d=.15,{type='sine',v=.15,to=f,at:w=0,vib=0,q=0}={}){
  if(!AC||!S.sound)return;const t=AC.currentTime+w,o=AC.createOscillator(),g=AC.createGain();o.type=type;
  [].concat(f,to===f?[]:to).forEach((x,i,a)=>i?o.frequency.exponentialRampToValueAtTime(x,t+d*i/(a.length-1)):o.frequency.setValueAtTime(x,t));
  if(vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=vib;lg.gain.value=[].concat(f)[0]*.09;l.connect(lg).connect(o.frequency);l.start(t);l.stop(t+d)}
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+min(.03,d/4));g.gain.exponentialRampToValueAtTime(.0008,t+d);
  let e=o;if(q){const b=AC.createBiquadFilter();b.type='bandpass';b.frequency.value=q;b.Q.value=1.4;o.connect(b);e=b}
  e.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.02)}
function hiss(d=.1,f=1200,v=.12,w=0,type='bandpass'){if(!AC||!S.sound)return;const t=AC.currentTime+w,n=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();n.buffer=noiseBuf();b.type=type;b.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);n.connect(b).connect(g).connect(AC.destination);n.start(t,Math.random()*.5);n.stop(t+d)}
const snd={
  pop:()=>tone(420,.09,{to:760,v:.13}),
  no:()=>tone(240,.2,{to:170,v:.13,type:'triangle'}),
  star:()=>[880,1175,1568].forEach((f,i)=>tone(f,.16,{at:i*.07,v:.1,type:'triangle'})),
  win:()=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,.24,{at:i*.11,v:.13,type:'triangle'})),
  munch:()=>{hiss(.09,900,.8);hiss(.07,1500,.5,.07)},
  jump:()=>tone(300,.2,{to:620,v:.1,type:'triangle'}),
  splash:()=>{hiss(.35,700,.3);tone(300,.2,{to:110,v:.1})},
  brush:()=>hiss(.1,2400,.26),
  dig:()=>{hiss(.13,500,.9);hiss(.09,900,.5,.05)},
  click:()=>{hiss(.035,3000,.6);hiss(.045,1800,.6,.08)},
  heart:()=>{tone(78,.13,{to:54,v:.4});tone(70,.13,{to:50,v:.3,at:.2})},
  cat:()=>tone([520,860,760,430],.62,{to:430,type:'sawtooth',v:.28,q:1300}),
  dog:()=>{for(const w of[0,.23]){tone([360,520,190],.15,{to:180,type:'sawtooth',v:.3,q:800,at:w});hiss(.08,900,.1,w)}},
  horse:()=>tone([900,1150,880,620,420],1.05,{to:400,type:'sawtooth',v:.22,q:1500,vib:13}),
  rabbit:()=>{for(const w of[0,.14,.3])tone([1300,1700],.09,{to:1200,v:.13,at:w,type:'triangle'})},
  hen:()=>{for(const[w,f,d]of[[0,520,.1],[.17,540,.1],[.34,560,.1],[.52,620,.42]])tone([f,f*1.5],d,{to:f*.9,type:'sawtooth',v:.2,q:1400,at:w})},
  parrot:()=>{tone([1400,2300,1700],.26,{to:2500,v:.09,type:'triangle'});tone([2100,1500],.22,{to:2200,v:.08,type:'triangle',at:.3})},
  peep:()=>{for(const w of[0,.16])tone([2400,3000],.1,{to:2500,v:.1,at:w})}
};
const babySnd=k=>k==='hen'||k==='parrot'?snd.peep():k==='cat'?tone([900,1300],.35,{to:850,type:'sawtooth',v:.16,q:1900}):k==='dog'?tone([700,900],.12,{to:420,type:'sawtooth',v:.2,q:1300}):k==='horse'?tone([1300,1500,1100],.6,{to:800,type:'sawtooth',v:.14,q:2000,vib:14}):snd.rabbit();
const TUNE='CCGGAAG-FFEEDDC-GGFFEED-GGFFEED-CCGGAAG-FFEEDDC-',NOTE={C:262,D:294,E:330,F:349,G:392,A:440};
/* Vorlesen, nur mit Stimmen, die auf dem Gerät selbst liegen */
function say(t,must){
  const y=window.speechSynthesis;if(!y||!window.SpeechSynthesisUtterance){if(must)toast('Dieses Gerät kann leider nicht vorlesen.');return}
  const v=y.getVoices().filter(a=>a.lang.toLowerCase().startsWith(LANG)&&a.localService!==false)[0];if(!v){if(must)toast('Auf diesem Gerät gibt es keine deutsche Stimme.');return}
  y.cancel();const u=new SpeechSynthesisUtterance(tr(t));u.voice=v;u.lang=v.lang;u.rate=.92;u.pitch=1.15;y.speak(u);
}
window.speechSynthesis?.getVoices();

/* ---------- Zustand ---------- */
const cv=$('cv'),X=cv.getContext('2d');c=X;
let SC=1,DPR=1,T=0,scene='home',kind=null,mode=null,menu=null,night=0,busy=false,topH=70,snap=0;
const ptr={x:-999,y:-999,down:false,seen:-9,moved:0};
let parts=[],wishN=0;
const A={x:0,y:0,s:1};           /* Tier in der Pflegeansicht */
const face={kitzel:0,satz:'',blink:0,next:2,happy:0,look:[0,0],ear:0,shake:0};
let guest=null;                  /* Patient in der Praxis, der nicht zum Hof gehört */
const me=()=>guest||S.pets[kind];
const genOf=n=>LANG==='en'?tr(n)+'’s':n+(/[sßxz]$/i.test(n)?'’':'s'), gen=()=>genOf(me().name);
const needIcon={satt:'bowl',durst:'water',sauber:'bubbles',spass:'smile',wach:'moon'};
const needName={satt:'Satt',durst:'Durst',sauber:'Sauber',spass:'Spaß',wach:'Wach'};
/* Knöpfe je Tier. Ein Eintrag mit Liste öffnet ein Untermenü */
const ACTS={
  cat:[['pet','hand','Streicheln'],['feed','fish','Füttern'],['brush','brush','Bürsten'],['spiele','yarn','Spielen',[['play','feather','Federangel'],['yarn','yarn','Wollknäuel'],['box','box','Kartonversteck'],['fish','rod','Angeln']]],['sleep','moon','Schlafen'],['dress','bow','Verkleiden']],
  dog:[['pet','hand','Streicheln'],['feed','bowl','Füttern'],['walk','leash','Gassi gehen'],['bath','soap','Baden'],['spiele','ball','Spielen',[['fetch','ball','Ball werfen'],['tricks','paw','Tricks lernen'],['dig','shovel','Knochen suchen']]],['sleep','moon','Schlafen'],['dress','bow','Verkleiden']],
  horse:[['pet','hand','Streicheln'],['feed','carrot','Füttern'],['pflege','striegel','Pflegen',[['groom','striegel','Striegeln'],['hoof','pick','Hufe putzen'],['braid','braid','Mähne flechten'],['stall','fork','Ausmisten']]],['run','meadow','Ausreiten'],['show','rosette','Turnier'],['sleep','moon','Schlafen'],['dress','bow','Schmücken']],
  rabbit:[['pet','hand','Streicheln'],['feed','salad','Füttern'],['brush','brush','Bürsten'],['harvest','can','Möhren ernten'],['hop','clover','Hoppel-Lauf'],['sleep','moon','Schlafen'],['dress','bow','Verkleiden']],
  hen:[['pet','hand','Streicheln'],['feed','corn','Füttern'],['sandbath','sand','Sandbad'],['spiele','egg','Spielen',[['eggs','egg','Eier suchen'],['korn','corn','Körner fangen']]],['sleep','moon','Schlafen'],['dress','bow','Verkleiden']],
  parrot:[['pet','hand','Streicheln'],['feed','banana','Füttern'],['shower','spray','Duschen'],['spiele','note','Spielen',[['song','note','Nachspielen'],['memo','karten','Paare finden']]],['sleep','moon','Schlafen'],['dress','bow','Verkleiden']]
};
const CARE={cat:{sauber:['brush'],spass:['play','yarn','box','fish']},dog:{sauber:['bath'],spass:['walk','fetch','tricks','dig']},horse:{sauber:['groom','hoof','stall'],spass:['run','show','braid']},rabbit:{sauber:['brush'],spass:['harvest','hop']},hen:{sauber:['sandbath'],spass:['eggs','korn']},parrot:{sauber:['shower'],spass:['song','memo']}};
const flat=k=>ACTS[k].flatMap(a=>a[3]?a[3]:[a]);
function wish(k){
  const n=S.pets[k].needs,[low]=Object.keys(n).sort((a,b)=>n[a]-n[b]);
  if(n[low]>78)return{need:'spass',act:'pet',icon:'hand'};
  const l=low==='wach'?['sleep']:CARE[k][low]||['feed'],act=l[wishN%l.length];
  return{need:low,act,icon:low==='durst'?'water':flat(k).find(a=>a[0]===act)[1]};
}

/* ---------- Teilchen ---------- */
function puff(x,y,ic,n=1,o={}){if(calm)n=Math.ceil(n/3);for(let i=0;i<n;i++)parts.push({x:x+rnd(-1,1)*(o.r||10),y:y+rnd(-1,1)*(o.r||10),vx:rnd(-1,1)*(o.v||50),vy:o.up??rnd(-130,-60),g:o.g||0,l:o.l||1.1,t:0,s:(o.s||.35)*rnd(.7,1.2),i:ic,rot:rnd(-.4,.4),col:o.col})}
const hearts=(x,y,n=1)=>puff(x,y,'heart',n,{r:26});
const dots=(x,y,col,n=6,o={})=>puff(x,y,null,n,{v:150,up:undefined,g:500,l:.7,s:.13,col,...o});
function confetti(){for(let i=0;i<(calm?14:64);i++)parts.push({x:V.w/2+rnd(-1,1)*V.w*.35,y:V.h*.2+rnd(-60,60),vx:rnd(-160,160),vy:rnd(-260,40),g:360,l:rnd(1.4,2.3),t:0,s:rnd(.18,.32),i:i%3?null:'star',rot:rnd(0,6),col:['#ff5c8d','#ffc933','#4bb8ee','#a374e6','#59bd6b'][i%5]})}
function drawParts(dt){parts=parts.filter(p=>(p.t+=dt)<p.l);for(const p of parts){p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;alpha(min(1,(p.l-p.t)*2.4),()=>at(p.x,p.y,()=>p.i?I[p.i]():E(0,0,50,50,p.col),p.s*min(1,.4+p.t*5),undefined,p.rot))}}

/* ---------- Oberfläche ---------- */
let toastT;const toast=(s,ms=1700)=>{$('toast').textContent=s;$('toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>$('toast').classList.remove('on'),ms);if(S.read)say(s)};
/* Neuigkeiten nacheinander zeigen: Sticker, neue Tiere, Tierkinder */
const news=[];let newsOn=false;
function tell(ic,a,b){news.push([ic,a,b]);if(!newsOn)nextNews()}
function nextNews(){const n=news.shift();if(!n){newsOn=false;return}newsOn=true;$('pop').replaceChildren(icon(n[0],46),el('div','',el('b','',n[1]),el('span','',n[2])));$('pop').classList.add('on');snd.star();setTimeout(()=>{$('pop').classList.remove('on');setTimeout(nextNews,350)},3000)}
const RING={};
for(const n in needIcon){const d=el('div'),e=document.createElement('canvas');e.width=e.height=92;e.className='ic';e.style.width=e.style.height='46px';d.append(e,needName[n]);$('rings').append(d);RING[n]=[e,d,-1]}
function rings(){if(!kind)return;for(const n in RING){const v=Math.round(me().needs[n]),r=RING[n];if(r[2]===v)continue;r[2]=v;r[1].setAttribute('aria-label',`${needName[n]} ${v} Prozent`);
  const o=c;c=r[0].getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,92,92);c.translate(46,46);for(const[p,k]of[[1,'#f3dfe0'],[v/100,v<30?'#ee3f4c':v<60?'#ffb01f':'#59bd6b']]){c.beginPath();c.arc(0,0,38,-TAU/4,-TAU/4+TAU*p);c.strokeStyle=k;c.lineWidth=9;c.lineCap='round';c.stroke()}at(0,0,I[needIcon[n]],.52);c=o}}
const level=p=>1+Math.floor(p.xp/40);
const RANKS=['Praktikum','Helferteam','Tierdoktor','Oberdoktor','Superdoktor'];
const rank=()=>min(4,[0,3,8,16,28].filter(n=>(S.stat.patienten||0)>=n).length-1);
/* lange Namen kleiner schreiben, bis sie in die Leiste passen; auf dem Hof notfalls in zwei Zeilen */
function passend(){const t=$('title'),eng=()=>{if(!t.firstChild)return false;const r=document.createRange(),q=getComputedStyle(t);r.selectNodeContents(t.firstChild);return r.getBoundingClientRect().width>t.clientWidth-parseFloat(q.paddingLeft)-parseFloat(q.paddingRight)+.5};t.style.fontSize='';t.style.overflow='visible';t.classList.remove('zwei');if(eng()){let n=parseFloat(getComputedStyle(t).fontSize);const u=scene==='home'?20:14;while(eng()&&n>u)t.style.fontSize=(n-=1)+'px';if(scene==='home'&&eng()){t.classList.add('zwei');while(eng()&&n>14)t.style.fontSize=(n-=1)+'px'}}t.style.overflow=''}
function topBar(){leiste();tr.sofort();passend()}
function leiste(){
  $('starN').textContent=S.stars;
  const t=$('title'),sub=(ic,s)=>{const e=el('small','',icon(ic,17),s);t.append(e)};
  if(scene==='home'){t.textContent=S.name?`${genOf(S.name)} Tierhof`:'Mein Tierhof';return}
  if(scene==='praxis'){t.textContent='Tierarzt';sub('vet',RANKS[rank()]);return}
  t.textContent=me().name;sub('heart','Stufe '+level(me()));rings();
}
let lastHint='';
const hint=(s,p)=>{if(s!==lastHint){lastHint=s;$('hint').textContent=s;if(S.read&&s)say(s)}if(p!=null)$('bar').firstElementChild.style.width=clamp(p)*100+'%'};
/* Knopf mit dem Geschenk auf dem Hof: zeigt, wie viele Aufgaben schon geschafft sind */
function heuteKnopf(){const b=$('heute'),t=heute(),n=t.l.filter(a=>a.f).length;b.lastElementChild.textContent=t.auf?'':`${n}/3`;b.classList.toggle('da',n===3&&!t.auf);b.setAttribute('aria-label',`Heute auf dem Hof: ${n} von 3 Aufgaben geschafft`)}
function actBtn(ic,n,fn,o={}){const b=el('button',o.wish?'wish':'');b.append(icon(ic,50),el('span','',n));if(o.id)b.id='act-'+o.id;b.onclick=()=>{if(busy)return;audio();snd.pop();fn()};return b}
function dock(){
  document.body.classList.toggle('lauf',!!mode?.look);
  $('acts').hidden=!!mode;$('play').hidden=!mode;$('side').hidden=scene==='praxis'||!!mode;heuteKnopf();orteLeiste();if(!mode)$('tray').replaceChildren();
  if(mode)return;let l;
  if(scene==='home')l=[actBtn('vet','Tierarzt',()=>go('praxis'),{id:'praxis'}),actBtn('album','Album',()=>album(),{id:'album'}),actBtn('kids','Wer spielt?',()=>players(),{id:'players'}),actBtn('gear','Einstellen',()=>settings(),{id:'settings'})];
  else if(scene==='praxis')l=praxisDock();
  else{const w=wish(kind),p=me(),has=a=>a[0]===w.act||a[3]?.some(b=>b[0]===w.act);
    const list=menu?ACTS[kind].find(a=>a[0]===menu)[3]:ACTS[kind];
    l=list.map(a=>actBtn(a[1],a[2],()=>{if(a[3]){menu=a[0];return dock()}if(a[0]==='dress')return wardrobe();MODES[a[0]].world?swap(()=>start(a[0])):start(a[0])},{id:a[0],wish:has(a)}));
    if(menu)l.push(actBtn('back','Zurück',()=>{menu=null;dock()},{id:'back'}));
    else if(p.xp>=80)l.splice(l.length-1,0,actBtn(p.baby?(kind==='hen'||kind==='parrot'?'nest':'bottle'):kind==='hen'?'egg':'heart',p.baby?p.baby.name:'Überraschung',()=>start(p.baby?'baby':'birth'),{id:'baby',wish:!p.baby||p.baby.day!==today()}))}
  $('acts').className='n'+l.length;$('acts').replaceChildren(...l);
}
const NEED={cat:[355,300],dog:[308,376],horse:[440,425],rabbit:[340,260],hen:[325,336],parrot:[385,230]};
let dockCare=0;
function layout(){
  const w=innerWidth,h=innerHeight;DPR=min(2,devicePixelRatio||1);cv.width=w*DPR;cv.height=h*DPR;
  SC=min(h/720,w/440);V.w=w/SC;V.h=h/SC;
  const m=mode,mn=menu;mode=null;menu=null;dock();dockCare=$('dock').offsetHeight/SC;mode=m;menu=mn;dock();
  topH=topY=$('top').offsetHeight/SC;
  if(scene==='home')G=V.h-dockCare-(V.w>760?74:54);
  else{G=V.h-dockCare-34;if(kind)place(kind)}
  m?.resize?.();tags();passend();
}
function place(k){const[nh,nw]=NEED[k],horse=k==='horse',hen=k==='hen';A.s=min({dog:1.46,rabbit:1.4,cat:1.34}[k]||1.28,(G-topH-26)/nh,(V.w-24)/nw);A.x=V.w/2+({horse:-24,dog:-16,cat:22,rabbit:8}[k]||0)*A.s;A.y=G}
/* Wer wo steht, je Ort: x, y, Größe, Blickrichtung. Das Kind läuft von Ort zu Ort mit */
let ort=0,ortX=0,wisch=null;
const ortVon=k=>max(0,ORTE.findIndex(o=>o[2].includes(k)));
function SPOT(n=ort){
  if(V.w>760){const g=G,s=min(1,(G-topY)/455,V.w/1180);return[
    {cat:[V.w*.22,g-4,1.06*s,1],parrot:[V.w*.755,g-18,.98*s,1],ich:[V.w*.5,g+2,1.24*s]},
    {dog:[V.w*.225,g+2,1.06*s,1],rabbit:[V.w*.755,g+4,.98*s,1],ich:[V.w*.5,g+2,1.24*s]},
    {horse:[V.w*.235,g-14,.94*s,1],hen:[V.w*.775,g+4,.98*s,-1],ich:[V.w*.52,g+2,1.24*s]}][n]}
  const H=G-topY,y=f=>topY+H*f,s=min(1,H/590,V.w/440);return[
    {cat:[V.w*.28,y(.6),.7*s,1],parrot:[V.w*.77,y(.54),.64*s,1],ich:[V.w*.5,y(1),.8*s]},
    {dog:[V.w*.28,y(.57),.68*s,1],rabbit:[V.w*.74,y(.63),.62*s,1],ich:[V.w*.48,y(1),.8*s]},
    {horse:[V.w*.52,y(.58),.72*s,1],hen:[V.w*.71,y(1),.66*s,-1],ich:[V.w*.25,y(1),.82*s]}][n];
}
function tags(){if(scene!=='home'||wisch||ortX!==ort){$('tags').replaceChildren();return}
  const s=SPOT(),setz=(b,[x,y])=>{b.style.left=clamp(x*SC,62,innerWidth-62)+'px';b.style.top=(y+(V.w>760?12:6))*SC+'px';return b},ich=setz(el('button','ich',S.name||'Ich'),s.ich);ich.onclick=()=>{audio();snd.pop();ichDlg()};
  $('tags').replaceChildren(ich,...ORTE[ort][2].map(k=>{const b=setz(el('button',open_(k)?'':'zu',open_(k)?S.pets[k].name:`noch ${UNLOCK[k]-(S.stat.pflege||0)}-mal`),s[k]);b.onclick=()=>visit(k);return b}))}
/* Ortsschilder oben: antippen oder über den Hof wischen. Kleines Bild = dort wünscht sich gerade jemand etwas */
const ORTB=ORTE.map(([id,n],i)=>{const b=el('button','',icon({haus:'home',garten:'blume',stall:'scheune'}[id],34),el('span','',n),el('i'));b.type='button';b.onclick=()=>{audio();snd.pop();gehe(i)};return b});$('orte').append(...ORTB);
function orteLeiste(){ORTB.forEach((b,i)=>{b.setAttribute('aria-pressed',i===ort);let w=null,v=78;if(i!==ort)for(const k of ORTE[i][2])if(open_(k)){const q=wish(k),n=S.pets[k].needs[q.need];if(n<v){v=n;w=q.icon}}const e=b.lastElementChild;if(e.dataset.w!==(w||'')){e.dataset.w=w||'';e.replaceChildren(...w?[icon(w,22)]:[])}})}
function gehe(n){n=clamp(n,0,2);if(scene!=='home')return;ort=n;if(calm)ortX=n;orteLeiste();tags()}
function visit(k){audio();if(open_(k))return go(k);snd.no();toast(`${KN[k]==='Hase'||KN[k]==='Papagei'?'Der':'Das'} ${KN[k]} zieht ein, wenn du noch ${UNLOCK[k]-(S.stat.pflege||0)}-mal Tiere gepflegt hast.`,2600)}
const swap=fn=>{if(busy)return;busy=true;$('fade').classList.add('on');setTimeout(()=>{busy=false;fn();$('fade').classList.remove('on')},calm?0:240)};
function go(to){
  if(busy)return;audio();snd.pop();
  swap(()=>{mode?.leave?.();mode=null;menu=null;night=0;parts=[];ptr.down=false;wishN=Math.floor(Math.random()*4);if(kind&&to==='home'&&!guest)ort=ortX=ortVon(kind);wisch=null;scene=to;kind=KINDS.includes(to)?to:null;document.body.className=to==='home'?'home':to==='praxis'?'praxis':'';for(const n in RING)RING[n][2]=-1;topBar();dock();layout();save();
    if(kind){hearts(...toW(...HEADPOS[kind]),3);snd[kind]()}if(to==='praxis')enterPraxis()});
}
function start(id,arg){
  const M=MODES[id];mode=Object.assign(Object.create(M),{id,w:kind?wish(kind):{},n:0,over:false}); /* erbt von MODES, damit Getter lebendig bleiben */
  parts=[];menu=null;lastHint='';$('tray').replaceChildren();mode.enter?.(arg);dock();mode.tray?.();$('done').textContent='Fertig';
}
function stop(){if(!mode)return;const f=()=>{mode.leave?.();mode=null;night=0;ptr.down=false;parts=[];topBar();dock();save()};mode.world?swap(f):f()}
const bump=(k,n=1)=>{const t=heute();S.stat[k]=(S.stat[k]||0)+n;if(t)tagCheck(k);checkStickers()};
/* Belohnung am Ende einer Pflege */
function win(txt,gain,stars=3){
  if(mode.over)return;mode.over=true;const p=me(),lv=level(p),m=mode,had=KINDS.filter(open_);
  for(const n in gain)p.needs[n]=clamp(p.needs[n]+gain[n],0,100);
  const w=mode.w.act===mode.id&&(mode.id!=='feed'||gain[mode.w.need]!==0);if(w)stars+=3;
  S.stars+=stars;p.xp+=10;wishN++;topBar();confetti();snd.win();face.happy=3;const up=level(p)>lv;
  txt=lobText(m.id,txt);toast(`${txt} +${stars} Sterne${up?`. Eure Freundschaft ist jetzt Stufe ${lv+1}!`:w?', Wunsch erfüllt!':''}`,2300);
  bump('pflege');bump(m.id);bump('t_'+kind);if(w)bump('wunsch');if(NIGHT()>.6)bump('nachts');
  if(p.xp===80&&!p.baby)tell(kind==='hen'?'egg':'heart','Eine Überraschung!',`Bei ${p.name} wartet jemand auf dich.`);
  for(const k of KINDS)if(open_(k)&&!had.includes(k))tell('home','Ein neues Tier!',`${S.pets[k].name} wohnt jetzt ${['im Haus','im Garten','im Stall'][ortVon(k)]}.`);
  save();setTimeout(()=>{if(kind)snd[kind]?.()},700);setTimeout(()=>{if(mode===m)stop()},2500);
}

/* ---------- Eingabe ---------- */
function setPtr(e){const x=e.clientX/SC,y=e.clientY/SC;if(ptr.down)ptr.moved+=min(160,Math.hypot(x-ptr.x,y-ptr.y));ptr.x=x;ptr.y=y;ptr.seen=T}
/* Loslassen auf dem Hof: weit gewischt heißt weitergehen, sonst war es ein Tipp auf ein Tier oder das Kind */
function hofLos(ab){const z=wisch;wisch=null;if(!z||scene!=='home')return;if(ab){tags();return}
  if(abs(z.d)>min(90,V.w*.16))return gehe(ort-Math.sign(z.d));tags();if(abs(z.d)>14)return;
  const s=SPOT(),[ix,iy,iz]=s.ich,x0=z.x,y0=z.y;if(abs(x0-ix)<62*iz&&y0<iy+10&&y0>iy-292*iz){audio();snd.pop();return ichDlg()}
  for(const k of[...ORTE[ort][2]].reverse()){const[x,y,q]=s[k];if(abs(x0-x)<NEED[k][1]*.45*q&&y0<y+20&&y0>y-NEED[k][0]*q)return visit(k)}}
const near=(x,y,r)=>Math.hypot(ptr.x-x,ptr.y-y)<r;
/* Nur ein Finger führt. Ein zweiter (oder der Handballen) stört nicht, solange der erste sich noch bewegt */
let finger=null;
const fremd=e=>finger!==null&&finger!==e.pointerId;
cv.addEventListener('pointerdown',e=>{audio();if(fremd(e)){if(T-ptr.seen<.6)return;mode?.up?.()}finger=e.pointerId;ptr.down=false;setPtr(e);ptr.down=true;ptr.moved=0;
  if(scene==='home'){wisch={x:ptr.x,y:ptr.y,d:0};return}
  if(mode)return mode.down?.();
  if(kind&&near(...toW(...HEADPOS[kind]),34*A.s)){hearts(ptr.x,ptr.y,2);snd.pop();face.happy=.8;bump('stups');face.kitzel=1.3;face.satz=pick(KITZEL.filter(t=>t!==face.satz))}});
addEventListener('pointermove',e=>{if(fremd(e))return;setPtr(e);if(wisch){wisch.d=ptr.x-wisch.x;if(abs(wisch.d)>14&&$('tags').childElementCount)$('tags').replaceChildren()}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.type==='pointerup')audio();if(fremd(e))return;finger=null;if(e.type==='pointerup')setPtr(e);mode?.up?.();ptr.down=false;hofLos(e.type!=='pointerup')});
addEventListener('blur',()=>{finger=null;hofLos(true);if(ptr.down){mode?.up?.();ptr.down=false}});
addEventListener('keydown',e=>{if($('dlg').open)return;if(scene==='home'&&/^Arrow(Left|Right)$/.test(e.key))return gehe(ort+(e.key==='ArrowLeft'?-1:1));if(!mode)return;if(e.key==='Escape')return stop();
  if((e.key===' '||e.key==='ArrowUp')&&mode.key&&!['done','hear'].includes(document.activeElement?.id)){e.preventDefault();if(!e.repeat)mode.key()}});
$('home').onclick=()=>{if(scene==='praxis'&&mode){snd.pop();return stop()}go('home')};$('done').onclick=()=>{snd.pop();stop()};
$('hear').onclick=()=>say($('hint').textContent,true);
const spk=()=>{$('snd').replaceChildren(icon(S.sound?'sound':'mute',30));$('snd').setAttribute('aria-pressed',S.sound)};
$('snd').onclick=()=>{S.sound=!S.sound;audio();spk();save();snd.pop()};
$('home').append(icon('home',34));$('dlgX').append(icon('close',28));$('starI').append(icon('star',32));$('hear').append(icon('speak',32));$('foto').append(icon('camera',34));$('deko').append(icon('paint',34));$('heute').prepend(icon('geschenk',40));$('heute').onclick=()=>{audio();snd.pop();heuteDlg()};
$('foto').onclick=()=>{audio();photo()};$('deko').onclick=()=>{audio();snd.pop();decoDlg()};
