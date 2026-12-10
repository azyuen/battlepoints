import {encounters,engineStage} from '../dragonbound/frost-encounters.mjs';
import {drawMechanism,segment,frostMechanismsReady} from '../dragonbound/frost-mechanisms.mjs';
import {WINDHAVEN,SKYFORGE,CLOUDSPIRE,STORMHEART,heartRooms,cloudRooms,isStormEducation,skyRooms,windRooms} from '../dragonbound/windhaven.mjs';
import {stormArtReady,stormEnemy,stormMechanism,stormAim} from '../dragonbound/stormreach-art.mjs';
import {enemyKinds,groundShadow} from '../dragonbound/encounter-art.mjs';
// Shared production and preview playback. Keep each finale on one camera crop.
// source floor anchor is measured in the original 2172 x 724 image.
export const scenes={
 [STORMHEART]:{file:'stormreach-sky-docks.webp',floor:445/512*724,steps:heartRooms.map(r=>r.device)},
 [CLOUDSPIRE]:{file:'stormreach-tower.webp',floor:1450/1536*724,steps:cloudRooms.map(r=>r.device)},
 [SKYFORGE]:{file:'stormreach-observatory.webp',floor:628,steps:skyRooms.map(r=>r.device)},
 [WINDHAVEN]:{file:'stormreach-skywalk.webp',floor:431/512*724,steps:windRooms.map(r=>r.device)},
 'snowfall-village':{file:'snowfall-panorama.webp',floor:570,steps:encounters['snowfall-village'].map(room=>room.device)},
 'glacier-caverns':{file:'glacier-panorama.webp',floor:600,steps:encounters['glacier-caverns'].map(room=>room.device)},
 'frozen-clock-tower':{file:'tower-panorama.webp',floor:535,steps:encounters['frozen-clock-tower'].map(room=>room.device)},
 'winter-citadel':{file:'citadel-panorama.webp',floor:535,steps:encounters['winter-citadel'].map(room=>room.device)}
};
export function crop(width,height,floor,step){
 const syFloor=floor*height/724;
 const sh=Math.min(height,530*height/724,width*140/256*(height>width?.64:1));
 const sw=sh*256/140;
 const sy=Math.max(0,Math.min(height-sh,syFloor-sh*118/140));
 return {sx:(width-sw)*Math.max(0,Math.min(7,step))/7,sy,sw,sh,floorY:(syFloor-sy)*140/sh};
}
const pending=new Map();
export function loadPanorama(id){
 if(!scenes[id]||typeof Image==='undefined')return Promise.resolve(null);
 if(!pending.has(id)){
  const job=new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im.naturalWidth?im:null);im.onerror=()=>resolve(null);im.src=new URL('../dragonbound/assets/'+scenes[id].file,import.meta.url).href;});
  pending.set(id,job);job.then(im=>{if(!im)pending.delete(id)});
 }
 return pending.get(id);
}
export async function createPanoramaPlayback(canvas,id,step,loadout,mode,done,valid=()=>true,review=false){
 const im=await loadPanorama(id);if(!im||!valid()||!canvas.isConnected)return null;
 const [effects,enemies]=await Promise.all([import('../dragonbound/effects.mjs'),import('../dragonbound/tower-enemies.mjs')]);
 const storm=isStormEducation(id);
 await Promise.all([effects.texturesReady,enemies.towerEnemiesReady,frostMechanismsReady,...(storm?[stormArtReady]:[])]);
 if(!valid()||!canvas.isConnected)return null;
 const success=mode==='success',reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const key=review?(storm?'wind-relay':'relay'):step<0?'intro':scenes[id].steps[step];
 const enemy=enemyKinds.has(key),stage=engineStage(key),portal=key==='portal'||key==='wind-portal'||key==='sky-portal'||key==='observatory-portal'||key==='cloud-portal';
 const plate=key==='treadle'||stage===0,lever=key==='transmission'||stage===1;
 const duration=reduced?900:portal?7600:(key==='sky-chain'||key==='dock-chain'||key.startsWith('dock-')||key==='observatory-drive'||key.startsWith('cloud-'))?4600:stage===2?3800:plate||lever?2600:2900;
 const camera=stage>=0?7:Math.max(0,step);
 const c=canvas.getContext('2d');canvas.width=768;canvas.height=420;
 // Composite the whole equipped party so even additive book effects fade together.
 const layer=document.createElement('canvas');layer.width=canvas.width;layer.height=canvas.height;
 const party=layer.getContext('2d');
 let live=true,raf=0,elapsed=0,prev=null;
 function stop(){live=false;cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',visibility);}
 function finish(){if(live){stop();done?.();}}
 function draw(t){
  const u=success?Math.min(1,t/duration):0;
  const f=crop(im.naturalWidth,im.naturalHeight,scenes[id].floor,camera);
  c.setTransform(3,0,0,3,0,0);c.clearRect(0,0,256,140);
  c.drawImage(im,f.sx,f.sy,f.sw,f.sh,0,0,256,140);
  const floor=f.floorY, seconds=reduced?0:t/1000;
  const cast=success&&!plate&&!lever;
  const spell=cast?Math.min(6.2,portal?(reduced?u*9:t/490):u*6.2):0;
  // Contact precedes travel through the wire. Physical controls never fire a spell.
  const power=plate?segment(u,.60,.96):lever?segment(u,.55,.95):
    segment(spell,3,portal?4.65:5.65);
  if(enemy){
    c.save();c.globalAlpha=1-segment(spell,3.35,5.4);
    groundShadow(c,183,floor+(storm&&key==='sentinel'?4:0));if(storm)stormEnemy(c,key,spell>=4?'defeat':spell>=2.8?'hit':'idle',183,floor,seconds);else enemies.towerEnemy(c,key,spell>=3?'hit':'idle',183,floor,seconds);c.restore();
  }else if(key!=='intro'){if(storm)stormMechanism(c,key,floor,power,seconds);else drawMechanism(c,key,floor,power,seconds,id);}
  const controlX=stage===0?125:stage===1?150:151;
  const walk=portal?Math.max(0,Math.min(1,(u-.43)/.53)):plate?segment(u,.06,.60):lever?segment(u,.06,.55):0;
  const endX=portal?(storm?205:183):plate?controlX:controlX-9;
  const shift=stage<0?22:0;
  const startX=stage===1?125:stage===2?141:34+shift;
  const offset=startX-34-shift+(endX-startX)*walk;
  const jump=plate?Math.sin(Math.PI*segment(u,.40,.60))*12+segment(u,.40,.60)*(18-power*4):stage===1?14*(1-walk):0;
  const targetX=storm?(enemy?183:(key==='observatory-portal'||key==='cloud-orbs')?145:(key==='dock-navigation'||key==='dock-launch')?124:key.startsWith('cloud-')?132:(key.startsWith('sky-')||key.startsWith('dock-')||key==='observatory-drive')?132:151):enemy||portal?183:stage===2?207:152;
  const targetY=storm?(enemy?floor-stormAim(key):floor-23):enemy?floor-enemies.towerEnemyAim(key,183,floor,seconds).y:portal?48:stage===2?23:19;
  const alpha=portal?1-segment(u,.91,.99):1;
  party.setTransform(3,0,0,3,0,0);party.clearRect(0,0,256,140);
  party.save();party.translate(shift,floor-114);party.scale(.4,.4);
  effects.party(party,loadout,spell,{x:(targetX-shift)/.4,y:storm?(targetY-floor+114)/.4:(114-targetY)/.4,environment:!enemy},seconds,{
    offset:offset/.4,rise:jump/.4,walking:walk>0&&walk<1,walkTime:walk>0?offset/25:seconds,
    dragonOpacity:portal?1-segment(u,.39,.48):1
  });
  party.restore();c.save();c.globalAlpha=alpha;c.drawImage(layer,0,0,256,140);c.restore();
  if(!reduced&&!storm){const outdoor=id==='snowfall-village';c.save();for(let i=0;i<(outdoor?24:9);i++){const speed=outdoor?3+i%4:0.8+i%3*.35;const y=((i*47.31+t/1000*speed)%150+150)%150-5;const x=((i*83.17+Math.sin(t/3800+i)*4+(outdoor?t/1000*1.2:0))%256+256)%256;c.globalAlpha=outdoor?.23+(i%3)*.09:.12+(i%3)*.045;c.fillStyle=outdoor?'#f5fbff':'#c6e9ff';c.beginPath();c.arc(x,y,outdoor?.35+(i%3)*.22:.3+(i%2)*.2,0,Math.PI*2);c.fill()}c.restore();}
 }
 function frame(now){if(!live||!valid()||!canvas.isConnected){stop();return;}if(document.hidden)return;if(prev!==null)elapsed+=Math.max(0,now-prev);prev=now;try{draw(elapsed)}catch(error){console.error('Panorama frame failed',error);finish();return}if(success&&elapsed>=duration){finish();return;}if(!reduced||success)raf=requestAnimationFrame(frame);}
 function visibility(){cancelAnimationFrame(raf);prev=null;if(live&&!document.hidden)raf=requestAnimationFrame(frame);}
 document.addEventListener('visibilitychange',visibility);draw(0);if(!reduced||success)raf=requestAnimationFrame(frame);
 return {stop,finish};
}
