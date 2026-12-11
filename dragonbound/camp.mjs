import {dungeons} from './dungeons.mjs';
import {campPortrait,dragonIcon,texturesReady,lootPortrait,eggPortrait} from './effects.mjs?v=atlas17';
import {names,species,loadout,stageOf,stages,thresholds,tier,balance,power,damage,locked,levelInfo,requiredLevel,canEquip} from './rpg.mjs';
import {combatStats,enemyProfile} from './encounter-stats.mjs?v=rpgscale17';
import {tiers} from './catalogue.mjs';
export const face=name=>'<canvas class="portrait" data-face="'+name+'" aria-label="'+name+' dragon"></canvas>';
export function paint(s){
 const draw=()=>{for(const c of document.querySelectorAll('[data-egg]'))eggPortrait(c,c.dataset.egg,c.hasAttribute('data-cracked'));for(const c of document.querySelectorAll('[data-face]'))dragonIcon(c,species.indexOf(c.dataset.face),1+(c.hasAttribute('data-stage')?Number(c.dataset.stage):stageOf(s.rpg.dragons[c.dataset.face]||0)),!!c.closest('.evolving,.evolution-stage,.hatch-stage'));
 for(const c of document.querySelectorAll('.party-preview')){campPortrait(c,loadout(s))}};
 draw();texturesReady.then(draw);
}
export function nursery(s,esc){
 return '<section class="nursery panel"><div class="kicker">Dragon sanctuary</div><h1>Choose your first egg</h1><p>Your bond strengthens with every dungeon you finish, awakening your dragon’s mathematical magic.</p><label>Dragonbound name<input id="starter-name" maxlength="32" value="'+esc(s.name)+'"></label><label>Wizard<select id="starter-gender"><option>Male</option><option>Female</option></select></label><div class="eggs">'+species.slice(0,3).map((n,i)=>'<button data-starter="'+n+'" style="--egg:'+['#ea945a','#8cddeb','#9cca79'][i]+'"><canvas class="egg-sprite" data-egg="'+n+'"></canvas>'+n+'</button>').join('')+'</div></section>';
}
const fmt=n=>Number(n.toFixed(2));
const cap=s=>s?s[0].toUpperCase()+s.slice(1):'None';
const metrics=s=>{const v=combatStats(loadout(s));return [
['HP',v.hp],['MP',v.mp],['Staff damage',v.staffDamage],['Staff range',v.range],['Staff MP cost',v.cost,true],['Dragon damage',v.dragonDamage],['Summon MP cost',v.summonCost,true],['Defence %',v.defense*100],['Movement speed',v.speed],['MP per second',v.regen],['Critical chance %',v.crit*100],['Rune bonus %',v.boost*100],['Armour penetration %',v.penetration*100],['Melee damage',v.meleeDamage],['Melee knockback',v.knockback],['Strike recovery (s)',v.recovery,true],['Projectile speed',v.projectileSpeed],['Guardian HP',v.guardianHP],['Guardian duration (s)',v.guardianDuration]];};
const abilities={fire:'Burn (3 seconds)',frost:'Freeze (1.5 seconds)',lightning:'Chain lightning (nearby target)',earth:'Stagger (interrupt)',water:'Soak (50% more lightning damage)',nature:'Restore 5 HP',light:'Radiance (50% bonus against wraiths)',void:'Corrupt (20% more damage taken)',time:'Slow (1 second)',arcane:'Restore 8 MP'};
const affinities=s=>{const v=combatStats(loadout(s));return 'Elemental synergy: '+v.resonance+' ('+Math.round((v.resonanceDamage-1)*100)+'% damage, '+Math.round((v.resonanceMana-1)*100)+'% MP cost)'+'<br>Magic attack: '+({projectile:'Projectile',heavy:'Heavy projectile',burst:'Burst beam',piercing:'Piercing beam',tracking:'Tracking beam'}[v.magicMode]||'Projectile')+'<br>Staff: '+cap(v.staffElement)+' · Rune: '+cap(v.runeElement)+' · Dragon: '+cap(v.dragonElement)+' · Resistance: '+cap(v.resist)+'<br>Staff ability: '+(abilities[v.staffElement]||'None')+' · Dragon ability: '+(abilities[v.dragonElement]||'None')+' (25% activation chance)';};
const bestiary=()=>'<details class="panel pad"><summary>Frostveil enemy guide</summary>'+[['cog','Frost crawler'],['wraith','Ice wraith'],['sentinel','Frozen sentinel'],['bell','Bellkeeper']].map(([k,n])=>{const p=enemyProfile(k);return '<p><b>'+n+'</b><br>Weak: '+p.weak.map(cap).join(', ')+'<br>Resists: '+p.resist.map(cap).join(', ')+' · Armour '+fmt(p.armor*100)+'%'+(k==='bell'?'<br>Glacial barrage: jump or block. Frozen ground: jump before impact. Below 30% HP: faster attacks and a four-second shield.':'')+'</p>';}).join('')+'</details>';
export function camp(s,dev){
 const r=s.rpg,busy=locked(s),xp=r.dragons[s.dragon]||0,stage=stageOf(xp),next=thresholds[stage+1],floor=thresholds[stage];
 const level=levelInfo(s.xp).level,staffMult=balance.staff[tier('staff',r.equipped.staff)],bookMult=r.equipped.book<0?1:balance.book[tier('book',r.equipped.book)];
 const slot=(kind,label)=>'<button class="equipment-slot profile-slot slot-'+kind+'" data-picker="'+kind+'"'+(busy?' disabled':'')+'><small>'+label+' ↗</small><b>'+itemLabel(s,kind,currentItem(s,kind))+'</b></button>';
 const gear=slot,dragon=slot('dragon','Dragon');
 const stat=(label,value)=>'<div><small>'+label+'</small><b>'+value+'</b></div>';
 const progress=(label,value,max,fill)=>'<div class="loadout-progress"><div><span>'+label+'</span><b>'+value+'</b></div><progress max="'+max+'" value="'+fill+'"></progress></div>';
 return '<div class="kicker tab-caption">Expedition camp</div><section class="panel loadout-showcase square-profile"><canvas class="party-preview" aria-label="Equipped wizard and dragon"></canvas><div class="profile-slots">'+gear('costume','Costume')+gear('staff','Staff')+gear('book','Rune book')+dragon+'</div></section>'+(busy?'<p class="meta">Equipment is locked during this battle.</p>':'')+characterProgress(s)+'<section class="panel loadout-stats"><h2>Battle Point combat stats</h2><p>'+affinities(s)+'</p><div class="loadout-stat-grid">'+metrics(s).map(([label,value])=>stat(label,fmt(value))).join('')+'</div></section>'+(dev&&!busy?'<details><summary>Developer workshop</summary><label>Dragon<select id="dev-species">'+species.map(n=>'<option>'+n+'</option>').join('')+'</select></label><label>Growth<select id="dev-stage">'+stages.map(n=>'<option>'+n+'</option>').join('')+'</select></label><button data-test="stage">Apply dragon and stage</button><button data-test="xp">Grant 500 dragon XP</button><button data-test="gear">Grant all equipment</button><button data-test="chest">Open test chest</button><label>Simulated guardian<select id="dev-boss">'+Object.entries(dungeons).map(([id,d])=>'<option value="'+id+'">'+d.title+'</option>').join('')+'</select></label>'+(!s.run?'<button data-test="boss">Start boss (with rewards)</button><button data-test="boss-sandbox">Start sandbox (no rewards)</button>':'')+'<button data-test="migration">Test legacy migration</button></details>':'');
}

export const currentItem=(s,k)=>k==='dragon'?s.dragon:String(s.rpg.equipped[k]);
export function itemOptions(s,k){
 if(k==='dragon')return [...Object.keys(s.rpg.dragons),...s.rpg.eggs.map(n=>'egg:'+n)];
 if(!['costume','staff','book'].includes(k))return [];
 return [...(k==='book'?['-1']:[]),...s.rpg.owned[k].slice().sort((a,b)=>a-b).map(String)];
}
export function itemLabel(s,k,id){
 if(k==='dragon')return id.startsWith('egg:')?id.slice(4)+' · Egg':id+' · '+stages[stageOf(s.rpg.dragons[id]||0)];
 return id==='-1'?'No rune book':names[k][Number(id)]+' · '+tiers[tier(k,Number(id))];
}
export function previewItem(s,k,id){
 if(!itemOptions(s,k).includes(id))return null;
 const p=structuredClone(s);
 if(k==='dragon'){p.dragon=id.replace(/^egg:/,'');p.rpg.dragons[p.dragon]??=0;}else p.rpg.equipped[k]=Number(id);
 return p;
}
export function picker(s,k,id,dev=false){
 const p=previewItem(s,k,id);if(!p)return '';
 const before=metrics(s),after=metrics(p);
 const changes=before.map(([label,value,lower],i)=>{const next=after[i][1],delta=fmt(next-value),good=lower?-delta:delta;return {label,value,next,delta,good};});
 const row=({label,value,next,delta,good})=>'<div><span>'+label+'</span><b>'+fmt(value)+' → '+fmt(next)+'</b><strong class="'+(good>0?'gain':good<0?'loss':'')+'">'+(delta>0?'+':'')+delta+'</strong></div>';
 const changed=changes.filter(v=>v.delta!==0),same=changes.filter(v=>v.delta===0),equipped=id===currentItem(s,k);
 return '<div class="gear-picker"><header class="gear-heading"><div class="kicker">Equipment</div><h2>Choose '+({costume:'costume',staff:'staff',book:'rune book',dragon:'dragon'}[k])+'</h2></header><div class="gear-body"><label class="gear-select-label">Owned equipment <select id="gear-choice" aria-label="Choose equipment">'+itemOptions(s,k).map(v=>'<option value="'+v+'"'+(v===id?' selected':'')+'>'+itemLabel(s,k,v)+(v===currentItem(s,k)?' (equipped)':!canEquip(s,k,v,dev)?' · Requires Lv '+requiredLevel(k,v):'')+'</option>').join('')+'</select></label><div class="gear-preview"><canvas class="candidate-preview'+(id.startsWith('egg:')?' egg-preview':'')+'" aria-label="Selected equipment preview"></canvas></div><div class="gear-selected"><h3>'+itemLabel(s,k,id)+'</h3>'+(equipped?'<small>Currently equipped</small>':'<small>Preview · not equipped</small>')+'<p class="meta">'+combatStats(loadout(p)).resonance+' · '+Math.round((combatStats(loadout(p)).resonanceDamage-1)*100)+'% magic damage · '+Math.round((combatStats(loadout(p)).resonanceMana-1)*100)+'% MP cost</p></div><h4>Stat changes</h4><div class="picker-stats">'+(changed.length?changed.map(row).join(''):'<p class="meta">No numerical stat changes.</p>')+'</div><details class="gear-details"><summary>All other stats ('+same.length+')</summary><div class="picker-stats">'+same.map(row).join('')+'</div></details><details class="gear-details"><summary>Magic and abilities</summary><p><b>Current</b><br>'+affinities(s)+'</p><p><b>Selected</b><br>'+affinities(p)+'</p></details></div><div class="gear-footer"><button class="primary" data-equip-kind="'+k+'" data-equip-id="'+id+'"'+(equipped||locked(s)||!canEquip(s,k,id,dev)?' disabled':'')+'>'+(equipped?'Currently equipped':!canEquip(s,k,id,dev)?'Requires level '+requiredLevel(k,id):id.startsWith('egg:')?'Hatch and equip':'Equip selected item')+'</button></div></div>';
}
export function paintCandidate(s,k,id){const p=previewItem(s,k,id),c=document.querySelector('.candidate-preview');if(p&&c){const draw=()=>{if(c.isConnected){if(id.startsWith('egg:'))eggPortrait(c,id.slice(4));else campPortrait(c,loadout(p))}};draw();texturesReady.then(draw)}}

export function characterProgress(s){
 const r=s.rpg,busy=locked(s),xp=r.dragons[s.dragon]||0,stage=stageOf(xp),next=thresholds[stage+1],floor=thresholds[stage];
 const level=levelInfo(s.xp).level,staffMult=balance.staff[tier('staff',r.equipped.staff)],bookMult=r.equipped.book<0?1:balance.book[tier('book',r.equipped.book)];
 const stat=(label,value)=>'<div><small>'+label+'</small><b>'+value+'</b></div>';
 const progress=(label,value,max,fill)=>'<div class="loadout-progress"><div><span>'+label+'</span><b>'+value+'</b></div><progress max="'+max+'" value="'+fill+'"></progress></div>';
 return '<section class="panel loadout-stats"><h2>Adventure progress</h2><div class="loadout-stat-grid">'+stat('Battle Points',s.bp??0)+stat('Dragonbound level',level)+stat('Dragon stage',(stage+1)+' / '+stages.length)+'</div>'+progress('Dragonbound XP',s.xp+' total XP · '+(levelInfo(s.xp).next-levelInfo(s.xp).remaining)+' XP to next level',levelInfo(s.xp).next,levelInfo(s.xp).remaining)+progress('Dragon XP',xp+' XP'+(next?' · '+(next-xp)+' XP to '+stages[stage+1]:' · Maximum evolution'),next?next-floor:1,next?xp-floor:1)+'</section>';
}
