import {elements,staffPower,staffNames,costumeNames,bookNames} from './catalogue.mjs';
export const species=elements.map(e=>e[0]);
export const names={costume:costumeNames,staff:staffNames,book:bookNames,egg:species};
export const thresholds=[0,500,1500,3500,7000];
export const stages=['Hatchling','Juvenile','Drake','Elder Dragon','Ancient Dragon'];
export const balance={base:[60,85,115,150,200],staff:[1,1.25,1.55,1.9,2.4],book:[1.1,1.2,1.35,1.55,1.8],rarities:[25,35,25,12,3],duplicatePoints:15,eggInterval:5};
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

export function awardLoot(s,completion,random=Math.random,special=false){
 const r=s.rpg;
 const eggs=species.filter(n=>!Object.hasOwn(r.dragons,n)&&!r.eggs.includes(n));
 const pick=items=>items[Math.floor(random()*items.length)];
 const finale=['palace','crown','winter-citadel','stormheart-citadel','elder-guardian'].includes(s.run?.dungeon),replay=!!s.run&&s.history.slice(0,-1).some(h=>h.dungeon===s.run.dungeon&&!h.developer);
 const rollType=random()*100,misses=s.history.slice(0,-1).reverse().findIndex(h=>['costume','staff','book'].includes(h.loot?.kind)&&!h.loot?.duplicate),force=!special&&!replay&&(misses<0?s.history.length-1:misses)>=3;
 const equipment=finale?65:50,egg=finale?15:8,bp=finale?10:18,xp=finale?5:12;
 if(eggs.length&&(special?rollType<6.5:!force&&rollType>=equipment&&rollType<equipment+egg)){
  const name=pick(eggs);r.eggs.push(name);return {kind:'egg',name,rarity:'Rare'};
 }
 if(!special&&!force&&rollType>=equipment){
  const kind=rollType<equipment+egg+bp?'bp':rollType<equipment+egg+bp+xp?'xp':'dragonXP';
  const range=kind==='bp'?(finale?[20,40]:[5,15]):kind==='xp'?(finale?[75,150]:[20,50]):(finale?[100,200]:[25,60]);
  const amount=Math.max(1,Math.floor((range[0]+Math.floor(random()*(range[1]-range[0]+1)))*(replay?.5:1)));
  if(kind==='bp')s.bp=(s.bp??0)+amount;else if(kind==='xp')s.xp+=amount;else s.rpg.dragons[s.dragon]=(s.rpg.dragons[s.dragon]||0)+amount;
  return {kind,amount,name:'+'+amount+' '+({bp:'Battle Points',xp:'Dragonbound XP',dragonXP:'Dragon XP'}[kind]),rarity:'Bonus'};
 }
 const weights=special?[0,25,40,25,10]:balance.rarities;let roll=random()*100,rarity=0;
 while(rarity<4&&roll>=weights[rarity])roll-=weights[rarity++];
 const kinds=['costume','staff','book'];const available=kinds.filter(k=>names[k].some((_,i)=>tier(k,i)===rarity&&!r.owned[k].includes(i)));const kind=pick(available.length?available:kinds);
 const pool=names[kind].map((_,i)=>i).filter(i=>tier(kind,i)===rarity);
 const missing=pool.filter(i=>!r.owned[kind].includes(i));
 const id=pick(missing.length?missing:pool),duplicate=!missing.length;
 if(duplicate)s.bp=(s.bp??s.xp)+balance.duplicatePoints;else r.owned[kind].push(id);
 return {kind,id,name:names[kind][id],rarity:['Common','Uncommon','Rare','Epic','Legendary'][rarity],duplicate};
}
export function rewardDragon(s){
 if(s.run.dragonReward)return s.run.dragonReward;
 const name=s.dragon,previous=s.rpg.dragons[name];
 const xp=100+(s.run.hardMode?25:0)+(['palace','crown'].includes(s.run.dungeon)?50:0);
 s.rpg.dragons[name]+=xp;
 return s.run.dragonReward={name,xp,previous:stageOf(previous),stage:stageOf(previous+xp),evolved:stageOf(previous)!==stageOf(previous+xp)};
}
export function settleDragon(s,receipt){
 receipt.dragon=rewardDragon(s);
 receipt.loot=awardLoot(s,s.history.length);if(receipt.loot.kind==='dragonXP'){receipt.dragon.stage=stageOf(s.rpg.dragons[s.dragon]);receipt.dragon.evolved=receipt.dragon.previous!==receipt.dragon.stage;}
}
