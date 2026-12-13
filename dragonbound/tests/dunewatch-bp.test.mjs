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
 // The game loop completes the entrance before combat AI runs.
 boss.arrival=0;boss.dormant=false;for(let i=0;i<330;i++)tick();
 assert.deepEqual(seen,new Set(['bolt','vortex','sunfall']));
 assert.ok(stage.hazards.some(p=>p.type==='mark'));boss.hp=0;stage.hazards=[];
 for(let i=0;i<90;i++)tick();assert.deepEqual(stage.hazards,[]);
});

test('All eight carriers keep the rider on deck throughout a complete round trip',()=>{
 for(let room=0;room<4;room++){
  for(let index=0;index<2;index++){
   const stage=new DuneStage(room),lift=stage.carriers[index];
   if(stage.control)stage.control.on=true;
   const period=2*Math.PI/(room===2 ? .28 : .75);
   let x=lift.x,h=lift.h;
   for(let i=1;i<=1440;i++){
    const move=stage.advance(period/1440,0,x,h,true,false);
    x+=move.carryX;h+=move.carryH;
    assert.ok(Math.abs(x-(lift.body.a+lift.body.b)/2)<.001);
    assert.ok(Math.abs(h-lift.body.h)<.001);
    if(i===720){
     assert.ok(Math.abs(x-lift.x-lift.dx)<.001);
     assert.ok(Math.abs(h-lift.h-lift.dh)<.001);
    }
   }
   assert.ok(Math.abs(x-lift.x)<.001&&Math.abs(h-lift.h)<.001);
  }
 }
});

test('Oasis ferry docks beside the stonework and Temple lift clears the open portal',()=>{
 const oasis=new DuneStage(0),temple=new DuneStage(1);
 for(const stage of [oasis,temple]){
  stage.control.on=true;
  stage.advance(Math.PI/.75,0,0,0,false,true);
 }
 const ferry=oasis.carriers[0].body,shore=oasis.platforms[3];
 assert.equal(ferry.h,shore.h);
 assert.ok(Math.abs(ferry.b-shore.a)<1);
 const lift=temple.carriers[1].body;
 assert.equal(lift.h,temple.platforms[11].h);
 assert.ok(lift.b<temple.exitX-42);
 assert.equal(temple.atExit(temple.exitX,lift.h),true);
});

test('Observatory ferry spans the gallery gap without cutting through the lift',()=>{
 const stage=new DuneStage(2),[lift,ferry]=stage.carriers;
 stage.control.on=true;
 for(let i=0;i<1500;i++){
  stage.advance(1/60,0,0,0,false,false);
  assert.ok(ferry.body.a>=stage.platforms[6].b&&ferry.body.b<=stage.platforms[7].a);
  if(Math.abs(lift.body.h-ferry.body.h)<25)assert.ok(ferry.body.b<=lift.body.a);
 }
});
