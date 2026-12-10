// Measured painted atlas rectangles: mechanisms 1536×512 (irregular rows),
// enemies 1254×1254 (3×3), guardian 1024×1536 (three vertical poses).
import {segment,gearbox,wire,lamp} from './frost-mechanisms.mjs';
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
// Anchor the actual fixed base or axle, not the centre of the changing silhouette.
const anchors={lever:[[87,311],[188,311],[288,311]],fan:[[879,254],[1014,254],[1148,254]],crystal:[[1310,314],[1440,314]],receiver:[[365,477],[467,477],[570,477]],portal:[[735,478],[878,478],[1024,478]]};
export function mechanismFrame(key,i,x,y,width){const box=cuts[key][i],scale=width/cuts[key][0][2],w=box[2]*scale,h=box[3]*scale;const [ax,ay]=anchors[key][i],base=anchors[key][0][1];const bottom=cuts[key][0][1]+cuts[key][0][3]-base;return {box,x:x-(ax-box[0])*scale,y:y-(ay-box[1]+bottom)*scale,w,h,scale,anchorX:x,anchorY:y-bottom*scale}}
function frame(c,key,i,x,y,w){if(!mech.im?.naturalWidth)return;const f=mechanismFrame(key,i,x,y,w);c.drawImage(mech.im,...f.box,f.x,f.y,f.w,f.h)}
export function stormMechanism(c,key,y,power,seconds,portalOnly=false){
 const a=segment(power,0,.35),b=segment(power,.42,.95);
 if(key==='cloud-lift'||key==='cloud-engine'||key==='cloud-turbine'){
 const drive=segment(power,.25,.65),output=segment(power,.65,1);
 wire(c,132,218,y-5,segment(power,.12,.9));
 if(key==='cloud-turbine'){
  paint(c,mech.im,[645,190,151,128],132,y,48);
  frame(c,'fan',a>.1?1+Math.floor(seconds*9)%2:0,132,y-3.1,31);
  gearbox(c,177,y,drive,output,drive>0?seconds*.9:0);
  frame(c,'crystal',output>.3?1:0,218,y,29);
 }else{
  frame(c,'crystal',a>.3?1:0,132,y,30);
  if(key==='cloud-engine')gearbox(c,174,y,drive,output,drive>0?seconds*.9:0);
  else frame(c,'receiver',Math.round(drive*2),174,y,29);
  c.save();c.strokeStyle='#a88955';c.lineWidth=2;c.beginPath();c.moveTo(204,y);c.lineTo(204,y-65);c.moveTo(232,y);c.lineTo(232,y-65);c.stroke();c.restore();
  paint(c,mech.im,[1190,48,154,112],218,y-4-output*36,38);
 }return;
 }else if(key==='cloud-orbs'){
 const travel=segment(power,.25,.78),charge=segment(power,0,.25),receive=segment(power,.78,1);
 frame(c,'receiver',Math.round(charge*2),145,y,42);
 frame(c,'receiver',Math.round(receive*2),213,y,42);
 if(travel>0&&travel<1){const x=157+(204-157)*travel,py=y-43-22*Math.sin(Math.PI*travel);c.save();c.fillStyle='#e5fbff';c.shadowColor='#69ddff';c.shadowBlur=10;c.beginPath();c.arc(x,py,3,0,Math.PI*2);c.fill();c.restore()}return;
 }else if(key==='cloud-portal'){
 frame(c,'receiver',Math.round(a*2),132,y,35);
 wire(c,132,205,y-5,segment(power,.25,.65));
 stormMechanism(c,'wind-portal',y,segment(power,.48,1),seconds,true);return;
 }else if(key==='observatory-drive'){
  const drive=segment(power,.28,.72),output=segment(power,.72,1);
  wire(c,132,218,y-5,segment(power,.18,.9));
  frame(c,'receiver',Math.round(a*2),132,y,30);
  gearbox(c,175,y,drive,output,drive>0?seconds*.9:0);
  frame(c,'crystal',output>.35?1:0,218,y,32);return;
 }else if(key==='observatory-portal'){
  wire(c,145,205,y-5,segment(power,.25,.65));
  lamp(c,145,y,segment(power,0,.42));
  stormMechanism(c,'wind-portal',y,segment(power,.48,1),seconds,true);return;
 }else if(key==='dock-lift'||key==='dock-chain'){
  const lift=segment(power,.25,.65),fan=segment(power,.68,1),h=lift*27;
  frame(c,'receiver',Math.round(a*2),132,y,30);
  c.save();c.strokeStyle='#a88955';c.lineWidth=2;c.beginPath();c.moveTo(160,y-4);c.lineTo(160,y-56);c.moveTo(188,y-4);c.lineTo(188,y-56);c.stroke();c.restore();
  paint(c,mech.im,[1358,57,168,89],174,y-5-h,44);
  if(key==='dock-chain'){paint(c,mech.im,[645,190,151,128],218,y,37);frame(c,'fan',fan>.1?1+Math.floor(seconds*9)%2:0,218,y-4,24)}else frame(c,'crystal',lift>.8?1:0,218,y,30);
  if(power>0&&power<1){c.save();c.fillStyle='#bafaff';c.shadowColor='#65ddff';c.shadowBlur=8;c.beginPath();c.arc(132+86*power,y-24,2.5,0,Math.PI*2);c.fill();c.restore()}return;
 }else if(key==='sky-chain'||key==='sky-portal'){
  const first=segment(power,0,.28),second=segment(power,.28,.58),third=segment(power,.60,1);
  frame(c,'receiver',Math.round(first*2),132,y,30);
  paint(c,mech.im,[645,190,151,128],166,y,37);frame(c,'fan',second>.1?1+Math.floor(seconds*9)%2:0,166,y-4,24);
  if(key==='sky-portal'){stormMechanism(c,'wind-portal',y,third,seconds,true);}else frame(c,'crystal',third>.3?1:0,211,y,32);
  if(power>0&&power<1){const x=power<.58?132+34*segment(power,.15,.58):166+39*segment(power,.58,1);c.save();c.fillStyle='#bafaff';c.shadowColor='#65ddff';c.shadowBlur=8;c.beginPath();c.arc(x,y-24,2.5,0,Math.PI*2);c.fill();c.restore()}return;
 }else if(key==='wind-portal'){
  if(!portalOnly)frame(c,'receiver',Math.round(a*2),151,y,38);
  const opening=segment(b,.15,.95);if(opening>0){c.save();c.globalAlpha=opening;const cx=205,cy=y-39;c.beginPath();c.ellipse(cx,cy,24,32,0,0,Math.PI*2);c.clip();const g=c.createRadialGradient(cx-4,cy-5,2,cx,cy,35);g.addColorStop(0,'#b7f9ff');g.addColorStop(.28,'#367da5');g.addColorStop(.65,'#26355e');g.addColorStop(1,'#10152e');c.fillStyle=g;c.fillRect(cx-26,cy-34,52,68);c.strokeStyle='#83dfff';c.lineWidth=1.2;for(let j=0;j<3;j++){c.globalAlpha=opening*.35;c.beginPath();for(let k=0;k<80;k++){const a=k/79*Math.PI*3.5+seconds*.8+j*2.1,r=2+k/79*28;const px=cx+Math.cos(a)*r*.75,py=cy+Math.sin(a)*r;if(k===0)c.moveTo(px,py);else c.lineTo(px,py)}c.stroke()}c.restore()}
  frame(c,'portal',b>.82?2:b>.15?1:0,205,y,76);
 }else if(key==='wind-regulator'){
  frame(c,'lever',Math.round(a*2),151,y,38);
  // Stationary brass housing, with the rotor axle centred in its opening.
  paint(c,mech.im,[645,190,151,128],204,y,58);
  frame(c,'fan',b>.1?1+Math.floor(seconds*9)%2:0,204,y-3.8,38);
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
 const u=portalOnly?0:segment(power,.35,.72);if(u>0&&u<1){c.save();c.fillStyle='#bbf8ff';c.shadowColor='#69ddff';c.shadowBlur=5;for(let j=0;j<5;j++){const v=Math.max(0,u-j*.055);c.globalAlpha=1-j*.16;c.beginPath();c.arc(151+54*v,y-23-9*Math.sin(Math.PI*v),2.1-j*.25,0,Math.PI*2);c.fill()}c.restore()}
}
export function stormEnemy(c,key,pose,x,y,t){
 const col=pose==='defeat'?2:pose==='hit'?1:0;
 if(key==='bell'){paint(c,boss.im,cuts.boss[col],x,y,104);return}
 const row={cog:0,wraith:1,sentinel:2}[key]??0,w=418,top=[.12,.12,.09][row],bottom=[.79,.87,col===0?.87:col===1?.90:.91][row];
 paint(c,enemy.im,[col*w,row*w+w*top,w,w*(bottom-top)],x,y+(row===2?4:-(12+Math.sin(t*2)*2)),row===2?72:54);
}
export function stormAim(key){return key==='bell'?27:key==='sentinel'?23:31}
