import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh,newRun,claim,validate} from '../state.mjs'
import {expedition} from '../dungeons.mjs'
import {frostKeys} from '../frostveil-v3.mjs'
import {elderKeys} from '../elderwood.mjs'
import {crystalKeys} from '../crystaldeep.mjs'
import {duneKeys} from '../dunewatch.mjs'
import {emberKeys} from '../emberfall.mjs'
import {voidKeys} from '../voidlands.mjs'
import {WINDHAVEN,SKYFORGE,CLOUDSPIRE,STORMHEART} from '../windhaven.mjs'
import {openSet,question,submit,advance} from '../mastery.mjs'
import {log,priority,allowed,choose,combatReady,evidence,recordEvent,level,day} from '../learning.mjs'
import {reward} from '../guided.mjs'
import {review,createPiece} from '../workshop.mjs'
const realms={grammar:frostKeys,vocab:elderKeys,spelling:[WINDHAVEN,SKYFORGE,CLOUDSPIRE,STORMHEART],reading:crystalKeys,inference:duneKeys,craft:emberKeys}
for(const [skill,keys] of [...Object.entries(realms),['inference',voidKeys]])test('English clears all rooms and preserves maths for '+keys[0],()=>{
 for(const key of keys){
  const s=fresh()
  s.subject='English'
  s.parkedRun=newRun(s,'snowfall-village')
  const r=s.run=newRun(s,key)
  r.language=skill
  const rooms=expedition(r)
  for(const [step,base] of rooms.entries()){
   r.step=step;delete r.set;r.cleared=false
   const t=openSet(s,base)
   for(let i=0;i<t.seeds.length;i++){
    const q=question(r,base)
    r.draft={0:q.fields[0].value}
    assert(submit(s,q));assert(!submit(s,q))
    assert(t.answers.at(-1).ok)
    assert(advance(s,base))
   }
   assert(r.cleared)
   validate(JSON.parse(JSON.stringify(s)))
  }
  assert(claim(s));assert(!claim(s))
  assert.equal(s.history[0].subject,'English')
  assert(s.bp>0);assert.deepEqual(s.skills,{})
  assert.equal(s.parkedRun.step,0)
 }
})
test('weak evidence, spaced transfer, adaptive progression and time restrictions',()=>{
 const p=fresh(),db=log(p)
 assert.equal(evidence([]).status,'Gathering evidence')
 db.settings.grammar={weight:0,until:'2020-01-01'}
 assert.equal(priority(p,'grammar',Date.parse('2020-01-01')),0)
 assert(allowed(p,'grammar'))
 db.settings.minutes={weight:5}
 db.settings.English={weight:0}
 assert.equal(choose(p,['grammar']),undefined)
 assert(!combatReady(p))
 for(let i=0;i<7;i++)recordEvent(p,{k:'grammar',at:Date.now()-(i?0:86400000),level:1,ok:true,sec:55,key:String(i),context:i?'a':'b'})
 assert.equal(level(p,'grammar'),2)
 assert.equal(evidence(db.events).status,'Secure')
 assert(combatReady(p))
 assert.equal(evidence(Array(10).fill(db.events[0])).n,1)
})
test('rewards deduplicate and require independent effort',()=>{
 const p=fresh(),s={id:'guided',subject:'English',sec:700}
 p.english={}
 const rows=Array.from({length:6},(_,i)=>({sec:20,first:true,key:String(i),level:3}))
 assert(!reward(p,s,rows.map(e=>({...e,help:true}))))
 assert(reward(p,s,rows).chest)
 assert(!reward(p,s,rows))
 assert(!reward(p,{...s,id:'again'},rows))
 assert.equal(p.bp,30)
})
test('editing checks identify evidence without manufacturing a grade',()=>{
 const report=review('teh bird flew away',createPiece('Narrative',0))
 assert.match(report.checks.Spelling,/teh/)
 assert.match(report.checks['Grammar and punctuation'],/capital/)
 assert.equal(Object.keys(report.checks).length,9)
})
import {updateWriting,rubric} from '../workshop.mjs'
test('reader evidence directs the next writing focus independently of mechanics',()=>{
 const db=log(fresh())
 const bands=Object.fromEntries(Object.keys(rubric).map(k=>[k,'Independent']))
 bands.Support='Developing'
 db.portfolio.push({versions:[{reader:{bands}}]})
 updateWriting(db)
 assert.equal(db.levels.craft,1)
 assert.equal(db.levels.ideas,2)
 assert.deepEqual(db.targets.craft,[rubric.Support])
})
test('priority groups apply across skills and expire independently',()=>{
 const p=fresh(),db=log(p)
 db.settings['Elapsed time']={weight:4}
 db.settings['4']={weight:0}
 assert.equal(priority(p,3),4)
 assert(!allowed(p,4))
 assert.equal(priority(p,8),1)
})
