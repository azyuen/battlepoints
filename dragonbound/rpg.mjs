import {elements,staffPower,staffNames,costumeNames,bookNames} from './catalogue.mjs';
import {lootOdds,rarityNames} from './loot-balance.mjs';
export const species=elements.map(e=>e[0]);
export const names={costume:costumeNames,staff:staffNames,book:bookNames,egg:species};
export const thresholds=[0,500,1500,3500,7000];
export const stages=['Hatchling','Juvenile','Drake','Elder Dragon','Ancient Dragon'];
export const balance={base:[60,85,115,150,200],staff:[1,1.25,1.55,1.9,2.4],book:[1.1,1.2,1.35,1.55,1.8],duplicatePoints:15,eggInterval:5};
export const tier=(kind,id)=>kind==='staff'?staffPower[id]-1:Math.floor(id/(kind==='book'?10:4));
export const stageOf=xp=>thresholds.filter(t=>t<=xp).length-1;
export function inventory(){return {gender:0,owned:{costume:[0],staff:[0],book:[]},equipped:{costume:0,staff:0,book:-1},dragons:{},eggs:[]}}
export function validateInventory(r){
 const id=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
 const list=(xs,test)=>Array.isArray(xs)&&xs.every(test)&&new Set(xs).size===xs.length;
 if(!r||!id(r.gender,2)||!r.dragons||Array.isArray(r.dragons)||typeof r.dragons!=='object'||
 !Object.entries(r.dragons).every(([s,x])=>species.includes(s)&&Number.isSafeInteger(x)&&x>=0)||
 !list(r.eggs,x=>species.includes(x)&&!Object.hasOwn(r.dragons,x))||
 !Object.keys(names).filter(k=>k!=='egg').every(k=>list(r.owned?.[k],x=>id(x,names[k].length))&&
 (r.owned[k].includes(r.equipped?.[k])||k==='book'&&r.equipped?.book===-1)))throw Error('Invalid dragon or equipment collection.');
}
export const levelCost=l=>100+15*(l-1);
export function levelInfo(xp){let level=1,remaining=Math.max(0,xp||0);while(remaining>=levelCost(level)){remaining-=levelCost(level++);}return {level,remaining,next:levelCost(level)};}
export const requiredLevel=(k,id)=>k==='dragon'||Number(id)<0?1:[1,3,6,12,20][tier(k,Number(id))]||1;
export const canEquip=(s,k,id,dev=false)=>dev||k==='dragon'||String(s.rpg.equipped[k])===String(id)||levelInfo(s.xp).level>=requiredLevel(k,id);
export function loadout(s){return {...s.rpg.equipped,level:levelInfo(s.xp).level,gender:s.rpg.gender,growth:1+stageOf(s.rpg.dragons[s.dragon]||0),element:species.indexOf(s.dragon)}}
export function power(s){
 const xp=s.rpg.dragons[s.dragon]||0,i=stageOf(xp),base=balance.base;
 return i===4?base[i]:base[i]+(base[i+1]-base[i])*(xp-thresholds[i])/(thresholds[i+1]-thresholds[i]);
}
export function damage(s,score){const e=s.rpg.equipped;return Math.round(power(s)*balance.staff[tier('staff',e.staff)]*(e.book<0?1:balance.book[tier('book',e.book)])*(.4+.12*score))}
export function locked(s){return !!s.run?.battle}
export function equip(s,k,id,dev=false){
 if(locked(s)||!canEquip(s,k,id,dev))return false;
 if(k==='dragon'){if(!Object.hasOwn(s.rpg.dragons,id))return false;s.dragon=id;return true}
 if(!Object.hasOwn(s.rpg.owned,k)||!(s.rpg.owned[k].includes(id)||k==='book'&&id===-1))return false;
 s.rpg.equipped[k]=id;return true;
}
export function hatch(s,name){
 if(locked(s)||!s.rpg.eggs.includes(name))return false;
 s.rpg.eggs=s.rpg.eggs.filter(x=>x!==name);s.rpg.dragons[name]=0;return true;
}

export function awardLoot(s,completion,random=Math.random,options={}){
 const source=typeof options==='boolean'?(options?'bp-full':'education'):(options.source||'education');
 const odds=lootOdds(s,{...(typeof options==='object'?options:{}),source});
 const r=s.rpg;
 const pick=items=>items[Math.min(items.length-1,Math.floor(random()*items.length))];
 const eggs=species.filter(n=>!Object.hasOwn(r.dragons,n)&&!r.eggs.includes(n));
 const recent=(s.history||[]).filter(h=>h&&!h.developer&&h.id!==s.run?.id&&h.loot).slice(-3);
 const pity=source==='education'&&!odds.replay&&recent.length===3&&
  recent.every(h=>!['costume','staff','book'].includes(h.loot.kind)||h.loot.duplicate);
 const equipmentRoll=random();
 const rewardBonus=(kind,range)=>{
  const amount=Math.max(1,Math.floor((range[0]+Math.floor(random()*(range[1]-range[0]+1)))*
    (odds.replay?.5:1)*(odds.boss?1.3:1)));
  if(kind==='bp')s.bp=(s.bp??0)+amount;
  else if(kind==='xp')s.xp+=amount;
  else s.rpg.dragons[s.dragon]=(s.rpg.dragons[s.dragon]||0)+amount;
  return {kind,amount,name:'+'+amount+' '+
    ({bp:'Battle Points',xp:'Dragonbound XP',dragonXP:'Dragon XP'}[kind]),rarity:'Bonus'};
 };
 // Chests always award a meaningful prize, even when equipment is missed.
 if(!pity&&equipmentRoll>=odds.equipment){
  if(eggs.length&&equipmentRoll<odds.equipment+odds.egg){
   const name=pick(eggs);r.eggs.push(name);return {kind:'egg',name,rarity:'Rare'};
  }
  const n=random(),kind=n<.4?'bp':n<.7?'xp':'dragonXP';
  const ranges=kind==='bp'?(odds.boss?[20,40]:[5,15]):
   kind==='xp'?(odds.boss?[75,150]:[20,50]):
   (odds.boss?[100,200]:[25,60]);
  return rewardBonus(kind,ranges);
 }
 // These rates are per chest. Equipment rarity never outruns maths unlocks.
 const commonAndUncommon=odds.equipment-odds.rare-odds.epic-odds.legendary;
 const common=commonAndUncommon*.45;
 let roll=random()*odds.equipment;
 let rarity=roll<common?0:roll<commonAndUncommon?1:
  roll<commonAndUncommon+odds.rare?2:
  roll<commonAndUncommon+odds.rare+odds.epic?3:4;
 // Pity guarantees a missing item, never a higher rarity than was rolled.
 const kinds=['costume','staff','book'];
 let pool=[],selected=rarity;
 for(let candidate=rarity;candidate>=0;candidate--){
  const found=kinds.flatMap(kind=>names[kind].map((_,id)=>({kind,id}))
   .filter(x=>tier(kind,x.id)===candidate&&!r.owned[kind].includes(x.id)));
  if(found.length){pool=found;selected=candidate;break;}
 }
 if(pool.length){
  const item=pick(pool);
  r.owned[item.kind].push(item.id);
  return {kind:item.kind,id:item.id,name:names[item.kind][item.id],
   rarity:rarityNames[selected],duplicate:false};
 }
 // Once all eligible lower-tier gear is owned, duplicates convert to BP.
 const available=kinds.flatMap(kind=>names[kind].map((_,id)=>({kind,id}))
  .filter(x=>tier(kind,x.id)===rarity));
 const duplicate=pick(available);
 s.bp=(s.bp??0)+balance.duplicatePoints;
 return {kind:duplicate.kind,id:duplicate.id,name:names[duplicate.kind][duplicate.id],
  rarity:rarityNames[rarity],duplicate:true};
}
export function rewardDragon(s){
 if(s.run.dragonReward)return s.run.dragonReward;
 const name=s.dragon,previous=s.rpg.dragons[name];
 const xp=s.history.at(-1)?.limited&&s.history.at(-1)?.id===s.run.id?15:100+(s.run.hardMode?25:0)+(['palace','crown'].includes(s.run.dungeon)?50:0);
 s.rpg.dragons[name]+=xp;
 return s.run.dragonReward={name,xp,previous:stageOf(previous),stage:stageOf(previous+xp),evolved:stageOf(previous)!==stageOf(previous+xp)};
}
export function settleDragon(s,receipt){
 receipt.dragon=rewardDragon(s);
 if(receipt.limited){
  receipt.loot={kind:'xp',amount:2,name:'+2 Dragonbound XP',rarity:'Bonus'}
  s.xp+=2
  return
 }
 receipt.loot=awardLoot(s,s.history.length);if(receipt.loot.kind==='dragonXP'){receipt.dragon.stage=stageOf(s.rpg.dragons[s.dragon]);receipt.dragon.evolved=receipt.dragon.previous!==receipt.dragon.stage;}
}
