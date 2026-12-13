import test from 'node:test'
import assert from 'node:assert/strict'
import {ElderStage} from '../elderwood-bp.mjs'
import {contains} from '../studio-parts.mjs'
import {atScale} from '../platform-art.mjs'

test('Elderwood preserves edited spans throughout platform travel',()=>{
 const stage=new ElderStage(1)
 for(const d of stage.switches)d.on=true
 const deck=stage.devices.find(d=>d.kind==='wood').surface
 deck.b=deck.a+178
 const start=deck.h
 for(let i=0;i<250;i++)stage.advance(.02,i*.02,0,0,false,false)
 assert.notEqual(deck.h,start)
 assert.ok(Math.abs(deck.b-deck.a-178)<1e-6)
})
test('portal selection follows scaled artwork above its base',()=>{
 const portal={name:'Portal',skin:'Forge',x:100,y:200}
 assert.equal(contains(portal,150,130,1),false)
 assert.equal(contains(portal,150,130,1.4),true)
 assert.equal(contains(portal,100,205,1.4),false)
})
test('mechanism drawing scales around the floor anchor and restores the canvas',()=>{
 const calls=[]
 const c=Object.fromEntries(['save','restore','translate','scale'].map(key=>[key,(...args)=>calls.push([key,...args])]))
 atScale(c,20,40,1.5,()=>calls.push(['draw']))
 assert.deepEqual(calls,[['save'],['translate',20,40],['scale',1.5,1.5],['translate',-20,-40],['draw'],['restore']])
})
