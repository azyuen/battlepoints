import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {questMaps,atQuestExit,questEnemies} from '../frostveil-quest.mjs';
import {enemyHealth} from '../encounter-stats.mjs';

test('Frostveil quest has thirteen unique backgrounds and one final Bellkeeper',()=>{
 assert.equal(questMaps.length,13);
 assert.equal(new Set(questMaps.map(m=>m.file)).size,13);
 for(const [i,map] of questMaps.entries()){
  assert.ok(existsSync(new URL('../assets/'+map.file,import.meta.url)));
  const guards=questEnemies(map,enemyHealth);
  assert.equal(guards.filter(e=>e.kind==='bell').length,Number(i===12));
  assert.ok(guards.every(e=>e.hp>0&&e.x>=e.platform.a&&e.x<=e.platform.b));
  assert.equal(!!map.exit,i<12);
  assert.ok(map.platforms.some(p=>p.h===map.entryHeight&&p.a<=65&&p.b>=65));
  if(!map.exit)continue;
  const {x,h}=map.exit;
  assert.ok(map.platforms.some(p=>p.h===h&&x>=p.a&&x<=p.b));
  assert.ok(x<=map.width-65+35);
  assert.ok(!atQuestExit(map,x,h,true,false));
  assert.ok(!atQuestExit(map,x,h,false,true));
  assert.ok(!atQuestExit(map,x,h+100,true,true));
  assert.ok(atQuestExit(map,x,h,true,true));
 }
});
test('Every quest guard and portal has a route from the floor within double-jump range',()=>{
 for(const map of questMaps){
  const reachable=new Set([map.platforms[0]]);
  // Conservative reach with the slowest outfit and second jump near the apex.
  for(const from of reachable)for(const to of map.platforms){
   const rise=to.h-from.h;
   const gap=Math.max(to.a-from.b,from.a-to.b,0);
   if(rise>=0&&rise<=200&&gap<200*(1.1+Math.sqrt(2*(210-rise)/650))-18)reachable.add(to);
  }
  for(const guard of map.guards)assert.ok(reachable.has(guard.platform),map.title+' '+guard.x);
  if(map.exit)assert.ok([...reachable].some(p=>p.h===map.exit.h&&p.a<=map.exit.x&&map.exit.x<=p.b),map.title);
 }
});
