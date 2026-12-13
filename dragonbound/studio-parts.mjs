import {standingOn} from './platform-physics.mjs';
import {drawDeck} from './platform-art.mjs'
const ember='emberfall-traversal', crystal='crystaldeep-platforms', wood='elderwood-mechanisms',sand='dunewatch-platforms'
export const decks={
 'Timber':[wood,[24,290,314,107]],'Vine bridge':[wood,[43,64,395,163]],
 'Iron lift':[ember,[964,57,171,119]],'Roller belt':[ember,[31,738,221,98]],
 'Crystal deck':[crystal,[28,322,242,99]],'Mine cart':[crystal,[1160,709,193,154]],
 'Sand ferry':[sand,[34,60,323,142]],'Gold bridge':[sand,[1385,62,286,118]],
 'Sky step':['stormreach-mechanisms',[405,22,218,145]],'Sky bridge':['stormreach-mechanisms',[18,13,369,159]],
 'Sky lift':['stormreach-mechanisms',[1352,51,177,113]],
 'Crystal step':[crystal,[318,77,163,140]],'Crystal ledge':[crystal,[15,70,272,152]],
 'Crystal lift':[crystal,[491,328,222,84]],'Crystal bridge':[crystal,[1080,78,284,136]],
 'Forge deck':[ember,[37,84,184,88]],'Forge bridge':[ember,[264,81,191,94]],
 'Sand lift':[sand,[661,322,255,90]],'Star bridge':['voidlands-machinery',[1525,421,314,125]],
 'Star deck':['voidlands-machinery',[1106,431,187,104]],
 'Star lift':['voidlands-machinery',[912,444,147,76]]
}
export const parts={
 Spring:{Forge:[ember,[265,259,173,102],[712,233,173,129]],Crystal:[crystal,[522,540,156,92],[1204,505,125,156]],Forest:[wood,[28,515,176,104],[578,470,145,166]]},
 Lever:{Forge:[ember,[1203,724,148,114],[1596,724,151,114]],Crystal:[crystal,[44,918,156,155],[271,916,157,157]],Forest:[wood,[39,678,172,173],[248,676,175,171]]},
 Plate:{Forge:[ember,[805,765,155,69],[995,756,158,73]],Crystal:[crystal,[53,754,159,90],[269,754,161,90]],Forest:[wood,[747,526,157,99],[926,526,155,101]]},
 Portal:{Forge:['emberfall-portal',[1742,155,391,378]],Crystal:['crystaldeep-portal',[1152,47,384,404]]}
}
export const paths=['Still','Horizontal','Vertical','Diagonal']
const images=new Map()
export async function prepare(){
 await Promise.all([...Object.values(decks),...Object.values(parts).flatMap(Object.values)].map(async ([key])=>{
  if(!images.has(key)){
   const img=new Image();images.set(key,img);img.src=new URL('./assets/'+key+'.webp',import.meta.url)
   await img.decode()
  }
 }))
}
export function drawPart(c,entry,x,y,width,on=false){
 const [key,off,active]=entry,r=on&&active||off,h=width*r[3]/r[2]
 c.drawImage(images.get(key),...r,x-width/2,y-h,width,h)
}
export function deck(c,p,x,y){
 const [key,r]=decks[p.skin]
 drawDeck(c,images.get(key),r,x,y,p.b-p.a,p.skin==='Mine cart'?90:40,3)
}
export const objectWidth=name=>name==='Portal'?78:name==='Plate'?54:42
export function contains(a,x,y,scale){
 const w=objectWidth(a.name)*scale,r=parts[a.name][a.skin][1]
 return Math.abs(x-a.x)<=w/2&&y<=a.y+3&&y>=a.y+3-w*r[3]/r[2]
}
export function machines(c,items,camera,floor,scale=1){
 for(const d of items)drawPart(c,parts[d.name][d.skin],d.x-camera,floor-d.h+3,objectWidth(d.name)*scale,d.on||d.cool>0)
}
export function use(items,x,h){
 const d=items.find(a=>a.name==='Lever'&&Math.abs(a.x-x)<48&&Math.abs(a.h-h)<36)
 if(!d)return false
 d.on=!d.on
 return true
}
export function advance(items,platforms,enemies,dt,x,h,grounded){
 let launch=0,portal=null,carryX=0,carryH=0
 for(const d of items){
  d.cool=Math.max(0,(d.cool||0)-dt)
  if(!grounded||Math.abs(d.x-x)>24||Math.abs(d.h-h)>13)continue
  if(d.name==='Plate')d.on=true
  if(d.name==='Spring'&&!d.cool){launch=d.power;d.cool=.45}
  if(d.name==='Portal'&&!d.cool){
   const dest=items.find(q=>q.id===d.target&&q.name==='Portal')
   if(dest){portal=dest;d.cool=dest.cool=1}
  }
 }
 for(const p of platforms){
  if(!p.custom||!p.path||p.path==='Still')continue
  if(p.trigger&&!items.some(d=>d.id===p.trigger&&d.on))continue
  p.elapsed+=dt
  const u=(1-Math.cos(Math.PI*2*p.elapsed/p.period))/2
  const dx=p.originX+p.dx*u-p.a,dh=p.originH-p.dy*u-p.h
  if(grounded&&standingOn(p,x,h)){carryX=dx;carryH=dh}
  for(const e of enemies)if(e.platform===p){
   e.x+=dx;e.anchor+=dx
   if(e.patrol){e.patrol.left+=dx;e.patrol.right+=dx}
  }
  p.a+=dx;p.b+=dx;p.h+=dh
 }
 return {launch,portal,carryX,carryH}
}
