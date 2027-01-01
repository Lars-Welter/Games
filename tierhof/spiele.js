'use strict';
/* Weitere Minispiele. Jeder Eintrag in MODES: enter, update(dt), draw, dazu down/up/key/tray nach Bedarf.
   world: malt seine Kulisse selbst, bg: Name einer anderen Kulisse */
const handAt=(x,y,s=.9)=>at(x,y,I.hand,s);
const idle=()=>!ptr.down&&T-ptr.seen>1.4;
/* Schachtel mit Tierkopf darin */
function crate(x,y,s,open,k,p,f){at(x,y,()=>{shadow(84,11);
  if(open>0){D('M-70,-92 L70,-92 L60,-60 L-60,-60Z','#8d5f38');if(k)at(0,lerp(20,-34,open),()=>{c.save();c.beginPath();c.rect(-130,-300,260,238-lerp(20,-34,open)+20);c.clip();head(k,p,f,0,-66,.72);c.restore()})}
  D('M-72,-92 L72,-92 L64,0 L-64,0Z',grad(-92,0,'#e0ab72','#bf8349'));D('M-72,-92 L72,-92 L70,-76 L-70,-76Z','#00000018');at(0,-40,()=>D(HEART,'#a9733c'),.5);
  if(open<.5){D('M-78,-96 L78,-96 L70,-116 L-70,-116Z','#e8b780');R(-10,-116,20,22,2,'#d2b48c')}else for(const m of[-1,1])D(`M${m*72},-92 L${m*112},-70 L${m*106},-52 L${m*68},-74Z`,'#d9a066')},s)}
function fishy(x,y,s,col,t,flip=1){at(x,y,()=>{const w=sin(t*9)*.25;at(26,0,()=>D('M0,0 L30,-20 Q24,0 30,20Z',mix(col,INK,.2)),1,1,w);D('M-42,2 C-26,-28 10,-26 28,0 C10,28 -26,28 -42,2Z',ball(-6,0,40,26,col,mix(col,INK,.3),.4));D('M-36,8 C-22,20 8,22 22,6 C8,28 -26,28 -36,8Z','#ffffff70');E(-22,-5,7,7,'#fff');E(-23,-5,4,4,INK);D('M-8,-12 Q0,0 -8,12',null,mix(col,INK,.25),3.5)},s*flip,s)}
const pick=a=>a[Math.floor(Math.random()*a.length)];

Object.assign(MODES,{
  yarn:{ /* Wollknäuel hin und her */
    key(){this.down()},
    enter(){this.u=0;this.dir=1;this.miss=0;this.hop=0},
    get rx(){return V.w*(V.w>760?.7:.8)},get cx(){return V.w*(V.w>760?.34:.26)},
    down(){if(this.over||this.dir<0)return;const d=abs(this.u-1);if(d<.17){this.dir=-1;this.n++;snd.pop();puff(this.rx,G-60,'star',3);bump('knaeuel');if(this.n>=8)win('Was für ein Wollknäuel-Profi!',{spass:45,wach:-7},4)}else{snd.no();if(this.u>.45)toast(this.u<1?'Ein bisschen später!':'Ein bisschen früher!',700)}},
    update(dt){
      if(this.over)return;const v=(.62+this.n*.045)*EASY();this.hop-=dt;this.u+=this.dir*v*dt;
      if(this.dir>0&&this.u>1.32){this.u=0;this.miss++}
      if(this.dir<0&&this.u<=0){this.u=0;this.dir=1;this.hop=.35;face.happy=.5;snd.jump()}
      hint('Tippe, wenn das Wollknäuel im Kreis ist!',this.n/8);
    },
    draw(){
      const s=min(.9,A.s),h=max(0,this.hop),x=lerp(this.cx+90*s,this.rx,this.u),b=abs(sin(this.u*TAU*1.05))*70,on=abs(this.u-1)<.17&&this.dir>0;
      E(this.rx,G-6,70,18,on?'#59bd6b88':'#ffffff66');c.beginPath();c.ellipse(this.rx,G-6,70,18,0,0,TAU);c.strokeStyle=on?'#38913f':'#fff';c.lineWidth=6;c.stroke();
      pet('cat','side',me(),faceOf({prof:1,air:h>.05,jp:clamp(1-h/.35*2,-1,1),look:[1,.4],eye:this.over?'happy':'open',mouth:h>0?.4:0}),this.cx,G-sin(h/.35*3.14)*40,s,1);
      curve(this.cx+70*s,G-6,(this.cx+x)/2,G+6,x-10,G-26-b,'#a374e6',4);at(x,G-32-b,I.yarn,.95,undefined,this.u*9);
    }
  },
  box:{ /* Kartonversteck */
    enter(){this.round=0;this.pos=[0,1,2];this.next()},
    get gap(){return min(230,V.w*.31)},px(i){return V.w/2+(i-1)*this.gap},
    next(){this.cat=Math.floor(rnd(0,3));this.st='show';this.t=0;this.open=[0,0,0];this.pos=[0,1,2];this.sw=null;this.left=3+this.round},
    down(){if(this.st!=='pick'||this.over)return;for(let i=0;i<3;i++)if(near(this.px(this.pos[i]),G-60,this.gap*.48)){if(i===this.cat){this.st='found';this.t=0;this.n++;hearts(ptr.x,G-160,5);snd.star();snd.cat();bump('karton');if(this.n>=4)win('Immer gefunden!',{spass:45,wach:-5},4)}else{this.open[i]=1;snd.no();toast(pick(['Leer! Nur Luft drin.','Kuckuck? Keiner da!','Hier wohnt niemand.']),900)}return}},
    update(dt){
      if(this.over)return;this.t+=dt;const c0=this.cat;
      if(this.st==='show'){this.open[c0]=clamp(this.t*3)*clamp((1.7-this.t)*4);if(this.t>1.8){this.open[c0]=0;this.st='mix'}hint('Schau genau, wo sich die Katze versteckt!',this.n/4)}
      else if(this.st==='mix'){if(!this.sw){if(this.left--<=0){this.st='pick';return}const a=Math.floor(rnd(0,3)),b=(a+1+Math.floor(rnd(0,2)))%3;this.sw=[a,b,this.pos[a],this.pos[b],0];tone(300,.1,{to:420,v:.06})}const w=this.sw;w[4]+=dt*(1.5+this.round*.35)*EASY();if(w[4]>=1){this.pos[w[0]]=w[3];this.pos[w[1]]=w[2];this.sw=null}hint('Nicht aus den Augen lassen!',this.n/4)}
      else if(this.st==='pick')hint(`Wo ist ${me().name}? Tippe auf einen Karton!`,this.n/4);
      else{this.open[c0]=min(1,this.t*4);face.happy=.3;if(this.t>1.4){this.round++;this.next()}}
    },
    draw(){const L=[0,1,2].map(i=>{let x=this.px(this.pos[i]),y=0;const w=this.sw;if(w&&(w[0]===i||w[1]===i)){const a=w[0]===i,u=w[4]*w[4]*(3-2*w[4]);x=lerp(this.px(a?w[2]:w[3]),this.px(a?w[3]:w[2]),u);y=sin(u*3.14)*(a?34:-24)}return{i,x,y}}).sort((a,b)=>a.y-b.y);
      for(const o of L)crate(o.x,G+o.y,min(1.25,this.gap/178),this.open[o.i],o.i===this.cat?'cat':null,me(),faceOf(this.st==='found'?{eye:'happy'}:{}))}
  },
  fish:{ /* Angeln */
    bg:'teich',world:true,
    enter(){this.hx=V.w*.55;this.hy=G-240;this.f=[];for(let i=0;i<7;i++)this.spawn(rnd(0,V.w));this.on=null;this.boot=0},
    get top(){return G-236},
    resize(){this.on=null;this.f=[];for(let i=0;i<7;i++)this.spawn(rnd(0,V.w));this.hx=V.w*.55;this.hy=G-240},
    spawn(x){const d=Math.random()<.5?1:-1;this.f.push({x:x??(d>0?-50:V.w+50),y:rnd(G-180,V.h-70),d,v:rnd(45,105)*EASY(),k:Math.random()<.13?'boot':pick(['#ff8a5a','#ffd447','#62c4ec','#ff7fb0','#8fdc7c','#b48cf0']),s:rnd(.75,1.15)})},
    update(dt){
      const aim=ptr.down&&!this.on&&!this.over,ty=aim?clamp(ptr.y,this.top,V.h-50):this.top;
      if(aim||(!this.on&&T-ptr.seen<1))this.hx+=(clamp(ptr.x,V.w*.3,V.w-40)-this.hx)*min(1,dt*6);
      this.hy+=clamp((ty-this.hy)*4,-(this.on?300:420),330)*dt;
      for(const f of this.f){if(f===this.on){f.x=this.hx;f.y=this.hy+26;continue}f.x+=f.d*f.v*dt;f.y+=sin(T*2+f.v)*8*dt;
        if(!this.on&&!this.over&&this.hy>this.top+30&&Math.hypot(f.x-f.d*-20-this.hx,f.y-this.hy)<34){this.on=f;snd.splash();dots(this.hx,this.hy,'#d3f0fd',6,{g:-200})}}
      if(this.on&&this.hy<this.top+12){const f=this.on;this.on=null;this.f=this.f.filter(o=>o!==f);if(f.k==='boot'){toast(pick(['Ein Stiefel! Der riecht nach Käse.','Ein Stiefel! Wo ist der zweite?']),1300);snd.no();bump('stiefel')}else{this.n++;bump('fische');hearts(this.hx,this.top,3);snd.star();if(this.n>=6)win('So viele Fische!',{spass:42,satt:16,wach:-6},4)}}
      this.f=this.f.filter(f=>f.x>-90&&f.x<V.w+90);while(this.f.length<7)this.spawn();
      if(!this.over)hint(this.on?'Du hast etwas! Zieh es hoch!':'Halte gedrückt und lenke den Haken zu den Fischen!',this.n/6);
    },
    draw(){
      backdrop('teich',SC*DPR);const px=V.w*(V.w>760?.17:.15),y=this.top+6;
      R(-20,y+4,px+110,20,6,'#a9704a');R(-20,y+4,px+110,7,4,'#c98a5a');for(const x of[px-50,px+60])R(x,y+20,14,90,5,'#7d4f30');
      pet('cat','sit',me(),faceOf({look:[.7,.8],eye:this.on?'happy':face.happy>0?'happy':'open'}),px,y+4,.52);
      const rx=px+150;line([[px+30,y-46],[rx,y-150]],'#8d5733',8);curve(rx,y-150,lerp(rx,this.hx,.6),y-140,this.hx,min(this.hy,y+4),'#ffffffd0',2.5);line([[this.hx,min(this.hy,y+4)],[this.hx,this.hy]],'#ffffffd0',2.5);EB(this.hx,y+8+sin(T*3)*3,10,10,'#ff5a4d','#b9283a');
      for(const f of this.f){if(f.k==='boot')at(f.x,f.y,()=>{D('M-20,-34 L8,-34 L8,2 L34,8 Q38,26 28,26 L-20,26Z','#7d6a5a');R(-23,-38,34,10,4,'#9a8674');R(-22,22,54,9,4,'#4b3a30')},f.s*.9,undefined,sin(T*2)*.2);else fishy(f.x,f.y,f.s*.95,f.k,T+f.v,f===this.on?-1:-f.d)}
      D(`M${this.hx},${this.hy} l0,14 c0,16 -16,16 -16,2`,null,'#e4eef5',5);
      for(let i=0;i<8;i++){const u=mod(T*.25+seed(i),1);E(seed(i+4)*V.w+sin(T+i)*8,lerp(V.h,this.top+40,u),3+i%3,3+i%3,'#ffffff55')}
      if(idle()&&!this.on)handAt(this.hx+20,G-130+sin(T*3)*40);
    }
  },
  tricks:{ /* Hundeschule */
    enter(){this.last='';this.next()},
    T:{sitz:['Sitz','Wische nach unten!'],hopp:['Hopp','Wische nach oben!'],rolle:['Rolle','Male einen Kreis!'],pfote:['Pfötchen','Tippe auf die Pfote!'],laut:['Gib Laut','Tippe auf die Nase!']},
    next(){const l=Object.keys(this.T).filter(a=>a!==this.last);this.w=this.last=pick(l);this.t=0;this.do='';this.path=[];this.cardY=0},
    down(){this.path=[[ptr.x,ptr.y]]},
    up(){
      if(this.do||this.over||!this.path.length)return;const p=this.path,a=p[0],b=p[p.length-1],dx=b[0]-a[0],dy=b[1]-a[1];let turn=0,len=0;
      for(let i=1;i<p.length;i++){len+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(i>1){const u=Math.atan2(p[i][1]-p[i-1][1],p[i][0]-p[i-1][0]),v=Math.atan2(p[i-1][1]-p[i-2][1],p[i-1][0]-p[i-2][0]);let d=u-v;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;turn+=d}}
      let g='';const[nx,ny]=toW(46,-240),[fx,fy]=toW(30,-20);
      if(abs(turn)>4&&len>150)g='rolle';else if(dy>70&&dy>abs(dx))g='sitz';else if(dy<-70&&-dy>abs(dx))g='hopp';else if(len<40)g=near(nx,ny,75*A.s)?'laut':near(fx,fy,100*A.s)?'pfote':'';
      this.path=[];if(g===this.w){this.do=g;this.t=0;this.n++;bump('tricks_n');snd.star();if(g==='laut')snd.dog();hearts(A.x,A.y-330*A.s,4)}else{snd.no();toast('Fast! Schau noch einmal auf die Hand.',1000)}
    },
    update(dt){this.t+=dt;if(ptr.down&&this.path?.length){const l=this.path[this.path.length-1];if(Math.hypot(l[0]-ptr.x,l[1]-ptr.y)>7)this.path.push([ptr.x,ptr.y])}
      if(this.do&&this.t>1.5&&!this.over){if(this.n>=7)win('Ein echter Zirkushund!',{spass:48,wach:-8,satt:-5},5);else this.next()}
      if(!this.over)hint(`${this.T[this.w][0]}! ${this.T[this.w][1]}`,this.n/7)},
    draw(){
      const d=this.do,u=clamp(this.t/1.2),f=faceOf({eye:d&&d!=='laut'||this.over?'happy':'open',mouth:d==='laut'?abs(sin(this.t*11))*.9:0,look:[0,0]});
      if(d==='rolle'&&u<1)at(A.x,A.y-60*A.s,()=>at(0,60,()=>pet('dog','lie',me(),f,0,0,1)),A.s*.95,undefined,u*TAU);
      else if(d==='hopp'){const y=sin(u*3.14)*150*A.s;alpha(.6,()=>E(A.x,G+3,90*A.s*(1-y/400),10,'#4b2a3d40'));pet('dog','side',me(),{...f,prof:1,air:u<1,jp:u*2-1,rot:(u-.5)*.4},A.x-20,A.y-y,A.s*.95)}
      else if(d==='pfote'||d==='sitz'||d==='laut'||this.over||this.w==='pfote'||this.w==='laut'){const zs=A.s*.86;pet('dog','sit',me(),{...f,heb:d==='pfote'&&u<1},A.x,A.y,zs);if(d==='pfote'&&u<1)at(A.x,A.y,()=>figur(mix(mix(furOf('dog',me())[2],furOf('dog',me())[4],.35),'#2a1410',.72),()=>{const q=furOf('dog',me()),a=sin(u*3.14);umriss(()=>{strang([[20,-128,46],[22+16*a,-92,34],[62*a+24,-92-44*a+(1-a)*70,24]]);c.fillStyle=q[1];c.fill();E(66*a+24,-96-48*a+(1-a)*80,23,20,q[3])},[-20,-104,200,140]);for(const[x,y]of[[-9,-7],[0,-11],[9,-7]])E(66*a+24+x,-96-48*a+(1-a)*80+y,3.6,4.4,'#c98a7a');E(66*a+24,-92-48*a+(1-a)*80,7,5.4,'#c98a7a')}),zs)}
      else pet('dog','side',me(),f,A.x-20,A.y,A.s*.95);
      if(this.path?.length>1)line(this.path,'#ffffffc0',12);
      if(!d&&!ptr.down&&!this.over){const v=(T*.75)%1,x0=V.w>760?A.x+230*A.s:A.x+130*A.s,y0=A.y-190*A.s;let x=x0,y=y0;
        if(this.w==='sitz')y=y0-60+v*150;if(this.w==='hopp')y=y0+80-v*150;if(this.w==='rolle'){x+=cos(v*TAU)*54;y+=sin(v*TAU)*54;c.beginPath();c.arc(x0,y0,54,0,TAU*v);c.strokeStyle='#ffffffb0';c.lineWidth=8;c.stroke()}
        if(this.w==='pfote')[x,y]=toW(38,10+sin(T*6)*8);if(this.w==='laut')[x,y]=toW(62,-222+sin(T*6)*8);
        if(this.w==='sitz'||this.w==='hopp')line([[x0-4,y0+(this.w==='sitz'?-60:80)],[x0-4,y-20]],'#ffffffb0',9);handAt(x,y,1)}
    }
  },
  dig:{ /* Knochen suchen */
    enter(){const id=[...Array(12).keys()].sort(()=>Math.random()-.5);this.b=new Set(id.slice(0,4));this.sp=id.map((_,i)=>({i,o:0,t:0}));this.x=V.w/2;this.dg=0;this.msg=''},
    xy(i){const w=min(V.w-90,620);return[V.w/2+((i%4)-1.5)*w/3.6+((i>>2)%2?16:-16),G+(V.w>760?-118:-64)+(i>>2)*64]},
    down(){if(this.over||this.dg>0)return;let best=null,bd=66;for(const s of this.sp){const[x,y]=this.xy(s.i),d=Math.hypot(ptr.x-x,(ptr.y-y)*1.3);if(d<bd&&!s.o){bd=d;best=s}}if(best){this.cur=best;this.dg=.75;[this.x,this.y]=this.xy(best.i)}},
    update(dt){
      if(this.dg>0){this.dg-=dt;if(Math.random()<.3)dots(this.x,this.y,'#96603b',2,{v:200});if(Math.random()<.12)snd.dig();
        if(this.dg<=0){const s=this.cur;s.o=1;bump('gebuddelt');if(this.b.has(s.i)){this.b.delete(s.i);s.k='bone';this.n++;this.msg='Gefunden! ';snd.star();hearts(this.x,this.y-60,4);face.happy=1;bump('knochen');if(this.n>=4)win('Alle Knochen gefunden!',{spass:45,satt:8,sauber:-10,wach:-7},4)}
          else{let m=99;for(const i of this.b){const a=this.xy(i),b=this.xy(s.i);m=min(m,Math.hypot(Math.round((a[0]-b[0])/150),Math.round((a[1]-b[1])/64)))}s.k=m<1.5?'heiss':m<2.3?'warm':'kalt';this.msg={heiss:'Heiß! Ganz nah dran! ',warm:'Warm! ',kalt:'Kalt! Weit weg. '}[s.k];tone({heiss:700,warm:480,kalt:280}[s.k],.2,{v:.12,type:'triangle'})}}}
      if(!this.over)hint(this.dg>0?'Buddel, buddel …':`${this.msg}Tippe, wo ${me().name} graben soll.`,this.n/4);
    },
    draw(){
      const d=this.dg>0;
      const rows=[0,1,2].map(r=>()=>{for(const s of this.sp.slice(r*4,r*4+4)){const[x,y]=this.xy(s.i);if(s.o){E(x,y,50,20,'#7b4a2b');E(x,y+4,40,13,'#4f2d18');if(s.k==='bone')at(x,y-14-sin(T*3)*4,I.bone,.85);else{E(x,y-2,11,11,{heiss:'#ff5a4d',warm:'#ffb01f',kalt:'#7fd0f5'}[s.k]);E(x-3,y-5,3,3,'#ffffffa0')}}else{E(x,y+3,46,17,'#6b3d2244');E(x,y,44,16,'#a56b43');E(x-6,y-4,28,8,'#bd8257')}}});
      const row=d?this.cur.i>>2:0;if(!d)pet('dog','side',me(),faceOf({look:[0,.8]}),V.w/2,G-(V.w>760?168:112),min(.62,A.s*.62));
      rows.forEach((f,r)=>{f();if(d&&r===row)pet('dog','side',me(),faceOf({prof:1,graze:.85+sin(T*20)*.08,hocke:-.3,scharr:T*3.4}),this.x-58,this.y+8,.56)});
    }
  },
  braid:{ /* Mähne flechten */
    enter(){this.a=0;this.side=1},
    get x(){return V.w/2},get y0(){return topH+30},get s(){return min(1.3,(G-topH)/470,V.w/380)},
    tray(){if(this.n>=10)$('tray').replaceChildren(...RIBBON.map((k,i)=>{const b=el('button','',icon(()=>{both(()=>D('M4,0 C14,-26 42,-34 42,-14 L42,16 C42,34 14,26 4,0Z',k));E(0,0,11,13,'#fff')},44));b.setAttribute('aria-label','Schleife '+(i+1));b.onclick=()=>{if(this.over)return;me().braid=i+1;this.rib=k;bump('zoepfe');win('Was für ein schöner Zopf!',{spass:30,sauber:22},4)};return b}))},
    key(){this.step()},down(){if(near(this.x+this.side*80*this.s,this.y0+(110+this.n*27)*this.s,95*this.s))this.step()},
    step(){if(this.n>=10||this.a>0||this.over)return;this.a=1;snd.brush();tone(500+this.n*40,.12,{v:.08,type:'triangle'})},
    update(dt){if(this.a>0){this.a-=dt*4;if(this.a<=0){this.n++;this.side*=-1;if(this.n>=10){snd.star();this.tray()}}}if(!this.over)hint(this.n>=10?'Such eine Farbe für die Schleifen aus!':'Tippe auf die leuchtende Strähne!',this.n/10)},
    draw(){
      const q=furOf('horse',me()),m=q[4],dk=mix(m,INK,.35),li=mix(m,'#ffffff',.3);
      box(0,0,V.w,V.h,'#4b2a3d55');at(this.x,this.y0,()=>{
        D('M-210,-120 C-190,120 -170,300 -220,520 L220,520 C170,300 190,120 210,-120Z',ball(-40,120,240,320,q[1],q[2]));ticks([[-120,120,1.6,40],[-140,220,1.5,40],[130,160,1.6,40],[120,300,1.5,40],[-100,340,1.6,40]],mix(q[2],q[1],.4),5);
        for(let i=0;i<9;i++)curve(-100+i*25,-120,-70+i*18,-30,(i-4)*8,70,i%2?m:li,26);
        const seg=(i,o)=>{const y=80+i*27,s=i%2?1:-1;at(s*15,y+18,()=>{EB(0,0,40,22,m,dk,0,.35);curve(-24,-4,0,-10,24,2,li,4)},o,undefined,s*-.55)};
        for(let i=0;i<this.n;i++)seg(i,1);const y=84+this.n*27,a=this.a>0?1-this.a:0;
        if(this.n<10){for(const o of[-1,1]){const act=o===this.side,x=act?lerp(80,0,a)*o:o*62;curve(o*10,y-12,x,y+20,x+o*10,y+110,act?li:m,30);curve(o*10,y-12,x-4,y+20,x+o*8,y+100,dk+'55',4);if(act&&!this.a)alpha(.5+.4*sin(T*6),()=>{c.beginPath();c.arc(x,y+34,46,0,TAU);c.strokeStyle='#ffe48a';c.lineWidth=9;c.stroke()})}curve(0,y-10,0,y+30,0,y+100,m,30)}
        else{at(0,y+8,()=>{both(()=>D('M4,0 C18,-32 56,-42 56,-16 L56,20 C56,42 18,32 4,0Z',this.rib||'#fff'));E(0,0,14,16,mix(this.rib||'#ffffff',INK,.15))});for(let i=0;i<5;i++)curve(0,y+20,(i-2)*12,y+44,(i-2)*16,y+76,i%2?m:li,13)}
      },this.s);if(this.n<10&&idle())handAt(this.x+this.side*96*this.s,this.y0+(150+this.n*27+sin(T*6)*8)*this.s,1)
    }
  },
  stall:{ /* Ausmisten */
    enter(){this.ph=0;this.sp=[...Array(6).keys()].map(i=>({i,v:1}));this.hold=null;this.resize()},
    resize(){const w=V.w>760;this.hold=null;this.sp.forEach((s,i)=>this.ph?(s.x=V.w*(.13+(i%4)*.24),s.y=G-20+Math.floor(i/4)*58):(s.x=V.w*(.12+(i%3)*(w?.2:.22)+seed(i+5)*.06),s.y=G-34+Math.floor(i/3)*62+seed(i)*14))},
    get bx(){return V.w*(V.w>760?.79:.8)},
    down(){if(this.ph||this.over)return;let b=null,d=72;for(const s of this.sp)if(s.v&&Math.hypot(s.x-ptr.x,s.y-ptr.y)<d){d=Math.hypot(s.x-ptr.x,s.y-ptr.y);b=s}if(b){this.hold=b;snd.dig()}},
    up(){if(this.hold){this.hold.y=clamp(this.hold.y,G-60,V.h-120);this.hold=null}},
    update(dt){
      if(this.over)return;
      if(!this.ph){const h=this.hold;if(h){h.x=ptr.x;h.y=ptr.y;if(near(this.bx,G-50,96)){h.v=0;this.hold=null;this.n++;snd.dig();dots(this.bx,G-90,'#8d5733',6);bump('mist');if(this.n>=6){this.ph=1;snd.star();toast('Jetzt kommt frisches Stroh!',1300);this.sp=[...Array(8).keys()].map(()=>({v:1}));this.resize()}}}
        hint('Zieh den Mist mit der Gabel in die Schubkarre!',this.n/6)}
      else{const m=rubbed();let l=0;for(const s of this.sp){if(ptr.down&&s.v>0&&near(s.x,s.y,75)){s.v=max(0,s.v-m/170);if(Math.random()<.35)dots(ptr.x,ptr.y,'#f2cf62',2);if(this.k=(this.k||0)+1,this.k%8===0)hiss(.08,3200,.08);if(!s.v)snd.pop()}l+=s.v}hint('Verteile das frische Stroh: wisch über den Boden!',1-l/8);if(l<=0)win('Der Stall ist blitzsauber!',{sauber:42,spass:6},4)}
    },
    draw(){
      const s=min(.72,A.s*.72);pet('horse','side',me(),faceOf(this.over?{eye:'happy'}:{}),V.w*.42,G-70,s);
      if(this.ph)for(const q of this.sp)alpha(1-q.v,()=>{for(let i=0;i<14;i++)line([[q.x-60+seed(i+q.x|0)*120,q.y-16+seed(i+3)*34],[q.x-60+seed(i+q.x|0)*120+24,q.y-20+seed(i+3)*34+(i%3)*8]],i%2?'#fff0b0':'#ffd95c',7)});
      if(!this.ph){at(this.bx,G,()=>{shadow(90,12);line([[-30,-46],[-124,-66]],'#c98648',10);line([[-20,-26],[-60,2]],'#8fa3b8',9);if(this.n)for(let i=0;i<this.n;i++)EB(-34+i*17,-88-(i%2)*12,22,15,'#96603b','#5e3a20');D('M-76,-84 L84,-84 L56,-26 L-40,-26Z',ball(0,-60,84,44,'#5cc98a','#2f8a5a'));R(-80,-90,168,12,6,'#7fdca4');EB(58,-12,20,20,'#5d546c','#2f2838');E(58,-12,8,8,'#c9d3de')},V.w>760?1:.8);
        for(const q of this.sp)if(q.v)at(q.x,q.y,()=>{E(0,12,36,9,'#4b2a3d22');EB(-14,2,20,14,'#96603b','#5e3a20');EB(13,4,20,13,'#8d5733','#5e3a20');EB(0,-9,18,13,'#a9704a','#6b4226')});
        const h=this.hold;if(h)at(h.x+30,h.y-34,I.fork,1.5,undefined,-.3);else if(idle()){const o=this.sp.find(a=>a.v);if(o){const u=(T*.55)%1;handAt(lerp(o.x,this.bx,u),lerp(o.y,G-60,u),1)}}}
      else if(!this.over)at(ptr.down?ptr.x:V.w/2+sin(T*3)*120,ptr.down?ptr.y:G+10,I.hay,1.1);
    }
  },
  harvest:{ /* Möhren gießen und ziehen */
    enter(){this.sp=[...Array(8).keys()].map(i=>({g:0,w:0,p:0,big:i===5}));this.cur=null;this.eat=0;this.resize()},
    resize(){const w=V.w>760;this.up();this.sp.forEach((s,i)=>{s.x=V.w/2+((i%4)-1.5)*min(170,(V.w-60)/4);s.y=G-(w?26:40)+Math.floor(i/4)*76})},
    down(){if(this.over)return;let b=null,d=70;for(const s of this.sp)if(!s.d&&Math.hypot(s.x-ptr.x,(s.y-20)-ptr.y)<d){d=Math.hypot(s.x-ptr.x,s.y-20-ptr.y);b=s}if(!b)return;if(!b.w){b.w=1;b.t=.9;snd.splash()}else if(b.g>=1){this.cur=b;this.y=ptr.y}},
    up(){if(this.cur){this.cur.p=0;this.cur=null}},
    update(dt){
      if(this.over)return;this.eat-=dt;for(const s of this.sp){if(s.t>0){s.t-=dt;if(Math.random()<.5)dots(s.x+rnd(-20,20),s.y-50,'#4bb8ee',1,{v:20,g:900})}if(s.w&&s.g<1)s.g=min(1,s.g+dt*.55)}
      const q=this.cur;if(q){q.p=clamp((this.y-ptr.y)/70);if(q.p>=1){q.d=1;this.cur=null;this.n++;bump('moehren');snd.star();dots(q.x,q.y,'#96603b',10);puff(q.x,q.y-60,'carrot',1,{s:q.big?1.5:.8,l:1.3,up:-190});this.eat=1.2;face.happy=1.2;if(q.big)toast('Hau ruck! Eine Riesenmöhre!',1100);if(this.n>=8)win('Eine tolle Ernte!',{spass:42,satt:20,wach:-6},4)}}
      if(!this.over){const dry=this.sp.some(s=>!s.w);hint(dry?'Tippe auf die Pflänzchen, um sie zu gießen!':'Zieh die reifen Möhren nach oben heraus!',this.n/8)}
    },
    draw(){
      const s=min(.66,A.s*.66);pet('rabbit','sit',me(),faceOf(this.eat>0?{eye:'happy',mouth:abs(sin(T*14))*.4}:{look:[0,.9]}),V.w*(V.w>760?.5:.5),G-92,s);
      for(const r of[0,1]){const y=this.sp[r*4].y,w=min(720,V.w-16);E(V.w/2,y+8,w/2,34,'#6b3d22');E(V.w/2,y+3,w/2-6,29,'#96603b');for(let i=0;i<14;i++)E(V.w/2-w/2+34+i*(w-68)/13,y+4+(i%3)*7,9,4,'#7b4a2b')}
      for(const q of this.sp){if(q.d){E(q.x,q.y+2,20,8,'#5e3a20');continue}const g=q.g,up=q.p*42*(q.big?1.3:1),b=q.big?1.35:1;at(q.x,q.y-up,()=>{if(up>2)D('M-15,-6 Q0,-16 15,-6 Q14,20 2,52 L-2,52 Q-14,20 -15,-6Z',ball(0,10,18,34,'#ff9a3d','#e06b10'));const h=.35+g*.75,w=sin(T*2+q.x)*.05;for(const[a,k]of[[-.55,'#3f9a45'],[-.2,'#58bd55'],[.15,'#4aab4b'],[.5,'#6fce62']])at(0,-4,()=>{line([[0,0],[0,-52]],k,6);for(let i=0;i<4;i++)both(()=>line([[0,-16-i*11],[11-i*1.6,-24-i*11]],k,5))},h,h,a+w);if(g>=1){EB(0,-3,15,8,'#ff9a3d','#e06b10')}},b);
        c.save();c.beginPath();c.ellipse(q.x,q.y+12,34*b,20,0,0,Math.PI);c.fillStyle='#96603b';if(up>2)c.fill();c.restore();
        if(!q.w)at(q.x+20,q.y-58+sin(T*4+q.x)*4,I.water,.36);else if(g>=1&&!this.cur)D(`M${q.x-9},${q.y-78+sin(T*5)*5} l9,-11 l9,11`,null,'#fff',6)}
      for(const q of this.sp)if(q.t>0)at(q.x+44,q.y-84,I.can,.95,undefined,-.5);
    }
  },
  eggs:{ /* Eier suchen */
    enter(){const n=9,id=[...Array(n).keys()].sort(()=>Math.random()-.5);this.sp=[...Array(n).keys()].map(i=>({i,k:['korb','busch','topf','eimer','heu'][i%5],e:id.indexOf(i)<6,o:0,sh:0}));this.walk=0;this.resize()},
    resize(){const w=V.w>760;this.hx=this.tx=V.w/2;for(const s of this.sp){const i=s.i;s.x=V.w*(w?.14+(i%5)*.18+(i>4?.09:0):.16+(i%3)*.34);s.y=w?(i>4?G+34:G-86):G-150+Math.floor(i/3)*92}},
    down(){if(this.over)return;let b=null,d=78;for(const s of this.sp)if(!s.o){const u=Math.hypot(s.x-ptr.x,s.y-30-ptr.y);if(u<d){d=u;b=s}}if(!b)return;b.o=1;this.tx=b.x-60;if(b.e){this.n++;bump('eier');snd.star();puff(b.x,b.y-50,'egg',1,{s:.9,l:1.3,up:-150});if(Math.random()<.5)snd.hen();if(this.n>=6)win('Alle Eier gefunden!',{spass:45,wach:-6},4)}else{const m=pick(['worm','feather','leaf']);puff(b.x,b.y-50,m,1,{s:.7,up:-140});snd.no();toast(m==='worm'?'Hallo, Regenwurm! Du bist kein Ei.':m==='feather'?'Nur eine Feder!':'Nur ein Blatt!',900)}},
    update(dt){const d=this.tx-this.hx;if(abs(d)>8){this.dir=d>0?1:-1;this.hx+=this.dir*min(abs(d),260*dt);this.walk+=dt*260/(min(.74,A.s*.7)*HUHN.weg)*TAU;this.mv=1}else this.mv=0;for(const s of this.sp)if(!s.o&&s.e&&Math.random()<dt*.22*(2-EASY()))s.sh=.5;for(const s of this.sp)s.sh-=dt;if(!this.over)hint('Wo sind die Eier versteckt? Achte auf das Wackeln!',this.n/6)},
    draw(){
      const it=s=>at(s.x,s.y,()=>{shadow(46,8);if(s.o&&s.e)at(0,-28,I.egg,.6);
        const r=()=>{if(s.k==='korb'){D('M-44,-44 L44,-44 L34,0 L-34,0Z',ball(0,-24,44,34,'#d9a066','#9b6237'));for(let i=0;i<3;i++)line([[-42+i*3,-34+i*12],[42-i*3,-34+i*12]],'#9b623766',3);D('M-40,-44 C-36,-96 36,-96 40,-44',null,'#b87b4b',7);for(let i=0;i<8;i++)line([[-36+i*10,-42],[-28+i*10,-54]],'#f2cf62',5)}
          else if(s.k==='busch'){const S=SEA();for(const[x,y,q]of[[-28,-24,28],[28,-24,28],[0,-44,34],[0,-18,30]])EB(x,y,q,q*.88,snowy()?'#e6f1f9':S.grass[0],snowy()?'#b9d2e4':mix(S.grass[1],INK,.15));if(!snowy())for(const[x,y]of[[-24,-34],[18,-50],[30,-20],[-4,-20]])E(x,y,4.6,4.6,'#ff7fa8')}
          else if(s.k==='topf'){D('M-34,-50 L34,-50 L26,0 L-26,0Z',ball(0,-26,34,30,'#e2784f','#b0502e'));R(-38,-58,76,14,6,'#ee8f68')}
          else if(s.k==='eimer'){D('M-36,-58 L36,-58 L28,0 L-28,0Z',ball(-6,-32,38,38,'#7fd0f5','#3c8fd6'));E(0,-58,36,8,'#3a78b6');D('M-36,-58 C-34,-100 34,-100 36,-58',null,'#8fa3b8',5)}
          else at(0,-32,I.hay,1.05)};
        s.o?at(30,0,r,.9,undefined,.75):at(0,0,r,1,undefined,s.sh>0?sin(s.sh*40)*.09:0)},V.w>760?1.1:.82);
      const hen=()=>pet('hen','sit',me(),faceOf({walk:this.walk,amp:this.mv,graze:this.mv?0:max(0,sin(T*1.6))*.6}),this.hx,G-20,min(.74,A.s*.7),this.dir||1);
      let done=false;for(const s of[...this.sp].sort((a,b)=>a.y-b.y)){if(!done&&s.y>G-20){hen();done=true}it(s)}if(!done)hen();
    }
  },
  song:{ /* Melodie nachspielen */
    N:[[392,'#ff5c8d'],[440,'#ffb01f'],[523,'#59bd6b'],[587,'#4bb8ee'],[659,'#a374e6']],
    enter(){this.seq=[];this.lit=-1;this.lt=0;this.more(S.level==='schwer'?3:2)},goal(){return S.level==='leicht'?4:S.level==='schwer'?6:5},
    more(n){while(n--)this.seq.push(Math.floor(rnd(0,5)));this.st='play';this.i=0;this.t=-.7},
    xy(i){const g=min(120,(V.w-20)/5);return[V.w/2+(i-2)*g,G+(V.w>760?-6:4)-abs(i-2)*-8]},
    hit(i){this.lit=i;this.lt=.34;tone(this.N[i][0]*2,.45,{v:.16,type:'triangle'});tone(this.N[i][0]*4,.2,{v:.03})},
    down(){for(let i=0;i<5;i++)if(near(...this.xy(i),58))return this.play_(i)},
    play_(i){if(this.st!=='you'||this.over)return;this.hit(i);if(i===this.seq[this.i]){this.i++;const[x,y]=this.xy(i);puff(x,y-50,'note',1,{s:.4});if(this.i>=this.seq.length){this.st='ok';this.t=0;this.n++;bump('melodien');hearts(A.x,A.y-330*A.s,4);if(this.seq.length>=this.goal()+(S.level==='schwer'?1:0)&&this.n>=3)win('Ein Superkonzert!',{spass:48,wach:-5},5)}}else{setTimeout(()=>snd.no(),200);toast('Fast! Hör noch einmal zu.',1100);this.st='play';this.i=0;this.t=-1.2}},
    update(dt){this.lt-=dt;if(this.lt<=0)this.lit=-1;this.t+=dt;if(this.over)return;const v=.62/EASY();
      if(this.st==='play'&&this.t>v){this.t=0;if(this.i<this.seq.length)this.hit(this.seq[this.i++]);else{this.st='you';this.i=0}}
      if(this.st==='ok'&&this.t>1)this.more(1);
      hint(this.st==='you'?'Jetzt du! Spiel die Melodie nach.':this.st==='ok'?'Richtig!':`Hör gut zu, ${me().name} singt vor!`,this.n/4)},
    draw(){const sing=this.st==='play'&&this.lit>=0;pet('parrot','sit',me(),faceOf({mouth:sing?.9:0,flap:sing||this.st==='ok',eye:this.st==='ok'||this.over?'happy':'open',tilt:sing?sin(T*9)*.12:0}),A.x,A.y-86,A.s*.78);
      for(let i=0;i<5;i++){const[x,y]=this.xy(i),k=this.N[i][1],on=this.lit===i;at(x,y,()=>{E(0,14,46,16,'#4b2a3d26');if(on)glow(0,-10,92,k);EB(0,on?2:-4,46,38,k,mix(k,INK,.32),0,on?.75:.4);E(-14,on?-14:-20,13,7,'#ffffff90',-.4);at(0,on?4:-2,()=>{D('M-6,16 L-6,-18 L16,-23 L16,10',null,'#fff',6);E(-12,17,9,7,'#fff',-.3);E(10,11,9,7,'#fff',-.3)},.8)},on?1.12:1)}}
  },
  memo:{ /* Paare finden */
    BILDER:['heart','star','carrot','fish','bone','egg','clover','moon','apple','ball','feather','banana'],
    enter(){const n=S.level==='leicht'?4:S.level==='schwer'?8:6,b=[...this.BILDER].sort(()=>Math.random()-.5).slice(0,n);this.goal=n;this.k=[...b,...b].sort(()=>Math.random()-.5).map(i=>({i,o:0,auf:true,da:0}));this.zeig=1.9+n*.12;this.a=null;this.b=null;this.warte=0;this.sing=0},
    get m(){const w=V.w>760,z=this.k.length/4,x0=w?V.w*.3:8,bw=w?min(V.w*.66,760):V.w-16,y0=topH+(w?12:G-topH>470?150:12),h=G+26-y0,g=min(bw/4,h/z/1.06,168);return{g,x:x0+(w?(V.w*.68-g*4)/2:(bw-g*4)/2)+g/2,y:y0+max(0,(h-g*1.06*z)/2)+g*.53}},
    xy(i){const q=this.m;return[q.x+(i%4)*q.g,q.y+(i>>2)*q.g*1.06]},
    down(){if(this.over||this.zeig>0||this.b)return;const q=this.m;const i=this.k.findIndex((k,i)=>{const[x,y]=this.xy(i);return abs(ptr.x-x)<q.g*.5&&abs(ptr.y-y)<q.g*.53});const k=this.k[i];if(!k||k.auf)return;k.auf=true;snd.pop();
      if(!this.a){this.a=k;return}this.b=k;this.warte=this.a.i===k.i?.35:1.05},
    update(dt){for(const k of this.k){k.o+=clamp((k.auf?1:0)-k.o,-dt*6,dt*6);k.da=max(0,k.da-dt)}this.sing-=dt;
      if(this.zeig>0){this.zeig-=dt;if(this.zeig<=0)for(const k of this.k)k.auf=false;hint('Schau genau! Gleich drehen sich die Karten um.',0);return}
      if(this.b&&(this.warte-=dt)<=0){const{a,b}=this;this.a=this.b=null;if(a.i===b.i){a.da=b.da=.5;this.n++;bump('paare');snd.star();if(this.n%2)snd.parrot();this.sing=1;face.happy=1;for(const k of[a,b])hearts(...this.xy(this.k.indexOf(k)),2);if(this.n>=this.goal)win('Alle Paare gefunden!',{spass:46,wach:-5},5)}else{a.auf=b.auf=false;tone(300,.12,{to:220,v:.08})}}
      if(!this.over)hint(this.a?'Wo ist das gleiche Bild?':'Decke zwei gleiche Karten auf!',this.n/this.goal)},
    draw(){const w=V.w>760,q=this.m;if(w||G-topH>470)pet('parrot','sit',me(),faceOf({mouth:this.sing>0?abs(sin(T*12))*.8:0,flap:this.sing>0,look:w?[.9,0]:[0,1]}),w?V.w*.15:V.w/2,w?G-60:topH+150,w?min(.74,A.s*.74):.37);
      this.k.forEach((k,i)=>{const[x,y]=this.xy(i),u=abs(k.o*2-1),vorn=k.o>.5,s=q.g/110;at(x,y-sin(k.da*6.28)*10,()=>{R(-47,-48,94,104,16,'#4b2a3d2e');figur('#4a2531',()=>umriss(()=>R(-47,-52,94,104,16,vorn?'#fffaf2':'#a374e6')));if(vorn){R(-40,-45,80,90,11,k.da||this.k.some(o=>o!==k&&o.i===k.i&&o.auf)&&!this.zeig?'#fff0b8':'#fff');at(0,0,I[k.i],.74)}else{R(-39,-44,78,88,11,'#b894ee');at(0,-2,I.paw,.62)}},s*max(.06,u),s)});
    }
  },
  korn:{ /* Körner fangen: das Kind wirft, das Huhn rennt */
    enter(){this.hx=this.tx=V.w*.6;this.walk=0;this.dir=-1;this.f=[];this.w=1;this.arm=0;this.goal=12;this.eat=0},
    resize(){this.hx=this.tx=V.w*.6;this.f=[]},
    get kx(){return V.w>760?V.w*.12:V.w*.17},get ks(){return V.w>760?1.05:.86},
    key(){},
    down(){this.tx=ptr.x},
    update(dt){const e=EASY(),s=min(.72,A.s*.68),x0=this.kx+95*this.ks,lo=x0+50,hi=V.w-60;
      if(ptr.down)this.tx=ptr.x;this.tx=clamp(this.tx,lo,hi);const d=this.tx-this.hx;this.eat-=dt;
      if(abs(d)>8){this.dir=d>0?1:-1;this.hx+=this.dir*min(abs(d),430*dt);this.walk+=dt*430/(s*HUHN.weg)*TAU;this.mv=1}else this.mv=0;
      if(!this.over&&(this.w-=dt)<=0){this.w=rnd(1.25,1.6)/e;this.arm=.45;const x=clamp(this.hx+rnd(-1,1)*V.w*.42,lo,hi),y0=G-175*this.ks,t=rnd(1.05,1.3)/Math.sqrt(e);this.f.push({x:x0,y:y0,vx:(x-x0)/t,vy:(G-24-y0)/t-450*t,k:Math.random()<.14?'worm':'corn',l:0,r:rnd(0,6)})}
      this.arm-=dt;
      for(const f of this.f){if(f.l>0)f.l+=dt;else{f.vy+=900*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.y>=G-24){f.y=G-24;f.l=.01;hiss(.04,900,.12)}}
        const nx=this.hx+this.dir*70*s;if(!this.over&&!f.weg&&(f.l>0||f.vy>0)&&min(abs(f.x-nx),abs(f.x-this.hx))<62*s+24&&f.y>G-215*s){f.weg=true;this.n++;this.eat=.4;bump('koerner');snd.munch();snd.pop();face.happy=.5;hearts(f.x,f.y-30,f.k==='worm'?4:1);if(f.k==='worm'){this.n++;toast('Mmh, ein Wurm!',800)}if(this.n>=this.goal)win('Alles aufgepickt!',{spass:44,satt:14,wach:-6},4)}}
      this.f=this.f.filter(f=>!f.weg&&f.l<4);
      if(!this.over)hint(`Lauf mit ${me().name} dorthin, wo die Körner landen!`,this.n/this.goal)},
    draw(){const s=min(.72,A.s*.68);person('kind',this.kx,G-16,this.ks,{pose:this.over?'jubel':this.arm>0?'wink':'ruh',froh:0,look:[.9,.2]});
      if(!this.over)at(this.kx+50*this.ks,G-58*this.ks,()=>figur('#7a4a2c',()=>{umriss(()=>D('M-26,-8 L26,-8 L20,26 L-20,26Z','#d9a066'));umriss(()=>E(0,-9,26,8,'#ffd447'))}),this.ks*.9);
      for(const f of this.f){const on=f.l>0;if(!on){const u=clamp((G-f.y)/320);E(f.x,G-4,24-u*10,6-u*2,'#4b2a3d30')}alpha(f.l>3?max(0,4-f.l):1,()=>at(f.x,f.y-(on?abs(sin(T*5+f.r))*5:0),I[f.k],.62,undefined,on?0:f.l===0?T*5+f.r:0))}
      const fl=this.f.find(f=>f.l===0);pet('hen','sit',me(),faceOf({walk:this.walk,amp:this.mv,graze:this.eat>0?.5+sin(T*26)*.3:0,look:fl?[.5,-1]:[0,0]}),this.hx,G-8,s,this.dir);
      if(idle()&&!this.over&&fl){const t=(-fl.vy+Math.sqrt(max(0,fl.vy*fl.vy+1800*(G-24-fl.y))))/900;handAt(fl.x+fl.vx*t,G+34+sin(T*6)*6,.9)}}
  },
  /* ---------- Tierkinder ---------- */
  birth:{
    enter(){this.v=0;this.st=0},key(){this.down()},
    down(){if(kind!=='hen'&&!this.over){this.v=min(1,this.v+.2);this.sh=.4;snd.pop()}},
    update(dt){this.sh-=dt;if(this.over){this.bt=(this.bt||0)+dt;return}
      if(kind==='hen'){const m=rubbed();if(m){this.v=min(1,this.v+m/1700);const st=Math.floor(this.v*4);if(st>this.st){this.st=st;snd.click();this.sh=.4;snd.peep()}}}
      hint(kind==='hen'?'Wärme das Ei: reib es ganz sanft!':'Da raschelt etwas im Körbchen! Tippe darauf.',this.v);
      if(this.v>=1){me().baby={name:BN[kind][1],g:0,day:''};bump('babys');babySnd(kind);hearts(A.x,A.y-160,8);win(`Willkommen, ${me().baby.name}!`,{spass:40},8);tell(kind==='hen'?'egg':'heart',`${me().baby.name} ist da!`,`Kümmere dich jeden Tag, dann wächst dein ${BN[kind][0]}.`)}},
    draw(){
      const n=V.w<=760,px=n?V.w*.27:A.x-210*A.s,s=n?A.s*.6:A.s*.72;pet(kind,POSEOF(kind),me(),faceOf({look:[.9,.7]}),px,G-30,s);const x=n?V.w*.68:A.x+130,w=this.sh>0?sin(this.sh*40)*.08:0;
      at(x,G+6,()=>{shadow(98,13);
        if(kind==='hen'){for(let i=0;i<18;i++)line([[-96+i*10,-2-(i%3)*6],[-72+i*10,-22+(i%4)*6]],i%2?'#f2cf62':'#dba92e',8);
          if(!this.over)at(0,-14,()=>{at(0,-76,I.egg,1.95);if(this.v>.25)D('M-50,-70 L-34,-82 L-20,-66 L-6,-84',null,'#a9805a',4);if(this.v>.5)D('M-6,-84 L8,-64 L24,-82 L38,-66 L54,-80',null,'#a9805a',4);if(this.v>.75)D('M-20,-66 L-26,-44 M8,-64 L14,-40',null,'#a9805a',4)},1,1,w);
          else{baby(kind,me(),{t:T,eye:'happy',mouth:.5,flap:true},0,-24-abs(sin(this.bt*6))*26,2);D('M-62,-10 L-50,-34 L-36,-14 L-20,-36 L-4,-12 L-14,6 L-50,6Z','#fff3df');D('M20,-8 L34,-32 L48,-12 L62,-30 L66,4 L30,8Z','#fff3df')}}
        else{if(this.over)baby(kind,me(),{t:T,eye:'happy',mouth:.5},0,-44-abs(sin(this.bt*6))*24,kind==='horse'?1.35:1.55);
          at(0,0,()=>{D('M-92,-66 L92,-66 L72,0 L-72,0Z',ball(-10,-40,92,54,'#dba468','#9b6237'));for(let i=0;i<4;i++)line([[-88+i*5,-54+i*15],[88-i*5,-54+i*15]],'#9b623766',4);for(let i=0;i<8;i++)line([[-76+i*22,-64],[-60+i*18,-4]],'#9b623733',4);if(!this.over){D('M-96,-62 C-70,-118 70,-124 96,-62 Q60,-46 40,-60 Q14,-42 -10,-60 Q-40,-42 -58,-58 Q-80,-48 -96,-62Z',ball(0,-84,96,40,'#ffb3ca','#ef7fa4'));for(const[p,q]of[[-46,-78],[0,-92],[46,-78],[-20,-68],[24,-70]])at(p,q,()=>D(HEART,'#fff'),.17)}else D('M-98,-70 L98,-70 L94,-52 Q50,-36 0,-50 Q-50,-36 -94,-52Z','#ffb3ca')},1,1,w)}
      },n?.85:1.05);if(!this.over&&idle())handAt(x+20+(kind==='hen'?sin(T*5)*30:0),G-50+(kind==='hen'?0:sin(T*6)*8),1)
    }
  },
  baby:{
    enter(){this.ph=0;this.v=0;this.r=0;this.big=false},
    get bx(){return V.w>760?A.x+130:V.w*.66},get bs(){return({cat:1.75,dog:1.75,horse:1.5,rabbit:1.7,hen:2.1,parrot:2})[kind]*(V.w>760?1:.86)/(1+me().baby.g*.045)},
    mouthAt(){const s=this.bs*babyScale(kind,me().baby.g),[hx,hy]=HEADPOS[kind],[mx,my]=MOUTH[kind],b=kind==='hen'||kind==='parrot',f=kind==='horse'?.74:1;return b?[this.bx,G+6-58*s]:[this.bx+(hx+(mx-hx)*1.2*f/f)*s,G+6+(hy+(my-hy)*1.2)*s]},
    update(dt){
      if(this.over)return;const b=me().baby,[x,y]=this.mouthAt(),bird=kind==='hen'||kind==='parrot';
      if(!this.ph){this.on=ptr.down&&near(x,y+20,95);if(this.on){this.v+=dt/3.4;if((this.k=(this.k||0)+dt)>.42){this.k=0;if(bird)snd.munch();else hiss(.09,1400,.12);puff(x,y-60,'heart',1,{s:.2})}}if(this.v>=1){this.ph=1;ptr.moved=0;snd.star();babySnd(kind)}hint(bird?`Halte die Körner an ${genOf(b.name)} Schnabel!`:`Halte ${b.name} das Fläschchen hin!`,this.v*.6)}
      else{const m=ptr.moved;ptr.moved=0;if(ptr.down&&near(this.bx,y+20,150)){this.r+=m;this.pat=.3;if(Math.random()<.04)hearts(ptr.x,ptr.y,1)}this.pat-=dt;hint(bird?`Jetzt kuscheln: streichle ${b.name}!`:'Streichle sanft, bis das Bäuerchen kommt!',.6+this.r/1500*.4);
        if(this.r>1500){if(!bird)tone(190,.28,{to:120,type:'sawtooth',v:.2,q:500});const grow=b.day!==today()&&b.g<5;if(grow){b.g++;b.day=today();this.big=true;if(b.g>=5)bump('gross')}b.day=today();win(grow?`${b.name} ist ein Stück gewachsen!`:`${b.name} ist satt und müde.`,{spass:30},4)}}
    },
    draw(){
      const n=V.w<=760,bird=kind==='hen'||kind==='parrot';pet(kind,POSEOF(kind),me(),faceOf({look:[.9,.6]}),n?V.w*.25:A.x-200*A.s,G-34,n?A.s*.58:A.s*.74);
      const[x,y]=this.mouthAt();baby(kind,me(),{t:T,blink:face.blink>0,look:[0,0],eye:this.over||this.pat>0||(this.on&&!this.ph)?'happy':'open',mouth:!this.ph?(this.on?.25+abs(sin(T*9))*.25:ptr.down?.5:0):0,flap:this.over,tongue:false},this.bx,G+6-(this.over?abs(sin(T*7))*18:0),this.bs);
      if(!this.over&&!this.ph){const u=this.on?[x+34,y+44]:ptr.down?[ptr.x,ptr.y]:[x+110+sin(T*2)*12,y+90];at(...u,()=>{if(bird)I.corn();else{I.bottle();R(-20,-14,40,52*this.v,8,'#e8f6ff')}},1.25,undefined,bird?0:-.75)}
      if(this.ph&&!this.over)ptr.down?handAt(ptr.x,ptr.y,.85):handAt(this.bx+sin(T*4)*40,y-30,.9);
      for(let i=0;i<5;i++)at(V.w/2+(i-2)*34,topH+26,I.heart,i<me().baby.g?.42:.3),i>=me().baby.g&&alpha(.65,()=>at(V.w/2+(i-2)*34,topH+26,()=>D(HEART,'#fff'),.3));
    }
  }
});
