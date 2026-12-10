import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,newRun,claim,validate} from '../state.mjs';
import {dungeons,expedition} from '../dungeons.mjs';
import {tower} from '../content.mjs';
import {profiles} from '../encounters.mjs';
import {time,allPlans} from '../math.mjs';
import {openSet,question,assist,submit,advance,result,retry} from '../mastery.mjs';

function setup(dungeon='foundry',step=0,hard=false){
 const s=fresh();s.run=newRun(s,dungeon);Object.assign(s.run,{step,hardMode:hard});return s;
}
function base(s){const r=s.run;return (r.dungeon==='tower'&&!s.history.length&&!r.hardMode?tower(r):expedition(r))[r.step]}
function fill(q){
 const d=Object.fromEntries(q.fields.map((f,i)=>[i,f.type==='time'?time(f.value):f.value]));
 if(q.plan){const {order,lift,route}=allPlans().find(p=>q.validate(d,p.order,p.lift,p.route));Object.assign(d,{order,lift,route})}
 return d;
}
function play(s,score,aid){
 const r=s.run,b=base(s),t=openSet(s,b);
 for(let i=0;i<t.seeds.length;i++){
  const q=question(r,b);r.draft=fill(q);
  if(i>=score)r.draft[0]='incorrect';
  if(i===0&&aid)assist(r,aid);
  assert.ok(submit(s,q));assert.equal(submit(s,q),false);
  assert.deepEqual(validate(JSON.parse(JSON.stringify(s))).run.set,r.set);
  assert.equal(t.phase,'feedback');assert.ok(advance(s,b));assert.equal(advance(s,b),false);
 }
 return result(t,r.hardMode);
}
for(const [key,step,total,required] of [['foundry',0,5,4],['glacier',0,3,2],['skybridge',0,1,1]]){
 for(const score of new Set([total,required,required-1]))test(key+' score '+score+'/'+total,()=>{
  const s=setup(key,step),v=play(s,score);assert.equal(v.score,score);assert.equal(v.passed,score>=required);
  assert.equal(v.xp,score===total?15:score>=required?10:0);assert.equal(s.assessments.length,total);
  assert.equal(s.encounters.length,1);assert.equal(s.run.step,step);
 });
}
test('assistance, developer evidence and hard bonus',()=>{
 for(const kind of ['hint','demo','developer',null]){
  const s=setup('foundry',0,true),v=play(s,5,kind);assert.equal(v.perfect,!kind);
  assert.equal(v.xp,kind==='developer'?10:kind?8:20);assert.equal(s.assessments.length,kind==='developer'?4:5);
  assert.equal(s.skills[6].independent,kind?4:5);assert.equal(s.skills[6].hints,Number(kind==='hint'||kind==='demo'));
 }
});
test('failed sets only regress on retry, clear unclaimed ledger and preserve evidence',()=>{
 for(const hard of [true,false])for(const step of [0,1]){
  const s=setup('grotto',step,hard),r=s.run;r.clues=step?['Prism gate']:[];const v=play(s,0);
  assert.equal(v.xp,0);const old=r.previousSets[String(step)];assert.equal(r.step,step);assert.ok(retry(r));assert.equal(r.step,hard?0:step);
  openSet(s,base(s));if(r.step===step)assert.notDeepEqual(r.previousSets[String(step)],old);assert.equal(r.clues.length,r.step);assert.equal(Object.keys(r.ledger).length,r.step);assert.equal(s.encounters.length,1);
 }
});
test('every room generates unique, solvable sets at each independent difficulty and claims once',()=>{
 for(const key of Object.keys(profiles))for(const L of [1,2,3,4,5]){
  const s=setup(key==='tutorial'?'tower':key,0,key==='tower');
  for(let i=0;i<36;i++)s.skills[i]={attempted:0,first:0,independent:0,incorrect:0,hints:0,errors:{},contexts:[],last:'',difficulty:L};
  for(let step=0;step<8;step++){
   const r=s.run;Object.assign(r,{step,cleared:false,draft:{}});delete r.set;
   const v=play(s,5);assert.ok(v.perfect,key+'/'+step);
   assert.equal(new Set(r.previousSets[step]).size,r.set.seeds.length);assert.ok(r.ledger[step]);
  }
  const saved=structuredClone(s.run);assert.ok(claim(s));assert.equal(s.xp,Object.values(saved.ledger).reduce((n,e)=>n+e.xp,s.history.at(-1).reward.challengeXP));
  s.run=saved;assert.equal(claim(s),false);
 }
});
test('legacy expedition keeps its profile, progress, clues and spent assistance',()=>{
 const s=setup('foundry',2);Object.assign(s,{name:'Ethan',xp:573,coins:61,inventory:['Rare · Prism Fang']});
 Object.assign(s.run,{hints:1,clues:['First seal','Second seal']});
 const migrated=validate(JSON.parse(JSON.stringify(s)));
 const v=play(migrated,5);assert.equal(v.perfect,false);assert.equal(v.hints,1);
 assert.equal(migrated.xp,573);assert.deepEqual(migrated.inventory,s.inventory);assert.equal(migrated.run.ledger[0].legacy,true);
 assert.equal(migrated.run.clues[1],'Second seal');assert.equal(validate(structuredClone(migrated)).run.set.phase,'result');
});
test('retrying a previously cleared room only replaces its pending share',()=>{
 const s=setup('foundry',0,true),r=s.run;play(s,5);assert.equal(r.ledger[0].xp,20);
 Object.assign(r,{step:1,cleared:false,draft:{}});delete r.set;play(s,1);retry(r);assert.deepEqual(r.ledger,{});
 play(s,4);assert.deepEqual(Object.keys(r.ledger),['0']);assert.equal(r.ledger[0].xp,10);assert.equal(s.xp,0);
});
