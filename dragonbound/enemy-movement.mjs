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

function readyToWalk(e){
 return e.hp>0 && !e.dormant && !(e.arrival>0 || e.freeze>0 ||
   e.cast>0 || e.hit>0 || e.poseTime>0 || e.dash>0);
}

export function canMove(e){
 return e.kind!=='bell' && readyToWalk(e);
}

// A guard paces its own ledge until the player comes within sight. A small
// margin on retreat keeps it from turning back and forth at the boundary.
// Explicit patrols (e.g. Frostveil wraiths) always follow their authored path.
export function moveGuard(e,dt,x,speed,{near,stop=36,leash=Infinity,sight=320,inset=16,allies=[]}){
 const boss=e.kind==='bell',gap=Math.abs(x-e.x),p=e.platform;
 e.engaged=near&&(boss||gap<=sight+(e.engaged?65:0));
 if(!readyToWalk(e)||e.guard)return;
 const home=e.anchor??e.x;
 const edge=p?Math.min(inset,(p.b-p.a)/2):0;
 const left=p?p.a+edge:-Infinity,right=p?p.b-edge:Infinity;
 let dx;
 const pacing=!boss&&p&&(e.patrol||!e.engaged);
 if(pacing){
  const radius=Math.min(56,leash/2);
  const a=Math.max(left,e.patrol?.left??home-radius);
  const b=Math.min(right,e.patrol?.right??home+radius);
  if(b-a<1)return;
  if(e.x<=a)e.paceDir=1;
  else if(e.x>=b)e.paceDir=-1;
  else e.paceDir??=e.patrol?.dir??(Math.floor(home)%2?1:-1);
  const target=e.paceDir<0?a:b;
  dx=e.paceDir*Math.min(Math.abs(target-e.x),speed*dt*(e.patrol?1:.55));
 }else{
  if(!e.engaged||gap<=stop)return;
  const target=Math.max(home-leash,Math.min(home+leash,x-Math.sign(x-e.x)*stop));
  dx=Math.sign(target-e.x)*Math.min(Math.abs(target-e.x),speed*dt);
 }
 // Slow to a stop behind another guard instead of stacking sprites. Never
 // push the other actor, especially during a telegraph or on a narrow deck.
 if(!boss)for(const other of allies){
  if(other===e||other.platform!==p||other.hp<=0||other.dormant||other.arrival>0)continue;
  const distance=other.x-e.x;
  if(distance*dx<=0)continue;
  const spacing=e.kind==='sentinel'||other.kind==='sentinel'?94:80;
  if(Math.abs(distance)<spacing+Math.abs(dx)){
   if(pacing)e.paceDir=-Math.sign(dx);
   dx=Math.sign(dx)*Math.max(0,Math.abs(distance)-spacing);
  }
 }
 e.x=Math.max(left,Math.min(right,e.x+dx));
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
