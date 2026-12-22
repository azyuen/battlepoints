import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh,validate} from '../state.mjs'
import {log,recordEvent,allowed,estimate} from '../learning.mjs'
import {validatePlan} from '../policy.mjs'
import {present,support,identity} from '../teaching.mjs'
import {reconcile} from '../reconcile.mjs'
test('neither device choice restores independence after help, weakens a cloud policy or sums balances',()=>{
 const device=fresh(),task={prompt:'Convert 120 minutes into hours.'}
 const ticket=present(device,task,task),remote=structuredClone(device)
 remote.schoolCombatPin={hash:'verifier',salt:'salt'}
 log(remote).plan=validatePlan({mode:'focused',skills:['18']})
 support(remote,task,structuredClone(task),'hint',{k:18})
 recordEvent(device,{k:18,ticket,key:identity(task),ok:true})
 device.bp=90;remote.bp=44
 for(const chosen of [device,remote]){
  const merged=validate(reconcile(chosen,chosen===device?remote:device,remote))
  assert.equal(merged.bp,chosen.bp)
  assert.deepEqual(merged.schoolCombatPin,remote.schoolCombatPin)
  assert.ok(!allowed(merged,3))
  assert.equal(estimate(merged.learning,18).correct,0)
  assert.equal(merged.learning.support.length,1)
  assert.ok(!recordEvent(merged,{k:18,key:identity(task),ok:true}).independent)
 }
})
test('sync preserves unsubmitted exposed content and opened chest state',()=>{
 const a=fresh(),q={prompt:'Measure the perimeter'}
 a.maths={history:[],run:null,rewards:[{day:'today',chest:true,session:'same'}]}
 const b=structuredClone(a)
 support(b,q,q,'example',{k:9},{prompt:'Different perimeter'})
 b.maths.rewards[0].opened=Date.now()
 const merged=reconcile(a,b)
 assert.ok(merged.maths.rewards[0].opened)
 assert.ok(!recordEvent(merged,{key:identity(q),k:9,ok:true}).independent)
})
test('conflict handling survives support history rotation and keeps writing versions',()=>{
 const left=fresh(),q={prompt:'Convert minutes to seconds.'},ticket=present(left,q,q)
 const right=structuredClone(left)
 recordEvent(left,{k:18,ticket,key:ticket.key,ok:true})
 support(right,q,structuredClone(q),'hint',{k:18})
 for(let i=0;i<245;i++)support(right,{prompt:'Extra '+i},{},'hint',{k:3})
 assert.equal(right.learning.support.length,240)
 const piece={id:'story',versions:[{at:1,text:'First draft'}]}
 left.learning.portfolio.push(structuredClone(piece))
 right.learning.portfolio.push({...piece,versions:[...piece.versions,{at:2,text:'A revision'}]})
 for(const a of [left,right]){
  const b=a===left?right:left
  const s=reconcile(a,b)
  assert.equal(estimate(s.learning,18).correct,0)
  assert.equal(s.learning.portfolio[0].versions.length,2)
  assert.equal(reconcile(s,b).learning.portfolio[0].versions.length,2)
 }
})
