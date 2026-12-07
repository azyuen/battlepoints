import {dungeons} from './dungeons.mjs';
import {campPortrait,dragonIcon,texturesReady} from './effects.mjs';
import {names,species,loadout,stageOf,stages,thresholds,tier,balance,power,damage,locked} from './rpg.mjs';
import {tiers} from './catalogue.mjs';
export const face=name=>'<canvas class="portrait" data-face="'+name+'" aria-label="'+name+' dragon"></canvas>';
export function paint(s){
 const draw=()=>{for(const c of document.querySelectorAll('[data-face]'))dragonIcon(c,species.indexOf(c.dataset.face),1+(c.hasAttribute('data-stage')?Number(c.dataset.stage):stageOf(s.rpg.dragons[c.dataset.face]||0)));
 for(const c of document.querySelectorAll('.party-preview')){campPortrait(c,loadout(s))}};
 draw();texturesReady.then(draw);
}
export function nursery(s,esc){
 return '<section class="nursery panel"><div class="kicker">Dragon sanctuary</div><h1>Choose your first egg</h1><p>Your dragon grows with every dungeon you finish.</p><label>Explorer name<input id="starter-name" maxlength="32" value="'+esc(s.name)+'"></label><label>Wizard<select id="starter-gender"><option>Male</option><option>Female</option></select></label><div class="eggs">'+species.slice(0,3).map((n,i)=>'<button data-starter="'+n+'" style="--egg:'+['#ea945a','#8cddeb','#9cca79'][i]+'"><i class="egg"></i>'+n+'</button>').join('')+'</div></section>';
}
export function camp(s,dev){
 const r=s.rpg,busy=locked(s),xp=r.dragons[s.dragon]||0,stage=stageOf(xp),next=thresholds[stage+1],floor=thresholds[stage];
 const level=1+Math.floor(s.xp/100),staffMult=balance.staff[tier('staff',r.equipped.staff)],bookMult=r.equipped.book<0?1:balance.book[tier('book',r.equipped.book)];
 const option=(id,label,selected)=>'<option value="'+id+'"'+(selected?' selected':'')+'>'+label+'</option>';
 const select=(kind,label,options)=>'<label class="field loadout-field"><span>'+label+'</span><select data-loadout="'+kind+'"'+(busy?' disabled':'')+'>'+options+'</select></label>';
 const gear=(kind,label)=>select(kind,label,(kind==='book'?option(-1,'No rune book',r.equipped.book===-1):'')+r.owned[kind].slice().sort((a,b)=>a-b).map(id=>option(id,names[kind][id]+' · '+tiers[tier(kind,id)],r.equipped[kind]===id)).join(''));
 const dragon=select('dragon','Dragon',Object.keys(r.dragons).map(n=>option(n,n+' · '+stages[stageOf(r.dragons[n])],s.dragon===n)).join('')+r.eggs.map(n=>option('egg:'+n,n+' · Hatch egg',false)).join(''));
 const stat=(label,value)=>'<div><small>'+label+'</small><b>'+value+'</b></div>';
 const progress=(label,value,max,fill)=>'<div class="loadout-progress"><div><span>'+label+'</span><b>'+value+'</b></div><progress max="'+max+'" value="'+fill+'"></progress></div>';
 return '<div class="kicker">Expedition camp</div><h1>Character</h1><section class="panel loadout-showcase"><canvas class="party-preview" aria-label="Equipped wizard and dragon"></canvas><div class="loadout-captions"><div><b>'+names.costume[r.equipped.costume]+'</b><small>Explorer · Level '+level+'</small></div><div><b>'+s.dragon+'</b><small>'+stages[stage]+'</small></div></div></section><section class="panel loadout-equipment"><h2>Equipment</h2><div class="loadout-selects">'+gear('costume','Costume')+gear('staff','Staff')+gear('book','Rune book')+dragon+'</div>'+(busy?'<p>Equipment is locked during this battle.</p>':'')+'</section><section class="panel loadout-stats"><h2>Stats &amp; progression</h2><div class="loadout-stat-grid">'+stat('Explorer level',level)+stat('Dragon stage',(stage+1)+' / '+stages.length)+stat('Base power',Math.round(power(s)))+stat('Max spell damage',damage(s,5))+stat('Staff multiplier','×'+staffMult)+stat('Rune multiplier','×'+bookMult)+'</div>'+progress('Explorer XP',s.xp+' total XP · '+(100-s.xp%100)+' XP to next level',100,s.xp%100)+progress('Dragon XP',xp+' XP'+(next?' · '+(next-xp)+' XP to '+stages[stage+1]:' · Maximum evolution'),next?next-floor:1,next?xp-floor:1)+'</section>'+(dev&&!busy?'<details><summary>Developer workshop</summary><label>Dragon<select id="dev-species">'+species.map(n=>'<option>'+n+'</option>').join('')+'</select></label><label>Growth<select id="dev-stage">'+stages.map(n=>'<option>'+n+'</option>').join('')+'</select></label><button data-test="stage">Apply dragon and stage</button><button data-test="xp">Grant 500 dragon XP</button><button data-test="gear">Grant all equipment</button><button data-test="chest">Open test chest</button><label>Simulated guardian<select id="dev-boss">'+Object.entries(dungeons).map(([id,d])=>'<option value="'+id+'">'+d.title+'</option>').join('')+'</select></label>'+(!s.run?'<button data-test="boss">Start boss (with rewards)</button><button data-test="boss-sandbox">Start sandbox (no rewards)</button>':'')+'<button data-test="migration">Test legacy migration</button></details>':'');
}
