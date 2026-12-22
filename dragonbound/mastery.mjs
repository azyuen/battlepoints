import {time} from './math.mjs'
import {roomReward} from './education-rewards.mjs'
import {alternative,answerText,identity,exposed,present,support} from './teaching.mjs'
import {languageRoom} from './language.mjs';
import {level as skillLevel,setLevel,estimate,recordEvent,seconds} from './learning.mjs';
import {isVoid,voidQuestion,voidBoss} from './voidlands.mjs';
import {isEmber,emberQuestion,emberBoss} from './emberfall.mjs';
import {isDune,duneQuestion,duneBoss} from './dunewatch.mjs';
import {isCrystal,crystalQuestion,crystalBoss} from './crystaldeep.mjs';
import {isElder,elderQuestion} from './elderwood.mjs';
import {isFrost,frostRoom,frostQuestion} from './frostveil-v3.mjs';
import {isStormEducation,stormRooms,windQuestion} from './windhaven.mjs';
import {classification,generate} from './encounters.mjs';
import {matches,errorTag} from './content.mjs';
import {observe,record} from './state.mjs';

export const rules={F:[5,4],I:[3,2],A:[1,1],B:[1,1]};
const crownSkills=[21,21,21,25,25,12,12];
const slot=r=>r.reviewId===undefined?String(r.step):r.step+'-review-'+r.reviewId;
function make(r,set,seed,index,base){
 if(set.language)return languageRoom(base,set,seed);
 const q=isVoid(set.key)?voidQuestion(set.key,r.step,seed,index,set.level):isEmber(set.key)?emberQuestion(set.key,r.step,seed,index,set.level):isDune(set.key)?duneQuestion(set.key,r.step,seed,index,set.level):isCrystal(set.key)?crystalQuestion(set.key,r.step,seed,index,set.level):isElder(set.key)?elderQuestion(set.key,r.step,seed,index,set.level):isStormEducation(set.key)&&r.reviewId===undefined?windQuestion(r.step,seed,index,set.level,set.key):isFrost(set.key)&&r.reviewId===undefined?frostQuestion(set.key,r.step,seed,index,set.level):generate(set.key,r.step,set.skill,set.level,seed,index,base,r.reviewId!==undefined);
 return {name:base.name,clue:base.clue,scene:base.scene,...q,skill:q.skill||(base.skill.length===1?[set.skill]:base.skill),difficulty:set.level};
}
export function openSet(s,base){
 const r=s.run;
 if(r.set||r.cleared)return r.set;
 const key=r.dungeon==='tower'&&!s.history.length&&!r.hardMode?'tutorial':r.dungeon;
 const skill=(key==='tutorial'&&r.step===7?13:key==='crown'&&r.reviewId===undefined?crownSkills[r.step]:undefined)??base.skill[0],level=skillLevel(s,skill);
 const type=isVoid(key)||isEmber(key)||isDune(key)||isElder(key)||isCrystal(key)?base.type:isStormEducation(key)&&r.reviewId===undefined?stormRooms(key)[r.step].type:isFrost(key)&&r.reviewId===undefined?frostRoom(key,r.step)[2]:classification(key,r.step,skill,level,r.reviewId!==undefined);
 const [count,required]=(key==="elder-guardian"&&r.step===6||voidBoss(key,r.step)||emberBoss(key,r.step)||duneBoss(key,r.step)||crystalBoss(key,r.step))?[3,3]:rules[type],set={key,skill,level,type,required,seeds:[],answers:[],index:0,phase:'question',hints:0,demos:0,developer:false};
 if(r.language){
  set.language=r.language;
  set.level=skillLevel(s,r.language);
 }
 r.previousSets??={};r.ledger??={};
 // Pre-upgrade cleared rooms retain a standard share of the pending chest.
 for(let i=0;i<r.step;i++)r.ledger[i]??={xp:10,coins:3,legacy:true};
 const prior=new Set(r.previousSets[slot(r)]||[]),used=new Set();
 if(set.language)for(const e of (s.learning?.events||[]).filter(e=>e.k===set.language).slice(-4))prior.add(e.key);
 let seed=(Math.random()*4294967296)>>>0;
 for(let i=0;i<count;i++){
  let sig;
  for(let j=0;j<3000;j++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const candidate=make(r,set,seed,i,base);sig=identity(candidate);
   if(j<80&&exposed(s,candidate))continue;
   if(!used.has(sig)&&(!prior.has(sig)||j>=500))break;
   if(j===2999)throw Error('Question generator exhausted for '+key+' / '+skill);
  }
  set.seeds.push(seed);used.add(sig);
 }
 r.previousSets[slot(r)]=[...used];set.hints=r.hints||0;set.developer=!!r.devFilled;set.legacyAssist=!!(r.assist||r.tries);
 r.set=set;return set;
}
export function question(r,base){const t=r.set;return t?make(r,t,t.seeds[t.index],t.index,base):base}
// Save the retirement before showing help. A demo replaces the active slot,
// preserving the room's question count, tier and assessment threshold.
export function teach(s,base,kind){
 const r=s.run,t=r?.set
 if(!t||t.phase!=='question')return
 const active=question(r,base),meta={session:r.id,k:t.language??active.skill[0],mode:'Dragonbound',level:t.level}
 if(kind==='hint'){
  assist(r,kind)
  support(s,active,t,kind,meta)
  return
 }
 const generate=seed=>make(r,t,seed,t.index,base)
 const queued=new Set(t.seeds.map((seed,i)=>identity(make(r,t,seed,i,base))))
 const example=(alternative(active,generate,q=>queued.has(identity(q)))||alternative(active,generate))?.q
 if(!example){assist(r,'hint');support(s,active,t,'hint',meta);return}
 assist(r,'demo')
 support(s,active,t,'example',meta,example)
 const next=alternative(example,generate,q=>exposed(s,q)||queued.has(identity(q)))||alternative(example,generate,q=>exposed(s,q))
 if(next){
  t.seeds[t.index]=next.seed
  t.reassessment=true
  t.hints=t.demos=0
  t.legacyAssist=false
  r.draft={}
  delete t.ticket
  present(s,next.q,t)
 }
 return example
}
export function assist(r,kind){
 const t=r.set;if(t?.phase!=='question')return false;
 if(kind==='developer')t.developer=true;
 else if(kind==='demo')t.demos++;
 else t.hints++;
 return true;
}
export function result(t,hard){
 const score=t.answers.filter(a=>a.ok).length,independent=t.answers.filter(a=>a.independent).length;
 const hints=t.answers.reduce((n,a)=>n+a.hints,0),demos=t.answers.reduce((n,a)=>n+a.demos,0);
 const passed=t.answers.length===t.seeds.length&&score>=t.required,perfect=passed&&independent===t.seeds.length;
 const multiplier=perfect?(hard?2:1.5):passed?1:0;
 return {score,independent,hints,demos,passed,perfect,multiplier,...roomReward(t,passed,perfect,multiplier,hints,demos)};
}
export function submit(s,q){
 const r=s.run,t=r?.set;
 if(!t||t.phase!=='question'||t.answers.length!==t.index)return false;
 const d=r.draft;
 if(q.fields.some((_,i)=>!String(d[i]??'').trim())||q.plan&&(!d.route||!d.lift||d.order?.length!==4))return false;
 const bad=q.fields.findIndex((f,i)=>!matches(f,d[i]));
 const ok=q.validate?q.validate(d,d.order,d.lift,d.route):bad===-1;
 const ticket=present(s,q,t),help=!!(t.hints||t.demos||t.legacyAssist||ticket.assisted)
 const independent=ok&&!help&&!t.developer&&!ticket.repeat;
 const tag=ok?'':bad<0?'Rescue order or route':errorTag(q.fields[bad],d[bad]);
 const a={ok,independent,hints:t.hints,demos:t.demos,developer:t.developer,response:structuredClone(d),tag,date:new Date().toISOString()};
 t.answers.push(a);t.phase='feedback';
 if(!a.developer){
  const context=r.dungeon+'/'+q.name;
  const row=recordEvent(s,{setBased:true,ticket,hints:t.hints,demos:t.demos,revealed:!ok,reassessment:!!t.reassessment,mode:'Dragonbound',dungeon:r.dungeon,session:r.id,step:r.step,type:t.type,context,k:t.language??q.skill[0],level:t.level,sec:seconds(),ok,help,error:ok?'':t.language||tag,prompt:q.english?.prompt||q.story.replace(/<[^>]+>/g,' '),passage:q.english?.passage,options:q.fields.flatMap(f=>f.options||[]),diagram:q.clock!=null?{clock:time(q.clock)}:q.line||q.models||q.given||q.scale,key:ticket.key,answer:JSON.stringify(d),expected:answerText(q)});
  a.independent=!!row?.independent;a.repeat=!!row?.repeat
  for(const flag of ['previouslyMastered','newMastery','retainedMastery','improved','retention'])if(row?.[flag]!=null)a[flag]=row[flag]
  if(t.language)return true;
  for(let i=0;i<a.hints+a.demos;i++)observe(s,q.skill,{hint:true,context});
  observe(s,[q.skill[0]],{first:true,ok,independent:a.independent,tag,context,adaptiveSet:true});
  (s.assessments??=[]).push({...a,run:r.id,step:r.step,skills:q.skill,level:t.level,context,prompt:q.story,seed:t.seeds[t.index],question:t.index+1,type:t.type});
 }
 return true;
}
export function advance(s,base){
 const r=s.run,t=r?.set;if(t?.phase!=='feedback')return false;
 if(t.index<t.seeds.length-1){
  t.index++;delete t.ticket;delete t.reassessment;t.phase='question';t.hints=t.demos=0;t.developer=false;t.legacyAssist=false;r.draft={};delete r.devFilled;return true;
 }
 t.phase='result';const summary=result(t,r.hardMode);
 if(!t.answers.some(a=>a.developer)){
  const k=t.language??t.skill,stats=estimate(s.learning,k)
  const certified=summary.independent>=t.required
  const completion=summary.passed?certified?'independent':'assisted':'practice'
  const evidence={...summary,run:r.id,dungeon:r.dungeon,step:r.step,skill:k,level:t.level,
   type:t.type,date:new Date().toISOString(),completion,required:t.required,
   newMastery:t.answers.some(a=>a.newMastery),previouslyMastered:t.answers.some(a=>a.previouslyMastered),
   retainedMastery:t.answers.some(a=>a.retainedMastery),status:stats.status}
  ;(s.encounters??=[]).push(evidence)
  if(!t.language){
   const v=s.skills[t.skill]??=record()
   if(evidence.newMastery)(v.masteredTiers??=[]).push(t.level)
   if(skillLevel(s,k)===t.level){
    const down=summary.score<t.required-1||!summary.passed&&v.failedTier===t.level
    setLevel(s,k,t.level+(certified?1:down?-1:0))
   }
   v.failedTier=summary.passed?null:t.level
  }
 }
 if(summary.passed){
  r.cleared=true;
  if(r.reviewId===undefined){r.ledger[r.step]={...summary,level:t.level};r.clues[r.step]=base.clue;}
 }
 return true;
}
export function retry(r){
 if(r.set?.phase!=='result'||r.cleared)return false;
 if(r.hardMode){
  r.step=Math.max(0,r.step-1);delete r.reviewId;delete r.nextReview;
  r.clues.length=Math.min(r.step,r.clues.length);
  for(const i of Object.keys(r.ledger))if(+i>=r.step)delete r.ledger[i];
 }
 delete r.set;r.draft={};r.hints=r.tries=0;r.assist=false;delete r.devFilled;return true;
}
