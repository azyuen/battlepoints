// Browser regression helpers. Operate the same instrument controls as the player.
import {card} from '../combat.mjs';
import {mod} from '../math.mjs';
export function setInstrument(doc,q){
 const root=doc.querySelector('#instrument'),win=doc.defaultView,sel=k=>root.querySelector('[data-control="'+k+'"]'),v=q.solution;
 const svg=root.querySelector('svg');
 function point(x,y){
  const p=svg.createSVGPoint();p.x=x;p.y=y;const loc=p.matrixTransform(svg.getScreenCTM());
  const event=new win.PointerEvent('pointerdown',{pointerId:3,pointerType:'touch',clientX:loc.x,clientY:loc.y,bubbles:true});
  // Synthetic pointer events do not register a hardware pointer for capture.
  svg.setPointerCapture=()=>{};svg.dispatchEvent(event);svg.dispatchEvent(new win.PointerEvent('pointerup',{pointerId:3}));
 }
 function range(el,value){el.value=value;el.dispatchEvent(new win.Event('input',{bubbles:true}))}
 if(q.kind==='clock'){
  let d=mod(v-q.initial+360,720)-360;for(;Math.abs(d)>=60;d-=Math.sign(d)*60)sel(Math.sign(d)*60).click();
  for(;d!==0;d-=Math.sign(d))sel(Math.sign(d)).click();
  if(sel('period').textContent!==(v>=720?'PM':'AM'))sel('period').click();
 }else if(q.kind==='calendar'){
  const dir=v>q.initial?'next':'prev';for(let i=0;i<10&&!sel(v);i++)sel(dir).click();sel(v).click();
 }else if(q.kind==='sequence'){
  for(let i=0;i<4;i++){const slots=[...root.querySelectorAll('[data-pos]')],from=slots.findIndex(el=>el.textContent.endsWith(q.items[v[i]]));
  if(from!==i){slots[from].click();root.querySelector('[data-pos="'+i+'"]').click()}}
 }else if(q.kind==='route')sel(v).click();
 else if(q.kind==='allocation')range(root.querySelector('input'),v);
 else if(q.kind==='volume')v.forEach((n,i)=>range(root.querySelector('[data-axis="'+i+'"]'),n));
 else if(q.kind==='rectangle')point(70+20*v[0],6+20*v[1]);
 else if(q.kind==='tiles')v.forEach(n=>point(80+20*(n%8),16+20*(n>>3)));
 else if(q.kind==='dial'){const a=(-215+250*v/q.ticks)*Math.PI/180;point(150+75*Math.cos(a),90+75*Math.sin(a))}
 else if(['vertical','cylinder'].includes(q.kind))point(150,170-155*v/q.ticks);
 else point(22+256*v/q.ticks,47);
}
export function fight(doc,state){
 const click=k=>{const e=doc.querySelector('[data-boss="'+k+'"]');if(!e)throw Error('Missing boss control '+k);e.click()};
 const seen=new Set(),trace=[];
 for(let turn=0;turn<400;turn++){
  const b=state().run.battle;
  trace.push([b.id,b.status,b.phase,b.hp,b.life,b.index]);if(b.status==='won'){click('collect');return seen}
  if(b.status==='intro')click('awaken');
  else if(b.status==='ready'){
   const menu=[...doc.querySelectorAll('[data-boss^=spell-]')],key=menu[(b.round-1)%menu.length].dataset.boss;click(key);
  }else if(b.status==='aim'){
   const q=card(b);setInstrument(doc,q);seen.add(q.kind);click('seal');
   const a=state().run.battle.answers.at(-1);if(!a.ok)throw Error(q.key+' failed at '+JSON.stringify(a.answer)+' expected '+JSON.stringify(q.solution));
  }else if(b.status==='feedback')click('next');
  else if(b.status==='cast'||b.status==='counter')click('skip');else throw Error('Unexpected battle status '+b.status);
 }
 throw Error('Battle failed to finish '+JSON.stringify(trace.slice(-8)));
}
