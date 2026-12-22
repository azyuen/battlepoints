import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh} from '../state.mjs'
import {recordEvent} from '../learning.mjs'
import {csv,overview,exportData,trends,period} from '../analytics.mjs'
test('reports preserve module, date, level, independent denominators and safe CSV',()=>{
 const p=fresh()
 const at=Date.UTC(2026,3,4)
 recordEvent(p,{k:45,level:2,mode:'Dragonbound',ok:false,sec:8,prompt:'=formula',answer:'one, "two"',at})
 recordEvent(p,{k:23,level:2,ok:true,help:true,sec:12,key:'two',at})
 recordEvent(p,{k:'reading',level:3,ok:true,key:'three',at})
 p.activity=[{type:'bp',seconds:120}]
 const o=overview(p)
 assert.equal(o.assessed,2)
 assert.equal(o.assisted,'1/1 · 100%')
 assert.equal(o.independent,'1/2 · 50%')
 assert.equal(o.combat,120)
 assert.equal(o.active,20)
 assert.equal(trends(p.learning,{sub:'Maths',mode:'Hub'})[0].attempts,1)
 assert.equal(period('2026-04-05','week'),'2026-03-30')
 assert.equal(exportData(p).monthly.length,3)
 const text=csv(p)
 assert.ok(text.includes("'=formula")&&text.includes('one, ""two""')&&text.includes('Daily'))
 assert.ok(!text.includes('schoolCombatPin'))
})
