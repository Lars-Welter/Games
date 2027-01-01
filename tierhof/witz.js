'use strict';
/* Quatsch: kleine Späße auf dem Hof und lustige Texte. Alles kurz, damit Leseanfänger mitkommen */
const SPRUECHE={
  cat:['Ich schlafe nicht. Ich übe.','Alle Kartons gehören mir!','Hat jemand Fisch gesagt?','Miau heißt: sofort!','Heute tue ich nichts. Zweimal!','Ich war das nicht. Das war der Hund!'],
  dog:['Ball! Ball! Ball! Ball?','Wuff heißt: Keks, bitte!','Meinen Schwanz krieg ich noch!','Ich bewache alles. Auch Würste!','Wer ist ein Braver? Ich!','Die Katze guckt so komisch.'],
  horse:['Ich bin kein großer Hund!','Meine Frisur sitzt!','Wo ist die Möhre? Ups, im Bauch.','Ich schlafe im Stehen. Ätsch!','Ich wiehere auch rückwärts!','Äpfel? Da hinten liegen welche.'],
  rabbit:['Deine Ohren sind aber kurz!','Ich hopse nicht. Ich fliege kurz!','Mein Po ist ein Wattebausch.','Psst! Ich bin ein Stein.','Eins, zwei, drei, haps!','Salat ist auch nur grünes Eis.'],
  hen:['Wer war zuerst da? Ich!','Gack heißt: Guten Tag!','Ich kann fliegen! Fast.','Ein Ei verloren. Schon wieder!','Nicht drängeln, ich brüte!','Ich bin ein Adler. Ein kleiner.'],
  parrot:['Selber Papagei!','Miau! Reingelegt, ich bin es!','Keks! Keks! Keks!','Ich sag nichts. Ich sag nichts!','Wer ist hier bunt? Ich!','Wuff! Hihi, alle erschreckt!']
};
const AUSREDE=['Das war der Wind!','Das war ein Frosch!','Ups!','Ich war es nicht!'], KITZEL=['Hihi!','Das kitzelt!','Tut, tut!','Noch mal!','Meine Nase!','Das ist kein Knopf!'];
/* Nach dem Spielen steht manchmal einer dieser Sätze statt des normalen Lobs da */
const LUSTIG={
  pet:['Noch mal! Nur noch hundertmal!','Weich wie Pudding!'],feed:['Rülps! Oh, Entschuldigung!','Jetzt ist der Bauch eine Kugel!'],brush:['Die Haare sind jetzt auf deinem Pulli!'],
  sandbath:['Der halbe Strand steckt noch drin!'],shower:['Frisch geduscht und sehr eitel!'],groom:['So sauber! Schnell weg von der Pfütze!'],bath:['Sauber! Aber schau mal die Wanne an!','Riecht nach Blume statt nach Hund!'],
  hoof:['Vier Hufe und kein Käsefuß!'],play:['Die Feder ist fix und fertig!'],fetch:['Der Ball ist jetzt sehr nass!'],sleep:['Da hat aber jemand geschnarcht!'],yarn:['Das gibt keinen Pulli mehr!'],
  box:['Ein Karton ist besser als ein Schloss!'],fish:['Jetzt riecht alles nach Fisch!'],tricks:['Und wer hat hier wen erzogen?'],dig:['Der Garten sieht aus wie Käse!'],stall:['Bis zum nächsten Pferdeapfel!'],
  harvest:['Die Möhren haben sich gewehrt!'],eggs:['Das Huhn sagt: Das war Absicht!'],song:['Zugabe! Zugabe!'],memo:['Schlau wie ein Elefant!'],korn:['Dieses Huhn ist ein Staubsauger!']
};
const lobText=(id,t)=>LUSTIG[id]&&Math.random()<.5?pick(LUSTIG[id]):t;

/* Alle paar Sekunden macht ein Tier am aktuellen Ort Quatsch: reden, niesen, Schluckauf oder ein Pups */
const QUATSCH={t:0,an:null,warte:4,war:''};
function quatschNeu(k,art){
  const l=ORTE[ort][2].filter(open_);k=k||pick(l);if(!k)return;const r=Math.random();
  art=art||(calm||r<.56?'sagt':r<.7?'hick':r<.85?'nies':'pups');
  const z=SPRUECHE[k].filter(s=>s!==QUATSCH.war),txt=pick(z);if(art==='sagt')QUATSCH.war=txt;
  Object.assign(QUATSCH,{t:0,an:{k,art,ort,n:0,txt,aus:pick(AUSREDE),d:{sagt:3.6,hick:3.2,nies:3,pups:4.4}[art]}});if(art==='sagt'&&!dlg.open)snd[k]();
}
function quatsch(dt){
  $('tags').classList.toggle('leise',!!QUATSCH.an&&V.w<=760); /* auf dem Handy verdecken die Namen sonst die Sprechblasen */
  const q=QUATSCH,a=q.an;if(!a){if((q.warte-=dt)<=0)quatschNeu();return}
  q.t+=dt;if(a.ort!==ort||q.t>a.d){q.an=null;q.warte=rnd(9,15);return}
  const[x,y,z]=SPOT()[a.k],H=NEED[a.k][0]*z;
  if(a.art==='hick'&&q.t>.3+a.n*.9&&a.n<3){a.n++;tone([420,900],.11,{to:600,v:.14,type:'triangle'})}
  if(a.art==='nies'&&!a.n&&q.t>1.3){a.n=1;hiss(.28,2300,.5);tone(700,.18,{to:240,v:.12,type:'triangle'});dots(x+({hen:-90,horse:150,dog:60}[a.k]||10)*z,y-H*({horse:.74,cat:.68,rabbit:.62}[a.k]||.7),'#ffffff',calm?4:14,{v:320})}
  if(a.art==='pups'&&!a.n&&q.t>.4){a.n=1;tone([150,118,140,96],.55,{to:72,type:'sawtooth',v:.26,q:420,vib:23});bump('pupse')}
}
/* Was das Gesicht und der Körper dabei tun */
function quatschFace(k){
  const a=QUATSCH.an,t=QUATSCH.t;if(!a||a.k!==k||a.ort!==ort)return null;
  if(a.art==='hick'){const u=t-.3-(a.n-1)*.9;return{dy:a.n&&u<.28?-sin(u/.28*Math.PI)*24:0,o:{eye:'open',mouth:u<.3&&a.n?.5:0}}}
  if(a.art==='nies'){const v=t<1.3?t/1.3:0;return{dy:t>1.3&&t<1.55?6:0,o:{eye:t<1.7?'happy':'open',tilt:t<1.3?-.16*v:t<1.6?.2:0,mouth:t<1.3?v*.5:t<1.6?.9:0}}}
  if(a.art==='pups')return{dy:0,o:{eye:t>.4&&t<1.2?'happy':'open',look:[t>1.2?sin(t*5):0,-.4]}};
  return{dy:0,o:{eye:'happy',mouth:t<1.6?abs(sin(t*11))*.55:0}};
}
function quatschMalen(kindX,kindY,kindZ){
  const a=QUATSCH.an,t=QUATSCH.t;if(!a||a.ort!==ort)return;const[x,y,z,f]=SPOT()[a.k],hoch=max(topY+52*lesbar(),y-(NEED[a.k][0]+14)*z),hx=x+({dog:50,horse:V.w>760?110*f:20,hen:-60,cat:0,rabbit:20,parrot:0}[a.k])*z;
  if(a.art==='sagt')spruch(hx,hoch,a.txt);
  if(a.art==='hick'&&a.n&&t-.3-(a.n-1)*.9<.6)spruch(hx,hoch,'Hick!');
  if(a.art==='hick'&&t>2.7)spruch(hx,hoch,'Tschuldigung!');
  if(a.art==='nies'){if(t<2.1)spruch(hx,hoch,t<.5?'Ha …':t<.9?'Ha … ha …':t<1.3?'Ha … ha … HA …':'HATSCHI!');else spruch(kindX,kindY-300*kindZ,'Gesundheit!')}
  if(a.art==='pups'){const px=x-({horse:120*f,hen:-110,dog:100,cat:-20,rabbit:104,parrot:0}[a.k])*z,py=y-({horse:200,hen:120,dog:110,parrot:120}[a.k]||50)*z;
    if(t>.4)for(let i=0;i<5;i++){const u=(t-.4-i*.16)/2.2;if(u>0&&u<1)alpha((1-u)*.95,()=>at(px-({horse:f,hen:-1}[a.k]||1)*u*46*z+sin(u*7+i)*10,py-u*(56+i*14)*z,()=>{for(const[q,w,r]of[[-14,4,16],[6,-6,20],[20,6,14]])E(q,w,r,r,'#b9d977');E(0,0,8,8,'#d8eda6')},z*(.5+u*.9)))}
    if(t>.5&&t<1.5)spruch(px,py-30*z,'Pffft!');else if(t>1.6&&t<2.9)spruch(kindX,kindY-300*kindZ,`Puh! ${S.pets[a.k].name}!`);else if(t>=2.9)spruch(hx,hoch,a.aus)}
}
