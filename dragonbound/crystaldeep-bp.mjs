import {loadCrystalArt,prop,portal,ring} from './crystaldeep-art.mjs';
// Surface coordinates are measured on the 660-wide panoramas and 340-wide reservoir reference.
const rooms=[
 {title:'Shimmerstone Mines',file:'shimmerstone-mines',w:660,h:220,floor:176,s:2,
  ledges:[[0,142,84],[132,195,114],[253,356,130],[339,431,94],[414,467,66],[535,620,112],[552,660,58]],
  enemies:[['warden',0,.27],['bat',3,.6],['prowler',0,.68],['prism',6,.55]],exit:[609,112],
  control:['lever',178,176],machine:['engine',211,176],moving:[['cart',218,176,65,-45],['lift',523,176,0,-66]],spring:[468,176],
  hint:'Pull the mine lever with Cast to start the ore cart and the exit lift.'},
 {title:'Amethyst Vault',file:'amethyst-vault',w:660,h:220,floor:199,s:2,
  ledges:[[99,194,169],[115,181,121],[169,273,95],[335,392,167],[410,469,157],[383,474,102],[527,588,142],[558,604,180],[527,644,91]],
  enemies:[['prowler',0,.25],['prism',1,.44],['bat',4,.5],['warden',0,.75],['prism',8,.55]],exit:[590,180],
  control:['plate',145,169],machine:['forge',85,199],moving:[['bridge',270,199,64,0],['lift',482,199,0,-98]],spring:[207,199],
  hint:'Climb onto the pressure plate above the vault entrance to energise the crystal bridge.'},
 {title:'Sunken Reservoir',file:'sunken-reservoir',w:340,h:372,floor:344,s:2.7,
  ledges:[[0,94,316],[132,169,323],[82,123,291],[213,279,291],[141,204,275],[246,281,241],[62,99,247],[186,232,251],[0,287,179],[6,143,139],[222,275,144],[145,180,130],[200,235,106],[231,281,84],[261,340,51]],
  enemies:[['warden',0,.38],['bat',4,.78],['prism',6,.5],['prowler',9,.74],['bat',13,.6],['prism',15,.7]],exit:[311,51],
  control:['lever',66,344],machine:['pump',93,344],moving:[['lift',297,344,0,-293]],spring:[125,344],
  hint:'Open the pump valve with Cast. The shaft lift pauses at the gallery and upper tank.'},
 {title:'Obsidian Abyss',file:'obsidian-abyss',w:660,h:220,floor:188,s:2,
  ledges:[[36,139,147],[18,116,105],[134,187,117],[204,257,79],[224,293,125],[277,324,62],[371,650,181]],
  enemies:[['prowler',0,.22],['prism',1,.65],['bat',5,.55],['warden',7,.4],['bat',7,.83]],exit:[592,181],
  machine:['forge',184,188],moving:[['deck',158,188,0,-72],['bridge',319,176,42,-20]],spring:[263,188],
  hint:'Clear the lava galleries. The Obsidian Colossus guards the arena on the right.'}
];
export const crystalCounts=rooms.map(r=>r.enemies.length);
export const crystalNames={warden:'Geode Warden',bat:'Shardwing',prowler:'Amethyst Prowler',prism:'Prism Sentinel',colossus:'Obsidian Colossus'};
const classes={warden:'sentinel',bat:'wraith',prowler:'wraith',prism:'cog',colossus:'bell'};
export function crystalImages(){loadCrystalArt();return rooms.map(r=>{const im=new Image();im.src=new URL('./assets/crystaldeep-'+r.file+'.webp',import.meta.url);return im})}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export class CrystalStage{
 constructor(room){
  this.room=room;const r=this.map=rooms[room];this.title=r.title;this.width=r.w*r.s;this.height=r.h*r.s;this.floor=r.floor*r.s;
  this.platforms=[{a:0,b:this.width,h:0},...r.ledges.map(([a,b,y])=>({a:a*r.s,b:b*r.s,h:(r.floor-y)*r.s}))];
  this.control=r.control&&{kind:r.control[0],x:r.control[1]*r.s,h:(r.floor-r.control[2])*r.s,on:false};
  this.carriers=r.moving.map(([key,x,y,dx,dy])=>{
   const width=room===2?62:key==='bridge'?122:86,body={a:x*r.s-width/2,b:x*r.s+width/2,h:(r.floor-y)*r.s};
   this.platforms.push(body);return {key,x:x*r.s,h:body.h,dx:dx*r.s,dh:-dy*r.s,width,body}
  });
  this.spring={x:r.spring[0]*r.s,h:(r.floor-r.spring[1])*r.s,delay:0,cool:0};
  this.time=0;this.gate=0;this.open=0;this.hazards=[];
 }
 get instruction(){return this.open>0?'Enter the glowing amethyst portal.':this.room===3?this.map.hint:this.control.on?'Defeat the remaining guards and enter the portal'+(this.room===2?' on the top balcony.':'.'):this.map.hint}
 spawn(health){
  const list=[...this.map.enemies];if(this.room===3)list.push(['colossus',7,.62]);
  return list.map(([species,index,u])=>{const platform=this.platforms[index],kind=classes[species],x=platform.a+(platform.b-platform.a)*u,hp=Math.round(health(kind)*(kind==='bell'?1.65:1));return {species,kind,x,platform,anchor:x,hp,maxHp:hp,fire:1.5,arrival:.55,hit:0,dormant:kind==='bell'}})
 }
 leverAt(x,h){const d=this.control;return d?.kind==='lever'&&!d.on&&Math.abs(x-d.x)<48&&Math.abs(h-d.h)<32?d:null}
 constrain(x,previous,h){
  const edge=264*this.map.s;
  return this.room===1&&this.gate<.95&&previous<=edge&&x>edge&&h<86?edge:x
 }
 advance(dt,t,x,h,grounded,clear){
  let carryX=0,carryH=0,launch=false;const d=this.control;
  if(d?.kind==='plate'&&grounded&&Math.abs(x-d.x)<38&&Math.abs(h-d.h)<12)d.on=true;
  if(!d||d.on){this.time+=dt;this.gate=Math.min(1,this.gate+dt)}
  for(const lift of this.carriers){
   const p=lift.body,oldX=(p.a+p.b)/2,oldH=p.h,riding=grounded&&x>=p.a-8&&x<=p.b+8&&Math.abs(h-p.h)<2;
   let u=clamp(((1-Math.cos(this.time*(this.room===2?.28:.75)))/2-.10)/.8,0,1);
   if(this.room===2){const gallery=(344-179)/293;u=u<.46?u*gallery/.46:u>.64?gallery+(u-.64)*(1-gallery)/.36:gallery}
   const cx=lift.x+lift.dx*u;p.a=cx-lift.width/2;p.b=cx+lift.width/2;p.h=lift.h+lift.dh*u;if(riding){carryX+=cx-oldX;carryH+=p.h-oldH}
  }
  const s=this.spring;s.cool=Math.max(0,s.cool-dt);
  if(!s.cool&&grounded&&Math.abs(x-s.x)<21&&Math.abs(h-s.h)<10){s.delay=.12;s.cool=.9}
  if(s.delay>0){s.delay-=dt;if(s.delay<=0&&Math.abs(x-s.x)<35)launch=true}
  if(clear&&(!d||d.on))this.open=Math.min(1,this.open+dt);
  return {carryX,carryH,launch}
 }
 atExit(x,h){const r=this.map;return this.open===1&&Math.abs(x-r.exit[0]*r.s)<38&&Math.abs(h-(r.floor-r.exit[1])*r.s)<27}
 draw(c,camera,floor,t){
  const r=this.map,d=this.control,on=!d||d.on,mx=r.machine[1]*r.s-camera,my=floor-(r.floor-r.machine[2])*r.s;
  prop(c,'pipe',mx+38,my,60);prop(c,on?'flow':'pipe',mx+78,my,32);prop(c,'elbow',mx+99,my,23);
  prop(c,r.machine[0],mx,my,74);prop(c,this.room===2?'tank':'gauge',mx+49,my-5,27);
  if(this.room===0){prop(c,'ore',mx-44,my,30);prop(c,'manifold',mx+86,my-15,34)}
  if(this.room===1){prop(c,'beacon',mx+82,my-7,36);if(on)prop(c,'aura',mx+82,my-23,26)}
  if(this.room===2){prop(c,'valve',mx+104,my-16,32);prop(c,'piston',mx-40,my,20,on?30+7*Math.sin(t*3):30)}
  if(this.room===3){prop(c,'tank',mx+54,my,32);prop(c,'sparks',mx,my-36,17+4*Math.sin(t*7))}
  c.save();c.translate(mx+16,my-20);c.rotate(this.time*2);prop(c,'cog',0,10,20);c.restore();
  if(on){c.save();c.globalAlpha=.6;prop(c,this.room===2?'water':'steam',mx,my-39-(t*14)%25,20);c.restore()}
  if(d)prop(c,d.kind+(d.on?'On':''),d.x-camera,floor-d.h+2,41);
  const s=this.spring;prop(c,s.delay>0?'compressed':s.cool>.47?'extended':'spring',s.x-camera,floor-s.h+6,44,s.delay>0?10:s.cool>.47?34:15);
  if(this.room===1){
   const edge=264*r.s-camera;
   c.save();c.beginPath();c.rect(edge-22,floor-95,48,96);c.clip();prop(c,'gate',edge,floor+90*this.gate,48,90);c.restore();
   if(this.gate>0)prop(c,'bridge',edge+74*this.gate,floor+24,148*this.gate,26);
  }
  for(const v of this.carriers){const xx=(v.body.a+v.body.b)/2-camera,y=floor-v.body.h;
   if(this.room===2){prop(c,'drum',v.x-camera,floor-822,50);const len=Math.max(0,Math.min(822-v.body.h,822));if(len)prop(c,'cable',xx,y,8,len)}
   prop(c,v.key,xx,y+(v.key==='cart'?50:25),v.width,v.key==='cart'?53:28)
  }
  if(this.room!==3)portal(c,r.exit[0]*r.s-camera,floor-(r.floor-r.exit[1])*r.s,this.open);
  for(const p of this.hazards){
   const xx=p.x-camera,y=floor-p.h;
   if(p.type==='mark'){ring(c,xx,y+3,Math.min(.99,p.age/.85),50+p.age*38);continue}
   if(p.type==='wave'){ring(c,xx,y+6,Math.min(.99,p.age*2),60);continue}
   c.save();c.translate(xx,y);c.rotate(p.type==='shard'?p.age*5:Math.atan2(-p.vh,p.v));prop(c,p.type==='shard'?'shard':'bolt',0,p.type==='shard'?15:5,p.type==='shard'?38:28);c.restore()
  }
 }
 ai(e,dt,t,x,h,hurt,log){
  e.hit=Math.max(0,e.hit-dt);e.poseTime=Math.max(0,(e.poseTime||0)-dt);if(e.hp<=0)return;
  if(e.freeze>0){e.freeze-=dt;return}
  const boss=e.kind==='bell',air=['bat','prism'].includes(e.species),ground=e.platform.h,dir=Math.sign(x-e.x)||-1,gap=Math.abs(x-e.x),phase=e.hp/e.maxHp<.4?2:e.hp/e.maxHp<.7?1:0;
  if(air)e.hover=21+12*Math.sin(t*2+e.anchor);
  if(e.dash>0){e.dash-=dt;e.x+=e.dir*dt*(air?180:206);if(gap<50&&Math.abs(h-ground)<70)hurt(9)}
  else if(!boss&&!e.cast&&Math.abs(h-ground)<130&&gap>40)e.x+=dir*dt*(air?26:e.species==='warden'?17:34);
  e.x=clamp(e.x,e.platform.a+10,e.platform.b-10);
  if(e.cast>0){e.cast=Math.max(0,e.cast-dt);if(e.cast>0)return;e.poseTime=.32;
   const sx=e.x+e.dir*(boss?49:22),sy=ground+(boss?108:50)+(e.hover||0);
   if(e.move==='throw'||e.species==='prism'){const g=boss?290:0,flight=boss?1.18:Math.max(.65,Math.hypot(x-sx,h+40-sy)/170);this.hazards.push({type:boss?'shard':'bolt',x:sx,h:sy,v:(x-sx)/flight,vh:(h+40-sy)/flight+g*flight/2,g,age:0})}
   else if(e.move==='quake'){for(const sign of [-1,1])this.hazards.push({type:'wave',x:e.x,h:ground+10,v:sign*190,vh:0,g:0,age:0,platform:e.platform})}
   else if(e.move==='fall'){for(const off of phase===2?[-70,0,70]:[0])this.hazards.push({type:'mark',x:x+off,h:h,age:0})}
   else if(e.species==='warden'){if(gap<72&&Math.abs(h-ground)<62)hurt(12)}
   else e.dash=.48;
   return
  }
  if(gap>(boss?560:e.species==='prism'?280:e.species==='warden'?66:160)||!boss&&Math.abs(h-ground)>120)return;
  e.fire-=dt;if(e.fire>0)return;e.dir=dir;e.pattern=e.pattern||0;
  e.move=boss?['throw','quake','fall','throw'][e.pattern++%4]:'strike';e.cast=boss?.82:.46;e.fire=boss?1.9-.43*phase:2.3;
  if(boss)log({throw:'The Colossus sights a crystal. Move after it throws!',quake:'Both fists rise. Jump the shockwave!',fall:'Glowing rings mark the rockfall. Step clear!'}[e.move],'hurt')
 }
 tickHazards(dt,x,h,hurt,impact){
  const falling=[];
  this.hazards=this.hazards.filter(p=>{
   p.age+=dt;if(p.type==='mark'){if(p.age<.85)return true;falling.push({type:'shard',x:p.x,h:p.h+225,v:0,vh:-160,g:290,age:0});return false}
   const old=p.h;p.x+=p.v*dt;p.h+=p.vh*dt;p.vh-=p.g*dt;
   if(Math.abs(p.x-x)<24&&p.h>=h-4&&p.h<h+82){hurt(p.type==='bolt'?8:p.type==='wave'?12:15);return false}
   if(p.type==='shard'&&p.vh<0&&this.platforms.some(s=>p.x>=s.a&&p.x<=s.b&&old>=s.h&&p.h<=s.h)){impact(p);return false}
   return p.age<4&&p.h>=0&&p.x>=0&&p.x<=this.width&&(!p.platform||p.x>=p.platform.a&&p.x<=p.platform.b)
  });this.hazards.push(...falling)
 }
}
