// Fixed 6 x 6 atlas, 256px cells; all frames share a bottom anchor.
const image=typeof Image==='undefined'?null:new Image();if(image)image.src=new URL('./assets/frostveil-mechanisms.webp',import.meta.url).href;
export const frostMechanismsReady=new Promise(resolve=>{if(!image||image.complete)resolve();else{image.addEventListener('load',resolve,{once:true});image.addEventListener('error',resolve,{once:true});setTimeout(resolve,2500)}});
function sprite(c,i,x,y,size){c.drawImage(image,i%6*256,Math.floor(i/6)*256,256,256,x-size/2,y-size*240/256,size,size)}
export function frostMechanism(c,key,x,y,hit,t){
 if(!image?.naturalWidth)return false;
 const phase=hit<.15?0:hit<.75?1:2;
 if(key==='portal'||key==='gate'){const size=key==='portal'?118:96;sprite(c,[1,2,3][phase],x,y,size);if(hit>.08){c.save();c.translate(x,y);c.scale(size/118,size/118);c.beginPath();c.moveTo(-24,-5);c.lineTo(-24,-57);c.quadraticCurveTo(-24,-83,0,-83);c.quadraticCurveTo(24,-83,24,-57);c.lineTo(24,-5);c.closePath();c.clip();const g=c.createRadialGradient(0,-42,3,0,-42,55);g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#b9f6ff');g.addColorStop(1,'#428ac9');c.globalAlpha=Math.min(1,hit*2);c.fillStyle=g;c.fillRect(-25,-85,50,81);for(let i=0;i<12;i++){c.fillStyle='#ffffffaa';c.beginPath();c.arc(Math.sin(i*2.4+t)*20,-8-((i*13+t*17)%72),1.2,0,Math.PI*2);c.fill();}c.restore();}return true}
 if(key==='lock'||key==='gear'){sprite(c,30,x,y,65);c.fillStyle='#625b51';c.fillRect(x-44,y-5,30,5);c.fillStyle=hit>.85?'#75d5a3':'#bca071';c.fillRect(x-42,y-9+4*Math.max(0,(hit-.8)*5),26,5);c.save();c.translate(x,y-35);c.rotate(hit*Math.PI*4+Math.sin(t*9)*.025);sprite(c,4,0,46*240/256-23,46);c.restore();return true}
 if(key==='bridge'){sprite(c,phase===0?7:8,x,y,48);return true}
 if(key==='lift'){sprite(c,[9,10,11][phase],x,y,54);return true}
 if(key==='ice'){sprite(c,19+Math.min(4,Math.floor(hit*5)),x,y,58);return true}
 if(key==='seal'){sprite(c,16+phase,x,y,60);return true}
 return false;
}
