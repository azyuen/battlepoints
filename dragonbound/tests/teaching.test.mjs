import {test} from 'node:test'
import assert from 'node:assert/strict'
import {task,check} from '../study-maths.mjs'
import {fresh,newRun,validate} from '../state.mjs'
import {expedition,dungeons} from '../dungeons.mjs'
import {openSet,question,submit,teach} from '../mastery.mjs'
import {distinct,alternative,exampleHTML,identity,exposed,worked} from '../teaching.mjs'
import {time} from '../math.mjs'

test('all Hub templates can teach a different answer at each level',()=>{
 for(let id=0;id<100;id++)for(let l=1;l<=5;l++){
  const q=task(id,l,987654),alt=alternative(q,n=>task(id,l,n),undefined,1234)?.q
  assert.ok(alt&&distinct(q,alt),id+' level '+l)
  assert.ok(check(alt,alt.answer))
  assert.doesNotMatch(exampleHTML(alt,id),/NaN|undefined|Infinity/)
 }
 assert.match(worked(task(23,2,789)),/Divide both/)
})
test('a worked clock replaces the slot and never renders from the active answer',()=>{
 const p=fresh(),r=p.run=newRun(p,'snowfall-village'),base=expedition(r)[0]
 openSet(p,base)
 const q=question(r,base)
 r.draft={0:'unfinished'}
 teach(p,base,'hint')
 const ex=teach(p,base,'example'),next=question(r,base)
 assert.ok(distinct(q,ex)&&distinct(ex,next))
 assert.notEqual(identity(q),identity(next))
 assert.doesNotMatch(exampleHTML(ex,0),new RegExp('(^|[^0-9])'+time(q.clock)))
 assert.ok(exposed(p,q)&&exposed(p,ex))
 assert.deepEqual(r.draft,{})
 assert.deepEqual(p.learning.support.map(x=>x.kind),['hint','example'])
 const copy=validate(JSON.parse(JSON.stringify(p)))
 copy.run.draft={0:time(next.fields[0].value)}
 assert.ok(submit(copy,next))
 assert.ok(copy.learning.events[0].independent&&copy.learning.events[0].reassessment)
})
test('all realm templates produce a different worked question or fail closed on a limited bank',()=>{
 for(const key of Object.keys(dungeons)){
  const p=fresh(),r=p.run=newRun(p,key)
  for(const [step,base] of expedition(r).entries()){
   r.step=step;delete r.set
   const set=openSet(p,base)
   const q=question(r,base),ex=teach(p,base,'example')
   if(ex)assert.ok(distinct(q,ex))
   if(set.reassessment)assert.notEqual(identity(q),identity(question(r,base)))
   else if(ex)assert.ok(set.ticket.assisted)
  }
 }
})
