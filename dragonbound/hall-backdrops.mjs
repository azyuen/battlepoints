// Painted Chronosia backgrounds: keep puzzle and enemy art separate from scenery.
const spec={
 tower:{prefix:'tower',stride:67,floors:[527,520,536],offsets:[0,.48,1,0,.5,1,.46,.88]},
 observatory:{prefix:'tide',stride:49,floors:[520,528,540],offsets:[.79,.9,1,0,.5,1,.94,.45]}
};
const images={},active={};
const waiting=[];
if(typeof Image!=='undefined')for(const [id,s] of Object.entries(spec)){
 images[id]=[1,2,3].map(i=>{
  const im=new Image();
  waiting.push(new Promise(resolve=>{im.onload=resolve;im.onerror=resolve}));
  im.src=new URL('./assets/'+s.prefix+'-hall-'+i+'.webp',import.meta.url).href;
  return im;
 });
}
export const backdropsReady=Promise.all(waiting);
export function paintedHallActive(id){return !!active[id]}
export function hallFrame(id,pan,w=2048,h=683){
 const s=spec[id];if(!s)return null;
 const step=Math.max(0,Math.min(7,Math.round(pan/s.stride)));
 const index=step<3?0:step<6?1:2;
 // Lower the painted floor edge four world pixels without moving the gameplay
 // anchors. Keep the original horizontal crop so doors remain on the wall bays.
 const floor=s.floors[index]*h/683,scale=119/floor,sw=Math.min(w,256/scale);
 const floorY=123,verticalScale=floorY/floor;
 return {step,index,sx:Math.max(0,w-sw)*s.offsets[step],sw,sh:144/verticalScale,height:144,floorY};
}
export function drawPaintedHall(c,id,pan){
 active[id]=false;
 const plan=hallFrame(id,pan);
 if(!plan)return false;
 const im=images[id]?.[plan.index];
 if(!im?.complete||!im.naturalWidth||!im.naturalHeight)return false;
 const f=hallFrame(id,pan,im.naturalWidth,im.naturalHeight);
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(im,f.sx,0,f.sw,f.sh,0,0,256,f.height);
 c.restore();active[id]=true;
 // Preserve the tower's moving bridge puzzle instead of painting a permanent crossing.
 if(id==='tower'&&f.step===1){
  c.save();const g=c.createLinearGradient(0,112,0,144);
  g.addColorStop(0,'#142538');g.addColorStop(1,'#081421');
  c.fillStyle=g;c.fillRect(99,112,66,32);
  c.fillStyle='#4b6a83';c.fillRect(97,112,2,32);c.fillRect(165,112,2,32);
  c.restore();
 }
 return true;
}
