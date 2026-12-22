import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh,validate} from '../state.mjs'
import {DAY,estimate} from '../progress.mjs'
import {log,level,recordEvent} from '../learning.mjs'
import {present,support,identity} from '../teaching.mjs'
const date=Date.UTC(2026,3,1)
function mark(p,i,extra={}){
 return recordEvent(p,{k:23,key:'q'+i,level:2,session:'first',ok:true,context:'guided',at:date,...extra})
}
test('one skill across aliases and modules, multiple days, independent retention and sample minimum',()=>{
 const p=fresh()
 for(let i=0;i<9;i++)mark(p,i)
 assert.equal(estimate(p.learning,45,date).status,'Proficient')
 const row=mark(p,9,{k:45,mode:'Dragonbound',session:'next',context:'Skyforge',at:date+DAY})
 assert.ok(row.newMastery&&row.retention)
 assert.equal(estimate(p.learning,23,date+DAY).status,'Mastered')
 assert.equal(estimate(p.learning,23,date+4*DAY).status,'Review due')
 const failed=mark(p,10,{at:date+4*DAY,ok:false})
 assert.equal(failed.retention,false)
 const a=estimate(p.learning,23,date+4*DAY)
 assert.equal(a.next,date+5*DAY)
 assert.ok(a.masteredAt&&a.consolidate&&!a.mastered)
 assert.equal(a.status,'Proficient')
})
test('minimum difficulty, 80/90 thresholds, duplicate and immediate transfer safeguards',()=>{
 const p=fresh()
 for(let i=0;i<5;i++)mark(p,i,{ok:i!==0})
 assert.equal(estimate(p.learning,23,date).status,'Proficient')
 for(let i=5;i<10;i++)mark(p,i,{session:'second',at:date+DAY,context:'different',reassessment:true})
 assert.equal(estimate(p.learning,23,date+DAY).status,'Review due')
 assert.ok(!mark(p,8,{at:date+DAY}).independent)
 assert.equal(estimate(p.learning,23,date+DAY).independent,10)
 assert.ok(!estimate(p.learning,23,date+DAY,{minLevel:3}).mastered)
 for(let i=10;i<28;i++)mark(p,i,{help:true})
 assert.equal(estimate(p.learning,23,date+DAY).assisted,18)
 assert.equal(estimate(p.learning,23,date+DAY).independent,10)
})
test('difficulty is local and the review intervals increase only on delayed checks',()=>{
 const p=fresh()
 for(let i=0;i<3;i++)mark(p,i,{level:1})
 assert.equal(level(p,45),2)
 assert.equal(level(p,18),1)
 let now=date
 for(const [i,days] of [1,3,7,14,30].entries()){
  const a=estimate(p.learning,45,now)
  assert.equal(a.next-now,days*DAY)
  now=a.next
  assert.ok(mark(p,i+4,{at:now}).retention)
 }
 for(let i=0;i<3;i++)mark(p,87+i,{level:level(p,23),ok:false,at:now})
 assert.equal(level(p,18),1)
})
test('a saved hint survives a new session, a different module and rolling history expiry',()=>{
 let p=fresh()
 const q={prompt:'Find a third of eighteen'}
 present(p,q,q)
 support(p,q,q,'hint',{k:23})
 p=validate(JSON.parse(JSON.stringify(p)))
 for(let i=0;i<490;i++)mark(p,i)
 const attempt=mark(p,5,{key:identity(q),mode:'Dragonbound'})
 assert.ok(attempt.repeat&&!attempt.independent)
 assert.equal(p.learning.events.length,480)
 assert.equal(estimate(p.learning,23,date).hints,1)
})
test('old saves keep profile, inventory, history and settings without retrospective mastery',()=>{
 const p=fresh()
 p.inventory.push('Rare · Prism Fang')
 p.xp=111;p.bp=49
 const db=log(p);delete db.schema
 db.events.push({k:'45',at:date,level:2,ok:true,key:'a',context:'old'})
 db.settings[45]={weight:4}
 const restored=validate(structuredClone(p))
 assert.equal(restored.bp,49)
 assert.deepEqual(restored.inventory,p.inventory)
 assert.deepEqual(restored.learning.settings,db.settings)
 assert.equal(estimate(restored.learning,23,date).status,'Developing')
 assert.deepEqual(validate(structuredClone(restored)),restored)
})
test('version 2 signatures retire old Hub and realm questions without revealing the answers',()=>{
 const p=fresh(),db=log(p)
 delete db.schema
 const hub={prompt:'Read the clock',diagram:{clock:515}},room={story:'Read the dial',clock:550,fields:[{label:'Bell'}]}
 for(const data of [[hub.prompt,hub.diagram],[room.story,room.clock,null,null,null,null,null,[550]]]){
  db.events.push({at:date,mode:'Hub',context:'practice',k:1,level:1,ok:true,key:JSON.stringify(data)})
 }
 const migrated=validate(structuredClone(p))
 assert.ok(present(migrated,hub,{}).repeat)
 assert.ok(present(migrated,room,{}).repeat)
 assert.ok(!present(migrated,{...hub,diagram:{clock:510}},{}).repeat)
})
test('a skipped or expired item earns nothing, including after a reload',()=>{
 const p=fresh()
 mark(p,1,{skipped:true})
 mark(p,2,{expired:true})
 const a=estimate(p.learning,23,date)
 assert.equal(a.status,'Not assessed')
 assert.equal(a.attempts,0)
 assert.ok(!mark(validate(structuredClone(p)),1).independent)
})
test('a first miss counts even when the retry works, and the hint is counted once',()=>{
 const p=fresh(),q={prompt:'Find the missing part'},ticket=present(p,q,q)
 support(p,q,q,'hint',{k:23,automatic:true})
 const row=mark(p,0,{key:ticket.key,ticket,first:false,initialHelp:false,initial:'4',answer:'5',ok:true})
 assert.ok(row.assessment&&!row.independent)
 const a=estimate(p.learning,23)
 assert.deepEqual([a.independent,a.correct,a.assisted,a.assistedCorrect,a.hints],[1,0,1,1,1])
})
