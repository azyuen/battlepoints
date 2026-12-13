import {atScale} from './platform-art.mjs';
import {battleDeck} from './emberfall-art.mjs';
import {PlatformRoute} from './platform-route.mjs';
import {emberImages,emberProp,emberDoor} from './emberfall-art.mjs';

// Coordinates are measured on the village/foundry 640px-wide and shaft 640px-tall artwork.
const rooms=[
 {title:'Ashen Village',file:'ashen-village',w:640,h:213,floor:145,s:2.2,
 ledges:[[155,219,124],[292,371,104],[426,497,123]],decks:[1,2,3],
 moving:[['bridge',236,131,42,-13],['lift',397,145,0,-44]],control:['lever',115,145],spring:[256,145],machine:[143,145],exit:[582,145],
 enemies:[['crawler',0,.23],['drone',1,.65],['striker',2,.5],['crawler',0,.70]],
 hint:'Pull the forge lever beside the market to start the loading platforms.'},
 {title:'Molten Foundry',file:'molten-foundry',w:640,h:214,floor:190,s:2.2,
 ledges:[[0,106,98],[82,205,53],[201,303,134],[242,323,78],[258,371,32],[366,457,94],[438,527,134],[525,598,120],[562,628,77],[541,638,23],[412,499,53]],
 moving:[['lift',182,190,0,-57],['bridge',334,134,45,-40],['lift',552,190,0,-113]],control:['plate',242,134],spring:[187,190],machine:[201,190],exit:[581,77],
 enemies:[['hammer',0,.3],['drone',3,.6],['crawler',0,.55],['striker',7,.55],['drone',8,.55]],
 hint:'Use the spring below the central ledge. Stand on the brass plate to power the press and exit lift.'},
 {title:'Inferno Crucible',file:'inferno-crucible',w:320,h:640,floor:590,s:2.4,
 ledges:[[140,201,527],[0,102,501],[194,314,492],[87,157,475],[226,291,430],[1,115,415],[105,261,387],[165,190,361],[155,315,319],[42,176,292],[217,315,253],[3,173,216],[108,248,171],[3,86,124],[204,318,122],[267,317,72]],
 moving:[['lift',135,590,0,-468]],galleryStop:(590-319)/468,control:['lever',82,590],spring:[105,590],machine:[59,590],exit:[56,124],
 enemies:[['crawler',0,.6],['drone',2,.62],['striker',7,.54],['hammer',9,.27],['drone',12,.6],['striker',14,.57]],
 hint:'Pull the pressure valve and board the piston lift. It pauses at the middle gallery; jump left at the top.'},
 {title:'Heart of the Volcano',file:'heart-of-the-volcano',w:214,h:640,floor:556,s:3.2,
 ledges:[[14,139,45],[126,213,67],[0,87,105],[110,211,160],[1,100,193],[138,212,233],[2,100,273],[120,211,332],[8,84,366],[113,193,399],[22,96,445],[124,190,459]],
 moving:[['lift',106,556,0,-510]],galleryStop:(556-273)/510,spring:[70,556],machine:[181,556],exit:[170,556],
 enemies:[['drone',1,.58],['striker',3,.66],['hammer',5,.5],['drone',8,.5],['crawler',11,.6]],
 hint:'Descend through the cooling galleries. Clear the sentries to face the Forgewarden on the forge dais below.'}
];
export const emberCounts=rooms.map(r=>r.enemies.length);
export const emberBalance={
 crawler:{speed:64,step:12,ms:85,contact:6,reach:46,body:52,cast:.34,interval:1.65,attack:8,armor:1},
 drone:{speed:70,contact:4,reach:42,body:52,cast:.38,interval:1.65,attack:5,armor:1},
 striker:{speed:42,step:13,ms:125,contact:8,reach:49,body:74,cast:.65,interval:2.45,attack:11,armor:.92},
 hammer:{speed:17,step:12,ms:165,contact:13,reach:64,body:105,cast:1.1,interval:3.6,attack:17,armor:.76},
 forgewarden:{speed:12,contact:16,reach:84,body:150,armor:1}
};
export function emberContact(e,x,h){
 const p=emberBalance[e.species],base=e.platform.h+(e.hover||0);
 return !!(p&&e.hp>0&&!e.dormant&&!(e.arrival>0)&&Math.abs(x-e.x)<=p.reach&&h<base+p.body&&h+62>base);
}
export const emberHalls=()=>emberImages(rooms.map(r=>r.file));
export const emberNames={crawler:'Brass Crawler',drone:'Cinder Drone',striker:'Rivet Striker',hammer:'Hammer Golem',forgewarden:'Forgewarden'};
const kinds={crawler:'wraith',drone:'cog',striker:'sentinel',hammer:'sentinel',forgewarden:'bell'};
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
export class EmberStage extends PlatformRoute{
 constructor(room){super(room,rooms[room]);this.entryHeight=room===3?this.platforms[1].h:0}
 get instruction(){
  if(this.room===3)return this.guardianAwake?'Jump the slag waves and leave glowing vents before they erupt.':this.map.hint;
  return this.open?'Enter the open furnace portal.':this.control.on?'Machinery online. Clear the remaining sentries to unlock the furnace portal.':this.map.hint;
 }
 constrain(x){return x}
 spawn(health){
  const slots=this.map.enemies.slice();if(this.room===3)slots.push(['forgewarden',0,.62]);
  return slots.map(([species,i,pos])=>{
   const platform=this.platforms[i],kind=kinds[species],x=platform.a+(platform.b-platform.a)*pos;
   const hp=Math.round(health(kind)*(species==='forgewarden'?1.55:species==='striker'?.78:1));
   return {species,kind,platform,x,anchor:x,hp,maxHp:hp,dormant:kind==='bell',fire:1.5,cast:0,poseTime:0,arrival:.5,hit:0,pattern:0};
  })
 }
 ai(e,dt,t,x,h,hurt,log){
  if(e.hp<=0||e.dormant||e.arrival>0)return;
  e.hit=Math.max(0,(e.hit||0)-dt);e.poseTime=Math.max(0,(e.poseTime||0)-dt);e.effectTime=Math.max(0,(e.effectTime||0)-dt);
  const p=emberBalance[e.species],contact=()=>{if(emberContact(e,x,h))hurt(e.dash>0?p.attack:p.contact,e.species,p.contact>=8?1.25:.9)};
  if(e.freeze>0){e.freeze=Math.max(0,e.freeze-dt);e.guard=false;contact();return}
  const boss=e.kind==='bell',air=e.species==='drone',floor=e.platform.h,dir=Math.sign(x-e.x)||1;
  if(boss)this.guardianAwake=true;
  if(air)e.hover=27+11*Math.sin(t*2+e.anchor);
  const gap=Math.abs(x-e.x),near=Math.abs(h-floor-(e.hover||0))<95;
  const heavy=e.species==='hammer',medium=e.species==='striker';
  e.guard=(heavy||medium)&&!e.cast&&!e.hit&&!e.poseTime&&((t+e.anchor*.013)%(heavy?5:7))<(heavy?1.25:.55);
  if(e.dash>0){
   e.dash=Math.max(0,e.dash-dt);e.x=clamp(e.x+e.dir*dt*205,e.platform.a+10,e.platform.b-10);
  }else if(!e.cast&&!e.hit&&!e.poseTime&&!e.guard&&gap>(boss?125:heavy?48:36)&&near){
   const range=boss?45:heavy?65:Infinity;
   e.x=clamp(clamp(e.x+dir*Math.min(p.speed*dt,gap-(boss?125:heavy?48:36)),e.anchor-range,e.anchor+range),e.platform.a+10,e.platform.b-10);
  }
  if(e.dash>0){contact();return}
  if(e.cast>0){
   e.cast=Math.max(0,e.cast-dt);if(e.cast){contact();return}
   e.poseTime=.4;
   if(e.move==='rivet'||e.move==='slag'){
    const sx=e.x+e.dir*(boss?46:18),sy=floor+(boss?89:35)+(e.hover||0),gravity=boss?270:0;
    const flight=boss?1.15:Math.max(.4,Math.hypot(x-sx,h+33-sy)/235);
    this.hazards.push({type:e.move,x:sx,h:sy,v:(x-sx)/flight,vh:(h+33-sy)/flight+.5*gravity*flight,g:gravity,age:0,damage:boss?15:p.attack});
   }else if(e.move==='eruption'){
    for(const offset of e.hp<.45*e.maxHp?[-82,0,82]:[0]){
     const target=clamp(x+offset,65,this.width-65);
     const ground=Math.max(0,...this.platforms.filter(p=>target>=p.a&&target<=p.b&&p.h<=h+2).map(p=>p.h));
     this.hazards.push({type:'vent',x:target,h:ground,age:0});
    }
   }else if(e.move==='slam'){
    for(const sign of [-1,1])this.hazards.push({type:'wave',x:e.x,h:floor+12,v:sign*190,vh:0,g:0,age:0});
   }else if(e.species==='crawler')e.dash=.45;
   else if(Math.abs(x-e.x)<(heavy?85:67)&&h<floor+p.body+16&&h+62>floor)hurt(p.attack,e.species,1.3);
   contact();return;
  }
  contact();
  if(e.guard||e.hit||e.poseTime||gap>(boss?550:air?260:e.species==='crawler'?125:76)||(!boss&&!near))return;
  e.fire-=dt;if(e.fire>0)return;e.dir=dir;
  e.move=boss?['slam','slag','eruption'][e.pattern++%3]:air?'rivet':'strike';
  e.cast=boss?.82:p.cast;e.fire=boss?(e.hp<.45*e.maxHp?1.05:1.85):p.interval;
  if(boss)log({slam:'The Forgewarden draws back its fist. Jump the slag wave!',slag:'A ladle glows white. Move after the throw!',eruption:'The floor is glowing. Leave the marked vents!'}[e.move],'hurt');
 }
 tickHazards(dt,x,h,hurt,impact){
  this.hazards=this.hazards.filter(p=>{
   p.age+=dt;
   if(p.type==='vent'){
    if(p.age>.85&&p.age<1.28&&!p.hit&&Math.abs(p.x-x)<24&&h+65>p.h&&h<p.h+72){p.hit=true;hurt(15)}
    return p.age<1.35;
   }
   const old=p.h;p.x+=p.v*dt;p.h+=p.vh*dt;p.vh-=p.g*dt;
   if(Math.abs(p.x-x)<23&&p.h>=h-3&&p.h<h+80){hurt(p.damage??(p.type==='rivet'?7:p.type==='slag'?15:12));return false}
   if(p.type==='slag'&&p.vh<0&&this.platforms.some(q=>p.x>=q.a&&p.x<=q.b&&old>=q.h&&p.h<=q.h)){impact(p);return false}
   return p.age<4&&p.h>=0&&p.x>=0&&p.x<=this.width;
  })
 }
 draw(c,camera,floor,t,scale=1){
  const r=this.map,d=this.control,on=!d||d.on,s=r.s;
  const [mx,my]=r.machine,x=mx*s-camera,y=floor-(r.floor-my)*s;
  for(const i of r.decks||[]){const p=this.platforms[i];battleDeck(c,'belt',p,camera,floor,32)}
  const sets=[['gear','gearOn'],['press','strike'],['dial','pressure'],['furnace','litFurnace']];
  atScale(c,x,y,scale,()=>{
   emberProp(c,sets[this.room][on?1:0],x,y,56);
   if(this.room===1)emberProp(c,on&&Math.sin(t*2)>.3?'pour':'ladle',x+45,y-9,24);
   if(on&&this.room===2)emberProp(c,'steam',x,y-29-(t*14)%23,16);
  });
  if(d)atScale(c,d.x-camera,floor-d.h,scale,()=>{
   emberProp(c,d.kind+(on?'On':''),d.x-camera,floor-d.h+2,38);
  });
  const spring=this.spring;atScale(c,spring.x-camera,floor-spring.h,scale,()=>{
   emberProp(c,spring.delay>0?'compressed':spring.cool>.4?'extended':'spring',spring.x-camera,floor-spring.h+5,42,spring.delay>0?9:spring.cool>.4?32:15);
  });
  for(const lift of this.carriers){const p=lift.body;battleDeck(c,lift.key,p,camera,floor,40)}
  atScale(c,r.exit[0]*s-camera,floor-(r.floor-r.exit[1])*s,scale,()=>{
   if(this.room<3)emberDoor(c,r.exit[0]*s-camera,floor-(r.floor-r.exit[1])*s,this.open);
  });
  for(const p of this.hazards){
   const xx=p.x-camera,yy=floor-p.h;
   if(p.type==='vent'){
    if(p.age>.85)emberProp(c,'flame',xx,yy,55,74);
    else{c.save();c.strokeStyle='#fff19a';c.lineWidth=2;c.beginPath();c.ellipse(xx,yy-2,23,5,0,0,7);c.stroke();c.restore();emberProp(c,'splash',xx,yy,24+12*p.age)}
   }else if(p.type==='wave')emberProp(c,'splash',xx,yy+10,49,27);
   else{c.save();c.translate(xx,yy);c.rotate(p.age*5);emberProp(c,'ingot',0,6,p.type==='slag'?31:17);c.restore()}
  }
 }
}
