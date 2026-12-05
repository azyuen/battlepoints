import {clamp,rect,stroke,oval,poly,gem} from './pixel.mjs';
import {time} from './math.mjs';
export function solution(q,draft={}){
 if(q.visual)return q.visual;
 if(q.plan)return {kind:'route',name:draft.route};
 const f=q.fields.find(f=>f.type==='time'||f.type==='dial');
 if(f)return {kind:'clock',start:f.value,end:f.value};
 if(q.scale!==undefined)return {kind:'ruler',length:q.scale*5,unit:'m',max:50};
 return null;
}
export function dial(c,x,y,r,minutes,p){
 oval(c,x,y,r+2,r+2,p[0]);oval(c,x,y,r,r,p[5]);oval(c,x,y,r-2,r-2,p[1]);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;rect(c,x+Math.sin(a)*(r-4),y-Math.cos(a)*(r-4),1,2,p[4])}
 for(const [cycle,len,color] of [[720,.48,p[5]],[60,.7,p[4]]]){
 const a=minutes/cycle*Math.PI*2;stroke(c,x,y,x+Math.sin(a)*r*len,y-Math.cos(a)*r*len,color)}
 rect(c,x-1,y-1,3,3,p[5]);
}
export function reading(v,u){
 if(!v)return '';
 switch(v.kind){
 case 'fraction':return Math.floor(v.n*u)+'/'+v.d;
 case 'clock':return time(Math.round(v.start+(v.end-v.start)*u));
 case 'calendar':{let d=v.day+Math.floor(v.span*u);return d<=30?d+' Apr':(d-30)+' May'}
 case 'edge':return Math.floor(2*(v.a+v.b)*u)+' m';
 case 'tiles':return Math.floor(v.a*v.b*u)+' m²';
 case 'cubes':return Math.floor(v.a*v.b*v.depth*u)+' m³';
 case 'spans':return Math.floor(v.count*u)+' × '+v.span+' m';
 case 'batch':{let n=Math.floor(v.cycles*u);return n*v.minutes+' min · '+n*v.batch+' sparks'}
 case 'ruler':return Math.round(v.length*u)+' '+v.unit;
 case 'route':return v.name;
 default:return '';
 }
}
// A diegetic measuring instrument. Unit cells are bounded by generator dimensions.
export function instrument(c,v,u,p){
 if(!v)return;
 const x=183,y=79;
 if(v.kind==='clock'){dial(c,x,y-4,18,v.start+(v.end-v.start)*u,p);return}
 if(['tiles','edge','cubes'].includes(v.kind)){
 const {a,b,depth}=v,dx=Math.max(1,Math.min(4,Math.floor(42/(a+b)))),dy=dx/2;
 const top=v.kind==='cubes'?depth:1,n=Math.floor(a*b*top*u);
 const pos=(i,j,k)=>[x+(i-j)*dx,y-12+(i+j)*dy-k*3];
 if(v.kind==='edge'){
 let remaining=Math.floor(2*(a+b)*u);
 for(const [i,j,I,J] of [[0,0,a,0],[a,0,a,b],[a,b,0,b],[0,b,0,0]]){
 const len=Math.abs(I-i)+Math.abs(J-j),f=clamp(remaining/len);
 stroke(c,...pos(i,j,0),...pos(I,J,0),p[2],2);stroke(c,...pos(i,j,0),...pos(i+(I-i)*f,j+(J-j)*f,0),p[4],2);remaining-=len}
 }else for(let k=0;k<top;k++)for(let j=0;j<b;j++)for(let i=0;i<a;i++){
 const filled=k*a*b+j*a+i<n;if(!filled&&k>0)continue;const [X,Y]=pos(i,j,k);
 if(filled&&v.kind==='cubes'){poly(c,p[2],[[X-dx,Y+dy],[X,Y+2*dy],[X,Y+2*dy+3],[X-dx,Y+dy+3]]);poly(c,p[3],[[X,Y+2*dy],[X+dx,Y+dy],[X+dx,Y+dy+3],[X,Y+2*dy+3]])}
 poly(c,filled?(i+j)%2?p[4]:p[5]:p[1],[[X,Y],[X+dx,Y+dy],[X,Y+2*dy],[X-dx,Y+dy]])}
 }else if(v.kind==='batch'){
 const count=Math.floor(v.cycles*u);for(let i=0;i<v.cycles;i++)rect(c,x-22+i*44/v.cycles,y+4,Math.max(1,44/v.cycles-1),6,i<count?p[4]:p[1]);
 gem(c,x,y-4,9,p[4],p[2]);
 }else if(v.kind==='ruler'||v.kind==='spans'){
 const max=v.max||v.length,ratio=v.kind==='spans'?Math.floor(v.count*u)*v.span/(v.count*v.span):v.length*u/max;
 rect(c,x-25,y,51,7,p[1]);rect(c,x-25,y+1,Math.round(50*ratio),4,p[4]);
 const ticks=v.kind==='spans'?v.count:10;for(let i=0;i<=ticks;i++)rect(c,x-25+i*50/ticks,y,1,3,p[5]);
 }else if(v.kind==='calendar'){const a=Math.floor(v.span*u)*Math.PI/15;oval(c,x,y,12,12,p[1]);oval(c,x+Math.sin(a)*15,y-Math.cos(a)*12,4,4,p[4])}
}
