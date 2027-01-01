'use strict';
/* Kulissen. V = sichtbare Weltgröße, G = Bodenhöhe der Tiere, topY = Unterkante der Kopfzeile */
const V={w:1280,h:720};let G=560,topY=70;
const grad=(y0,y1,...cs)=>{const g=c.createLinearGradient(0,y0,0,y1);cs.forEach((k,i)=>g.addColorStop(i/(cs.length-1),k));return g};
const box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
/* fester Zufall, damit Kulissen beim Neuzeichnen gleich bleiben */
const seed=n=>{const x=sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)};
const mod=(a,b)=>((a%b)+b)%b;

/* ---------- Jahreszeit und Tageszeit ---------- */
const SEASONS={
  fruehling:{n:'Frühling',ic:'blossom',sky:['#7dd0f5','#e6f8ff'],hill:['#c5ecb6','#a2df8c'],grass:['#a4e283','#5cbf58'],tuft:['#4fb350','#86d873'],tree:[['#e892b8','#f9b8d2'],['#5fbf58','#90dc78'],['#f0a8c6','#ffd3e2']],flower:['#ff7fa8','#fff','#ffd447','#b48cf0'],fall:'petal'},
  sommer:{n:'Sommer',ic:'sunny',sky:['#5cc4f2','#d9f5ff'],hill:['#b1e4a4','#8fd37f'],grass:['#8ada70','#4aa94e'],tuft:['#419f47','#74cd62'],tree:[['#3f9f47','#74cf62'],['#4aab4b','#86dd74'],['#3a9150','#6cc873']],flower:['#ff5c8d','#fff','#ffc933','#a374e6'],fall:''},
  herbst:{n:'Herbst',ic:'leaf',sky:['#8cc9e4','#ffeed2'],hill:['#e8d294','#d6b964'],grass:['#c5d06e','#8da84a'],tuft:['#8a9a3c','#b9c564'],tree:[['#d9622b','#f6a04a'],['#d99a24','#ffd05c'],['#b9443a','#ee7d5c']],flower:['#ff8a3a','#d9622b','#ffc933','#c0508a'],fall:'leaf'},
  winter:{n:'Winter',ic:'snow',sky:['#9ccdea','#f2f9ff'],hill:['#e3eff8','#cfe1ef'],grass:['#ffffff','#cfe0ee'],tuft:['#b9d2e4','#dfecf6'],tree:[['#3d8468','#6fae93'],['#44907a','#7dbca6'],['#36765c','#67a68b']],flower:[],fall:'snow'}
};
const REALSEASON=()=>['winter','winter','fruehling','fruehling','fruehling','sommer','sommer','sommer','herbst','herbst','herbst','winter'][new Date().getMonth()];
/* einstellbar: '' = nach dem Kalender, sonst fest */
const LOOK={season:'',time:''};
const seaName=()=>LOOK.season||REALSEASON(), SEA=()=>SEASONS[seaName()];
const NIGHT=()=>{if(LOOK.time==='tag')return 0;if(LOOK.time==='nacht')return 1;const d=new Date(),h=d.getHours()+d.getMinutes()/60;return Math.round((h<6?1:h<7.5?(7.5-h)/1.5:h<18?0:h<20.5?(h-18)/2.5:1)*4)/4};
const snowy=()=>seaName()==='winter';

/* ---------- Bausteine ---------- */
function cloud(x,y,s){const n=NIGHT(),a=mix('#ffffff','#7f88c4',n*.75),b=mix('#dff1fb','#5d66a8',n*.75);at(x,y,()=>{for(const[p,q,r]of[[-38,4,24],[-14,-16,28],[18,-20,34],[44,2,26],[4,4,34]])E(p,q+5,r,r*.86,b);for(const[p,q,r]of[[-38,0,24],[-14,-18,28],[18,-23,34],[44,-2,26],[4,-2,32]])E(p,q,r,r*.82,a);E(12,-34,16,9,'#ffffff70')},s)}
function sun(x,y,r){if(NIGHT()>.6)return;const g=c.createRadialGradient(x,y,r*.6,x,y,r*3.4);g.addColorStop(0,'#fff0a8cc');g.addColorStop(1,'#fff0a800');E(x,y,r*3.4,r*3.4,g);EB(x,y,r,r,'#ffdf5e','#ffbe3a',0,.6)}
function skyBox(h,sx=.82,sy){const k=SEA().sky;box(0,0,V.w,h+40,grad(0,h+40,k[0],k[1]));sun(V.w*sx,sy??h*.42+40,44)}
/* Dämmerung über alles bisher Gemalte legen, danach Mond und Sterne */
function dusk(h,lights){const n=NIGHT();if(!n)return;c.save();c.globalCompositeOperation='multiply';box(0,0,V.w,V.h,mix('#ffffff','#5660b8',n));c.restore();
  if(h){for(let i=0;i<46;i++){const y=seed(i+40)*h*.8;alpha(n*(.35+seed(i)*.65)*(1-y/h),()=>at(seed(i)*V.w,y,()=>D(STAR,'#fff7d0'),.05+seed(i+9)*.08))}alpha(n,()=>{const x=V.w*.82,y=max(topY+50,h*.3);const g=c.createRadialGradient(x,y,20,x,y,130);g.addColorStop(0,'#fff3c466');g.addColorStop(1,'#fff3c400');E(x,y,130,130,g);EB(x,y,38,38,'#fff6d6','#ecd693');E(x-12,y-8,8,7,'#e8d9a8');E(x+12,y+12,6,5,'#e8d9a8')})}
  if(lights)alpha(n,lights)}
const glow=(x,y,r,col='#ffd86a')=>{const g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,col+'cc');g.addColorStop(1,col+'00');E(x,y,r,r,g)};
function hills(y,amp,col,len,off,x0=0){c.beginPath();c.moveTo(0,V.h);for(let x=0;x<=V.w+20;x+=20)c.lineTo(x,y-sin((x+x0)/len+off)*amp-sin((x+x0)/len*2.3+off*2)*amp*.3);c.lineTo(V.w+20,V.h);c.closePath();c.fillStyle=grad(y-amp,y+amp*3+40,mix(col,'#ffffff',.2),col);c.fill()}
function fir(x,y,s,col){at(x,y,()=>{shadow(56,9);R(-9,-30,18,32,4,'#8d5733');for(const[w,h]of[[78,-26],[62,-78],[44,-126]]){D(`M${-w},${h} Q0,${h+16} ${w},${h} L0,${h-88}Z`,ball(-10,h-30,w,70,col[1],col[0],.2));D(`M${-w*.55},${h-40} Q${-w*.2},${h-34} 0,${h-42} Q${w*.3},${h-34} ${w*.55},${h-40} L0,${h-88}Z`,'#fff')}},s)}
function treeRoh(x,y,s,i=1,fruit){const S=SEA(),col=Array.isArray(i)?i:S.tree[mod(i,3)];if(snowy()&&mod(i|0,3)!==1)return fir(x,y,s*.95,col);
  at(x,y,()=>{shadow(62,9);D('M-15,2 C-7,-40 -9,-80 -13,-116 L13,-116 C9,-80 8,-40 17,2 Q0,8 -15,2Z',grad(-110,0,'#7b4a2b','#b0774c'));line([[0,-90],[-30,-130]],'#8d5733',9);line([[2,-80],[32,-122]],'#8d5733',8);
    if(snowy()){for(const[a,b,q,r]of[[-30,-130,-52,-176],[-30,-130,-14,-186],[32,-122,56,-168],[32,-122,24,-190],[0,-116,4,-206]]){line([[a,b],[q,r]],'#8d5733',6);line([[a,b-4],[q,r-3]],'#fff',3)}return}
    for(const[a,b,r]of[[-46,-140,46],[48,-138,48],[0,-128,54],[-34,-184,46],[36,-186,46],[0,-212,46],[0,-166,60]])E(a+3,b+7,r,r*.9,col[0]);
    for(const[a,b,r]of[[-46,-146,42],[48,-144,44],[-34,-190,42],[36,-192,42],[0,-218,42],[0,-170,56]])EB(a,b,r,r*.88,col[1],mix(col[1],col[0],.75),0,.28);
    curve(-4,-100,-8,-50,-7,-6,'#6b3d2266',3);curve(5,-96,7,-50,8,-8,'#6b3d2255',2.4);
    /* einzelne Blätter: oben Licht, unten Schatten */
    const LB='M-7,0 C-4,-5 4,-5 8,0 C4,4 -4,4 -7,0Z';
    for(let j=0;j<150;j++){const w=seed(j+1)*TAU,r=Math.sqrt(seed(j+200)),X=cos(w)*78*r,Y=-174+sin(w)*74*r,o=(Y+176)/78+X/220;if(Math.hypot(X/88,(Y+176)/84)>1)continue;at(X,Y,()=>D(LB,o<-.25?mix(col[1],'#ffffff',.18+seed(j)*.3):o<.3?mix(col[1],col[0],seed(j)*.6):mix(col[0],INK,.04+seed(j)*.14)),.7+seed(j+50)*.6,undefined,seed(j+90)*TAU)}
    for(let j=0;j<30;j++){const w=j/30*TAU,X=cos(w)*(76+seed(j)*8),Y=-172+sin(w)*(74+seed(j+4)*8);at(X,Y,()=>D(LB,Y<-176?col[1]:col[0]),1,undefined,w+seed(j)*2)}
    if(fruit&&!snowy())for(const[a,b]of[[-44,-150],[12,-196],[46,-152],[0,-146],[-12,-222]])EB(a,b,9,9,fruit,mix(fruit,INK,.35))},s)}
/* Bäume sind aufwendig, darum einmal malen und dann als Bild einsetzen */
const BAUM={};
function tree(x,y,s,i=1,fruit){
  const k=SC*DPR,n=[seaName(),Array.isArray(i)?i:mod(i,3),fruit||'',k.toFixed(2)].join();let b=BAUM[n];
  if(!b){if(Object.keys(BAUM).length>24)for(const z in BAUM)delete BAUM[z];b=BAUM[n]=document.createElement('canvas');b.width=Math.ceil(230*k*1.1);b.height=Math.ceil(300*k*1.1);const old=c;c=b.getContext('2d');c.scale(k*1.1,k*1.1);treeRoh(115,284,1,i,fruit);c=old}
  c.drawImage(b,x-115*s,y-284*s,230*s,300*s)}
/* Grashalme als nahtlose Kachel, nach vorn größer */
const GRAS={};
function halme(y0,y1,x=0){const S=SEA(),k=min(2,SC*DPR),n=seaName()+k.toFixed(2);let b=GRAS[n];
  if(!b){for(const z in GRAS)delete GRAS[z];b=GRAS[n]=document.createElement('canvas');b.width=480*k;b.height=60*k;const old=c;c=b.getContext('2d');c.scale(k,k);const w=snowy();
    for(let j=0;j<(w?46:210);j++){const X=seed(j)*480,h=w?5+seed(j+3)*8:12+seed(j+3)*22,t=(seed(j+9)-.5)*13,col=w?'#a9c3d8':[mix(S.grass[1],'#1f5a3a',.16),S.grass[1],mix(S.grass[0],S.grass[1],.5),mix(S.grass[0],'#ffffff',.22)][j%4];for(const d of[-480,0,480])if(X+d>-20&&X+d<500)haar(X+d,34+seed(j+20)*24,X+d+t*.2,44-h*.6,X+d+t,40+seed(j+20)*20-h,2.6,col+(w?'66':'a8'))}c=old}
  for(let r=0;r<6;r++){const u=r/5,y=lerp(y0,y1,u*u*.55+u*.45),s=.55+u*.75;for(let a=-mod(x+r*137,480*s);a<V.w;a+=480*s)c.drawImage(b,a,y-34*s,480*s,60*s)}}
function flower(x,y,s,col){if(!col||snowy())return;at(x,y,()=>{curve(0,0,3,-14,0,-28,'#3f9a45',4.5);E(9,-11,9,4,'#58b552',-.6);E(-8,-7,8,3.6,'#4aab4b',.6);for(let a=0;a<6;a++)EB(cos(a*TAU/6)*9,-35+sin(a*TAU/6)*9,7.4,7.4,col,mix(col,'#c0406a',.22));EB(0,-35,6,6,'#ffe48a','#f0b43a')},s)}
function tuft(x,y,s,col){at(x,y,()=>{for(const[a,b]of[[-13,-14],[-6,-21],[0,-26],[7,-20],[13,-13]])D(`M${a*.3-2.5},0 Q${a*.5},${b*.6} ${a},${b} Q${a*.5+3},${b*.5} ${a*.3+2.5},0Z`,col)},s)}
function mush(x,y,s){at(x,y,()=>{E(0,2,20,4,'#2f6b3a26');R(-7,-20,14,22,6,'#fff3df');D('M-24,-16 C-22,-46 22,-46 24,-16 Q0,-8 -24,-16Z',ball(0,-26,24,18,'#ee4f5a','#b9283a'));for(const[a,b,r]of[[-11,-24,4],[3,-31,5],[13,-21,3.4]])E(a,b,r,r*.8,'#fff')},s)}
const cap=(x,y,w,h=9)=>{if(snowy()){R(x-3,y-h+3,w+6,h,h/2,'#fff')}};
function fence(x0,x1,y,col='#fff',sh='#e2d6d0'){R(x0-8,y-62,x1-x0+8,11,5,mix(col,sh,.6));R(x0-8,y-30,x1-x0+8,11,5,mix(col,sh,.6));for(let x=x0;x<x1;x+=44){D(`M${x},${y} L${x},${y-74} Q${x+14},${y-98} ${x+28},${y-74} L${x+28},${y}Z`,col);box(x+21,y-76,7,76,sh);cap(x,y-80,28)}}
function rail(x0,x1,y,off=0,col='#b87b4b',sh='#97603a'){for(let x=x0-mod(off,130);x<x1;x+=130){R(x,y-86,17,92,6,col);R(x+11,y-86,6,92,3,sh);cap(x,y-86,17)}for(const h of[74,40]){R(x0,y-h,x1-x0,13,5,col);box(x0,y-h+9,x1-x0,4,sh);if(snowy())box(x0,y-h-3,x1-x0,5,'#fff')}}
function lawn(y,curved,x0=0){const S=SEA();c.fillStyle=grad(y,V.h,S.grass[0],S.grass[1]);if(curved){c.beginPath();c.moveTo(0,y+24);c.quadraticCurveTo(V.w/2,y-12,V.w,y+24);c.lineTo(V.w,V.h);c.lineTo(0,V.h);c.fill()}else c.fillRect(0,y,V.w,V.h-y);halme(y+(curved?34:16),V.h+10,x0)}
function meadow(y0,n,free){const S=SEA();for(let i=0;i<n;i++){const x=seed(i)*V.w,y=y0+Math.pow(seed(i+50),.8)*(V.h-y0);tuft(x,y,.6+(y-y0)/(V.h-y0)*.7,S.tuft[i%2])}for(let i=0;i<n*.45;i++){const x=seed(i+3)*V.w,y=y0+seed(i+77)*(V.h-y0);if(!free||!free(x,y))flower(x,y,.65+seed(i)*.45,S.flower[i%4])}if(seaName()==='herbst')for(let i=0;i<n;i++)at(seed(i+300)*V.w,y0+seed(i+400)*(V.h-y0),()=>D('M-12,8 C-14,-8 0,-16 14,-12 C14,4 4,14 -12,8Z',['#f08a2b','#d9622b','#ffc14a'][i%3]),.7+seed(i)*.5,undefined,seed(i)*6)}
/* Rahmen aus Blättern vorn, gibt Tiefe */
function front(){const S=SEA(),k=snowy()?['#dfecf6','#fff']:[mix(S.grass[1],'#1f5a3a',.35),mix(S.grass[1],'#1f5a3a',.12)];for(const m of[0,1])for(let i=0;i<7;i++){const x=m?V.w+14-i*16:-14+i*16,a=(m?-1:1)*(i*.13-.1);at(x,V.h+14,()=>D('M-13,0 C-22,-50 -8,-96 4,-122 C16,-92 22,-48 13,0Z',k[i%2]),.95-i*.09,undefined,a)}}
const vign=()=>{const g=c.createRadialGradient(V.w/2,V.h*.45,min(V.w,V.h)*.45,V.w/2,V.h*.5,max(V.w,V.h)*.75);g.addColorStop(0,'#4b2a3d00');g.addColorStop(1,'#4b2a3d30');box(0,0,V.w,V.h,g)};
function house(x,y,s,wall,roof,door){at(x,y,()=>{shadow(120,10);R(66-14,-190,26,54,4,'#c98a63');cap(52,-190,26);R(-92,-112,184,114,8,grad(-112,0,mix(wall,'#ffffff',.3),wall));box(52,-104,40,106,INK+'12');D('M-120,-98 L-6,-190 Q0,-194 6,-190 L120,-98 Q124,-90 114,-90 L-114,-90 Q-124,-90 -120,-98Z',grad(-190,-90,mix(roof,'#ffffff',.25),roof));for(let r=0;r<3;r++)for(let i=-3+r;i<4-r;i++)curve(i*26-10,-108-r*24,i*26,-98-r*24,i*26+10,-108-r*24,'#ffffff30',4);if(snowy())D('M-122,-98 L-6,-192 Q0,-198 6,-192 L122,-98 Q100,-112 84,-104 Q60,-120 40,-108 Q10,-126 -14,-110 Q-46,-122 -66,-106 Q-96,-114 -122,-98Z','#fff');
  R(-20,-70,40,72,18,door);R(-14,-62,28,26,12,'#ffffff40');E(12,-28,4,4,'#ffc933');for(const w of[-72,38]){R(w-4,-82,42,42,9,'#fff');R(w,-78,34,34,6,'#a9e0f8');D(`M${w+17},-78 L${w+17},-44 M${w},-61 L${w+34},-61`,null,'#fff',4);R(w-6,-42,46,10,4,mix(roof,'#8d5733',.5));if(!snowy())for(let i=0;i<4;i++)E(w+2+i*10,-46,6,6,['#ff5c8d','#ffc933','#fff','#ff8a2b'][i])}},s)}
function barn(x,y,s){at(x,y,()=>{shadow(170,13);D('M-150,0 L-150,-120 L-96,-196 L0,-232 L96,-196 L150,-120 L150,0Z',grad(-230,0,'#f0636a','#cf3f4d'));for(let i=-140;i<150;i+=24)line([[i,-6],[i,-max(20,abs(i)>96?120:190-abs(i)*.2)]],'#a92f3e33',2);D('M-168,-112 L-104,-206 L0,-246 L104,-206 L168,-112',null,'#fff',17);D('M-168,-106 L-104,-200 L0,-240 L104,-200 L168,-106',null,'#e2d6d0',4);if(snowy())D('M-172,-116 L-106,-214 L0,-256 L106,-214 L172,-116',null,'#f4faff',13);
  R(-56,-112,112,112,6,'#8d3341');D('M-56,-112 L56,0 M56,-112 L-56,0',null,'#fff',9);D('M-56,-112 L56,-112 L56,0 L-56,0Z',null,'#fff',10);R(-28,-188,56,50,9,'#7d2f3b');D('M-28,-188 L28,-188 L28,-138 L-28,-138Z',null,'#fff',8);at(0,-163,()=>D(HEART,'#ffc933'),.36);for(const w of[-118,86]){R(w,-92,34,40,6,'#ffe9b0');D(`M${w+17},-92 L${w+17},-52 M${w},-72 L${w+34},-72`,null,'#fff',5)}},s)}
function pathway(x0,y0,x1,w){c.fillStyle=grad(y0,V.h,snowy()?'#e9eef4':'#f7e4b6',snowy()?'#d5dfe9':'#e9cc8f');c.beginPath();c.moveTo(x0-10,y0);c.bezierCurveTo(x0+V.w*.08,y0+100,x1-w,y0+150,x1-w,V.h);c.lineTo(x1+w,V.h);c.bezierCurveTo(x1+w,y0+190,x0+V.w*.16,y0+110,x0+14,y0);c.fill();for(let i=0;i<16;i++){const t=.25+seed(i+90)*.75,y=y0+(V.h-y0)*t;E(x1+(seed(i)-.5)*w*1.3*t+(x0-x1)*(1-t)*.6,y,9*t+3,4*t+1,'#c9a66a55')}}

/* ---------- Einrichtung ---------- */
const WALL={
  cat:[['Pfirsich','#ffbfa6','#ffcdb8','#ff6f91'],['Himmel','#a9dcf5','#bde6fa','#4b8fd0'],['Minze','#aee6cf','#c2efdc','#3fa98a'],['Flieder','#d3c0f5','#e0d2fa','#a374e6']],
  dog:[['Orange','#ff9f5a','#e88340','#d92d68'],['Blau','#7cc0ee','#5aa3d8','#2f6ea8'],['Grün','#8fd07c','#6fb75c','#38913f'],['Lila','#c3a4f2','#a583de','#7f4fc4']],
  horse:[['Honig','#e6ae74','#c98548','#8d5733'],['Kirsche','#d98a72','#b5604a','#7d3128'],['Birke','#efe0c6','#d3bf9d','#a08660'],['Blau','#a5c6da','#7ea6bf','#48728e']],
  rabbit:[['Grün','#8fd07c','#6fb75c','#4b8fd0'],['Rosa','#ffb3ca','#ef8fae','#d92d68'],['Gelb','#ffdf7a','#eec04c','#e8803a'],['Blau','#a5d4f2','#7cb8e0','#2f6ea8']],
  hen:[['Rot','#ee6b6b','#cc4a50','#fff'],['Gelb','#ffd96b','#e8b840','#e8803a'],['Türkis','#7fd6cb','#58b8ac','#2f8a80'],['Rosa','#ffb3ca','#ef8fae','#a374e6']],
  parrot:[['Dschungel','#b8e8c4','#9cd9ae','#ffc933'],['Sonne','#ffe3a0','#ffd47a','#ff7a59'],['Koralle','#ffc2b0','#ffab96','#3fa98a'],['Nacht','#8f95d8','#7a80c6','#ffd447']]
};
const DTOP=[
  {id:'wimpel',n:'Wimpel',p:8,d(w){curve(0,0,w/2,58,w,0,'#fff',4);for(let i=1;i<12;i++){const t=i/12,x=w*t,y=4*58/2*t*(1-t);D(`M${(x-15).toFixed(0)},${y.toFixed(0)} L${(x+15).toFixed(0)},${y.toFixed(0)} L${x.toFixed(0)},${(y+34).toFixed(0)}Z`,['#ff5c8d','#ffc933','#4bb8ee','#59bd6b'][i%4])}}},
  {id:'lichter',n:'Lichterkette',p:15,d(w){curve(0,0,w/2,66,w,0,'#4b2a3d',3.5);for(let i=1;i<12;i++){const t=i/12,x=w*t,y=4*66/2*t*(1-t)+9;glow(x,y,30,['#ffd86a','#ff9fc0','#9fe0ff'][i%3]);EB(x,y,8,10,['#ffd86a','#ff7fa8','#7fd0ff'][i%3],'#ffffff')}}},
  {id:'lampions',n:'Lampions',p:25,d(w){for(let i=0;i<5;i++){const x=w*(.1+i*.2),l=30+(i%2)*32,k=['#ff5c8d','#ffc933','#59bd6b','#4bb8ee','#a374e6'][i];line([[x,0],[x,l]],INK,3);EB(x,l+28,30,28,k,mix(k,INK,.25));for(const r of[10,22])curve(x-r,l+4,x-r*1.5,l+28,x-r,l+52,'#ffffff55',3),curve(x+r,l+4,x+r*1.5,l+28,x+r,l+52,'#ffffff55',3);R(x-9,l-3,18,7,3,INK);R(x-9,l+53,18,6,3,INK)}}}
];
const DITEM=[
  {id:'blumen',n:'Blumentopf',p:5,d(){shadow(40,7);D('M-34,-44 L34,-44 L26,0 L-26,0Z',ball(0,-22,34,30,'#e2784f','#b0502e'));R(-38,-52,76,14,6,'#ee8f68');for(const[x,h,k]of[[-20,66,'#ff5c8d'],[0,92,'#ffc933'],[20,70,'#a374e6']]){line([[x*.6,-50],[x,-50-h*.7]],'#4aab4b',5);for(let a=0;a<6;a++)EB(x+cos(a*TAU/6)*12,-50-h*.75+sin(a*TAU/6)*12,10,10,k,mix(k,INK,.2));E(x,-50-h*.75,8,8,'#fff3c4')}}},
  {id:'ballons',n:'Ballons',p:8,d(){R(-13,-16,26,16,4,'#8fa3b8');for(const[x,y,k]of[[-34,-170,'#ff5c8d'],[34,-180,'#4bb8ee'],[0,-215,'#ffc933']]){curve(0,-12,x*.4,-80,x,y+34,'#fff',2.5);EB(x,y,29,35,k,mix(k,INK,.25),0,.5);E(x-10,y-14,6,10,'#ffffffa0',.4)}}},
  {id:'kiste',n:'Spielkiste',p:12,d(){shadow(62,8);at(-22,-66,I.ball,.6);at(22,-70,I.star,.55);at(2,-80,I.yarn,.5);R(-56,-58,112,58,9,grad(-58,0,'#a5d4f2','#5aa3d8'));R(-60,-64,120,14,6,'#4b8fd0');at(0,-26,I.heart,.4)}},
  {id:'lampe',n:'Stehlampe',p:15,d(){shadow(34,6);glow(0,-180,110);R(-5,-160,10,156,4,'#c98648');R(-28,-8,56,10,5,'#a9704a');D('M-44,-150 L-26,-206 L26,-206 L44,-150Z',grad(-206,-150,'#fff0b8','#ffc95a'))}},
  {id:'windrad',n:'Windrad',p:18,d(t=0){shadow(22,5);R(-4,-150,8,150,4,'#fff');at(0,-152,()=>{for(let i=0;i<4;i++)at(0,0,()=>D('M0,0 C6,-30 34,-46 46,-34 C34,-26 20,-8 0,0Z',['#ff5c8d','#ffc933','#4bb8ee','#59bd6b'][i]),1.1,undefined,i*TAU/4+t*1.6);E(0,0,8,8,'#fff')})}},
  {id:'teddy',n:'Teddybär',p:22,d(){shadow(56,8);const k='#c98a55',q='#9b6237';for(const m of[-1,1]){EB(m*38,-16,24,18,k,q);E(m*44,-16,11,10,'#f7dcb8');EB(m*42,-62,15,26,k,q,m*-.5);EB(m*30,-134,15,15,k,q);E(m*30,-134,8,8,'#f7dcb8')}EB(0,-46,40,42,k,q);E(0,-42,24,26,'#f7dcb8');EB(0,-108,41,37,k,q);E(0,-98,18,14,'#f7dcb8');E(0,-104,6,5,INK);for(const m of[-1,1])E(m*15,-114,4.6,6,INK);at(0,-68,I.bow,.5)}},
  {id:'brunnen',n:'Springbrunnen',p:35,d(t=0){shadow(78,11);D('M-78,-34 L78,-34 L62,0 L-62,0Z','#c3cede');E(0,-34,78,17,'#e2eaf3');E(0,-34,66,12,'#7fd0f5');R(-9,-104,18,70,5,'#d3dce8');E(0,-104,38,10,'#e2eaf3');E(0,-105,31,7,'#9fe0ff');for(let i=0;i<14;i++){const u=mod(t*.9+i/14,1),m=i%2?1:-1;E(m*u*(26+(i%3)*12),-122-sin(u*3.14)*34+u*u*82,3.6,5,'#7fd0f5')}}},
  {id:'schloss',n:'Spielburg',p:50,d(){shadow(92,11);for(const m of[-1,1]){R(m*62-24,-120,48,120,5,grad(-120,0,'#ffd0de','#f29ab8'));D(`M${m*62-32},-118 L${m*62},-186 L${m*62+32},-118Z`,'#a374e6');line([[m*62,-186],[m*62,-206]],INK,3);D(`M${m*62},-206 L${m*62+22},-198 L${m*62},-190Z`,'#ffc933');R(m*62-8,-92,16,24,8,INK+'aa')}R(-46,-84,92,84,4,grad(-84,0,'#ffe1ea','#f7b3c9'));for(let i=0;i<4;i++)R(-46+i*25,-98,17,18,3,'#ffd0de');D('M-20,0 L-20,-34 C-20,-60 20,-60 20,-34 L20,0Z','#8d5733');at(0,-70,I.heart,.26)}}
];
/* wird nach der Kulisse gezeichnet, damit sich Windrad und Brunnen bewegen */
function decor(k,p,t){
  const d=p.deco||{},w=V.w>760;
  if(d.top){const o=DTOP.find(a=>a.id===d.top);at(-10,topY+(k==='dog'||k==='rabbit'||k==='hen'?6:-4),()=>o.d(V.w+20))}
  for(const[s,x]of[['left',w?.335:.13],['right',w?.665:.87]])if(d[s]){const o=DITEM.find(a=>a.id===d[s]);at(V.w*x,G-(w?28:52),()=>o.d(t),w?.92:.62)}
}

/* ---------- Räume ---------- */
function window_(x,y,s,k){at(x,y,()=>{R(-108,-108,216,240,24,'#4b2a3d1a');R(-104,-104,208,232,22,'#fff');c.save();c.beginPath();c.roundRect(-88,-88,176,200,12);c.clip();const S=SEA(),n=NIGHT();box(-88,-88,176,200,grad(-88,112,mix(S.sky[0],'#2b3278',n*.9),mix(S.sky[1],'#6a6fc0',n*.9)));if(n>.6){for(let i=0;i<9;i++)at(-80+seed(i)*160,-80+seed(i+5)*110,()=>D(STAR,'#fff7d0'),.08);EB(40,-44,20,20,'#fff6d6','#ecd693')}else{glow(44,-40,60,'#fff0a8');EB(44,-40,22,22,'#ffdf5e','#ffbe3a')}cloud(-34,-12,.6);const gr=mix(S.grass[0],'#3a4a90',n*.6),g2=mix(S.grass[1],'#2f3f86',n*.6);E(-40,120,90,46,gr);E(60,128,90,50,g2);c.restore();R(-5,-90,10,204,3,'#fff');R(-90,6,180,10,3,'#fff');R(-122,118,244,20,9,'#fff');R(-122,132,244,6,3,'#e2d6d0');
  both(()=>{D('M-118,-112 L-46,-112 C-50,-30 -72,40 -118,96Z',ball(-90,-40,60,120,k,mix(k,INK,.25)));for(const q of[-104,-88,-70])curve(q,-108,q+4,-30,q-14,(q+130)*-.2+66,'#ffffff30',4)});R(-132,-124,264,16,8,'#c98648');R(-132,-124,264,6,3,'#e5ab6e')},s)}
function floorWood(f,a='#dfa36c',b='#b87544'){box(0,f,V.w,V.h-f,grad(f,V.h,a,b));for(let i=0,y=f;y<V.h;i++,y+=30+i*6){box(0,y,V.w,3,'#8d573355');for(let x=seed(i)*200;x<V.w;x+=240+seed(i+3)*60){box(x,y,3,30+i*6,'#8d573355');curve(x+40,y+12,x+80,y+8,x+130,y+14,'#8d573322',3)}}}
const beam=(x,f)=>{if(NIGHT()>.5)return;c.fillStyle='#fff6c422';c.beginPath();c.moveTo(x-70,f-240);c.lineTo(x+70,f-240);c.lineTo(x+280,V.h);c.lineTo(x-10,V.h);c.fill()};
function plant(x,y,s){at(x,y,()=>{shadow(34,6);for(const[a,l]of[[-1.1,70],[-.7,96],[-.3,112],[.1,120],[.5,104],[.9,84],[1.25,64]])at(0,-46,()=>{D(`M0,0 C-20,${-l*.4} -14,${-l*.85} 0,${-l} C14,${-l*.85} 20,${-l*.4} 0,0Z`,ball(-4,-l*.6,20,l*.5,'#5cbf62','#2f8a4c',.2));line([[0,-6],[0,-l*.82]],'#a8e29a88',2.5)},1,1,a);D('M-30,-50 L30,-50 L23,0 L-23,0Z',ball(0,-28,30,34,'#f7f0e6','#cfc0b0'));R(-33,-56,66,12,5,'#fff')},s)}
const PAL=(k,p)=>WALL[k][p?.deco?.wall||0];

const huette=(q)=>{shadow(132,14);R(-96,-128,192,130,8,grad(-128,0,mix(q[1],'#ffffff',.2),q[1]));for(let y=-100;y<0;y+=28)line([[-94,y],[94,y]],q[2],4);D('M-124,-112 L-6,-214 Q0,-219 6,-214 L124,-112 Q126,-104 116,-104 L-116,-104 Q-126,-104 -124,-112Z',grad(-216,-104,mix(q[3],'#ffffff',.25),q[3]));if(snowy())D('M-126,-112 L-6,-218 Q0,-224 6,-218 L126,-112 Q96,-126 70,-114 Q30,-134 0,-118 Q-40,-134 -70,-114 Q-96,-126 -126,-112Z','#fff');D('M-46,2 L-46,-60 C-46,-112 46,-112 46,-60 L46,2Z','#5e2f1c');D('M-34,2 L-34,-56 C-34,-94 34,-94 34,-56 L34,2Z','#3f1d12');R(-44,-164,88,34,12,'#7d3f20');at(0,-147,I.bone,.5)};
const hasenstall=(q)=>{shadow(120,13);for(const x of[-84,84])R(x-7,-30,14,32,4,'#8d5733');R(-104,-140,208,114,10,grad(-140,-26,mix(q[1],'#ffffff',.2),q[1]));R(-88,-124,112,82,8,'#6b4530');for(let i=0;i<7;i++)line([[-80+i*17,-122],[-80+i*17,-44]],'#e4eef580',3);for(let i=0;i<4;i++)line([[-86,-108+i*18],[22,-108+i*18]],'#e4eef580',3);for(let i=0;i<9;i++)line([[-84+i*12,-44],[-74+i*12,-56]],'#f2cf62',5);R(38,-124,54,82,8,mix(q[1],INK,.15));at(65,-88,()=>D(HEART,'#fff'),.36);D('M-124,-136 L-96,-172 L96,-172 L124,-136 Q124,-130 116,-130 L-116,-130 Q-124,-130 -124,-136Z',grad(-172,-130,mix(q[3],'#ffffff',.25),q[3]));cap(-98,-172,196,12)};
const beet=()=>{E(0,2,130,26,'#7b4a2b');E(0,-4,122,20,'#96603b');if(!snowy())for(let i=0;i<5;i++)at(-88+i*44,-8,()=>{D('M0,6 Q-12,-26 -20,-30 M0,6 Q0,-34 0,-42 M0,6 Q12,-26 20,-30',null,'#4fae4a',7);D('M-9,2 Q0,-6 9,2 L7,8 L-7,8Z','#ff8a2b')});else E(0,-8,112,15,'#fff')};
const sonnenblume=()=>{curve(0,0,5,-60,0,-112,'#4aab4b',9);for(const m of[-1,1])E(m*20,-46,20,9,'#58b552',m*-.5);for(let a=0;a<14;a++)at(0,-124,()=>E(0,-30,8,16,a%2?'#ffc933':'#ffb01f'),1,1,a*TAU/14);EB(0,-124,20,20,'#8d5733','#5e2f1c')};
/* Der Hof hat drei Orte nebeneinander: Haus, Garten und Stall. Hügel und Zaun laufen durch, damit beim Wischen alles zusammenpasst */
const ORTE=[['haus','Haus',['cat','parrot']],['garten','Garten',['dog','rabbit']],['stall','Stall',['horse','hen']]];
function hof(n,S){
  const w=V.w>760,h=w?G-250:max(topY+120,G-H1()*.66),x0=n*V.w,z=w?min(1.7,(h+92-topY)/232):min(1.25,(h+92-topY)/225),m=V.w*.5,y=h+94,schnee=snowy();
  skyBox(h,-9);for(let k=0;k<3;k+=2)sun(V.w*(.84+k-n),max(topY+50,h*.42+40),44);
  for(const[a,b,q]of w?[[.13,40,.9],[.4,86,.7],[.9,30,.8]]:[[.2,34,.6],[.66,62,.5]])for(let k=-1;k<2;k++)cloud(V.w*(a+k+(n+k)*.06),topY+b+(n+k)*8,q);
  hills(h+4,30,mix(S.hill[0],S.sky[1],.35),260,1,x0);hills(h+40,22,S.hill[1],190,3,x0);
  /* Bäume am Rand ragen in den Nachbarort hinein */
  for(const[x,d,g,i,nurW]of[[.07,92,1.2,0],[.93,90,1.3,1],[.24,70,.7,2,1],[.77,66,.62,0,1],[1.06,88,1.15,2],[1.95,90,1.2,0],[1.3,66,.6,1,1],[1.72,64,.62,2,1],[2.05,90,1.15,1],[2.95,88,1.05,0],[2.22,66,.62,2,1]])if(w||!nurW)tree(V.w*(x-n),h+d,w?g:g*.66,i);
  fence(-10,V.w+20,h+98);
  if(n===0)house(m,y,z*1.2,'#ffe9bf','#4b8fd0','#d92d68');
  if(n===1)tree(m,y+4,min(w?1.9:1.4,(h+80-topY)/195),1,'#ff5a4d');
  if(n===2)barn(m,y+4,z);
  lawn(h+80,1);pathway(m,h+84,m,V.w*(w?.15:.17));
  {for(let i=0;i<16;i++){const u=seed(i+20),yy=lerp(h+112,V.h-30,u);E(m+(seed(i+40)-.5)*V.w*.24*u,yy,7+u*8,3+u*3.4,schnee?'#d9e6f0':'#c9a05a77')}}
  if(n===0){
    if(!schnee)for(const k of[-1,1])for(let i=0;i<4;i++)flower(m+k*(44+i*26)*z,y+12+(i%2)*7,w?1:.72,S.flower[i%4]);
    at(V.w*(w?.345:.16),h+(w?128:104),()=>{line([[0,0],[0,-52]],'#a9704a',9);D('M-24,-50 L-24,-72 Q-24,-88 -8,-88 L20,-88 Q36,-88 36,-72 L36,-50Z',ball(0,-74,34,26,'#ff6f8f','#c52a5a'));R(-24,-56,60,6,3,'#a81f4c');line([[36,-74],[36,-98]],'#ffc933',4);R(36,-100,16,11,2,'#ffc933');at(4,-69,()=>D(HEART,'#fff'),.2)},w?1:.66);
  }
  if(n===1){
    at(V.w*(w?.19:.15),h+(w?124:104),()=>huette(WALL.dog[0]),w?.86:.5);at(V.w*(w?.82:.86),h+(w?122:104),()=>hasenstall(WALL.rabbit[0]),w?.86:.5);
    if(w)at(V.w*.645,h+128,beet,.72);birdhouse(V.w*(w?.385:.34),h-10,w?.82:.5);
  }
  if(n===2){
    for(const[a,b]of[[150,0],[186,2],[168,-34]])at(m+a*z*1.06,y+18+b*z,()=>{R(-26,-34,52,34,7,grad(-34,0,'#ffe07a','#d9a52c'));for(const q of[-10,10])line([[q,-34],[q,0]],'#d92d68',3);for(let i=0;i<6;i++)line([[-20+i*7,-26+i%3*8],[-12+i*7,-28+i%3*8]],'#fff0b0',2)},z*.95);
    if(!schnee)for(const[x,s]of w?[[.13,1],[.165,1.2],[.2,.95]]:[[.08,.66],[.15,.8]])at(V.w*x,h+118,sonnenblume,s);
  }
  /* Wimpelkette über dem Weg */
  if(n!==1&&w)for(const k of[-1,1]){const xa=m+k*(n?150:128)*z*(n?1:1.1),ya=y-(n?150:128)*z,xb=m+k*V.w*(n?.45:.43),yb=y-150;const q=u=>[lerp(lerp(xa,(xa+xb)/2,u),lerp((xa+xb)/2,xb,u),u),lerp(lerp(ya,max(ya,yb)+50,u),lerp(max(ya,yb)+50,yb,u),u)];line([...Array(21).keys()].map(i=>q(i/20)),'#fff',3);for(let i=1;i<9;i++){const[x,yy]=q(i/9);D(`M${x-9},${yy} L${x+9},${yy} L${x},${yy+20}Z`,['#ff5c8d','#ffc933','#4bb8ee','#59bd6b','#a374e6'][i%5])}}
  for(const k of[-1,1])if(!schnee)bee(m+k*V.w*.16,h+30+k*14,w?1:.62,k);
  meadow(h+140,V.w/26,x=>x>V.w*.3&&x<V.w*.7);front();
  dusk(h+10,()=>{if(n===0)for(const k of[-55,55])glow(m+k*z*1.2,y-61*z*1.2,w?60:34);if(n===2)for(const k of[-101,103])glow(m+k*z,y+4-72*z,w?60:34)});
}

const BG={
  haus:(p,S)=>hof(0,S), garten:(p,S)=>hof(1,S), stall:(p,S)=>hof(2,S),
  cat(p){
    const f=G-86,q=PAL('cat',p),w=V.w>760;box(0,0,V.w,V.h,grad(0,f,mix(q[1],'#ffffff',.12),q[1]));
    for(let y=30,j=0;y<f;y+=74,j++)for(let x=(j%2)*46+16;x<V.w;x+=92)at(x,y,()=>D(HEART,mix(q[2],'#ffffff',.18)),.24);
    box(0,f-26,V.w,26,'#fff8ee');box(0,f-6,V.w,6,'#e8cbb0');floorWood(f);
    const wx=w?V.w*.2:V.w*.24;window_(wx,f-(w?330:400),w?1:.8,q[3]);beam(wx,f);
    if(V.w>1000)at(V.w*.76,f-300,()=>{R(-130,6,260,15,7,'#a9704a');R(-130,0,260,15,7,'#d99a63');for(const[x,h,k]of[[-112,66,'#4b8fd0'],[-86,78,'#ffc933'],[-60,58,'#a374e6'],[-36,72,'#59bd6b']]){R(x,-h,22,h,5,grad(-h,0,mix(k,'#ffffff',.2),k));box(x+4,-h+12,14,5,'#ffffff80')}at(20,-34,I.ball,.8);plant(88,0,.62)});
    at(w?V.w*.9:V.w*.93,G-24,()=>{shadow(104,14);R(-88,-20,176,24,11,'#a374e6');for(const x of[-42,42]){R(x-15,-196,30,178,6,grad(0,0,'#e8c99a','#d9b57e'));R(x-15,-196,30,178,6,'#e3c08c');for(let y=-186;y<-26;y+=12)line([[x-13,y],[x+13,y+5]],'#c79f66',4)}R(-94,-214,188,26,13,'#c09bf5');R(-94,-196,188,8,4,'#a374e6');R(-66,-306,30,94,6,'#e3c08c');for(let y=-298;y<-216;y+=12)line([[-64,y],[-38,y+5]],'#c79f66',4);R(-96,-326,104,24,12,'#c09bf5');line([[60,-190],[60,-150]],'#fff',3);EB(60,-138,14,14,'#ff7fa5','#d92d68')},w?1:.72);
    E(V.w/2,G+18,min(330,V.w*.47),58,'#4b2a3d22');E(V.w/2,G+14,min(330,V.w*.47),56,mix(q[3],INK,.12));E(V.w/2,G+12,min(312,V.w*.44),49,mix(q[3],'#ffffff',.35));E(V.w/2,G+12,min(250,V.w*.36),37,mix(q[3],'#ffffff',.55));
    DET.cat(V.w>760,f);vign();
  },
  dog(p,S){
    const h=G-190,q=PAL('dog',p),w=V.w>760;skyBox(h,.86,130+(w?0:110));hills(h-20,26,mix(S.hill[0],S.sky[1],.3),230,2);hills(h+20,16,S.hill[1],170,4);
    tree(V.w*.04,h+92,1.25,1,'#ff5a4d');tree(V.w*.98,h+80,1.05,0);tree(V.w*.62,h+62,.6,2);fence(-10,V.w+20,h+104);lawn(h+96);
    for(let x=0;x<V.w;x+=22)tuft(x,h+106,.9,mix(S.grass[0],S.tuft[1],.4));
    at(w?V.w*.2:V.w*.17,G-34,()=>huette(q),w?1:.66);
    meadow(h+134,V.w/34,x=>x<V.w*.7);DET.dog(V.w>760,h);front();dusk(h);
  },
  horse(p){
    const f=G-80,q=PAL('horse',p),w=V.w>760;box(0,0,V.w,V.h,q[1]);
    for(let x=0,i=0;x<V.w;x+=70,i++){box(x,0,70,f,mix(q[1],i%3?'#ffffff':q[2],[.08,.12,.05][i%3]*2));box(x,0,4,f,q[2]);curve(x+20,0,x+26,f*.5,x+18,f,q[2]+'33',3);curve(x+46,0,x+40,f*.4,x+50,f,q[2]+'33',3);if(seed(i)>.5){E(x+36,seed(i+4)*f,6,10,q[2]);E(x+36,seed(i+4)*f,3,6,mix(q[2],INK,.3))}}
    const g=min(V.w*.62,560),x=V.w/2-g/2,y=max(60,f-430),arch=()=>{c.beginPath();c.moveTo(x,f);c.lineTo(x,y+100);c.quadraticCurveTo(x,y,x+100,y);c.lineTo(x+g-100,y);c.quadraticCurveTo(x+g,y,x+g,y+100);c.lineTo(x+g,f)},S=SEA();
    c.save();arch();c.clip();box(x,y,g,f-y,grad(y,f,S.sky[0],S.sky[1]));sun(x+g*.8,y+90,34);cloud(x+g*.24,y+110,.9);hills(f-110,22,mix(S.hill[0],S.sky[1],.3),160,1);tree(x+g*.12,f-52,.7,1);tree(x+g*.94,f-56,.6,0);hills(f-52,12,S.grass[0],130,3);rail(x,x+g,f-14,0,'#fff','#e2d6d0');if(NIGHT())dusk(0);if(NIGHT()>.5)for(let i=0;i<16;i++)at(x+seed(i)*g,y+20+seed(i+8)*170,()=>D(STAR,'#fff7d0'),.1);c.restore();
    arch();c.strokeStyle=mix(q[3],INK,.25);c.lineWidth=30;c.stroke();arch();c.strokeStyle=q[3];c.lineWidth=22;c.stroke();
    box(0,0,V.w,36,mix(q[3],INK,.2));box(0,0,V.w,22,q[3]);
    for(const lx of w?[V.w*.14,V.w*.86]:[]){line([[lx,30],[lx,104]],INK,5);glow(lx,138,110);R(lx-22,104,44,60,10,'#ffe9a0');R(lx-27,98,54,13,6,INK);R(lx-27,158,54,11,5,INK);at(lx,136,()=>D('M0,18 C-16,6 -8,-6 0,-20 C8,-6 16,6 0,18Z','#ff9f3a'))}
    box(0,f,V.w,V.h-f,grad(f,V.h,'#f7da7a','#cf9c34'));box(0,f,V.w,16,'#8d573330');
    for(let i=0;i<V.w/6;i++){const a=seed(i)*V.w,b=f+seed(i+200)*(V.h-f),r=(seed(i+400)-.5)*1.4;line([[a,b],[a+cos(r)*30,b+sin(r)*14]],['#ffeaa0','#c08c28','#f2cf62'][i%3],4)}
    const bale=(bx,by,s)=>at(bx,by,()=>{shadow(94,10);R(-84,-92,168,94,16,grad(-92,0,'#f7d466','#d3a130'));for(let i=0;i<30;i++)line([[-74+i*5,-80+seed(i)*70],[-60+i*5,-74+seed(i)*70]],i%2?'#ffeaa0':'#c9952c',3);for(const a of[-40,40])line([[a,-92],[a,0]],'#d92d68',7)},s);
    if(w){bale(V.w*.1,G-14,1.1);bale(V.w*.1+20,G-114,.95);bale(V.w*.91,G-10,1.1)}else bale(V.w*.03,G-44,.8);
    at(w?V.w*.8:V.w*.95,G-6,()=>{shadow(46,8);D('M-42,-66 L42,-66 L32,0 L-32,0Z',ball(-6,-36,42,42,'#4b9be0','#2f6ea8'));E(0,-66,42,10,'#a9e0f8');E(-8,-67,20,4,'#fff');D('M-42,-66 C-40,-120 40,-120 42,-66',null,'#8fa3b8',6)});
    if(V.w>1000)at(V.w*.225,f-190,I.hoof,.9);DET.horse(V.w>760,f);vign();
  },
  rabbit(p,S){
    const h=G-200,q=PAL('rabbit',p),w=V.w>760;skyBox(h,.16,topY+90);hills(h-10,24,mix(S.hill[0],S.sky[1],.3),210,5);hills(h+26,14,S.hill[1],150,1);tree(V.w*.93,h+84,1.2,2);tree(V.w*.36,h+60,.65,0);tree(V.w*.05,h+78,.9,1);lawn(h+72);
    /* Stall */
    at(w?V.w*.18:V.w*.16,G-40,()=>hasenstall(q),w?1:.64);
    /* Gemüsebeet */
    at(w?V.w*.83:V.w*.86,G-34,beet,w?1:.62);
    mush(V.w*.69,h+112,1);mush(V.w*.72,h+122,.7);meadow(h+110,V.w/30,x=>x>V.w*.3&&x<V.w*.7);DET.rabbit(V.w>760,h);front();dusk(h);
  },
  hen(p,S){
    const h=G-200,q=PAL('hen',p),w=V.w>760;skyBox(h,.5,topY+80);hills(h-14,22,mix(S.hill[0],S.sky[1],.3),240,3);hills(h+24,14,S.hill[1],160,2);tree(V.w*.98,h+84,1.15,0);tree(V.w*.42,h+58,.55,1);
    for(let x=0;x<V.w;x+=90){R(x,h+4,9,96,4,'#b87b4b');cap(x,h+4,9)}c.strokeStyle='#ffffff90';c.lineWidth=2;c.beginPath();for(let x=-100;x<V.w+100;x+=22){c.moveTo(x,h+14);c.lineTo(x+80,h+94);c.moveTo(x+80,h+14);c.lineTo(x,h+94)}c.stroke();
    lawn(h+92);E(V.w/2,G+16,min(V.w*.52,430),70,snowy()?'#dfe8f1':'#f0d49a');E(V.w/2,G+14,min(V.w*.47,400),58,snowy()?'#eef4fa':'#f8e3b4');
    for(let i=0;i<22;i++)E(V.w/2+(seed(i)-.5)*min(V.w*.8,680),G-22+seed(i+9)*74,5,3,'#c9a05a66');
    at(w?V.w*.19:V.w*.17,G-30,()=>{shadow(124,13);for(const x of[-74,74])R(x-7,-58,14,60,4,'#8d5733');D('M-20,-60 L16,-60 L-44,4 L-78,4Z','#c98648');for(let i=0;i<5;i++)line([[-28-i*10,-50+i*11],[8-i*11,-50+i*11]],'#8d5733',4);R(-100,-184,200,128,9,grad(-184,-56,mix(q[1],'#ffffff',.2),q[1]));for(let x=-78;x<90;x+=26)line([[x,-178],[x,-62]],q[2],3);D('M-38,-58 L-38,-104 C-38,-138 22,-138 22,-104 L22,-58Z','#5e2f1c');R(42,-128,40,40,7,'#fff');R(47,-123,30,30,4,'#a9e0f8');D('M-126,-178 L-6,-262 Q0,-267 6,-262 L126,-178 Q128,-168 118,-168 L-118,-168 Q-128,-168 -126,-178Z',grad(-262,-168,'#c98a63','#8d5733'));if(snowy())D('M-126,-180 L-6,-266 Q0,-272 6,-266 L126,-180 Q60,-200 0,-184 Q-60,-200 -126,-180Z','#fff');at(0,-206,I.egg,.5)},w?1:.62);
    if(!snowy())for(const[x,s]of w?[[.8,1.2],[.85,1.5],[.9,1.15]]:[[.9,.9]])at(V.w*x,h+118,sonnenblume,s);
    meadow(h+126,V.w/34,x=>x>V.w*.18&&x<V.w*.82);DET.hen(V.w>760,h);front();dusk(h);
  },
  parrot(p){
    const f=G-74,q=PAL('parrot',p),w=V.w>760;box(0,0,V.w,V.h,grad(0,f,mix(q[1],'#ffffff',.2),q[1]));
    for(let y=20,j=0;y<f;y+=96,j++)for(let x=(j%2)*60;x<V.w+60;x+=120)at(x,y,()=>{for(const a of[-.7,0,.7])at(0,30,()=>D('M0,0 C-14,-20 -10,-46 0,-54 C10,-46 14,-20 0,0Z',q[2]),1,1,a)},.9);
    window_(w?V.w*.78:V.w*.76,f-(w?320:400),w?1.05:.78,q[3]);
    /* Freisitz und Schaukel */
    at(w?V.w*.2:V.w*.17,G-20,()=>{shadow(92,13);for(let i=0;i<9;i++)curve(-80+i*20,-20,-76+i*19,-190,0,-302,'#d9a52c',5);R(-88,-26,176,28,9,'#ffc933');R(-88,-26,176,9,5,'#ffe48a');line([[-82,-120],[82,-120]],'#d9a52c',5);line([[-70,-200],[70,-200]],'#d9a52c',5);R(-36,-104,58,82,6,mix(q[1],INK,.12));E(0,-306,13,13,'#ffc933');for(let i=0;i<4;i++)at(-60+i*40,-30,()=>flower(0,0,.7,'#ff5c8d'))},w?1:.66);
    if(w)at(V.w*.38,0,()=>{line([[-40,0],[-40,topY+110]],'#c98648',5);line([[40,0],[40,topY+110]],'#c98648',5);R(-56,topY+106,112,13,6,'#a9704a')});
    floorWood(f,'#e8c08c','#c08d56');beam(V.w*.7,f);plant(V.w*(w?.93:.95),G-6,w?1.7:1);plant(V.w*(w?.05:.03),G+4,w?1.5:.9);if(w)plant(V.w*.62,G-40,1);
    E(V.w/2,G+16,min(290,V.w*.44),50,'#4b2a3d1c');E(V.w/2,G+12,min(290,V.w*.44),48,mix(q[3],'#ffffff',.25));E(V.w/2,G+12,min(230,V.w*.35),36,mix(q[3],'#ffffff',.6));DET.parrot(V.w>760,f);vign();
  },
  /* Tierarztpraxis */
  praxis(){
    const f=G-60,w=V.w>760,sh=f-158;
    /* Wand: oben Tapete mit Pfötchen, unten Kacheln */
    box(0,0,V.w,V.h,grad(0,f,'#d8f5ec','#b4e6d8'));
    for(let y=topY+10,r=0;y<sh-20;y+=62,r++)for(let x=(r%2)*42-10;x<V.w+40;x+=84)at(x,y,()=>{E(0,5,8,6.5,'#ffffff70');for(const q of[-8,0,8])E(q,q?-3:-7,3,4,'#ffffff70')},1,1,.25);
    box(0,sh,V.w,158,'#7fcdb9');for(let y=0;y<3;y++)for(let x=-(y%2)*36;x<V.w;x+=72){const k=seed(x*3+y*11);R(x+2,sh+10+y*49,68,45,7,['#a5e2d2','#98dac8','#8fd4c1','#aee7d8'][Math.floor(k*4)]);R(x+8,sh+15+y*49,34,5,2.5,'#ffffff55');if(k>.86)at(x+36,sh+33+y*49,()=>D(HEART,'#ffffffb0'),.2)}
    box(0,sh-4,V.w,14,'#fff');box(0,sh+8,V.w,4,'#4b2a3d14');box(0,f-9,V.w,9,'#f4fbf8');
    /* Boden mit hellen Fliesen */
    box(0,f,V.w,V.h-f,'#fdf3dc');const N=9,rows=[...Array(N+1).keys()].map(i=>f+(V.h-f)*Math.pow(i/N,1.7)),fx=(x,y)=>V.w/2+(x-V.w/2)*(.8+.9*(y-f)/(V.h-f)),st=w?84:58;
    for(let r=0;r<N;r++)for(let i=-14;i<15;i++)if(mod(i+r,2)){const x=V.w/2+i*st,y1=rows[r],y2=rows[r+1];D(`M${fx(x,y1)},${y1} L${fx(x+st,y1)},${y1} L${fx(x+st,y2)},${y2} L${fx(x,y2)},${y2}Z`,'#f3dfba')}
    box(0,f,V.w,26,grad(f,f+26,'#4b2a3d2e','#4b2a3d00'));
    window_(w?V.w*.15:V.w*.13,f-(w?300:390),w?.9:.6,'#ff8fb0');
    DET.praxis(w,f);
    /* Untersuchungslampe */
    line([[V.w/2,0],[V.w/2,topY+26]],'#8fa3b8',9);moebel(()=>umriss(()=>{D(`M${V.w/2-88},${topY+66} Q${V.w/2},${topY-22} ${V.w/2+88},${topY+66}Z`,'#ff8fb0');D(`M${V.w/2-62},${topY+52} Q${V.w/2-30},${topY+8} ${V.w/2-6},${topY+14}`,null,'#ffc3d4',7)}));E(V.w/2,topY+66,86,13,'#fff7cf');c.fillStyle=grad(topY+66,G+40,'#fffbe08c','#fffbe020');c.beginPath();c.moveTo(V.w/2-80,topY+68);c.lineTo(V.w/2+80,topY+68);c.lineTo(V.w/2+250,G+40);c.lineTo(V.w/2-250,G+40);c.fill();
    vign();
  },
  /* Teich zum Angeln */
  teich(p,S){
    const h=G-330;skyBox(h,.8,topY+70);hills(h+10,20,S.hill[0],200,2);tree(V.w*.08,h+70,.9,1);tree(V.w*.94,h+66,.8,0);box(0,h+56,V.w,V.h,S.grass[0]);box(0,h+84,V.w,V.h,grad(h+84,V.h,'#7fd6f2','#1f6fae'));
    for(let i=0;i<26;i++){const y=h+100+seed(i)*30;curve(seed(i+7)*V.w,y,seed(i+7)*V.w+22,y-5,seed(i+7)*V.w+44,y,'#ffffff80',3)}
    for(let i=0;i<9;i++){const x=(i<5?i*30:V.w-(i-5)*34);line([[x,h+110],[x+8,h+30+seed(i)*30]],'#4aab4b',6);R(x+3,h+24+seed(i)*30,11,30,5,'#8d5733')}
    for(let i=0;i<V.w/60;i++){const x=seed(i+20)*V.w;for(let j=0;j<3;j++)curve(x+j*12,V.h,x+j*12+16,V.h-50,x+j*12-6,V.h-70-seed(i+j)*50,j%2?'#2f9a6a':'#3fae7a',8);E(x+60,V.h-6,34,16,'#d8c08a')}dusk(h);
  }
};
const H1=()=>G-topY;
const cache={};
function backdrop(name,px,p){
  const key=[name,V.w,V.h,G,topY,px,seaName(),NIGHT(),p?.deco?.wall||0].join();
  if(cache[name]?.key!==key){const e=document.createElement('canvas');e.width=Math.ceil(V.w*px);e.height=Math.ceil(V.h*px);const o=c;c=e.getContext('2d');c.scale(px,px);BG[name](p,SEA());c=o;const names=Object.keys(cache);if(names.length>4&&!cache[name])delete cache[names[0]];cache[name]={key,e}}
  c.drawImage(cache[name].e,0,0,V.w,V.h);
}
/* Lebendige Luft: Blütenblätter, Laub, Schnee, Schmetterlinge, Glühwürmchen */
function air(t,indoor,n=1){
  if(indoor)return;const f=SEA().fall,k=Math.ceil(V.w/70*n);
  if(f)for(let i=0;i<k;i++){const sp=f==='snow'?46:34,y=mod(seed(i)*V.h+t*(sp+seed(i+4)*24),V.h+40)-20,x=mod(seed(i+11)*V.w+sin(t*.8+i)*46+t*12,V.w+40)-20;
    if(f==='snow')E(x,y,3+seed(i)*3.4,3+seed(i)*3.4,'#fff');else at(x,y,()=>f==='petal'?E(0,0,8,5,'#ffc4d8'):D('M-12,8 C-14,-8 0,-16 14,-12 C14,4 4,14 -12,8Z',['#f08a2b','#d9622b','#ffc14a'][i%3]),.8+seed(i)*.3,undefined,t*(1+seed(i))+i)}
  if(NIGHT()>.6){if(!snowy())for(let i=0;i<9;i++){const x=V.w*(.1+.8*seed(i+60))+sin(t*.6+i*2)*50,y=G-60-seed(i+61)*200+cos(t*.8+i)*30;alpha(.5+.5*sin(t*2+i),()=>glow(x,y,16,'#f4ff9a'))}}
  else if(!snowy())for(let i=0;i<2;i++){const x=mod(V.w*(.2+.5*i)+t*(26+i*9)+sin(t+i)*60,V.w+80)-40,y=G-210+i*70+sin(t*1.7+i*3)*40,a=.35+abs(sin(t*11+i))*.65;at(x,y,()=>{both(()=>at(2,0,()=>{E(10,-7,11,9,['#ff8fc2','#ffd447'][i],.3);E(8,7,8,7,['#ffb3d6','#ffe48a'][i],-.3)},a,1));line([[0,-9],[0,9]],INK,3.4)},.9,undefined,sin(t*2+i)*.3)}
}

/* ---------- Laufende Kulissen, x = Kameraposition ---------- */
function strip(x,step,par,fn){const o=x*par;for(let i=Math.floor((o-200)/step);i<=(o+V.w+200)/step;i++)fn(i*step-o,i)}
function runWorld(kind,x,t){
  const h=G-170,S=SEA(),fl=S.flower;skyBox(h,.8,topY+90);
  strip(x+t*30,420,.12,(a,i)=>cloud(a,topY+50+seed(i)*110,.8+seed(i+7)*.6));
  hills(h-40,34,mix(S.hill[0],S.sky[1],.35),240,1,x*.2);
  if(kind==='dog'){
    strip(x,330,.4,(a,i)=>house(a,h+36,.8+seed(i)*.26,['#ffb08f','#ffdb8a','#a3d3f5','#fab8d0'][mod(i,4)],['#c63f4c','#4b8fd0','#8a5bd0','#d9743a'][mod(i,4)],['#4b8fd0','#d92d68','#ffc933','#3fa98a'][mod(i,4)]));
    hills(h+34,10,S.grass[0],150,2,x*.6);
    strip(x,300,.7,(a,i)=>tree(a+seed(i)*90,h+86,.8+seed(i+2)*.35,i));
    box(0,h+76,V.w,V.h,grad(h+76,G,S.grass[0],mix(S.grass[0],S.grass[1],.5)));halme(h+92,G-40,x);
    strip(x,170,1,(a,i)=>flower(a+seed(i)*100,h+112,.8,fl[mod(i,4)]));
    box(0,G-50,V.w,104,grad(G-50,G+54,snowy()?'#eef3f8':'#fae6bc',snowy()?'#dbe5ee':'#ecd19a'));box(0,G+42,V.w,12,snowy()?'#c5d3e0':'#d6b478');
    strip(x,96,1,(a,i)=>E(a+seed(i)*60,G-34+seed(i+8)*66,9,4,'#c9a66a66'));
    box(0,G+54,V.w,V.h,mix(S.grass[0],S.grass[1],.6));halme(G+74,V.h+20,x);strip(x,64,1,(a,i)=>tuft(a+seed(i)*40,G+72+seed(i+3)*90,1.2,S.tuft[mod(i,2)]));
  }else{
    hills(h+6,24,S.hill[1],200,2,x*.35);
    strip(x,420,.5,(a,i)=>tree(a+seed(i)*200,h+58,.7+seed(i+2)*.4,i));
    if(kind==='show')strip(x,900,.7,(a,i)=>at(a,h+66,()=>tribuene(t),V.w<700?.8:1));
    lawn(h+46,0,x);
    rail(0,V.w,h+118,x*.8,'#fff','#e2d6d0');
    strip(x,58,1,(a,i)=>tuft(a+seed(i)*30,G-34+seed(i+3)*180,1.1,S.tuft[mod(i,2)]));
    strip(x,130,1,(a,i)=>flower(a+seed(i)*80,(i%2?G+60:G-46)+seed(i+5)*24,.9,fl[mod(i,4)]));
    if(kind==='rabbit')strip(x,380,1,(a,i)=>mush(a+seed(i)*200,G-40,.7));
  }
  dusk(h);
}
