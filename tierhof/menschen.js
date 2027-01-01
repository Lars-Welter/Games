'use strict';
/* Menschen im gleichen Stil wie die Tiere: Kind an der Leine, Freunde, Nachbarn, Tierbesitzer, Zuschauer */
const HAUT=[['#ffd8bb','#f0b08c'],['#eebb91','#cf9068'],['#a96f45','#85502f'],['#f8cba6','#dd9c74']];
const HAAR=[['#8f4f2c','#5f2f1c','#c98250'],['#e8a63c','#b06f1c','#ffd98a'],['#3b2a33','#20151d','#6d5262'],['#d3cfdb','#9c95ab','#f4f1f8'],['#d9602b','#9c3a17','#ff9d62']];
/* gr Größe (Erwachsene sind größer), s Haut, h Haar, fr Frisur, ob Oberteil, ub Hose oder Rock, sh Schuhe, iris, m Motiv */
const LEUTE={
  kind:{s:0,h:1,fr:'schwanz',ob:['#ffd447','#e39a1c'],ub:['#3c8fd6','#2467a3'],sh:['#ff5c8d','#c92e63'],ak:'#ff5c8d',iris:'#4b8fd0',m:'pfote',sommer:1},
  ben:{s:2,h:2,fr:'locken',ob:['#59bd6b','#2f8a4c'],ub:['#5b6fb8','#3c4c8c'],sh:['#ffb01f','#c97a10'],iris:'#8a5a34',m:'stern',wimpern:false},
  oma:{gr:1.17,s:3,h:3,fr:'dutt',ob:['#b58be8','#8259bd'],ub:['#8a62c4','#64429a'],sh:['#d9647f','#a53d58'],iris:'#4f8f86',m:'kette',kleid:1,brille:1,ag:.7},
  opa:{gr:1.17,s:0,h:3,fr:'opa',ob:['#e08a4a','#ab5a24'],ub:['#7b6a5c','#57483d'],sh:['#8d5733','#5f361c'],iris:'#5b7fae',m:'streifen',brille:1,bart:1,ag:.66,wimpern:false},
  mama:{gr:1.17,s:1,h:2,fr:'bob',ob:['#ff7f8f','#cf4a62'],ub:['#46a99b','#2a7a6f'],sh:['#fff1dc','#d9bd94'],iris:'#6f4a30',m:'herz'},
  papa:{gr:1.17,s:2,h:2,fr:'kurz',ob:['#4bb8ee','#2580b4'],ub:['#c9a06a','#96703f'],sh:['#5b6fb8','#3c4c8c'],iris:'#6f4426',m:'streifen',wimpern:false},
  lena:{s:0,h:4,fr:'zoepfe',ob:['#5fd0bd','#2f9686'],ub:['#ff9d4d','#cc6a1e'],sh:['#a374e6','#7447b8'],iris:'#59a04f',m:'herz',kleid:1,sommer:1},
  tim:{s:3,h:1,fr:'kurz',ob:['#ff8a2b','#c65a0c'],ub:['#4b6fa8','#304c7c'],sh:['#59bd6b','#2f8a4c'],iris:'#4b8fd0',m:'stern',wimpern:false},
  ada:{s:2,h:2,fr:'zoepfe',ob:['#ff9d4d','#cc6a1e'],ub:['#5b6fb8','#3c4c8c'],sh:['#ff5c8d','#c92e63'],iris:'#6f4426',m:'stern'}
};
/* Die eigene Figur: das Kind stellt sie selbst zusammen, sie geht Gassi, reitet und steht auf dem Hof */
const SHIRT=[['Gelb','#ffd447','#e39a1c'],['Rosa','#ff7fa8','#d14676'],['Türkis','#5fd0bd','#2f9686'],['Blau','#5aaef0','#2b76b8'],['Lila','#b58be8','#8259bd'],['Grün','#7cc95f','#45923a'],['Rot','#f2605f','#b93440'],['Orange','#ff9d4d','#cc6a1e']];
const FRISUR=[['kurz','Kurz'],['scheitel','Scheitel'],['igel','Stachelig'],['wuschel','Wuschelig'],['locken','Locken'],['bob','Offen'],['schwanz','Zopf'],['zoepfe','Zöpfe'],['dutt','Dutt']];
/* Farbe der Schuhe. Helm, Schal, Schleifen, Brille und Satteldecke passen dazu */
const SCHUH=[['Rosa','#ff5c8d','#c92e63'],['Blau','#4b8fd0','#2c639c'],['Grün','#59bd6b','#2f8a4c'],['Rot','#e2504f','#a82f39'],['Orange','#ff9d4d','#cc6a1e'],['Dunkel','#5d5276','#3a3150']];
const HAARN=['Braun','Blond','Dunkel','Silber','Rot'], HAUTF=[0,3,1,2], IRIS=[['Blau','#4b8fd0'],['Grün','#59a04f'],['Braun','#8a5a34']], BILD=[['pfote','Pfote'],['ball','Ball'],['dino','Dino'],['rakete','Rakete'],['blitz','Blitz'],['stern','Stern'],['herz','Herz'],['streifen','Streifen']];
const ICH0={s:0,h:1,fr:'schwanz',ob:0,iris:0,m:'pfote',sommer:true,brille:false,sch:0,kappe:false,wimpern:true};
/* Fertige Figuren zum schnellen Aussuchen. Ein neuer Hof beginnt mit irgendeiner davon */
const VORLAGE=[['Ball',{s:3,h:0,fr:'kurz',ob:5,iris:2,m:'ball',sommer:false,wimpern:false,sch:1}],['Pfote',{s:0,h:1,fr:'schwanz',ob:0,iris:0,m:'pfote',sommer:true,sch:0}],['Dino',{s:0,h:4,fr:'wuschel',ob:3,iris:1,m:'dino',sommer:true,wimpern:false,sch:2}],['Stern',{s:2,h:2,fr:'zoepfe',ob:4,iris:2,m:'stern',sommer:false,sch:4}],['Rakete',{s:2,h:2,fr:'locken',ob:7,iris:2,m:'rakete',sommer:false,wimpern:false,sch:5}],['Blitz',{s:1,h:2,fr:'igel',ob:6,iris:2,m:'blitz',sommer:false,wimpern:false,kappe:true,sch:3}]].map(([n,q])=>[n,{...ICH0,...q}]);
function ichSein(i){const[,a,b]=SHIRT[i.ob];Object.assign(LEUTE.kind,{s:i.s,h:i.h,fr:i.fr,ob:[a,b],iris:IRIS[i.iris][1],m:i.m,sommer:i.sommer,brille:i.brille,kappe:i.kappe,wimpern:i.wimpern,sh:SCHUH[i.sch].slice(1),ak:SCHUH[i.sch][1]});PUBL.b={}}
const ichOk=q=>{const o={...ICH0},z=(v,n,d)=>Number.isInteger(v)&&v>=0&&v<n?v:d;if(!q||typeof q!=='object')return o;
  o.s=z(q.s,HAUT.length,0);o.h=z(q.h,HAAR.length,1);o.ob=z(q.ob,SHIRT.length,0);o.iris=z(q.iris,IRIS.length,0);if(FRISUR.some(a=>a[0]===q.fr))o.fr=q.fr;if(BILD.some(a=>a[0]===q.m))o.m=q.m;o.sommer=q.sommer!==false;o.brille=!!q.brille;o.sch=z(q.sch,SCHUH.length,0);o.kappe=!!q.kappe;o.wimpern=q.wimpern!==false;return o};
/* Haare, die hinter Kopf und Körper liegen. Nullpunkt ist die Kopfmitte */
function hinterhaar(o,f){
  const[H,HD,HL]=HAAR[o.h],w=sin(T*1.8)*.045,r=f.froh?-.22:0;
  if(o.fr==='zoepfe')both(m=>at(52,2,()=>{umriss(()=>zelle('M-14,-12 C16,-34 50,-18 54,22 C56,52 48,72 60,104 C46,104 38,98 33,90 C34,106 28,118 15,126 C16,110 9,98 7,84 C2,58 -2,30 -20,12Z',H,HD,-5,-5));curve(8,-6,34,10,32,58,HL,5);curve(20,20,30,60,22,96,HD,2.6)},1,1,sin(T*1.8+m)*.045+r));
  if(o.fr==='schwanz')at(-46,-34,()=>{umriss(()=>zelle('M14,-20 C-20,-40 -58,-22 -60,16 C-61,42 -52,56 -62,84 C-46,84 -36,76 -30,66 C-28,76 -20,82 -10,84 C-14,62 -6,46 0,28 C6,12 18,4 22,-4Z',H,HD,-5,-5));curve(-10,-16,-42,-8,-42,40,HL,5);curve(-10,2,-28,20,-28,58,HD,2.6)},1,1,(f.weh||0)+w+r*.6);
  if(o.fr==='dutt'&&!f.muetze&&!o.kappe)at(0,-88,()=>{umriss(()=>zelle('M-27,8 C-34,-26 -12,-36 2,-35 C24,-34 34,-16 27,8 C16,20 -16,20 -27,8Z',H,HD,-4,-5));curve(-14,-6,-6,-22,10,-20,HL,4.4);curve(4,-2,14,-6,16,-14,HD,2.6)});
  if(o.fr==='bob')umriss(()=>zelle('M-70,-14 C-82,34 -76,60 -56,66 Q0,54 56,66 C76,60 82,34 70,-14Z',H,HD,-4,-4));
}
/* Kopf von vorn, dreh schiebt das Gesicht in Laufrichtung */
function kopf(o,f){
  if((f.helm||f.muetze||o.kappe)&&/igel|wuschel/.test(o.fr))o={...o,fr:'kurz'}; /* sonst stehen die Haare durch die Mütze */
  const AK=o.ak||'#ff5c8d',AH=mix(AK,'#ffffff',.2),[H,HD,HL]=HAAR[o.h],[S,SD]=HAUT[o.s],d=f.dreh||0,froh=f.froh,ag=o.ag||.82,z=o.s===2?mix(SD,'#4a2531',.35):'#e08a6c';
  if(o.fr!=='opa'&&o.fr!=='locken')umriss(()=>D('M-64,14 C-78,-50 -42,-82 0,-82 C42,-82 78,-50 64,14 C40,40 -40,40 -64,14Z',HD));
  if(o.fr==='locken')umriss(()=>{for(let i=0;i<9;i++){const a=2.75+i*.475;E(cos(a)*58,-10+sin(a)*56,24,23,i%2?H:mix(H,HD,.4))}});
  umriss(()=>both(()=>E(61,8,12,15,S)));both(()=>E(62,9,6,8,SD));
  umriss(()=>zelle('M0,-60 C42,-60 63,-32 61,4 C59,38 34,56 0,56 C-34,56 -59,38 -61,4 C-63,-32 -42,-60 0,-60Z',S,SD,-3,-8));
  at(d,0,()=>{
    at(2,8,()=>eyes(31,0,20,26,o.iris,{wimpern:o.wimpern,eye:froh?'happy':'open',blink:f.blink??mod(T+(o.h+o.s)*.8,4.1)<.13,look:f.look||[sin(T*.7)*.5,.1]}),ag);
    E(2,20,3.8,2.9,z);if(o.sommer)for(const[a,b]of[[-47,31],[-39,35],[-35,30],[47,31],[39,35],[35,30]])if(abs(a+d)<52)E(a,b,1.7,1.7,'#d98a63');
    both(()=>E(43-abs(d)*.3,33,10,6.5,o.s===2?'#ff6f7f55':'#ff7f9c5c'));
    if(f.sorge)curve(-8,41,2,33,12,41,KL,4.4);
    else{const v=Math.round((froh?1:f.sagt?.35+abs(sin(T*11))*.55:.62)*8)/8,M=`M-17,30 Q2,36 21,30 Q19,${36+20*v} 2,${37+20*v} Q-15,${36+20*v} -17,30Z`;D(M,'#8c2847',KL,3);inside(M,()=>{R(-14,27,32,9,3,'#fff');E(3,39+20*v,11,8,'#ff7f9c')})}
    if(o.bart)umriss(()=>zelle('M2,24 C-8,18 -20,22 -30,34 C-20,40 -6,38 2,32 C10,38 24,40 34,34 C24,22 12,18 2,24Z',H,HD,-1,-2));
  });
  /* Haare vorn */
  if(o.fr==='zoepfe'||o.fr==='schwanz'||o.fr==='dutt'){
    umriss(()=>zelle('M-65,10 C-76,-52 -40,-84 2,-84 C46,-84 76,-50 65,12 C60,-8 54,-20 44,-30 C38,-24 30,-24 24,-34 C4,-30 -16,-38 -26,-50 C-34,-28 -52,-16 -65,10Z',H,HD,-3,-6));
    curve(-48,-34,-30,-66,4,-70,HL,6);curve(20,-70,42,-62,52,-38,HL,5);curve(-26,-50,-12,-62,-8,-76,HD,2.6)}
  if(o.fr==='bob'){umriss(()=>zelle('M-67,30 C-82,-52 -42,-85 0,-85 C42,-85 82,-52 67,30 C58,22 54,4 52,-16 C38,-24 18,-28 0,-26 C-18,-28 -38,-24 -52,-16 C-54,4 -58,22 -67,30Z',H,HD,-3,-6));curve(-50,-38,-32,-66,0,-70,HL,6);for(const a of[-20,8,32])curve(a*1.05,-28,a*1.05,-40,a*.8,-52,HD,2.6)}
  if(o.fr==='kurz'){umriss(()=>zelle('M-62,0 C-78,-46 -52,-78 -24,-82 L-16,-95 L0,-84 L16,-95 L24,-80 C54,-76 78,-44 62,0 C56,-10 53,-20 50,-32 L36,-23 L26,-40 L8,-26 L-6,-42 L-24,-26 L-34,-41 C-46,-32 -54,-16 -62,0Z',H,HD,-3,-6));curve(-48,-40,-32,-64,-4,-69,HL,6)}
  if(o.fr==='scheitel'){umriss(()=>zelle('M-63,4 C-78,-50 -46,-84 -6,-86 C44,-90 76,-50 63,2 C57,-8 56,-18 53,-27 C30,-24 -4,-32 -25,-54 C-32,-36 -52,-22 -63,4Z',H,HD,-3,-6));curve(-25,-54,-24,-70,-12,-84,HD,3.4);curve(-2,-72,28,-72,48,-44,HL,6);curve(-52,-32,-46,-52,-34,-62,HL,4.6)}
  if(o.fr==='igel'){umriss(()=>zelle('M-62,-2 L-75,-22 L-65,-31 L-75,-54 L-56,-55 L-57,-79 L-36,-73 L-27,-99 L-9,-81 L7,-103 L20,-81 L41,-93 L45,-71 L65,-70 L61,-49 L77,-36 L66,-23 L62,-2 C57,-12 54,-22 50,-35 L35,-27 L23,-41 L7,-27 L-7,-42 L-22,-27 L-36,-41 C-48,-32 -55,-16 -62,-2Z',H,HD,-3,-6));curve(-46,-42,-40,-58,-26,-66,HL,5.5);curve(-4,-62,4,-74,8,-84,HL,4.4);curve(28,-56,36,-66,40,-76,HD,3)}
  if(o.fr==='wuschel'){umriss(()=>zelle('M-65,14 C-83,-4 -71,-28 -77,-43 C-65,-50 -61,-73 -42,-75 C-34,-91 -12,-93 1,-85 C16,-97 38,-89 44,-75 C61,-75 67,-54 76,-43 C71,-28 82,-4 65,14 C58,6 57,-8 55,-19 C48,-12 40,-14 34,-25 C26,-12 14,-12 8,-25 C0,-11 -14,-12 -18,-25 C-26,-12 -38,-12 -42,-23 C-50,-12 -57,4 -65,14Z',H,HD,-3,-6));curve(-50,-38,-38,-62,-14,-68,HL,6);curve(14,-70,34,-68,44,-50,HL,5);curve(-18,-28,-14,-44,-4,-54,HD,3);curve(34,-28,34,-42,28,-52,HD,3)}
  if(o.fr==='locken'){umriss(()=>{for(const[a,b,r]of[[-50,-26,17],[-34,-46,20],[-10,-56,21],[16,-57,21],[38,-45,19],[52,-24,16]])E(a,b,r,r,H)});for(const[a,b]of[[-40,-50],[-14,-62],[14,-62],[38,-50]])curve(a-7,b,a-2,b-9,a+7,b-5,HL,4)}
  if(o.fr==='opa'){both(()=>umriss(()=>{for(const[a,b,r]of[[61,-14,11],[64,-1,9],[55,-27,10]])E(a,b,r,r,H)}));umriss(()=>{zelle('M-60,-32 C-62,-72 -30,-86 4,-86 C42,-86 66,-66 62,-32 Q0,-52 -60,-32Z','#7d9a6c','#566f49',-3,-6);D('M-40,-42 C-10,-60 52,-56 78,-30 C50,-34 0,-38 -40,-30Z','#6a8659')});E(4,-86,6,4,'#566f49')}
  at(d*.6,0,()=>{const q=f.sorge?1:0;both(()=>{if(o.fr!=='opa')curve(15,-32-(froh?5:0)-q*4,29,-41+q*4,42,-27+q*3,o.h===3?HD:HD,4.6)})});
  if(o.brille)at(2+d,8,()=>{const l=o.ak||'#d9647f';for(const m of[-1,1]){c.beginPath();c.ellipse(m*22.5,1,21,22,0,0,TAU);c.fillStyle='#ffffff2a';c.fill();c.strokeStyle=l;c.lineWidth=4;c.stroke()}curve(-3,-2,0,-6,3,-2,l,4);both(()=>line([[43,-4],[58,-8]],l,4))});
  if(f.helm){umriss(()=>{zelle('M-67,-20 C-74,-70 -42,-97 2,-97 C46,-97 76,-68 67,-20 Q0,-42 -67,-20Z',AK,o.sh[1],-4,-7);D('M-20,-34 C14,-48 62,-44 92,-20 C60,-28 20,-28 -20,-20Z',o.sh[1])});curve(-44,-52,-28,-78,4,-83,mix(AK,'#ffffff',.4),6);at(6,-60,()=>D(HEART,'#fff'),.3)}
  else if(f.muetze){const[a,b]=o.ob;if(o.fr!=='opa'){umriss(()=>{zelle('M-65,-22 C-72,-68 -42,-94 0,-94 C42,-94 72,-68 65,-22 Q0,-46 -65,-22Z',a,b,-3,-6);E(0,-98,15,15,'#fff')});umriss(()=>curve(-64,-24,0,-48,64,-24,'#ffffff',15))}}
  else if(o.kappe){const[a,b]=o.ob;umriss(()=>{zelle('M-66,-24 C-72,-70 -42,-95 0,-95 C42,-95 72,-70 66,-24 Q0,-44 -66,-24Z',AK,o.sh[1],-3,-6);E(0,-95,7,4.5,o.sh[1])});at(6,-64,()=>D(STAR,'#fff'),.3);umriss(()=>D('M-50,-37 Q2,-58 56,-35 C70,-28 70,-18 58,-17 Q4,-34 -50,-20 C-60,-22 -60,-32 -50,-37Z',o.sh[1]))}
  else if(o.fr==='schwanz')at(-50,-42,()=>umriss(()=>{D('M0,0 C-6,-20 -28,-20 -23,-2 C-20,9 -8,6 0,0Z',AK);D('M0,0 C2,-20 26,-24 23,-6 C20,7 8,5 0,0Z',AH);E(0,-1,5,6,'#ffd0dc')}),1,1,-.7);
  else if(o.fr==='zoepfe')both(()=>at(65,-20,()=>umriss(()=>{D('M0,0 C-4,-18 -22,-22 -20,-6 C-19,4 -8,4 0,0Z',AK);D('M0,0 C4,-18 24,-20 21,-4 C19,6 8,4 0,0Z',AH);E(0,-1,5,6,'#ffd0dc')}),1,1,.5));
}
/* Arm mit Ärmel, Bündchen und Hand: m Seite, e Ellenbogen, h Hand, offen = gespreizte Finger */
const armM=(m,e,h,offen,ae,bd,S)=>umriss(()=>{strang([[m*33,-122,25],[e[0],e[1],23],[h[0]-(h[0]-e[0])*.22,h[1]-(h[1]-e[1])*.22,22]]);c.fillStyle=ae;c.fill();
  at(h[0],h[1],()=>{for(const g of offen?[-.95,-.32,.1,.5]:[-.9])at(0,0,()=>R(2,-4,offen?19:14,8,4,S),1,1,g);E(0,0,11.5,11,S);R(-15,-13,8,26,4,bd)},1,1,Math.atan2(h[1]-e[1],h[0]-e[0]))});
const MOTIV={
  pfote(){E(0,6,11,9,'#fff');for(const[x,y]of[[-12,-4],[-4,-11],[5,-11],[13,-4]])E(x,y,4,5,'#fff')},
  stern(){at(0,0,()=>D(STAR,'#fff6cf'),.42)}, herz(){at(0,0,()=>D(HEART,'#fff'),.4)}, streifen(){},
  ball(){E(0,0,16,16,'#fff');const P=i=>[sin(i*TAU/5),-cos(i*TAU/5)];D('M'+[0,1,2,3,4].map(i=>P(i).map(v=>(v*6).toFixed(1)).join()).join('L')+'Z','#3b2a33');for(let i=0;i<5;i++){const[a,b]=P(i);line([[a*6,b*6],[a*11,b*11]],'#3b2a33',2);E(a*13.4,b*13.4,2.8,2.8,'#3b2a33')}},
  dino(){D('M-21,13 C-17,11 -15,-3 -2,-5 L0,-13 C1,-19 15,-20 19,-14 L19,-9 C15,-7 12,-7 10,-6 C12,3 10,9 9,15 L3,15 L2,9 L-5,9 L-6,15 L-12,15 L-12,10 C-14,12 -18,14 -21,13Z','#fff');for(const[x,y]of[[-15,1],[-9,-5],[-3,-11]])D(`M${x-3},${y+2} L${x-2},${y-5} L${x+3},${y-1}Z`,'#ffe48a');E(10,-13,1.9,1.9,'#3b2a33')},
  rakete(){D('M-6,10 Q0,26 6,10Z','#ffe48a');both(()=>D('M5,2 C15,6 14,12 13,15 L5,10Z','#ffe48a'));D('M0,-21 C11,-11 10,3 7,11 L-7,11 C-10,3 -11,-11 0,-21Z','#fff');E(0,-5,4,4,'#4b8fd0')},
  blitz(){D('M5,-19 L-12,3 L-2,3 L-6,19 L13,-5 L3,-5 L9,-19Z','#fff6cf')}, kette(){}
};
function rumpf(o){
  const[a,b]=o.ob,[u,v]=o.ub,d='M-24,-144 C-37,-114 -38,-78 -37,-50 Q0,-40 37,-50 C38,-78 37,-114 24,-144 Q0,-150 -24,-144Z';
  if(o.kleid)umriss(()=>zelle('M-30,-92 C-40,-70 -48,-50 -52,-32 Q-26,-22 0,-30 Q26,-22 52,-32 C48,-50 40,-70 30,-92Z',u,v,-5,-5));
  const k=o.kleid?'M-24,-144 C-34,-122 -35,-100 -33,-78 Q0,-70 33,-78 C35,-100 34,-122 24,-144 Q0,-150 -24,-144Z':d;
  umriss(()=>zelle(k,a,b,-5,-5));
  if(o.m==='streifen')inside(k,()=>{for(const y of[-116,-92,-68])R(-50,y,100,9,0,'#ffffffb0')});
  if(!o.kleid)curve(-36,-53,0,-44,36,-53,b,6);
  curve(-18,-143,0,-128,18,-143,b,6);
  if(o.m==='kette')for(let i=-3;i<4;i++)E(i*7,-124-abs(i)*abs(i)*1.7,4,4,'#fff6e4');
  at(0,o.kleid?-103:-94,MOTIV[o.m]);
}
const schal=(k='#d92d68')=>{umriss(()=>{curve(-24,-138,0,-126,24,-138,k,15);line([[16,-130],[20,-98]],k,14)});for(const y of[-116,-106])line([[12,y],[25,y-1]],mix(k,'#ffffff',.5),3.4)};
/* Person von vorn. f.pose: ruh, wink, jubel, sorge, leine (hält sie rechts), f.halb: nur Oberkörper */
function person(wer,x,y,s=1,f={}){const o=LEUTE[wer],[S]=HAUT[o.s],[a,b]=o.ob,froh=f.pose==='jubel',w=f.winter??snowy(),q=sin(T*2.1+o.h)*1.5,ae=mix(a,b,.2);
  at(x,y,()=>figur('#4a2531',()=>{
    if(!f.halb)shadow(46,10);
    at(0,froh&&!f.halb?-abs(sin(T*7+o.h))*13:0,()=>{
      at(0,-192+q,()=>hinterhaar(o,{...f,froh,muetze:w}));
      if(!f.halb)both(()=>{umriss(()=>{const[u,v]=o.kleid?[S,HAUT[o.s][1]]:o.ub;limb(14,-66,27,16,-20,o.kleid?20:25,u,v)});umriss(()=>{zelle('M4,-20 L28,-20 C40,-16 46,-6 44,3 L4,3Z',...o.sh,-3,-4);R(2,0,44,8,4,'#fff')});line([[17,-15],[29,-12]],'#fff',3);line([[19,-9],[33,-6]],'#fff',3)});
      rumpf(o);if(w)schal(o.ak);
      const A=(...z)=>armM(...z,ae,b,S);
      if(froh){const u=sin(T*14+o.h)*4;A(-1,[-72,-124],[-101+u,-176],1);A(1,[72,-124],[101-u,-176],1)}
      else if(f.pose==='sorge'){A(-1,[-55,-92],[-13,-96],0);A(1,[55,-92],[13,-88],0)}
      else{A(-1,[-50,-98],[-52,-70+q],0);if(f.pose==='wink')A(1,[66,-122],[82+sin(T*11)*9,-164],1);else if(f.pose==='leine')A(1,[40,-84],[61,-108],0);else A(1,[50,-98],[52,-70+q],0)}
      at(0,-192+q,()=>kopf(o,{...f,froh,muetze:w}),1,1,froh?sin(T*7)*.06:sin(T*1.3+o.s)*.025)})
  }),f.spiegel?-s:s,s)}
/* Kind an der Leine, von der Seite laufend. Die Leinenhand liegt bei (61,-108) */
const KIND={ab:[0,.5],auf:[.5,.5],weg:122,hub:[20,20],vor:6,mitte:[2,2]};
function kid(x,y,ph,am,s=1,f={}){const o=LEUTE.kind,[S]=HAUT[o.s],[a,b]=o.ob,w=snowy(),b_=abs(sin(ph))*5*am,sw=sin(ph)*am;
  at(x,y,()=>figur('#4a2531',()=>{
    shadow(44,9);
    at(4,-192-b_,()=>hinterhaar(o,{weh:.16*am+sin(ph*2)*.12*am,froh:f.froh}));
    armM(-1,[-46+sw*10,-98-b_],[-44+sw*26,-74-b_-abs(sw)*8],0,mix(a,b,.45),b,S);
    for(const[i,k,d]of[[1,'#2f6ea8','#245887'],[0,...o.ub]]){const z=tritt(KIND,i,ph/TAU),[n,F]=knick([i?5:-4,-68-b_],[z[0]*am+(i?8:-7),-10+z[1]*am],[31,31],-1);
      umriss(()=>{limb(i?5:-4,-68-b_,26,n[0],n[1],23,k,d);limb(n[0],n[1],23,F[0],F[1],21,k,d)});
      at(F[0],F[1],()=>{umriss(()=>{zelle('M-13,-9 L9,-9 C16,-5 27,-3 28,8 L-13,8Z',...o.sh,-3,-3);R(-14,5,44,8,4,'#fff')});line([[4,-5],[11,-8]],'#fff',2.8);line([[10,-1],[17,-4]],'#fff',2.8)},1,1,z[2]*am*.7)}
    at(0,-b_,()=>{
      /* Rucksack */
      if(!f.leer)umriss(()=>{zelle('M-26,-136 C-52,-138 -58,-112 -56,-84 C-55,-70 -40,-66 -26,-70Z','#5fc7b5','#2f9686',-3,-4);R(-57,-98,16,22,6,'#8fe0d1')});
      rumpf(o);if(!f.leer)line([[-20,-138],[-26,-82]],'#2f9686',7);if(w)schal(o.ak);
      f.leer?armM(1,[44-sw*12,-98],[42-sw*30,-74-abs(sw)*8],0,mix(a,b,.2),b,S):armM(1,[40,-84],[61,-108],0,mix(a,b,.2),b,S);
      at(4,-192,()=>kopf(o,{dreh:9,look:[.8,.2],muetze:w,...f}),1,1,sin(ph*2)*.02*am)});
  }),s)}
/* Kind im Sattel. Wird nach dem Pferd gemalt, im Maßstab des Pferdes; SITZ kommt aus gang.js und kennt Rücken, Kopf und Zügel */
function reiter(f={}){
  const o=LEUTE.kind,[S]=HAUT[o.s],[a,b]=o.ob,{Z,maul,wind}=SITZ,[bx,by]=Z(-14,-252),dr=Math.atan2(Z(40,-250)[1]-Z(-50,-250)[1],90),froh=f.froh,w=snowy(),z=.98;
  /* Satteldecke, Gurt und Sattel */
  figur('#4a2531',()=>{
    umriss(()=>{weich([[-66,-250],[-16,-246],[40,-250],[44,-214],[34,-182],[-54,-182],[-68,-214]].map(e=>Z(...e)));c.fillStyle=mix(o.ak,'#ffffff',.62);c.fill()});
    weich([[-56,-240],[-16,-238],[32,-240],[34,-212],[27,-192],[-48,-192],[-58,-214]].map(e=>Z(...e)));c.strokeStyle=o.ak;c.lineWidth=4;c.stroke();
    {const p=Z(20,-196),q=Z(22,-142);umriss(()=>line([p,q],'#7a4326',9))}
    at(bx,by,()=>umriss(()=>zelle('M-50,-14 C-42,-20 -34,-4 -12,-2 C8,-1 20,-6 28,-18 C38,-18 40,-4 34,10 C28,34 8,40 -10,38 C-34,36 -50,14 -50,-14Z','#a9653a','#74401f',-3,-5)),1,1,dr)});
  const beug=(f.air?.16:.05)+wind*.14;
  at(bx-2,by+2,()=>figur('#4a2531',()=>{
    const hoch=f.hoch||0,kx=sin(beug)*190,wd=(f.ph?sin(f.ph*TAU)*.14:0)+.24*wind;
    const body=fn=>at(0,62-hoch,fn,1,1,beug);
    body(()=>{at(4,-192,()=>hinterhaar(o,{weh:wd,froh}));if(!froh)armM(-1,[6,-92],[50,-92],0,mix(a,b,.45),b,S);else armM(-1,[-72,-124],[-98,-172+sin(T*14)*4],1,mix(a,b,.45),b,S)});
    body(()=>{rumpf(o);if(w)schal(o.ak)});
    /* Bein: Oberschenkel nach vorn, Stiefel im Steigbügel */
    const[u,v]=o.ub,K=[44,26],F=[22,78];
    umriss(()=>limb(2,0,32,K[0],K[1],27,u,v));umriss(()=>limb(K[0],K[1],26,F[0],F[1],22,'#8d5733','#5f361c'));
    line([[16,18],[F[0]+10,F[1]+2]],'#5f361c',5);
    at(F[0],F[1]+4,()=>{umriss(()=>zelle('M-13,-12 L11,-12 C18,-6 32,-4 33,8 L-13,8Z','#8d5733','#5f361c',-3,-3));line([[0,10],[22,10]],'#c9d3de',5)});
    body(()=>{armM(1,froh?[72,-124]:[48,-82],froh?[99,-174-sin(T*14)*4]:[74,-92],froh?1:0,mix(a,b,.2),b,S);at(4,-192,()=>kopf(o,{dreh:9,look:[.8,.1],froh,helm:1,blink:f.blink}),1,1,-beug*.6)});
    SITZ.hand=[bx-2+(cos(beug)*(froh?40:74)+sin(beug)*92)*z,by+2+(62-hoch+sin(beug)*74-cos(beug)*92)*z];
  }),z);
  const h=froh?[bx+40,by-10]:SITZ.hand;figur('#4a2531',()=>curve(h[0],h[1],(h[0]+maul[0])/2+6,(h[1]+maul[1])/2+26,maul[0],maul[1],o.ak,6));
}
/* Schrift in Blasen bleibt auch auf kleinen Bildschirmen lesbar */
const lesbar=()=>max(1,13.5/(19*SC));
/* Sprechblase mit einer kurzen Zeile */
function spruch(x,y,t){c.font='700 19px "Baloo 2",system-ui,sans-serif';const b=c.measureText(t).width/2+16,rand=scene==='home'&&V.w<=760&&y<topH+100/SC?78/SC:6,q=min(lesbar(),(V.w-rand-6)/2/b),m=clamp(x,b*q+6,V.w-b*q-rand); /* rechts oben sitzt auf dem Handy der Geschenkknopf */
  at(m,y,()=>{figur('#3f6b78',()=>umriss(()=>{R(-b,-36,b*2,38,18,'#fff');const u=clamp((x-m)/q,18-b,b-18);at(u,0,()=>D('M-9,-4 L0,14 L11,-4Z','#fff'))}));c.fillStyle=INK;c.textAlign='center';c.textBaseline='alphabetic';c.fillText(t,0,-10)},q)}
/* Nachbarn am Spazierweg: sie winken, wenn der Hund vorbeikommt */
const WEG=[['oma',1260,n=>`Hallo, ${n}!`],['tim',2180,()=>'Oh, wie süß!'],['opa',3300,()=>'Wer führt hier wen aus?'],['lena',4700,n=>`Huhu, ${n}!`],['mama',5520,()=>'Viel Spaß!'],['papa',6480,()=>'Brav! Und der Hund auch!']];
function nachbarn(pos,x0){for(const[wer,x,t]of WEG){const d=x0+x-pos;if(d<-120||d>V.w+120)continue;const nah=x-pos<250&&x-pos>-150;const g=(V.w<700?.98:1.02)*(LEUTE[wer].gr||1);person(wer,d,G-46,g,{pose:nah?'wink':'ruh',sagt:nah,look:[clamp((x0-d)/160,-1,1),.25]});if(nah)spruch(d,G-62-g*(wer==='oma'&&!snowy()?312:288),t(me().name))}}
/* Zuschauer am Turnierplatz: einmal malen, dann nur noch stempeln */
const PUBL={froh:0,b:{}},GAST=['mama','tim','oma','ben','lena','opa','papa','ada'];
function stempel(wer,froh,s){
  const t=c.getTransform(),k=Math.sqrt(abs(t.a*t.d-t.b*t.c))*s,w=snowy(),q=[wer,froh,k.toFixed(2),w].join();
  if(!PUBL.b[q]){if(Object.keys(PUBL.b).length>40)PUBL.b={};const e=document.createElement('canvas'),o=c;e.width=Math.ceil(250*k);e.height=Math.ceil(275*k);c=e.getContext('2d');c.scale(k,k);person(wer,125,315,1,{halb:1,pose:froh?'jubel':'ruh',blink:false,look:[0,.3],winter:w});c=o;PUBL.b[q]=e}
  c.drawImage(PUBL.b[q],-125*s,-315*s,250*s,275*s)}
function tribuene(t){
  const f=PUBL.froh>0;figur('#7a4a2c',()=>{umriss(()=>R(-256,-196,512,196,10,'#b87b4e'))});R(-250,-190,500,60,8,'#8d5733');
  for(let r=0;r<2;r++){for(let j=0;j<6;j++)at(-212+j*78+r*34,-74+r*66-abs(sin(t*(f?9:2.2)+j*1.7+r))*(f?11:3),()=>stempel(GAST[(j*3+r*5)%8],f?1:0,.44));
    figur('#7a4a2c',()=>umriss(()=>R(-256,-88+r*66,512,24,6,r?'#d99a63':'#c98648')));if(!r)R(-250,-64,500,8,0,'#7a4a2c40')}
  figur('#7a4a2c',()=>umriss(()=>R(-256,2,512,50,8,'#ff9dbb')));for(let i=0;i<7;i++)at(-216+i*72,26,()=>D(i%2?STAR:HEART,'#fff'),.36);
  for(const x of[-254,254])line([[x,-190],[x,-262]],'#c98648',7);at(-250,-258,()=>DTOP[0].d(500))}
/* Wer das Tier zum Tierarzt gebracht hat */
const besitzer=g=>g.own?'kind':['ben','mama','lena','opa','tim','oma','papa'][[...g.p.name].reduce((s,z)=>s+z.charCodeAt(0),0)%7];
