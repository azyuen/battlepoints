import {lessonBoss} from './boss-animation.mjs';
import {movement} from './enemy-movement.mjs';
import {emberArtReady,emberProp,emberDoor,emberEnemy} from './emberfall-art.mjs';
import {groundShadow} from './encounter-art.mjs';
import {segment} from './frost-mechanisms.mjs';

export const emberReady=emberArtReady;
const heights={crawler:39,drone:40,striker:46,hammer:52,forgewarden:91};
export const emberCreature=key=>Object.hasOwn(heights,key);
// The Heart furnace reuses the foundry line one room before the final seal.
export const emberExit=(key,step,final)=>step===6&&
 (key==='gate'||key==='line'||(key==='forgewarden'&&!!final));

function portal(c,y,open,opacity=1){
 c.save();
 c.globalAlpha*=opacity;
 groundShadow(c,205,y,31);
 c.translate(205,y+1);
 c.scale(.72,.72);
 emberDoor(c,0,0,open);
 c.restore();
}

function combat(c,key,y,spell,seconds,battle,exit){
 const boss=key==='forgewarden',drone=key==='drone',height=heights[key];
 const down=(!boss||battle.final)&&spell>=3.65;
 const attack=spell>1&&spell<3.65;
 const hover=drone?(21+2*Math.sin(seconds*3))*(1-segment(spell,3.65,4.5)):0;
 const x=183,feet=y-hover;
 c.save();
 if(down)c.globalAlpha*=1-segment(spell,4.1,5.5);
 groundShadow(c,x,y,drone?14:boss?34:key==='crawler'?24:19,drone?2:4);
 c.translate(x,feet+.5);
 const cue=boss&&lessonBoss(c,'emberfall',seconds,height,spell,battle.cycle===1?'eruption':'slam',1);
 if(!cue&&(down||attack||!movement(c,'emberfall',key,seconds,height))) emberEnemy(c,{species:key,kind:boss?'bell':key,hp:down?0:1,cast:attack?1:0,
  move:battle.cycle===1?'eruption':'strike'},height);
 c.restore();
 if(attack&&(boss||drone)){
  const t=segment(spell,1,3.5);
  c.save();
  c.globalAlpha*=1-segment(t,.78,1);
  if(drone){
   emberProp(c,'flame',168-60*t,feet-15-10*Math.sin(Math.PI*t),7+t*5);
  }else if(battle.cycle===1){
   for(let i=0;i<3;i++){
    const rise=Math.sin(Math.PI*segment(t,i*.18,i*.18+.62));
    if(rise>0)emberProp(c,'flame',146-19*i,y,21*rise);
   }
  }else{
   c.strokeStyle='#ffcf75';c.lineWidth=1.6;
   c.beginPath();c.ellipse(165-28*t,y-1,2+34*t,1+3*t,0,0,Math.PI*2);c.stroke();
  }
  c.restore();
 }
 if(exit)portal(c,y,segment(spell,5.35,6.2),segment(spell,5,5.6));
 return [x,feet-height*(key==='hammer' ? .38 : .5)];
}

// Local coordinates are measured upwards from the party's boot line.
function machine(c,key,y,p,walk,exit){
 const prop=(id,x,w,up=0,h)=>emberProp(c,id,x,y-up,w,h);
 const base=(id,x,w)=>{
  groundShadow(c,x,y,w*.48,2.7);
  prop(id,x,w,-.4);
 };
 const aim=(x,up)=>[x,y-up];
 const gauge=()=>base(p>.05?'pressure':'dial',151,44);
 const gear=x=>base(p>.05?'gearOn':'gear',x,43);
 const kiln=(x,w)=>base(p>.32?'litFurnace':'furnace',x,w);
 // Keep the underside of the billet on the roller crowns throughout travel.
 const belt=(left,w)=>{
  for(let x=left+w/2;x<256+w/2;x+=w-1.6)
   base(Math.floor(p*21)%2?'beltOn':'belt',x,w);
  return w*.40-.5;
 };
 const deck=(x,w,rise,id)=>{
  groundShadow(c,x,y,w*.45,3);
  if(rise>0)prop('extended',x,w*.7,0,rise+9);
  prop(id,x,w,rise-.4);
 };
 switch(key){
 case 'counter':{
  gauge();
  const drop=segment(p,.25,.75);
  base(drop>.6?'plateOn':'plate',205,42);
  prop('ingot',205,21,15-3*drop);
  return aim(151,19);
 }
 case 'belt':{
  const top=belt(132,44);
  prop('ingot',153+119*p,21,top);
  return aim(153,top+5);
 }
 case 'kiln':
  gauge();kiln(207,61);
  if(p>.32&&p<.9)prop('flame',207,15*Math.sin(Math.PI*segment(p,.32,.9)),9);
  return aim(151,19);
 case 'lift':{
  gear(149);
  const rise=32*segment(p,.18,.93);
  deck(207,52,rise,'lift');
  prop('ingot',207,21,rise+20);
  return aim(155,17);
 }
 case 'gate':
  portal(c,y,segment(p,.27,.96));
  c.save();c.globalAlpha*=1-segment(walk,.12,.43);
  base(p>.12?'leverOn':'lever',148,35);
  c.restore();
  return aim(148,14);
 case 'press':{
  const strike=p>.18&&p<.49;
  const top=belt(181,30)-.7;
  base(strike?'strike':'press',155,61);
  prop('ingot',155+118*segment(p,.52,1),19,top,strike?3:7);
  return aim(155,33);
 }
 case 'ladle':{
  kiln(148,52);
  const pour=p>.3&&p<.72;
  // The chain links share a suspension point across both atlas frames.
  base('plate',207,44);
  prop('bridge',207,60,41);
  prop(pour?'pour':'ladle',207,pour?27:24,pour?13:24);
  if(pour)prop('splash',207,17*Math.sin(Math.PI*segment(p,.3,.72)),13);
  if(p>.65)prop('ingot',207,19,14,9*segment(p,.65,.88));
  return aim(148,16);
 }
 case 'gear':
  gauge();gear(193);
  deck(232,36,22*segment(p,.32,.95),'platform');
  return aim(151,19);
 case 'pistons':
  base(p>.09&&p<.55?'strike':'press',144,46);
  base(p>.28&&p<.55?'strike':'press',187,46);
  deck(230,40,27*segment(p,.57,.97),'lift');
  return aim(144,25);
 case 'line':{
  const strike=p>.47&&p<.66;
  c.save();
  if(exit)c.globalAlpha*=1-segment(walk,0,.22);
  gear(139);kiln(180,44);
  const top=belt(235,22)-.5;
  base(strike?'strike':'press',219,43);
  if(p>.32&&p<.72)prop('steam',180,13*Math.sin(Math.PI*segment(p,.32,.72)),24+12*segment(p,.47,.72));
  if(p>.34)prop('ingot',183+36*segment(p,.34,.47)+50*segment(p,.68,1),14,top,strike?2:5);
  c.restore();
  if(exit)portal(c,y,segment(walk,.17,.46),segment(walk,.08,.26));
  return aim(145,17);
 }
 }
}

export function emberScene(c,key,y,spell,p,seconds,battle,walk,exit){
 return emberCreature(key)?combat(c,key,y,spell,seconds,battle,exit):machine(c,key,y,p,walk,exit);
}
