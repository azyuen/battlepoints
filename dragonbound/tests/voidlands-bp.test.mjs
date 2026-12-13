import test from 'node:test';
import assert from 'node:assert/strict';
import {VoidStage,voidCounts} from '../voidlands-bp.mjs';
import {enemyHealth,enemyProfile} from '../encounter-stats.mjs';

test('Voidlands gates need both a charged dial and a cleared room',()=>{
 for(let i=0;i<3;i++){
  const stage=new VoidStage(i),{control:d,map:r}=stage;
  const exit=r.exit[0]*r.s,h=(r.floor-r.exit[1])*r.s;
  assert.equal(stage.spawn(enemyHealth).length,voidCounts[i]);
  assert.ok(stage.platforms.some(p=>p.a<=exit&&p.b>=exit&&p.h===h));
  stage.advance(1,1,65,0,true,true);
  assert.equal(stage.atExit(exit,h),false);
  stage.advance(1,2,d.x,d.h,true,false);
  assert.equal(stage.atExit(exit,h),false);
  stage.advance(1,3,d.x,d.h,true,true);
  assert.ok(stage.atExit(exit,h));
 }
});
test('Library lift carries a rider to the exit gallery and back',()=>{
 const stage=new VoidStage(1),lift=stage.carriers[0];
 stage.control.on=true;
 let h=0,top=0,paused=0;
 for(let i=0;i<1350;i++){
  const move=stage.advance(1/60,i/60,lift.x,h,true,false);
  h+=move.carryH;
  top=Math.max(top,h);
  if(Math.abs(h-stage.platforms[6].h)<.01)paused++;
 }
 assert.ok(paused>60);
 assert.ok(Math.abs(top-stage.platforms[11].h)<10);
 assert.ok(Math.abs(h)<.01);
});
test('Riftkeeper waits for the plaza guards, then alternates three attacks',()=>{
 const stage=new VoidStage(3),boss=stage.spawn(enemyHealth).at(-1);
 assert.equal(boss.dormant,true);
 assert.equal(enemyProfile(boss.kind,'voidlands').element,'void');
 const step=()=>stage.ai(boss,.05,0,boss.x-160,boss.platform.h,()=>{},()=>{});
 step();
 assert.equal(boss.fire,1.4);
 // The game loop completes the entrance before combat AI runs.
 boss.arrival=0;boss.dormant=false;
 for(const [type,n] of [['wave',2],['nova',3],['rift',3]]){
  for(let i=0;i<10&&boss.poseTime>0;i++)step();
  assert.equal(boss.poseTime,0);
  boss.fire=0;step();
  assert.equal(stage.hazards.length,0);
  for(let i=0;i<18;i++)step();
  assert.deepEqual(stage.hazards.map(p=>p.type),Array(n).fill(type));
  stage.hazards=[];
 }
});

test('Voidlands portal centres and lift stops match their landings',()=>{
 for(let i=0;i<3;i++){
  const stage=new VoidStage(i);
  assert.equal(stage.exitX,stage.map.exit[0]*stage.map.s);
 }
 const library=new VoidStage(1),lift=library.carriers[0];
 assert.equal(lift.h+lift.dh,library.platforms[11].h);
 assert.equal(lift.h+lift.dh*library.map.galleryStop,library.platforms[6].h);
 const crossing=new VoidStage(2),right=crossing.carriers[2];
 assert.equal(right.h,crossing.platforms[5].h);
 assert.ok(Math.abs(right.h+right.dh-crossing.platforms[4].h)<1e-6);
});

test('Nexus has collision on both lower brass balconies and keeps the boss on the plaza',()=>{
 const stage=new VoidStage(3);
 for(const x of [158,460]){
  assert.ok(stage.platforms.some(p=>p.a<=x*stage.map.s&&p.b>=x*stage.map.s&&p.h===(182-107)*stage.map.s));
 }
 assert.equal(stage.spawn(enemyHealth).at(-1).platform,stage.platforms[1]);
});
