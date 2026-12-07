import {rect,poly,oval,stroke,gem} from './pixel.mjs';
export const palettes={lake:['#132039', '#294661', '#466580', '#7ab2c4', '#bdeff6', '#f7ce93'],orchard:['#202f38', '#344f48', '#55786a', '#8da988', '#b6efd8', '#ffcb9b'],mirror:['#251e3b', '#423859', '#5c507c', '#937ba8', '#d7c5fb', '#f6d798'],crown:['#211d37', '#34385b', '#4a537a', '#8096b6', '#c1f2de', '#ffd885'],
 grotto:['#132137','#253c59','#395d76','#649bad','#b2f1e6','#ffe6ac'],glacier:['#1b2240','#343453','#58557c','#8695ba','#bbf2de','#f0cf99'],
 tower:['#142337','#28415b','#446580','#709aaa','#b7e3dc','#dcbb80'],
 observatory:['#13182e','#27294e','#404677','#637cab','#b8d6ef','#e7c583'],
 foundry:['#291c2c','#472633','#763e3c','#a4664c','#ffc07a','#ee914f'],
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
 const el=document.createElement('canvas');el.width=384;el.height=170;
 const b=el.getContext('2d'),r=rng(819);
 const g=b.createLinearGradient(0,0,0,150);g.addColorStop(0,'#080f20');g.addColorStop(.65,'#182f46');g.addColorStop(1,'#456b7c');rect(b,0,0,384,170,g);
 for(let y=0;y<120;y+=9)for(let x=-12+(y%18);x<384;x+=22){
 rect(b,x,y,21,8,['#17283b','#1b3044','#20364a'][Math.floor(r()*3)]);
 rect(b,x+1,y+1,19,1,'#2a4254');
 }
 for(const x of [30,150,270,390]){
 b.save();b.beginPath();b.moveTo(x-39,119);b.lineTo(x-39,48);b.quadraticCurveTo(x-39,18,x,-5);b.quadraticCurveTo(x+39,18,x+39,48);b.lineTo(x+39,119);b.closePath();b.clip();
 const sky=b.createLinearGradient(0,0,0,120);sky.addColorStop(0,'#101e39');sky.addColorStop(1,'#4e829b');rect(b,x-40,0,80,120,sky);
 for(let i=0;i<7;i++){const xx=x-45+i*15,top=36+r()*42;poly(b,'#29485f',[[xx-18,120],[xx,top],[xx+21,120]]);poly(b,'#608ca0',[[xx,top],[xx-6,top+19],[xx+2,top+14],[xx+7,top+22]])}
 b.restore();
 b.beginPath();b.moveTo(x-39,119);b.lineTo(x-39,48);b.quadraticCurveTo(x-39,18,x,-5);b.quadraticCurveTo(x+39,18,x+39,48);b.lineTo(x+39,119);b.strokeStyle='#101c2a';b.lineWidth=12;b.stroke();b.strokeStyle='#456579';b.lineWidth=6;b.stroke();b.strokeStyle='#7599a9';b.lineWidth=1;b.stroke();
 for(const xx of [x-43,x+43]){
 const stone=b.createLinearGradient(xx-5,0,xx+7,0);stone.addColorStop(0,'#0d1928');stone.addColorStop(.4,'#4c687a');stone.addColorStop(1,'#172b40');rect(b,xx-5,45,12,74,stone);
 for(let y=49;y<118;y+=11){rect(b,xx-5,y,12,1,'#101c2a');rect(b,xx-4,y+1,9,1,'#57788b')}
 rect(b,xx-9,111,20,5,'#39576b');rect(b,xx-10,116,22,3,'#172b40');
 for(let i=0;i<5;i++){const ix=xx-7+i*3;poly(b,i%2?'#82b8cc':'#b6e4e8',[[ix,45],[ix+3,45],[ix+1,49+r()*14]])}
 }
 }
 for(let i=0;i<850;i++){b.globalAlpha=.12+r()*.15;rect(b,r()*384,r()*120,1,1,i%2?'#9fc6d1':'#060e19')}b.globalAlpha=1;
 towerBackdrop=el;
 }
 c.drawImage(towerBackdrop,-32-pan*.14,0);
 // Distant astronomical clock, behind the encounter and party.
 c.save();c.translate(103-pan*.12,29);c.globalAlpha=.64;
 for(const [rad,col,lw] of [[32,'#101b29',7],[30,'#9b8059',2],[26,'#4c6574',2],[23,'#182b3c',1]]){c.beginPath();c.arc(0,0,rad,0,Math.PI*2);c.strokeStyle=col;c.lineWidth=lw;c.stroke()}
 for(let i=0;i<12;i++){const a=i*Math.PI/6;stroke(c,Math.cos(a)*23,Math.sin(a)*23,Math.cos(a)*27,Math.sin(a)*27,'#b6a17c',1)}
 for(const [a,len] of [[t*.12-1.6,21],[t*.025+1,15]])stroke(c,0,0,Math.cos(a)*len,Math.sin(a)*len,'#d4bb85',2);
 oval(c,0,0,3,3,'#c2aa7c');c.restore();
 const fog=c.createLinearGradient(0,83,0,120);fog.addColorStop(0,'rgba(126,192,215,0)');fog.addColorStop(1,'rgba(126,192,215,.16)');rect(c,0,83,300,37,fog);
 for(let i=0;i<28;i++){const x=(i*73+t*(2+i%3))%280,y=(i*37+t*(3+i%4))%115;c.globalAlpha=.22+(i%4)*.12;rect(c,x,y,i%7===0?2:1,1,'#c8efff')}c.globalAlpha=1;
}

export function landscape(c,id,pan,t){
 if(id==='tower'){towerHall(c,pan,t);return}
 const p=palettes[id],s=layers(id);
 c.drawImage(s[0],Math.round(-32-pan*.14),0);c.drawImage(s[1],Math.round(-44-pan*.46),0);
 if(id==='skybridge'){for(let i=0;i<3;i++)cloud(c,((i*107+t*3)%340)-35,62+i*13,26,p[3])}
 else if(id==='citadel'||id==='observatory'){
  rect(c,0,104,300,65,p[2]);for(let i=0;i<34;i++)rect(c,(i*41+Math.sin(t+i)*5)%300,106+i%23,3+i%13,1,p[3])
 }
}
export function ledge(c,x,y,w,p,id){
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
 const p=palettes[id];for(let i=0;i<10+level*2;i++){
 const x=(i*67+t*(id==='skybridge'?11:2))%256,y=((i*31+t*(id==='tower'?5:-4))%125+125)%125;
 rect(c,x,y,i%4===0?2:1,1,p[i%4===0?4:3]);
 }
}
