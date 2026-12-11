import {duneProp,duneDoor,duneEnemy,duneSizes} from './dunewatch-art.mjs';
const heights={scorpion:30,scarab:25,golem:44,obelisk:39,sandwarden:76};
export const duneCreature=key=>Object.hasOwn(duneSizes,key);
export const duneAim=key=>(heights[key]||34)/2+(key==='scarab'?17:0);
export function duneCombat(c,key,floor,spell,t,battle){
 const boss=key==='sandwarden',air=key==='scarab',attack=spell>1&&spell<3,cycle=battle.cycle||0;
 c.save();c.translate(183,floor-(air?17+2*Math.sin(t*3):0));c.scale(-1,1);
 duneEnemy(c,{species:key,kind:boss?'bell':key,hp:spell>4&&(!boss||battle.final)?0:1,cast:attack?1:0,move:cycle===1?'vortex':'bolt'},heights[key]);c.restore();
 if(!boss||!attack)return;
 const u=(spell-1)/2;c.save();c.fillStyle='#f5bc51';c.strokeStyle='#a76932';
 if(cycle===1){for(let i=0;i<4;i++){c.beginPath();c.ellipse(172-80*u,floor-2-3*i,5+i*2,2,0,0,Math.PI*2);c.stroke()}}
 else{const x=cycle===0?165-76*u:105,y=cycle===0?floor-40+12*u:floor-81+65*u;c.beginPath();c.arc(x,y,4,0,Math.PI*2);c.fill();c.stroke()}
 c.restore();
}
export function duneMachine(c,key,floor,power){
 const stamp=(id,x,w,rise=0)=>duneProp(c,id,x,floor-rise,w);
 const late=Math.max(0,(power-.4)/.6);
 const wheel=x=>stamp(power>.7?'aligned':power>.1?'turning':'wheel',x,34);
 const lens=x=>stamp(power>.35?'litLens':'lens',x,33);
 const record=x=>stamp(power>.55?'recordOn':'record',x,40);
 const gauge=x=>stamp(power>.8?'full':power>.25?'filling':'gauge',x,26);
 const door=x=>{c.save();c.translate(x,floor);c.scale(.5,.5);duneDoor(c,0,0,late);c.restore()};
 switch(key){
 case 'signal':lens(153);stamp(late>.4?'gust':'wind',200,34);break;
 case 'wheel':wheel(153);stamp('lift',200,38,late*17);break;
 case 'balance':stamp(power>.35?'balanced':'balance',153,45);stamp(late>.55?'plateOn':'plate',199,25);break;
 case 'gauge':gauge(153);stamp('ferry',185+late*22,35);break;
 case 'ferry':stamp(power>.18?'leverOn':'lever',153,22);stamp('ferry',180+late*36,43);break;
 case 'gate':wheel(153);door(206);break;
 case 'twins':wheel(153);stamp(late>.6?'aligned':late>.1?'turning':'wheel',192,28,3);break;
 case 'chute':stamp(power>.25?'plateOn':'plate',153,27);stamp('die',168+late*28,13,5+14*Math.sin(late*Math.PI));gauge(211);break;
 case 'glass':stamp(power>.75?'glassEnd':power>.25?'glassMid':'glass',153,24);stamp('lift',200,38,late*24);break;
 case 'templeSeal':stamp(power>.4?'balanced':'balance',153,40);door(209);break;
 case 'register':record(153);gauge(202);break;
 case 'lens':lens(153);record(206);break;
 case 'forecast':lens(153);stamp(power>.6?'aligned':'wheel',185,25,3);stamp(late>.8?'recordOn':'record',215,29);break;
 }
}
