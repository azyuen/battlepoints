import {lessonBoss} from './boss-animation.mjs';
import {movement} from './enemy-movement.mjs';
import {duneProp,duneDoor,duneEnemy,duneImages} from './dunewatch-art.mjs';
import {segment} from './frost-mechanisms.mjs';

// Lesson units, measured against the 38-unit wizard. Keep the idle scale for
// every pose so extending a claw or throwing a punch doesn't shrink the body.
const heights={scorpion:38,scarab:33,golem:49.5,obelisk:42,sandwarden:90};
export const duneCreature=key=>Object.hasOwn(heights,key);
let ready;
export function duneReady(){
 return ready??=Promise.all(duneImages(['platforms','enemies','boss','mechanisms','portal'])
  .map(im=>im.decode().catch(()=>{})));
}
export const duneExit=(key,step,final)=>step===6&&
 (key==='ferry'||key==='templeSeal'||key==='forecast'||(key==='sandwarden'&&final));

// Start the ferry only after the wizard's feet reach its deck.
export function ferryPose(walk){
 const approach=Math.min(1,walk/.72),board=segment(approach,.72,1);
 const x=174+48*segment(walk,.72,1);
 return {x,offset:(x-50)*approach,rise:16*board+11*Math.sin(Math.PI*board)};
}

function shadow(c,x,y,r){
 c.save();c.fillStyle='#30150db0';c.beginPath();c.ellipse(x,y,r,r*.14,0,0,Math.PI*2);c.fill();c.restore();
}
function spark(c,x,y,r){
 c.save();c.shadowBlur=8;c.shadowColor='#00ffff';c.fillStyle='#36eaff';
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 c.fillStyle='#fffad2';c.beginPath();c.arc(x,y,r*.56,0,Math.PI*2);c.fill();c.restore();
}
function transfer(c,a,b,u){
 if(u<=0||u>=1)return;
 const [x,y]=a,[X,Y]=b;
 c.save();c.strokeStyle='#80faff';c.lineWidth=1;
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+X)/2,(y+Y)/2-24,X,Y);c.stroke();
 spark(c,x+(X-x)*u,y+(Y-y)*u-48*u*(1-u),3);c.restore();
}
function arch(c,y,p){
 shadow(c,205,y,30);
 c.save();c.translate(205,y+.6);c.scale(.72,.72);duneDoor(c,0,0,p);c.restore();
}
function combat(c,key,y,spell,t,battle){
 const boss=key==='sandwarden',air=key==='scarab',cycle=battle.cycle||0;
 const attack=spell>1&&spell<3.25,fall=!boss||battle.final;
 const hover=air?20+2*Math.sin(t*3):0;
 const x=boss?185:183;
 const bottom=y-hover;
 const aim=bottom-({scorpion:13,scarab:14,golem:26,obelisk:21,sandwarden:47}[key]);
 c.save();
 if(fall)c.globalAlpha*=1-segment(spell,3.85,5.5);
 shadow(c,x,y,{scorpion:21,scarab:15,golem:27,obelisk:18,sandwarden:39}[key]);
 c.save();
 // The atlas renderer already mirrors the right-facing source art.
 c.translate(x+(attack&&key==='golem'?-4:0),bottom+(boss?1:.6));
 const cue=boss&&lessonBoss(c,'dunewatch',t,heights[key],spell,['bolt','vortex','sunfall'][cycle],1);
 if(!cue&&(attack||(fall&&spell>3.65)||!movement(c,'dunewatch',key,t,heights[key]))) duneEnemy(c,{species:key,kind:boss?'bell':key,hp:fall&&spell>3.65?0:1,
  cast:attack?1:0,move:cycle===1?'vortex':'bolt'},heights[key]);
 c.restore();
 if(boss&&attack){
  const u=segment(spell,1.22,2.96);
  c.globalAlpha*=1-segment(u,.86,1);
  if(cycle===1){
   c.lineWidth=1.7;c.strokeStyle='#ffe297';
   for(let i=0;i<5;i++){
    c.beginPath();c.ellipse(x-80*u,y-3-4*i,5+i*2,2,0,0,Math.PI*2);c.stroke();
   }
  }else{
   const drop=cycle===2;
   spark(c,143-42*(drop?segment(u,0,.5):u),drop?y-46-38*Math.sin(Math.PI*u)+26*u:y-46+22*u,4);
  }
 }
 c.restore();
 if(boss&&battle.final&&spell>5){
  c.save();c.globalAlpha*=segment(spell,5,5.65);arch(c,y,segment(spell,5.3,6.2));c.restore();
 }
 return [x,aim];
}

export function duneScene(c,key,y,spell,p,t,battle,walk,exit){
 if(duneCreature(key))return combat(c,key,y,spell,t,battle);
 const stamp=(id,x,w,rise=0,h)=>duneProp(c,id,x,y-rise+.45,w,h);
 const base=(id,x,w,h)=>{shadow(c,x,y,w*.43);stamp(id,x,w,0,h)};
 const wheel=(x,u)=>base(u>.84?'aligned':u>.08?'turning':'wheel',x,40,41);
 const lens=x=>base(p>.12?'litLens':'lens',x,39,p>.12?29:27);
 const record=(x,u)=>base(u>.65?'recordOn':'record',x,48,22);
 const gauge=(x,u)=>base(u>.84?'full':u>.12?'filling':'gauge',x,32,33);
 const late=segment(p,.32,.96);
 const link=(a,b)=>transfer(c,a,b,segment(p,.12,.65));
 const clear=()=>{c.globalAlpha*=1-segment(walk,.04,.4)};
 const dial=[146,y-21],dish=[146,y-17],screen=[146,y-12];
 switch(key){
 case 'signal':
  // The gust frame includes the air stream to the right of the housing.
  lens(146);shadow(c,201,y,14);
  if(late>.55)stamp('gust',211,51,0,27);
  else stamp('wind',201,31,0,27);
  link(dish,[201,y-14]);return dish;
 case 'wheel':
 case 'glass':{
  const glass=key==='glass',rise=late*(glass?27:19);
  if(glass)base(p>.75?'glassEnd':p>.14?'glassMid':'glass',146,29,39);
  else wheel(146,segment(p,0,.54));
  shadow(c,207,y,22);
  for(const x of [195,219])stamp('bridge',x,6,0,7+rise);
  stamp('lift',207,46,rise,14);
  link(dial,[207,y-rise-8]);return dial;
 }
 case 'balance':
 case 'templeSeal':{
  const seal=key==='templeSeal';
  c.save();if(seal)clear();
  base(p>.24?'balanced':'balance',146,50,40);c.restore();
  if(seal)arch(c,y,late);else base(late>.64?'plateOn':'plate',207,32,16);
  link([146,y-32],[207,y-(seal?34:13)]);return [146,y-32];
 }
 case 'gauge':
  gauge(146,p);base('ferry',191+late*30,43,19);
  link([146,y-19],[191+late*30,y-12]);return [146,y-19];
 case 'ferry':{
  c.save();clear();base(p>.15?'leverOn':'lever',132,25,24);c.restore();
  const {x}=ferryPose(walk);
  base('ferry',x,49,19);
  link([136,y-17],[174,y-12]);return [138,y-19];
 }
 case 'gate':
  wheel(146,segment(p,0,.57));arch(c,y,late);link(dial,[205,y-34]);return dial;
 case 'twins':
  wheel(146,segment(p,0,.55));wheel(207,late);
  link(dial,[207,y-21]);return dial;
 case 'chute':{
  const u=segment(p,.08,.95);
  base(p>.08?'plateOn':'plate',146,32,16);gauge(208,segment(p,.51,.98));
  // Return the die to the plate rather than leaving it floating beside the gauge.
  const travel=1-Math.abs(2*u-1);
  stamp('die',146+62*travel,14,13+19*travel+16*Math.sin(Math.PI*travel));
  return [146,y-21];
 }
 case 'register':
  record(146,p);gauge(207,late);link(screen,[207,y-18]);return screen;
 case 'lens':
  lens(146);record(207,late);link(dish,[207,y-12]);return dish;
 case 'forecast':{
  const mid=[188,y-15],end=[227,y-9];
  c.save();if(exit)clear();
  base(p>.09?'litLens':'lens',145,35,26);
  base(p>.57?'aligned':p>.31?'turning':'wheel',188,31,32);
  base(p>.86?'recordOn':'record',227,38,18);
  transfer(c,dish,mid,segment(p,.1,.42));transfer(c,mid,end,segment(p,.54,.89));
  c.restore();
  if(exit){c.save();c.globalAlpha*=segment(walk,.14,.48);arch(c,y,segment(walk,.34,.7));c.restore()}
  return dish;
 }
 }
}
