import {atScale} from './platform-art.mjs';
import {battleDeck} from './dunewatch-art.mjs';
import {PlatformRoute} from './platform-route.mjs';
import {duneImages,duneProp,duneDoor,duneEnemy} from './dunewatch-art.mjs';

// Coordinates follow the visible top edges on the reference panoramas at the widths below.
const routes=[
 {title:'Oasis of Fortune',file:'oasis',w:640,h:213,s:2.25,floor:148,
 ledges:[[53,135,72],[139,184,98],[255,302,108],[315,390,85],[452,548,101],[539,620,70]],
 moving:[['ferry',185,136,51,-28],['lift',421,148,0,-47]],spring:[130,148],control:['lever',106,148],machine:[152,148],exit:[547,148],
 enemies:[['scorpion',0,.35],['scarab',2,.52],['golem',0,.63],['obelisk',5,.55]],hint:'Pull the oasis lever with Cast to power the ferry and the brass lift.'},
 {title:'Temple of Chance',file:'temple',w:640,h:320,s:2,floor:302,
 ledges:[[46,137,254],[156,240,279],[318,427,278],[450,519,259],[500,604,240],[0,119,217],[141,193,234],[199,265,226],[282,375,215],[388,546,206],[557,634,202],[184,463,161],[462,574,147],[58,173,81]],
 moving:[['bridge',257,251,62,0],['lift',543,302,0,-100]],spring:[116,302],control:['plate',190,279],machine:[147,302],exit:[600,202],
 enemies:[['scorpion',0,.447],['obelisk',2,.85],['scarab',7,.45],['golem',10,.57],['scorpion',0,.76]],hint:'Step on the sun plate above the entrance to align the wheel and raise the exit lift.'},
 {title:'Sunspire Observatory',file:'observatory',w:444,h:500,s:2,floor:434,
 ledges:[[22,78,402],[317,436,378],[6,161,295],[53,136,263],[253,442,267],[6,157,195],[251,433,193],[1,337,102]],
 moving:[['lift',224,434,0,-332],['ferry',235,193,-62,0]],galleryStop:(434-267)/332,spring:[103,434],control:['lever',134,434],machine:[162,434],exit:[292,102],
 enemies:[['golem',0,.62],['scorpion',2,.58],['scarab',3,.65],['obelisk',5,.55],['scarab',7,.57],['golem',8,.55]],hint:'Aim the brass lens with Pull. Ride the central lift and clear both balconies on the way up.'},
 {title:'Sanctum of the Sands',file:'sanctum',w:640,h:214,s:2.4,floor:182,
 ledges:[[27,87,137],[4,87,89],[96,228,117],[99,231,69],[229,340,127],[337,434,137],[441,571,120],[581,640,137]],
 moving:[['lift',151,182,0,-65],['bridge',374,167,85,-30]],spring:[264,182],machine:[294,182],exit:[566,182],
 enemies:[['scorpion',0,.32],['scarab',1,.6],['golem',3,.6],['obelisk',5,.55],['scarab',6,.52],['golem',0,.78]],hint:'Clear the sanctum guards to awaken the Sandwarden in the eastern court.'}
];
// The lesson silhouette scale in world units (2.5 per lesson unit). Keep
// the idle crop scale through wind-up, extended limbs and rubble poses.
export const duneBodies={scorpion:95,scarab:82.5,golem:123.75,obelisk:105,sandwarden:225};
const aimHeight={scorpion:32.5,scarab:35,golem:65,obelisk:52.5,sandwarden:117.5};
export const duneAim=e=>aimHeight[e.species];
export function drawDuneGuard(c,e,height){
 const unit=height/duneBodies[e.species];
 const punching=e.species==='golem'&&e.hp>0&&(e.cast>0||e.poseTime>0);
 c.save();
 c.translate(punching?-10*unit:0,(e.kind==='bell'?2.5:1.5)*unit);
 duneEnemy(c,e,height);
 c.restore();
}

export const duneCounts=routes.map(r=>r.enemies.length);
export const duneBalance={
 scorpion:{speed:64,step:12,ms:95,contact:6,reach:49,body:54,cast:.35,interval:1.65,attack:8,armor:1},
 scarab:{speed:72,contact:4,reach:42,body:49,cast:.30,interval:1.45,attack:6,armor:1},
 golem:{speed:17,step:12,ms:150,contact:13,reach:59,body:91,cast:1.05,interval:3.5,attack:16,armor:.78},
 obelisk:{speed:23,step:11,ms:130,contact:9,reach:50,body:76,cast:.85,interval:3,attack:11,armor:.88},
 sandwarden:{speed:13,contact:16,reach:78,body:150,armor:1}
};
export function duneContact(e,x,h){
 const p=duneBalance[e.species],base=e.platform.h+(e.hover||0);
 return !!(p&&e.hp>0&&!e.dormant&&!(e.arrival>0)&&Math.abs(x-e.x)<=p.reach&&h<base+p.body&&h+62>base);
}
export const duneHalls=()=>duneImages(routes.map(r=>r.file));
export const duneNames={scorpion:'Dune Scorpion',golem:'Sandstone Golem',obelisk:'Sunspire Sentinel',scarab:'Gilded Scarab',sandwarden:'The Sandwarden'};
const kinds={scorpion:'wraith',golem:'sentinel',obelisk:'cog',scarab:'wraith',sandwarden:'bell'};
export class DuneStage extends PlatformRoute{
 constructor(room){super(room,routes[room])}
 // Trim the empty oasis wall and leave headroom for the upper sanctum guard.
 get cameraInset(){return this.room===0?62:this.room===3?16:0}
 get exitX(){return this.map.exit[0]*this.map.s}
 get instruction(){return this.open?'Walk into the golden portal.':this.control?.on?'The machinery is powered. Clear the guards to open the golden portal.':this.map.hint}
 constrain(x){return x}
 spawn(health){
  const list=this.room===3?[...this.map.enemies,['sandwarden',0,.81]]:this.map.enemies;
  return list.map(([species,i,u])=>{const platform=this.platforms[i],kind=kinds[species],hp=Math.round(health(kind)*(kind==='bell'?1.45:1)),x=platform.a+u*(platform.b-platform.a);
   return {species,kind,x,anchor:x,hp,maxHp:hp,platform,arrival:.6,fire:1.6,cast:0,hit:0,pattern:0,dormant:kind==='bell'}
  });
 }
 ai(e,dt,t,x,h,hurt,log){
  if(e.hp<=0||e.dormant||e.arrival>0)return;
  e.hit=Math.max(0,(e.hit||0)-dt);e.poseTime=Math.max(0,(e.poseTime||0)-dt);e.effectTime=Math.max(0,(e.effectTime||0)-dt);
  const p=duneBalance[e.species],boss=e.kind==='bell',air=e.species==='scarab',floor=e.platform.h,dir=Math.sign(x-e.x)||1,gap=Math.abs(x-e.x),heavy=e.species==='golem'||e.species==='obelisk';
  const contact=()=>{if(duneContact(e,x,h))hurt(e.dash>0?p.attack:p.contact,e.species,heavy||boss?1.25:.9)};
  if(e.freeze>0){e.freeze=Math.max(0,e.freeze-dt);e.guard=false;contact();return}
  if(air)e.hover=24+12*Math.sin(2*t+e.anchor);
  e.guard=heavy&&!e.cast&&!e.hit&&!e.poseTime&&((t+e.anchor*.013)%(e.species==='golem'?5:7))<(e.species==='golem'?1.25:.65);
  if(e.dash>0){e.dash=Math.max(0,e.dash-dt);e.x+=e.dir*dt*(air?180:205)}
  else if(!e.cast&&!e.hit&&!e.poseTime&&!e.guard&&Math.abs(h-floor)<120&&gap>(boss?125:heavy?45:34)){
   const range=boss?45:heavy?65:Infinity;
   e.x=Math.max(e.anchor-range,Math.min(e.anchor+range,e.x+dir*Math.min(p.speed*dt,gap-(boss?125:heavy?45:34))));
  }
  e.x=Math.max(e.platform.a+10,Math.min(e.platform.b-10,e.x));
  if(e.dash>0){contact();return}
  if(e.cast>0){
   e.cast=Math.max(0,e.cast-dt);if(e.cast){contact();return}
   e.poseTime=.4;
   if(e.move==='vortex'){
    for(const sign of [-1,1])this.hazards.push({type:'vortex',x:e.x,h:floor+18,v:sign*174,vh:0,age:0});
   }else if(e.move==='sunfall'){
    for(const offset of e.hp<e.maxHp*.45?[-76,0,76]:[0])this.hazards.push({type:'mark',x:x+offset,h,age:0});
   }else if(e.move==='bolt'){
    const sx=e.x+e.dir*22,sy=floor+(boss?88:38),flight=Math.max(.65,Math.hypot(x-sx,h+38-sy)/(boss?205:155));
    this.hazards.push({type:'bolt',x:sx,h:sy,v:(x-sx)/flight,vh:(h+38-sy)/flight,age:0,damage:boss?9:p.attack});
   }else if(e.species==='golem'){if(Math.abs(x-e.x)<76&&h<floor+p.body+16&&h+62>floor)hurt(p.attack,e.species,1.3)}
   else e.dash=.48;
   contact();return
  }
  contact();
  if(e.guard||e.hit||e.poseTime||gap>(boss?530:e.species==='obelisk'?270:e.species==='golem'?78:138)||(!boss&&Math.abs(h-floor)>110))return;
  e.fire-=dt;if(e.fire>0)return;
  e.dir=dir;e.move=boss?['bolt','vortex','sunfall'][e.pattern++%3]:e.species==='obelisk'?'bolt':'melee';
  e.cast=boss?.85:p.cast;e.fire=boss?(e.hp<e.maxHp*.45?1.05:1.85):p.interval;
  if(boss)log({bolt:'The Sandwarden gathers a sunbolt. Change direction!',vortex:'Sand coils at its feet. Jump the rolling whirlwinds!',sunfall:'Gold rings mark falling sand. Step clear!'}[e.move],'hurt')
 }
 tickHazards(dt,x,h,hurt,impact){
  this.hazards=this.hazards.filter(p=>{
   p.age+=dt;
   if(p.type==='mark'){if(p.age>=.85){p.type='fall';p.h+=215;p.v=0;p.vh=-240;p.age=0}return true}
   p.x+=p.v*dt;p.h+=p.vh*dt;
   if(Math.abs(p.x-x)<(p.type==='vortex'?27:21)&&p.h>=h-3&&p.h<h+80){hurt(p.damage??(p.type==='bolt'?9:13));return false}
   if(p.type==='fall'&&this.platforms.some(s=>p.x>=s.a&&p.x<=s.b&&p.h<=s.h&&p.h-p.vh*dt>=s.h)){impact(p);return false}
   return p.age<4&&p.x>0&&p.x<this.width&&p.h>=0;
  });
 }
 draw(c,camera,floor,t,scale=1){
  const r=this.map,s=r.s,d=this.control,on=!d||d.on;
  const [mx,my]=r.machine,x=mx*s-camera,y=floor-(r.floor-my)*s;
  const pairs=[['gauge','full'],['wheel','aligned'],['lens','litLens'],['lens','litLens']];
  // The oasis panorama has no solid foreground under its six air ledges.
  // Draw the same spans that the landing solver and enemy patrols use.
  if(this.room===0){
   for(const p of this.platforms.slice(1,1+r.ledges.length)){
    battleDeck(c,'bridge',p,camera,floor,44,3);
   }
  }
  const size=[57,44,54,56][this.room];
  atScale(c,x,y,scale,()=>{
   duneProp(c,pairs[this.room][on?1:0],x,y+1,size,this.room<2?size:size*.74);
  });
  if(d)atScale(c,d.x-camera,floor-d.h,scale,()=>{
   const plate=d.kind==='plate';
   duneProp(c,d.kind+(on?'On':''),d.x-camera,floor-d.h+(plate?4:1),plate?70:43,plate?(on?8:14):42);
  });
  const spring=this.spring,burst=spring.delay<=0&&spring.cool>.4;
  atScale(c,spring.x-camera,floor-spring.h,scale,()=>{
   duneProp(c,burst?'launch':'launcher',spring.x-camera,floor-spring.h+4,42,spring.delay>0?6:burst?37:12);
  });
  for(const {body,key,width} of this.carriers){
   const h=key==='ferry'?width*.44:key==='bridge'?36:28;
   battleDeck(c,key,body,camera,floor,Math.max(h,40),3);
  }
  atScale(c,this.exitX-camera,floor-(r.floor-r.exit[1])*s,scale,()=>{
   if(this.room<3)duneDoor(c,this.exitX-camera,floor-(r.floor-r.exit[1])*s+2,this.open);
  });
 }
 // Keep warnings and projectiles visible over the Sandwarden's sand plume.
 drawHazards(c,camera,floor,t){
  for(const p of this.hazards){
   const xx=p.x-camera,yy=floor-p.h;c.save();c.translate(xx,yy);c.strokeStyle='#501e28';c.fillStyle='#ffe187';c.lineWidth=2;
   if(p.type==='vortex'){
    for(let j=0;j<5;j++){
     c.beginPath();c.ellipse(Math.sin(t*12+j)*3,14-7*j,6+j*4,3,j*.08,0,Math.PI*2);
     c.fill();c.stroke();
    }
   }
   else if(p.type==='mark'){
    c.beginPath();c.ellipse(0,0,24,6,0,0,Math.PI*2);
    c.lineWidth=6;c.stroke();c.lineWidth=3;c.strokeStyle='#fff28a';c.stroke();
   }
   else{c.rotate(t*5);c.beginPath();c.moveTo(0,-12);c.lineTo(7,0);c.lineTo(0,12);c.lineTo(-7,0);c.closePath();c.fill();c.stroke()}
   c.restore()
  }
 }
}
