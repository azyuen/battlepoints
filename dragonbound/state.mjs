import {reserve} from './education-rewards.mjs'
import {validatePlan} from './policy.mjs';
import {migrate,estimate} from './progress.mjs';
import {isVoid,voidKeys,voidBoss} from './voidlands.mjs';
import {isEmber,emberKeys,emberBoss} from './emberfall.mjs';
import {isDune,duneKeys,duneBoss} from './dunewatch.mjs';
import {isCrystal,crystalKeys,crystalBoss} from './crystaldeep.mjs';
import {isElder,elderKeys} from './elderwood.mjs';
import {isFrost} from './frostveil-v3.mjs';
import {isStormEducation} from './windhaven.mjs';
import {inventory,validateInventory,species,settleDragon} from './rpg.mjs';
import {demonstratedLevel} from './loot-balance.mjs';
import {validBattle} from './combat.mjs';
import {relics} from './loot.mjs';
import {dragons,skills} from './content.mjs';
import {dungeons,mastery} from './dungeons.mjs';
export const LEGACY_KEY='dragonbound.atlas.v1',KEY='dragonbound.atlas.v3';
export const fresh=()=>({version:2,rpg:inventory(),name:'Explorer',dragon:'Ember',xp:0,bp:0,coins:0,crystals:0,inventory:[],eggs:[],equipped:'',history:[],skills:{},priority:[],seconds:0,run:null});
export const record=()=>({attempted:0,first:0,independent:0,incorrect:0,hints:0,errors:{},contexts:[],last:'',difficulty:1});
// Compatibility for older consumers of the raw observation counters.
export function rank(s){
 if(!s?.attempted)return 'Not assessed';
 if(s.independent>=7&&s.contexts.length>=2&&s.independent/s.attempted>=.85)return 'Mastered';
 if(s.independent>=3&&s.independent/s.attempted>=.7)return 'Proficient';
 return s.independent>=1?'Developing':'Emerging';
}
export function observe(state,ids,{first,ok,hint,independent,tag,context,difficulty=1,adaptiveSet=false}){
 for(const id of ids){let s=state.skills[id]??=record();if(first)s.attempted++;if(hint)s.hints++;else if(ok){if(first)s.first++;if(independent){s.independent++;if(!s.contexts.includes(context))s.contexts.push(context)}}else{s.incorrect++;s.errors[tag]=(s.errors[tag]||0)+1}
 s.last=new Date().toISOString();s.introduced??=s.last;if(!adaptiveSet)s.difficulty=Math.max(1,Math.min(5,(s.difficulty||1)+(independent&&s.independent%3===0&&s.contexts.length>=2?1:!hint&&!ok&&first&&s.incorrect%2===0?-1:0)));}
}
export function newRun(s,dungeon='tower'){
 const n=s.history.length,ranked=estimate(s.learning,0).status;
 const bank=n===0?[875]:ranked==='Proficient'||ranked==='Mastered'?[948,1298,1437]:[955,875,1075]; // afternoon clock faces
 return {id:(globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+Math.random().toString(36).slice(2)),dungeon,engineVersion:3,seed:Math.floor(Math.random()*2147483647),adaptiveLevels:Object.fromEntries(skills.map((_,i)=>[i,s.skills[i]?.difficulty||1])),step:0,gate:n===0?875:720+Math.floor(Math.random()*12)*60+(ranked==='Proficient'||ranked==='Mastered'?Math.floor(Math.random()*60):5*Math.floor(Math.random()*12)),tries:0,hints:0,clues:[],draft:{},cleared:false,assist:false,started:new Date().toISOString()};
}
export const rarities=['Common','Uncommon','Rare','Epic','Legendary','Mythical'];
export function claim(s){
 const r=s.run;if(!r||!isFrost(r.dungeon)&&!isStormEducation(r.dungeon)&&!isElder(r.dungeon)&&!isVoid(r.dungeon)&&!isEmber(r.dungeon)&&!isDune(r.dungeon)&&!isCrystal(r.dungeon)&&Object.keys(s.rpg.dragons).length&&(!r.gatePassed||!r.battle)||!r.cleared||r.step!==(isElder(r.dungeon)||isVoid(r.dungeon)||isEmber(r.dungeon)||isDune(r.dungeon)||isCrystal(r.dungeon)?6:7)||(r.battle&&(r.battle.status!=='won'||r.battle.sim))||s.history.some(h=>h.id===r.id))return false;
 if(!reserve(s,'expedition:'+r.id))return false
 const ledger=Object.values(r.ledger||{});
 const limited=ledger.length>0&&ledger.filter(e=>e.limited||e.completion==='assisted').length>=ledger.length/2;
 const attempts=r.language?(s.learning?.events||[]).filter(e=>e.session===r.id).map(e=>({...e,run:r.id,hints:Number(e.help),demos:0,independent:e.independent??(e.first&&!e.help)})):(s.assessments||[]);
 const quality=ledger.length?{clean:ledger.filter(e=>e.perfect).length,hard:ledger.filter(e=>e.perfect&&(r.hardMode||e.level>=3)).length,errors:attempts.filter(a=>a.run===r.id&&!a.ok).length,hints:attempts.filter(a=>a.run===r.id).reduce((n,a)=>n+a.hints+a.demos,0)}:r.quality??{clean:0,errors:0,hints:0,hard:0},rarity=limited?'Common':r.battle&&r.dungeon==='palace'?'Legendary':rarities[Math.max(0,Math.min(5,1+Math.floor(quality.clean/3)+Math.floor(quality.hard/3)-Math.floor((quality.errors+quality.hints)/3)))];
 s.history.push({id:r.id,...(r.language?{subject:"English"}:{}),dungeon:r.dungeon,hardMode:!!r.hardMode,date:new Date().toISOString(),rarity,limited,mastery:mastery(quality),lootLevel:demonstratedLevel(s,r),...(r.devProgress?{developer:true}:{})});const reward={xp:Math.max(40,80+quality.clean*8+quality.hard*5-quality.hints*8-quality.errors*3),coins:Math.max(5,20+quality.clean*2-quality.hints*3-quality.errors),crystals:Math.max(1,rarities.indexOf(rarity))};if(ledger.length){reward.xp=ledger.reduce((n,e)=>n+e.xp,0);reward.coins=ledger.reduce((n,e)=>n+e.coins,0)}Object.assign(s.history.at(-1),{reward,...(ledger.length?{ledger:r.ledger}:{})});if(r.gateReward){reward.xp+=r.gateReward.xp;reward.coins+=r.gateReward.coins} const prior=s.history.slice(0,-1).filter(h=>!h.developer),first=!prior.some(h=>h.dungeon===r.dungeon&&(h.subject==='English')===!!r.language),rank=mastery(quality);const answers=attempts.filter(a=>a.run===r.id&&a.ok&&!a.hints&&!a.demos&&!a.developer&&a.independent!==false);const questionBP=answers.length?answers.reduce((n,a)=>n+(a.level>=3||a.type==='A'?5:a.level===2||a.type==='I'?3:2),0):quality.clean*2+quality.hard*3;const bonus=quality.errors===0&&quality.hints===0&&quality.clean>=7?15:rank==='Gold'?10:rank==='Silver'?5:0;const learning=(s.encounters||[]).filter(e=>e.run===r.id&&e.newLearning),newSteps=new Set(learning.map(e=>e.step));const newBP=answers.filter(a=>newSteps.has(a.step)).reduce((n,a)=>n+(a.type==='A'?5:a.type==='I'?3:2),0);reward.bp=r.devProgress?0:Math.floor(first?questionBP+20+bonus:((questionBP-newBP+10+bonus)*.25+newBP))+(!r.devProgress?learning.filter(e=>e.newMastery).length*5:0);const realmKeys=Object.keys(dungeons).filter(k=>k.startsWith('frost'));const realmGroups=[voidKeys,emberKeys,duneKeys,crystalKeys,elderKeys,realmKeys,['tower','observatory','foundry','citadel','skybridge','palace']];const completed=new Set([...prior.map(h=>h.dungeon),r.dungeon]);if(!r.devProgress&&first&&realmGroups.some(g=>g.length&&g.includes(r.dungeon)&&g.every(k=>completed.has(k))))reward.bp+=30;const masteryBP=r.devProgress?0:learning.filter(e=>e.newMastery).length*5;const baseBP=r.devProgress?0:Math.floor(first?questionBP+20+bonus:((questionBP-newBP+10+bonus)*.25+newBP));reward.bpBreakdown=r.devProgress?[['Developer run',0]]:[['Independent answers',questionBP],['Dungeon completion',first?20:10],['Performance bonus',bonus],...(!first?[['Replay adjustment',baseBP-questionBP-10-bonus]]:[]),['New mastery',masteryBP],['Realm completion',reward.bp-baseBP-masteryBP]];const challengeXP=answers.reduce((n,a)=>n+(a.level>=3||a.type==='A'?8:a.level===2||a.type==='I'?4:0),0);reward.challengeXP=r.devProgress?0:challengeXP;reward.xp+=reward.challengeXP;
 if(limited&&!r.devProgress){
  reward.bp=Math.min(reward.bp,first?6:2)
  reward.bpBreakdown=[['Practice',reward.bp]]
  reward.challengeXP=0
  reward.xp=Math.min(reward.xp,first?20:8)
  reward.coins=0
 }
 s.xp+=reward.xp;s.bp=(s.bp??0)+reward.bp;
 if(!s.eggs.includes('Minute Wyrm'))s.eggs.push('Minute Wyrm');
 const item=rarity+' · '+relics[r.dungeon][0];
 s.history.at(-1).item=item; s.history.at(-1).ability=relics[r.dungeon][1];
 if(!s.inventory.includes(item))s.inventory.push(item);
 if(Object.hasOwn(s.rpg.dragons,s.dragon))settleDragon(s,s.history.at(-1));
 s.run=null;return true;
}
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
const str=v=>typeof v==='string'&&v.length<500;
const ints=v=>Number.isSafeInteger(v)&&v>=0;
const arr=(v,test)=>Array.isArray(v)&&v.every(test);
export function validate(s){
 if(!obj(s)||![1,2].includes(s.version)||!species.includes(s.dragon)||!str(s.name)||!str(s.equipped)||
 ![s.xp,s.coins,s.crystals,s.seconds].every(ints)||!arr(s.inventory,str)||!arr(s.eggs,str)||
 !arr(s.priority,i=>ints(i)&&i<skills.length)||!arr(s.history,h=>obj(h)&&[h.id,h.date,h.dungeon,h.rarity].every(str))||
 !obj(s.skills)||!Object.entries(s.skills).every(([k,v])=>skills[k]&&obj(v)&&[v.attempted,v.first,v.independent,v.incorrect,v.hints,v.difficulty].every(ints)&&str(v.last)&&arr(v.contexts,str)&&obj(v.errors)&&Object.values(v.errors).every(ints)))throw Error('This file does not contain a supported Dragonbound save.');
 if(s.parkedRun){
  const {parkedRun,...copy}=s;
  validate({...copy,run:parkedRun});
 }
 if(s.learning&&(!obj(s.learning)||!['events','sessions','portfolio'].every(k=>Array.isArray(s.learning[k]))||!obj(s.learning.settings)||!obj(s.learning.guided)))throw Error('Invalid learning record');
 if(s.learning?.plan)s.learning.plan=validatePlan(s.learning.plan)
 if(s.learning&&(!s.learning.events.every(e=>obj(e)&&Number.isFinite(e.at))||
    ['seen','levels','profiles','claims','snapshots'].some(k=>s.learning[k]!=null&&!obj(s.learning[k]))||
    s.learning.support&&!arr(s.learning.support,obj)))throw Error('Invalid learning evidence')
 const r=s.run;if(r!==null&&(!obj(r)||!str(r.id)||!Object.hasOwn(dungeons,r.dungeon)||!ints(r.step)||r.step>(isElder(r.dungeon)||isVoid(r.dungeon)||isEmber(r.dungeon)||isDune(r.dungeon)||isCrystal(r.dungeon)?6:7)||!ints(r.gate)||r.gate>=1440||!ints(r.hints)||!ints(r.tries)||typeof r.cleared!=='boolean'||typeof r.assist!=='boolean'||!str(r.started)||!arr(r.clues,str)||!obj(r.draft)))throw Error('The saved expedition is incomplete.');
 if(r){
   if(r.battle!==undefined&&!validBattle(r)){
    // Keep the profile and the seven passage rewards if an interrupted import
    // contains a partial battle. Only the unclaimable boss share is discarded.
    delete r.battle;if(r.ledger)delete r.ledger[7];r.cleared=false;
   }
   if(r.set!==undefined){
    const t=r.set,rule=(r.dungeon==='elder-guardian'&&r.step===6||voidBoss(r.dungeon,r.step)||emberBoss(r.dungeon,r.step)||duneBoss(r.dungeon,r.step)||crystalBoss(r.dungeon,r.step))?[3,3]:{F:[5,4],I:[3,2],A:[1,1],B:[1,1]}[t?.type];
    if(!obj(t)||!rule||!(t.key===r.dungeon||(r.dungeon==='tower'&&t.key==='tutorial'))||
     !ints(t.skill)||!skills[t.skill]||!ints(t.level)||t.level<1||t.level>5||
     !arr(t.seeds,seed=>ints(seed)&&seed<=4294967295)||t.seeds.length!==rule[0]||t.required!==rule[1]||
     !ints(t.index)||t.index>=rule[0]||!['question','feedback','result'].includes(t.phase)||
     ![t.hints,t.demos].every(ints)||!arr(t.answers,a=>obj(a)&&typeof a.ok==='boolean'&&typeof a.independent==='boolean'&&
      typeof a.developer==='boolean'&&[a.hints,a.demos].every(ints)&&obj(a.response)&&str(a.date))||
     t.answers.length!==t.index+(t.phase==='question'?0:1)||
     (t.phase==='result'&&t.answers.length!==rule[0])||
     r.cleared!==(t.phase==='result'&&t.answers.filter(a=>a.ok).length>=t.required))
      throw Error('The saved question set is incomplete.');
   }
   if(r.gateReward&&(!ints(r.gateReward.xp)||!ints(r.gateReward.coins)))throw Error('Invalid Mastery Gate reward.');
   if(r.dragonReward&&(!species.includes(r.dragonReward.name)||!ints(r.dragonReward.xp)||![r.dragonReward.previous,r.dragonReward.stage].every(i=>ints(i)&&i<=4)))throw Error('Invalid dragon reward.');
   if(r.ledger!==undefined&&(!obj(r.ledger)||!Object.entries(r.ledger).every(([i,v])=>/^[0-7]$/.test(i)&&obj(v)&&ints(v.xp)&&ints(v.coins))))throw Error('Invalid pending chest rewards.');
   if(r.previousSets!==undefined&&(!obj(r.previousSets)||!Object.values(r.previousSets).every(v=>arr(v,x=>typeof x==='string'))))throw Error('Invalid recent questions.');
   if(r.reviewId!==undefined&&(!ints(r.reviewId)||r.reviewId>=skills.length))throw Error('Unknown commission in save.');
   if(r.variant!==undefined&&!ints(r.variant))throw Error('Invalid practice variation.');
   const choices=['Charge','Lift','Rescue','Exit'];
   if(!Object.entries(r.draft).every(([key,v])=>key==='order'?arr(v,a=>choices.includes(a))&&new Set(v).size===v.length:
     ['lift','route','0','1','2','3'].includes(key)&&(str(v)||Number.isFinite(v))))throw Error('Invalid puzzle setting.');
 }
 if(s.version===1){s.rpg=inventory();s.version=2;if(r?.battle)r.gatePassed=true}
 if(s.bp===undefined){s.bp=s.xp+s.coins+s.crystals;s.coins=0;s.crystals=0;}if(!ints(s.bp))throw Error('Invalid Battle Points balance.');
 validateInventory(s.rpg);if(Object.keys(s.rpg.dragons).length&&!Object.hasOwn(s.rpg.dragons,s.dragon))throw Error("Equipped dragon is missing.");
 return migrate(s);
}
export const nextFocus=s=>[0,3,2,1,...skills.map((_,i)=>i)].filter((v,i,a)=>a.indexOf(v)===i);
export function priorities(s){return nextFocus(s).sort((a,b)=>weight(b)-weight(a));function weight(i){let v=s.skills[i];return (s.priority.includes(i)?10:0)+(v?.incorrect?3*(1-v.first/Math.max(1,v.attempted)):0)-(v?.independent||0)*.15}}
