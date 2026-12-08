// Fixed 6 x 6 atlas, 256px cells; all frames share a bottom anchor.
const image=typeof Image==='undefined'?null:new Image();if(image)image.src=new URL('./assets/frostveil-mechanisms.webp',import.meta.url).href;
export const frostMechanismsReady=new Promise(resolve=>{if(!image||image.complete)resolve();else{image.addEventListener('load',resolve,{once:true});image.addEventListener('error',resolve,{once:true});setTimeout(resolve,2500)}});
function sprite(c,i,x,y,size){c.drawImage(image,i%6*256,Math.floor(i/6)*256,256,256,x-size/2,y-size*240/256,size,size)}
function reservoir(c,x,y,hit,t){
 c.save();c.translate(x,y);c.strokeStyle='#695b49';c.lineWidth=5;c.beginPath();c.moveTo(-28,-8);c.lineTo(-28,-42);c.lineTo(-12,-42);c.moveTo(12,-20);c.lineTo(28,-20);c.lineTo(28,-5);c.stroke();
 c.fillStyle='#8c7758';c.fillRect(-15,-53,30,5);c.fillRect(-15,-5,30,5);c.fillStyle='#183b4b';c.fillRect(-12,-48,24,43);c.save();c.beginPath();c.rect(-11,-47,22,41);c.clip();const level=8+33*hit;c.fillStyle='#65c7dd';c.fillRect(-11,-6-level,22,level);for(let i=0;i<6;i++){c.fillStyle='#d4faff';c.beginPath();c.arc(-8+i*3,-7-((t*8+i*7)%level),1,0,Math.PI*2);c.fill()}c.restore();c.strokeStyle='#b5c8c5';c.lineWidth=1.5;c.strokeRect(-12,-48,24,43);c.fillStyle='#e5d9b9';c.beginPath();c.arc(27,-43,10,0,Math.PI*2);c.fill();c.strokeStyle='#695b49';c.stroke();const a=-2.5+hit*2.5;c.beginPath();c.moveTo(27,-43);c.lineTo(27+7*Math.cos(a),-43+7*Math.sin(a));c.stroke();c.restore();
}
function lever(c,x,y,hit){c.save();c.translate(x,y);c.fillStyle='#746451';c.fillRect(-12,-6,24,6);c.strokeStyle='#a68b63';c.lineWidth=4;c.beginPath();c.moveTo(0,-6);const a=-.65+1.3*hit;c.lineTo(Math.sin(a)*22,-6-Math.cos(a)*22);c.stroke();c.fillStyle='#b87643';c.beginPath();c.arc(Math.sin(a)*22,-6-Math.cos(a)*22,4,0,Math.PI*2);c.fill();c.restore()}
export function frostMechanism(c,key,x,y,hit,t){
 if(!image?.naturalWidth)return false;
 const phase=hit<.15?0:hit<.75?1:2;
 if(key==='portal'||key==='gate'){const size=key==='portal'?118:96;sprite(c,[1,2,3][phase],x,y,size);if(hit>.08){c.save();c.translate(x,y);c.scale(size/118,size/118);c.beginPath();c.moveTo(-24,-5);c.lineTo(-24,-57);c.quadraticCurveTo(-24,-83,0,-83);c.quadraticCurveTo(24,-83,24,-57);c.lineTo(24,-5);c.closePath();c.clip();const g=c.createRadialGradient(0,-42,3,0,-42,55);g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#b9f6ff');g.addColorStop(1,'#428ac9');c.globalAlpha=Math.min(1,hit*2);c.fillStyle=g;c.fillRect(-25,-85,50,81);for(let i=0;i<12;i++){c.fillStyle='#ffffffaa';c.beginPath();c.arc(Math.sin(i*2.4+t)*20,-8-((i*13+t*17)%72),1.2,0,Math.PI*2);c.fill();}c.restore();}return true}
 if(key==='lock'||key==='gear'){sprite(c,30,x,y,65);c.fillStyle='#625b51';c.fillRect(x-44,y-5,30,5);c.fillStyle=hit>.85?'#75d5a3':'#bca071';c.fillRect(x-42,y-9+4*Math.max(0,(hit-.8)*5),26,5);c.save();c.translate(x,y-35);c.rotate(hit*Math.PI*4+Math.sin(t*9)*.025);sprite(c,4,0,46*240/256-23,46);c.restore();return true}
 if(key==='bridge'){sprite(c,phase===0?7:8,x,y,48);lever(c,x-35,y,hit);return true}
 if(key==='lift'){reservoir(c,x-43,y,hit,t);sprite(c,[9,10,11][phase],x+8,y,54);return true}
 if(key==='ice'){sprite(c,19+Math.min(4,Math.floor(hit*5)),x,y,58);return true}
 if(key==='seal'){sprite(c,16+phase,x,y,60);c.save();c.strokeStyle=hit>.2?'#9ceaff':'#526779';c.lineWidth=2;for(const sign of [-1,1]){c.beginPath();c.moveTo(x,y-20);c.lineTo(x+sign*30,y-20);c.lineTo(x+sign*39,y-5);c.stroke();c.fillStyle=hit>.2?'#c9faff':'#526779';c.beginPath();c.arc(x+sign*39,y-5,3+hit*Math.sin(t*5)**2,0,Math.PI*2);c.fill()}c.restore();return true}
 return false;
}
