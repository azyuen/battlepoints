import {frostMechanism,frostMechanismsReady} from '../dragonbound/frost-mechanisms.mjs';
import {enemyKinds,groundShadow,smooth as ease} from '../dragonbound/encounter-art.mjs';
// Frostveil preview only. Four independent artwork files, shared sprite overlays.
// source floor anchor is measured in the original 2172 x 724 image.
export const scenes={
 'snowfall-village':{file:'snowfall-panorama.webp',floor:570,steps:['cog','wraith','cog','wraith','sentinel','wraith','sentinel','portal']},
 'glacier-caverns':{file:'glacier-panorama.webp',floor:600,steps:['gate','bridge','wraith','gear','lift','gear','bridge','seal']},
 'frozen-clock-tower':{file:'tower-panorama.webp',floor:535,steps:['gate','bridge','cog','lift','ice','gear','bridge','seal']},
 'winter-citadel':{file:'citadel-panorama.webp',floor:535,steps:['gate','lock','wraith','gear','bridge','gear','bridge','seal']}
};
export function crop(width,height,floor,step){
 const syFloor=floor*height/724;
 const sh=Math.min(height,530*height/724,width*140/256);
 const sw=sh*256/140;
 const sy=Math.max(0,Math.min(height-sh,syFloor-sh*118/140));
 return {sx:(width-sw)*Math.max(0,Math.min(7,step))/7,sy,sw,sh,floorY:(syFloor-sy)*140/sh};
}
const pending=new Map();
export function loadPanorama(id){
 if(!scenes[id]||typeof Image==='undefined')return Promise.resolve(null);
 if(!pending.has(id)){
  const job=new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im.naturalWidth?im:null);im.onerror=()=>resolve(null);im.src=new URL('../dragonbound/assets/'+scenes[id].file,import.meta.url).href;});
  pending.set(id,job);
 }
 return pending.get(id);
}
function portal(c,x,y,hit,t){c.save();c.translate(x,y);c.fillStyle='#526879';c.beginPath();c.moveTo(-27,0);c.lineTo(-27,-43);c.quadraticCurveTo(-27,-68,0,-68);c.quadraticCurveTo(27,-68,27,-43);c.lineTo(27,0);c.closePath();c.fill();c.strokeStyle='#a5b9c7';c.lineWidth=3;c.stroke();c.save();c.beginPath();c.moveTo(-21,0);c.lineTo(-21,-43);c.quadraticCurveTo(-21,-61,0,-61);c.quadraticCurveTo(21,-61,21,-43);c.lineTo(21,0);c.closePath();c.clip();c.fillStyle=hit>.1?'#7ed8ed':'#14283a';c.fillRect(-22,-62,44,62);const w=21*(1-hit*.94);for(const sign of [-1,1]){c.fillStyle='#344f68';c.strokeStyle='#b6a477';c.lineWidth=1.4;c.beginPath();c.moveTo(sign*21,0);c.lineTo(sign*21,-61);c.lineTo(sign*(21-w),-61+hit*9);c.lineTo(sign*(21-w),-hit*7);c.closePath();c.fill();c.stroke()}if(hit<.5){c.fillStyle='#e5c67b';c.beginPath();c.arc(0,-28,4,0,Math.PI*2);c.fill()}c.restore();c.restore()}

export async function createPanoramaPlayback(canvas,id,step,loadout,mode,done,valid=()=>true){
 const im=await loadPanorama(id);if(!im||!valid()||!canvas.isConnected)return null;
 const [effects,machines,enemies]=await Promise.all([import('../dragonbound/effects.mjs'),import('../dragonbound/machinery-art.mjs'),import('../dragonbound/tower-enemies.mjs')]);
 await Promise.all([effects.texturesReady,machines.machineryReady,enemies.towerEnemiesReady,frostMechanismsReady]);
 if(!valid()||!canvas.isConnected)return null;
 const success=mode==='success',reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const duration=reduced?900:6200,key=step<0?'intro':scenes[id].steps[step],enemy=enemyKinds.has(key);
 const c=canvas.getContext('2d');canvas.width=768;canvas.height=420;
 let live=true,raf=0,elapsed=0,prev=null;
 function stop(){live=false;cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',visibility);}
 function finish(){if(live){stop();done?.();}}
 function draw(t){
  const u=success?Math.min(1,t/duration):0,hit=success?ease((u-.30)/.27):0;
  const mechanicalFinal=id!=='snowfall-village'&&step>=5;const advance=0; // Next camera position is revealed only after the full-screen fade.
  const f=crop(im.naturalWidth,im.naturalHeight,scenes[id].floor,Math.max(0,step+advance));
  c.setTransform(3,0,0,3,0,0);c.clearRect(0,0,256,140);c.imageSmoothingEnabled=true;c.drawImage(im,f.sx,f.sy,f.sw,f.sh,0,0,256,140);
  const floor=f.floorY,show=advance<.5,alpha=1-ease((u-.72)/.17);
  if(show&&key!=='intro'){
   c.save();c.translate(0,floor-119);
   if(enemy){c.globalAlpha=alpha;groundShadow(c,179,119);enemies.towerEnemy(c,key,hit>0?'hit':'idle',179,119,t/1000);}
   else if(frostMechanism(c,key,179,119,key==='bridge'&&success?ease((u-.78)/.12):key==='gear'&&success?Math.min(.8,hit)+.2*ease((u-.86)/.07):hit,t/1000)){}
   else if(key==='portal'){portal(c,179,119,hit,t/1000);}
   else if(key==='lock'||key==='gear'){machines.prop(c,'tower',key,177,119,36,42,hit,1-hit*.65);}
   else {const index={gate:0,bridge:1,lift:3,ice:4,seal:6}[key];if(key==='bridge'){for(let i=0;i<3;i++)machines.prop(c,'tower','bridge',151+i*22,119-16*hit,24,13,hit);}else machines.towerProp(c,index,hit,t/1000);}
   c.restore();
  }
  // Same party scale and ground anchor as the original v2 cinema. Only the dragon fires.
  const traverse=!enemy&&['portal','gate','gear','lock','lift','bridge','seal'].includes(key);if(success&&traverse&&u>.57&&!reduced){const v=ease((u-.57)/.32),portalWalk=key==='portal'||key==='gate',end=portalWalk?179:key==='gear'||key==='lock'?149:key==='bridge'?144:166,x=61+(end-61)*v;const jump=portalWalk||key==='bridge'||key==='seal'?0:Math.sin(Math.PI*ease((u-.77)/.14))*11;c.save();c.globalAlpha=portalWalk?1-ease((u-.86)/.12):1;c.translate(x,floor);c.scale(.43,.43);effects.walkingAction(c,loadout,t/1000,null,{x:0,face:1,jump:jump/.43,moving:u<.89,walkDistance:v*230,floorY:0});c.restore();}else{c.save();c.translate(0,floor-114);c.scale(.4,.4);c.globalAlpha=success&&traverse?1-ease((u-.49)/.08):1;effects.party(c,loadout,success?Math.min(6.4,u*10.5):0,{x:179/.4,y:(85-(floor-114)+floor-118)/.4,environment:!enemy},success||reduced?0:t/1000);c.restore();}
  if(!reduced){const outdoor=id==='snowfall-village';c.save();for(let i=0;i<(outdoor?24:9);i++){const speed=outdoor?3+i%4:0.8+i%3*.35;const y=((i*47.31+t/1000*speed)%150+150)%150-5;const x=((i*83.17+Math.sin(t/3800+i)*4+(outdoor?t/1000*1.2:0))%256+256)%256;c.globalAlpha=outdoor?.23+(i%3)*.09:.12+(i%3)*.045;c.fillStyle=outdoor?'#f5fbff':'#c6e9ff';c.beginPath();c.arc(x,y,outdoor?.35+(i%3)*.22:.3+(i%2)*.2,0,Math.PI*2);c.fill()}c.restore();}
 }
 function frame(now){if(!live||!valid()||!canvas.isConnected){stop();return;}if(document.hidden)return;if(prev!==null)elapsed+=Math.max(0,now-prev);prev=now;try{draw(elapsed)}catch(error){console.error('Panorama frame failed',error);finish();return}if(success&&elapsed>=duration){finish();return;}if(!reduced||success)raf=requestAnimationFrame(frame);}
 function visibility(){cancelAnimationFrame(raf);prev=null;if(live&&!document.hidden)raf=requestAnimationFrame(frame);}
 document.addEventListener('visibilitychange',visibility);draw(0);if(!reduced||success)raf=requestAnimationFrame(frame);
 return {stop,finish};
}
