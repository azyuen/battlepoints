import {backdropsReady} from './hall-backdrops.mjs';
import {towerEnemiesReady} from './tower-enemies.mjs';
import {party,texturesReady} from './effects.mjs';
import {loadout} from './rpg.mjs';
import {frostScene} from './frost-art.mjs';
import {frostDungeons} from './fractions.mjs';
import {landscape,palettes,motes} from './scenery.mjs';
import {tideFloor} from './tide-art.mjs';
import {foundryFloor} from './foundry-art.mjs';
import {enemies} from './combat.mjs';
import {combatGuardian} from './guardian-art.mjs';
import {companion} from './companion.mjs';
import {dial} from './solution-art.mjs';
import {rect,oval,gear,gem,sparkle,stroke,ease} from './pixel.mjs';

function bolt(c,x,y,X,Y,p,t,n){
 for(let i=0;i<n;i++){
 let a=x,b=y;
 for(let j=1;j<=6;j++){const k=j/6,u=x+(X-x)*k+(j===6?0:Math.sin(j*9+i+t*6)*8),v=y+(Y-y)*k;
 stroke(c,a,b,u,v,i?p[4]:p[5],i?1:2);a=u;b=v}
 }}
function spell(c,id,phase,p,t,u,score,counter){
 const release=ease(u,.16,.62),impact=Math.sin(Math.PI*ease(u,.50,.98));
 const from=counter?183:70,to=counter?62:185,x=from+(to-from)*release,y=75-16*Math.sin(release*Math.PI);
 if(!score){for(let j=0;j<6;j++)rect(c,from+j*3,80+u*j*7,2,2,p[2]);return}
 if(u<.24)for(let i=0;i<score*2;i++)sparkle(c,from+Math.cos(t*5+i)*14,79+Math.sin(t*5+i)*12,p[4]);
 const theme=id==='palace'?['tower','citadel','skybridge'][phase]:id;
 if(theme==='tower'){
  for(let i=0;i<score;i++){const a=t*4+i*6.28/score;gear(c,x+Math.cos(a)*12,y+Math.sin(a)*12,3+score,t+i,p[4],p[1])}
  if(score>=4){dial(c,to,66,Math.max(2,impact*24),t*100,p);for(let i=0;i<score*4;i++)gem(c,to+Math.cos(i)*impact*36,72+Math.sin(i)*impact*30,3,p[4],p[2])}
 }else if(theme==='observatory'){
  for(let i=0;i<score;i++){const a=t+i*1.25;oval(c,x+Math.cos(a)*14,36+Math.sin(a)*8,3,3,p[4]);}
  stroke(c,x,37,to,80,p[4],Math.max(1,Math.round(impact*score)));for(let j=0;j<score*7;j++)rect(c,to-35+j*2,98+Math.sin(j*.2+t*5)*impact*10,3,3,p[3]);
 }else if(theme==='foundry'){
  for(let i=0;i<score;i++)rect(c,x-(counter?-1:1)*i*5,y-3+i%2,7,4,p[i%2?3:5]);
  gear(c,x,y,score+3,t*8,p[5],p[1]);for(let j=0;j<score*5;j++)rect(c,to+Math.cos(j)*impact*32,75+Math.sin(j)*impact*25+impact*8,2,2,p[4]);
 }else if(theme==='citadel'){
  for(let i=0;i<score;i++){const w=5+release*(9+i*3),h=w*.62,Y=85-i*5;
   stroke(c,x-w,Y,x,Y-h,p[4]);stroke(c,x,Y-h,x+w,Y,p[5]);stroke(c,x+w,Y,x,Y+h,p[3]);stroke(c,x,Y+h,x-w,Y,p[4]);stroke(c,x-w,Y,x-w,Y-14*impact,p[5]);}
 }else{
  bolt(c,x-12,y-25,to,79,p,t,Math.max(1,score-1));if(score===5)for(let i=0;i<3;i++)bolt(c,132+i*38,8,to+i*5,90,p,t+i,1);
 }
 if(id==='palace'&&score>=3){
  for(let j=0;j<score*3;j++){const a=j+t;gem(c,to+impact*Math.cos(a)*40,68+impact*Math.sin(a)*36,3,p[5],p[3])}
  if(phase===2)dial(c,135,31,10,t*200,p);
 }
}
export function arena(canvas,state,b,mode,done,score=b.cast?.score||0,onImpact){
 canvas.width=768;canvas.height=378;const c=canvas.getContext('2d'),p=palettes[b.id],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const animated=['intro','cast','counter','preview'].includes(mode),duration=reduced?450:mode==='intro'?1250:mode==='counter'?1100:3100;
 let impacted=false,raf,elapsed=0,prev=null,last=-100,live=true;
 function stop(){live=false;cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',visibility)}
 function finish(){if(!live)return;stop();done?.()}
 function frame(now){
  if(!live||!canvas.isConnected){stop();return}
  if(document.hidden){prev=null;return}
  if(prev!==null)elapsed+=Math.min(100,now-prev);prev=now;
  const u=animated?Math.min(1,elapsed/duration):0;
  if(elapsed-last>=45||u===1){
   last=elapsed;const t=reduced?0:elapsed/1000,fx=reduced?.63:u,counter=mode==='counter',attack=['cast','counter','preview'].includes(mode);
   c.setTransform(3,0,0,3,0,0);c.imageSmoothingEnabled=false;rect(c,0,0,256,126,p[0]);landscape(c,b.id,b.id==='tower'?469:frostDungeons[b.id]?0:343,b.id==='tower'&&mode==='cast'&&score===5&&fx>.35&&fx<.65?.35:t);
   if(b.id==='observatory')tideFloor(c,-20,119,300,t);
   if(b.id==='foundry')foundryFloor(c,-20,119,300,t);
   if(b.id==='palace'&&b.phase>0){
    for(let i=0;i<8;i++){const x=17+i*31,y=15+Math.sin(t*.6+i)*6+(i%3)*9;
     if(b.phase===1){gem(c,x,y,5+i%4,p[4],p[2]);stroke(c,x,y+8,x+5,y+15,p[3])}
     else{sparkle(c,x,y,p[5]);if(i%3===0)dial(c,x,y,6,t*44+i*84,p)}
    }
   }
   const impact=attack?Math.sin(Math.PI*ease(fx,.51,.9)):0;
   const lethal=mode==='cast'&&b.hp<=0&&b.phase===enemies[b.id].hp.length-1;
   const defeated=mode==='won'?1:lethal?ease(fx,3/5.2,.94):0;
   c.save();c.globalAlpha=1-defeated;c.translate(180+(counter?0:impact*score),mode==='intro'?(1-ease(fx,0,.75))*-32+24:24);
   if(defeated<1){if(frostDungeons[b.id]){c.translate(-180,-24);frostScene(c,{id:b.id,p,t,u:0,step:7,party:true})}else combatGuardian(c,b.id,b.phase,{p,t,u:attack?fx*.6:.15,visual:null,pose:counter?'attack':attack&&fx>.51&&fx<.94&&score>0?'hit':'idle'});
   const scars=Math.floor(4*(1-b.hp/enemies[b.id].hp[b.phase]));
   for(let i=0;i<scars;i++){const x=-9+i*5,y=32+(i%2)*7;stroke(c,x,y,x+3,y+5,p[0],2);stroke(c,x+3,y+5,x,y+9,p[4])}
   }
   c.restore();
   if(defeated>0&&defeated<1){for(let i=0;i<20;i++){c.save();c.globalAlpha=1-defeated;sparkle(c,180+Math.cos(i*2.4)*defeated*48,65+Math.sin(i*2.4)*defeated*45,p[4]);c.restore()}}
   if(!impacted&&mode==='cast'&&fx*5.2>=3){impacted=true;onImpact?.()}
   c.save();c.scale(.4,.4);party(c,loadout(state),attack&&!counter?fx*5.2:0,{x:440,y:190,damage:b.cast?.damage||0});c.restore();
   const charged=b.answers.filter(a=>a.ok).length;
   for(let i=0;i<charged;i++){
    const a=t*.6+i*1.2,x=57+Math.cos(a)*24,y=71+Math.sin(a)*8;
    if(b.id==='tower')gear(c,x,y,4,t+i,p[4],p[2]);
    else if(b.id==='observatory'){sparkle(c,87+i*14,32+Math.sin(i)*8,p[5]);if(i)stroke(c,73+i*14,32+Math.sin(i-1)*8,87+i*14,32+Math.sin(i)*8,p[3])}
    else if(b.id==='foundry'){rect(c,75+i*5,86-i*2,7,4,p[5]);sparkle(c,77+i*5,83-i*2,p[4])}
    else if(b.id==='citadel')gem(c,156+i*12,100-Math.sin(i)*8,5,p[4],p[2]);
    else if(b.id==='skybridge')stroke(c,x,y,x+4,y-6,p[5],2);
    else gem(c,x,y,4,p[4],p[2]);
   }
   if(counter)spell(c,b.id,b.phase,p,t,fx,counter?3:score,counter);
   motes(c,b.id,t,1+charged);
  }
  if(animated&&u>=1){finish();return}if(!reduced||animated)raf=requestAnimationFrame(frame);
 }
 function visibility(){prev=null;cancelAnimationFrame(raf);if(!document.hidden&&live)raf=requestAnimationFrame(frame)}
 document.addEventListener('visibilitychange',visibility);frame(performance.now());Promise.all([texturesReady,towerEnemiesReady,backdropsReady]).then(()=>{if(live&&canvas.isConnected&&reduced&&!animated){last=-Infinity;frame(performance.now())}});return {stop,finish};
}
