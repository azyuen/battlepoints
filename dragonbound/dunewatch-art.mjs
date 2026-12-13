import {drawDeck} from './platform-art.mjs';
// Tight bounds in the supplied transparent atlases, including detached attack and rubble pieces.
const props={
 ferry:[34,60,323,142],bridge:[1385,62,286,118],lift:[661,322,255,90],
 wind:[983,552,133,117],gust:[1194,552,218,117],lever:[73,807,121,110],leverOn:[270,805,116,115],
 plate:[486,833,160,83],plateOn:[735,831,158,85],launcher:[528,613,137,56],launch:[746,540,140,129]
};
const instruments={balance:[942,10,265,213],balanced:[1305,10,278,213],record:[67,251,383,171],recordOn:[472,247,379,172],glass:[963,246,135,180],glassMid:[1223,246,134,180],glassEnd:[1481,246,134,180],filling:[394,442,202,205],die:[410,702,133,146],wheel:[102,13,203,209],turning:[366,12,203,210],aligned:[631,12,204,210],lens:[1011,460,238,169],litLens:[1380,448,241,182],gauge:[108,442,204,205],full:[677,441,204,207]};
const enemies={
 scorpion:[[96,106,321,257],[587,101,363,262],[1090,148,380,215]],
 golem:[[95,525,323,238],[588,535,361,228],[1097,573,356,190]],
 obelisk:[[120,892,271,271],[581,892,279,271],[1080,938,399,225]],
 scarab:[[76,1351,360,212],[576,1357,337,206],[1080,1409,398,154]],
 sandwarden:[[235,405,557,505],[1220,458,627,445],[220,1346,609,545],[1215,1538,624,279]]
};
export const duneSizes={scorpion:49,golem:70,obelisk:61,scarab:43,sandwarden:164};
const sheets={};
function imageFor(key){
 if(!sheets[key]){const im=new Image();im.src=new URL('./assets/dunewatch-'+key+'.webp',import.meta.url);sheets[key]=im}
 return sheets[key]
}
export function duneImages(files){for(const key of ['platforms','enemies','boss','mechanisms','portal'])imageFor(key);return files.map(imageFor)}
function stamp(c,sheet,r,x,y,w,h=w*r[3]/r[2]){
 const im=imageFor(sheet);if(im.naturalWidth)c.drawImage(im,...r,x-w/2,y-h,w,h);
}
export function duneProp(c,key,x,y,w,h){stamp(c,props[key]?'platforms':'mechanisms',props[key]||instruments[key],x,y,w,h)}
export function duneDoor(c,x,y,open){stamp(c,'portal',[50+640*Math.min(3,Math.floor(open*4)),76,541,613],x,y,84)}
export function duneEnemy(c,e,height){
 const frames=enemies[e.species],boss=e.kind==='bell';
 const pose=e.hp<=0?frames.length-1:e.cast>0||e.poseTime>0?(boss&&e.move==='vortex'?2:1):0;
 const r=frames[pose],scale=height/frames[0][3];
 c.save();c.scale(-1,1);stamp(c,boss?'boss':'enemies',r,0,0,r[2]*scale,r[3]*scale);c.restore()
}

export function battleDeck(c,key,p,camera,floor,depth,inset=2){
 drawDeck(c,imageFor('platforms'),props[key],p.a-camera,floor-p.h-(p.contact||0),p.b-p.a,depth,inset);
}
