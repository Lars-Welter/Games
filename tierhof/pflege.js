'use strict';
/* Pflege: streicheln, füttern, putzen, schlafen, dazu die Läufe (Gassi, Weide, Turnier, Hoppel-Lauf) */
const toW=(x,y)=>[A.x+x*A.s,A.y+y*A.s];
const HEADPOS={},MOUTH={};for(const k of KINDS){const[x,y,s]=KOPF[POSEOF(k)][k],m={cat:[4,40],dog:[8,44],horse:[8,104],rabbit:[4,42],hen:[62,12],parrot:[0,24]}[k];HEADPOS[k]=[x,y];MOUTH[k]=[x+m[0]*s,y+m[1]*s]}
const inBody={cat:(x,y)=>x>-104&&x<84&&y>-215&&y<10&&x-y*-.35>-150,rabbit:(x,y)=>x>-112&&x<90&&y>-158&&y<10,dog:(x,y)=>Math.hypot(x/118,(y+118)/66)<1||x>40&&x<130&&y>-200&&y<-90,horse:(x,y)=>Math.hypot(x/150,(y+194)/90)<1||Math.hypot(x-120,y+270)<74,hen:(x,y)=>Math.hypot(x/128,(y+122)/90)<1||Math.hypot(x-84,y+200)<50,parrot:(x,y)=>Math.hypot(x/92,(y+190)/105)<1};
function onPet(){
  const x=(ptr.x-A.x)/A.s,y=(ptr.y-A.y)/A.s,[hx,hy]=HEADPOS[kind];
  return Math.hypot(x-hx,y-hy)<(kind==='hen'?58:80)||(inBody[kind]||inBody.cat)(x,y);
}
function faceOf(o={}){
  const n=kind&&me().needs,low=n&&min(...Object.values(n))<25;
  return{t:T,eye:face.happy>0?'happy':'open',blink:face.blink>0,look:face.look,ear:face.ear,sad:low&&!mode,tongue:kind==='dog',wag:face.happy>0?2.4:1,tilt:face.shake>0?sin(T*30)*.12:0,flap:face.happy>0&&(kind==='hen'||kind==='parrot'),...o};
}
const drawPet=(o={},dy=0)=>pet(kind,POSEOF(kind),me(),faceOf(o),A.x,A.y+dy,A.s);
let rubS=0,rubH=0;
/* reiben: gibt die zurückgelegte Strecke seit dem letzten Bild zurück */
const rubbed=()=>{const m=ptr.moved/A.s;ptr.moved=0;return ptr.down?m:0};
function stroke(){ /* Streicheln */
  const m=rubbed();if(m>0&&onPet()){face.happy=.7;rubS=.35;rubH+=m;me().needs.spass=min(100,me().needs.spass+m/900);if(rubH>95){rubH=0;hearts(ptr.x,ptr.y-20,1);bump('herzen');if(Math.random()<.13)snd[kind]()}return m}return 0}


/* Punkte zum Bürsten, Einseifen, Abspülen */
const SPOTS={
  cat:[[-62,-62],[-20,-36],[-68,-112],[-34,-152],[2,-104],[16,-176],[52,-120],[60,-60],[2,-318],[74,-318],[38,-302]],
  dog:[[-72,-142],[-36,-152],[4,-130],[44,-152],[-60,-96],[-10,-104],[42,-104],[88,-132],[62,-56],[-70,-52],[78,-166],[46,-222],[100,-256]],
  horse:[[-108,-206],[-66,-160],[-62,-236],[-10,-186],[-6,-226],[44,-160],[50,-216],[96,-250],[122,-296],[98,-186],[-112,-164],[88,-96],[-104,-84]],
  rabbit:[[-82,-60],[-38,-40],[-66,-112],[-22,-134],[8,-88],[44,-62],[62,-112],[4,-178],[88,-178],[46,-240],[24,-288],[74,-288]],
  hen:[[-92,-132],[-62,-98],[-20,-144],[0,-74],[44,-92],[62,-150],[90,-116],[-50,-70],[84,-200],[14,-112],[-112,-192]],
  parrot:[[0,-124],[-34,-164],[34,-164],[0,-212],[-66,-200],[66,-200],[-62,-140],[62,-140],[-36,-326],[36,-326],[0,-340]]
};
function rubMode(phases,after){return{
  enter(){this.ph=0;this.set()},
  set(){this.sp=SPOTS[kind].map(([x,y])=>({x,y,v:1,r:rnd(-.5,.5)}))},
  update(dt){
    if(this.over)return;const f=phases[this.ph],m=rubbed();let left=0;
    for(const s of this.sp){const[x,y]=toW(s.x,s.y);
      if(ptr.down&&s.v>0&&near(x,y+(f.off||0)*A.s,(f.rad||48)*A.s)){const d=f.hold?dt*2.6:m/75/EASY();if(d>0){s.v=max(0,s.v-d);face.happy=.4;if(f.dot&&Math.random()<.4)dots(ptr.x,ptr.y,f.dot,1);if(this.n++%7===0)(f.snd||snd.brush)();if(!s.v){snd.pop();puff(x,y,f.fx||'star',1,{s:.26})}}}
      left+=s.v}
    hint(f.t,1-left/this.sp.length);
    if(left<=0){this.ph++;if(this.ph<phases.length){this.set();snd.star();toast(phases[this.ph].go||'Super!',1100)}else{this.ph=phases.length-1;this.clean=true;after.call(this)}}
  },
  draw(){
    const f=phases[this.ph];drawPet(this.over?{eye:'happy'}:{});
    at(A.x,A.y,()=>{if(!this.over)for(const s of this.sp)f.spot(s);this.front?.()},A.s);
    if(!this.over)tool(f.tool,this.sp);
  }}}
function tool(ic,sp,s=.95){
  let x=ptr.x,y=ptr.y;
  if(!ptr.down&&T-ptr.seen>1.2){const o=sp.find(q=>q.v>0);if(!o)return;const[a,b]=toW(o.x,o.y);x=a+sin(T*5)*30;y=b+cos(T*5)*8}
  at(x,y,I[ic],s,undefined,ptr.down?sin(T*18)*.12:0);
}
const mud=s=>s.v>0&&alpha(min(1,s.v*1.3),()=>at(s.x,s.y,()=>{E(0,0,27,19,'#8d5733');E(-20,9,11,8,'#8d5733');E(20,-9,10,8,'#8d5733');E(-5,-5,11,6,'#a9704a')},.6+s.v*.4,undefined,s.r));
const dust=s=>s.v>0&&alpha(s.v*.85,()=>{for(const[a,b,r]of[[-14,0,14],[8,-7,16],[12,10,11]])E(s.x+a,s.y+b,r,r*.8,'#d9cfc4')});
const curls=s=>s.v>0&&alpha(min(1,s.v*1.4),()=>at(s.x,s.y,()=>{D('M-18,6 C-22,-16 8,-20 6,-2 C4,10 -12,4 -4,-6 M4,10 C2,-10 26,-12 22,4 C18,14 8,8 14,0',null,FUR.cat[me().fur][4],5)},.7+s.v*.3,undefined,s.r));
const foam=v=>s=>{const k=v?1-s.v:s.v;if(v)mud(s);if(k>.02)at(s.x,s.y,()=>{for(const[a,b,r]of[[-20,6,19],[18,8,18],[0,-10,24],[4,14,16]]){E(a,b,r,r,'#e3f6ff');E(a-r*.1,b-r*.15,r*.8,r*.75,'#fff')}},k);};
const wet=s=>s.v>0&&alpha(min(1,s.v*1.5),()=>{for(const[a,b]of[[-12,-4],[10,6],[4,-14]])E(s.x+a,s.y+b+sin(T*3+a)*2,5,8,'#4bb8ee')});

const sandy=v=>s=>{const k=v?1-s.v:s.v;if(k>.02)at(s.x,s.y,()=>{for(const[a,b,r]of[[-16,4,13],[12,6,14],[0,-8,15],[4,12,10]])E(a,b,r,r*.8,'#f2cf62');for(let i=0;i<7;i++)E(-20+i*7,-6+(i*13)%20,2.4,2.4,'#c9952c')},k);else if(v)alpha(.55,()=>E(s.x,s.y,15,11,'#a9704a'))};
const FOOD={cat:[['fish','Fisch'],['chicken','Hähnchen'],['bowl','Futter'],['water','Wasser']],dog:[['bone','Knochen'],['cookie','Leckerli'],['bowl','Futter'],['water','Wasser']],horse:[['carrot','Möhre'],['apple','Apfel'],['hay','Heu'],['water','Wasser']],
  rabbit:[['salad','Salat'],['clover','Klee'],['hay','Heu'],['water','Wasser']],hen:[['corn','Körner'],['worm','Wurm'],['salad','Salat'],['water','Wasser']],parrot:[['berry','Beere'],['nut','Nuss'],['banana','Banane'],['water','Wasser']]};
const FAV={cat:'fish',dog:'cookie',horse:'carrot',rabbit:'clover',hen:'worm',parrot:'banana'};
const CRUMB={fish:'#62c4ec',carrot:'#ff8a2b',apple:'#ee3f4c',hay:'#f2c84b',salad:'#86dd74',clover:'#58bd55',corn:'#ffc933',worm:'#f08a9c',berry:'#ee3f4c',banana:'#ffd447'};

/* ---------- Pflege und erste Spiele ---------- */
const MODES={
  pet:{
    update(){if(this.over)return;this.n+=stroke();const p=this.n/2600;hint(`Streichle ${me().name} mit dem Finger oder der Maus!`,p);if(p>=1)win('Das war kuschelig!',{spass:18},2)},
    draw(){drawPet({hx:rubS>0&&kind!=='horse'?clamp((ptr.x-A.x)/A.s,-1,1)*sin(T*4)*5:0,tilt:rubS>0?sin(T*3)*.07:0});const[x,y]=toW(...HEADPOS[kind]);
      if(ptr.down)at(ptr.x,ptr.y,I.hand,.85);else if(T-ptr.seen>1.2)at(x+sin(T*4)*46*A.s,y-50*A.s,I.hand,.9)}
  },
  feed:{
    enter(){this.eat=null;this.g={satt:0,durst:0,spass:4}},
    tray(){$('tray').replaceChildren(...FOOD[kind].map(([id,n])=>{const b=document.createElement('button');b.append(icon(id,48),n);
      b.onpointerdown=e=>{audio();if(this.eat||this.over||fremd(e))return;finger=e.pointerId;try{b.releasePointerCapture(e.pointerId)}catch{}this.drag={id,x:ptr.x,y:ptr.y,far:0,sx:e.clientX,sy:e.clientY};setPtr(e);this.drag.x=ptr.x;this.drag.y=ptr.y};
      b.onclick=e=>{audio();if(!e.detail&&!this.eat&&!this.drag&&!this.over)this.drag={id,x:V.w/2,y:G+40,fly:true}};return b}))},
    up(){const d=this.drag;if(d&&!d.fly){const[x,y]=toW(...MOUTH[kind]);if(near(x,y,105*A.s)||d.far<12)d.fly=true;else{d.back=0;d.drop=true}}},
    update(dt){
      const d=this.drag,[mx,my]=toW(...MOUTH[kind]);
      if(d){
        if(d.fly){d.x+=(mx-d.x)*min(1,dt*9);d.y+=(my-d.y)*min(1,dt*9);if(Math.hypot(mx-d.x,my-d.y)<14){this.drag=null;this.eat={id:d.id,t:0,b:0};if(d.id!==FAV[kind])face.happy=0}}
        else if(d.drop){d.back+=dt;d.y+=d.back*1500*dt;if(d.y>V.h)this.drag=null}
        else{d.far=max(d.far,Math.hypot(ptr.x-d.x,ptr.y-d.y),d.far);d.x=ptr.x;d.y=ptr.y}
      }
      const e=this.eat;if(e){e.t+=dt;const b=Math.floor(e.t/.38);if(b>e.b){e.b=b;if(e.id==='water'){hiss(.1,1800,.12);dots(mx,my+10,'#8fd8f5',3)}else{snd.munch();dots(mx,my+8,CRUMB[e.id]||'#c98648',5)}}
        if(e.t>1.65){this.eat=null;this.n++;face.happy=1.1;hearts(mx,my-60*A.s,e.id===FAV[kind]?6:2);
          const n=me().needs,w=e.id==='water',k=w?'durst':'satt',a=w?45:e.id===FAV[kind]?24:18;n[k]=min(100,n[k]+a);this.g[k]=1;rings();
          if(e.id===FAV[kind])bump('fav_'+kind);if(e.id===FAV[kind]&&!this.fav){this.fav=1;toast(`Mmh, das ist ${gen()} Lieblingsessen!`)}
          if(this.n>=3)setTimeout(()=>mode===this&&win('Lecker!',this.g),900)}}
      if(!this.over)hint(!this.n?`Zieh das Essen zu ${gen()} ${{cat:'Mäulchen',rabbit:'Mäulchen',hen:'Schnabel',parrot:'Schnabel'}[kind]||'Maul'}!`:this.n<3?`Mmh! Noch ${3-this.n}-mal, dann ist das Festmahl perfekt.`:'Alles aufgefressen!',this.n/3);
    },
    draw(){
      const[mx,my]=toW(...MOUTH[kind]),d=this.drag,e=this.eat,cl=d&&!d.drop?clamp(1.25-Math.hypot(mx-d.x,my-d.y)/(330*A.s)):0;
      drawPet({mouth:e?(e.id==='water'?.15+abs(sin(e.t*9))*.25:abs(sin(e.t*8.3))*.7):cl,...(e&&e.id!=='water'?{eye:'happy'}:{}),look:d?[clamp((d.x-mx)/160,-1,1),clamp((d.y-my)/160,-1,1.4)]:face.look});
      if(e)at(mx,my+(e.id==='water'?34:16)*A.s,()=>{if(e.id==='water')at(0,0,()=>{D('M-46,0 L46,0 L36,34 Q0,42 -36,34Z','#3c8fd6');E(0,0,46,9,'#8fd8f5')});else I[e.id]()},(e.id==='water'?1:.95*(1-min(.8,e.b*.24)))*A.s);
      if(d)at(d.x,d.y,I[d.id],1.05);
    }
  },
  brush:rubMode([{tool:'brush',t:'Bürste die zerzausten Stellen glatt!',spot:s=>curls(s),dot:'#fff3df'}],function(){win('So schön weich!',{sauber:45,spass:6})}),
  sandbath:rubMode([
    {tool:'sand',t:'Streue überall Sand ins Gefieder!',spot:sandy(true),dot:'#f2cf62',fx:'star'},
    {tool:'brush',t:'Jetzt den Sand ausschütteln: wisch ihn weg!',go:'Schüttel, schüttel!',spot:sandy(false),dot:'#f2cf62'}
  ],function(){face.shake=1;for(let i=0;i<4;i++)dots(A.x,A.y-130*A.s,'#f2cf62',7,{v:420});win('Das Gefieder ist wieder sauber!',{sauber:50,spass:8},4)}),
  shower:rubMode([
    {tool:'spray',t:'Halte die Sprühflasche auf die Federn!',spot:dust,dot:'#7fd0f5',hold:1,rad:60,fx:'water',snd:()=>hiss(.12,3600,.06)},
    {tool:'towel',t:'Tupfe die Federn trocken!',go:'Schön nass!',spot:wet,dot:'#8fdcc4'}
  ],function(){face.shake=1;win('Wie die Federn leuchten!',{sauber:50,spass:8},4)}),
  groom:rubMode([
    {tool:'striegel',t:'Erst der Striegel: Reib den Schlamm in Kreisen weg!',spot:mud,dot:'#8d5733'},
    {tool:'brush',t:'Jetzt die Bürste: Wisch den Staub aus dem Fell!',go:'Schlamm weg!',spot:dust,dot:'#d9cfc4'}
  ],function(){win('Wie das Fell glänzt!',{sauber:45,spass:6},4)}),
  bath:Object.assign(rubMode([
    {tool:'soap',t:'Seife überall einreiben, bis es schäumt!',spot:foam(true),dot:'#d6f3ff',fx:'bubbles'},
    {tool:'shower',t:'Halte die Dusche über den Schaum!',go:'Wasser marsch!',spot:foam(false),dot:'#4bb8ee',hold:1,off:-46,rad:62,snd:()=>hiss(.16,1500,.07)},
    {tool:'towel',t:'Rubbel alles trocken!',go:'Ab ins Handtuch!',spot:wet,dot:'#8fdcc4'}
  ],function(){face.shake=1;for(let i=0;i<5;i++)dots(A.x,A.y-240*A.s,'#8fd8f5',6,{v:420});win('Blitzblank!',{sauber:60},5)}),
  {front(){D('M-168,-92 L168,-92 C166,-24 150,6 112,6 L-112,6 C-150,6 -166,-24 -168,-92Z','#fff');D('M168,-92 C166,-24 150,6 112,6 L60,6 C110,-8 122,-50 124,-92Z','#dbe7f0');R(-184,-104,368,24,12,'#fff');for(const x of[-112,112])E(x,12,17,11,'#ffc933');for(let i=0;i<12;i++){const r=15+seed(i)*13;E(-160+i*29,-108+sin(T*2+i)*3,r,r*.9,'#e3f6ff');E(-162+i*29,-111+sin(T*2+i)*3,r*.75,r*.66,'#fff')}at(0,-46,I.heart,.5)}}),
  hoof:{
    enter(){this.h=0;this.set()},
    set(){this.slide=1;this.sp=[[-70,-70],[66,-84],[0,-10],[-52,34],[54,28],[-6,-112],[2,72]].map(([x,y],i)=>({x,y,v:1,k:i%3,r:rnd(0,6)}))},
    get cx(){return V.w/2+this.slide*V.w},get cy(){return(topH+G)/2+34},get s(){return min(1.5,(G-topH)/360,V.w/330)},
    update(dt){
      this.slide=this.slide>0?max(0,this.slide-dt*3):min(0,this.slide);if(this.over)return;
      const m=ptr.moved;ptr.moved=0;let left=0;
      for(const q of this.sp){if(ptr.down&&q.v>0&&near(this.cx+q.x*this.s,this.cy+q.y*this.s,44*this.s)&&m>0){q.v-=m/(170*this.s);if(this.n++%6===0)hiss(.05,3200,.07);if(q.v<=0){q.v=0;snd.pop();dots(ptr.x,ptr.y,['#8d5733','#a7a3ad','#e3b83f'][q.k],8,{s:.2})}}left+=q.v}
      hint(`Kratze Huf ${this.h+1} von 4 mit dem Hufkratzer sauber!`,(this.h+1-left/7)/4);
      if(left<=0){if(this.h===3)win('Alle Hufe sauber!',{sauber:35,spass:4},4);else{this.h++;snd.star();puff(this.cx,this.cy,'star',5,{r:90});this.set()}}
    },
    draw(){
      c.fillStyle='#4b2a3d66';c.fillRect(0,0,V.w,V.h);const q=furOf('horse',me());
      at(this.cx,this.cy,()=>{
        /* Bein und Fesselbehang, dann Eisen, Sohle und Strahl */
        const hr=me().fur===3?q[1]:q[3],hd=mix(hr,q[2],.5);E(8,34,172,186,'#4b2a3d40');limb(0,-430,190,0,-170,140,q[1],q[2]);
        for(let k=0;k<2;k++)for(let i=0;i<11;i++){const a=(i-5)*.2+(k?.1:0),x=sin(a)*110,l=k?96:120;at(x,-196+k*26,()=>D(`M-20,0 C-24,${l*.5} -8,${l*.9} 0,${l} C10,${l*.85} 24,${l*.5} 20,0Z`,ball(-5,l*.4,24,l*.7,hr,hd)),1,1,-a*.7)}
        const H1='M-110,122 C-184,40 -168,-128 -60,-150 Q0,-160 60,-150 C168,-128 184,40 110,122 C62,174 -62,174 -110,122Z';
        D(H1,ball(-30,-40,190,190,'#7d6574','#3d2b38',.3));inside(H1,()=>{for(const r of[1.03,1.1])curve(-150*r,-60,-172*r,50,-96*r,140*r,'#ffffff22',5)});
        D('M-98,114 C-166,36 -150,-128 0,-134 C150,-128 166,36 98,114 L72,92 C122,30 108,-94 0,-98 C-108,-94 -122,30 -72,92Z',ball(-40,-60,170,170,'#e4ebf2','#8c9db0',.6));
        both(()=>{for(const[x,y,r]of[[46,-112,.4],[92,-82,.9],[121,-34,1.35],[126,20,1.7],[106,72,2.1]])at(x,y,()=>{R(-7,-7,14,14,3,'#66788c');R(-5,-5,8,8,2,'#aebccb')},1,1,r)});
        D('M-72,92 C-122,30 -108,-94 0,-98 C108,-94 122,30 72,92 C44,132 -44,132 -72,92Z',ball(-20,-30,120,120,'#ecd8bf','#bd9b7e',.4));both(()=>{for(const k of[0,1,2])curve(20+k*14,-74+k*8,74+k*4,-40+k*20,76-k*6,44+k*8,'#b08d7044',4)});
        D('M0,-62 C20,-22 48,66 56,112 C30,134 12,112 0,80 C-12,112 -30,134 -56,112 C-48,66 -20,-22 0,-62Z',ball(-8,30,56,90,'#d9a29a','#9c665f',.4));curve(0,-14,-4,34,0,76,'#8a5650',7);curve(-10,-22,-26,34,-36,82,'#ffffff40',6);both(()=>curve(20,20,32,60,38,100,'#8a565066',4));
        for(const s of this.sp)if(s.v>0)at(s.x,s.y,()=>{if(s.k===0){E(0,0,36,28,'#7b4a2b');E(-8,-7,18,10,'#96603b')}else if(s.k===1){D('M-26,8 L-16,-20 L12,-24 L28,-2 L16,22 L-14,22Z','#8f8b96','#8f8b96',8);D('M-16,-16 L10,-20 L16,-6 L-8,0Z','#bdb9c4')}else at(0,0,I.hay,.8)},.55+s.v*.5,undefined,s.r+sin(T*30)*.05*(ptr.down?1:0))
      },this.s);
      if(!this.over){let x=ptr.x,y=ptr.y;if(!ptr.down&&T-ptr.seen>1.2){const o=this.sp.find(a=>a.v>0);if(!o)return;x=this.cx+o.x*this.s+sin(T*6)*20;y=this.cy+o.y*this.s}at(x+20,y+44,I.pick,1.4,undefined,ptr.down?sin(T*20)*.1:0)}
    }
  },
  play:{ /* Federangel */
    enter(){this.x=V.w*.35;this.y=0;this.vy=0;this.vx=0;this.dir=1;this.gang=null;this.fx=V.w*.65;this.fy=G-190;this.wig=0;this.rest=0;this.walk=0;this.hold=0},
    update(dt){
      if(ptr.down&&!this.hold){this.fx+=(ptr.x-this.fx)*min(1,dt*14);this.fy+=(min(ptr.y,G-20)-this.fy)*min(1,dt*14)}
      else if(!this.hold){this.fx+=(V.w/2+sin(T*.9)*V.w*.32-this.fx)*dt*1.5;this.fy+=(G-160+sin(T*2.3)*50-this.fy)*dt*2}
      this.fy=clamp(this.fy,topH+40,G-20);
      const s=.86,dx=this.fx-this.x,hy=()=>G+this.y-170*s;this.rest-=dt;
      if(this.hold>0){this.hold-=dt;this.fx=this.x+this.dir*92*s;this.fy=hy()+46;face.happy=.3;if(this.hold<=0){this.hold=0;this.rest=.7}}
      if(this.y<0||this.vy<0){this.vy+=1700*dt;this.y+=this.vy*dt;this.x+=this.vx*dt;
        if(!this.hold&&!this.over&&Math.hypot(this.fx-(this.x+this.dir*70*s),this.fy-hy())<98){this.hold=.8;this.n++;bump('federn');hearts(this.fx,this.fy,4);snd.star();if(this.n%2)snd.cat();if(this.n>=6)win('Was für eine Katzenjagd!',{spass:45,wach:-8,satt:-5},4)}
        if(this.y>=0){this.y=0;this.vy=0}}
      else if(this.wig>0){this.wig-=dt;this.walk=0;if(this.wig<=0){this.vy=-clamp(Math.sqrt(3400*max(40,G-150*s-this.fy)),340,960);this.vx=clamp(dx*1.7,-460,460);snd.jump()}}
      else if(!this.hold){if(abs(dx)>20)this.dir=dx>0?1:-1;if(abs(dx)<170&&this.rest<=0&&!this.over)this.wig=.45;else if(abs(dx)>90){const v=min(330,abs(dx)*1.6+90);this.x+=this.dir*v*dt;this.mv=v}else this.mv=0}
      this.imFlug=this.y<0;schreite(this,'cat',this.imFlug||this.wig>0?0:this.mv||0,s,dt);
      this.x=clamp(this.x,90,V.w-90);
      if(!this.over)hint('Bewege die Federangel und lass die Katze danach springen!',this.n/6);
    },
    draw(){
      const w=this.wig>0;pet('cat','side',me(),faceOf({gang:this.gang,prof:1,jp:clamp(this.vy/700,-1,1),graze:w?.45:0,hocke:w?-.35+sin(T*30)*.12:0,rot:this.y<0?clamp(this.vy/2400,-.3,.26):0,look:[.6,clamp((this.fy-(G+this.y-150))/150,-1,1)],mouth:this.y<0?.5:0}),this.x,G+this.y,.86,this.dir);
      const x=this.fx,y=this.fy;line([[x+150,y-260],[x+70,y-200]],'#c98648',9);curve(x+70,y-200,x+30,y-90,x,y-20,'#fff',3);at(x,y,I.feather,.95,undefined,sin(T*6)*.3+2.4);
    }
  },
  fetch:{ /* Ball werfen */
    world:true,key(){if(this.st==='wait'){this.down();this.up()}},
    enter(){this.reset();this.dx=150;this.cam=0;this.walk=0;this.st='wait';this.dir=1;this.trail=[]},
    reset(){this.b={x:290,y:-34,vx:0,vy:0};this.st='wait'},
    down(){if(this.st==='wait'&&!this.over){this.aim=true;this.trail=[[ptr.x,ptr.y,T]]}},
    up(){if(!this.aim)return;this.aim=false;const o=this.trail.find(q=>T-q[2]<.14)||this.trail[0],d=max(.03,T-o[2]);let vx=abs(ptr.x-o[0])/d,vy=(ptr.y-o[1])/d;if(vx+abs(vy)<200){vx=620;vy=-620}
      this.b.vx=clamp(vx*.8+200,430,1120);this.b.vy=clamp(vy*.8,-1000,-380);this.st='fly';this.wait=.3;snd.jump();snd.dog()},
    update(dt){
      const b=this.b;if(this.aim)this.trail.push([ptr.x,ptr.y,T]);
      if(this.st==='fly'||this.st==='roll'){b.vy+=1500*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y>-26){b.y=-26;if(b.vy>120){tone(180,.08,{v:.1});dots(b.x-this.cam,G,'#83d46c',3)}b.vy*=-.55;b.vx*=.72;if(abs(b.vy)<60){b.vy=0;b.vx*=1-2.5*dt}}
        this.wait-=dt;if(this.wait<0){this.dir=1;const go=b.x-this.dx-84;if(go>14)this.run(min(560,240+go*2.4),dt);else if(go<-14){this.dir=-1;this.run(260,dt)}else if(b.y>-90){this.st='back';this.dir=-1;snd.pop()}}}
      else if(this.st==='back'){this.run(290,dt);b.y=-160;b.x=this.dx+this.dir*(kopfX()+22);if(this.dx<=150){this.dx=150;bump('baelle');this.dir=1;this.n++;face.happy=1.4;hearts(this.dx+60-this.cam,G-230,5);snd.star();if(this.n>=4&&!this.over){this.b.x=290;this.b.y=-26;this.st='end';win('Toll apportiert!',{spass:45,wach:-10,satt:-6},4)}else this.reset()}}
      schreite(this,'dog',this.v||0,.92,dt).forEach(()=>hiss(.03,500,.06));if((this.v||0)>400&&Math.random()<.25)dots(this.dx-this.cam-this.dir*50,G,'#83d46c',1,{v:120});this.v=0;
      const f=this.st==='wait'||this.st==='end'?0:max(0,(this.st==='back'?this.dx:max(this.dx,min(b.x,this.dx+V.w*.45)))-V.w*.42);this.cam+=(f-this.cam)*min(1,dt*5);
      if(!this.over)hint(this.st==='wait'?'Wisch über den Ball, um ihn zu werfen!':this.st==='back'?`${me().name} bringt den Ball zurück!`:`Lauf, ${me().name}, lauf!`,this.n/4);
    },
    run(v,dt){this.dx+=this.dir*v*dt;this.v=v},
    draw(){runWorld('dog',this.cam+3000,T);const b=this.b,w=this.st==='wait';
      pet('dog','side',me(),faceOf({gang:this.gang,prof:1,tongue:this.st!=='back',look:[1,.2],mouth:this.st==='back'?.3:0}),this.dx-this.cam,G,.92,this.dir);
      E(b.x-this.cam,G+2,26,6,'#4b2a3d30');at(b.x-this.cam,G+b.y+(w?-abs(sin(T*4))*10:0),I.ball,.72,undefined,b.x/30);
      if(w&&!this.aim){const u=(T*.8)%1;alpha(1-u,()=>at(b.x-this.cam+u*150,G-40-sin(u*2.4)*90,I.hand,.85))}
    }
  },
  walk:{kindOf:'dog',look:'dog',world:true,speed:225,len:6900,jv:-760,key(){runKey(this)},enter(){runner(this)},down(){jumpOrTap(this)},update(dt){run(this,dt)},draw(){drawRun(this)}},
  hop:{kindOf:'rabbit',look:'rabbit',world:true,speed:300,len:8600,jv:-820,key(){runKey(this)},enter(){runner(this)},down(){jumpOrTap(this)},update(dt){run(this,dt)},draw(){drawRun(this)}},
  show:{kindOf:'horse',look:'show',world:true,speed:440,len:11800,jv:-840,key(){runKey(this)},enter(){runner(this)},down(){jumpOrTap(this)},update(dt){run(this,dt)},draw(){drawRun(this)}},
  run:{kindOf:'horse',look:'horse',world:true,speed:430,len:12600,jv:-840,key(){runKey(this)},enter(){runner(this)},down(){jumpOrTap(this)},update(dt){run(this,dt)},draw(){drawRun(this)}},
  sleep:{
    enter(){this.d=[];this.next=1;this.t=0;this.got=0;this.beat=0;this.note=0},
    down(){for(const o of this.d)if(!o.hit&&near(o.x,o.y,64)){o.hit=true;this.got++;S.stars++;topBar();bump('traum');snd.star();puff(o.x,o.y,'star',4,{r:24});return}},
    update(dt){
      night+=((this.over?0:1)-night)*min(1,dt*1.6);this.t+=dt;this.next-=dt;this.beat-=dt;
      if(this.beat<=0&&!this.over){this.beat=.46;const n=TUNE[this.note++%TUNE.length];if(NOTE[n])tone(NOTE[n]*1.5,.7,{v:.07,type:'triangle'})}
      if(this.next<=0&&!this.over){this.next=1.5;const k={cat:['fish','feather','heart'],dog:['bone','ball','heart'],horse:['carrot','clover','heart'],rabbit:['carrot','clover','heart'],hen:['corn','egg','heart'],parrot:['banana','note','heart']}[kind];this.d.push({x:A.x+rnd(-.34,.34)*min(V.w,700),y:G-150*A.s,i:k[Math.floor(rnd(0,3))],p:rnd(0,6)})}
      for(const o of this.d){o.y-=dt*62}this.d=this.d.filter(o=>!o.hit&&o.y>topH+20);
      const n=me().needs;if(!this.over){n.wach=min(100,n.wach+dt*5);rings();hint('Psst, süße Träume! Tippe auf die Traumblasen.',this.t/15);if(this.t>15)win('Ausgeschlafen!',{wach:100},2)}
    },
    draw(){
      pet(kind,'lie',me(),faceOf(this.over?{eye:'happy'}:{eye:'sleep',look:[0,0]}),A.x,A.y,A.s*.95);
      if(!this.over){c.fillStyle=`rgba(38,28,84,${.62*night})`;c.fillRect(0,0,V.w,V.h);
        alpha(night,()=>{for(let i=0;i<26;i++)at(seed(i)*V.w,topH+seed(i+40)*(G-topH-230),I.star,.09+abs(sin(T*1.4+i))*.09);at(V.w*.85,topH+80,I.moon,1.25);
          const[x,y]=toW(...({horse:[190,-270],hen:[140,-250],parrot:[90,-360]}[kind]||[140,-190]));for(let i=0;i<3;i++){const u=(T*.4+i/3)%1;alpha(sin(u*3.14),()=>at(min(x,V.w-90)+u*50,y-u*90,()=>D('M-14,-14 L14,-14 L-14,14 L14,14',null,'#fff',8),.5+u*.6))}
          for(const o of this.d)at(o.x+sin(T*1.6+o.p)*14,o.y,()=>{E(0,0,56,56,'#ffffff38');c.beginPath();c.arc(0,0,55,0,TAU);c.strokeStyle='#ffffffc0';c.lineWidth=4;c.stroke();at(0,0,I[o.i],.68);E(-26,-28,11,8,'#ffffffd0',-.6)})})}
    }
  }
};

/* ---------- Gassi und Weide ---------- */
function runner(m){
  const dog=m.kindOf==='dog';Object.assign(m,{pos:0,y:0,vy:0,walk:0,stop:0,got:0,o:[],ky:0,kv:0,bag:false,spd:0});
  const add=(t,x,o)=>m.o.push({t,x,...o});
  if(dog){for(const x of[900,2100,3500,4500,5700])add('puddle',x);add('tree',1500);add('friend',2800,{fur:(me().fur+1)%4});add('poo',3950);add('tree',5100);
    for(const[x,h]of[[500,0],[600,0],[900,1],[1200,0],[1900,0],[2100,1],[2400,0],[2500,0],[3200,0],[3500,1],[4250,0],[4500,1],[4800,0],[5400,0],[5700,1],[6000,0],[6100,0]])add('snack',x,{h:h?165:44})}
  else if(m.kindOf==='rabbit'){for(let i=0,x=900;x<7900;i++,x+=640+seed(i+2)*240){add('log',x,{k:i%3});add('snack',x,{h:225});for(const d of[290,380])if(i%2)add('snack',x+d,{h:50})}}
  else if(m.look==='show'){m.faults=0;for(let i=0,x=1500;i<10;i++,x+=900+seed(i+5)*280)add('bar',x,{k:i%3,two:i%3===2})}
  else{for(let i=0,x=1300;x<11600;i++,x+=1050+seed(i)*260){add('bar',x,{k:i%3});for(const d of[-130,0,130])add('snack',x+d,{h:d?205:255});for(const d of[430,530,630])add('snack',x+d,{h:60})}}
}
/* wo der Hundekopf beim Laufen sitzt, damit der Ball im Maul bleibt */
const kopfX=()=>128;
const RX=()=>V.w<700?V.w*(kind==='dog'?.57:kind==='rabbit'?.36:.41):V.w*.42;
/* Hund am Spazierweg: klein genug, dass die Menschen ihn überragen */
const HUND=()=>V.w<700?.68:.76;
const runKey=m=>{const p=m.o.find(o=>o.t==='poo'&&o.on&&!o.hit);if(p){ptr.x=p.x-m.pos+RX()-96;ptr.y=G-10}m.down()};
function jumpOrTap(m){
  if(m.over)return;const p=m.o.find(o=>o.t==='poo'&&o.on&&!o.hit);
  if(p){const x=p.x-m.pos+RX()-96;if(near(x,G-10,120)){p.hit=true;m.bag=true;bump('haufen');m.stop=.8;snd.pop();toast('Puh, Nase zu! Der Weg ist wieder sauber.');puff(x,G-20,'star',5,{r:30})}return}
  if(m.y>=0&&m.stop<=0){m.vy=m.jv;m.y=-1;snd.jump();m.kj=.22}
}
function run(m,dt){
  const dog=m.kindOf==='dog',p=m.o.find(o=>o.t==='poo'&&o.on&&!o.hit);
  m.stop-=dt;m.wob=(m.wob||0)-dt;const end=m.pos>=m.len,mv=!p&&m.stop<=0&&!end;m.spd+=((mv?1:0)-m.spd)*min(1,dt*(m.kindOf==='horse'&&mv?1.5:mv?3.5:7));if(m.y<0&&!end)m.spd=max(m.spd,.92);
  const v=m.speed*m.spd*EASY(),S1=m.scl=dog?HUND():m.kindOf==='rabbit'?.86:min(.76,V.w/580,(G-topH)/720);m.pos+=v*dt;m.imFlug=m.y<0;if(dog)m.walk+=max(0,v)*dt/(.95*KIND.weg)*TAU;
  const auf=schreite(m,m.kindOf,m.imFlug?0:max(0,v),S1,dt,m.look==='show'&&m.spd>.6?'kanter':m.kindOf==='horse'&&m.spd>.8?'galopp':0);
  for(const i of auf){const far=i%2,h=i>1;if(m.kindOf==='horse'){hiss(.035,far?260:340,m.gang.art==='schritt'?.07:.13);tone(far?95:120,.05,{v:.08,to:60,type:'triangle'});if(m.spd>.6)dots(RX()+(h?-60:76)*S1,G,snowy()?'#ffffff':'#c9ac7a',2,{v:110,s:.09})}else hiss(.025,dog?700:420,.045)}
  if(m.y<0){m.vy+=1900*dt;m.y+=m.vy*dt;if(m.y>=0){m.y=0;dots(RX(),G,dog?'#e3c48b':'#74cd62',5);hiss(.06,400,.15)}}
  if(m.kj>0&&(m.kj-=dt)<=0)m.kv=-560;if(m.kv||m.ky<0){m.kv+=1900*dt;m.ky+=m.kv*dt;if(m.ky>=0){m.ky=0;m.kv=0}}
  const n=me().needs;
  for(const o of m.o){if(o.done)continue;const d=o.x-m.pos;
    if(o.t==='snack'&&abs(d-(dog?50:70))<(dog?56:84)&&abs(-m.y+(dog?95:150)-o.h)<(dog?90:135)){o.done=true;m.got++;bump('snacks');snd.pop();puff(RX()+d,G-o.h,'heart',1,{s:.3})}
    if(o.t==='puddle'&&d<-60&&!o.jumped){o.jumped=true;o.done=true;bump('pfuetzen')}
    if(o.t==='puddle'&&!o.done&&abs(d)<52&&m.y>-14){o.done=true;n.sauber=max(10,n.sauber-6);snd.splash();dots(RX(),G,'#4bb8ee',16,{v:300,s:.17});dots(RX(),G,'#8d5733',5,{v:260});toast(pick(['Platsch!','Platsch! Hihi!','Oh, Schlammbad!']),900);face.happy=1;rings()}
    if(o.t==='log'&&d<24&&!o.pass){o.pass=true;if(m.y>-30){m.spd=-.5;m.wob=.5;snd.no();dots(RX()+40,G-20,'#b0774c',6);o.fall=.01}else{snd.star();bump('huerden')}}
    if(o.t==='bar'&&d<30&&!o.pass){o.pass=true;if(m.y>-46){m.faults++;o.fall=.01;tone(240,.12,{type:'triangle',v:.2,to:120});m.spd=.4}else{snd.star();bump('huerden');if(m.look==='show'){PUBL.froh=1.5;m.good=(m.good||0)+1;for(let i=0;i<6;i++)hiss(.05,1600+i*200,.08,i*.05)}puff(RX(),G-200,'star',2)}}
    if(o.fall)o.fall=min(1,o.fall+dt*4);
    if(o.t==='tree'&&d<95&&m.y>=0){o.done=true;o.near=true;m.stop=2.4;m.sniff=2.4;hint('Schnüffel, schnüffel … hier riecht es spannend!');hiss(.08,2400,.08,.3);hiss(.08,2400,.08,.6);hiss(.08,2400,.08,.9)}
    if(o.t==='friend'&&d<235&&m.y>=0){o.done=true;m.stop=2.2;m.sniff=0;face.happy=2.2;snd.dog();setTimeout(()=>tone([500,700,300],.14,{to:280,type:'sawtooth',v:.2,q:1100}),500);hearts(RX()+120,G-190,6);bump('freunde');toast('Ein Hundefreund! Wuff!',1500)}
    if(o.t==='poo'&&d<0&&m.y>=0&&!o.on){o.wait=(o.wait||0)+dt;m.stop=.3;m.squat=true;if(o.wait>1.5){o.on=true;m.squat=false;tone(260,.16,{to:140,v:.12})}}
    if(o.t==='poo'&&o.hit)o.done=true}
  if(m.sniff>0)m.sniff-=dt;
  if(end&&!m.over&&m.look==='show'){const f=m.faults,medal=f===0?'gold':f<3?'silber':'bronze';bump('schleife_'+medal);m.medal=medal;PUBL.froh=4;win(f===0?'Fehlerfrei! Die goldene Schleife!':f<3?`Nur ${f} ${f===1?'Fehler':'Fehler'}! Die silberne Schleife!`:'Geschafft! Die bronzene Schleife!',{spass:60,wach:-14},f===0?9:f<3?6:4)}
  else if(end&&!m.over&&m.kindOf==='rabbit')win(`Hopp, hopp, ${m.got} Möhren!`,{spass:55,satt:8,wach:-10},3+Math.floor(m.got/4));
  else if(end&&!m.over){dog?win(`Schöner Spaziergang, ${m.got} Kekse gefunden!`,{spass:55,wach:-12,satt:-4},3+Math.floor(m.got/4)):win(`Was für ein Galopp, ${m.got}-mal Klee gepflückt!`,{spass:60,satt:8,wach:-12},3+Math.floor(m.got/12))}
  if(!m.over)hint(p?'Tippe auf das Häufchen, um es aufzuheben!':m.squat?`${me().name} muss mal …`:m.sniff>0?'Schnüffel, schnüffel … hier riecht es spannend!':dog?'Tippe zum Springen! Pass auf die Pfützen auf.':m.kindOf==='rabbit'?'Tippe zum Hüpfen! Spring über die Baumstämme.':m.look==='show'?`Turnier! Spring über die Hürden. Fehler: ${m.faults}`:'Tippe, um über die Hürden zu springen!',m.pos/m.len);
}
function drawRun(m){
  const dog=m.kindOf==='dog',x=RX();runWorld(m.look,m.pos,T);if(dog)nachbarn(m.pos,x);air(T,false,.6);
  for(const o of m.o){const d=x+o.x-m.pos;if(d<-260||d>V.w+260)continue;
    if(o.t==='puddle'){E(d,G+8,62,17,'#a9835a');E(d,G+7,54,13,snowy()?'#cfeafa':'#6cc3ec');E(d-14,G+4,18,4,'#d9f5ff')}
    if(o.t==='tree')tree(d+90,G-34,1.15);
    if(o.t==='friend'){const s=HUND(),q=V.w<700?1.04:1.24,bx=d+30+s*130+q*68;person('ben',bx,G-10,q,{pose:'leine',spiegel:1,sagt:o.done,look:[-.6,.3]});curve(bx-61*q,G-10-108*q,d+30+s*60,G-80,d+30-s*76,G-s*150,'#4b8fd0',5)}
    if(o.t==='friend')pet('dog','side',{fur:o.fur,neck:'tuch',head:''},{t:T+2,eye:o.done?'happy':'open',tongue:true,prof:1,look:[.5,0]},d+30,G-2,HUND()*.94,-1);
    if(o.t==='poo'&&o.on&&!o.hit){const s=.8+abs(sin(T*5))*.12;at(d-96,G-18*s,I.poo,s);if(!ptr.down)at(d-66,G+24+sin(T*6)*8,I.hand,.75)}
    if(o.t==='log')at(d,G,()=>{E(0,4,44,9,'#4b2a3d26');R(-40,-46,80,48,20,grad(-46,0,'#c98648','#8d5733'));EB(40,-22,12,23,'#f0cf9c','#c99a62');curve(36,-26,42,-32,44,-20,'#a9704a',3);if(snowy())R(-34,-52,68,11,6,'#fff');else E(-14,-46,16,7,'#58bd55')},1,1,o.fall?sin(o.fall*3.1)*.12:0);
    if(o.t==='bar'&&o.two)at(d+46,G,()=>{for(const q of[-26,26])R(q-7,-110,14,114,6,'#fff');R(-36,-96,72,16,8,'#59bd6b');R(-10,-96,20,16,0,'#fff')});
    if(o.t==='bar'){const f=o.fall||0;E(d,G+4,46,9,'#4b2a3d26');for(const q of[-26,26]){R(d+q-7,G-96,14,100,6,'#fff');R(d+q+1,G-96,6,100,3,'#e6dcd6')}at(d,G-70+f*62,()=>{R(-36,-10,72,20,9,['#ff5c8d','#ffc933','#4bb8ee'][o.k]);R(-14,-10,12,20,0,'#fff');R(10,-10,12,20,0,'#fff')},1,1,f*.12);if(!f)flower(d-26,G+4,.8,'#ff5c8d')}
    if(o.t==='snack'&&!o.done)at(d,G-o.h+sin(T*3+o.x)*5,I[dog?'bone':m.kindOf==='rabbit'?'carrot':'clover'],dog?.62:.72)}
  const f=faceOf({gang:m.gang,prof:1,tongue:dog,jp:clamp(m.vy/(-m.jv*.8),-1,1),hocke:m.squat?1:0,rot:m.y<0?clamp(m.vy/2600,-.26,.22):0,look:[1,.1],turn:1,mouth:dog&&m.y<0?.4:0,
    graze:m.wob>0?.3:m.sniff>0?.8+sin(T*9)*.12:m.over&&!dog&&m.y>=0?min(1,(m.gz=(m.gz||0)+.03)):0});
  if(m.squat)f.eye='sleep';
  if(dog){const eng=V.w<700,s=HUND(),ks=eng?1.06:1.28,kx=x-(eng?164:196),hx=kx+61*ks,hy=G-6-108*ks+m.ky;kid(kx,G-6+m.ky,m.walk,clamp(m.spd),ks,{froh:m.over});
    curve(hx,hy,(kx+x)/2+30,G-60+m.y*.4,x+84*s,G+m.y-158*s,'#d92d68',5);if(m.bag){at(hx,hy+22,()=>{D('M-12,4 Q-15,30 0,30 Q15,30 12,4 Q0,-6 -12,4Z','#59bd6b')})}
    pet('dog','side',me(),f,x,G+m.y,s)}
  else if(m.kindOf==='rabbit')pet('rabbit','side',me(),f,x,G+m.y,.86);
  else{const s=m.scl||.76,fr={...f,halter:true};pet('horse','side',me(),fr,x,G+m.y,s);at(x,G+m.y,()=>{c.rotate(f.rot||0);reiter({froh:m.over,air:m.y<0,hoch:m.y<0?10:0,ph:m.gang?.ph,blink:face.blink>0})},s);if(m.medal)at(x-130*s,G-400*s,()=>{at(0,0,I.rosette,2);E(0,-16,40,40,{gold:'#ffc933',silber:'#cfd9e4',bronze:'#d98f52'}[m.medal]);at(0,-16,I.star,.7)},.8)}
  if(m.y<0)alpha(.7,()=>E(x,G+4,(dog?80:120)*(1+m.y/500),9,'#4b2a3d40'));
}

