import {drawDeck} from './platform-art.mjs';
// Atlas rectangles are in source pixels. Irregular attack effects share the idle body's scale.
const cuts={
 platforms:{
  pillar:[1006,284,81,166],
  ledge:[15,70,272,152],step:[318,77,163,140],bridge:[1080,78,284,136],deck:[28,322,242,99],lift:[491,328,222,84],gate:[744,285,187,163],
  spring:[522,540,156,92],compressed:[759,536,137,108],extended:[1204,505,125,156],
  plate:[53,754,159,90],plateOn:[269,754,161,90],ore:[498,708,130,161],beacon:[696,708,160,160],forge:[900,715,228,146],cart:[1160,709,193,154],
  lever:[44,918,156,155],leverOn:[271,916,157,157],seesaw:[487,957,259,107]
 },
 machinery:{
  outlet:[1094,449,197,141],
  gauge:[76,60,217,249],manifold:[379,42,282,281],pump:[711,33,292,301],tank:[1092,47,200,273],piston:[1461,71,134,227],drum:[1715,75,290,216],
  engine:[70,397,231,242],pipe:[390,473,259,95],flow:[735,473,242,95],valve:[1426,435,203,166],elbow:[1783,446,162,147],
  cog:[776,1113,160,158],wheel:[1134,1134,114,115],cable:[501,1463,36,127],
  steam:[112,1796,142,134],bolt:[424,1821,193,84],water:[775,1814,165,94],sparks:[1133,1809,121,108],aura:[1460,1796,150,136]
 },
 enemies:{
  warden:[[177,3,304,272],[599,7,380,268],[1049,118,378,158]],
  bat:[[148,289,330,223],[571,290,395,223],[1036,358,391,160]],
  prowler:[[150,529,333,207],[564,513,420,202],[1028,577,410,152]],
  prism:[[192,744,238,244],[570,738,361,237],[1032,807,398,183]]
 },
 boss:{colossus:[[130,167,765,793],[1075,239,926,717],[2180,85,764,871],[3090,462,986,491]],
  shard:[187,1331,344,337],rings:[[713,1386,463,227],[1352,1356,563,285],[2107,1330,667,335],[2976,1270,924,451]]}
};
const images={};
let textures;
export function loadCrystalArt(){
 if(textures)return textures;
 const loading=[];
 for(const kind of ['platforms','machinery','portal','enemies','boss']){
  if(images[kind])continue;
  const im=images[kind]=new Image();loading.push(new Promise(resolve=>{im.onload=im.onerror=resolve}));im.src=new URL('./assets/crystaldeep-'+kind+'.webp',import.meta.url);
 }
 return textures=Promise.all(loading);
}
function stamp(c,kind,r,x,y,w,h,anchor=.5){const im=images[kind];if(im?.naturalWidth)c.drawImage(im,...r,x-w*anchor,y-h,w,h)}
export function prop(c,key,x,y,w,height){
 const kind=key in cuts.platforms?'platforms':key in cuts.machinery?'machinery':'boss',r=cuts[kind][key];
 stamp(c,kind,r,x,y,w,height??w*r[3]/r[2]);
}
export function portal(c,x,y,open){
 const i=Math.min(3,Math.floor(open*4));stamp(c,'portal',[384*i,47,384,404],x,y,94,99)
}
export function ring(c,x,y,age,width){
 const r=cuts.boss.rings[Math.min(3,Math.floor(age*4))];stamp(c,'boss',r,x,y,width,width*.4);
}
export const crystalSize={warden:89,bat:55,prowler:62,prism:52,colossus:185};
export function drawCrystalEnemy(c,e,height){
 const boss=e.kind==='bell',frames=boss?cuts.boss.colossus:cuts.enemies[e.species];
 const pose=e.hp<=0?frames.length-1:e.cast>0||e.poseTime>0?(boss&&e.move!=='throw'?2:1):0,r=frames[pose],scale=height/frames[0][3];
 c.save();c.scale(-1,1);stamp(c,boss?'boss':'enemies',r,0,0,r[2]*scale,r[3]*scale,pose===1&&['prism','colossus','warden'].includes(e.species)?.39:.5);c.restore()
}

export function battleDeck(c,key,p,camera,floor,depth,inset=2){
 drawDeck(c,images.platforms,cuts.platforms[key],p.a-camera,floor-p.h-(p.contact||0),p.b-p.a,depth,inset);
}
