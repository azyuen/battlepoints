import {drawDeck} from './platform-art.mjs';
// Columns are species, rows are poses. The lion has its own 2×2 sheet.
const frames={
 fox:[[107,170,257,232],[67,589,343,262],[102,1077,284,226]],
 orrery:[[598,106,243,296],[568,564,302,289],[586,1017,269,287]],
 golem:[[1085,188,230,213],[1059,638,290,215],[1064,1112,269,191]],
 griffin:[[1543,123,276,279],[1493,584,369,268],[1509,1079,341,224]],
 riftkeeper:[[47,51,726,626],[871,113,750,578],[44,860,734,724],[867,1055,746,502]]
};
const parts={
 dial:[47,52,185,271],charged:[509,51,188,272],
 sealed:[741,48,294,278],turning:[1082,49,291,278],portal:[1418,48,295,279],
 lift:[912,444,147,76],bridge:[1525,421,314,125],deck:[1106,431,187,104],
 coil:[47,636,234,282],pulse:[331,637,236,282],
 bud:[907,639,229,278],bloom:[1188,638,251,279],rift:[1488,640,288,274],
 star:[47,1260,84,84],light:[175,1259,84,82]
};
export const voidSizes={fox:49,orrery:54,golem:74,griffin:68,riftkeeper:148};
const images={};
function image(key){
 if(!images[key]){
  const im=new Image();
  im.src=new URL('./assets/voidlands-'+key+'.webp',import.meta.url);
  images[key]=im;
 }
 return images[key];
}
export function voidHalls(){
 for(const k of ['enemies','boss','machinery'])image(k);
 return [1,2,3,4].map(i=>image('bg-'+i));
}
export function voidProp(c,key,x,y,w,h=w*parts[key][3]/parts[key][2]){
 const sheet=image('machinery');
 if(sheet.naturalWidth)c.drawImage(sheet,...parts[key],x-w/2,y-h,w,h);
}
export function voidEnemy(c,e,height){
 const boss=e.kind==='bell',sheet=image(boss?'boss':'enemies');
 if(!sheet.naturalWidth)return;
 const poses=frames[e.species],active=e.cast>0||e.poseTime>0;
 const pose=e.hp<=0?poses.length-1:active?(boss&&e.move!=='claw'?2:1):0;
 const r=poses[pose],scale=height/poses[0][3],w=r[2]*scale,h=r[3]*scale;
 c.save();
 if(e.species==='fox'||e.species==='orrery'||boss)c.scale(-1,1);
 c.drawImage(sheet,...r,-w/2,-h,w,h);
 c.restore();
}

export function voidReady(){
 return Promise.all(['enemies','boss','machinery'].map(key=>{
  const im=image(key);
  return im.complete&&im.naturalWidth?im:im.decode();
 }));
}

export function battleDeck(c,key,p,camera,floor,depth,inset=2){
 drawDeck(c,image('machinery'),parts[key],p.a-camera,floor-p.h-(p.contact||0),p.b-p.a,depth,inset);
}
