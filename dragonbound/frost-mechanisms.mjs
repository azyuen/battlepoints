// The painted 6 × 6 sheet uses 256 px cells and a common baseline at pixel 240.
import {smooth} from './encounter-art.mjs';
import {engineStage} from './frost-encounters.mjs';

const atlas = typeof Image === 'undefined' ? null : new Image();
export const frostMechanismsReady = new Promise(resolve => {
  if (!atlas) return resolve(false);
  atlas.onload = () => resolve(true);
  atlas.onerror = () => resolve(false);
  atlas.src = new URL('./assets/frostveil-mechanisms.webp', import.meta.url).href;
});
export const segment = (value, start, end) => smooth((value - start) / (end - start));
function sprite(c, index, x, floor, size) {
  c.drawImage(atlas, index % 6 * 256, Math.floor(index / 6) * 256, 256, 256,
    x - size / 2, floor - size * 240 / 256, size, size);
}
function frames(c, indices, x, y, size, amount) {
  const pos = amount * (indices.length - 1), i = Math.floor(pos);
  sprite(c, indices[i], x, y, size);
  if (i + 1 < indices.length && pos > i) {
    c.save();
    c.globalAlpha *= pos - i;
    sprite(c, indices[i + 1], x, y, size);
    c.restore();
  }
}
export function wire(c, x, end, y, power) {
  c.lineCap = 'round';
  for (const [width, colour, fraction] of [[4,'#594e49',1],[2,'#a58c67',1],[1.6,'#a0f5ff',power]]) {
    c.lineWidth = width;
    c.strokeStyle = colour;
    c.beginPath(); c.moveTo(x,y); c.lineTo(x+(end-x)*fraction,y); c.stroke();
  }
}
function gear(c,x,y,size,angle) {
  // The wheel hub is at (128,163) in its cell, below the cell centre.
  c.save(); c.translate(x,y); c.rotate(angle);
  sprite(c,4,0,(240-163)*size/256,size);
  c.restore();
}
export function gearbox(c,x,y,drive,latch,seconds) {
  sprite(c,29,x,y,58);
  const angle = drive * Math.PI + seconds;
  gear(c,x-7,y-19,27,angle);
  gear(c,x+7,y-19,20,-angle*27/20+.22);
  // Chain links feed off the drive wheel and carry the sliding catch.
  c.strokeStyle='#84705c'; c.lineWidth=1.4;
  for(let link=0;link<4;link++){
    const dx=x-17+link*4+(drive*8)%4;
    c.beginPath(); c.ellipse(dx,y-11,2.2,1.1,0,0,2*Math.PI); c.stroke();
  }
  c.fillStyle='#584a41'; c.fillRect(x-17,y-10,27,4);
  c.fillStyle='#dcc189'; c.fillRect(x-16+9*latch,y-9,15,2);
}
export function reservoir(c,x,y,fill) {
  frames(c,[19,20,21,22,23],x,y,51,fill);
  const cy=y-34;
  frames(c,[24,25,26,27,28],x,cy,32,fill);
  const angle=-2.5+1.85*fill;
  c.strokeStyle='#fff3bc'; c.lineWidth=1.3; c.beginPath();
  c.moveTo(x,cy-1); c.lineTo(x+8*Math.cos(angle),cy-1+8*Math.sin(angle)); c.stroke();
}
export function lamp(c,x,y,power) { frames(c,[16,17,18],x,y,45,power); }
function handle(c,x,y,amount) {
  // Use the painted base and cut the moving arm from the upright lever frame.
  c.save(); c.translate(x,y); c.scale(46/256,46/256); c.translate(-128,-240);
  const sx=4*256, sy=256;
  c.drawImage(atlas,sx+44,sy+131,167,110,44,131,167,110);
  // Replace the narrow baked-in shaft above its pivot with adjacent dial metal.
  c.drawImage(atlas,sx+107,sy+131,15,38,123,131,15,38);
  c.translate(132,176); c.rotate(-.68+1.38*amount);
  c.drawImage(atlas,sx+114,sy+80,38,34,-18,-96,38,34);
  c.drawImage(atlas,sx+125,sy+111,15,65,-7,-65,15,65);
  c.restore();
}
function treadle(c,x,y,amount) {
  // Compress the cap continuously, then hold the sheet's low detent.
  c.save(); c.translate(x,y); c.scale(1,1-.14*amount);
  frames(c,[7,8],0,0,42,amount); c.restore();
}
function portal(c,x,y,power) {
  const size=106;
  c.save(); c.translate(x,y); c.scale(size/256,size/256);
  // Arch interior. Opaque centre covers the panorama before the party enters.
  c.beginPath(); c.moveTo(-65,0); c.lineTo(-65,-122);
  c.bezierCurveTo(-65,-189,65,-189,65,-122); c.lineTo(65,0); c.closePath();
  c.clip(); c.globalAlpha*=segment(power,.22,.74);
  const light=c.createRadialGradient(0,-90,5,0,-90,106);
  light.addColorStop(0,'#fffdf0'); light.addColorStop(.58,'#91eaff'); light.addColorStop(1,'#527dc7');
  c.fillStyle=light; c.fillRect(-68,-185,136,185); c.restore();
  sprite(c,31,x,y,size);
  // Frame jewels light first. Keep all surface light inside the stonework.
  for (const [dx,dy] of [[-37,-30],[0,-84],[37,-30]]) {
    c.save(); c.globalAlpha*=segment(power,0,.25); sprite(c,5,x+dx,y+dy,18); c.restore();
  }
}
export function drawMechanism(c,device,y,power,seconds,dungeon) {
  if (!atlas?.naturalWidth) return;
  const stage=engineStage(device);
  if (device==='portal') { portal(c,183,y,power); return; }
  if (stage>=0) {
    const state = i => stage>i?1:stage===i?power:0;
    const unlocked=state(0),drive=state(1),charge=state(2);
    wire(c,125,231,y-5,stage===2?segment(charge,.1,.75):0);
    treadle(c,125,y,segment(unlocked,0,.36));
    handle(c,150,y,segment(drive,0,.32));
    gearbox(c,176,y,drive,segment(unlocked,.4,.88),stage===2?seconds*.9:0);
    reservoir(c,207,y,.72*segment(drive,.44,1)+.28*segment(charge,0,.43));
    const output=segment(charge,.55,1);
    if (dungeon==='frozen-clock-tower') {
      sprite(c,12,235,y,46);
      c.save(); c.globalAlpha*=output; sprite(c,5,235,y-14,26); c.restore();
    } else if (dungeon==='winter-citadel') {
      sprite(c,30,235,y,45); lamp(c,235,y,output);
    } else lamp(c,235,y,output);
    return;
  }
  const input=segment(power,0,.38), transfer=segment(power,.33,.78), output=segment(power,.68,1);
  wire(c,153,207,y-5,transfer);
  if (device==='transmission'||device==='treadle') {
    if(device==='transmission') handle(c,151,y,input); else treadle(c,151,y,input);
    gearbox(c,201,y,transfer,output,0);
  } else if (device==='pump') {
    lamp(c,152,y,input); reservoir(c,204,y,transfer);
  } else {
    if (device==='dial') {
      sprite(c,12,152,y,57);
      const a=-1.6+input*2.8;
      c.strokeStyle='#443e58';c.lineWidth=1.5;c.beginPath();c.moveTo(152,y-22);
      c.lineTo(152+10*Math.cos(a),y-22+10*Math.sin(a));c.stroke();
    } else lamp(c,152,y,Math.max(input,.07+.04*Math.sin(seconds*3)));
    lamp(c,205,y,output);
  }
}
