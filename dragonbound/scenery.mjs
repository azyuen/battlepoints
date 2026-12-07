import {drawPaintedHall,paintedHallActive} from './hall-backdrops.mjs';
import {hasHall,chronosiaHall} from './chronosia-art.mjs';
import {tideFloor} from './tide-art.mjs';
import {foundryFloor} from './foundry-art.mjs';
import {rect,poly,oval,stroke,gem} from './pixel.mjs';
export const palettes={lake:['#132039', '#294661', '#466580', '#7ab2c4', '#bdeff6', '#f7ce93'],orchard:['#202f38', '#344f48', '#55786a', '#8da988', '#b6efd8', '#ffcb9b'],mirror:['#251e3b', '#423859', '#5c507c', '#937ba8', '#d7c5fb', '#f6d798'],crown:['#211d37', '#34385b', '#4a537a', '#8096b6', '#c1f2de', '#ffd885'],
 grotto:['#132137','#253c59','#395d76','#649bad','#b2f1e6','#ffe6ac'],glacier:['#1b2240','#343453','#58557c','#8695ba','#bbf2de','#f0cf99'],
 tower:['#142337','#28415b','#446580','#709aaa','#b7e3dc','#dcbb80'],
 observatory:['#092438','#103b50','#237c86','#69b6bc','#b5f6e8','#e7c583'],
 foundry:['#1b252c','#303b40','#80513b','#a97643','#fff1b3','#ed883e'],
 citadel:['#102c36','#1c4650','#316570','#588d89','#a2d4ba','#d3bc7e'],
 skybridge:['#31344f','#525779','#787e9d','#a5adbd','#f3ddc1','#ddbd83'],
 palace:['#241e39','#443450','#654d73','#98739a','#e5bdb1','#f4d488']
};
function rng(n){return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
function blocks(c,x,y,w,h,p,r){
 rect(c,x,y,w,h,p[1]);
 for(let j=0;j<h;j+=6)for(let i=-12+(j%12);i<w;i+=15){
  const l=Math.max(i,0),end=Math.min(w,i+14);if(end<=l)continue;
  rect(c,x+l,y+j,end-l,5,r()>.5?p[2]:p[1]);rect(c,x+l,y+j,end-l,1,p[3]);if(r()>.5)rect(c,x+l+1,y+j+3,2,1,p[2]);
 }
}
function column(c,x,y,w,h,p){
 rect(c,x,y,w,h,p[1]);rect(c,x+2,y,w-4,h,p[2]);rect(c,x+3,y,2,h,p[3]);
 for(let j=0;j<h;j+=12){rect(c,x,y+j,w,2,p[1]);rect(c,x+1,y+j+2,w-2,1,p[3])}
 for(const dy of [0,h-5]){rect(c,x-4,y+dy,w+8,3,p[3]);rect(c,x-2,y+dy+3,w+4,2,p[2])}
}
function cloud(c,x,y,w,p){for(let j=0;j<5;j++)oval(c,x+j*w*.17,y-Math.sin(j*.8)*4,w*.24,4+j%3,p);rect(c,x-w*.15,y+3,w,2,p)}
export function island(c,x,y,w,p){
 poly(c,p[1],[[x-w,y],[x-w+4,y+8],[x-8,y+14],[x,y+22],[x+5,y+14],[x+w-4,y+7],[x+w,y]]);
 for(let i=-w+4;i<w-4;i+=6)poly(c,p[2],[[x+i,y+2],[x+i+5,y+2],[x+i+2,y+11+(i+55)%5]]);
 rect(c,x-w,y,w*2,3,p[3]);rect(c,x-w+3,y-1,w*2-6,2,p[4]);
}
const cached=new Map();
function layers(id){
 if(cached.has(id))return cached.get(id);
 const p=palettes[id],w=384,h=170,r=rng(175+Object.keys(palettes).indexOf(id)*749);
 const sheets=Array.from({length:2},()=>{const el=document.createElement('canvas');el.width=w;el.height=h;return el});
 const c=sheets[0].getContext('2d'),m=sheets[1].getContext('2d');
 const sky=c.createLinearGradient(0,0,0,125);sky.addColorStop(0,p[0]);sky.addColorStop(.7,p[2]);sky.addColorStop(1,p[3]);rect(c,0,0,w,h,sky);
 for(let i=0;i<110;i++)rect(c,r()*w,r()*95,1+r(),1,p[i%3+2]);
 if(id==='observatory'||id==='skybridge'||id==='palace'){
  oval(c,192,30,19,19,p[3]);oval(c,192,30,16,16,p[4]);if(id==='observatory')oval(c,186,25,14,14,p[1]);
 }
 for(let i=0;i<24;i++){const x=i*19-24,top=43+r()*37;
  if(id==='skybridge'){cloud(c,x,top,34,p[i%2+2]);if(i%3===0)island(c,x,top+27,12,p)}
  else if(id==='tower'){poly(c,p[2],[[x-22,98],[x,top-4],[x+20,98]]);poly(c,p[3],[[x,top-4],[x-6,top+15],[x,top+10],[x+5,top+17]])}
  else {rect(c,x,top,10,100,p[1]);poly(c,p[2],[[x-3,top],[x+5,top-10],[x+13,top]]);rect(c,x+4,top+5,2,5,p[3])}
 }
 for(let i=0;i<7;i++){
  const x=i*63-20,y=Math.floor(r()*20);
  if(id==='tower'||id==='citadel'||id==='palace'){
   column(m,x,10+y,10,100,p);
   // Pointed arch assembled from individually shaded voussoirs.
   for(let j=0;j<7;j++){const dy=Math.round(23*Math.sin(j/7*1.55));for(const ax of [x+7+j*4,x+60-j*4]){
    rect(m,ax,21+y-dy,5,8,p[1]);rect(m,ax,21+y-dy,4,2,p[3]);rect(m,ax,24+y-dy,3,3,p[2]);
   }}
   if(id==='tower')for(let j=0;j<5;j++){const xx=x+9+j*3;poly(m,p[4],[[xx,24+y-j*3],[xx+3,24+y-j*3],[xx+1,33+y-j*3+r()*8]])}
   if(id==='citadel')for(let j=0;j<15;j++){const xx=x+3+Math.sin(j*.55)*4;rect(m,xx,15+y+j*2,2,3,'#658f72');if(j%2===0)rect(m,xx+2,15+y+j*2,3,1,'#8aa781')}
   if(id==='palace'){poly(m,p[2],[[x+13,6],[x+27,2],[x+27,36],[x+20,30],[x+13,39]]);gem(m,x+20,16,5,p[5],p[3])}
  }else if(id==='foundry'){
   blocks(m,x,63+y,50,50,p,r);column(m,x+4,16+y,10,55,p);rect(m,x+20,51+y,17,8,p[1]);
   for(let j=0;j<3;j++){rect(m,x+4+j*13,71+y,9,12,p[0]);rect(m,x+6+j*13,75+y,5,7,p[5]);rect(m,x+7+j*13,78+y,3,4,p[4])}
   stroke(m,x,43+y,x+62,43+y,p[1],4);for(let j=0;j<4;j++)stroke(m,x+j*16,44+y,x+8+j*16,51+y,p[3]);
  }else if(id==='observatory'){
   const cy=71+y;oval(m,x+18,cy,22,20,p[2]);rect(m,x-5,cy,46,32,p[1]);column(m,x,cy,6,36,p);column(m,x+33,cy,6,36,p);
   for(let j=0;j<5;j++)stroke(m,x+18,cy-20,x+1+j*8,cy,p[3]);rect(m,x-5,cy,46,3,p[3]);
  }else{island(m,x,85+y,17,p);column(m,x-4,65+y,5,18,p)}
 }
 cached.set(id,sheets);return sheets;
}

let towerBackdrop;
function towerHall(c,pan,t){
 if(!towerBackdrop){
 const el=document.createElement('canvas');el.width=320;el.height=144;
 const b=el.getContext('2d'),r=rng(819);
 const g=b.createLinearGradient(0,0,0,120);g.addColorStop(0,'#0a1529');g.addColorStop(1,'#253e59');rect(b,0,0,320,144,g);
 for(let y=0;y<120;y+=8)for(let x=-12+(y%16);x<320;x+=20){
 rect(b,x,y,19,7,['#1b3049','#213953','#192d46'][Math.floor(r()*3)]);rect(b,x+1,y,17,1,'#304b66');
 }
 for(const x of [53,145,237]){
 const arch=(w,top)=>{b.beginPath();b.moveTo(x-w,104);b.lineTo(x-w,43);b.quadraticCurveTo(x-w,22,x,top);b.quadraticCurveTo(x+w,22,x+w,43);b.lineTo(x+w,104);b.closePath()};
 b.save();arch(31,8);b.clip();
 const sky=b.createLinearGradient(0,8,0,105);sky.addColorStop(0,'#193b70');sky.addColorStop(1,'#72b9dc');rect(b,x-32,0,64,105,sky);
 for(let i=0;i<5;i++){const xx=x-42+i*21,top=40+r()*30;poly(b,'#345e8a',[[xx-30,104],[xx,top],[xx+30,104]]);poly(b,'#a1d2e5',[[xx,top],[xx-12,top+18],[xx-2,top+13],[xx+8,top+20]])}
 rect(b,x-1,19,2,85,'#203a55');stroke(b,x-30,47,x,25,'#203a55',2);stroke(b,x,25,x+30,47,'#203a55',2);b.restore();
 arch(34,4);b.strokeStyle='#101e34';b.lineWidth=8;b.stroke();b.strokeStyle='#405f80';b.lineWidth=4;b.stroke();b.strokeStyle='#7194ae';b.lineWidth=1;b.stroke();
 rect(b,x-35,103,70,5,'#395773');rect(b,x-35,103,70,1,'#b1d9e9');
 for(let i=0;i<9;i++){const xx=x-31+i*7;rect(b,xx,102-r()*2,5,2,'#d2edf4')}
 }
 for(const x of [7,99,191,283]){
 const stone=b.createLinearGradient(x-8,0,x+8,0);stone.addColorStop(0,'#102139');stone.addColorStop(.4,'#52728e');stone.addColorStop(1,'#203751');rect(b,x-7,16,14,103,stone);
 for(let y=20;y<119;y+=12){rect(b,x-7,y,14,1,'#15263c');rect(b,x-6,y+1,12,1,'#63819b')}
 for(const y of [13,108,115]){rect(b,x-11,y,22,4,'#344e6a');rect(b,x-11,y,22,1,'#819fb7')}
 for(let i=0;i<6;i++){const xx=x-10+i*4;poly(b,'#a9e1f3',[[xx,14],[xx+3,14],[xx+1,19+r()*7]])}
 // Narrow heraldic banner and warm lantern, both fixed to masonry.
 poly(b,'#233d69',[[x-6,28],[x+6,28],[x+6,49],[x,54],[x-6,49]]);rect(b,x-8,27,16,2,'#b89a64');
 for(let i=0;i<3;i++){const a=i*Math.PI/3;stroke(b,x-Math.cos(a)*4,39-Math.sin(a)*4,x+Math.cos(a)*4,39+Math.sin(a)*4,'#a9d8ed',1)}
 const glow=b.createRadialGradient(x,66,1,x,66,22);glow.addColorStop(0,'rgba(255,180,75,.34)');glow.addColorStop(1,'rgba(255,180,75,0)');rect(b,x-22,44,44,44,glow);
 rect(b,x-4,61,8,10,'#30283a');rect(b,x-3,62,6,7,'#e9a74e');rect(b,x-1,63,2,5,'#fff0b0');rect(b,x-5,60,10,2,'#c49b60');rect(b,x-4,71,8,2,'#a07c4e');
 }
 towerBackdrop=el;
 }
 const offset=((pan%276)+276)%276;
 c.drawImage(towerBackdrop,0,0,276,144,-offset,0,276,144);
 c.drawImage(towerBackdrop,0,0,276,144,276-offset,0,276,144);
 c.save();for(let i=0;i<20;i++){const x=(i*73+t*(2+i%3))%256,y=(i*37+t*(3+i%4))%110;c.globalAlpha=.22+(i%4)*.12;rect(c,x,y,1,1,'#d2efff')}c.restore();
}

export function landscape(c,id,pan,t){
 if(drawPaintedHall(c,id,pan))return;
 if(id==='tower'){towerHall(c,pan,t);return}
 if(hasHall(id)){chronosiaHall(c,id,palettes[id],pan,t);return}
 const p=palettes[id],s=layers(id);
 c.drawImage(s[0],Math.round(-32-pan*.14),0);c.drawImage(s[1],Math.round(-44-pan*.46),0);
 if(id==='skybridge'){for(let i=0;i<3;i++)cloud(c,((i*107+t*3)%340)-35,62+i*13,26,p[3])}
 else if(id==='citadel'||id==='observatory'){
  rect(c,0,104,300,65,p[2]);for(let i=0;i<34;i++)rect(c,(i*41+Math.sin(t+i)*5)%300,106+i%23,3+i%13,1,p[3])
 }
}
export function ledge(c,x,y,w,p,id){
 if(paintedHallActive(id))return;
 if(id==='observatory'){tideFloor(c,x,y,w);return}
 if(id==='foundry'){foundryFloor(c,x,y,w);return}
 if(id==='skybridge'){island(c,x+w/2,y,w/2,p);return}
 if(id==='tower'){
 rect(c,x,y,w,70,'#101b29');
 for(let j=0;j<4;j++)for(let i=-14+j%2*13;i<w;i+=27){const l=Math.max(0,i),e=Math.min(w,i+25);if(e<=l)continue;const g=c.createLinearGradient(0,y+5+j*9,0,y+13+j*9);g.addColorStop(0,'#476478');g.addColorStop(1,'#23394c');rect(c,x+l,y+5+j*9,e-l,8,g);rect(c,x+l,y+5+j*9,e-l,1,'#698695');}
 rect(c,x,y,w,4,'#577e91');rect(c,x,y,w,1,'#c4e9e9');rect(c,x,y+4,w,1,'#142637');
 for(let i=8;i<w-4;i+=23){rect(c,x+i,y+2,4,1,'#9cd9e5');rect(c,x+i+1,y+1,2,1,'#d1f5f3')}
 return;
 }
 rect(c,x,y,w,70,p[0]);for(let j=0;j<4;j++)for(let i=-12+j%2*10;i<w;i+=21){
  const left=Math.max(i,0),width=Math.min(i+19,w)-left;if(width<=0)continue;
  rect(c,x+left,y+4+j*8,width,7,p[(i+j+40)%3===0?2:1]);rect(c,x+left,y+4+j*8,width,1,p[2]);
 }
 rect(c,x,y,w,3,p[3]);rect(c,x+1,y,w-2,1,p[4]);for(let i=4;i<w;i+=13)rect(c,x+i,y+1,2,2,p[2]);
}
export function motes(c,id,t,level){
 // Painted backgrounds already include atmospheric detail; keep procedural
 // particles off their stonework and floor. Other dungeons retain their motes.
 if(paintedHallActive(id))return;
 const p=palettes[id];for(let i=0;i<10+level*2;i++){
 const x=(i*67+t*(id==='skybridge'?11:2))%256,y=((i*31+t*(id==='tower'?5:-4))%125+125)%125;
 rect(c,x,y,i%4===0?2:1,1,p[i%4===0?4:3]);
 }
}
