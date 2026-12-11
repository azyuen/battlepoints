import {tideArtReady} from './tide-art.mjs';
import {foundryArtReady} from './foundry-art.mjs';
import {machineryReady} from './machinery-art.mjs';
import {backdropsReady,paintedHallActive} from './hall-backdrops.mjs';
import {towerEnemiesReady} from './tower-enemies.mjs';
import {hasHall} from './chronosia-art.mjs';
import {party,texturesReady} from './effects.mjs';
import {loadout} from './rpg.mjs';
import {clamp,ease,rect,oval,gem} from './pixel.mjs';
import {companion} from './companion.mjs';
import {landscape,palettes,motes} from './scenery.mjs';
import {encounter,titles,setbacks} from './choreography.mjs';
import {bossShot,guardians} from './guardian-art.mjs';
import {solution,reading,instrument} from './solution-art.mjs';
import {frostScene} from './frost-art.mjs';
import {frostDungeons} from './fractions.mjs';
import {time} from './math.mjs';
export function shotContext(state,r,q){
 const step=r.reviewId===undefined?r.step:4;
 return {party:loadout(state),id:r.dungeon,step,level:q.difficulty||r.reviewLevel||1,stage:state.xp>=360?2:state.xp>=120?1:0,
 name:state.dragon,item:state.equipped,variant:(r.seed||0)%3,visual:solution(q,r.draft),
 title:frostDungeons[r.dungeon]?q.name:step===7?guardians[r.dungeon][0]:titles[r.dungeon][step],
 result:q.fields.map(f=>f.label+' '+(['dial','time'].includes(f.type)?time(f.value):f.value)+(f.unit?' '+f.unit:'')).join(' · ')};
}
export const duration=s=>s.step===7?(s.id==='palace'?11000:8400):[2,6].includes(s.step)?5400:4100;
function draw(canvas,s,mode,u,t){
 const wide=mode==='success',height=420,w=768;
 if(canvas.width!==w||canvas.height!==height){canvas.width=w;canvas.height=height}
 const c=canvas.getContext('2d'),p=palettes[s.id],failed=mode==='failure',idle=mode==='idle';
 const progress=failed?.34*Math.sin(u*Math.PI):idle?0:u;
 c.setTransform(3,0,0,3,0,0);c.imageSmoothingEnabled=false;c.save();c.translate(0,-2);
 // The palace clock halts, rewinds, then restarts. Pause/reduced-motion use the same pose path.
 if(s.id==='palace'&&wide)t=u<.23?t:u<.43?1.8:u<.68?1.8-(u-.43)*5:.55+(u-.68)*8;
 rect(c,-30,-20,318,201,p[0]);const hall=hasHall(s.id),transition=(hall||s.id==='tower')&&wide&&s.step<7;
 const travel=transition&&u>=.92?1:0;
 const fade=transition?ease(u,.80,.92)*(s.step===6?1:1-ease(u,.92,1)):0;
 landscape(c,s.id,s.id==='tower'?(s.step+travel)*67:hall?(s.step+travel)*49:0,t);
 const frame={...s,step:travel?Math.min(6,s.step+1):s.step===7&&s.party&&!hall?0:s.step,p,u:travel?0:progress,t,idle:idle||!!travel,failed,back:u};
 c.save();
 const h=frostDungeons[s.id]?frostScene(c,frame):frame.step===7?bossShot(c,frame):encounter(c,frame);
 c.restore();
 if(s.party){
 const [x,y]=frame.target||[164,82];c.save();const move=hall&&frame.step<7&&wide&&!travel?ease(u,.60,.80):0;
 const dx=(h.x-68)*move,dy=(h.y-118)*move;
 c.translate(dx,4+dy);c.scale(.4,.4);
 party(c,s.party,wide&&!travel?u*6.4:0,{x:(x-dx)/.4,y:(y-4-dy)/.4,environment:true});c.restore();
 }else companion(c,h.x,h.y,s.name,h.pose,t,s.stage,s.item);
 if(wide&&(!transition||hall&&!travel&&u<.78)&&s.visual&&s.step!==7&&!['clock','fraction'].includes(s.visual.kind)&&u>.38){
 c.save();if(hall||s.step===0&&s.id!=='tower')c.translate(-141,-32);c.globalAlpha=ease(u,.38,.47);rect(c,153,46,61,50,p[0]);rect(c,154,47,59,48,p[1]);rect(c,155,48,57,1,p[3]);
 instrument(c,s.visual,ease(u,.44,.88),p);c.restore();
 }
 motes(c,s.id,t,s.level);
 // Foreground framing with gem clusters; leaves both performers in the middle plane.
 if(!paintedHallActive(s.id))for(const [x,y,size] of [[2,136,12],[9,139,8],[249,139,10],[256,136,15]])gem(c,x,y,size,p[2],p[0]);
 if(fade>0){c.save();c.globalAlpha=fade;rect(c,0,-2,256,144,'#081322');c.restore()}
 c.restore();
}
export function preview(canvas,id,state){const paint=()=>draw(canvas,{id,name:state.dragon,party:loadout(state),step:0,level:1,variant:0},'idle',0,.5);Promise.all([texturesReady,towerEnemiesReady,backdropsReady,machineryReady,tideArtReady,foundryArtReady]).then(()=>{if(canvas.isConnected)paint()})}
// iPadOS desktop browsing can advertise Macintosh rather than iPad.
const ipadDevice=typeof navigator!=='undefined'&&(/iPad/i.test(navigator.userAgent)||(/Macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints>1));
const legacyIPad=ipadDevice&&Number((navigator.userAgent.match(/Version\/(\d+)/)||navigator.userAgent.match(/OS (\d+)_/)||[])[1]||16)<17;
// A single visible-time clock owns completion, skip and cancellation.
export function playback(canvas,s,mode='idle',done,caption){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const length=reduced?(mode==='failure'?500:1100):mode==='failure'?1400:duration(s);
 let elapsed=0,previous=null,lastPaint=-Infinity,raf=0,live=true;
 function stop(){live=false;cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',visibility)}
 function finish(){if(!live)return;stop();done?.()}
 function frame(now){
 if(!live||!canvas.isConnected){stop();return}
 if(document.hidden)return;
 if(previous!==null){const gap=Math.max(0,now-previous);elapsed+=legacyIPad&&!reduced?Math.min(gap,50):gap;}previous=now;
 const u=mode==='idle'?0:clamp(elapsed/length);
 if(elapsed-lastPaint>=(mode==='idle'?90:1000/30)||u===1){
 lastPaint=elapsed;const pos=reduced&&mode!=='idle'?1:u;
 draw(canvas,s,mode,pos,reduced?0:elapsed/1000+s.variant*.33);
 if(caption){
 const boss=s.step===7,measure=reading(s.visual,ease(pos,.44,.88));
 let line=mode==='failure'?setbacks[s.id]:boss?guardians[s.id][pos<.23?0:pos<.53?1:pos<.81?2:3]:s.title;
 if(mode==='success'&&pos>.43&&measure)line+=' · '+measure;
 caption.textContent=line}
 }
 if(mode!=='idle'&&u===1){finish();return}
 if(!reduced||mode!=='idle')raf=requestAnimationFrame(frame);
 }
 function visibility(){cancelAnimationFrame(raf);previous=null;if(!document.hidden&&live)raf=requestAnimationFrame(frame)}
 document.addEventListener('visibilitychange',visibility);frame(performance.now());
 Promise.all([texturesReady,towerEnemiesReady,backdropsReady,machineryReady]).then(()=>{if(live&&canvas.isConnected){lastPaint=-Infinity;if(reduced&&mode==='idle')draw(canvas,s,mode,0,0)}});
 return {stop,finish};
}
