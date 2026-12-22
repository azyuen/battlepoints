// The chosen save owns the character and wallet. Never sum balances or grant a
// second chest. A discarded branch can still contain irreversible disclosures.
import {day,migrate,canonical,track,recordHelp} from './progress.mjs'
import {log} from './learning.mjs'

export function reconcile(chosen,other,policy=chosen){
 const p=migrate(structuredClone(chosen))
 const src=migrate(structuredClone(other)).learning
 if(policy.schoolCombatPin)p.schoolCombatPin=policy.schoolCombatPin
 if(!src&&!policy.learning)return p
 const db=log(p)
 if(policy.learning){
  db.settings=policy.learning.settings
  if(policy.learning.plan)db.plan=policy.learning.plan
  else delete db.plan
  db.policyAt=policy.learning.policyAt
 }
 if(!src)return p
 if(src.legacySeen)db.legacySeen={...db.legacySeen,...src.legacySeen}
 const seen=db.seen??={},disclosures=new Set(),retired=new Set(Object.keys(seen))
 for(const piece of src.portfolio){
  const current=db.portfolio.find(p=>p.id===piece.id)
  if(!current){db.portfolio.push(piece);continue}
  for(const version of piece.versions){
   const existing=current.versions.find(v=>v.at===version.at&&v.text===version.text)
   if(!existing)current.versions.push(version)
   else{
    if(!existing.reader&&version.reader)existing.reader=version.reader
    if(!existing.ai&&version.ai)existing.ai=version.ai
   }
  }
  current.versions.sort((a,b)=>a.at-b.at)
 }
 const sessions=new Set(db.sessions.map(s=>s.id))
 db.sessions=[...db.sessions,...src.sessions.filter(s=>!sessions.has(s.id))].sort((a,b)=>b.at-a.at).slice(0,120)
 for(const [key,value] of Object.entries(src.seen||{})){
  if(value==='guided'){
   if(seen[key]!=='guided'&&retired.has(key))disclosures.add(key)
   seen[key]=value
  }else if(seen[key]==='guided')continue
  else if(!Object.hasOwn(seen,key))seen[key]=value
  else if(value!==seen[key])seen[key]=true
 }
 const ids=new Set(db.events.map(e=>e.id))
 const oldest=db.events.length>=480?db.events[0].at:-Infinity
 const extra=src.events.filter(e=>!ids.has(e.id)&&!(retired.has(e.key)&&e.at<oldest))
 const helpIds=new Set(db.support?.map(r=>r.id))
 const help=(src.support||[]).filter(r=>!helpIds.has(r.id))
 const affected=new Set([...disclosures,...help.map(r=>r.key)])
 const priorHelp=new Set((db.support||[]).flatMap(r=>[r.key,r.example]))
 for(const e of extra)if(priorHelp.has(e.key)||retired.has(e.key)&&seen[e.key]==='guided'&&!e.help)affected.add(e.key)
 for(const row of help)if(row.example)affected.add(row.example)
 const keys=new Set(db.events.map(e=>e.key))
 for(const e of extra)if(keys.has(e.key))affected.add(e.key)
 // Conflicting assistance invalidates the assessment, even if the help
 // arrived from an offline device after the apparent success.
 const affectedSkills=new Set()
 for(const e of db.events)if(affected.has(e.key)&&e.assessment){
  const bucket=db.snapshots?.[day(e.at)+'/'+e.mode+'/'+(Number.isInteger(+e.k)?'Maths':'English')+'/'+e.level]
  if(bucket){bucket.independent--;bucket.correct-=Number(e.independent)}
  e.conflicted=true
  affectedSkills.add(canonical(e.k))
 }
 for(const e of extra){
  if(keys.has(e.key)||affected.has(e.key))e.conflicted=true
  track(db,e,'merge')
  db.events.push(e)
 }
 for(const r of help)if(!affectedSkills.has(canonical(r.k)))recordHelp(db,r,r.kind,r.at)
 if(help.length)db.support=[...(db.support||[]),...help].sort((x,y)=>x.at-y.at).slice(-240)
 if(extra.length)db.events.sort((x,y)=>x.at-y.at)
 if(affectedSkills.size){
  // Re-evaluate only affected skills. Keep lifetime aggregates for all others.
  const rebuilt={thresholds:db.thresholds}
  for(const e of db.events)if(affectedSkills.has(canonical(e.k))){
   e.newMastery=e.retainedMastery=false
   track(rebuilt,e)
  }
  for(const r of db.support||[])if(affectedSkills.has(canonical(r.k)))recordHelp(rebuilt,r,r.kind,r.at)
  Object.assign(db.profiles,rebuilt.profiles)
 }
 db.events=db.events.slice(-480)
 const claims={...src.claims,...db.claims}
 if(Object.keys(claims).length)db.claims=claims
 for(const name of ['english','maths']){
  const awards=other[name]?.rewards||[]
  for(const a of p[name]?.rewards||[]){
   const match=awards.find(b=>b.opened&&(a.session&&b.session===a.session||a.day===b.day&&a.chest&&b.chest))
   if(match&&!a.opened){a.opened=match.opened;a.prize=match.prize}
  }
 }
 return p
}
