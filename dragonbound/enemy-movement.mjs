// Row order matches the movement WebPs, including Voidlands' transposed grid.
// Each tuple is [milliseconds, movement pixels per idle crop height,
// source pixels below the body pivot for flyers, faces right].
// Ground contacts are at (232,352). Airborne pivots are at (232,192).
export const motion = {
 frostveil: {cog:[95,260], wraith:[165,320,156], sentinel:[145,282]},
 stormreach: {cog:[80,260,110], wraith:[160,316,150], sentinel:[120,300]},
 elderwood: {stump:[140,219,0,true], boar:[100,199,0,true], owl:[110,182,80,true],
             moth:[80,155,72,true], elder:[160,283,0,true]},
 crystaldeep: {warden:[150,288,0,true], bat:[110,223,100,true],
               prowler:[110,226,0,true], prism:[170,268,129,true]},
 dunewatch: {scorpion:[95,236,0,true], golem:[150,205,0,true],
             obelisk:[130,257,0,true], scarab:[90,206,88,true]},
 emberfall: {crawler:[85,185], drone:[155,217,100], striker:[125,228], hammer:[165,356]},
 voidlands: {fox:[100,232,0,true], orrery:[180,281,144,true],
             golem:[150,213], griffin:[125,246,137]}
};
const sheets = new Map();
const sequence = [0,1,2,1];
const rows = Object.fromEntries(Object.entries(motion).map(([realm,table]) =>
 [realm,Object.keys(table)]));
export function movementColumn(ms,step){
 return sequence[Math.floor(ms/step)%4];
}

export function canMove(e){
 return e.hp>0 && e.kind!=='bell' && !e.dormant && !(e.arrival>0 || e.freeze>0 ||
   e.cast>0 || e.hit>0 || e.poseTime>0 || e.dash>0);
}

// Draw in the same local coordinates as the idle pose. Return false to use
// the original renderer while loading, on missing artwork or between steps.
export function movement(c,realm,key,time,height,walking=false,x=0,y=0){
 const spec=motion[realm]?.[key];
 if(!spec || !Number.isFinite(time) || typeof Image==='undefined')return false;
 const [step,pixels,hover,mirror]=spec;
 let sheet=sheets.get(realm);
 if(!sheet){
   sheet=new Image();
   sheet.src=new URL('./assets/'+realm+'-enemy-movement.webp',import.meta.url).href;
   sheets.set(realm,sheet);
 }
 if(!sheet.complete || sheet.naturalWidth!==1392 || sheet.naturalHeight!==384*rows[realm].length)return false;
 const row=rows[realm].indexOf(key);
 let ms=Math.max(0,time*1000);
 if(!walking && !hover){
   // Fixed guards and waiting walkers briefly shift their footing.
   ms=(ms+row*537)%5400;
   if(ms<5400-4*step)return false;
   ms-=5400-4*step;
 }
 const scale=height/pixels;
 c.save();
 c.translate(x,y);
 if(mirror)c.scale(-1,1);
 c.drawImage(sheet,464*movementColumn(ms,step),384*row,464,384,
             -232*scale,-(hover?192+hover:352)*scale,464*scale,384*scale);
 c.restore();
 return true;
}
