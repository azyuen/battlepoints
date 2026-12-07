import {rect,poly,stroke,oval,gem,gear} from './pixel.mjs';

const width=512,height=144;
const TAU=Math.PI*2;
function surface(w=width){
 const el=document.createElement('canvas');el.width=w;el.height=height;return el;
}
function gradient(c,y,h,top,bottom){
 const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,top);g.addColorStop(1,bottom);
 rect(c,0,y,width,h,g);
}
function ellipse(c,x,y,rx,ry,color,angle=0,weight=1){
 c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);c.strokeStyle=color;c.lineWidth=weight;c.stroke();
}
function ridge(c,base,amplitude,color){
 const points=[[0,height]];
 for(let x=0;x<=width;x+=4)points.push([x,base+Math.cos(x*TAU/128)*amplitude+Math.sin(x*TAU/64)*amplitude*.4]);
 poly(c,color,[...points,[width,height]]);
}
function arch(c,x,y,r,p){
 c.beginPath();c.arc(x,y,r,Math.PI,TAU);c.strokeStyle=p[0];c.lineWidth=7;c.stroke();
 c.strokeStyle=p[3];c.lineWidth=2;c.stroke();
 for(const side of [-1,1]){
  const xx=x+side*r;
  rect(c,xx-3,y,7,118-y,p[1]);rect(c,xx-2,y,2,118-y,p[3]);
  for(let yy=y;yy<117;yy+=12)rect(c,xx-4,yy,9,2,p[2]);
 }
}
function lantern(c,x,y,ink){
 const light=c.createRadialGradient(x,y,1,x,y,15);
 light.addColorStop(0,ink+'80');light.addColorStop(1,ink+'00');
 rect(c,x-15,y-15,30,30,light);
 stroke(c,x,y-9,x,y-4,'#352e35');rect(c,x-3,y-3,6,7,'#363240');
 rect(c,x-2,y-2,4,4,ink);rect(c,x,y-2,1,3,'#ffefc1');rect(c,x-4,y-4,8,2,'#ad9063');
}
function facing(c,x,y,w,h,light,dark){
 const metal=c.createLinearGradient(x,0,x+w,0);
 metal.addColorStop(0,dark);metal.addColorStop(.22,light);metal.addColorStop(.45,dark);metal.addColorStop(1,'#202331');
 rect(c,x,y,w,h,metal);
}
function observatory(c,m,p){
 gradient(c,0,height,'#0a1230','#655784');
 for(let i=0;i<112;i++)rect(c,(i*83)%width,(i*i*13)%78,1+i%2,1,p[3+i%2]);
 oval(c,80,27,14,14,'#c7daef');oval(c,75,23,12,12,'#14233e');
 ridge(c,76,6,'#26334e');gradient(c,88,56,'#364d75','#17283c');
 for(let x=35;x<width;x+=128){
  const y=60;
  oval(m,x,y,29,23,'#334a69');rect(m,x-30,y,60,36,'#222e4a');
  for(let i=-2;i<=2;i++)stroke(m,x,y-23,x+i*12,y,'#7895ab');
  rect(m,x-31,y,62,3,'#c0a576');
  for(let i=-2;i<=2;i++){rect(m,x+i*10-2,y+8,5,15,'#101d38');rect(m,x+i*10-1,y+9,2,9,'#96bed2')}
  for(let j=-2;j<=2;j++){const xx=x+j*11;facing(m,xx,y+3,3,29,'#6f859a','#34425c');rect(m,xx-1,y+30,5,2,'#a5a5a1')}
  for(let j=0;j<5;j++)rect(m,x-26+j*11,y+35,9,2,'#59687d');
  lantern(m,x+22,y+18,'#edbd7a');
  stroke(m,x+48,78,x+48,97,p[3],3);ellipse(m,x+48,68,14,14,p[5]);
  ellipse(m,x+48,68,17,5,p[3],-.5);gem(m,x+48,68,3,p[4],p[2]);
 }
}
function foundry(c,m,p){
 gradient(c,0,height,'#291d30','#ce7652');ridge(c,77,7,'#4a3040');
 for(let x=14;x<width;x+=64){
  rect(c,x,28+x%19,11,66,'#563740');rect(c,x-2,26+x%19,15,3,'#976653');
  poly(c,'#372a37',[[x-13,83],[x+12,65],[x+12,75],[x+42,59],[x+42,97],[x-13,97]]);
  for(let j=0;j<4;j++)rect(c,x+j*7,84,4,4,'#d49668');
 }
 for(let x=25;x<width;x+=128){
  rect(m,x-16,19,8,93,'#332836');rect(m,x-15,19,2,93,'#956751');
  rect(m,x-20,22,105,5,'#65434a');rect(m,x-20,22,105,1,p[5]);
  for(let j=0;j<6;j++)stroke(m,x-17+j*16,35,x-2+j*16,26,'#5c4047',2);
  rect(m,x+11,56,48,51,'#4d3038');arch(m,x+35,78,17,p);
  gradientFurnace(m,x+35,78,p);
  for(let j=0;j<5;j++){rect(m,x+9,60+j*8,6,2,'#ac7459');rect(m,x+56,60+j*8,5,2,'#89634f')}
  facing(m,x-18,22,7,87,'#bd8766','#573f44');
  for(let yy=29;yy<107;yy+=13){rect(m,x-20,yy,11,3,'#69484b');rect(m,x-19,yy,2,1,'#e5bd89')}
  for(let j=0;j<4;j++){const xx=x+19+j*10;rect(m,xx,58,6,1,'#cd8e61');rect(m,xx,103,6,1,'#87594d')}
  stroke(m,x+71,30,x+71,69,'#ad795e');stroke(m,x+74,30,x+74,67,'#62404a');
  ellipse(m,x+72,70,3,4,'#d49b70');
  for(let j=0;j<5;j++)rect(m,x+22+j*6,77,2,23,'#452d37');
 }
}
function gradientFurnace(c,x,y,p){
 const glow=c.createRadialGradient(x,y+13,1,x,y+13,18);
 glow.addColorStop(0,'#fff1a1');glow.addColorStop(.55,p[5]);glow.addColorStop(1,'#823f3c');
 oval(c,x,y+9,15,17,glow);
}
function citadel(c,m,p){
 gradient(c,0,height,'#153c4e','#216260');
 for(let x=-40;x<width;x+=64)poly(c,'#26545c',[[x,0],[x+18,0],[x+84,101],[x+57,98]]);
 ridge(c,90,7,'#234751');ridge(c,106,4,'#193b42');
 for(let x=34;x<width;x+=128){
  arch(m,x,53,25,p);
  for(let i=0;i<=10;i++){
   const a=Math.PI+i*Math.PI/10;
   stroke(m,x+Math.cos(a)*23,53+Math.sin(a)*23,x+Math.cos(a)*28,53+Math.sin(a)*28,'#203e48',2);
  }
  for(const side of [-1,1]){
   const xx=x+side*25;facing(m,xx-4,55,8,52,'#65887f','#294a52');
   for(let yy=57;yy<107;yy+=11){rect(m,xx-5,yy,10,2,'#335c60');rect(m,xx-3,yy+2,5,1,'#6d9489')}
   for(let i=0;i<6;i++){const yy=49+i*3;rect(m,xx+side*Math.sin(i)*3,yy,2+i%3,2,'#739a79')}
  }
  gem(m,x,28,4,'#a1c7ab','#547d78');
  for(let i=0;i<10;i++){const y=43+i*4;rect(m,x-25+Math.sin(i)*2,y,2,5,'#628d76')}
  poly(m,'#335c62',[[x+49,102],[x+51,65],[x+58,54],[x+66,66],[x+68,102]]);
  poly(m,'#52827d',[[x+51,65],[x+58,54],[x+59,85],[x+53,92]]);
  for(let j=0;j<4;j++)rect(m,x+55,73+j*6,6-j,1,p[4]);
  for(let j=0;j<12;j++){const xx=x-26+j*5;stroke(m,xx,108,xx+Math.sin(j)*4,102-j%5*2,'#467669',2)}
 }
}
function skybridge(c,m,p){
 gradient(c,0,height,'#405582','#efc998');oval(c,79,26,15,15,'#f7deab');
 ridge(c,97,8,'#a8a4b2');ridge(c,111,5,'#84849b');
 for(let x=32;x<width;x+=128){
  for(let i=0;i<6;i++)oval(c,x+i*7,48+x%17+Math.sin(i)*3,9,3,'#bac0cc');
  poly(m,'#515975',[[x-23,66],[x+24,64],[x+13,80],[x+3,85],[x-2,98],[x-10,81]]);
  poly(m,'#76758d',[[x-23,66],[x,65],[x-2,91],[x-9,78]]);
  rect(m,x-23,63,47,3,'#b6a99c');
  rect(m,x-5,35,10,28,p[2]);poly(m,'#555973',[[x-10,36],[x,22],[x+10,36]]);
  for(let yy=38;yy<63;yy+=5)rect(m,x-5,yy,10,1,'#65677e');
  for(const side of [-1,1]){const xx=x+side*18;facing(m,xx-2,57,4,7,'#f2c48d','#797384');rect(m,xx-3,56,6,2,p[4])}
  for(let i=0;i<7;i++){const xx=x-20+i*6,deep=4+(i*7)%14;stroke(m,xx,68,xx-2,68+deep,'#777389')}
  rect(m,x-1,40,3,10,p[0]);rect(m,x-7,54,14,2,p[4]);
  for(let i=0;i<31;i++){const xx=x+23+i*2,y=64+Math.sin(i*Math.PI/30)*9;rect(m,xx,y,2,1,p[2]);if(i%3===0)rect(m,xx,y-4,1,4,p[2])}
 }
}
function palace(c,m,p){
 gradient(c,0,height,'#201831','#766083');
 for(let i=0;i<105;i++)rect(c,(i*79)%width,(i*i*7)%96,1,1,p[3]);
 for(let x=43;x<width;x+=128){
  arch(m,x,48,32,p);
  for(const side of [-1,1]){
   const xx=x+side*32;facing(m,xx-4,50,9,60,'#a2869c','#43334e');
   for(const yy of [50,55,100,107]){rect(m,xx-6,yy,12,3,'#69546b');rect(m,xx-6,yy,12,1,'#bc9e8e')}
   lantern(m,xx,73,'#e7b26e');
  }
  for(let i=0;i<8;i++){const a=i*Math.PI/4;gem(m,x+Math.cos(a)*27,48+Math.sin(a)*27,2,p[5],p[2])}
  ellipse(m,x,48,24,24,'#aa8b87');ellipse(m,x,48,21,21,p[2]);
  for(let i=0;i<12;i++){const a=i*TAU/12;stroke(m,x+Math.sin(a)*18,48-Math.cos(a)*18,x+Math.sin(a)*21,48-Math.cos(a)*21,p[5])}
  for(const side of [-1,1]){
   const xx=x+side*33;poly(m,'#714459',[[xx-5,20],[xx+5,20],[xx+5,48],[xx,43],[xx-5,49]]);rect(m,xx-7,19,14,2,p[5]);
  }
  poly(m,'#57415f',[[x+48,115],[x+52,55],[x+64,39],[x+74,57],[x+78,115]]);
  poly(m,'#95788f',[[x+52,55],[x+64,39],[x+60,93],[x+54,83]]);
 }
}
const painters={observatory,foundry,citadel,skybridge,palace};
export const hasHall=id=>Object.hasOwn(painters,id);
const murals=new Map();
function mural(id,p){
 if(!murals.has(id)){
  const sheets=[surface(),surface()];
  painters[id](...sheets.map(s=>s.getContext('2d')),p);
  murals.set(id,sheets);
 }
 return murals.get(id);
}

// The same two painted planes feed Phaser and immediate/offline fallback frames.
let scene,started=false;
function startScene(){
 if(started)return;
 started=true;
 const script=document.createElement('script');
 script.src=new URL('./vendor/phaser.min.js',import.meta.url);
 script.onload=bootScene;document.head.append(script);
}
function bootScene(){
 const P=window.Phaser;
 new P.Game({type:P.CANVAS,width:256,height,parent:null,canvas:surface(256),banner:false,
  audio:{noAudio:true},input:{keyboard:false,mouse:false,touch:false,gamepad:false},pixelArt:true,
  callbacks:{postBoot(game){game.canvas.remove();game.loop.sleep()}},
  scene:{create(){scene=this;this.planes=[0,1].map(()=>this.add.image(0,0,'__DEFAULT').setOrigin(0))}}
 });
}
function drawPlanes(c,id,sheets,offsets){
 startScene();
 if(scene){
  for(let i=0;i<2;i++){
   const key=id+'-'+i;
   if(!scene.textures.exists(key))scene.textures.addCanvas(key,sheets[i]);
   scene.planes[i].setTexture(key).setX(-offsets[i]);
  }
  const game=scene.game;
  game.renderer.preRender();game.scene.render(game.renderer);game.renderer.postRender();
  c.drawImage(game.canvas,0,0);
 }else sheets.forEach((sheet,i)=>c.drawImage(sheet,-offsets[i],0));
}
export function chronosiaHall(c,id,p,pan,t){
 const far=Math.round(pan*.26)%240,near=Math.round(pan*.55)%240;
 drawPlanes(c,id,mural(id,p),[far,near]);
 if(id==='palace'){
  for(let x=43-near;x<286;x+=128){
   stroke(c,x,48,x+Math.sin(t*.5)*16,48-Math.cos(t*.5)*16,p[5]);
   stroke(c,x,48,x+Math.sin(t*.10+2)*10,48-Math.cos(t*.10+2)*10,p[4],2);
  }
 }else if(id==='foundry'){
  for(let x=60-near;x<273;x+=128){
   gear(c,x-27,36,9,t*.6,p[3],p[0]);gear(c,x-12,39,6,-t*.9,p[5],p[0]);
   for(let i=0;i<9;i++){const age=(t*.4+i*.37)%1;rect(c,x+Math.sin(age*6+i)*7,88-age*28,1,2,p[5])}
  }
 }else if(id==='citadel'){
  for(let i=0;i<15;i++){const y=99-(i*17+t*(3+i%4))%95;ellipse(c,(i*37+Math.sin(t+i)*3+256-near)%256,y,1+i%2,2,p[3])}
 }else if(id==='skybridge'){
  for(let x=32-near;x<270;x+=128){stroke(c,x,24,x,14,p[1]);poly(c,p[5],[[x,14],[x+12,15+Math.sin(t*3)*2],[x+7,19],[x,18]])}
 }else{
  for(let i=0;i<25;i++)rect(c,(i*43+Math.sin(t+i)*5+256-far)%256,91+i%15,3+i%8,1,p[3]);
 }
}
