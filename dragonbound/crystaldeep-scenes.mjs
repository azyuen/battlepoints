import {prop,portal,ring,drawCrystalEnemy} from './crystaldeep-art.mjs';

const sizes={bat:28,warden:44,prism:33,prowler:34,colossus:76};
export const crystalCreature=key=>Object.hasOwn(sizes,key);
export function crystalAim(key){return key==='bat'?33:(sizes[key]||28)/2}
export function crystalCombat(c,key,floor,spell,seconds,battle){
 const boss=key==='colossus',defeated=spell>4&&(!boss||battle.final),attack=spell>1&&spell<3;
 c.save();
 c.translate(183,floor-(key==='bat'?18+2*Math.sin(seconds*4):0));
 drawCrystalEnemy(c,{species:key,kind:boss?'bell':key,hp:defeated?0:1,cast:attack?1:0,move:battle.cycle===1?'throw':'slam'},sizes[key]);
 c.restore();
 if(boss&&attack){
  const u=(spell-1)/2;
  if(battle.cycle===1)prop(c,'shard',176-100*u,floor-30-20*Math.sin(Math.PI*u),12);
  else ring(c,177-90*u,floor,u,12+33*u);
 }
}

export function crystalMachine(c,key,floor,p,mine=false){
 floor+=5;
 const draw=(part,x,w,rise=0)=>prop(c,part,x,floor-rise,w);
 const wheel=(x,y,w)=>{
  c.save();c.translate(x,floor-y);c.rotate(p*Math.PI*2);prop(c,'cog',0,w/2,w,w);c.restore();
 };
 const pipe=(x)=>draw(p>.35?'flow':'pipe',x,27,4);
 switch(key){
 case 'conveyor':
  draw('gauge',153,29);
  for(let i=0;i<3;i++){const x=174+i*35;draw('deck',x,35);wheel(x-10,5,8);wheel(x+10,5,8);}
  draw('ore',160+p*125,12,14);break;
 case 'gauge': case 'piston': case 'forge':
  draw(key,153,34);draw('deck',195,49);draw('ore',188+p*12,12,14);
  if(key==='piston')draw('piston',194,14,26-p*9);
  else wheel(181,12,12);break;
 case 'cart': case 'drum': case 'lift':
  draw(key==='cart'?'gauge':'drum',153,33);wheel(166,13,13);
  if(key==='lift'){draw('lift',203,40,p*24);draw('cart',203,22,14+p*24)}
  else draw('cart',191+p*(mine?90:22),30);break;
 case 'gate': case 'bridge': case 'deck': case 'seal':
  draw('beacon',153,21);wheel(176,10,14);
  if(key==='seal'){c.save();c.translate(205,floor);c.scale(.54,.54);portal(c,0,0,p);c.restore()}
  else if(key==='gate')draw('gate',203,36,p*24);
  else{draw(key,191,31,8);draw(key,224-9*p,31,8+12*(1-p))}break;
 case 'beacon': case 'engine':
  draw(key,153,32);pipe(183);draw(key==='beacon'?'ore':'forge',208,30);
  if(p>.3)draw(key==='beacon'?'aura':'sparks',208,22,18+4*p);break;
 default:{
  const primary={tank:'gauge',reservoir:'pump',pump:'pump',valve:'valve',floodgate:'manifold',manifold:'manifold',bypass:'engine'}[key];
  draw(primary,153,32);pipe(181);
  if(key==='floodgate')draw('gate',207,32,24*p);
  else{draw('tank',205,24);if(p>0){c.save();c.globalAlpha=p;draw('water',205,17,5+p*17);c.restore()}}
  if(key==='bypass'||key==='pump')wheel(170,10,12);
 }
 }
}
