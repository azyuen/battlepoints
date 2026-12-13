import {standingOn} from './platform-physics.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export class PlatformRoute{
 constructor(room,r){
  this.room=room;this.map=r;this.title=r.title;this.width=r.w*r.s;this.height=r.h*r.s;this.floor=r.floor*r.s;
  this.platforms=[{a:0,b:this.width,h:0},...r.ledges.map(([a,b,y])=>({a:a*r.s,b:b*r.s,h:(r.floor-y)*r.s}))];
  this.control=r.control&&{kind:r.control[0],x:r.control[1]*r.s,h:(r.floor-r.control[2])*r.s,on:false};
  this.carriers=r.moving.map(([key,x,y,dx,dy])=>{
   const width=r.galleryStop!==undefined?62:key==='bridge'?122:86,body={a:x*r.s-width/2,b:x*r.s+width/2,h:(r.floor-y)*r.s};
   this.platforms.push(body);return {key,x:x*r.s,h:body.h,dx:dx*r.s,dh:-dy*r.s,width,body}
  });
  this.spring={x:r.spring[0]*r.s,h:(r.floor-r.spring[1])*r.s,delay:0,cool:0};
  this.time=0;this.gate=0;this.open=0;this.hazards=[];
 }
 leverAt(x,h){const d=this.control;return d?.kind==='lever'&&!d.on&&Math.abs(x-d.x)<48&&Math.abs(h-d.h)<32?d:null}
 advance(dt,t,x,h,grounded,clear){
  let carryX=0,carryH=0,launch=false;const d=this.control;
  if(d?.kind==='plate'&&grounded&&Math.abs(x-d.x)<38&&Math.abs(h-d.h)<12)d.on=true;
  if(!d||d.on){this.time+=dt;this.gate=Math.min(1,this.gate+dt)}
  for(const lift of this.carriers){
   const p=lift.body,oldX=(p.a+p.b)/2,oldH=p.h,riding=grounded&&standingOn(p,x,h);
   let u=clamp(((1-Math.cos(this.time*(this.map.galleryStop!==undefined?.28:.75)))/2-.10)/.8,0,1);
   if(this.map.galleryStop!==undefined){const gallery=this.map.galleryStop;u=u<.46?u*gallery/.46:u>.64?gallery+(u-.64)*(1-gallery)/.36:gallery}
   const cx=lift.x+lift.dx*u;p.a=cx-lift.width/2;p.b=cx+lift.width/2;p.h=lift.h+lift.dh*u;if(riding){carryX+=cx-oldX;carryH+=p.h-oldH}
  }
  const s=this.spring;s.cool=Math.max(0,s.cool-dt);
  if(!s.cool&&grounded&&Math.abs(x-s.x)<21&&Math.abs(h-s.h)<10){s.delay=.12;s.cool=.9}
  if(s.delay>0){s.delay-=dt;if(s.delay<=0&&grounded&&Math.abs(h-s.h)<10&&Math.abs(x-s.x)<35)launch=true}
  if(clear&&(!d||d.on))this.open=Math.min(1,this.open+dt);
  return {carryX,carryH,launch}
 }
 atExit(x,h){const r=this.map;return this.open===1&&Math.abs(x-r.exit[0]*r.s)<38&&Math.abs(h-(r.floor-r.exit[1])*r.s)<27}
}
