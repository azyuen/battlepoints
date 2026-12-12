import {lessonBoss} from './boss-animation.mjs';
import {movement} from './enemy-movement.mjs';
import {prop,portal,ring,drawCrystalEnemy} from './crystaldeep-art.mjs';
import {segment} from './frost-mechanisms.mjs';

// Lesson units. The idle visible height excludes the top and bottom alpha gutters.
const sizes={bat:35,warden:50,prism:40,prowler:43,colossus:91};
export const crystalCreature=key=>Object.hasOwn(sizes,key);
export const crystalExit=(key,final)=>key==='seal'||key==='floodgate'||(key==='colossus'&&final);

// Avoid standing in the painted gap in the vault. Only the split gallery
// deliberately spans the gap, from the left bank to the right bank.
export function crystalCamera(id,step){
 if(id==='amethyst-vault')return [0,.75,2,2.88,6.25,6.6,7][step]??0;
 if(id==='obsidian-abyss'&&step===6)return 5.42;
 return Math.max(0,step);
}

// The far bank sits three units below the entry shelf in the Vault.
export function crystalFloor(id,step,floor){
 return floor+(id==='amethyst-vault'&&step>=4?3:0);
}

function shade(c,x,y,r){
 c.save();c.fillStyle='#0e052a80';c.beginPath();
 c.ellipse(x,y,r,r*.16,0,0,Math.PI*2);c.fill();c.restore();
}
function spin(c,x,y,w,angle){
 c.save();c.translate(x,y);c.rotate(angle);prop(c,'cog',0,w/2,w,w);c.restore();
}
function glow(c,x,y,w,u){
 if(!u)return;
 c.save();c.globalAlpha*=u;prop(c,'aura',x,y+w*.42,w);c.restore();
}
function arch(c,y,p){
 shade(c,205,y,31);
 c.save();c.translate(205,y+1);c.scale(.71,.71);portal(c,0,0,p);c.restore();
}
function combat(c,key,y,spell,time,battle){
 const boss=key==='colossus',throwing=battle.cycle===1;
 const fall=!boss||battle.final,down=spell>4&&fall;
 const attack=spell>1.25&&spell<3.45;
 const hover=key==='bat'?19+2*Math.sin(time*4):key==='prism'?6+Math.sin(time*3):0;
 const x=key==='prowler'?174:183;
 const bottom=y-hover;
 c.save();
 if(fall)c.globalAlpha*=1-segment(spell,3.65,5.4);
 shade(c,x,y,{warden:26,bat:17,prism:14,prowler:29,colossus:40}[key]);
 const offset=attack?({prowler:-5,prism:4,warden:1,bat:3}[key]||0):0;
 c.translate(x+offset,bottom+(key==='prowler'?1.45:key==='bat'? .8:1));
 const cue=boss&&lessonBoss(c,'crystaldeep',time,sizes[key],spell,throwing?'throw':'quake',1.25);
 if(!cue&&(down||attack||!movement(c,'crystaldeep',key,time,sizes[key]))) drawCrystalEnemy(c,{species:key,kind:boss?'bell':key,hp:down?0:1,cast:attack?1:0,move:throwing?'throw':'slam'},sizes[key]);
 c.restore();
 if(boss&&attack){
  const u=segment(spell,1.65,3.45);
  c.save();c.globalAlpha*=1-segment(u,.8,1);
  if(throwing)prop(c,'shard',145-74*u,y-43-21*Math.sin(Math.PI*u)+24*u,14);
  else if(u>.3)ring(c,x-110*(u-.3),y+2,u,16+44*u);
  c.restore();
 }
 if(boss&&battle.final&&spell>5){
  c.save();c.globalAlpha*=segment(spell,5,5.6);
  arch(c,y,segment(spell,5.32,6.2));c.restore();
 }
 const h={warden:23,bat:18,prowler:19,prism:24,colossus:attack?(throwing?46:49):45}[key];
 return [x+(boss&&attack&&throwing?-9:0),bottom-h];
}

// The face and brass bezel are a single sprite. Rotate only the inner dial.
function gauge(c,x,y,p){
 const w=32,cy=y-19;
 prop(c,'gauge',x,y+.5,w);
 c.save();c.translate(x,cy);c.beginPath();c.arc(0,0,8.65,0,Math.PI*2);c.clip();
 c.rotate(-1.48*(1-p));prop(c,'gauge',0,19.5,w);c.restore();
 return [x,cy];
}
function pipe(c,a,b,y,p){
 const x=(a+b)/2,w=b-a;
 prop(c,'pipe',x,y+5,w,10);
 c.save();c.beginPath();c.rect(a,y-5,w*p,10);c.clip();
 prop(c,'flow',x,y+5,w,10);c.restore();
}
function tank(c,x,y,fill){
 shade(c,x,y,16);prop(c,'tank',x,y+.5,32);
 // The fluid rises inside the brass bands and stops short of the upper cap.
 c.save();c.beginPath();c.rect(x-7,y-6-27*fill,14,27*fill);c.clip();
 c.translate(x,y-20);c.rotate(Math.PI/2);
 prop(c,'flow',0,8,47,16);c.restore();
}
function bench(c,key,y,p){
 const u=segment(p,.09,.96);
 if(key==='gauge'||key==='conveyor'){
  const belt=key==='conveyor',pitch=belt?34:32;
  for(let i=0;i<(belt?3:2);i++){
   const x=177+i*pitch;
   prop(c,'deck',x,y+.5,pitch+1);
   for(const side of [-1,1])spin(c,x+side*10,y-5,8,u*Math.PI*(belt?8:2));
  }
  prop(c,'ore',173+(belt?99:39)*u,y-12,14);
  return gauge(c,142,y,segment(p,0,.35));
 }
 // The cable pays out from the reel to the rear hitch. The rails continue
 // beyond the crop so neither the cargo nor the wheels stop at the edge.
 const drum=key==='drum',x=195+87*(drum?u:segment(p,.28,.98));
 for(const h of [0,3]){
  c.fillStyle=h?'#b89774':'#47324a';c.fillRect(173,y-h,84,1.5);
 }
 if(drum){
  prop(c,'drum',148,y+.5,45);spin(c,166,y-20,12,6*Math.PI*u);
  c.strokeStyle='#d6aa81';c.lineWidth=1.2;c.beginPath();c.moveTo(167,y-16);c.lineTo(x-15,y-9);c.stroke();
 }else gauge(c,148,y,segment(p,0,.32));
 shade(c,x,y,18);
 if(!drum){
  const load=segment(p,.03,.27);
  c.save();c.globalAlpha=load;prop(c,'ore',x,y-22-16*(1-load),14);c.restore();
 }
 prop(c,'cart',x,y+.5,38);
 for(const side of [-1,1])spin(c,x+side*7.7,y-4.1,7,7*Math.PI*u);
 return drum?[148,y-20]:[148,y-19];
}

function press(c,key,y,p){
 const cutter=key==='piston',hot=key==='engine';
 const x=207,travel=segment(p,.1,.46)-segment(p,.58,.95);
 const impact=segment(p,.38,.48)-segment(p,.55,.78);
 // The inlay press is sited over the split gallery. Seat its controls
 // on a completed span between the two painted banks.
 if(key==='forge')prop(c,'bridge',144,y+16,81,23);
 const control=hot?'engine':'forge';
 pipe(c,156,186,y-8,segment(p,0,.2));
 if(cutter)gauge(c,145,y,segment(p,0,.35));
 else prop(c,control,145,y+.5,35);
 if(key==='forge')y+=3; // Press feet rest on the lower bank.
 shade(c,x,y,34);
 for(const side of [-1,1])prop(c,'pillar',x+side*24,y+.5,10,55);
 prop(c,'deck',x,y+.5,61,14);
 prop(c,'lift',x,y-51,65,13);
 // A ten-unit clearance closes before the material starts compressing.
 const stroke=(cutter?16:22)*travel;
 const compression=Math.max(0,(cutter?16:22)*segment(p,.1,.46)-10);
 prop(c,'ore',x,y-11,16,19-compression);
 prop(c,'piston',x,y-40+stroke,16,15+stroke);
 if(impact){
  c.save();c.globalAlpha=impact;prop(c,'sparks',x,y-8,35);c.restore();
 }
 return [145,y-(cutter?19:hot?20:15)];
}

function crossing(c,key,y,p){
 const split=key==='bridge',u=segment(p,.08,.96);
 const x=split?125:144;
 pipe(c,x+4,split?147:185,y-6,u);
 if(split){
  // Slide two full-size halves out from the banks, leaving the centre
  // unobstructed until the two gold end plates meet.
  for(const side of [-1,1]){
   c.save();c.beginPath();c.rect(side<0?141:177,y-4,36,29);c.clip();
   prop(c,'bridge',177+side*(18+33*(1-u)),y+11,37);
   c.restore();
  }
 }else{
  for(const side of [-1,1]){
   const px=204+side*18,h=side<0?0:19*(1-u);
   prop(c,'pillar',px,y+.5,12,19+h);
   prop(c,'deck',px,y-9-h,37);
  }
 }
 prop(c,'beacon',x,y+.5,24);glow(c,x,y-14,21,segment(p,0,.18));
 spin(c,x+14,y-6,12,u*Math.PI*2);
 return [x,y-14];
}
function waterworks(c,key,y,p){
 const filling=segment(p,.22,.97);
 const source={tank:'gauge',reservoir:'pump',pump:'pump',valve:'valve',manifold:'manifold',bypass:'engine'}[key];
 const x=145,flow=segment(p,0,.48);
 pipe(c,155,211,y-12,flow);
 if(source==='gauge')gauge(c,x,y,segment(p,0,.42));
 else prop(c,source,x,y+.5,37);
 if(key==='pump'||key==='valve'||key==='bypass'){
  spin(c,168,y-12,15,flow*Math.PI*(key==='valve'?-1:3));
 }
 if(key==='bypass'){
  prop(c,'pump',186,y+.5,30);
  glow(c,185,y-12,15,segment(p,.3,.6));
 }
 if(key==='manifold'){
  prop(c,'engine',186,y+.5,32);
  glow(c,186,y-15,20,segment(p,.28,.62));
 }
 const drain=key==='bypass';
 tank(c,222,y,drain ? .94-.78*filling : .12+.8*filling);
 if(key==='valve'){
  prop(c,'outlet',186,y-5,20,13);
  c.save();c.globalAlpha=segment(p,.1,.3)-segment(p,.7,.95);
  prop(c,'water',186,y,14);c.restore();
 }
 return [x,y-({pump:16,manifold:20,valve:14,engine:20,gauge:19}[source])];
}

function gate(c,key,y,p,walk){
 const flood=key==='floodgate',seal=key==='seal';
 const x=140;
 // Sink the actuator into the sill before the wizard steps through.
 c.save();c.beginPath();c.rect(0,y-60,256,60);c.clip();
 c.translate(0,segment(walk,0,.28)*44);
 pipe(c,150,190,y-6,segment(p,.02,.49));
 prop(c,flood?'manifold':'beacon',x,y+.5,flood?34:26);
 spin(c,162,y-7,13,segment(p,.05,.65)*Math.PI*2);
 c.restore();
 if(seal||flood)arch(c,y,segment(p,flood ? .58 : .34,1));
 if(!seal){
  const width=flood?47:43,rise=segment(p,.23,flood?.65:.95);
  c.save();c.beginPath();c.rect(173,y-55,66,55);c.clip();
  prop(c,'gate',205,y+1+width*rise,width);c.restore();
  if(!flood){
   for(const sign of [-1,1])prop(c,'pillar',205+sign*24,y+.5,10,41);
   prop(c,'lift',205,y-38,62,12);
  }
 }
 return [x,y-(flood?19:15)];
}

export function crystalScene(c,key,y,spell,p,time,battle,walk){
 if(crystalCreature(key))return combat(c,key,y,spell,time,battle);
 if(['conveyor','gauge','drum','cart'].includes(key))return bench(c,key,y,p);
 if(['piston','forge','engine'].includes(key))return press(c,key,y,p);
 if(key==='bridge'||key==='deck')return crossing(c,key,y,p);
 if(['gate','seal','floodgate'].includes(key))return gate(c,key,y,p,walk);
 if(key==='beacon'||key==='relay'){
  pipe(c,159,216,y-7,segment(p,.08,.68));
  prop(c,'beacon',146,y+.5,34);prop(c,'ore',217,y+.5,32);
  glow(c,146,y-20,32,segment(p,0,.28));
  glow(c,217,y-20,46,segment(p,.58,.95));
  return [146,y-20];
 }
 return waterworks(c,key,y,p);
}
