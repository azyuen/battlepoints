import {recordEvent} from './learning.mjs'
import {present,support,exposed} from './teaching.mjs'
import {example} from './spells.mjs'
import {rewardDragon} from './rpg.mjs';
import {available,challenge,correct,spells,forms} from './spells.mjs';
import {observe} from './state.mjs';

export const enemies={
 tower:{name:'Frozen Bellkeeper',hp:[80],attacks:[['Pendulum sweep',14],['Ice hammer',22]],weak:['reversal','rewind']},
 observatory:{name:'Midnight Leviathan',hp:[85],attacks:[['Rising tide',12],['Lunar surge',18],['Eclipse wave',24]],weak:['alignment','midnight','eclipse']},
 foundry:{name:'Brass Colossus',hp:[90],attacks:[['Forge hammer',22],['Cooling vent',10]],weak:['infusion','pressure']},
 citadel:{name:'The Flooded Guardian',hp:[85],attacks:[['Crushing current',16],['Fracture the shield',20]],weak:['barrier','prison']},
 skybridge:{name:'The Storm Drake',hp:[90],attacks:[['Tailwind dive',14],['Chain lightning',24],['Wing sweep',16]],weak:['intercept','velocity','energy']},
 palace:{name:'The Timekeeper',hp:[40,45,55],attacks:[['Fractured hour',15],['Prism rupture',19],['End of time',23]],weak:['rewind','geometry','intercept']}
};
for(const [id,name,hp] of [['grotto','Faceted Lynx',80],['glacier','Aurora Stag',90],['lake','Moonfin Ray',85],['orchard','Rime Owl',95],['mirror','Glass Moth',100],['crown','Eclipse Wyrm',120]]){
 enemies[id]={name,hp:[hp],attacks:[['Crystal surge',14],['Frost ripple',18]],weak:['prism','shard']};
}
export const damageTable=[0,10,20,30,40,60];
export const effects=['Dragon spark','Weak spark','Small projectile','Magic blast','Powerful explosion','Critical strike'];
export function createBattle(s,seed=Math.floor(Math.random()*4294967296)){
 const r=s.run;if(Object.keys(s.rpg.dragons).length&&(!r.gatePassed||r.step!==7))throw Error('Complete the Mastery Gate first.');return r.battle={version:1,seed,id:r.dungeon,phase:0,round:1,hp:enemies[r.dungeon].hp[0],life:100,status:'intro',history:[],answers:[],elapsed:0,sim:!!r.simBoss};
}
const strong=(s,id)=>{const v=s.skills[id];return !!v&&v.independent>=4&&v.independent/Math.max(1,v.attempted)>=.8};
export const choices=(s,b)=>available(b.id,b.phase,strong(s,1),s.run.hardMode);
export function threat(b){const e=enemies[b.id],i=b.id==='palace'?b.phase:(b.round-1)%e.attacks.length;return {name:e.attacks[i][0],damage:e.attacks[i][1],weak:e.weak[i%e.weak.length]}}
export const phaseName=b=>b.id==='palace'?forms[b.phase]:enemies[b.id].name;
// Educational guardian cards have their own instrument UI. Their question
// identity must include the route or tile data shown beside the prompt.
function spellQuestion(q){
 return {prompt:q.prompt,diagram:{kind:q.kind,items:q.items,routes:q.routes,ticks:q.ticks,unit:q.unit}}
}
export function presentCard(s){
 const b=s.run.battle
 if(!b.sim&&!b.developer&&b.status==='aim')return present(s,spellQuestion(card(b)),b.cards[b.index])
}
export function prepare(s,key){
 const b=s.run.battle;if(!['intro','ready'].includes(b.status)||!choices(s,b).includes(key))return false;
 b.key=key;b.answers=[];b.index=0;
 const pool=choices(s,b);
 // Palace rounds cross instruments inside each phase. Other guardians deepen one selected spell.
 const rotation=b.id==='palace'?[key,...pool.filter(k=>k!==key),key]:Array(5).fill(key);
 b.cards=rotation.map((k,i)=>{
  const skill=spells[k][1],level=Math.min(5,Math.max(1,Math.min(Object.keys(s.rpg.dragons).length?2:5,s.skills[skill]?.difficulty||1)));
  let seed=(b.seed+Math.imul(b.round,2654435761)+Math.imul(i+1,2246822519))>>>0,q;
  for(let j=0;j<200;j++){
   q=challenge(k,seed,level,i);
   if(!b.seen?.includes(JSON.stringify([q.prompt,q.items,q.routes]))&&(j>=64||!exposed(s,spellQuestion(q))))break;
   seed=(seed+7919)>>>0;
  }
  (b.seen??=[]).push(JSON.stringify([q.prompt,q.items,q.routes]));
  const timed=!Object.keys(s.rpg.dragons).length&&strong(s,skill)&&(s.run.hardMode||k==='frozen');
  return {key:k,seed,level,limit:timed?(['tiles','sequence','allocation','route','volume'].includes(q.kind)?40000:level>=3?35000:25000):0};
 });
 resetCard(b);return true;
}
export function card(b){const c=b.cards[b.index];return challenge(c.key,c.seed,c.level,b.index)}
function resetCard(b){b.status='aim';b.hint=false;b.elapsed=0;b.draft=structuredClone(card(b).initial)}
export function hint(s){
 const b=s.run.battle;if(b.status!=='aim'||b.hint||s.run.hardMode)return false;b.hint=true
 if(!b.sim&&!b.developer){
  const q=card(b)
  support(s,spellQuestion(q),b.cards[b.index],'hint',{k:q.skill,session:s.run.id,mode:'Dragonbound',level:q.level})
 }
 return true;
}
export function seal(s,timedOut=false){
 const r=s.run,b=r.battle;if(b.status!=='aim'||b.answers.length!==b.index)return false;
 const q=card(b),ok=!timedOut&&correct(q,b.draft),a={skill:q.skill,key:q.key,level:q.level,prompt:q.prompt,ok,independent:ok&&!b.hint,hint:b.hint,timedOut,ms:Math.round(b.elapsed),date:new Date().toISOString(),answer:structuredClone(b.draft)};
 b.answers.push(a);b.history.push(a);
 if(!b.sim&&!b.developer){
  const context=r.dungeon+'/'+spells[q.key][0],tag=timedOut?'Timer expired':'Instrument setting';
  const ticket=presentCard(s)
  const row=recordEvent(s,{...spellQuestion(q),ticket,key:ticket.key,mode:'Dragonbound',session:r.id,
   dungeon:r.dungeon,k:q.skill,level:q.level,context,sec:Math.round(b.elapsed/1000),ok,help:b.hint,hints:Number(b.hint),
   expired:timedOut,revealed:!ok&&!timedOut,error:ok||timedOut?'':tag,answer:JSON.stringify(b.draft),expected:example(q)})
  a.independent=!!row.independent
  if(b.hint)observe(s,[q.skill],{hint:true,context});
  // A timer expiry is recorded separately and never lowers the learner's level.
  if(!timedOut)observe(s,[q.skill],{first:true,ok,independent:a.independent,context,tag,adaptiveSet:true});
  (s.assessments??=[]).push({...a,skills:[q.skill],run:r.id,battleSeed:b.seed,round:b.round,phase:b.phase,step:7,type:'spell',context,seed:b.cards[b.index].seed,hints:Number(b.hint),demos:0,tag:ok?'':tag});
 }
 b.status='feedback';
 if(b.answers.length===5){
  const score=b.answers.filter(a=>a.ok).length,critical=b.answers.every(a=>a.independent);
  const damage=score>=4?b.hp:0,t=threat(b);
  const exposed=b.key===t.weak,retaliation=0;
  b.cast={beforeHP:b.hp,score,damage,critical,exposed,retaliation,attack:t.name};b.hp=Math.max(0,b.hp-damage);b.status='cast';
 }
 return true;
}
export function nextCard(b){if(b.status!=='feedback')return false;b.index++;resetCard(b);return true}
function finish(s,won){
 const r=s.run,b=r.battle;b.status=won?'won':'lost';
 if(b.sim)return;
 const answers=b.history,count=answers.length,hints=answers.filter(a=>a.hint).length,ind=answers.filter(a=>a.independent).length;
 const perfect=!b.developer&&count>0&&ind===count,level=Math.max(1,...answers.map(a=>a.level));
 const stats={id:r.id,dungeon:r.dungeon,date:new Date().toISOString(),won,hard:!!r.hardMode,count,correct:answers.filter(a=>a.ok).length,independent:ind,hints,level,
 perfectSpells:b.perfectSpells||0,failedSpells:b.failedSpells||0,skills:[...new Set(answers.map(a=>a.skill))]};
 stats.seed=b.seed;stats.bySkill={};
 for(const a of answers){
  const row=stats.bySkill[a.skill]??={attempted:0,correct:0,independent:0,hints:0,expired:0,activeMs:0,levels:[]};
  row.attempted++;row.correct+=Number(a.ok);row.independent+=Number(a.independent);row.hints+=Number(a.hint);
  row.expired+=Number(a.timedOut);row.activeMs+=a.ms;if(!row.levels.includes(a.level))row.levels.push(a.level);
 }
 if(!b.developer)(s.battles??=[]).push(stats);
 if(won){
  if(Object.hasOwn(s.rpg.dragons,s.dragon))rewardDragon(s);
  r.ledger??={};for(let i=0;i<7;i++)r.ledger[i]??={xp:10,coins:3,legacy:true};
  const multiplier=perfect?(r.hardMode?2:1.5):1;
  const base=10+Math.floor(6*ind/Math.max(1,count))+level+stats.skills.length+(r.hardMode?3:0);
  r.ledger[7]={perfect,level,xp:Math.round(base*multiplier),coins:Math.max(1,Math.round((4+level)*multiplier)-hints),boss:true};
  r.cleared=true;
 }
}
export function resolve(s){
 const b=s.run.battle;
 if(b.status==='cast'){
  b.perfectSpells=(b.perfectSpells||0)+Number(b.cast.critical);b.failedSpells=(b.failedSpells||0)+Number(!b.cast.score);
  if(!b.hp){
   if(b.phase+1>=enemies[b.id].hp.length)finish(s,true);
   else{b.phase++;b.hp=enemies[b.id].hp[b.phase];b.life=Math.min(100,b.life+10);b.round++;b.status='intro'}
  }else{b.round++;b.status='ready'}
 }else if(b.status==='counter'){
  b.life=100;b.round++;b.status='ready'
 }else return false;
 return true;
}
export function restart(s){
 const r=s.run,b=r.battle;if(!b||!(b.status==='lost'||b.sim&&b.status==='won'))return false;
 if(!b.sim&&r.hardMode){delete r.gatePassed;r.step=6;r.clues=r.clues.slice(0,6);if(r.ledger)delete r.ledger[6]}
 delete r.battle;if(!r.testBattle)delete r.simBoss;r.cleared=false;r.draft={};return true;
}
export function simulate(s,act,enabled){
 if(!enabled||s.name!=='Arkon_Den'||!s.run?.battle||['won','lost'].includes(s.run.battle.status))return false;
 const r=s.run,b=r.battle;
 if(act==='inspect'||act==='preview')return true;
 if(!b.sim){b.developer=true;r.devProgress=true;}
 if(/^strike-[0-5]$/.test(act)){
  if(!['ready','intro','aim','feedback'].includes(b.status))return false;
  b.status='ready';prepare(s,choices(s,b)[0]);const target=Number(act.at(-1));
  for(let i=0;i<5;i++){b.draft=structuredClone(card(b).solution);seal(s,i>=target);if(i<4)nextCard(b)}
  return true;
 }
 if(act==='win'||act==='lose'){if(act==='win')b.hp=0;finish(s,act==='win');return true}
 if(act==='phase'){b.phase=Math.min(enemies[b.id].hp.length-1,b.phase+1);b.hp=enemies[b.id].hp[b.phase];b.round++;b.status='intro';return true}
 if(b.status==='aim'&&act==='fill'){b.draft=structuredClone(card(b).solution);return true}
 if(b.status==='aim'&&act==='wrong'){const q=card(b);b.draft=Array.isArray(q.solution)?(q.kind==='tiles'?[]:q.kind==='sequence'?[...q.solution].reverse():q.solution.map(()=>1)):q.solution===0?1:q.solution-1;return true}
 return act==='inspect'||act==='preview';
}

// Promote a previous sandbox battle explicitly; normal developer battles already award progression.
export function enableProgression(s,enabled){
 const r=s.run,b=r?.battle;
 if(!enabled||s.name!=='Arkon_Den'||!b?.sim)return false;
 b.sim=false;r.simBoss=false;b.developer=true;r.devProgress=true;
 if(b.status==='won'){b.hp=0;finish(s,true)}
 return true;
}

// Validate only this optional extension. Old saves have no combat state.
export function validBattle(r){
 const b=r.battle,int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
 if(!b||b.version!==1||!Object.hasOwn(enemies,r.dungeon)||r.step!==7||b.id!==r.dungeon||
 !int(b.seed,0,4294967295)||!int(b.phase,0,enemies[b.id].hp.length-1)||!int(b.round,1,100000)||
 !int(b.life,0,100)||!int(b.hp,0,enemies[b.id].hp[b.phase])||!['intro','ready','aim','feedback','cast','counter','won','lost'].includes(b.status)||
 typeof b.sim!=='boolean'||!Array.isArray(b.history)||!Array.isArray(b.answers)||b.answers.length>5||
 ![...b.history,...b.answers].every(a=>a&&typeof a.ok==='boolean'&&typeof a.independent==='boolean'&&typeof a.hint==='boolean'&&typeof a.prompt==='string'&&Object.hasOwn(spells,a.key))||
 !Number.isFinite(b.elapsed)||b.elapsed<0||b.seen&&!Array.isArray(b.seen))return false;
 if(b.cast&&(!int(b.cast.score,0,5)||!int(b.cast.damage,0,1000)||!int(b.cast.retaliation,0,100)||!enemies[b.id].attacks.some(([name])=>name===b.cast.attack)))return false;
 if(['cast','counter'].includes(b.status)&&(!b.cast||b.answers.length!==5))return false;
 if(b.cards){
  if(!Array.isArray(b.cards)||b.cards.length!==5||!int(b.index,0,4)||!Object.hasOwn(spells,b.key)||
  !b.cards.every(c=>c&&Object.hasOwn(spells,c.key)&&int(c.seed,0,4294967295)&&int(c.level,1,5)&&int(c.limit,0,60000)))return false;
  const q=card(b),v=b.draft;
  if(typeof q.initial==='number'&&!Number.isSafeInteger(v))return false;
  if(Array.isArray(q.initial)&&(!Array.isArray(v)||v.length>64||!v.every(x=>int(x,0,63))))return false;
  if(q.kind==='calendar'&&!int(v,0,100000))return false;
 }else if(!['intro','ready','won','lost'].includes(b.status))return false;
 return r.cleared===(b.status==='won'&&!b.sim);
}
