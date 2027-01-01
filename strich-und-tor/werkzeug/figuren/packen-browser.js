// Läuft im Browser: schneidet den Trikotsatz zu und liefert die Netze als einfache Zahlenlisten
window.FIGUR=async(b64,art,bild,haarbild)=>{const T=THREE,g=await new Promise((ok,no)=>new GLTFLoader().parse(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer,'',ok,no));g.scene.updateMatrixWorld(true);const M={};g.scene.traverse(o=>{if(o.isMesh)M[o.name.slice(2)]=o});const MA=NEU.MASSE[art],src=M.Human_Body.skeleton,BN=src.bones.map(b=>b.name);
 const lade=u=>new Promise(ok=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const d=x.getImageData(0,0,i.width,i.height);ok((u,v)=>{const px=Math.min(i.width-1,Math.max(0,Math.floor(((u%1)+1)%1*i.width))),py=Math.min(i.height-1,Math.max(0,Math.floor(((v%1)+1)%1*i.height))),o=(py*i.width+px)*4;return[d.data[o],d.data[o+1],d.data[o+2]]})};i.src=u});
 const haut=await lade(bild),haar=await lade(haarbild),lin=c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4},v3=new T.Vector3();
 for(const n in M)if(/Eye/.test(n)){const a=M[n].geometry.attributes.position;for(let i=0;i<a.count;i++){v3.fromBufferAttribute(a,i);if(n==='Eyebrows')NEU.braue(v3,MA);NEU.gesicht(v3,MA);a.setXYZ(i,v3.x,v3.y,v3.z)}}
 const B=NEU.lies(M.Human_Body),P=NEU.teile(B,MA,BN),{geo,normalen}=NEU,teil=(m,t)=>({v:m.v,t:m.t.filter(x=>t.includes(x[3])),normals:m.N||(m.N=normalen(m))});
 const roh=(g,x={})=>{const a=g.attributes,W=[],c=a.position.count;for(let i=0;i<c*4;i++)W.push(a.skinWeight.array[i]/(a.skinWeight.normalized?255:1));return{p:[...a.position.array],n:[...a.normal.array],u:a.uv?[...a.uv.array]:null,J:[...a.skinIndex.array],W,I:[...g.index.array],...x}};
 P.haut.forEach(m=>{m.normals=m.v.map(v=>v.n)});
 // Hautton je Punkt im Verhältnis zum mittleren Hautton
 const mitte=(art==='Male'?[196,138,104]:[198,140,107]).map(lin);
 const ton=g=>{const u=g.attributes.uv,o=[];for(let i=0;i<u.count;i++){const s=[0,0,0];let n=0;for(const [dx,dy] of [[0,0],[3,0],[-3,0],[0,3],[0,-3]]){const c=haut(u.getX(i)+dx/2048,u.getY(i)+dy/2048);if(c[2]<60&&c[0]<130)continue;for(let k=0;k<3;k++)s[k]+=lin(c[k]);n++}for(let k=0;k<3;k++)o.push(n?s[k]/n/mitte[k]:1)}return o};
 const hg=P.haut.map(m=>{const g=geo(m,{});return roh(g,{c:ton(g)})});
 const uvM=b=>p=>{const e=Math.min(.985,Math.abs(p.x)/P.hw(p.y)),f=.25*(.45*e+.55*Math.asin(e)/(Math.PI/2))*Math.sign(p.x);return[b?1-f:.5+f,Math.min(1,Math.max(0,(p.y-MA.hipY+.11)/(MA.neckY+.02-MA.hipY+.11)))]};
 const f=(m,map)=>Object.keys(map).map(Number).map(k=>roh(geo(teil(m,[k]),{}),{f:map[k]}));
 const tw=NEU.torwart(MA,B);
 const out={haut:{arme:hg[0],kopf:hg[1],beine:hg[2]},trikot:[roh(geo(teil(P.trikot,[0]),{uv:uvM(0)})),roh(geo(teil(P.trikot,[4]),{uv:uvM(1)}))],stoff:[...f(P.trikot,{1:0,3:1}),...f(P.hose,{0:2,1:3}),...f(P.stutzen,{0:4,1:5}),...f(P.schuh,{0:6,1:7})],kurz:f(P.trikot,{5:0,2:1}),lang:[...f(tw.arm,{0:0}),...f(tw.hand,{0:8,1:9})],augen:roh(M.Eyes.geometry),brauen:roh(M.Eyebrows.geometry),wimpern:roh(M.Eyelashes.geometry)};
 // Schädel: Halbmesser vom Kopfmittelpunkt in alle Richtungen
 const F=MA.face,C=[0,F.ey,art==='Male'?.003:-.041],hb=BN.indexOf('Head'),kv=B.v.filter(v=>v.w[hb]>.3),ray=new T.Raycaster(),km=new T.Mesh(M.Human_Body.geometry.clone(),new T.MeshBasicMaterial({side:T.DoubleSide}));{const a=km.geometry.attributes.position;for(let i=0;i<a.count;i++){v3.fromBufferAttribute(a,i);NEU.gesicht(v3,MA);a.setXYZ(i,v3.x,v3.y,v3.z)}}
 const top=Math.max(...kv.map(v=>v.p.y)),hinten=Math.min(...kv.map(v=>v.p.z)),S=[.0785/.19,(top-C[1])/.2033,(C[2]-hinten)/.2128],nu=48,nv=32,schaedel=[];
 for(let j=0;j<=nv;j++)for(let i=0;i<nu;i++){const e=(j/nv-.5)*Math.PI,a=i/nu*2*Math.PI,d=new T.Vector3(Math.sin(a)*Math.cos(e)*S[0],Math.sin(e)*S[1],Math.cos(a)*Math.cos(e)*S[2]),l=d.length();d.normalize();ray.set(new T.Vector3(...C),d);const h=ray.intersectObject(km).map(x=>x.distance).filter(x=>x<.2);schaedel.push((h.length?Math.max(...h):.1)/l)}
 // Ohren glätten: Die Haare sollen dem Schädel folgen, nicht der Ohrmuschel
 {const A=i=>i/nu*360;for(let j=0;j<=nv;j++){const el=(j/nv-.5)*180;if(el<-42||el>24)continue;for(const sd of [0,1]){const ix=[];for(let i=0;i<nu;i++){const a=sd?360-A(i):A(i);if(a>=66&&a<=121)ix.push([a,i])}ix.sort((p,q)=>p[0]-q[0]);const a=ix[0],b=ix[ix.length-1],ra=schaedel[j*nu+a[1]],rb=schaedel[j*nu+b[1]];for(const [w,i] of ix)schaedel[j*nu+i]=Math.min(schaedel[j*nu+i],ra+(rb-ra)*(w-a[0])/(b[0]-a[0])+.006)}}}
 // Gebaute Frisur aus dem Paket, in Kopfmaßen
 const hk=Object.keys(M).find(x=>/^Hair/.test(x)),ha=M[hk].geometry,hp=[],hn=[],hs=[];for(let i=0;i<ha.attributes.position.count;i++){v3.fromBufferAttribute(ha.attributes.position,i);hp.push((v3.x-C[0])/S[0],(v3.y-C[1])/S[1],(v3.z-C[2])/S[2]);v3.fromBufferAttribute(ha.attributes.normal,i);v3.set(v3.x*S[0],v3.y*S[1],v3.z*S[2]).normalize();hn.push(v3.x,v3.y,v3.z);const c=haar(ha.attributes.uv.getX(i),ha.attributes.uv.getY(i));hs.push((c[0]+c[1]+c[2])/3)}
 out.haar={p:hp,n:hn,s:hs,I:[...ha.index.array]};out.kopf={C,S,nu,nv,schaedel};out.masse={...MA};
 out.knochen=src.bones.map(b=>({n:b.name,e:src.bones.indexOf(b.parent),p:b.position.toArray().map(x=>+x.toFixed(5)),q:b.quaternion.toArray().map(x=>+x.toFixed(5))}));out.inv=src.boneInverses.map(m=>m.elements.map(x=>+x.toFixed(5)));
 // Arme kürzen: Ober- und Unterarm werden gestaucht, die Hand rückt nur nach. Dicke und Handgröße bleiben
 const kurz=window.ARM||1;if(kurz<1){const wp=src.bones.map(b=>b.getWorldPosition(new T.Vector3())),wq=src.bones.map(b=>b.getWorldQuaternion(new T.Quaternion())),ix=n=>BN.indexOf(n),x0=Math.abs(wp[ix('upperarm_l')].x)+.015,x1=Math.abs(wp[ix('hand_l')].x),y0=wp[ix('pelvis')].y+.15;
  const dx=(x,y)=>{const a=Math.abs(x);return a<x0||y<y0?0:-Math.sign(x)*(Math.min(a,x1)-x0)*(1-kurz)},netz=n=>{for(let i=0;i<n.p.length;i+=3)n.p[i]+=dx(n.p[i],n.p[i+1])};
  [...Object.values(out.haut),...out.trikot,...out.stoff,...out.kurz,...out.lang].forEach(netz);
  const d=wp.map(p=>new T.Vector3(dx(p.x,p.y),0,0));src.bones.forEach((b,i)=>{const e=src.bones.indexOf(b.parent);if(e>=0){const q=d[i].clone().sub(d[e]).applyQuaternion(wq[e].clone().invert()),k=out.knochen[i];k.p=k.p.map((x,j)=>+(x+q.getComponent(j)).toFixed(5))}out.inv[i]=src.boneInverses[i].clone().multiply(new T.Matrix4().makeTranslation(-d[i].x,0,0)).elements.map(x=>+x.toFixed(5))})}
 return out};
