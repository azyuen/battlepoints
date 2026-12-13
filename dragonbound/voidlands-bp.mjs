import {atScale} from './platform-art.mjs';
import {battleDeck} from './voidlands-art.mjs';
import {PlatformRoute} from './platform-route.mjs';
import {voidProp,voidEnemy} from './voidlands-art.mjs';

// Match the calibrated lesson silhouettes at 2.5 world units per lesson unit.
// Keep one scale across poses, including the extended attack and collapse.
export const voidBodies={fox:100,orrery:107.5,golem:125,griffin:120,riftkeeper:217.5};
const centres={fox:42,orrery:54,golem:62,griffin:58,riftkeeper:109};
export const voidAim=e=>centres[e.species];
export function drawVoidGuard(c,e,height){
 const active=e.hp>0&&(e.cast>0||e.poseTime>0);
 c.save();
 c.translate(0,2*height/voidBodies[e.species]);
 // Only the attack cells for these two species face right.
 if(active&&(e.species==='golem'||e.species==='griffin'))c.scale(-1,1);
 voidEnemy(c,e,height);
 c.restore();
}

// Ledges follow the painted stone edges at 640px on the longest axis.
export const voidRooms=[
 {title:'Starlight Market',w:640,h:214,floor:162,s:2.2,
  ledges:[[172,235,138],[275,337,116],[384,446,137]],decks:[1,2,3],
  control:['plate',104,162],spring:[152,162],moving:[['lift',490,162,0,-55]],exit:[567,162],
  enemies:[['fox',0,.31],['orrery',2,.55],['fox',0,.62],['golem',0,.812]],
  hint:'Walk to the brass dial to power the market gate.'},
 {title:'The Astral Library',w:427,h:640,floor:614,s:2,
  ledges:[[233,393,554],[33,213,516],[220,393,455],[20,108,450],[73,205,412],[211,393,363],
   [84,260,298],[237,392,244],[84,235,200],[233,393,145],[84,172,110]],
  control:['plate',88,614],spring:[161,614],moving:[['lift',206,614,0,-504]],galleryStop:251/504,exit:[124,110],
  enemies:[['fox',2,.57],['griffin',3,.54],['golem',6,.63],['orrery',7,.36],['fox',9,.45],['griffin',10,.6]],
  hint:'Charge the dial and ride the centre lift. It pauses halfway up.'},
 {title:'Rift Crossing',w:640,h:214,floor:183,s:2.4,
  ledges:[[0,128,129],[70,195,81],[128,217,111],[468,640,110],[483,640,173],[298,378,110],[15,66,103]],
  decks:[6,7],control:['plate',62,183],spring:[110,183],
  moving:[['bridge',241,111,43,0],['bridge',404,110,40,0],['lift',526,173,0,-63]],exit:[582,110],
  enemies:[['golem',2,.26],['griffin',3,.72],['orrery',6,.5],['fox',0,.5],['griffin',4,.32],['golem',5,.7]],
  hint:'Power the ferries below. Use the blue spring to reach the crane.'},
 {title:'The Grand Nexus',w:640,h:213,floor:182,s:2.4,
  ledges:[[0,489,170],[142,175,107],[145,185,70],[435,475,70],[521,585,132],[445,479,107]],
  decks:[5],moving:[['lift',109,170,0,-81],['lift',394,170,0,-104],['lift',612,182,0,-92]],
  spring:[215,170],exit:[320,170],
  enemies:[['fox',1,.32],['orrery',3,.5],['golem',1,.62],['griffin',4,.42],['orrery',5,.54],['fox',0,.88]],
  hint:'Clear both balconies and the plaza to summon the Riftkeeper.'}
];
export const voidCounts=voidRooms.map(r=>r.enemies.length);
export const voidBalance={
 fox:{speed:68,step:13,ms:100,contact:6,reach:48,body:60,cast:.32,interval:1.6,attack:8,armor:1},
 orrery:{speed:27,contact:8,reach:48,body:76,cast:.85,interval:3,attack:11,armor:.88},
 golem:{speed:17,step:12,ms:150,contact:13,reach:61,body:100,cast:1.1,interval:3.6,attack:17,armor:.76},
 griffin:{speed:65,contact:5,reach:49,body:70,cast:.36,interval:1.7,attack:8,armor:1},
 riftkeeper:{speed:12,contact:16,reach:83,body:150,armor:1}
};
export function voidContact(e,x,h){
 const p=voidBalance[e.species],base=e.platform.h+(e.hover||0);
 return !!(p&&e.hp>0&&!e.dormant&&!(e.arrival>0)&&Math.abs(x-e.x)<=p.reach&&h<base+p.body&&h+62>base);
}
export const voidNames={fox:'Dusk Fox',orrery:'Astral Orb',golem:'Rune Golem',griffin:'Twilight Griffin',riftkeeper:'The Riftkeeper'};
const kinds={fox:'wraith',orrery:'cog',golem:'sentinel',griffin:'sentinel',riftkeeper:'bell'};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export class VoidStage extends PlatformRoute{
 constructor(room){
  super(room,voidRooms[room]);
  if(room===3){this.entryHeight=this.platforms[1].h;this.platforms[0].a=489*this.map.s}
 }
 get exitX(){return this.map.exit[0]*this.map.s}
 get cameraInset(){return [46,0,49,52][this.room]}
 get instruction(){
  if(this.guardianAwake)return 'Jump the claw wave. Move away from gold rings before they flare.';
  if(this.open)return 'Enter the violet portal.';
  if(!this.control?.on)return this.map.hint;
  return ['Clear the market guards.','Ride the centre lift. Clear the shelves, then enter at top left.',
   'Cross by ferry or lower bridge. The exit is above the right lift.'][this.room];
 }
 constrain(x){return x}
 spawn(health){
  const slots=this.map.enemies.slice();
  if(this.room===3)slots.push(['riftkeeper',1,320/489]);
  return slots.map(([species,i,pos])=>{
   const platform=this.platforms[i],kind=kinds[species],x=platform.a+(platform.b-platform.a)*pos;
   const hp=Math.round(health(kind)*(kind==='bell'?1.65:species==='griffin'?.76:1));
   return {species,kind,platform,x,anchor:x,hp,maxHp:hp,dormant:kind==='bell',fire:1.4,cast:0,poseTime:0,arrival:.5,hit:0,pattern:0};
  });
 }
 ai(e,dt,t,x,h,hurt,log){
  if(e.hp<=0||e.dormant||e.arrival>0)return;
  e.hit=Math.max(0,(e.hit||0)-dt);e.poseTime=Math.max(0,(e.poseTime||0)-dt);e.effectTime=Math.max(0,(e.effectTime||0)-dt);
  const tuning=voidBalance[e.species],contact=()=>{if(voidContact(e,x,h))hurt(e.dash>0?tuning.attack:tuning.contact,e.species,tuning.contact>=8?1.25:.9)};
  if(e.freeze>0){e.freeze=Math.max(0,e.freeze-dt);e.guard=false;contact();return}
  const boss=e.kind==='bell',air=e.species==='orrery',bird=e.species==='griffin',fox=e.species==='fox';
  const p=e.platform,gap=Math.abs(x-e.x),dir=Math.sign(x-e.x)||1;
  if(boss)this.guardianAwake=true;
  if(air||bird)e.hover=(air?27:12)+9*Math.sin(2*t+e.anchor);
  const y=p.h+(e.hover||0),near=Math.abs(h-y)<(air?120:65);
  const heavy=e.species==='golem'||air;
  e.guard=heavy&&!e.cast&&!e.hit&&!e.poseTime&&((t+e.anchor*.013)%(air?7:5))<(air?.65:1.25);
  const move=dx=>e.x=clamp(e.x+dx,p.a+16,p.b-16);
  if(e.dash>0){
   e.dash=Math.max(0,e.dash-dt);move(e.dir*dt*(bird?215:205));
   contact();
   return;
  }
  if(e.cast>0){
   e.cast=Math.max(0,e.cast-dt);if(e.cast){contact();return}
   e.poseTime=.38;
   if(e.move==='claw'){
    for(const sign of [-1,1])this.hazards.push({type:'wave',x:e.x,h:y+12,v:sign*215,vh:0,age:0});
   }else if(e.move==='rift'){
    for(const offset of [-104,0,104]){
     this.hazards.push({type:'rift',x:x+offset,h:h,age:0});
    }
   }else if(air||boss){
    const sy=y+(boss?90:32),angle=Math.atan2(h+32-sy,x-e.x);
    for(const a of boss?[angle-.32,angle,angle+.32]:[angle]){
     this.hazards.push({type:boss?'nova':'orb',x:e.x,h:sy,v:(boss?205:155)*Math.cos(a),vh:(boss?205:155)*Math.sin(a),age:0,damage:boss?14:tuning.attack});
    }
   }else if(fox||bird)e.dash=.48;
   else if(gap<86&&h<y+tuning.body+16&&h+62>y)hurt(tuning.attack,e.species,1.3);
   contact();return;
  }
  if(!e.guard&&!e.hit&&!e.poseTime&&near&&gap>(boss?125:heavy?45:36)&&gap<550){
   const range=boss?45:heavy?65:Infinity;
   move(clamp(e.x+dir*Math.min(tuning.speed*dt,gap-(boss?125:heavy?45:36)),e.anchor-range,e.anchor+range)-e.x);
  }
  contact();
  if(e.guard||e.hit||e.poseTime||(!boss&&(!near||gap>(air?285:bird?145:fox?120:86))))return;
  e.fire-=dt;if(e.fire>0)return;
  e.dir=dir;e.move=boss?['claw','nova','rift'][e.pattern++%3]:'strike';
  e.cast=boss?.83:tuning.cast;e.fire=boss?(e.hp<e.maxHp/2?1.15:1.85):tuning.interval;
  if(boss)log({claw:'The Riftkeeper crouches. Jump the wave!',nova:'Three stars are forming. Dodge the volley!',rift:'Rifts opening! Step between the rings.'}[e.move],'hurt');
 }
 tickHazards(dt,x,h,hurt){
  this.hazards=this.hazards.filter(p=>{
   p.age+=dt;
   if(p.type==='rift'){
    if(p.age>.95&&!p.hit&&Math.abs(p.x-x)<25&&h+66>p.h&&h<p.h+88){p.hit=true;hurt(16)}
    return p.age<1.42;
   }
   p.x+=p.v*dt;p.h+=p.vh*dt;
   if(Math.abs(p.x-x)<21&&p.h>=h-4&&p.h<h+76){hurt(p.damage??(p.type==='orb'?7:14));return false}
   return p.age<5&&p.x>0&&p.x<this.width&&p.h>0;
  });
 }
 draw(c,camera,floor,t,scale=1){
  const r=this.map,d=this.control,s=r.s;
  // The painted bevel starts just inside each crop. Keep the top on the one-way surface.
  const deck=(p,key)=>{
   const height=key==='lift'?36:32;
   battleDeck(c,key,p,camera,floor,height+10);
  };
  if(this.room===2)for(let i=0;i<6;i++)deck({a:(138+i*57.5)*s,b:(196+i*57.5)*s,h:0},'bridge');
  for(const i of r.decks||[])deck(this.platforms[i],'bridge');
  for(const l of this.carriers)deck(l.body,l.key);
  if(d){
   atScale(c,d.x-camera,floor-d.h,scale,()=>{
   voidProp(c,d.on?'charged':'dial',d.x-camera,floor-d.h+1,58);
  });
   atScale(c,this.exitX-camera,floor-(r.floor-r.exit[1])*s,scale,()=>{
   voidProp(c,this.open===1?'portal':this.open?'turning':'sealed',this.exitX-camera,floor-(r.floor-r.exit[1])*s+2,142);
  });
  }
  const spring=this.spring;
  const compression=spring.delay>0?1-spring.delay/.12:0;
  const release=spring.cool>0&&!compression?clamp((spring.cool-.45)/.32,0,1):0;
  atScale(c,spring.x-camera,floor-spring.h,scale,()=>{
   voidProp(c,spring.cool?'pulse':'coil',spring.x-camera,floor-spring.h+2,46,36-15*compression+19*release);
  });
 }
 drawHazards(c,camera,floor){
  for(const p of this.hazards){
   const x=p.x-camera,y=floor-p.h;
   if(p.type==='rift'){
    c.save();c.strokeStyle='#ffe388';c.lineWidth=3;c.beginPath();c.ellipse(x,y,25,6,0,0,2*Math.PI);c.stroke();c.restore();
    voidProp(c,p.age>.95?'rift':p.age>.5?'bloom':'bud',x,y,51,p.age>.95?88:22);
   }else{
    const wave=p.type==='wave',size=p.type==='orb'?20:31;
    voidProp(c,wave?'light':'star',x,y+size/2,wave?54:size,size);
   }
  }
 }
}
