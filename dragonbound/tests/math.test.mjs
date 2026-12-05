import test from 'node:test';
import assert from 'node:assert/strict';
import {angles,time,readTime,allPlans,finish,cycleTime,duration,routes,lifts,patrolAfter,actions} from '../math.mjs';
import {tower,matches,stamp,errorTag} from '../content.mjs';
import {fresh,newRun,rank,observe,claim,validate,priorities} from '../state.mjs';
import {practice} from '../practice.mjs';
test('all 1,440 clock positions and both display formats round-trip',()=>{
 for(let m=0;m<1440;m++){assert.equal(angles(m).hour,(m%720)*.5);assert.equal(angles(m).minute,m%60*6);assert.equal(readTime(time(m)),m);assert.equal(readTime(time(m,true)),m)}
 assert.equal(time(1450),'12:10 am');assert.equal(time(905),'3:05 pm');assert.equal(readTime('2:35 p.m.'),875);
 for(const bad of ['25:00','2:65','0:10 am','13:00pm','-1'])assert.ok(Number.isNaN(readTime(bad)));
});
test('tower resources and exhaustive rescue schedules',()=>{
 assert.deepEqual(Object.values(lifts).map(duration),[6,4]);assert.deepEqual(Object.values(routes).map(duration),[7,6,7]);assert.equal(cycleTime(60,8,3),24);assert.equal(patrolAfter(905),905);assert.equal(patrolAfter(929),935);
 let plans=allPlans();assert.equal(plans.length,12);assert.equal(plans.filter(p=>p.end<=945).length,6);assert.equal(Math.min(...plans.map(p=>p.end)),941);assert.equal(finish(['Charge','Rescue','Lift','Exit'],'Silver','Causeway'),null);assert.equal(finish(actions,'Silver','Causeway'),947);
 const q=tower({gate:875});assert.deepEqual(q.map(r=>r.fields.map(f=>f.value)),[[875],[5],[905],['Silver',2],[24],[7,6,7],[945],[941]]);
 assert.ok(q[7].validate(['15:41'],['Lift','Charge','Rescue','Exit'],'Silver','Causeway'));
});
test('generated commissions and clock misconception detection',()=>{
 for(let id=0;id<21;id++)for(let n=0;n<3;n++){let p=practice(id,n),f=p.fields[0];assert.ok(matches(f,f.type==='dial'?f.value%720:f.type==='time'?time(f.value):f.value));assert.equal(matches(f,''),false)}
 assert.match(errorTag(stamp('',955),'4:55'),/forward/);assert.match(errorTag(stamp('',875),'2:07'),/numeral/);
});
test('independent skill records, parent priorities, export import, idempotent reward',()=>{
 let s=fresh();observe(s,[0],{ok:true,first:true,independent:true,context:'gate'});assert.equal(rank(s.skills[0]),'Developing');s.priority=[7];assert.equal(priorities(s)[0],7);
 s.run=newRun(s);assert.deepEqual(validate(JSON.parse(JSON.stringify(s))),s);assert.equal(claim(s),false);s.run.step=7;s.run.cleared=true;let completed=structuredClone(s.run);assert.ok(claim(s));s.run=completed;assert.equal(claim(s),false);assert.equal(s.xp,120);
 assert.throws(()=>validate({version:7}));assert.throws(()=>validate({...fresh(),skills:{0:{}}}));
});
import {sail,observatory} from '../observatory.mjs';
test('observatory has one earliest fuel-feasible crossing, including the date rollover',()=>{
 assert.deepEqual([sail(1438,'Reed'),sail(1438,'Spire'),sail(1438,'Deep')],[1452,1450,null]);
 assert.equal(time(1450,true),'00:10');assert.deepEqual(observatory().map(q=>q.fields.map(f=>f.value)),[[3],[1500],[14,12],[18],[1437],[1438,6],[16,20,18],['23:58','Spire','Monday 4 May',10]]);
 assert.equal(new Date(Date.UTC(2026,4,3)).getUTCDay(),0);
});
test('evidence needs multiple independent successes in two contexts for mastery',()=>{
 const s=fresh(),log=(context,ok=true,hint=false)=>observe(s,[0],{first:!hint,ok,hint,tag:'hour',independent:!hint&&ok,context});
 log('gate',false);log('gate',false,true);assert.equal(rank(s.skills[0]),'Emerging');
 for(let i=0;i<7;i++)log('gate');assert.equal(rank(s.skills[0]),'Proficient');log('beacon');assert.equal(rank(s.skills[0]),'Mastered');
 assert.equal(s.skills[0].hints,1);assert.equal(s.skills[0].incorrect,1);assert.equal(s.skills[0].errors.hour,1);
});
test('numeric formats and imported nested drafts',()=>{
 const f={type:'number',value:5};for(const raw of ['5','5.0',' 5 ','10/2'])assert.ok(matches(f,raw));
 for(const raw of ['','0x5','1,5','5/0'])assert.ok(!matches(f,raw));
 let s=fresh();s.run=newRun(s);s.run.draft.order='Lift';assert.throws(()=>validate(s));
});
import {planFeedback} from '../content.mjs';
test('a slower safe plan is recognised when its predicted arrival is accurate',()=>{
 const d={order:['Lift','Charge','Rescue','Exit'],lift:'Silver',route:'Aqueduct',0:'3:42 pm'};
 assert.match(planFeedback(d),/reaches safety/);
 assert.match(planFeedback({...d,0:'3:41 pm'}),/arrival time/);
 assert.match(planFeedback({...d,order:actions}),/closes/);
});
