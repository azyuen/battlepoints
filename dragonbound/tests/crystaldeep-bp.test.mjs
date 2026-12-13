import test from 'node:test';
import assert from 'node:assert/strict';
import {CrystalStage,crystalCounts} from '../crystaldeep-bp.mjs';
import {enemyHealth} from '../encounter-stats.mjs';

test('Crystaldeep guards, entrances and exits use walkable surfaces',()=>{
 for(let i=0;i<4;i++){
  const stage=new CrystalStage(i),guards=stage.spawn(enemyHealth);
  assert.equal(guards.filter(e=>!e.dormant).length,crystalCounts[i]);
  for(const e of guards)assert.ok(e.platform.a<=e.x&&e.x<=e.platform.b);
  const r=stage.map,x=r.exit[0]*r.s,h=(r.floor-r.exit[1])*r.s;
  assert.ok(stage.platforms.some(p=>x>=p.a&&x<=p.b&&Math.abs(h-p.h)<1));
  assert.equal(stage.atExit(x,h),false);
  if(stage.control){
   stage.advance(.05,0,0,0,true,true);assert.equal(stage.open,0);
   const d=stage.control;if(d.kind==='lever')stage.leverAt(d.x,d.h).on=true;
   else stage.advance(.05,0,d.x,d.h,true,false);
  }
  for(let n=0;n<25;n++)stage.advance(.05,n*.05,x,h,true,true);
  assert.ok(stage.atExit(x,h));
 }
});
test('Reservoir pump carries a rider from the floor to the upper gallery and back',()=>{
 const stage=new CrystalStage(2),lift=stage.carriers[0];let h=0,peak=0;
 stage.control.on=true;
 for(let i=0;i<700;i++){const move=stage.advance(.033,i*.033,lift.x,h,true,false);h+=move.carryH;peak=Math.max(peak,h);assert.ok(Math.abs(h-lift.body.h)<.001)}
 assert.ok(peak>=790);assert.ok(h<2);
});
test('Colossus telegraphs all three attacks and spent hazards expire',()=>{
 const s=new CrystalStage(3),boss=s.spawn(enemyHealth).at(-1),calls=[];
 assert.equal(boss.kind,'bell');assert.equal(boss.dormant,true);assert.ok(boss.x>s.width*.7);
 // The game loop completes the entrance before combat AI runs.
 boss.arrival=0;boss.dormant=false;
 for(let i=0;i<450;i++){s.ai(boss,.04,i*.04,boss.x-100,boss.platform.h,()=>{},msg=>calls.push(msg));s.tickHazards(.04,0,0,()=>{},()=>{})}
 assert.equal(new Set(calls).size,3);boss.hp=0;
 for(let i=0;i<150;i++){s.ai(boss,.04,i*.04,0,0,()=>{},()=>{});s.tickHazards(.04,0,0,()=>{},()=>{})}
 assert.equal(s.hazards.length,0);
});

test('Exit guards leave the doorway visible and every portal is within walking reach',()=>{
 for(let i=0;i<3;i++){
  const stage=new CrystalStage(i);
  const guard=stage.spawn(enemyHealth).at(-1);
  assert.ok(stage.exitX-guard.x>=47+45 || i===1 && stage.exitX-guard.x>=55);
  assert.ok(stage.exitX+47<=stage.width);
  stage.open=1;
  assert.ok(stage.atExit(Math.min(stage.exitX,stage.width-65),guard.platform.h));
 }
});

test('Cart pulls up beside the rock and lifts stop level with their landings',()=>{
 for(const [room,carrier,landing] of [[0,0,3],[0,1,6],[1,1,6],[2,0,15],[3,0,3]]){
  const stage=new CrystalStage(room),lift=stage.carriers[carrier],ledge=stage.platforms[landing];
  if(stage.control)stage.control.on=true;
  let x=lift.x,h=lift.h;
  const duration=Math.PI/(room===2?.28:.75);
  for(let i=0;i<480;i++){
   const move=stage.advance(duration/240,0,x,h,true,false);
   x+=move.carryX;h+=move.carryH;
   assert.ok(Math.abs(h-lift.body.h)<.001);
   assert.ok(Math.abs(x-(lift.body.a+lift.body.b)/2)<.001);
   if(i===239){
    assert.ok(Math.abs(h-ledge.h)<.001);
    if(lift.key==='cart')assert.ok(Math.abs(lift.body.b-ledge.a)<=1);
   }
  }
  assert.ok(Math.abs(x-lift.x)<.001 && Math.abs(h-lift.h)<.001);
 }
});
