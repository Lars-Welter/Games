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
const KOPF={sit:{cat:[36,-266,.72],dog:[40,-272,.72],rabbit:[46,-204,.8],hen:[96,-252,.92],parrot:[0,-292,.98]},
  side:{cat:[102,-200,.67],dog:[106,-214,.67],horse:[168,-350,.63],rabbit:[90,-150,.72]}};
const furOf=(k,p)=>FUR[k][p.fur]||FUR[k][0];

/* ---------- Gesicht ---------- */
/* ein Auge; m = -1 beim gespiegelten, damit Glanz und Blick auf beiden Seiten gleich liegen */
function auge(x,y,rx,ry,iris,f,m){
  if(UM)return;
  const lx=(f.look?.[0]||0)*4, ly=(f.look?.[1]||0)*4;
  if(f.eye==='happy')return D(`M${x-rx},${y+6} Q${x},${y-ry*1.15} ${x+rx},${y+6}`,null,INK,6.5);
  if(f.eye==='sleep'||f.blink)return D(`M${x-rx},${y} Q${x},${y+ry*.9} ${x+rx},${y}`,null,INK,6.5);
  at(x,y,()=>{
    E(0,0,rx+1,ry+1,'#2e1a2b');
    c.save();c.beginPath();c.ellipse(0,0,rx*.9,ry*.92,0,0,TAU);c.clip();
    const g=c.createLinearGradient(0,-ry*.5,0,ry);g.addColorStop(0,mix(iris,'#2e1a2b',.72));g.addColorStop(.55,iris);g.addColorStop(1,mix(iris,'#ffffff',.5));
    const ix=lx*m,iy=ly*.8+ry*.12;E(ix,iy,rx*.92,ry*.9,g);
    const st=mix(iris,'#fff2c8',.55)+'88',sd=mix(iris,'#2e1a2b',.6)+'88';for(let i=0;i<14;i++){const a=i/14*TAU+.2;line([[ix+cos(a)*rx*.5,iy+sin(a)*ry*.52],[ix+cos(a)*rx*.84,iy+sin(a)*ry*.84]],i%2?st:sd,rx*.07)}
    E(ix,ly,rx*.5,ry*.56,'#24131f');E(0,-ry*1.02,rx*1.1,ry*.5,'#2e1a2b55');c.restore();
    E((-rx*.3+lx*m*.6)*m,-ry*.4+ly*.5,rx*.34,ry*.29,'#fff');E((rx*.38+lx*m*.6)*m,ry*.36,rx*.16,ry*.13,'#ffffffe0');E((-rx*.4+lx*m*.6)*m,ry*.46,rx*.09,ry*.07,'#ffffffb0');
    D(`M${-rx*.84},${-ry*.6} Q0,${-ry*(rx<17?1.62:1.46)} ${rx*1.06},${-ry*.36}`,null,INK,clamp(rx*.2,2.6,4.2));if(f.wimpern!==false)haar(rx*.82,-ry*.6,rx*1.14,-ry*.62,rx*1.34,-ry*.86,clamp(rx*.17,2.2,3.6),INK);
  });
  if(f.sad&&f.eye==='open'&&!f.blink)D(`M${x-rx*.7},${y-ry-11} L${x+rx*.8},${y-ry-3}`,null,INK,5);
}
const eyes=(x,y,rx,ry,iris,f)=>both(m=>auge(x,y,rx,ry,iris,f,m));
function mouth(y,w,f){
  if(UM)return;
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
    umriss(()=>both(()=>at(56,-60,()=>{zelle('M-42,22 C-28,-34 6,-76 24,-74 C41,-70 46,-14 40,34Z',q[1],q[2],-4,-4);D('M-18,12 C-8,-22 9,-50 20,-50 C30,-47 31,-8 26,22Z','#f79ab0');if(!UM)D('M-20,16 L-4,-12 L-3,8 L9,-10 L8,14Z',q[3])},1,1,(f.ear||0)*.12)));
    umriss(()=>zelle(CATH,q[1],q[2],-4,-11));inside(CATH,()=>{for(const m of[-1,1]){strich(m*114,-14,m>0?2.95:.19,42,11,q[4]);strich(m*116,10,m>0?3.1:.04,42,11,q[4]);strich(m*108,34,m>0?-3:-.14,34,10,q[4])}});
    inside(CATH,()=>{for(const[x,l,a]of[[-27,42,1.45],[0,52,1.57],[27,42,1.69],[-52,28,1.25],[52,28,1.9]])strich(x,-90+abs(x)*.12,a,l+4,16,q[4])});
    at(t*9,0,()=>{D('M0,2 C10,14 30,16 46,28 C62,44 40,74 0,76 C-40,74 -62,44 -46,28 C-30,16 -10,14 0,2Z',q[3]);
      eyes(46,2,22,26,'#4fbf6b',f);blush(74,38);
      mouth(37,15,f);D('M-10,22 Q0,16 10,22 Q7,33 0,34 Q-7,33 -10,22Z','#f0688a');E(-3,23,3.4,1.8,'#ffc4d2');
      both(()=>{curve(58,34,90,24,128,28,KL,2.8);curve(58,44,92,44,126,54,KL,2.8);for(const[x,y]of[[24,36],[32,42],[24,46]])E(x,y,1.8,1.8,q[4])})});
  },
  dog(q,f,t){
    umriss(()=>{zelle(DOGH,q[1],q[2],-4,-11);ticks([[-12,-88,-1.9,24],[0,-90,-1.5,30],[12,-88,-1.1,24]],q[1],9)});inside(DOGH,()=>at(t*8,0,()=>{D('M-13,-96 C-6,-40 -30,-10 -48,40 L48,40 C30,-10 6,-40 13,-96Z',q[3]);E(46,-6,34,40,mix(q[1],q[4],.5),.2)}));
    at(t*9,0,()=>{E(0,44,54,36,q[3]);eyes(42,-6,19,23,'#b06a34',f);blush(68,30);both(()=>E(40,-42,9,5,q[4]+'88',-.25));
      if(f.tongue&&!(f.mouth>.08)){D('M-11,44 Q0,50 11,44 L11,66 Q0,82 -11,66Z','#ff7f9c');line([[0,52],[0,66]],'#e0567c',3)}
      mouth(44,17,f);EB(0,22,20,15,'#4b2f42','#22121f',0,.3);E(-6,16,7,4,'#ffffffb0');both(()=>{for(const[x,y]of[[26,42],[34,48],[27,54]])E(x,y,2,2,q[4]+'aa')})});
    const s=sin(f.t*3)*.04+(f.ear||0)*.25;
    umriss(()=>both(()=>at(70,-66,()=>zelle('M-26,-6 C0,-30 40,-14 48,30 C54,76 40,110 18,108 C-6,104 4,54 -26,-6Z',q[4],mix(q[4],INK,.45),-6,-8),1,1,-s)));
  },
  horse(q,f,t){
    umriss(()=>both(()=>at(44,-88,()=>{D('M-20,18 C-22,-28 0,-62 12,-62 C26,-56 28,-10 18,22Z',q[1]);D('M-8,10 C-10,-18 4,-42 11,-42 C18,-36 18,-8 11,14Z','#e8919f')},1,1,.18+(f.ear||0)*.2)));
    umriss(()=>zelle(HORH,q[1],q[2],-4,-10));inside(HORH,()=>at(t*8,0,()=>{D('M-14,-104 C-20,-40 -10,20 -20,60 L20,60 C10,20 20,-40 14,-104Z',q[3]);E(0,106,78,50,q===FUR.horse[1]||q===FUR.horse[4]?mix(q[3],q[2],.35):q[3]);both(()=>E(-48,30,16,44,mix(q[1],q[2],.35),.1))}));
    at(t*9,0,()=>{eyes(48,-18,20,25,'#8a5230',f);both(()=>{if(f.eye==='open'&&!f.blink)D('M66,-34 L80,-42 M70,-24 L84,-28',null,INK,4);E(24,78,7,9,mix(q[2],INK,.3),.3)});blush(54,24);mouth(100,20,f)});
    if(f.halter!==false)umriss(()=>{curve(-65,50,0,70,65,50,'#ee4f86',10);both(()=>{line([[65,50],[73,-22]],'#ee4f86',9);E(66,50,9,9,'#ffc933')})});
    const m='M-32,-92 C-30,-124 34,-128 36,-94 C44,-70 26,-44 6,-28 C10,-44 6,-54 0,-60 C-6,-48 -20,-40 -28,-36 C-20,-52 -34,-70 -32,-92Z';umriss(()=>D(m,q[4]));inside(m,()=>{for(const x of[-18,-4,10])curve(x,-118,x+10,-80,x-4,-40,mix(q[4],'#ffffff',.3),3)});
  },
  rabbit(q,f,t){
    umriss(()=>both(m=>at(36,-58,()=>{const kn=m>0&&!f.flop&&!f.knickfrei;if(kn){zelle('M-22,20 C-34,-20 -34,-62 -22,-92 C-10,-118 30,-122 62,-104 C82,-90 84,-74 72,-66 C52,-74 32,-76 24,-62 C18,-40 26,-8 22,20Z',q[1],q[2],-4,-4);D('M-10,12 C-18,-20 -18,-56 -9,-78 C4,-88 14,-70 10,-52 C6,-34 14,-8 11,12Z','#f7a3b6');D('M-4,-88 C14,-104 42,-102 60,-90 C70,-82 72,-76 69,-74 C52,-82 30,-84 14,-72Z',mix(q[1],q[2],.55))}else{zelle('M-22,20 C-36,-50 -24,-132 2,-134 C28,-132 32,-50 22,20Z',q[1],q[2],-4,-3);D('M-10,10 C-20,-46 -12,-108 2,-110 C16,-108 18,-46 11,10Z','#f7a3b6')}},1,1,.14+(f.ear||0)*.22+(m<0?sin(f.t*1.3)*.05:0)+(f.flop||0))));
    umriss(()=>{zelle(RABH,q[1],q[2],-4,-10);ticks([[-10,-74,-1.9,20],[2,-76,-1.5,24],[12,-74,-1.1,18]],q[1],8)});
    at(t*8,0,()=>{D('M0,8 C16,10 40,20 48,38 C52,62 28,76 0,78 C-28,76 -52,62 -48,38 C-40,20 -16,10 0,8Z',q[3]);eyes(44,0,22,28,'#6d4456',f);blush(66,34,18,12);
      if(!(f.mouth>.08)){R(-9,46,8.5,15,3,'#fff');R(.5,46,8.5,15,3,'#fff');line([[0,48],[0,60]],'#e3d5dc',1.6)}
      mouth(40,15,f);const n=sin(f.t*9)*1.2;D('M-10,24 Q0,18 10,24 Q6,34 0,35 Q-6,34 -10,24Z','#ff8aa6');E(-3,24+n*.3,3,1.8,'#fff');
      both(()=>{curve(52,38,80,30,112,34,KL,2.5);curve(52,47,80,48,108,58,KL,2.5)})});
  },
  hen(q,f,t){
    for(const[x,y,r]of[[-20,-62,14],[2,-72,18],[24,-60,13]])EB(x,y,r,r,'#f4585a','#b9283a');
    EB(0,0,64,62,q[1],q[2]);ticks([[-34,46,1.8,16],[-14,54,1.6,16],[8,56,1.5,16],[30,48,1.3,16]],q[1],8);
    at(t*8,0,()=>{both(()=>EB(12,36,10,17,'#f4585a','#b9283a'));eyes(28,-6,14,18,'#c98030',f);blush(42,16,12,8);
      const o=(f.mouth||0)*14;D('M-17,12 Q0,-6 17,12 Q0,20 -17,12Z','#ffb43a');D(`M-13,14 Q0,${20+o*1.9} 13,14 Q0,18 -13,14Z`,'#ef8a1d');E(-4,6,5,2.6,'#ffe0a0');if(f.sad&&!o)E(0,28,0,0,INK)});
  },
  parrot(q,f,t){
    umriss(()=>{for(const[a,l]of[[-.62,34],[-.3,50],[.05,56],[.4,44]])at(0,-50,()=>D(`M-11,8 C-16,${-l*.6} -4,${-l} 2,${-l} C14,${-l*.8} 14,${-l*.4} 11,8Z`,q[a<0?1:4]),1,1,a+(f.ear||0)*.2)});
    const K='M0,-70 C44,-70 72,-40 73,0 C74,44 44,70 0,70 C-44,70 -74,44 -73,0 C-72,-40 -44,-70 0,-70Z';
    umriss(()=>zelle(K,q[1],q[2],-5,-10));
    inside(K,()=>at(t*8,0,()=>{D('M-80,24 C-54,18 -40,40 -20,44 L20,44 C40,40 54,18 80,24 L80,90 L-80,90Z',q[3])}));
    at(t*8,0,()=>{both(()=>E(37,-10,30,34,'#fffdf6'));eyes(38,-11,19,25,'#3f8fe0',f);blush(56,26,11,8);
      const o=(f.mouth||0)*24+2;umriss(()=>D(`M-20,20 C-18,${36+o} -8,${46+o} 0,${46+o} C8,${46+o} 18,${36+o} 20,20Z`,'#3a3444'));if(o>5){D(`M-14,24 C-12,${34+o} -6,${40+o} 0,${40+o} C6,${40+o} 12,${34+o} 14,24Z`,'#a3283f');E(0,34+o,8,6,'#ff7f9c')}
      const B='M-24,8 C-25,-18 25,-18 24,8 C24,26 12,36 4,54 C2,59 -3,59 -4,54 C-12,36 -24,26 -24,8Z';umriss(()=>zelle(B,'#5b5368','#2c2536',-4,-8));E(-9,1,5,8,'#ffffff66',.5);both(()=>E(7,-5,2.3,1.8,'#2c2536'))});
  }
};
function head(k,p,f,x,y,s,r=0){
  const q=furOf(k,p);
  at(x,y,()=>{HEAD[k](q,f,f.turn||0);const a=p.head&&accOf('head',p.head);if(a)umriss(()=>at(0,TOP[k],a.d,k==='hen'?.7:k==='parrot'?.75:.95));
    },s*(f.baby?1.26:1),undefined,r);
}
const neck=(p,x,y,s,r=0)=>{const a=p.neck&&accOf('neck',p.neck);if(a)umriss(()=>at(x,y,a.d,s,s,r))};

/* ---------- Körper ---------- */
/* Bein mit Verjüngung: von Breite a nach b */
/* Kaninchenpuschel und Hunderute */
function puschel(x,y,q){for(const[a,b,r]of[[0,0,22],[-13,-14,10],[-20,2,10],[-12,15,10],[5,-20,10],[6,18,9]])E(x+a,y+b,r,r,q[3])}
function rute(q){umriss(()=>zelle('M16,14 C-18,20 -62,4 -78,-40 C-50,-34 -10,-34 18,-14Z',q[1],q[2],-3,-7));D('M-50,-12 C-66,-20 -74,-30 -78,-40 C-68,-37 -58,-35 -46,-35 L-54,-27 L-43,-24 L-52,-19Z',q[3])}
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
function claw(x,y,s=1){umriss(()=>claw_(x,y,s))}
function claw_(x,y,s){at(x,y,()=>{const a='#f7ae3c',b='#d97f17',t=(x1,y1)=>{line([[0,0],[x1*.6,y1*.4-2],[x1,y1]],b,9.5);line([[0,-1],[x1*.6,y1*.4-3],[x1,y1-1]],a,7);E(x1,y1-1,4.6,3.8,mix(a,'#ffffff',.25));D(`M${x1-2.5},${y1-2} L${x1+Math.sign(x1||.4)*8},${y1+4} L${x1-1},${y1+3}Z`,'#7a4a1c')};E(0,6,30,6,'#4b2a3d24');t(-14,-4);t(-20,6);t(20,6);t(3,10);E(0,-1,6,5,a)},s)}
function shank(x,y,x2,y2,w=9){umriss(()=>limb(x,y,w*1.25,x2,y2,w,'#f7ae3c','#d97f17'));for(let i=1;i<6;i++){const u=i/6;curve(lerp(x,x2,u)-w*.42,lerp(y,y2,u)-1,lerp(x,x2,u),lerp(y,y2,u)+2,lerp(x,x2,u)+w*.42,lerp(y,y2,u)-1,'#c56f12',1.8)}}
/* Reihen kleiner Federn */
const scales=(l,col,w=3.4,r=8)=>{for(const[x,y]of l)curve(x-r,y,x,y+r*1.35,x+r,y,col,w)};
const SITB='M0,-196 C48,-196 60,-160 74,-108 C98,-56 98,2 58,2 L-58,2 C-98,2 -98,-56 -74,-108 C-60,-160 -48,-196 0,-196Z';
const FLUFF='M-46,-164 Q-56,-118 -42,-86 L-30,-96 L-21,-70 L-9,-84 L0,-56 L9,-84 L21,-70 L30,-96 L42,-86 Q56,-118 46,-164Z';
const HBODY='M-130,-26 C-138,-72 -90,-86 -44,-74 C-4,-64 40,-66 78,-80 C124,-88 146,-44 136,-2 C130,42 88,62 42,66 C-8,74 -50,74 -86,64 C-126,52 -138,16 -130,-26Z';
const shadow=(rx,ry=15)=>{E(0,3,rx,ry,'#4b2a3d1c');E(0,3,rx*.78,ry*.7,'#4b2a3d1f')};
/* Schleifchen in der geflochtenen Mähne */
const RIBBON=['#ff5c8d','#4bb8ee','#ffc933','#59bd6b','#a374e6'];

function wing(q,x,y,s,r){at(x,y,()=>{const b=mix(q[1],q[4],.35),w='M48,-14 C40,-46 -8,-50 -40,-28 C-56,-18 -72,-6 -82,8 C-72,11 -65,11 -60,9 C-67,16 -70,22 -72,29 C-61,29 -52,26 -46,22 C-50,30 -52,36 -52,43 C-40,42 -32,37 -27,31 C-28,38 -27,44 -24,49 C4,48 44,34 48,-14Z';
  umriss(()=>zelle(w,b,q[2],-3,-8));for(const[x1,y1,x2,y2]of[[-60,9,-14,-10],[-46,22,-4,2],[-27,31,8,12]])curve(x1,y1,(x1+x2)/2,(y1+y2)/2-7,x2,y2,mix(q[2],INK,.25),3.4);
  for(const[x1,y1,x2,y2]of[[-70,5,-30,-10],[-58,24,-24,7],[-41,37,-10,18]])curve(x1,y1,(x1+x2)/2,(y1+y2)/2-6,x2,y2,q[3]+'77',3);
  scales([[-22,-30],[-4,-34],[14,-32],[-12,-20],[6,-22],[24,-20],[16,-9],[33,-9]],q[3]+'b0',3.2,7)},s,s,r)}
function chick(q,f){ /* Küken */
  const y=f.air?-14:0,b=sin(f.t*3)*.02;shadow(46,8);
  for(const x of[-15,15]){shank(x,-20,x,-3,6);claw(x,-3,.6)}
  at(0,y,()=>{umriss(()=>{zelle('M0,-112 C34,-112 54,-90 54,-62 C54,-32 32,-12 0,-12 C-32,-12 -54,-32 -54,-62 C-54,-90 -34,-112 0,-112Z',q[1],q[2],-4,-8);ticks([[-6,-110,-1.9,18],[0,-111,-1.5,22],[6,-110,-1.1,18]],q[1],7)});E(0,-40,32,24,mix(q[1],q[3],.6));scales([[-12,-44],[2,-42],[15,-45],[-5,-33],[9,-33]],q[1],2.6,5);const w=.2+abs(sin(f.t*(f.flap?18:2)))*(f.flap?.9:.12);both(()=>at(48,-60,()=>{umriss(()=>E(0,8,13,25,mix(q[1],q[2],.35)));scales([[-1,6],[3,15],[0,23]],q[3]+'90',2.6,5)},1,1,-w));
    eyes(21,-73,13.5,18,'#7a4a2e',f);blush(34,-54,10,7);const o=(f.mouth||0)*10;D('M-11,-60 Q0,-71 11,-60 Q0,-54 -11,-60Z','#ffb43a');if(o>1)D(`M-9,-58 Q0,${-50+o} 9,-58Z`,'#ef8a1d')},1+b,1-b);
}
const HUHN={ab:[0,.5],auf:[.58,.58],weg:112,hub:[26,26],vor:6,mitte:[0,0]};
const POSE={
  sit(k,p,f){ /* schräg von vorn: runder Rücken und Schenkel links, Brust und Vorderbeine rechts */
    if(k==='horse')return POSE.side(k,p,f);
    if(k==='hen'||k==='parrot')return POSE.bird(k,p,f);
    const q=furOf(k,p),br=sin(f.t*2.2)*.01,wag=f.wag||1,rab=k==='rabbit',cat=k==='cat',dog=k==='dog',Y=rab?.72:1,[hx0,hy0,hs]=KOPF.sit[k],hx=hx0+(f.hx||0),hy=hy0+(f.hy||0)+sin(f.t*2.2)*1.6,dk=mix(q[1],q[2],.72);
    at(-8,0,()=>shadow(rab?108:116,14));
    if(cat){const w=sin(f.t*1.8)*9*wag,L=[];for(let i=0;i<=9;i++){const v=i/9,m=1-v;L.push([m*m*m*-70+3*m*m*v*-150+3*m*v*v*(-176+w)+v*v*v*(-142+w*1.6),m*m*m*-20+3*m*m*v*12+3*m*v*v*-14+v*v*v*(-80+w*.3),27-v*v*8])}
      umriss(()=>{strang(L);c.fillStyle=dk;c.fill();E(L[9][0],L[9][1],9.5,9.5,q[4])});strang(L);c.save();c.clip();strang(L.map(z=>[z[0]-3,z[1]-6,z[2]]));c.fillStyle=q[1];c.fill();for(const i of[3,5,7]){const a=L[i],b=L[i+1],d=[b[0]-a[0],b[1]-a[1]];zug([[a[0]-d[1]*2,a[1]+d[0]*2],[a[0]+d[1]*2,a[1]-d[0]*2]],q[4],9)}E(L[9][0],L[9][1],14,17,q[4]);c.restore()}
    else if(rab)umriss(()=>puschel(-102,-32,q));
    else at(-80,-22,()=>rute(q),1,1,-sin(f.t*(4+6*wag))*.2+.12);
    at(0,0,()=>{
      const S=dog?'M4,-226 C-34,-200 -90,-146 -102,-74 C-108,-30 -100,3 -62,3 L74,3 C75,-40 90,-84 89,-126 C88,-164 78,-196 66,-226Z':rab?'M-2,-206 C-60,-214 -116,-150 -116,-72 C-116,-22 -100,3 -62,3 L74,3 C82,-36 92,-80 90,-122 C88,-164 78,-190 62,-212Z':'M10,-226 C-26,-194 -86,-140 -102,-70 C-109,-30 -98,3 -60,3 L70,3 C71,-40 84,-88 83,-128 C82,-166 72,-196 62,-226Z';
      if(!rab)umriss(()=>at(84,-9,()=>pfote(0,mix(q[3],q[2],.35),q[2],18)));
      at(0,0,()=>{
        umriss(()=>zelle(S,q[1],q[2],-9,-7));
        inside(S,()=>{
          if(dog)D('M10,-240 C-50,-204 -96,-150 -100,-96 C-84,-84 -70,-104 -56,-100 C-44,-96 -40,-122 -26,-122 C-8,-122 -14,-160 2,-168 C14,-176 6,-204 20,-216Z',q[4]);
          if(cat)for(const[x,y,a,l]of[[-26,-196,.95,46],[-52,-170,.75,54],[-74,-138,.55,56],[-90,-106,.35,46]])strich(x,y,a,l,14,q[4],6);
          D('M26,-226 L20,-190 L31,-186 L20,-160 L33,-156 L24,-126 L40,-132 L46,-106 L57,-126 L66,-104 L74,-128 L100,-124 L100,-230Z',q[3]);
        });
        curve(-10,-168,-26,-130,-8,-96,KL+'66',3.4);
        umriss(()=>zelle('M-92,-48 C-92,-82 -68,-100 -40,-100 C-10,-100 10,-78 10,-46 C10,-14 -14,2 -44,2 C-74,2 -92,-16 -92,-48Z',q[1],q[2],-6,-9),[-66,-130,200,140]);
        if(cat)for(const[x,y,a,l]of[[-94,-68,.1,34],[-96,-47,0,34],[-90,-26,-.15,30]])strich(x,y,a,l,11,q[4],3);
        /* Vorderbeine, das ferne zuerst */
        const vor=(x,far)=>{const col=far?dk:q[1],so=far?mix(q[3],q[2],.3):q[3],L=[[x-3,far?-116:-132,far?34:46],[x-1,far?-92:-96,far?33:41],[x+1,-60,28],[x+1,-32,24],[x+1,-10,25]];
          umriss(()=>{strang(L);c.fillStyle=col;c.fill()},[x-50,far?-96:-112,100,130]);c.save();strang(L);c.clip();
          if(!rab)zacken([x+1,-64],[x+1,-10],dog?.05:.5,17,so);zug([[x-14,-84],[x-11,-56],[x-11,0]],q[2]+(far?'66':'55'),8);if(cat&&!far)for(const y of[-94,-74,-56])strich(x-20,y,.12,21,7.5,q[4]);c.restore()};
        vor(59,1);if(!f.heb)vor(22,0);
      },1,Y);
    },1+br,1-br);
    const P=(x,y,w,li)=>umriss(()=>at(x,y,()=>pfote(0,li,q[2],w)));
    {const d=rab?'M-66,-14 C-70,-2 -62,4 -42,4 L8,4 C23,4 23,-15 8,-17 C-14,-21 -46,-26 -66,-14Z':'M-60,-18 C-65,-4 -56,4 -36,4 L-3,4 C14,4 14,-15 -1,-17 C-20,-20 -42,-28 -60,-18Z',x=rab?3:-5;umriss(()=>zelle(d,rab?q[1]:q[3],rab?q[2]:mix(q[3],q[2],.6),-2,-5));for(const o of[0,8])curve(x+o,-8,x+o+3,-4,x+o+2,2,KL+'bb',2)}
    P(61,-10,19,rab?dk:mix(q[3],q[2],.2));if(!f.heb)P(22,-9,20.5,rab?q[1]:q[3]);
    const n=hs*100;neck(p,hx+n*.04,hy+n*.8,.84);
    head(k,p,{...f,turn:f.turn??.35},hx,hy,hs,(f.tilt||0));
  },
  bird(k,p,f){
    const q=furOf(k,p),b=sin(f.t*2.2)*.014,fl=f.flap?sin(f.t*22)*.5-.2:0;
    if(f.baby)return chick(q,f);
    if(k==='hen'){
      const ph=f.walk||0,am=f.amp||0;shadow(98,13);
      if(!f.nest)for(const[x,i]of[[-14,1],[14,0]]){const z=tritt(HUHN,i,ph/TAU),a=z[0]*am+(x>0?6:-6)*(1-am),u=-z[1]*am;shank(x,-58,x+a,-4-u,10);at(x+a,-4-u,()=>claw(0,0),1-z[2]*am*.3,1,z[2]*am*.8);umriss(()=>{E(x+a*.1,-56,22,22,mix(q[1],q[2],.6));for(const m of[-10,0,10])D(`M${x+m-8},-44 L${x+m},${m?-27:-21} L${x+m+8},-44Z`,mix(q[1],q[2],.6))})}
      const yn=f.nest?46:0,gr=f.graze||0,u=fr(ph/Math.PI),ruck=am*(u<.62?lerp(12,-12,u/.62):lerp(-12,12,glättung((u-.62)/.38))),[kx,ky,ks]=KOPF.sit.hen,hx=kx+gr*46+(f.hx||0)+ruck,hy=ky+yn+gr*150+(f.hy||0)+sin(f.t*2.2)*1.6,dk=mix(q[1],q[2],.7);
      at(0,yn,()=>{
        const F=[[-1.36,96,17],[-1.1,118,18],[-.82,128,19],[-.54,122,19],[-.26,102,18],[0,78,15]];
        for(const[a,l,w]of F)umriss(()=>at(-82,-128,()=>zelle(`M${-w*.6},10 C${-w*1.35},${-l*.45} ${-w},${-l*.96} 5,${-l} C${w*1.2},${-l*.92} ${w*1.3},${-l*.45} ${w*.7},10Z`,mix(q[4],INK,.12),mix(q[4],INK,.55),-5,-2),1,1,a));
      },1+b,1-b);
      const am_=[70,-150+yn],mh=[lerp(70,hx,.62)+gr*16,lerp(am_[1],hy,.55)],HL=[[64,am_[1]+14,96],[74,am_[1]-16,84],[mh[0],mh[1],62],[hx-3,hy+8,54],[hx-2,hy-6,50]],K='M-112,-146 C-92,-172 -46,-162 -10,-168 C30,-176 44,-206 72,-214 C104,-204 124,-164 118,-126 C110,-82 66,-46 14,-42 C-44,-40 -92,-76 -108,-116 C-113,-128 -116,-138 -112,-146Z',dks=mix(q[1],q[2],.72);
      umriss(()=>{at(0,yn,()=>D(K,dks),1+b,1-b);strang(HL);c.fillStyle=dks;c.fill()});
      {const hell=()=>at(-8,-10,()=>{at(0,yn,()=>D(K,q[1]),1+b,1-b);strang(HL);c.fillStyle=q[1];c.fill()});at(0,yn,()=>0);c.save();c.translate(0,yn);c.scale(1+b,1-b);c.clip(P(K));c.scale(1/(1+b),1/(1-b));c.translate(0,-yn);hell();
        at(0,yn,()=>{D('M58,-196 L64,-176 L52,-170 L62,-150 L48,-142 L60,-122 L48,-112 L62,-94 L52,-80 L70,-66 L150,-60 L150,-220Z',mix(q[3],q[1],.2));for(let i=0;i<9;i++)curve(72+(i%3)*15-(i>5?8:0),-140+Math.floor(i/3)*24+(i%3)*4,78+(i%3)*15-(i>5?8:0),-131+Math.floor(i/3)*24+(i%3)*4,84+(i%3)*15-(i>5?8:0),-140+Math.floor(i/3)*24+(i%3)*4,mix(q[3],q[2],.6),2.8)});c.restore();
        c.save();strang(HL);c.clip();hell();c.restore();
        /* Halskragen mit Federspitzen */
        for(let i=0;i<6;i++){const v=i/5,x=lerp(hx-22,34,v)+v*6,y=lerp(hy+34,am_[1]-6,v);strich(x,y,1.25-v*.2,24,9,dks,3)}for(let i=0;i<4;i++){const v=i/3;strich(lerp(hx-2,64,v),lerp(hy+42,am_[1]+2,v),1.4,20,8,dks,2)}}
      at(0,yn,()=>{
        wing(q,-20,-116,1.12,fl);
      },1+b,1-b);
      neck(p,lerp(70,hx,.55),lerp(-160+yn,hy,.5),.6,.1);
      at(hx,hy,()=>{PROF.hen(q,f);const a=p.head&&accOf('head',p.head);if(a)umriss(()=>at(-6,TOP.hen+8,a.d,.62))},ks,undefined,(f.tilt||0)+gr*.7);
    }else{
      if(!f.nostand){shadow(76,12);umriss(()=>{R(-60,-14,120,16,8,'#a9704a');R(-8,-96,16,86,5,'#c98648')});R(-2,-96,8,82,4,'#a9704a')}
      const auf=f.flap?.62+sin(f.t*20)*.38:.03+sin(f.t*2.2)*.02,feder=(l,w,col)=>{D(`M-7,0 C${-w},${l*.35} ${-w},${l*.9} 0,${l} C${w},${l*.9} ${w},${l*.35} 7,0Z`,col,UM?0:KL+'70',2)};
      umriss(()=>{for(const[x,l,i]of[[-20,108,4],[20,104,4],[0,126,1]])D(`M${x-15},-104 L${x+15},-104 L${(x*.7+11).toFixed(0)},${-104+l*.8} Q${x*.7},${-104+l} ${(x*.7-11).toFixed(0)},${-104+l*.8}Z`,i===1?mix(q[1],q[2],.4):q[4])});for(const x of[-15,15,0])line([[x*1.1,-90],[x*.75,x?-20:0]],KL+'44',2.6);
      if(!f.nostand){umriss(()=>R(-100,-105,200,18,9,'#c98648'));R(-94,-102,188,5,2.5,'#e5ab6e')}
      at(0,0,()=>{
        const fl_=vorn=>both(()=>at(56,-224,()=>{const w=(a,b)=>lerp(a,b,auf);
          for(const[n,l,br,col]of[[6,118,15,q[4]],[5,82,15,mix(q[3],'#ff8a2b',.35)],[4,50,16,q[1]]])umriss(()=>{for(let i=0;i<n;i++){const u=i/(n-1);at(0,0,()=>feder(l*(1-u*.16*(1-auf)-abs(u-.3)*.2*auf),br,col),1,1,-w(lerp(-.2,.3,u),lerp(2.2,.55,u)))}if(n===4)E(-4,4,19,18,q[1])})}));
        if(auf>.3)fl_();
        const K='M0,-276 C50,-276 74,-232 72,-176 C70,-122 36,-92 0,-92 C-36,-92 -70,-122 -72,-176 C-74,-232 -50,-276 0,-276Z';umriss(()=>zelle(K,q[1],q[2],-6,-8));
        inside(K,()=>{D('M-44,-250 L-36,-236 L-26,-250 L-14,-232 L0,-248 L14,-232 L26,-250 L36,-236 L44,-250 C54,-200 50,-140 28,-116 C12,-104 -12,-104 -28,-116 C-50,-140 -54,-200 -44,-250Z',q[3]);for(let r=0;r<4;r++)for(let i=-1;i<2;i++)curve(i*22+(r%2)*11-14,-200+r*23,i*22+(r%2)*11-5,-190+r*23,i*22+(r%2)*11+4,-200+r*23,mix(q[3],q[1],.55),3.6)});
        if(auf<=.3)fl_();
        umriss(()=>both(()=>{E(26,-110,21,14,q[1])}));umriss(()=>both(()=>{for(const x of[13,26,39])E(x,-98,7.4,13,'#8d8399')}));both(()=>{for(const x of[13,26,39])E(x-2,-103,2.4,4,'#ffffff66')});
      },1+b,1-b);
      neck(p,0,-226,.8);
      head(k,p,f,(f.hx||0),KOPF.sit.parrot[1]+(f.hy||0)+sin(f.t*2.2)*2,KOPF.sit.parrot[2],(f.tilt||0));
    }
  },
  lie(k,p,f){
    if(k==='hen'){at(0,0,()=>{E(0,-4,128,26,'#c98f2c');for(let i=0;i<16;i++)line([[-120+i*16,-2-(i%3)*5],[-96+i*16,-18+(i%4)*6]],i%2?'#f2cf62':'#dba92e',7)});return POSE.bird(k,p,{...f,nest:1})}
    if(k==='parrot')return POSE.bird(k,p,{...f,hy:12,tilt:.08});
    const q=furOf(k,p),b=sin(f.t*1.6)*.02,H=k==='horse';
    shadow(H?190:142);
    const dk=mix(q[1],q[2],.72),EL=(x,y,rx,ry)=>`M${x-rx},${y} C${x-rx},${y-ry*.62} ${x-rx*.6},${y-ry} ${x},${y-ry} C${x+rx*.6},${y-ry} ${x+rx},${y-ry*.62} ${x+rx},${y} C${x+rx},${y+ry*.7} ${x+rx*.7},${y+ry} ${x},${y+ry} C${x-rx*.7},${y+ry} ${x-rx},${y+ry*.7} ${x-rx},${y}Z`;
    if(H){
      umriss(()=>D('M-150,-90 C-216,-96 -222,-20 -178,-2 L-184,-22 L-166,-8 C-172,-44 -164,-60 -138,-64Z',q[4]));
      const hz=[[48,-84,104],[92,-116,88],[128,-160,62],[142,-186,50]];
      at(0,0,()=>{umriss(()=>{zelle(EL(-10,-78,154,78),q[1],q[2],-8,-14);strang(hz);c.fillStyle=q[1];c.fill()});for(const x of[66,-84]){umriss(()=>{limb(x-6,-24,48,x+52,-15,30,q[1],dk);at(x+58,-15,()=>huf(-1.45,p.fur===3?q[1]:q[3],q[2],20))},[x+22,-46,110,60])}curve(-120,-60,-60,-112,-24,-50,KL+'88',3.4)},1,1+b);
      umriss(()=>{for(let i=0;i<7;i++)at(34+i*14,-128-i*13,()=>D('M-16,-10 C-6,-24 14,-18 16,0 C14,20 -2,34 -22,42 C-16,26 -24,8 -16,-10Z',q[4]),1.1)});for(let i=0;i<7;i++)curve(30+i*14,-126-i*13,36+i*14,-106-i*13,20+i*14,-94-i*13,mix(q[4],INK,.35),2.6);
      neck(p,106,-128,.8,.4);head(k,p,{...f,turn:.6},152,-178+b*60,KOPF.side.horse[2],.16);
    }else{
      if(k==='rabbit')umriss(()=>puschel(-126,-54,q));else if(k==='dog')at(-116,-34,()=>rute(q),.9,.9,.3);
      at(0,0,()=>{const K=EL(-14,-58,120,60);umriss(()=>zelle(K,q[1],q[2],-7,-12));inside(K,()=>{if(k==='cat')for(const x of[-84,-60,-34,-8])strich(x,-118+abs(x+34)*.16,1.5,44,14,q[4],4);else if(k==='dog')D('M-96,-130 L-88,-92 C-70,-78 -60,-90 -46,-80 C-30,-72 -20,-90 -6,-88 L4,-130Z',q[4])});
        umriss(()=>zelle(EL(-60,-30,50,32),q[1],q[2],-5,-7),[-104,-80,110,90]);umriss(()=>paw(-72,-7,24,13,q,k))},1,1+b);
      if(k==='cat'){const L=[[-118,-44,26],[-134,-14,27],[-100,-2,27],[-50,-5,26],[-6,-10,24]];umriss(()=>{strang(L);c.fillStyle=q[1];c.fill();E(-2,-11,11.5,11.5,q[4])});c.save();strang(L);c.clip();E(2,-11,20,18,q[4]);for(const x of[-34,-62])strich(x,-24,1.5,36,9,q[4]);c.restore()}
      umriss(()=>paw(50,-10,27,15,q,k));umriss(()=>paw(108,-10,27,15,q,k));
      head(k,p,{...f,turn:0,flop:k==='rabbit'?.9:0},86,-74+b*40,KOPF.sit[k][2],.1);
    }
  }
};
const pet=(k,pose,p,f,x,y,s,flip=1)=>at(x,y,()=>figur(mix(mix(furOf(k,p)[2],furOf(k,p)[4],.35),'#2a1410',.72),()=>POSE[pose](k,p,f)),s*flip,s);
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
