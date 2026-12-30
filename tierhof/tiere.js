'use strict';
/* Die Tiere: Fellfarben, Gesichter, Haltungen. Ursprung einer Haltung ist die Bodenmitte. */
const KINDS=['cat','dog','horse','rabbit','hen','parrot'];
/* Name, Grund, Schatten, hell, Zeichnung */
const FUR={
  cat:[['Rot','#fbb163','#dd7f2e','#fff4e2','#d8741f'],['Grau','#b9c0d4','#868ea8','#fafaff','#727a96'],['Creme','#fdebd2','#e3bd90','#fffcf6','#a37058'],['Schwarz','#625a75','#3a3449','#fbf4ee','#38324a']],
  dog:[['Braun','#dba06a','#a86b3a','#fff4e4','#8a5230'],['Gold','#f9d08c','#d49a49','#fffaec','#cb8635'],['Weiß','#fffaf3','#ddcdbb','#ffffff','#74544a'],['Grau','#a4acc0','#6d758d','#f8f9fc','#535a72']],
  horse:[['Fuchs','#d98e52','#a45c2b','#fae3cb','#77391b'],['Schimmel','#f7f4f1','#cfc5c2','#ffffff','#a99eb9'],['Falbe','#f4d39a','#cb9d58','#fff6e2','#fffaee'],['Rappe','#73647a','#463b4b','#ad9cae','#2f2636'],['Zauber','#f1e5ff','#c5aee4','#ffffff','#ff8fc2']],
  rabbit:[['Zimt','#e0b48a','#b27f52','#fff7ec','#c9965f'],['Weiß','#ffffff','#dcd3dd','#ffffff','#e9e0ea'],['Grau','#b4b3c4','#7f7e95','#f9f9fd','#9493a8'],['Schoko','#a1765c','#6d4a37','#fbeee0','#82593f']],
  hen:[['Braun','#d98a55','#a3562a','#f7c996','#8a4421'],['Weiß','#fffdf8','#ded2c6','#ffffff','#eadfd2'],['Schwarz','#5d5a72','#35324a','#86839f','#2e2b40'],['Sonne','#ffd978','#e3a636','#fff1c4','#e8a93a']],
  parrot:[['Rot','#f4585a','#b9283a','#ffd65c','#3f8fe0'],['Blau','#4fa8ee','#2766b8','#ffd65c','#2f57a8'],['Grün','#6fce62','#38913f','#ffe36e','#ff7a59'],['Rosa','#ff9cc4','#d95c93','#fff1f6','#a374e6']]
};
const TOP={cat:-84,dog:-88,horse:-98,rabbit:-76,hen:-60,parrot:-66};
/* Wo der Kopf sitzt und wie groß er ist: x, y, Größe, in den Maßen der Haltung */
const KOPF={sit:{cat:[38,-262,.62],dog:[40,-264,.64],rabbit:[46,-200,.66],hen:[96,-252,.86],parrot:[0,-300,.8]},
  side:{cat:[96,-198,.56],dog:[100,-212,.58],horse:[168,-352,.58],rabbit:[84,-146,.6]}};
const furOf=(k,p)=>FUR[k][p.fur]||FUR[k][0];

/* ---------- Gesicht ---------- */
/* ein Auge; m = -1 beim gespiegelten, damit Glanz und Blick auf beiden Seiten gleich liegen */
function auge(x,y,rx,ry,iris,f,m){
  const lx=(f.look?.[0]||0)*4, ly=(f.look?.[1]||0)*4;
  if(f.eye==='happy')return D(`M${x-rx},${y+6} Q${x},${y-ry*1.15} ${x+rx},${y+6}`,null,INK,6.5);
  if(f.eye==='sleep'||f.blink)return D(`M${x-rx},${y} Q${x},${y+ry*.9} ${x+rx},${y}`,null,INK,6.5);
  at(x,y,()=>{
    E(0,1,rx*1.22,ry*1.16,'#4b2a3d1e');E(0,2,rx+3,ry+3,'#ffffff4c');E(0,0,rx,ry,'#2e1a2b');
    c.save();c.beginPath();c.ellipse(0,0,rx*.9,ry*.92,0,0,TAU);c.clip();
    const g=c.createLinearGradient(0,-ry*.5,0,ry);g.addColorStop(0,mix(iris,'#2e1a2b',.72));g.addColorStop(.55,iris);g.addColorStop(1,mix(iris,'#ffffff',.5));
    const ix=lx*m,iy=ly*.8+ry*.12;E(ix,iy,rx*.92,ry*.9,g);
    const st=mix(iris,'#fff2c8',.55)+'88',sd=mix(iris,'#2e1a2b',.6)+'88';for(let i=0;i<14;i++){const a=i/14*TAU+.2;line([[ix+cos(a)*rx*.5,iy+sin(a)*ry*.52],[ix+cos(a)*rx*.84,iy+sin(a)*ry*.84]],i%2?st:sd,rx*.07)}
    E(ix,ly,rx*.5,ry*.56,'#24131f');E(0,-ry*1.02,rx*1.1,ry*.5,'#2e1a2b55');c.restore();
    E((-rx*.3+lx*m*.6)*m,-ry*.4+ly*.5,rx*.34,ry*.29,'#fff');E((rx*.38+lx*m*.6)*m,ry*.36,rx*.16,ry*.13,'#ffffffe0');E((-rx*.4+lx*m*.6)*m,ry*.46,rx*.09,ry*.07,'#ffffffb0');
    D(`M${-rx*1.02},${-ry*.42} Q0,${-ry*(rx<17?1.62:1.46)} ${rx*1.06},${-ry*.36}`,null,INK,clamp(rx*.2,2.6,4.2));haar(rx*.8,-ry*.62,rx*1.2,-ry*.7,rx*1.42,-ry*.98,clamp(rx*.17,2.2,3.6),INK);
  });
  if(f.sad&&f.eye==='open'&&!f.blink)D(`M${x-rx*.7},${y-ry-11} L${x+rx*.8},${y-ry-3}`,null,INK,5);
}
const eyes=(x,y,rx,ry,iris,f)=>both(m=>auge(x,y,rx,ry,iris,f,m));
function mouth(y,w,f){
  const o=f.mouth||0;
  if(o>.08){D(`M${-w},${y} Q0,${y-3} ${w},${y} Q${(w*.9).toFixed(0)},${(y+30*o+8).toFixed(0)} 0,${(y+32*o+9).toFixed(0)} Q${(-w*.9).toFixed(0)},${(y+30*o+8).toFixed(0)} ${-w},${y}Z`,'#8c2847');E(0,y+22*o+3,w*.55,9*o,'#ff7f9c')}
  else if(f.sad)D(`M${-w*.7},${y+9} Q0,${y-3} ${w*.7},${y+9}`,null,INK,5);
  else D(`M${-w},${y} Q${-w/2},${y+13} 0,${y} Q${w/2},${y+13} ${w},${y}`,null,INK,5);
}
const blush=(x,y,rx=17,ry=11)=>both(()=>{E(x,y,rx,ry,'#ff7f9c66');E(x,y,rx*.6,ry*.6,'#ff7f9c44')});
const CATH='M0,-86 C62,-88 104,-48 106,4 L118,24 L103,32 L108,50 L90,52 C70,76 40,84 0,84 C-40,84 -70,76 -90,52 L-108,50 L-103,32 L-118,24 L-106,4 C-104,-48 -62,-88 0,-86Z';
const DOGH='M0,-92 C58,-92 92,-54 92,-4 C94,54 56,86 0,86 C-56,86 -94,54 -92,-4 C-92,-54 -58,-92 0,-92Z';
const HORH='M0,-102 C52,-102 78,-66 74,-20 C70,20 64,36 66,70 C68,112 38,128 0,128 C-38,128 -68,112 -66,70 C-64,36 -70,20 -74,-20 C-78,-66 -52,-102 0,-102Z';
const RABH='M0,-78 C52,-78 86,-46 90,2 C96,28 84,66 44,78 C16,86 -16,86 -44,78 C-84,66 -96,28 -90,2 C-86,-46 -52,-78 0,-78Z';
const HEAD={
  cat(q,f,t){
    both(()=>at(56,-60,()=>{D('M-42,22 C-28,-30 10,-76 26,-74 C42,-70 48,-14 42,34Z',q[2]);D('M-42,22 C-28,-34 6,-78 22,-76 C38,-72 42,-16 36,34Z',ball(0,-20,44,56,q[1],q[2]));D('M-18,8 C-8,-22 8,-48 18,-48 C27,-46 28,-8 24,22Z',ball(8,-24,26,40,'#ffb3c3','#f07f9b',.4));ticks([[-14,14,-1.2,30],[-4,18,-1.35,34],[6,20,-1.5,30]],q[3],4)},1,1,(f.ear||0)*.12));
    D(CATH,ball(0,0,112,86,q[1],q[2]));inside(CATH,()=>{for(const m of[-1,1]){strich(m*114,-14,m>0?2.95:.19,42,11,q[4]);strich(m*116,10,m>0?3.1:.04,42,11,q[4]);strich(m*108,34,m>0?-3:-.14,34,10,q[4])}});
    inside(CATH,()=>{for(const[x,l,a]of[[-27,42,1.45],[0,52,1.57],[27,42,1.69],[-52,28,1.25],[52,28,1.9]])strich(x,-88+abs(x)*.12,a,l,13,q[4]);flaum(30,92,72,q,'66',2)});
    at(t*9,0,()=>{both(()=>E(18,40,28,22,q[3]));E(0,54,26,17,q[3]);
      eyes(46,2,22,26,'#4fbf6b',f);blush(74,38);
      mouth(37,15,f);D('M-10,22 Q0,16 10,22 Q7,33 0,34 Q-7,33 -10,22Z','#f0688a');E(-3,23,3.4,1.8,'#ffc4d2');
      both(()=>{curve(50,36,80,26,110,30,'#fffffff0',3);curve(50,44,82,44,110,52,'#fffffff0',3);for(const[x,y]of[[24,36],[32,42],[24,46]])E(x,y,1.8,1.8,q[4])})});
  },
  dog(q,f,t){
    D(DOGH,ball(0,0,94,90,q[1],q[2]));inside(DOGH,()=>at(t*8,0,()=>{D('M-13,-96 C-6,-40 -30,-10 -48,40 L48,40 C30,-10 6,-40 13,-96Z',q[3]);E(46,-6,34,40,q[4]+'66',.2);flaum(30,86,82,q,'60',12,40)}));
    ticks([[-12,-88,-1.9,24],[0,-90,-1.5,30],[12,-88,-1.1,24]],q[1],9);
    at(t*9,0,()=>{EB(0,44,52,35,q[3],mix(q[3],q[2],.35));eyes(42,-6,19,23,'#b06a34',f);blush(68,30);both(()=>E(40,-42,9,5,q[4]+'88',-.25));
      if(f.tongue&&!(f.mouth>.08)){D('M-11,44 Q0,50 11,44 L11,66 Q0,82 -11,66Z','#ff7f9c');line([[0,52],[0,66]],'#e0567c',3)}
      mouth(44,17,f);EB(0,22,20,15,'#4b2f42','#22121f',0,.3);E(-6,16,7,4,'#ffffffb0');both(()=>{for(const[x,y]of[[26,42],[34,48],[27,54]])E(x,y,2,2,q[4]+'aa')})});
    const s=sin(f.t*3)*.04+(f.ear||0)*.25;
    both(()=>at(70,-66,()=>{const e='M-26,-6 C0,-30 40,-14 46,30 C52,76 38,108 18,106 C-6,102 4,54 -26,-6Z';D(e,ball(12,30,44,72,q[4],mix(q[4],INK,.4),.22));ticks([[20,100,2.2,16],[30,92,1.9,18]],mix(q[4],INK,.4),5)},1,1,-s));
  },
  horse(q,f,t){
    both(()=>at(44,-88,()=>{D('M-20,18 C-22,-28 0,-62 12,-62 C26,-56 28,-10 18,22Z',ball(0,-20,28,44,q[1],q[2]));D('M-8,10 C-10,-18 4,-42 11,-42 C18,-36 18,-8 11,14Z','#ffb0b8')},1,1,.18+(f.ear||0)*.2));
    D(HORH,ball(0,0,84,120,q[1],q[2]));inside(HORH,()=>at(t*8,0,()=>{D('M-14,-104 C-20,-40 -10,20 -20,60 L20,60 C10,20 20,-40 14,-104Z',q[3]);EB(0,102,78,52,q[3],mix(q[3],q[2],.5));both(()=>{E(-46,30,20,46,q[2]+'2c',.1)});flaum(22,66,96,q,'50',21,60)}));
    at(t*9,0,()=>{eyes(48,-18,20,25,'#8a5230',f);both(()=>{if(f.eye==='open'&&!f.blink)D('M66,-34 L80,-42 M70,-24 L84,-28',null,INK,4);E(24,78,7,9,mix(q[2],INK,.3),.3)});blush(54,24);mouth(100,20,f)});
    if(f.halter!==false){curve(-65,50,0,70,65,50,'#d92d68',11);curve(-62,47,0,66,62,47,'#ff7fa5',3);both(()=>{line([[65,50],[73,-22]],'#d92d68',10);E(66,50,9,9,'#ffc933');E(64,48,3,3,'#fff3c4')})}
    const m='M-32,-92 C-30,-124 34,-128 36,-94 C44,-70 26,-44 6,-28 C10,-44 6,-54 0,-60 C-6,-48 -20,-40 -28,-36 C-20,-52 -34,-70 -32,-92Z';D(m,ball(0,-84,40,50,q[4],mix(q[4],INK,.3),.3));inside(m,()=>{for(const x of[-18,-4,10])curve(x,-118,x+10,-80,x-4,-40,mix(q[4],'#ffffff',.3),3)});
  },
  rabbit(q,f,t){
    both(m=>at(36,-58,()=>{const e='M-22,20 C-36,-50 -24,-132 2,-134 C28,-132 32,-50 22,20Z';D(e,ball(0,-60,30,84,q[1],q[2]));D('M-10,10 C-20,-46 -12,-108 2,-110 C16,-108 18,-46 11,10Z','#ffb0c0');ticks([[-10,8,-1.4,26],[0,10,-1.55,26],[9,8,-1.7,24]],q[3],4)},1,1,.14+(f.ear||0)*.22+(m<0?sin(f.t*1.3)*.05:0)+(f.flop||0)));
    D(RABH,ball(0,0,94,84,q[1],q[2]));inside(RABH,()=>flaum(28,86,72,q,'60',31));ticks([[-10,-74,-1.9,20],[2,-76,-1.5,24],[12,-74,-1.1,18]],q[1],8);
    at(t*8,0,()=>{both(()=>EB(20,42,30,24,q[3],mix(q[3],q[2],.25)));eyes(44,2,20,25,'#8a4f63',f);blush(66,34,18,12);
      if(!(f.mouth>.08)){R(-9,46,8.5,15,3,'#fff');R(.5,46,8.5,15,3,'#fff');line([[0,48],[0,60]],'#e3d5dc',1.6)}
      mouth(40,15,f);const n=sin(f.t*9)*1.2;D('M-10,24 Q0,18 10,24 Q6,34 0,35 Q-6,34 -10,24Z','#ff8aa6');E(-3,24+n*.3,3,1.8,'#fff');
      both(()=>{curve(46,38,76,32,102,36,'#ffffffd0',2.6);curve(46,46,76,48,100,56,'#ffffffd0',2.6)})});
  },
  hen(q,f,t){
    for(const[x,y,r]of[[-20,-62,14],[2,-72,18],[24,-60,13]])EB(x,y,r,r,'#f4585a','#b9283a');
    EB(0,0,64,62,q[1],q[2]);ticks([[-34,46,1.8,16],[-14,54,1.6,16],[8,56,1.5,16],[30,48,1.3,16]],q[1],8);
    at(t*8,0,()=>{both(()=>EB(12,36,10,17,'#f4585a','#b9283a'));eyes(28,-6,14,18,'#c98030',f);blush(42,16,12,8);
      const o=(f.mouth||0)*14;D('M-17,12 Q0,-6 17,12 Q0,20 -17,12Z','#ffb43a');D(`M-13,14 Q0,${20+o*1.9} 13,14 Q0,18 -13,14Z`,'#ef8a1d');E(-4,6,5,2.6,'#ffe0a0');if(f.sad&&!o)E(0,28,0,0,INK)});
  },
  parrot(q,f,t){
    for(const[a,l]of[[-.5,40],[-.2,52],[.1,48],[.4,38]])at(0,-52,()=>D(`M-9,8 Q-12,${-l*.6} 0,${-l} Q12,${-l*.6} 9,8Z`,q[a<0?1:4]),1,1,a+(f.ear||0)*.2);
    EB(0,0,70,68,q[1],q[2]);
    at(t*8,0,()=>{both(()=>E(32,0,27,31,'#fffaf2'));eyes(32,-4,16,20,'#e0902a',f);blush(48,24,12,8);
      const o=(f.mouth||0)*18;if(o>1.5)D(`M-14,26 Q0,${40+o} 14,26Z`,'#8c2847');D(`M-15,${22+o*.7} Q0,${44+o*1.2} 15,${22+o*.7} Q0,${28+o*.7} -15,${22+o*.7}Z`,'#4b4358');
      D('M-24,12 C-22,-18 22,-18 24,12 C22,26 8,30 0,46 C-8,30 -22,26 -24,12Z',ball(0,8,26,30,'#5d546c','#2f2838',.35));E(-8,0,6,9,'#ffffff55',.4)});
  }
};
function head(k,p,f,x,y,s,r=0){
  const q=furOf(k,p);
  at(x,y,()=>{HEAD[k](q,f,f.turn||0);const a=p.head&&accOf('head',p.head);if(a)at(0,TOP[k],a.d,k==='hen'?.7:k==='parrot'?.75:.95);
    },s*(f.baby?1.36:1),undefined,r);
}
const neck=(p,x,y,s,r=0)=>{const a=p.neck&&accOf('neck',p.neck);if(a)at(x,y,a.d,s,s,r)};

/* ---------- Körper ---------- */
/* Bein mit Verjüngung: von Breite a nach b */
function limb(x1,y1,a,x2,y2,b,col,dark){
  const n=Math.hypot(x2-x1,y2-y1)||1,u=(y2-y1)/n/2,v=-(x2-x1)/n/2;
  const g=c.createLinearGradient(x1-u*a,y1-v*a,x1+u*a,y1+v*a);if(u<0){g.addColorStop(0,col);g.addColorStop(1,dark)}else{g.addColorStop(0,mix(col,'#ffffff',.16));g.addColorStop(.3,col);g.addColorStop(1,dark)}
  c.fillStyle=g;c.beginPath();c.moveTo(x1+u*a,y1+v*a);c.lineTo(x2+u*b,y2+v*b);c.lineTo(x2-u*b,y2-v*b);c.lineTo(x1-u*a,y1-v*a);c.fill();c.beginPath();c.arc(x1,y1,a/2,0,TAU);c.fill();c.beginPath();c.arc(x2,y2,b/2,0,TAU);c.fill()}
/* Pfote von vorn: eine weiche Form, Zehen nur mit feinen Linien angedeutet */
function paw(x,y,rx,ry,q,k){
  const li=q[3],dk=mix(li,q[2],.5),n=k==='rabbit'?2:3;
  at(x,y,()=>{E(0,12,25,4.5,'#4b2a3d2c');
    D('M-14,-11 C-22,-7 -26,4 -23,9.5 C-20,13.5 20,13.5 23,9.5 C26,4 22,-7 14,-11 C6,-14.5 -6,-14.5 -14,-11Z',ball(-3,-2,24,18,li,dk,.5));
    for(let i=0;i<n;i++){const o=(i-(n-1)/2)*(n===2?12:11.5);curve(o*.86,1.5,o*1.06,6,o,12,mix(li,q[2],.62),1.9)}},rx/24,ry/12.5)}
/* Vogelfuß: Schuppen, drei Zehen mit Krallen, ein Zeh nach hinten */
function claw(x,y,s=1){at(x,y,()=>{const a='#f7ae3c',b='#d97f17',t=(x1,y1)=>{line([[0,0],[x1*.6,y1*.4-2],[x1,y1]],b,9.5);line([[0,-1],[x1*.6,y1*.4-3],[x1,y1-1]],a,7);E(x1,y1-1,4.6,3.8,mix(a,'#ffffff',.25));D(`M${x1-2.5},${y1-2} L${x1+Math.sign(x1||.4)*8},${y1+4} L${x1-1},${y1+3}Z`,'#7a4a1c')};E(0,6,30,6,'#4b2a3d24');t(-14,-4);t(-20,6);t(20,6);t(3,10);E(0,-1,6,5,a)},s)}
function shank(x,y,x2,y2,w=9){limb(x,y,w*1.25,x2,y2,w,'#f7ae3c','#d97f17');for(let i=1;i<6;i++){const u=i/6;curve(lerp(x,x2,u)-w*.42,lerp(y,y2,u)-1,lerp(x,x2,u),lerp(y,y2,u)+2,lerp(x,x2,u)+w*.42,lerp(y,y2,u)-1,'#c56f12',1.8)}}
/* Reihen kleiner Federn */
const scales=(l,col,w=3.4,r=8)=>{for(const[x,y]of l)curve(x-r,y,x,y+r*1.35,x+r,y,col,w)};
const SITB='M0,-196 C48,-196 60,-160 74,-108 C98,-56 98,2 58,2 L-58,2 C-98,2 -98,-56 -74,-108 C-60,-160 -48,-196 0,-196Z';
const FLUFF='M-46,-164 Q-56,-118 -42,-86 L-30,-96 L-21,-70 L-9,-84 L0,-56 L9,-84 L21,-70 L30,-96 L42,-86 Q56,-118 46,-164Z';
const HBODY='M-130,-26 C-138,-72 -90,-86 -44,-74 C-4,-64 40,-66 78,-80 C124,-88 146,-44 136,-2 C130,42 88,62 42,66 C-8,74 -50,74 -86,64 C-126,52 -138,16 -130,-26Z';
const shadow=(rx,ry=15)=>{E(0,3,rx,ry,'#4b2a3d1c');E(0,3,rx*.78,ry*.7,'#4b2a3d1f')};
/* Schleifchen in der geflochtenen Mähne */
const RIBBON=['#ff5c8d','#4bb8ee','#ffc933','#59bd6b','#a374e6'];

function wing(q,x,y,s,r){at(x,y,()=>{const b=mix(q[1],q[4],.35),w='M48,-14 C40,-46 -8,-50 -40,-28 C-56,-18 -72,-6 -82,8 C-72,11 -65,11 -60,9 C-67,16 -70,22 -72,29 C-61,29 -52,26 -46,22 C-50,30 -52,36 -52,43 C-40,42 -32,37 -27,31 C-28,38 -27,44 -24,49 C4,48 44,34 48,-14Z';
  at(3,6,()=>D(w,'#4b2a3d22'));D(w,ball(-4,-4,72,52,b,q[2]));for(const[x1,y1,x2,y2]of[[-60,9,-14,-10],[-46,22,-4,2],[-27,31,8,12]])curve(x1,y1,(x1+x2)/2,(y1+y2)/2-7,x2,y2,mix(q[2],INK,.25),3.4);
  for(const[x1,y1,x2,y2]of[[-70,5,-30,-10],[-58,24,-24,7],[-41,37,-10,18]])curve(x1,y1,(x1+x2)/2,(y1+y2)/2-6,x2,y2,q[3]+'77',3);
  scales([[-22,-30],[-4,-34],[14,-32],[-12,-20],[6,-22],[24,-20],[16,-9],[33,-9]],q[3]+'b0',3.2,7)},s,s,r)}
function chick(q,f){ /* Küken */
  const y=f.air?-14:0,b=sin(f.t*3)*.02;shadow(46,8);
  for(const x of[-15,15]){shank(x,-20,x,-3,6);claw(x,-3,.6)}
  at(0,y,()=>{EB(0,-62,54,50,q[1],q[2]);E(0,-46,34,28,q[3]+'88');scales([[-12,-44],[2,-42],[15,-45],[-5,-33],[9,-33]],q[1],2.6,5);const w=.2+abs(sin(f.t*(f.flap?18:2)))*(f.flap?.9:.12);both(()=>at(48,-60,()=>{EB(0,8,13,25,mix(q[1],q[2],.3),q[2]);scales([[-1,6],[3,15],[0,23]],q[3]+'90',2.6,5)},1,1,-w));
    ticks([[-6,-110,-1.9,18],[0,-111,-1.5,22],[6,-110,-1.1,18]],q[1],7);
    eyes(21,-73,13.5,18,'#7a4a2e',f);blush(34,-54,10,7);const o=(f.mouth||0)*10;D('M-11,-60 Q0,-71 11,-60 Q0,-54 -11,-60Z','#ffb43a');if(o>1)D(`M-9,-58 Q0,${-50+o} 9,-58Z`,'#ef8a1d')},1+b,1-b);
}
const HUHN={ab:[0,.5],auf:[.58,.58],weg:112,hub:[26,26],vor:6,mitte:[0,0]};
const POSE={
  sit(k,p,f){ /* schräg von vorn: runder Rücken und Schenkel links, Brust und Vorderbeine rechts */
    if(k==='horse')return POSE.side(k,p,f);
    if(k==='hen'||k==='parrot')return POSE.bird(k,p,f);
    const q=furOf(k,p),br=sin(f.t*2.2)*.01,wag=f.wag||1,rab=k==='rabbit',cat=k==='cat',dog=k==='dog',Y=rab?.72:1,[hx0,hy0,hs]=KOPF.sit[k],hx=hx0+(f.hx||0),hy=hy0+(f.hy||0)+sin(f.t*2.2)*1.6,dk=mix(q[1],q[2],.8);
    at(-8,0,()=>shadow(rab?104:112,14));
    if(cat){const w=sin(f.t*1.8)*9*wag,L=[];for(let i=0;i<=9;i++){const v=i/9,m=1-v;L.push([m*m*m*-70+3*m*m*v*-150+3*m*v*v*(-176+w)+v*v*v*(-142+w*1.6),m*m*m*-20+3*m*m*v*12+3*m*v*v*-14+v*v*v*(-74+w*.3),25-v*v*10])}
      strang(L);c.fillStyle=grad(-80,4,q[1],mix(q[1],q[2],.5),q[2]);c.fill();c.save();c.clip();for(const i of[3,5,7]){const a=L[i],b=L[i+1],d=[b[0]-a[0],b[1]-a[1]];zug([[a[0]-d[1]*2,a[1]+d[0]*2],[a[0]+d[1]*2,a[1]-d[0]*2]],q[4],8.5)}E(L[9][0],L[9][1],14,16,q[4]);c.restore();E(L[9][0],L[9][1],7,7,q[4])}
    else if(rab){EB(-100,-34,24,23,q[3],mix(q[3],q[2],.5));for(const[x,y]of[[-112,-48],[-120,-32],[-112,-18],[-98,-52]])EB(x,y,9,9,q[3],mix(q[3],q[2],.4))}
    else at(-80,-22,()=>{D('M16,14 C-18,20 -58,4 -74,-34 C-48,-30 -10,-32 18,-14Z',ball(-22,-10,48,34,q[1],q[2]));D('M-49,-14 C-62,-20 -70,-26 -74,-34 C-64,-32 -56,-31 -44,-31 C-46,-26 -48,-20 -49,-14Z',q[3])},1,1,-sin(f.t*(4+6*wag))*.2+.12);
    at(0,0,()=>at(0,0,()=>{
      const S=dog?'M4,-226 C-34,-200 -86,-142 -98,-72 C-104,-30 -96,3 -62,3 L74,3 C74,-40 86,-84 85,-126 C84,-164 78,-196 66,-226Z':rab?'M-2,-206 C-60,-214 -112,-150 -112,-72 C-112,-22 -98,3 -62,3 L74,3 C82,-36 90,-80 88,-122 C86,-164 78,-190 62,-212Z':'M10,-226 C-26,-194 -80,-140 -96,-70 C-104,-30 -94,3 -60,3 L70,3 C70,-40 80,-88 79,-128 C78,-166 72,-196 62,-226Z';
      /* ferner Hinterfuß */
      if(!rab)at(84,-9,()=>pfote(0,mix(q[3],q[2],.35),q[2],17));
      D(S,grad(-226,3,mix(q[1],'#ffffff',.2),q[1],q[1],mix(q[1],q[2],.5)));
      inside(S,()=>{
        at(-104,-150,()=>wolke(46,104,q[2],'66'),1,1,.4);at(92,-60,()=>wolke(26,110,q[2],'55'));
        if(dog)at(-46,-150,()=>wolke(58,62,q[4],'e0'),1,1,.6);
        at(60,-140,()=>wolke(dog?34:28,dog?82:66,q[3]));
        fellKoerper(26,-88,-200,170,170,q,'58',4);
        if(cat)for(const[x,y,a,l]of[[-26,-194,.95,46],[-50,-168,.75,52],[-70,-138,.55,54],[-84,-106,.35,46]])strich(x,y,a,l,12,q[4],6);
        /* Schulter */
        curve(-6,-172,-22,-128,-2,-88,q[2]+'55',5);
      });
      /* Schenkel mit Hinterfuß */
      EB(-42,-48,50,50,q[1],mix(q[1],q[2],.55),-.12,.2);curve(-44,-96,2,-98,8,-46,q[2]+'77',3.6);curve(8,-46,8,-28,-4,-16,q[2]+'55',3.4);
      if(cat)for(const[x,y,a,l]of[[-90,-66,.1,34],[-92,-46,0,34],[-86,-26,-.15,30]])strich(x,y,a,l,10,q[4],3);
      /* Vorderbeine, das ferne zuerst */
      const vor=(x,far)=>{const col=far?mix(q[1],q[2],.55):q[1],so=q[3];strang([[x-4,-138,far?38:48],[x-1,-96,far?33:38],[x+1,-60,25],[x+1,-32,21],[x+1,-10,22]]);c.fillStyle=far?grad(-150,-10,col+'00',col+'10',col+'c0',mix(col,so,dog?.8:.4),mix(so,q[2],.2)):grad(-150,-10,col+'00',col,col,mix(col,so,dog?.8:.4),so);c.fill();c.save();c.clip();zug([[x-14,-110],[x-9,-62],[x-10,-8]],q[2]+(far?'66':'55'),7);zug([[x+11,-104],[x+8,-60],[x+8,-14]],'#ffffff3a',4.5);if(cat&&!far)for(const y of[-92,-72,-54])strich(x-18,y,.12,20,6.5,q[4]);c.restore()};
      vor(59,1);if(!f.heb)vor(22,0);
    },1,Y),1+br,1-br);
    const P=(x,y,w,li)=>at(x,y,()=>pfote(0,li,q[2],w));
    if(rab){D('M-62,-14 C-66,-2 -58,4 -40,4 L6,4 C20,4 20,-14 6,-16 C-14,-20 -44,-24 -62,-14Z',ball(-20,-8,50,14,q[3],mix(q[3],q[2],.5),.35));for(const x of[2,9])curve(x,-9,x+3,-5,x+2,1,mix(q[3],q[2],.6),1.6)}
    else{D('M-58,-18 C-62,-4 -54,4 -36,4 L-4,4 C12,4 12,-13 -2,-15 C-20,-18 -40,-26 -58,-18Z',ball(-22,-8,44,15,q[3],mix(q[3],q[2],.5),.35));for(const x of[-6,1.5])curve(x,-8,x+3,-4,x+2,1.5,mix(q[3],q[2],.6),1.7)}
    P(60,-10,17,mix(q[3],q[2],.14));if(!f.heb)P(22,-9,18.5,q[3]);
    /* Hals und Brustfell */
    const n=hs*100;weich([[hx-n*.62,hy+n*.1],[hx-n*.5,hy+n*.86],[hx-n*.28,hy+n*1.22],[hx+n*.18,hy+n*1.34],[hx+n*.5,hy+n*.94],[hx+n*.6,hy+n*.1]]);c.fillStyle=grad(hy+n*.3,hy+n*1.34,mix(q[1],q[2],.45),q[1],q[1]+'00');c.fill();
    at(hx+n*.12,hy+n*.72,()=>{D('M-30,-10 Q-34,20 -24,42 L-15,34 L-9,52 L0,40 L7,58 L14,38 L24,46 Q34,16 30,-10Z',q[3]);ticks([[-12,14,1.4,14],[4,20,1.55,15],[16,12,1.75,13]],mix(q[3],q[2],.35),2.6)},1.0,rab?.85:1.1);
    neck(p,hx+n*.06,hy+n*.76,.72);
    head(k,p,{...f,turn:f.turn??.35},hx,hy,hs,(f.tilt||0));
  },
  bird(k,p,f){
    const q=furOf(k,p),b=sin(f.t*2.2)*.014,fl=f.flap?sin(f.t*22)*.5-.2:0;
    if(f.baby)return chick(q,f);
    if(k==='hen'){
      const ph=f.walk||0,am=f.amp||0;shadow(98,13);
      if(!f.nest)for(const[x,i]of[[-14,1],[14,0]]){const z=tritt(HUHN,i,ph/TAU),a=z[0]*am+(x>0?6:-6)*(1-am),u=-z[1]*am;shank(x,-58,x+a,-4-u,10);at(x+a,-4-u,()=>claw(0,0),1-z[2]*am*.3,1,z[2]*am*.8);EB(x+a*.1,-56,21,22,mix(q[1],q[2],.45),q[2]);for(const m of[-10,0,10])D(`M${x+m-7},-44 L${x+m},${m?-27:-22} L${x+m+7},-44Z`,mix(q[1],q[2],.6))}
      const yn=f.nest?46:0,gr=f.graze||0,u=fr(ph/Math.PI),ruck=am*(u<.62?lerp(12,-12,u/.62):lerp(-12,12,glättung((u-.62)/.38))),[kx,ky,ks]=KOPF.sit.hen,hx=kx+gr*46+(f.hx||0)+ruck,hy=ky+yn+gr*150+(f.hy||0)+sin(f.t*2.2)*1.6,dk=mix(q[1],q[2],.7);
      at(0,yn,()=>{
        const F=[[-1.32,92,15],[-1.08,112,16],[-.82,122,17],[-.55,116,17],[-.28,98,16],[-.02,76,14]];
        for(const[a,l,w]of F)at(-82,-128,()=>{D(`M${-w*.6},10 C${-w*1.35},${-l*.45} ${-w},${-l*.96} 5,${-l} C${w*1.2},${-l*.92} ${w*1.3},${-l*.45} ${w*.7},10Z`,ball(-3,-l*.6,w*1.4,l*.6,q[4],mix(q[4],INK,.38),.25));curve(0,-8,-3,-l*.5,3,-l*.88,'#ffffff4a',2.6);for(const v of[.42,.56,.7,.82])both(()=>line([[0,-l*v],[w*.66,-l*v-8]],'#ffffff26',2))},1,1,a);
        const K='M-112,-146 C-92,-172 -46,-162 -10,-168 C30,-176 44,-206 72,-214 C104,-204 124,-164 116,-126 C108,-84 66,-50 14,-46 C-44,-44 -92,-78 -108,-116 C-113,-128 -116,-138 -112,-146Z';
        D(K,ball(0,-124,122,86,q[1],q[2]));inside(K,()=>{at(84,-108,()=>wolke(44,66,q[3],'c8'),1,1,.35);at(-20,-52,()=>wolke(90,26,q[2],'70'));
          for(let i=0;i<26;i++){const x=30+seed(i+3)*74,y=-168+seed(i+51)*96;curve(x-5,y,x,y+7,x+5,y,mix(q[3],q[1],.55)+'cc',2.2)}for(let i=0;i<16;i++){const x=-96+seed(i+7)*110,y=-160+seed(i+33)*26;curve(x-6,y,x,y+8,x+6,y,dk+'99',2.4)}});
        wing(q,-20,-116,1.12,fl);
      },1+b,1-b);
      /* Hals mit spitzen Halsfedern */
      {const A=[70,-150+yn],m=[lerp(A[0],hx,.62)+gr*16,lerp(A[1],hy,.55)];strang([[A[0]-6,A[1]+14,92],[A[0]+4,A[1]-16,80],[m[0],m[1],58],[hx-3,hy+8,48],[hx-2,hy-6,44]]);c.fillStyle=grad(min(hy,A[1])-6,max(hy,A[1])+18,mix(q[1],'#ffffff',.14),q[1],q[1],q[1]+'00');c.fill();
        for(let i=0;i<15;i++){const v=seed(i+4),o=(seed(i+22)-.5)*(34+v*34),x=lerp(hx,A[0],v)+o,y=lerp(hy+18,A[1]+2,v);strich(x,y,1.75-o*.012,17+v*8,4.6,(i%3?dk:mix(q[3],q[1],.3))+'aa',2)}}
      neck(p,lerp(70,hx,.55),lerp(-160+yn,hy,.5),.6,.1);
      at(hx,hy,()=>{PROF.hen(q,f);const a=p.head&&accOf('head',p.head);if(a)at(-6,TOP.hen+8,a.d,.62)},ks,undefined,(f.tilt||0)+gr*.7);
    }else{
      if(!f.nostand){shadow(76,12);R(-60,-14,120,16,8,'#a9704a');R(-8,-96,16,86,5,'#c98648');R(-2,-96,8,86,4,'#a9704a')}
      at(0,0,()=>{
        for(const[x,l,i]of[[-18,104,4],[18,100,4],[0,122,1]])D(`M${x-14},-104 L${x+14},-104 L${(x*.7+9).toFixed(0)},${-104+l*.8} Q${x*.7},${-104+l} ${(x*.7-9).toFixed(0)},${-104+l*.8}Z`,i===1?ball(x,-70,16,80,q[1],q[2]):ball(x-3,-70,16,70,q[4],mix(q[4],INK,.35)));for(const x of[-15,15,0])line([[x*1.1,-96],[x*.75,x?-14:4]],'#ffffff3c',3);
        if(!f.nostand){R(-96,-104,192,17,8,'#c98648');R(-96,-104,192,7,4,'#e5ab6e')}
        D('M0,-286 C52,-286 74,-236 70,-180 C66,-128 34,-94 0,-94 C-34,-94 -66,-128 -70,-180 C-74,-236 -52,-286 0,-286Z',ball(0,-190,76,98,q[1],q[2]));
        E(0,-164,42,60,q[3]);for(let r=0;r<4;r++)for(let i=-1;i<2;i++)curve(i*20+(r%2)*10-14,-198+r*22,i*20+(r%2)*10-5,-188+r*22,i*20+(r%2)*10+4,-198+r*22,mix(q[3],q[1],.45),3.5);
        both(()=>at(60,-222,()=>{const w='M-14,-20 C22,-24 34,20 26,66 C22,92 8,104 0,104 C-6,70 -22,30 -14,-20Z';D(w,ball(8,34,28,70,q[1],q[2]));D('M-2,42 C16,44 26,54 25,70 C20,92 8,104 0,104 C-2,84 -4,62 -2,42Z',q[4]);D('M4,20 L24,24 M2,40 L26,46',null,q[3],5);scales([[-2,-6],[10,-6],[2,6],[14,6],[7,17]],'#ffffff66',3,6);for(const[x1,y1,x2,y2]of[[6,52,5,96],[14,52,14,92]])line([[x1,y1],[x2,y2]],mix(q[4],INK,.35),2.8)},1,1,-.08-fl));for(const m of[-1,1])ticks([[m*30,-262,1.57+m*-.3,12],[m*44,-248,1.57,12],[m*18,-254,1.57,12]],mix(q[1],q[2],.7),3.2);
        both(()=>{EB(24,-112,20,13,q[1],q[2]);for(const x of[12,24,36]){D(`M${x-3.4},-90 L${x},-80 L${x+3.4},-90Z`,'#2f2838');EB(x,-99,6.6,12,'#a79cb5','#5d546c',0,.4);for(const y of[-103,-97])line([[x-4,y],[x+4,y]],'#5d546c88',1.8)}});
        
      },1+b,1-b);
      neck(p,0,-252,.66);
      head(k,p,f,(f.hx||0),KOPF.sit.parrot[1]+(f.hy||0)+sin(f.t*2.2)*2,KOPF.sit.parrot[2],(f.tilt||0));
    }
  },
  lie(k,p,f){
    if(k==='hen'){at(0,0,()=>{E(0,-4,128,26,'#c98f2c');for(let i=0;i<16;i++)line([[-120+i*16,-2-(i%3)*5],[-96+i*16,-18+(i%4)*6]],i%2?'#f2cf62':'#dba92e',7)});return POSE.bird(k,p,{...f,nest:1})}
    if(k==='parrot')return POSE.bird(k,p,{...f,hy:12,tilt:.08});
    const q=furOf(k,p),b=sin(f.t*1.6)*.02,H=k==='horse';
    shadow(H?190:142);
    if(H){
      D('M-150,-90 C-210,-90 -214,-20 -178,-4 C-176,-40 -164,-60 -138,-64Z',q[4]);
      at(0,0,()=>{EB(-10,-78,152,78,q[1],q[2]);for(const x of[62,-88]){limb(x-6,-24,46,x+56,-16,28,mix(q[1],q[2],.4),q[2]);at(x+60,-16,()=>huf(-1.45,p.fur===3?q[1]:q[3],q[2],19))}ticks([[-80,-110,.4,15],[-50,-124,.3,15],[10,-60,.5,15],[-20,-44,.3,15]],mix(q[1],q[2],.6),3.4)},1,1+b);
      strang([[52,-84,96],[92,-116,82],[126,-160,58],[140,-186,46]]);c.fillStyle=grad(-190,-80,q[1],q[1],q[1]+'00');c.fill();for(let i=0;i<7;i++)EB(40+i*13,-126-i*13,19,22,q[4],mix(q[4],INK,.32),0,.3);
      neck(p,106,-128,.8,.4);head(k,p,{...f,turn:.6},152,-178+b*60,KOPF.side.horse[2],.16);
    }else{
      at(0,0,()=>{EB(-14,-58,118,58,q[1],q[2]);if(k==='cat')for(const x of[-84,-60,-34,-8])strich(x,-112+abs(x+34)*.16,1.5,40,12,q[4],4);else if(k==='dog')E(-44,-88,42,22,q[4],-.1);EB(-60,-28,48,30,q[1],q[2]);curve(-98,-44,-74,-62,-36,-52,mix(q[1],q[2],.8),3.6);ticks([[-96,-70,.9,14],[-60,-92,.5,14],[-20,-74,.6,14],[0,-52,.7,14]],mix(q[1],q[2],.65),3.4);paw(-76,-7,22,12,q,k)},1,1+b);
      if(k==='cat'){c.beginPath();c.moveTo(-116,-40);c.bezierCurveTo(-150,6,-70,2,10,-12);c.strokeStyle=q[1];c.lineWidth=26;c.lineCap='round';c.stroke();line([[-4,-10],[10,-12]],q[4],25)}
      else if(k==='rabbit')EB(-124,-56,26,24,q[3],mix(q[3],q[2],.5));
      else at(-122,-50,()=>D('M20,16 C-10,20 -40,0 -44,-28 C-26,-24 6,-18 24,-10Z',q[1]));
      paw(50,-10,26,14,q,k);paw(106,-10,26,14,q,k);
      head(k,p,{...f,turn:0,flop:k==='rabbit'?.9:0},88,-72+b*40,KOPF.sit[k][2],.1);
    }
  }
};
const pet=(k,pose,p,f,x,y,s,flip=1)=>at(x,y,()=>POSE[pose](k,p,f),s*flip,s);
const POSEOF=k=>k==='horse'||k==='dog'?'side':'sit';
/* Tierkind: gleiche Farben, größerer Kopf, wächst mit g (0 bis 5) */
const babyScale=(k,g)=>({cat:.36,dog:.38,horse:.42,rabbit:.36,hen:.66,parrot:.72}[k])*(1+g*.09);
const baby=(k,p,f,x,y,s=1,flip=1)=>pet(k,k==='horse'?'side':'sit',{fur:p.fur,head:p.babyHat||'',neck:''},{...f,baby:true,nostand:true,halter:false},x,y,s*babyScale(k,p.baby?.g||0),flip);

const bubble=(x,y,ic,s=1,left)=>at(x,y,()=>{E(4,6,52,46,'#4b2a3d1c');E(left?46:-46,56,8,8,'#fff');E(left?34:-34,40,13,13,'#fff');E(0,0,50,44,'#fff');at(0,0,I[ic],.62)},s);
/* Icon als eigenes Canvas-Element */
function icon(name,px){
  const e=document.createElement('canvas'),r=2;e.className='ic';e.width=e.height=px*r;e.style.width=e.style.height=px+'px';
  const old=c;c=e.getContext('2d');c.scale(px*r/104,px*r/104);c.translate(52,52);(typeof name==='function'?name:I[name])();c=old;return e;
}
