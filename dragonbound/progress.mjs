import {rememberLegacy} from './identity.mjs'
// Numeric IDs remain valid in saves and room seeds. Only equivalent concepts
// share a record. E.g. comparing unit fractions is narrower than ordering them.
export const aliases={40:29,44:22,45:23,46:24,48:26,50:27,60:28,61:33,62:34,63:31,69:9}
export const canonical=k=>String(aliases[k]??k)
export const thresholds=Object.freeze({proficient:.8,mastered:.9,minProficient:5,minMastered:10,
 minLevel:2,minAtLevel:5,days:2,sessions:2,contexts:2,window:20,intervals:[1,3,7,14,30,60,90]})
const calendar=new Intl.DateTimeFormat('en-CA',{timeZone:'Australia/Melbourne',year:'numeric',month:'2-digit',day:'2-digit'})
export const day=t=>calendar.format(t)
export const DAY=86400000
const rate=(n,d)=>d?n/d:null
const distinct=(a,name)=>new Set(a.map(e=>e[name]).filter(Boolean)).size
const empty=()=>({attempts:0,incorrect:0,assisted:0,assistedCorrect:0,independent:0,correct:0,
 distinct:0,hints:0,demos:0,reveals:0,reassessments:0,retention:0,retained:0,stage:0,
 sample:[],misconceptions:{},contexts:{},levels:{},sec:0})
export function estimate(db,k,now=Date.now(),config={}){
 const limits={...thresholds,...db?.thresholds,...config}
 const a=db?.profiles?.[canonical(k)]||empty(),sample=a.sample.slice(-limits.window)
 const n=sample.length,good=sample.filter(e=>e.ok),recent=sample.slice(-5)
 const days=distinct(good,'date'),sessions=distinct(good,'session'),contexts=distinct(good,'context')
 const accuracy=rate(good.length,n),historical=rate(a.correct,a.independent)
 const atLevel=good.filter(e=>e.level>=limits.minLevel).length
 const adequate=n>=limits.minMastered&&days>=limits.days&&sessions>=limits.sessions&&contexts>=limits.contexts&&atLevel>=limits.minAtLevel
 const proficient=n>=limits.minProficient&&accuracy>=limits.proficient
 const mastered=proficient&&accuracy>=limits.mastered&&adequate&&a.lastRetained===true&&!a.consolidate
 const due=!!a.next&&now>=a.next
 const status=due?'Review due':mastered?'Mastered':proficient?'Proficient':
  !a.attempts?'Not assessed':good.length?'Developing':'Emerging'
 const confidence=Math.round(100*Math.min(1,n/limits.minMastered)*
  (.4+.2*Math.min(1,days/limits.days)+.2*Math.min(1,contexts/limits.contexts)+.2*Number(a.retention>0)))
 return {...a,n,accuracy,historical,recent:rate(recent.filter(e=>e.ok).length,recent.length),
  assistedAccuracy:rate(a.assistedCorrect,a.assisted),days,sessions,contextCount:contexts,
  confidence,status,mastered,due,proficient,estimate:rate(good.length+1,n+2)}
}
export function recordHelp(db,meta,kind,at=Date.now()){
 const a=(db.profiles??={})[canonical(meta.k)]??=empty()
 if(!meta.automatic)a.lastHelp=Math.max(a.lastHelp||0,at)
 if(kind==='hint')a.hints++
 if(kind==='example')a.demos++
 if(!a.next)a.next=at+DAY
}
function snapshot(db,e){
 const date=day(e.at),rows=db.snapshots??={}
 const code=date+'/'+e.mode+'/'+(Number.isInteger(+e.k)?'Maths':'English')+'/'+e.level
 const row=rows[code]??={attempts:0,sec:0,independent:0,correct:0,assisted:0,assistedCorrect:0}
 row.sec+=e.sec||0
 if(e.ok!=null&&!e.skipped&&!e.expired){
  row.attempts++
  if(e.assessment){row.independent++;row.correct+=Number(e.independent)}
  if(e.help||e.initial){row.assisted++;row.assistedCorrect+=Number(e.ok)}
 }
}
export function track(db,e,legacy=false){
 const k=canonical(e.k),a=(db.profiles??={})[k]??=empty()
 const limits={...thresholds,...db.thresholds}
 const now=e.at,date=day(now)
 const before=estimate(db,k,now)
 const priorDifficulty=a.sample.slice(-5).some(r=>!r.ok&&r.session&&r.session!==e.session&&r.level<=e.level)
 a.sec+=e.sec||0
 a.last=now
 if(e.ok==null||e.skipped||e.expired){snapshot(db,e);return}
 a.attempts++
 if(!e.repeat)a.distinct++
 if(!e.ok||e.initial)a.incorrect++
 if(e.help||e.initial){a.assisted++;a.assistedCorrect+=Number(e.ok)}
 if(e.reassessment)a.reassessments++
 if(e.revealed)a.reveals++
 if(legacy===true){a.hints+=Number(e.hints??!!e.help);a.demos+=Number(e.demos||0)}
 const context=e.mode+' · '+e.context
 const stats=a.contexts[context]??={attempts:0,independent:0,correct:0}
 stats.attempts++
 const tier=a.levels[e.level]??={attempts:0,independent:0,correct:0}
 tier.attempts++
 if(e.error&&e.error!=='__proto__')a.misconceptions[e.error]=(Number(a.misconceptions[e.error])||0)+1
 // A retry can contribute a failed first attempt and an assisted correction.
 e.assessment=!e.repeat&&!e.learn&&!e.skipped&&!e.expired&&!e.conflicted&&(!e.help||e.initialHelp===false)
 e.independent=!!(e.assessment&&e.ok&&e.first&&!e.initial)
 if(e.conflicted){
  e.newMastery=e.retainedMastery=e.improved=false
  delete e.retention
 }
 if(e.assessment){
  for(const counts of [a,stats,tier]){counts.independent++;counts.correct+=Number(e.independent)}
  const previous=a.sample.at(-1)
  const delayed=before.due&&previous&&previous.date!==date&&now-(a.lastHelp||0)>=DAY&&
   now-(a.lastPractice||0)>=DAY&&!e.reassessment&&!legacy
  if(delayed){
   e.retention=e.independent
   a.retention++
   a.lastRetained=e.independent
   if(e.independent){a.retained++;a.stage=Math.min(limits.intervals.length-1,a.stage+1)}
  }
  if(!e.independent){
   a.stage=0
   a.consolidate=true
   a.lastRetained=false
  }else if(delayed)a.consolidate=false
  if(!a.next||delayed||!e.independent||!previous)a.next=now+limits.intervals[a.stage]*DAY
  if(e.reassessment)a.lastPractice=now
  a.sample.push({date,session:e.session,context,level:e.level,ok:e.independent})
  if(a.sample.length>limits.window)a.sample.shift()
 }else if(!e.repeat&&!e.skipped){
  a.lastPractice=now
  a.next=Math.min(a.next||Infinity,now+DAY)
 }
 if(!a.next)a.next=now+DAY
 const after=estimate(db,k,now)
 if(!legacy){
  e.previouslyMastered=!!a.masteredAt
  e.newMastery=!!(e.independent&&after.mastered&&!a.masteredAt)
  e.retainedMastery=!!(e.retention&&a.masteredAt&&after.mastered)
  e.improved=!!(e.independent&&priorDifficulty&&before.n>=2&&before.recent<.8&&after.recent>before.recent)
  if(e.newMastery){a.masteredAt=now;a.masteryLevel=e.level}
 }
 e.status=after.status
 snapshot(db,e)
}
// Version 2 saves may contain pre-overhaul rows. Retain them as recorded,
// without inferring a delayed check or awarding a retrospective bonus.
export function migrate(p){
 const db=p.learning
 if(!db||db.schema===3)return p
 db.schema=3
 db.seen??={}
 for(const r of p.english?.log||[])if(Number.isInteger(r.id))db.seen['bank.'+r.id]=true
 for(const [index,e] of db.events.entries()){
  if(!e||typeof e!=='object'||!Number.isFinite(e.at))throw Error('Invalid learning event')
  e.id??='old-'+e.at+'-'+index
  e.key??=e.prompt||e.id
  rememberLegacy(db,e)
  e.first??=e.ok
  e.repeat=!!db.seen[e.key]
  db.seen[e.key]=true
  track(db,e,true)
 }
 return p
}
