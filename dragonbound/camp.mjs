import {dungeons} from './dungeons.mjs';
import {party,dragonIcon,texturesReady} from './effects.mjs';
import {names,species,loadout,stageOf,stages,tier,balance,power,locked} from './rpg.mjs';
import {tiers,staffFamilies,runeFamilies} from './catalogue.mjs';
const art=(sheet,i,cols,rows)=>'<i class="gear-art" style="background-image:url(../phaser-demo/'+sheet+'-atlas.png);background-size:'+cols*100+'% '+rows*100+'%;background-position:'+(i%cols)*100/(cols-1)+'% '+Math.floor(i/cols)*100/(rows-1)+'%"></i>';
export const face=name=>'<canvas class="portrait" data-face="'+name+'" aria-label="'+name+' dragon"></canvas>';
export function paint(s){
 const draw=()=>{for(const c of document.querySelectorAll('[data-face]'))dragonIcon(c,species.indexOf(c.dataset.face),1+(c.hasAttribute('data-stage')?Number(c.dataset.stage):stageOf(s.rpg.dragons[c.dataset.face]||0)));
 for(const c of document.querySelectorAll('.party-preview')){c.width=280;c.height=210;const ctx=c.getContext('2d');ctx.translate(8,-100);party(ctx,loadout(s),0,{environment:true})}};
 draw();texturesReady.then(draw);
}
export function nursery(s,esc){
 return '<section class="nursery panel"><div class="kicker">Dragon sanctuary</div><h1>Choose your first egg</h1><p>Your dragon grows with every dungeon you finish.</p><label>Explorer name<input id="starter-name" maxlength="32" value="'+esc(s.name)+'"></label><label>Wizard<select id="starter-gender"><option>Male</option><option>Female</option></select></label><div class="eggs">'+species.slice(0,3).map((n,i)=>'<button data-starter="'+n+'" style="--egg:'+['#ea945a','#8cddeb','#9cca79'][i]+'"><i class="egg"></i>'+n+'</button>').join('')+'</div></section>';
}
export function camp(s,tab,dev){
 const r=s.rpg,dragon=tab==='dragon',busy=locked(s);
 const buttons=['dragon','costume','staff','book'].map(k=>'<button data-tab="'+k+'" aria-pressed="'+(k===tab)+'">'+({dragon:'Dragons',costume:'Costumes',staff:'Staffs',book:'Rune books'}[k])+'</button>').join('');
 const row=(art,name,desc,action,disabled)=>'<button class="item" '+action+(disabled?' disabled':'')+'>'+art+'<span><b>'+name+'</b><small>'+desc+'</small></span></button>';
 let items='';
 if(dragon)items=species.filter(n=>Object.hasOwn(r.dragons,n)||r.eggs.includes(n)).map(n=>{const owned=Object.hasOwn(r.dragons,n),egg=r.eggs.includes(n);
 return row(egg?'<i class="egg" aria-label="Unhatched egg"></i>':face(n),n,owned?(s.dragon===n?'Equipped · ':'')+stages[stageOf(r.dragons[n])]+' · '+r.dragons[n]+' XP':egg?'Hatch egg':'Undiscovered',egg?'data-hatch="'+n+'"':'data-wear="dragon" data-id="'+n+'"',busy||!owned&&!egg)}).join('');
 else{
 if(tab==='book'&&r.owned.book.length)items=row('','Empty rune slot',r.equipped.book<0?'Equipped':'Remove enchantment','data-wear="book" data-id="-1"',busy);
 items+=r.owned[tab].slice().sort((a,b)=>a-b).map(id=>{const n=names[tab][id],owned=true,i=tier(tab,id);
 const img=tab==='book'?art('runebook',id,10,5):tab==='staff'?art('staff',id,5,5):art('wizard',Math.floor(id/5)*10+r.gender*5+id%5,5,8);
 const stat=tab==='staff'?staffFamilies[id]+' · ×'+balance.staff[i]:tab==='book'?runeFamilies[id]+' · ×'+balance.book[i]:'Appearance';
 return row(img,n,tiers[i]+' · '+stat+' · '+(r.equipped[tab]===id?'Equipped':owned?'Owned':'Undiscovered'),'data-wear="'+tab+'" data-id="'+id+'"',busy||!owned)}).join('');
 }
 if(!items)items='<p class="empty">No items discovered yet. Complete dungeons to find treasure.</p>';
 return '<div class="kicker">Expedition camp</div><h1>Dragon sanctuary</h1><section class="loadout panel"><canvas class="party-preview" aria-label="Equipped wizard and dragon"></canvas><div><h2>'+s.dragon+'</h2><p>'+stages[stageOf(r.dragons[s.dragon])]+' · '+(r.dragons[s.dragon]||0)+' XP</p><p>'+Math.round(power(s))+' base power<br>'+names.staff[r.equipped.staff]+'<br>'+(names.book[r.equipped.book]||'Empty rune slot')+'</p></div></section><div class="camp-tabs">'+buttons+'</div>'+(busy?'<p>Equipment is locked during this battle.</p>':'')+'<div class="item-grid">'+items+'</div>'+(dev&&!busy?'<details><summary>Developer workshop</summary><label>Dragon<select id="dev-species">'+species.map(n=>'<option>'+n+'</option>').join('')+'</select></label><label>Growth<select id="dev-stage">'+stages.map(n=>'<option>'+n+'</option>').join('')+'</select></label><button data-test="stage">Apply dragon and stage</button><button data-test="xp">Grant 500 dragon XP</button><button data-test="gear">Grant all equipment</button><button data-test="chest">Open test chest</button><label>Simulated guardian<select id="dev-boss">'+Object.entries(dungeons).map(([id,d])=>'<option value="'+id+'">'+d.title+'</option>').join('')+'</select></label>'+(!s.run?'<button data-test="boss">Start boss (with rewards)</button><button data-test="boss-sandbox">Start sandbox (no rewards)</button>':'')+'<button data-test="migration">Test legacy migration</button></details>':'');
}
