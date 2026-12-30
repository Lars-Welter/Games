'use strict';
/* Kulissen. V = sichtbare Weltgröße, G = Bodenhöhe der Tiere */
const V={w:1280,h:720};let G=560,topY=70;
const grad=(y0,y1,...cs)=>{const g=c.createLinearGradient(0,y0,0,y1);cs.forEach((k,i)=>g.addColorStop(i/(cs.length-1),k));return g};
/* fester Zufall, damit Kulissen beim Neuzeichnen gleich bleiben */
const seed=n=>{const x=sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)};
const mod=(a,b)=>((a%b)+b)%b;

function cloud(x,y,s){at(x,y,()=>{E(0,0,60,26,'#fff');E(-24,-14,30,26,'#fff');E(16,-22,38,34,'#fff');E(0,12,56,12,'#e4f5fd')},s)}
function sun(x,y,r){E(x,y,r*1.9,r*1.9,'#fff3b030');E(x,y,r*1.45,r*1.45,'#fff3b050');E(x,y,r,r,'#ffdf5e')}
function hills(y,amp,col,len,off,x0=0){c.beginPath();c.moveTo(0,V.h);for(let x=0;x<=V.w+20;x+=20)c.lineTo(x,y-sin((x+x0)/len+off)*amp-sin((x+x0)/len*2.3+off*2)*amp*.3);c.lineTo(V.w+20,V.h);c.closePath();c.fillStyle=col;c.fill()}
function tree(x,y,s,col=['#4aab4b','#65c95c','#86dd74'],fruit){at(x,y,()=>{E(0,2,60,9,'#2f6b3a30');D('M-14,0 C-8,-40 -10,-80 -14,-110 L14,-110 C10,-80 8,-40 16,0Z','#9b6540');E(0,-160,84,72,col[0]);E(-14,-172,70,58,col[1]);E(-26,-192,38,28,col[2]);if(fruit)for(const[a,b]of[[-40,-150],[10,-190],[44,-150],[0,-140],[-10,-215]])E(a,b,9,9,fruit)},s)}
function flower(x,y,s,col){at(x,y,()=>{line([[0,0],[0,-26]],'#3f9a45',5);E(8,-10,8,4,'#4aab4b',-.5);for(let a=0;a<6;a++)E(cos(a*TAU/6)*9,-34+sin(a*TAU/6)*9,7,7,col);E(0,-34,6,6,'#ffe48a')},s)}
function tuft(x,y,s,col){at(x,y,()=>{for(const[a,b]of[[-10,-16],[0,-24],[10,-15]])line([[a*.3,0],[a,b]],col,5)},s)}
function fence(x0,x1,y,col='#fff',sh='#e6dcd6'){for(let x=x0;x<x1;x+=44){D(`M${x},${y} L${x},${y-74} L${x+14},${y-90} L${x+28},${y-74} L${x+28},${y}Z`,col);c.fillStyle=sh;c.fillRect(x+21,y-78,7,78)}R(x0-8,y-62,x1-x0+8,11,5,col);R(x0-8,y-30,x1-x0+8,11,5,col)}
function rail(x0,x1,y,off=0,col='#b87b4b',sh='#97603a'){for(let x=x0-mod(off,130);x<x1;x+=130){R(x,y-86,17,92,6,col);R(x+11,y-86,6,92,3,sh)}R(x0,y-74,x1-x0,13,5,col);R(x0,y-40,x1-x0,13,5,col)}
function grassTop(y,n,cols){for(let i=0;i<n;i++)tuft(seed(i)*V.w,y+seed(i+50)*(V.h-y),.7+seed(i+9)*.6,cols[i%cols.length])}

const BG={
  home(){
    const h=V.w>760?G-250:max(topY+330,G-300)-140;c.fillStyle=grad(0,h+60,'#6fcdf3','#d9f5ff');c.fillRect(0,0,V.w,V.h);
    sun(V.w*.82,h*.42+40,46);
    hills(h+10,30,'#a9e0a0',260,1);hills(h+50,22,'#8fd37f',190,3);
    tree(V.w*.06,h+92,.85);tree(V.w*.97,h+84,1);if(V.w>800)tree(V.w*.41,h+66,.6);
    /* Scheune */
    at(V.w>800?V.w*.72:V.w*.7,h+96,()=>{D('M-150,0 L-150,-120 L-96,-196 L0,-232 L96,-196 L150,-120 L150,0Z','#e2535c');D('M50,0 L50,-214 L96,-196 L150,-120 L150,0Z','#c63f4c');D('M-168,-112 L-104,-206 L0,-246 L104,-206 L168,-112',null,'#fff',17);R(-56,-112,112,112,6,'#7d2f3b');D('M-56,-112 L56,0 M56,-112 L-56,0',null,'#fff',9);D('M-56,-112 L56,-112 L56,0 L-56,0Z',null,'#fff',10);R(-24,-184,48,42,8,'#7d2f3b');D('M-24,-184 L24,-184 L24,-142 L-24,-142Z',null,'#fff',8);D(HEART,null);at(0,-163,()=>D(HEART,'#ffc933'),.3)},V.w>800?1.12:.86);
    /* Haus */
    at(V.w>800?V.w*.2:V.w*.2,h+92,()=>{R(-92,-110,184,110,8,'#fff3da');c.fillStyle='#f0dbb8';c.fillRect(46,-110,46,110);D('M-118,-98 L0,-190 L118,-98Z','#4b8fd0');D('M0,-190 L118,-98 L46,-98Z','#3a78b6');R(52,-186,24,50,4,'#c98a63');R(-20,-70,40,70,18,'#d92d68');E(12,-32,4,4,'#ffc933');for(const x of[-72,38]){R(x,-78,34,34,8,'#8fd8f5');D(`M${x+17},-78 L${x+17},-44 M${x},-61 L${x+34},-61`,null,'#fff',5);R(x-4,-44,42,9,4,'#e2535c')}},V.w>800?1.12:.8);
    c.fillStyle=grad(h+80,V.h,'#83d46c','#5cbb56');c.beginPath();c.moveTo(0,h+100);c.quadraticCurveTo(V.w/2,h+68,V.w,h+100);c.lineTo(V.w,V.h);c.lineTo(0,V.h);c.fill();
    c.fillStyle='#f2dba6';c.beginPath();c.moveTo(V.w*.46,h+84);c.bezierCurveTo(V.w*.56,h+180,V.w*.3,h+230,V.w*.3,V.h);c.lineTo(V.w*.72,V.h);c.bezierCurveTo(V.w*.66,h+260,V.w*.62,h+180,V.w*.5,h+84);c.fill();
    grassTop(h+140,V.w/38,['#4aab4b','#6fc95e']);
    for(let i=0;i<V.w/70;i++){const x=seed(i+3)*V.w;if(x<V.w*.28||x>V.w*.73)flower(x,h+150+seed(i+77)*(V.h-h-150),.7+seed(i)*.5,['#ff5c8d','#fff','#ffc933','#a374e6'][i%4])}
  },
  cat(){
    const f=G-86;c.fillStyle='#ffb49c';c.fillRect(0,0,V.w,V.h);
    for(let y=30,j=0;y<f;y+=74,j++)for(let x=(j%2)*46+16;x<V.w;x+=92)at(x,y,()=>D(HEART,'#ffc3ae'),.24);
    c.fillStyle='#fff3e3';c.fillRect(0,f-26,V.w,26);c.fillStyle='#f1d3b8';c.fillRect(0,f-6,V.w,6);
    c.fillStyle=grad(f,V.h,'#d99a63','#c07f4c');c.fillRect(0,f,V.w,V.h-f);
    for(let i=0,y=f;y<V.h;i++,y+=34+i*5){c.fillStyle='#b8743f66';c.fillRect(0,y,V.w,3);for(let x=seed(i)*200;x<V.w;x+=260)c.fillRect(x,y,3,34+i*5)}
    const wide=V.w>760;
    /* Fenster */
    const wx=wide?V.w*.22:V.w*.24,wy=f-(wide?330:400);
    at(wx,wy,()=>{R(-104,-104,208,232,22,'#fff');c.save();c.beginPath();c.roundRect(-88,-88,176,200,12);c.clip();c.fillStyle=grad(-88,112,'#6fcdf3','#d9f5ff');c.fillRect(-88,-88,176,200);sun(44,-40,22);cloud(-34,-12,.6);E(-40,120,90,46,'#83d46c');E(60,128,90,50,'#65c95c');c.restore();R(-5,-90,10,204,3,'#fff');R(-90,6,180,10,3,'#fff');R(-122,118,244,20,9,'#fff');
      both(()=>D('M-118,-112 L-46,-112 C-50,-30 -72,40 -118,96Z','#ff6f91'));R(-132,-124,264,16,8,'#c98648');
      at(-52,118,()=>{D('M-20,0 L-16,-30 L16,-30 L20,0Z','#4b8fd0');for(const a of[-.8,-.3,.3,.8])at(0,-30,()=>E(0,-24,9,26,'#4aab4b'),1,1,a)})},wide?1:.8);
    /* Regal */
    if(V.w>1000)at(V.w*.76,f-300,()=>{R(-130,0,260,15,7,'#c98648');for(const[x,h,k]of[[-112,66,'#4b8fd0'],[-86,78,'#ffc933'],[-60,58,'#a374e6'],[-36,72,'#59bd6b']])R(x,-h,22,h,5,k);at(20,-34,I.ball,.8);at(84,-4,()=>{D('M-22,4 L-18,-28 L18,-28 L22,4Z','#d92d68');for(const a of[-1,-.5,0,.5,1])at(0,-26,()=>E(0,-28,8,30,'#4aab4b'),1,1,a)})});
    /* Kratzbaum */
    at(wide?V.w*.9:V.w*.93,G-24,()=>{E(0,4,104,15,'#4b2a3d26');R(-88,-20,176,24,11,'#a374e6');for(const x of[-42,42]){R(x-15,-196,30,178,6,'#e8c99a');for(let y=-186;y<-26;y+=14)line([[x-13,y],[x+13,y+6]],'#cfa971',4)}R(-94,-214,188,26,13,'#b98af0');R(-66,-306,30,94,6,'#e8c99a');R(-96,-326,104,24,12,'#a374e6');line([[60,-190],[60,-150]],'#fff',3);at(60,-138,()=>E(0,0,14,14,'#ff5c8d'))},wide?1:.72);
    /* Teppich und Napf */
    E(V.w/2,G+16,min(330,V.w*.47),58,'#e2578a');E(V.w/2,G+13,min(312,V.w*.44),50,'#ff8db0');E(V.w/2,G+13,min(250,V.w*.36),37,'#ffb3ca');
    if(wide)at(V.w*.27,G+10,()=>{E(0,16,96,18,'#4b2a3d26');E(0,-8,92,34,'#3c8fd6');E(0,-14,70,22,'#8fd0f7');E(0,-10,60,16,'#c4e7fb')});
  },
  dog(){
    const h=G-190;c.fillStyle=grad(0,h,'#6fcdf3','#d9f5ff');c.fillRect(0,0,V.w,V.h);sun(V.w*.86,130+(V.w<760?110:0),42);
    hills(h-20,26,'#a9e0a0',230,2);hills(h+20,16,'#8fd37f',170,4);
    tree(V.w*.04,h+92,1.25,undefined,'#ff5a4d');tree(V.w*.98,h+80,1.05);
    fence(-10,V.w+20,h+104);
    c.fillStyle=grad(h+90,V.h,'#83d46c','#55b552');c.fillRect(0,h+96,V.w,V.h);
    for(let x=0;x<V.w;x+=26)tuft(x,h+104,.9,'#83d46c');
    /* Hundehütte */
    at(V.w>760?V.w*.24:V.w*.17,G-34,()=>{E(0,2,130,14,'#2f6b3a30');R(-96,-128,192,130,8,'#ff9f5a');for(let y=-100;y<0;y+=28)line([[-94,y],[94,y]],'#e88340',4);D('M-122,-114 L0,-216 L122,-114Z','#d92d68');D('M0,-216 L122,-114 L66,-114Z','#b01f52');D('M-46,2 L-46,-60 C-46,-112 46,-112 46,-60 L46,2Z','#7d3f20');R(-44,-160,88,34,12,'#7d3f20');at(0,-143,I.bone,.5)},V.w>760?1:.66);
    for(let i=0;i<V.w/110;i++)flower(V.w*.7+seed(i+5)*V.w*.3,h+124+seed(i+30)*40,.8+seed(i)*.5,['#ffc933','#fff','#ff5c8d'][i%3]);
    grassTop(h+130,V.w/46,['#4aab4b','#74cd62']);
  },
  horse(){
    const f=G-80;c.fillStyle='#e0a468';c.fillRect(0,0,V.w,V.h);
    for(let x=0,i=0;x<V.w;x+=70,i++){c.fillStyle=['#dd9f62','#e6ad72','#d9985a'][i%3];c.fillRect(x,0,70,f);c.fillStyle='#b8743f';c.fillRect(x,0,4,f);if(seed(i)>.5)E(x+36,seed(i+4)*f,5,9,'#c07f4c')}
    /* Tor zur Weide */
    const w=min(V.w*.62,560),x=V.w/2-w/2,y=max(60,f-430);
    c.save();c.beginPath();c.moveTo(x,f);c.lineTo(x,y+100);c.quadraticCurveTo(x,y,x+100,y);c.lineTo(x+w-100,y);c.quadraticCurveTo(x+w,y,x+w,y+100);c.lineTo(x+w,f);c.save();c.clip();
    c.fillStyle=grad(y,f,'#6fcdf3','#d9f5ff');c.fillRect(x,y,w,f);sun(x+w*.8,y+90,34);cloud(x+w*.24,y+110,.9);hills(f-110,22,'#a9e0a0',160,1);hills(f-62,14,'#83d46c',130,3);rail(x,x+w,f-14,0,'#fff','#e6dcd6');c.restore();c.beginPath();c.moveTo(x,f);c.lineTo(x,y+100);c.quadraticCurveTo(x,y,x+100,y);c.lineTo(x+w-100,y);c.quadraticCurveTo(x+w,y,x+w,y+100);c.lineTo(x+w,f);c.strokeStyle='#8d5733';c.lineWidth=24;c.stroke();c.restore();
    c.fillStyle='#8d5733';c.fillRect(0,0,V.w,34);c.fillStyle='#a0663e';c.fillRect(0,0,V.w,20);
    /* Laterne */
    for(const lx of V.w>760?[V.w*.14,V.w*.86]:[]){line([[lx,30],[lx,104]],INK,5);E(lx,140,52,52,'#ffe48a40');R(lx-22,104,44,60,10,'#ffe48a');R(lx-27,98,54,13,6,INK);R(lx-27,158,54,11,5,INK);at(lx,136,()=>D('M0,18 C-16,6 -8,-6 0,-20 C8,-6 16,6 0,18Z','#ff9f3a'))}
    c.fillStyle=grad(f,V.h,'#f2cf62','#d8a93c');c.fillRect(0,f,V.w,V.h-f);
    for(let i=0;i<V.w/9;i++){const a=seed(i)*V.w,b=f+seed(i+200)*(V.h-f),r=(seed(i+400)-.5)*1.4;line([[a,b],[a+cos(r)*30,b+sin(r)*14]],i%2?'#f9e08a':'#c99427',4)}
    /* Heuballen, Eimer, Hufeisen */
    const bale=(bx,by,s)=>at(bx,by,()=>{E(0,2,92,11,'#4b2a3d26');R(-84,-92,168,94,16,'#ecc04a');R(-84,-30,168,32,14,'#d3a130');for(let i=0;i<14;i++)line([[-74+i*11,-80+seed(i)*50],[-62+i*11,-72+seed(i)*50]],'#fae191',4);for(const a of[-40,40])line([[a,-92],[a,0]],'#d92d68',7)},s);
    if(V.w>760){bale(V.w*.1,G-14,1.1);bale(V.w*.1+20,G-114,.95);bale(V.w*.91,G-10,1.1)}else bale(V.w*.03,G-44,.8);
    at(V.w>760?V.w*.79:V.w*.95,G-6,()=>{E(0,2,46,8,'#4b2a3d26');D('M-42,-66 L42,-66 L32,0 L-32,0Z','#3c8fd6');E(0,-66,42,10,'#8fd8f5');D('M-42,-66 C-40,-120 40,-120 42,-66',null,'#8fa3b8',6)});
    if(V.w>1000)at(V.w*.225,f-190,I.hoof,.9);
  }
};
/* Kulissen werden einmal gemalt und dann nur noch kopiert */
const cache={};
function backdrop(name,px){
  const key=[name,V.w,V.h,G,px].join();
  if(cache[name]?.key!==key){const e=document.createElement('canvas');e.width=Math.ceil(V.w*px);e.height=Math.ceil(V.h*px);const o=c;c=e.getContext('2d');c.scale(px,px);BG[name]();c=o;cache[name]={key,e}}
  c.drawImage(cache[name].e,0,0,V.w,V.h);
}

/* Laufende Kulisse für Gassi und Weide, x = Kameraposition */
function strip(x,step,par,fn){const o=x*par;for(let i=Math.floor((o-200)/step);i<=(o+V.w+200)/step;i++)fn(i*step-o,i)}
function runWorld(kind,x,t){
  const h=G-170;c.fillStyle=grad(0,h,'#6fcdf3','#d9f5ff');c.fillRect(0,0,V.w,V.h);sun(V.w*.8,190,44);
  strip(x+t*30,420,.12,(a,i)=>cloud(a,150+seed(i)*120,.8+seed(i+7)*.6));
  hills(h-40,34,'#b5e6ac',240,1,x*.2);
  if(kind==='dog'){
    strip(x,330,.4,(a,i)=>at(a,h+34,()=>{const s=.8+seed(i)*.3,k=['#ff9f7a','#ffd36e','#8fc7f0','#f7a6c4'][mod(i,4)];R(-80*s,-150*s,160*s,152*s,6,k);D(`M${-98*s},${-142*s} L0,${-226*s} L${98*s},${-142*s}Z`,['#c63f4c','#4b8fd0','#8a5bd0','#d9743a'][mod(i,4)]);R(-18*s,-58*s,36*s,60*s,14,INK+'aa');for(const m of[-58,24])R(m*s,-116*s,34*s,36*s,7,'#fff8d6')}));
    hills(h+34,10,'#83d46c',150,2,x*.6);
    strip(x,300,.7,(a,i)=>tree(a+seed(i)*90,h+86,.8+seed(i+2)*.35,i%3?undefined:['#e58fb4','#f7a9c8','#ffc9de']));
    c.fillStyle='#78cd63';c.fillRect(0,h+76,V.w,V.h);
    strip(x,170,1,(a,i)=>flower(a+seed(i)*100,h+112,.8,['#fff','#ffc933','#ff5c8d'][mod(i,3)]));
    c.fillStyle='#f3dcae';c.fillRect(0,G-50,V.w,104);c.fillStyle='#e3c48b';c.fillRect(0,G+42,V.w,12);
    strip(x,96,1,(a,i)=>E(a+seed(i)*60,G-34+seed(i+8)*66,9,4,'#e3c48b'));
    c.fillStyle='#65c35a';c.fillRect(0,G+54,V.w,V.h);
    strip(x,64,1,(a,i)=>tuft(a+seed(i)*40,G+70+seed(i+3)*90,1.1,'#4aab4b'));
  }else{
    hills(h+6,24,'#98d98a',200,2,x*.35);
    strip(x,420,.5,(a,i)=>tree(a+seed(i)*200,h+58,.7+seed(i+2)*.4));
    c.fillStyle=grad(h+40,V.h,'#8bdb72','#55b552');c.fillRect(0,h+46,V.w,V.h);
    rail(0,V.w,h+116,x*.8,'#fff','#e6dcd6');
    strip(x,58,1,(a,i)=>tuft(a+seed(i)*30,G-34+seed(i+3)*180,1.1,i%2?'#4aab4b':'#74cd62'));
    strip(x,130,1,(a,i)=>flower(a+seed(i)*80,(i%2?G+60:G-46)+seed(i+5)*24,.9,['#fff','#ffc933','#ff5c8d','#a374e6'][mod(i,4)]));
  }
}
/* Kind an der Leine */
function kid(x,y,ph,am,s=1){at(x,y,()=>{
  E(0,2,42,9,'#4b2a3d26');const b=abs(sin(ph))*5*am;
  for(const[o,k]of[[Math.PI,'#2f6ea8'],[0,'#3c8fd6']]){const a=sin(ph+o)*.55*am;line([[0,-66-b],[sin(a)*58,-66+cos(a)*56]],k,21);E(sin(a)*60+6,-7,16,9,'#d92d68')}
  D('M-31,-60 C-36,-136 -20,-150 0,-150 C20,-150 36,-136 31,-60 Q0,-50 -31,-60Z','#ffc933');line([[0,-140],[0,-60]],'#e8a91f',4);
  line([[10,-128],[30,-104],[58,-108]],'#ffc933',18);E(61,-108,10,10,'#ffd3ae');
  at(4,-188-b,()=>{E(-40,8,17,25,'#8d4a2b');E(0,0,47,45,'#ffd3ae');D('M-48,8 C-58,-62 58,-62 48,2 C34,-20 8,-26 -12,-26 C-24,-22 -36,-10 -48,8Z','#8d4a2b');E(-42,-6,9,9,'#d92d68');for(const m of[0,32]){E(m,4,5.5,8,INK);E(m-1.5,1,2,2.5,'#fff')}E(-10,18,9,6,'#ff7f9c80');E(40,18,7,6,'#ff7f9c80');D('M8,18 Q16,28 25,18',null,INK,4)});
},s)}
