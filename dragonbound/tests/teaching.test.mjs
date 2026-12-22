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

import {language} from '../language.mjs'
import {adaptive} from '../adaptive.mjs'
test('English spelling tiles, option order and session labels cannot manufacture fresh assessments',()=>{
 const q=language('spelling',1,4567)
 assert.notEqual(q.tiles,q.answer)
 assert.equal([...q.tiles].sort().join(''),[...q.answer].sort().join(''))
 assert.equal(identity(q),identity({bankId:q.bankId,prompt:'Listen to the reader'}))
 const pick={prompt:'Choose a verb',options:['ask','desk','box']}
 assert.equal(identity(pick),identity({...pick,options:pick.options.slice().reverse(),session:12}))
})
test('elapsed examples respect the hour and midnight boundaries at all levels',()=>{
 for(let l=1;l<=5;l++)for(let seed=0;seed<120;seed++){
  for(const k of [3,4,5]){
   const {start,end}=adaptive(k,seed,l).visual
   assert.equal(Math.floor(start/60)===Math.floor(end/60),k===4)
   assert.equal(end>=1440,k===5)
  }
 }
})
test('examples use the displayed measures and provide an accessible construction',()=>{
 for(const k of [0,3,4,5,6,9,10,11,21,23,68,70,71,72,73,74,75,76]){
  const q=task(k,2,4567)
  assert.match(exampleHTML(q,k),/role="img" aria-label=/,String(k))
 }
 for(const k of [22,25,26,27,28,31,33,49,58,71,76]){
  const q=task(k,3,123456)
  assert.match(worked(q),/[+×÷−]/,String(k))
 }
})

import {varyContext,diagnose} from '../guided.mjs'
test('a new story varies review context without awarding credit for the same numbers',()=>{
 for(const k of [0,1,3,4,5,6,8,9,10,11,18,19,21,23,25,31,58,59]){
  const original=task(k,2,4787)
  const review=varyContext(structuredClone(original))
  assert.notEqual(review.prompt,original.prompt)
  assert.equal(identity(review),identity(original))
  assert.ok(check(review,review.answer))
 }
 assert.equal(diagnose({id:18,prompt:'Convert 3 minutes and 4 seconds into seconds.',answer:'184'},'304'),'using 100 seconds per minute')
})
