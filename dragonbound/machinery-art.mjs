const images={};
const ready=[];
if(typeof Image!=='undefined')for(const id of ['tower','tide']){
 const im=images[id]=new Image();ready.push(new Promise(r=>{im.onload=r;im.onerror=r}));im.src=new URL('./assets/'+id+'-machinery.webp',import.meta.url).href;
}
export const machineryReady=Promise.all(ready);
const crops={
 tower:{gate:[[0,0,550,483]],bridge:[[550,70,1045,255],[550,280,1045,465]],lift:[[1040,0,1536,488]],ice:[[0,500,390,960]],seal:[[390,485,1035,970]],gear:[[1035,510,1205,705]],lock:[[1035,710,1205,885]]},
 tide:{arm:[[0,0,207,278],[207,0,413,278],[413,0,623,278]],iris:[[623,0,925,282],[925,0,1225,282],[1225,0,1536,282]],wheel:[[0,285,210,495],[210,285,423,495],[423,285,635,495]],platform:[[640,370,755,455]],lift:[[0,500,250,780],[250,500,500,780],[500,500,760,780]],pearl:[[780,500,1010,780],[1010,500,1250,780],[1250,500,1536,780]]}
};
export function prop(c,id,key,x,y,w,h,u=0,alpha=1){
 const im=images[id],frames=crops[id]?.[key];if(!im?.complete||!im.naturalWidth||!frames)return false;
 const [l,t,r,b]=frames[Math.min(frames.length-1,Math.floor(Math.max(0,Math.min(1,u))*frames.length))];
 c.save();c.globalAlpha*=alpha;c.imageSmoothingEnabled=true;c.drawImage(im,l,t,r-l,b-t,x-w/2,y-h,w,h);c.restore();return true;
}
export function towerProp(c,step,hit,t){
 const im=images.tower;if(!im?.complete||!im.naturalWidth)return false;
 if(step===0){ // Slide the painted gate out of its clipped doorway.
  c.save();c.beginPath();c.rect(130,20,82,99);c.clip();
  const shift=hit*37;prop(c,'tower','gate',171-shift,119,82,96,0,1-hit*.35);
c.restore();
  return true;
 }
 if(step===1){for(let i=0;i<3;i++){const k=Math.max(0,Math.min(1,(hit-i*.13)/.74));prop(c,'tower','bridge',110+i*22,142-23*k,23,13,k);}return true;}
 if(step===3){prop(c,'tower','lift',177,119-35*hit,77,100);return true;}
 if(step===4){prop(c,'tower','ice',174,119-12*hit,55,67,0,1-hit);return true;}
 if(step===6){prop(c,'tower','seal',177,119,83,85,0,1-hit);return true;}
 return false;
}
