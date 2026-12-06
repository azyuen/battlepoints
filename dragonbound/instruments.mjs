import {clock} from './clock.mjs';
import {time,mod} from './math.mjs';
import {dayMs,dayNumber,dateText,reading} from './spells.mjs';
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const button=(label,action)=>'<button type="button" data-control="'+action+'">'+label+'</button>';
const svg=(body,label,h=130)=>'<svg class="spell-board" viewBox="0 0 300 '+h+'" role="img" aria-label="'+label+'">'+body+'</svg>';
const line=(x,y,a,b,colour='#8cb6b7',w=1)=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+colour+'" stroke-width="'+w+'"/>';
const label=(x,y,v)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle">'+v+'</text>';
const poly=(points,fill)=>'<polygon points="'+points+'" fill="'+fill+'" stroke="#193c49"/>';
function pointer(el,handle){
 function pos(e){const p=el.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(el.getScreenCTM().inverse())}
 let active=null;
 el.onpointerdown=e=>{if(active!==null)return;active=e.pointerId;el.setPointerCapture(active);handle(pos(e),true)};
 el.onpointermove=e=>{if(e.pointerId===active)handle(pos(e),false)};
 el.onpointerup=el.onpointercancel=()=>active=null;
}
function scaleView(q,v){
 const vertical=['vertical','cylinder'].includes(q.kind),dial=q.kind==='dial';
 const point=(i,r=78)=>{const a=(-215+250*i/q.ticks)*Math.PI/180;return [150+r*Math.cos(a),90+r*Math.sin(a)]};
 let g='';
 if(q.kind==='cylinder')g+='<rect x="114" y="10" width="65" height="162" rx="8" fill="#1a3440" stroke="#abd4d7"/><rect x="118" y="'+(170-155*v/q.ticks)+'" width="57" height="'+155*v/q.ticks+'" fill="#53bccc"/>';
 for(let i=0;i<=q.ticks;i++){
  const major=i%q.major===0||i===q.ticks,value=reading(q,i),txt=q.unit==='clock'?time(value,true):value,x=22+256*i/q.ticks,y=170-155*i/q.ticks;
  if(dial){const [x1,y1]=point(i),[x2,y2]=point(i,major?65:72),[tx,ty]=point(i,52);g+=line(x1,y1,x2,y2);if(major)g+=label(tx,ty+4,txt)}
  else if(vertical){g+=line(150,y,major?185:163,y);if(major)g+=label(209,y+4,txt)}
  else{g+=line(x,43,x,major?66:53);if(major)g+=label(x,85,txt)}
 }
 if(dial){const [x,y]=point(v,62);g+=line(150,90,x,y,'#ffce81',4)+'<circle cx="150" cy="90" r="5" fill="#e1af64"/>'}
 else if(vertical){const y=170-155*v/q.ticks;g+=poly('143,'+y+' 126,'+(y-6)+' 126,'+(y+6),'#ffe28a')}
 else{const x=22+256*v/q.ticks;g+=line(22,44,278,44)+poly(x+',43 '+(x-7)+',27 '+(x+7)+',27','#ffd78b')}
 g+=label(150,vertical?194:dial?134:106,q.unit==='clock'?'Local time':q.unit);
 return svg(g,'Adjust the '+q.kind+' using its marks',vertical?201:dial?140:112);
}
function grid(q,v){
 const selected=new Set(q.kind==='tiles'?v:[]);let g='';
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){
 const on=q.kind==='tiles'?selected.has(y*8+x):x<v[0]&&y<v[1];
 g+='<rect x="'+(70+20*x)+'" y="'+(6+20*y)+'" width="20" height="20" stroke="#456575" fill="'+(on?'#4aadae':'#162e39')+'"/>';}
 if(q.kind==='rectangle')g+='<circle cx="'+(70+v[0]*20)+'" cy="'+(6+v[1]*20)+'" r="5" fill="#ffd78b"/>';
 return svg(g,'Construction grid, eight by eight',174);
}
function cube(v){
 const [w,h,d]=v,at=(x,y,z)=>[148+9*(x-y),92+4*(x+y)-8*z].join(',');
 const face=(corners,color)=>poly(corners.map(p=>at(...p)).join(' '),color);
 let g='';
 for(let x=0;x<w;x++)for(let y=0;y<h;y++)g+=face([[x,y,d],[x+1,y,d],[x+1,y+1,d],[x,y+1,d]],'#90dfdf');
 for(let x=0;x<w;x++)for(let z=0;z<d;z++)g+=face([[x,h,z],[x+1,h,z],[x+1,h,z+1],[x,h,z+1]],'#469da7');
 for(let y=0;y<h;y++)for(let z=0;z<d;z++)g+=face([[w,y,z],[w,y+1,z],[w,y+1,z+1],[w,y,z+1]],'#377c9a');
 return svg(g,'Container assembled from unit cubes',162);
}
export function mountInstrument(root,q,initial,change){
 let value=structuredClone(initial),month=q.kind==='calendar'?new Date(value*dayMs):null;
 const set=v=>{value=v;change(structuredClone(v))};
 function actions(fn){root.querySelectorAll('[data-control]').forEach(el=>el.onclick=()=>fn(el.dataset.control))}
 if(q.kind==='clock'){
  root.innerHTML='<canvas class="dial combat-clock"></canvas><div class="adjust">'+[-60,-1,1,60].map(n=>button((n>0?'+':'−')+(Math.abs(n)===60?'1 h':'1 min'),n)).join('')+button(value>=720?'PM':'AM','period')+'</div>';
  const period=root.querySelector('[data-control=period]'),update=()=>period.textContent=value>=720?'PM':'AM';
  const dial=clock(root.querySelector('canvas'),mod(value,720),{editable:true,labels:true,alternate:true,concealReading:true,onChange:v=>{const delta=mod(v-mod(value,720)+360,720)-360;set(mod(value+delta,1440));update()}});
  actions(a=>{if(a==='period'){set(mod(value+720,1440));update()}else dial.set(dial.get()+Number(a))});return;
 }
 if(q.kind==='calendar'){
  function paint(){
   const year=month.getUTCFullYear(),m=month.getUTCMonth(),first=dayNumber(year,m,1),days=dayNumber(year,m+1,1)-first,offset=mod(new Date(first*dayMs).getUTCDay()-1,7);
   root.innerHTML='<div class="month">'+button('‹','prev')+'<b>'+month.toLocaleDateString('en-AU',{year:'numeric',month:'long',timeZone:'UTC'})+'</b>'+button('›','next')+'</div><div class="month-grid">'+['M','T','W','T','F','S','S'].map(x=>'<small>'+x+'</small>').join('')+'<i></i>'.repeat(offset)+Array.from({length:days},(_,i)=>'<button aria-label="'+dateText(first+i)+'" aria-pressed="'+(value===first+i)+'" data-control="'+(first+i)+'">'+(i+1)+'</button>').join('')+'</div>';
   actions(a=>{if(a==='next'||a==='prev')month=new Date(Date.UTC(year,m+(a==='next'?1:-1),1));else set(+a);paint()});
  }paint();return;
 }
 if(q.kind==='sequence'){
  let selected=null;
  function move(from,to){const order=[...value];order.splice(to,0,order.splice(from,1)[0]);set(order);selected=null;paint()}
  function paint(){root.innerHTML='<small>Drag a signal to its place, or tap two positions to move it.</small><div class="events">'+value.map((id,i)=>'<button aria-pressed="'+(selected===i)+'" data-pos="'+i+'">'+(i+1)+' · '+q.items[id]+'</button>').join('')+'</div>';
   root.querySelectorAll('[data-pos]').forEach(el=>{const i=+el.dataset.pos;let dragged=false;
    el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);dragged=false};
    el.onpointerup=e=>{const to=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-pos]');if(to&&+to.dataset.pos!==i){dragged=true;move(i,+to.dataset.pos)}};
    el.onclick=()=>{if(dragged)return;if(selected===null){selected=i;paint()}else move(selected,i)};
   });
  }paint();return;
 }
 if(q.kind==='route'){
  root.innerHTML='<div class="flight-map">'+q.routes.map((r,i)=>'<button data-control="'+i+'" aria-pressed="'+(i===value)+'"><b>◇ ━ '+r.name+' ━ ◆</b><br>'+r.distance+' km · '+r.speed+' km/h · layover '+r.wait+' h</button>').join('')+'</div>';
  actions(a=>{set(+a);root.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===value))});return;
 }
 if(q.kind==='volume'){
  root.innerHTML='<div class="blocks">'+cube(value)+'</div>'+['Length','Width','Height'].map((name,i)=>'<label class="axis">'+name+' <input type="range" min="1" max="8" value="'+value[i]+'" data-axis="'+i+'"><output>'+value[i]*q.scale+' m</output></label>').join('');
  root.querySelectorAll('input').forEach(input=>input.oninput=()=>{const v=[...value];v[+input.dataset.axis]=+input.value;set(v);root.querySelector('.blocks').innerHTML=cube(v);input.nextElementSibling.textContent=input.value*q.scale+' m'});return;
 }
 if(q.kind==='tiles'||q.kind==='rectangle'){
  root.innerHTML=grid(q,value)+(q.kind==='rectangle'?'<div class="adjust">'+['Width −','Width +','Height −','Height +'].map((v,i)=>button(v,i)).join('')+'</div>':'<small>Drag across squares to add or erase cells.</small>');
  const board=root.querySelector('svg');let adding,last;
  function draw(){board.innerHTML=new DOMParser().parseFromString(grid(q,value),'image/svg+xml').documentElement.innerHTML}
  actions(a=>{const v=[...value],axis=Number(a)>>1;v[axis]=clamp(v[axis]+(a%2?1:-1),1,8);set(v);draw()});
  pointer(board,(p,start)=>{if(q.kind==='rectangle')set([clamp(Math.round((p.x-70)/20),1,8),clamp(Math.round((p.y-6)/20),1,8)]);
   else{const x=Math.floor((p.x-70)/20),y=Math.floor((p.y-6)/20);if(x<0||x>7||y<0||y>7)return;const cell=y*8+x;if(start){adding=!value.includes(cell);last=null}if(last===cell)return;last=cell;const cells=new Set(value);if(adding)cells.add(cell);else cells.delete(cell);set([...cells])}draw()});return;
 }
 if(q.kind==='allocation'){
  root.innerHTML='<label class="axis">Port <input type="range" min="0" max="'+q.budget+'" value="'+value+'"></label><output></output>';
  const input=root.querySelector('input'),draw=()=>root.querySelector('output').textContent=value+' port · '+(q.budget-value)+' starboard';input.oninput=()=>{set(+input.value);draw()};draw();return;
 }
 root.innerHTML=scaleView(q,value)+'<div class="adjust">'+button('− One tick','-1')+button('+ One tick','1')+'</div>';
 const board=root.querySelector('svg');
 function adjust(v){set(clamp(Math.round(v),0,q.ticks));board.innerHTML=new DOMParser().parseFromString(scaleView(q,value),'image/svg+xml').documentElement.innerHTML}
 actions(a=>adjust(value+Number(a)));
 pointer(board,p=>{let ratio;if(q.kind==='dial'){let angle=Math.atan2(p.y-90,p.x-150)*180/Math.PI;if(angle>90)angle-=360;ratio=(angle+215)/250}
 else if(['vertical','cylinder'].includes(q.kind))ratio=(170-p.y)/155;else ratio=(p.x-22)/256;adjust(ratio*q.ticks)});
}
