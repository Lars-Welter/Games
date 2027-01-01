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
function wolke(rx,ry,col,a='ff'){if(UM)return;at(0,0,()=>{const g=c.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,col+a);g.addColorStop(.62,col+a);g.addColorStop(1,col+'00');c.fillStyle=g;c.beginPath();c.arc(0,0,rx,0,TAU);c.fill()},1,ry/rx)}
function strang(p){const l=[],r=[];p.forEach((q,i)=>{const a=p[max(0,i-1)],b=p[min(p.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1,w=q[2]/2;l.push([q[0]+dy/n*w,q[1]-dx/n*w]);r.unshift([q[0]-dy/n*w,q[1]+dx/n*w])});weich([...l,...r]);return[l,r.reverse()]}
/* Haarsträhne, läuft spitz zu */
function haar(x,y,mx,my,x2,y2,w,col){const n=Math.hypot(x2-x,y2-y)||1,u=(y2-y)/n*w,v=-(x2-x)/n*w;c.beginPath();c.moveTo(x-u*.5,y-v*.5);c.quadraticCurveTo(mx-u,my-v,x2,y2);c.quadraticCurveTo(mx+u,my+v,x+u*.5,y+v*.5);c.closePath();c.fillStyle=col;c.fill()}
/* spitz zulaufender Fellstrich */
const strich=(x,y,a,l,w,col,b=0)=>haar(x,y,x+cos(a)*l*.5-sin(a)*b,y+sin(a)*l*.5+cos(a)*b,x+cos(a)*l,y+sin(a)*l,w,col);
const zug=(l,s,w)=>{c.beginPath();l.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.strokeStyle=s;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()};

/* feines Fell in Wuchsrichtung: im Gesicht von der Nase weg, am Körper nach unten */
/* zackiger Rand wie bei einer Socke: ab Anteil t zwischen Gelenk und Fuß */
function zacken(S,F,t,w,col){const L=Math.hypot(F[0]-S[0],F[1]-S[1])||1,d=[(F[0]-S[0])/L,(F[1]-S[1])/L],n=[-d[1],d[0]],p=(u,v)=>[S[0]+d[0]*u+n[0]*v,S[1]+d[1]*u+n[1]*v];c.beginPath();for(let i=0;i<=6;i++)c.lineTo(...p(t*L+(i%2?-5:4),(i/3-1)*w));c.lineTo(...p(L+40,w*1.3));c.lineTo(...p(L+40,-w*1.3));c.closePath();c.fillStyle=col;c.fill()}
function flaum(){}
function flaum_(n,rx,ry,q,a='70',o=0,cy=20){for(let i=0;i<n;i++){const w=seed(i+o)*TAU,r=.42+seed(i+o+40)*.5,x=cos(w)*rx*r,y=sin(w)*ry*r,d=Math.atan2(y-cy,x);strich(x,y,d,11+seed(i+o+9)*8,2.4,(i%3?mix(q[1],q[2],.75):'#ffffff')+a,2)}}
function fellKoerper(n,x0,y0,w,h,q,a='66',o=0){for(let i=0;i<n;i++){const x=x0+seed(i+o)*w,y=y0+seed(i+o+30)*h;strich(x,y,1.57+(x-x0-w/2)/w*-.9,13+seed(i+o+7)*8,2.6,(i%3?mix(q[1],q[2],.75):'#ffffff')+a,2)}}

const RUMPF={
  horse:[[-140,-206],[-132,-236],[-104,-256],[-60,-256],[-6,-244],[44,-252],[84,-258],[120,-238],[138,-206],[134,-168],[108,-146],[68,-138],[20,-135],[-28,-141],[-66,-152],[-100,-150],[-126,-160],[-140,-182]],
  dog:[[-94,-138],[-86,-162],[-52,-173],[-4,-168],[42,-173],[78,-172],[101,-150],[105,-118],[90,-86],[50,-72],[6,-74],[-32,-86],[-62,-96],[-90,-110]],
  cat:[[-88,-134],[-78,-155],[-46,-164],[-4,-158],[40,-162],[72,-160],[95,-139],[98,-110],[80,-86],[42,-73],[2,-73],[-34,-80],[-62,-92],[-88,-108]],
  rabbit:[[-93,-78],[-85,-112],[-52,-136],[-12,-138],[26,-127],[58,-120],[82,-99],[82,-68],[62,-46],[20,-36],[-26,-33],[-64,-34],[-89,-50]]
};
/* Beine nach dem Vorbild echter Vierbeiner.
   vorn:   A = Ellbogen, l = Unterarm und Mittelfuß, Gelenk knickt nach vorn
   hinten: A = Hüfte,    l = Oberschenkel, Unterschenkel, Mittelfuß; Knie nach vorn, Ferse nach hinten
   F = Fessel im Stand, w = Breiten von oben nach unten */
const BEIN={
  horse:[{A:[92,-164],F:[90,-27],l:[70,65],w:[62,51,38,29,21,19,22]},{A:[-92,-200],F:[-104,-27],l:[64,66,60],w:[82,100,92,57,32,22,19.5,22],k:.05}],
  dog:[{A:[60,-104],F:[60,-13],l:[49,41],w:[50,43,34,27,23,21.5,22.5]},{A:[-58,-140],F:[-74,-13],l:[49,50,36],w:[52,74,70,45,27,22.5,20.5,22],k:.1}],
  cat:[{A:[58,-102],F:[58,-13],l:[48,40],w:[46,38,30,24,20.5,20,21]},{A:[-58,-138],F:[-72,-13],l:[49,50,35],w:[48,66,62,39,24,20,19,21],k:.14}],
  rabbit:[{A:[56,-66],F:[58,-12],l:[31,25],w:[36,30,25,20,18,18,19]},{A:[-36,-72],F:[-12,-10],l:[65,46]}]
};
const zw=(a,b,t,w)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),w];
function knick(A,F,l,dir){ /* Gelenk zwischen Ansatz und Fuß */
  let[l1,l2]=l,dx=F[0]-A[0],dy=F[1]-A[1],d=Math.hypot(dx,dy),mx=(l1+l2)*.997;
  if(d>mx){const k=min(1.07,d/mx);l1*=k;l2*=k;const m=mx*k;if(d>m){F=[A[0]+dx/d*m,A[1]+dy/d*m];d=m}}
  d=max(d,abs(l1-l2)+2);const a=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1))*dir+Math.atan2(dy,dx);return[[A[0]+cos(a)*l1,A[1]+sin(a)*l1],F];
}
/* kleine, runde Pfote in einem Zug mit dem Bein */
function pfote(r,col,dk,w){at(0,0,()=>{const s=w/15.6;c.scale(s,s);
  zelle('M-7.5,-8 C-9,-1 -10,8 -7,11.8 C-4,13.4 14,13.4 19,12 C25.5,10 25,2 19,-1.5 C14,-5 8.5,-5 7.5,-9Z',col,mix(col,dk,.7),-1.5,-3.5);
  if(UM)return;curve(13.5,3,16.5,7,15.6,11.6,KL+'cc',1.6);curve(6.5,4,9,8,8,12,KL+'cc',1.6)},1,1,r)}
/* Huf: schräge Fessel, Kronrand, Hornkapsel mit Glanz, schmales Eisen */
function huf(r,hair,dk,w){at(0,0,()=>{c.scale(1.1,1.04);
  limb(0,0,w,5,11,w*.92,hair,hair);
  D('M-4.5,8 C1,5.5 9,6 14,9 L21.5,24 L-9.5,24 C-9.5,18 -7.5,12 -4.5,8Z','#5c4250');
  D('M-1,11 L-5,22 L4,22 L6,10.4Z','#80626f');D('M-6,7 C1,10.5 9,10.5 14.5,8.6 C13,5 -2,3.6 -6,7Z',mix(hair,'#ffffff',.2));
  for(const[x,y,l]of[[-6,-2,15],[-6,4,13]])strich(x,y,2.05,l,8,mix(hair,dk,.12),-2)},1,1,r)}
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
  /* Farbe: oben wie der Körper, unten Socken mit zackigem Rand */
  const so=H?(p.fur===3?q[4]:p.fur===4?'#ffffff':p.fur===2?mix(q[4],q[2],.12):p.fur===1?mix(q[1],q[4],.4):q[3]):q[3],fu=far?mix(so,q[2],.4):so,cf=far?mix(q[1],q[2],.8):q[1];
  if(unter){strang(pts);c.fillStyle=mix(q[1],q[2],.72);c.fill();return}
  umriss(()=>{strang(pts);c.fillStyle=cf;c.fill();if(k!=='rabbit'||far)at(F[0],F[1],()=>H?huf(pr,fu,dk,w[w.length-1]):pfote(pr,fu,dk,w[w.length-1]));else at(F[0],F[1],()=>pfote(pr,q[1],dk,w[w.length-1]))},far?0:[-420,h?A[1]+(K[1]-A[1])*.45:A[1]+(H?10:4),840,500]);
  c.save();strang(pts);c.clip();if(k!=='rabbit')zacken(S,F,H?.3:k==='dog'?.34:.62,w[3]*.8,fu);
  zug(pts.slice(2).map((z,j)=>[z[0]-w[j+2]*.46,z[1]]),q[2]+(far?'70':'62'),9);
  if(k==='cat'&&!far)for(const[z,a]of h?[[zw(A,K,.72),.25],[zw(K,S,.3),.1]]:[[zw(A,K,.6),.1],[zw(A,K,1),.1]])strich(z[0]-w[3]*.95,z[1]-4,a,w[3]*1.05,8,q[4]);
  c.restore();at(F[0],F[1],()=>H?huf(pr,fu,dk,w[w.length-1]):pfote(pr,k==='rabbit'?cf:fu,dk,w[w.length-1]));
}
/* Hase: runder Schenkel, langer Hinterfuß, der beim Absprung abrollt */
function hasenbein(q,A,F0,B,col,dk,far){
  const[K,F]=knick(A,F0,B.l,1),li=far?mix(q[1],q[2],.8):mix(q[1],q[3],.25),t=Math.atan2(F[1]-K[1],F[0]-K[0]);
  umriss(()=>{strang([[A[0],A[1],48],zw(A,K,.55,40),[K[0]+2,K[1],22]]);c.fillStyle=far?mix(q[1],q[2],.8):q[1];c.fill()},far?0:[-420,A[1]+30,840,300]);
  umriss(()=>at(K[0],K[1],()=>{const L=Math.hypot(F[0]-K[0],F[1]-K[1]);D(`M-7,-4 C-10,6 -4,11 4,10 L${(L+4).toFixed(0)},11 C${(L+17).toFixed(0)},10 ${(L+17).toFixed(0)},-3 ${(L+5).toFixed(0)},-6 C${(L*.6).toFixed(0)},-11 4,-13 -7,-4Z`,li);if(!UM)for(const x of[L+3,L+9])curve(x,0,x+2,4,x+1,10,KL+'cc',1.8)},1,1,t));
  if(!far){const x=lerp(A[0],K[0],.2)+5,y=lerp(A[1],K[1],.2)-4;umriss(()=>E(x,y,43,36,mix(q[1],q[2],.72),.35),[x-8,y-60,70,110]);c.save();c.beginPath();c.ellipse(x,y,43,36,.35,0,TAU);c.clip();E(x-6,y-9,43,36,q[1],.35);c.restore()}
}
/* ---------- Köpfe von der Seite (Blick nach rechts) ---------- */
const PROF={
  cat(q,f,a){
    umriss(()=>at(34,-62,()=>{D('M-24,20 C-16,-30 10,-62 20,-62 C32,-58 34,-10 28,24Z',mix(q[1],q[2],.8));D('M-4,14 C0,-14 12,-40 18,-40 C24,-38 24,-6 22,18Z','#d9788f')},1,1,.1-a*.4));
    const s='M-88,8 C-94,-48 -48,-86 2,-85 C46,-83 74,-54 82,-20 C98,-12 107,4 104,20 C101,38 84,46 66,54 C38,84 -34,90 -68,62 L-88,56 L-80,44 L-98,34 L-86,26 C-87,20 -88,14 -88,8Z';
    umriss(()=>zelle(s,q[1],q[2],-3,-10));inside(s,()=>{D('M80,-6 C60,-2 52,14 36,24 C24,40 30,70 60,80 L120,60 L120,-10Z',q[3]);for(const[x,y,r,l]of[[-10,-88,1.35,44],[14,-90,1.5,42],[36,-82,1.7,34]])strich(x,y,r,l,14,q[4]);for(const[x,y,r,l]of[[-94,-10,.25,48],[-94,20,.05,50],[-80,50,-.2,40]])strich(x,y,r,l,14,q[4])});
    auge(46,-10,20,26,'#4fbf6b',f,1);E(30,32,15,9,'#ff7f9c66');
    curve(98,20,88,38,64,32,KL,4.4);if(f.mouth>.08)D('M94,26 C92,46 72,50 62,36 C74,40 86,36 94,26Z','#8c2847');D('M90,-6 C104,-8 112,2 107,11 C100,15 91,8 90,-6Z','#f0688a');E(100,-1,3,1.8,'#ffc4d2');
    for(const[y,z]of[[20,8],[30,26]])curve(66,y,34,y+z*.1-4,-4+a*-14,y+z*.5-8,KL,2.6);
    at(-10,-60,()=>umriss(()=>{zelle('M-28,10 C-24,-34 -4,-72 10,-72 C28,-66 37,-20 33,14Z',q[1],q[2],-4,-3);D('M-10,8 C-8,-24 4,-50 11,-50 C24,-44 27,-14 24,10Z','#f79ab0');if(!UM)D('M-12,9 L0,-16 L3,0 L12,-14 L13,10Z',q[3])},[-70,-100,150,106]),1,1,-.12-a*.55);
  },
  dog(q,f,a){
    const w=(f.ohr||0);
    umriss(()=>at(8,-70,()=>D('M-20,0 C-8,-22 26,-14 34,20 C40,52 26,74 10,72 C-8,66 -2,34 -20,0Z',mix(q[4],INK,.3)),.85,.85,.3+w*.7+a*.5));
    const s='M-86,2 C-90,-56 -50,-92 -4,-90 C34,-88 58,-64 68,-34 C88,-30 114,-24 122,-4 C128,18 116,36 94,42 C72,50 54,64 24,76 C-28,90 -84,64 -86,2Z';
    if(f.tongue||f.mouth>.08){const m=.3+(f.mouth||0);umriss(()=>D(`M108,30 C104,${46+m*20} 70,${54+m*22} 48,46 C70,44 90,38 108,30Z`,'#8c2847'));const v=sin(f.t*14)*3;umriss(()=>D(`M92,38 C${90-a*14},${62+v} ${70-a*34},${74+v-a*10} ${58-a*36},${70+v-a*16} C${52-a*30},${56-a*8} 60,44 66,42Z`,'#ff8aa6'))}
    umriss(()=>{zelle(s,q[1],q[2],-3,-11);ticks([[-14,-88,-2,16],[-2,-90,-1.7,20],[10,-88,-1.35,15]],q[1],8)});inside(s,()=>{D('M4,-100 C30,-60 40,-34 74,-40 L140,-30 L140,60 L50,72 C24,44 56,14 38,-6 C22,-26 6,-50 -8,-96Z',q[3]);E(42,-18,27,31,mix(q[1],q[4],.5),.3)});
    auge(42,-18,17.5,22,'#a8622e',f,1);E(28,20,15,9,'#ff7f9c66');
    curve(114,26,92,44,56,38,KL,4.4);curve(56,38,48,36,45,29,KL,4);for(const[x,y]of[[92,20],[84,26],[78,18]])E(x,y,2.2,2.2,q[4]);
    umriss(()=>E(116,-11,16,13.5,'#3a2430',.2));E(112,-16,6,3.4,'#ffffffb8',.2);
    umriss(()=>at(-18,-64,()=>zelle('M-22,-8 C-2,-32 36,-16 43,28 C50,74 38,108 16,106 C-10,102 0,50 -22,-8Z',q[4],mix(q[4],INK,.45),-6,-7),1,1,.18+w+a*.62));
  },
  horse(q,f,a){
    const back=-.1-a*.5,ma=p2(q,.34);
    umriss(()=>at(6,-92,()=>D('M-14,14 C-16,-22 2,-56 12,-56 C22,-50 22,-10 14,18Z',mix(q[1],q[2],.85)),1,1,.24+back));
    const s='M-36,-94 C-8,-112 34,-100 49,-68 C64,-32 88,18 112,52 C130,76 124,110 100,120 C80,127 62,118 48,106 C30,96 8,90 -16,74 C-50,52 -74,8 -69,-34 C-65,-66 -56,-86 -36,-94Z';
    if(f.mouth>.08)umriss(()=>D('M104,104 C98,130 74,130 58,106Z','#8c2847'));
    umriss(()=>zelle(s,q[1],q[2],-1,-12));inside(s,()=>{D('M38,-104 C50,-60 80,-4 108,46 L136,50 L72,-90Z',q[3]);D('M124,40 C104,40 84,58 74,74 C66,90 62,104 60,128 L140,130 L140,40Z',ma)});curve(-58,24,-40,60,-4,62,KL+'66',3.6);
    auge(20,-40,18,23,'#7a4326',f,1);curve(0,-72,20,-80,40,-68,KL+'99',4);E(4,6,15,9,'#ff7f9c5c');
    E(104,80,7,10,mix(ma,INK,.72),.5);curve(112,106,92,113,68,98,KL,4.4);
    if(f.halter!==false)umriss(()=>{curve(76,18,66,60,38,92,'#ee4f86',10);line([[50,74],[-44,-62]],'#ee4f86',9);curve(-50,-60,-20,-80,20,-92,'#ee4f86',8);E(51,72,9,9,'#ffc933')});
    at(-20,-92,()=>umriss(()=>{D('M-18,18 C-22,-26 0,-62 11,-62 C24,-56 26,-10 17,22Z',q[1]);D('M-6,12 C-9,-16 4,-42 10,-42 C18,-36 18,-6 11,16Z','#e8919f')},[-50,-90,100,96]),1,1,.06+back);
    umriss(()=>{for(let i=0;i<4;i++){const u=sin(f.t*5+i)*4;haar(-8+i*7,-100+i*3,16+i*8-a*26,-98+i*4-a*8,6+i*8-a*50+u,-62+i*1-a*24,17,q[4])}});for(let i=1;i<3;i++)curve(-4+i*7,-96+i*3,12+i*7-a*26,-88,8+i*8-a*48,-72-a*22,mix(q[4],INK,.4),2.4);
  },
  rabbit(q,f,a){
    const r=-.42-a*.95+(f.ohr||0)*.5,ear=(x,y,w,far)=>at(x,y,()=>umriss(()=>{const e='M-20,14 C-34,-50 -22,-134 2,-136 C27,-134 32,-50 20,16Z';if(far)D(e,mix(q[1],q[2],.8));else{zelle(e,q[1],q[2],-4,-3);D('M-5,8 C-14,-44 -6,-108 5,-110 C18,-106 20,-44 12,12Z','#f7a3b6')}},[-60,-170,130,172]),1,1,w);
    ear(10,-66,r+.24,1);
    const s='M-82,12 C-88,-42 -48,-80 2,-79 C44,-77 74,-50 86,-18 C100,-6 105,14 95,30 C86,44 62,48 44,60 C10,84 -40,84 -66,58 C-78,46 -82,30 -82,12Z';
    umriss(()=>zelle(s,q[1],q[2],-3,-10));inside(s,()=>{D('M86,-24 C68,-6 54,14 40,26 C30,40 34,62 50,70 L120,50 L120,-20Z',q[3])});
    auge(46,-14,20,26,'#6d4456',f,1);E(28,28,15,9,'#ff7f9c66');if(!(f.mouth>.08))R(76,38,9,11,3,'#fff');curve(92,24,84,42,62,38,KL,4.2);
    const n=sin(f.t*9)*1.2;D('M88,-4 C100,-6 107,3 101,12 C92,14 85,8 88,-4Z','#ff7f9c');E(95,-1+n,3,1.8,'#fff');for(const y of[22,32])curve(68,y,38,y+2,8,y+(y-28)*1.4,KL,2.4);
    ear(-22,-62,r);
  }
};
PROF.hen=(q,f)=>{
  umriss(()=>{for(const[x,y,rx,ry,r]of[[-28,-40,12,14,-.6],[-12,-54,14,19,-.25],[10,-57,14,20,.1],[29,-44,11,15,.45]])E(x,y,rx,ry,'#f04a55',r)});
  const o=(f.mouth||0)*13;umriss(()=>{D(`M30,10 C46,12 60,${12+o*.5} 66,${12+o} C54,${20+o} 42,${19+o*.6} 30,17Z`,'#e07d17');D('M32,-12 C52,-15 68,-4 76,10 C60,14 46,14 30,13Z','#ffb43a')});E(52,-4,3,1.7,'#b9630f');
  umriss(()=>at(30,32,()=>{E(-13,0,9,15,'#e23f4b');E(0,5,11.5,21,'#f04a55')},1,1,-.08+sin(f.t*3)*.06));
  const K='M0,-44 C28,-44 47,-26 47,-1 C47,26 28,44 0,44 C-28,44 -47,26 -47,-1 C-47,-26 -28,-44 0,-44Z';zelle(K,q[1],q[2],-4,-7);{const g=[-70,-60,140,74];umriss(()=>zelle(K,q[1],q[2],-4,-7),g)}E(18,2,26,24,mix('#f4585a',q[1],.4));
  auge(16,-5,15,19,'#c98030',f,1);E(5,22,9,6,'#ff7f9c80');
};
const p2=(q,t)=>mix(q[3],q[2],t);
/* Richtung, in die sich die Gangart auswirkt: alles nach Gewicht gemischt */
const SITZ={Z:(x,y)=>[x,y],maul:[0,0],wind:0,hand:[0,0]}; /* vom zuletzt gemalten Pferd in Seitenansicht, für das Kind im Sattel */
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
    const A=Z(L.A[0]+(far?(i>1?(H?12:10):(H?12:10)-(H?22:20)*(1-o.amp)):0),L.A[1]);A[0]+=x*.16;return[A,[x0+x,y0+y],r]};
  const beine=[0,1,2,3].map(fuss),wind=o.am;
  /* ---- Maße von Hals und Kopf ---- */
  const D1=mix(q[1],q[2],.72),[KX,KY,hs]=KOPF.side[k],z=hs/.74*(f.baby?1.2:1);let hx,hy,r,HP,W,C,pa,th,cr;
  if(H){
    W=Z(44,-250);C=Z(140,-192);hx=lerp(KX*kurz+o.sx+(prof?8:0),222*kurz,gr);hy=lerp(KY+(f.baby?20:0)+o.sy,-92,gr)-o.wipp*.7+o.kopf+(C[1]+192)*.4+sin(f.t*2)*2+(f.hy||0);r=(f.tilt||0)+gr*(prof?.55:.25)-(prof?wind*.2-o.kopf*.006:0);
    pa=[hx-(prof?42:36)*z,hy-(prof?46:44)*z];th=[hx+(prof?0:16)*z,hy+(prof?50:60)*z];const n=[pa[1]-W[1],W[0]-pa[0]],nl=Math.hypot(...n)||1;cr=[(pa[0]+W[0])/2+n[0]/nl*17,(pa[1]+W[1])/2+n[1]/nl*17];
    if(prof){SITZ.Z=Z;SITZ.wind=wind;const a=cos(r),b=sin(r);SITZ.maul=[hx+(51*a-72*b)*hs,hy+(51*b+72*a)*hs]}
    HP=[Z(96,-166),Z(52,-206),W,cr,pa,[hx-6,hy],th,[lerp(th[0],C[0],.5)-4,lerp(th[1],C[1],.5)],C,Z(136,-170)];
  }else{
    const Y=Z(84,by)[1]-by;hx=KX+gr*30+o.sx;hy=KY+o.sy+Y*.75+o.kopf+gr*(k==='dog'?118:B?62:100)+(f.hy||0);r=(f.tilt||0)+gr*(prof?.45:.2)-o.nick*.3;W=Z(32,B?-126:-164);C=Z(102,B?-76:-112);
    HP=[Z(56,B?-80:-108),W,[hx-54*z,hy+4],[hx-10*z,hy-6],[hx+38*z,hy+42*z],C];
  }
  /* Schweif */
  const[tx,ty]=Z(H?-132:k==='dog'?-90:-86,H?-238:B?-92:-146);
  if(H){const s=sin(f.t*2)*8+sin((f.gang?.ph||0)*TAU)*wind*14,b=[[tx,ty],[lerp(tx-46,tx-58,wind),lerp(ty-22,ty-34,wind)],[lerp(tx-70,tx-120,wind)+s*.5,lerp(ty+74,ty-14,wind)],[lerp(tx-38,tx-176,wind)+s,lerp(ty+176,ty+34,wind)+s*wind],[lerp(tx-74,tx-214,wind)+s*1.6,lerp(ty+206,ty+30,wind)+s*wind]],B3=u=>{const m=1-u;return[0,1].map(i=>m**4*b[0][i]+4*m**3*u*b[1][i]+6*m*m*u*u*b[2][i]+4*m*u**3*b[3][i]+u**4*b[4][i])},L=[];
    for(let i=0;i<=10;i++){const u=i/10,[x,y]=B3(u);L.push([x,y,(17+sin(Math.pow(u,.7)*Math.PI)*32)*(1-u**4)+1.5])}
    umriss(()=>{strang(L);c.fillStyle=q[4];c.fill();const[x,y]=B3(.66),[x2,y2]=B3(1);haar(x+4,y,(x+x2)/2+14,(y+y2)/2+6,x2+26-wind*6,y2-12+wind*24,20,q[4])});
    c.save();strang(L);c.clip();for(const[v,col,w]of[[-.36,mix(q[4],'#ffffff',.22),9],[.34,mix(q[4],INK,.3),9]])zug(L.map((e,i)=>[e[0]-e[2]*v,e[1]+e[2]*v*wind]),col,w);for(const v of[-.1,.12])zug(L.slice(2).map(e=>[e[0]+e[2]*v,e[1]+e[2]*v*wind]),mix(q[4],INK,.42),2.4);c.restore()}
  else if(k==='cat'){const s=sin(f.t*3)*(1-wind*.4),u=wind,x1=tx-44-u*22,y1=ty+2,x2=lerp(tx-60+s*10,tx-104,u),y2=lerp(ty-62,ty+4+s*14,u),x3=lerp(tx-30+s*16,tx-146,u),y3=lerp(ty-106,ty-16+s*22,u);const L=[];for(let i=0;i<=8;i++){const v=i/8,m=1-v;L.push([m*m*m*tx+3*m*m*v*x1+3*m*v*v*x2+v*v*v*x3,m*m*m*ty+3*m*m*v*y1+3*m*v*v*y2+v*v*v*y3,25-v*3])}
    umriss(()=>{strang(L);c.fillStyle=D1;c.fill();E(x3,y3,11.5,11.5,q[4])});c.save();strang(L);c.clip();strang(L.map(e=>[e[0]-4,e[1]-4,e[2]]));c.fillStyle=q[1];c.fill();for(const i of[2,4,6]){const a=L[i],b=L[i+1];zug([[a[0]-(b[1]-a[1])*2,a[1]+(b[0]-a[0])*2],[a[0]+(b[1]-a[1])*2,a[1]-(b[0]-a[0])*2]],q[4],10)}E(x3,y3,15,15,q[4]);c.restore()}
  else if(B)umriss(()=>puschel(tx-4,ty+8,q));
  else at(tx+4,ty+8,()=>rute(q),1,1,lerp(.62,.1,wind)+sin(f.t*13)*.2*(1-wind));
  /* ferne Beine, dann Rumpf und Hals in einem Umriss */
  for(const i of[1,3])bein(k,q,p,i,...beine[i],1);
  const pts=RUMPF[k].map(z=>Z(z[0],z[1])),voll=col=>{weich(pts);c.fillStyle=col;c.fill();weich(HP);c.fill()};
  umriss(()=>{for(const i of[0,2])bein(k,q,p,i,...beine[i],0,1);voll(D1)});
  const fleck=(l,col)=>{weich(l.map(e=>Z(...e)));c.fillStyle=col;c.fill()},eck=(l,col)=>{c.beginPath();l.forEach(e=>c.lineTo(...Z(...e)));c.closePath();c.fillStyle=col;c.fill()};
  const brust=()=>eck(B?[[-20,-46],[0,-42],[16,-50],[34,-44],[50,-58],[62,-56],[68,-78],[80,-78],[82,-100],[94,-104],[98,-126],[170,-130],[170,-20],[-30,-20]]:[[-54,-88],[-40,-80],[-28,-88],[-14,-79],[0,-87],[14,-79],[28,-87],[44,-80],[58,-94],[66,-114],[78,-110],[82,-132],[94,-130],[94,-152],[106,-152],[108,-178],[170,-190],[170,-40],[-60,-40]],q[3]);
  c.save();weich(pts);c.clip();at(H?-9:-7,H?-15:-12,()=>voll(q[1]));
  if(H)fleck([[-110,-250],[-80,-252],[-40,-248],[-60,-240],[-96,-240]],mix(q[1],'#ffffff',.22));
  if(k==='cat'){for(const[x,l,b]of[[-68,58,8],[-42,64,8],[-14,60,6],[12,56,5],[36,46,3]]){const[a,d]=Z(x,-170);strich(a,d,1.72,l*.95,14,q[4],b)}brust()}
  if(k==='dog'){eck([[-88,-190],[-84,-150],[-70,-134],[-56,-140],[-42,-126],[-26,-134],[-10,-122],[4,-132],[18,-124],[26,-140],[42,-142],[48,-190]],q[4]);brust()}
  if(B)brust();
  if(H&&p.fur===4)for(const[x,y]of[[-84,-208],[-60,-182],[-98,-176]]){const[a,d]=Z(x,y);at(a,d,()=>D(HEART,'#ff94c4'),.24)}
  if(H&&p.fur===1)for(let i=0;i<16;i++){const[a,d]=Z(-118+seed(i+2)*110,-246+seed(i+30)*86);E(a,d,6+seed(i)*6,5+seed(i)*4,'#cfc4cb')}
  c.restore();
  c.save();weich(HP);c.clip();at(H?-9:-7,H?-15:-12,()=>voll(q[1]));if(!H)brust();c.restore();
  if(H)curve(...Z(74,-214),...Z(58,-186),...Z(74,-160),KL+'55',3.4);
  for(const i of[2,0])bein(k,q,p,i,...beine[i],0);
  if(H){
    const M=u=>[lerp(lerp(pa[0],cr[0],u),lerp(cr[0],W[0],u),u),lerp(lerp(pa[1],cr[1],u),lerp(cr[1],W[1],u),u)],col=q[4],lo=mix(col,INK,.4);
    if(p.braid){umriss(()=>{for(let i=0;i<7;i++){const[a,b]=M(i/6);E(a+4,b+6,20,24,col,.3)}});for(let i=0;i<7;i++){const[a,b]=M(i/6);curve(a-8,b-6,a+10,b+4,a-4,b+22,lo,2.8)}for(let i=0;i<5;i++){const[a,b]=M(i/4.4+.04);at(a-4,b+10,()=>{umriss(()=>{both(()=>D('M2,0 C8,-14 22,-16 22,-6 L22,8 C22,16 8,14 2,0Z',RIBBON[p.braid-1]));E(0,0,6,7,'#fff')})},.78,undefined,.5)}}
    else{const L=[];for(let i=0;i<9;i++){const u=i/8,[a,b]=M(u),e=seed(i+5),w=sin(f.t*(2.2+wind*8)-u*7+(f.gang?.ph||0)*TAU)*(3+wind*8);L.push([a+7,b+5,a+16-wind*34,b+28-wind*22,a+4+e*16-wind*(66+e*30)+w,b+62+e*16-u*12-wind*(56+e*24)-w*.7])}
      umriss(()=>{const l=[];for(let i=0;i<=8;i++){const[a,b]=M(i/8);l.push([a+4,b+3])}zug(l,col,19);for(const e of L)haar(...e,30,col)});
      for(const e of L){const m=(a,b,t)=>lerp(a,b,t);curve(m(e[0],e[2],.3)+5,m(e[1],e[3],.3),e[2]+4,e[3],m(e[2],e[4],.72),m(e[3],e[5],.72),lo,2.6);curve(m(e[0],e[2],.3)-5,m(e[1],e[3],.3),e[2]-7,e[3],m(e[2],e[4],.5)-5,m(e[3],e[5],.5),mix(col,'#ffffff',.22),4)}}
    neck(p,lerp(W[0]+34,th[0],.46),lerp(C[1]-10,th[1],.46),.95,.42);
    (prof?profil:head)(k,p,{...f,turn:f.turn??.7},hx,hy,hs,r,wind);
  }else{
    neck(p,lerp(C[0],hx,.45)-10,lerp(C[1],hy,.46)+2,.74,.1);
    (prof?profil:head)(k,p,{...f,knickfrei:1,ohr:f.gang?-clamp(o.wipp/22,-.5,.5)*.5:0,turn:f.turn??1},hx,hy,hs,r,wind);
  }
  c.restore();
};
function profil(k,p,f,x,y,s,r,wind){at(x,y,()=>{PROF[k](furOf(k,p),f,wind||0);const a=p.head&&accOf('head',p.head);if(a)umriss(()=>at(-8,TOP[k]+4,a.d,.9))},s*(f.baby?1.26:1),undefined,r)}
