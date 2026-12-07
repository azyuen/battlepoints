import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,newRun,validate,claim,record} from '../state.mjs';
import {enemies,createBattle,prepare,card,choices,seal,hint,nextCard,resolve,damageTable,restart,simulate,validBattle,threat} from '../combat.mjs';
import {challenge,spells,correct,reading,dayNumber,dateText,shapeMetrics} from '../spells.mjs';
function setup(id='tower',hard=false){
 const s=fresh();s.run=newRun(s,id);Object.assign(s.run,{step:7,hardMode:hard,clues:Array(7).fill('Passage restored')});createBattle(s,997);return s;
}
function cast(s,score,key=choices(s,s.run.battle)[0],aid=false,expiry=false){
 const b=s.run.battle;assert.ok(prepare(s,key));assert.equal(b.cards.length,5);
 for(let i=0;i<5;i++){
  assert.ok(validBattle(s.run));const q=card(b);
  if(i===0&&aid)assert.ok(hint(s));
  b.draft=i<score?structuredClone(q.solution):q.kind==='clock'?(q.solution+1)%1440:structuredClone(q.initial);
  if(i>=score&&correct(q,b.draft))b.draft=typeof b.draft==='number'?b.draft+1:[];
  assert.ok(seal(s,expiry));assert.equal(seal(s),false);assert.ok(validBattle(s.run));
  assert.deepEqual(validate(JSON.parse(JSON.stringify(s))).run.battle,b);
  if(i<4){assert.equal(b.status,'feedback');assert.ok(nextCard(b))}else assert.equal(b.status,'cast');
 }
 return b.cast;
}
for(let n=0;n<=5;n++)test('spell with '+n+' independent runes has the specified damage, counter and stun',()=>{
 const s=setup(),b=s.run.battle,c=cast(s,n);assert.equal(c.damage,Math.round(60*(.4+.12*n)));assert.equal(b.hp,80-c.damage);
 resolve(s);if(n===5){assert.equal(b.status,'ready');assert.equal(b.life,100)}else{assert.equal(b.status,'counter');assert.equal(b.life,100-c.retaliation);resolve(s);assert.equal(b.status,'ready')}
 assert.equal(resolve(s),false);assert.equal(s.assessments.length,5);
});
test('all spell generators produce reachable exact answers with varied seeds',()=>{
 for(const key of Object.keys(spells))for(let L=1;L<=5;L++){
  const unique=new Set();
  for(let seed=0;seed<300;seed++){
   const q=challenge(key,Math.imul(seed,7238779)>>>0,L,seed%5);assert.ok(correct(q,q.solution),key+' '+seed);unique.add(JSON.stringify([q.prompt,q.items,q.routes]));
   if(q.ticks!==undefined){assert.ok(Number.isInteger(q.solution)&&q.solution>=0&&q.solution<=q.ticks);assert.ok(Number.isFinite(reading(q,q.solution)))}
   if(q.kind==='route'){const times=q.routes.map(r=>r.distance/r.speed+r.wait);assert.equal(times[q.solution],Math.min(...times));assert.equal(times.filter(t=>t===Math.min(...times)).length,1)}
   if(q.kind==='calendar')assert.ok(Number.isInteger(q.solution));
  }
  assert.ok(unique.size>=5,key+' variation at level '+L);
 }
});
test('Gregorian leap days, weekdays, midnight, alternating grid orientations and equivalent volume builds',()=>{
 assert.equal(dateText(dayNumber(2024,1,28)+1),'29 Feb 2024');assert.equal(dateText(dayNumber(2025,1,28)+1),'1 Mar 2025');
 assert.equal(new Date(dayNumber(2024,1,29)*86400000).getUTCDay(),4);
 assert.equal(dateText(dayNumber(2026,11,31)+1),'1 Jan 2027');
 const q=challenge('midnight',8,3,0);assert.ok(reading(q,q.solution)>1440);
 const rect=challenge('geometry',821,2,0);assert.ok(correct(rect,[...rect.solution].reverse()));assert.ok(!correct(rect,[0,8]));
 const v=challenge('prison',821,4);assert.ok(correct(v,[...v.solution].reverse()));assert.ok(!correct(v,[1,-1,-v.target]));
 assert.deepEqual(shapeMetrics([0,1,8]),{area:3,perimeter:8,connected:true});assert.ok(!shapeMetrics([7,8]).connected);
});
test('normal hint costs critical damage and mastery. Hard countdown requires topic-specific independent evidence',()=>{
 const s=setup(),b=s.run.battle;s.skills[12]={...record(),independent:20,attempted:21,difficulty:5};const c=cast(s,5,'reversal',true);
 assert.equal(c.damage,60);assert.equal(c.critical,false);assert.equal(s.skills[0].independent,4);assert.equal(s.skills[0].hints,1);
 const h=setup('tower',true);h.skills[0]={...s.skills[0],difficulty:3};prepare(h,'reversal');assert.ok(h.run.battle.cards.every(c=>c.level===3&&c.limit>0));assert.equal(hint(h),false);
 const before=h.skills[0].difficulty;seal(h,true);assert.equal(h.skills[0].difficulty,before);assert.equal(h.assessments[0].timedOut,true);
 const normal=setup();prepare(normal,'reversal');assert.equal(normal.run.battle.cards[0].limit,0);
});
test('hard defeats regress one passage; normal defeats retry with new seed; weakness protects health',()=>{
 for(const hard of [false,true]){
  const s=setup('foundry',hard),b=s.run.battle;s.run.ledger={6:{xp:10,coins:3}};b.life=5;
  const c=cast(s,0,threat(b).weak);assert.ok(c.exposed);resolve(s);resolve(s);assert.equal(b.status,'lost');assert.equal(s.battles[0].won,false);
  assert.equal(claim(s),false);restart(s);assert.equal(s.run.step,hard?6:7);assert.equal(s.run.clues.length,hard?6:7);assert.equal(!!s.run.ledger[6],!hard);
  if(!hard){createBattle(s,998);prepare(s,'pressure');assert.notEqual(card(s.run.battle).prompt,b.history[0].prompt)}
 }
});
test('all guardians and three palace forms lead to one chest and persistent permanent ability',()=>{
 for(const id of Object.keys(enemies)){
  const s=setup(id,true),b=s.run.battle;const seen=new Set();
  while(b.status!=='won'){
   seen.add(b.phase);const hp=b.life;cast(s,5);resolve(s);assert.ok(b.life>=hp);
  }
  assert.equal(seen.size,enemies[id].hp.length);assert.equal(s.battles.length,1);assert.equal(s.run.cleared,true);
  const backup=structuredClone(s.run);assert.ok(claim(s));assert.ok(s.xp>0);if(id==='palace'){assert.equal(s.history[0].rarity,'Legendary');assert.equal(s.history[0].ability,'Temporal Rift')}
  s.run=backup;assert.equal(claim(s),false);
 }
});
test('developer actions are name- and toggle-gated, award progression but not learning evidence',()=>{
 const s=setup(),b=s.run.battle;prepare(s,'reversal');assert.equal(simulate(s,'fill',true),false);
 s.name='Arkon_Den';assert.equal(simulate(s,'fill',false),false);simulate(s,'fill',true);assert.equal(b.answers.length,0);assert.ok(correct(card(b),b.draft));
 simulate(s,'wrong',true);assert.equal(correct(card(b),b.draft),false);simulate(s,'strike-4',true);assert.equal(b.cast.damage,53);resolve(s);resolve(s);
 simulate(s,'win',true);assert.equal(s.run.cleared,true);assert.equal(claim(s),true);assert.equal(s.assessments,undefined);assert.equal(s.battles,undefined);assert.equal(s.history.at(-1).developer,true);assert.ok(s.xp>0);assert.equal(s.run,null);
});
test('explicit sandbox victories still cannot award progression',()=>{
 const s=fresh();s.name='Arkon_Den';s.run=newRun(s,'tower');Object.assign(s.run,{step:7,simBoss:true});createBattle(s,997);
 assert.ok(simulate(s,'win',true));assert.equal(s.run.cleared,false);assert.equal(claim(s),false);assert.equal(s.xp,0);
});
test('legacy and incomplete saves retain profiles, room progress and previous rewards',()=>{
 const s=setup();s.xp=90;s.run.ledger={3:{xp:10,coins:3}};delete s.run.battle;assert.deepEqual(validate(structuredClone(s)),s);
 s.run.battle={version:1};const fixed=validate(s);assert.equal(fixed.xp,90);assert.equal(fixed.run.step,7);assert.equal(fixed.run.battle,undefined);assert.equal(fixed.run.ledger[3].xp,10);
});
