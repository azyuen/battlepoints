import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {motion, movement, movementColumn, canMove, moveGuard} from '../enemy-movement.mjs';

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

const walker=(x,platform={a:0,b:1200})=>({x,anchor:x,kind:'cog',hp:18,platform});

test('guards pace near home, pursue at their own speed, then return when the player changes floors',()=>{
 const e=walker(800);
 const step=(x,near=true)=>moveGuard(e,.05,x,60,{near});
 for(let i=0;i<300;i++){
  step(65);
  assert.ok(Math.abs(e.x-e.anchor)<=56);
 }
 assert.notEqual(e.x,e.anchor);
 const before=e.x;
 step(e.x-200);
 assert.equal(e.x,before-3);
 step(e.x-350);
 assert.equal(e.engaged,true);
 for(let i=0;i<60;i++)step(550);
 assert.equal(e.x,586);
 for(let i=0;i<180;i++)step(550,false);
 assert.equal(e.engaged,false);
 assert.ok(Math.abs(e.x-e.anchor)<=56);
});

test('patrol turns on the authored edges and pauses for hits, casts and guarded poses',()=>{
 const e={...walker(110,{a:80,b:140}),patrol:{left:102,right:120,dir:-1}};
 const step=()=>moveGuard(e,.05,45,60,{near:true});
 step();assert.equal(e.x,107);
 const seen=new Set();
 for(let i=0;i<60;i++){step();seen.add(e.x);assert.ok(e.x>=102&&e.x<=120)}
 assert.ok(seen.has(102)&&seen.has(120));
 const before=e.x;
 for(const state of ['cast','guard','freeze','poseTime','hit','dash','dormant','arrival']){
  e[state]=1;step();assert.equal(e.x,before,state);e[state]=0;
 }
});

test('followers leave room for the front guard and advance when it falls',()=>{
 const p={a:0,b:850},front=walker(260,p),back=walker(450,p);
 const above=walker(320,{a:240,b:400});
 const step=()=>moveGuard(back,.05,150,60,{near:true,allies:[front,back,above]});
 for(let i=0;i<60;i++)step();
 assert.equal(back.x-front.x,80);assert.equal(front.x,260);
 front.hp=0;
 for(let i=0;i<80;i++)step();
 assert.equal(back.x,186);
});
