import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,validate} from '../state.mjs';
import {stageOf,power,damage,equip,hatch} from '../rpg.mjs';
test('v1 imports keep learning and permit starter selection',()=>{
 const s=fresh();delete s.rpg;s.version=1;s.priority=[3];s.coins=12;
 const migrated=validate(s);assert.equal(migrated.version,2);assert.equal(migrated.coins,12);
 assert.deepEqual(migrated.priority,[3]);assert.deepEqual(migrated.rpg.dragons,{});
});
test('individual XP, ownership and equipment affect combat only',()=>{
 const s=fresh();s.rpg.dragons.Ember=0;
 assert.equal(damage(s,0),24);assert.equal(damage(s,5),60);
 assert.equal(equip(s,'staff',24),false);s.rpg.eggs.push('Frost');
 assert.ok(hatch(s,'Frost'));s.rpg.dragons.Ember=499;assert.ok(power(s)>84);
 assert.deepEqual([0,500,1500,3500,7000].map(stageOf),[0,1,2,3,4]);
 assert.ok(equip(s,'dragon','Frost'));assert.equal(power(s),60);
 s.run={battle:{}};assert.equal(equip(s,'dragon','Ember'),false);
});
import {awardLoot} from '../rpg.mjs';
import {newRun,claim} from '../state.mjs';
import {createBattle} from '../combat.mjs';
test('the final gate cannot be bought and a cleared gate cannot claim combat treasure',()=>{
 const s=fresh();s.rpg.dragons.Ember=7000;s.run=newRun(s);s.run.step=7;s.run.cleared=true;
 assert.throws(()=>createBattle(s),/Mastery Gate/);assert.equal(claim(s),false);
 s.run.gatePassed=true;assert.equal(claim(s),false);
});
test('egg rolls and loaded victory receipts cannot duplicate XP or loot',()=>{
 const s=fresh();s.rpg.dragons.Ember=450;
 assert.equal(awardLoot(s,5,(()=>{let i=0;return ()=>i++?0:.54})()).kind,'egg');assert.deepEqual(s.rpg.eggs,['Frost']);
 s.run=newRun(s);Object.assign(s.run,{step:7,gatePassed:true,cleared:true,battle:{status:'won'}});
 const pending=structuredClone(s.run);assert.ok(claim(s));assert.equal(s.rpg.dragons.Ember,550+(s.history[0].loot.kind==='dragonXP'?s.history[0].loot.amount:0));
 assert.equal(s.history[0].dragon.evolved,true);s.run=pending;assert.equal(claim(s),false);
});
