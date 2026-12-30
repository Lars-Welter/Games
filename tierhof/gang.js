'use strict';
/* Gangwerk: Seitenansicht von Katze, Hund, Pferd und Hase mit Gelenken.
   ab    = wann jedes Bein im Takt aufsetzt (0 bis 1), Reihenfolge: vorn nah, vorn fern, hinten nah, hinten fern
   auf   = Anteil des Takts, den [vorn, hinten] am Boden steht      weg  = Strecke je Takt in Körpermaßen
   hub   = wie hoch der Fuß schwingt                                 vor  = wie weit er über den Tritt hinausgreift
   mitte = wohin der Tritt verschoben ist [vorn, hinten]
   wipp  = [Höhe, Male je Takt, höchster Punkt]                      nick = [Winkel, Nase oben]
   bieg  = [Stärke, Rücken rund]                                     kopf = [Höhe, Male, tief]   streck = Kopf vor/runter */
const GANG={
  horse:{tempo:[165,330],
    schritt:{ab:[.25,.75,0,.5],auf:[.62,.62],weg:172,hub:[26,18],vor:12,mitte:[4,4],wipp:[3,2,.2],nick:[.012,.1],bieg:[0,0],kopf:[9,2,.1],streck:[12,20]},
    trab:{ab:[0,.5,.5,0],auf:[.4,.4],weg:214,hub:[46,34],vor:14,mitte:[8,0],wipp:[12,2,.45],nick:[.008,.2],bieg:[0,0],kopf:[4,2,.2],streck:[2,0]},
    kanter:{ab:[.46,.23,.23,0],auf:[.34,.34],weg:300,hub:[48,36],vor:26,mitte:[10,10],wipp:[16,1,.9],nick:[.085,.12],bieg:[.35,.9],kopf:[13,1,.6],streck:[6,4]},
    galopp:{ab:[.46,.34,.12,0],auf:[.27,.27],weg:300,hub:[52,44],vor:46,mitte:[14,8],wipp:[17,1,.88],nick:[.07,.1],bieg:[.6,.88],kopf:[17,1,.58],streck:[34,34]}},
  dog:{tempo:[120,330],
    schritt:{ab:[.25,.75,0,.5],auf:[.6,.6],weg:128,hub:[18,13],vor:6,mitte:[4,2],wipp:[2,2,.2],nick:[.01,.1],bieg:[0,0],kopf:[3,2,.1],streck:[4,8]},
    trab:{ab:[0,.5,.5,0],auf:[.44,.44],weg:158,hub:[28,20],vor:12,mitte:[6,0],wipp:[7,2,.45],nick:[.006,.2],bieg:[0,0],kopf:[2,2,.2],streck:[2,0]},
    galopp:{ab:[.46,.54,.07,0],auf:[.2,.22],weg:300,hub:[34,30],vor:44,mitte:[12,14],wipp:[13,2,.88],nick:[.06,.2],bieg:[1,.88],kopf:[6,1,.55],streck:[16,20]}},
  cat:{tempo:[115,230],
    schritt:{ab:[.25,.75,0,.5],auf:[.64,.64],weg:132,hub:[19,13],vor:6,mitte:[4,2],wipp:[2,2,.2],nick:[.01,.1],bieg:[.12,.3],kopf:[1,2,.1],streck:[8,16]},
    trab:{ab:[0,.5,.5,0],auf:[.46,.46],weg:134,hub:[20,16],vor:8,mitte:[6,0],wipp:[5,2,.45],nick:[.006,.2],bieg:[.1,.5],kopf:[1,2,.2],streck:[8,14]},
    galopp:{ab:[.45,.52,.03,0],auf:[.19,.22],weg:276,hub:[32,30],vor:46,mitte:[14,18],wipp:[14,2,.87],nick:[.08,.2],bieg:[1.35,.87],kopf:[5,1,.55],streck:[18,30]}},
  rabbit:{tempo:[0,0],
    galopp:{ab:[0,.09,.3,.33],auf:[.17,.3],weg:236,hub:[20,30],vor:40,mitte:[4,16],wipp:[25,1,.82],nick:[.17,.68],bieg:[1.1,.28],kopf:[3,1,.1],streck:[4,4]}}
};
/* Ein Tier bewegen: v in Weltpunkten je Sekunde, s Zeichengröße. Liefert die Beine, die gerade auftreten. */
function schreite(m,k,v,s,dt,art){
  const g=m.gang||(m.gang={ph:0,w:{},amp:0,air:0}),K=GANG[k],u=v/s;
  if(u>6){const n=art||(u<K.tempo[0]?'schritt':u<K.tempo[1]?'trab':'galopp');g.art=n;if(!g.amp)g.w={[n]:1};
    g.w[n]=g.w[n]||0;for(const i in g.w)g.w[i]=clamp(g.w[i]+(i===n?1:-1)*dt*4.5)}
  g.amp+=((u>6?min(1,.45+u/90):0)-g.amp)*min(1,dt*9);if(g.amp<.01)g.amp=0;
  let sum=0,weg=0;for(const i in g.w){sum+=g.w[i];weg+=g.w[i]*K[i].weg}
  const p0=g.ph,out=[];if(sum&&u>6)g.ph+=u*dt/(weg/sum);
  if(g.art&&!m.imFlug)K[g.art].ab.forEach((a,i)=>{if(Math.floor(g.ph-a)>Math.floor(p0-a))out.push(i)});
  g.air+=((m.imFlug?1:0)-g.air)*min(1,dt*13);return out;
}
const fr=x=>x-Math.floor(x), glättung=u=>u*u*(3-2*u);
/* Fuß eines Beins: Versatz zum Stand, Drehung der Zehen (+ = nach unten geklappt) */
function tritt(a,i,ph){
  const h=i>1?1:0,auf=a.auf[h],t=fr(ph-a.ab[i]),ex=auf*a.weg;
  if(t<auf){const u=t/auf,k=clamp((u-.72)/.28);return[a.mitte[h]+ex*(.5-u),-k*k*7,k*k*.75-clamp(1-u/.14)*.2]}
  const u=(t-auf)/(1-auf);
  return[a.mitte[h]+ex*(glättung(u)-.5)-a.vor*sin(u*TAU)*(1-.35*u),-a.hub[h]*Math.pow(sin(u*Math.PI),.85)-7*(1-u),.75*clamp(1-u/.25)+1.25*sin(clamp(u/.72)*Math.PI)-.28*clamp((u-.7)/.3)];
}
/* Sprung: Absprung, höchster Punkt, Landung; je [vorn, hinten] als Versatz und Drehung */
const SPRUNG={
  horse:[[[16,-52,1.7],[34,-66,1.75],[48,-4,-.25]],[[-46,-2,.95],[-56,-40,1.5],[-8,-62,1.45]]],
  dog:[[[26,-40,1.3],[52,-32,.5],[42,-3,-.25]],[[-40,-2,.95],[-54,-22,1.25],[8,-30,1]]],
  cat:[[[30,-46,1.2],[58,-44,.3],[44,-3,-.25]],[[-42,-2,.95],[-56,-20,1.25],[10,-32,1]]],
  rabbit:[[[14,-30,1.2],[36,-28,.6],[34,-2,-.2]],[[-82,-6,1],[-92,-26,1.2],[30,-24,.3]]]
};
const flug=(k,i,jp)=>{const[a,b,z]=SPRUNG[k][i>1?1:0],n=i%2?-7:0,o=jp<0?[a,b,jp+1]:[b,z,jp],u=glättung(clamp(o[2]));return[lerp(o[0][0],o[1][0],u)+n,lerp(o[0][1],o[1][1],u)+n*.4,lerp(o[0][2],o[1][2],u)]};

/* ---------- Zeichnen ---------- */
/* geschlossene, weiche Linie durch alle Punkte */
function weich(p){const n=p.length;c.beginPath();c.moveTo(p[0][0],p[0][1]);for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],d=p[(i+1)%n],e=p[(i+2)%n];c.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1])}c.closePath()}
/* Umriss eines Strangs aus Punkten [x,y,Breite] */
/* Fleck mit weichem Rand */
function wolke(rx,ry,col,a='ff'){at(0,0,()=>{const g=c.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,col+a);g.addColorStop(.62,col+a);g.addColorStop(1,col+'00');c.fillStyle=g;c.beginPath();c.arc(0,0,rx,0,TAU);c.fill()},1,ry/rx)}
function strang(p){const l=[],r=[];p.forEach((q,i)=>{const a=p[max(0,i-1)],b=p[min(p.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1,w=q[2]/2;l.push([q[0]+dy/n*w,q[1]-dx/n*w]);r.unshift([q[0]-dy/n*w,q[1]+dx/n*w])});weich([...l,...r]);return[l,r.reverse()]}
/* Haarsträhne, läuft spitz zu */
function haar(x,y,mx,my,x2,y2,w,col){const n=Math.hypot(x2-x,y2-y)||1,u=(y2-y)/n*w,v=-(x2-x)/n*w;c.beginPath();c.moveTo(x-u*.5,y-v*.5);c.quadraticCurveTo(mx-u,my-v,x2,y2);c.quadraticCurveTo(mx+u,my+v,x+u*.5,y+v*.5);c.closePath();c.fillStyle=col;c.fill()}
/* spitz zulaufender Fellstrich */
const strich=(x,y,a,l,w,col,b=0)=>haar(x,y,x+cos(a)*l*.5-sin(a)*b,y+sin(a)*l*.5+cos(a)*b,x+cos(a)*l,y+sin(a)*l,w,col);
const zug=(l,s,w)=>{c.beginPath();l.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.strokeStyle=s;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()};

/* feines Fell in Wuchsrichtung: im Gesicht von der Nase weg, am Körper nach unten */
function flaum(n,rx,ry,q,a='70',o=0,cy=20){for(let i=0;i<n;i++){const w=seed(i+o)*TAU,r=.42+seed(i+o+40)*.5,x=cos(w)*rx*r,y=sin(w)*ry*r,d=Math.atan2(y-cy,x);strich(x,y,d,11+seed(i+o+9)*8,2.4,(i%3?mix(q[1],q[2],.75):'#ffffff')+a,2)}}
function fellKoerper(n,x0,y0,w,h,q,a='66',o=0){for(let i=0;i<n;i++){const x=x0+seed(i+o)*w,y=y0+seed(i+o+30)*h;strich(x,y,1.57+(x-x0-w/2)/w*-.9,13+seed(i+o+7)*8,2.6,(i%3?mix(q[1],q[2],.75):'#ffffff')+a,2)}}

const RUMPF={
  horse:[[-140,-206],[-132,-236],[-104,-256],[-60,-256],[-6,-244],[44,-252],[84,-258],[120,-238],[138,-206],[134,-168],[108,-146],[68,-138],[20,-135],[-28,-141],[-66,-152],[-100,-150],[-126,-160],[-140,-182]],
  dog:[[-94,-138],[-86,-162],[-52,-173],[-4,-168],[42,-173],[78,-172],[101,-150],[105,-118],[88,-90],[50,-78],[6,-83],[-32,-95],[-62,-102],[-88,-114]],
  cat:[[-88,-134],[-78,-155],[-46,-164],[-4,-158],[40,-162],[72,-160],[95,-139],[96,-112],[78,-92],[42,-82],[2,-83],[-34,-90],[-62,-98],[-84,-112]],
  rabbit:[[-93,-78],[-85,-112],[-52,-136],[-12,-138],[26,-127],[58,-120],[82,-99],[82,-68],[62,-46],[20,-36],[-26,-33],[-64,-34],[-89,-50]]
};
/* Beine nach dem Vorbild echter Vierbeiner.
   vorn:   A = Ellbogen, l = Unterarm und Mittelfuß, Gelenk knickt nach vorn
   hinten: A = Hüfte,    l = Oberschenkel, Unterschenkel, Mittelfuß; Knie nach vorn, Ferse nach hinten
   F = Fessel im Stand, w = Breiten von oben nach unten */
const BEIN={
  horse:[{A:[92,-164],F:[90,-27],l:[70,65],w:[58,47,33,24,16,14,18]},{A:[-92,-200],F:[-104,-27],l:[64,66,60],w:[92,100,90,54,28,17,15,18],k:.05}],
  dog:[{A:[60,-104],F:[60,-13],l:[49,41],w:[46,38,28,21,17,16,18]},{A:[-58,-140],F:[-74,-13],l:[49,50,36],w:[62,72,66,40,22,17,15.5,18],k:.1}],
  cat:[{A:[58,-102],F:[58,-13],l:[48,40],w:[38,31,23,17,14,14,16]},{A:[-58,-138],F:[-72,-13],l:[49,50,35],w:[54,62,56,34,18,14.5,13.5,16],k:.14}],
  rabbit:[{A:[56,-66],F:[58,-12],l:[31,25],w:[32,26,20,15,13,13,15]},{A:[-36,-72],F:[-12,-10],l:[65,46]}]
};
const zw=(a,b,t,w)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),w];
function knick(A,F,l,dir){ /* Gelenk zwischen Ansatz und Fuß */
  let[l1,l2]=l,dx=F[0]-A[0],dy=F[1]-A[1],d=Math.hypot(dx,dy),mx=(l1+l2)*.997;
  if(d>mx){const k=min(1.07,d/mx);l1*=k;l2*=k;const m=mx*k;if(d>m){F=[A[0]+dx/d*m,A[1]+dy/d*m];d=m}}
  d=max(d,abs(l1-l2)+2);const a=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1))*dir+Math.atan2(dy,dx);return[[A[0]+cos(a)*l1,A[1]+sin(a)*l1],F];
}
/* kleine, runde Pfote in einem Zug mit dem Bein */
function pfote(r,col,dk,w){at(0,0,()=>{const s=w/15;c.scale(s,s);
  D('M-7.5,-8 C-10,-1 -11,8 -8,11.5 C-4,13.4 14,13.4 19,12 C24.5,10 24,3 19,-.5 C14,-4 8.5,-5 7.5,-9Z',ball(3,-1,20,17,col,mix(col,dk,.42),.4));
  curve(12.5,2.5,15,6,14.5,11.4,mix(col,dk,.55),1.5);curve(6,3.4,8,7,7.2,12,mix(col,dk,.55),1.5)},1,1,r)}
/* Huf: schräge Fessel, Kronrand, Hornkapsel mit Glanz, schmales Eisen */
function huf(r,hair,dk,w){at(0,0,()=>{c.scale(1.1,1.04);
  limb(0,0,w,5,11,w*.92,hair,mix(hair,dk,.5));
  D('M-4.5,8 C1,5.5 9,6 14,9 L21.5,24 L-9.5,24 C-9.5,18 -7.5,12 -4.5,8Z',ball(4,13,20,17,'#7a6170','#3a2937',.36));
  D('M-2,11 L-4.6,21 L.4,21 L2.6,10.6Z','#ffffff30');curve(-6.5,16.5,6,18.6,17,15.6,'#ffffff1e',1.6);
  R(-10,23.4,32,3.6,1.6,'#b9c6d3');D('M-6,7 C1,10.5 9,10.5 14.5,8.6 C13,5 -2,3.6 -6,7Z',mix(hair,'#ffffff',.2));
  for(const[x,y,l]of[[-7,-3,15],[-7,2,15],[-6,6,12]])strich(x,y,2.05,l,6,mix(hair,dk,.22),-2)},1,1,r)}
function bein(k,q,p,i,A,F0,r,far,unter){
  const h=i>1?1:0,B=BEIN[k][h],H=k==='horse',w=B.w,dk=far?mix(q[2],INK,.22):q[2],col=far?mix(q[1],q[2],.92):q[1];
  if(k==='rabbit'&&h)return unter||hasenbein(q,A,F0,B,col,dk,far);
  let F=F0,K,S,pts,pr=r;
  if(h){ /* Ferse aus dem Winkel des Mittelfußes, dann das Knie nach vorn */
    const x=F[0]-A[0]-(B.F[0]-B.A[0]),phi=clamp(B.k+x*(H?.0048:.0085)-max(0,r)*.62,-1.25,.62),L=B.l[2];
    S=[F[0]-sin(phi)*L,F[1]-cos(phi)*L];let S2;[K,S2]=knick(A,S,[B.l[0],B.l[1]],-1);F=[F[0]+S2[0]-S[0],F[1]+S2[1]-S[1]];S=S2;
    pts=[[A[0],A[1],w[0]],[lerp(A[0],K[0],.55)-w[1]*.04,lerp(A[1],K[1],.55),w[1]],[K[0]-w[2]*.17,K[1]+2,w[2]],[lerp(K[0],S[0],.52)-w[3]*.12,lerp(K[1],S[1],.52),w[3]],[S[0],S[1],w[4]],zw(S,F,.45,w[5]),zw(S,F,.8,w[6]),[F[0],F[1],w[7]]];
    pr=r>.3?-phi*.5+r*.5:r;
  }else{
    /* am Boden trägt das Vorderbein gestreckt, das Schulterblatt gleicht aus */
    const Lg=(B.l[0]+B.l[1])*.995,ab=clamp(1-(B.F[1]-F[1])/8)*clamp(1.4-abs(r)*2);if(ab>0){const dx=F[0]-A[0],y=F[1]-Math.sqrt(max(1,Lg*Lg-dx*dx));A=[A[0],A[1]+clamp(y-A[1],-16,10)*ab]}
    [K,F]=knick(A,F,B.l,-1);S=K;
    pts=[[A[0],A[1],w[0]],zw(A,K,.42,w[1]),zw(A,K,.78,w[2]),[K[0],K[1],w[3]],zw(K,F,.4,w[4]),zw(K,F,.78,w[5]),[F[0],F[1],w[6]]];
    if(r>.3)pr=r*.55+(Math.atan2(F[1]-K[1],F[0]-K[0])-Math.PI/2)*.5;
  }
  /* Farbe: oben wie der Körper, unten sanft in Strumpf oder dunklere Beine */
  const so=H?(p.fur===3?q[4]:p.fur===4?'#ffffff':p.fur===2?q[4]:i===2||i===1?q[3]:mix(q[1],q[4],.45)):q[3],fu=far?mix(so,dk,.36):so;
  const g=c.createLinearGradient(S[0],S[1],F[0],F[1]),mid=mix(col,dk,far?.1:.16);
  strang(pts);if(unter){c.fillStyle=mix(q[1],q[2],.3);c.fill();return}
  if(h&&!far){const o=c.createLinearGradient(A[0],A[1]-6,K[0],K[1]);o.addColorStop(0,q[1]+'00');o.addColorStop(.62,q[1]);c.fillStyle=o}
  else if(!far){const o=c.createLinearGradient(A[0],A[1]-12,K[0],K[1]);o.addColorStop(0,q[1]+'00');o.addColorStop(.45,q[1]);c.fillStyle=o}
  else c.fillStyle=col;
  c.fill();c.save();c.clip();
  /* weiche Schattenseite hinten, Licht vorn */
  const kern=pts.slice(2).map(z=>[z[0],z[1]]);
  zug(kern.map((z,j)=>[z[0]-w[j+2]*.44,z[1]]),mix(q[1],q[2],.95)+(far?'50':'70'),7);
  zug(kern.map((z,j)=>[z[0]+w[j+2]*.36,z[1]]),far?'#ffffff12':'#ffffff34',4.5);
  g.addColorStop(0,fu+'00');g.addColorStop(H?.3:.4,fu+'00');g.addColorStop(H?.72:.86,fu);g.addColorStop(1,fu);
  c.strokeStyle=g;c.lineWidth=40;c.lineCap='butt';c.beginPath();c.moveTo(S[0],S[1]);c.lineTo(F[0]+(F[0]-S[0])*.3,F[1]+(F[1]-S[1])*.3);c.stroke();
  if(k==='cat'&&!far)for(const[z,a]of h?[[zw(A,K,.72),.25],[zw(K,S,.4),.1]]:[[zw(A,K,.6),.1],[zw(A,K,.92),.1]])strich(z[0]-w[3]*.9,z[1]-4,a,w[3]*1.15,5.5,q[4]);
  c.restore();
  if(h&&!far)curve(K[0]+w[2]*.16,K[1]-(H?26:17),K[0]+w[2]*.36,K[1]-2,K[0]+w[2]*.02,K[1]+(H?22:14),q[2]+'55',H?4:3);
  at(F[0],F[1],()=>H?huf(pr,fu,dk,w[w.length-1]):pfote(pr,fu,dk,w[w.length-1]));
}
/* Hase: runder Schenkel, langer Hinterfuß, der beim Absprung abrollt */
function hasenbein(q,A,F0,B,col,dk,far){
  const[K,F]=knick(A,F0,B.l,1),li=far?mix(q[3],q[2],.42):q[3],t=Math.atan2(F[1]-K[1],F[0]-K[0]);
  strang([[A[0],A[1],48],zw(A,K,.55,40),[K[0]+2,K[1],20]]);c.fillStyle=far?col:mix(q[1],q[2],.35);c.fill();
  at(K[0],K[1],()=>{const L=Math.hypot(F[0]-K[0],F[1]-K[1]);D(`M-7,-4 C-10,6 -4,11 4,10 L${(L+4).toFixed(0)},11 C${(L+17).toFixed(0)},10 ${(L+17).toFixed(0)},-3 ${(L+5).toFixed(0)},-6 C${(L*.6).toFixed(0)},-11 4,-13 -7,-4Z`,ball(L*.5,-3,L*.7,15,li,mix(li,dk,.45),.4));for(const x of[L+3,L+8.5])curve(x,1,x+2,5,x+1,10,mix(li,dk,.55),1.5)},1,1,t);
  if(!far){const x=lerp(A[0],K[0],.2)+5,y=lerp(A[1],K[1],.2)-4;EB(x,y,42,35,q[1],mix(q[1],q[2],.5),.35,.22);curve(x+38,y-4,x+38,y+24,x+10,y+33,q[2]+'55',3.4)}
}
/* ---------- Köpfe von der Seite (Blick nach rechts) ---------- */
const PROF={
  cat(q,f,a){
    at(34,-62,()=>{const e='M-24,20 C-16,-30 10,-62 20,-62 C32,-58 34,-10 28,24Z';D(e,mix(q[2],INK,.08));D('M-4,14 C0,-14 12,-40 18,-40 C24,-38 24,-6 22,18Z','#d9788f')},1,1,.1-a*.4);
    const s='M-86,8 C-92,-48 -48,-86 2,-85 C46,-83 74,-54 82,-20 C98,-12 107,4 104,20 C101,38 84,46 66,52 C38,82 -34,88 -68,60 C-82,46 -86,28 -86,8Z';
    D(s,ball(-6,-6,96,88,q[1],q[2]));inside(s,()=>{EB(74,26,40,30,q[3],mix(q[3],q[2],.2));E(20,74,56,26,q[3]+'cc');for(const[x,y,r,l]of[[-8,-84,1.35,40],[16,-84,1.5,36],[38,-76,1.7,30]])strich(x,y,r,l,11,q[4]);for(const[x,y,r,l]of[[-88,-8,.25,46],[-86,20,.05,50],[-70,48,-.2,40]])strich(x,y,r,l,12,q[4]);strich(22,-2,2.9,40,8,q[4])});
    flaum(24,84,76,q,'60',3);ticks([[-80,30,2.5,15],[-74,46,2.3,16],[-60,62,2.1,16],[-40,72,1.9,15]],mix(q[1],q[2],.5),5);
    auge(46,-10,19,25,'#4fbf6b',f,1);E(40,30,15,9,'#ff7f9c55');
    curve(98,20,88,38,66,34,INK,4.4);if(f.mouth>.08)D('M94,26 C92,46 72,50 62,36 C74,40 86,36 94,26Z','#8c2847');D('M92,-4 C104,-6 110,2 106,10 C100,14 92,8 92,-4Z','#f0688a');E(100,0,3,1.8,'#ffc4d2');
    for(const[y,z]of[[24,8],[30,26],[35,44]])curve(74,y,40,y+z*.1,6+a*-14,y+z*.5-6,'#ffffffe0',2.6);for(const[x,y]of[[78,22],[84,28],[74,30]])E(x,y,1.8,1.8,q[4]);
    at(-10,-60,()=>{const e='M-30,26 C-26,-30 -4,-72 10,-72 C28,-66 38,-12 34,30Z';D(e,ball(0,-16,36,54,q[1],q[2]));D('M-10,16 C-8,-20 4,-46 11,-46 C22,-40 26,-8 24,20Z',ball(8,-20,22,38,'#ffb9c7','#e88099',.3));ticks([[-6,16,-1.25,30],[4,20,-1.4,34],[14,20,-1.6,28]],q[3],3.6)},1,1,-.12-a*.55);
  },
  dog(q,f,a){
    const w=(f.ohr||0);
    at(8,-70,()=>D('M-20,0 C-8,-22 26,-14 34,20 C40,52 26,74 10,72 C-8,66 -2,34 -20,0Z',mix(q[4],INK,.28)),.85,.85,.3+w*.7+a*.5);
    const s='M-86,2 C-90,-56 -50,-92 -4,-90 C34,-88 58,-64 68,-34 C88,-30 114,-24 122,-4 C128,18 116,36 94,42 C72,50 54,64 24,76 C-28,90 -84,64 -86,2Z';
    if(f.tongue||f.mouth>.08){const m=.3+(f.mouth||0);D(`M108,30 C104,${46+m*20} 70,${54+m*22} 48,46 C70,44 90,38 108,30Z`,'#8c2847');const v=sin(f.t*14)*3;D(`M92,38 C${90-a*14},${62+v} ${70-a*34},${74+v-a*10} ${58-a*36},${70+v-a*16} C${52-a*30},${56-a*8} 60,44 66,42Z`,ball(74,54,20,22,'#ff9bb0','#e8607f'))}
    D(s,ball(-6,-12,100,90,q[1],q[2]));inside(s,()=>{D('M10,-96 C30,-60 40,-30 74,-38 L140,-30 L140,60 L40,70 C30,40 60,10 40,-6 C24,-26 8,-50 -6,-96Z',q[3]);EB(96,20,36,26,q[3],mix(q[3],q[2],.3));E(40,-14,30,34,q[4]+'55',.3);E(-10,84,60,22,q[3]+'bb')});
    flaum(24,84,80,q,'60',5);ticks([[-76,40,2.4,15],[-62,56,2.2,16],[-40,70,2,16],[-14,-90,-2,14],[-2,-92,-1.7,16]],mix(q[1],q[2],.45),5);
    auge(42,-18,16.5,21,'#a8622e',f,1);E(24,-48,9,4.5,q[4]+'aa',.2);E(34,18,15,9,'#ff7f9c50');
    curve(114,26,92,44,56,38,INK,4.4);curve(56,38,48,36,45,29,INK,4);for(const[x,y]of[[92,20],[84,26],[78,18]])E(x,y,2,2,q[4]+'aa');
    EB(116,-10,16,13,'#4b2f42','#22121f',.2,.3);E(112,-16,6,3.4,'#ffffffb8',.2);
    at(-18,-64,()=>{const e='M-22,-8 C-2,-32 36,-16 42,28 C48,72 36,104 16,102 C-8,98 0,50 -22,-8Z';D(e,ball(10,28,44,70,q[4],mix(q[4],INK,.4),.24));ticks([[14,94,2.1,15],[24,90,1.8,17],[32,78,1.5,15]],mix(q[4],INK,.35),5);curve(2,0,18,26,18,60,'#ffffff26',7)},1,1,.18+w+a*.62);
  },
  horse(q,f,a){
    const back=-.1-a*.5;
    at(6,-92,()=>D('M-14,14 C-16,-22 2,-56 12,-56 C22,-50 22,-10 14,18Z',mix(q[2],INK,.1)),1,1,.24+back);
    const s='M-36,-94 C-8,-112 34,-100 49,-68 C64,-32 88,20 110,56 C124,80 118,108 96,117 C78,124 62,116 48,104 C30,94 8,88 -16,72 C-50,50 -72,8 -67,-34 C-63,-66 -56,-86 -36,-94Z';
    if(f.mouth>.08)D('M104,104 C98,124 74,126 58,106Z','#8c2847');
    D(s,ball(-8,-20,96,128,q[1],q[2]));inside(s,()=>{D('M36,-104 C50,-60 82,0 112,54 L134,60 L70,-90Z',q[3]);EB(100,96,46,34,p2(q,.18),mix(q[2],INK,.25),.8);E(-24,14,44,48,'#ffffff1c');curve(-62,30,-40,66,0,66,mix(q[1],q[2],.8)+'99',5);curve(20,-6,44,30,64,70,'#ffffff30',7);curve(4,26,30,50,44,84,mix(q[1],q[2],.7)+'77',4)});
    auge(20,-40,16.5,21,'#7a4326',f,1);curve(0,-70,20,-78,40,-64,mix(q[1],q[2],.8)+'aa',4);E(6,8,16,10,'#ff7f9c44');
    E(102,82,8,10.5,mix(q[2],INK,.62),.5);E(105,79,3,4,mix(q[2],INK,.2),.5);curve(108,106,88,110,66,94,mix(q[2],INK,.6),4.4);
    if(f.halter!==false){curve(76,18,66,60,38,92,'#d92d68',11);curve(77,17,67,59,40,90,'#ff7fa5',3);line([[50,74],[-44,-62]],'#d92d68',9);curve(-50,-60,-20,-80,20,-92,'#d92d68',8);E(51,72,8,8,'#ffc933');E(49,70,2.6,2.6,'#fff3c4')}
    at(-20,-92,()=>{D('M-18,18 C-22,-26 0,-62 11,-62 C24,-56 26,-10 17,22Z',ball(0,-20,28,44,q[1],q[2]));D('M-5,12 C-8,-16 4,-42 10,-42 C17,-36 17,-6 11,16Z','#e79aa4');ticks([[-4,12,-1.4,22],[4,14,-1.5,24]],q[3]+'cc',3)},1,1,.06+back);
    for(let i=0;i<6;i++){const u=sin(f.t*5+i)*4;haar(-10+i*6,-100+i*2,10+i*7-a*26,-96+i*3-a*8,14+i*6-a*64+u,-52+i*5-a*30,11,i%2?mix(q[4],'#ffffff',.16):q[4])}
  },
  rabbit(q,f,a){
    const r=-.42-a*.95+(f.ohr||0)*.5,ear=(x,y,w,far)=>at(x,y,()=>{const e='M-20,14 C-34,-50 -22,-134 2,-136 C27,-134 32,-50 20,16Z';D(e,far?mix(q[2],INK,.05):ball(0,-60,28,84,q[1],q[2]));if(!far){D('M-5,8 C-14,-44 -6,-108 5,-110 C18,-106 20,-44 12,12Z',ball(4,-50,18,66,'#ffc0cc','#e78fa3',.25));ticks([[-4,8,-1.45,26],[5,10,-1.55,26]],q[3],3.6)}},1,1,w);
    ear(10,-66,r+.2,1);
    const s='M-82,12 C-88,-42 -48,-80 2,-79 C44,-77 74,-50 86,-18 C100,-6 105,14 95,30 C86,44 62,48 44,60 C10,84 -40,84 -66,58 C-78,46 -82,30 -82,12Z';
    D(s,ball(-4,-8,94,84,q[1],q[2]));inside(s,()=>{EB(80,24,36,26,q[3],mix(q[3],q[2],.25));E(0,76,60,24,q[3]+'cc');E(46,-10,30,33,'#ffffff30')});
    flaum(22,80,76,q,'60',7);ticks([[-76,36,2.5,15],[-64,54,2.3,16],[-44,68,2,16],[-20,-78,-2,13]],mix(q[1],q[2],.5),5);
    auge(46,-12,17.5,22.5,'#8a4f63',f,1);E(36,24,15,9,'#ff7f9c55');if(!(f.mouth>.08))R(76,38,9,11,3,'#fff');curve(92,24,84,42,62,38,INK,4.2);
    const n=sin(f.t*9)*1.2;D('M88,-2 C100,-4 106,4 100,12 C92,14 86,8 88,-2Z','#ff8aa6');E(95,1+n,3,1.8,'#fff');for(const y of[20,28,36])curve(74,y,44,y+4,16,y+(y-24)*.9,'#ffffffd0',2.4);
    ear(-22,-62,r);
  }
};
PROF.hen=(q,f)=>{
  for(const[x,y,rx,ry,r]of[[-26,-42,11,13,-.5],[-10,-54,13,18,-.25],[10,-56,13,19,.1],[27,-45,10,14,.4]])at(x,y,()=>EB(0,0,rx,ry,'#f4585a','#b9283a'),1,1,r);
  const o=(f.mouth||0)*13;D('M34,-10 C52,-12 66,-2 74,10 C60,13 48,13 34,12Z',ball(48,-4,26,14,'#ffc24d','#ef8a1d',.3));D(`M34,10 C48,12 58,${12+o*.5} 64,${12+o} C54,${19+o} 42,${18+o*.6} 33,16Z`,'#e07d17');E(50,-3,3,1.7,'#b9630f');
  at(30,30,()=>{EB(0,4,10.5,19,'#f4585a','#b9283a');EB(-13,0,8,14,'#f4585a','#b9283a')},1,1,-.08+sin(f.t*3)*.06);
  EB(0,0,46,43,q[1],q[2]);E(17,2,25,23,mix('#f4585a',q[1],.35)+'88');flaum(14,40,38,q,'70',9,60);
  auge(15,-5,13.5,17,'#c98030',f,1);E(6,20,9,6,'#ff7f9c66');
};
const p2=(q,t)=>mix(q[3],q[2],t);
/* Richtung, in die sich die Gangart auswirkt: alles nach Gewicht gemischt */
function haltung(k,f){
  const g=f.gang,o={wipp:0,nick:0,bieg:0,kopf:0,sx:0,sy:0,amp:0,am:0},air=g?g.air:f.air?1:0;o.air=air;
  if(g&&g.amp){let sum=0;for(const n in g.w)sum+=g.w[n];o.arten=[];for(const n in g.w)if(g.w[n]>.01){const a=GANG[k][n],w=g.w[n]/sum*g.amp*(1-air),C=(m,z)=>cos(TAU*m*(g.ph-z));o.arten.push([a,g.w[n]/sum]);
    o.wipp+=w*a.wipp[0]*C(a.wipp[1],a.wipp[2]);o.nick-=w*a.nick[0]*C(1,a.nick[1]);o.bieg+=w*a.bieg[0]*C(1,a.bieg[1]);o.kopf+=w*a.kopf[0]*C(a.kopf[1],a.kopf[2]);o.sx+=w*a.streck[0];o.sy+=w*a.streck[1];if(n==='galopp'||n==='kanter')o.am+=w}
    o.amp=g.amp}
  if(air){const jp=f.jp||0;o.bieg+=air*(jp<0?-.75:lerp(-.75,.5,jp))*(k==='horse'?.5:1);o.am=max(o.am,air*.8);o.sx+=air*10}
  return o;
}
POSE.side=(k,p,f)=>{
  if(k==='hen'||k==='parrot')return POSE.bird(k,p,f);
  const q=furOf(k,p),H=k==='horse',B=k==='rabbit',o=haltung(k,f),gr=f.graze||0,hocke=f.hocke||0,by=H?-196:B?-84:-124,bx=H?140:98,KR=H?16:B?17:20,kurz=f.baby&&H?.86:1,prof=f.prof,atem=sin(f.t*2.2)*(H?1.4:1);
  const cn=cos(o.nick),sn=sin(o.nick);
  const Z=(x,y)=>{const s=x/bx;x*=kurz*(1-o.bieg*.085);y+=-o.bieg*KR*(1-s*s)+(s<0?s*s*(o.bieg*KR*.95+hocke*(H?0:34)):s*s*o.bieg*KR*.3)+(y>by?atem:-atem*.4);const dy=y-by;return[x*cn-dy*sn,by+x*sn+dy*cn-o.wipp]};
  if(!o.air)shadow((bx+16)*(1-max(0,o.wipp)*.008),H?17:12);
  c.save();c.rotate(f.rot||0);
  const fuss=i=>{const L=BEIN[k][i>1?1:0],far=i%2,ruhe=(1-o.amp)*(1-o.air),x0=L.F[0]*kurz+(far?(H?16:13)+ruhe*(i>1?(H?22:15):(H?-44:-32)):0)+(i>1?hocke*18:0),y0=L.F[1]-(far?(H?5:4):0);let x=0,y=0,r=0;
    if(o.arten)for(const[a,w]of o.arten){const t=tritt(a,i,f.gang.ph);x+=t[0]*w*o.amp;y+=t[1]*w*o.amp;r+=t[2]*w*o.amp}
    if(f.scharr&&i<2){const u=f.scharr*TAU+(far?Math.PI:0);x+=22+cos(u)*26;y+=-14-sin(u)*18;r+=.5}
    if(o.air){const j=flug(k,i,f.jp||0);x=lerp(x,j[0],o.air);y=lerp(y,j[1],o.air);r=lerp(r,j[2],o.air)}
    const A=Z(L.A[0]+(far?(H?12:10):0),L.A[1]);A[0]+=x*.16;return[A,[x0+x,y0+y],r]};
  const beine=[0,1,2,3].map(fuss),wind=o.am;
  /* Schweif */
  const[tx,ty]=Z(H?-134:k==='dog'?-90:-88,H?-240:B?-92:-150);
  if(H){const col=q[4],hi=mix(col,'#ffffff',.2),lo=mix(col,INK,.3);for(let j=0;j<22;j++){const i=mod(j*9,22),u=i/21,w=sin(f.t*(2+wind*7)+u*4+(f.gang?.ph||0)*TAU)*(8+wind*9)*(.6+seed(i)*.6),l=(1-abs(u-.5)*.5)*(.8+seed(i+3)*.3),ex=-30-u*32-wind*(100-u*18),ey=(196-u*40)*l*(1-wind*.62)+wind*(u*44-26);haar(tx+u*9,ty-4+u*18,tx-30-u*12-wind*46,ty+ey*.18-wind*22+w*.3,tx+ex+w,ty+ey+w*.4,14,seed(i+8)>.7?hi:seed(i+8)<.35?lo:col)}}
  else if(k==='cat'){const s=sin(f.t*3)*(1-wind*.4),u=wind,x1=tx-44-u*22,y1=ty-6+u*6,x2=lerp(tx-58+s*10,tx-104,u),y2=lerp(ty-62,ty+4+s*14,u),x3=lerp(tx-34+s*16,tx-146,u),y3=lerp(ty-98,ty-16+s*22,u);const L=[];for(let i=0;i<=8;i++){const v=i/8,m=1-v;L.push([m*m*m*tx+3*m*m*v*x1+3*m*v*v*x2+v*v*v*x3,m*m*m*ty+3*m*m*v*y1+3*m*v*v*y2+v*v*v*y3,23-v*v*12])}strang(L);c.fillStyle=ball((tx+x2)/2,(ty+y2)/2,60,60,q[1],q[2]);c.fill();c.save();c.clip();for(const i of[2,4,6]){const a=L[i],b=L[i+1];zug([[a[0]-(b[1]-a[1])*2,a[1]+(b[0]-a[0])*2],[a[0]+(b[1]-a[1])*2,a[1]-(b[0]-a[0])*2]],q[4],9)}E(x3,y3,13,13,q[4]);c.restore();E(x3,y3,5.5,5.5,q[4])}
  else if(B)at(tx-2,ty+8,()=>{EB(0,0,22,20,q[3],mix(q[3],q[2],.5));for(const[a,b]of[[-14,-12],[-20,2],[-12,14],[2,-18]])EB(a,b,9,9,q[3],mix(q[3],q[2],.35))});
  else at(tx+2,ty+4,()=>{const w=sin(f.t*13)*.26*(1-wind);c.rotate(w-.1-wind*1.02);D('M16,16 C-24,14 -50,-20 -42,-66 C-22,-52 8,-38 22,-12Z',ball(-10,-18,36,46,q[1],q[2]));D('M-43,-40 C-46,-50 -44,-60 -42,-66 C-32,-58 -22,-52 -12,-47 C-20,-42 -32,-38 -43,-40Z',q[3]);ticks([[-34,-22,-2.2,14],[-26,-10,-2.4,14],[-14,0,-2.6,14],[-4,-26,-2,13]],mix(q[1],q[2],.6),3.4)});
  /* ferne Beine, Rumpf */
  for(const i of[1,3])bein(k,q,p,i,...beine[i],1);for(const i of[0,2])bein(k,q,p,i,...beine[i],0,1);
  const pts=RUMPF[k].map(z=>Z(z[0],z[1])),yo=min(...pts.map(z=>z[1])),yu=max(...pts.map(z=>z[1])),X=(x,y,fn)=>{const[a,b]=Z(x,y);at(a,b,fn)};
  weich(pts);c.fillStyle=grad(yo,yu,mix(q[1],'#ffffff',.22),mix(q[1],'#ffffff',.04),q[1],mix(q[1],q[2],.55),q[2]);c.fill();c.save();c.clip();
  const mu=(x,y,rx,ry,r=0,a='2c')=>X(x,y,()=>{c.rotate(r);const g=c.createRadialGradient(-rx*.2,-ry*.3,0,0,0,max(rx,ry));g.addColorStop(0,'#ffffff'+a);g.addColorStop(1,'#ffffff00');E(0,0,rx,ry,g)}),fa=(x,y,x1,y1,x2,y2,w=5,a='55')=>curve(...Z(x,y),...Z(x1,y1),...Z(x2,y2),q[2]+a,w);
  if(k==='cat')for(const[x,l,b]of[[-66,54,8],[-42,62,8],[-16,58,6],[10,54,5],[36,44,3]]){const[a,d]=Z(x,-168);strich(a,d,1.72,l*.95,12,q[4],b);const[e,g]=Z(x+10,-116);strich(e,g,1.75,24,8,q[4]+'bb',4)}
  if(k==='dog'){X(-22,-164,()=>wolke(66,38,q[4]));X(96,-100,()=>wolke(38,46,q[3]));X(20,-78,()=>wolke(86,20,q[3],'c0'))}
  if(k==='cat'){X(24,-78,()=>wolke(84,18,q[3],'c0'));X(92,-104,()=>wolke(26,34,q[3],'c0'))}if(B){X(16,-34,()=>wolke(84,22,q[3]));X(74,-72,()=>wolke(28,34,q[3],'b0'))}
  if(H&&p.fur===4)for(const[x,y]of[[-84,-208],[-60,-182],[-98,-176]])X(x,y,()=>{c.scale(.24,.24);D(HEART,'#ff94c4')});
  if(H&&p.fur===1)for(let i=0;i<16;i++)X(-118+seed(i+2)*110,-246+seed(i+30)*86,()=>E(0,0,6+seed(i)*6,5+seed(i)*4,'#cfc4cb'));
  if(H){mu(-86,-206,58,58,0,'38');mu(98,-196,48,60,.2,'30');mu(6,-222,70,26,0,'34');fa(70,-238,56,-198,76,-160,9,'22');fa(-44,-222,-34,-184,-52,-158,9,'22')}
  else{const o=B?0:-24;mu(-54,-112+o,46,42,0,'34');mu(58,-112+o,36,40,0,'2c');mu(0,-138+o,60,14,0,'34')}
  const fell=mix(q[1],q[2],.7);for(let i=0;i<(H?9:11);i++){const x=-bx*.86+seed(i+11)*bx*1.66,y=(H?-240:B?-122:-160)+seed(i+61)*(H?84:B?70:60),[a,b]=Z(x,y);strich(a,b,Math.PI-.35+seed(i)*.3,H?13:15,2.6,fell+'55',2)}
  c.restore();
  const nah=()=>{for(const i of[0,2])bein(k,q,p,i,...beine[i],0)};
  const hals=(P,cl)=>{weich(P);const g=c.createLinearGradient(P[0][0],P[0][1],cl[0],cl[1]);g.addColorStop(0,q[1]+'00');g.addColorStop(.32,q[1]);g.addColorStop(1,mix(q[1],'#ffffff',.08));c.fillStyle=g;c.fill()};
  if(H){
    const W=Z(48,-250),C=Z(138,-192),U=Z(96,-168),[KX,KY,hs]=KOPF.side.horse,z=hs/.74*(f.baby?1.3:1),hx=lerp(KX*kurz+o.sx+(prof?8:0),222*kurz,gr),hy=lerp(KY+(f.baby?20:0)+o.sy,-92,gr)-o.wipp*.7+o.kopf+(C[1]+192)*.4+sin(f.t*2)*2+(f.hy||0),r=(f.tilt||0)+gr*(prof?.55:.25)-(prof?wind*.2-o.kopf*.006:0);
    const pa=[hx-(prof?40:32)*z,hy-(prof?46:44)*z],th=[hx+(prof?-4:12)*z,hy+(prof?46:56)*z],n=[pa[1]-W[1],W[0]-pa[0]],nl=Math.hypot(...n)||1,cr=[(pa[0]+W[0])/2+n[0]/nl*17,(pa[1]+W[1])/2+n[1]/nl*17];
    hals([U,Z(56,-214),W,cr,pa,[hx-6,hy],th,[lerp(th[0],C[0],.5)-6,lerp(th[1],C[1],.5)],C,Z(134,-172)],pa);
    curve(...Z(84,-206),lerp(C[0],th[0],.4)-26,lerp(C[1],th[1],.4)-10,th[0]-26,th[1]-6,q[2]+'44',7);curve(...Z(118,-200),lerp(C[0],th[0],.5)-14,lerp(C[1],th[1],.5),th[0]-12,th[1]+2,'#ffffff2c',8);
    nah();
    const M=u=>[lerp(lerp(pa[0],cr[0],u),lerp(cr[0],W[0],u),u),lerp(lerp(pa[1],cr[1],u),lerp(cr[1],W[1],u),u)],col=q[4],hi=mix(col,'#ffffff',.22),lo=mix(col,INK,.28);
    {const l=[];for(let i=0;i<=8;i++){const[a,b]=M(i/8);l.push([a+3,b+3])}zug(l,col,13)}
    if(p.braid){for(let i=0;i<7;i++){const[a,b]=M(i/6);EB(a+4,b+6,20,24,col,lo,0,.3);curve(a-6,b-8,a+12,b+2,a-2,b+20,hi,3)}for(let i=0;i<5;i++){const[a,b]=M(i/4.4+.04);at(a-4,b+10,()=>{both(()=>D('M2,0 C8,-14 22,-16 22,-6 L22,8 C22,16 8,14 2,0Z',RIBBON[p.braid-1]));E(0,0,6,7,'#fff')},.72,undefined,.5)}}
    else for(let i=0;i<34;i++){const z=mod(i*13,34),u=z/33,[a,b]=M(u),e=seed(z+5),w=sin(f.t*(2.2+wind*8)-u*7+(f.gang?.ph||0)*TAU)*(3+wind*8)*(.6+e*.6),lx=2+e*12-wind*(52+e*44)+w,ly=50+e*30-u*10-wind*(44+e*34)-w*.7;haar(a+5,b+1,a-9-wind*20,b+ly*.4-wind*16,a+lx,b+ly,12+e*5,e>.72?hi:e<.3?lo:col)}
    neck(p,lerp(W[0]+34,th[0],.46),lerp(C[1]-10,th[1],.46),.95,.42);
    (prof?profil:head)(k,p,{...f,turn:f.turn??.7},hx,hy,hs,r,wind);
  }else{
    const[KX,KY,hs]=KOPF.side[k],z=hs/.74*(f.baby?1.25:1),hx=KX+gr*30+o.sx,Y=Z(84,by)[1]-by,hy=KY+o.sy+Y*.75+o.kopf+gr*(k==='dog'?122:B?66:104)+(f.hy||0),W=Z(34,B?-124:-164),C=Z(98,B?-78:-114);
    hals([Z(56,B?-84:-112),W,[hx-50*z,hy+2],[hx-10*z,hy-6],[hx+34*z,hy+42*z],C],[hx,hy]);
    nah();
    neck(p,lerp(C[0],hx,.4)-12,lerp(C[1],hy,.5)-2,.64,.12);
    (prof?profil:head)(k,p,{...f,ohr:f.gang?-clamp(o.wipp/22,-.5,.5)*.5:0,turn:f.turn??1},hx,hy,hs,(f.tilt||0)+gr*(prof?.45:.2)-o.nick*.3,wind);
  }
  c.restore();
};
function profil(k,p,f,x,y,s,r,wind){at(x,y,()=>{PROF[k](furOf(k,p),f,wind||0);const a=p.head&&accOf('head',p.head);if(a)at(-8,TOP[k]+4,a.d,.9)},s*(f.baby?1.36:1),undefined,r)}
