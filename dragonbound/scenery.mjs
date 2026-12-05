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
export function landscape(c,id,pan,t){
 const p=palettes[id],s=layers(id);
 c.drawImage(s[0],Math.round(-32-pan*.14),0);c.drawImage(s[1],Math.round(-44-pan*.46),0);
 if(id==='skybridge'){for(let i=0;i<3;i++)cloud(c,((i*107+t*3)%340)-35,62+i*13,26,p[3])}
 else if(id==='citadel'||id==='observatory'){
  rect(c,0,104,300,65,p[2]);for(let i=0;i<34;i++)rect(c,(i*41+Math.sin(t+i)*5)%300,106+i%23,3+i%13,1,p[3])
 }
}
export function ledge(c,x,y,w,p,id){
 if(id==='skybridge'){island(c,x+w/2,y,w/2,p);return}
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
