'use strict';
/* Zeichenwerkzeuge, Icons, Tiere und Zubehör. Alles wird auf den aktuellen Kontext c gemalt. */
let c;
const INK='#4b2a3d', TAU=Math.PI*2;
const sin=Math.sin, cos=Math.cos, abs=Math.abs, min=Math.min, max=Math.max, rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a=0,b=1)=>max(a,min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;
const paths={};
const P=d=>paths[d]||(paths[d]=new Path2D(d));
const E=(x,y,rx,ry,f,r=0)=>{c.beginPath();c.ellipse(x,y,max(0,rx),max(0,ry),r,0,TAU);c.fillStyle=f;c.fill()};
const D=(d,f,s,w)=>{const p=P(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke(p)}};
const R=(x,y,w,h,r,f)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill()};
const line=(pts,s,w)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle=s;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()};
const curve=(x0,y0,x1,y1,x2,y2,s,w)=>{c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x1,y1,x2,y2);c.strokeStyle=s;c.lineWidth=w;c.lineCap='round';c.stroke()};
const at=(x,y,fn,sx=1,sy=sx,r=0)=>{c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(sx,sy);fn();c.restore()};
const both=fn=>{fn(1);c.save();c.scale(-1,1);fn(-1);c.restore()};
const inside=(d,fn)=>{c.save();c.clip(P(d));fn();c.restore()};
const alpha=(a,fn)=>{c.save();c.globalAlpha*=a;fn();c.restore()};

const HEART='M0,38 C-60,0 -44,-40 -20,-38 C-8,-37 0,-26 0,-20 C0,-26 8,-37 20,-38 C44,-40 60,0 0,38Z';
const STAR='M0,-44 L13,-15 L44,-12 L21,9 L28,40 L0,24 L-28,40 L-21,9 L-44,-12 L-13,-15Z';

/* Icons im Feld -50..50 */
const I={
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
  smile(){E(0,0,38,38,'#ffc933');both(()=>E(14,-8,5,7,INK));D('M-18,8 Q0,28 18,8Z',INK)}
};

/* Fellfarben: Grund, Schatten, hell, Zeichnung */
const FUR={
  cat:[['Rot','#f9ab54','#e58c37','#fff2de','#de7c2c'],['Grau','#b1b8cd','#929ab3','#f7f7fc','#7b839e'],['Creme','#fbe7cb','#ebc9a0','#fffbf3','#a87560'],['Schwarz','#575068','#433d53','#f8f1ea','#3a3448']],
  dog:[['Braun','#d3955f','#b57844','#fff2e0','#8f5733'],['Gold','#f5c67c','#dfa758','#fff7e6','#d28d3c'],['Weiß','#fbf5ec','#e4d7c8','#ffffff','#7a5b50'],['Grau','#98a0b5','#7c849b','#f5f6fa','#5b6279']],
  horse:[['Fuchs','#d08348','#b06734','#f7dbbf','#7d3f20'],['Schimmel','#f3efeb','#d6cdc9','#ffffff','#b3a9c0'],['Falbe','#efca8b','#d4a863','#fff3da','#fff8e8'],['Rappe','#665869','#4f4353','#a08fa0','#352c3b'],['Zauber','#ecdffb','#cfbbe8','#ffffff','#ff94c4']]
};
const KINDS=['cat','dog','horse'];
const TOP={cat:-84,dog:-88,horse:-98};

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

/* Gesicht */
function eyes(x,y,rx,ry,iris,f){
  const lx=(f.look?.[0]||0)*4, ly=(f.look?.[1]||0)*4;
  both(m=>{
    if(f.eye==='happy')D(`M${x-rx},${y+6} Q${x},${y-ry*1.15} ${x+rx},${y+6}`,null,INK,7);
    else if(f.eye==='sleep'||f.blink)D(`M${x-rx},${y} Q${x},${y+ry*.9} ${x+rx},${y}`,null,INK,7);
    else at(x,y,()=>{
      E(0,0,rx,ry,INK);
      c.save();c.beginPath();c.ellipse(0,0,rx*.88,ry*.9,0,0,TAU);c.clip();
      E(lx*m,ry*.55+ly,rx*.95,ry*.75,iris);E(lx*m,ly+2,rx*.56,ry*.62,INK);c.restore();
      E((-rx*.28+lx*m*.6)*m,-ry*.38+ly*.5,rx*.38,ry*.32,'#fff');E((rx*.35+lx*m*.6)*m,ry*.36,rx*.17,ry*.14,'#fff');
    });
    if(f.sad&&f.eye==='open')D(`M${x-rx*.7},${y-ry-9} L${x+rx*.8},${y-ry-1}`,null,INK,5);
  });
}
function mouth(y,w,f){
  const o=f.mouth||0;
  if(o>.08){D(`M${-w},${y} Q0,${y-3} ${w},${y} Q${w*.9},${(y+30*o+8).toFixed(0)} 0,${(y+32*o+9).toFixed(0)} Q${-w*.9},${(y+30*o+8).toFixed(0)} ${-w},${y}Z`,'#8c2847');E(0,y+22*o+3,w*.55,9*o,'#ff7f9c')}
  else if(f.sad)D(`M${-w*.7},${y+9} Q0,${y-3} ${w*.7},${y+9}`,null,INK,5);
  else D(`M${-w},${y} Q${-w/2},${y+13} 0,${y} Q${w/2},${y+13} ${w},${y}`,null,INK,5);
}
const CATH='M0,-86 C62,-88 106,-48 106,8 C106,60 58,84 0,84 C-58,84 -106,60 -106,8 C-106,-48 -62,-88 0,-86Z';
const DOGH='M0,-92 C58,-92 92,-54 92,-4 C94,54 56,86 0,86 C-56,86 -94,54 -92,-4 C-92,-54 -58,-92 0,-92Z';
const HORH='M0,-102 C52,-102 78,-66 74,-20 C70,20 64,36 66,70 C68,112 38,128 0,128 C-38,128 -68,112 -66,70 C-64,36 -70,20 -74,-20 C-78,-66 -52,-102 0,-102Z';
const HEAD={
  cat(q,f,t){
    both(()=>{at(56,-60,()=>{D('M-42,22 C-28,-30 10,-76 26,-74 C42,-70 48,-14 42,34Z',q[2]);D('M-42,22 C-28,-34 6,-78 22,-76 C38,-72 42,-16 36,34Z',q[1]);D('M-18,8 C-8,-22 8,-48 18,-48 C27,-46 28,-8 24,22Z','#ffa7b8')},1,1,(f.ear||0)*.12)});
    D(CATH,q[1]);inside(CATH,()=>{E(0,104,130,52,q[2]);E(0,92,120,46,q[1]);for(const m of[-1,1]){line([[m*110,-8],[m*84,-4]],q[4],10);line([[m*110,14],[m*86,14]],q[4],10)}});
    for(const[x,y]of[[-24,-52],[0,-44],[24,-52]])line([[x*1.05,-80],[x,y]],q[4],11);
    at(t*9,0,()=>{both(()=>E(18,38,27,21,q[3]));E(0,52,24,16,q[3]);
      eyes(46,2,21,25,'#59bd6b',f);both(()=>E(72,36,16,10,'#ff7f9c80'));
      mouth(36,15,f);D('M-9,22 Q0,17 9,22 Q6,32 0,33 Q-6,32 -9,22Z','#f0688a');
      both(()=>{line([[52,36],[104,28]],'#ffffffd0',3);line([[52,44],[102,50]],'#ffffffd0',3)})});
  },
  dog(q,f,t){
    D(DOGH,q[1]);inside(DOGH,()=>{E(0,106,120,50,q[2]);E(0,94,112,44,q[1]);at(t*8,0,()=>{D('M-13,-96 C-6,-40 -30,-10 -48,40 L48,40 C30,-10 6,-40 13,-96Z',q[3]);E(48,-6,34,40,q[4]+'66',.2)})});
    at(t*9,0,()=>{E(0,42,50,34,q[3]);eyes(42,-6,18,22,'#a8683a',f);both(()=>E(66,30,16,10,'#ff7f9c70'));
      if(f.tongue&&!(f.mouth>.08)){D('M-11,44 Q0,50 11,44 L11,66 Q0,82 -11,66Z','#ff7f9c');line([[0,52],[0,66]],'#e0567c',3)}
      mouth(44,17,f);E(0,22,19,14,INK);E(-6,17,6,3.5,'#ffffffa0')});
    const s=sin(f.t*3)*.04+(f.ear||0)*.25;
    both(()=>at(70,-66,()=>{D('M-26,-6 C0,-30 40,-14 46,30 C52,76 38,108 18,106 C-6,102 4,54 -26,-6Z',q[4]);D('M26,0 C42,24 44,64 30,92',null,'#ffffff22',9)},1,1,-s));
  },
  horse(q,f,t){
    both(()=>at(44,-88,()=>{D('M-20,18 C-22,-28 0,-62 12,-62 C26,-56 28,-10 18,22Z',q[1]);D('M-8,10 C-10,-18 4,-42 11,-42 C18,-36 18,-8 11,14Z','#ffb6b6')},1,1,.18+(f.ear||0)*.2));
    D(HORH,q[1]);inside(HORH,()=>{at(t*8,0,()=>{D('M-14,-104 C-20,-40 -10,20 -20,60 L20,60 C10,20 20,-40 14,-104Z',q[3]);E(0,100,76,50,q[3])});});
    at(t*9,0,()=>{eyes(48,-18,19,24,'#7a4a2e',f);both(()=>{if(f.eye==='open')D('M62,-34 L74,-42 M66,-24 L78,-28',null,INK,4);E(54,24,15,10,'#ff7f9c78');E(24,78,7,9,q[2],.3)});mouth(100,20,f)});
    if(f.halter!==false){curve(-65,50,0,70,65,50,'#d92d68',11);both(()=>{line([[65,50],[73,-22]],'#d92d68',10);E(66,50,9,9,'#ffc933')})}
    D('M-32,-92 C-30,-124 34,-128 36,-94 C44,-70 26,-44 6,-28 C10,-44 6,-54 0,-60 C-6,-48 -20,-40 -28,-36 C-20,-52 -34,-70 -32,-92Z',q[4]);
  }
};
function head(k,p,f,x,y,s,r=0){
  const q=FUR[k][p.fur]||FUR[k][0];
  at(x,y,()=>{HEAD[k](q,f,f.turn||0);const a=p.head&&accOf('head',p.head);if(a)at(0,TOP[k],a.d)},s,s,r);
}
const neck=(p,x,y,s,r=0)=>{const a=p.neck&&accOf('neck',p.neck);if(a)at(x,y,a.d,s,s,r)};

/* Beine */
function leg(x,y,len,w,a,b,col,foot){
  const h=len/2,kx=x+sin(a)*h,ky=y+cos(a)*h,fx=kx+sin(a-b)*h,fy=ky+cos(a-b)*h;
  line([[x,y],[kx,ky],[fx,fy]],col,w);at(fx,fy,foot,1,1,-(a-b)*.6);
}
/* Haltungen, Ursprung = Bodenmitte. f: t, eye, look, mouth, turn, walk, gait, air, graze ... */
const SITB='M0,-196 C48,-196 60,-160 74,-108 C98,-56 98,2 58,2 L-58,2 C-98,2 -98,-56 -74,-108 C-60,-160 -48,-196 0,-196Z';
const POSE={
  sit(k,p,f){
    const q=FUR[k][p.fur]||FUR[k][0],br=sin(f.t*2.2)*.012,wag=f.wag||1;
    E(0,2,112,15,'#4b2a3d26');
    if(k==='cat'){const w=sin(f.t*1.8)*16*wag;c.beginPath();c.moveTo(56,-20);c.bezierCurveTo(150,-10,136+w,-90,118+w,-128);c.strokeStyle=q[1];c.lineWidth=28;c.lineCap='round';c.stroke();line([[120+w,-120],[117+w,-130]],q[4],28)}
    else at(66,-40,()=>{D('M-10,10 C30,14 64,-14 62,-56 C40,-44 6,-40 -10,-20Z',q[1]);D('M44,-38 C56,-34 62,-44 62,-56 C52,-50 44,-46 44,-38Z',q[3])},1,1,sin(f.t*(4+6*wag))*.22);
    at(0,0,()=>{
      D(SITB,q[1]);inside(SITB,()=>{E(96,-40,40,110,q[2]);E(0,-92,44,74,q[3]);if(k==='cat')for(const y of[-120,-90,-60])for(const m of[-1,1])line([[m*100,y-6],[m*62,y]],q[4],11)});
      both(()=>{E(66,-14,36,18,q[1]);E(74,-10,26,12,k==='cat'?q[3]:q[1])});
      both(()=>{line([[25,-96],[24,-16]],q[2],35);line([[23,-96],[22,-16]],q[1],33);E(24,-10,23,14,q[3]);D('M17,-8 L17,-2 M29,-8 L29,-2',null,q[2],3)});
    },1+br,1-br);
    neck(p,0,-184,1.02);
    head(k,p,f,(f.hx||0),-246+(f.hy||0)+sin(f.t*2.2)*2,1,(f.tilt||0));
  },
  side(k,p,f){
    const q=FUR[k][p.fur]||FUR[k][0],H=k==='horse',ph=f.walk||0,am=f.amp??0,g=f.graze||0,air=f.air;
    const len=H?122:62,w=H?36:30,top=H?-128:-66,bx=H?135:94,by=H?-190:-98,ry=H?78:55,fr=H?88:58,hi=H?-92:-60;
    const foot=H?()=>D('M-19,-14 L17,-14 L25,8 L-20,8Z',INK):()=>E(5,1,19,11,q[3]);
    const bob=air?0:abs(sin(ph))*am*(H?12:8);
    const L=(x,o,col,front)=>{let a=sin(ph+o)*am,b=max(0,cos(ph+o))*am*1.5;if(air){a=front?.75:-.75;b=front?1.5:.2}leg(x,top-bob*.5,len,w,a,b,col,foot)};
    const gal=f.gallop,O=gal?[0,.6,Math.PI,Math.PI+.6]:[0,Math.PI,Math.PI,0];
    if(!air)E(0,3,bx+16,H?17:12,'#4b2a3d26');
    c.save();c.rotate(f.rot||0);
    if(H){const s=sin(f.t*2+ph)*14,l=am>.4?46:0;c.beginPath();c.moveTo(-118,-226-bob);c.bezierCurveTo(-176-l,-240,-184-l+s,-150-l*.6,-158-l*1.7+s,-74-l*1.4);c.bezierCurveTo(-150-l+s*.5,-110-l*.6,-138-l*.4,-140,-112,-184);c.closePath();c.fillStyle=q[4];c.fill()}
    else if(k==='cat'){const s=sin(f.t*3)*14;c.beginPath();c.moveTo(-80,-112-bob);c.bezierCurveTo(-130,-118,-134+s,-160,-112+s,-206);c.strokeStyle=q[1];c.lineWidth=24;c.lineCap='round';c.stroke()}
    else at(-82,-126-bob,()=>D('M10,16 C-24,12 -46,-18 -40,-56 C-22,-44 4,-34 18,-12Z',q[1]),1,1,sin(f.t*13)*.28);
    L(fr-10,O[1],q[2],1);L(hi-10,O[3],q[2],0);
    at(0,by-bob,()=>{
      E(0,0,bx,ry,q[1]);c.save();c.beginPath();c.ellipse(0,0,bx,ry,0,0,TAU);c.clip();E(0,ry*1.25,bx*1.1,ry*.75,q[2]);
      if(k==='cat')for(const x of[-50,-20,10])line([[x-6,-70],[x,-26]],q[4],12);
      if(k==='dog'){E(-22,-34,40,30,q[4],.2);E(74,28,36,40,q[3])}
      if(H&&p.fur===4)for(const[x,y]of[[-84,-18],[-60,8],[-98,14]])at(x,y,()=>D(HEART,'#ff94c4'),.24);
      c.restore()});
    if(H){
      const hx=lerp(150,214,g),hy=lerp(-338,-108,g)-bob+sin(f.t*2)*2+(f.hy||0),x0=74,y0=-212-bob,x1=hx-14,y1=hy+18;
      line([[x0,y0],[x1,y1]],q[1],88);
      const nx=y1-y0,ny=-(x1-x0),n=Math.hypot(nx,ny);
      for(let i=0;i<7;i++){const u=i/6;E(lerp(x0-18,x1,u)+nx/n*44,lerp(y0-8,y1-26,u)+ny/n*44+sin(f.t*2.4+i)*2,25,29,q[4])}
      L(fr,O[0],q[1],1);L(hi,O[2],q[1],0);
      neck(p,lerp(x0,x1,.42)+12,lerp(y0,y1,.42)+14,.95,.42);
      head(k,p,{...f,turn:f.turn??.7},hx,hy,.74,(f.tilt||0)+g*.25);
    }else{
      L(fr,O[0],q[1],1);L(hi,O[2],q[1],0);
      neck(p,82,-124-bob,.72,.1);
      head(k,p,{...f,turn:f.turn??1},92+g*28,-172-bob+g*82+(f.hy||0),.74,(f.tilt||0)+g*.2);
    }
    c.restore();
  },
  lie(k,p,f){
    const q=FUR[k][p.fur]||FUR[k][0],b=sin(f.t*1.6)*.02,H=k==='horse';
    E(0,2,H?190:142,15,'#4b2a3d26');
    if(H){
      D('M-150,-90 C-210,-90 -214,-20 -178,-4 C-176,-40 -164,-60 -138,-64Z',q[4]);
      at(0,0,()=>{E(-10,-78,152,78,q[1]);line([[60,-16],[126,-14]],q[2],34);line([[-90,-16],[-34,-14]],q[2],34);E(134,-14,18,15,INK);E(-24,-14,18,15,INK)},1,1+b);
      line([[74,-96],[126,-150]],q[1],84);for(let i=0;i<6;i++)E(44+i*13,-124-i*17,24,27,q[4]);
      neck(p,104,-104,.9,.4);head(k,p,{...f,turn:.6},142,-158+b*60,.74,.16);
    }else{
      at(0,0,()=>{E(-14,-58,118,58,q[1]);if(k==='cat')for(const x of[-70,-40,-10])line([[x-4,-120],[x,-80]],q[4],12);else E(-44,-88,42,24,q[4],-.1);E(-60,-26,46,28,q[1])},1,1+b);
      if(k==='cat'){c.beginPath();c.moveTo(-116,-40);c.bezierCurveTo(-150,6,-70,2,10,-12);c.strokeStyle=q[1];c.lineWidth=26;c.lineCap='round';c.stroke()}
      else at(-122,-50,()=>D('M20,16 C-10,20 -40,0 -44,-28 C-26,-24 6,-18 24,-10Z',q[1]));
      E(52,-10,26,13,q[3]);E(104,-10,26,13,q[3]);
      head(k,p,{...f,turn:0},76,-76+b*40,.84,.1);
    }
  }
};
const pet=(k,pose,p,f,x,y,s,flip=1)=>at(x,y,()=>POSE[pose](k,p,f),s*flip,s);
const bubble=(x,y,icon,s=1,left)=>at(x,y,()=>{E(left?46:-46,56,8,8,'#fff');E(left?34:-34,40,13,13,'#fff');E(0,0,50,44,'#fff');at(0,0,I[icon],.62)},s);

/* Icon als eigenes Canvas-Element */
function icon(name,px){
  const e=document.createElement('canvas'),r=2;e.className='ic';e.width=e.height=px*r;e.style.width=e.style.height=px+'px';
  const old=c;c=e.getContext('2d');c.scale(px*r/104,px*r/104);c.translate(52,52);(typeof name==='function'?name:I[name])();c=old;return e;
}
