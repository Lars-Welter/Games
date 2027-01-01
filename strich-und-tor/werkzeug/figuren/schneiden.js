// Probespieler: Quaternius-Körper, Trikotsatz aus dem Körper geschnitten, Bewegungen vom bisherigen Spieler
(function(){const T=THREE,NB=65;
const V=(x,y,z)=>new T.Vector3(x,y,z);
function lies(mesh){const g=mesh.geometry,a=g.attributes,v=[];for(let i=0;i<a.position.count;i++){const w=new Float32Array(NB);for(let k=0;k<4;k++)w[a.skinIndex.array[i*4+k]]+=a.skinWeight.array[i*4+k]/(a.skinWeight.normalized?255:1);v.push({p:V().fromBufferAttribute(a.position,i),o:V().fromBufferAttribute(a.position,i),n:V().fromBufferAttribute(a.normal,i),u:a.uv?[a.uv.getX(i),a.uv.getY(i)]:[0,0],w})}const t=[],x=g.index.array;for(let i=0;i<x.length;i+=3)t.push([x[i],x[i+1],x[i+2],0]);return{v,t}}
const mix=(a,b,s)=>{const w=new Float32Array(NB);for(let i=0;i<NB;i++)w[i]=a.w[i]*(1-s)+b.w[i]*s;return{p:a.p.clone().lerp(b.p,s),o:a.o.clone().lerp(b.o,s),n:a.n.clone().lerp(b.n,s).normalize(),u:[a.u[0]*(1-s)+b.u[0]*s,a.u[1]*(1-s)+b.u[1]*s],w}};
function weld(m){const M=new Map(),v=[],id=m.v.map(q=>{const k=q.p.toArray().map(n=>Math.round(n*2e4)).join();if(!M.has(k)){M.set(k,v.length);v.push(q)}return M.get(k)});return{v,t:m.t.map(t=>[id[t[0]],id[t[1]],id[t[2]],t[3]]).filter(t=>t[0]!==t[1]&&t[1]!==t[2]&&t[0]!==t[2])}}
// Schnitt entlang f=0. tag: Seite f<0 bekommt diese Farbe; ohne tag fällt sie weg
function cut(m,f,tag,only){const v=m.v.slice(),d=v.map(q=>{const e=f(q.p,q.o);return Math.abs(e)<1e-6?1e-6:e}),t=[],E=new Map();
 const mid=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(!E.has(k)){const [i,j]=a<b?[a,b]:[b,a];E.set(k,v.length);v.push(mix(v[i],v[j],d[i]/(d[i]-d[j])))}return E.get(k)};
 for(const q of m.t){if(only!==undefined&&q[3]!==only){t.push(q);continue}const s=q.slice(0,3).map(i=>d[i]>0),n=s.filter(Boolean).length,neg=(a)=>{if(tag!==undefined)t.push([...a,tag==='='?q[3]:tag])},pos=(a)=>t.push([...a,q[3]]);
  if(n===3)pos(q.slice(0,3));else if(n===0)neg(q.slice(0,3));else{const o=s.findIndex(x=>x===(n===1)),a=q[o],b=q[(o+1)%3],c=q[(o+2)%3],ab=mid(a,b),ac=mid(a,c);const A=[a,ab,ac],B=[[ab,b,c],[ab,c,ac]];if(n===1){pos(A);B.forEach(neg)}else{neg(A);B.forEach(pos)}}}
 return tidy({v,t})}
const split=(m,f)=>cut(m,f,'=');
const farbe=(m,f)=>{m.t.forEach(t=>{const c=V(0,0,0),o=V(0,0,0);for(let k=0;k<3;k++){c.addScaledVector(m.v[t[k]].p,1/3);o.addScaledVector(m.v[t[k]].o,1/3)}const x=f(c,o);if(x!==undefined)t[3]=x});return m};
// Offenen unteren Rand als hängenden Stoff verlängern
function haenge(m,y0,y1,ringe,f){const E=new Map();for(const t of m.t)for(let k=0;k<3;k++)E.set(t[k]+'_'+t[(k+1)%3],t[3]);const low=i=>m.v[i].p.y<y0+.004,id=new Map(),neu=i=>{if(!id.has(i)){const a=[i];for(let j=1;j<=ringe;j++){const v=m.v[i],w=j/ringe,p=v.p.clone();p.y=y0+(y1-y0)*w;const q={...v,p,o:p.clone(),w:v.w.slice()};f(q,w);q.o.copy(q.p);a.push(m.v.length);m.v.push(q)}id.set(i,a)}return id.get(i)};
 for(const [e,tag] of [...E]){const[a,b]=e.split('_').map(Number);if(E.has(b+'_'+a)||!low(a)||!low(b))continue;const A=neu(a),B=neu(b);for(let j=0;j<ringe;j++)m.t.push([B[j],A[j],A[j+1],tag],[B[j],A[j+1],B[j+1],tag])}return m}
function tidy(m){const id=new Map(),v=[];const t=m.t.map(q=>[...q.slice(0,3).map(i=>{if(!id.has(i)){id.set(i,v.length);v.push(m.v[i])}return id.get(i)}),q[3]]);return{v,t}}
function nachbarn(m){const N=m.v.map(()=>new Set()),E=new Map();for(const t of m.t)for(let k=0;k<3;k++){const a=t[k],b=t[(k+1)%3];N[a].add(b);N[b].add(a);const e=Math.min(a,b)+'_'+Math.max(a,b);E.set(e,(E.get(e)||0)+1)}const R=m.v.map(()=>[]);for(const [e,n] of E)if(n===1){const[a,b]=e.split('_').map(Number);R[a].push(b);R[b].push(a)}return{N:N.map(s=>[...s]),R}}
function normalen(m){const n=m.v.map(()=>V(0,0,0)),a=V(),b=V();for(const t of m.t){const[A,B,C]=t.map(i=>m.v[i]&&m.v[i].p);a.subVectors(B,A);b.subVectors(C,A);a.cross(b);for(let k=0;k<3;k++)n[t[k]].add(a)}n.forEach(q=>q.normalize());return n}
function glatt(m,K,n,lam=.5,rand=true){for(let i=0;i<n;i++){const q=m.v.map((v,j)=>{const L=K.R[j].length?(rand?K.R[j]:[]):K.N[j];if(!L.length)return v.p;const c=V(0,0,0);L.forEach(k=>c.add(m.v[k].p));return v.p.clone().lerp(c.multiplyScalar(1/L.length),lam)});m.v.forEach((v,j)=>v.p=q[j])}}
const kopie=m=>({v:m.v.map(q=>({...q,p:q.p.clone()})),t:m.t});
// Hülle: glätten und überall mindestens "ab" vor der Haut bleiben
function huelle(m,ab,n,r=3){m=kopie(weld(m));const K=nachbarn(m),O=m.v.map(q=>q.p.clone()),ON=normalen(m);glatt(m,K,n);for(let i=0;i<r;i++){m.v.forEach((v,j)=>{const a=typeof ab==='function'?ab(O[j]):ab,d=v.p.clone().sub(O[j]).dot(ON[j]);if(d<a)v.p.addScaledVector(ON[j],a-d)});if(i<r-1)glatt(m,K,2)}m.K=K;return m}
function geo(m,{colors,uv}){const g=new T.BufferGeometry(),n=m.normals||normalen(m),P=[],N=[],U=[],C=[],J=[],W=[],I=[],M=new Map();
 for(const t of m.t){const q=t.slice(0,3),u=uv?q.map(i=>uv(m.v[i].p,m.v[i])):q.map(i=>m.v[i].u);if(uv==null||!uv.wrap);else if(Math.max(...u.map(x=>x[0]))-Math.min(...u.map(x=>x[0]))>.5)u.forEach(x=>{if(x[0]<.5)x[0]+=1});
  q.forEach((i,k)=>{const key=i+'_'+t[3]+'_'+Math.round(u[k][0]*1e4)+'_'+Math.round(u[k][1]*1e4);if(!M.has(key)){M.set(key,P.length/3);const v=m.v[i];P.push(...v.p.toArray());N.push(...n[i].toArray());U.push(...u[k]);if(colors)C.push(...new T.Color(colors[t[3]]).toArray());const o=[...v.w].map((x,a)=>[x,a]).sort((a,b)=>b[0]-a[0]).slice(0,4),s=o.reduce((a,x)=>a+x[0],0);o.forEach(x=>{W.push(x[0]/s);J.push(x[1])})}I.push(M.get(key))})}
 const A=(a,k)=>new T.Float32BufferAttribute(a,k);g.setAttribute('position',A(P,3));g.setAttribute('normal',A(N,3));g.setAttribute('uv',A(U,2));if(colors)g.setAttribute('color',A(C,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(J,4));g.setAttribute('skinWeight',A(W,4));g.setIndex(I);return g}

// Ausrundung: weicher Übergang 1 bei d=0 bis 0 bei d=1
const weich=d=>d>=1?0:(1-d*d)**2;
// Gesicht freundlicher: Augen größer, Mundwinkel hoch, Kiefer weicher. Wirkt gleich auf Haut, Augen, Wimpern und Brauen
function gesicht(p,M){const s=Math.sign(p.x)||1,ax=Math.abs(p.x),F=M.face;if(p.y<F.y-.14||p.z<-.03&&p.y<F.y+.1&&0)return;
 const f=weich(Math.hypot(ax-F.ex,(p.y-F.ey)*1.05)/.044)*(p.z>0.01?1:0),k=1+.2*f;p.x=s*(F.ex+(ax-F.ex)*k);p.y=F.ey+(p.y-F.ey)*(1+.28*f);
 if(p.z>.02){const g=weich(Math.hypot((ax-.024)/.03,(p.y-F.my)/.02));p.y+=.0085*g;p.x+=s*.003*g;p.z-=.002*g}
 const t=Math.max(0,Math.min(1,(F.ey-.02-p.y)/.07));if(p.y>F.my-.06){p.x*=1-.07*t;}}
function braue(p,M){const F=M.face,ax=Math.abs(p.x);const u=Math.min(1,Math.max(0,(ax-.008)/.05)),mid=F.by+(.5-u)*-.016*0;p.y=F.by+.0045+(p.y-(F.by-.011+u*.019))*1.08-.002*(u-.42)**2*4+.0005;p.z+=.0015}
// Kurze Hose: ein Schlauch um die Hüfte, der sich erst weit unten in zwei Beine teilt
function short(M,BN,B){const v=[],t=[],N=32,H=N/2,K=5,I=n=>BN.indexOf(n),pe=I('pelvis'),th=[I('thigh_l'),I('thigh_r')],top=M.hipY-.01,bot=M.knee+.085,cr=bot+.135,ss=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const add=(x,y,z,seite,f)=>{const w=new Float32Array(NB),g=ss((M.hipY-.0-y)/.17);let l=ss(.5+x/.13);if(seite)l=l*(1-f)+(seite>0?1:0)*f;w[pe]=1-g;w[th[0]]=g*l;w[th[1]]=g*(1-l);const p=V(x,y,z);v.push({p,o:p.clone(),n:V(0,1,0),u:[0,0],w});return v.length-1};
 // Hüfte: Ringe von oben bis zum Schritt, Punkt 0 vorn in der Mitte, dann über die linke Seite nach hinten
 const R=[],J=7;for(let j=0;j<=J;j++){const q=j/J,y=top+(cr-top)*q,a=M.hipW+.018*ss((q-.38)/.62),b=[M.hipV+.016*q,M.hipB+.012*q],ring=[];for(let k=0;k<N;k++){const w=k/N*2*Math.PI,c=Math.cos(w),x=Math.sign(Math.sin(w))*Math.abs(Math.sin(w))**.9*a,z=Math.sign(c)*Math.abs(c)**.8*(c>0?b[0]:b[1]);ring.push(add(x,y,-.008+z*(1-.3*q*q*Math.exp(-((x/.045)**2)))))}R.push(ring);if(j)for(let k=0;k<N;k++){const A=R[j-1][k],B=R[j-1][(k+1)%N],C=ring[k],D=ring[(k+1)%N];t.push([A,C,B,0],[B,C,D,0])}}
 // Steg zwischen den Beinen
 const L=R[J],f0=v[L[0]].p,b0=v[L[H]].p,steg=[];for(let i=1;i<=K;i++){const q=i/(K+1);steg.push(add(0,cr+.018*Math.sin(q*Math.PI),f0.z+(b0.z-f0.z)*q))}
 for(const s of [1,-1]){let ring=[];for(let k=0;k<=H;k++)ring.push(L[(s>0?k:N-k)%N]);ring=ring.concat(steg.slice().reverse());const S=ring.map(i=>v[i].p.clone()),n=ring.length;
  const cx=s*(M.legX+.007),cz=-.014,rx=M.bein,rz=M.bein+.007;
  for(let j=1;j<=5;j++){const q=j/5,y=cr+(bot-cr)*q,e=q*.75+.25*ss(q),nr=S.map(p=>{const a=Math.atan2(p.x-cx,p.z-cz);let x=cx+Math.sin(a)*rx,z=cz+Math.cos(a)*rz;x=p.x+(x-p.x)*e;z=p.z+(z-p.z)*e;if(x*s<.0035*q)x=s*.0035*q;return add(x,p.y+(y-p.y)*Math.min(1,q*1.0+(p.y>cr?0:0)),z,s,Math.min(1,q*1.6))});
   for(let k=0;k<n;k++){const A=ring[k],B=ring[(k+1)%n],C=nr[k],D=nr[(k+1)%n];if(s>0)t.push([A,C,B,0],[B,C,D,0]);else t.push([A,B,C,0],[B,D,C,0])}ring=nr}}
 const m={v,t};m.K=nachbarn(m);glatt(m,m.K,1,.4);return m}
// Schuh: Form aus Querschnitten, Sohle und Streifen als eigene Farben
function schuh(M,BN){const v=[],t=[],L=[[-.128,.004,.03,.07],[-.122,.02,.018,.085],[-.108,.031,.004,.105],[-.085,.036,0,.12],[-.055,.038,0,.122],[-.03,.039,0,.116],[0,.0405,0,.098],[.03,.0435,0,.081],[.06,.047,0,.067],[.09,.0485,.001,.056],[.115,.046,.004,.048],[.135,.039,.008,.041],[.15,.027,.013,.035],[.157,.006,.02,.029]],n=14;
 for(const s of [-1,1]){const b=v.length,f=BN.indexOf('foot_'+(s>0?'l':'r')),ball=BN.indexOf('ball_'+(s>0?'l':'r'));
  L.forEach(([z,w,lo,hi])=>{for(let k=0;k<n;k++){const a=k/n*2*Math.PI,c=Math.cos(a),q=Math.sin(a),e=q<0?.35:.8,x=Math.sign(c)*Math.abs(c)**.75*w*(q>0?1-.18*q:1),y=(lo+hi)/2+Math.sign(q)*Math.abs(q)**e*(hi-lo)/2,W=new Float32Array(NB),h=Math.max(0,Math.min(1,(z-.035)/.05));W[f]=1-h;W[ball]=h;const p=V(s*(M.legX+.006+(z>0?z*.06:0))+x,y-.006,z+M.footZ);v.push({p,o:p.clone(),n:V(0,1,0),u:[0,0],w:W})}});
  for(let i=0;i<L.length-1;i++)for(let k=0;k<n;k++){const a=b+i*n+k,c=b+i*n+(k+1)%n,d=a+n,e=c+n;t.push([a,c,d,0],[c,e,d,0])}
  for(const [i,r] of [[0,1],[L.length-1,0]]){const c=v.length,q=V(0,0,0);for(let k=0;k<n;k++)q.addScaledVector(v[b+i*n+k].p,1/n);v.push({...v[b+i*n],p:q,o:q.clone()});for(let k=0;k<n;k++){const a=b+i*n+k,d=b+i*n+(k+1)%n;t.push(r?[c,d,a,0]:[c,a,d,0])}}}
 let m={v,t};const fz=M.footZ,X=p=>Math.abs(p.x)-M.legX-.006;const so=p=>p.y-.011-.07*Math.max(0,p.z-fz-.1);m=split(m,so);const se=[.011,.027,.043,.059],st=[.018,.042],sf=p=>p.z-fz-(.055-p.y)*.5;
 for(const z of se)for(const d of [-.0035,.0035])m=split(m,p=>p.z-fz-z-d);for(const d of [-.02,.02])m=split(m,p=>X(p)-d);for(const q of st)for(const d of [-.0055,.0055])m=split(m,p=>sf(p)-q-d);m=split(m,p=>p.y-.056);
 farbe(m,p=>so(p)<0||p.y>.05&&Math.abs(X(p))<.02&&se.some(z=>Math.abs(p.z-fz-z)<.0035)||p.y<.056&&Math.abs(X(p))>.02&&st.some(q=>Math.abs(sf(p)-q)<.0055)?1:0);// Stollen: kleine Kegelstümpfe unter Ballen und Ferse
 for(const sd of [-1,1]){const f=BN.indexOf('foot_'+(sd>0?'l':'r')),ba=BN.indexOf('ball_'+(sd>0?'l':'r'));for(const [x,z] of [[-.026,.045],[.028,.045],[-.03,.085],[.031,.085],[0,.122],[-.02,-.04],[.02,-.04],[-.02,-.095],[.02,-.095]]){const c=m.v.length,W=new Float32Array(NB);W[z>.06?ba:f]=1;
  for(const [r,y] of [[.0095,.004],[.0065,-.022]])for(let k=0;k<7;k++){const a=k/7*2*Math.PI,p=V(sd*(M.legX+.006+(z>0?z*.06:0))+x+Math.cos(a)*r,y,z+fz+Math.sin(a)*r);m.v.push({p,o:p.clone(),n:V(0,-1,0),u:[0,0],w:W})}
  const e=m.v.length,p=V(sd*(M.legX+.006+(z>0?z*.06:0))+x,-.022,z+fz);m.v.push({p,o:p.clone(),n:V(0,-1,0),u:[0,0],w:W});for(let k=0;k<7;k++){const a=c+k,b=c+(k+1)%7;m.t.push([a,b,a+7,1],[b,b+7,a+7,1],[a+7,b+7,e,1])}}}
 return m}
// Umfang des Arms an der Stelle |x|=X0
function umfang(B,s,X0){let y0=9,y1=-9,z0=9,z1=-9;for(const t of B.t)for(let k=0;k<3;k++){const a=B.v[t[k]].p,b=B.v[t[(k+1)%3]].p,p=a.x*s-X0,q=b.x*s-X0;if(p*q>0||p===q||a.x*s<.1)continue;const u=p/(p-q),y=a.y+(b.y-a.y)*u,z=a.z+(b.z-a.z)*u;y0=Math.min(y0,y);y1=Math.max(y1,y);z0=Math.min(z0,z);z1=Math.max(z1,z)}return{y:(y0+y1)/2,z:(z0+z1)/2,ry:(y1-y0)/2,rz:(z1-z0)/2}}
function torwart(M,B){const v=[],t=[],n=14,x0=M.armX+.05,x1=M.wrist+.012,J=12;
 for(const s of [-1,1]){const b=v.length;for(let j=0;j<=J;j++){const q=j/J,x=x0+(x1-x0)*q,u=umfang(B,s,x),e=Math.min(1,q*2.2),f=.008+.006*(1-q),ry=(M.sleeve+.004)*(1-e)+(u.ry+f)*e,rz=(M.sleeve+.004)*(1-e)+(u.rz+f)*e,cy=M.armY*(1-e)+u.y*e,cz=M.armZ*(1-e)+u.z*e;
   for(let k=0;k<n;k++){const a=k/n*2*Math.PI,p=V(s*x,cy+Math.cos(a)*ry,cz+Math.sin(a)*rz);const near=B.v.map(w=>[w.p.distanceToSquared(p),w]).sort((a,b)=>a[0]-b[0]).slice(0,4),W=new Float32Array(NB);for(const [,w] of near)for(let i=0;i<NB;i++)W[i]+=w.w[i]/4;v.push({p,o:p.clone(),n:V(0,1,0),u:[0,0],w:W})}}
  for(let j=0;j<J;j++)for(let k=0;k<n;k++){const A=b+j*n+k,C=b+j*n+(k+1)%n,D=A+n,E=C+n;if(s>0)t.push([A,C,D,0],[C,E,D,0]);else t.push([A,D,C,0],[C,D,E,0])}}
 const arm={v,t};let h=weld(cut(B,p=>Math.abs(p.x)-M.wrist+.022));const nn=normalen(h);h.v=h.v.map((q,i)=>{const e=Math.max(0,Math.min(1,(M.wrist+.035-Math.abs(q.p.x))/.03));return{...q,p:q.p.clone().addScaledVector(nn[i],.0052+.0085*e)}});h=split(h,p=>Math.abs(p.x)-M.wrist-.03);farbe(h,p=>Math.abs(p.x)<M.wrist+.03?1:0);return{arm,hand:h}}
window.NEU={torwart,lies,split,farbe,weld,cut,huelle,geo,glatt,normalen,kopie,gesicht,braue,nachbarn};
NEU.teile=function(B,M,BN){const X=p=>Math.abs(p.x),o={},A=M.armY,Az=M.armZ;
 // Ausschnitt: >0 heißt Stoff
 const hals=p=>p.y>M.neckY+(p.z<.03?.085:.045)?-1:Math.max(Math.hypot(p.x*.92,p.z-M.neckZ)-.073-(M.neckY-p.y)*-.25,M.neckY-.085-p.y);
 const kopf=cut(cut(B,p=>.03-hals(p)),p=>.3-X(p));o.haut=[cut(B,p=>X(p)-.31),kopf,cut(cut(cut(B,p=>M.knee+.125-p.y),p=>p.y-M.knee+.11),p=>.3-X(p))];
 kopf.v.forEach(v=>gesicht(v.p,M));
 // Haut unter dem Kragen nach innen ziehen, damit sie nicht durch den Stoff schaut
 for(const m of [o.haut[0],kopf])m.v.forEach(v=>{const p=v.p,e=Math.max(0,Math.min(1,(hals(p)+.002)/.014));if(!e||X(p)>.3)return;p.y-=.016*e;p.x*=1-.07*e;p.z=M.neckZ+(p.z-M.neckZ)*(1-.1*e)});
 o.haut[0].v.forEach(v=>{const p=v.p,k=.9;if(X(p)<M.wrist){p.y=A+(p.y-A)*k;p.z=Az+(p.z-Az)*k}});
 // Hose
 let h=short(M,BN,B);h=split(h,p=>p.y-M.knee-.099);h=split(h,p=>p.z-.008);h=split(h,p=>p.z+.028);farbe(h,p=>p.y<M.knee+.099||Math.abs(p.z+.01)<.018&&X(p)>.1?1:0);o.hose=h;
 // Trikot: erst formen, dann gerade abschneiden und einfärben
 let s=weld(cut(cut(cut(B,p=>hals(p)+.035),p=>p.y-M.hipY+.13),p=>.40-X(p)));
 const prof=new Float32Array(48);B.v.forEach(({p})=>{if(p.y>M.chest-.04&&p.y<M.chest+.05&&X(p)<M.armX+.03){const a=Math.atan2(p.x,p.z+.01),k=Math.floor((a/(2*Math.PI)+.5)*48)%48;prof[k]=Math.max(prof[k],Math.hypot(p.x,p.z+.01))}});for(let i=0;i<48;i++)if(!prof[i])prof[i]=(prof[(i+47)%48]||prof[(i+1)%48]);for(let i=0;i<6;i++)for(let k=0;k<48;k++)prof[k]=(prof[(k+47)%48]+prof[k]+prof[(k+1)%48])/3;
 s=huelle(s,p=>.009,12);const ax=M.armX+.02;
 s.v.forEach(v=>{const p=v.p;if(X(p)<ax+.03&&p.y<M.chest){const a=Math.atan2(p.x,p.z+.01),f=(a/(2*Math.PI)+.5)*48-.5,i=Math.floor(f),h=f-i,R=prof[(i+48)%48]*(1-h)+prof[(i+1)%48]*h,t=(M.chest-p.y)/.4,r=Math.hypot(p.x,p.z+.01),want=R*(1-.11*t)+.014;if(r<want){const k=1+(want/r-1)*Math.min(1,t*3.5);p.x*=k;p.z=(p.z+.01)*k-.01}}
  if(X(p)>ax){const t=Math.min(1,(X(p)-ax)/.16),dy=p.y-A,dz=p.z-Az,r=Math.hypot(dy,dz),w=M.sleeve+.012*t,k=1+(Math.max(w/r,1)-1)*t;p.y=A+dy*k;p.z=Az+dz*k}});
 glatt(s,s.K,4,.5);{const y0=M.hipY+.015,I=n=>BN.indexOf(n);s=weld(cut(s,p=>p.y-y0));const th=[I('thigh_l'),I('thigh_r')],pe=I('pelvis');
  const hr=new Float32Array(48);o.hose.v.forEach(({p})=>{if(p.y>M.hipY-.15){const k=Math.floor((Math.atan2(p.x,p.z+.01)/(2*Math.PI)+.5)*48)%48;hr[k]=Math.max(hr[k],Math.hypot(p.x,p.z+.01))}});for(let k=0;k<48;k++)if(!hr[k])hr[k]=Math.max(hr[(k+47)%48],hr[(k+1)%48]);const h2=hr.map((x,k)=>Math.max(x,(hr[(k+47)%48]+hr[(k+1)%48])/2));
  const hR=(p)=>{const f=(Math.atan2(p.x,p.z+.01)/(2*Math.PI)+.5)*48-.5,i=Math.floor(f);return h3[(i+48)%48]*(1-f+i)+h3[(i+1)%48]*(f-i)+.010};let h3=h2;for(let n=0;n<5;n++)h3=h3.map((x,k)=>(h3[(k+47)%48]+x+h3[(k+1)%48])/3);h3=h3.map((x,k)=>Math.max(x,h2[k]-.004));
  s.v.forEach(({p})=>{const c=M.chest-.02;if(p.y<c&&X(p)<M.armX+.05){const t=(c-p.y)/(c-y0),w=t*t*(3-2*t),r0=Math.hypot(p.x,p.z+.01),R=Math.max(r0,hR(p)*.985),k=1+(R/r0-1)*w;p.x*=k;p.z=(p.z+.01)*k-.01}});
  {const br=M.brust;s.v.forEach(({p})=>{if(p.y<M.chest+.06&&X(p)<M.armX+.04){const q=Math.min(1,(M.chest+.06-p.y)/.1),ziel=br-(br-M.saum)*Math.min(1,Math.max(0,(M.chest-p.y)/(M.chest-y0))),e=Math.min(1,Math.abs(p.z+.01)/.11),soll=ziel*Math.sqrt(1-e*e);if(X(p)<soll&&e<.75&&X(p)>ziel*.45)p.x+=(Math.sign(p.x)*soll-p.x)*q*.85;else if(X(p)>ziel)p.x+=(Math.sign(p.x)*ziel-p.x)*q*.85}})}
  {const zb=Math.max(...s.v.filter(v=>X(v.p)<.05&&Math.abs(v.p.y-M.chest)<.05).map(v=>v.p.z)),zu=hR(V(0,0,1))-.01;s.v.forEach(({p})=>{if(p.y<M.chest&&p.z>0&&X(p)<M.armX){const q=(M.chest-p.y)/(M.chest-y0),e=Math.sqrt(Math.max(0,1-(p.x/(M.armX+.02))**2)),z=(zb+(zu-zb)*q)*e;if(p.z>z)p.z+=(z-p.z)*.9*Math.min(1,q*4)}});{const alt=s.v.map(v=>v.p.clone());glatt(s,s.K=nachbarn(s),2,.4);s.v.forEach((v,i)=>{const q=Math.max(0,Math.min(1,(M.chest+.03-alt[i].y)/.06));v.p.copy(alt[i].lerp(v.p,q))})}}
  haenge(s,y0,M.hipY-.105,5,(q,w)=>{const p=q.p,r0=Math.hypot(p.x,p.z+.01),k=Math.max(1,1+(hR(p)*(1+.03*w)/r0-1));p.x*=k;p.z=(p.z+.01)*k-.01;let b=null,bd=9;for(const v of o.hose.v){const d=v.p.distanceToSquared(p);if(d<bd){bd=d;b=v}}const g=Math.min(1,w*1.4),W0=q.w.slice();for(let i=0;i<NB;i++)q.w[i]=W0[i]*(1-g)+b.w[i]*g;})}
 s=cut(s,p=>ax+.165-X(p));s=cut(s,p=>hals(p)+.001);const naht=q=>Math.max(M.armX+.004-X(q)-(A-q.y)*M.naht,A-M.achsel-q.y);s=split(s,q=>M.armX+.004-X(q)-(A-q.y)*M.naht);s=split(s,q=>X(q)<M.armX-.07?1:A-M.achsel-q.y);s=split(s,p=>ax+.153-X(p));s=split(s,p=>ax+.035-X(p));s=split(s,p=>hals(p)-.014);s=split(s,(p,q)=>q.z-M.neckZ+.004);s=split(s,(p,q)=>q.z-M.neckZ+.013);s=split(s,(p,q)=>q.z-M.neckZ-.005);
 farbe(s,(p,q)=>hals(p)<.014?3:p.y>A&&naht(p)>0&&Math.abs(q.z-M.neckZ+.004)<.009?3:naht(p)<0?(X(p)>ax+.153?2:X(p)>ax+.035?5:1):q.z>M.neckZ-.004?0:4);
 const st=.02,y9=M.hipY-.12,n9=Math.ceil((M.chest+.02-y9)/st),hw=new Float32Array(n9+1);for(const t of s.t){if(t[3]!==0&&t[3]!==4)continue;for(let k=0;k<3;k++){const a=s.v[t[k]].p,b=s.v[t[(k+1)%3]].p,lo=Math.min(a.y,b.y),hi=Math.max(a.y,b.y);for(let i=Math.max(0,Math.ceil((lo-y9)/st));i<=n9&&y9+i*st<=hi;i++){const q=(y9+i*st-a.y)/((b.y-a.y)||1);hw[i]=Math.max(hw[i],Math.abs(a.x+(b.x-a.x)*q))}}}
 for(let i=1;i<=n9;i++)if(!hw[i])hw[i]=hw[i-1];for(let i=n9-1;i>=0;i--)if(!hw[i])hw[i]=hw[i+1];for(let n=0;n<4;n++)for(let i=1;i<n9;i++)hw[i]=(hw[i-1]+2*hw[i]+hw[i+1])/4;
 o.hw=y=>{const f=Math.max(0,Math.min(n9-.001,(y-y9)/st)),i=Math.floor(f);return hw[i]*(1-f+i)+hw[i+1]*(f-i)};o.trikot=s;

 let k=weld(cut(cut(cut(B,p=>M.knee-.02-p.y),p=>p.y-.06),p=>.3-X(p)));k=huelle(k,p=>p.y>M.knee-.085?.0095:.006,6);k=cut(k,p=>M.knee-.045-p.y);for(const y of [.077,.088,.099])k=split(k,p=>M.knee-y-p.y);farbe(k,p=>{const d=M.knee-p.y;return d<.077||d>.088&&d<.099?1:0});o.stutzen=k;
 o.schuh=schuh(M,BN);return o};
NEU.MASSE={Male:{naht:.28,hipW:.146,bein:.082,achsel:.085,brust:.186,saum:.168,hipV:.096,hipB:.110,armY:1.425,armZ:-.062,armX:.184,wrist:.70,sleeve:.066,hipY:.965,knee:.499,legX:.082,footZ:-.003,chest:1.30,thigh:.1,neckY:1.50,neckZ:-.012,face:{y:1.66,ex:.031,ey:1.685,my:1.609,by:1.702,ez:.065,lid:[.0085,.0095]}},
 Female:{naht:-.34,hipW:.137,bein:.079,achsel:.07,brust:.158,saum:.152,hipV:.080,hipB:.112,armY:1.40,armZ:-.09,armX:.131,wrist:.55,sleeve:.056,hipY:.985,knee:.53,legX:.082,footZ:-.022,chest:1.27,thigh:.098,neckY:1.455,neckZ:-.045,face:{aus:.015,y:1.59,ex:.031,ey:1.611,my:1.535,by:1.63,ez:.017,lid:[.0085,.0095]}}};
})();
