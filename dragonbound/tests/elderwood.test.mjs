import test from 'node:test';
import assert from 'node:assert/strict';
import {elderKeys,elderQuestion,rooms} from '../elderwood.mjs';
import {elderExit} from '../elderwood-art.mjs';
import {ElderStage} from '../elderwood-bp.mjs';
import {expedition,unlocked} from '../dungeons.mjs';
import {fresh,newRun,validate,claim} from '../state.mjs';
import {openSet,question,submit,advance} from '../mastery.mjs';
import {matches} from '../content.mjs';
import {enemyHealth} from '../encounter-stats.mjs';
test('Elderwood mastery sets survive reload, unlock the next dungeon and pay each chest once',()=>{
 const s=fresh();s.rpg.dragons.Ember=0;
 for(const id of elderKeys){
  assert.ok(unlocked(s,id));s.run=newRun(s,id);
  for(const [step,base] of expedition(s.run).entries()){
   const r=s.run;r.step=step;r.cleared=false;r.draft={};delete r.set;
   const set=openSet(s,base);
   for(let i=0;i<set.seeds.length;i++){
    const q=question(r,base);r.draft={0:q.fields[0].value};assert.ok(submit(s,q));assert.equal(submit(s,q),false);
    validate(structuredClone(s));advance(s,base);
   }
   assert.ok(r.cleared);validate(structuredClone(s));
  }
  assert.ok(claim(s));assert.equal(claim(s),false);assert.ok(s.history.at(-1).reward.bp>0);
 }
});
test('Geometry generators cover five difficulty levels with valid numeric and selection answers',()=>{
 for(const id of elderKeys)for(let step=0;step<7;step++)for(let level=1;level<=5;level++)for(let sample=0;sample<90;sample++){
  const seed=(sample*2654435761)>>>0,q=elderQuestion(id,step,seed,sample%5,level),f=q.fields[0];
  assert.ok(q.story&&q.guide);assert.ok(matches(f,f.value));
  if(f.options){assert.equal(new Set(f.options).size,f.options.length);assert.ok(f.options.includes(f.value))}
  else assert.ok(Number.isFinite(f.value));
 }
});
test('Portal objectives, switch latching, spring timing, carrying and irreversible boss defeat',()=>{
 const stage=new ElderStage(0);const spring=stage.devices.find(d=>d.kind==='spring');
 assert.equal(stage.advance(.02,0,spring.x,0,true,false).launch,false);
 let launched=false;for(let i=0;i<12;i++)launched||=stage.advance(.02,i*.02,spring.x,0,true,false).launch;
 assert.ok(launched);assert.equal(stage.open,0);stage.advance(.02,1,1020,0,true,false);assert.ok(stage.powered);
 const platform=stage.devices.find(d=>d.kind==='wood').surface;
 const old=platform.h,move=stage.advance(.05,2,(platform.a+platform.b)/2,old,true,true);assert.equal(move.carryH,platform.h-old);
 for(let i=0;i<30;i++)stage.advance(.05,3+i*.05,1230,0,true,true);
 assert.ok(stage.atExit(1230,0));
 const arena=new ElderStage(3),boss=arena.spawn(enemyHealth).at(-1);assert.equal(boss.platform,arena.platforms[2]);assert.ok(boss.dormant);assert.equal(boss.hp,525);
 // The game loop completes the entrance before combat AI runs.
 boss.arrival=0;boss.dormant=false;const moves=new Set();for(let i=0;i<400;i++){
  arena.ai(boss,.05,i*.05,boss.x+95,boss.platform.h,()=>{},()=>{});if(boss.move)moves.add(boss.move);
 }assert.deepEqual(moves,new Set(['slam','log','whip']));boss.hp=0;arena.hazards=[];for(let i=0;i<100;i++)arena.ai(boss,.05,i*.05,0,0,()=>{},()=>{});assert.equal(arena.hazards.length,0);
});

test('Lesson travel follows opened gates and cleared finales, including only the last Thornak seal',()=>{
 const exits=rooms.map(dungeon=>dungeon.flatMap(([, , ,key],step)=>elderExit(key,step,true)?[step]:[]));
 assert.deepEqual(exits,[[0,6],[3,6],[3,6],[0,6]]);
 assert.equal(elderExit('thornak',6,false),false);
 assert.equal(elderExit('relay',6,true),false);
});

test('Labyrinth switch, wall and extending rail follow one simulation clock',()=>{
 const stage=new ElderStage(2),[lever,plate]=stage.switches;
 const rail=stage.devices.find(d=>d.kind==='retract');
 const lift=stage.devices.find(d=>d.kind==='wood');
 assert.ok(lift.surface.b<plate.x-20);
 assert.ok(stage.spawn(enemyHealth)[1].x>plate.x+70);
 assert.ok(!stage.platforms.includes(rail.surface));
 lever.on=true;
 for(let i=0;i<20;i++)stage.advance(1/60,i/60,lever.x,0,true,false);
 assert.ok(Math.abs(stage.walls[0].u-.5)<1e-6);
 assert.equal(stage.walls[1].u,0);
 assert.ok(!stage.platforms.includes(rail.surface));
 for(let i=1;i<=60;i++){
  stage.advance(1/60,i/60,plate.x,plate.h,true,false);
  assert.equal(rail.surface.a,rail.x);
  assert.ok(Math.abs(rail.surface.b-rail.x-100*i/60)<1e-6);
 }
 assert.equal(stage.platforms.filter(p=>p===rail.surface).length,1);
 assert.equal(stage.walls[1].u,1);
});

test('Worldroot portal and balcony springs sit on their painted ledges',()=>{
 const stage=new ElderStage(1);
 const fixed=stage.platforms.slice(0,13);
 for(const d of stage.devices.filter(d=>d.kind==='spring'&&d.h!==290)){
  assert.ok(fixed.some(p=>d.x>=p.a&&d.x<=p.b&&Math.abs(d.h-p.h)<1));
 }
 const ledge=stage.platforms[11];
 assert.ok(stage.exitX>ledge.a&&stage.exitX<ledge.b);
 stage.open=1;
 assert.ok(stage.atExit(stage.exitX,ledge.h+24));
 assert.ok(stage.atExit(stage.exitX,ledge.h-24));
});

test('a stump golem can walk and guard again after a cast ends between frames',()=>{
 const stage=new ElderStage(0);
 const e=stage.spawn(enemyHealth).find(g=>g.species==='stump');
 Object.assign(e,{arrival:0,cast:.01,dir:-1,move:'strike'});
 const start=e.x;
 let guarded=false;
 for(let i=0;i<120;i++){
  stage.ai(e,.05,i*.05,start-160,e.platform.h,()=>{},()=>{});
  assert.equal(e.cast,0);
  guarded||=e.guard;
 }
 assert.ok(guarded);
 assert.ok(e.x<start);
});
