import {prop} from './machinery-art.mjs';
// Tide Observatory: a sealed, submerged lunar research station.
// Raster artwork at the existing 256px world resolution. Static planes are
// composited by the Chronosia Phaser renderer; moving details stay in world space.
import {paintedHallActive} from './hall-backdrops.mjs';
import {rect,poly,oval,stroke,gem,sparkle,ease} from './pixel.mjs';
const navy='#092438',deep='#103b50',teal='#237c86',aqua='#8bf4e7',gold='#d8ad69',bronze='#765b48',pink='#d17fa5',TAU=Math.PI*2;
const mod=(x,n)=>((x%n)+n)%n;
function ring(c,x,y,rx,ry,ink,w=1,a=0){
 c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.strokeStyle=ink;c.lineWidth=w;c.stroke();
}
function coral(c,x,y,s=1,ink=pink){
 for(let i=-2;i<=2;i++){const X=x+i*4*s,Y=y-(9+((i+3)*7)%12)*s;
 stroke(c,x,y,X,Y,navy,3*s);stroke(c,x,y-1,X,Y,ink,2*s);
 stroke(c,X,Y+4*s,X+i*2*s,Y-4*s,ink,s);rect(c,X,Y,s+1,s+1,'#f6c2bf');
 }
}
function fish(c,x,y,s,ink,dir){
 poly(c,ink,[[x-5*s,y],[x-2*s,y-3*s],[x+4*s,y-2*s],[x+7*s,y-5*s*dir],[x+7*s,y+4*s*dir],[x+4*s,y+s],[x-2*s,y+3*s]]);
}
export function paintTide(c,m){
 const g=c.createLinearGradient(0,0,0,144);g.addColorStop(0,'#146b83');g.addColorStop(.32,'#10516c');g.addColorStop(1,'#061e35');rect(c,0,0,512,144,g);
 for(let i=0;i<11;i++){const x=i*53-22;poly(c,'#20647c',[[x,0],[x+13,0],[x+56,99],[x+38,78]])}
 // Distant reef and drowned astronomical ruins, not the tower's repeated arches.
 for(let i=0;i<24;i++){const x=i*23-8,y=79+(i*19)%29;poly(c,i%3?'#103c52':'#16475d',[[x-14,126],[x-9,y+9],[x,y],[x+9,y+5],[x+19,126]])}
 for(const x of [26,185,350,474]){
 rect(c,x,65,14,49,'#0c3348');rect(c,x-4,63,22,4,'#1a5165');
 rect(c,x+4,57,6,7,'#17485c');rect(c,x+2,68,2,34,'#20596c');
 }
 for(let i=0;i<100;i++)rect(c,(i*71)%512,(i*i*19)%108,1+(i%9===0?1:0),1,i%3?'#28657b':'#498ca0');
 // A panoramic glass gallery: broad uninterrupted view, low curved ribs and bronze rivets.
 for(let x=-60;x<540;x+=176){
  c.save();c.globalAlpha=.55;ring(c,x+88,1,88,24,'#74bdc4',1);c.restore();
  poly(m,'#082c3e',[[x,0],[x+15,0],[x+30,13],[x+31,101],[x+18,119],[x+5,119],[x+19,100],[x+18,15]]);
  stroke(m,x+12,0,x+24,15,'#729e9e',3);rect(m,x+22,15,4,87,'#507b82');
  rect(m,x+26,17,2,84,bronze);rect(m,x+19,23,2,69,'#94c1bb');
  for(let y=23;y<103;y+=17){rect(m,x+19,y,10,3,'#173e51');rect(m,x+21,y,2,1,gold)}
  poly(m,deep,[[x+10,119],[x+19,102],[x+34,102],[x+44,119]]);rect(m,x+17,105,18,2,gold);
 }
 rect(m,0,0,512,7,navy);rect(m,0,7,512,2,bronze);rect(m,0,9,512,1,'#78abb0');
 rect(m,0,103,512,4,'#103c4c');rect(m,0,103,512,1,'#589a9d');
 for(let x=0;x<512;x+=32){rect(m,x,106,23,2,'#36656a');rect(m,x+5,106,2,1,gold)}
 for(const x of [55,196,321,445]){coral(m,x,118,.7);coral(m,x+12,119,.5,'#41b9b5')}
 // Inlaid celestial map and moon lens embedded in the glass gallery.
 for(const x of [118,294,470]){
 ring(m,x,36,19,19,'#50888b');ring(m,x,36,15,15,'#427478');
 for(let i=0;i<8;i++){const a=i*TAU/8;rect(m,x+Math.cos(a)*16,yMoon(a),2,2,'#86aaa2')}
 oval(m,x,36,7,7,'#8dc6c0');oval(m,x+3,34,7,7,'#19576b');
 }
}
function yMoon(a){return 36+Math.sin(a)*16}
export function tideAtmosphere(c,t,far,near){
 c.save();
 // Exterior silhouettes and moving light through the glass. Low alpha keeps the
 // foreground character, equipment and actual question interface legible.
 for(let i=0;i<5;i++){const x=mod(i*91+t*(3+i%2)-far,350)-40,y=24+i*14;
 c.globalAlpha=.10;poly(c,'#a0f9ee',[[x,10],[x+8,10],[x+54,y+45],[x+39,y+45]])}
 c.globalAlpha=.55;
 for(let i=0;i<4;i++){const x=mod(i*87-t*(5+i%3)-far,330)-25,y=38+i%3*19+Math.sin(t+i)*3;
 if(i===0){poly(c,'#092b41',[[x-17,y],[x-5,y-9],[x+6,y-5],[x+17,y],[x+6,y+4],[x-4,y+8]]);stroke(c,x+15,y,x+27,y+6,'#092b41')}
 else for(let j=0;j<5;j++)fish(c,x+j*7,y+(j*3)%7,.65,'#0b344b',1);
 }
 for(let i=0;i<18;i++){const x=mod(i*67-near+Math.sin(t+i)*3,256),y=12+mod(105-i*17-t*(4+i%4),91);
 c.globalAlpha=.30+i%3*.13;ring(c,x,y,1+i%2,1+i%2,'#a2ebe4');}
 c.restore();
}
export function tideFloor(c,x,y,w,t=0){
 if(paintedHallActive('observatory'))return;
 rect(c,x,y,w,30,navy);rect(c,x,y,w,4,'#438b8c');rect(c,x,y,w,1,aqua);rect(c,x,y+4,w,2,bronze);
 for(let i=0;i<w;i+=24){const xx=x+i;rect(c,xx+2,y+7,20,5,'#23525d');rect(c,xx+3,y+7,18,1,'#54878b');rect(c,xx+10,y+1,2,2,gold)}
 for(let i=0;i<w;i+=41){const xx=x+i+8;rect(c,xx,y+13,18,15,'#0c4054');rect(c,xx+2,y+13,14,1,'#479a9f');
  for(let j=0;j<5;j++){const Y=y+15+mod(j*5+t*13,13);rect(c,xx+2+j*3,Y,1,3,'#36a7b6')}
 }
}
function pedestal(c,x,y){
 poly(c,navy,[[x-15,118],[x-12,y],[x+12,y],[x+16,118]]);
 rect(c,x-9,y+5,18,117-y-5,'#28616b');rect(c,x-8,y+6,2,110-y,'#75a6a1');
 rect(c,x-17,115,34,3,bronze);rect(c,x-15,114,30,1,gold);rect(c,x-12,y,24,3,gold);
}
function pearl(c,x,y,r,energy){
 const g=c.createRadialGradient(x,y,1,x,y,r+13);g.addColorStop(0,'rgba(97,255,234,.38)');g.addColorStop(1,'rgba(97,255,234,0)');rect(c,x-r-13,y-r-13,2*r+26,2*r+26,g);
 oval(c,x,y,r,r,navy);oval(c,x,y,r-2,r-2,'#176b84');oval(c,x-3,y-3,r*.55,r*.48,energy?aqua:'#4cb3be');
 for(let i=0;i<7;i++)rect(c,x-r+3+i*2,y+Math.sin(i*.8)*3,2,1,'#9ceade');
}
function armillary(c,x,y,t,charge=0){
 if(prop(c,'tide','arm',x,119,48,70,charge))return;
 pedestal(c,x,y+24);pearl(c,x,y,13,charge>.3);
 ring(c,x,y,28,25,navy,4);ring(c,x,y,27,24,bronze,3);ring(c,x,y,27,24,gold,1);
 const a=t*.5+charge*7;ring(c,x,y,31,7+7*Math.abs(Math.sin(a)),bronze,4,a*.55);
 ring(c,x,y,31,7+7*Math.abs(Math.sin(a)),gold,2,a*.55);
 for(let i=0;i<4;i++){const b=a+i*TAU/4;gem(c,x+Math.cos(b)*26,y+Math.sin(b)*23,3,charge?aqua:gold,bronze)}
}
function iris(c,x,y,t,open){
 if(prop(c,'tide','iris',x,119,73,82,open))return;
 oval(c,x,y,34,39,navy);oval(c,x,y,31,36,bronze);oval(c,x,y,28,33,'#143c52');
 ring(c,x,y,29,34,gold,2);ring(c,x,y,25,30,'#588c88');
 for(let i=0;i<8;i++){const a=i*TAU/8;const X=x+Math.cos(a)*30,Y=y+Math.sin(a)*35;gem(c,X,Y,2,open?aqua:gold,navy)}
 c.save();c.beginPath();c.ellipse(x,y,24,29,0,0,TAU);c.clip();
 rect(c,x-28,y-30,56,60,'#0d5065');
 for(let i=0;i<6;i++){const a=i*TAU/6+open*.5;c.save();c.translate(x,y);c.rotate(a);c.translate(0,-open*30);
 poly(c,'#255461',[[-25,-29],[24,-29],[15,-9],[0,4],[-16,-11]]);stroke(c,-19,-22,0,3,bronze,2);stroke(c,0,3,15,-9,gold);c.restore()}
 c.restore();if(open<.8)gem(c,x,y,6,open?aqua:gold,navy);
}
function fin(c,pts,ink){poly(c,navy,pts);poly(c,ink,pts.map(([x,y],i)=>[x*.90,y*.90]));}
const atlas=typeof Image==='undefined'?null:new Image();
if(atlas)atlas.src=new URL('./tide-observatory-enemies.png',import.meta.url).href;
const frames={
 ray:[[0,0,378,283,193,270],[378,0,788,283,594,270],[788,0,1199,283,989,270]],
 jelly:[[0,283,378,584,193,580],[378,283,788,584,594,580],[788,283,1199,584,989,580]],
 crab:[[0,584,378,837,193,830],[378,584,788,837,594,830],[788,584,1199,837,989,830]],
 leviathan:[[0,837,378,1312,193,1278],[378,837,788,1312,594,1278],[788,837,1199,1312,989,1278]]
};
function atlasEnemy(c,kind,pose,x,y,t){
 if(!atlas||!atlas.complete||atlas.naturalWidth!==1199||atlas.naturalHeight!==1312)return false;
 const [l,a,r,b,ax,ay]=frames[kind][pose==='attack'?1:pose==='hit'?2:0];
 const scale={ray:.15,jelly:.15,crab:.17,leviathan:.205}[kind];
 const hover=kind==='ray'||kind==='jelly'?8+Math.sin(t*3)*2:0;
 c.save();c.imageSmoothingEnabled=false;c.drawImage(atlas,l,a,r-l,b-a,Math.round(x+(l-ax)*scale),Math.round(y-hover+(a-ay)*scale),(r-l)*scale,(b-a)*scale);c.restore();return true;
}

export function tideEnemy(c,kind,pose,x,y,t){
 if(atlasEnemy(c,kind,pose,x,y,t))return;
 const attack=pose==='attack',hit=pose==='hit';c.save();c.translate(x+(hit?5:attack?-4:0),y);
 if(kind==='jelly'){
 c.translate(0,-15+Math.sin(t*3)*3);oval(c,0,2,17,4,'#12364a');
 for(let i=-2;i<=2;i++){const X=i*6;let a=X,b=-7;for(let j=1;j<5;j++){const Y=-7+j*5,XX=X+Math.sin(t*4+i+j*.7)*(attack?7:3);stroke(c,a,b,XX,Y,navy,3);stroke(c,a,b,XX,Y,i%2?'#ac80df':'#58c9d5');a=XX;b=Y}}
 oval(c,0,-16,18,14,navy);oval(c,0,-16,16,12,'#5558a3');oval(c,-3,-20,12,7,'#8a83ce');
 stroke(c,-13,-19,-4,-25,'#c2d9ff',2);rect(c,-18,-10,36,4,'#292f61');
 for(const e of [-8,4]){rect(c,e,-15,5,5,hit?'#fff0be':aqua);rect(c,e+1,-14,2,2,'#fffef0')}
 }else if(kind==='ray'){
 c.translate(0,-23+Math.sin(t*3)*4);const f=Math.sin(t*4)*7;
 fin(c,[[-29,-4+f],[-11,-16],[4,-11],[26,-2-f],[13,12],[4,5],[-6,12]],'#377f9c');
 stroke(c,-23,-4+f,-8,-11,'#a0e9d7',2);stroke(c,9,-7,22,-2-f,'#66c1ca',2);
 poly(c,'#25506f',[[-13,-8],[5,-12],[15,-1],[4,10],[-12,7],[-20,0]]);
 gem(c,-4,-3,5,hit?'#fff0be':aqua,bronze);stroke(c,12,3,30,14+f,'#397d94',3);
 for(const e of [-13,-6])rect(c,e,-5,3,2,'#fff5c6');
 }else{
 oval(c,0,-1,24,4,navy);
 for(const s of [-1,1]){for(let i=0;i<3;i++){const X=s*(9+i*6),Y=-6-i%2*3;stroke(c,s*7,-15,X,Y,'#2b3a55',5);stroke(c,X,Y,X+s*3,-2,'#9c747b',3)}
 const X=s*(20+(attack?4:0));stroke(c,s*9,-16,X,-22,'#7e536a',6);
 oval(c,X,-24,8,8,navy);oval(c,X,-24,6,6,'#b87987');poly(c,navy,[[X-3,-32],[X+3,-32],[X,-24]]);}
 oval(c,0,-16,17,13,navy);oval(c,0,-17,14,11,'#835770');oval(c,-3,-21,10,5,'#c28993');
 for(let i=-1;i<=1;i++)gem(c,i*8,-18-Math.abs(i)*3,4,hit?'#fff0be':aqua,'#394c68');
 rect(c,-9,-12,5,3,'#ffecc1');rect(c,3,-12,5,3,'#ffecc1');
 }
 if(attack){for(let i=0;i<4;i++)sparkle(c,-22-i*5,-18+Math.sin(t*5+i)*5,aqua)}
 c.restore();
}
function ward(c,s,kind,x,h,hit,move){
 s.target=[x,kind==='ray'?82:91];if(hit<.99){c.save();c.globalAlpha=1-hit;tideEnemy(c,kind,s.failed?'attack':hit>0?'hit':'idle',x+hit*15,117,s.t);c.restore()}
 if(hit>0&&hit<1)for(let i=0;i<10;i++)sparkle(c,x+Math.cos(i*2.4)*hit*32,91+Math.sin(i*2.4)*hit*24,aqua);
 h.x+=move*84;h.pose=move?'walk':s.u?'attack':'idle';
}
export function tideEncounter(c,s,h){
 const {step,t,failed}=s,u=failed?0:s.u,hit=ease(u,3/6.4,.76),move=ease(u,.77,.94);
 tideFloor(c,-18,119,300,t);
 if(step===0){armillary(c,130,69,t,hit);iris(c,204,79,t,hit);s.target=[130,69];h.x+=move*92;h.pose=move?'walk':u?'attack':'idle'}
 else if(step===1||step===3){
  const x=step===1?174:182,y=step===1?101:77;
  if(!prop(c,'tide',step===1?'wheel':'lift',x,119,step===1?42:65,step===1?43:83,hit)){
  pedestal(c,x,104);ring(c,x,y,19,17,bronze,3);ring(c,x,y,18,16,gold);
  for(let i=0;i<6;i++){const a=t*.9+hit*6+i*TAU/6;stroke(c,x,y,x+Math.cos(a)*15,y+Math.sin(a)*14,gold,2)}
  pearl(c,x,y,6,hit>0);}s.target=[x,y];
  for(let i=0;i<6;i++){const X=110+i*12,Y=119-(step===3?hit*22:hit*Math.sin(i/5*Math.PI)*9);
   if(!prop(c,'tide','platform',X+5,Y,12,7)) {rect(c,X,Y-4,11,4,'#345c6b');rect(c,X,Y-4,10,1,aqua)}}
  h.x+=move*83;h.y-=step===3?Math.sin(move*Math.PI)*20:Math.sin(move*Math.PI)*8;h.pose=move?'walk':u?'attack':'idle';
 }else if(step===2)ward(c,s,'jelly',178,h,hit,move);
 else if(step===4){armillary(c,215,63,t,hit);ward(c,s,'ray',165,h,hit,move)}
 else if(step===5)ward(c,s,'crab',180,h,hit,move);
 else{
  if(!prop(c,'tide','pearl',179,119,66,76,hit)) {pedestal(c,179,100);const a=hit*14;
  for(const side of [-1,1]){const X=179+side*(10+a);poly(c,'#316b79',[[X,99],[X+side*17,84],[X+side*13,68],[X,79],[X-side*7,91]]);stroke(c,X,96,X+side*11,77,gold,2)}
  pearl(c,179,86-hit*18,9,hit>0);}s.target=[179,86];h.x+=move*67;h.pose=move?'walk':u?'attack':'idle';
 }
 if(!failed&&hit>0&&hit<1){const [x,y]=s.target;for(let i=0;i<8;i++)sparkle(c,x+Math.cos(i*TAU/8)*hit*25,y+Math.sin(i*TAU/8)*hit*20,aqua)}
}
// Large, left-facing sea dragon with a sinuous tail and luminous fins.
// Local coordinates match the shared boss camera and party spell target.
export function tideLeviathan(c,{t,u=0,pose}){
 if(atlasEnemy(c,'leviathan',pose||(u>.2&&u<.62?'attack':'idle'),0,89,t))return;
 const hit=pose==='hit',attack=pose==='attack';c.save();c.translate(hit?4:attack?-7:0,Math.sin(t*1.8)*2);
 const nodes=Array.from({length:12},(_,i)=>[18+Math.sin(i*.46+t*.9)*12+i*.75,24+i*5]);
 for(let i=nodes.length-1;i>0;i--){const [x,y]=nodes[i],r=12-i*.62;
 oval(c,x,y,r+3,r+1,navy);oval(c,x,y,r,r-1,'#235878');oval(c,x-3,y-2,r*.68,r*.55,'#408fa0');if(i%2===0)gem(c,x+7,y-4,4,aqua,'#357580');
 }
 const [tx,ty]=nodes.at(-1);poly(c,navy,[[tx-6,ty],[tx+9,ty-11],[tx+20,ty-6],[tx+7,ty+3],[tx+15,ty+12],[tx-3,ty+6]]);
 stroke(c,tx,ty,tx+13,ty-5,'#71d5d0',2);stroke(c,tx,ty,tx+9,ty+9,'#559fae',2);
 const f=Math.sin(t*3)*5;
 fin(c,[[0,28],[-29,14+f],[-24,33],[-36,51+f],[-10,43],[5,37]],'#357991');
 stroke(c,-27,17+f,-8,35,'#a8ece1',2);stroke(c,-31,46+f,-8,37,'#6db1c0',2);
 fin(c,[[15,24],[28,4-f],[39,12],[32,24],[45,38+f],[19,36]],'#2d637e');
 poly(c,navy,[[-32,22],[-23,13],[-14,9],[-15,-3],[-5,7],[5,-2],[9,12],[22,19],[18,37],[-7,42],[-23,34],[-34,31]]);
 poly(c,'#327b91',[[-29,23],[-20,15],[-9,12],[5,14],[15,20],[12,33],[-7,37],[-23,31],[-31,29]]);
 poly(c,'#65aeb5',[[-24,21],[-17,15],[-4,14],[8,20],[-4,25],[-19,24]]);
 stroke(c,-30,29,-12,31,'#0b263c',2);for(let i=0;i<4;i++)rect(c,-26+i*4,29,2,2,'#d3ecda');
 rect(c,-17,19,7,4,hit?'#fff0be':'#ffda88');rect(c,-16,19,2,3,navy);
 gem(c,2,26,7,hit?'#fff0be':aqua,bronze);stroke(c,-12,11,-18,1,'#d4b379',2);stroke(c,3,13,7,2,'#d4b379',2);
 for(let i=0;i<5;i++){const a=t*.8+i*TAU/5;sparkle(c,-1+Math.cos(a)*32,33+Math.sin(a)*21,aqua)}
 if(attack||u>.2&&u<.62){for(let i=0;i<18;i++){const x=-30-i*3,y=34+Math.sin(i*.5-t*6)*8;rect(c,x,y,3,2,aqua)}}
 c.restore();
}

export const tideArtReady=atlas?new Promise(resolve=>{if(atlas.complete)resolve();else{atlas.addEventListener('load',resolve,{once:true});atlas.addEventListener('error',resolve,{once:true})}}):Promise.resolve();
