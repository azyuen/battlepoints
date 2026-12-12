import {lessonBoss} from './boss-animation.mjs';
import {movement} from './enemy-movement.mjs';
import {voidProp,voidEnemy} from './voidlands-art.mjs';
import {groundShadow} from './encounter-art.mjs';
import {segment} from './frost-mechanisms.mjs';

const heights={fox:40,orrery:43,golem:50,griffin:48,riftkeeper:87};
export const voidCreature=key=>Object.hasOwn(heights,key);
export const voidExit=(key,final)=>key==='gate'||(key==='riftkeeper'&&!!final);

function portal(c,y,p,alpha=1){
 c.save();c.globalAlpha*=alpha;
 groundShadow(c,205,y,32,3);
 voidProp(c,p>.79?'portal':p>.19?'turning':'sealed',205,y+.5,72);
 c.restore();
}

function combat(c,key,floor,spell,seconds,battle,exit){
 const boss=key==='riftkeeper',orb=key==='orrery',h=heights[key];
 const strike=spell>1&&spell<3.6;
 const defeated=spell>=3.6&&(!boss||exit);
 const hover=(orb||key==='griffin')?((orb?19:10)+2*Math.sin(seconds*3))*(1-segment(spell,3.6,4.45)):0;
 const x=boss?189:183,y=floor-hover;
 c.save();
 if(defeated)c.globalAlpha*=1-segment(spell,4.15,5.5);
 groundShadow(c,x,floor,boss?39:orb?13:21,orb?2:4);
 c.translate(x,y+.5);
 // These two attack cells face the opposite way to their idle cells.
 if(strike&&(key==='griffin'||key==='golem'))c.scale(-1,1);
 const cue=boss&&lessonBoss(c,'voidlands',seconds,h,spell,['claw','nova','rift'][battle.cycle||0],1);
 if(!cue&&(defeated||strike||!movement(c,'voidlands',key,seconds,h))) voidEnemy(c,{species:key,kind:boss?'bell':key,hp:defeated?0:1,cast:strike?1:0,move:battle.cycle?'rift':'claw'},h);
 c.restore();
 if(boss){
  // Lose one seal on impact. Leave the remaining seals centred between questions.
  const count=exit?1:3-(battle.cycle||0),hit=segment(spell,3,4);
  for(let i=0;i<count;i++){
   const last=i===count-1;
   c.save();
   if(last)c.globalAlpha*=1-hit;
   voidProp(c,'star',x+(2*i-count+1+hit)*11,floor-104+Math.sin(seconds*3+i)*1.5,11);
   c.restore();
  }
 }
 if(strike&&(orb||boss)){
  const t=segment(spell,1,3.55);
  c.save();c.globalAlpha*=1-segment(t,.8,1);
  // Continue the painted projectile from the orb or the lion's raised rune.
  const source=boss?(battle.cycle?x-22:x-27):x-21;
  const up=boss?(battle.cycle?72:39):16;
  voidProp(c,'light',source+(104-source)*t,y-up+(boss?up-24:17)*t,7+5*t);
  c.restore();
 }
 if(exit)portal(c,floor,segment(spell,5.3,6.2),segment(spell,5,5.6));
 return [x,y-h*.5];
}

export function voidScene(c,key,floor,spell,p,seconds,battle,walk,exit,library,threshold){
 if(voidCreature(key))return combat(c,key,floor,spell,seconds,battle,exit);
 const prop=(name,x,w,h=0)=>voidProp(c,name,x,floor-h,w);
 const base=(name,x,w)=>{
  groundShadow(c,x,floor,w*.43,2.6);
  prop(name,x,w,-.5);
 };
 const aim=(x,h)=>[x,floor-h];
 const dial=(x,on)=>base(on?'charged':'dial',x,31);
 // The glowing centre sits above the stem, below the top of the brass ring.
 function transfer(name,x,a,end,b,start,finish){
  if(p<=start||p>=finish)return;
  const t=segment(p,start,finish);
  prop(name,x+(end-x)*t,13,a+(b-a)*t+24*Math.sin(Math.PI*t)-6);
 }
 switch(key){
 case 'balance':
  base(p>.85?'rift':'bud',184,27);
  for(const sign of [-1,1]){
   const x=184+sign*34,rise=23+sign*14*(1-p);
   groundShadow(c,x,floor,15,2);
   prop('deck',x,38,rise);
   prop(sign>0?'star':'light',x,14,rise+19);
  }
  return aim(150,34);
 case 'lift':{
  const rise=43*segment(p,.15,.93);
  base(p>.08?'pulse':'coil',215,35);
  groundShadow(c,155,floor,23,2);
  prop('lift',155,51,rise);
  prop('star',155,16,23+rise);
  return aim(155,30);
 }
 case 'relay':{
  const x=library?128:150,end=library?194:219;
  dial(x,p>.04);dial(end,p>.88);
  transfer('light',x,29,end,29,.05,.89);
  return aim(x,29);
 }
 case 'coil':{
  const x=library?128:149;
  base(p>.05?'pulse':'coil',x,37);
  // Match the opening shell's height across differently proportioned crops.
  const open=p>.81;
  base(open?'rift':p>.38?'bloom':'bud',211,open?55:p>.38?47:43);
  transfer('star',x,32,211,30,.06,.82);
  return aim(x,32);
 }
 case 'ferry':{
  dial(141,p>.04);
  const t=segment(p,.12,1),x=198+90*t,rise=14+15*Math.sin(Math.PI*t);
  prop('bridge',x,55,rise);
  prop('star',x,15,rise+20);
  return aim(141,29);
 }
 case 'bridge':
  dial(137,p>.04);
  for(let i=0;i<3;i++){
   const x=171+i*32;
   groundShadow(c,x,floor,15,2);
   prop('deck',x,34,3+24*segment(p,.05+i*.23,.49+i*.23));
  }
  return aim(137,29);
 case 'gate':{
  const x=library?147:143;
  portal(c,floor-threshold,segment(p,.44,.98));
  c.save();c.globalAlpha*=1-segment(walk,.06,.39);
  dial(x,p>.05);c.restore();
  transfer('light',x,29,205,32+threshold,.06,.54);
  return aim(x,29);
 }
 }
}

// Library shelves in the 427 × 640 reference image, from the entrance upward.
const shelves=[[21,402,614],[33,213,516],[220,393,455],[73,205,412],[211,393,363],[84,260,298],[84,235,200],[233,393,145]];
export function libraryCrop(width,height,step){
 const [left,right,base]=shelves[Math.max(0,step+1)];
 const sw=Math.min(192,right-left)*width/427,sh=sw*140/256;
 const sx=(left+right)*width/854-sw/2,sy=base*height/640-sh*118/140;
 return {sx,sy,sw,sh,floorY:118};
}
export function crossingFloor(c,f,width){
 // Keep a walkable deck under the party as the camera passes the waterfall.
 for(let i=0;i<7;i++){
  const x=((138+(i+.5)*49.5)*width/640-f.sx)*256/f.sw;
  voidProp(c,'bridge',x,f.floorY+18,51*width/640*256/f.sw,20);
 }
}
