import {skills} from './content.mjs'
export const labels={grammar:'Grammar and punctuation',spelling:'Spelling and word formation',vocab:'Vocabulary',reading:'Reading comprehension',inference:'Inference and evidence',ideas:'Idea generation',craft:'Sentence and paragraph development',writing:'Structured writing'}
export const title=k=>labels[k]||skills[k]||String(k)
export const subject=k=>Object.hasOwn(labels,k)?'English':'Maths'
export const escape=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const calendar=new Intl.DateTimeFormat('en-CA',{timeZone:'Australia/Melbourne',year:'numeric',month:'2-digit',day:'2-digit'})
export const day=t=>calendar.format(t)
export const log=p=>(p.learning??={events:[],sessions:[],portfolio:[],guided:{},settings:{}})
export const groups={'Analogue clocks':[0,1,2,16],'Elapsed time':[3,4,5,18,19],'Measurement':[6,7,9,10,11,15,67],'Mathematical reasoning':[12,13,14,96,97,99]}
export function priority(p,k,now=Date.now()){
 const rule=p.learning?.settings[k]
 if(rule&&(!rule.until||rule.until>=day(now)))return rule.weight
 const group=Object.keys(groups).find(g=>groups[g].includes(+k))
 const shared=p.learning?.settings[group]
 if(shared&&(!shared.until||shared.until>=day(now)))return shared.weight
 return p.priority?.includes(+k)?3:1
}
export const allowed=(p,k)=>priority(p,k)>0&&priority(p,subject(k))>0
export function combatReady(p){
 const minutes=priority(p,'minutes')
 const rule=p.learning?.settings.minutes
 return priority(p,'combat')>0&&(!rule||rule.until&&rule.until<day(Date.now())||
  log(p).events.filter(e=>day(e.at)===day(Date.now())).reduce((n,e)=>n+e.sec,0)>=minutes*60)
}
export const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)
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
 return subject(k)==='Maths'?p.skills[k]?.difficulty||1:p.learning?.levels?.[k]||1
}
export function recordEvent(p,e){
 const db=log(p)
 if(e.id&&db.events.some(r=>r.id===e.id))return
 const row={at:Date.now(),mode:'Hub',context:'practice',sec:0,help:false,...e}
 row.k=String(row.k)
 row.key??=row.prompt
 row.first??=row.ok
 if(row.ok!=null){
  const seen=db.seen??={},ticket=row.ticket
  row.repeat=!!(ticket?.repeat||seen[row.key]!==undefined&&seen[row.key]!==ticket?.id&&!ticket?.assisted)
  row.help=!!(row.help||ticket?.assisted||row.learn)
  row.independent=!!(row.ok&&row.first&&!row.help&&!row.repeat)
  seen[row.key]=true
  delete row.ticket
 }
 db.events.push(row)
 // Bound the rolling window in the single Firestore document. Portfolio is separate.
 if(db.events.length>480)db.events.shift()
 if(row.learn||row.ok==null||subject(row.k)==='Maths'&&!row.guided)return row
 const tried=db.events.filter(r=>r.k===row.k&&!r.learn&&r.ok!=null&&r.level===row.level)
 if(tried.slice(0,-1).some(r=>r.key===row.key&&day(r.at)===day(row.at)))return row
 const sample=tried.slice(-3)
 if(new Set(sample.map(r=>r.key)).size===3&&level(p,row.k)===row.level){
  const count=sample.filter(r=>r.first&&!r.help).length
  const next=Math.max(1,Math.min(subject(row.k)==='Maths'?5:3,row.level+(count===3?1:count<=1?-1:0)))
  if(subject(row.k)==='English')(db.levels??={})[row.k]=next
  else if(p.skills[row.k])p.skills[row.k].difficulty=next
 }
 return row
}
export function choose(p,keys,now=Date.now()){
 const rows=log(p).events
 const score=k=>{
  const seen=rows.filter(e=>e.k===String(k)&&!e.learn),last=seen.at(-1)
  const {rate,n}=evidence(seen)
  const due=last&&now-last.at>86400000*(rate>.75?7:rate>.55?3:1)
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
