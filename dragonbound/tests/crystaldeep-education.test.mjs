import test from 'node:test';
import assert from 'node:assert/strict';
import {crystalKeys,crystalQuestion} from '../crystaldeep.mjs';
import {expedition,unlocked} from '../dungeons.mjs';
import {fresh,newRun,validate,claim} from '../state.mjs';
import {openSet,question,submit,advance} from '../mastery.mjs';
import {matches} from '../content.mjs';
import {scenes} from '../../dragonbound-3-preview/panorama.mjs';

test('Crystaldeep opens in order, survives reload between seals and awards each chest once',()=>{
 const s=fresh();s.rpg.dragons.Ember=0;
 for(const [i,id] of crystalKeys.entries()){
  assert.ok(unlocked(s,id));
  if(i<3)assert.equal(unlocked(s,crystalKeys[i+1]),false);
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
test('Measurement answers round-trip at every tier with positive quantities and unique choices',()=>{
 for(const id of crystalKeys)for(let step=0;step<7;step++)for(let level=1;level<=5;level++)for(let i=0;i<90;i++){
  const q=crystalQuestion(id,step,(i*2654435761)>>>0,i,level),f=q.fields[0];
  assert.ok(matches(f,String(f.value)));
  if(f.options){assert.equal(new Set(f.options).size,f.options.length);assert.ok(f.options.includes(f.value))}
  else assert.ok(f.value>0);
 }
});
