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
// Fine-line painted industrial scenery, in logical world coordinates.
function line(c,x,y,X,Y,color,w=.55){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function metal(c,x,y,w,h,a,b){const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,a);g.addColorStop(.45,b);g.addColorStop(.72,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(x,y,w,h)}
function finePipe(c,pts,w=3){c.save();c.lineJoin='round';c.lineCap='round';for(const [color,weight,offset] of [['#211f24',w+1,0],['#916044',w,0],['#d4a36c',w*.35,-.55],['#f4c58a',.35,-.85]]){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x+offset,y+offset):c.moveTo(x+offset,y+offset));c.strokeStyle=color;c.lineWidth=weight;c.stroke()}c.restore()}
function archPath(c,x,y,w,h){c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+w/2);c.arc(x+w/2,y+w/2,w/2,Math.PI,TAU);c.lineTo(x+w,y+h);c.closePath()}
export function paintFoundry(c,m){
 const g=c.createLinearGradient(0,0,0,144);g.addColorStop(0,'#252b39');g.addColorStop(.55,'#4b4b55');g.addColorStop(1,'#806052');c.fillStyle=g;c.fillRect(0,0,512,144);
 for(let x=12;x<512;x+=48){archPath(c,x,20,22,69);c.fillStyle='#353944';c.fill();c.strokeStyle='#655d5c';c.lineWidth=.7;c.stroke();archPath(c,x+3,24,16,61);const v=c.createLinearGradient(0,24,0,85);v.addColorStop(0,'#a68a76');v.addColorStop(1,'#514953');c.fillStyle=v;c.fill();line(c,x+11,25,x+11,85,'#514b50',.9);for(let y=39;y<85;y+=12)line(c,x+3,y,x+19,y,'#5e5557',.7)}
 for(let x=0;x<512;x+=34){metal(c,x,0,2.5,112,'#343541','#65616a');line(c,x+3,5,x+30,43,'#454650',1)}
 for(const y of [47,81]){metal(c,0,y,512,2,'#32323a','#70615b');line(c,0,y-8,512,y-8,'#65606a',.65);for(let x=0;x<512;x+=8)line(c,x,y-8,x,y,'#5b5660',.55)}
 for(let x=20;x<512;x+=91){c.fillStyle='#393944';c.fillRect(x,69,29,40);for(let j=0;j<4;j++)line(c,x+4+j*6,72,x+4+j*6,104,'#61514c',.7)}
 metal(m,0,5,512,5,'#302e34','#63514a');line(m,0,6,512,6,'#ad8260',.55);line(m,0,10,512,10,'#b38a65',.6);
 for(let x=0;x<512;x+=30){line(m,x,0,x+15,5,'#9a7258',.65);line(m,x+15,5,x+30,0,'#9a7258',.65);m.fillStyle='#d3a875';m.fillRect(x,7,.8,.8)}
 for(const x of [7,143,327,485]){metal(m,x,10,5,109,'#38333a','#a17a60');line(m,x+.5,11,x+.5,118,'#c19a76',.55);for(let y=15;y<117;y+=22){metal(m,x-1,y,7,2,'#4c3e3b','#a17a60');}}
 for(const x of [45,236,403]){
 finePipe(m,[[x-10,17],[x-10,44],[x+24,44],[x+24,59]],4);
 const body=m.createLinearGradient(x,0,x+49,0);body.addColorStop(0,'#3b3030');body.addColorStop(.24,'#a16b48');body.addColorStop(.48,'#76503d');body.addColorStop(.8,'#b18156');body.addColorStop(1,'#3b3030');
 archPath(m,x,42,49,64);m.fillStyle=body;m.fill();m.strokeStyle='#2c2629';m.lineWidth=.8;m.stroke();
 archPath(m,x+8,54,33,44);m.fillStyle='#2b2224';m.fill();archPath(m,x+10,56,29,40);const fire=m.createLinearGradient(0,56,0,96);fire.addColorStop(0,'#9c422a');fire.addColorStop(.6,'#ed8b3c');fire.addColorStop(1,'#ffe5a0');m.fillStyle=fire;m.fill();
 for(let j=0;j<5;j++){const X=x+12+j*6;line(m,X,67,X,96,'#4d3028',1.1);line(m,X+.7,67,X+.7,96,'#c1814d',.35)}
 for(const y of [67,101]){line(m,x+2,y,x+47,y,'#d4a16d',.6);for(let j=0;j<8;j++){m.fillStyle='#e3b480';m.fillRect(x+4+j*6,y+1,.65,.65)}}
 }
 for(const x of [113,192,360,464]){finePipe(m,[[x,18],[x,67],[x+10,67],[x+10,101]],2.8);for(let y=28;y<65;y+=14){metal(m,x-2,y,4,1.7,'#72503e','#d6a575')}}
 for(const x of [80,210,310,450]){line(m,x,10,x,19,'#b58a65',.65);const glow=m.createRadialGradient(x,24,1,x,24,22);glow.addColorStop(0,'#ffbd6648');glow.addColorStop(1,'#ffbd6600');m.fillStyle=glow;m.fillRect(x-22,2,44,44);m.beginPath();m.ellipse(x,23,8,3,0,Math.PI,TAU);m.fillStyle='#a87950';m.fill();m.beginPath();m.ellipse(x,23,7,1.5,0,0,TAU);m.fillStyle='#ffe0a1';m.fill()}
 for(const x of [167,292,447]){for(let y=11;y<53;y+=3)ring(m,x,y,1,1.6,'#b18a60',.55);ring(m,x+1,55,2.6,3.4,'#d5a66c',.85)}
 for(let x=0;x<512;x+=11){line(m,x,104,x,116,'#776453',.65);line(m,x,104,x+11,104,'#9a8068',.55);line(m,x,110,x+11,110,'#6c5b51',.55)}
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
export let foundryBackdropActive=false;
const hallImages=typeof Image==='undefined'?[]:[1,2,3].map(i=>{const im=new Image();im.src=new URL('./assets/foundry-hall-'+i+'.webp',import.meta.url).href;return im});
export function drawFoundryBackdrop(c,pan){
 const step=Math.max(0,Math.min(7,Math.round(pan/49))),index=step<3?0:step<6?1:2,im=hallImages[index];
 foundryBackdropActive=!!(im?.complete&&im.naturalWidth);if(!foundryBackdropActive)return false;
 const floor=[565,535,545][index],scale=119/floor,sw=256/scale,offset=(im.naturalWidth-sw)*((step-[0,3,6][index])/(index===2?1:2));
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,Math.max(0,offset),0,sw,Math.min(im.naturalHeight,144/scale),0,0,256,Math.min(im.naturalHeight*scale,144));c.restore();return true;
}
export function foundryFloor(c,x,y,w,t=0){
 if(foundryBackdropActive)return;
 metal(c,x,y,w,30,'#302d34','#5e4840');metal(c,x,y,w,4,'#534e4c','#a08b72');line(c,x,y,x+w,y,'#e4bb87',.6);line(c,x,y+5,x+w,y+5,'#b78b64',.65);
 for(let i=0;i<w;i+=19){line(c,x+i,y,x+i+3,y+4,'#3b3535',.55);c.fillStyle='#d1a477';c.fillRect(x+i+5,y+2,.7,.7)}
 for(let i=0;i<w;i+=32){c.beginPath();c.arc(x+i+16,y+25,14,Math.PI,TAU);c.strokeStyle='#a07a58';c.lineWidth=.8;c.stroke();line(c,x+i+2,y+25,x+i+2,y+30,'#a07a58',.8);line(c,x+i+30,y+25,x+i+30,y+30,'#a07a58',.8);glow(c,x+i+16,y+29,10)}
}
const spriteAtlas=typeof Image==='undefined'?[]:['enemies','machinery'].map(n=>{const im=new Image();im.src=new URL('./assets/foundry-'+n+'.webp',import.meta.url).href;return im});
const enemyRows=[[0,270],[290,550],[560,820],[830,1260]], machineRows=[[0,175],[180,330],[345,440],[450,625],[630,785],[790,1000]];
function atlasFrame(c,type,row,col,x,y,w,h){
 const im=spriteAtlas[type];if(!im?.complete||!im.naturalWidth)return false;
 const rows=type?machineRows:enemyRows, xs=type?[40,330,620,910,1190]:[0,400,800,1199], [top,bottom]=rows[row], left=xs[col],right=xs[col+1];
 const sw=right-left,sh=bottom-top,scale=Math.min(w/sw,h/sh),dw=sw*scale,dh=sh*scale;
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,left,top,sw,sh,x-dw/2,y-dh,dw,dh);c.restore();return true;
}
const frameIndex=v=>Math.max(0,Math.min(3,Math.round(v*3)));
function gauge(c,x,y,t,charge){
 if(atlasFrame(c,1,1,frameIndex(charge),x,y+27,55,54))return;
 oval(c,x,y,17,17,ink);oval(c,x,y,15,15,brass);oval(c,x,y,12,12,'#ead5a7');
 for(let i=0;i<9;i++){const a=Math.PI*.8+i*Math.PI*1.4/8;stroke(c,x+Math.cos(a)*9,y+Math.sin(a)*9,x+Math.cos(a)*11,y+Math.sin(a)*11,iron)}
 const a=2.6+charge*3.7+Math.sin(t*1.8)*.045;stroke(c,x,y,x+Math.cos(a)*9,y+Math.sin(a)*9,copper,2);oval(c,x,y,2,2,ink);
}
function valve(c,x,y,t,charge){
 if(atlasFrame(c,1,1,frameIndex(charge),x,118,57,70))return;
 plate(c,x-12,y+12,24,117-y-12,iron);tube(c,[[x-24,y+9],[x-24,y],[x-12,y]],5);
 gauge(c,x,y,t,charge);gear(c,x,y+25,7,t*.3+charge*4,brass,ink);
}
function gate(c,x,y,open){
 if(atlasFrame(c,1,0,frameIndex(open),x,118,82,86))return;
 plate(c,x-25,y-39,50,80,iron);rect(c,x-19,y-31,38,70,ink);glow(c,x,y+10,22);rect(c,x-17,y-29,34,66,'#654335');
 for(const sign of [-1,1]){c.save();c.beginPath();c.rect(x-18,y-30,36,68);c.clip();const X=x+(sign<0?-18:0)+sign*open*19;plate(c,X,y-30,18,68,copper);for(let j=0;j<5;j++)rect(c,X+4,y-20+j*11,10,2,ink);c.restore()}
 rect(c,x-25,y-40,50,3,gold);rect(c,x-25,y+39,50,3,steel);
}
function belt(c,x,y,t,charge){
 if(atlasFrame(c,1,2,frameIndex(charge),x+50,118,106,42))return;
 metal(c,x,y,100,15,'#302d32','#746052');line(c,x,y,x+100,y,'#d2a777',.7);line(c,x,y+15,x+100,y+15,'#c19b72',.7);
 for(let i=0;i<7;i++){const X=x+8+i*14;ring(c,X,y+7,4.6,4.6,'#bd946c',.8);ring(c,X,y+7,2.8,2.8,'#5c473e',.8);const a=t*(.2+charge*2);line(c,X,y+7,X+Math.cos(a)*2,y+7+Math.sin(a)*2,'#e3ba85',.65)}
 for(let i=0;i<3;i++){const X=x+mod(i*29+t*(2+charge*15),80);poly(c,'#bd8450',[[X,y-2],[X+3,y-8],[X+13,y-8],[X+16,y-2]]);line(c,X+3,y-8,X+13,y-8,'#ffe0a1',.65)}
}
function press(c,x,y,t,charge){
 if(atlasFrame(c,1,3,frameIndex(charge),x,118,96,91))return;
 plate(c,x-28,24,56,13,iron);for(const side of [-1,1]){rect(c,x+side*24-3,36,6,80,steel);rect(c,x+side*24-2,37,1,77,edge)}
 const ram=charge<.65?ease(charge,0,.45):1-ease(charge,.65,1);
 rect(c,x-6,36,12,21+ram*27,ink);rect(c,x-3,36,6,22+ram*27,edge);plate(c,x-17,54+ram*27,34,14,brass);
 plate(c,x-25,y,50,12,iron);rect(c,x-12,y-4,24,5,charge>.5?gold:copper);
 if(ram>.8)for(let i=0;i<10;i++)sparkle(c,x+Math.cos(i)*25,y-8-Math.sin(i)*10,heat);
}
export function foundryEnemy(c,kind,pose,x,y,t){
 const row=kind==='mite'?0:kind==='drone'?1:2,col=pose==='hit'?2:pose==='attack'?1:0;
 if(atlasFrame(c,0,row,col,x+(col===2?4:col===1?-3:0),y-(row===1?16+Math.sin(t*3)*3:0),row===2?90:75,row===2?75:58))return;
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
 else{if(atlasFrame(c,1,5,frameIndex(hit),180,118,85,90)){s.target=[180,85];h.x+=move*65;h.pose=move?'walk':u?'attack':'idle';return;}crucible(c,156,98,48,19);const y=85-hit*22;glow(c,180,y,27);gem(c,180,y,11,light,heat);
  for(const side of [-1,1]){const X=180+side*(17+hit*17);plate(c,X-7,62,14,38,iron);stroke(c,X,70,X,91,gold,2)}
  s.target=[180,85];h.x+=move*65;}
 h.pose=move?'walk':u?'attack':'idle';
 if(!failed&&hit>0&&hit<1){const [x,y]=s.target;for(let i=0;i<9;i++)sparkle(c,x+Math.cos(i*TAU/9)*hit*25,y+Math.sin(i*TAU/9)*hit*19,light)}
}
export function brassColossus(c,{t,u=0,pose}){
 if(atlasFrame(c,0,3,pose==='hit'?2:pose==='attack'?1:0,0,89,112,104))return;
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

export const foundryArtReady=Promise.all([...hallImages,...spriteAtlas].map(im=>new Promise(resolve=>{if(im.complete)resolve();else{im.addEventListener('load',resolve,{once:true});im.addEventListener('error',resolve,{once:true})}})));
