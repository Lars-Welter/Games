'use strict';
/* Die Tierarztpraxis: Wartezimmer, Untersuchung, Diagnose, Behandlung */
const GN=['Lotte','Karlchen','Momo','Pauli','Nele','Fridolin','Rosi','Emil','Tilda','Oskar','Luna','Benno','Greta','Muckel','Flora','Willi'];
/* Stellen am Körper, in den Maßen der Haltung aus POSEOF */
const VP={
  cat:{heart:[30,-150],belly:[-6,-96],paw:[26,-14],leg:[23,-52],ear:[72,-316],nose:[38,-246],hip:[-46,-62]},
  dog:{heart:[78,-122],belly:[-2,-104],paw:[64,-14],leg:[61,-56],ear:[146,-210],nose:[104,-198],hip:[-62,-122]},
  rabbit:{heart:[30,-108],belly:[-8,-80],paw:[26,-13],leg:[23,-42],ear:[76,-290],nose:[46,-184],hip:[-42,-52]},
  horse:{heart:[86,-184],belly:[-6,-160],paw:[92,-30],leg:[91,-76],ear:[194,-410],nose:[172,-306],hip:[-76,-208]},
  hen:{heart:[72,-126],belly:[-4,-76],paw:[20,-12],leg:[17,-32],ear:[76,-250],nose:[136,-250],hip:[-40,-112]},
  parrot:{heart:[0,-206],belly:[0,-146],paw:[24,-102],leg:[74,-180],ear:[44,-306],nose:[0,-288],hip:[-50,-170]}
};
const legWord=k=>k==='horse'?'Bein':k==='parrot'?'Flügel':k==='hen'?'Bein':'Bein', pawWord=k=>k==='horse'?'Bein':k==='hen'||k==='parrot'?'Fuß':'Pfote';
const CASES={
  dorn:{ic:'thorn',n:'Dorn im Fuß',klage:p=>`${p.name} humpelt und mag nicht auftreten.`,steps:['herz','lupe','diagnose','pinzette','reinigen','salbe','verband','lob']},
  erkaeltung:{ic:'thermo',n:'Erkältung',klage:p=>`${p.name} muss dauernd niesen.`,steps:['herz','fieber','diagnose','nase','saft','decke','lob']},
  bauch:{ic:'tummy',n:'Bauchweh',klage:p=>`${p.name} hat zu viel genascht und stöhnt.`,not:['horse'],steps:['waage','herz','diagnose','massage','saft','lob']},
  floehe:{ic:'flea',n:'Flöhe',klage:p=>`${p.name} kratzt sich die ganze Zeit.`,not:['horse'],steps:['lupe','diagnose','fangen','schaum','lob']},
  bruch:{ic:'xray',n:'Knochenbruch',klage:p=>`${p.name} ist gestolpert. Jetzt tut etwas weh.`,steps:['herz','roentgen','diagnose','puzzle','verband','lob']},
  zahn:{ic:'tooth',n:'Zahnbelag',klage:p=>`${p.name} mag nicht mehr kauen.`,not:['hen','parrot'],steps:['fieber','mund','diagnose','zaehne','lob']},
  ohr:{ic:'swab',n:'Schmutziges Ohr',klage:p=>`${p.name} schüttelt ständig den Kopf.`,steps:['herz','lupe','diagnose','ohren','salbe','lob']},
  vorsorge:{ic:'check',n:'Vorsorge',klage:p=>`${p.name} kommt zur Vorsorge.`,steps:['waage','herz','fieber','ohren','spritze','pflaster','lob']}
};
const PX={wait:[],t:0};
function newGuest(){
  const k=pick(KINDS),used=PX.wait.map(g=>g.p.name),name=pick(GN.filter(n=>!used.includes(n))),p=freshPet(name);p.fur=Math.floor(rnd(0,FUR[k].length));if(Math.random()<.35)p.neck=pick(['tuch','glocke','herz']);
  const last=PX.wait.map(g=>g.c),ok=Object.keys(CASES).filter(c=>!CASES[c].not?.includes(k)&&!last.includes(c)&&c!==PX.last);return{k,p,c:pick(ok),own:false}}
function enterPraxis(){DOK.satz=0;DOK.wink=2.4;DOK.sagt=2.2;DOK.froh=0;while(PX.wait.length<3)PX.wait.push(newGuest())}
const tierKnopf=(k,fn,id)=>actBtn(()=>at(0,k==='horse'?52:46,()=>pet(k,POSEOF(k),S.pets[k],{t:0,eye:'open',look:[0,0]},k==='horse'?-6:0,0,{horse:.21,hen:.29}[k]||.24)),S.pets[k].name,fn,{id:id+k});
/* menu==='blick': Der Röntgenschirm ist gewählt, jetzt fehlt noch das Tier. Auch die Patienten im Wartezimmer gehen */
const praxisDock=()=>menu==='blick'?[...KINDS.filter(open_).map(k=>tierKnopf(k,()=>visitVet({k,p:S.pets[k],own:true,c:'vorsorge'},'blick'),'blick-')),actBtn('back','Zurück',()=>{menu=null;dock()},{id:'back'})]
  :[actBtn('ask','Neue Patienten',()=>{PX.wait=[];enterPraxis();snd.star()},{id:'neu'}),actBtn('xray','Durch\u00adleuchten',()=>{menu='blick';DOK.sagt=2;dock()},{id:'blick'}),
    ...KINDS.filter(open_).map(k=>tierKnopf(k,()=>{const own=Object.keys(CASES).filter(c=>!CASES[c].not?.includes(k)&&!['bruch','floehe'].includes(c));visitVet({k,p:S.pets[k],own:true,c:Math.random()<.45?'vorsorge':pick(own)})},'own-'))];
/* Doktor Paula: winkt, erklärt, freut sich mit */
const DOK={wink:0,froh:0,satz:0,sagt:0,x:0,y:0,s:1};
const SAETZE=['Wem soll ich helfen?|Tippe auf ein Tier!','Hallo! Ich bin|Doktor Paula.','Sprich leise. Das|beruhigt die Tiere.','Tiere brauchen immer|frisches Wasser.','Du bist eine|tolle Hilfe!','Ein Fisch mit Husten?|Blub, blub!','Eine Giraffe mit|Halsweh? Das dauert!','Mein Stethoskop hört|auch Bauchgrummeln.'];
const PAULA={s:0,h:0,fr:'zoepfe',iris:'#2f9e92',sommer:1};
function doktor(x,y,s,f={}){DOK.x=x;DOK.y=y;DOK.s=s;at(x,y,()=>figur('#4a2531',()=>{
  const froh=DOK.froh>0,wink=DOK.wink>0&&!froh,hop=froh?abs(sin(T*7))*13:0,at_=sin(T*2.1)*1.5,S='#ffd8bb',K='#ffffff',KD='#c5d9e6',TU='#2fae9f',TD='#1f8478';
  if(!f.halb)shadow(46,10);
  at(0,-hop,()=>{
    at(0,-192+at_,()=>hinterhaar(PAULA,{froh}));
    /* Beine und Turnschuhe */
    if(!f.halb)both(()=>{umriss(()=>{limb(14,-66,27,16,-20,25,TU,TD)});umriss(()=>{zelle('M4,-20 L28,-20 C40,-16 46,-6 44,3 L4,3Z','#ff5c8d','#c92e63',-3,-4);R(2,0,44,8,4,'#fff')});line([[17,-15],[29,-12]],'#fff',3);line([[19,-9],[33,-6]],'#fff',3)});
    /* Kleid und Kittel */
    umriss(()=>zelle('M-27,-136 C-34,-104 -34,-74 -34,-46 L34,-46 C34,-74 34,-104 27,-136Z','#ff86a6','#d9547f',-4,-5));for(const v of[-104,-86,-68])E(0,v,3,3,'#fff');
    umriss(()=>{both(m=>{zelle('M9,-140 C32,-140 42,-122 44,-92 L54,-34 C40,-26 24,-26 14,-30 L13,-92Z',K,KD,m>0?-7:-4,-4)})});
    both(()=>{umriss(()=>D('M8,-142 L25,-137 L31,-112 L13,-88Z',TU));line([[31,-60],[45,-60]],KD,3.4)});
    at(-32,-72,()=>{umriss(()=>R(-10,-13,20,20,5,'#ff5c8d'));R(-2.2,-10,4.4,14,1.5,'#fff');R(-7,-5.2,14,4.4,1.5,'#fff')});
    line([[36,-74],[36,-58]],'#4b8fd0',4);line([[42,-72],[42,-58]],'#ffc933',4);
    /* Stethoskop */
    umriss(()=>{curve(-21,-136,-20,-92,2,-98,'#5a6fd0',5.4);curve(21,-136,20,-104,2,-98,'#5a6fd0',5.4);E(2,-90,9,9,'#e6edf4')});E(2,-90,4.6,4.6,'#9fb2c4');
    /* Arme: links das Klemmbrett, rechts winken oder zeigen */
    const arm=(...z)=>armM(...z,mix(K,KD,.28),TU,S);
    if(froh){const u=sin(T*14)*4;arm(-1,[-72,-124],[-101+u,-176],1);arm(1,[72,-124],[101-u,-176],1)}
    else{
      if(wink)arm(1,[66,-122],[82+sin(T*11)*9,-164],1);else arm(1,[60,-98+at_],[88,-112+at_*2],1);
      arm(-1,[-62,-98],[-46,-64],0);at(-34,-88,()=>{umriss(()=>{R(-20,-28,42,56,5,'#c98648');R(-16,-22,34,46,2,'#fffdf4');R(-8,-33,18,11,4,'#8fa3b8')});for(const v of[-12,-3,6])R(-10,v,22,3.4,1.6,'#b9c9d6');at(1,16,()=>D(HEART,'#ff7fa8'),.16)},1,1,-.12);
      umriss(()=>{for(const q of[0,7,14])E(-50+q*.5,-74+q,8,4.6,S,-.1)})}
    /* Kopf */
    at(0,-192+at_,()=>{
      kopf(PAULA,{froh,sagt:DOK.sagt>0,look:f.look,blink:mod(T,4.1)<.13});
      at(34,-54,()=>umriss(()=>{E(0,4,8,6.6,'#fff');for(const q of[-8,0,8])E(q,q?-5:-9,3.6,4.4,'#fff')}),1,1,.35)
    },1,1,froh?sin(T*7)*.06:sin(T*1.3)*.025+(f.neig||0));
  });
}),s)}
/* Krankenstation: hier erholen sich kleine Patienten, zuletzt der, dem gerade geholfen wurde */
function station(){
  const x=V.w*.885,y=G+2,g=PX.ruht,kl=g&&['cat','dog','rabbit'].includes(g.k);
  at(x,y,()=>moebel(()=>{shadow(120,13);
    umriss(()=>{R(-116,-176,232,176,14,'#fffdf8');R(-124,-186,248,18,9,'#ff9dbb')});
    const fach=(a,k,p,ohr)=>{at(a,-22,()=>{const d='M-48,8 L-48,-86 C-48,-128 48,-128 48,-86 L48,8Z';umriss(()=>D(d,'#5fa99b'));inside(d,()=>{R(-60,-40,120,60,0,'#4d9385');E(0,10,58,22,ohr?'#ffd98a':'#ffc3d4');pet(k,'lie',p,{t:T+a,eye:kl&&!ohr?'open':'sleep',blink:mod(T+a,3.9)<.13,look:[0,0],ear:0},-26,-4,.41)});
      umriss(()=>{R(-50,-13,100,7,3.5,'#fff');R(-50,3,100,10,4,'#fff');for(const q of[-36,-12,12,36])R(q-3,-10,6,16,2,'#fff')});at(0,-6,()=>D(HEART,'#ff5c8d'),.2)});
      for(let i=0;i<3;i++){const u=mod(T*.35+i/3+a*.01,1);if(!kl||ohr)alpha(sin(u*3.14),()=>{c.fillStyle='#fff';c.font=`700 ${12+u*8}px "Baloo 2",sans-serif`;c.fillText('z',a+20+u*16,-86-u*30)})}};
    fach(-56,kl?g.k:'cat',kl?g.p:{fur:1});fach(56,'rabbit',{fur:2},1)}));
}
const WX=i=>V.w>760?V.w*(.4+i*.2):V.w*(.2+i*.3), WS=k=>({horse:.5,hen:.68,parrot:.56,rabbit:.52}[k]||.58)*(V.w>760?1:.74);
const DESK=()=>G-300;
/* Handy: Doktor Paula hinter dem Empfangstresen */
function tresen(f){const d=DESK();doktor(V.w*.22,d+84,1.16,{halb:1,...f});
    /* Empfangstresen */
    moebel(()=>{const b=V.w*.94,x=V.w*.03;umriss(()=>{R(x+8,d+14,b-16,G-60-d,8,'#fff6e4');R(x-4,d,b+8,20,10,'#ff9dbb')});for(let i=0;i<4;i++){const a=x+20+i*(b-32)/4;R(a,d+34,(b-32)/4-10,G-116-d,10,'#ffe7c4');at(a+(b-32)/8-5,d+62,()=>{E(0,5,10,8,'#ffbfa3');for(const q of[-10,0,10])E(q,q?-5:-10,4,5,'#ffbfa3')})}
      at(V.w*.88,d,()=>{umriss(()=>{D('M-15,-26 L15,-26 L11,0 L-11,0Z','#fff')});for(const[a,k]of[[-.45,'#ff7fa8'],[0,'#ffc933'],[.45,'#a374e6']])at(0,-24,()=>{line([[0,0],[0,-26]],'#4aab4b',4);for(let i=0;i<5;i++)E(cos(i*TAU/5)*7,-30+sin(i*TAU/5)*7,5.5,5.5,k);E(0,-30,4,4,'#fff6d0')},1,1,a)})})}
function drawPraxis(){
  backdrop('praxis',SC*DPR);const n=V.w<=760,by=G-20,voll=G-520>topH;
  if(!n){station();doktor(V.w*.17,G+22,1.32,{})}
  else if(voll)tresen();
  /* Wartebank */
  at(V.w*(n?.5:.6),by,()=>moebel(()=>{const w=n?V.w*.96:V.w*.66;E(0,30,w/2,16,'#4b2a3d22');umriss(()=>{for(const x of[-w/2+26,w/2-40])R(x,-18,15,50,5,'#c98648');R(-w/2,-20,w,12,6,'#d99a63');R(-w/2+4,-38,w-8,22,11,'#7fc9f2')});R(-w/2+12,-35,w-24,6,3,'#c2e8fb');for(let i=1;i<(n?6:12);i++)E(-w/2+i*w/(n?6:12),-24,3,3,'#4f9fd0')}));
  /* Sprechblase */
  const eng=n&&!voll,L=tr(menu==='blick'?'Wen wollen wir|durchleuchten?':SAETZE[DOK.satz]).split('|');at(eng?V.w/2:n?V.w*.69:V.w*.2,eng?topH+44:n?DESK()-168:G-372,()=>{const b=n&&!eng?112:126;moebel(()=>umriss(()=>{R(-b,-38,b*2,66,24,'#fff');if(!eng)D(n?'M-94,4 L-132,34 L-70,24Z':'M-26,24 L-14,54 L16,24Z','#fff')}));if(!eng)D(n?'M-92,8 L-100,12 L-72,20Z':'M-24,22 L-18,30 L12,22Z','#fff');c.fillStyle=INK;c.textBaseline='alphabetic';c.font='700 19px "Baloo 2",system-ui,sans-serif';c.textAlign='center';c.fillText(L[0],0,-10);c.fillText(L[1],0,14)},n&&!eng?.96:lesbar());
  PX.wait.forEach((g,i)=>{const s=WS(g.k),x=WX(i),q=T*1+i*2,sneeze=g.c==='erkaeltung'&&sin(T*1.7+i)>.93,px=x-(g.k==='horse'?18*s:0),b=n?.66:.86,hx=KOPF[POSEOF(g.k)]?.[g.k]?.[0]||0;
    pet(g.k,POSEOF(g.k),g.p,{t:T+i,eye:'open',blink:mod(q,3.7)<.13||sneeze,look:[0,0],sad:g.c!=='vorsorge',nostand:false,tilt:g.c==='ohr'?sin(T*14)*.05*(sin(T)>0):sneeze?.12:0},px,by-32,s);
    /* Blase über dem Kopf, das Gesicht bleibt frei */
    bubble(clamp(px+hx*s+40*b,40,V.w-50*b-6),by-32-NEED[g.k][0]*s-50*b+sin(T*2+i)*4,CASES[g.c].ic,b)});
}
/* Tippen auf Doktor Paula: sie winkt und sagt etwas */
function dokTipp(){const n=V.w<=760;if(n&&(mode||G-520<=topH))return false;if(abs(ptr.x-DOK.x)<62*DOK.s&&ptr.y<DOK.y-(n?84:0)&&ptr.y>DOK.y-280*DOK.s){DOK.wink=1.6;DOK.sagt=1.6;if(!mode)DOK.satz=1+DOK.satz%(SAETZE.length-1);snd.pop();hearts(DOK.x+30,DOK.y-250*DOK.s,2);return true}return false}
cv.addEventListener('pointerdown',()=>{if(scene!=='praxis'||busy||dokTipp()||mode)return;PX.wait.forEach((g,i)=>{if(abs(ptr.x-WX(i))<V.w*(V.w>760?.09:.15)&&ptr.y<G+20&&ptr.y>G-330){snd.pop();visitVet(g,menu==='blick'?'blick':'vet')}})});
function visitVet(g,was='vet'){swap(()=>{kind=g.k;guest=g.own?null:g.p;place(kind);start(was,g);layout()})}

/* gemeinsame Bausteine */
const pt=n=>toW(...VP[kind][n]);
const dim=()=>box(0,0,V.w,V.h,'#4b2a3d66');
const panel=(w,h,fn)=>{const s=min(1.15,(V.w-20)/w,(G+10-topH-70)/h);at(V.w/2,(topH+62+G)/2,()=>{R(-w/2+4,-h/2+8,w,h,34,'#4b2a3d30');R(-w/2,-h/2,w,h,34,'#fffaf2');fn()},s);return{s,x:V.w/2,y:(topH+62+G)/2}};
const inP=(q,x,y)=>[q.x+x*q.s,q.y+y*q.s];
const txt=(s,x,y,z=22,col=INK)=>{c.fillStyle=col;c.font=`800 ${z}px "Baloo 2",system-ui,sans-serif`;c.textAlign='center';c.fillText(s,x,y)};
const trayBtns=l=>$('tray').replaceChildren(...l.map(([ic,n,fn])=>{const b=el('button','',icon(ic,46),n);b.onclick=()=>{audio();fn()};return b}));
/* Stellen reiben: q.sp mit v 1 bis 0 */
function rubSpots(m,dt,rad,o={}){let l=0;const d=ptr.moved/A.s;ptr.moved=0;for(const s of m.sp){const[x,y]=toW(s.x,s.y);if(ptr.down&&s.v>0&&near(x,y,rad*A.s)&&(d>0||o.hold)){s.v=max(0,s.v-(o.hold?dt*2.4:d/(o.need||90)/EASY()));if(Math.random()<.35)dots(ptr.x,ptr.y,o.dot||'#fff',1);if((m.k=(m.k||0)+1)%7===0)(o.snd||snd.brush)();if(!s.v){snd.pop();puff(x,y,'star',1,{s:.22})}}l+=s.v}return l/m.sp.length}
const around=(n,k,r)=>[...Array(k).keys()].map(i=>({x:VP[kind][n][0]+cos(i/k*TAU)*r*(i?1:0),y:VP[kind][n][1]+sin(i/k*TAU)*r*(i?1:0),v:1}));
/* Verband, Pflaster und Decke bleiben am Tier */
function drawCare(m){
  const g=m.g;at(A.x,A.y,()=>{
    if(g.band){const[x,y]=VP[kind][g.band.at],k=RIBBON[g.band.col]||'#fff',w={horse:19,hen:8,parrot:26,dog:15}[kind]||14,u=g.band.v;for(let i=0;i<5;i++)if(u>i/5){const yy=y+(i-2)*11;D(`M${x-w},${yy-7} Q${x},${yy-1} ${x+w},${yy-9} L${x+w},${yy+4} Q${x},${yy+12} ${x-w},${yy+6}Z`,i%2?'#fffdf6':'#f3e9da');curve(x-w,yy+5,x,yy+11,x+w,yy+3,'#d9c9b2',1.6)}if(g.band.col!=null){for(let i=0;i<5;i+=2){const yy=y+(i-2)*11;D(`M${x-w},${yy-7} Q${x},${yy-1} ${x+w},${yy-9} L${x+w},${yy+4} Q${x},${yy+12} ${x-w},${yy+6}Z`,k)}at(x,y+2,()=>D(HEART,'#fff'),.3)}}
    if(g.pl){const[x,y]=VP[kind].hip;at(x,y,()=>at(0,0,()=>{R(-34,-13,68,26,13,RIBBON[g.pl-1]);R(-13,-13,26,26,3,'#ffffff90');at(0,1,()=>D(HEART,RIBBON[g.pl-1]),.22)},1,1,-.5))}
  },A.s);
}
/* Blick in den Körper: Knochen sitzen auf denselben Gelenken wie die Beine der Seitenansicht */
const ORGANE={
  horse:{herz:[70,-186],lunge:[34,-206],magen:[-22,-178]},dog:{herz:[62,-118],lunge:[34,-132],magen:[-10,-112]},
  cat:{herz:[34,-146],lunge:[18,-168],magen:[-14,-92]},rabbit:{herz:[34,-104],lunge:[16,-122],magen:[-16,-68]},
  hen:{herz:[62,-126],lunge:[34,-140],magen:[0,-104]},parrot:{herz:[14,-206],lunge:[-14,-214],magen:[4,-150]}};
const ORGANNAME={herz:'Das Herz',lunge:'Die Lunge',magen:'Der Magen'};
/* kleines Namensschild */
function schild(x,y,t){c.font='700 21px "Baloo 2",system-ui,sans-serif';const b=c.measureText(t).width/2+16;R(x-b,y-19,b*2,38,19,'#fff');c.fillStyle=INK;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y+2)}
function bones(k,broke){figur('#132250',()=>{
  const kn='#fff4da',B=(a,b,w=10)=>umriss(()=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/l,ny=-(b[0]-a[0])/l;line([a,b],kn,w*.82);for(const p of[a,b])for(const o of[-1,1])E(p[0]+nx*o*w*.5,p[1]+ny*o*w*.5,w*.62,w*.62,kn)}),
  wirbel=(l,r=8)=>{const q=[];for(let i=0;i<l.length-1;i++){const n=max(1,Math.round(Math.hypot(l[i+1][0]-l[i][0],l[i+1][1]-l[i][1])/(r*1.75)));for(let j=0;j<n;j++)q.push([lerp(l[i][0],l[i+1][0],j/n),lerp(l[i][1],l[i+1][1],j/n),Math.atan2(l[i+1][1]-l[i][1],l[i+1][0]-l[i][0])])}for(const[x,y,a]of q)umriss(()=>at(x,y,()=>{D(`M${-r*.35},${-r*.4} L${-r*.1},${-r*1.65} L${r*.45},${-r*1.55} L${r*.4},${-r*.4}Z`,kn);R(-r*.72,-r*.62,r*1.44,r*1.24,r*.45,kn)},1,1,a))},
  rippe=(x,y,dx,h,w)=>umriss(()=>curve(x,y,x-dx,y+h*.55,x+dx*.5,y+h,kn,w)),
  blatt=(x,y,r,s=1)=>umriss(()=>at(x,y,()=>D('M-13,-34 C-2,-42 14,-40 17,-30 C12,-10 10,6 6,24 C3,31 -4,31 -6,24 C-8,4 -14,-14 -13,-34Z',kn),s,s,r)),
  becken=(x,y,r,s=1)=>umriss(()=>at(x,y,()=>D('M-36,-12 C-26,-24 -10,-16 2,-9 C16,-4 30,-10 36,0 C38,12 24,18 12,14 C2,12 -4,22 -14,18 C-24,8 -38,4 -36,-12Z',kn),s,s,r)),
  /* freundlicher Tierschädel: breite Wangen, Schnauze oder Schnabel */
  schaedel=(x,y,r)=>at(x,y,()=>{const vogel=k==='hen'||k==='parrot',H=k==='horse';
    umriss(()=>{if(vogel)E(0,0,96,86,kn);else if(H)D('M0,-96 C52,-96 82,-62 80,-24 C78,16 52,40 48,84 C46,118 24,128 0,128 C-24,128 -46,118 -48,84 C-52,40 -78,16 -80,-24 C-82,-62 -52,-96 0,-96Z',kn);else D('M0,-84 C58,-84 96,-52 98,-6 C100,24 78,38 54,46 C52,76 30,88 0,88 C-30,88 -52,76 -54,46 C-78,38 -100,24 -98,-6 C-96,-52 -58,-84 0,-84Z',kn)});
    for(const o of[-1,1]){const ex=o*(H?44:42),ey=H?-22:-8;E(ex,ey,25,29,'#1d2f5c');E(ex-7,ey-10,7,8,'#9fd0ff')}
    if(k==='hen')umriss(()=>D('M-14,30 L14,30 L0,66Z','#ffb43a'));else if(k==='parrot')umriss(()=>D('M-26,18 C-26,-6 26,-6 26,18 C26,40 12,50 2,74 C-10,50 -26,40 -26,18Z','#8d8399'));
    else{const v=H?84:34;if(H)both(()=>E(15,v,8,12,'#1d2f5c'));else D(`M-11,${v-6} Q0,${v-12} 11,${v-6} L0,${v+8}Z`,'#1d2f5c');curve(-24,H?108:58,0,H?120:72,24,H?108:58,'#1d2f5c',4.5);if(k==='rabbit')R(-9,64,18,20,4,'#fff',KL,2.5)}
  },r/92),
  crack=(x,y)=>{if(broke){D(`M${x-15},${y-3} l7,-7 l6,9 l7,-8 l8,8`,null,'#132250',7);c.beginPath();c.arc(x,y,25,0,TAU);c.strokeStyle='#ff5c8d';c.lineWidth=4.5;c.stroke()}},
  O=ORGANE[k],g=k==='horse'?1.35:k==='rabbit'||k==='hen'||k==='parrot'?.78:.95,puls=1+max(0,sin(T*6.5))*.12,
  magen=()=>umriss(()=>at(...O.magen,()=>{D('M-22,-20 C-6,-34 26,-24 28,0 C30,22 8,30 -10,24 C-22,20 -20,10 -30,14 C-38,16 -40,6 -32,2 C-22,-2 -30,-12 -22,-20Z','#8fd36a');E(6,-10,8,5,'#c4f0a6',-.4)},g)),
  lunge=()=>umriss(()=>at(...O.lunge,()=>{D('M20,-26 C2,-34 -30,-12 -34,12 C-34,24 -12,22 6,16 C24,10 30,-14 20,-26Z','#f59ab0');E(4,-12,8,5,'#ffc6d2',-.5)},g)),
  herz=()=>{umriss(()=>at(...O.herz,()=>{line([[-6,-14],[-10,-30]],'#4b9be6',8);line([[6,-14],[10,-32]],'#e8404f',8)},g));umriss(()=>at(...O.herz,()=>D(HEART,'#f0485a'),g*.42*puls));at(...O.herz,()=>E(-8,-8,4,3,'#ff9fb0',-.6),g)},
  bein4=(i,far)=>{const V=BEIN[k][i>1?1:0],H=k==='horse',dx=far?(i>1?(H?38:28):(H?-28:-19)):0,A=[V.A[0]+(far?(i>1?12:-10):0),V.A[1]],F=[V.F[0]+dx,V.F[1]],w=H?12:10;
    if(i>1){const S=[F[0]-sin(V.k)*V.l[2],F[1]-cos(V.k)*V.l[2]],[K,S2]=knick(A,S,[V.l[0],V.l[1]],-1);B(A,K,w*1.15);B(K,S2,w);B(S2,F,w*.85);E(K[0]+w*.7,K[1]-3,w*.42,w*.5,kn)}
    else{const[K,G2]=knick(A,F,V.l,-1);B(A,K,w*1.05);B(K,G2,w*.85)}
    B([F[0]+2,F[1]+(H?4:3)],[F[0]+(H?6:12),F[1]+(H?15:7)],w*.7)};
  if(k==='horse'||k==='dog'){const H=k==='horse';
    alpha(.55,()=>{bein4(1,1);bein4(3,1)});magen();lunge();
    if(H){wirbel([[-150,-196],[-136,-228]],6);wirbel([[-112,-238],[-20,-234],[70,-240]],9);wirbel([[84,-246],[116,-286],[146,-330]],9.5);for(let i=0;i<9;i++)rippe(-44+i*13.5,-228,13,76-abs(i-4)*3,5);becken(-92,-214,.25,1.05)}
    else{wirbel([[-122,-190],[-96,-156]],5);wirbel([[-78,-156],[0,-150],[62,-156]],7);wirbel([[72,-160],[96,-190]],7);for(let i=0;i<8;i++)rippe(-14+i*10.5,-146,10,54-abs(i-4)*2,4.6);becken(-62,-142,.3,.8)}
    herz();blatt(H?84:58,H?-204:-128,H?.35:.3,H?1.15:.78);bein4(0);bein4(2);schaedel(KOPF.side[k][0],KOPF.side[k][1]+(H?14:4),H?50:50);crack(H?91:61,H?-76:-56)}
  else if(k==='hen'){for(const x of[-17,17]){B([x*.8,-84],[x,-52],9);B([x,-46],[x,-10],7);for(const o of[-14,0,15])line([[x,-8],[x+o,-2]],kn,5)}wirbel([[-104,-160],[-84,-136]],5);magen();lunge();wirbel([[-80,-140],[0,-150],[56,-158]],6.5);wirbel([[62,-164],[84,-192],[94,-222]],6);for(let i=0;i<6;i++)rippe(-6+i*11,-146,9,56,4.4);herz();umriss(()=>D('M30,-88 C54,-84 84,-96 100,-124 C98,-92 70,-66 36,-70Z',kn));schaedel(96,-250,34);crack(17,-32)}
  else if(k==='parrot'){magen();wirbel([[0,-120],[0,-236]],7);lunge();for(let i=0;i<5;i++)for(const o of[-1,1])umriss(()=>curve(0,-226+i*15,o*42,-228+i*15,o*30,-206+i*15,kn,4.4));herz();for(const o of[-1,1]){B([o*40,-228],[o*68,-186],8);B([o*70,-180],[o*62,-128],7)}for(const x of[-24,24])B([x,-122],[x,-104],6);schaedel(0,-296,48);crack(72,-184)}
  else{const y=k==='rabbit'?.72:1,[hx,hy,hs]=KOPF.sit[k],Q=(a,b)=>[a,b*y];
    if(k==='cat')wirbel([[-78,-10],[-126,-8],[-148,-34],[-144,-66]],5);magen();lunge();wirbel([Q(-86,-34),Q(-92,-84),Q(-62,-146),Q(-14,-196),[hx-8,hy+30]],7.5);
    for(let i=0;i<7;i++){const x=-58+i*10,v=(-128-i*11)*y;umriss(()=>curve(x,v,x+34,v+30*y,x+46,v+72*y,kn,4.6))}
    becken(-66,-42*y,.5,.72);B([54,-122*y],[59,-70*y],8.5);B([59,-62*y],[60,-16],7.5);herz();blatt(8,-146*y,.1,.8);B([16,-124*y],[22,-70*y],10);B([22,-62*y],[22,-16],8.5);
    B([-58,-44*y],[-4,-66*y],11);B([0,-60*y],[-48,-14],9);for(const x of[-34,-22,-10])line([[x-6,-8],[x+6,-6]],kn,5.4);for(const x of[15,23,31])line([[x-2,-12],[x+2,-4]],kn,4.6);
    schaedel(hx,hy+4,hs*76);crack(23,-52*y)}
})}

/* Der Röntgenschirm an der Stelle p: dahinter sieht man durch das Tier. ring = wie weit die Stelle schon untersucht ist */
function schirm(p,innen,ring,name){
  const w=92,h=w*.84,rand=()=>{c.beginPath();c.roundRect(p[0]-w,p[1]-h,w*2,h*2,16)};
  c.save();rand();c.clip();box(p[0]-w,p[1]-w,w*2,w*2,'#1d2f5c');alpha(.2,()=>drawPet({}));at(A.x,A.y,innen,A.s);box(p[0]-w,p[1]-h+mod(T*90,h*2),w*2,3,'#7fd0ff66');c.restore();
  rand();c.strokeStyle='#e4eef5';c.lineWidth=13;c.stroke();c.strokeStyle='#8fa3b8';c.lineWidth=3;c.stroke();
  if(name)schild(clamp(p[0],90,V.w-90),p[1]+h+32,name);
  if(ring>0){c.beginPath();c.arc(p[0],p[1],30,-1.57,-1.57+TAU*ring);c.strokeStyle='#ffc933';c.lineWidth=8;c.stroke()}
}

/* ---------- Die einzelnen Schritte ---------- */
const STEP={
  waage:{ic:'scale',
    enter(m){m.kg=S.level==='leicht'?Math.floor(rnd(2,7)):S.level==='schwer'?Math.floor(rnd(7,18)):Math.floor(rnd(3,12));m.w=[];m.tilt=0;m.ok=0;m.u=kind==='horse'?100:1;
      const add=v=>{if(m.ok)return;if(m.w.length>=8){snd.no();return toast('Die Schale ist voll. Nimm etwas weg!',1100)}m.w.push(v);snd.click()};
      const kg=v=>()=>{D('M-24,-14 L24,-14 L32,34 L-32,34Z',ball(-4,8,32,28,{1:'#ffd36b',2:'#7fd0f5',5:'#b98af0'}[v],{1:'#d99a24',2:'#3c8fd6',5:'#7f4fc4'}[v]));D('M-11,-14 C-14,-34 14,-34 11,-14',null,'#8fa3b8',7);txt(String(v*m.u),0,24,m.u>1?25:32,'#fff')};
      trayBtns([[kg(1),m.u+' kg',()=>add(1)],[kg(2),2*m.u+' kg',()=>add(2)],[kg(5),5*m.u+' kg',()=>add(5)],['back','Weg',()=>{if(!m.ok){m.w.pop();snd.pop()}}]])},
    update(m,dt){const s=m.w.reduce((a,b)=>a+b,0),d=clamp((s-m.kg)/6,-1,1);m.tilt+=(d*.24-m.tilt)*min(1,dt*4);if(s===m.kg&&!m.ok){m.ok=.01;snd.star();$('tray').replaceChildren()}if(m.ok&&(m.ok+=dt)>1.7)m.next();hint(m.ok?`${m.g.p.name} wiegt ${m.kg*m.u} Kilo!`:s>m.kg?'Zu schwer! Nimm ein Gewicht weg.':'Lege Gewichte auf, bis die Waage gerade steht!')},
    draw(m){dim();panel(420,330,()=>{R(-80,122,160,20,10,'#4b8fd0');R(-8,-90,16,216,6,'#8fc7f0');const a=m.tilt,L=136,pan=(o,f)=>{const x=o*cos(a)*L,y=-90+o*sin(a)*L;line([[x,y],[x-52,y+96]],'#8fa3b8',4);line([[x,y],[x+52,y+96]],'#8fa3b8',4);D(`M${x-62},${y+94} L${x+62},${y+94} Q${x+50},${y+120} ${x},${y+120} Q${x-50},${y+120} ${x-62},${y+94}Z`,ball(x,y+100,62,20,'#ffd36b','#d99a24'));at(x,y+95,f)};
      pan(-1,()=>pet(kind,POSEOF(kind),me(),faceOf({nostand:true}),0,kind==='parrot'?24:0,kind==='hen'?.32:.27));pan(1,()=>m.w.forEach((v,i)=>{const r=Math.floor(i/3);at(-32+(i%3)*32,-4-r*30,()=>{D('M-12,-24 L12,-24 L16,0 L-16,0Z',{1:'#f0b83c',2:'#4bb8ee',5:'#a374e6'}[v]);txt(String(v*m.u),0,-6,m.u>1?12:17,'#fff')})}));
      line([[-cos(a)*L,-90-sin(a)*L],[cos(a)*L,-90+sin(a)*L]],'#4b8fd0',13);EB(0,-90,16,16,'#ffd36b','#d99a24');txt(m.w.length>1?m.w.map(v=>v*m.u).join(' + ')+' = '+m.w.reduce((x,y)=>x+y,0)*m.u+' kg':(m.w[0]||0)*m.u+' kg',0,-124,m.w.length>5&&m.u>1?17:22)})}},
  herz:{ic:'stetho',
    enter(m){m.found=0;m.b=0;m.hits=0;m.bt=0},
    down(m){if(m.found>=1&&!m.late){const d=min(m.bt,.95-m.bt);if(d<.22){m.hits++;snd.pop();puff(V.w/2,(topH+G)/2,'heart',2,{r:60});if(m.hits>=5)setTimeout(()=>{if(m.cur==='herz')m.next()},600)}else toast('Hör genau hin: im Takt!',700)}},
    key(m){STEP.herz.down(m)},
    update(m,dt){m.bt+=dt;if(m.bt>.95){m.bt-=.95;const[x,y]=pt('heart'),d=Math.hypot(ptr.x-x,ptr.y-y)/A.s;if(m.found>=1||(ptr.down&&d<120))snd.heart()}
      if(m.found<1){const[x,y]=pt('heart');if(ptr.down&&near(x,y,46*A.s)){m.found+=dt*1.1;if(m.found>=1){snd.star();m.bt=.2}}else m.found=max(0,m.found-dt)}hint(m.found<1?'Halte das Stethoskop auf die Brust. Wo klopft es?':`Tippe fünfmal im Takt des Herzens! (${min(5,m.hits)} von 5)`)},
    draw(m){const[x,y]=pt('heart');if(m.found<1){const d=ptr.down?Math.hypot(ptr.x-x,ptr.y-y)/A.s:999,p=ptr.down?[ptr.x,ptr.y]:[x+sin(T*2)*90,y-30+cos(T*2)*40];curve(p[0],p[1],p[0]+90,p[1]-120,V.w*.92,topH+60,'#4b8fd0',9);EB(...p,26,26,'#dfe8f0','#8fa3b8');E(...p,15,15,'#f7fbff');if(d<120){const r=1-d/120;for(let i=0;i<3;i++){const u=(m.bt/.95+i/3)%1;alpha((1-u)*r,()=>{c.beginPath();c.arc(...p,30+u*70,0,TAU);c.strokeStyle='#ff5c8d';c.lineWidth=6;c.stroke()})}}}
      else{dim();panel(330,300,()=>{const u=m.bt/.95,b=u<.12?1+u*2:u<.3?1.24-(u-.12)*1.3:1;at(0,-26,()=>{D(HEART,ball(-6,-10,50,44,'#ff6f9a','#d92d68',.5));E(-22,-20,9,7,'#ffd0de',-.6)},2.1*b);for(let i=0;i<5;i++)at(-88+i*44,112,()=>D(HEART,i<m.hits?'#ff5c8d':'#f3dfe0'),.42);c.beginPath();for(let i=0;i<=60;i++){const x=-140+i*4.6,q=mod(i/60-T/1.9,.5)*2,y=78-(q>.4&&q<.46?34:q>.46&&q<.52?-16:0);i?c.lineTo(x,y):c.moveTo(x,y)}c.strokeStyle='#59bd6b';c.lineWidth=4;c.stroke()})}}},
  fieber:{ic:'thermo',
    enter(m){m.h=0;m.bird=kind==='hen'||kind==='parrot';m.ok=m.bird?42:kind==='horse'?38.5:39.4;m.hot=m.c==='erkaeltung'||(m.c==='zahn'&&Math.random()<.4);m.temp=m.ok+(m.hot?rnd(.5,1.1):-rnd(.5,1.2));m.q=0},
    update(m,dt){if(m.h<1){const[x,y]=pt('ear');if(ptr.down&&near(x,y,80*A.s)){m.h+=dt/2.2;if((m.k=(m.k||0)+dt)>.35){m.k=0;tone(900,.05,{v:.05})}}hint('Halte das Thermometer ans Ohr!',m.h);if(m.h>=1){snd.star();const a=y=>()=>{if(m.q>1)return;if(y===m.hot){m.q=2;snd.star();toast(m.hot?'Stimmt, das ist Fieber!':'Stimmt, kein Fieber!',1300);$('tray').replaceChildren();setTimeout(()=>m.cur==='fieber'&&m.next(),1500)}else{snd.no();toast('Schau noch mal: Ist das Rote über dem Strich?',1700)}};trayBtns([['check','Ja, Fieber',a(true)],['close','Nein',a(false)]])}}else hint(`Hat ${me().name} Fieber? Über dem Strich ist es Fieber.`)},
    draw(m){const[x,y]=pt('ear');if(m.h<1){const p=ptr.down?[ptr.x,ptr.y]:[x+60+sin(T*3)*22,y+20];at(p[0]+22,p[1]+26,I.thermo,1.4,undefined,-1.35);if(m.h>0){c.beginPath();c.arc(x,y,44,-1.57,-1.57+TAU*m.h);c.strokeStyle='#59bd6b';c.lineWidth=9;c.stroke()}}
      else{dim();panel(300,310,()=>{const lo=m.ok-3,hi=m.ok+2,Y=v=>100-(v-lo)/(hi-lo)*210;R(-30,-128,60,250,30,'#e4eef5');box(-13,Y(hi),26,Y(m.ok)-Y(hi),'#ffd3d8');box(-13,Y(m.ok),26,Y(lo)-Y(m.ok),'#d5f2da');m.sh=min(1,(m.sh||0)+.02);const v=lerp(lo,m.temp,m.sh);R(-9,Y(v),18,112-Y(v),9,'#ee3f4c');EB(0,108,27,27,'#ff6f7c','#cf2438');line([[-54,Y(m.ok)],[54,Y(m.ok)]],INK,5);txt(v.toFixed(1).replace('.',',')+' °C',88,Y(v)+8,24);at(-88,Y(m.ok)-46,()=>{E(0,0,24,24,'#ffb01f');both(()=>D('M5,-4 L14,-8',null,INK,4));D('M-9,12 Q0,4 9,12',null,INK,4)});at(-88,Y(m.ok)+46,I.smile,.62)})}}},
  lupe:{ic:'lupe',
    enter(m){const s=SPOTS[kind];if(m.c==='floehe'){const id=[...s.keys()].sort(()=>Math.random()-.5);m.hid=id.slice(0,4).map(i=>({x:s[i][0],y:s[i][1],v:0}));}else{const[x,y]=VP[kind][m.c==='ohr'?'ear':'paw'];m.hid=[{x,y,v:0}]}},
    update(m,dt){for(const h of m.hid){const[x,y]=toW(h.x,h.y);if(ptr.down&&h.v<1&&near(x,y,44*A.s)){h.v+=dt*1.7;if(h.v>=1){h.v=1;snd.star();puff(x,y,'star',3)}}}const n=m.hid.filter(h=>h.v>=1).length;hint(m.c==='floehe'?`Suche mit der Lupe im Fell! Gefunden: ${n} von 4`:`Suche mit der Lupe, was ${me().name} plagt!`,n/m.hid.length);if(n===m.hid.length&&!(m.w8>0)){m.w8=1}if(m.w8>0&&(m.w8-=dt)<=0)m.next()},
    draw(m){const p=ptr.down?[ptr.x,ptr.y]:[A.x+sin(T*1.3)*100*A.s,A.y-150*A.s+cos(T*1.9)*110*A.s],r=66,thing=h=>{const[x,y]=toW(h.x,h.y);at(x,y,m.c==='floehe'?()=>at(0,sin(T*9+h.x)*3,I.flea,.62):m.c==='ohr'?()=>{for(const[a,b]of[[-12,-4],[8,4],[-2,14],[12,-12]])E(a,b,8,6,'#96703b')}:()=>{E(0,0,20,14,'#ff7f8c88');at(4,-10,I.thorn,.5)},A.s*.95)};
      for(const h of m.hid)if(h.v>=1){thing(h);const[x,y]=toW(h.x,h.y);c.beginPath();c.arc(x,y,34*A.s,0,TAU);c.strokeStyle='#59bd6b';c.lineWidth=5;c.stroke()}
      c.save();c.beginPath();c.arc(...p,r,0,TAU);c.clip();c.translate(p[0]*-.6,p[1]*-.6);c.scale(1.6,1.6);box(0,0,V.w,V.h,'#dff4ff');drawPet({sad:true});for(const h of m.hid)thing(h);c.restore();line([[p[0]+r*.74,p[1]+r*.74],[p[0]+r*1.5,p[1]+r*1.5]],'#a9704a',20);c.beginPath();c.arc(...p,r,0,TAU);c.strokeStyle='#d92d68';c.lineWidth=12;c.stroke();curve(p[0]-40,p[1]-20,p[0]-34,p[1]-42,p[0]-12,p[1]-48,'#ffffffc0',7)}},
  roentgen:{ic:'xray',
    enter(m){m.h=0},
    update(m,dt){const[x,y]=pt('leg');if(ptr.down&&near(x,y,60*A.s)){m.h+=dt*.9;if(m.h>=1){snd.star();$('flash').classList.add('on');setTimeout(()=>$('flash').classList.remove('on'),120);m.next()}}else m.h=max(0,m.h-dt*.5);if(ptr.down&&(m.k=(m.k||0)+dt)>.6){m.k=0;tone(140,.3,{type:'sawtooth',v:.03,q:300})}hint('Schiebe den Röntgenschirm über das Tier. Wo ist der Knochen kaputt?',m.h)},
    draw(m){const p=ptr.down?[ptr.x,ptr.y]:[A.x+sin(T)*70*A.s,A.y-190*A.s+sin(T*1.4)*60*A.s];m.seh=null;for(const o in ORGANE[kind]){const[x,y]=toW(...ORGANE[kind][o]);if(Math.hypot(x-p[0],y-p[1])<44*A.s)m.seh=m.seh||o}
      schirm(p,()=>bones(kind,true),m.h,m.seh&&ORGANNAME[m.seh])}},
  mund:{ic:'lupe',
    enter(m){m.h=0},update(m,dt){const[x,y]=toW(...MOUTH[kind]);if(ptr.down&&near(x,y,70*A.s)){m.h+=dt*.8;face.look=[0,0]}hint('Sag mal Aaah! Halte die Lampe an das Maul.',m.h);if(m.h>=1){snd.star();m.next()}},
    draw(m){const[x,y]=toW(...MOUTH[kind]),p=ptr.down?[ptr.x,ptr.y]:[x+90,y+60+sin(T*4)*12],on=ptr.down&&near(x,y,70*A.s);m.open=on?1:0;if(on)glow(x,y,90,'#fff3a0');at(p[0]+34,p[1]+34,()=>{at(0,0,()=>{R(-10,-8,20,64,8,'#4b8fd0');D('M-15,-30 L15,-30 L10,-6 L-10,-6Z','#8fa3b8');E(0,-30,15,5,'#fff3a0')},1,1,-.75)})}},
  diagnose:{ic:'ask',
    enter(m){const o=Object.keys(CASES).filter(x=>x!==m.c&&x!=='vorsorge').sort(()=>Math.random()-.5).slice(0,2);m.d=0;trayBtns([m.c,...o].sort(()=>Math.random()-.5).map(x=>[CASES[x].ic,CASES[x].n,()=>{if(m.d)return;if(x===m.c){m.d=1;snd.star();confetti();bump('diagnosen');toast(`Richtig erkannt: ${CASES[x].n}!`,1500);$('tray').replaceChildren();setTimeout(()=>m.cur==='diagnose'&&m.next(),1500)}else{snd.no();toast(`${CASES[x].n}? Denk an das, was du gesehen hast.`,1700)}}]))},
    update(m){hint(m.d?'Sehr gut, jetzt können wir helfen!':`Was hat ${me().name}?`)},draw(){}},
  pinzette:{ic:'tweezers',
    enter(m){m.p=0;m.g0=null},down(m){const[x,y]=pt('paw');if(near(x,y-14*A.s,70))m.g0=ptr.y},up(m){if(m.p<1){m.g0=null}},
    update(m,dt){if(m.g0!=null&&m.p<1){m.p=max(m.p,clamp((m.g0-ptr.y)/110));if(m.p>=1){snd.star();const[x,y]=pt('paw');hearts(x,y-60,5);face.happy=1.4;bump('dornen');m.w9=1.1}}else if(m.p<1)m.p=max(0,m.p-dt);if(m.w9>0&&(m.w9-=dt)<=0)m.next();hint(m.p>=1?'Geschafft, der Dorn ist raus!':'Fasse den Dorn mit der Pinzette und zieh ihn nach oben!',m.p)},
    draw(m){const[x,y]=pt('paw'),d=m.p*110;E(x,y,20*A.s,14*A.s,'#ff7f8c88');at(x+4,y-10*A.s-d,I.thorn,.5*A.s+.1);at(x+46,y-52-d+(m.g0==null&&m.p<1?sin(T*4)*8:0),I.tweezers,1.3,undefined,1.2);if(m.g0==null&&m.p<1)handAt(x+74,y-70-((T*.7)%1)*90)}},
  reinigen:{ic:'swab',
    enter(m){m.sp=around('paw',5,20)},update(m,dt){const l=rubSpots(m,dt,40,{dot:'#d6f3ff'});hint('Tupfe die Stelle vorsichtig sauber!',1-l);if(l<=0){snd.star();m.next()}},
    draw(m){at(A.x,A.y,()=>{for(const s of m.sp)if(s.v)alpha(s.v,()=>{E(s.x,s.y,13,10,'#a9704a');E(s.x+5,s.y-4,6,4,'#d2796f')})},A.s);vtool('swab',m,'paw')}},
  nase:{ic:'towel',
    enter(m){m.sp=around('nose',4,13);m.sn=1.5},update(m,dt){m.sn-=dt;if(m.sn<0){m.sn=2.4;const[x,y]=pt('nose');dots(x,y+10,'#bfe8f5',8,{v:260});hiss(.3,2200,.25);face.shake=.4;toast('Hatschi!',600)}const l=rubSpots(m,dt,46,{dot:'#fff',need:150});hint('Putze die Schnupfennase!',1-l);if(l<=0){snd.star();m.next()}},
    draw(m){const[x,y]=pt('nose');at(x,y+16*A.s,()=>{const v=m.sp.reduce((a,b)=>a+b.v,0)/m.sp.length;if(v>.05)for(const o of[-1,1])EB(o*8,8+sin(T*2+o)*2,6*v+2,(11+sin(T*3)*3)*v+2,'#c5efc9','#8fd0a0')},A.s);vtool('towel',m,'nose')}},
  ohren:{ic:'swab',
    enter(m){m.sp=around('ear',5,17)},update(m,dt){const l=rubSpots(m,dt,42,{dot:'#f3dca0'});hint('Mach das Ohr ganz vorsichtig sauber!',1-l);if(l<=0){snd.star();face.shake=.5;m.next()}},
    draw(m){at(A.x,A.y,()=>{for(const s of m.sp)if(s.v)alpha(s.v,()=>E(s.x,s.y,9,7,'#a97f3f'))},A.s);vtool('swab',m,'ear')}},
  salbe:{ic:'salve',
    enter(m){m.wh=m.c==='ohr'?'ear':'paw';m.sp=around(m.wh,5,19)},update(m,dt){const l=rubSpots(m,dt,42,{dot:'#c5f0e2'});hint('Verteile die Salbe!',1-l);if(l<=0){snd.star();m.next()}},
    draw(m){at(A.x,A.y,()=>{for(const s of m.sp)alpha(1-s.v*.9,()=>{E(s.x,s.y,14,11,'#c5f0e2');E(s.x-3,s.y-3,6,4,'#fff')})},A.s);vtool('salve',m,m.wh)}},
  schaum:{ic:'soap',
    enter(m){m.sp=SPOTS[kind].map(([x,y])=>({x,y,v:1,r:0}))},update(m,dt){const l=rubSpots(m,dt,54,{dot:'#d6f3ff',need:70});hint('Jetzt das Flohshampoo: überall einschäumen!',1-l);if(l<=0){snd.star();face.shake=.8;for(let i=0;i<4;i++)dots(A.x,A.y-200*A.s,'#d6f3ff',7,{v:420});m.next()}},
    draw(m){at(A.x,A.y,()=>{for(const s of m.sp){const k=1-s.v;if(k>.02)at(s.x,s.y,()=>{for(const[a,b,r]of[[-20,6,19],[18,8,18],[0,-10,24]]){E(a,b,r,r,'#e3f6ff');E(a-2,b-3,r*.8,r*.75,'#fff')}},k)}},A.s);vtool('soap',m,'heart')}},
  massage:{ic:'tummy',
    enter(m){m.r=0},update(m){const d=ptr.moved/A.s;ptr.moved=0;const[x,y]=pt('belly');if(ptr.down&&near(x,y,85*A.s)){m.r+=d*EASY()**-1;face.happy=.3;if((m.k=(m.k||0)+d)>260){m.k=0;tone([110,170],.3,{to:90,type:'triangle',v:.2})}}hint('Massiere den Bauch in kleinen Kreisen!',m.r/2200);if(m.r>2200){tone(180,.35,{to:110,type:'sawtooth',v:.2,q:480});toast('Pups! Schon viel besser.',1200);const[a,b]=pt('belly');puff(a,b,'bubbles',3,{r:30});m.next()}},
    draw(){const[x,y]=pt('belly');alpha(.5,()=>{c.beginPath();for(let i=0;i<60;i++){const a=i*.24+T*3,r=i*.95*A.s;c[i?'lineTo':'moveTo'](x+cos(a)*r,y+sin(a)*r)}c.strokeStyle='#ff8a6a';c.lineWidth=7;c.lineCap='round';c.stroke()});if(ptr.down)handAt(ptr.x,ptr.y,1);else handAt(x+cos(T*4)*36,y+sin(T*4)*30,1)}},
  fangen:{ic:'flea',
    enter(m){m.fl=[...Array(7).keys()].map(i=>({x:rnd(-80,80),y:rnd(-300,-60),t:rnd(.2,1.2),j:0}));m.got=0},
    down(m){for(const f of m.fl){const[x,y]=toW(f.x,f.y-sin(f.j*3.14)*40);if(near(x,y,56)){m.fl=m.fl.filter(a=>a!==f);m.got++;bump('floehe_n');snd.pop();puff(x,y,'star',2,{s:.25});break}}},
    update(m,dt){const v=EASY(),hb={hen:-190,dog:-230,rabbit:-230}[kind]||-290;for(const f of m.fl){if(f.j>0){f.j-=dt*2.4;f.x+=(f.tx-f.x)*dt*4;f.y+=(f.ty-f.y)*dt*4}else if((f.t-=dt*v)<0){f.t=rnd(.7,1.6);f.j=1;f.tx=clamp(f.x+rnd(-90,90),-80,90);f.ty=clamp(f.y+rnd(-110,110),hb,-50)}}hint(`Fang die Flöhe! Tippe sie an. (${m.got} von 7)`,m.got/7);if(!m.fl.length){snd.star();m.next()}},
    draw(m){for(const f of m.fl){const[x,y]=toW(f.x,f.y-sin(max(0,f.j)*3.14)*40);at(x,y,I.flea,.95,undefined,sin(T*8+f.x)*.15)}at(V.w*(V.w>760?.82:.86),G+(V.w>760?16:-10),()=>{R(-34,-78,68,80,14,'#d9f1fbb0');R(-30,-90,60,16,6,'#ff5c8d');for(let i=0;i<m.got;i++)at(-16+(i%3)*16,-12-Math.floor(i/3)*20+sin(T*7+i)*3,I.flea,.4)})}},
  puzzle:{ic:'xray',
    enter(m){m.pc=[0,1,2].sort(()=>Math.random()-.5).map((i,j)=>({i,x:-150+j*150,y:112,ok:0}));m.dr=null;m.fin=0},
    q(){return panel(470,330,()=>{})},
    down(m){const q=m.q0;if(!q)return;const x=(ptr.x-q.x)/q.s,y=(ptr.y-q.y)/q.s;for(const p of m.pc)if(!p.ok&&Math.hypot(x-p.x,y-p.y)<72){m.dr=p;m.of=[p.x-x,p.y-y]}},
    up(m){const p=m.dr;if(!p)return;m.dr=null;if(Math.hypot(p.x-(-104+p.i*104),p.y+52)<48){p.ok=1;p.x=-104+p.i*104;p.y=-52;snd.click();if(m.pc.every(a=>a.ok)){m.fin=1.2;snd.star();bump('knochenpuzzle')}}else snd.no()},
    update(m,dt){const q=m.q0;if(m.dr&&q){m.dr.x=(ptr.x-q.x)/q.s+m.of[0];m.dr.y=(ptr.y-q.y)/q.s+m.of[1]}if(m.fin>0&&(m.fin-=dt)<=0)m.next();hint('Setz den Knochen wieder zusammen!',m.pc.filter(p=>p.ok).length/3)},
    draw(m){dim();m.q0=panel(470,330,()=>{R(-220,-148,440,180,22,'#1d2f5c');const sh=()=>{c.beginPath();c.roundRect(-130,-19,260,38,14);for(const x of[-136,136])for(const y of[-20,20]){c.moveTo(x+27,y);c.arc(x,y,27,0,TAU)}};at(0,-52,()=>{sh();c.fillStyle='#3a5290';c.fill()});
      for(const p of[...m.pc].sort((a,b)=>(a===m.dr)-(b===m.dr)))at(p.x-(-104+p.i*104),p.y,()=>{c.save();const L=[-200,-52,52,200],z=x=>[[x,-60],[x-12,-34],[x+12,-12],[x-12,12],[x+12,34],[x,60]];c.beginPath();const a=p.i?z(L[p.i]):[[-200,-60],[-200,60]],b=p.i<2?z(L[p.i+1]):[[200,-60],[200,60]];[...a,...b.reverse()].forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.closePath();c.clip();sh();c.fillStyle=ball(0,-10,170,40,'#f7fbff','#bcd6f0');c.fill();c.restore()})})}},
  verband:{ic:'bandage',
    enter(m){m.wh=m.c==='bruch'?'leg':'paw';m.g.band={at:m.wh,v:0,col:null};m.done=0},
    update(m,dt){const b=m.g.band;if(b.v<1){const d=ptr.moved/A.s;ptr.moved=0;const[x,y]=pt(m.wh);if(ptr.down&&near(x,y,95*A.s)){b.v=min(1,b.v+d/900);if((m.k=(m.k||0)+1)%9===0)hiss(.08,1800,.05)}if(b.v>=1){snd.star();trayBtns(RIBBON.map((k,i)=>[()=>{E(0,0,36,36,k);D(HEART,null);at(0,2,()=>D(HEART,'#fff'),.5)},['Rosa','Blau','Gelb','Grün','Lila'][i],()=>{if(m.done)return;b.col=i;m.done=1;snd.star();$('tray').replaceChildren();setTimeout(()=>m.cur==='verband'&&m.next(),1100)}]))}hint(m.c==='bruch'?`Wickle den Gips um: wisch hin und her!`:'Wickle den Verband um: wisch hin und her!',b.v)}else hint('Welche Farbe soll der Verband haben?',1)},
    draw(m){const[x,y]=pt(m.wh);if(m.g.band.v<1){const p=ptr.down?[ptr.x,ptr.y]:[x+sin(T*4)*60,y];curve(x,y,(x+p[0])/2,y+20,p[0],p[1],'#fffdf6',14);at(...p,I.bandage,1,undefined,T*(ptr.down?5:0))}}},
  zaehne:{ic:'toothbrush',
    enter(m){m.sp=[...Array(12).keys()].map(i=>({x:-150+(i%6)*60,y:i<6?-44:52,v:1}))},
    update(m,dt){const q=m.q0,d=ptr.moved;ptr.moved=0;let l=0;if(q)for(const s of m.sp){const[x,y]=inP(q,s.x,s.y);if(ptr.down&&s.v>0&&near(x,y,46*q.s)&&d){s.v=max(0,s.v-d/150/EASY());if((m.k=(m.k||0)+1)%6===0)hiss(.06,4200,.07);if(Math.random()<.4)dots(ptr.x,ptr.y,'#fff',1,{g:200});if(!s.v){snd.pop();puff(x,y,'star',1,{s:.25})}}l+=s.v}hint('Putze alle Zähne, bis sie glänzen!',1-l/12);if(q&&l<=0){snd.star();bump('zaehne_n');m.next()}},
    draw(m){dim();const f=furOf(kind,me());m.q0=panel(430,320,()=>{R(-200,-146,400,292,60,f[1]);D('M-184,-70 C-150,-150 150,-150 184,-70 C196,0 150,132 0,134 C-150,132 -196,0 -184,-70Z','#8c2847');D('M-110,96 C-70,40 70,40 110,96 C70,140 -70,140 -110,96Z','#ff7f9c');line([[0,78],[0,120]],'#e0567c',5);D('M-180,-74 C-150,-146 150,-146 180,-74 Q0,-110 -180,-74Z','#ff9fb3');
      for(const s of m.sp){const up=s.y<0,h=up?54:44;at(s.x,s.y,()=>{const e=(s.x===-90||s.x===90)&&kind!=='horse'&&kind!=='rabbit';if(e&&up)D('M-20,-28 L20,-28 Q14,20 0,40 Q-14,20 -20,-28Z',ball(-4,-14,24,34,'#ffffff','#dfe6ee'));else R(-25,-h/2,50,h,12,ball(-6,-12,28,34,'#ffffff','#dfe6ee'));if(s.v)alpha(s.v*.9,()=>{E(-6,up?-10:8,15,9,'#d9b64a');E(9,up?2:-4,10,7,'#b99a3a')});else if(sin(T*3+s.x)>.75)at(9,-9,I.star,.16)})}});
      const p=ptr.down?[ptr.x,ptr.y]:[V.w/2+sin(T*3)*90,m.q0.y-40];at(p[0]+36,p[1]+18,I.toothbrush,1.5,undefined,.5+(ptr.down?sin(T*26)*.08:0))}},
  saft:{ic:'syrup',
    enter(m){m.l=0;m.go=0;m.goal=rnd(.52,.74);m.tol=S.level==='leicht'?.13:S.level==='schwer'?.06:.09;m.tea=m.c==='bauch'},
    down(m){if(!m.go)m.fill=true},key(m){if(m.go)return;if(m.fill){STEP.saft.up(m)}else m.fill=true},
    up(m){if(!m.fill||m.go)return;m.fill=false;if(abs(m.l-m.goal)<m.tol){m.go=.01;snd.star()}else{snd.no();toast(m.l<m.goal?'Noch zu wenig. Halte länger!':'Zu viel! Noch mal von vorn.',1200);if(m.l>m.goal)m.l=0}},
    update(m,dt){if(m.fill){m.l=min(1,m.l+dt*.36*EASY());if((m.k=(m.k||0)+dt)>.13){m.k=0;tone(300+m.l*400,.07,{v:.06})}if(m.l>=1)STEP.saft.up(m)}if(m.go){m.go+=dt;if(m.go>.9&&m.go<2.2&&Math.random()<.12)snd.munch();if(m.go>2.4){face.happy=1.5;m.next()}}hint(m.go?`Schlürf! ${me().name} trinkt brav aus.`:m.tea?'Halte gedrückt: Füll den Kamillentee genau bis zum Strich!':'Halte gedrückt: Füll den Hustensaft genau bis zum Strich!')},
    draw(m){const col=m.tea?'#f0c050':'#e0569a';if(!m.go){dim();panel(300,330,()=>{const Y=v=>116-v*210;D('M-62,-110 L62,-110 L46,124 Q0,136 -46,124Z','#e4f2fa');c.save();c.clip(P('M-54,-104 L54,-104 L40,118 Q0,128 -40,118Z'));box(-70,Y(m.goal+m.tol),140,m.tol*420,'#8fe0a0');box(-70,Y(m.l),140,260,col);E(0,Y(m.l),58,6,mix(col,'#ffffff',.4));c.restore();line([[-74,Y(m.goal)],[74,Y(m.goal)]],INK,5);D(`M92,${Y(m.goal)} l18,-12 l0,24Z`,INK);D('M-62,-110 L62,-110 L46,124 Q0,136 -46,124Z',null,'#b9d3e2',6);curve(-44,-80,-40,0,-34,80,'#ffffffb0',7);at(-6,-140,m.tea?I.tea:I.syrup,.9,undefined,m.fill?1.9:.4);if(m.fill)line([[14,-128],[8,Y(m.l)]],col,9)})}
      else{const[x,y]=toW(...MOUTH[kind]);at(x+18,y+34*A.s,()=>{line([[10,4],[80,34]],'#8fa3b8',9);E(0,0,30,14,'#c9d6e2');if(m.go<2)E(0,-3,24,9,col)},A.s)}}},
  decke:{ic:'heart',
    enter(m){m.g.blanket=0},update(m,dt){const d=ptr.moved/A.s;ptr.moved=0;if(ptr.down)m.g.blanket=min(1,m.g.blanket+d/700);hint(`Deck ${me().name} schön warm zu: wisch nach unten!`,m.g.blanket);if(m.g.blanket>=1&&!m.w7){m.w7=1;snd.star();hearts(A.x,A.y-200*A.s,5)}if(m.w7&&(m.w7+=dt)>2)m.next()},
    draw(m){if(m.g.blanket<1){const u=(T*.7)%1;ptr.down?handAt(ptr.x,ptr.y):handAt(A.x+120*A.s,A.y-200*A.s+u*130)}}},
  spritze:{ic:'syringe',
    enter(m){m.r=0;m.hit=0},down(m){if(m.hit)return;const r=1-abs((T*.55*EASY())%2-1);if(r<.3){m.hit=.01;snd.pop();const[x,y]=pt('hip');hearts(x,y-30,4);face.happy=1.4;toast('Nur ein kleiner Piks! Ganz tapfer.',1400);bump('piks')}else{snd.no();toast('Tippe, wenn der Kreis klein und grün ist!',900)}},key(m){STEP.spritze.down(m)},
    update(m,dt){if(m.hit&&(m.hit+=dt)>1.5)m.next();hint('Die Impfung: Tippe, wenn der Kreis grün wird!')},
    draw(m){const[x,y]=pt('hip');if(!m.hit){const r=1-abs((T*.55*EASY())%2-1),g=r<.3;E(x,y,24,24,'#59bd6b55');c.beginPath();c.arc(x,y,20+r*76,0,TAU);c.strokeStyle=g?'#38c05a':'#ffb01f';c.lineWidth=9;c.stroke()}at(x+(m.hit?34:66),y-(m.hit?44:78),I.syringe,1.3,undefined,2.45)}},
  pflaster:{ic:'plaster',
    enter(m){trayBtns(RIBBON.map((k,i)=>[()=>at(0,0,()=>{R(-42,-15,84,30,15,k);R(-15,-15,30,30,3,'#ffffff90');at(0,1,()=>D(HEART,k),.25)},1,1,-.6),['Rosa','Blau','Gelb','Grün','Lila'][i],()=>{if(m.g.pl)return;m.g.pl=i+1;snd.star();$('tray').replaceChildren();setTimeout(()=>m.cur==='pflaster'&&m.next(),1000)}]))},
    update(m){hint(m.g.pl?'Das sieht toll aus!':'Welches Pflaster soll es sein?')},draw(){}},
  lob:{ic:'star',
    enter(m){m.t=0;const l=[['heart','Streicheln'],[FAV[kind],'Leckerli'],['star','Tapfer-Stern']];trayBtns(l.map(([ic,n])=>[ic,n,()=>{if(m.t)return;m.t=.01;m.rw=ic;$('tray').replaceChildren();face.happy=4;hearts(A.x,A.y-300*A.s,8);snd[kind]();setTimeout(()=>m.cur==='lob'&&m.heal(),1000)}]))},
    update(m,dt){if(m.t)m.t+=dt;hint(m.t?`${me().name} fühlt sich viel besser!`:`${me().name} war so tapfer! Wie willst du belohnen?`)},
    draw(m){if(m.t){const[x,y]=m.rw===FAV[kind]?toW(...MOUTH[kind]):toW(HEADPOS[kind][0],HEADPOS[kind][1]-120);at(x,y,I[m.rw],min(1,m.t*3)*(m.rw===FAV[kind]?.7:1.1))}}}
};
function vtool(ic,m,where){const[x,y]=pt(where);if(ptr.down)at(ptr.x+20,ptr.y-18,I[ic],1.05,undefined,sin(T*18)*.1);else at(x+30+sin(T*5)*26,y-20+cos(T*5)*8,I[ic],1.05)}

/* Der Behandlungsraum mit Doktor Paula, dem Menschen zum Tier und dem Tisch */
function raum(g,th,froh,sorge){
  backdrop('praxis',SC*DPR);const n=V.w<=760,blick={look:[.8,froh?0:.35],neig:.03};if(!n){station();doktor(V.w*.165,G+24,1.42,blick);const wer=besitzer(g);person(wer,V.w*.745,G+24,1.2*(LEUTE[wer].gr||1),{winter:false,pose:froh?'jubel':sorge?'sorge':'ruh',sorge,look:[-.9,.1]})}else if(G-520>topH)tresen(blick);else if(kind!=='horse'&&kind!=='hen')doktor(V.w*.2,G-36,1.1,blick);
  if(th)at(V.w/2,G,()=>moebel(()=>{E(0,26,170,16,'#4b2a3d22');umriss(()=>{R(-17,-50,34,66,6,'#a9c0cf');R(-74,8,148,18,9,'#ff9dbb');R(-172,-66,344,30,13,'#ffffff');R(-162,-80,324,20,10,'#7fc9f2')});R(-166,-48,332,8,4,'#cfdfe9');R(-150,-77,300,5,2.5,'#c2e8fb');at(0,-51,()=>D(HEART,'#ff7fa8'),.2);for(const q of[-120,-60,60,120])at(q,-52,()=>{E(0,3,6,5,'#a9d9ec');for(const v of[-6,0,6])E(v,v?-3:-6,2.4,3,'#a9d9ec')})}));
}

/* ---------- Behandlung als Spielmodus ---------- */
MODES.vet={
  world:true,
  enter(g){this.g={...g};this.c=g.c;this.steps=CASES[g.c].steps;this.i=-1;this.intro=2.6;this.cur='';this.w={};this.o0=g;toast(CASES[g.c].klage(g.p),2500)},
  resize(){place(kind);const horse=kind==='horse';A.s*=horse?.9:V.w>760?.72:.76;this.th=horse?0:kind==='parrot'?0:64;A.y=G-this.th;if(V.w>760&&!horse)A.x=V.w/2},
  tray(){},
  leave(){kind=null;guest=null},
  key(){STEP[this.cur]?.key?.(this)},
  down(){STEP[this.cur]?.down?.(this)},up(){STEP[this.cur]?.up?.(this)},
  next(){if(this.i>=0)DOK.froh=.9;this.i++;ptr.moved=0;ptr.down=false;this.k=this.w8=this.w9=this.w7=0;$('tray').replaceChildren();const n=this.steps[this.i];this.cur=n;STEP[n]?.enter(this)},
  heal(){
    const p=this.g.p,r=rank(),own=this.g.own;this.over=true;this.cur='';bump('patienten');bump('fall_'+this.c);
    const st=8+(this.steps.length>6?2:0);S.stars+=st;if(own){p.xp+=10;for(const n in p.needs)p.needs[n]=min(100,p.needs[n]+12);bump('pflege')}
    PX.last=this.c;PX.ruht={k:this.g.k,p};DOK.froh=2.6;PX.wait=PX.wait.filter(g=>g!==this.o0);topBar();confetti();snd.win();toast(`${p.name} ist wieder fröhlich! +${st} Sterne`,2300);
    if(rank()>r)tell('vet','Befördert!',`Du bist jetzt: ${RANKS[rank()]}.`);save();const m=this;setTimeout(()=>{if(mode===m)stop()},2700)},
  update(dt){
    if(this.over)return hint('Der nächste Patient wartet schon.',1);
    if(this.intro>0){this.intro-=dt;hint(CASES[this.c].klage(this.g.p),0);if(this.intro<=0)this.next();return}
    $('bar').firstElementChild.style.width=(this.i/this.steps.length*100)+'%';STEP[this.cur]?.update(this,dt)},
  draw(){
    const sorge=!this.over&&this.c!=='vorsorge'&&this.i<this.steps.length-1;raum(this.g,this.th,this.over,sorge);
    const st=this.cur,sick=sorge;
    drawPet({sad:sick,mouth:st==='mund'&&this.open?.95:st==='saft'&&this.go>.6?.3+abs(sin(T*9))*.2:0,tongue:kind==='dog'&&!sick,...(this.over?{eye:'happy'}:{})});
    if(this.g.blanket>0){const b=this.g.blanket;at(A.x,A.y,()=>{const[x,y0,w,hh]={horse:[-16,-262,122,150],hen:[-14,-172,108,130],parrot:[0,-236,84,130],dog:[-8,-178,98,104],rabbit:[-18,-150,96,118],cat:[-14,-186,92,150]}[kind],h=hh*b;D(`M${x-w*.72},${y0} Q${x},${y0+22} ${x+w*.72},${y0} L${x+w},${(y0+h).toFixed(0)} Q${x+w*.5},${(y0+h+14).toFixed(0)} ${x},${(y0+h+4).toFixed(0)} Q${x-w*.5},${(y0+h+14).toFixed(0)} ${x-w},${(y0+h).toFixed(0)}Z`,ball(x,y0+40,w,120,'#ff9fc0','#d95c93'));for(let i=0;i<5;i++)if(h>30+i*26)for(let j=-2;j<3;j++)at(x+j*36+(i%2)*14-6,y0+34+i*26,()=>D(HEART,'#ffffff90'),.16)},A.s)}
    drawCare(this);if(st)STEP[st].draw(this);
    /* Behandlungskarte: alle Schritte als kleine Bilder */
    const L=this.steps,g=min(56,(V.w-20)/L.length),y=topH+30;R(V.w/2-L.length*g/2-8,y-28,L.length*g+16,56,28,'#ffffffe8');
    L.forEach((s,i)=>{const x=V.w/2+(i-(L.length-1)/2)*g,on=i===this.i;if(on)E(x,y,g*.47,g*.47,'#ffe48a');alpha(i>this.i?.4:1,()=>at(x,y,I[STEP[s].ic],on?.42:.34));if(i<this.i||this.over)at(x+13,y+14,I.check,.2)});
  }
};

/* ---------- Durchleuchten: ohne Verletzung, einfach zum Stöbern ---------- */
/* Was im Bauch steckt: [Bild, Name, Satz]. Bei jedem Besuch etwas anderes, und nichts davon tut weh */
const BAUCHFUND={
  cat:[['yarn','Ein Wollknäuel','Ein Wollknäuel! Kommt daher das Schnurren?'],['fish','Ein Fisch','Ein Fisch! Der wundert sich, wo das Meer ist.'],['bow','Eine Schleife','Eine Schleife! So ist der Bauch auch innen schick.']],
  dog:[['ball','Ein Ball','Ein Ball! Den haben wir doch überall gesucht.'],['boot','Ein Stiefel','Ein Gummistiefel! Und wo ist der zweite?'],['bone','Noch ein Knochen','Noch ein Knochen! Aber der gehört da nicht hin.']],
  horse:[['apple','Ein Apfel','Ein ganzer Apfel! Kauen? Viel zu anstrengend.'],['hoof','Ein Hufeisen','Ein Hufeisen! Als Glücksbringer für den Bauch.'],['wecker','Ein Wecker','Ein Wecker! Darum ist immer pünktlich Hunger.']],
  rabbit:[['carrot','Eine Möhre','Eine Möhre, am Stück! Da hatte es jemand eilig.'],['clover','Ein Glücksklee','Ein Glücksklee! Der bringt dem Bauch Glück.'],['moon','Ein Mond','Ein Mond! Ach so, das war wohl ein Keks.']],
  hen:[['egg','Ein Ei','Ein Ei! Das kommt morgen von ganz allein heraus.'],['worm','Ein Wurm','Ein Wurm! Er sagt Hallo.'],['corn','Viele Körner','So viele Körner! Da wollte jemand Vorrat sammeln.']],
  parrot:[['note','Eine Note','Eine Musiknote! Das Lied muss noch heraus.'],['banana','Eine Banane','Eine Banane! Sogar mit Schale.'],['wecker','Ein Wecker','Ein Wecker! Darum plappert hier jemand so früh.']]};
const BAUCH={cat:[-58,-50],dog:[-58,-98],horse:[-84,-164],rabbit:[-58,-40],hen:[-46,-112],parrot:[-22,-122]};
const BLICKE=[['kopf','schaedel','Der Schädel','Der Schädel ist ein harter Helm für das Gehirn.'],['lunge','lunge','Die Lunge','Mit der Lunge holt {a} Luft.'],['herz','heart','Das Herz','Das Herz pumpt Blut durch den ganzen Körper.'],['magen','tummy','Der Magen','Im Magen wird aus Futter ein weicher Brei.']];
MODES.blick={
  world:true,resize(){MODES.vet.resize.call(this)},leave(){if(!this.lohn&&this.l.every(o=>o.da))this.fertig();MODES.vet.leave()}, /* wer sofort auf Fertig tippt, bekommt die Sterne trotzdem */
  enter(g){
    this.g=g;const l=BAUCHFUND[g.k],f=pick(l.filter(a=>a[1]!==PX.fund));PX.fund=f[1];this.f=f;this.p=null;this.h=0;this.sagt=0;this.ganz=0;this.takt=0;
    this.l=[...BLICKE.map(([id,ic,n,t])=>({id,ic,n,t:t.replace('{a}',g.p.name),r:id==='kopf'?58:44,xy:id==='kopf'?HEADPOS[g.k]:ORGANE[g.k][id]})),{id:'fund',ic:f[0],n:f[1],t:f[2],r:38,xy:BAUCH[g.k]}]},
  down(){if(!this.ganz)this.p=[ptr.x,ptr.y]},
  /* alles gefunden: Belohnung, danach darf weiter gestöbert werden */
  fertig(){
    this.lohn=1;S.stars+=5;if(this.g.own)this.g.p.needs.spass=min(100,this.g.p.needs.spass+10);bump('durchblick');DOK.froh=2.6;topBar();confetti();snd.win();toast('Alles entdeckt! +5 Sterne',2300);save();
    trayBtns([['note','Knochentanz',()=>{if(this.ganz)return;this.ganz=.01;this.takt=0;snd.star()}]])},
  innen(){bones(kind,false);const[x,y]=BAUCH[kind];E(x,y,27,27,'#ffe48a55');at(x,y+sin(T*2.4)*2,I[this.f[0]],kind==='horse'?.62:.48)},
  update(dt){
    const n=this.l.filter(o=>o.da).length,alle=n===this.l.length;
    if(this.ganz){this.ganz+=dt;const i=Math.floor(this.ganz/.24);if(i>=this.takt){this.takt=i+1;const k=TUNE[i%24];if(NOTE[k])tone(NOTE[k]*2,.16,{type:'triangle',v:.1});hiss(.04,i%2?2600:1500,.35)}hint('Klapper, klapper! Jetzt tanzen alle Knochen.',1);if(this.ganz>5.8)this.ganz=0;return}
    if(ptr.down&&this.p)this.p=[ptr.x,ptr.y];
    this.seh=null;if(this.p){let b=9;for(const o of this.l){const[x,y]=toW(...o.xy),d=Math.hypot(x-this.p[0],y-this.p[1])/(o.r*A.s)+(o.da?.25:0);if(d<1+(o.da?.25:0)&&d<b){b=d;this.seh=o}}}
    const o=this.seh;if(o&&!o.da){if(this.auf!==o){this.auf=o;this.h=0}this.h+=dt*1.5;if(this.h>=1){this.h=0;o.da=1;this.txt=o.t;this.sagt=n+1===this.l.length?3.2:2.6;snd.star();puff(this.p[0]-80,this.p[1]-84,'star',2);puff(this.p[0]+80,this.p[1]-84,'star',2);if(o.id==='fund')tone([150,118,140,96],.4,{to:72,type:'sawtooth',v:.16,q:420,vib:23})}}else this.h=0;
    if(this.sagt>0){this.sagt-=dt;hint(this.txt,n/this.l.length);if(this.sagt<=0&&alle&&!this.lohn)this.fertig();return}
    hint(alle?`${this.g.p.name} ist von innen und außen kerngesund!`:this.p?`Was entdeckst du noch bei ${this.g.p.name}?`:`Schiebe den Röntgenschirm über ${this.g.p.name}!`,n/this.l.length)},
  draw(){
    raum(this.g,this.th,this.ganz>0||this.lohn&&DOK.froh>0,false);
    if(this.ganz){const a=min(1,this.ganz*3,(5.8-this.ganz)*3),b=calm?0:this.ganz/.48*Math.PI;alpha(a,()=>box(0,0,V.w,V.h,'#16244ae8'));const auf=-abs(sin(b))*22*a,t=()=>at(A.x,A.y+auf*A.s,()=>this.innen(),A.s*(1-sin(b)*.02*a),A.s*(1+sin(b)*.03*a),sin(b)*.07*a);alpha(.16,()=>drawPet({eye:'happy'},auf*A.s));t()}
    else{drawPet(this.sagt>0||this.lohn?{eye:'happy'}:{});
      const p=this.p||[A.x+sin(T)*70*A.s,A.y-150*A.s+sin(T*1.4)*50*A.s];schirm(p,()=>this.innen(),this.h,this.seh&&(this.seh.da||this.h>.25)&&this.seh.n);if(!this.p)handAt(p[0]+20,p[1]+34)}
    /* oben: was schon entdeckt ist. Der Bauchfund bleibt geheim */
    const L=this.l,g=min(56,(V.w-20)/L.length),y=topH+30;R(V.w/2-L.length*g/2-8,y-28,L.length*g+16,56,28,'#ffffffe8');
    L.forEach((o,i)=>{const x=V.w/2+(i-(L.length-1)/2)*g;if(this.seh===o)E(x,y,g*.47,g*.47,'#ffe48a');alpha(o.da?1:.35,()=>at(x,y,I[o.id==='fund'&&!o.da?'ask':o.ic],.36));if(o.da)at(x+13,y+14,I.check,.2)})}
};
