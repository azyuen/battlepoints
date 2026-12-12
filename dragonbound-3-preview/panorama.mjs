import {voidKeys,isVoid,voidLessons} from '../dragonbound/voidlands.mjs';
import {voidReady} from '../dragonbound/voidlands-art.mjs';
import {voidCombat,voidMachine,voidAim,voidCreature,libraryCrop,crossingFloor} from '../dragonbound/voidlands-scenes.mjs';
import {emberKeys,isEmber,emberRooms} from '../dragonbound/emberfall.mjs';
import {emberReady,emberCombat,emberMachine,emberCreature,emberAim} from '../dragonbound/emberfall-scenes.mjs';
import {duneKeys,duneFiles,duneRooms,isDune} from '../dragonbound/dunewatch.mjs';
import {duneImages} from '../dragonbound/dunewatch-art.mjs';
import {duneCombat,duneMachine,duneCreature,duneAim} from '../dragonbound/dunewatch-scenes.mjs';
import {crystalKeys,crystalRooms,isCrystal} from '../dragonbound/crystaldeep.mjs';
import {loadCrystalArt} from '../dragonbound/crystaldeep-art.mjs';
import {crystalAim,crystalCombat,crystalCreature,crystalMachine} from '../dragonbound/crystaldeep-scenes.mjs';
import {elderKeys,elderFiles,rooms,floors,heights,isElder} from '../dragonbound/elderwood.mjs';
import {loadElderArt,elderMachine,creature,animal,door,logSprite} from '../dragonbound/elderwood-art.mjs';
import {encounters,engineStage} from '../dragonbound/frost-encounters.mjs';
import {drawMechanism,segment,frostMechanismsReady} from '../dragonbound/frost-mechanisms.mjs';
import {WINDHAVEN,SKYFORGE,CLOUDSPIRE,STORMHEART,heartRooms,cloudRooms,isStormEducation,skyRooms,windRooms} from '../dragonbound/windhaven.mjs';
import {stormArtReady,stormEnemy,stormMechanism,stormAim} from '../dragonbound/stormreach-art.mjs';
import {enemyKinds,groundShadow} from '../dragonbound/encounter-art.mjs';
// Shared production and preview playback. Keep each finale on one camera crop.
// source floor anchor is measured in the original 2172 x 724 image.
export const scenes={...Object.fromEntries(voidKeys.map((id,i)=>[id,{file:'voidlands-bg-'+(i+1)+'.webp',floor:724*[162/214,614/640,183/214,170/213][i],steps:voidLessons[i].map(r=>r[3])}])),...Object.fromEntries(emberKeys.map((id,i)=>[id,{file:'emberfall-'+id+'.webp',floor:724*[145/213,190/214,590/640,556/640][i],steps:emberRooms[i].map(r=>r[3])}])),...Object.fromEntries(duneKeys.map((id,i)=>[id,{file:'dunewatch-'+duneFiles[i]+'.webp',floor:724*[148/213,302/320,434/500,182/214][i],steps:duneRooms[i].map(r=>r[3])}])),...Object.fromEntries(crystalKeys.map((id,i)=>[id,{
 file:'crystaldeep-'+id+'.webp',floor:724*[176/220,199/220,344/372,188/220][i],steps:crystalRooms[i].map(r=>r[3])
 }])),...Object.fromEntries(elderKeys.map((id,i)=>[id,{file:elderFiles[i],floor:floors[i]/heights[i]*724,steps:rooms[i].map(r=>r[3])}])),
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
// iPadOS desktop browsing can advertise Macintosh rather than iPad.
const ipadDevice=typeof navigator!=='undefined'&&(/iPad/i.test(navigator.userAgent)||(/Macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints>1));
const legacyIPad=ipadDevice&&Number((navigator.userAgent.match(/Version\/(\d+)/)||navigator.userAgent.match(/OS (\d+)_/)||[])[1]||16)<17;
const pending=new Map();
export function loadPanorama(id){
 if(!scenes[id]||typeof Image==='undefined')return Promise.resolve(null);
 if(!pending.has(id)){
  const job=new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im.naturalWidth?im:null);im.onerror=()=>resolve(null);im.src=new URL('../dragonbound/assets/'+scenes[id].file,import.meta.url).href;});
  pending.set(id,job);job.then(im=>{if(!im&&pending.get(id)===job)pending.delete(id)});
  if(legacyIPad&&pending.size>2){for(const key of pending.keys()){if(key!==id){pending.delete(key);break;}}}
 }
 return pending.get(id);
}
export async function createPanoramaPlayback(canvas,id,step,loadout,mode,done,valid=()=>true,review=false,battle={}){
 const im=await loadPanorama(id);if(!im||!valid()||!canvas.isConnected)return null;
 const [effects,enemies]=await Promise.all([import('../dragonbound/effects.mjs'),import('../dragonbound/tower-enemies.mjs')]);
 const storm=isStormEducation(id),elder=isElder(id),crystal=isCrystal(id),dune=isDune(id),ember=isEmber(id),voidlands=isVoid(id);
 if(dune)duneImages([]);
 await Promise.all([...(voidlands?[voidReady()]:[]),...(ember?[emberReady()]:[]),...(crystal?[loadCrystalArt()]:[]),...(elder?[loadElderArt()]:[]),effects.texturesReady,enemies.towerEnemiesReady,frostMechanismsReady,...(storm?[stormArtReady]:[])]);
 if(!valid()||!canvas.isConnected)return null;
 const success=mode==='success',reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const key=review?(storm?'wind-relay':'relay'):step<0?'intro':scenes[id].steps[step];
 const enemy=voidlands?voidCreature(key):ember?emberCreature(key):dune?duneCreature(key):crystal?crystalCreature(key):elder?creature(key):enemyKinds.has(key),stage=engineStage(key),portal=key==='portal'||key==='wind-portal'||key==='sky-portal'||key==='observatory-portal'||key==='cloud-portal';
 const plate=key==='treadle'||stage===0,lever=key==='transmission'||stage===1;
 const duration=reduced?900:(elder||crystal||dune||ember||voidlands)?4000:portal?7600:(key==='sky-chain'||key==='dock-chain'||key.startsWith('dock-')||key==='observatory-drive'||key.startsWith('cloud-'))?4600:stage===2?3800:plate||lever?2600:2900;
 const camera=stage>=0?7:Math.max(0,step);
 const resolution=legacyIPad?2:3;
 canvas.width=256*resolution;canvas.height=140*resolution;
 const c=canvas.getContext('2d');if(!c)return null;
 // Composite the whole equipped party so even additive book effects fade together.
 const layer=document.createElement('canvas');layer.width=canvas.width;layer.height=canvas.height;
 const party=layer.getContext('2d');if(!party){layer.width=layer.height=0;return null;}
 let live=true,raf=0,elapsed=0,prev=null,lastPaint=-Infinity;
 function stop(){if(!live)return;live=false;cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',visibility);layer.width=layer.height=0;}
 function finish(){if(live){stop();done?.();}}
 function draw(t){
  const u=success?Math.min(1,t/duration):0;
  const f=id===voidKeys[1]?libraryCrop(im.naturalWidth,im.naturalHeight,step):crop(im.naturalWidth,im.naturalHeight,scenes[id].floor,camera);
  c.setTransform(resolution,0,0,resolution,0,0);c.clearRect(0,0,256,140);
  c.drawImage(im,f.sx,f.sy,f.sw,f.sh,0,0,256,140);
  if(id===voidKeys[2])crossingFloor(c,f,im.naturalWidth);
  const floor=f.floorY+(crystal?3:0), seconds=reduced?0:t/1000;
  if(elder&&!reduced){c.save();c.fillStyle='#b0d472';for(let i=0;i<7;i++){const x=(i*41+seconds*5)%260,y=(i*23+seconds*4)%145;c.beginPath();c.ellipse(x,y,1.4,.55,Math.sin(seconds+i),0,7);c.fill()}c.restore()}
  const cast=success&&!plate&&!lever;
  const spell=cast?Math.min(6.2,portal?(reduced?u*9:t/490):u*6.2):0;
  // Contact precedes travel through the wire. Physical controls never fire a spell.
  const power=plate?segment(u,.60,.96):lever?segment(u,.55,.95):
    segment(spell,3,portal?4.65:5.65);
  // The lion stands on the sunken circle to the right of the Nexus steps.
  const voidFloor=key==='riftkeeper'?floor+12*im.naturalHeight/213*140/f.sh:floor;
  if(enemy){
    c.save();c.globalAlpha=(key==='thornak'||key==='colossus'||key==='sandwarden'||key==='riftkeeper'||key==='forgewarden')&&!battle.final?1:1-segment(spell,3.35,5.4);
    if(voidlands){groundShadow(c,183,voidFloor);voidCombat(c,key,voidFloor,spell,seconds,battle)}else if(ember){groundShadow(c,183,floor);emberCombat(c,key,floor,spell,seconds,battle)}else if(dune){groundShadow(c,183,floor);duneCombat(c,key,floor,spell,seconds,battle)}else if(crystal){groundShadow(c,183,floor);crystalCombat(c,key,floor,spell,seconds,battle)}else if(elder){const air=key==='owl'||key==='moth';groundShadow(c,183,floor);c.save();c.translate(183,0);c.scale(-1,1);animal(c,key,spell>4&&(key!=='thornak'||battle.final)?(key==='thornak'?4:2):spell>2?(key==='thornak'?1+(battle.cycle||0):1):0,0,floor-(air?15+Math.sin(seconds*3)*2:0),key==='thornak'?78:key==='elder'?53:32);c.restore();
     if(key==='thornak'&&cast&&spell>1&&spell<3){const move=battle.cycle||0,progress=(spell-1)/2;
      if(move===1)logSprite(c,177-107*progress,floor-53-22*Math.sin(Math.PI*progress)+24*progress,progress*6,15);
      else{c.save();c.strokeStyle=move===0?'#f2c861':'#79b05d';c.lineWidth=move===0?1.5:2.5;c.beginPath();
       if(move===0)c.ellipse(180,floor-2,2+44*progress,2+3*progress,0,0,7);
       else{c.moveTo(172,floor-28);c.quadraticCurveTo(145,floor-7,170-82*Math.sin(progress*Math.PI),floor-20)}
       c.stroke();c.restore()}
     }
    }else{groundShadow(c,183,floor+(storm&&key==='sentinel'?4:0));if(storm)stormEnemy(c,key,spell>=4?'defeat':spell>=2.8?'hit':'idle',183,floor,seconds);else enemies.towerEnemy(c,key,spell>=3?'hit':'idle',183,floor,seconds);}c.restore();if(elder&&step===6&&success&&(key!=='thornak'||battle.final))door(c,212,floor,46,segment(spell,4.4,6.1));
  }else if(key!=='intro'){if(voidlands)voidMachine(c,key,floor,power);else if(ember)emberMachine(c,key,floor,power);else if(dune)duneMachine(c,key,floor,power);else if(crystal)crystalMachine(c,key,floor,power,id==='shimmerstone-mines');else if(elder)elderMachine(c,key,floor,power,seconds);else if(storm)stormMechanism(c,key,floor,power,seconds);else drawMechanism(c,key,floor,power,seconds,id);}
  const controlX=stage===0?125:stage===1?150:151;
  const walk=portal?Math.max(0,Math.min(1,(u-.43)/.53)):plate?segment(u,.06,.60):lever?segment(u,.06,.55):0;
  const endX=portal?(storm?205:183):plate?controlX:controlX-9;
  const shift=stage<0?16:0;
  const startX=stage===1?125:stage===2?141:34+shift;
  const offset=startX-34-shift+(endX-startX)*walk;
  const jump=plate?Math.sin(Math.PI*segment(u,.40,.60))*12+segment(u,.40,.60)*(18-power*4):stage===1?14*(1-walk):0;
  const targetX=(voidlands||ember||dune||crystal)?(enemy?183:153):elder?(enemy?183:153):storm?(enemy?183:(key==='observatory-portal'||key==='cloud-orbs')?145:(key==='dock-navigation'||key==='dock-launch')?124:key.startsWith('cloud-')?132:(key.startsWith('sky-')||key.startsWith('dock-')||key==='observatory-drive')?132:151):enemy||portal?183:stage===2?207:152;
  const targetY=voidlands?voidFloor-voidAim(key):ember?floor-emberAim(key):dune?floor-duneAim(key):crystal?floor-crystalAim(key)+(enemy?0:5):elder?floor-(key==='thornak'?43:key==='elder'||key==='owl'||key==='moth'?29:enemy?16:14):storm?(enemy?floor-stormAim(key):floor-23):enemy?floor-enemies.towerEnemyAim(key,183,floor,seconds).y:portal?48:stage===2?23:19;
  const alpha=portal?1-segment(u,.91,.99):1;
  party.setTransform(resolution,0,0,resolution,0,0);party.clearRect(0,0,256,140);
  party.save();party.translate(shift,floor-114);party.scale(.4,.4);
  effects.party(party,loadout,spell,{x:(targetX-shift)/.4,y:(storm||elder||crystal||dune||ember||voidlands)?(targetY-floor+114)/.4:(114-targetY)/.4,environment:!enemy},seconds,{
    offset:offset/.4,rise:jump/.4,walking:walk>0&&walk<1,walkTime:walk>0?offset/25:seconds,
    dragonOpacity:portal?1-segment(u,.39,.48):1
  });
  party.restore();c.save();c.globalAlpha=alpha;c.drawImage(layer,0,0,256,140);c.restore();
  if(!reduced&&!storm&&!elder&&!crystal&&!dune&&!ember&&!voidlands){const outdoor=id==='snowfall-village';c.save();for(let i=0;i<(outdoor?24:9);i++){const speed=outdoor?3+i%4:0.8+i%3*.35;const y=((i*47.31+t/1000*speed)%150+150)%150-5;const x=((i*83.17+Math.sin(t/3800+i)*4+(outdoor?t/1000*1.2:0))%256+256)%256;c.globalAlpha=outdoor?.23+(i%3)*.09:.12+(i%3)*.045;c.fillStyle=outdoor?'#f5fbff':'#c6e9ff';c.beginPath();c.arc(x,y,outdoor?.35+(i%3)*.22:.3+(i%2)*.2,0,Math.PI*2);c.fill()}c.restore();}
 }
 function frame(now){if(!live||!valid()||!canvas.isConnected){stop();return;}if(document.hidden)return;if(prev!==null){const gap=Math.max(0,now-prev);elapsed+=legacyIPad&&!reduced?Math.min(gap,50):gap;}prev=now;if(!legacyIPad||now-lastPaint>=30||(success&&elapsed>=duration)){lastPaint=now;try{draw(elapsed)}catch(error){console.error('Panorama frame failed',error);finish();return}}if(success&&elapsed>=duration){finish();return;}if(!reduced||success)raf=requestAnimationFrame(frame);}
 function visibility(){cancelAnimationFrame(raf);prev=null;if(live&&!document.hidden)raf=requestAnimationFrame(frame);}
 document.addEventListener('visibilitychange',visibility);draw(0);if(!reduced||success)raf=requestAnimationFrame(frame);
 return {stop,finish};
}
