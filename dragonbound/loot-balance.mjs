// Dragonbound loot economy v2. Probabilities are per chest, not per equipment item.
// Maths evidence and distinct educational completions—not realm order or speed—set rarity.
export const rarityNames=['Common','Uncommon','Rare','Epic','Legendary'];
export const lootTables={
  education:{
    foundational:{equipment:.40,rare:.08,epic:0,legendary:0},
    intermediate:{equipment:.45,rare:.15,epic:.03,legendary:0},
    advanced:{equipment:.50,rare:.25,epic:.08,legendary:.02}
  },
  'bp-single':{
    foundational:{equipment:.50,rare:.10,epic:0,legendary:0},
    intermediate:{equipment:.50,rare:.17,epic:.04,legendary:0},
    advanced:{equipment:.55,rare:.25,epic:.10,legendary:.02}
  },
  'bp-full':{
    foundational:{equipment:.55,rare:.10,epic:0,legendary:0},
    intermediate:{equipment:.65,rare:.18,epic:.04,legendary:0},
    advanced:{equipment:.75,rare:.30,epic:.15,legendary:.04}
  }
};
const validLevel=n=>Number.isInteger(n)&&n>=1&&n<=5;
export const uniqueEducationalDungeons=s=>new Set((s.history||[])
  .filter(h=>h&&!h.developer&&!h.limited&&typeof h.dungeon==='string')
  .map(h=>h.dungeon)).size;
export function advancedMastery(s){
  // A tier-4/5 mastery is granted only after an independently passed
  // question set (see mastery.mjs), not from XP or time played.
  if(Object.values(s.skills||{}).some(v=>Array.isArray(v?.masteredTiers)&&
       v.masteredTiers.some(level=>validLevel(level)&&level>=4)))return true;
  return (s.encounters||[]).some(e=>e&&!e.developer&&(!e.completion||e.newMastery)&&validLevel(e.level)&&
    e.level>=4&&e.passed&&e.independent>=e.required&&e.required>=1);
}
export function equipmentUnlocks(s){
  const distinct=uniqueEducationalDungeons(s);
  return {distinct,epic:distinct>=6,legendary:distinct>=12&&advancedMastery(s)};
}
export function demonstratedLevel(s,run=s.run){
  if(!run)return 1;
  const independent=(s.assessments||[]).filter(a=>a&&a.run===run.id&&a.ok&&
    a.independent===true&&!a.developer&&validLevel(a.level)).map(a=>a.level);
  if(independent.length) return Math.min(5,Math.max(1,Math.round(
    independent.reduce((sum,n)=>sum+n,0)/independent.length)));
  // Old supported runs may contain ledger evidence but not an assessment log.
  const levels=Object.values(run.ledger||{}).filter(e=>e&&e.perfect===true&&validLevel(e.level))
    .map(e=>e.level);
  if(levels.length)return Math.min(5,Math.max(1,Math.round(levels.reduce((a,b)=>a+b,0)/levels.length)));
  return 1; // Never award advanced gear for absent or unverified maths evidence.
}
function priorHistory(s,run) {
  return (s.history||[]).filter(h=>h&&!h.developer&&h.id!==run?.id);
}
export function educationReplay(s,run=s.run,level=demonstratedLevel(s,run)){
  if(!run)return false;
  const previous=priorHistory(s,run).filter(h=>h.dungeon===run.dungeon);
  if(!previous.length)return false;
  // Improved maths difficulty earns another normal chest on this dungeon.
  const best=Math.max(...previous.map(h=>validLevel(h.lootLevel)?h.lootLevel:1));
  return level<=best;
}
function historyLevel(s,h){
  if(validLevel(h.lootLevel))return h.lootLevel;
  // Preserve useful pre-update progress when old history lacks lootLevel.
  return demonstratedLevel(s,{id:h.id});
}
export function battleMathLevel(s,keys,onlyDungeon){
  const allowed=new Set(onlyDungeon?[onlyDungeon]:(keys||[]));
  const highest=new Map();
  for(const h of s.history||[]){
    if(!h||h.developer||!allowed.has(h.dungeon))continue;
    highest.set(h.dungeon,Math.max(highest.get(h.dungeon)||1,historyLevel(s,h)));
  }
  if(!highest.size)return 1;
  const levels=[...highest.values()].sort((a,b)=>a-b);
  // One easy-to-repeat dungeon must not qualify a whole four-stage BP run
  // for advanced equipment odds.
  if(!onlyDungeon&&levels.length<2)return Math.min(2,levels[0]);
  return Math.max(1,Math.min(5,Math.round(levels.reduce((sum,n)=>sum+n,0)/levels.length)));
}
export function battleReplay(s,{source,realm,realmKeys=[],dungeon,activityId}){
  if(!realm)return false;
  const matches=(s.activity||[]).filter(a=>a&&a.type==='bp'&&a.realm===realm&&
    a.outcome==='Victory'&&!a.developer&&a.id!==activityId&&
    (source==='bp-full'?!a.dungeon:a.dungeon===dungeon));
  const previous=matches.at(-1);
  if(!previous)return false;
  const since=previous.ended||previous.started||'';
  // A new dungeon or an improvement to recorded maths difficulty refreshes
  // the full BP reward. Merely replaying easy cleared content does not.
  const allowed=new Set(dungeon?[dungeon]:realmKeys);
  const history=(s.history||[]).filter(h=>h&&!h.developer);
  for(const h of history){
    if(!allowed.has(h.dungeon)||!h.date||h.date<=since)continue;
    const level=historyLevel(s,h);
    const earlier=history.filter(x=>x.dungeon===h.dungeon&&x.date<h.date);
    if(!earlier.length||level>Math.max(...earlier.map(x=>historyLevel(s,x))))return false;
  }
  return true;
}
const bosses=new Set(['palace','crown','winter-citadel','stormheart-citadel',
  'elder-guardian','heart-of-the-volcano','sanctum-of-the-sands',
  'obsidian-abyss','grand-nexus']);
export function lootOdds(s,options={}){
  const source=options.source||'education';
  if(!Object.hasOwn(lootTables,source))throw Error('Unknown loot source');
  const level=source==='education'
    ?demonstratedLevel(s,options.run||s.run)
    :battleMathLevel(s,options.realmKeys,options.dungeon);
  const band=level>=4?'advanced':level===3?'intermediate':'foundational';
  const replay=source==='education'
    ?educationReplay(s,options.run||s.run,level)
    :battleReplay(s,{...options,source});
  const unlocked=equipmentUnlocks(s);
  const odds={...lootTables[source][band]};
  const boss=source==='education'&&bosses.has((options.run||s.run)?.dungeon);
  if(boss){
    odds.equipment=Math.min(.65,odds.equipment+.10);
    if(band==='advanced'){
      odds.rare=.30;odds.epic=.10;odds.legendary=.025;
    }else if(band==='intermediate'){
      odds.rare=.18;odds.epic=.04;
    }
  }
  // Future gear cannot be won early even from full four-stage combat.
  if(!unlocked.epic)odds.epic=0;
  if(!unlocked.legendary)odds.legendary=0;
  if(replay){
    odds.equipment=Math.min(odds.equipment,.20);
    odds.rare=Math.min(odds.rare*.25,.03);
    odds.epic=Math.min(odds.epic*.25,.01);
    odds.legendary=0;
  }
  // A chest still gives something useful when its equipment roll misses.
  const egg=replay?.02:source==='education'?.05:.04;
  return {...odds,egg,source,band,level,replay,boss,unlocked};
}
