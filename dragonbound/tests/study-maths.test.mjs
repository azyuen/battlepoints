import {test} from 'node:test';
import assert from 'node:assert/strict';
import {areas,skills,makeSet,task,check,finish,structure} from '../study-maths.mjs';
import {fresh,validate} from '../state.mjs';
import {openScholar} from '../scholar.mjs';
import {awardLoot} from '../rpg.mjs';
test('all Dragonbound skill IDs have self-contained maths tasks at all levels',()=>{
 const ids=areas.flatMap(x=>x[2]);
 assert.deepEqual(ids.sort((a,b)=>a-b),skills.map((_,i)=>i));
 for(const id of ids)for(let L=1;L<=5;L++)for(let i=0;i<40;i++){
  const q=task(id,L,i*93451);
  assert.ok(check(q,q.answer),JSON.stringify(q));
  assert.ok(!check(q,''));
  assert.ok(q.hint&&!/undefined|NaN/.test(q.prompt+q.answer)&&!q.answer.startsWith('-'));
 }
});
test('normalisation respects equivalent fractions, simplification, times and zero',()=>{
 assert.ok(check(task(0,1,1),task(0,1,1).answer.replace(/^0/,'')));
 assert.ok(check({unit:'fraction',answer:'1/2'},'2 / 4'));
 assert.ok(!check({unit:'simplest fraction',answer:'1/2'},'2/4'));
 assert.ok(check({unit:'',answer:'0'},'0'));
});
function attempt(p,mode,ids,correct){
 const sets=ids.map(id=>makeSet(id,p.skills[id]?.difficulty||1,17472));
 for(const s of sets)s.qs.forEach((q,i)=>q.result={correct:i<correct,help:false,elapsed:2,value:'1'});
 p.maths??={seconds:0,rewards:[],history:[]};
 const run=p.maths.run={mode,name:mode,sets};
 const summary=finish(p,run);
 assert.equal(finish(p,run),undefined);
 return summary;
}
test('guided sets leave skill records alone and first attempts advance shared difficulty',()=>{
 const p=fresh();
 attempt(p,'Learn',[8],5);
 assert.equal(p.skills[8],undefined);
 assert.deepEqual([structure(1),structure(3),structure(5)],[[5,4],[3,2],[1,1]]);
 for(const n of [4,4,2,2,1])attempt(p,'Practice',[8],n);
 assert.deepEqual(p.skills[8].masteredTiers,[1,2,3,4,5]);
 assert.equal(p.bp,5);
 validate(JSON.parse(JSON.stringify(p)));
});
test('a daily chest survives reloading, cannot be opened or earned twice and keeps English intact',()=>{
 const p=fresh();p.rpg.dragons.Ember=0;p.english={log:[],rewards:[]};
 attempt(p,'Daily',[0,6,8],4);
 attempt(p,'Daily',[1,7,9],5);
 assert.equal(p.bp,30);assert.equal(p.xp,60);
 const restored=validate(JSON.parse(JSON.stringify(p)));
 assert.ok(openScholar(restored,awardLoot));
 assert.equal(openScholar(restored,awardLoot),undefined);
 assert.deepEqual(restored.english,p.english);
});
import {exams,examTask} from '../study-maths.mjs';
test('question sets vary and all assessment keys can be entered',()=>{
 for(let id=0;id<100;id++){
  const qs=makeSet(id,1,128).qs;
  assert.equal(new Set(qs.map(q=>q.prompt+JSON.stringify(q.diagram))).size,5,'skill '+id);
 }
 for(const [i,[,ids]] of exams.entries())for(const id of ids)for(let s=0;s<300;s++){
  const q=examTask(i,id,s);
  assert.ok(check(q,q.answer),JSON.stringify(q));
 }
});
