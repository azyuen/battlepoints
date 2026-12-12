import {drawBoss} from './boss-animation.mjs';
import {movement} from './enemy-movement.mjs';
// Frozen Clock Tower: hand-aligned source rectangles for the uploaded 1199 x 1312 PNG.
// Rows: cog construct, frost wraith, sentinel, Bellkeeper. Columns: idle, attack, hit.
// Coordinates are [left, top, right, bottom, body-centre x, ground/hover anchor y].
// The boss attack is wider than its idle pose; preserve body alignment, not cell centre.
const atlas=typeof Image==='undefined'?null:new Image();
export const towerEnemiesReady=new Promise(resolve=>{
 if(!atlas){resolve(false);return}
 atlas.onload=()=>resolve(true);atlas.onerror=()=>resolve(false);
 atlas.src=new URL('./assets/frostveil-enemies.png',import.meta.url).href;
});
const frames={
 cog:[[95,0,335,277,206,255],[426,0,744,277,603,250],[877,0,1134,277,1007,249]],
 wraith:[[65,280,329,570,199,562],[410,280,793,570,619,551],[878,280,1138,570,1008,551]],
 sentinel:[[53,575,331,832,207,817],[380,575,787,832,622,817],[888,575,1160,832,1029,817]],
 bell:[[0,860,364,1305,190,1283],[365,860,828,1305,638,1283],[828,860,1199,1305,1040,1283]]
};
const scales={cog:.165,wraith:.17,sentinel:.21,bell:.205};
// Aim at the torso, using the same hover offset as the painted sprite.
export function towerEnemyAim(kind,x,y,t=0){
 const hover=kind==='wraith'?5+Math.sin(t*2.8)*1.7:kind==='cog'?Math.sin(t*3)*1.1:0;
 const bodyHeight={cog:21,wraith:25,sentinel:27,bell:47}[kind]??24;
 return {x,y:y-hover-bodyHeight};
}
export function towerEnemy(c,kind,pose,x,y,t=0,smooth=false,animate=true,walking=false){
 if(!atlas||!atlas.complete||atlas.naturalWidth!==1199||atlas.naturalHeight!==1312)return false;
 const index=pose==='attack'?1:pose==='hit'?2:0;
 const [l,top,r,b,ax,ay]=frames[kind][index],s=scales[kind];
 const hover=kind==='wraith'?5+Math.sin(t*2.8)*1.7:kind==='cog'?Math.sin(t*3)*1.1:0;
 if(animate && kind==='bell' && pose==='idle' && drawBoss(c,'frostveil','idle',t,401*s,x,y))return true;
 if(animate && pose==='idle' && kind!=='bell' &&
    movement(c,'frostveil',kind,t,s*({cog:226,wraith:260,sentinel:224}[kind]),walking,x,y-hover))return true;
 c.save();c.imageSmoothingEnabled=smooth;
 if(smooth)c.imageSmoothingQuality='high';
 c.drawImage(atlas,l,top,r-l,b-top,Math.round(x+(l-ax)*s),Math.round(y-hover+(top-ay)*s),(r-l)*s,(b-top)*s);
 c.restore();return true;
}
