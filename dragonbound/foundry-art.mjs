// Brass Foundry: industrial ironworks, brass machinery and molten channels.
// The two static planes are shared by Phaser and its offline canvas fallback.
import {rect,poly,oval,stroke,gem,sparkle,ease,gear} from './pixel.mjs';
const ink='#1b252c',iron='#303b40',steel='#536168',edge='#859294',brass='#a97643',gold='#e8bc72',light='#fff1b3',copper='#8a4b36',heat='#ed883e',lava='#ffbe54',TAU=Math.PI*2;
const mod=(x,n)=>((x%n)+n)%n;
function ring(c,x,y,rx,ry,color,w=1){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.strokeStyle=color;c.lineWidth=w;c.stroke();
}
function glow(c,x,y,r,color='#ff9c44'){
 const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,color+'65');g.addColorStop(1,color+'00');rect(c,x-r,y-r,r*2,r*2,g);
}
function plate(c,x,y,w,h,metal=brass){
 poly(c,ink,[[x+3,y],[x+w-4,y],[x+w,y+4],[x+w,y+h-4],[x+w-4,y+h],[x+3,y+h],[x,y+h-3],[x,y+3]]);
 poly(c,metal,[[x+4,y+2],[x+w-4,y+2],[x+w-2,y+4],[x+w-2,y+h-5],[x+w-4,y+h-2],[x+4,y+h-2],[x+2,y+h-4],[x+2,y+4]]);
 rect(c,x+4,y+3,w-8,1,gold);rect(c,x+3,y+5,1,h-10,edge);rect(c,x+5,y+h-4,w-10,2,copper);
 for(const X of [x+5,x+w-6])for(const Y of [y+5,y+h-6])rect(c,X,Y,2,2,ink);
}
function tube(c,pts,w=8){
 for(let i=1;i<pts.length;i++){const [x,y]=pts[i-1],[X,Y]=pts[i];stroke(c,x,y,X,Y,ink,w+3);stroke(c,x+1,y+1,X+1,Y+1,brass,w);stroke(c,x+2,y+2,X+2,Y+2,gold,2);}
}
function crucible(c,x,y,w,h){
 poly(c,ink,[[x-3,y-4],[x+w+3,y-4],[x+w-7,y+h],[x+9,y+h]]);
 poly(c,'#6c493c',[[x,y],[x+w,y],[x+w-9,y+h-3],[x+11,y+h-3]]);
 oval(c,x+w/2,y,w/2+2,5,ink);oval(c,x+w/2,y-1,w/2-2,3,heat);
 rect(c,x+5,y+8,w-10,3,brass);rect(c,x+9,y+h-6,w-18,2,gold);
}
export function paintFoundry(c,m){
 const g=c.createLinearGradient(0,0,0,144);g.addColorStop(0,'#19272f');g.addColorStop(.57,'#3e4040');g.addColorStop(1,'#9b4e30');rect(c,0,0,512,144,g);
 // Distant furnace banks, overhead smoke vents and silhouettes of a second assembly line.
 for(let i=0;i<8;i++){const x=i*73-12,y=38+(i*19)%28;
  rect(c,x,y,39,85-y,'#263238');poly(c,'#263238',[[x-5,y],[x+20,y-13],[x+44,y]]);
  rect(c,x+9,y-24,9,25,'#263238');rect(c,x+7,y-25,13,3,'#41494a');
  for(let j=0;j<3;j++){rect(c,x+6+j*10,y+15,5,13,'#151f26');rect(c,x+7+j*10,y+20,3,7,'#a85c35');}
 }
 rect(c,0,90,512,4,'#222d32');rect(c,0,94,512,7,'#503b31');rect(c,0,96,512,2,'#d26a34');
 for(let x=0;x<512;x+=23){stroke(c,x,89,x+12,100,'#303b40',2)}
 // Long horizontal gantry, irregular supports, diagonal trusses, hanging crane hooks.
 rect(m,0,8,512,7,ink);rect(m,0,9,512,2,edge);rect(m,0,14,512,2,brass);
 for(let x=-16;x<512;x+=40){stroke(m,x,16,x+20,34,iron,3);stroke(m,x+20,34,x+40,16,iron,3)}
 rect(m,0,33,512,3,steel);rect(m,0,33,512,1,edge);
 for(const x of [7,143,327,485]){
  rect(m,x,15,13,104,ink);rect(m,x+2,16,9,103,steel);rect(m,x+3,17,2,98,edge);rect(m,x+8,16,2,102,iron);
  for(let y=22;y<117;y+=23){rect(m,x-2,y,17,4,iron);rect(m,x,y,13,1,brass);rect(m,x+2,y+1,2,2,gold)}
 }
 // Large spaced industrial machines rather than repeated doors.
 for(const x of [45,236,403]){
  tube(m,[[x+8,18],[x+8,45],[x+32,45],[x+32,62]],7);
  plate(m,x,53,49,52,iron);oval(m,x+24,74,19,18,ink);oval(m,x+24,74,16,15,copper);
  glow(m,x+24,78,22);oval(m,x+24,74,12,11,heat);oval(m,x+24,76,7,6,lava);
  for(let j=0;j<5;j++)rect(m,x+11+j*6,62,2,25,ink);
  rect(m,x+4,103,42,3,steel);rect(m,x+5,104,39,1,edge);
 }
 for(const x of [113,192,360,464]){
  tube(m,[[x,36],[x,69],[x+10,69]],5);
  plate(m,x-8,76,25,24,copper);rect(m,x-4,82,16,5,ink);rect(m,x-3,83,10,2,heat);
 }
 for(const x of [167,292,447]){rect(m,x-9,18,18,7,ink);rect(m,x-7,19,14,3,brass);for(let y=25;y<55;y+=4){rect(m,x,y,2,3,steel);rect(m,x+1,y,1,2,gold)}ring(m,x+2,56,4,5,brass,2)}
 rect(m,0,110,512,3,iron);rect(m,0,110,512,1,edge);
 for(let i=0;i<75;i++)rect(c,(i*71)%512,(i*i*17)%108,1,1,'#59605a');
}
export function foundryAtmosphere(c,t,far,near){
 c.save();
 for(const X of [69,260,427]){const x=X-near;if(x<-30||x>286)continue;
  glow(c,x,77,22+Math.sin(t*1.3)*2);
  for(let i=0;i<9;i++){const age=mod(t*.35+i*.19,1);c.globalAlpha=(1-age)*.62;rect(c,x+Math.sin(i+age*4)*11,90-age*48,1+(i%4===0),1,i%3?heat:light)}
 }
 for(let i=0;i<8;i++){const x=mod(i*79+t*3-far,330)-36,y=13+i%3*9+Math.sin(t+i)*3;c.globalAlpha=.09;oval(c,x,y,14+i%4*3,5,edge)}
 c.restore();
}
export function foundryFloor(c,x,y,w,t=0){
 rect(c,x,y,w,30,ink);rect(c,x,y,w,4,steel);rect(c,x,y,w,1,edge);rect(c,x,y+4,w,1,brass);
 for(let i=0;i<w;i+=26){rect(c,x+i+1,y+1,22,2,iron);rect(c,x+i+3,y+1,2,1,gold)}
 rect(c,x,y+8,w,4,copper);rect(c,x,y+10,w,1,heat);
 for(let i=0;i<w;i+=24){stroke(c,x+i,y+13,x+i+11,y+24,steel,3);stroke(c,x+i+11,y+24,x+i+22,y+13,steel,3)}
 for(let i=0;i<w;i+=36){rect(c,x+i,y+5,4,17,iron);rect(c,x+i+1,y+6,1,15,edge)}
 rect(c,x,y+25,w,5,'#7d3e2e');for(let i=0;i<w;i+=12)rect(c,x+i,y+26+Math.sin(i+t*3),9,1,heat);
}
function gauge(c,x,y,t,charge){
 oval(c,x,y,17,17,ink);oval(c,x,y,15,15,brass);oval(c,x,y,12,12,'#ead5a7');
 for(let i=0;i<9;i++){const a=Math.PI*.8+i*Math.PI*1.4/8;stroke(c,x+Math.cos(a)*9,y+Math.sin(a)*9,x+Math.cos(a)*11,y+Math.sin(a)*11,iron)}
 const a=2.6+charge*3.7+Math.sin(t*1.8)*.045;stroke(c,x,y,x+Math.cos(a)*9,y+Math.sin(a)*9,copper,2);oval(c,x,y,2,2,ink);
}
function valve(c,x,y,t,charge){
 plate(c,x-12,y+12,24,117-y-12,iron);tube(c,[[x-24,y+9],[x-24,y],[x-12,y]],5);
 gauge(c,x,y,t,charge);gear(c,x,y+25,7,t*.3+charge*4,brass,ink);
}
function gate(c,x,y,open){
 plate(c,x-25,y-39,50,80,iron);rect(c,x-19,y-31,38,70,ink);glow(c,x,y+10,22);rect(c,x-17,y-29,34,66,'#654335');
 for(const sign of [-1,1]){c.save();c.beginPath();c.rect(x-18,y-30,36,68);c.clip();const X=x+(sign<0?-18:0)+sign*open*19;plate(c,X,y-30,18,68,copper);for(let j=0;j<5;j++)rect(c,X+4,y-20+j*11,10,2,ink);c.restore()}
 rect(c,x-25,y-40,50,3,gold);rect(c,x-25,y+39,50,3,steel);
}
function belt(c,x,y,t,charge){
 plate(c,x,y,100,17,iron);
 for(let i=0;i<7;i++)gear(c,x+9+i*13,y+9,5,t*(.15+charge*2),brass,ink);
 rect(c,x,y-2,100,4,steel);for(let i=0;i<11;i++){const X=x+mod(i*9+t*(3+charge*22),96);rect(c,X,y-2,4,2,edge)}
 for(let i=0;i<3;i++){const X=x+mod(i*29+t*(2+charge*15),80);plate(c,X,y-12,15,10,copper)}
}
function press(c,x,y,t,charge){
 plate(c,x-28,24,56,13,iron);for(const side of [-1,1]){rect(c,x+side*24-3,36,6,80,steel);rect(c,x+side*24-2,37,1,77,edge)}
 const ram=charge<.65?ease(charge,0,.45):1-ease(charge,.65,1);
 rect(c,x-6,36,12,21+ram*27,ink);rect(c,x-3,36,6,22+ram*27,edge);plate(c,x-17,54+ram*27,34,14,brass);
 plate(c,x-25,y,50,12,iron);rect(c,x-12,y-4,24,5,charge>.5?gold:copper);
 if(ram>.8)for(let i=0;i<10;i++)sparkle(c,x+Math.cos(i)*25,y-8-Math.sin(i)*10,heat);
}
export function foundryEnemy(c,kind,pose,x,y,t){
 const hit=pose==='hit',attack=pose==='attack';c.save();c.translate(x+(hit?5:attack?-4:0),y);
 const core=hit?light:lava;
 if(kind==='mite'){
  oval(c,0,-1,24,4,ink);
  for(const side of [-1,1])for(let i=0;i<3;i++){const X=side*(11+i*6);stroke(c,side*7,-16,X,-7,ink,5);stroke(c,X,-7,X+side*3,-1,steel,3)}
  oval(c,0,-15,21,16,ink);oval(c,0,-16,18,13,copper);oval(c,-4,-21,12,7,brass);
  for(let i=0;i<3;i++)poly(c,ink,[[i*7-12,-24],[i*7-7,-24],[i*7-5,-9],[i*7-9,-8]]);
  plate(c,-23,-17,13,12,iron);rect(c,-20,-14,6,3,core);
  for(let i=0;i<4;i++)rect(c,-12+i*7,-5,3,2,gold);
 }else if(kind==='drone'){
  oval(c,0,-1,17,3,ink);c.translate(0,-25+Math.sin(t*3)*3);
  poly(c,ink,[[-29,-12],[-9,-18],[12,-18],[29,-12],[18,2],[9,8],[-9,8],[-18,2]]);
  poly(c,steel,[[-25,-12],[-9,-15],[12,-15],[25,-12],[15,-1],[8,4],[-8,4],[-15,-1]]);
  for(const side of [-1,1]){plate(c,side*19-5,-12,10,10,copper);rect(c,side*19-2,-3,4,6,heat);stroke(c,side*19,-17,side*31,-17,gold,2)}
  oval(c,0,-6,13,12,ink);oval(c,0,-6,10,9,brass);rect(c,-7,-9,14,5,ink);rect(c,-6,-8,8,3,core);
  for(let i=0;i<5;i++)rect(c,-6+i*3,6+mod(t*18+i*4,9),2,2,heat);
 }else{
  oval(c,0,-1,25,4,ink);
  for(const side of [-1,1]){plate(c,side*11-6,-21,13,20,steel);plate(c,side*13-9,-7,18,7,iron)}
  plate(c,-19,-45,38,28,brass);plate(c,-13,-60,26,18,iron);rect(c,-10,-54,19,5,ink);rect(c,-8,-53,15,3,core);
  oval(c,0,-33,9,9,ink);oval(c,0,-33,6,6,heat);oval(c,0,-33,3,3,light);
  for(const side of [-1,1]){const X=side*(24+(attack?4:0)),Y=-34+(attack&&side<0?-11:0);stroke(c,side*16,-38,X,Y,ink,9);plate(c,X-6,Y-5,12,21,copper);rect(c,X-7,Y+11,14,4,steel)}
 }
 if(attack)for(let i=0;i<5;i++)sparkle(c,-24-i*4,-18+Math.sin(i+t*6)*7,heat);
 c.restore();
}
function ward(c,s,h,kind,hit,move){
 const x=180,y=kind==='drone'?80:kind==='automaton'?84:102;s.target=[x,y];
 if(hit<.99){c.save();c.globalAlpha=1-hit;foundryEnemy(c,kind,s.failed?'attack':hit?'hit':'idle',x+hit*14,118,s.t);c.restore()}
 if(hit>0&&hit<1)for(let i=0;i<10;i++)sparkle(c,x+Math.cos(i*2.4)*hit*32,y+Math.sin(i*2.4)*hit*24,gold);
 h.x+=move*75;h.pose=move?'walk':s.u?'attack':'idle';
}
export function foundryEncounter(c,s,h){
 const {step,t,failed}=s,u=failed?0:s.u,hit=ease(u,.47,.76),move=ease(u,.77,.94);
 foundryFloor(c,-18,119,300,t);
 if(step===0){valve(c,137,80,t,hit);gate(c,206,77,hit);s.target=[137,80];h.x+=move*89;}
 else if(step===1){belt(c,116,102,t,hit);gauge(c,192,67,t,hit);stroke(c,192,83,192,99,steel,3);s.target=[192,67];h.x+=move*82;h.y-=Math.sin(move*Math.PI)*13;}
 else if(step===2){ward(c,s,h,'mite',hit,move);return}
 else if(step===3){press(c,175,101,t,hit);s.target=[175,75];h.x+=move*78;}
 else if(step===4){ward(c,s,h,'drone',hit,move);return}
 else if(step===5){ward(c,s,h,'automaton',hit,move);return}
 else{crucible(c,156,98,48,19);const y=85-hit*22;glow(c,180,y,27);gem(c,180,y,11,light,heat);
  for(const side of [-1,1]){const X=180+side*(17+hit*17);plate(c,X-7,62,14,38,iron);stroke(c,X,70,X,91,gold,2)}
  s.target=[180,85];h.x+=move*65;}
 h.pose=move?'walk':u?'attack':'idle';
 if(!failed&&hit>0&&hit<1){const [x,y]=s.target;for(let i=0;i<9;i++)sparkle(c,x+Math.cos(i*TAU/9)*hit*25,y+Math.sin(i*TAU/9)*hit*19,light)}
}
export function brassColossus(c,{t,u=0,pose}){
 const hit=pose==='hit',attack=pose==='attack';c.save();c.translate(hit?4:attack?-5:0,Math.sin(t*2)*1);
 // Heavy furnace golem with a glowing boiler and asymmetric hammer arm.
 for(const side of [-1,1]){plate(c,side*14-9,61,18,25,iron);plate(c,side*14-12,80,24,9,steel)}
 plate(c,-26,20,52,47,copper);plate(c,-19,15,38,15,brass);
 plate(c,-15,2,30,22,iron);rect(c,-11,10,22,5,ink);rect(c,-9,11,17,3,hit?light:lava);
 oval(c,0,43,17,17,ink);oval(c,0,43,14,14,brass);oval(c,0,43,11,11,copper);glow(c,0,43,20);oval(c,0,43,8,8,heat);oval(c,0,43,4,5,light);
 for(let i=0;i<4;i++)rect(c,-15+i*9,59,5,2,gold);
 for(const side of [-1,1]){const X=side*31,Y=31+(attack&&side<0?-13:Math.sin(t*2+side)*3);
  stroke(c,side*20,31,X,Y,ink,12);gear(c,X,Y,8,t*.4,brass,ink);stroke(c,X,Y+5,X,Y+21,steel,9);
  plate(c,X-(side<0?13:8),Y+17,side<0?26:16,side<0?19:23,side<0?steel:copper);}
 for(let i=0;i<7;i++){const age=mod(t*.45+i*.19,1);rect(c,12+Math.sin(i+age*5)*8,17-age*16,1,2,heat)}
 if(attack||u>.45)for(let i=0;i<10;i++)sparkle(c,-36-i*3,55+Math.sin(i+t*4)*9,heat);
 c.restore();
}
