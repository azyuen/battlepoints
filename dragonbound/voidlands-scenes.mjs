import {voidProp,voidEnemy} from './voidlands-art.mjs';
const heights={fox:32,orrery:35,golem:47,griffin:44,riftkeeper:74};
export const voidCreature=key=>Object.hasOwn(heights,key);
export const voidAim=key=>key==='orrery'?36:heights[key]?heights[key]/2:key==='lift'?11:17;
export function voidCombat(c,key,floor,spell,seconds,battle){
 const boss=key==='riftkeeper',attack=spell>1&&spell<3.5;
 const y=floor-(key==='orrery'?18+Math.sin(seconds*3)*2:0);
 c.save();c.translate(183,y);
 voidEnemy(c,{species:key,kind:boss?'bell':key,hp:spell>4&&(!boss||battle.final)?0:1,cast:attack?1:0,move:battle.cycle?'rift':'claw'},heights[key]);
 c.restore();
 if(boss){
  const left=battle.final?0:3-battle.cycle;
  for(let i=0;i<left;i++)voidProp(c,'star',161+22*i,floor-87+2*Math.sin(seconds*3+i),11);
 }
 if(attack&&(boss||key==='orrery')){
  const t=(spell-1)/2.5;
  voidProp(c,'light',172-65*t,y-heights[key]*.48-11*Math.sin(Math.PI*t),6+6*t);
 }
}
export function voidMachine(c,key,floor,p){
 const prop=(name,x,w,h=0)=>voidProp(c,name,x,floor-h,w);
 const on=p>.12,arc=Math.sin(p*Math.PI);
 const dial=()=>prop(on?'charged':'dial',153,24);
 switch(key){
 case 'balance':
  for(const sign of [-1,1]){
   const x=178+sign*25,y=20+sign*12*(1-p);
   prop('deck',x,31,y);prop(sign>0?'star':'light',x,11,y+16);
  }
  prop(p>.9?'rift':'bud',178,18);break;
 case 'lift':
  prop('lift',153,43,55*p);prop('star',153,14,22+55*p);prop(on?'pulse':'coil',204,27);break;
 case 'relay':
  dial();prop(p>.84?'charged':'dial',215,24);
  prop('light',153+62*p,11,30+24*arc);break;
 case 'coil':
  prop(on?'pulse':'coil',153,29);prop(p>.8?'rift':on?'bloom':'bud',207,38);
  if(on)prop('star',153+p*54,11,30+29*arc);break;
 case 'ferry':
  dial();prop('bridge',190+98*p,45,9+10*arc);prop('star',190+98*p,12,26+10*arc);break;
 case 'bridge':
  dial();
  for(let i=0;i<3;i++)prop('deck',180+i*29,30,-6+Math.min(1,Math.max(0,3*p-i))*30);break;
 case 'gate':
  dial();prop(p>.78?'portal':on?'turning':'sealed',207,60);
  if(on&&p<.8)prop('light',153+54*p/.8,10,28+15*arc);break;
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
  voidProp(c,'bridge',x,f.floorY+18,50*width/640*256/f.sw,20);
 }
}
