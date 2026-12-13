import test from 'node:test';
import assert from 'node:assert/strict';
import {EmberStage,emberCounts} from '../emberfall-bp.mjs';
import {enemyHealth} from '../encounter-stats.mjs';

test('Emberfall guards stand on the route, and both objectives gate each exit',()=>{
 for(let i=0;i<4;i++){
  const stage=new EmberStage(i),r=stage.map,guards=stage.spawn(enemyHealth);
  assert.equal(guards.length,emberCounts[i]+Number(i===3));
  assert.ok(guards.every(e=>stage.platforms.includes(e.platform)&&e.platform.a<=e.x&&e.x<=e.platform.b));
  if(i===3){assert.equal(stage.entryHeight,stage.platforms[1].h);assert.ok(stage.entryHeight>1500);assert.equal(guards.at(-1).platform.h,0);continue}
  const wx=r.exit[0]*r.s,h=(r.floor-r.exit[1])*r.s;
  assert.ok(stage.platforms.some(p=>p.a<=wx&&wx<=p.b&&p.h===h));
  stage.advance(1,1,65,0,true,true);assert.equal(stage.open,0);
  const d=stage.control;
  if(d.kind==='lever')stage.leverAt(d.x,d.h).on=true;
  stage.advance(.05,2,d.x,d.h,true,false);assert.ok(d.on);assert.equal(stage.open,0);
  stage.advance(1,3,wx,h,true,true);assert.ok(stage.atExit(wx,h));
 }
});
test('Crucible lift carries its rider through the gallery pause to within jumping distance of the portal ledge',()=>{
 const stage=new EmberStage(2),lift=stage.carriers[0],gallery=(590-319)*2.4;
 stage.control.on=true;
 let h=0,paused=0,peak=0;
 for(let i=0;i<320;i++){
  const move=stage.advance(.05,i*.05,lift.x,h,true,false);h+=move.carryH;
  peak=Math.max(peak,h);if(Math.abs(h-gallery)<.01&&!move.carryH)paused++;
 }
 assert.ok(paused>10);assert.ok(peak>=stage.platforms[14].h);
 assert.ok(lift.body.a-stage.platforms[14].b<100);
});
test('Forgewarden telegraphs all three attacks, vents have a safe wind-up, dormant guardian stays inert',()=>{
 const stage=new EmberStage(3),boss=stage.spawn(enemyHealth).at(-1),moves=new Set();
 const tick=()=>stage.ai(boss,.05,0,boss.x-120,0,()=>{},()=>moves.add(boss.move));
 for(let i=0;i<100;i++)tick();assert.equal(moves.size,0);
 // The game loop completes the entrance before combat AI runs.
 boss.arrival=0;boss.dormant=false;for(let i=0;i<320;i++)tick();
 assert.deepEqual(moves,new Set(['slam','slag','eruption']));
 const vent=stage.hazards.find(p=>p.type==='vent');stage.hazards=[vent];let hits=0;
 stage.tickHazards(.8,vent.x,0,()=>hits++,()=>{});assert.equal(hits,0);
 stage.tickHazards(.1,vent.x,0,()=>hits++,()=>{});assert.equal(hits,1);
 boss.hp=0;stage.hazards=[];for(let i=0;i<90;i++)tick();assert.equal(stage.hazards.length,0);
});
