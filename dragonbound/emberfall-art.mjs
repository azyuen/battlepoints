import {drawDeck} from './platform-art.mjs';
// Source-pixel bounds. Keep the drone's loose fireball separate from its attack pose.
const enemyFrames={
 crawler:[[103,78,253,170],[460,78,273,172],[853,39,271,211]],
 drone:[[142,316,196,213],[531,316,172,213],[882,316,218,214]],
 striker:[[86,593,251,215],[403,593,338,216],[851,576,252,232]],
 hammer:[[51,858,334,383],[423,847,327,396],[767,878,391,366]],
 forgewarden:[[54,132,388,433],[540,145,482,425],[1111,133,495,440],[1671,210,466,364]]
};
const tools={
 platform:[37,84,184,88],bridge:[264,81,191,94],lift:[964,57,171,119],
 spring:[265,259,173,102],compressed:[34,247,172,111],extended:[712,233,173,129],
 belt:[31,738,221,98],beltOn:[533,738,223,98],plate:[805,765,155,69],plateOn:[995,756,158,73],
 lever:[1203,724,148,114],leverOn:[1596,724,151,114]
};
const machinery={
 furnace:[59,8,246,162],litFurnace:[920,8,248,162],dial:[76,187,210,140],pressure:[941,187,209,140],
 press:[75,453,214,167],strike:[652,453,214,167],gear:[62,631,236,150],gearOn:[929,630,235,151],
 ladle:[121,790,119,144],pour:[974,790,132,196],flame:[1305,84,93,73],steam:[1391,208,82,93],
 ingot:[1315,378,75,37],splash:[1362,536,113,71]
};
const doors=[45,474,899,1323,1747];
export const emberSizes={crawler:96,drone:88,striker:110,hammer:135,forgewarden:230};
const sheets={},clean=new Map();
function image(key){
 if(!sheets[key]){const im=new Image();im.src=new URL('./assets/emberfall-'+key+'.webp',import.meta.url);sheets[key]=im}
 return sheets[key];
}
export function emberImages(files){for(const key of ['traversal','machinery','enemies','portal','boss'])image(key);return files.map(image)}
function draw(c,sheet,r,x,y,w,h=w*r[3]/r[2]){
 const im=image(sheet);if(!im.naturalWidth)return;
 if(sheet==='boss'){
  // The uploaded guardian has low-opacity grey across its entire background.
  // Clean each pose once while retaining the brighter smoke and silhouette.
  if(!clean.has(r)){
   const frame=document.createElement('canvas');frame.width=r[2];frame.height=r[3];const ctx=frame.getContext('2d');
   ctx.drawImage(im,...r,0,0,r[2],r[3]);const pixels=ctx.getImageData(0,0,r[2],r[3]);
   for(let i=3;i<pixels.data.length;i+=4){const a=pixels.data[i];pixels.data[i]=Math.max(0,(a-40)*255/215)}
   ctx.putImageData(pixels,0,0);clean.set(r,frame);
  }
  c.drawImage(clean.get(r),x-w/2,y-h,w,h);
 }else c.drawImage(im,...r,x-w/2,y-h,w,h);
}
export function emberProp(c,key,x,y,w,h){draw(c,tools[key]?'traversal':'machinery',tools[key]||machinery[key],x,y,w,h)}
export function emberDoor(c,x,y,p){const i=Math.min(4,Math.floor(5*p));draw(c,'portal',[doors[i]-5,155,391,378],x,y,90)}
export function emberEnemy(c,e,height){
 const frames=enemyFrames[e.species],boss=e.kind==='bell',active=e.cast>0||e.poseTime>0;
 const pose=e.hp<=0?frames.length-1:active?(boss&&e.move==='eruption'?2:1):0,r=frames[pose],scale=height/frames[0][3];
 // Keep attack extensions from dragging the feet away from the idle anchor.
 const offset=pose===1?(e.species==='striker'?32:boss?-27:0):0;
 draw(c,boss?'boss':'enemies',r,offset*scale,0,r[2]*scale,r[3]*scale);
}

export function emberArtReady(){
 return Promise.all(['traversal','machinery','enemies','portal','boss'].map(key=>{
  const im=image(key);
  if(im.complete&&im.naturalWidth)return im;
  return im.decode();
 }));
}

export function battleDeck(c,key,p,camera,floor,depth,inset=2){
 drawDeck(c,image('traversal'),tools[key],p.a-camera,floor-p.h-(p.contact||0),p.b-p.a,depth,inset);
}
