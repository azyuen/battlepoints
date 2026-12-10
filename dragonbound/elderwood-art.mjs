import {gearbox,lamp} from './frost-mechanisms.mjs';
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
const clamp=n=>Math.max(0,Math.min(1,n));
export function elderMachine(c,key,floor,u,t){
 const p=(start,end)=>clamp((u-start)/(end-start)),x=153,y=floor;
 const spark=(a,b,h)=>{if(u>0){c.strokeStyle='#b4ef8b';c.lineWidth=1;c.beginPath();c.moveTo(a,y-h);c.lineTo(a+(b-a)*p(.05,.55),y-h);c.stroke()}};
 const crystal=(cx,cy)=>{c.save();c.translate(cx,cy);c.rotate(Math.PI/4+u*Math.PI);c.fillStyle=u?'#b5ff83':'#478b68';c.strokeStyle='#eac574';c.fillRect(-5,-5,10,10);c.strokeRect(-5,-5,10,10);c.restore()};
 if(key==='heart'){
  object(c,u>.08?'lever1':'lever0',145,y,16);crystal(155,y-16);
  c.save();c.translate(174,y);c.scale(.6,.6);gearbox(c,0,0,p(.18,.68),p(.52,.8),0);c.restore();
  windmill(c,199,y,32,p(.31,.95)*Math.PI*5);
  spark(154,218,15);object(c,'rail',222,y-16*p(.57,.9),27);
  c.save();c.translate(224,y-16*p(.57,.9));c.scale(.6,.6);lamp(c,0,0,p(.7,1));c.restore();return
 }
 if(['lock','rune','symmetry','reflect'].includes(key)){
  door(c,205,y,47,p(.6,1));crystal(x,y-18);
  object(c,'left',174+6*u,y,11);object(c,'right',193-6*u,y,11);spark(x,201,17);
 }else if(['bridge','translate','floor','build','barrier','maze','path'].includes(key)){
  object(c,u>.1?'plate1':'plate0',x,y,24);
  for(let i=0;i<3;i++){const a=p(.12+i*.16,.56+i*.16);
   if(key==='build')object(c,'block',187+(i===1?12:0),y-(i===2?12*a:0)-25*(1-a),15);
   else if(['maze','barrier','path'].includes(key))object(c,'wall',176+i*15,y+16*a,14);
   else object(c,key==='floor'?'tile':'span',176+20*i+(1-a)*(i-1)*6,y-(key==='floor'?0:8)+(1-a)*(i%2?10:6),21);
  }
  if(key==='path')door(c,229,y,41,p(.65,1));
 }else{
  const elaborate=['heart','ascent','disc','rotate'].includes(key);
  object(c,u>.2?'lever1':'lever0',x,y,18);spark(x,183,12);
  if(elaborate||key==='mill')windmill(c,180,y,33,p(.12,.94)*Math.PI*4);
  if(elaborate){crystal(203,y-12-12*p(.45,.8));object(c,'rail',202,y-12*p(.45,.8),26);if(key==='ascent')door(c,229,y,43,p(.62,1));else windmill(c,226,y,24,-p(.4,1)*Math.PI*3)}
  else if(key!=='mill'){c.save();c.translate(193,y-5);c.rotate(-.24+.48*u);object(c,'beam',0,5,55);c.restore();if(key==='balance')object(c,'block',207,y-10+7*u,12)}
 }
}
