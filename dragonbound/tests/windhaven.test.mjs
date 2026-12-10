import test from 'node:test';
import assert from 'node:assert/strict';
import {WINDHAVEN,windRooms,windQuestion} from '../windhaven.mjs';
import {fresh,newRun,validate,claim} from '../state.mjs';
import {dungeons,expedition,unlocked} from '../dungeons.mjs';
import {openSet,question,submit,advance,retry} from '../mastery.mjs';
import {matches} from '../content.mjs';
import {crop,scenes} from '../../dragonbound-3-preview/panorama.mjs';
import {cuts,mechanismFrame} from '../stormreach-art.mjs';
test('Windhaven uses actual BP panorama and eight native encounters',()=>{
 assert.equal(scenes[WINDHAVEN].file,'stormreach-skywalk.webp');assert.equal(dungeons[WINDHAVEN].title,'Windhaven Village');
 let prior=-1;for(let step=0;step<8;step++){const f=crop(1536,512,scenes[WINDHAVEN].floor,step);assert.ok(f.sx>prior);assert.ok(Math.abs(f.floorY-118)<.001);prior=f.sx}
 for(const box of cuts.boss)assert.ok(box[0]+box[2]<=1024&&box[1]+box[3]<=1536);
});
test('seeded five-tier questions have valid fields and visual models',()=>{
 for(let step=0;step<8;step++)for(let level=1;level<=5;level++)for(let seed=0;seed<100;seed++){
  const q=windQuestion(step,seed,0,level);assert.deepEqual(q,windQuestion(step,seed,0,level));assert.ok(q.fields.length<=4);
  for(const f of q.fields){assert.ok(matches(f,String(f.value))||matches(f,f.value));if(f.options)assert.ok(f.options.includes(f.value))}
  for(const m of q.models){assert.ok(m.d>0&&m.n>=0&&m.n<=m.d);if(m.weights)assert.equal(m.weights.length,m.d)}
  if(q.line)assert.ok(q.line.mark<=q.line.ticks);
  if(step===0){const equal=q.models.find(m=>!m.weights);assert.equal(q.fields[0].value,equal.label)}
  if(step===6&&level<3){const [a,b]=q.models;if(a.kind==='bar')assert.equal(q.fields[0].value,a.n*b.d===b.n*a.d?'Yes':'No');else assert.equal(q.fields[0].value,a.n>b.n?'A':'B')}
  if(step===7){const [a,b]=q.models;assert.equal(q.fields[1].value,2*a.n);assert.equal(b.d,2*a.d)}
 }
});
test('native mastery, duplicate submission guard, adaptive tiers, persistence and reward',()=>{
 const s=fresh();assert.ok(unlocked(s,WINDHAVEN));s.run=newRun(s,WINDHAVEN);
 for(let step=0;step<8;step++){const r=s.run;r.step=step;delete r.set;r.cleared=false;r.draft={};const base=expedition(r)[step];const t=openSet(s,base);assert.equal(t.seeds.length,step<5?5:step<7?3:1);assert.equal(t.required,step<5?4:step<7?2:1);
  for(let i=0;i<t.seeds.length;i++){const q=question(r,base);r.draft=Object.fromEntries(q.fields.map((f,i)=>[i,f.value]));assert.ok(submit(s,q));assert.equal(submit(s,q),false);assert.ok(advance(s,base))}
  assert.ok(r.cleared);assert.equal(s.skills[windRooms[step].skill].difficulty,2);validate(JSON.parse(JSON.stringify(s)));
 }
 assert.ok(claim(s));assert.equal(s.history.at(-1).dungeon,WINDHAVEN);assert.ok(s.xp>0);validate(JSON.parse(JSON.stringify(s)));
});

test('failed foundational set retries and assisted answers do not raise mastery tier',()=>{
 const s=fresh();s.run=newRun(s,WINDHAVEN);const r=s.run,base=expedition(r)[0],first=openSet(s,base);
 for(let i=0;i<first.seeds.length;i++){const q=question(r,base);r.draft={0:q.fields[0].value==='A'?'B':'A'};assert.ok(submit(s,q));advance(s,base)}
 assert.equal(r.cleared,false);assert.ok(retry(r));const second=openSet(s,base);
 assert.notDeepEqual(first.seeds,second.seeds);
 for(let i=0;i<second.seeds.length;i++){const q=question(r,base);r.set.hints=1;r.draft={0:q.fields[0].value};assert.ok(submit(s,q));advance(s,base)}
 assert.ok(r.cleared);assert.equal(s.skills[36].difficulty,1);
});

test('Windhaven finale is a portal and mechanism frames preserve scale and baseline',()=>{assert.equal(windRooms.at(-1).device,'wind-portal');assert.equal(scenes[WINDHAVEN].steps.at(-1),'wind-portal');for(const key of ['lever','fan','crystal','receiver','portal']){const frames=cuts[key].map((_,i)=>mechanismFrame(key,i,150,118,40));for(const f of frames){assert.equal(f.scale,frames[0].scale);assert.equal(f.anchorX,150);assert.equal(f.anchorY,frames[0].anchorY)}}});



test('all Stormreach ground-floor panoramas advance and keep party on screen',()=>{for(const [id,w,h,file] of [['skyforge',1536,724,'stormreach-observatory.webp'],['cloudspire-observatory',1024,1536,'stormreach-tower.webp'],['stormheart-citadel',1536,512,'stormreach-sky-docks.webp']]){const s=scenes[id];assert.equal(s.file,file);assert.equal(s.steps.length,8);let last=-1;for(let i=0;i<8;i++){const f=crop(w,h,s.floor,i);assert.ok(f.sx>last);assert.ok(f.floorY>95&&f.floorY<140);assert.ok(f.sy+f.sh<=h+.001);last=f.sx}}});
