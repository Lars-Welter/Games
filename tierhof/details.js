'use strict';
/* Liebevolle Kleinigkeiten in den Räumen. Werden einmal mit der Kulisse gemalt.
   w: breiter Bildschirm, f: Bodenkante */
const bowl=(x,y,s,col,what)=>at(x,y,()=>{shadow(44,7);if(what==='water')0;else for(let i=0;i<9;i++)EB(-24+i*6,-27-(i%3)*4,8,7,...({corn:['#ffd24a','#dc9a1c'],seed:['#b98a5a','#7d5636']}[what]||['#b0774c','#7d4f30']));D('M-42,-24 L42,-24 L32,0 L-32,0Z',ball(-8,-14,42,20,col,mix(col,INK,.28)));E(0,-24,42,8,mix(col,'#ffffff',.35));if(what==='water'){E(0,-24,36,6,'#7fd0f5');E(-10,-25,12,2,'#ffffffa0')}else for(let i=0;i<8;i++)EB(-26+i*7.4,-27-(i%2)*4,6.5,5.5,...({corn:['#ffd24a','#dc9a1c'],seed:['#b98a5a','#7d5636']}[what]||['#b0774c','#7d4f30']));at(0,-10,()=>D(HEART,'#ffffffc0'),.2)},s);
const basket=(x,y,s,fill)=>at(x,y,()=>{shadow(50,8);fill();D('M-46,-38 L46,-38 L36,0 L-36,0Z',ball(-8,-20,48,30,'#dba468','#96603b'));for(let r=0;r<3;r++)for(let i=0;i<8;i++)curve(-42+r*3+i*(11-r*.7),-32+r*11,-36+r*3+i*(11-r*.7),-28+r*11,-31+r*3+i*(11-r*.7),-32+r*11,'#8d5733aa',2.4);R(-50,-44,100,10,5,'#e8b780');for(let i=0;i<9;i++)line([[-44+i*11,-36],[-38+i*11,-42]],'#b87b4b',2.4)},s);
const frame_=(x,y,s,col,fn)=>at(x,y,()=>{R(-52,-42,110,92,8,'#4b2a3d1c');R(-55,-46,110,92,8,ball(-20,-30,90,80,'#d99a63','#a9704a'));R(-46,-37,92,74,4,col);fn();line([[-40,30],[-20,-30]],'#ffffff38',9);line([[0,-46],[-14,-62],[0,-70],[14,-62],[0,-46]],'#a9704a',2)},s);
const stones=l=>{for(const[x,y,r]of l){E(x,y+r*.3,r*1.05,r*.5,'#4b2a3d22');EB(x,y,r,r*.58,snowy()?'#f4f9fd':'#cfd3da',snowy()?'#c5d6e4':'#949cab',0,.5)}};
const bee=(x,y,s,m=1)=>at(x,y,()=>{both(()=>E(6,-11,6,9,'#ffffffb0',.4));EB(0,0,13,9.5,'#ffd447','#e09a1c');for(const q of[-3,4])line([[q,-7],[q,7]],INK,3.4);E(-9,-2,1.8,2.2,INK)},s*m,s);
const birdhouse=(x,y,s)=>at(x,y,()=>{line([[0,0],[0,140]],'#a9704a',9);R(-30,-54,60,56,5,grad(-54,0,'#8fd3f5','#5aa8dc'));D('M-42,-50 L0,-88 L42,-50Z',ball(-8,-70,44,28,'#ff7f9c','#d92d68'));E(0,-30,12,12,'#5e2f1c');line([[0,-12],[0,-4]],'#c98648',5);at(0,-68,()=>D(HEART,'#fff'),.16)},s);
const DET={
  home(w,h){
    const px=V.w*.47;for(let i=0;i<16;i++){const u=seed(i+20),y=lerp(h+110,V.h-30,u),half=lerp(16,V.w*(w?.18:.14),(y-h-84)/(V.h-h-84));E(px+(V.w*.03)*u+(seed(i+40)-.5)*2*half,y,7+u*8,3+u*3.4,snowy()?'#d9e6f0':'#c9a05a77')}
    const S=w?1:.62,hx=V.w*.2,by=h+92,bx=w?V.w*.73:V.w*.7,z=w?1.12:.68;
    if(!snowy())for(let i=0;i<9;i++)flower(hx-120*S+i*30*S,by+12+(i%2)*7,.72*S,SEA().flower[i%4]);
    for(const m of[-1,1])bee(px+m*V.w*.14,h+30+m*14,.62*S,m);
    at(w?V.w*.345:V.w*.35,h+118,()=>{line([[0,0],[0,-52]],'#a9704a',9);D('M-24,-50 L-24,-72 Q-24,-88 -8,-88 L20,-88 Q36,-88 36,-72 L36,-50Z',ball(0,-74,34,26,'#ff6f8f','#c52a5a'));R(-24,-56,60,6,3,'#a81f4c');line([[36,-74],[36,-98]],'#ffc933',4);R(36,-100,16,11,2,'#ffc933');at(4,-69,()=>D(HEART,'#fff'),.2)},S);
    for(const[a,b]of[[150,0],[186,2],[168,-34]])at(bx+a*z*.98,by+16+b*z,()=>{R(-26,-34,52,34,7,grad(-34,0,'#ffe07a','#d9a52c'));for(const q of[-10,10])line([[q,-34],[q,0]],'#d92d68',3);for(let i=0;i<6;i++)line([[-20+i*7,-26+i%3*8],[-12+i*7,-28+i%3*8]],'#fff0b0',2)},z);
    /* Wimpelkette zwischen Haus und Stall */
    const x1=hx+128*S*(w?1.12:1),x2=bx-150*z,y1=by-128*S,y2=by-150*z;if(w){curve(x1,y1,(x1+x2)/2,y1+84,x2,y2,'#fff',3);for(let i=1;i<16;i++){const u=i/16,x=lerp(lerp(x1,(x1+x2)/2,u),lerp((x1+x2)/2,x2,u),u),y=lerp(lerp(y1,y1+84,u),lerp(y1+84,y2,u),u);D(`M${x-9},${y} L${x+9},${y} L${x},${y+20}Z`,['#ff5c8d','#ffc933','#4bb8ee','#59bd6b','#a374e6'][i%5])}}
  },
  cat(w,f){
    if(V.w>1100)frame_(V.w*.345,f-330,1,'#cdeefc',()=>{D('M-46,16 Q-20,-4 0,14 T46,10 L46,37 L-46,37Z','#8fdc7c');at(2,2,I.fish,.62)});
    const x=w?V.w*.3:V.w*.13;bowl(x-6,G+(w?16:22),w?.95:.62,'#ff7fa8','food');if(w)bowl(x-92,G+26,.8,'#7fc9f2','water');
    if(w)basket(V.w*.685,G+16,.95,()=>{at(-20,-50,I.yarn,.52);at(20,-54,()=>{EB(0,0,22,22,'#ff9fbd','#d9527f');for(const a of[-10,0,10])curve(-18,a,0,a-12,18,a,'#ffffff80',2.4)});at(2,-68,()=>{EB(0,0,19,19,'#8fdcc4','#3fa98a');for(const a of[-8,2,10])curve(-15,a,0,a+10,15,a,'#ffffff80',2.4)})});
    /* Spielmaus */
    at(w?V.w*.1:V.w*.9,G+(w?52:44),()=>{E(0,4,34,7,'#4b2a3d26');curve(28,-4,52,-22,56,2,'#ff9fb3',4);D('M-36,0 C-28,-28 20,-34 32,0Z',ball(0,-14,34,22,'#cdd3e0','#8f97ad'));EB(-14,-23,9,9,'#cdd3e0','#8f97ad');E(-14,-23,5.4,5.4,'#ffb0c0');E(-24,-9,2.6,3,INK);E(-37,-1,3.4,3,'#ff7f9c')},w?1:.7);
  },
  dog(w,h){
    if(!snowy())for(let i=0;i<Math.ceil(V.w/64);i++){const x=i*64+20;if(x>V.w*(w?.32:.4))flower(x+seed(i)*20,h+112+seed(i+4)*8,.7,SEA().flower[i%4])}
    birdhouse(V.w*(w?.875:.95),h-44,w?1.05:.7);bowl(w?V.w*.335:V.w*.12,G+(w?26:24),w?1:.66,'#4bb8ee','water');
    at(w?V.w*.8:V.w*.93,G+26,()=>{E(0,20,32,7,'#4b2a3d26');I.ball()},w?.72:.5);at(w?V.w*.115:V.w*.3,G+(w?40:52),()=>{E(0,14,38,6,'#4b2a3d22');I.bone()},w?.62:.42,undefined,.2);
    stones(w?[[V.w*.03,G+30,17],[V.w*.055,G+38,12],[V.w*.955,G+46,19],[V.w*.985,G+38,13]]:[[14,G+40,11]]);if(!snowy())bee(V.w*.68,h-20,.8);
  },
  horse(w,f){
    if(w){at(V.w*.835,f-178,()=>{line([[-70,30],[70,30]],'#8d5733',14);D('M-58,28 C-62,-14 -34,-32 -4,-20 C22,-12 38,-34 60,-36 C64,-10 58,6 50,28 C40,74 22,82 10,80 C-4,60 -24,66 -34,80 C-50,72 -58,52 -58,28Z',ball(-10,0,64,64,'#b0653a','#6b3820'));D('M-44,22 C-40,4 -20,-8 0,0 C20,6 36,-8 48,-16',null,'#e0a070',4);line([[4,34],[4,92]],'#8d5733',8);D('M-10,92 L18,92 L22,116 L-14,116Z',null,'#c9d6e2',6);for(const x of[-40,-26,40])E(x,40,3,3,'#ffc933')});
      at(V.w*.05,f-20,()=>{line([[0,0],[14,-230]],'#c98648',9);D('M4,-226 L-6,-292 M14,-226 L18,-296 M24,-226 L42,-290 M2,-228 L30,-226',null,'#8fa3b8',7)});
      basket(V.w*.325,G+22,.9,()=>{for(let i=0;i<4;i++)at(-26+i*17,-54-(i%2)*7,I.carrot,.46,undefined,-.5+i*.3)});
      for(const[i,k]of[[0,'#ff5c8d'],[1,'#ffc933'],[2,'#4bb8ee']])at(V.w*.765,topY+96+i*62,()=>{D('M-12,8 L-18,40 L-6,32 L0,44 L6,32 L18,40 L12,8Z',mix(k,INK,.15));for(let a=0;a<10;a++)EB(cos(a*TAU/10)*13,sin(a*TAU/10)*13,7,7,k,mix(k,INK,.2));E(0,0,11,11,'#fffaf2');at(0,0,()=>D(STAR,k),.18)})}
    curve(V.w*.02,topY+30,V.w*.1,topY+72,V.w*.18,topY+30,'#e8d3a0',7);
  },
  rabbit(w,h){
    basket(w?V.w*.345:V.w*.12,G+(w?30:34),w?.95:.62,()=>{for(let i=0;i<4;i++)at(-26+i*17,-54-(i%2)*7,I.carrot,.46,undefined,-.5+i*.3)});
    at(w?V.w*.93:V.w*.92,G+(w?24:40),()=>{E(0,36,42,8,'#4b2a3d24');I.can()},w?1.05:.62);stones([[V.w*.04,G+44,16],[V.w*.07,G+50,11],[V.w*.965,G+58,15]]);
    if(!snowy()){bee(V.w*.62,h-10,.8,-1);at(V.w*(w?.26:.3),G+(w?52:50),()=>{E(0,3,14,5,'#4b2a3d22');EB(0,-5,13,10,'#ff5a4d','#b9283a');line([[0,-14],[0,3]],INK,2.4);E(-11,-4,5,5,INK);for(const[a,b]of[[-4,-8],[5,-9],[5,-1],[-3,0]])E(a,b,2,2,INK)})}
  },
  hen(w,h){
    if(w){at(V.w*.72,G+6,()=>{E(0,30,58,12,'#4b2a3d22');I.nest()},1.15);bowl(V.w*.345,G+18,.9,'#ffb01f','corn')}else bowl(V.w*.9,G+30,.62,'#ffb01f','corn');
    for(const[x,y,a]of w?[[.42,56,.3],[.46,44,.1],[.5,60,.3],[.55,50,0]]:[[.35,54,.2],[.5,60,.1]])at(V.w*x,G+y,()=>D('M0,0 L0,-14 M0,0 L-10,-9 M0,0 L10,-9',null,'#b98a4a66',3),1,.7,a+.8);
    stones([[V.w*.03,G+40,17],[V.w*.965,G+52,17],[V.w*.94,G+58,11]]);if(!snowy())bee(V.w*.86,h+20,.8);
  },
  parrot(w,f){
    if(w){at(V.w*.29,topY+70,()=>{line([[0,-90],[0,18]],'#c98648',4);const k=['#ff5c8d','#ffc933','#4bb8ee'];for(let i=0;i<3;i++)EB(0,30+i*26,13,13,k[i],mix(k[i],INK,.25),0,.5);D('M-15,118 C-15,96 15,96 15,118Z',ball(-4,106,18,16,'#ffd447','#d99a1c'));E(0,120,4.5,4.5,'#a9704a')});
      bowl(V.w*.33,G+30,.95,'#ff8a5a','seed');basket(V.w*.735,G+34,.9,()=>{at(-22,-54,I.berry,.46);at(20,-56,I.banana,.56);at(0,-60,I.apple,.5)})}
    else bowl(V.w*.12,G+36,.62,'#ff8a5a','seed');
    if(V.w>1100)frame_(V.w*.075,f-330,.95,'#ffe9b0',()=>{D('M-46,20 Q0,4 46,20 L46,37 L-46,37Z','#f2cf62');line([[6,24],[0,-14]],'#a9704a',6);for(const a of[-1.3,-.6,.1,.8,1.4])at(0,-14,()=>D('M0,0 Q14,-14 30,4 Q12,-2 0,0Z','#59bd6b'),1,1,a-1)});
  },
  praxis(w,f){
    at(w?V.w*.43:V.w*.62,f-(w?380:470),()=>{E(3,4,34,34,'#4b2a3d1c');E(0,0,34,34,'#ff9dbb');E(0,0,28,28,'#fff');for(let i=0;i<12;i++)at(0,0,()=>line([[0,-24],[0,-20]],INK,2.4),1,1,i*TAU/12);line([[0,0],[0,-17]],INK,4);line([[0,0],[12,6]],'#d92d68',4);E(0,0,3.6,3.6,INK)},w?1:.8);
    if(w){plant(V.w*.045,G+20,1.35);
      at(V.w*.88,G+16,()=>{shadow(96,12);for(const x of[-76,76]){line([[x,-112],[x,-8]],'#a9b8c8',7);EB(x,-5,8,8,'#5d546c','#2f2838')}for(const y of[-108,-50]){R(-92,y,184,12,6,grad(y,y+12,'#ffffff','#c9d6e2'))}at(-52,-138,I.bandage,.62);at(4,-140,I.salve,.62);at(56,-140,I.syrup,.62);R(-70,-84,60,34,7,'#ffb3ca');at(-40,-67,()=>D(HEART,'#fff'),.24);EB(34,-68,24,18,'#fff','#c9d6e2');EB(58,-66,18,15,'#fff','#c9d6e2')})}
  }
};
