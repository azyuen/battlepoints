import test from 'node:test';
import assert from 'node:assert/strict';
import {voidKeys,voidQuestion} from '../voidlands.mjs';
import {voidExit} from '../voidlands-scenes.mjs';
import {expedition,unlocked} from '../dungeons.mjs';
import {fresh,newRun,validate,claim} from '../state.mjs';
import {openSet,question,submit,advance} from '../mastery.mjs';
import {matches} from '../content.mjs';
import {scenes} from '../../dragonbound-3-preview/panorama.mjs';

test('Voidlands opens in order, survives reload between seals and awards each chest once',()=>{
 const s=fresh();s.rpg.dragons.Ember=0;
 for(const [i,id] of voidKeys.entries()){
  assert.ok(unlocked(s,id));
  if(i<3)assert.equal(unlocked(s,voidKeys[i+1]),false);
  s.run=newRun(s,id);
  for(const [step,base] of expedition(s.run).entries()){
   const r=s.run;Object.assign(r,{step,cleared:false,draft:{}});delete r.set;
   const set=openSet(s,base);
   assert.equal(scenes[id].steps[step],base.device);
   if(i===3&&step===6)assert.deepEqual([set.required,set.seeds.length],[3,3]);
   for(const seed of set.seeds){
    const q=question(r,base);r.draft={0:q.fields[0].value};
    assert.ok(submit(s,q));assert.equal(submit(s,q),false);
    validate(JSON.parse(JSON.stringify(s)));advance(s,base);
   }
   assert.ok(r.cleared);
  }
  assert.ok(claim(s));assert.equal(claim(s),false);
  assert.ok(s.history.at(-1).reward.bp>0);
 }
});
test('Voidlands answers round-trip at every tier with finite quantities and unique choices',()=>{
 for(const id of voidKeys)for(let step=0;step<7;step++)for(let level=1;level<=5;level++)for(let i=0;i<90;i++){
  const q=voidQuestion(id,step,(i*2654435761)>>>0,i,level),f=q.fields[0];
  assert.ok(matches(f,String(f.value)));
  if(f.options){assert.equal(new Set(f.options).size,f.options.length);assert.ok(f.options.includes(f.value))}
  else assert.ok(Number.isFinite(f.value));
 }
});

test('The three logic locks each have exactly one valid option',()=>{
 for(let seed=0;seed<150;seed++)for(let step=0;step<3;step++){
  const q=voidQuestion(voidKeys[2],step,seed*2654435761,0,1+seed%5);
  const [limit,k]=q.story.match(/\d+/g).map(Number);
  const f=q.fields[0],ok=f.options.filter(v=>step===0?v>limit&&v%k===0:step===1?v%2!==0||v>=limit:(v%2===0)!==(v>limit));
  assert.deepEqual(ok,[f.value]);
 }
});
test('Each seal has one solution, including the final two-colour portal count',()=>{
 for(let seed=1;seed<=100;seed++){
  const seal=i=>voidQuestion(voidKeys[3],6,seed*2654435761,i,1+seed%5);
  const digits=seal(1),[sum,gap]=digits.story.match(/\d+/g).map(Number);
  const codes=Array.from({length:90},(_,i)=>i+10).filter(n=>Math.floor(n/10)+n%10===sum&&Math.floor(n/10)-n%10===gap);
  assert.deepEqual(codes,[digits.fields[0].value]);
  const portals=seal(2),[total,stars,blue,gold]=portals.story.match(/\d+/g).map(Number);
  const possible=Array.from({length:total+1},(_,i)=>i).filter(n=>n*gold+(total-n)*blue===stars);
  assert.deepEqual(possible,[portals.fields[0].value]);
 }
});

test('Voidlands exits appear only in the last room and after the last Riftkeeper seal',()=>{
 for(const id of voidKeys){
  const steps=scenes[id].steps;
  assert.deepEqual(steps.map(key=>voidExit(key,true)),[false,false,false,false,false,false,true]);
 }
 assert.equal(voidExit('riftkeeper',false),false);
 assert.equal(voidExit('riftkeeper',undefined),false);
});
