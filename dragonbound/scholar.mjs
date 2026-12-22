import {grant,reserve} from './education-rewards.mjs'
// Each credit lives inside the same save as the balance it changed.
const melbourne=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Melbourne',dateStyle:'short'});
export function credit(player,study,run,now=Date.now()){
 if(!run||run.credit||run.legacy)return;
 const rows=study.log.slice(run.start,run.end);
 if(!rows.length||rows.some(r=>!r.value.trim()||r.mode==='Learn'))return;
 const day=melbourne.format(now);
 const today=(study.rewards||[]).filter(r=>r.day===day);
 const closed=rows.filter(r=>r.ok!==null);
 const independent=closed.filter(r=>r.ok&&!r.help);
 const writing=rows.some(r=>r.ok===null&&r.rating===true&&!r.help);
 const daily=run.name==='Daily practice';
 const check=Number.isInteger(run.d);
 let kind,bp,chest=false;
 if(daily){
   if(today.some(r=>r.chest))return;
   if(independent.length<3||!rows.some(r=>r.ok===null&&r.value.trim().split(/\s+/).length>=5))return;
   kind='Daily practice';bp=30;chest=true;
 }else if(check){
   if(closed.length?independent.length<Math.ceil(closed.length/2):!rows.every(r=>r.rating===true))return;
   kind='Starting check '+(run.d+1);
   if(study.rewards?.some(r=>r.kind===kind))return;
   bp=20;
 }else if(writing){
   kind='Reviewed writing';bp=15;
 }else if(independent.length>=3){
   kind='Practice';bp=5;
 }else return;
 const ids=rows.map(r=>r.id);
 if(today.some(r=>r.kind===kind||r.ids?.some(id=>ids.includes(id))&&kind==='Practice'))return;
 const reward=grant(player,study,{day,kind,ids,bp,xp:bp*2,chest,at:now,session:run.id||kind+day});
 if(!reward)return;
 run.credit=now;

 return reward;
}
export function openScholar(player,award){
 const pending=[...(player.english?.rewards||[]),...(player.maths?.rewards||[])].find(r=>r.chest&&!r.opened);
 if(!pending||!Object.keys(player.rpg.dragons).length)return;
 if(!reserve(player,'opened:'+(pending.session||pending.at))){pending.opened=Date.now();return}
 const item=award(player,player.history.length+1,Math.random,{source:'bp-single'});
 pending.opened=Date.now();pending.prize=item.name;
 return item;
}
