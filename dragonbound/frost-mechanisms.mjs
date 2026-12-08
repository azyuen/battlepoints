// Fixed 6 x 6 atlas, 256px cells; all frames share a bottom anchor.
const image=typeof Image==='undefined'?null:new Image();if(image)image.src=new URL('./assets/frostveil-mechanisms.webp',import.meta.url).href;
export const frostMechanismsReady=new Promise(resolve=>{if(!image||image.complete)resolve();else{image.addEventListener('load',resolve,{once:true});image.addEventListener('error',resolve,{once:true});setTimeout(resolve,2500)}});
function sprite(c,i,x,y,size){c.drawImage(image,i%6*256,Math.floor(i/6)*256,256,256,x-size/2,y-size*240/256,size,size)}
export function frostMechanism(c,key,x,y,hit,t){
 if(!image?.naturalWidth)return false;
 const phase=hit<.15?0:hit<.75?1:2;
 if(key==='portal'||key==='gate'){sprite(c,[1,2,3][phase],x,y,76);return true}
 if(key==='lock'||key==='gear'){sprite(c,30,x,y,65);c.save();c.translate(x,y-35);c.rotate(hit*Math.PI*4);sprite(c,4,0,22,46);c.restore();return true}
 if(key==='bridge'){sprite(c,phase===0?7:8,x,y,48);return true}
 if(key==='lift'){sprite(c,[9,10,11][phase],x,y,54);return true}
 if(key==='ice'){sprite(c,19+Math.min(4,Math.floor(hit*5)),x,y,58);return true}
 if(key==='seal'){sprite(c,16+phase,x,y,60);return true}
 return false;
}
