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
const furOf=(k,p)=>FUR[k][p.fur]||FUR[k][0];

/* ---------- Gesicht ---------- */
function eyes(x,y,rx,ry,iris,f){
  const lx=(f.look?.[0]||0)*4, ly=(f.look?.[1]||0)*4;
  both(m=>{
    if(f.eye==='happy')D(`M${x-rx},${y+6} Q${x},${y-ry*1.15} ${x+rx},${y+6}`,null,INK,7);
    else if(f.eye==='sleep'||f.blink)D(`M${x-rx},${y} Q${x},${y+ry*.9} ${x+rx},${y}`,null,INK,7);
    else at(x,y,()=>{
      E(0,2,rx+3,ry+3,'#ffffff55');E(0,0,rx,ry,'#2e1a2b');
      c.save();c.beginPath();c.ellipse(0,0,rx*.9,ry*.92,0,0,TAU);c.clip();
      const g=c.createLinearGradient(0,-ry*.5,0,ry);g.addColorStop(0,mix(iris,'#2e1a2b',.75));g.addColorStop(.55,iris);g.addColorStop(1,mix(iris,'#ffffff',.55));
      E(lx*m,ly*.8+ry*.12,rx*.92,ry*.9,g);E(lx*m,ly,rx*.5,ry*.56,'#2e1a2b');c.restore();
      E((-rx*.3+lx*m*.6)*m,-ry*.4+ly*.5,rx*.38,ry*.32,'#fff');E((rx*.38+lx*m*.6)*m,ry*.34,rx*.18,ry*.15,'#fff');E((-rx*.4+lx*m*.6)*m,ry*.42,rx*.1,ry*.08,'#ffffffc0');
      D(`M${-rx*1.02},${-ry*.42} Q0,${-ry*(rx<17?1.62:1.46)} ${rx*1.06},${-ry*.36}`,null,INK,clamp(rx*.22,2.8,4.5));line([[rx*.96,-ry*.5],[rx*1.3,-ry*.8]],INK,clamp(rx*.19,2.4,4));
    });
    if(f.sad&&f.eye==='open'&&!f.blink)D(`M${x-rx*.7},${y-ry-11} L${x+rx*.8},${y-ry-3}`,null,INK,5);
  });
}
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
    D(CATH,ball(0,0,112,86,q[1],q[2]));inside(CATH,()=>{for(const m of[-1,1]){line([[m*116,-10],[m*84,-5]],q[4],10);line([[m*122,12],[m*86,13]],q[4],10)}});
    for(const[x,y]of[[-24,-52],[0,-42],[24,-52]])line([[x*1.05,-80],[x,y]],q[4],11);
    at(t*9,0,()=>{both(()=>E(18,40,28,22,q[3]));E(0,54,26,17,q[3]);
      eyes(46,2,22,26,'#4fbf6b',f);blush(74,38);
      mouth(37,15,f);D('M-10,22 Q0,16 10,22 Q7,33 0,34 Q-7,33 -10,22Z','#f0688a');E(-3,23,3.4,1.8,'#ffc4d2');
      both(()=>{curve(50,36,80,26,110,30,'#fffffff0',3);curve(50,44,82,44,110,52,'#fffffff0',3);for(const[x,y]of[[24,36],[32,42],[24,46]])E(x,y,1.8,1.8,q[4])})});
  },
  dog(q,f,t){
    D(DOGH,ball(0,0,94,90,q[1],q[2]));inside(DOGH,()=>at(t*8,0,()=>{D('M-13,-96 C-6,-40 -30,-10 -48,40 L48,40 C30,-10 6,-40 13,-96Z',q[3]);E(46,-6,34,40,q[4]+'66',.2)}));
    ticks([[-12,-88,-1.9,24],[0,-90,-1.5,30],[12,-88,-1.1,24]],q[1],9);
    at(t*9,0,()=>{EB(0,44,52,35,q[3],mix(q[3],q[2],.35));eyes(42,-6,19,23,'#b06a34',f);blush(68,30);both(()=>E(40,-42,9,5,q[4]+'88',-.25));
      if(f.tongue&&!(f.mouth>.08)){D('M-11,44 Q0,50 11,44 L11,66 Q0,82 -11,66Z','#ff7f9c');line([[0,52],[0,66]],'#e0567c',3)}
      mouth(44,17,f);EB(0,22,20,15,'#4b2f42','#22121f',0,.3);E(-6,16,7,4,'#ffffffb0');both(()=>{for(const[x,y]of[[26,42],[34,48],[27,54]])E(x,y,2,2,q[4]+'aa')})});
    const s=sin(f.t*3)*.04+(f.ear||0)*.25;
    both(()=>at(70,-66,()=>{const e='M-26,-6 C0,-30 40,-14 46,30 C52,76 38,108 18,106 C-6,102 4,54 -26,-6Z';D(e,ball(12,30,44,72,q[4],mix(q[4],INK,.4),.22));ticks([[20,100,2.2,16],[30,92,1.9,18]],mix(q[4],INK,.4),5)},1,1,-s));
  },
  horse(q,f,t){
    both(()=>at(44,-88,()=>{D('M-20,18 C-22,-28 0,-62 12,-62 C26,-56 28,-10 18,22Z',ball(0,-20,28,44,q[1],q[2]));D('M-8,10 C-10,-18 4,-42 11,-42 C18,-36 18,-8 11,14Z','#ffb0b8')},1,1,.18+(f.ear||0)*.2));
    D(HORH,ball(0,0,84,120,q[1],q[2]));inside(HORH,()=>at(t*8,0,()=>{D('M-14,-104 C-20,-40 -10,20 -20,60 L20,60 C10,20 20,-40 14,-104Z',q[3]);EB(0,102,78,52,q[3],mix(q[3],q[2],.5))}));
    at(t*9,0,()=>{eyes(48,-18,20,25,'#8a5230',f);both(()=>{if(f.eye==='open'&&!f.blink)D('M66,-34 L80,-42 M70,-24 L84,-28',null,INK,4);E(24,78,7,9,mix(q[2],INK,.3),.3)});blush(54,24);mouth(100,20,f)});
    if(f.halter!==false){curve(-65,50,0,70,65,50,'#d92d68',11);curve(-62,47,0,66,62,47,'#ff7fa5',3);both(()=>{line([[65,50],[73,-22]],'#d92d68',10);E(66,50,9,9,'#ffc933');E(64,48,3,3,'#fff3c4')})}
    const m='M-32,-92 C-30,-124 34,-128 36,-94 C44,-70 26,-44 6,-28 C10,-44 6,-54 0,-60 C-6,-48 -20,-40 -28,-36 C-20,-52 -34,-70 -32,-92Z';D(m,ball(0,-84,40,50,q[4],mix(q[4],INK,.3),.3));inside(m,()=>{for(const x of[-18,-4,10])curve(x,-118,x+10,-80,x-4,-40,mix(q[4],'#ffffff',.3),3)});
  },
  rabbit(q,f,t){
    both(m=>at(36,-58,()=>{const e='M-22,20 C-36,-50 -24,-132 2,-134 C28,-132 32,-50 22,20Z';D(e,ball(0,-60,30,84,q[1],q[2]));D('M-10,10 C-20,-46 -12,-108 2,-110 C16,-108 18,-46 11,10Z','#ffb0c0');ticks([[-10,8,-1.4,26],[0,10,-1.55,26],[9,8,-1.7,24]],q[3],4)},1,1,.14+(f.ear||0)*.22+(m<0?sin(f.t*1.3)*.05:0)+(f.flop||0)));
    D(RABH,ball(0,0,94,84,q[1],q[2]));ticks([[-10,-74,-1.9,20],[2,-76,-1.5,24],[12,-74,-1.1,18]],q[1],8);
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
    },s*(f.baby?1.2:1),undefined,r);
}
const neck=(p,x,y,s,r=0)=>{const a=p.neck&&accOf('neck',p.neck);if(a)at(x,y,a.d,s,s,r)};

/* ---------- Körper ---------- */
/* Bein mit Verjüngung: von Breite a nach b */
function limb(x1,y1,a,x2,y2,b,col,dark){
  const n=Math.hypot(x2-x1,y2-y1)||1,u=(y2-y1)/n/2,v=-(x2-x1)/n/2;
  const g=c.createLinearGradient(x1-u*a,y1-v*a,x1+u*a,y1+v*a);if(u<0){g.addColorStop(0,col);g.addColorStop(1,dark)}else{g.addColorStop(0,mix(col,'#ffffff',.16));g.addColorStop(.3,col);g.addColorStop(1,dark)}
  c.fillStyle=g;c.beginPath();c.moveTo(x1+u*a,y1+v*a);c.lineTo(x2+u*b,y2+v*b);c.lineTo(x2-u*b,y2-v*b);c.lineTo(x1-u*a,y1-v*a);c.fill();c.beginPath();c.arc(x1,y1,a/2,0,TAU);c.fill();c.beginPath();c.arc(x2,y2,b/2,0,TAU);c.fill()}
function leg(x,y,len,w,a,b,col,dark,foot,sock,H){
  const h=len/2,kx=x+sin(a)*h,ky=y+cos(a)*h,fx=kx+sin(a-b)*h,fy=ky+cos(a-b)*h,d=mix(col,dark,.75);
  if(H){limb(x,y,w*1.25,kx,ky,w*.76,col,d);limb(kx,ky,w*.76,fx,fy,w*.6,col,d);curve(kx-w*.24,ky+9,kx,ky+15,kx+w*.26,ky+8,d,3);curve(kx-6,ky-9,kx-8,ky,kx-5,ky+6,'#ffffff55',4)}
  else{limb(x,y,w*1.1,kx,ky,w*.9,col,d);limb(kx,ky,w*.9,fx,fy,w*.76,col,d)}
  if(sock){limb(lerp(kx,fx,.55),lerp(ky,fy,.55),w*(H?.67:.8),fx,fy,w*(H?.66:.8),sock,mix(sock,dark,.3));at(lerp(kx,fx,.55),lerp(ky,fy,.55),()=>{for(const m of[-1,0,1])D(`M${m*w*.22-4},2 L${m*w*.22},${-9} L${m*w*.22+4},2Z`,sock)},1,1,-(a-b))}
  at(fx,fy,foot,1,1,-(a-b)*.6);
}
/* Pfote von vorn: Zehen, kleine Krallen, Fellbüschel */
function paw(x,y,rx,ry,q,k,far){
  const li=k==='rabbit'?q[3]:q[3],dk=mix(li,q[2],.42),n=k==='rabbit'?3:4;
  E(x,y+ry*.72,rx*1.04,ry*.34,'#4b2a3d2e');EB(x,y-ry*.12,rx,ry*.95,li,dk);
  for(let i=0;i<n;i++){const o=(i-(n-1)/2)/(n/2),tx=x+o*rx*.86,ty=y+ry*(.3-abs(o)*.16),tr=rx*(1.12/n+.02);
    if(k==='dog')D(`M${tx-3},${ty+ry*.42} L${tx},${ty+ry*.86} L${tx+3},${ty+ry*.42}Z`,'#5b4048');
    EB(tx,ty,tr,ry*.6,li,dk,0,.5)}
  for(let i=1;i<n;i++){const o=(i-n/2)/(n/2),tx=x+o*rx*.84;curve(tx,y-ry*.12,tx-o*2,y+ry*.3,tx-o*1,y+ry*.66,mix(li,q[2],.75),2.4)}
  E(x-rx*.34,y-ry*.42,rx*.3,ry*.2,'#ffffff80',-.2)}
/* Hinterpfote von unten: rosa Ballen */
function sole(x,y,rx,ry,q,k,r){at(x,y,()=>{
  const li=k==='rabbit'?q[3]:mix(q[3],q[1],k==='cat'?.1:.2),dk=mix(li,q[2],.5),pk=k==='dog'?'#a8747c':'#ff9db4',pd=k==='dog'?'#7c5058':'#ec7692';
  E(0,ry*.86,rx*.95,ry*.2,'#4b2a3d26');
  for(let i=0;i<4;i++){const o=(i-1.5)/1.5;EB(o*rx*.6,-ry*(.68-abs(o)*.3),rx*.32,ry*.36,li,dk,o*.35)}
  EB(0,ry*.08,rx*.96,ry*.86,li,dk);
  for(let i=0;i<4;i++){const o=(i-1.5)/1.5;EB(o*rx*.56,-ry*(.52-abs(o)*.3),rx*.15,ry*.19,pk,pd,o*.35,.55)}
  D(`M0,${-ry*.12} C${rx*.3},${-ry*.12} ${rx*.52},${ry*.2} ${rx*.42},${ry*.44} C${rx*.3},${ry*.62} ${rx*.12},${ry*.46} 0,${ry*.48} C${-rx*.12},${ry*.46} ${-rx*.3},${ry*.62} ${-rx*.42},${ry*.44} C${-rx*.52},${ry*.2} ${-rx*.3},${-ry*.12} 0,${-ry*.12}Z`,ball(0,ry*.1,rx*.5,ry*.5,pk,pd,.55));E(-rx*.14,ry*.08,rx*.12,ry*.07,'#ffffffa0',-.3)},1,1,r)}
/* Pfote von der Seite */
function pawSide(q,k){
  const li=q[3],dk=mix(li,q[2],.45);
  if(k==='rabbit'){EB(9,0,29,12,li,dk);for(const x of[22,30,36])EB(x,3-(x-22)*.05,7.5,7.6,li,dk,0,.5);for(const x of[25.5,33])curve(x,-3,x+2,2,x+1,8,mix(li,q[2],.7),2);ticks([[-12,-6,2.6,8],[-6,-9,2.4,8]],li,4);return}
  EB(4,0,20,12.5,li,dk);for(const x of[8,16,22])EB(x,3,7.4,8,li,dk,0,.5);if(k==='dog')for(const x of[14,21,28])D(`M${x-2},5 L${x+4},9 L${x-1},10Z`,'#5b4048');
  for(const x of[12,19])curve(x,-4,x+3,2,x+1,9,mix(li,q[2],.75),2.2);E(1,-6,7,3,'#ffffff80')}
/* Huf mit Eisen, Wachstumsringen, Kronrand und Fesselbehang */
function hoof(hair,dark,horn='#6d5563'){
  D('M-16,-12 L14,-12 C20,-3 25,4 28,11 L-21,11 C-21,3 -19,-5 -16,-12Z',ball(-3,-8,30,26,horn,mix(horn,'#22121f',.55),.42));
  for(const[y,a,b]of[[-3,-17,19],[3,-18,23]])curve(a,y,2,y+4,b,y,'#ffffff30',2.4);D('M-10,-9 C-13,-2 -14,3 -14,8 L-7,8 C-7,2 -6,-4 -4,-9Z','#ffffff38');
  D('M-22,9 L29,9 L31,15 Q30,16 28,16 L-22,16 Q-24,16 -23,14Z',grad(9,16,'#e6edf4','#93a5b8'));for(const x of[-13,-3,7,17])E(x,12.4,1.5,1.5,'#5d6f82');
  const f=ball(-2,-22,26,24,hair,mix(hair,dark,.45),.35);
  D('M-15,-34 C-8,-38 8,-38 15,-34 C22,-24 23,-13 19,-3 C15,-6 13,-8 12,-10 C11,-5 9,-1 5,3 C2,-1 0,-5 0,-9 C-3,-3 -6,0 -10,3 C-12,-2 -13,-6 -13,-9 C-17,-5 -20,-3 -24,-2 C-24,-14 -21,-26 -15,-34Z',f);
  ticks([[-13,-24,1.75,15],[-3,-24,1.6,17],[8,-24,1.4,15]],mix(hair,dark,.5),2.4)}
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
const POSE={
  sit(k,p,f){
    if(k==='hen'||k==='parrot')return POSE.bird(k,p,f);
    const q=furOf(k,p),br=sin(f.t*2.2)*.012,wag=f.wag||1,rab=k==='rabbit';
    shadow(114);
    if(k==='cat'){const w=sin(f.t*1.8)*16*wag,go=(col,lw)=>{c.beginPath();c.moveTo(56,-20);c.bezierCurveTo(150,-10,136+w,-90,118+w,-128);c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.stroke()};go(q[2],30);go(q[1],25);line([[121+w,-112],[117+w,-130]],q[4],27);line([[131+w*.7,-74],[128+w*.8,-86]],q[4],26)}
    else if(rab){EB(94,-40,30,28,q[3],mix(q[3],q[2],.5));for(const[x,y]of[[112,-60],[122,-44],[120,-26],[104,-66]])EB(x,y,10,10,q[3],mix(q[3],q[2],.4))}
    else at(66,-40,()=>{D('M-10,10 C30,14 64,-14 62,-56 C40,-44 6,-40 -10,-20Z',ball(26,-20,44,44,q[1],q[2]));D('M44,-38 C56,-34 62,-44 62,-56 C52,-50 44,-46 44,-38Z',q[3])},1,1,sin(f.t*(4+6*wag))*.22);
    at(0,0,()=>{
      D(SITB,ball(0,-100,98,120,q[1],q[2]));inside(SITB,()=>{EB(0,-78,46,86,q[3],mix(q[3],q[2],.28));if(k==='cat')for(const y of[-120,-90,-60])for(const m of[-1,1])line([[m*100,y-6],[m*64,y]],q[4],11);both(()=>{E(74,-40,40,46,ball(66,-54,44,50,q[1],mix(q[1],q[2],.75),.18));curve(40,-62,56,-90,84,-84,mix(q[1],q[2],.8),3.6)});ticks([[-62,-150,1.9,16],[-54,-134,1.9,16],[60,-146,1.2,16],[52,-130,1.2,16],[70,-104,1.3,14],[-72,-108,1.9,14]],mix(q[1],q[2],.7),3.4);if(k==='cat')both(()=>{line([[98,-52],[74,-48]],q[4],9);line([[96,-32],[78,-30]],q[4],8)})});E(0,-16,20,18,q[2]+'99');
      both(()=>sole(80,-17,rab?31:29,rab?25:22,q,k,.2));
      both(()=>{limb(25,-98,38,25,-22,33,q[1],mix(q[1],q[2],.8));line([[15,-90],[16,-34]],'#ffffff2e',7);if(k==='cat')for(const y of[-52,-38])line([[38,y],[29,y+2]],q[4],7);D('M10,-26 L15,-37 L20,-28 L25,-39 L30,-28 L36,-36 L41,-24 L40,-14 L10,-14Z',mix(q[3],q[2],.12));paw(25,-11,25,16,q,k)});
      D(FLUFF,q[3]);ticks([[-22,-130,1.3,20],[4,-120,1.55,22],[24,-132,1.8,18]],mix(q[3],q[2],.35),3);ticks([[-10,-150,1.4,14],[12,-148,1.7,14],[-30,-110,1.5,13],[30,-112,1.7,13]],'#ffffffb0',3);
      
    },1+br,1-br);
    neck(p,0,-184,1.02);
    head(k,p,f,(f.hx||0),(rab?-238:-246)+(f.hy||0)+sin(f.t*2.2)*2,1,(f.tilt||0));
  },
  bird(k,p,f){
    const q=furOf(k,p),b=sin(f.t*2.2)*.014,fl=f.flap?sin(f.t*22)*.5-.2:0;
    if(f.baby)return chick(q,f);
    if(k==='hen'){
      const ph=f.walk||0,am=f.amp||0;shadow(98,13);
      if(!f.nest)for(const[x,o]of[[-22,0],[22,Math.PI]]){const a=sin(ph+o)*am*18,u=max(0,cos(ph+o))*am*14;shank(x,-58,x+a,-4-u,10);claw(x+a,-4-u);EB(x+a*.1,-56,21,22,mix(q[1],q[2],.45),q[2]);for(const m of[-10,0,10])D(`M${x+m-7},-44 L${x+m},${m?-27:-22} L${x+m+7},-44Z`,mix(q[1],q[2],.6))}
      at(0,f.nest?46:0,()=>{
        for(const[a,l]of[[-1.15,86],[-.85,100],[-.5,92],[-.15,74]])at(-84,-138,()=>D(`M-14,10 C-22,${-l*.5} -8,${-l} 4,${-l} C18,${-l} 20,${-l*.5} 14,10Z`,ball(0,-l*.5,20,l*.6,q[4],mix(q[4],INK,.3),.25)),1,1,a);
        for(const[a,l]of[[-1.15,86],[-.85,100],[-.5,92],[-.15,74]])at(-84,-138,()=>{curve(0,-6,-3,-l*.5,3,-l*.86,'#ffffff50',3);for(const u of[.45,.62,.78])both(()=>line([[0,-l*u],[8,-l*u-8]],'#ffffff2c',2.4))},1,1,a);
        D('M-116,-150 C-96,-210 10,-176 40,-206 C66,-228 120,-196 108,-132 C98,-66 40,-40 -10,-42 C-76,-44 -132,-90 -116,-150Z',ball(-6,-120,118,86,q[1],q[2]));
        E(66,-100,34,46,q[3]+'aa',.3);ticks([[40,-92,1.7,16],[58,-76,1.7,16],[74,-96,1.7,16],[56,-112,1.7,16]],q[3],5);scales([[30,-176],[48,-168],[68,-172],[38,-154],[58,-150],[78,-152],[28,-136],[46,-130],[-70,-160],[-54,-170],[-36,-176],[-88,-140]],mix(q[1],q[2],.6),3.4,8);scales([[48,-104],[66,-108],[82,-116],[58,-88],[74,-92]],mix(q[3],q[1],.5),3.2,7);
        wing(q,-24,-116,1.05,fl);
        
      },1+b,1-b);
      neck(p,74,(f.nest?46:0)-168,.72,.06);
      head(k,p,f,74+(f.graze||0)*34+(f.hx||0),(f.nest?46:0)-226+(f.graze||0)*110+(f.hy||0)+sin(f.t*2.2)*2,1,(f.tilt||0)+(f.graze||0)*.5);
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
      neck(p,0,-262,.78);
      head(k,p,f,(f.hx||0),-306+(f.hy||0)+sin(f.t*2.2)*2,1,(f.tilt||0));
    }
  },
  side(k,p,f){
    if(k==='hen'||k==='parrot')return POSE.bird(k,p,f);
    const q=furOf(k,p),H=k==='horse',B=k==='rabbit',ph=f.walk||0,am=f.amp??0,g=f.graze||0,air=f.air,by0=f.baby;
    const len=H?122:B?44:62,w=H?37:30,top=H?-128:B?-50:-66,bx=H?135:B?84:94,by=H?-190:B?-82:-98,ry=H?78:B?58:55,fr=H?88:B?50:58,hi=H?-92:B?-52:-60;
    const near=[q[1],q[2]],far=[mix(q[1],q[2],.8),q[2]],sock=H?(p.fur===3?null:q[3]):null;
    const foot=H?()=>hoof(p.fur===3?q[1]:q[3],q[2]):()=>pawSide(q,k);
    const bob=air?0:abs(sin(ph))*am*(H?12:B?22:8);
    const L=(x,o,cs,front)=>{let a=sin(ph+o)*am,b=max(0,cos(ph+o))*am*1.5;if(air){a=front?.75:-.75;b=front?1.5:.2}leg(x,top-bob*.5,len,w,a,b,...cs,foot,sock,H)};
    const O=f.gallop||B?[0,.6,Math.PI,Math.PI+.6]:[0,Math.PI,Math.PI,0];
    if(!air)shadow(bx+18,H?17:12);
    c.save();c.rotate(f.rot||0);
    if(H){const s=sin(f.t*2+ph)*14,l=am>.4?46:0;c.beginPath();c.moveTo(-118,-232-bob);c.bezierCurveTo(-176-l,-246,-184-l+s,-150-l*.6,-158-l*1.7+s,-64-l*1.4);c.bezierCurveTo(-150-l+s*.5,-110-l*.6,-132-l*.4,-140,-106,-186);c.closePath();c.fillStyle=ball(-150,-160,50,90,q[4],mix(q[4],INK,.35),.3);c.fill();for(const d of[0,12,24])curve(-124+d*.4,-222-bob+d,-168-l+d+s*.6,-170-l*.5+d*.6,-156-l*1.5+s+d*.2,-92-l*1.3+d*.4,mix(q[4],'#ffffff',.28),3)}
    else if(k==='cat'){const s=sin(f.t*3)*14,go=(col,lw)=>{c.beginPath();c.moveTo(-80,-112-bob);c.bezierCurveTo(-130,-118,-134+s,-160,-112+s,-206);c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.stroke()};go(q[2],26);go(q[1],22);line([[-116+s,-192],[-112+s,-206]],q[4],23)}
    else if(B)EB(-84,-104-bob,24,22,q[3],mix(q[3],q[2],.5));
    else at(-82,-126-bob,()=>D('M10,16 C-24,12 -46,-18 -40,-56 C-22,-44 4,-34 18,-12Z',ball(-10,-16,34,40,q[1],q[2])),1,1,sin(f.t*13)*.28);
    L(fr-10,O[1],far,1);L(hi-10,O[3],far,0);
    at(0,by-bob,()=>{
      const mark=()=>{if(k==='cat')for(const x of[-50,-20,10])line([[x-6,-70],[x,-26]],q[4],12);
        if(k==='dog'){E(-22,-34,40,30,q[4],.2);EB(74,28,36,40,q[3],mix(q[3],q[2],.3))}
        if(B)E(20,40,60,26,q[3]);
        if(H&&p.fur===4)for(const[x,y]of[[-84,-18],[-60,8],[-98,14]])at(x,y,()=>D(HEART,'#ff94c4'),.24);
        if(H&&p.fur===1)for(const[x,y]of[[-80,-30],[-56,-10],[-94,2],[-40,-36],[-66,24]])E(x,y,9,7,'#d9d1d6')};
      if(H){D(HBODY,ball(0,-6,150,84,q[1],q[2]));inside(HBODY,mark);curve(92,-30,112,6,96,44,q[2]+'66',5);curve(70,34,86,46,104,40,q[2]+'55',4);curve(-30,58,10,64,50,56,'#ffffff30',5);E(-40,-46,60,14,'#ffffff24',-.05);ticks([[-118,-10,1.4,15],[-112,14,1.3,15],[-20,50,.2,14],[4,54,.1,14],[118,-22,1.8,14],[122,-4,1.8,14]],mix(q[1],q[2],.6),3.2);curve(-96,-34,-62,-6,-84,40,q[2]+'55',5)}
      else{E(0,0,bx,ry,ball(0,0,bx,ry*1.1,q[1],q[2]));c.save();c.beginPath();c.ellipse(0,0,bx,ry,0,0,TAU);c.clip();mark();E(-8,-ry*.62,bx*.55,ry*.16,'#ffffff30');ticks([[-60,14,.5,13],[-44,26,.4,13],[-20,30,.3,13],[10,28,.2,13],[34,-18,.6,13],[-6,-10,.4,12]],mix(q[1],q[2],.65),3.2);c.restore();if(k==='dog'||k==='cat')ticks([[-20,ry-5,.6,13],[-4,ry-3,.6,13],[12,ry-4,.6,13]],q[1],6)}
      });
    if(H){
      const hx=lerp(150,214,g),hy=lerp(-338,-108,g)-bob+sin(f.t*2)*2+(f.hy||0),x0=74,y0=-212-bob,x1=hx-14,y1=hy+18;
      line([[x0,y0],[x1,y1]],q[1],88);line([[x0-10,y0+8],[x1-14,y1]],'#ffffff20',34);
      const nx=y1-y0,ny=-(x1-x0),n=Math.hypot(nx,ny),M=(u,o)=>[lerp(x0-18,x1,u)+nx/n*o,lerp(y0-8,y1-26,u)+ny/n*o];
      for(let i=0;i<7;i++){const[a,b]=M(i/6,44),s=sin(f.t*2.4+i)*2;EB(a+s,b,25,29,q[4],mix(q[4],INK,.32),0,.3)}
      for(let i=0;i<6;i++){const[a,b]=M(i/6+.06,36);curve(a-8,b-14,a+12,b,a-6,b+18,mix(q[4],'#ffffff',.3),3)}
      if(p.braid)for(let i=0;i<5;i++){const[a,b]=M(i/4.4,48);at(a,b,()=>{both(()=>D('M2,0 C8,-14 22,-16 22,-6 L22,8 C22,16 8,14 2,0Z',RIBBON[p.braid-1]));E(0,0,6,7,'#fff')},.72,undefined,.5)}
      L(fr,O[0],near,1);L(hi,O[2],near,0);
      neck(p,lerp(x0,x1,.42)+12,lerp(y0,y1,.42)+14,.95,.42);
      head(k,p,{...f,turn:f.turn??.7},hx,hy,.74,(f.tilt||0)+g*.25);
    }else{
      L(fr,O[0],near,1);L(hi,O[2],near,0);if(B)EB(-44,-66-bob,38,34,q[1],q[2]);
      neck(p,82,-124-bob,.72,.1);
      head(k,p,{...f,turn:f.turn??1},(B?80:92)+g*28,(B?-148:-172)-bob+g*82+(f.hy||0),.74,(f.tilt||0)+g*.2);
    }
    c.restore();
  },
  lie(k,p,f){
    if(k==='hen'){at(0,0,()=>{E(0,-4,128,26,'#c98f2c');for(let i=0;i<16;i++)line([[-120+i*16,-2-(i%3)*5],[-96+i*16,-18+(i%4)*6]],i%2?'#f2cf62':'#dba92e',7)});return POSE.bird(k,p,{...f,nest:1})}
    if(k==='parrot')return POSE.bird(k,p,{...f,hy:12,tilt:.08});
    const q=furOf(k,p),b=sin(f.t*1.6)*.02,H=k==='horse';
    shadow(H?190:142);
    if(H){
      D('M-150,-90 C-210,-90 -214,-20 -178,-4 C-176,-40 -164,-60 -138,-64Z',q[4]);
      at(0,0,()=>{EB(-10,-78,152,78,q[1],q[2]);for(const x of[62,-88]){limb(x-6,-24,46,x+56,-16,28,mix(q[1],q[2],.4),q[2]);at(x+66,-15,()=>hoof(p.fur===3?q[1]:q[3],q[2]),.86,.86,-1.5)}ticks([[-80,-110,.4,15],[-50,-124,.3,15],[10,-60,.5,15],[-20,-44,.3,15]],mix(q[1],q[2],.6),3.4)},1,1+b);
      line([[74,-96],[126,-150]],q[1],84);for(let i=0;i<6;i++)EB(44+i*13,-124-i*17,24,27,q[4],mix(q[4],INK,.32),0,.3);
      neck(p,104,-104,.9,.4);head(k,p,{...f,turn:.6},142,-158+b*60,.74,.16);
    }else{
      at(0,0,()=>{EB(-14,-58,118,58,q[1],q[2]);if(k==='cat')for(const x of[-70,-40,-10])line([[x-4,-108],[x,-80]],q[4],12);else if(k==='dog')E(-44,-88,42,22,q[4],-.1);EB(-60,-28,48,30,q[1],q[2]);curve(-98,-44,-74,-62,-36,-52,mix(q[1],q[2],.8),3.6);ticks([[-96,-70,.9,14],[-60,-92,.5,14],[-20,-74,.6,14],[0,-52,.7,14]],mix(q[1],q[2],.65),3.4);paw(-76,-7,22,12,q,k)},1,1+b);
      if(k==='cat'){c.beginPath();c.moveTo(-116,-40);c.bezierCurveTo(-150,6,-70,2,10,-12);c.strokeStyle=q[1];c.lineWidth=26;c.lineCap='round';c.stroke();line([[-4,-10],[10,-12]],q[4],25)}
      else if(k==='rabbit')EB(-124,-56,26,24,q[3],mix(q[3],q[2],.5));
      else at(-122,-50,()=>D('M20,16 C-10,20 -40,0 -44,-28 C-26,-24 6,-18 24,-10Z',q[1]));
      paw(50,-10,26,14,q,k);paw(106,-10,26,14,q,k);
      head(k,p,{...f,turn:0,flop:k==='rabbit'?.9:0},76,-76+b*40,.84,.1);
    }
  }
};
const pet=(k,pose,p,f,x,y,s,flip=1)=>at(x,y,()=>POSE[pose](k,p,f),s*flip,s);
const POSEOF=k=>k==='horse'?'side':'sit';
/* Tierkind: gleiche Farben, größerer Kopf, wächst mit g (0 bis 5) */
const babyScale=(k,g)=>({cat:.36,dog:.38,horse:.42,rabbit:.36,hen:.66,parrot:.72}[k])*(1+g*.09);
const baby=(k,p,f,x,y,s=1,flip=1)=>pet(k,POSEOF(k),{fur:p.fur,head:p.babyHat||'',neck:''},{...f,baby:true,nostand:true,halter:false},x,y,s*babyScale(k,p.baby?.g||0),flip);

const bubble=(x,y,ic,s=1,left)=>at(x,y,()=>{E(4,6,52,46,'#4b2a3d1c');E(left?46:-46,56,8,8,'#fff');E(left?34:-34,40,13,13,'#fff');E(0,0,50,44,'#fff');at(0,0,I[ic],.62)},s);
/* Icon als eigenes Canvas-Element */
function icon(name,px){
  const e=document.createElement('canvas'),r=2;e.className='ic';e.width=e.height=px*r;e.style.width=e.style.height=px+'px';
  const old=c;c=e.getContext('2d');c.scale(px*r/104,px*r/104);c.translate(52,52);(typeof name==='function'?name:I[name])();c=old;return e;
}
