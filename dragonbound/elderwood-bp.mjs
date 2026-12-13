import {standingOn} from './platform-physics.mjs';
import {moveGuard} from './enemy-movement.mjs';
import {atScale} from './platform-art.mjs';
import {elderFiles,floors,heights,elderTitles} from './elderwood.mjs';
import {animal,door,object,woodDeck,drawBalanceParts,windmill,logSprite,loadElderArt} from './elderwood-art.mjs';
const scale=.75;
// Walkable tops measured on the original paintings; decorative arches have no bodies.
const ledges=[
 [[1110,1630,651],[380,870,570],[1010,1443,409],[12,420,446],[292,785,346],[1360,1774,222]],
 [[297,489,1174],[0,314,1039],[735,1086,1070],[263,543,855],[790,1086,788],[0,294,710],[629,824,636],[345,564,509],[805,1086,514],[0,316,423],[705,1086,250],[218,470,202]],
 [[1220,1390,632],[1010,1234,534],[530,840,570],[0,357,502],[1325,1740,397],[650,920,403],[896,1298,328],[298,544,400],[45,415,252],[1260,1610,204]],
 [[207,572,550],[645,1203,496],[1225,1550,550],[0,390,390],[1400,1774,390],[540,744,318],[1100,1320,317]]
];
// Moving mechanisms use world coordinates above the floor. A spring at floor level
// can be mounted just by walking onto it; airborne landings activate it again.
const devices=[
 [['spring',350,0],['wood',510,20,0,125],['balance',700,53],['span',880,65,70,0],['plate',1020,0],['wall',1150,0]],
 [['plate',100,0],['mill',235,0],['wood',345,0,52,414],['spring',126,0],['spring',301,109.5],['span',435,394],['wood',478,367,58,456],['spring',101,211],['spring',505,290],['spring',88,457.5],['spring',636,604.5],['balance',350,798]],
 [['lever',136,0],['wall',350,0],['wood',420,0,0,159],['spring',764,0],['plate',500,159],['wall',924,0],['span',852,144,85,0],['balance',840,102],['retract',690,158]],
 [['spring',324,0],['wood',486,20,0,188],['balance',604,110],['spring',1010,0],['wood',894,22,0,190]]
];
const populations=[
 [['stump',0,.24],['boar',0,.58],['owl',1,.53],['stump',1,.83],['owl',2,.59]],
 [['stump',0,.55],['boar',2,.6],['owl',4,.5],['moth',5,.5],['owl',8,.5],['moth',11,.76]],
 [['boar',0,.53],['stump',3,.84],['moth',1,.5],['elder',0,.84],['owl',2,.28]],
 [['boar',0,.28],['stump',0,.82],['owl',1,.55],['moth',3,.45],['elder',0,.56]]
];
const exits=[[1230,0],[687,(1320-250)*scale],[1250,0],[665,(760-496)*scale]];
const classes={stump:'cog',boar:'wraith',owl:'wraith',moth:'cog',elder:'sentinel',thornak:'bell'};
export const counts=populations.map(a=>a.length);
export const elderBalance={
 stump:{speed:22,step:12,ms:140,contact:9,reach:49,body:75,cast:.82,interval:2.9,attack:11,armor:.86},
 boar:{speed:60,step:13,ms:100,contact:6,reach:48,body:53,cast:.35,interval:1.7,attack:8,armor:1},
 owl:{speed:65,contact:5,reach:44,body:53,cast:.34,interval:1.8,attack:7,armor:1},
 moth:{speed:54,contact:4,reach:42,body:48,cast:.4,interval:1.9,attack:5,armor:1},
 elder:{speed:16,step:11,ms:160,contact:13,reach:64,body:98,cast:1.05,interval:3.6,attack:16,armor:.78},
 thornak:{speed:12,contact:16,reach:84,body:150,armor:1}
};
export function elderContact(e,x,h){
 const p=elderBalance[e.species],base=e.platform.h+(e.hover||0);
 return !!(p&&e.hp>0&&!e.dormant&&!(e.arrival>0)&&Math.abs(x-e.x)<=p.reach&&h<base+p.body&&h+62>base);
}
export class ElderStage {
 constructor(room){
  this.exitPoint=[...exits[room]];this.room=room;this.title=elderTitles[room];this.width=(room===1?1086:1774)*scale;this.height=heights[room]*scale;this.floor=floors[room]*scale;
  this.platforms=[{a:0,b:this.width,h:0},...ledges[room].map(([a,b,y])=>({a:a*scale,b:b*scale,h:this.floor-y*scale}))];
  this.devices=devices[room].map(([kind,x,h,dx=0,dy=0])=>{
   const d={kind,x,h,dx,dy,u:0};if(['balance','wood','span','spring','retract'].includes(kind)){
    const width=kind==='spring'?56:104;d.surface={a:x-width/2,b:x+width/2,h:h+(kind==='spring'?11:0)};if(kind!=='retract')this.platforms.push(d.surface)
   }return d;
  });
  this.switches=this.devices.filter(d=>d.kind==='plate'||d.kind==='lever');this.hazards=[];this.open=0;
  this.walls=this.devices.filter(d=>d.kind==='wall');
  this.walls.forEach((wall,i)=>wall.control=this.switches[i]);
 }
 spawn(health){
  const list=[...populations[this.room]];if(this.room===3)list.push(['thornak',2,.5]);
  return list.map(([species,index,pos])=>{const platform=this.platforms[index],kind=classes[species],x=platform.a+(platform.b-platform.a)*pos;
   const hp=Math.round(health(kind)*(species==='thornak'?1.75:species==='elder'?1.25:1));return {species,kind,platform,x,anchor:x,hp,maxHp:hp,hit:0,fire:1.8,arrival:.4,dormant:species==='thornak'};
  });
 }
 get exitX(){return this.exitPoint[0]}
 get powered(){return this.switches.every(d=>d.on)}
 get instruction(){
  if(this.open>0)return 'Enter the glowing portal'+(this.room===1?' on the upper canopy.':'.');
  if(this.room===3)return 'Clear the outer guards, then reach the central throne. Watch Thornak’s hands.';
  if(this.powered)return 'Defeat the remaining guardians to open the emerald door.';
  return ['Step on the amber plate near the far gate. Springs launch you after they compress.','Stand on the root plate to power the windmill and its moving platforms.','Pull the floor lever with Cast. Ride the wooden platform to the upper pressure plate.'][this.room];
 }
 leverAt(x,h){return this.switches.find(d=>d.kind==='lever'&&!d.on&&Math.abs(d.x-x)<50&&Math.abs(d.h-h)<38)}
 advance(dt,t,x,h,grounded,cleared){
  let carryX=0,carryH=0,launch=false;
  for(const d of this.devices){
   if(d.kind==='plate'&&grounded&&Math.abs(x-d.x)<42&&Math.abs(h-d.h)<25)d.on=true;
   if(d.kind==='wall'&&d.control.on)d.u=Math.min(1,d.u+dt*1.5);
   if(d.kind==='retract'){
    if(!this.powered||!dt)continue;
    if(!d.u)this.platforms.push(d.surface);
    d.u=Math.min(1,d.u+dt);
    d.surface.a=d.x;d.surface.b=d.x+100*d.u;
    continue;
   }
   if(!d.surface)continue;
   const p=d.surface,riding=grounded&&standingOn(p,x,h);
   if(d.kind==='spring'){
    if(grounded&&Math.abs(x-d.x)<28&&Math.abs(h-p.h)<15&&!d.cool){d.cool=.78;d.u=.13}
    if(d.u>0){d.u-=dt;if(d.u<=0&&grounded&&Math.abs(h-p.h)<15&&Math.abs(x-d.x)<36)launch=true}
    d.cool=Math.max(0,(d.cool||0)-dt);continue;
   }
   const oldX=(p.a+p.b)/2,oldH=p.h;
   if(this.room===1&&!this.powered||this.room===2&&d.kind==='wood'&&!this.switches[0].on)continue;
   d.phase=(d.phase||0)+dt;const travel=(1-Math.cos(d.phase*(this.room===1?.40:.92)))/2;
   let u=d.kind==='wood'?Math.max(0,Math.min(1,(travel-.12)/.76)):travel;
   // The canopy shuttle pauses at the owl balcony as well as at its endpoints.
   if(this.room===1&&d.h>300&&d.kind==='wood')u=u<.39?u*.5/.39:u>.61?.5+(u-.61)*.5/.39:.5;
   const cx=d.x+d.dx*u,half=(p.b-p.a)/2;p.a=cx-half;p.b=cx+half;
   d.angle=d.kind==='balance'?.14*Math.sin(t*.9):0;
   p.h=d.h+d.dy*u-(d.angle?Math.max(-half,Math.min(half,x-cx))*Math.tan(d.angle):0);
   if(riding){carryX+=cx-oldX;carryH+=p.h-oldH}
  }
  if(cleared&&this.powered)this.open=Math.min(1,this.open+dt*.95);
  return {carryX,carryH,launch};
 }
 constrain(x,previous,h){
  for(const d of this.walls)if(previous<d.x&&!d.control.on&&h<d.h+65&&Math.abs(x-d.x)<30)return previous<=d.x?d.x-30:d.x+30;
  return x;
 }
 atExit(x,h){const [px,ph]=this.exitPoint;return this.open>=1&&Math.abs(px-x)<34&&Math.abs(ph-h)<25}
 draw(c,camera,floor,t,scale=1){
  for(const d of this.devices){const x=(d.surface&&d.kind!=='retract'?(d.surface.a+d.surface.b)/2:d.x)-camera,y=floor-d.h-(d.surface?.contact||0);
   atScale(c,x,y,d.surface?1:scale,()=>{
   if(d.kind==='retract'){
     // Reveal the rail at its full thickness as the walkable portion extends.
     c.save();c.beginPath();c.rect(x,y-12,100*d.u,48);c.clip();
     object(c,'rail',x+100*d.u-50,y+28,100);c.restore();
    }
    else if(d.kind==='spring'){
     if(this.room===1&&d.h===290)object(c,'rail',x,y+19,76);
     // The compressed pad sits flush with the boots. Keep the base fixed on release.
     const pose=d.u>0?1:d.cool>.64?3:d.cool>.5?2:0;
     c.save();c.translate(x,y);c.scale(1,[.72,.48,.75,.88][pose]);
     object(c,'spring'+pose,0,3,56);c.restore();
    }
    else if(d.kind==='mill')windmill(c,x,y+2,77,this.powered?t*3:0);
    else if(d.kind==='wood'||d.kind==='span')woodDeck(c,d.kind,x,floor-d.surface.h-(d.surface.contact||0),d.surface.b-d.surface.a);
    else if(d.kind==='balance'){drawBalanceParts(c,x,y,d.angle||0,d.surface.b-d.surface.a)}
    else if(d.kind==='wall'){c.save();c.beginPath();c.rect(x-40,y-70,80,71);c.clip();object(c,'wall',x,y+2+68*d.u,80);c.restore()}
    else if(d.kind==='plate'&&this.room===1)object(c,'plate'+Number(!!d.on),x-22,y+2,39);
    else object(c,d.kind+(d.on?'1':'0'),x,y+2,46);
  });
  }
  // The final arena goes straight to the chest after Thornak falls.
  const [x,h]=this.exitPoint;
  atScale(c,x-camera,floor-h,scale,()=>{
   if(this.room!==3)door(c,x-camera,floor-h+3,132,this.open);
  });
  for(const p of this.hazards){
   const xx=p.x-camera,yy=floor-p.h;
   if(p.type==='log')logSprite(c,xx,yy,p.age*7,54);
   else if(p.type==='whip'){const pts=this.vine(p);c.save();c.lineWidth=6;c.strokeStyle='#78603a';c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a-camera,floor-b):c.moveTo(a-camera,floor-b));c.stroke();c.fillStyle='#a5d76d';for(const [a,b] of pts.slice(1)){c.beginPath();c.ellipse(a-camera,floor-b-3,5,2,-.8,0,7);c.fill()}c.restore()}
   else{c.save();c.fillStyle=p.type==='wave'?'#dfbd64':'#99ed87';c.shadowColor='#83d969';c.shadowBlur=10;c.beginPath();c.ellipse(xx,yy,p.type==='wave'?23:8,p.type==='wave'?9:7,0,0,7);c.fill();c.restore()}
  }
 }
 vine(p){const length=p.range*Math.sin(Math.PI*Math.min(1,p.age/.36));return Array.from({length:19},(_,i)=>[p.x+p.sign*length*i/18,p.h-32*Math.sin(i*Math.PI/18)+9*Math.sin(i*.45+p.age*18)])}
 ai(e,dt,t,x,h,hurt,log,allies){
  e.poseTime=Math.max(0,(e.poseTime||0)-dt);e.hit=Math.max(0,(e.hit||0)-dt);e.effectTime=Math.max(0,(e.effectTime||0)-dt);if(e.hp<=0||e.dormant||e.arrival>0)return;
  const ground=e.platform.h,dir=Math.sign(x-e.x)||-1,gap=Math.abs(x-e.x),boss=e.species==='thornak',phase=e.hp/e.maxHp>.7?0:e.hp/e.maxHp>.35?1:2;
  const p=elderBalance[e.species],contact=()=>{if(elderContact(e,x,h))hurt(e.dash>0?p.attack:p.contact,e.species,p.contact>=9?1.25:.9)};
  if(e.freeze>0){e.freeze=Math.max(0,e.freeze-dt);e.guard=false;contact();return}
  if(e.species==='owl'||e.species==='moth')e.hover=24+14*Math.sin(t*2+e.anchor);
  const near=Math.abs(h-ground)<110;
  const heavy=e.species==='stump'||e.species==='elder';
  e.guard=heavy&&!e.cast&&!e.hit&&!e.poseTime&&((t+e.anchor*.013)%(e.species==='elder'?5:7))<(e.species==='elder'?1.25:.65);
  if(e.dash>0){e.dash=Math.max(0,e.dash-dt);e.x+=e.dir*dt*(e.species==='boar'?220:170);if(e.species==='owl')e.hover=Math.max(0,e.hover-20)}
  else moveGuard(e,dt,x,p.speed,{near,stop:boss?125:heavy?48:36,leash:boss?45:heavy?65:Infinity,inset:14,allies});
  e.x=Math.max(e.platform.a+14,Math.min(e.platform.b-14,e.x));
  contact();if(e.dash>0)return;
  if(e.cast>0){e.cast=Math.max(0,e.cast-dt);if(e.cast>0)return;
   e.poseTime=.32;const origin=e.x+e.dir*(boss?63:22),height=ground+(boss?122:50)+(e.hover||0);
   if(e.move==='log'||e.species==='moth'){const ballistic=boss?360:0,flight=boss?1.25-phase*.12:Math.max(.45,Math.hypot(x-origin,h+50-height)/200);
    this.hazards.push({type:boss?'log':'orb',x:origin,h:height,v:(x-origin)/flight,vh:(h+50-height)/flight+ballistic*flight/2,g:ballistic,age:0,damage:boss?17:p.attack})
   }else if(e.move==='whip')this.hazards.push({type:'whip',x:origin,h:ground+83,sign:e.dir,range:220+phase*32,age:0});
   else if(e.move==='slam'){for(const sign of [-1,1])this.hazards.push({type:'wave',x:e.x,h:ground+13,v:sign*205,vh:0,g:0,age:0,platform:e.platform})}
   else if(e.species==='boar'||e.species==='owl')e.dash=.46;
   else if(Math.abs(x-e.x)<68&&h<ground+p.body+18&&h+62>ground)hurt(p.attack,e.species,1.3);
   return;
  }
  if(e.guard||e.hit||e.poseTime||gap>(boss?550:e.species==='moth'?260:e.species==='boar'||e.species==='owl'?150:68)||!boss&&!near)return;
  e.fire-=dt;if(e.fire>0)return;
  const patterns=[['slam','log','whip','log'],['log','whip','slam','log'],['slam','log','log','whip','log','whip']];
  e.pattern=e.pattern||0;e.move=boss?patterns[phase][e.pattern++%patterns[phase].length]:'strike';e.dir=dir;
  e.cast=e.move==='whip'?.48:boss?.78:p.cast;e.fire=boss?(phase===2?.65:1.65-phase*.45):p.interval;
  if(boss)log({slam:'Thornak raises both claws. Jump the shockwave!',log:'Thornak sights a log. Move after release!',whip:'Thornak draws back a vine. Change elevation!'}[e.move],'hurt');
 }
 tickHazards(dt,x,h,hurt,impact){
  this.hazards=this.hazards.filter(p=>{
   p.age+=dt;const old=p.h;
   if(p.type==='whip'){if(p.age>=.36)return false;if(p.age>.06&&p.age<.28&&this.vine(p).some(([a,b])=>Math.abs(x-a)<20&&b>=h&&b<h+89))hurt(14);return true}
   p.x+=p.v*dt;p.h+=p.vh*dt;p.vh-=p.g*dt;
   if(Math.abs(x-p.x)<(p.type==='log'?32:22)&&p.h>h-5&&p.h<h+85){hurt(p.damage??(p.type==='log'?17:p.type==='wave'?12:8));return false}
   if(p.type==='log'&&p.vh<0&&this.platforms.some(s=>p.x>=s.a&&p.x<=s.b&&old>=s.h&&p.h<=s.h)){impact(p);return false}
   return p.age<4&&p.h>=0&&p.x>=0&&p.x<this.width&&(!p.platform||p.x>=p.platform.a&&p.x<=p.platform.b);
  });
 }
}
// Match the visible lesson silhouettes at 95 BP units per wizard.
export const enemySize={stump:105,boar:108,owl:90,moth:88,elder:128,thornak:229};
const idleHeight={stump:175,boar:154,owl:130,moth:115,elder:230,thornak:498};
export function forestAim(e){
 if(e.species==='thornak'&&(e.cast>0||e.poseTime>0))return {slam:93,log:113,whip:98}[e.move];
 return {stump:50,boar:45,owl:43,moth:40,elder:60,thornak:125}[e.species];
}
export function drawForestEnemy(c,e,height){const boss=e.species==='thornak';const pose=e.hp<=0?(boss?4:2):e.cast>0||e.poseTime>0?(boss?{slam:1,log:2,whip:3}[e.move]:1):0;
 c.save();if(boss&&e.hp>0&&e.hp/e.maxHp<.7){c.shadowColor='#a7de72';c.shadowBlur=e.hp/e.maxHp<.35?7:3}c.scale(-1,1);
 const z=height/idleHeight[e.species];
 const dx=pose===1?({stump:15,boar:-22.5,owl:7.5}[e.species]||0)*height/enemySize[e.species]:0;
 animal(c,e.species,pose,dx,(boss?7:6)*z,height);c.restore();
}
export function forestImages(){loadElderArt();return elderFiles.map(file=>{const im=new Image();im.src=new URL('./assets/'+file,import.meta.url);return im})}
