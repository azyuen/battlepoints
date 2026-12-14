import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
 melbourneSchoolHours,schoolCombatStatus,SCHOOL_OVERRIDE_KEY,
 createParentPin,verifyParentPin,newCombatOverride,PARENT_COMBAT_MINUTES
} from '../school-combat.mjs';

const at=(iso)=>new Date(iso);
test('school lock uses Melbourne weekdays with 9:00 inclusive and 15:30 exclusive',()=>{
 const cases=[
  ['2026-12-14T21:59:00Z',false], // Tuesday 8:59am AEDT
  ['2026-12-14T22:00:00Z',true],  // Tuesday 9:00am AEDT
  ['2026-12-15T04:29:00Z',true],  // Tuesday 3:29pm AEDT
  ['2026-12-15T04:30:00Z',false], // Tuesday 3:30pm AEDT
  ['2026-12-18T22:00:00Z',false], // Saturday 9:00am AEDT
  ['2026-12-20T22:00:00Z',true]   // Monday 9:00am AEDT
 ];
 for(const [iso,expected] of cases)
  assert.equal(melbourneSchoolHours(at(iso)),expected,iso);
});
test('school-hours schedule respects Melbourne standard time and daylight saving',()=>{
 assert.equal(melbourneSchoolHours(at('2026-06-01T22:59:00Z')),false); // Tue 8:59 AEST
 assert.equal(melbourneSchoolHours(at('2026-06-01T23:00:00Z')),true); // Tue 9:00 AEST
 assert.equal(melbourneSchoolHours(at('2026-06-02T05:30:00Z')),false); // Tue 3:30 AEST
});
test('combat is locked by default and a parent-approved override expires in 30 minutes',()=>{
 const clock=at('2026-12-15T00:00:00Z'),parent={salt:'id-1',hash:'test'};
 assert.equal(schoolCombatStatus(clock).blocked,true);
 assert.equal(schoolCombatStatus(clock,null,parent).blocked,true);
 const override=newCombatOverride(parent,clock);
 assert.equal(override.expiresAt-clock.getTime(),PARENT_COMBAT_MINUTES*60000);
 assert.equal(schoolCombatStatus(clock,override,parent).blocked,false);
 assert.equal(schoolCombatStatus(new Date(clock.getTime()+29*60000),override,parent).blocked,false);
 assert.equal(schoolCombatStatus(new Date(clock.getTime()+30*60000),override,parent).blocked,true);
 assert.equal(schoolCombatStatus(clock,override,{salt:'other',hash:'test'}).blocked,true);
 assert.equal(schoolCombatStatus(clock,{parentId:'id-1',expiresAt:clock.getTime()+86400000},parent).blocked,true);
 assert.equal(schoolCombatStatus(at('2026-12-19T00:00:00Z'),null,parent).blocked,false);
});
test('parent PIN is hashed, verified, and not stored in plaintext',async()=>{
 const pin=await createParentPin('734861');
 assert.ok(pin.salt.length>=16&&pin.hash.length===64);
 assert.equal(JSON.stringify(pin).includes('734861'),false);
 assert.equal(await verifyParentPin(pin,'734861'),true);
 assert.equal(await verifyParentPin(pin,'734862'),false);
 await assert.rejects(()=>createParentPin('123'),/4–8/);
 await assert.rejects(()=>createParentPin('abcd1234'),/4–8/);
});
test('combat launch is guarded for paid and saved tickets and bypass routes',()=>{
 const src=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
 assert.match(src,/if\(!trials\.includes\(page\)\|\|combatLocked\(\)\|\|encounterTicket/);
 assert.match(src,/if\(!trials\.includes\(page\)\|\|combatLocked\(\)\)return null/);
 assert.match(src,/if\(\(trials\.includes\(to\)\|\|to==='bp-practice'/);
 assert.match(src,/btn\.disabled=!!run\(\)\|\|combatLocked\(\)/);
 assert.match(src,/if\(combatLocked\(\)\)\{popup\('/);
 assert.match(src,/if\(ticket\.single&&selectedPass\)selectedPass\.battleReady=true/);
 assert.match(src,/state\.bp\+=ticket\.fee/);
 assert.match(src,/setInterval\(refreshSchoolCombat,10000\)/);
});
test('parent dashboard requires a PIN and a session-scoped override',()=>{
 const src=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
 assert.match(src,/function schoolControlPanel\(\)/);
 assert.match(src,/schoolControlPanel\(\)\+activityPanel\(\)/);
 assert.match(src,/verifyParentPin\(state\.schoolCombatPin,pin\)/);
 assert.match(src,/sessionStorage\.setItem\(SCHOOL_OVERRIDE_KEY/);
 assert.match(src,/Set parent PIN/);
 assert.match(src,/Unlock combat for 30 minutes/);
 assert.match(src,/school-combat\.mjs/);
 assert.equal(SCHOOL_OVERRIDE_KEY,'dragonbound.school-combat-override.v1');
});
