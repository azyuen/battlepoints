import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh} from '../state.mjs';
import {species,names,equip,hatch} from '../rpg.mjs';
globalThis.Image=class { complete=true; naturalWidth=0; };
const {camp}=await import('../camp.mjs');
const options=(html,kind)=>[...html.match(new RegExp('<select data-loadout="'+kind+'"[^>]*>(.*?)</select>'))[1].matchAll(/<option value="([^"]+)"(?: selected)?>/g)].map(m=>m[1]);
test('inventory only renders acquired items and dragons, including owned eggs',()=>{
 const s=fresh();s.dragon=species[0];s.rpg.dragons[s.dragon]=125;
 let html=camp(s,false);
 assert.deepEqual(options(html,'costume'),['0']);assert.deepEqual(options(html,'staff'),['0']);assert.deepEqual(options(html,'book'),['-1']);assert.deepEqual(options(html,'dragon'),[species[0]]);
 assert.ok(!html.includes(names.staff[1]));assert.ok(!html.includes(species[1]));assert.ok(!html.includes('Developer workshop'));
 s.rpg.owned.staff.push(2);s.rpg.owned.costume.push(3);s.rpg.owned.book.push(1);s.rpg.eggs.push(species[1]);
 assert.ok(equip(s,'staff',2));html=camp(s,false);
 assert.deepEqual(options(html,'staff'),['0','2']);assert.deepEqual(options(html,'costume'),['0','3']);assert.deepEqual(options(html,'book'),['-1','1']);assert.deepEqual(options(html,'dragon'),[species[0],'egg:'+species[1]]);
 assert.match(html,/<option value="2" selected>/);assert.match(html,/375 XP to Juvenile/);
 assert.ok(hatch(s,species[1]));assert.ok(equip(s,'dragon',species[1]));assert.deepEqual(options(camp(s,false),'dragon'),species.slice(0,2));
 s.run={battle:{}};html=camp(s,false);assert.equal((html.match(/data-loadout="[^"]+" disabled/g)||[]).length,4);
});
