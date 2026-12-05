import test from 'node:test';
import assert from 'node:assert/strict';
import {fractionMatches,frostRooms,frostDungeons} from '../fractions.mjs';
import {matches} from '../content.mjs';
import {fresh,newRun,validate,claim} from '../state.mjs';
import {unlocked} from '../dungeons.mjs';
test('equivalent, mixed and decimal fraction input',()=>{
 for(const s of ['5/4','10/8','1 1/4','1.25'])assert.ok(fractionMatches('5/4',s));
 for(const s of ['5/0','1 5/4','1/2','1.24','', '1//4'])assert.equal(fractionMatches('5/4',s),false);
});
test('Frostveil seeds, five levels, harder setbacks and saved rewards',()=>{
 const s=fresh();assert.ok(unlocked(s,'grotto'));assert.equal(unlocked(s,'glacier'),false);
 for(const id of Object.keys(frostDungeons)){
  const r=newRun(s,id);
  for(let L=1;L<=5;L++)for(let seed=0;seed<90;seed++){
   r.seed=seed;r.adaptiveLevels=Object.fromEntries(frostDungeons[id].skills.map(n=>[n,L]));
   const rooms=frostRooms(r);assert.equal(rooms.length,8);
   for(const q of rooms){assert.ok(q.visual.d>0&&q.visual.n>=0);for(const f of q.fields)assert.ok(matches(f,f.value))}
  }
  r.step=7;r.cleared=true;s.run=r;assert.ok(claim(s));assert.ok(validate(JSON.parse(JSON.stringify(s))));assert.ok(unlocked(s,'glacier'));
 }
});
test('two earlier Frostveil clears count toward branch unlocks',()=>{
 const s=fresh();s.history=[{dungeon:'grotto'},{dungeon:'glacier'}];
 assert.ok(unlocked(s,'lake')&&unlocked(s,'orchard'));assert.equal(unlocked(s,'mirror'),false);
 s.history.push({dungeon:'orchard'});assert.equal(unlocked(s,'mirror'),false);
 s.history.push({dungeon:'lake'});assert.ok(unlocked(s,'mirror'));assert.equal(unlocked(s,'crown'),false);
 s.history.push({dungeon:'mirror'});assert.ok(unlocked(s,'crown'));
 for(let seed=0;seed<32;seed++){
  const rooms=frostRooms({dungeon:'crown',seed});
  assert.equal(new Set(rooms.slice(0,7).map(q=>q.clue)).size,7);
  const {visual,fields}=rooms[7];assert.equal(fields[1].value,visual.shields);
  assert.equal(visual.shields,visual.stored-1);assert.equal(fields[2].value,visual.shields-1);
 }
});
