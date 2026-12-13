import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,use} from '../studio-parts.mjs'
test('A linked lift waits for its lever, carries riders and guards, then pauses',()=>{
 const p={a:10,b:110,h:0,originX:10,originH:0,elapsed:0,custom:true,path:'Diagonal',dx:100,dy:-60,period:4,trigger:'M1'}
 const items=[{name:'Lever',id:'M1',x:50,h:0}],guard={platform:p,x:40,anchor:40}
 const tick=()=>advance(items,[p],[guard],2,50,0,true)
 tick();assert.equal(p.a,10)
 assert.equal(use(items,550,0),false)
 assert.ok(use(items,50,0))
 const step=tick()
 assert.equal(step.carryX,100);assert.equal(step.carryH,60)
 assert.equal(guard.x,140);assert.equal(guard.anchor,140)
 use(items,50,0);tick();assert.equal(p.h,60)
})
test('Plates latch, launchers cool down and portal pairs prevent bouncing back',()=>{
 const items=[{name:'Plate',x:0,h:0},{name:'Spring',x:100,h:0,power:520},
 {name:'Portal',id:'M1',target:'M2',x:200,h:0},{name:'Portal',id:'M2',target:'M1',x:400,h:0}]
 const tick=x=>advance(items,[],[],.02,x,0,true)
 tick(0);assert.ok(items[0].on)
 assert.equal(tick(100).launch,520);assert.equal(tick(100).launch,0)
 assert.equal(tick(200).portal,items[3]);assert.equal(tick(400).portal,null)
})
