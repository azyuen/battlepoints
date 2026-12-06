import {angles,mod,time} from './math.mjs';
export function clock(canvas,initial,{editable=false,labels=false,onChange=()=>{},alternate=false,concealReading=false}={}){
 let t=mod(initial,720),active=null,previous=0;
 const c=canvas.getContext('2d'),size=240,mid=120;canvas.width=canvas.height=size;
 function point(a,r){let rad=(a-90)*Math.PI/180;return [mid+Math.cos(rad)*r,mid+Math.sin(rad)*r]}
 function stroke(a,r0,r1,col,w){c.beginPath();c.moveTo(...point(a,r0));c.lineTo(...point(a,r1));c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke()}
 function draw(){c.clearRect(0,0,size,size);for(const [r,col] of [[116,'#5d5140'],[112,'#d1aa65'],[107,alternate?'#24384d':'#253d3c']]){c.beginPath();c.arc(mid,mid,r,0,Math.PI*2);c.fillStyle=col;c.fill()}
 for(let i=0;i<60;i++)stroke(i*6,i%5?99:93,103,i%5?'#91a497':'#ead8a6',i%5?1.5:3);
 
 if(labels){c.fillStyle='#ead8a6';c.textAlign='center';c.textBaseline='middle';c.font='15px sans-serif';for(let i=1;i<=12;i++)c.fillText(String(i),...point(i*30,80))}
 const {hour,minute}=angles(t);stroke(hour,-5,48,'#f3bd70',8);stroke(minute,-9,89,'#a0e1d7',4);
 c.beginPath();c.arc(mid,mid,6,0,7);c.fillStyle='#e5c286';c.fill();
 if(editable)canvas.setAttribute('aria-label',concealReading?'Wind the short hour hand or long minute hand. Arrow keys change minutes. Page keys change hours.':'Set bell, '+time(t).split(' ')[0]+'. Arrow keys change minutes. Page keys change hours.');
 }
 function set(v){t=mod(v,720);draw();onChange(t)}
 function pos(e){const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*size/b.width-mid,y=(e.clientY-b.top)*size/b.height-mid;return mod(Math.atan2(y,x)*180/Math.PI+90,360)}
 const dist=(a,b)=>Math.abs(mod(a-b+180,360)-180);
 if(editable){
 canvas.tabIndex=0;canvas.onpointerdown=e=>{let a=pos(e),hands=angles(t);const b=canvas.getBoundingClientRect(),radius=Math.hypot((e.clientX-b.left)/b.width-.5,(e.clientY-b.top)/b.height-.5);active=dist(hands.hour,hands.minute)<12?(radius<.25?'hour':'minute'):dist(a,hands.hour)<dist(a,hands.minute)?'hour':'minute';previous=a;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!active)return;const a=pos(e),delta=mod(a-previous+180,360)-180,step=active==='hour'?30:6,n=Math.round(delta/step);if(n){set(t+n*(active==='hour'?60:1));previous=mod(previous+n*step,360)}};
 canvas.onpointerup=canvas.onpointercancel=()=>active=null;
 canvas.onkeydown=e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:60,PageDown:-60}[e.key];if(d){e.preventDefault();set(t+d)}};
 }
 draw();return {set,get:()=>t};
}
