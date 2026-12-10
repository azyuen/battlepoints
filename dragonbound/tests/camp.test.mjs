import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh} from '../state.mjs';
import {species,names,equip,hatch} from '../rpg.mjs';
globalThis.Image=class extends EventTarget { complete=true; naturalWidth=0; };
const {camp,itemOptions,previewItem,picker}=await import('../camp.mjs');
const options=(s,k)=>itemOptions(s,k);
test('inventory only renders acquired items and dragons, including owned eggs',()=>{
 const s=fresh();s.dragon=species[0];s.rpg.dragons[s.dragon]=125;
 let html=camp(s,false);
 assert.deepEqual(options(s,'costume'),['0']);assert.deepEqual(options(s,'staff'),['0']);assert.deepEqual(options(s,'book'),['-1']);assert.deepEqual(options(s,'dragon'),[species[0]]);
 assert.ok(!html.includes(names.staff[1]));assert.ok(!html.includes(species[1]));assert.ok(!html.includes('Developer workshop'));
 s.rpg.owned.staff.push(2);s.rpg.owned.costume.push(3);s.rpg.owned.book.push(1);s.rpg.eggs.push(species[1]);
 assert.equal(equip(s,'staff',2),false);s.xp=10000;assert.ok(equip(s,'staff',2));html=camp(s,false);
 assert.deepEqual(options(s,'staff'),['0','2']);assert.deepEqual(options(s,'costume'),['0','3']);assert.deepEqual(options(s,'book'),['-1','1']);assert.deepEqual(options(s,'dragon'),[species[0],'egg:'+species[1]]);
 assert.match(picker(s,"staff","2"),/data-equip-id="2" disabled>Currently equipped/);assert.doesNotMatch(picker(s,"staff","2"),/ · Equipped/);assert.equal(previewItem(s,"staff","0").rpg.equipped.staff,0);assert.equal(s.rpg.equipped.staff,2);assert.match(html,/375 XP to Juvenile/);
 assert.ok(hatch(s,species[1]));assert.ok(equip(s,'dragon',species[1]));assert.deepEqual(options(s,'dragon'),species.slice(0,2));
 s.run={battle:{}};html=camp(s,false);assert.equal((html.match(/data-picker="[^"]+" disabled/g)||[]).length,4);
});
