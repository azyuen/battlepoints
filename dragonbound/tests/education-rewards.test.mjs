import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh,validate} from '../state.mjs'
import {grant,participation,recognise} from '../education-rewards.mjs'
import {reconcile} from '../reconcile.mjs'
import {result} from '../mastery.mjs'

test('one Scholar chest across modules and conflicting wallets',()=>{
 const player=fresh(),other=fresh()
 const receipt={at:Date.now(),session:'quest',bp:30,xp:60,chest:true}
 grant(player,player.maths={rewards:[]},receipt)
 const copy=validate(structuredClone(player))
 assert.equal(grant(copy,copy.english={rewards:[]},{...receipt,session:'english'}),undefined)
 const merged=reconcile(other,player)
 assert.equal(grant(merged,merged.maths={rewards:[]},receipt),undefined)
 assert.equal(copy.bp,30)
})
test('assistance earns a bounded participation grant, bonuses are one-time and easy work diminishes',()=>{
 const p=fresh(),book=p.maths={rewards:[]},rows=[1,2].map(()=>({ok:true,sec:12,help:true}))
 assert.equal(participation(p,book,'help',rows).bp,2)
 assert.equal(participation(p,book,'again',rows),undefined)
 const e={k:45,at:Date.now(),independent:true,improved:true,newMastery:true,retention:true}
 recognise(p,e)
 const balance=p.bp
 assert.equal(balance,18)
 recognise(p,{...e,k:23})
 assert.equal(p.bp,balance)
 const answer={hints:0,demos:0,ok:true,independent:true}
 const set={required:1,level:1,seeds:[5],answers:[answer]}
 const standard=result(set)
 answer.previouslyMastered=true
 assert.ok(result(set).xp<standard.xp)
 answer.retention=true
 assert.equal(result(set).xp,standard.xp)
})

import {recordEvent} from '../learning.mjs'
test('improvement requires a previous difficult session at a comparable tier',()=>{
 for(const [session,level,bonus] of [['first',2,0],['second',1,0],['second',2,2]]){
  const p=fresh()
  for(const i of [1,2])recordEvent(p,{k:6,key:'q'+i,session:'first',ok:i===2,level:2})
  recordEvent(p,{k:6,key:'q3',session,ok:true,level})
  assert.equal(p.bp,bonus)
 }
})
