// Challenges store integer ticks, UTC day numbers or grid cells. Presentation units
// can change without changing the exact values used for assessment.
import {time,mod} from './math.mjs';
export const dayMs=86400000;
export const dayNumber=(y,m,d)=>Math.floor(Date.UTC(y,m,d)/dayMs);
export const dateText=n=>new Date(n*dayMs).toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
export function random(seed){return (min,max)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return min+Math.floor(seed/4294967296*(max-min+1))}}
export const spells={
 prism:['Prism Thread',21],shard:['Shard Measure',22],
 reversal:['Time Reversal',0],warp:['Time Warp',3],rewind:['Time Rewind',19],frozen:['Frozen Second',1],
 alignment:['Celestial Alignment',8],midnight:['Midnight Rift',5],sequence:['Starlight Sequence',14],eclipse:['Eclipse Summoning',8],
 forge:['Precision Forge',7],pressure:['Pressure Cannon',7],infusion:['Molten Infusion',6],conversion:['Conversion Engine',6],
 geometry:['Geometry Summoning',10],prison:['Water Prison',11],barrier:['Barrier Shield',9],displace:['Tidal Displacement',11],
 velocity:['Velocity',12],navigation:['Wind Navigation',13],energy:['Energy Distribution',13],intercept:['Lightning Intercept',12]
};
export const families={
 tower:['reversal','warp','rewind','frozen'],observatory:['alignment','midnight','sequence','eclipse'],
 foundry:['forge','pressure','infusion','conversion'],citadel:['geometry','prison','barrier','displace'],
 skybridge:['velocity','navigation','energy','intercept']
};
export const forms=['The Shattered Hour','The Broken Dimensions','The End of Time'];
export function available(id,phase,strong,hard){
 const pool=id==='palace'?[['reversal','rewind','alignment','midnight'],['forge','conversion','geometry','prison'],['intercept','energy','sequence','navigation']][phase]:families[id]||['prism','shard'];
 return pool.filter(key=>key!=='frozen'||hard||strong);
}
function instrument(kind,prompt,hint,min,max,step,target,unit,major,extra={}){
 const ticks=Math.round((max-min)/step);
 return {kind,prompt,hint,min,step,ticks,major,unit,solution:Math.round((target-min)/step),initial:0,...extra};
}
export function shapeMetrics(cells){
 const filled=new Set(cells);let perimeter=0;
 for(const cell of filled){const x=cell%8,y=Math.floor(cell/8);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
 const nx=x+dx,ny=y+dy;if(nx<0||nx>7||ny<0||ny>7||!filled.has(ny*8+nx))perimeter++;
 }}
 const seen=new Set(),stack=cells.length?[cells[0]]:[];
 while(stack.length){const v=stack.pop();if(seen.has(v))continue;seen.add(v);
 for(const u of filled)if(!seen.has(u)&&Math.abs(v%8-u%8)+Math.abs((v>>3)-(u>>3))===1)stack.push(u);}
 return {area:filled.size,perimeter,connected:seen.size===filled.size};
}
function geometry(key,n,L,index){
 const w=n(2,6),h=n(2,5),z=n(2,5),scale=L>=4?2:1;
 if(key==='prison')return {kind:'volume',prompt:'Build a rectangular water prison with a volume of '+(w*h*z*scale**3)+(L===5?' thousand litres.':' m³.')+' Each block edge is '+scale+' m.',hint:'Count blocks along three edges. One cubic metre holds one thousand litres.',solution:[w,h,z],initial:[1,1,1],target:w*h*z,scale};
 const composite=L>=3&&(index%2===1||key==='barrier');
 const cells=Array.from({length:w*h},(_,i)=>Math.floor(i/w)*8+i%w).filter(i=>!composite||i!==w-1);
 const m=shapeMetrics(cells),area=m.area*scale*scale,per=m.perimeter*scale;
 const requireArea=key!=='barrier'||composite,requirePer=key==='barrier'||L>=2;
 const constraints=[requireArea?'area '+(L>=5?area*10000+' cm²':area+' m²'):'',requirePer?'perimeter '+per+' m':''].filter(Boolean).join(' and ');
 return {kind:composite?'tiles':'rectangle',prompt:(composite?'Build a connected, non-rectangular shield':'Resize the rectangular shield')+' with '+constraints+'. Grid spacing is '+scale+' m.',
 hint:'Interior squares measure area. Only exposed edges count towards perimeter.',initial:composite?[]:[1,1],solution:composite?cells:[w,h],scale,area:requireArea?m.area:null,per:requirePer?m.perimeter:null};
}
export const reading=(q,tick)=>q.values?q.values[tick]:q.min+tick*q.step;
export function challenge(key,seed,L,index=0){
 const n=random(seed),skill=spells[key][1];let q;
 if(key==='prism'||key==='shard'){
 const d=[4,6,8,10,12][n(0,4)],ticks=n(1,d-1),factor=key==='shard'?2:1;
 q=instrument('scale','Place '+ticks*factor+'/'+(d*factor)+' on the line from 0 to 1.','Each small interval is one of '+d+' equal parts.',0,1,1/d,ticks/d,'',d);
 }else if(['reversal','warp','rewind','frozen'].includes(key)){
 const minute=L>=2||key==='frozen'?n(0,59):[0,30,15,45,5*n(1,11)][index%5];
 const start=n(0,23)*60+minute,span=(L>=3?1:5)*n(L>=3?17:2,L>=3?145:14),shift=key==='warp'?span:key==='rewind'?-span:0,target=mod(start+shift,1440);
 q={kind:'clock',prompt:shift?'The bell reads '+time(start)+'. Wind '+(shift>0?'forward ':'back ')+span+' minutes. Set the period as well.':'Set the clock to '+(L>=3&&index%2?time(target,true):time(target))+'.',hint:'The long hand counts minutes. Each full turn advances one hour. Check which side of noon the bell falls on.',initial:shift?start:mod(target+n(41,580),1440),solution:target};
 }else if(key==='alignment'||key==='eclipse'){
 const month=[1,2,3,4,6,9,12][n(0,6)],start=dayNumber(n(2024,2036),month-1,n(22,28)),span=n(4,L>=3?35:12),repeat=n(2,5),days=key==='eclipse'?span*repeat:span;
 q={kind:'calendar',prompt:key==='eclipse'?'The first eclipse is '+dateText(start)+'. It returns every '+span+' days. Mark the date '+repeat+' returns later.':'Mark '+span+' days '+(index%2?'before ':'after ')+dateText(start)+'. Count the starting date as day zero.',
 hint:'Start at day zero. A return is one full interval. Use the arrows to cross into another month.',initial:start,solution:start+(key==='alignment'&&index%2?-days:days)};
 }else if(key==='midnight'){
 const before=n(2,11)*5,after=n(1,11)*5;
 q=instrument('timeline','The tide rises at '+time(1440-before)+' and peaks '+(before+after)+' minutes later. Mark the peak on the overnight timeline.','Count up to midnight, then add the remaining minutes.',1380,1500,5,1440+after,'clock',3);
 }else if(key==='sequence'){
 const start=n(1300,1400),times=[start,start+n(15,40),start+n(60,85),start+n(100,145)],names=['Moonrise','High tide','Beacon','Departure'];
 for(let i=3;i>0;i--){const j=n(0,i);[names[i],names[j]]=[names[j],names[i]]}
 const order=[0,1,2,3];for(let i=3;i>0;i--){const j=n(0,i);[order[i],order[j]]=[order[j],order[i]]}
 if(order.every((v,i)=>v===i))order.reverse();
 q={kind:'sequence',prompt:'Arrange the observatory signals from earliest to latest.',hint:'Read the day first. After midnight the following date has begun.',items:order.map(i=>names[i]+' · '+(times[i]>=1440?'Tue ':'Mon ')+time(times[i])),solution:times.map((_,i)=>order.indexOf(i)),initial:[0,1,2,3]};
 }else if(['forge','pressure','infusion','conversion','displace'].includes(key)){
 const step=L>=3?.5:L===2?2:5,offset=L>=4?20:0,tick=n(2,38),target=offset+tick*step;
 const calibrated=L>=4&&['pressure','forge'].includes(key);
 const values=calibrated?Array.from({length:41},(_,i)=>offset+step*(Math.min(i,20)+2*Math.max(0,i-20))):null;
 const reading=values?values[tick]:target;
 const unit=key==='pressure'?'kPa':key==='forge'?'mm':key==='conversion'&&index%2?'g':'mL';
 let prompt=key==='forge'?'Set the caliper to '+reading/10+' cm.':key==='pressure'?'Rotate the valve to '+(L>=3?reading*1000+' Pa.':reading+' kPa.'):'Set the '+(unit==='g'?'balance':'cylinder')+' to '+target/1000+(unit==='g'?' kg.':' L.');
 if(key==='displace')prompt=L<3?'The cylinder starts at '+offset+' mL. A fully submerged object displaces '+(target-offset)+' cm³. Set the final water level.':'The cylinder starts at '+offset+' mL. Submerge a block measuring 2 cm × 1 cm × '+(target-offset)/2+' cm. Set the final water level.';
 q=instrument(key==='pressure'?'dial':['infusion','displace'].includes(key)?'cylinder':index%2?'vertical':'scale',prompt,
 key==='displace'?'Each cubic centimetre displaces one millilitre. Add it to the initial reading.':'Check the instrument unit. Divide the gap between numbered marks by its number of small intervals.',offset,offset+40*step,step,target,unit,L>=3?10:5,values?{values}:{});
 }else if(['geometry','barrier','prison'].includes(key))q=geometry(key,n,L,index);
 else if(key==='velocity'){
 const speed=n(3,16)*10,duration=L>=2?n(2,7)/2:n(1,4),distance=speed*duration;
 if(index===2)q=instrument('scale','Cruise at '+speed+' km/h for '+duration+' hours. Mark the distance travelled.','Multiply speed by the travel time in hours.',0,Math.ceil(distance/100)*100,5,distance,'km',distance>350?20:10);
 else if(index===4)q=instrument('timeline','A flight covers '+distance+' km at '+speed+' km/h. Mark the duration.','Divide distance by speed. Half an hour is thirty minutes.',0,4,.25,duration,'h',4);
 else q=instrument('dial','Fly '+distance+' km in '+duration+' hours. Set your speed.','Speed equals distance divided by travel time.',0,200,5,speed,'km/h',5);
 }else if(key==='intercept'){
 const a=n(2,7),b=n(3,9),t=n(2,18);
 q=instrument('timeline','Two dragons fly towards each other at '+a+' and '+b+' m/s. They start '+(a+b)*t+' m apart. Mark their meeting time.','Add the speeds to find how quickly the gap closes.',0,20,1,t,'s',5);
 }else if(key==='navigation'){
 const best=n(0,2),t=n(2,6),routes=['Reed','Gale','Spire'].map((name,i)=>{const speed=n(2,9),wait=n(0,2),total=t+(i===best?0:n(1,4));return {name,speed,wait,distance:(total-wait+1)*speed}});
 q={kind:'route',prompt:'Trace the fastest flight path. Include each landing delay.',hint:'Divide each distance by its speed, then add the landing delay.',routes,initial:-1,solution:best};
 }else if(key==='energy'){
 const budget=n(5,12),limit=n(2,budget-1),fast=n(4,9),slow=n(1,3),left=n(0,1)===1;
 q=instrument('allocation','Share '+budget+' charges between two engines for the greatest distance. Port adds '+(left?fast:slow)+' km/charge, starboard adds '+(left?slow:fast)+'. The faster engine can use only '+limit+' charges. Excess there is wasted.','Fill the more efficient engine to its useful limit, then use the remaining charges in the other engine.',0,budget,1,left?limit:budget-limit,'charges',1,{budget});
 }else throw Error('Unknown spell '+key);
 return {...q,key,skill,level:L};
}
export function correct(q,v){
 if(q.kind==='tiles'||q.kind==='rectangle'){
  if(!Array.isArray(v))return false;
  if(q.kind==='rectangle'&&(v.length!==2||!v.every(n=>Number.isInteger(n)&&n>=1&&n<=8)))return false;
  if(q.kind==='tiles'&&(!v.length||v.some(n=>!Number.isInteger(n)||n<0||n>63)||new Set(v).size!==v.length))return false;
  const cells=q.kind==='tiles'?v:Array.from({length:v[0]*v[1]},(_,i)=>i%v[0]+8*Math.floor(i/v[0]));
  const m=shapeMetrics(cells),xs=cells.map(i=>i%8),ys=cells.map(i=>i>>3);
  return m.connected&&(q.kind!=='tiles'||m.area<(Math.max(...xs)-Math.min(...xs)+1)*(Math.max(...ys)-Math.min(...ys)+1))&&(q.area===null||m.area===q.area)&&(q.per===null||m.perimeter===q.per);
 }
 if(q.kind==='volume')return Array.isArray(v)&&v.length===3&&v.every(n=>Number.isInteger(n)&&n>=1&&n<=8)&&v[0]*v[1]*v[2]===q.target;
 return JSON.stringify(v)===JSON.stringify(q.solution);
}
export function example(q){
 const s=q.solution;
 if(q.kind==='clock')return time(s);if(q.kind==='calendar')return dateText(s);
 if(q.kind==='route')return q.routes[s].name;if(q.kind==='sequence')return s.map(i=>q.items[i].split(' · ')[0]).join(' → ');
 if(q.kind==='tiles')return 'One solution uses '+q.area+' connected squares with '+q.per+' exposed unit edges.';
 if(Array.isArray(s))return s.map(v=>v*q.scale).join(' × ')+' m';
 if(q.kind==='allocation')return s+' port, '+(q.budget-s)+' starboard';
 if(q.key==='prism'||q.key==='shard')return s+'/'+q.ticks;
 const v=reading(q,s);return q.unit==='clock'?time(v):v+' '+q.unit;
}
