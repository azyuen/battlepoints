import {recognise} from './education-rewards.mjs'
import {allowed,priority,progress,daily} from './quests.mjs'
import {levelRange,planFor} from './policy.mjs'
export {allowed,priority,groups} from './quests.mjs'
import {canonical,day,estimate,track,migrate} from './progress.mjs'
export {canonical,day,estimate}
import {skills} from './content.mjs'
export const labels={grammar:'Grammar and punctuation',spelling:'Spelling and word formation',vocab:'Vocabulary',reading:'Reading comprehension',inference:'Inference and evidence',ideas:'Idea generation',craft:'Sentence and paragraph development',writing:'Structured writing'}
export const title=k=>labels[k]||skills[k]||String(k)
export const subject=k=>Object.hasOwn(labels,k)?'English':'Maths'
export const escape=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const log=p=>(migrate(p).learning??={schema:3,events:[],sessions:[],portfolio:[],guided:{},settings:{}})
export function combatReady(p){
 const plan=planFor(p)
 if(plan.mode!=='free'&&!progress(p).complete)return false
 const minutes=priority(p,'minutes')
 const rule=p.learning?.settings.minutes
 return priority(p,'combat')>0&&(!rule||rule.until&&rule.until<day(Date.now())||
  log(p).events.filter(e=>day(e.at)===day(Date.now())).reduce((n,e)=>n+e.sec,0)>=minutes*60)
}
export const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)
// Compatibility with v2 report readers. Current reports and progression use estimate().
export function evidence(rows){
 const marked=rows.filter(e=>e.ok!=null&&!e.learn)
 const recent=new Map()
 for(const e of marked){
  if(!recent.has(e.key)||day(recent.get(e.key).at)!==day(e.at)){
   recent.delete(e.key);recent.set(e.key,e)
  }
 }
 const unique=[...recent.values()].slice(-16)
 const n=unique.length,ind=unique.filter(e=>e.first&&!e.help)
 const days=new Set(ind.map(e=>day(e.at))).size,contexts=new Set(ind.map(e=>e.context)).size
 const rate=(ind.length+1)/(n+2)
 const status=n<4?'Gathering evidence':rate<.55?'Building':rate<.75?'Developing':days<2||contexts<2?'Check transfer':'Secure'
 const errors={}
 for(const e of unique)if(!e.first&&e.error)errors[e.error]=(errors[e.error]||0)+1
 const repeat=Object.keys(errors).find(k=>errors[k]>=3)
 const slow=ind.filter(e=>e.sec>90&&e.level<=2).length
 const explanation=repeat&&/clock hands|100 minutes|minute-hand|metric place/.test(repeat)?'Check the concept using a diagram.':repeat&&/starting day|Rounded hour/.test(repeat)?'Check the procedure one step at a time.':'Ask for a worked explanation.'
 const note=repeat?'Review '+repeat+' together. '+explanation:n>=6&&slow>=4?'Check fluency aloud. Allow extra thinking time.':n>=6&&rate>.4&&rate<.65?'Mixed results. Compare strategies on two similar tasks.':''
 return {n,rate,status,note,days,contexts}
}
export function level(p,k){
 const key=canonical(k)
 const [min,max]=levelRange(p,k)
 return Math.max(min,Math.min(max,p.learning?.levels?.[key]??p.skills?.[key]?.difficulty??p.skills?.[k]?.difficulty??1))
}
export function setLevel(p,k,value){
 const key=canonical(k),next=Math.max(1,Math.min(subject(k)==='Maths'?5:3,value))
 ;(log(p).levels??={})[key]=next
 for(const [id,v] of Object.entries(p.skills||{}))if(canonical(id)===key)v.difficulty=next
 return next
}
export function recordEvent(p,e){
 const db=log(p)
 if(e.id&&db.events.some(r=>r.id===e.id))return
 const row={id:uid(),at:Date.now(),mode:'Hub',context:'practice',sec:0,help:false,...e}
 row.k=String(row.k)
 row.key??=row.prompt||row.id
 row.level??=level(p,row.k)
 row.first??=row.ok
 if(row.ok!=null){
  const seen=db.seen??={},ticket=row.ticket
  row.repeat=!!(ticket?.repeat||Object.hasOwn(seen,row.key)&&seen[row.key]!==ticket?.id&&!ticket?.assisted)
  row.help=!!(row.help||ticket?.assisted||row.learn)
  if(seen[row.key]!=='guided')seen[row.key]=row.help&&!row.repeat?'guided':true
 }
 delete row.ticket
 db.quest=daily(p,row.at)
 track(db,row)
 recognise(p,row)
 db.events.push(row)
 if(db.events.length>480)db.events.shift()
 // Sets decide the next tier at the end of the room. Continuous sessions
 // adapt after three fresh observations at the currently recommended tier.
 if(row.assessment&&(!row.setBased||subject(row.k)==='English')&&level(p,row.k)===row.level){
  const sample=estimate(db,row.k).sample.slice(-3)
  if(sample.length===3&&sample.every(r=>r.level===row.level)){
   const count=sample.filter(r=>r.ok).length
   setLevel(p,row.k,row.level+(count===3?1:count<=1?-1:0))
  }
 }
 return row
}
export function choose(p,keys,now=Date.now()){
 const rows=log(p).events
 const score=k=>{
  const seen=rows.filter(e=>canonical(e.k)===canonical(k)&&!e.learn),last=seen.at(-1)
  const {estimate:rate,n,due}=estimate(p.learning,k,now)
  const gap=last?rows.length-rows.lastIndexOf(last):100
  return priority(p,k)*(1+(n?1-rate:.5)+(due?2:0)+(!last?.first&&last?.ok!=null?2:0))*
   (gap<=2?.02:gap<6?.4:1)*(.8+Math.random()*.4)
 }
 return keys.filter(k=>allowed(p,k)).map(k=>[k,score(k)]).sort((a,b)=>b[1]-a[1])[0]?.[0]
}
// Count visible, recently active time only. Never run during feedback or navigation.
let active,last,touch,ms,visible=true
function tick(){
 const now=Date.now()
 if(active&&visible)ms+=Math.max(0,Math.min(now,touch+45000)-last)
 last=now
}
if(typeof document!=='undefined'){
 for(const name of ['keydown','pointerdown','input','scroll','visibilitychange'])
  document.addEventListener(name,()=>{if(active){tick();visible=!document.hidden;touch=Date.now()}},true)
}
export function startClock(id){
 if(active===id)return
 active=id;visible=!document.hidden;last=touch=Date.now();ms=0
}
export function seconds(){if(!active)return 0;tick();active=null;return Math.round((ms||0)/1000)}
export function closePractice(p,id,subject,complete=true){
 if(!id)return
 const {sessions,events}=log(p),rows=events.filter(e=>e.session===id)
 if(!rows.length||sessions.some(x=>x.id===id))return
 sessions.unshift({id,subject,complete,at:Date.now(),sec:rows.reduce((s,e)=>s+e.sec,0)})
 sessions.length=Math.min(120,sessions.length)
}
