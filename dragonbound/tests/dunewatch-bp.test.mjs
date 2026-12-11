import test from 'node:test';
import assert from 'node:assert/strict';
import {DuneStage,duneCounts} from '../dunewatch-bp.mjs';
import {enemyHealth} from '../encounter-stats.mjs';

test('Dunewatch objectives and exits are supported and the portal waits for both conditions',()=>{
 for(let room=0;room<4;room++){
  const stage=new DuneStage(room),map=stage.map,guards=stage.spawn(enemyHealth);
  assert.equal(guards.length,duneCounts[room]+Number(room===3));
  assert.ok(guards.every(e=>stage.platforms.includes(e.platform)&&e.x>=e.platform.a&&e.x<=e.platform.b));
  if(room===3)continue;
  const [x,y]=map.exit,wx=x*map.s,h=(map.floor-y)*map.s;
  assert.ok(stage.platforms.some(p=>p.a<=wx&&wx<=p.b&&h===p.h));
  stage.advance(1,0,0,0,true,true);
  assert.equal(stage.atExit(wx,h),false);
  const d=stage.control;
  if(d.kind==='lever')stage.leverAt(d.x,d.h).on=true;
  stage.advance(.05,0,d.x,d.h,true,false);assert.equal(d.on,true);assert.equal(stage.open,0);
  stage.advance(1,1,wx,h,true,true);assert.equal(stage.atExit(wx,h),true);
 }
});
test('The Sunspire lift carries a waiting rider to the upper balcony and pauses at the gallery',()=>{
 const stage=new DuneStage(2),lift=stage.carriers[0];
 stage.control.on=true;let height=0,paused=0,top=0;
 for(let i=0;i<320;i++){
  const move=stage.advance(.05,i*.05,lift.x,height,true,false);
  height+=move.carryH;assert.equal(height,lift.body.h);
  if(Math.abs(height-334)<.01&&!move.carryH)paused++;
  top=Math.max(height,top);
 }
 assert.ok(paused>10);assert.equal(top,664);
});
test('Sandwarden signals its three attack patterns and stops casting in dormancy and defeat',()=>{
 const stage=new DuneStage(3),boss=stage.spawn(enemyHealth).at(-1),seen=new Set();
 const tick=()=>stage.ai(boss,.05,0,boss.x-120,0,()=>{},()=>seen.add(boss.move));
 for(let i=0;i<100;i++)tick();assert.equal(seen.size,0);
 boss.dormant=false;for(let i=0;i<330;i++)tick();
 assert.deepEqual(seen,new Set(['bolt','vortex','sunfall']));
 assert.ok(stage.hazards.some(p=>p.type==='mark'));boss.hp=0;stage.hazards=[];
 for(let i=0;i<90;i++)tick();assert.deepEqual(stage.hazards,[]);
});
