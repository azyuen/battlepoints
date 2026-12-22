import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh} from '../state.mjs'
import {recordEvent,log,allowed,level,combatReady} from '../learning.mjs'
import {validatePlan,planFor} from '../policy.mjs'
import {daily,buildQuest,progress,adventureAllowed} from '../quests.mjs'
import {DAY} from '../progress.mjs'

test('daily mix prioritises weak skills, reviews, prerequisites and extension',()=>{
 const p=fresh(),at=Date.now()-DAY*2
 recordEvent(p,{k:3,key:'a',at,ok:false,error:'100 minutes per hour'})
 recordEvent(p,{k:23,key:'b',at,ok:true})
 const {tasks}=buildQuest(p)
 assert.deepEqual(['foundation','review','extension'].map(x=>tasks.filter(t=>t.type===x).length),[4,3,3])
 assert.ok(tasks.some(t=>t.k===3)&&tasks.some(t=>t.k===4)&&tasks.some(t=>t.k===23))
 assert.ok(tasks.some(t=>t.stretch))
 assert.ok(tasks.every(t=>t.realm&&t.name&&t.reason))
})
test('guided objectives count in either module, stop on repeated trouble and never imply mastery',()=>{
 const p=fresh(),db=log(p)
 db.plan=validatePlan({mode:'guided',target:2})
 const [a,b]=daily(p).tasks
 assert.ok(!combatReady(p)&&!allowed(p,'writing'))
 recordEvent(p,{k:a.k,key:'one',ok:true,mode:'Dragonbound'})
 assert.equal(progress(p).done,1)
 for(const key of ['two','three'])recordEvent(p,{k:b.k,key,ok:false})
 const status=progress(p)
 assert.ok(status.complete&&status.deferred.length)
 assert.equal(status.correct,1)
 assert.ok(allowed(p,'writing')&&combatReady(p))
})
test('focused ranges, aliases, realms, dungeons, subjects, calendar, expiry and manual release',()=>{
 const p=fresh(),db=log(p)
 db.plan=validatePlan({mode:'focused',min:2,max:3,subjects:['Maths'],skills:['45'],realms:['Stormreach'],dungeons:['skyforge']})
 assert.equal(level(p,23),2)
 assert.ok(allowed(p,23)&&allowed(p,45))
 assert.ok(!allowed(p,22)&&!allowed(p,'spelling')&&!allowed(p,23,{level:4}))
 assert.ok(!adventureAllowed(p,'windhaven-village','Stormreach','Maths'))
 assert.ok(adventureAllowed(p,'skyforge','Stormreach','Maths'))
 const now=Date.UTC(2026,3,1)
 db.plan=validatePlan({mode:'focused',from:'2026-04-01',until:'2026-04-07',weekdays:[3],expires:now+DAY*5})
 assert.equal(planFor(p,now).mode,'focused')
 for(const t of [-1,1,7])assert.equal(planFor(p,now+t*DAY).mode,'free')
 db.plan=validatePlan({mode:'free'})
 assert.ok(allowed(p,'spelling'))
 assert.throws(()=>validatePlan({weights:[40,40,40]}))
})

test('the daily list rotates on a new day and is frozen once started',()=>{
 const p=fresh(),db=log(p),at=Date.UTC(2026,4,4)
 const first=daily(p,at)
 assert.notDeepEqual(first.tasks,daily(p,at+DAY).tasks)
 recordEvent(p,{k:first.tasks[0].k,ok:false,key:'check',at})
 assert.deepEqual(daily(p,at),first)
 assert.equal(db.quest.date,first.date)
})
test('one extended writing revision can complete an assignment without automatic mastery',()=>{
 const p=fresh(),db=log(p)
 db.plan=validatePlan({mode:'focused',skills:['writing'],target:3})
 recordEvent(p,{k:'writing',session:'essay',ok:null,revised:true})
 const a=progress(p)
 assert.equal(a.complete,true)
 assert.equal(a.correct,0)
 assert.equal(db.profiles.writing.independent,0)
})
