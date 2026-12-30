'use strict';
{
/* ---------- Spielstand ---------- */
const $=id=>document.getElementById(id), KEY='tierhof-v1';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fresh=(name,n)=>({name,fur:0,head:'',neck:'',xp:0,needs:n});
let S={stars:10,sound:true,owned:['schleife','tuch'],t:Date.now(),pets:{
  cat:fresh('Mimi',{satt:45,durst:70,sauber:60,spass:55,wach:80}),
  dog:fresh('Bello',{satt:65,durst:60,sauber:55,spass:40,wach:75}),
  horse:fresh('Sternchen',{satt:60,durst:65,sauber:38,spass:55,wach:85})}};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o){
  S={...S,...o,pets:Object.fromEntries(KINDS.map(k=>[k,{...S.pets[k],...o.pets?.[k],needs:{...S.pets[k].needs,...o.pets?.[k]?.needs}}]))};
  /* In der Pause werden die Tiere nur ein bisschen hungrig, nie krank */
  const d=min(55,(Date.now()-S.t)/300000);for(const k of KINDS)for(const n in S.pets[k].needs)S.pets[k].needs[n]=max(min(S.pets[k].needs[n],20),S.pets[k].needs[n]-d)}}catch{}
const save=()=>{S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};

/* ---------- Ton ---------- */
let AC,purrG;
function audio(){
  if(AC){if(AC.state==='suspended')AC.resume();return}
  try{AC=new(window.AudioContext||window.webkitAudioContext)();
    const n=AC.createBufferSource();n.buffer=noiseBuf();n.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=170;
    const am=AC.createGain(),lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=24;lg.gain.value=.5;am.gain.value=.5;lfo.connect(lg).connect(am.gain);lfo.start();
    purrG=AC.createGain();purrG.gain.value=0;n.connect(f).connect(am).connect(purrG).connect(AC.destination);n.start()}catch{AC=null}
}
let nb;const noiseBuf=()=>{if(!nb){nb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return nb};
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
  star:()=>[880,1175,1568].forEach((f,i)=>tone(f,.16,{at:i*.07,v:.1,type:'triangle'})),
  win:()=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,.24,{at:i*.11,v:.13,type:'triangle'})),
  munch:()=>{hiss(.09,900,.25);hiss(.07,1500,.16,.07)},
  jump:()=>tone(300,.2,{to:620,v:.1,type:'triangle'}),
  splash:()=>{hiss(.35,700,.3);tone(300,.2,{to:110,v:.1})},
  brush:()=>hiss(.09,2600,.05),
  cat:()=>tone([520,860,760,430],.62,{to:430,type:'sawtooth',v:.28,q:1300}),
  dog:()=>{for(const w of[0,.23]){tone([360,520,190],.15,{to:180,type:'sawtooth',v:.3,q:800,at:w});hiss(.08,900,.1,w)}},
  horse:()=>tone([900,1150,880,620,420],1.05,{to:400,type:'sawtooth',v:.22,q:1500,vib:13})
};
const TUNE='CCGGAAG-FFEEDDC-GGFFEED-GGFFEED-CCGGAAG-FFEEDDC-',NOTE={C:262,D:294,E:330,F:349,G:392,A:440};

/* ---------- Zustand ---------- */
const cv=$('cv'),X=cv.getContext('2d');c=X;
let SC=1,DPR=1,T=0,scene='home',kind=null,mode=null,night=0,busy=false,topH=70;
const ptr={x:-999,y:-999,down:false,seen:0,moved:0};
let parts=[],wishN=0;
const A={x:0,y:0,s:1};           /* Tier in der Pflegeansicht */
const face={blink:0,next:2,happy:0,look:[0,0],ear:0,shake:0};
const me=()=>S.pets[kind];
const gen=()=>me().name+(/[sßxz]$/i.test(me().name)?'’':'s');
const needIcon={satt:'bowl',durst:'water',sauber:'bubbles',spass:'smile',wach:'moon'};
const needName={satt:'Satt',durst:'Durst',sauber:'Sauber',spass:'Spaß',wach:'Wach'};
const ACTS={
  cat:[['pet','hand','Streicheln'],['feed','fish','Füttern'],['play','feather','Spielen'],['brush','brush','Bürsten'],['sleep','moon','Schlafen'],['dress','bow','Verkleiden']],
  dog:[['pet','hand','Streicheln'],['feed','bowl','Füttern'],['walk','leash','Gassi gehen'],['fetch','ball','Ball werfen'],['bath','soap','Baden'],['sleep','moon','Schlafen'],['dress','bow','Verkleiden']],
  horse:[['pet','hand','Streicheln'],['feed','carrot','Füttern'],['groom','striegel','Striegeln'],['hoof','pick','Hufe putzen'],['run','meadow','Auf die Weide'],['sleep','moon','Schlafen'],['dress','bow','Schmücken']]
};
const CARE={cat:{satt:'feed',durst:'feed',sauber:'brush',spass:'play',wach:'sleep'},dog:{satt:'feed',durst:'feed',sauber:'bath',spass:'walk',wach:'sleep'},horse:{satt:'feed',durst:'feed',sauber:'groom',spass:'run',wach:'sleep'}};
function wish(k){
  const n=S.pets[k].needs,[low]=Object.keys(n).sort((a,b)=>n[a]-n[b]);
  if(n[low]>78)return{need:'spass',act:'pet',icon:'hand'};
  let act=CARE[k][low];if(wishN%2){if(act==='walk')act='fetch';if(act==='groom')act='hoof'}
  return{need:low,act,icon:low==='durst'?'water':ACTS[k].find(a=>a[0]===act)[1]};
}

/* ---------- Teilchen ---------- */
function puff(x,y,icon,n=1,o={}){if(calm)n=Math.ceil(n/3);for(let i=0;i<n;i++)parts.push({x:x+rnd(-1,1)*(o.r||10),y:y+rnd(-1,1)*(o.r||10),vx:rnd(-1,1)*(o.v||50),vy:o.up??rnd(-130,-60),g:o.g||0,l:o.l||1.1,t:0,s:(o.s||.35)*rnd(.7,1.2),i:icon,rot:rnd(-.4,.4),col:o.col})}
const hearts=(x,y,n=1)=>puff(x,y,'heart',n,{r:26});
const dots=(x,y,col,n=6,o={})=>puff(x,y,null,n,{v:150,up:undefined,g:500,l:.7,s:.13,col,...o});
function confetti(){for(let i=0;i<(calm?14:60);i++)parts.push({x:V.w/2+rnd(-1,1)*V.w*.35,y:V.h*.2+rnd(-60,60),vx:rnd(-160,160),vy:rnd(-260,40),g:360,l:rnd(1.4,2.3),t:0,s:rnd(.18,.32),i:i%3?null:'star',rot:rnd(0,6),col:['#ff5c8d','#ffc933','#4bb8ee','#a374e6','#59bd6b'][i%5]})}
function drawParts(dt){parts=parts.filter(p=>(p.t+=dt)<p.l);for(const p of parts){p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;alpha(min(1,(p.l-p.t)*2.4),()=>at(p.x,p.y,()=>p.i?I[p.i]():E(0,0,50,50,p.col),p.s*min(1,.4+p.t*5),undefined,p.rot))}}

/* ---------- Oberfläche ---------- */
let toastT;const toast=(s,ms=1700)=>{$('toast').textContent=s;$('toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>$('toast').classList.remove('on'),ms)};
const RING={};
for(const n in needIcon){const d=document.createElement('div'),e=document.createElement('canvas');e.width=e.height=92;e.className='ic';e.style.width=e.style.height='46px';d.append(e,needName[n]);$('rings').append(d);RING[n]=[e,d,-1]}
function rings(){for(const n in RING){const v=Math.round(me().needs[n]),r=RING[n];if(r[2]===v)continue;r[2]=v;r[1].setAttribute('aria-label',`${needName[n]} ${v} Prozent`);
  const o=c;c=r[0].getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,92,92);c.translate(46,46);for(const[p,k]of[[1,'#f3dfe0'],[v/100,v<30?'#ee3f4c':v<60?'#ffb01f':'#59bd6b']]){c.beginPath();c.arc(0,0,38,-TAU/4,-TAU/4+TAU*p);c.strokeStyle=k;c.lineWidth=9;c.lineCap='round';c.stroke()}at(0,0,I[needIcon[n]],.52);c=o}}
function top(){
  $('starN').textContent=S.stars;
  if(scene==='home'){$('title').textContent='Mein Tierhof';return}
  const p=me();$('title').textContent=p.name;const s=document.createElement('small');s.append(icon('heart',17),'Stufe '+(1+Math.floor(p.xp/40)));$('title').append(s);rings();
}
const hint=(s,p)=>{if($('hint').textContent!==s)$('hint').textContent=s;if(p!=null)$('bar').firstElementChild.style.width=clamp(p)*100+'%'};
function dock(){
  $('acts').hidden=!!mode;$('play').hidden=!mode;$('tray').replaceChildren();
  if(!kind||mode)return;
  const w=wish(kind);$('acts').className=ACTS[kind].length===6?'six':'';
  $('acts').replaceChildren(...ACTS[kind].map(([id,ic,n])=>{const b=document.createElement('button');b.append(icon(ic,50),n);b.id='act-'+id;if(id===w.act)b.className='wish';b.onclick=()=>{audio();snd.pop();if(id==='dress')return wardrobe();if(busy)return;MODES[id].world?swap(()=>start(id)):start(id)};return b}));
}
function layout(){
  const w=innerWidth,h=innerHeight;DPR=min(2,devicePixelRatio||1);cv.width=w*DPR;cv.height=h*DPR;
  SC=min(h/720,w/440);V.w=w/SC;V.h=h/SC;
  if(scene==='home')G=V.h-86;
  else{const m=mode;mode=null;dock();const dh=$('dock').offsetHeight;mode=m;if(m){dock();m.tray?.()}G=V.h-dh/SC-34}
  topH=topY=$('top').offsetHeight/SC;
  if(kind){const horse=kind==='horse',av=G-topH-26;A.s=min(1.28,av/(horse?455:400),(V.w-24)/(horse?410:300));A.x=V.w/2-(horse?18*A.s:0);A.y=G}
  tags();
}
const SPOT=()=>V.w>760?{cat:[V.w*.2,G-14,.78,1],dog:[V.w*.47,G+10,.8,1],horse:[V.w*.76,G-10,.92,-1]}:{horse:[V.w*.48,max(topH+330,G-300),.72,1],cat:[V.w*.26,G-20,.52,1],dog:[V.w*.74,G-10,.54,1]};
function tags(){if(scene!=='home')return;const s=SPOT();$('tags').replaceChildren(...KINDS.map(k=>{const b=document.createElement('button');b.textContent=S.pets[k].name;b.style.left=s[k][0]*SC+'px';b.style.top=(s[k][1]+(k==='horse'&&V.w<=760?-66:14))*SC+'px';b.setAttribute('aria-label',`${S.pets[k].name} besuchen`);b.onclick=()=>go(k);return b}))}
function go(to){
  if(busy)return;audio();snd.pop();busy=true;$('fade').classList.add('on');
  setTimeout(()=>{mode=null;night=0;parts=[];ptr.down=false;wishN=Math.floor(Math.random()*2);scene=to;kind=to==='home'?null:to;document.body.classList.toggle('home',to==='home');for(const n in RING)RING[n][2]=-1;top();dock();layout();$('fade').classList.remove('on');busy=false;if(kind){hearts(A.x,A.y-300*A.s,3);snd[kind]()}},calm?0:240);
}
function start(id){
  const M=MODES[id];mode=Object.assign(Object.create(M),{id,w:wish(kind),n:0,over:false}); /* erbt von MODES, damit Getter lebendig bleiben */
  parts=[];mode.enter?.();dock();mode.tray?.();$('done').textContent='Fertig';
}
const swap=fn=>{if(busy)return;busy=true;$('fade').classList.add('on');setTimeout(()=>{fn();$('fade').classList.remove('on');busy=false},calm?0:240)};
function stop(){if(!mode)return;const f=()=>{mode=null;night=0;ptr.down=false;parts=[];top();dock();save()};mode.world?swap(f):f()}
/* Belohnung am Ende einer Pflege */
function win(txt,gain,stars=3){
  if(mode.over)return;mode.over=true;const p=me(),lv=Math.floor(p.xp/40),m=mode;
  for(const n in gain)p.needs[n]=clamp(p.needs[n]+gain[n],0,100);
  const w=mode.w.act===mode.id&&(mode.id!=='feed'||gain[mode.w.need]!==0);if(w)stars+=3;
  S.stars+=stars;p.xp+=10;wishN++;save();top();confetti();snd.win();face.happy=3;
  const up=Math.floor(p.xp/40)>lv;
  toast(`${txt} +${stars} Sterne${up?`. Eure Freundschaft ist jetzt Stufe ${lv+2}!`:w?', Wunsch erfüllt!':''}`,2300);
  setTimeout(()=>{snd[kind]?.()},700);setTimeout(()=>{if(mode===m)stop()},2500);
}

/* ---------- Hilfen für die Pflege ---------- */
const POSEOF=k=>k==='horse'?'side':'sit';
const toW=(x,y)=>[A.x+x*A.s,A.y+y*A.s];
const HEADPOS={cat:[0,-246],dog:[0,-246],horse:[150,-338]},MOUTH={cat:[0,-206],dog:[0,-200],horse:[156,-262]};
const near=(x,y,r)=>Math.hypot(ptr.x-x,ptr.y-y)<r;
function onPet(){
  const x=(ptr.x-A.x)/A.s,y=(ptr.y-A.y)/A.s,[hx,hy]=HEADPOS[kind];
  if(Math.hypot(x-hx,y-hy)<112)return true;
  return kind==='horse'?(Math.hypot((x+0)/145,(y+190)/90)<1||Math.hypot(x-110,y+260)<70):(abs(x)<95&&y>-200&&y<10);
}
function faceOf(o={}){
  const n=kind&&me().needs,low=n&&min(...Object.values(n))<25;
  return{t:T,eye:face.happy>0?'happy':'open',blink:face.blink>0,look:face.look,ear:face.ear,sad:low&&!mode,tongue:kind==='dog',wag:face.happy>0?2.4:1,tilt:face.shake>0?sin(T*30)*.12:0,...o};
}
const drawPet=(o={},dy=0)=>{const dog=kind;pet(dog,POSEOF(dog),me(),faceOf(o),A.x,A.y+dy,A.s)};
let rubS=0,rubH=0;
/* reiben: gibt die zurückgelegte Strecke seit dem letzten Bild zurück */
const rubbed=()=>{const m=ptr.moved/A.s;ptr.moved=0;return ptr.down?m:0};
function stroke(){ /* Streicheln */
  const m=rubbed();if(m>0&&onPet()){face.happy=.7;rubS=.35;rubH+=m;me().needs.spass=min(100,me().needs.spass+m/900);if(rubH>95){rubH=0;hearts(ptr.x,ptr.y-20,1);if(Math.random()<.13)snd[kind]()}return m}return 0}

/* Punkte zum Bürsten, Einseifen, Abspülen */
const SPOTS={
  cat:[[-46,-60],[46,-64],[0,-128],[-40,-112],[42,-114],[0,-62],[-64,-292],[64,-290],[0,-316],[-92,-240],[92,-238]],
  dog:[[-46,-104],[46,-104],[0,-146],[0,-100],[-74,-226],[74,-226],[-36,-318],[36,-318],[0,-338],[-62,-282],[62,-282],[0,-280]],
  horse:[[-104,-206],[-66,-160],[-58,-236],[-10,-186],[-6,-246],[44,-152],[50,-214],[96,-262],[112,-300],[92,-186],[-108,-160],[62,-90],[-92,-90]]
};
function rubMode(phases,after){return{
  enter(){this.ph=0;this.set()},
  set(){this.sp=SPOTS[kind].map(([x,y])=>({x,y,v:1,r:rnd(-.5,.5)}))},
  update(dt){
    if(this.over)return;const f=phases[this.ph],m=rubbed();let left=0;
    for(const s of this.sp){const[x,y]=toW(s.x,s.y);
      if(ptr.down&&s.v>0&&near(x,y+(f.off||0)*A.s,(f.rad||48)*A.s)){const d=f.hold?dt*2.6:m/75;if(d>0){s.v=max(0,s.v-d);face.happy=.4;if(f.dot&&Math.random()<.4)dots(ptr.x,ptr.y,f.dot,1);if(this.n++%7===0)(f.snd||snd.brush)();if(!s.v){snd.pop();puff(x,y,f.fx||'star',1,{s:.26})}}}
      left+=s.v}
    hint(f.t,1-left/this.sp.length);
    if(left<=0){this.ph++;if(this.ph<phases.length){this.set();snd.star();toast(phases[this.ph].go||'Super!',1100)}else{this.ph=phases.length-1;this.clean=true;after.call(this)}}
  },
  draw(){
    const f=phases[this.ph];drawPet(this.over?{eye:'happy'}:{});
    at(A.x,A.y,()=>{if(!this.over)for(const s of this.sp)f.spot(s);this.front?.()},A.s);
    if(!this.over)tool(f.tool,this.sp);
  }}}
function tool(ic,sp,s=.95){
  let x=ptr.x,y=ptr.y;
  if(!ptr.down&&T-ptr.seen>1.2){const o=sp.find(q=>q.v>0);if(!o)return;const[a,b]=toW(o.x,o.y);x=a+sin(T*5)*30;y=b+cos(T*5)*8}
  at(x,y,I[ic],s,undefined,ptr.down?sin(T*18)*.12:0);
}
const mud=s=>s.v>0&&alpha(min(1,s.v*1.3),()=>at(s.x,s.y,()=>{E(0,0,27,19,'#8d5733');E(-20,9,11,8,'#8d5733');E(20,-9,10,8,'#8d5733');E(-5,-5,11,6,'#a9704a')},.6+s.v*.4,undefined,s.r));
const dust=s=>s.v>0&&alpha(s.v*.85,()=>{for(const[a,b,r]of[[-14,0,14],[8,-7,16],[12,10,11]])E(s.x+a,s.y+b,r,r*.8,'#d9cfc4')});
const curls=s=>s.v>0&&alpha(min(1,s.v*1.4),()=>at(s.x,s.y,()=>{D('M-18,6 C-22,-16 8,-20 6,-2 C4,10 -12,4 -4,-6 M4,10 C2,-10 26,-12 22,4 C18,14 8,8 14,0',null,FUR.cat[me().fur][4],5)},.7+s.v*.3,undefined,s.r));
const foam=v=>s=>{const k=v?1-s.v:s.v;if(v)mud(s);if(k>.02)at(s.x,s.y,()=>{for(const[a,b,r]of[[-20,6,19],[18,8,18],[0,-10,24],[4,14,16]]){E(a,b,r,r,'#e3f6ff');E(a-r*.1,b-r*.15,r*.8,r*.75,'#fff')}},k);};
const wet=s=>s.v>0&&alpha(min(1,s.v*1.5),()=>{for(const[a,b]of[[-12,-4],[10,6],[4,-14]])E(s.x+a,s.y+b+sin(T*3+a)*2,5,8,'#4bb8ee')});

const FOOD={cat:[['fish','Fisch'],['chicken','Hähnchen'],['bowl','Futter'],['water','Wasser']],dog:[['bone','Knochen'],['cookie','Leckerli'],['bowl','Futter'],['water','Wasser']],horse:[['carrot','Möhre'],['apple','Apfel'],['hay','Heu'],['water','Wasser']]};
const FAV={cat:'fish',dog:'cookie',horse:'carrot'};

/* ---------- Pflege und Minispiele ---------- */
const MODES={
  pet:{
    update(){if(this.over)return;this.n+=stroke();const p=this.n/2600;hint(`Streichle ${me().name} mit dem Finger oder der Maus!`,p);if(p>=1)win('Das war kuschelig!',{spass:18},2)},
    draw(){drawPet({hx:rubS>0&&kind!=='horse'?clamp((ptr.x-A.x)/A.s,-1,1)*sin(T*4)*5:0,tilt:rubS>0?sin(T*3)*.07:0});const[x,y]=toW(...HEADPOS[kind]);
      if(ptr.down)at(ptr.x,ptr.y,I.hand,.85);else if(T-ptr.seen>1.2)at(x+sin(T*4)*46*A.s,y-50*A.s,I.hand,.9)}
  },
  feed:{
    enter(){this.eat=null;this.g={satt:0,durst:0,spass:4}},
    tray(){$('tray').replaceChildren(...FOOD[kind].map(([id,n])=>{const b=document.createElement('button');b.append(icon(id,48),n);
      b.onpointerdown=e=>{audio();if(this.eat||this.over)return;try{b.releasePointerCapture(e.pointerId)}catch{}this.drag={id,x:ptr.x,y:ptr.y,far:0,sx:e.clientX,sy:e.clientY};setPtr(e);this.drag.x=ptr.x;this.drag.y=ptr.y};
      b.onclick=e=>{audio();if(!e.detail&&!this.eat&&!this.drag&&!this.over)this.drag={id,x:V.w/2,y:G+40,fly:true}};return b}))},
    up(){const d=this.drag;if(d&&!d.fly){const[x,y]=toW(...MOUTH[kind]);if(near(x,y,105*A.s)||d.far<12)d.fly=true;else{d.back=0;d.drop=true}}},
    update(dt){
      const d=this.drag,[mx,my]=toW(...MOUTH[kind]);
      if(d){
        if(d.fly){d.x+=(mx-d.x)*min(1,dt*9);d.y+=(my-d.y)*min(1,dt*9);if(Math.hypot(mx-d.x,my-d.y)<14){this.drag=null;this.eat={id:d.id,t:0,b:0};if(d.id!==FAV[kind])face.happy=0}}
        else if(d.drop){d.back+=dt;d.y+=d.back*1500*dt;if(d.y>V.h)this.drag=null}
        else{d.far=max(d.far,Math.hypot(ptr.x-d.x,ptr.y-d.y),d.far);d.x=ptr.x;d.y=ptr.y}
      }
      const e=this.eat;if(e){e.t+=dt;const b=Math.floor(e.t/.38);if(b>e.b){e.b=b;if(e.id==='water'){hiss(.1,1800,.12);dots(mx,my+10,'#8fd8f5',3)}else{snd.munch();dots(mx,my+8,{fish:'#62c4ec',carrot:'#ff8a2b',apple:'#ee3f4c',hay:'#f2c84b'}[e.id]||'#c98648',5)}}
        if(e.t>1.65){this.eat=null;this.n++;face.happy=1.1;hearts(mx,my-60*A.s,e.id===FAV[kind]?6:2);
          const n=me().needs,w=e.id==='water',k=w?'durst':'satt',a=w?45:e.id===FAV[kind]?24:18;n[k]=min(100,n[k]+a);this.g[k]=1;rings();
          if(e.id===FAV[kind]&&!this.fav){this.fav=1;toast(`Mmh, das ist ${gen()} Lieblingsessen!`)}
          if(this.n>=3)setTimeout(()=>mode===this&&win('Lecker!',this.g),900)}}
      if(!this.over)hint(!this.n?`Zieh das Essen zu ${gen()} ${kind==='cat'?'Mäulchen':'Maul'}!`:this.n<3?`Mmh! Noch ${3-this.n}-mal, dann ist das Festmahl perfekt.`:'Alles aufgefressen!',this.n/3);
    },
    draw(){
      const[mx,my]=toW(...MOUTH[kind]),d=this.drag,e=this.eat,cl=d&&!d.drop?clamp(1.25-Math.hypot(mx-d.x,my-d.y)/(330*A.s)):0;
      drawPet({mouth:e?(e.id==='water'?.15+abs(sin(e.t*9))*.25:abs(sin(e.t*8.3))*.7):cl,...(e&&e.id!=='water'?{eye:'happy'}:{}),look:d?[clamp((d.x-mx)/160,-1,1),clamp((d.y-my)/160,-1,1.4)]:face.look});
      if(e)at(mx,my+(e.id==='water'?34:16)*A.s,()=>{if(e.id==='water')at(0,0,()=>{D('M-46,0 L46,0 L36,34 Q0,42 -36,34Z','#3c8fd6');E(0,0,46,9,'#8fd8f5')});else I[e.id]()},(e.id==='water'?1:.95*(1-min(.8,e.b*.24)))*A.s);
      if(d)at(d.x,d.y,I[d.id],1.05);
    }
  },
  brush:rubMode([{tool:'brush',t:'Bürste die zerzausten Stellen glatt!',spot:s=>curls(s),dot:'#fff3df'}],function(){win('So schön weich!',{sauber:45,spass:6})}),
  groom:rubMode([
    {tool:'striegel',t:'Erst der Striegel: Reib den Schlamm in Kreisen weg!',spot:mud,dot:'#8d5733'},
    {tool:'brush',t:'Jetzt die Bürste: Wisch den Staub aus dem Fell!',go:'Schlamm weg!',spot:dust,dot:'#d9cfc4'}
  ],function(){win('Wie das Fell glänzt!',{sauber:45,spass:6},4)}),
  bath:Object.assign(rubMode([
    {tool:'soap',t:'Seife überall einreiben, bis es schäumt!',spot:foam(true),dot:'#d6f3ff',fx:'bubbles'},
    {tool:'shower',t:'Halte die Dusche über den Schaum!',go:'Wasser marsch!',spot:foam(false),dot:'#4bb8ee',hold:1,off:-46,rad:62,snd:()=>hiss(.16,1500,.07)},
    {tool:'towel',t:'Rubbel alles trocken!',go:'Ab ins Handtuch!',spot:wet,dot:'#8fdcc4'}
  ],function(){face.shake=1;for(let i=0;i<5;i++)dots(A.x,A.y-240*A.s,'#8fd8f5',6,{v:420});win('Blitzblank!',{sauber:60},5)}),
  {front(){D('M-168,-92 L168,-92 C166,-24 150,6 112,6 L-112,6 C-150,6 -166,-24 -168,-92Z','#fff');D('M168,-92 C166,-24 150,6 112,6 L60,6 C110,-8 122,-50 124,-92Z','#dbe7f0');R(-184,-104,368,24,12,'#fff');for(const x of[-112,112])E(x,12,17,11,'#ffc933');for(let i=0;i<12;i++){const r=15+seed(i)*13;E(-160+i*29,-108+sin(T*2+i)*3,r,r*.9,'#e3f6ff');E(-162+i*29,-111+sin(T*2+i)*3,r*.75,r*.66,'#fff')}at(0,-46,I.heart,.5)}}),
  hoof:{
    enter(){this.h=0;this.set()},
    set(){this.slide=1;this.sp=[[-70,-70],[66,-84],[0,-10],[-52,34],[54,28],[-6,-112],[2,72]].map(([x,y],i)=>({x,y,v:1,k:i%3,r:rnd(0,6)}))},
    get cx(){return V.w/2+this.slide*V.w},get cy(){return(topH+G)/2+34},get s(){return min(1.5,(G-topH)/360,V.w/330)},
    update(dt){
      this.slide=this.slide>0?max(0,this.slide-dt*3):min(0,this.slide);if(this.over)return;
      const m=ptr.moved;ptr.moved=0;let left=0;
      for(const q of this.sp){if(ptr.down&&q.v>0&&near(this.cx+q.x*this.s,this.cy+q.y*this.s,44*this.s)&&m>0){q.v-=m/(170*this.s);if(this.n++%6===0)hiss(.05,3200,.07);if(q.v<=0){q.v=0;snd.pop();dots(ptr.x,ptr.y,['#8d5733','#a7a3ad','#e3b83f'][q.k],8,{s:.2})}}left+=q.v}
      hint(`Kratze Huf ${this.h+1} von 4 mit dem Hufkratzer sauber!`,(this.h+1-left/7)/4);
      if(left<=0){if(this.h===3)win('Alle Hufe sauber!',{sauber:35,spass:4},4);else{this.h++;snd.star();puff(this.cx,this.cy,'star',5,{r:90});this.set()}}
    },
    draw(){
      c.fillStyle='#4b2a3d66';c.fillRect(0,0,V.w,V.h);const q=FUR.horse[me().fur];
      at(this.cx,this.cy,()=>{
        E(8,34,172,186,'#4b2a3d40');line([[0,-150],[0,-420]],q[2],168);line([[-8,-150],[-8,-420]],q[1],150);E(0,-120,104,50,q[4]);
        D('M-104,120 C-176,40 -160,-150 0,-152 C160,-150 176,40 104,120 C60,170 -60,170 -104,120Z','#6b5360');
        D('M-86,108 C-148,36 -134,-124 0,-126 C134,-124 148,36 86,108 C50,148 -50,148 -86,108Z','#d9c0a9');
        D('M0,-76 C22,-30 54,70 62,126 C30,144 14,120 0,86 C-14,120 -30,144 -62,126 C-54,70 -22,-30 0,-76Z','#b1907c');
        curve(0,-20,0,30,0,80,'#947462',8);
        for(const s of this.sp)if(s.v>0)at(s.x,s.y,()=>{if(s.k===0){E(0,0,36,28,'#7b4a2b');E(-8,-7,18,10,'#96603b')}else if(s.k===1){D('M-26,8 L-16,-20 L12,-24 L28,-2 L16,22 L-14,22Z','#8f8b96','#8f8b96',8);D('M-16,-16 L10,-20 L16,-6 L-8,0Z','#bdb9c4')}else at(0,0,I.hay,.8)},.55+s.v*.5,undefined,s.r+sin(T*30)*.05*(ptr.down?1:0))
      },this.s);
      if(!this.over){let x=ptr.x,y=ptr.y;if(!ptr.down&&T-ptr.seen>1.2){const o=this.sp.find(a=>a.v>0);if(!o)return;x=this.cx+o.x*this.s+sin(T*6)*20;y=this.cy+o.y*this.s}at(x+20,y+44,I.pick,1.4,undefined,ptr.down?sin(T*20)*.1:0)}
    }
  },
  play:{ /* Federangel */
    enter(){this.x=V.w*.35;this.y=0;this.vy=0;this.vx=0;this.dir=1;this.fx=V.w*.65;this.fy=G-190;this.wig=0;this.rest=0;this.walk=0;this.hold=0},
    update(dt){
      if(ptr.down&&!this.hold){this.fx+=(ptr.x-this.fx)*min(1,dt*14);this.fy+=(min(ptr.y,G-20)-this.fy)*min(1,dt*14)}
      else if(!this.hold){this.fx+=(V.w/2+sin(T*.9)*V.w*.32-this.fx)*dt*1.5;this.fy+=(G-160+sin(T*2.3)*50-this.fy)*dt*2}
      this.fy=clamp(this.fy,topH+40,G-20);
      const s=.86,dx=this.fx-this.x,hy=()=>G+this.y-170*s;this.rest-=dt;
      if(this.hold>0){this.hold-=dt;this.fx=this.x+this.dir*92*s;this.fy=hy()+46;face.happy=.3;if(this.hold<=0){this.hold=0;this.rest=.7}}
      if(this.y<0||this.vy<0){this.vy+=1700*dt;this.y+=this.vy*dt;this.x+=this.vx*dt;
        if(!this.hold&&!this.over&&Math.hypot(this.fx-(this.x+this.dir*70*s),this.fy-hy())<98){this.hold=.8;this.n++;hearts(this.fx,this.fy,4);snd.star();if(this.n%2)snd.cat();if(this.n>=6)win('Was für eine Katzenjagd!',{spass:45,wach:-8,satt:-5},4)}
        if(this.y>=0){this.y=0;this.vy=0}}
      else if(this.wig>0){this.wig-=dt;this.walk=0;if(this.wig<=0){this.vy=-clamp(Math.sqrt(3400*max(40,G-150*s-this.fy)),340,960);this.vx=clamp(dx*1.7,-460,460);snd.jump()}}
      else if(!this.hold){if(abs(dx)>20)this.dir=dx>0?1:-1;if(abs(dx)<170&&this.rest<=0&&!this.over)this.wig=.45;else if(abs(dx)>90){const v=min(330,abs(dx)*1.6+90);this.x+=this.dir*v*dt;this.walk+=v*dt/26;this.mv=.75}else this.mv=0}
      this.x=clamp(this.x,90,V.w-90);
      if(!this.over)hint('Bewege die Federangel und lass die Katze danach springen!',this.n/6);
    },
    draw(){
      const w=this.wig>0;pet('cat','side',me(),faceOf({walk:w?0:this.walk,amp:this.y<0?0:this.mv||0,air:this.y<0,graze:w?.45:0,rot:w?sin(T*38)*.03:this.y<0?-.16:0,look:[.6,clamp((this.fy-(G+this.y-150))/150,-1,1)],mouth:this.y<0?.5:0}),this.x,G+this.y,.86,this.dir);
      const x=this.fx,y=this.fy;line([[x+150,y-260],[x+70,y-200]],'#c98648',9);curve(x+70,y-200,x+30,y-90,x,y-20,'#fff',3);at(x,y,I.feather,.95,undefined,sin(T*6)*.3+2.4);
    }
  },
  fetch:{ /* Ball werfen */
    world:true,
    enter(){this.reset();this.dx=150;this.cam=0;this.walk=0;this.st='wait';this.dir=1;this.trail=[]},
    reset(){this.b={x:290,y:-34,vx:0,vy:0};this.st='wait'},
    down(){if(this.st==='wait'&&!this.over){this.aim=true;this.trail=[[ptr.x,ptr.y,T]]}},
    up(){if(!this.aim)return;this.aim=false;const o=this.trail.find(q=>T-q[2]<.14)||this.trail[0],d=max(.03,T-o[2]);let vx=abs(ptr.x-o[0])/d,vy=(ptr.y-o[1])/d;if(vx+abs(vy)<200){vx=620;vy=-620}
      this.b.vx=clamp(vx*.8+150,380,1050);this.b.vy=clamp(vy*.8,-1000,-380);this.st='fly';this.wait=.3;snd.jump();snd.dog()},
    update(dt){
      const b=this.b;if(this.aim)this.trail.push([ptr.x,ptr.y,T]);
      if(this.st==='fly'||this.st==='roll'){b.vy+=1500*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y>-26){b.y=-26;if(b.vy>120){tone(180,.08,{v:.1});dots(b.x-this.cam,G,'#83d46c',3)}b.vy*=-.55;b.vx*=.72;if(abs(b.vy)<60){b.vy=0;b.vx*=1-2.5*dt}}
        this.wait-=dt;if(this.wait<0){this.dir=1;const go=b.x-this.dx-84;if(go>14)this.run(430,dt);else if(go<-14){this.dir=-1;this.run(300,dt)}else if(b.y>-90){this.st='back';this.dir=-1;snd.pop()}}}
      else if(this.st==='back'){this.run(360,dt);b.x=this.dx+this.dir*82;b.y=-104;if(this.dx<=150){this.dx=150;this.dir=1;this.amp=0;this.n++;face.happy=1.4;hearts(this.dx+60-this.cam,G-230,5);snd.star();if(this.n>=4&&!this.over){this.b.x=290;this.b.y=-26;this.st='end';win('Toll apportiert!',{spass:45,wach:-10,satt:-6},4)}else this.reset()}}
      else this.amp=0;
      const f=this.st==='wait'||this.st==='end'?0:max(0,(this.st==='back'?this.dx:max(this.dx,min(b.x,this.dx+V.w*.45)))-V.w*.42);this.cam+=(f-this.cam)*min(1,dt*5);
      if(!this.over)hint(this.st==='wait'?'Wisch über den Ball, um ihn zu werfen!':this.st==='back'?`${me().name} bringt den Ball zurück!`:`Lauf, ${me().name}, lauf!`,this.n/4);
    },
    run(v,dt){this.dx+=this.dir*v*dt;this.walk+=v*dt/27;this.amp=.95},
    draw(){runWorld('dog',this.cam+3000,T);const b=this.b,w=this.st==='wait';
      pet('dog','side',me(),faceOf({walk:this.walk,amp:this.amp||0,gallop:1,look:[1,.2],mouth:this.st==='back'?.35:0}),this.dx-this.cam,G,.92,this.dir);
      E(b.x-this.cam,G+2,26,6,'#4b2a3d30');at(b.x-this.cam,G+b.y+(w?-abs(sin(T*4))*10:0),I.ball,.72,undefined,b.x/30);
      if(w&&!this.aim){const u=(T*.8)%1;alpha(1-u,()=>at(b.x-this.cam+u*150,G-40-sin(u*2.4)*90,I.hand,.85))}
    }
  },
  walk:{kindOf:'dog',world:true,speed:225,len:6900,jv:-760,enter(){runner(this)},down(){jumpOrTap(this)},update(dt){run(this,dt)},draw(){drawRun(this)}},
  run:{kindOf:'horse',world:true,speed:430,len:12600,jv:-900,enter(){runner(this)},down(){jumpOrTap(this)},update(dt){run(this,dt)},draw(){drawRun(this)}},
  sleep:{
    enter(){this.d=[];this.next=1;this.t=0;this.got=0;this.beat=0;this.note=0},
    down(){for(const o of this.d)if(!o.hit&&near(o.x,o.y,64)){o.hit=true;this.got++;S.stars++;top();snd.star();puff(o.x,o.y,'star',4,{r:24});return}},
    update(dt){
      night+=((this.over?0:1)-night)*min(1,dt*1.6);this.t+=dt;this.next-=dt;this.beat-=dt;
      if(this.beat<=0&&!this.over){this.beat=.46;const n=TUNE[this.note++%TUNE.length];if(NOTE[n])tone(NOTE[n]*1.5,.7,{v:.07,type:'triangle'})}
      if(this.next<=0&&!this.over){this.next=1.5;const k={cat:['fish','feather','heart'],dog:['bone','ball','heart'],horse:['carrot','clover','heart']}[kind];this.d.push({x:A.x+rnd(-.34,.34)*min(V.w,700),y:G-150*A.s,i:k[Math.floor(rnd(0,3))],p:rnd(0,6)})}
      for(const o of this.d){o.y-=dt*62}this.d=this.d.filter(o=>!o.hit&&o.y>topH+20);
      const n=me().needs;if(!this.over){n.wach=min(100,n.wach+dt*5);rings();hint('Psst, süße Träume! Tippe auf die Traumblasen.',this.t/15);if(this.t>15)win('Ausgeschlafen!',{wach:100},2)}
    },
    draw(){
      pet(kind,'lie',me(),faceOf(this.over?{eye:'happy'}:{eye:'sleep',look:[0,0]}),A.x,A.y,A.s*.95);
      if(!this.over){c.fillStyle=`rgba(38,28,84,${.62*night})`;c.fillRect(0,0,V.w,V.h);
        alpha(night,()=>{for(let i=0;i<26;i++)at(seed(i)*V.w,topH+seed(i+40)*(G-topH-230),I.star,.09+abs(sin(T*1.4+i))*.09);at(V.w*.85,topH+80,I.moon,1.25);
          const[x,y]=toW(kind==='horse'?190:140,kind==='horse'?-270:-190);for(let i=0;i<3;i++){const u=(T*.4+i/3)%1;alpha(sin(u*3.14),()=>at(min(x,V.w-90)+u*50,y-u*90,()=>D('M-14,-14 L14,-14 L-14,14 L14,14',null,'#fff',8),.5+u*.6))}
          for(const o of this.d)at(o.x+sin(T*1.6+o.p)*14,o.y,()=>{E(0,0,56,56,'#ffffff38');c.beginPath();c.arc(0,0,55,0,TAU);c.strokeStyle='#ffffffc0';c.lineWidth=4;c.stroke();at(0,0,I[o.i],.68);E(-26,-28,11,8,'#ffffffd0',-.6)})})}
    }
  }
};

/* ---------- Gassi und Weide ---------- */
function runner(m){
  const dog=m.kindOf==='dog';Object.assign(m,{pos:0,y:0,vy:0,walk:0,stop:0,got:0,o:[],ky:0,kv:0,bag:false,spd:0});
  const add=(t,x,o)=>m.o.push({t,x,...o});
  if(dog){for(const x of[900,2100,3500,4500,5700])add('puddle',x);add('tree',1500);add('friend',2800,{fur:(me().fur+1)%4});add('poo',3950);add('tree',5100);
    for(const[x,h]of[[500,0],[600,0],[900,1],[1200,0],[1900,0],[2100,1],[2400,0],[2500,0],[3200,0],[3500,1],[4250,0],[4500,1],[4800,0],[5400,0],[5700,1],[6000,0],[6100,0]])add('snack',x,{h:h?165:44})}
  else{for(let i=0,x=1300;x<11600;i++,x+=1050+seed(i)*260){add('bar',x,{k:i%3});for(const d of[-130,0,130])add('snack',x+d,{h:d?205:255});for(const d of[430,530,630])add('snack',x+d,{h:60})}}
}
const RX=()=>V.w<700?V.w*(kind==='dog'?.52:.41):V.w*.42;
function jumpOrTap(m){
  if(m.over)return;const p=m.o.find(o=>o.t==='poo'&&o.on&&!o.hit);
  if(p){const x=p.x-m.pos+RX()-96;if(near(x,G-10,120)){p.hit=true;m.bag=true;m.stop=.8;snd.pop();toast('Aufgehoben! Der Weg bleibt sauber.');puff(x,G-20,'star',5,{r:30})}return}
  if(m.y>=0&&m.stop<=0){m.vy=m.jv;m.y=-1;snd.jump();m.kj=.22}
}
function run(m,dt){
  const dog=m.kindOf==='dog',p=m.o.find(o=>o.t==='poo'&&o.on&&!o.hit);
  m.stop-=dt;const end=m.pos>=m.len,mv=!p&&m.stop<=0&&!end;m.spd+=((mv?1:0)-m.spd)*min(1,dt*7);if(m.y<0&&!end)m.spd=1;
  const v=m.speed*m.spd;m.pos+=v*dt;if(m.y>=0)m.walk+=v*dt/(dog?25:46);
  if(m.y<0){m.vy+=1900*dt;m.y+=m.vy*dt;if(m.y>=0){m.y=0;dots(RX(),G,dog?'#e3c48b':'#74cd62',5);hiss(.06,400,.15)}}
  if(!dog&&m.y>=0&&m.spd>.8&&(m.step=(m.step||0)-dt)<0){m.step=.19;hiss(.04,300,.12)}
  if(m.kj>0&&(m.kj-=dt)<=0)m.kv=-560;if(m.kv||m.ky<0){m.kv+=1900*dt;m.ky+=m.kv*dt;if(m.ky>=0){m.ky=0;m.kv=0}}
  const n=me().needs;
  for(const o of m.o){if(o.done)continue;const d=o.x-m.pos;
    if(o.t==='snack'&&abs(d-(dog?50:70))<(dog?56:84)&&abs(-m.y+(dog?95:150)-o.h)<(dog?90:135)){o.done=true;m.got++;snd.pop();puff(RX()+d,G-o.h,'heart',1,{s:.3})}
    if(o.t==='puddle'&&abs(d)<52&&m.y>-14){o.done=true;n.sauber=max(10,n.sauber-6);snd.splash();dots(RX(),G,'#4bb8ee',16,{v:300,s:.17});dots(RX(),G,'#8d5733',5,{v:260});toast('Platsch!',900);face.happy=1;rings()}
    if(o.t==='bar'&&d<30&&!o.pass){o.pass=true;if(m.y>-46){o.fall=.01;tone(240,.12,{type:'triangle',v:.2,to:120});m.spd=.4}else{snd.star();puff(RX(),G-200,'star',2)}}
    if(o.fall)o.fall=min(1,o.fall+dt*4);
    if(o.t==='tree'&&d<95&&m.y>=0){o.done=true;o.near=true;m.stop=2.4;m.sniff=2.4;hint('Schnüffel, schnüffel … hier riecht es spannend!');hiss(.08,2400,.08,.3);hiss(.08,2400,.08,.6);hiss(.08,2400,.08,.9)}
    if(o.t==='friend'&&d<235&&m.y>=0){o.done=true;m.stop=2.2;m.sniff=0;face.happy=2.2;snd.dog();setTimeout(()=>tone([500,700,300],.14,{to:280,type:'sawtooth',v:.2,q:1100}),500);hearts(RX()+120,G-190,6);toast('Ein Hundefreund! Wuff!',1500)}
    if(o.t==='poo'&&d<0&&m.y>=0&&!o.on){o.wait=(o.wait||0)+dt;m.stop=.3;m.squat=true;if(o.wait>1.5){o.on=true;m.squat=false;tone(260,.16,{to:140,v:.12})}}
    if(o.t==='poo'&&o.hit)o.done=true}
  if(m.sniff>0)m.sniff-=dt;
  if(end&&!m.over){dog?win(`Schöner Spaziergang, ${m.got} Kekse gefunden!`,{spass:55,wach:-12,satt:-4},3+Math.floor(m.got/4)):win(`Was für ein Galopp, ${m.got}-mal Klee gepflückt!`,{spass:60,satt:8,wach:-12},3+Math.floor(m.got/12))}
  if(!m.over)hint(p?'Tippe auf das Häufchen, um es aufzuheben!':m.squat?`${me().name} muss mal …`:m.sniff>0?'Schnüffel, schnüffel … hier riecht es spannend!':dog?'Tippe zum Springen! Pass auf die Pfützen auf.':'Tippe, um über die Hürden zu springen!',m.pos/m.len);
}
function drawRun(m){
  const dog=m.kindOf==='dog',x=RX();runWorld(m.kindOf,m.pos,T);
  for(const o of m.o){const d=x+o.x-m.pos;if(d<-260||d>V.w+260)continue;
    if(o.t==='puddle'){E(d,G+8,62,17,'#a9835a');E(d,G+7,54,13,'#6cc3ec');E(d-14,G+4,18,4,'#d9f5ff')}
    if(o.t==='tree')tree(d+90,G-34,1.15);
    if(o.t==='friend')pet('dog','side',{fur:o.fur,neck:'tuch',head:''},{t:T+2,eye:o.done?'happy':'open',tongue:true,amp:0,look:[.5,0]},d+20,G-2,.8,-1);
    if(o.t==='poo'&&o.on&&!o.hit){const s=.8+abs(sin(T*5))*.12;at(d-96,G-18*s,I.poo,s);if(!ptr.down)at(d-66,G+24+sin(T*6)*8,I.hand,.75)}
    if(o.t==='bar'){const f=o.fall||0;E(d,G+4,46,9,'#4b2a3d26');for(const q of[-26,26]){R(d+q-7,G-96,14,100,6,'#fff');R(d+q+1,G-96,6,100,3,'#e6dcd6')}at(d,G-70+f*62,()=>{R(-36,-10,72,20,9,['#ff5c8d','#ffc933','#4bb8ee'][o.k]);R(-14,-10,12,20,0,'#fff');R(10,-10,12,20,0,'#fff')},1,1,f*.12);if(!f)flower(d-26,G+4,.8,'#ff5c8d')}
    if(o.t==='snack'&&!o.done)at(d,G-o.h+sin(T*3+o.x)*5,I[dog?'bone':'clover'],dog?.62:.72)}
  const f=faceOf({walk:m.walk,amp:(dog?.62:.85)*m.spd,gallop:!dog,air:m.y<0,rot:m.y<0?clamp(m.vy/2600,-.22,.2):m.squat?-.13:0,look:[1,.1],turn:1,mouth:dog&&m.y<0?.4:0,
    graze:m.sniff>0?.8+sin(T*9)*.12:m.over&&!dog&&m.y>=0?min(1,(m.gz=(m.gz||0)+.03)):0});
  if(m.squat)f.eye='sleep';
  if(dog){const kx=x-(V.w<700?166:190),s=.9;kid(kx,G-6+m.ky,m.walk*.8,m.spd,.95);
    curve(kx+58,G-109+m.ky,(kx+x)/2+30,G-60+m.y*.4,x+66*s,G+m.y-122*s,'#d92d68',5);if(m.bag){at(kx+58,G-84+m.ky,()=>{D('M-12,4 Q-15,30 0,30 Q15,30 12,4 Q0,-6 -12,4Z','#59bd6b')})}
    pet('dog','side',me(),f,x,G+m.y+(m.squat?6:0),s)}
  else pet('horse','side',me(),{...f,halter:true},x,G+m.y,min(.8,V.w/560,(G-topH)/640));
  if(m.y<0)alpha(.7,()=>E(x,G+4,(dog?80:120)*(1+m.y/500),9,'#4b2a3d40'));
}

/* ---------- Kleiderschrank ---------- */
function wardrobe(){
  $('nm').value=me().name;$('wardT').textContent=kind==='horse'?'Schmücken':'Verkleiden';$('wardM').textContent='';const ch=(box,list)=>$(box).replaceChildren(...list);
  const btn=(on,label,node,fn,cost)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',on);if(node)b.append(node);if(cost){const s=document.createElement('span');s.append(icon('star',17),cost);b.append(s);b.setAttribute('aria-label',`${label}, kostet ${cost} Sterne`)}else b.append(label);b.onclick=()=>{fn();audio();fill()};return b};
  const fill=()=>{
    ch('furs',FUR[kind].map((q,i)=>{const d=document.createElement('i');d.className='dot';d.style.background=`linear-gradient(135deg,${q[1]} 50%,${q[4]} 50%)`;d.style.border='2px solid '+q[2];return btn(me().fur===i,q[0],d,()=>{me().fur=i;snd.pop();save()})}));
    for(const s of['head','neck'])ch(s+'s',[btn(!me()[s],'Nichts',icon(()=>line([[-22,22],[22,-22]],'#e9c4cd',9),40),()=>{me()[s]='';snd.pop();save()}),...ACC[s].map(a=>{const own=S.owned.includes(a.id);
      return btn(me()[s]===a.id,a.n,icon(()=>at(a.i[1],a.i[2],a.d,a.i[0]),52),()=>{
        if(!own){if(S.stars<a.p){$('wardM').textContent=`Dir fehlen noch ${a.p-S.stars} Sterne. Kümmere dich um deine Tiere, dann bekommst du welche!`;tone(200,.15,{to:150});return}S.stars-=a.p;S.owned.push(a.id);snd.star()}else snd.pop();
        me()[s]=a.id;$('wardM').textContent=`${a.n} steht ${me().name} super!`;top();save()},own?0:a.p)})])};
  fill();$('ward').showModal();
}
function mirror(){const o=c;c=$('mirror').getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,520,560);c.fillStyle='#ffb3ca';c.beginPath();c.ellipse(260,540,300,90,0,0,TAU);c.fill();
  const h=kind==='horse';pet(kind,POSEOF(kind),me(),faceOf({eye:face.blink>0?'happy':'open',sad:false,look:[0,0]}),h?242:260,506,h?1:1.22);c=o}
$('nm').oninput=()=>{const v=$('nm').value.trim();if(v){me().name=v;top();save()}};
$('ward').addEventListener('close',()=>{top();dock();save()});
$('ward').addEventListener('click',e=>{if(e.target===$('ward'))$('ward').close()});

/* ---------- Eingabe ---------- */
function setPtr(e){const x=e.clientX/SC,y=e.clientY/SC;if(ptr.down)ptr.moved+=min(160,Math.hypot(x-ptr.x,y-ptr.y));ptr.x=x;ptr.y=y;ptr.seen=T}
cv.addEventListener('pointerdown',e=>{audio();ptr.down=false;setPtr(e);ptr.down=true;ptr.moved=0;
  if(scene==='home'){const s=SPOT();for(const k of['cat','dog','horse']){const[x,y,z]=s[k];if(abs(ptr.x-x)<(k==='horse'?190:115)*z&&ptr.y<y+20&&ptr.y>y-(k==='horse'?440:380)*z)return go(k)}return}
  if(mode)mode.down?.();else if(near(...toW(...HEADPOS[kind]),34*A.s)){hearts(ptr.x,ptr.y,2);snd.pop();face.happy=.8}});
addEventListener('pointermove',setPtr);
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.type==='pointerup')setPtr(e);mode?.up?.();ptr.down=false});
addEventListener('keydown',e=>{if(!mode||$('ward').open)return;if(e.key==='Escape')stop();if((e.key===' '||e.key==='ArrowUp')&&(mode.kindOf||mode.id==='fetch')&&document.activeElement!==$('done')){e.preventDefault();if(e.repeat)return;const p=mode.o?.find(o=>o.t==='poo'&&o.on&&!o.hit);if(p){ptr.x=p.x-mode.pos+RX()-96;ptr.y=G-10}if(mode.id==='fetch'&&mode.st!=='wait')return;mode.down();mode.up?.()}});
$('home').onclick=()=>go('home');$('done').onclick=()=>{snd.pop();stop()};
const spk=()=>{$('snd').replaceChildren(icon(S.sound?'sound':'mute',30));$('snd').setAttribute('aria-pressed',S.sound)};
$('snd').onclick=()=>{S.sound=!S.sound;audio();spk();save();snd.pop()};
$('home').append(icon('home',34));$('wardX').append(icon('close',28));$('starI').append(icon('star',32));spk();
addEventListener('resize',layout);
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();AC?.suspend()}else AC?.resume()});

/* ---------- Spielschleife ---------- */
let last=0,slow=0;
function frame(now){
  requestAnimationFrame(frame);const dt=min(.045,(now-last)/1000||0);last=now;T+=dt;
  face.happy-=dt;face.shake-=dt;rubS-=dt;face.blink-=dt;if((face.next-=dt)<0){face.next=rnd(1.6,4.5);face.blink=.13;if(Math.random()<.4)face.et=.3}
  face.et=(face.et||0)-dt;face.ear=face.et>0?sin(T*36):0;
  c=X;c.setTransform(SC*DPR,0,0,SC*DPR,0,0);
  if(scene==='home'){
    backdrop('home',SC*DPR);for(let i=0;i<3;i++)cloud(mod(i*V.w*.42+T*9,V.w+240)-120,topH+60+i*34,.8+i*.12);
    const s=SPOT();for(const k of['horse','cat','dog']){const[x,y,z,f]=s[k],w=wish(k),low=S.pets[k].needs[w.need]<78;pet(k,POSEOF(k),S.pets[k],{t:T+x,eye:'open',blink:face.blink>0&&k!=='dog'||face.blink>.06,tongue:k==='dog',ear:k==='horse'?face.ear:0,look:[0,0],wag:1.3},x,y,z,f);
      if(low)bubble(x+(k==='horse'?-30*f:128)*z,y-(k==='horse'?400:360)*z+sin(T*2+x)*5,w.icon,.9,k==='horse'&&f<0)}
  }else{
    const n=me().needs;for(const k in n)n[k]=max(12,n[k]-dt/(mode?60:28));if((slow+=dt)>2){slow=0;rings()}
    if(!ptr.down||mode)face.look=[0,0];if(T-ptr.seen<2.5&&!mode){const[hx,hy]=toW(...HEADPOS[kind]);face.look=[clamp((ptr.x-hx)/220,-1,1),clamp((ptr.y-hy)/220,-1,1)]}
    const m=mode;if(m)m.update(dt);
    if(!m?.world||mode!==m)backdrop(kind,SC*DPR);
    if(kind==='dog'&&!mode?.world)for(let i=0;i<2;i++)cloud(mod(i*V.w*.6+T*8,V.w+240)-120,topH+50+i*40,.8);
    if(mode)mode.draw();
    else{stroke();drawPet({hx:0});if(rubS<=0){const w=wish(kind),b=kind==='horse'?[10,-396]:[150,-340],[x,y]=toW(...b);bubble(min(x,V.w-62),max(topH+48,y+sin(T*2)*5),w.icon,1.1,kind==='horse')}}
  }
  drawParts(dt);
  if(purrG)purrG.gain.setTargetAtTime(S.sound&&kind==='cat'&&rubS>0?1.3:0,AC.currentTime,.12);
  if($('ward').open)mirror();
}
setInterval(save,15000);
document.body.className='home';top();layout();
document.fonts?.ready.then(layout);
const boot=d=>{if(KINDS.includes(d?.scene)){scene=kind=d.scene;document.body.className='';top();dock();layout()}requestAnimationFrame(frame)};
const hot=window.claude?.hot;hot?.snapshot?.(()=>{save();return{scene}});hot?.ready?hot.ready(boot):boot(hot?.data);
}
