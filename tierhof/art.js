'use strict';
/* Zeichenwerkzeuge, Icons, Tiere und Zubehör. Alles wird auf den aktuellen Kontext c gemalt. */
let c;
const INK='#4b2a3d', TAU=Math.PI*2;
const sin=Math.sin, cos=Math.cos, abs=Math.abs, min=Math.min, max=Math.max, rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a=0,b=1)=>max(a,min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;
/* Umriss wie im Bilderbuch: die Gruppe erst als dunkle, etwas größere Fläche, dann normal darüber.
   UM = der dunkle Durchgang läuft gerade, KL = Linienfarbe, KW = Linienstärke, KT = Maßstab der Figur, eng = nur in diesem Bereich */
let UM=0,KL=INK,KT=1;const KW=3.1;
function umriss(fn,eng){
  if(UM)return fn();
  const k=c,p=CanvasRenderingContext2D.prototype,w=max(KW*KT,1.5)*2,col=KL,z=()=>{const t=k.getTransform();return Math.sqrt(abs(t.a*t.d-t.b*t.c))||1};
  UM=1;k.save();if(eng){k.beginPath();k.rect(...eng);k.clip()}
  k.fill=function(...q){const f=k.fillStyle;if(typeof f==='string'&&f[0]!=='#')return;const s=k.strokeStyle,l=k.lineWidth,j=k.lineJoin;k.fillStyle=k.strokeStyle=col;k.lineWidth=w/z();k.lineJoin='round';p.fill.apply(k,q);p.stroke.apply(k,q);k.fillStyle=f;k.strokeStyle=s;k.lineWidth=l;k.lineJoin=j};
  k.stroke=function(...q){const s=k.strokeStyle,l=k.lineWidth;if(typeof s==='string'&&s[0]!=='#'||l*z()/KT<4.4)return;k.strokeStyle=col;k.lineWidth=l+w/z();p.stroke.apply(k,q);k.strokeStyle=s;k.lineWidth=l};
  try{fn()}finally{delete k.fill;delete k.stroke;k.restore();UM=0}
  fn();
}
/* Figur mit eigener Linienfarbe zeichnen */
function figur(farbe,fn){const o=[KL,KT],t=c.getTransform();KL=farbe;KT=Math.sqrt(abs(t.a*t.d-t.b*t.c))||1;fn();[KL,KT]=o}
/* Fläche mit klarer Schattenkante: Schatten unten rechts, Licht von oben links */
const zelle=(d,col,dk,dx=-5,dy=-10)=>{D(d,mix(col,dk,.72));inside(d,()=>at(dx,dy,()=>D(d,col)))};
/* Merkzettel mit Grenze: zwei Hefte, das ältere wird weggeworfen. So wächst der Speicher auch nach Stunden nicht */
const merke=(fn,n)=>{let neu=new Map,alt=new Map;const f=k=>{let v=neu.get(k);if(v===undefined){v=alt.get(k);if(v===undefined)v=fn(k);if(neu.size>=n){alt=neu;neu=new Map}neu.set(k,v)}return v};f.zahl=()=>neu.size+alt.size;return f};
const P=merke(d=>new Path2D(d),1500);
const E=(x,y,rx,ry,f,r=0)=>{c.beginPath();c.ellipse(x,y,max(0,rx),max(0,ry),r,0,TAU);c.fillStyle=f;c.fill()};
const D=(d,f,s,w)=>{const p=P(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke(p)}};
const R=(x,y,w,h,r,f)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill()};
const line=(pts,s,w)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle=s;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()};
const curve=(x0,y0,x1,y1,x2,y2,s,w)=>{c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x1,y1,x2,y2);c.strokeStyle=s;c.lineWidth=w;c.lineCap='round';c.stroke()};
const at=(x,y,fn,sx=1,sy=sx,r=0)=>{c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(sx,sy);fn();c.restore()};
const both=fn=>{fn(1);c.save();c.scale(-1,1);fn(-1);c.restore()};
const inside=(d,fn)=>{if(UM)return;c.save();c.clip(P(d));fn();c.restore()};
const alpha=(a,fn)=>{c.save();c.globalAlpha*=a;fn();c.restore()};

/* Farben mischen und räumlich wirkende Füllungen */
const mixM=merke(k=>{const[a,b,t]=k.split(' '),p=h=>{if(h.length<6)h='#'+[...h.slice(1,4)].map(q=>q+q).join('');return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))},x=p(a),y=p(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')},3000), mix=(a,b,t)=>mixM(a+' '+b+' '+t);
function ball(x,y,rx,ry,col,dark,li=.34){const g=c.createRadialGradient(x-rx*.35,y-ry*.55,0,x,y,max(rx,ry)*1.18);g.addColorStop(0,mix(col,'#ffffff',li));g.addColorStop(.45,col);g.addColorStop(1,dark);return g}
const EB=(x,y,rx,ry,col,dark,r=0,li)=>{const f=ball(x,y,rx,ry,col,dark,li);E(x,y,rx,ry,f,r)};
const ticks=(l,col,w=3)=>{if(UM&&w<7)return;for(const[x,y,a,n]of l)curve(x,y,x+cos(a)*n*.5+sin(a)*n*.18,y+sin(a)*n*.5-cos(a)*n*.18,x+cos(a)*n,y+sin(a)*n,col,w)};

const HEART='M0,38 C-60,0 -44,-40 -20,-38 C-8,-37 0,-26 0,-20 C0,-26 8,-37 20,-38 C44,-40 60,0 0,38Z';
const STAR='M0,-44 L13,-15 L44,-12 L21,9 L28,40 L0,24 L-28,40 L-21,9 L-44,-12 L-13,-15Z';

/* Icons im Feld -50..50 */
const I={
  blume(){curve(0,4,-4,24,0,42,'#3f9a45',7);E(13,28,13,6,'#58b552',-.5);for(let i=0;i<6;i++)at(0,-12,()=>E(0,-17,11,14,'#ff7fa8'),1,1,i*TAU/6);E(0,-12,11,11,'#ffd447')},
  scheune(){D('M-34,38 L-34,-4 L-20,-28 L0,-38 L20,-28 L34,-4 L34,38Z','#e9525b');D('M-40,0 L-23,-30 L0,-42 L23,-30 L40,0',null,'#8d3341',7);R(-16,8,32,30,3,'#8d3341');D('M-16,8 L16,38 M16,8 L-16,38',null,'#fff',4);at(0,-12,()=>D(HEART,'#ffc933'),.22)},
  geschenk(){D('M-34,-6 L34,-6 L31,40 L-31,40Z','#ff7fa8');D('M10,-6 L34,-6 L31,40 L10,40Z','#e8608f');R(-7,-6,14,46,0,'#ffe48a');R(-40,-20,80,18,5,'#ff5c8d');R(-8,-20,16,18,0,'#ffd447');both(()=>D('M2,-20 C4,-44 34,-46 32,-30 C30,-20 14,-19 2,-20Z','#ffd447','#e09a1c',3));E(0,-22,7,7,'#ffb01f')},
  karten(){at(-12,2,()=>{R(-20,-30,40,60,7,'#a374e6');R(-15,-25,30,50,5,'#c9a8f5');at(0,0,I.star,.36)},1,1,-.22);at(14,4,()=>{R(-20,-30,40,60,7,'#fff');at(0,0,I.heart,.5)},1,1,.2)},
  boot(){D('M-24,-42 L8,-42 L8,6 L34,14 Q42,34 32,34 L-24,34Z',ball(-8,-10,36,44,'#ffd447','#e09a1c'));R(-28,-46,40,13,6,'#ffe48a');R(-27,28,63,11,5,'#c97f1c')},
  nest(){for(const m of[-1,0,1])EB(m*17,-14-(m?0:7),14,18,m?'#fff3df':'#ffe0c0','#d9b48c',m*.2);D('M-46,-6 L46,-6 C44,30 20,38 0,38 C-20,38 -44,30 -46,-6Z',ball(-8,6,48,30,'#dba468','#96603b'));for(let i=0;i<6;i++)line([[-42+i*3,2+i*5],[40-i*4,-2+i*6]],i%2?'#f2cf62':'#b87b4b',4)},
  heart(){D(HEART,'#ff5c8d');E(-20,-20,8,6,'#ffb3ca',-.6)},
  star(){D(STAR,'#ffc933','#ffc933',8);D('M0,-44 L13,-15 L44,-12 L21,9 L28,40 L0,24Z','#ffb01f')},
  home(){D('M-40,2 L0,-36 L40,2',null,'#d92d68',11);R(-27,-2,54,40,7,'#ff9dbb');R(-9,12,18,26,5,INK)},
  close(){line([[-20,-20],[20,20]],INK,11);line([[20,-20],[-20,20]],INK,11)},
  sound(){D('M-34,-13 L-18,-13 L4,-32 L4,32 L-18,13 L-34,13Z',INK,INK,6);D('M18,-15 Q28,0 18,15 M30,-26 Q48,0 30,26',null,INK,7)},
  mute(){D('M-34,-13 L-18,-13 L4,-32 L4,32 L-18,13 L-34,13Z',INK,INK,6);line([[20,-12],[42,12]],INK,7);line([[42,-12],[20,12]],INK,7)},
  hand(){D('M-14,40 C-34,26 -40,8 -38,0 C-36,-8 -26,-6 -20,4 L-20,-26 C-20,-36 -7,-36 -7,-26 L-6,-34 C-6,-45 8,-45 8,-34 L9,-28 C10,-38 22,-37 22,-27 L23,-14 C25,-22 36,-20 36,-11 C37,12 36,28 22,40Z','#ffd3ae','#e59f72',4);D('M-7,-26 L-6,-4 M8,-30 L8,-5 M22,-24 L22,-3',null,'#e59f72',3)},
  bowl(){D('M-30,2 Q-24,-24 0,-24 Q24,-24 30,2Z','#c98648');for(const[x,y]of[[-14,-10],[2,-17],[15,-8],[-2,-5]])E(x,y,6,5,'#e8a968');D('M-42,0 L42,0 L33,32 Q32,36 28,36 L-28,36 Q-32,36 -33,32Z','#ff5c8d');E(0,0,42,7,'#ff8db0');E(0,-1,34,4,'#a96a33');at(0,20,()=>D(HEART,'#fff'),.22)},
  fish(){D('M18,0 L44,-22 Q38,0 44,22Z','#3fa8d8');D('M-42,2 C-26,-28 10,-26 26,0 C10,28 -26,28 -42,2Z','#62c4ec');D('M-36,6 C-22,20 8,22 24,2 C10,28 -26,28 -36,6Z','#c8eefb');E(-22,-5,6,6,'#fff');E(-23,-5,3.4,3.4,INK);D('M-8,-12 Q0,0 -8,12',null,'#3fa8d8',4)},
  chicken(){D('M14,14 L34,34',null,'#fff3df',11);E(33,40,7,7,'#fff3df');E(40,33,7,7,'#fff3df');D('M24,20 C10,38 -26,26 -34,0 C-40,-24 -18,-42 6,-32 C30,-22 36,4 24,20Z','#d98842');D('M14,-22 C24,-12 26,2 20,12',null,'#f2b377',6)},
  water(){D('M0,-42 C16,-16 30,-2 30,14 A30,28 0 0 1 -30,14 C-30,-2 -16,-16 0,-42Z','#4bb8ee');D('M-16,14 Q-15,28 -2,31',null,'#c9f0ff',7)},
  bone(){at(0,0,()=>{R(-26,-9,52,18,6,'#fff6e6');for(const x of[-30,30])for(const y of[-10,10])E(x,y,13,13,'#fff6e6');line([[-22,5],[22,5]],'#ecd6b8',5)},1,1,-.5)},
  cookie(){D(HEART,'#d99a55','#b97836',5);for(const[x,y]of[[-16,-14],[10,-16],[0,6]])E(x,y,4,4,'#8d5424')},
  carrot(){at(0,0,()=>{D('M4,-24 Q-10,-46 -18,-40 M6,-24 Q6,-48 0,-50 M10,-24 Q22,-46 28,-38',null,'#4fae4a',8);D('M-12,-22 Q6,-34 24,-22 Q24,4 8,44 Q4,48 0,42 Q-14,6 -12,-22Z','#ff8a2b');D('M-6,-6 L6,-4 M20,2 L10,4 M-2,14 L6,15',null,'#e06b10',4)},1,1,.55)},
  apple(){D('M0,-20 C-10,-34 -40,-28 -38,4 C-36,28 -18,42 0,34 C18,42 36,28 38,4 C40,-28 10,-34 0,-20Z','#ee3f4c');E(-20,-6,6,11,'#ff96a0',.4);D('M0,-18 Q0,-32 8,-40',null,'#7b4a2b',6);D('M6,-30 Q20,-46 34,-34 Q22,-22 6,-30Z','#5cbb4e')},
  hay(){for(let i=-4;i<5;i++)line([[i*4,32],[i*10,-34+abs(i)*4]],i%2?'#f2c84b':'#dba92e',7);for(let i=-4;i<5;i++)line([[i*4,4],[i*9,38-abs(i)]],i%2?'#dba92e':'#f2c84b',7);R(-22,-3,44,13,6,'#d92d68')},
  feather(){D('M-34,40 Q-10,6 26,-34',null,'#8d5424',5);D('M-16,16 C-30,-12 4,-42 38,-44 C40,-10 14,22 -16,16Z','#ff5c8d');D('M-16,16 C-2,0 18,-22 38,-44 C40,-10 14,22 -16,16Z','#ff94b5');D('M-20,22 L30,-36',null,'#fff',3)},
  brush(){at(0,0,()=>{for(let i=-3;i<4;i++)line([[i*9,8],[i*9,26]],'#fff3df',6);R(-36,-14,72,24,12,'#a35fc4');R(-28,-10,56,7,4,'#c994e2');R(-10,-42,20,32,9,'#a35fc4')},1,1,-.4)},
  striegel(){E(0,4,38,28,'#3c8fd6');E(0,4,27,18,'#2c74b4');for(let i=0;i<12;i++)E(cos(i/12*TAU)*33,4+sin(i/12*TAU)*23,4,4,'#a8d8ff');R(-36,-10,72,16,8,'#ffc933')},
  moon(){D('M12,-40 A42,42 0 1 0 38,22 A34,34 0 0 1 12,-40Z','#ffc933');at(26,-20,I.star,.24);at(4,2,I.star,.15)},
  bow(){both(()=>{D('M4,0 C14,-26 42,-34 42,-14 L42,16 C42,34 14,26 4,0Z','#ff5c8d');D('M12,0 Q24,-8 34,-8 M12,2 Q24,8 32,10',null,'#d92d68',4)});E(0,0,11,13,'#d92d68');E(-3,-4,3,4,'#ff9dbb')},
  ball(){E(0,0,36,36,'#ff5a4d');c.save();c.beginPath();c.arc(0,0,36,0,TAU);c.clip();E(-40,0,24,46,'#ffd447');E(40,0,24,46,'#4bb8ee');c.restore();E(-10,-20,9,6,'#ffffffb0',-.5)},
  leash(){D('M-34,-8 C-34,-40 4,-40 4,-10 C4,22 40,14 34,-20',null,'#d92d68',9);c.beginPath();c.arc(-18,14,20,0,TAU);c.strokeStyle='#3c8fd6';c.lineWidth=11;c.stroke();E(-18,38,9,9,'#ffc933')},
  soap(){R(-34,-6,68,40,17,'#ffa9c6');R(-24,2,48,12,6,'#ffd0df');for(const[x,y,r]of[[-22,-18,14],[2,-26,18],[24,-16,12]]){E(x,y,r,r,'#d6f3ff');E(x-r*.3,y-r*.35,r*.3,r*.25,'#fff')}},
  shower(){line([[34,-40],[16,-18]],'#8fa3b8',12);at(4,-6,()=>{D('M-28,8 Q0,-32 28,8Z','#b9cad9');R(-32,6,64,10,5,'#8fa3b8')},1,1,.5);for(const[x,y]of[[-24,14],[-34,30],[-10,24],[-18,40]])E(x,y,4,7,'#4bb8ee',.5)},
  towel(){R(-32,-34,64,68,10,'#8fdcc4');R(-32,8,64,9,0,'#fff');R(-32,22,64,5,0,'#fff');at(0,-12,()=>D(HEART,'#fff'),.3)},
  hoof(){D('M-30,34 C-46,-10 -30,-38 0,-38 C30,-38 46,-10 30,34 L17,34 C26,0 18,-20 0,-20 C-18,-20 -26,0 -17,34Z','#8fa3b8');for(const[x,y]of[[-29,-4],[-24,-22],[24,-22],[29,-4],[-27,14],[27,14]])E(x,y,3,3,INK)},
  pick(){line([[6,40],[2,-10]],'#d92d68',15);D('M2,-12 L0,-28 Q-4,-40 -22,-34',null,'#8fa3b8',9);R(8,-28,16,20,4,'#ffc933')},
  clover(){D('M0,6 Q4,28 12,42',null,'#3f9a45',6);for(let i=0;i<4;i++)at(0,-4,()=>at(0,-20,()=>D(HEART,i%2?'#58bd55':'#4aab4b'),.46),1,1,i*TAU/4+.78)},
  meadow(){E(0,30,46,16,'#58bd55');at(-2,6,()=>{line([[-26,-22],[-26,24]],'#fff',10);line([[26,-22],[26,24]],'#fff',10);line([[-40,-10],[40,-10]],'#fff',9);line([[-40,8],[40,8]],'#fff',9)});for(const x of[-34,2,34]){E(x,32,6,6,'#ffc933');E(x,32,2.5,2.5,'#fff')}E(26,-34,11,11,'#ffc933')},
  poo(){E(0,28,32,13,'#7b4a2b');E(0,12,24,12,'#8d5733');E(0,-4,16,11,'#9d6540');D('M-9,-10 Q-2,-26 6,-28 Q4,-18 10,-10Z','#9d6540');both(()=>{E(10,14,5,6,'#fff');E(10,15,2.6,3.4,INK)});D('M-6,26 Q0,32 6,26',null,INK,3)},
  bubbles(){for(const[x,y,r]of[[-12,8,24],[20,-14,16],[14,26,9]]){E(x,y,r,r,'#bfeaff');E(x-r*.3,y-r*.35,r*.28,r*.22,'#fff')}},
  smile(){E(0,0,38,38,'#ffc933');both(()=>E(14,-8,5,7,INK));D('M-18,8 Q0,28 18,8Z',INK)},
  /* Menü */
  album(){R(-34,-40,68,80,9,'#a374e6');R(-34,-40,16,80,8,'#7f4fc4');at(8,-2,I.star,.5);R(-22,28,54,6,3,'#fff')},
  camera(){R(-42,-22,84,56,12,'#4b8fd0');R(-18,-36,36,18,7,'#3a78b6');E(0,6,22,22,'#fff');E(0,6,16,16,INK);E(-5,0,5,5,'#8fd8f5');E(30,-12,5,5,'#ffc933')},
  gear(){for(let i=0;i<8;i++)line([[cos(i*TAU/8)*22,sin(i*TAU/8)*22],[cos(i*TAU/8)*35,sin(i*TAU/8)*35]],'#8fa3b8',14);E(0,0,27,27,'#8fa3b8');E(0,0,11,11,'#fffaf2')},
  paint(){R(-36,-40,62,26,9,'#ff5c8d');D('M26,-28 L38,-28 L38,-4 L0,-4 L0,10',null,'#8fa3b8',7);R(-8,8,16,34,7,'#ffc933')},
  bottle(){D('M-9,-26 C-9,-46 9,-46 9,-26Z','#f2b98a');R(-17,-28,34,12,5,'#ff5c8d');R(-20,-16,40,56,13,'#e8f6ff');R(-20,4,40,36,13,'#fff');R(-20,4,40,10,0,'#fff');for(const y of[-4,8,20])line([[8,y],[16,y]],'#8fc7f0',4)},
  lock(){D('M-17,-6 L-17,-20 C-17,-42 17,-42 17,-20 L17,-6',null,'#8fa3b8',9);R(-28,-8,56,44,11,'#ffc933');E(0,10,7,7,INK);line([[0,12],[0,22]],INK,6)},
  back(){D('M18,-30 L-14,0 L18,30',null,INK,12)},
  speak(){D('M-40,-32 L40,-32 L40,16 L0,16 L-18,36 L-18,16 L-40,16Z','#8fd8f5','#8fd8f5',8);line([[-22,-18],[22,-18]],'#fff',7);line([[-22,0],[8,0]],'#fff',7)},
  kids(){for(const[x,k]of[[-18,'#ff5c8d'],[18,'#4b8fd0']]){E(x,34,19,20,k);E(x,-4,17,17,'#ffd3ae');D(`M${x-17},-4 C${x-18},-28 ${x+18},-28 ${x+17},-4 Q${x},-16 ${x-17},-4Z`,'#8d4a2b')}},
  check(){E(0,0,40,40,'#59bd6b');D('M-18,2 L-5,16 L20,-14',null,'#fff',11)},
  ask(){E(0,0,40,40,'#a374e6');D('M-12,-10 C-12,-28 14,-28 12,-10 C11,0 0,0 0,10',null,'#fff',9);E(0,24,6,6,'#fff')},
  /* Futter */
  corn(){for(const[x,y]of[[-20,10],[-4,18],[14,10],[-12,-4],[6,-2],[22,-8],[-24,-14],[-2,-20],[14,-24]])E(x,y,9,7,(x+y)%4?'#ffc933':'#f0a31c',.5)},
  worm(){D('M-34,14 C-22,-22 -10,28 4,2 C14,-18 24,-10 32,-20',null,'#f08a9c',14);E(30,-22,2.5,2.5,INK)},
  salad(){for(const[a,k]of[[-.6,'#4aab4b'],[.6,'#58bd55'],[0,'#86dd74']])at(0,30,()=>{D('M0,0 C-34,-20 -30,-66 0,-72 C30,-66 34,-20 0,0Z',k);line([[0,-4],[0,-56]],'#d8f5c8',4)},1,1,a)},
  berry(){D('M0,40 C-34,22 -38,-16 -18,-20 C-8,-22 0,-16 0,-16 C0,-16 8,-22 18,-20 C38,-16 34,22 0,40Z','#ee3f4c');for(const[x,y]of[[-14,-2],[10,-4],[-4,12],[14,12],[0,26]])E(x,y,2.6,3.6,'#ffe48a');D('M-22,-22 L0,-14 L22,-22 L8,-28 L0,-40 L-8,-28Z','#4aab4b','#4aab4b',4)},
  nut(){E(0,8,28,30,'#c98648');E(-9,2,8,14,'#e5ab6e',.3);D('M-31,-4 C-30,-34 30,-34 31,-4 Q0,8 -31,-4Z','#8d5733');line([[0,-26],[4,-40]],'#8d5733',7)},
  banana(){D('M-30,-26 C-24,22 14,38 38,18 C40,12 36,8 32,8 C10,16 -10,2 -16,-30Z','#ffd447');D('M-30,-26 L-28,-38 L-18,-38 L-16,-30Z','#8d5733')},
  /* Spiele */
  yarn(){E(0,2,34,34,'#a374e6');for(const a of[0,.9,1.9])at(0,2,()=>{for(const o of[-14,0,14])curve(-30+abs(o)*.3,o,0,o-12,30-abs(o)*.3,o,'#c9a5f7',4)},1,1,a);curve(20,30,40,44,46,30,'#a374e6',5)},
  box(){R(-36,-14,72,50,4,'#d9a066');c.fillStyle='#c48a50';c.fillRect(6,-14,30,50);D('M-36,-14 L-48,-32 L-12,-32 L0,-14Z','#e8b780');D('M36,-14 L48,-32 L12,-32 L0,-14Z','#dba56c');at(-14,12,()=>D(HEART,'#a9733c'),.24)},
  rod(){D('M-34,38 L24,-38',null,'#c98648',7);D('M24,-38 L30,8',null,'#8fa3b8',3);D('M30,8 C32,28 14,28 16,14',null,'#8fa3b8',5);E(30,-6,6,6,'#ee3f4c')},
  paw(){E(0,14,24,20,'#c98a55');for(const[x,y]of[[-27,-8],[-10,-24],[10,-24],[27,-8]])E(x,y,9,12,'#c98a55')},
  shovel(){line([[-24,-34],[8,6]],'#c98648',9);line([[-34,-26],[-16,-42]],'#8d5733',9);D('M-4,10 L14,-6 C36,4 42,24 36,38 C20,42 2,34 -4,10Z','#8fa3b8')},
  fork(){line([[-34,-36],[6,8]],'#c98648',9);D('M-6,20 L18,-4 M-6,20 L16,40 M6,8 L30,30 M18,-4 L40,18',null,'#8fa3b8',6)},
  braid(){for(let i=0;i<4;i++){E(-9,-30+i*17,15,10,'#8d5733',.6);E(9,-22+i*17,15,10,'#a9704a',-.6)}at(0,38,I.bow,.42)},
  rosette(){D('M-16,14 L-24,46 L-8,38 L0,48 L0,14Z','#d92d68');D('M16,14 L24,46 L8,38 L0,48 L0,14Z','#ff5c8d');for(let i=0;i<12;i++)E(cos(i*TAU/12)*24,-8+sin(i*TAU/12)*24,10,10,i%2?'#ffc933':'#ffdf7a');E(0,-8,22,22,'#fff');at(0,-8,I.star,.36)},
  can(){R(-20,-14,46,48,9,'#4bb8ee');D('M-18,0 L-42,-22',null,'#3c8fd6',9);D('M-50,-20 L-34,-32',null,'#3c8fd6',9);D('M24,-6 C48,-6 46,26 24,24',null,'#3c8fd6',8);E(3,-14,22,6,'#8fd8f5')},
  egg(){D('M0,-38 C22,-38 32,0 32,12 C32,30 18,40 0,40 C-18,40 -32,30 -32,12 C-32,0 -22,-38 0,-38Z','#fff3df');E(-10,-8,7,12,'#fff',.3);for(const[x,y]of[[12,-6],[-6,18],[16,20]])E(x,y,3.4,3.4,'#e8c99a')},
  note(){D('M-10,24 L-10,-30 L26,-38 L26,14',null,'#a374e6',8);E(-19,26,13,10,'#a374e6',-.3);E(17,16,13,10,'#a374e6',-.3)},
  spray(){R(-20,-6,40,46,11,'#8fdcc4');R(-20,14,40,26,11,'#4bb8ee');R(-10,-22,20,18,4,'#fff');D('M-24,-30 L14,-30 L14,-20 L-10,-20Z','#ff5c8d','#ff5c8d',5);for(const[x,y]of[[-36,-34],[-42,-24],[-38,-14]])E(x,y,4,4,'#4bb8ee')},
  sand(){E(0,22,44,16,'#d8a93c');D('M-34,20 C-20,-18 -8,-6 2,-20 C12,-6 26,-12 34,20Z','#f2cf62');for(const[x,y]of[[-20,-24],[4,-34],[24,-22],[-4,-14]])E(x,y,4,4,'#d8a93c')},
  /* Praxis */
  vet(){R(-38,-38,76,76,18,'#fff');R(-38,-38,76,76,18,'#ff5c8d');R(-8,-26,16,52,4,'#fff');R(-26,-8,52,16,4,'#fff')},
  stetho(){D('M-26,-38 C-30,-4 -20,6 -8,6 C4,6 14,-4 10,-38',null,'#4b8fd0',7);D('M-8,6 C-8,40 28,40 28,14',null,'#4b8fd0',7);E(28,4,14,14,'#8fa3b8');E(28,4,8,8,'#e4eef5')},
  thermo(){at(0,0,()=>{R(-9,-44,18,66,9,'#fff');R(-9,-44,18,66,9,'#e4eef5');R(-4,-20,8,46,4,'#ee3f4c');E(0,28,14,14,'#ee3f4c');E(-4,24,4,4,'#ffb3ba')},1,1,.5)},
  lupe(){line([[12,12],[34,36]],'#8d5733',13);E(-8,-8,31,31,'#d92d68');E(-8,-8,23,23,'#d3f0fd');E(-16,-17,7,5,'#fff',-.6)},
  tweezers(){D('M-30,34 C-10,14 16,-4 34,-36 M-22,42 C2,26 24,4 34,-36',null,'#8fa3b8',8)},
  swab(){line([[-26,28],[24,-22]],'#7fd0f5',10);for(const m of[-1,1])at(m*28,m*-27,()=>EB(0,0,17,12,'#ffffff','#c3d3df'),1,1,-.8)},
  salve(){at(0,0,()=>{D('M-20,-20 L20,-20 L15,36 L-15,36Z','#8fdcc4');R(-22,34,44,9,3,'#59b89c');R(-9,-38,18,20,4,'#fff');R(-7,2,14,5,2,'#fff');R(-2.5,-3,5,14,2,'#fff')},1,1,.5)},
  bandage(){E(0,0,34,34,'#fff3df');E(0,0,34,34,'#f2ddbd');E(0,0,26,26,'#fff3df');E(0,0,17,17,'#f2ddbd');E(0,0,8,8,'#c9a87c');D('M30,16 L44,34 L22,42 L10,32Z','#fff3df')},
  xray(){R(-36,-40,72,80,9,'#23386b');at(0,0,()=>{R(-7,-22,14,44,5,'#d9ecff');for(const x of[-8,8])for(const y of[-24,24])E(x,y,10,9,'#d9ecff')},1,1,.5)},
  tooth(){D('M-26,-18 C-26,-42 -6,-34 0,-30 C6,-34 26,-42 26,-18 C26,6 18,38 10,38 C4,38 6,14 0,14 C-6,14 -4,38 -10,38 C-18,38 -26,6 -26,-18Z','#fff','#d5e3ee',4)},
  toothbrush(){at(0,0,()=>{R(-44,-2,88,12,6,'#4bb8ee');for(let i=0;i<5;i++)line([[-38+i*7,-4],[-38+i*7,-18]],'#fff',6);E(-26,-22,16,7,'#8fdcc4')},1,1,-.5)},
  syrup(){R(-18,-14,36,52,9,'#c9508c');R(-18,4,36,22,2,'#fff');at(0,15,()=>D(HEART,'#ff5c8d'),.2);R(-10,-32,20,18,3,'#fff');R(-14,-40,28,12,4,'#a374e6')},
  syringe(){at(2,2,()=>{line([[0,44],[0,24]],'#8fa3b8',4);R(-12,-20,24,46,6,'#e8f6ff');R(-12,0,24,26,6,'#8fdcc4');line([[0,-20],[0,-38]],'#8fa3b8',6);line([[-13,-40],[13,-40]],'#8fa3b8',8);line([[-18,-20],[18,-20]],'#8fa3b8',7)},1,1,.7)},
  plaster(){at(0,0,()=>{R(-42,-15,84,30,15,'#ffc9a3');R(-15,-15,30,30,3,'#ffe3cd');for(const x of[-6,6])for(const y of[-6,6])E(x,y,2.4,2.4,'#e59f72')},1,1,-.6)},
  scale(){R(-38,12,76,24,8,'#4b8fd0');R(-30,2,60,12,6,'#8fc7f0');E(0,-20,22,22,'#fff');E(0,-20,22,22,'#e4eef5');line([[0,-20],[9,-34]],'#ee3f4c',5);E(0,-20,4,4,INK)},
  flea(){E(0,4,17,13,'#7b4a2b');E(12,-4,9,8,'#8d5733');E(15,-6,2.6,2.6,'#fff');D('M-10,14 L-16,26 M0,16 L0,28 M10,14 L16,24',null,'#7b4a2b',4)},
  thorn(){D('M-34,38 C-24,4 6,-26 38,-42 C30,-6 4,30 -20,44Z',ball(-4,-6,40,46,'#a9704a','#6b4226'));D('M-22,32 C-12,6 10,-18 30,-34',null,'#dba468',5);D('M-2,-14 L-22,-26 L-10,-4Z M14,16 L30,26 L10,24Z','#8d5733')},
  tea(){D('M-30,-10 L24,-10 L18,30 Q16,36 8,36 L-14,36 Q-22,36 -24,30Z','#ffc933');D('M24,-4 C46,-6 42,24 20,20',null,'#ffc933',7);E(-3,-10,27,7,'#c98648');D('M-14,-22 Q-8,-30 -14,-40 M4,-22 Q10,-30 4,-40',null,'#cfe6f2',5)},
  tummy(){E(0,4,38,34,'#ffd3ae');D('M-6,4 C-14,-8 8,-18 14,-2 C20,18 -14,26 -20,4 C-24,-18 0,-32 20,-22',null,'#ee7f5a',6)},
  lunge(){line([[0,-40],[0,-14]],'#e8879e',9);both(()=>D('M4,-12 C12,-34 40,-14 40,20 C40,38 24,34 8,24 C4,20 4,0 4,-12Z','#f59ab0'));both(()=>D('M14,-6 C26,-8 32,6 32,16',null,'#ffd0da',5))},
  schaedel(){E(0,0,46,46,'#3a5a9c');at(0,1,()=>{D('M0,-38 C28,-38 42,-20 40,2 C39,14 32,18 24,20 C24,34 14,38 0,38 C-14,38 -24,34 -24,20 C-32,18 -39,14 -40,2 C-42,-20 -28,-38 0,-38Z','#fff4da');both(()=>E(16,-4,10,12,'#1d2f5c'));D('M-5,13 L5,13 L0,20Z','#1d2f5c');D('M-11,28 Q0,33 11,28',null,'#1d2f5c',3.5)},.8)},
  wecker(){both(()=>{EB(20,-30,13,10,'#ffd447','#e0a020',.6);line([[16,30],[24,40]],'#8fa3b8',7)});E(0,4,34,34,'#ee3f4c');E(0,4,25,25,'#fff');line([[0,4],[0,-12]],INK,5);line([[0,4],[11,10]],INK,5)},
  /* Jahreszeiten */
  snow(){for(let i=0;i<3;i++)at(0,0,()=>{line([[0,-36],[0,36]],'#8fc7f0',6);D('M-10,-32 L0,-22 L10,-32 M-10,32 L0,22 L10,32',null,'#8fc7f0',5)},1,1,i*TAU/6)},
  leaf(){D('M-26,30 C-40,-10 -4,-40 34,-36 C38,2 10,38 -26,30Z','#f08a2b');D('M-34,38 L22,-24 M-8,10 L-12,-10 M4,-4 L22,-2',null,'#c9621a',4)},
  blossom(){for(let i=0;i<5;i++)E(cos(i*TAU/5-1.57)*20,sin(i*TAU/5-1.57)*20,16,16,'#ffb3ca');E(0,0,11,11,'#ffc933')},
  sunny(){for(let i=0;i<8;i++)line([[cos(i*TAU/8)*32,sin(i*TAU/8)*32],[cos(i*TAU/8)*42,sin(i*TAU/8)*42]],'#ffb01f',7);E(0,0,24,24,'#ffc933')}
};

/* Zubehör, Ursprung = Oberkante des Kopfes bzw. Mitte des Halses */
const ACC={
  head:[
    {id:'schleife',i:[1,-48,0],n:'Schleife',p:0,d(){at(48,2,I.bow,.85,.85,.25)}},
    {id:'blumen',i:[0.62,0,-4],n:'Blumen',p:10,d(){curve(-74,26,0,-24,74,26,'#4aab4b',10);[[-66,20],[-36,4],[0,-4],[36,4],[66,20]].forEach(([x,y],i)=>{const f=['#ff5c8d','#fff','#ffc933','#a35fc4','#ff8a2b'][i];for(let a=0;a<5;a++)E(x+cos(a*TAU/5)*10,y+sin(a*TAU/5)*10,8,8,f);E(x,y,6,6,i==2?'#ff8a2b':'#ffe48a')})}},
    {id:'party',i:[0.86,0,29],n:'Partyhut',p:15,d(){D('M-36,10 L0,-78 L36,10 Q0,22 -36,10Z','#4bb8ee');inside('M-36,10 L0,-78 L36,10 Q0,22 -36,10Z',()=>{for(let i=0;i<4;i++)line([[-50,-46+i*24],[50,-62+i*24]],i%2?'#ffc933':'#ff5c8d',9)});E(0,-80,13,13,'#ffc933')}},
    {id:'muetze',i:[0.62,0,12],n:'Mütze',p:20,d(){D('M-70,16 C-70,-74 70,-74 70,16Z','#3c8fd6');line([[-44,-10],[-30,-22],[-15,-10],[0,-22],[15,-10],[30,-22],[44,-10]],'#fff',6);R(-78,4,156,26,13,'#d3ecfb');E(0,-56,20,20,'#d3ecfb');E(-6,-62,8,7,'#fff')}},
    {id:'stroh',i:[0.48,0,8],n:'Strohhut',p:25,d(){E(0,10,104,20,'#dba92e');E(0,6,102,18,'#f2cf62');D('M-52,6 C-52,-54 52,-54 52,6 Q0,18 -52,6Z','#f7dc83');D('M-52,-8 Q0,8 52,-8 L52,6 Q0,20 -52,6Z','#d92d68')}},
    {id:'krone',i:[0.82,0,20],n:'Krone',p:40,d(){D('M-48,14 L-56,-42 L-26,-18 L0,-56 L26,-18 L56,-42 L48,14 Q0,24 -48,14Z','#ffc933','#ffc933',7);D('M-46,2 Q0,12 46,2 L45,14 Q0,24 -45,14Z','#f0a31c');for(const[x,y,f]of[[-56,-44,'#ff5c8d'],[0,-58,'#4bb8ee'],[56,-44,'#ff5c8d']])E(x,y,8,8,f);E(0,-12,8,10,'#d92d68')}},
    {id:'horn',i:[0.8,0,30],n:'Einhorn',p:60,d(){const h='M-17,16 L0,-92 L17,16 Q0,24 -17,16Z';D(h,'#fff0b8');inside(h,()=>{for(let i=0;i<6;i++)line([[-24,10-i*18],[24,-4-i*18]],['#ff94c4','#8fd8f5','#ffc933'][i%3],7)})}}
  ],
  neck:[
    {id:'tuch',i:[0.78,0,-20],n:'Halstuch',p:0,d(){D('M-60,-10 Q0,16 60,-10 L52,8 Q0,60 0,62 Q0,60 -52,8Z','#e8404f');for(const[x,y]of[[-28,8],[0,14],[28,8],[-12,30],[13,30],[0,46]])E(x,y,4,4,'#fff')}},
    {id:'glocke',i:[0.8,0,-8],n:'Glöckchen',p:10,d(){curve(-58,-8,0,22,58,-8,'#3c8fd6',14);E(0,20,17,17,'#ffc933');line([[-13,20],[13,20]],'#d6921a',4);E(0,28,4,4,INK)}},
    {id:'schal',i:[0.68,0,-22],n:'Schal',p:20,d(){D('M14,4 L44,4 L52,74 L22,78Z','#8a5bd0');D('M20,50 L50,46 M17,28 L47,24',null,'#ffc933',8);curve(-58,-8,0,22,58,-8,'#a374e6',28);line([[-30,-2],[-27,15]],'#ffc933',8);line([[24,0],[22,17]],'#ffc933',8)}},
    {id:'herz',i:[0.8,0,-10],n:'Herzkette',p:30,d(){curve(-56,-8,0,26,56,-8,'#ffc933',7);at(0,28,I.heart,.52)}}
  ]
};
const accOf=(slot,id)=>ACC[slot].find(a=>a.id===id);

