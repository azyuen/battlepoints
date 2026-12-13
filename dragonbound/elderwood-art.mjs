import {drawDeck} from './platform-art.mjs';
import {lessonBoss} from './boss-animation.mjs';
import {movement} from './enemy-movement.mjs';
import {gearbox,lamp,segment} from './frost-mechanisms.mjs';
// Bounds in original sheet pixels, anchored at the centre of the supporting surface.
const mechanisms={
 span:[43,64,395,163],tile:[475,67,208,148],block:[726,73,132,121],pillar:[900,50,100,154],bridge:[1310,68,423,137],
 wood:[24,290,314,107],rail:[561,298,275,94],wall:[860,266,207,154],left:[1092,270,91,150],right:[1198,270,76,150],
 shut:[1529,240,216,190],arch:[1302,239,215,191],spring0:[28,515,176,104],spring1:[227,516,159,108],spring2:[412,488,139,140],spring3:[578,470,145,166],
 plate0:[747,526,157,99],plate1:[926,526,155,101],frame:[1107,464,163,183],arms:[1316,466,171,188],
 lever0:[39,678,172,173],lever1:[248,676,175,171],beam:[494,718,343,122],tilt:[919,680,354,160]
};
const creatures={
 stump:[[151,89,174,175],[591,87,244,177],[1091,119,222,145]],
 boar:[[141,410,198,154],[574,410,295,154],[1082,441,243,123]],
 owl:[[131,681,218,130],[603,683,250,130],[1117,683,171,128]],
 moth:[[160,988,161,115],[590,986,260,121],[1134,989,137,115]],
 elder:[[91,1231,299,230],[524,1230,396,231],[998,1282,410,179]]
};
const boss=[[15,6,407,498],[427,20,408,484],[838,8,423,496],[1265,23,445,481],[1671,155,501,349],[78,527,269,182]];
const portals=[13,556,1098,1641].map(x=>[x,116,520,494]);
const images={},promises={};
export function loadElderArt(){
 if(typeof Image==='undefined')return Promise.resolve();
 return Promise.all(['enemies','mechanisms','boss','portals'].map(key=>promises[key]??=new Promise((resolve,reject)=>{
  const im=images[key]=new Image();im.onload=resolve;im.onerror=()=>{delete promises[key];reject(Error('Missing Elderwood '+key))};im.src=new URL('./assets/elderwood-'+key+'.webp',import.meta.url);
 })));
}
function paint(c,key,rect,x,y,scale,anchor=.5){
 const im=images[key];if(!im?.naturalWidth)return;
 const [sx,sy,w,h]=rect;c.drawImage(im,sx,sy,w,h,x-w*scale*anchor,y-h*scale,w*scale,h*scale);
}
export function object(c,key,x,y,width){const r=mechanisms[key];paint(c,'mechanisms',r,x,y,width/r[2]);}
export function door(c,x,y,height,u){paint(c,'portals',portals[Math.min(3,Math.floor(4*u))],x,y,height/494)}
export const creature=key=>key==='thornak'||Object.hasOwn(creatures,key);
export function animal(c,key,pose,x,y,height){
 const guardian=key==='thornak',frames=guardian?boss:creatures[key],r=frames[pose]||frames[0];
 // A fixed scale follows the idle pose throughout attacks and collapse.
 const overlap=guardian&&(pose===3||pose===4);
 if(overlap){
  // The extended claw crosses the fallen pose's x bounds, above its exposed roots.
  c.save();c.beginPath();const z=height/frames[0][3],left=x-r[2]*z/2,top=y-r[3]*z;
  const points=pose===3?[[0,0],[r[2],0],[r[2],370],[400,370],[400,r[3]],[0,r[3]]]:[[42,0],[r[2],0],[r[2],r[3]],[0,r[3]],[0,255],[42,255]];
  points.forEach(([a,b],i)=>i?c.lineTo(left+a*z,top+b*z):c.moveTo(left+a*z,top+b*z));c.closePath();c.clip()
 }
 paint(c,guardian?'boss':'enemies',r,x,y,height/frames[0][3],key==='moth'&&pose===1?.28:key==='elder'&&pose===1?.36:.5);if(overlap)c.restore();
}
export function logSprite(c,x,y,angle,width){c.save();c.translate(x,y);c.rotate(angle);paint(c,'boss',boss[5],0,width*.33,width/boss[5][2]);c.restore()}
export function windmill(c,x,y,size,angle){
 object(c,'frame',x,y,size*.76);
 const im=images.mechanisms;if(!im?.naturalWidth)return;
 // Isolate the four sails from the painted stand. The axle is at (1400,545).
 c.save();c.translate(x,y-size*.55);c.rotate(angle);c.scale(size/172,size/172);
 c.beginPath();for(const [i,[a,b]] of [[-82,-43],[-48,-76],[0,-18],[46,-74],[83,-40],[23,0],[84,42],[49,77],[0,22],[-50,77],[-83,40],[-22,0]].entries())i?c.lineTo(a,b):c.moveTo(a,b);
 c.closePath();c.clip();c.drawImage(im,1314,465,172,162,-86,-80,172,162);c.restore();
}

// Lesson coordinates only. Leave BP atlas sizes and physics in their own space.
const gateKeys = new Set(['lock','symmetry','reflect','rune']);
export function elderExit(key,step,final){
 return gateKeys.has(key) || (step===6 && (key==='elder'||key==='ascent'||key==='path'||(key==='thornak'&&final)));
}
const sizes={stump:42,boar:43,owl:36,moth:35,elder:51,thornak:91};
const centres={stump:20,boar:18,owl:17,moth:16,elder:24,thornak:50};

function shade(c,x,y,r){
 c.save();c.fillStyle='rgba(24,21,14,.35)';c.beginPath();
 c.ellipse(x,y,r,Math.max(1.4,r*.16),0,0,Math.PI*2);c.fill();c.restore();
}
function stone(c,key,x,y,w){
 const rect=mechanisms[key];
 object(c,key,x,y+5*w/rect[2],w);
}
function line(c,x,y,X,Y,p){
 c.save();c.lineCap='round';
 for(const [width,color,amount] of [[2.6,'#503421',1],[1,'#ffe7a0',1],[1.6,'#92ffcd',p]]){
  c.lineWidth=width;c.strokeStyle=color;c.beginPath();c.moveTo(x,y);
  c.lineTo(x+(X-x)*amount,y+(Y-y)*amount);c.stroke();
 }
 c.restore();
}
function jewel(c,x,y,p){
 c.save();c.translate(x,y);c.rotate(Math.PI/4+p*Math.PI);
 c.lineWidth=1.2;c.strokeStyle='#ffd984';c.fillStyle=p?'#53f4b9':'#146764';
 if(p){c.shadowColor='#94ffd8';c.shadowBlur=9}
 c.fillRect(-5,-5,10,10);c.strokeRect(-5,-5,10,10);
 c.fillStyle='#fff8ce';c.fillRect(-2,-2,4,4);c.restore();
}
function portal(c,x,y,p){
 // The last six rows of the 494px crop are transparent.
 shade(c,x,y,29);
 door(c,x,y+6*66/494,66,p);
}
function guardian(c,key,floor,spell,time,battle){
 const boss=key==='thornak',cycle=battle.cycle||0;
 const fall=!boss||battle.final;
 const pose=spell>4&&fall?(boss?4:2):spell>2&&(!boss||spell<5||battle.final)?(boss?1+cycle:1):0;
 const z=sizes[key],hover=['owl','moth'].includes(key)?16+2*Math.sin(time*3):0;
 const y=floor-hover;
 c.save();c.globalAlpha=fall?1-segment(spell,3.65,5.35):1;
 shade(c,183,floor,boss?34:hover?15:key==='elder'?25:19);
 const cue=boss&&lessonBoss(c,'elderwood',time,z,spell,['slam','log','whip'][cycle],1.8,183,y+1.1);
 if(!cue&&(pose!==0||!movement(c,'elderwood',key,time,z,false,183,y))){
  c.save();c.translate(183,0);c.scale(-1,1);
  // Wide attack cells include the swipe or dust trail. Keep the body on its support.
  const dx=pose===1?({stump:6,boar:-9,elder:0,owl:3}[key]||0):0;
  animal(c,key,pose,dx,y+(boss?1.1:6*z/creatures[key][0][3]),z);
  c.restore();
 }
 if(boss&&spell>1.8&&spell<3.25){
  const a=segment(spell,1.8,3.25);
  c.globalAlpha*=1-segment(a,.82,1);
  if(cycle===1)logSprite(c,156-91*a,y-45-22*Math.sin(Math.PI*a)+20*a,a*6,20);
  else{
   c.lineWidth=cycle===0?1.6:2.6;c.strokeStyle=cycle===0?'#ffd477':'#91c655';
   c.beginPath();
   if(cycle===0)c.ellipse(183,floor-2,4+55*a,2+4*a,0,0,Math.PI*2);
   else{c.moveTo(153,y-39);c.quadraticCurveTo(134,y-6,153-86*Math.sin(a*Math.PI),y-23)}
   c.stroke();
  }
 }
 c.restore();
 // Each seal moves with the painted core in its attack pose. Keep the
 // impact at the last contact point when the guardian starts to collapse.
 if(boss && spell>=2){
  const [x,h]=[[182,37],[174,45],[185,39]][cycle];
  return [x,y-h];
 }
 return [183,y-centres[key]];
}

// Keep both ends attached to a fixed axle. The painted beam includes its
// pedestal, so isolate the wooden bar before rotating the load.
function balance(c,y,u,weighted){
 const x=197,hub=y-16;
 shade(c,x,y,17);
 paint(c,'mechanisms',[591,765,146,70],x,y,.20);
 c.save();c.translate(x,hub);c.rotate(-.22+(weighted ? .22 : .44)*u);
 paint(c,'mechanisms',[499,722,332,43],0,2,.225);
 if(weighted){
  stone(c,'block',-24,-6,14);
  stone(c,'block',8+16*u,-6,14);
 }
 c.restore();
 paint(c,'mechanisms',[642,733,45,43],x,hub+5,.23);
}
function lift(c,x,y,w,h){
 const top=y-h;
 c.save();c.beginPath();c.rect(0,0,256,y+1);c.clip();
 for(const side of [-1,1]){
  const px=x+side*(w*.35);
  line(c,px,y,px,top,1);
 }
 shade(c,x,y,w*.46);
 stone(c,'rail',x,top+w*.265,w);
 c.restore();
}
function machine(c,key,y,p,walk,rise){
 const phase=(a,b)=>segment(p,a,b);
 const gate=gateKeys.has(key),path=key==='path',ascent=key==='ascent';
 const exit=gate||path||ascent;
 const cx=gate?143:141;
 // Retract the controls into the floor before the wizard crosses them.
 c.save();c.beginPath();c.rect(0,0,256,y+.3);c.clip();
 c.translate(0,exit?segment(walk,0,.26)*48:0);
 shade(c,cx,y,13);
 if(gate){
  stone(c,'pillar',cx,y,17);jewel(c,cx,y-23,phase(0,.27));
  line(c,cx+5,y-5,185,y-5,phase(.12,.57));
 }else if(['bridge','translate','floor','build','barrier','maze','path'].includes(key)){
  stone(c,p>.06?'plate1':'plate0',cx,y,29);
  line(c,cx+11,y-4,218,y-4,phase(0,.6));
 }else{
  stone(c,p>.08?'lever1':'lever0',cx,y,26);
  line(c,cx+9,y-5,174,y-5,phase(0,.35));
 }
 c.restore();

 if(gate){
  portal(c,205,y,phase(.55,1));
  for(const sign of [-1,1]){
   const x=205+sign*(14+22*phase(.12,.6));
   shade(c,x,y,7);
   stone(c,sign<0?'left':'right',x,y,sign<0?16:13.4);
  }
  return [cx,y-23];
 }
 if(['bridge','translate','floor','build','barrier','maze','path'].includes(key)){
  if(path)portal(c,205,y,phase(.67,1));
  if(key==='bridge'||key==='translate'){
   // Suspend each slab from a lintel until it seats on the columns.
   for(const x of [163,237]){
    stone(c,'pillar',x,y,15);
    stone(c,'pillar',x,y-20,15);
   }
   for(const x of [172,228])stone(c,'pillar',x,y,12);
   for(let i=0;i<3;i++){
    const a=phase(.1+i*.14,.64+i*.14);
    const dx=(i-1)*(24+6*(1-a));
    const base=y-14-(key==='bridge'?(i===1?12:6)*(1-a):0);
    for(const edge of [-7,7])line(c,200+dx+edge,y-52,200+dx+edge,base-7,a);
    stone(c,'span',200+dx,base,25);
   }
   stone(c,'wood',200,y-39,89);
  }else if(key==='build'){
   // Three independent blocks settle into a two-block footing and cap.
   for(const x of [168,230]){
    for(let j=0;j<3;j++)stone(c,'pillar',x,y-21*j,16);
   }
   for(let i=0;i<3;i++){
    const a=phase(.08+i*.26,.42+i*.26);
    const x=[189,209,199][i];
    shade(c,x,y,10);
    const base=y-(i===2?18:0)-(1-a)*[16,10,25][i];
    const cableLength=(base-15-(y-73))*(1-segment(a,.88,1));
    line(c,x,y-73,x,y-73+cableLength,a);
    stone(c,'block',x,base,21);
   }
   stone(c,'wood',199,y-62,79);
  }else{
   c.save();c.beginPath();c.rect(0,0,256,y);c.clip();
   for(let i=0;i<3;i++){
    const a=phase(.08+i*.16,.53+i*.16);
    const x=key==='floor'?196+24*(i-1):201+21*(i-1);
    if(key==='floor')stone(c,'tile',x,y+(1-a)*[9,13,7][i],25);
    else{
     stone(c,'wall',x,y-14+35*a,22);
     stone(c,'wall',x,y+35*a,22);
     if(key==='maze')stone(c,a>.1?'plate1':'plate0',x,y,16);
    }
   }
   c.restore();
  }
  return [cx,y-12];
 }
 if(key==='angle'||key==='balance'){
  balance(c,y,phase(.14,.95),key==='balance');
 }else if(key==='heart'){
  shade(c,169,y,13);
  c.save();c.translate(169,y);c.scale(.55,.55);
  gearbox(c,0,0,phase(.12,.58),phase(.4,.7),0);c.restore();
  jewel(c,168,y-25,phase(.08,.3));
  line(c,180,y-7,227,y-7,phase(.31,.73));
  windmill(c,198,y,34,phase(.23,.85)*Math.PI*5);
  const h=18*phase(.51,.88);
  lift(c,230,y,29,h+8);
  c.save();c.translate(230,y-h-8);c.scale(.67,.67);lamp(c,0,0,phase(.75,1));c.restore();
 }else if(ascent){
  // Arch and passenger ride the same deck after boarding.
  lift(c,203,y,66,Math.max(3,rise));
  portal(c,203,y-Math.max(3,rise),phase(.52,1));
 }else if(key==='mill'){
  shade(c,196,y,22);windmill(c,196,y,60,phase(.15,1)*Math.PI*3.5);
 }else{
  const disc=key==='disc';
  line(c,169,y-7,229,y-7,phase(.26,.72));
  for(const sign of [-1,1]){
   const x=201+sign*27;
   shade(c,x,y,14);
   const turn=sign<0?phase(.12,.8):phase(.27,.97);
   windmill(c,x,y,39,sign*turn*Math.PI*(disc?2:1.25));
  }
  const h=8+18*phase(.4,.92);
  lift(c,201,y,22,h);
  jewel(c,201,y-h-7,phase(.58,1));
 }
 return [cx+6,y-20];
}

export function elderScene(c,key,floor,spell,power,time,battle,exit,walk,rise){
 if(creature(key)){
  const aim=guardian(c,key,floor,spell,time,battle);
  if(exit&&spell>4.55){
   c.save();c.globalAlpha=segment(spell,4.55,5.5);
   portal(c,205,floor,segment(spell,5.15,6.2));c.restore();
  }
  return aim;
 }
 return machine(c,key,floor,power,walk,rise);
}

// BP balances pivot at the middle of the walkable plank. Keep the base upright.
export function woodDeck(c,key,x,y,width){
 const r=mechanisms[key],depth=104*r[3]/r[2];
 drawDeck(c,images.mechanisms,r,x-width/2,y,width,depth,depth-(key==='span'?34:30));
}
export function drawBalanceParts(c,x,y,angle,width=104){
 paint(c,'mechanisms',[591,765,146,70],x,y+32,.31);
 c.save();c.translate(x,y);c.rotate(angle);
 drawDeck(c,images.mechanisms,[499,722,332,43],-width/2,0,width,104*43/332,104*43/332-10);
 c.restore();
 paint(c,'mechanisms',[642,733,45,43],x,y+15,.31);
}
