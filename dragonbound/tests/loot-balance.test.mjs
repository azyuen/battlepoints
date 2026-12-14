import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,record,validate} from '../state.mjs';
import {awardLoot} from '../rpg.mjs';
import {lootOdds,lootTables,demonstratedLevel,equipmentUnlocks,advancedMastery,
  uniqueEducationalDungeons,battleMathLevel} from '../loot-balance.mjs';

const history=(count,level=1)=>Array.from({length:count},(_,i)=>({
  id:'run-'+i,dungeon:'math-'+i,date:new Date(2026,0,i+1).toISOString(),
  lootLevel:level,loot:{kind:'bp',amount:8}
}));
function advancedState(count=12){
  const s=fresh();
  s.rpg.dragons.Ember=500;
  s.history=history(count,4);
  s.skills[0]={...record(),masteredTiers:[4]};
  s.run={id:'current',dungeon:'snowfall-village',ledger:{0:{level:4,perfect:true},
    1:{level:4,perfect:true}},hardMode:false};
  return s;
}
test('first foundational chest cannot award Epic or Legendary gear',()=>{
 const s=advancedState(0);
 s.run.ledger={0:{level:1,perfect:true},1:{level:1,perfect:true}};
 const o=lootOdds(s);
 assert.deepEqual({equipment:o.equipment,rare:o.rare,epic:o.epic,
   legendary:o.legendary,band:o.band,replay:o.replay},
   {equipment:.4,rare:.08,epic:0,legendary:0,band:'foundational',replay:false});
 assert.equal(o.unlocked.distinct,0);
});
test('intermediate and advanced loot odds use independent demonstrated maths rather than speed',()=>{
 const s=advancedState(12);
 s.assessments=[
  {run:'current',level:1,ok:true,independent:true},
  {run:'current',level:5,ok:true,independent:true},
  {run:'current',level:5,ok:false,independent:false},
  {run:'current',level:5,ok:true,independent:false},
  {run:'other',level:5,ok:true,independent:true}];
 assert.equal(demonstratedLevel(s),3);
 let odds=lootOdds(s);
 assert.equal(odds.band,'intermediate');
 assert.equal(odds.rare,.15);
 assert.equal(odds.epic,.03);
 assert.equal(odds.legendary,0);
 s.assessments.push({run:'current',level:5,ok:true,independent:true});
 odds=lootOdds(s);
 assert.equal(odds.level,4);
 assert.equal(odds.rare,.25);
 assert.equal(odds.epic,.08);
 assert.equal(odds.legendary,.02);
});
test('Epic unlocks at six distinct educational dungeons; Legendary at twelve plus advanced independent mastery',()=>{
 const s=advancedState(5);
 assert.deepEqual(equipmentUnlocks(s),{distinct:5,epic:false,legendary:false});
 s.history.push(history(6,4).at(-1));
 assert.deepEqual(equipmentUnlocks(s),{distinct:6,epic:true,legendary:false});
 s.history=history(12,4);
 s.skills[0]={...record(),masteredTiers:[2,3]};
 assert.equal(advancedMastery(s),false);
 assert.equal(equipmentUnlocks(s).legendary,false);
 s.skills[0].masteredTiers.push(4);
 assert.equal(equipmentUnlocks(s).legendary,true);
 // Replays and developer-assisted runs do not advance milestone counts.
 s.history=[...history(5),...Array.from({length:9},(_,i)=>({
   id:'repeat-'+i,dungeon:'math-0',lootLevel:5,date:new Date().toISOString()
 }))];
 assert.equal(uniqueEducationalDungeons(s),5);
 s.history.push({id:'dev',dungeon:'new-dev-dungeon',developer:true});
 assert.equal(uniqueEducationalDungeons(s),5);
});
test('easy replays are mostly currency; genuinely harder repeats regain normal loot odds',()=>{
 const s=advancedState(12);
 s.run={id:'current',dungeon:'math-0',ledger:{0:{perfect:true,level:4}}};
 let o=lootOdds(s);
 assert.equal(o.replay,true);
 assert.equal(o.equipment,.20);
 assert.equal(o.legendary,0);
 assert.equal(o.rare,.03);
 s.run.ledger={0:{perfect:true,level:5}};
 o=lootOdds(s);
 assert.equal(o.replay,false);
 assert.equal(o.equipment,.5);
 assert.equal(o.legendary,.02);
});
test('BP rarity reflects mastery of its actual educational dungeons, not its realm or combat speed',()=>{
 const s=advancedState(12);
 const keys=['snowfall-village','glacier-caverns','frozen-clock-tower','winter-citadel'];
 assert.equal(battleMathLevel(s,keys),1);
 let o=lootOdds(s,{source:'bp-full',realm:'bp',realmKeys:keys});
 assert.equal(o.band,'foundational');
 assert.equal(o.equipment,.55);
 assert.equal(o.epic,0);
 assert.equal(o.legendary,0);
 s.history.push({id:'frost-1',dungeon:keys[0],lootLevel:4,date:'2026-11-01T00:00:00.000Z'});
 assert.equal(battleMathLevel(s,keys),2);
 s.history.push({id:'frost-2',dungeon:keys[1],lootLevel:4,date:'2026-11-02T00:00:00.000Z'});
 o=lootOdds(s,{source:'bp-full',realm:'bp',realmKeys:keys});
 assert.equal(o.band,'advanced');
 assert.equal(o.equipment,.75);
 assert.equal(o.rare,.30);
 assert.equal(o.epic,.15);
 assert.equal(o.legendary,.04);
 const single=lootOdds(s,{source:'bp-single',realm:'bp',realmKeys:keys,dungeon:keys[0]});
 assert.equal(single.equipment,.55);
 assert.equal(single.epic,.10);
 assert.equal(single.legendary,.02);
});
test('BP repeat rewards reset only after new educational progress',()=>{
 const s=advancedState(12);
 const keys=['snowfall-village','glacier-caverns'];
 s.history.push({id:'frost-1',dungeon:keys[0],lootLevel:4,date:'2026-10-10T00:00:00.000Z'},
  {id:'frost-2',dungeon:keys[1],lootLevel:4,date:'2026-10-11T00:00:00.000Z'});
 const opts={source:'bp-full',realm:'bp',realmKeys:keys,activityId:'now'};
 s.activity=[
  {type:'bp',id:'prior',realm:'bp',outcome:'Victory',ended:'2026-12-01T00:00:00.000Z'},
  {type:'bp',id:'now',realm:'bp',outcome:'Victory',ended:'2026-12-02T00:00:00.000Z'}];
 let odds=lootOdds(s,opts);
 assert.equal(odds.replay,true);
 assert.equal(odds.equipment,.2);
 assert.equal(odds.legendary,0);
 s.history.push({id:'frost-3',dungeon:keys[0],lootLevel:5,date:'2026-12-01T12:00:00.000Z'});
 odds=lootOdds(s,opts);
 assert.equal(odds.replay,false);
 assert.equal(odds.equipment,.75);
});
test('every chest gives a prize, and rarity locks hold even for maximum rolls',()=>{
 const sources=['education','bp-single','bp-full'];
 for(const source of sources)for(const chance of [0,.25,.41,.49,.6,.78,.99]){
  const s=advancedState(0);
  s.run={id:'current',dungeon:'snowfall-village',ledger:{0:{perfect:true,level:5}}};
  const roll=(()=>{let count=0;return ()=>count++===0?chance:.999999;})();
  const item=awardLoot(s,1,roll,{source,realm:'bp',realmKeys:['snowfall-village'],
    dungeon:source==='bp-single'?'snowfall-village':undefined});
  assert.ok(item&&item.name,source+' '+chance);
  assert.notEqual(item.rarity,'Epic');
  assert.notEqual(item.rarity,'Legendary');
  assert.ok(['costume','staff','book','egg','bp','xp','dragonXP'].includes(item.kind));
 }
});
test('three dry educational chests trigger pity only for a fresh or harder dungeon',()=>{
 const s=advancedState(3);
 s.run={id:'fresh-run',dungeon:'not-yet-cleared',ledger:{0:{perfect:true,level:1}}};
 const item=awardLoot(s,3,()=>.9999);
 assert.ok(['costume','staff','book'].includes(item.kind));
 assert.ok(['Common','Uncommon','Rare'].includes(item.rarity));
 assert.notEqual(item.rarity,'Epic');
});
test('pre-update equipment remains owned and validated after progress migration',()=>{
 const s=advancedState(0);
 s.rpg.owned.costume.push(16);
 s.rpg.equipped.costume=16;
 s.run=null;
 assert.doesNotThrow(()=>validate(JSON.parse(JSON.stringify(s))));
 assert.ok(s.rpg.owned.costume.includes(16));
});

test('adjusted rarity drop rates are valid per-chest odds for all tiers',()=>{
 for(const [source,bands] of Object.entries(lootTables))for(const [band,odds] of Object.entries(bands)){
  assert.ok(odds.equipment>=odds.rare+odds.epic+odds.legendary,
   source+' / '+band+' must leave room for Common and Uncommon gear');
 }
 assert.deepEqual(lootTables.education,{
  foundational:{equipment:.40,rare:.08,epic:0,legendary:0},
  intermediate:{equipment:.45,rare:.15,epic:.03,legendary:0},
  advanced:{equipment:.50,rare:.25,epic:.08,legendary:.02}
 });
 assert.deepEqual(lootTables['bp-full'].advanced,{
  equipment:.75,rare:.30,epic:.15,legendary:.04
 });
 const s=advancedState(12);
 s.run={id:'boss-first',dungeon:'winter-citadel',ledger:{0:{perfect:true,level:4}}};
 let boss=lootOdds(s);
 assert.equal(boss.equipment,.60);
 assert.equal(boss.rare,.30);
 assert.equal(boss.epic,.10);
 assert.equal(boss.legendary,.025);
 s.history=history(5,4);
 boss=lootOdds(s);
 assert.equal(boss.epic,0);
 assert.equal(boss.legendary,0);
});
