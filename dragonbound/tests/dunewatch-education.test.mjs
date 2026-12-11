import test from 'node:test';
import assert from 'node:assert/strict';
import {duneKeys,duneQuestion} from '../dunewatch.mjs';
import {expedition,unlocked} from '../dungeons.mjs';
import {fresh,newRun,validate,claim} from '../state.mjs';
import {openSet,question,submit,advance} from '../mastery.mjs';
import {matches} from '../content.mjs';
import {scenes} from '../../dragonbound-3-preview/panorama.mjs';

test('Dunewatch opens in order, survives reload between seals and awards each chest once',()=>{
 const s=fresh();s.rpg.dragons.Ember=0;
 for(const [i,id] of duneKeys.entries()){
  assert.ok(unlocked(s,id));
  if(i<3)assert.equal(unlocked(s,duneKeys[i+1]),false);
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
test('Dunewatch answers round-trip at five tiers with valid probabilities and distinct choices',()=>{
 for(const id of duneKeys)for(let step=0;step<7;step++)for(let level=1;level<=5;level++)for(let i=0;i<90;i++){
  const q=duneQuestion(id,step,(i*2654435761)>>>0,i,level),f=q.fields[0];
  assert.ok(matches(f,String(f.value)));
  if(f.options){assert.equal(new Set(f.options).size,f.options.length);assert.ok(f.options.includes(f.value))}
  else if(f.type==='fraction'){
   const [n,d]=f.value.split('/').map(Number);assert.ok(d>0&&n>=0&&n<=d);assert.ok(matches(f,(n*2)+'/'+(d*2)));
  }else assert.ok(Number.isFinite(f.value)&&f.value>=0);
 }
});

test('Without-replacement questions match enumeration of ordered pairs',()=>{
 for(let seed=10;seed<50000;seed+=521){
  const q=duneQuestion(duneKeys[3],4,seed,0,4);
  const [,gold,blue]=q.story.match(/(\d+) gold and (\d+) blue/);
  const bag=[...Array(+gold).fill('gold'),...Array(+blue).fill('blue')];
  let different=0,total=0;
  bag.forEach((colour,i)=>bag.forEach((other,j)=>{if(i!==j){total++;if(colour!==other)different++}}));
  assert.ok(matches(q.fields[0],different+'/'+total));
 }
});
