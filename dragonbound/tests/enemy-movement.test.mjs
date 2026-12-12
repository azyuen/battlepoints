import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {motion, movement, movementColumn, canMove} from '../enemy-movement.mjs';

test('every movement atlas matches its species rows and repeats 1-2-3-2',()=>{
 let count=0;
 for(const [realm,table] of Object.entries(motion)){
  const bytes=readFileSync(new URL('../assets/'+realm+'-enemy-movement.webp',import.meta.url));
  assert.equal(bytes.toString('ascii',12,16),'VP8L');
  const size=bytes.readUInt32LE(21);
  assert.equal((size&16383)+1,464*3);
  assert.equal(((size>>>14)&16383)+1,384*Object.keys(table).length);
  for(const [step] of Object.values(table)){
   assert.deepEqual([0,1,2,3,4].map(i=>movementColumn(step*i,step)),[0,1,2,1,0]);
   count++;
  }
 }
 assert.equal(count,27);
});

test('combat states and bosses keep their original poses',()=>{
 const e={hp:3,kind:'cog'};
 assert.ok(canMove(e));
 for(const state of ['cast','hit','dash','poseTime','freeze','arrival','dormant'])
  assert.equal(canMove({...e,[state]:1}),false);
 assert.equal(canMove({...e,hp:0}),false);
 assert.equal(canMove({...e,kind:'bell'}),false);
});

test('use the original sprite until an entire sheet is available',t=>{
 t.after(()=>delete globalThis.Image);
 let sheet;
 globalThis.Image=class {constructor(){sheet=this}};
 const calls=[];
 const c={save(){},restore(){},translate(){},scale(){},drawImage(...a){calls.push(a)}};
 const draw=()=>movement(c,'voidlands','griffin',.26,120);
 assert.equal(draw(),false);
 Object.assign(sheet,{complete:true,naturalWidth:1392,naturalHeight:384});
 assert.equal(draw(),false);
 sheet.naturalHeight=1536;
 assert.ok(draw());
 assert.deepEqual(calls[0].slice(1,5),[928,1152,464,384]);
});
