import {rect,oval,poly,stroke,gem,sparkle,ease} from './pixel.mjs';
import {ledge} from './scenery.mjs';
export function frostScene(c,s){
 const {id,p,u,t,step,visual,failed}=s, alpine=id==='glacier',boss=step===7;
 const power=failed?0:ease(u,.37,.78),cross=failed?0:ease(u,.76,1);
 for(let i=0;i<5;i++){
 const x=i*64-18,top=17+(i*23)%35;
 poly(c,p[1],[[x-42,108],[x,top],[x+51,108]]);
 poly(c,p[3],[[x,top],[x-13,top+22],[x-4,top+17],[x+4,top+22],[x+10,top+20]]);
 if(!alpine)gem(c,x+15,103,13+i%3*4,p[3],p[2]);
 }
 if(alpine){for(let i=0;i<93;i++){const y=22+Math.sin(i*.055+t*.25)*5;rect(c,13+i*2,y,2,2+i%5,p[3])}}
 else for(let i=0;i<10;i++){const x=i*29;poly(c,p[2],[[x,0],[x+13,0],[x+5,12+i%4*4]])}
 ledge(c,-5,119,272,p,id);
 if(boss){
 c.save();c.globalAlpha=1-ease(u,.66,.83);const x=169,y=80+Math.sin(t)*2;
 oval(c,x,y+7,22,13,p[2]);for(const dx of [-16,-10,11,18]){stroke(c,x+dx,y+12,x+dx-2,y+32,p[3],3)}
 oval(c,x-17,y-4,10,11,p[3]);rect(c,x-23,y-6,3,2,p[5]);
 if(alpine){for(const dx of [-1,1]){stroke(c,x-17,y-14,x-17+dx*12,y-34,p[4],2);stroke(c,x-17+dx*8,y-26,x-17+dx*17,y-29,p[4],2)}}
 else{for(const dx of [-24,-14])poly(c,p[4],[[x+dx-4,y-10],[x+dx-4,y-22],[x+dx+3,y-12]]);
 stroke(c,x+18,y+6,x+27,y-1,p[3],4)}
 gem(c,x,y+3,8,p[4],p[2]);c.restore();
 if(u>.78){rect(c,155,102,28,14,p[1]);rect(c,155,101-8*cross,28,5,p[5]);gem(c,169,100-15*cross,7,p[4],p[3])}
 }else if([1,5].includes(step)){
  // Pieces rise in sequence, then the dragon crosses the assembled span.
  rect(c,109,114,97,26,p[0]);
  for(let i=0;i<8;i++){
   const rise=ease(power,i*.05,.6+i*.05),y=143-25*rise;
   poly(c,p[2],[[109+i*12,y],[121+i*12,y],[117+i*12,y+8],[113+i*12,y+11]]);
   rect(c,109+i*12,y,12,2,p[4]);
  }
 }else if([3,4].includes(step)){
  for(let i=0;i<5;i++){let x=130+12*i,y=90-Math.sin(i*.8)*10;
   stroke(c,x,48,x,y-7,p[3]);gem(c,x,y,7,i<Math.ceil(power*5)?p[4]:p[2],p[1]);
  }
 }else if(step===2||step===6){
  const y=62+25*power;
  for(let i=0;i<3;i++)gem(c,150+i*14,y-i%2*10,10,p[4],p[2]);
  rect(c,139,109,55,5,p[3]);rect(c,145,114,43,4,p[1]);
 }else{
 for(const side of [-1,1]){let x=164+side*(10+19*power);
 poly(c,p[2],[[x-9,116],[x-8,68],[x,54],[x+9,67],[x+10,116]]);
 gem(c,x,82,8,power>.1?p[4]:p[3],p[1])}
 }
 if(u>.03&&u<.56){for(let i=0;i<5;i++){
 const f=(u-.035-i*.037)/.34;if(f<0||f>1)continue;
 const x=102+53*f,y=90-8*f-7*Math.sin(Math.PI*f);oval(c,x,y,3,2,p[4]);sparkle(c,x-1,y-1,p[5]);
 }}
 if(visual?.kind==='fraction'&&power>0){
 const {n,d}=visual,rows=Math.ceil(n/d),cell=Math.min(11,Math.max(1,Math.floor(100/d)));
 for(let i=0;i<rows*d;i++)rect(c,128+(i%d)*cell,31+Math.floor(i/d)*6,Math.max(1,cell-1),4,i<Math.floor(n*power)?p[4]:p[1]);
 }
 return {x:68+(failed?-16*s.back:66*cross),y:118-(alpine?12*Math.sin(Math.PI*cross):0),pose:failed?'land':cross?'walk':u>.03&&u<.5?'attack':'idle'};
}
