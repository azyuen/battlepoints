import {voidKeys} from './voidlands.mjs'
import {emberKeys} from './emberfall.mjs'
import {frostKeys} from './frostveil-v3.mjs'
import {elderKeys} from './elderwood.mjs'
import {crystalKeys} from './crystaldeep.mjs'
import {duneKeys} from './dunewatch.mjs'
import {WINDHAVEN,SKYFORGE,CLOUDSPIRE,STORMHEART} from './windhaven.mjs'
import {skills} from './content.mjs'
import {dungeons} from './dungeons.mjs'
import {estimate,day,canonical,DAY} from './progress.mjs'
import {planFor,inScope,realmFor,subjectOf,levelRange} from './policy.mjs'

export const englishSkills=['grammar','spelling','vocab','reading','inference','craft','ideas','writing']
export const allSkills=[...skills.map((_,i)=>i).filter(i=>canonical(i)===String(i)),...englishSkills]
const prerequisite={1:0,3:4,5:3,14:6,19:4,22:21,23:22,24:22,25:21,26:22,27:26,28:21,31:25,
 33:25,34:25,49:22,51:28,57:53,58:56,64:25,65:58,70:10,76:11,80:79,89:86,92:93,98:92,99:92,inference:'reading',craft:'grammar'}
export const foundation=k=>prerequisite[canonical(k)]
const regions={Voidlands:voidKeys,Emberfall:emberKeys,Dunewatch:duneKeys,Crystaldeep:crystalKeys,Elderwood:elderKeys,
 Stormreach:[WINDHAVEN,SKYFORGE,CLOUDSPIRE,STORMHEART],Frostveil:frostKeys}
export const catalog=Object.fromEntries(Object.entries(regions).flatMap(([realm,ids])=>
 ids.map(key=>[key,{...dungeons[key],realm}])))
export function locationFor(k){
 const realm=realmFor(k)
 const key=Object.keys(catalog).find(d=>catalog[d].realm===realm&&catalog[d].skills?.some(x=>canonical(x)===canonical(k)))
 return {realm,dungeon:key,name:catalog[key]?.title||subjectOf(k)+' Learning Hub'}
}
const priorityGroups={'Analogue clocks':[0,1,2,16],'Elapsed time':[3,4,5,18,19],'Measurement':[6,7,9,10,11,15,67],'Mathematical reasoning':[12,13,14,96,97,99]}
export {priorityGroups as groups}
export function priority(p,k,now=Date.now()){
 const settings=p.learning?.settings||{}
 const group=Object.keys(priorityGroups).find(g=>priorityGroups[g].includes(+k))
 for(const id of [canonical(k),k,group]){
  const rule=settings[id]
  if(rule&&(!rule.until||rule.until>=day(now)))return rule.weight
 }
 return p.priority?.includes(+k)?3:1
}
export function appropriate(p,k,opts={},now=Date.now()){
 if(!priority(p,k,now)||!priority(p,subjectOf(k),now)||!priority(p,opts.realm||realmFor(k),now))return false
 return inScope(planFor(p,now),k,{...opts,catalog})
}
export function recommendations(p,now=Date.now()){
 const scores=allSkills.filter(k=>appropriate(p,k,{},now)).map(k=>{
  const a=estimate(p.learning,k,now),raw=p.skills?.[k],oldErrors=raw?.incorrect||0
  const [min,max]=levelRange(p,k,now)
  const level=Math.min(max,Math.max(min,p.learning?.levels?.[k]||raw?.difficulty||1))
  const error=Object.entries(a.misconceptions).sort((a,b)=>b[1]-a[1])[0]?.[0]
  const weak=a.consolidate||a.attempts>0&&(a.recent??0)<.8||!a.attempts&&oldErrors>0
  const stretch=level>=3||a.proficient||[89,92,98,99,'inference'].includes(k)
  const score=(priority(p,k,now)*4+(a.due?10:0)+(weak?8:0)+(error?2:0)+Math.min(oldErrors,3)+
   (a.last?Math.min(3,(now-a.last)/DAY):0))
  return {k,level,weak,due:a.due,stretch,score,...locationFor(k),
   reason:a.due?'Check what stayed with you after a break.':weak?error?'Revisit '+error+'.':'Build consistency after a tricky attempt.':
    stretch?'Apply a stronger skill in a different setting.':a.attempts?'Practise in a new context.':'Try a first independent check.'}
 })
 for(const row of scores.filter(x=>x.weak)){
  const base=scores.find(x=>x.k===foundation(row.k))
  if(base&&!estimate(p.learning,base.k,now).proficient){base.score+=5;base.weak=true;base.reason='Build the foundation for '+(skills[row.k]||row.k)+'.'}
 }
 return scores.sort((a,b)=>b.score-a.score)
}
export function buildQuest(p,now=Date.now()){
 const plan=planFor(p,now),pool=recommendations(p,now).filter(o=>!['ideas','writing'].includes(o.k)||plan.skills.includes(o.k))
 const size=plan.target||10,date=day(now)
 const weights=plan.weights.map(x=>x*size/100),counts=weights.map(Math.floor)
 while(counts.reduce((a,b)=>a+b,0)<size){
  const remaining=weights.map((x,i)=>x-counts[i])
  counts[remaining.indexOf(Math.max(...remaining))]++
 }
 // Rotate equally useful first checks each day. Favour a mix of subjects
 // when no previous work distinguishes the candidates.
 const offset=Math.floor(Date.parse(date)/DAY)
 const tie=new Map(pool.map(({k},i)=>[k,((i*37+offset*13)%pool.length)/pool.length]))
 const tasks=[]
 for(const [i,count] of counts.entries()){
  const type=['foundation','review','extension'][i]
  const weight=x=>x.score+tie.get(x.k)+(subjectOf(x.k)==='English'&&!tasks.some(t=>subjectOf(t.k)==='English') ? .75 : 0)+(i===0?x.weak?40:foundation(x.k)!=null?1:0:i===1?x.due?50:x.score>4?10:0:x.stretch?50:0)-
    12*tasks.filter(t=>t.k===x.k).length
  for(let j=0;j<count&&pool.length;j++){
   const chosen=pool.slice().sort((a,b)=>weight(b)-weight(a))[0]
   tasks.push({...chosen,type})
  }
 }
 return {date,mode:plan.mode,settings:JSON.stringify([plan,p.learning?.settings||{}]),minutes:plan.minutes,target:plan.target,tasks}
}
export function daily(p,now=Date.now()){
 const db=p.learning,plan=planFor(p,now)
 const old=db?.quest
 if(old?.date===day(now)&&old.settings===JSON.stringify([plan,db.settings]))return old
 return buildQuest(p,now)
}
export function progress(p,now=Date.now()){
 const quest=daily(p,now)
 const rows=(p.learning?.events||[]).filter(e=>day(e.at)===quest.date&&!e.skipped&&!e.expired&&
  appropriate(p,e.k,{level:e.level,realm:e.realm,dungeon:e.dungeon},now))
 const pending=quest.tasks.slice(),mistakes={},deferred=new Set()
 let correct=0,sec=0,attempts=0
 for(const e of rows){
  const key=canonical(e.k)
  const index=pending.findIndex(t=>canonical(t.k)===key)
  if(!quest.tasks.some(t=>canonical(t.k)===key)&&!(e.quest===quest.date))continue
  sec+=e.sec
  if(e.ok==null){
   // Completing one revision is a sustained objective. Never require a
   // separate essay for every automatically allocated short question.
   if(e.revised&&index>=0)for(let i=pending.length-1;i>=0;i--)if(canonical(pending[i].k)===key)pending.splice(i,1)
   continue
  }
  attempts++
  if(e.independent){correct++;if(index>=0)pending.splice(index,1)}
  else if(!e.repeat&&(mistakes[key]=(mistakes[key]||0)+1)>=2){
   deferred.add(key)
   for(let i=pending.length-1;i>=0;i--)if(canonical(pending[i].k)===key)pending.splice(i,1)
  }
 }
 const total=quest.tasks.length,done=total-pending.length
 const stopped=sec>=quest.minutes*60||attempts>=Math.max(8,2*total)
 const complete=!!total&&(!pending.length||stopped||quest.target>0&&correct>=quest.target)
 return {quest,correct,total,done,attempts,pending,sec,stopped,complete,deferred:[...deferred]}
}
export function allowed(p,k,opts={},now=Date.now()){
 if(!appropriate(p,k,opts,now))return false
 if(planFor(p,now).mode!=='guided')return true
 const a=progress(p,now)
 return a.complete||a.pending.some(t=>canonical(t.k)===canonical(k))||!!opts.prerequisite&&a.deferred.some(x=>canonical(foundation(x))===canonical(k))
}
export function adventureAllowed(p,dungeon,realm,subject,now=Date.now()){
 const plan=planFor(p,now)
 return !!priority(p,realm,now)&&!!priority(p,subject,now)&&(plan.mode!=='focused'||
  (!plan.subjects.length||plan.subjects.includes(subject))&&(!plan.realms.length||plan.realms.includes(realm))&&
  (!plan.dungeons.length||plan.dungeons.includes(dungeon)))
}
