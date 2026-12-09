// Measured painted atlas rectangles: mechanisms 1536×512 (irregular rows),
// enemies 1254×1254 (3×3), guardian 1024×1536 (three vertical poses).
import {segment} from './frost-mechanisms.mjs';
const load=name=>{if(typeof Image==='undefined')return {im:null,ready:Promise.resolve(false)};const im=new Image();const ready=new Promise(resolve=>{im.onload=()=>resolve(true);im.onerror=()=>resolve(false);im.src=new URL('./assets/'+name+'.webp',import.meta.url).href});return {im,ready}};
const mech=load('stormreach-mechanisms'),enemy=load('stormreach-enemies'),boss=load('stormreach-boss');
export const stormArtReady=Promise.all([mech.ready,enemy.ready,boss.ready]);
export const cuts={
 lever:[[20,207,116,108],[136,202,105,113],[241,207,119,108]],
 fan:[[812,188,136,127],[950,188,132,127],[1084,188,133,127]],
 crystal:[[1265,184,97,132],[1370,175,119,141]],
 receiver:[[313,341,105,139],[416,340,109,140],[524,337,114,143]],
 portal:[[665,330,143,151],[808,330,139,151],[949,330,151,151]],
 boss:[[185,0,655,440],[185,448,660,448],[185,898,660,390]]
};
function paint(c,im,box,x,y,width){if(!im?.naturalWidth)return;const [sx,sy,sw,sh]=box,h=width*sh/sw;c.drawImage(im,sx,sy,sw,sh,x-width/2,y-h,width,h)}
// Preserve a common source-pixel scale and baseline across each animation.
export function mechanismFrame(key,i,x,y,width){const box=cuts[key][i],scale=width/cuts[key][0][2],w=box[2]*scale,h=box[3]*scale;return {box,x:x-w/2,y:y-h,w,h,scale}}
function frame(c,key,i,x,y,w){if(!mech.im?.naturalWidth)return;const f=mechanismFrame(key,i,x,y,w);c.drawImage(mech.im,...f.box,f.x,f.y,f.w,f.h)}
export function stormMechanism(c,key,y,power,seconds){
 const a=segment(power,0,.35),b=segment(power,.42,.95);
 if(key==='wind-portal'){
  frame(c,'receiver',Math.round(a*2),151,y,38);
  frame(c,'portal',b>.82?2:b>.15?1:0,205,y,76);
 }else if(key==='wind-regulator'){
  frame(c,'lever',Math.round(a*2),151,y,38);
  frame(c,'fan',b>.1?1+Math.floor(seconds*9)%2:0,204,y,49);
 }else if(key==='wind-crystal'){
  frame(c,'crystal',a>.35?1:0,151,y,32);
  frame(c,'receiver',Math.round(b*2),205,y,42);
 }else if(key==='wind-gauge'){
  frame(c,'receiver',Math.round(a*2),151,y,42);
  frame(c,'crystal',b>.3?1:0,205,y,32);
 }else{
  frame(c,'receiver',Math.round(a*2),151,y,42);
  frame(c,'receiver',Math.round(b*2),205,y,42);
 }
 // A visible pulse travels between the painted input and output.
 const u=segment(power,.30,.78);if(u>0&&u<1){c.save();c.fillStyle='#bbf8ff';c.shadowColor='#69ddff';c.shadowBlur=9;c.beginPath();c.arc(151+54*u,y-23,2.7,0,Math.PI*2);c.fill();c.restore()}
}
export function stormEnemy(c,key,pose,x,y,t){
 const col=pose==='defeat'?2:pose==='hit'?1:0;
 if(key==='bell'){paint(c,boss.im,cuts.boss[col],x,y,104);return}
 const row={cog:0,wraith:1,sentinel:2}[key]??0,w=418,top=[.12,.12,.09][row],bottom=[.79,.87,col===0?.87:col===1?.90:.91][row];
 paint(c,enemy.im,[col*w,row*w+w*top,w,w*(bottom-top)],x,y-(row===2?0:12+Math.sin(t*2)*2),row===2?72:54);
}
export function stormAim(key){return key==='bell'?27:key==='sentinel'?27:31}
