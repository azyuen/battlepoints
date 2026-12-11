import {emberArtReady,emberProp,emberDoor,emberEnemy} from './emberfall-art.mjs';

export const emberReady=emberArtReady;
const heights={crawler:29,drone:31,striker:40,hammer:52,forgewarden:77};
export const emberCreature=key=>Object.hasOwn(heights,key);
export const emberAim=key=>key==='drone'?34:(heights[key]||32)/2;
const clamp=value=>Math.min(1,Math.max(0,value));
export function emberCombat(c,key,floor,spell,seconds,battle){
 const boss=key==='forgewarden',attack=spell>1&&spell<3.5;
 const y=floor-(key==='drone'?20+Math.sin(seconds*3)*2:0);
 c.save();c.translate(183,y);
 emberEnemy(c,{species:key,kind:boss?'bell':key,hp:spell>4&&(!boss||battle.final)?0:1,cast:attack?1:0,move:battle.cycle===1?'eruption':'strike'},heights[key]);
 c.restore();
 if(attack&&(boss||key==='drone')){
  const t=(spell-1)/2.5;
  if(boss&&battle.cycle===0){
   c.save();c.strokeStyle='#ffab52';c.beginPath();c.ellipse(177,floor-1,1+36*t,1+t*2,0,0,Math.PI*2);c.stroke();c.restore();
  }else emberProp(c,'flame',179-57*t,y-heights[key]*.45-11*Math.sin(Math.PI*t),5+t*5);
 }
}

export function emberMachine(c,key,floor,p){
 const prop=(name,x,w,up=0)=>emberProp(c,name,x,floor-up,w);
 const on=p>.15,cycle=Math.sin(p*Math.PI);
 const gauge=(x=152)=>prop(on?'pressure':'dial',x,31);
 const gear=x=>prop(on?'gearOn':'gear',x,33);
 const furnace=x=>prop(p>.35?'litFurnace':'furnace',x,43);
 const conveyor=(start,count)=>{
  for(let n=0;n<count;n++)prop(p>0&&Math.floor(p*16)%2?'beltOn':'belt',start+n*25,27);
 };
 switch(key){
 case 'counter':
  gauge();prop(on?'plateOn':'plate',187,27);prop('ingot',187,13,8+10*(1-p));break;
 case 'belt':
  conveyor(151,5);prop('ingot',148+117*p,15,12);break;
 case 'kiln':
  gauge();furnace(196);if(on)prop('flame',196,5+8*cycle,27+6*p);break;
 case 'lift':
  gear(151);prop('lift',195,38,27*p);prop('ingot',195,13,22+27*p);break;
 case 'gate':
  prop(on?'leverOn':'lever',152,24);c.save();c.translate(209,floor);c.scale(.55,.55);emberDoor(c,0,0,p);c.restore();break;
 case 'press':
  prop(on&&p<.8?'strike':'press',155,44);conveyor(193,3);prop('ingot',174+82*clamp((p-.46)/.54),15,12);break;
 case 'ladle':
  furnace(154);prop(on?'pour':'ladle',191,20,14);prop('plate',201,26);if(p>.5)prop('ingot',201,14,8);break;
 case 'gear':
  gauge();gear(190);prop('platform',219,29,16*p);break;
 case 'pistons':
  prop(on&&p<.7?'strike':'press',154,35);prop(p>.3&&p<.7?'strike':'press',187,35);prop('lift',222,28,24*clamp((p-.55)/.45));break;
 case 'line':
  gear(151);furnace(184);prop(p>.48&&p<.78?'strike':'press',216,37);conveyor(239,2);
  if(p>.4)prop('steam',184,8+8*cycle,26+8*p);
  if(p>.68)prop('ingot',222+36*clamp((p-.68)/.32),13,12);
  break;
 }
}
