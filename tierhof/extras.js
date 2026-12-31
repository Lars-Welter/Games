'use strict';
/* Extras: Sticker, Fotos, Verkleiden, Einrichten, Spielstände, Einstellungen, Spielschleife */

/* ---------- Sticker: [id, Bild, Name, Aufgabe, Zähler, Ziel, Farbe] ---------- */
const own=k=>()=>open_(k)?1:0, sumOf=(...l)=>()=>l.reduce((a,k)=>a+(S.stat[k]||0),0);
const STICKERS=[
  ['start','heart','Tierfreund','Pflege zum ersten Mal ein Tier.','pflege',1,'#ff9fbd'],
  ['pfl20','heart','Tierprofi','Pflege 20-mal ein Tier.','pflege',20,'#ffb01f'],
  ['pfl60','star','Hofheld','Pflege 60-mal ein Tier.','pflege',60,'#a374e6'],
  ['wunsch','star','Gedankenleser','Erfülle 10 Wünsche.','wunsch',10,'#7fd0f5'],
  ['kuschel','hand','Kuschelkönig','Streichle 5-mal ein Tier.','pet',5,'#ff9fbd'],
  ['koch','bowl','Futtermeister','Füttere 8-mal ein Tier.','feed',8,'#8fdc7c'],
  ['nacht','moon','Gute Nacht','Bring 3-mal ein Tier ins Bett.','sleep',3,'#8f9df0'],
  ['traum','snow','Traumfänger','Fange 20 Traumsterne.','traum',20,'#7fd0f5'],
  ['yarn','yarn','Wollknäuel-Ass','Spiele 24-mal das Knäuel zurück.','knaeuel',24,'#d3a8ff'],
  ['karton','box','Detektiv','Finde die Katze 8-mal im Karton.','karton',8,'#f0c088'],
  ['fisch','rod','Angelkönig','Angle 12 Fische.','fische',12,'#7fd0f5'],
  ['stiefel','can','Stiefelfischer','Angle einen alten Stiefel.','stiefel',1,'#c9b8a5'],
  ['gassi','leash','Gassi-Profi','Geh 4-mal Gassi.','walk',4,'#8fdc7c'],
  ['sauber','poo','Saubermacher','Räume 5 Häufchen weg.','haufen',5,'#ffd36b'],
  ['pfuetze','boot','Pfützenspringer','Spring in 5 Pfützen.','pfuetzen',5,'#7fd0f5'],
  ['trick','paw','Hundetrainer','Lerne 14 Tricks mit dem Hund.','tricks_n',14,'#ffb98f'],
  ['knochen','bone','Schatzsucher','Buddle 8 Knochen aus.','knochen',8,'#e0b48a'],
  ['huerde','meadow','Hürdenspringer','Spring über 25 Hürden.','huerden',25,'#8fdc7c'],
  ['gold','rosette','Goldene Schleife','Reite ein Turnier ohne Fehler.','schleife_gold',1,'#ffd447'],
  ['zopf','braid','Zopfkünstler','Flechte 3 Zöpfe.','zoepfe',3,'#ff9fbd'],
  ['stall','fork','Stallbursche','Miste 2-mal den Stall aus.','stall',2,'#f2cf62'],
  ['hase','carrot','Hallo, Hase!','Der Hase zieht ein.',own('rabbit'),1,'#ffb98f'],
  ['moehre','can','Gärtner','Ernte 16 Möhren.','moehren',16,'#8fdc7c'],
  ['huhn','egg','Hallo, Huhn!','Das Huhn zieht ein.',own('hen'),1,'#ffe08a'],
  ['eier','nest','Eiersucher','Finde 12 Eier.','eier',12,'#f2cf62'],
  ['papagei','feather','Hallo, Papagei!','Der Papagei zieht ein.',own('parrot'),1,'#8fdc7c'],
  ['musik','note','Musiker','Spiele 8 Melodien nach.','melodien',8,'#d3a8ff'],
  ['baby1','bottle','Babysitter','Begrüße ein Tierkind.','babys',1,'#ffb3ca'],
  ['baby3','egg','Große Familie','Begrüße 3 Tierkinder.','babys',3,'#ffd36b'],
  ['gross','heart','Schon groß!','Zieh ein Tierkind ganz groß.','gross',1,'#a374e6'],
  ['arzt1','vet','Erste Hilfe','Heile einen Patienten.','patienten',1,'#9fe0d0'],
  ['arzt10','stetho','Tierdoktor','Heile 10 Patienten.','patienten',10,'#7fd0f5'],
  ['roentgen','xray','Knochenpuzzler','Setz 2 Knochen zusammen.','knochenpuzzle',2,'#8f9df0'],
  ['flohjagd','flea','Flohjäger','Fange 14 Flöhe.','floehe_n',14,'#e0b48a'],
  ['foto','camera','Fotograf','Mache 5 Fotos.','fotos',5,'#ffd36b'],
  ['deko','paint','Dekorateur','Kaufe 5 Sachen für deine Tiere.',()=>S.owned.length-2,5,'#ff9fbd']
];
const stickVal=s=>typeof s[4]==='function'?s[4]():S.stat[s[4]]||0;
function checkStickers(quiet){for(const s of STICKERS)if(!S.stickers.includes(s[0])&&stickVal(s)>=s[5]){S.stickers.push(s[0]);if(!quiet)tell(I[s[1]]?s[1]:'star','Neuer Sticker!',s[2])}}
const stickIcon=(s,got)=>icon(()=>{E(0,3,48,48,'#4b2a3d22');E(0,0,48,48,'#fff');E(0,0,42,42,got?ball(-10,-14,50,50,s[6],mix(s[6],INK,.18),.5):'#eee1e4');if(got)at(0,0,I[s[1]]||I.star,.64);else at(0,0,I.ask,.5)},78);

/* ---------- Fenster ---------- */
const dlg=$('dlg');let onDlg=null;
function openDlg(title,...body){$('dlgT').textContent=title;$('dlgB').replaceChildren(...body);if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
dlg.addEventListener('close',()=>{onDlg=null;$('dlgB').replaceChildren();topBar();dock();tags();save()});
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
dlg.querySelector('form').addEventListener('submit',()=>snd.pop());
const h3=t=>el('h3','',t),msg=()=>{const m=el('p','msg');m.setAttribute('role','status');return m};
/* Auswahlkachel, mit Preis falls noch nicht gekauft */
function tile(on,label,node,fn,cost){const b=el('button');b.type='button';b.setAttribute('aria-pressed',!!on);if(node)b.append(node);if(cost){b.append(el('span','',icon('star',17),String(cost)));b.setAttribute('aria-label',`${label}, kostet ${cost} Sterne`)}else b.append(label);b.onclick=()=>{audio();fn()};return b}
const grid=(...k)=>el('div','grid',...k);
const NONE=()=>icon(()=>line([[-22,22],[22,-22]],'#e9c4cd',9),40);
/* Kauf mit Sternen. Gibt zurück, ob die Sache jetzt da ist */
function buy(id,p,m){if(S.owned.includes(id)||!p){snd.pop();return true}if(S.stars<p){m.textContent=`Dir fehlen noch ${p-S.stars} Sterne. Kümmere dich um deine Tiere!`;snd.no();return false}S.stars-=p;S.owned.push(id);snd.star();topBar();checkStickers();return true}
const twice=(b,again,fn)=>{let sure=false;b.onclick=()=>{if(!sure){sure=true;b.textContent=again;b.classList.add('sure');snd.no();setTimeout(()=>{if(b.isConnected&&sure){sure=false;b.classList.remove('sure');b.textContent=b.dataset.t}},3500);return}fn()};b.dataset.t=b.textContent;return b};
function nameField(get,set){const i=el('input');i.maxLength=14;i.value=get();i.autocomplete='off';i.oninput=()=>{const v=i.value.trim();if(v){set(v);topBar();save()}};return i}

/* ---------- Verkleiden und Einrichten ---------- */
let mirCv=null;
function mirror(){const o=c;c=mirCv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,520,560);E(260,540,300,90,'#ffb3ca');
  const s={horse:1,dog:1.5,parrot:1.15,hen:1.45}[kind]||1.32;pet(kind,POSEOF(kind),me(),faceOf({eye:face.blink>0?'happy':'open',sad:false,look:[0,0]}),{horse:236,dog:240,cat:286}[kind]||260,506,s);c=o}
function mirCanvas(){mirCv=el('canvas');mirCv.id='mirror';mirCv.width=520;mirCv.height=560;onDlg=mirror;return mirCv}
function wardrobe(){
  const m=msg(),box=el('div'),p=me();
  const fill=()=>{const l=[];
    l.push(h3('Fell'.replace('Fell',kind==='hen'||kind==='parrot'?'Gefieder':'Fell')),grid(...FUR[kind].map((q,i)=>{const d=el('i','dot');d.style.cssText=`background:linear-gradient(135deg,${q[1]} 50%,${q[4]} 50%);border:2px solid ${q[2]}`;return tile(p.fur===i,q[0],d,()=>{p.fur=i;snd.pop();fill()})})));
    for(const[s,t]of[['head','Kopf'],['neck','Hals']])l.push(h3(t),grid(tile(!p[s],'Nichts',NONE(),()=>{p[s]='';snd.pop();fill()}),...ACC[s].map(a=>tile(p[s]===a.id,a.n,icon(()=>at(a.i[1],a.i[2],a.d,a.i[0]),52),()=>{if(buy(a.id,a.p,m)){p[s]=a.id;m.textContent=`Das steht ${p.name} super!`}fill()},S.owned.includes(a.id)?0:a.p))));
    if(kind==='horse'&&S.stat.zoepfe)l.push(h3('Zopfschleifen'),grid(tile(!p.braid,'Offen',NONE(),()=>{p.braid=0;snd.pop();fill()}),...RIBBON.map((k,i)=>{const d=el('i','dot');d.style.background=k;return tile(p.braid===i+1,['Rosa','Blau','Gelb','Grün','Lila'][i],d,()=>{p.braid=i+1;snd.pop();fill()})})));
    box.replaceChildren(...l)};fill();
  const left=el('div','',mirCanvas(),el('label','','Name',nameField(()=>p.name,v=>p.name=v)));if(p.baby)left.append(el('label','',BN[kind][0],nameField(()=>p.baby.name,v=>p.baby.name=v)));
  openDlg(kind==='horse'?'Schmücken':'Verkleiden',el('div','cols',left,el('div','',m,box)));
}
function decoDlg(){
  if(!kind||mode)return;const m=msg(),box=el('div'),p=me(),pre=el('canvas');pre.id='mirror';pre.className='raum';{const w=V.w,y0=topH-6,h=G+44-y0,cw=min(w,h*4/3);pre.width=520;pre.height=Math.round(520*h/cw);
    onDlg=()=>{const z=SC*DPR;pre.getContext('2d').drawImage(cv,(w-cw)/2*z,y0*z,cw*z,h*z,0,0,520,pre.height)}}
  const own1=a=>S.owned.includes('d_'+a.id);
  const fill=()=>box.replaceChildren(h3('Farbe'),grid(...WALL[kind].map((q,i)=>{const d=el('i','dot');d.style.cssText=`background:linear-gradient(135deg,${q[1]} 50%,${q[3]} 50%);border:2px solid ${q[2]}`;return tile(p.deco.wall===i,q[0],d,()=>{const c0=i*5;if(buy(`w_${kind}_${i}`,c0,m)){p.deco.wall=i;bdKey='';m.textContent='Schön bunt!'}fill()},!i||S.owned.includes(`w_${kind}_${i}`)?0:i*5)})),
    ...[['top','Oben',DTOP],['left','Links',DITEM],['right','Rechts',DITEM]].flatMap(([s,t,l])=>[h3(t),grid(tile(!p.deco[s],'Nichts',NONE(),()=>{p.deco[s]='';snd.pop();fill()}),...l.map(a=>tile(p.deco[s]===a.id,a.n,icon(()=>s==='top'?at(-48,-28,()=>a.d(190),.5):at(0,44,()=>a.d(0),({schloss:.4,ballons:.36,lampe:.4,windrad:.44,brunnen:.52}[a.id]||.52)),52),()=>{if(buy('d_'+a.id,a.p,m)){p.deco[s]=a.id;m.textContent='Das sieht gemütlich aus!'}fill()},own1(a)?0:a.p)))]));
  fill();openDlg(`${gen()} Zuhause`,el('div','cols',el('div','',pre),el('div','',m,box)));
}
let bdKey='';

/* ---------- Album und Fotos ---------- */
function album(tab='sticker'){
  const tabs=el('div','tabs',...[['sticker',`Sticker ${S.stickers.length} von ${STICKERS.length}`],['fotos',`Fotos ${S.photos.length} von 12`]].map(([k,t])=>{const b=el('button','',t);b.type='button';b.setAttribute('aria-pressed',tab===k);b.onclick=()=>{snd.pop();album(k)};return b}));
  let body;
  if(tab==='sticker')body=el('div','stickers',...STICKERS.map(s=>{const got=S.stickers.includes(s[0]),d=el('div',got?'':'zu',stickIcon(s,got),el('b','',s[2]),el('span','',s[3]));if(!got)d.append(el('i','',`${min(s[5],max(0,stickVal(s)))} / ${s[5]}`));return d}));
  else if(!S.photos.length)body=el('p','leer','Noch keine Fotos. Besuche ein Tier und tippe auf die Kamera!');
  else body=el('div','fotos',...S.photos.map((u,i)=>{const im=el('img');im.src=u;im.alt='Foto '+(i+1);const b=el('button','','Löschen');b.type='button';twice(b,'Wirklich?',()=>{S.photos.splice(i,1);save();album('fotos')});return el('figure','',im,b)}));
  openDlg('Mein Album',tabs,body);
}
function photo(){if(mode||busy||!kind)return;if(S.photos.length>=12){snd.no();return toast('Dein Fotoalbum ist voll. Lösche erst ein Foto im Album.',2300)}face.happy=1.2;snap=2}
/* wird am Ende eines Bildes aufgerufen, wenn snap gesetzt ist */
function shoot(){
  const z=SC*DPR,w=cv.width,h=cv.height,ch=min(h,(NEED[kind][0]*1.12+36)*A.s*z),cw=min(w,ch*4/3),o=el('canvas');o.height=360;o.width=Math.round(360*cw/ch);
  o.getContext('2d').drawImage(cv,clamp(A.x*z-cw/2,0,w-cw),clamp((G+30*A.s)*z-ch,0,h-ch),cw,ch,0,0,o.width,360);
  S.photos.unshift(o.toDataURL('image/jpeg',.82));save();if(full){S.photos.shift();save();return toast('Der Speicher ist voll. Lösche erst ein altes Foto.',2300)}
  snd.click();$('flash').classList.add('on');setTimeout(()=>$('flash').classList.remove('on'),130);bump('fotos');toast('Klick! Das Foto ist im Album.',1500);
}

/* ---------- Spielstände und Einstellungen ---------- */
function useSlot(i){save();Q.slot=i;S=Q.slots[i]||(Q.slots[i]=freshSlot(''));for(const n in RING)RING[n][2]=-1;applyLook();bdKey='';spk();save();layout();topBar()}
function players(){
  const m=msg();
  openDlg('Wer spielt?',el('p','','Jedes Kind kann seinen eigenen Hof haben.'),el('div','players',...Q.slots.map((s,i)=>{
    const on=i===Q.slot,d=el('div',on?'an':''),k=KINDS[i*2%6];
    d.append(icon(()=>at(0,46,()=>pet(k,POSEOF(k),s?.pets[k]||{fur:0},{t:0,eye:s?'happy':'sleep',look:[0,0]},0,0,k==='horse'?.2:.25)),96));
    if(s){const f=nameField(()=>s.name,v=>s.name=v);f.placeholder='Dein Name';f.setAttribute('aria-label',`Name von Hof ${i+1}`);d.append(f,el('span','',`${s.stars} Sterne, ${s.stickers.length} Sticker`))}else d.append(el('b','','Freier Platz'));
    const b=el('button','los',on?'Spielen':s?'Wechseln':'Neuer Hof');b.type='button';b.onclick=()=>{snd.star();if(!on){useSlot(i);if(!s)return players()}dlg.close()};d.append(b);
    if(s){const x=el('button','weg','Löschen');x.type='button';twice(x,'Alles löschen?',()=>{Q.slots[i]=on?freshSlot(''):null;if(on){S=Q.slots[i];applyLook();layout();topBar()}save();players()});d.append(x)}
    return d})),m);
}
function settings(){
  const seg=(t,key,list,after)=>{const r=el('div','seg',...list.map(([v,n])=>{const b=el('button','',n);b.type='button';b.setAttribute('aria-pressed',S[key]===v);b.onclick=()=>{S[key]=v;audio();snd.pop();save();after?.(v);settings()};return b}));r.setAttribute('role','group');r.setAttribute('aria-label',t);return[h3(t),r]};
  const look=()=>{applyLook();bdKey=''};
  openDlg('Einstellen',
    ...seg('Wie schwer sollen die Spiele sein?','level',[['leicht','Leicht'],['normal','Normal'],['schwer','Schwer']]),
    ...seg('Hinweise vorlesen','read',[[true,'Ja'],[false,'Nein']],v=>v&&say('Ich lese dir jetzt alles vor.',true)),
    ...seg('Ton','sound',[[true,'An'],[false,'Aus']],spk),
    ...seg('Jahreszeit','season',[['','Wie draußen'],...Object.entries(SEASONS).map(([k,s])=>[k,s.n])],look),
    ...seg('Tag oder Nacht','time',[['','Wie draußen'],['tag','Tag'],['nacht','Nacht']],look),
    el('p','klein','Dein Hof wird nur auf diesem Gerät gespeichert.'));
}

/* ---------- Start und Spielschleife ---------- */
addEventListener('resize',layout);
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();window.speechSynthesis?.cancel();AC?.suspend()}else AC?.resume()});
const INDOOR={cat:true,horse:true,parrot:true};
function drawHome(){
  backdrop('home',SC*DPR);for(let i=0;i<3;i++)cloud(mod(i*V.w*.42+T*9,V.w+240)-120,topH+60+i*34,.8+i*.12);
  const s=SPOT(),w0=V.w>760,L=KINDS.slice().sort((a,b)=>s[a][1]-s[b][1]);
  for(const k of L){const[x,y,z,f]=s[k],p=S.pets[k];
    if(!open_(k)){const q=z*(w0?1.15:1.25);crate(x,y,q,0);at(x,y-130*q-abs(sin(T*2.2+x))*8,I.ask,q*.62);continue}
    const w=wish(k),low=p.needs[w.need]<78,H=NEED[k][0];
    if(p.baby){const o={horse:[-128,22],hen:[-120,6],parrot:[94,16],rabbit:[136,12],dog:[132,18],cat:[112,10]}[k]||[104,10];baby(k,p,{t:T*1.2+x,eye:'open',blink:face.blink>.06,look:[0,0],tongue:false},x+o[0]*z*(k==='horse'||k==='hen'?1:1),y+o[1]*z,z*1.25,k==='hen'?1:-1)}
    pet(k,POSEOF(k),p,{t:T+x,eye:NIGHT()>.8&&p.needs.wach<60?'sleep':'open',blink:face.blink>0&&k!=='dog'||face.blink>.06,tongue:k==='dog',ear:k==='horse'?face.ear:0,look:[0,0],wag:1.3},x,y,z,f);
    if(low){/* Sprechblase neben den Kopf, nie davor */const g=w0?.8:.5,li=k==='dog'||k==='horse'&&f>0||k==='hen'&&f>0||k==='rabbit'&&!w0,[o,u]={horse:[-20*f,-14],hen:[-20*f,-34],parrot:[80,-60],dog:[-8,-56],cat:[128,-70],rabbit:w0?[128,16]:[-34,-24]}[k];bubble(clamp(x+o*z+(k==='horse'||k==='hen'?0:li?-50*g:50*g),28,V.w-28),y-(H+u)*z+sin(T*2+x)*5,w.icon,g,li)}}
  air(T,false,1);
}
function drawCareScene(dt){
  const n=me().needs;for(const k in n)n[k]=max(12,n[k]-dt/(mode?60:28));if((slow+=dt)>2){slow=0;rings()}
  if(!ptr.down||mode)face.look=[0,0];if(T-ptr.seen<2.5&&!mode){const[hx,hy]=toW(...HEADPOS[kind]);face.look=[clamp((ptr.x-hx)/220,-1,1),clamp((ptr.y-hy)/220,-1,1)]}
  const m=mode;if(m)m.update(dt);if(!kind)return;
  if(!mode?.world){backdrop(kind,SC*DPR,me());if(kind==='dog')for(let i=0;i<2;i++)cloud(mod(i*V.w*.6+T*8,V.w+240)-120,topH+50+i*40,.8);if(!mode||INDOOR[kind])decor(kind,me(),T)}
  if(mode)mode.draw();
  else{
    const b=me().baby,nr=V.w<=760,kid=()=>{if(b){const o={horse:[-1,.95],hen:[-1,1.1],parrot:[1,1.1]}[kind]||[1,1];baby(kind,me(),{t:T*1.2,eye:face.happy>0?'happy':'open',blink:face.blink>0,look:face.look,tongue:false},A.x+o[0]*(nr?V.w*.34:NEED[kind][1]*.86*A.s),G+(nr?16:12),A.s*(nr?.92:1.2)*o[1],-o[0])}};if(!nr)kid();
    stroke();drawPet({hx:0});if(nr)kid();if(!INDOOR[kind])air(T,false,.6);
    if(rubS<=0&&!snap){const w=wish(kind),li=nr||['horse','hen','dog'].includes(kind),q=(nr?{cat:[-52,-322],rabbit:[-34,-292],parrot:[-78,-352]}:{parrot:[78,-340],rabbit:[128,-240],cat:[128,-310]})[kind]||{horse:[60,-386],hen:[20,-286],dog:[2,-256]}[kind],[x,y]=toW(...q),g=nr?.85:1.05;bubble(clamp(x+(li?-52:52)*g,48,V.w-(nr?130:62)),max(topH+48,y+sin(T*2)*5),w.icon,g,li)}}
}
let last=0,slow=0;
function frame(now){
  requestAnimationFrame(frame);const dt=min(.045,(now-last)/1000||0);last=now;T+=dt;
  face.happy-=dt;face.shake-=dt;rubS-=dt;face.blink-=dt;if((face.next-=dt)<0){face.next=rnd(1.6,4.5);face.blink=.13;if(Math.random()<.4)face.et=.3}
  face.et=(face.et||0)-dt;for(const q of['wink','froh','sagt'])DOK[q]-=dt;PUBL.froh-=dt;face.ear=face.et>0?sin(T*36):0;
  c=X;c.setTransform(SC*DPR,0,0,SC*DPR,0,0);document.body.classList.toggle('nacht',NIGHT()>.5);
  if(scene==='home')drawHome();
  else if(scene==='praxis'){if(mode){const m=mode;m.update(dt);if(mode===m)m.draw()}else drawPraxis()}
  else drawCareScene(dt);
  if(snap&&!--snap&&kind&&!mode)shoot();
  drawParts(dt);
  if(purrG)purrG.gain.setTargetAtTime(S.sound&&kind==='cat'&&rubS>0?1.3:0,AC.currentTime,.12);
  if(dlg.open&&onDlg)onDlg();
}
setInterval(save,15000);
checkStickers(true);spk();topBar();layout();
document.fonts?.ready.then(layout);
/* Nach einer Aktualisierung der Seite dort weitermachen, wo das Kind war */
const boot=d=>{if(KINDS.includes(d?.scene)&&open_(d.scene)){scene=kind=d.scene;document.body.className='';topBar();dock();layout()}requestAnimationFrame(frame)};
const hot=window.claude?.hot;hot?.snapshot?.(()=>{save();return{scene}});hot?.ready?hot.ready(boot):boot(hot?.data);
