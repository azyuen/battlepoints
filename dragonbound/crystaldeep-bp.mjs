import {atScale} from './platform-art.mjs';
import {battleDeck} from './crystaldeep-art.mjs';
import {PlatformRoute} from './platform-route.mjs';
import {drawCrystalEnemy,loadCrystalArt,prop,portal,ring} from './crystaldeep-art.mjs';
// Surface coordinates are measured on the 660-wide panoramas and 340-wide reservoir reference.
const rooms=[
 {title:'Shimmerstone Mines',file:'shimmerstone-mines',w:660,h:220,floor:176,s:2,
  ledges:[[0,142,84],[132,195,114],[253,356,130],[339,431,94],[414,467,66],[535,620,112],[552,660,58]],
  enemies:[['warden',0,.39],['bat',3,.6],['prowler',0,.68],['prism',6,.19]],exit:[600,112],
  control:['lever',169,176],machine:['engine',104,176],moving:[['cart',206,153,26,-23],['lift',494,176,0,-64]],spring:[451,176],
  hint:'Pull the mine lever with Cast to start the ore cart and the exit lift.'},
 {title:'Amethyst Vault',file:'amethyst-vault',w:660,h:220,floor:199,s:2,
  ledges:[[99,194,169],[115,181,121],[169,273,95],[335,392,167],[410,469,157],[383,474,102],[527,590,142],[558,612,180],[527,644,91]],
  enemies:[['prowler',0,.25],['prism',1,.8],['bat',4,.5],['warden',0,.75],['prism',8,.12]],exit:[592,180],
  control:['plate',145,169],machine:['forge',85,199],moving:[['bridge',270,199,64,0],['lift',497,199,0,-97]],spring:[207,199],
  hint:'Climb onto the pressure plate above the vault entrance to energise the crystal bridge.'},
 {title:'Sunken Reservoir',file:'sunken-reservoir',w:340,h:372,floor:344,s:2.7,galleryStop:(344-179)/293,
  ledges:[[0,94,316],[132,169,323],[82,123,291],[213,279,291],[141,204,275],[246,281,241],[62,99,247],[186,232,251],[0,287,179],[6,143,139],[222,275,144],[145,180,130],[200,235,106],[231,281,84],[261,340,51]],
  enemies:[['warden',0,.48],['bat',4,.78],['prism',6,.5],['prowler',9,.74],['bat',13,.6],['prism',15,.17]],exit:[318,51],
  control:['lever',66,344],machine:['pump',96,344],moving:[['lift',294,344,0,-293]],spring:[145,344],
  hint:'Open the pump valve with Cast. The shaft lift pauses at the gallery and upper tank.'},
 {title:'Obsidian Abyss',file:'obsidian-abyss',w:660,h:220,floor:188,s:2,
  ledges:[[36,139,147],[18,116,105],[134,187,117],[204,257,79],[224,293,125],[277,324,62],[371,650,181]],
  enemies:[['prowler',0,.22],['prism',1,.65],['bat',5,.55],['warden',7,.4],['bat',7,.83]],exit:[592,181],
  machine:['forge',201,188],moving:[['deck',158,188,0,-71],['bridge',319,176,42,-20]],spring:[263,188],
  hint:'Clear the lava galleries. The Obsidian Colossus guards the arena on the right.'}
];
// Same body sizes as the lesson atlas, converted at 2.5 world units per lesson unit.
// Use the idle frame scale for every pose, including extended limbs and effects.
export const crystalSize={bat:87.5,warden:125,prism:100,prowler:107.5,colossus:227.5};
const aim={bat:45,warden:58,prism:58,prowler:48,colossus:112};
const reachOffset={prowler:-5,prism:4,warden:1,bat:3};
export function crystalAim(e){return aim[e.species]}
export function drawCrystalGuard(c,e,height){
 const attacking=e.hp>0&&(e.cast>0||e.poseTime>0);
 const dx=attacking?(reachOffset[e.species]||0):0;
 const pad=e.species==='prowler'?1.45:e.species==='bat'?.8:1;
 const unit=2.5*height/crystalSize[e.species];
 c.save();c.translate(dx*unit,pad*unit);
 drawCrystalEnemy(c,e,height);c.restore()
}
export const crystalCounts=rooms.map(r=>r.enemies.length);
export const crystalBalance={
 warden:{speed:19,step:13,ms:150,contact:13,reach:57,body:95,cast:1.05,interval:3.5,attack:16,armor:.78},
 bat:{speed:70,contact:4,reach:43,body:53,cast:.32,interval:1.6,attack:6,armor:1},
 prowler:{speed:62,step:14,ms:110,contact:6,reach:51,body:63,cast:.38,interval:1.85,attack:8,armor:1},
 prism:{speed:25,contact:8,reach:47,body:73,cast:.88,interval:2.9,attack:10,armor:.88},
 colossus:{speed:12,contact:16,reach:78,body:150,armor:1}
};
export function crystalContact(e,x,h){
 const p=crystalBalance[e.species],base=e.platform.h+(e.hover||0);
 return !!(p&&e.hp>0&&!e.dormant&&!(e.arrival>0)&&Math.abs(x-e.x)<=p.reach&&h<base+p.body&&h+62>base);
}
export const crystalNames={warden:'Geode Warden',bat:'Shardwing',prowler:'Amethyst Prowler',prism:'Prism Sentinel',colossus:'Obsidian Colossus'};
const classes={warden:'sentinel',bat:'wraith',prowler:'wraith',prism:'cog',colossus:'bell'};
export function crystalImages(){loadCrystalArt();return rooms.map(r=>{const im=new Image();im.src=new URL('./assets/crystaldeep-'+r.file+'.webp',import.meta.url);return im})}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export class CrystalStage extends PlatformRoute{
 constructor(room){super(room,rooms[room])}
 get exitX(){return this.map.exit[0]*this.map.s}
 get instruction(){return this.open>0?'Enter the glowing amethyst portal.':this.room===3?this.map.hint:this.control.on?'Defeat the remaining guards and enter the portal'+(this.room===2?' on the top balcony.':'.'):this.map.hint}
 spawn(health){
  const list=[...this.map.enemies];if(this.room===3)list.push(['colossus',7,.62]);
  return list.map(([species,index,u])=>{const platform=this.platforms[index],kind=classes[species],x=platform.a+(platform.b-platform.a)*u,hp=Math.round(health(kind)*(kind==='bell'?1.65:1));return {species,kind,x,platform,anchor:x,hp,maxHp:hp,fire:1.5,arrival:.55,hit:0,dormant:kind==='bell'}})
 }
 constrain(x,previous,h){
  const edge=264*this.map.s;
  return this.room===1&&this.gate<.95&&previous<=edge&&x>edge&&h<86?edge:x
 }
 draw(c,camera,floor,t,scale=1){
  const r=this.map,d=this.control,on=!d||d.on,mx=r.machine[1]*r.s-camera,my=floor-(r.floor-r.machine[2])*r.s;
  atScale(c,mx,my,scale,()=>{
   prop(c,'pipe',mx+38,my,60);prop(c,on?'flow':'pipe',mx+72,my,32);prop(c,'elbow',mx+89,my,23);
   prop(c,r.machine[0],mx,my,74);prop(c,this.room===2?'tank':'gauge',mx+49,my-5,27);
   if(this.room===0){prop(c,'ore',mx-44,my,30);prop(c,'manifold',mx+86,my-15,34)}
   if(this.room===1){prop(c,'beacon',mx+82,my-7,36);if(on)prop(c,'aura',mx+82,my-23,26)}
   if(this.room===2)prop(c,'valve',mx+84,my-11,28);
   if(this.room===3){prop(c,'tank',mx+54,my,32);prop(c,'sparks',mx,my-36,17+4*Math.sin(t*7))}
   c.save();c.translate(mx+16,my-20);c.rotate(this.time*2);prop(c,'cog',0,10,20);c.restore();
   if(on){c.save();c.globalAlpha=.6;prop(c,this.room===2?'water':'steam',mx,my-39-(t*14)%25,20);c.restore()}
  });
  if(d)atScale(c,d.x-camera,floor-d.h,scale,()=>{
   prop(c,d.kind+(d.on?'On':''),d.x-camera,floor-d.h+2,41);
  });
  const s=this.spring;atScale(c,s.x-camera,floor-s.h,scale,()=>{
   prop(c,s.delay>0?'compressed':s.cool>.47?'extended':'spring',s.x-camera,floor-s.h+6,44,s.delay>0?10:s.cool>.47?34:15);
  });
  if(this.room===1){
   const edge=264*r.s-camera;
   c.save();c.beginPath();c.rect(edge-22,floor-95,48,96);c.clip();prop(c,'gate',edge,floor+90*this.gate,48,90);c.restore();
   // Keep the walkable floor continuous beneath the sliding section.
   const span=this.carriers[0].body;
   for(const [a,b] of [[edge,span.a-camera],[span.b-camera,edge+154]]){
    if(b>a){c.save();c.beginPath();c.rect(a,floor-4,b-a,32);c.clip();
     prop(c,'bridge',edge+77,floor+25,154,28);c.restore()}
   }
  }
  for(const v of this.carriers){const xx=(v.body.a+v.body.b)/2-camera,y=floor-v.body.h;
   if(this.room===2){const top=floor-this.floor+42;
    if(y>top)prop(c,'cable',xx,y,8,y-top);
    prop(c,'drum',xx,top+3,50)}
   battleDeck(c,v.key,v.body,camera,floor,v.key==='cart'?75:38,3)
  }
  atScale(c,r.exit[0]*r.s-camera,floor-(r.floor-r.exit[1])*r.s,scale,()=>{
   if(this.room!==3)portal(c,r.exit[0]*r.s-camera,floor-(r.floor-r.exit[1])*r.s,this.open);
  });
  for(const p of this.hazards){
   const xx=p.x-camera,y=floor-p.h;
   if(p.type==='mark'){ring(c,xx,y+3,Math.min(.99,p.age/.85),50+p.age*38);continue}
   if(p.type==='wave'){ring(c,xx,y+6,Math.min(.99,p.age*2),60);continue}
   c.save();c.translate(xx,y);c.rotate(p.type==='shard'?p.age*5:Math.atan2(-p.vh,p.v));prop(c,p.type==='shard'?'shard':'bolt',0,p.type==='shard'?15:5,p.type==='shard'?38:28);c.restore()
  }
 }
 ai(e,dt,t,x,h,hurt,log){
  e.hit=Math.max(0,(e.hit||0)-dt);e.poseTime=Math.max(0,(e.poseTime||0)-dt);e.effectTime=Math.max(0,(e.effectTime||0)-dt);
  if(e.hp<=0||e.dormant||e.arrival>0)return;
  const p=crystalBalance[e.species],boss=e.kind==='bell',air=['bat','prism'].includes(e.species),ground=e.platform.h,dir=Math.sign(x-e.x)||-1,gap=Math.abs(x-e.x),phase=e.hp/e.maxHp<.4?2:e.hp/e.maxHp<.7?1:0;
  const heavy=e.species==='warden'||e.species==='prism';
  const contact=()=>{if(crystalContact(e,x,h))hurt(e.dash>0?p.attack:p.contact,e.species,heavy||boss?1.25:.9)};
  if(e.freeze>0){e.freeze=Math.max(0,e.freeze-dt);e.guard=false;contact();return}
  if(air)e.hover=21+12*Math.sin(t*2+e.anchor);
  e.guard=heavy&&!e.cast&&!e.hit&&!e.poseTime&&((t+e.anchor*.013)%(e.species==='warden'?5:7))<(e.species==='warden'?1.25:.65);
  if(e.dash>0){
   e.dash=Math.max(0,e.dash-dt);e.x+=e.dir*dt*(air?180:206);
  }else if(!e.cast&&!e.hit&&!e.poseTime&&!e.guard&&Math.abs(h-ground)<130&&gap>(boss?125:heavy?45:36)){
   const reach=boss?45:heavy?65:Infinity;
   e.x=clamp(e.x+dir*Math.min(p.speed*dt,gap-(boss?125:heavy?45:36)),e.anchor-reach,e.anchor+reach);
  }
  e.x=clamp(e.x,e.platform.a+10,e.platform.b-10);
  if(e.dash>0){contact();return}
  if(e.cast>0){e.cast=Math.max(0,e.cast-dt);if(e.cast>0){contact();return}e.poseTime=.32;
   const sx=e.x+e.dir*(boss?49:22),sy=ground+(boss?108:50)+(e.hover||0);
   if(e.move==='throw'||e.species==='prism'){const g=boss?290:0,flight=boss?1.18:Math.max(.65,Math.hypot(x-sx,h+40-sy)/155);this.hazards.push({type:boss?'shard':'bolt',x:sx,h:sy,v:(x-sx)/flight,vh:(h+40-sy)/flight+g*flight/2,g,age:0,damage:boss?15:p.attack})}
   else if(e.move==='quake'){for(const sign of [-1,1])this.hazards.push({type:'wave',x:e.x,h:ground+10,v:sign*190,vh:0,g:0,age:0,platform:e.platform})}
   else if(e.move==='fall'){for(const off of phase===2?[-70,0,70]:[0])this.hazards.push({type:'mark',x:x+off,h:h,age:0})}
   else if(e.species==='warden'){if(Math.abs(x-e.x)<72&&h<ground+p.body+16&&h+62>ground)hurt(p.attack,e.species,1.3)}
   else e.dash=.48;
   contact();return
  }
  contact();
  if(e.guard||e.hit||e.poseTime||gap>(boss?560:e.species==='prism'?280:e.species==='warden'?78:160)||!boss&&Math.abs(h-ground)>120)return;
  e.fire-=dt;if(e.fire>0)return;e.dir=dir;e.pattern=e.pattern||0;
  e.move=boss?['throw','quake','fall','throw'][e.pattern++%4]:'strike';e.cast=boss?.82:p.cast;e.fire=boss?1.9-.43*phase:p.interval;
  if(boss)log({throw:'The Colossus sights a crystal. Move after it throws!',quake:'Both fists rise. Jump the shockwave!',fall:'Glowing rings mark the rockfall. Step clear!'}[e.move],'hurt')
 }
 tickHazards(dt,x,h,hurt,impact){
  const falling=[];
  this.hazards=this.hazards.filter(p=>{
   p.age+=dt;if(p.type==='mark'){if(p.age<.85)return true;falling.push({type:'shard',x:p.x,h:p.h+225,v:0,vh:-160,g:290,age:0});return false}
   const old=p.h;p.x+=p.v*dt;p.h+=p.vh*dt;p.vh-=p.g*dt;
   if(Math.abs(p.x-x)<24&&p.h>=h-4&&p.h<h+82){hurt(p.damage??(p.type==='bolt'?8:p.type==='wave'?12:15));return false}
   if(p.type==='shard'&&p.vh<0&&this.platforms.some(s=>p.x>=s.a&&p.x<=s.b&&old>=s.h&&p.h<=s.h)){impact(p);return false}
   return p.age<4&&p.h>=0&&p.x>=0&&p.x<=this.width&&(!p.platform||p.x>=p.platform.a&&p.x<=p.platform.b)
  });this.hazards.push(...falling)
 }
}
