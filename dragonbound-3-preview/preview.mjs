import {worlds,available,rules} from './world.mjs';
const $=s=>document.querySelector(s),app=$('#app');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iconPaths={atlas:'M2 5l6-2 6 2 6-2v14l-6 2-6-2-6 2z M8 3v14m6-12v14',journal:'M3 3h13l3 3v13H3z M7 7h7M7 11h8M7 15h5',pack:'M5 7h12l2 12H3z M8 7V5a3 3 0 016 0v2'};
const icon=n=>'<svg class="icon" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="'+iconPaths[n]+'"/></svg>';
const anchors=[[32,59.5],[16,24],[66,26],[17,87],[60,87],[77,64],[87,41]];
let page='atlas',current=worlds[0].id,bp=0;
const completed=new Set(),portals=new Set();
const state={name:'Preview Explorer',dragon:'Ember',xp:0,run:null,rpg:{gender:0,owned:{costume:[0],staff:[0],book:[]},equipped:{costume:0,staff:0,book:-1},dragons:{Ember:0},eggs:[]}};
const wNow=()=>worlds.find(w=>w.id===current);
const count=w=>w.levels.filter(l=>completed.has(l.id)).length;
const btn=(label,action,cls='primary',disabled=false)=>'<button class="'+cls+'" data-action="'+action+'" '+(disabled?'disabled':'')+'>'+esc(label)+'</button>';
const note='<p class="preview-note">3.0 design preview · simulated progress only · your current save is untouched.</p>';
let shared;
function getShared(){return shared??=Promise.all([import('../dragonbound/effects.mjs'),import('../dragonbound/camp.mjs')]);}
function party(){
 getShared().then(([effects,camp])=>{
  const wizard=$('#atlas-wizard');if(wizard)effects.lootPortrait(wizard,'costume',0,0);
  camp.paint(state);
  effects.texturesReady.then(()=>{if(wizard?.isConnected)effects.lootPortrait(wizard,'costume',0,0)});
 }).catch(()=>{});
}
function atlasPage(){
 app.innerHTML='<div class="kicker tab-caption">World map</div><section class="mapframe" aria-label="Seven-realm world map"><div class="mapart"><img src="../dragonbound/assets/realm-atlas.webp" alt="Illustrated world of the seven island kingdoms">'+worlds.map((w,i)=>'<button class="maplabel active" data-realm="'+w.id+'" style="left:'+anchors[i][0]+'%;top:'+anchors[i][1]+'%" aria-label="'+esc(w.name)+', '+count(w)+' of 4 levels complete">◆ '+esc(w.name)+'</button>').join('')+'</div><div class="mapfoot"><span>◆ Open for preview</span><span>'+completed.size+' / 28 levels</span></div></section>'+
 '<div class="atlascamp"><div class="atlas-party"><div class="atlas-member"><canvas id="atlas-wizard" class="portrait" aria-label="Sample character"></canvas><div><b>Preview Explorer</b><div class="meta">Explorer · LV 1</div><progress max="100" value="0"></progress><small>Sample character</small></div></div><div class="atlas-member"><canvas class="portrait" data-face="Ember" aria-label="Sample Ember dragon"></canvas><div><b>Ember</b><div class="meta">Hatchling</div><progress max="500" value="0"></progress><small>Sample dragon</small></div></div></div><div class="atlas-resources meta">'+bp+' Battle Points · '+portals.size+' Guardian portals</div>'+btn('Continue adventure →','continue')+'</div>'+note;
 party();
}
function detail(l){return '<details><summary>Level design</summary><ul>'+l.skills.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul><dl>'+[['Journey',l.journey],['Puzzles',l.puzzles],['Enemy concepts',l.enemies],['Objects',l.objects],['Reuse plan',l.reuse]].map(([a,b])=>'<dt>'+a+'</dt><dd>'+esc(b)+'</dd>').join('')+'</dl></details>';}
function thumb(l,n){return l.art?'<div class="realmthumb"><img src="../dragonbound/assets/'+esc(l.art)+'" alt="'+esc(l.name)+' artwork" loading="lazy"></div>':'<div class="realmthumb unillustrated" aria-label="Artwork not yet created"><span class="level-symbol">'+n+'</span></div>';}
function realmPage(){
 const w=wNow(),done=[...completed],eligible=available(w.guardian,done),portal=portals.has(w.id),roman=['I','II','III','IV','V','VI','VII'][worlds.indexOf(w)];
 const card=l=>{const isDone=completed.has(l.id),open=available(l,done);return '<article class="panel realmstop '+(!open?'sealed':'')+'">'+thumb(l,l.order)+'<div class="pad"><div class="kicker">Level '+l.order+' · '+(isDone?'Complete':open?'Unexplored':'Sealed')+'</div><h2>'+esc(l.name)+'</h2><p>'+esc(l.focus)+'</p><p class="meta">'+(!open?'Complete previous level':isDone?'100 demo BP earned':'Adventure')+'</p>'+btn(isDone?'Completed':open?'Simulate completion →':'Locked','level:'+l.id,'primary',isDone||!open)+detail(l)+'</div></article>';};
 const boss='<article class="panel realmstop guardian-stop '+(!eligible?'sealed':'')+'">'+thumb({},'♜')+'<div class="pad"><div class="kicker">Guardian Trial · '+(portal?'Portal open':eligible?'Available':'Sealed')+'</div><h2>'+esc(w.guardian.name)+'</h2><p>'+esc(w.guardian.mechanic)+'</p><p class="meta">Optional · '+w.guardian.entryBP+' BP · free retries</p>'+btn(portal?'Portal unlocked':eligible?'Open portal · '+w.guardian.entryBP+' BP':'Locked','portal','primary',portal||!eligible||bp<w.guardian.entryBP)+'<details><summary>Trial design</summary><p>One multi-part maths problem followed by a skill-based boss battle. The battle is not implemented in this preview.</p></details></div></article>';
 app.innerHTML='<div class="realm-heading">'+btn('← Atlas','atlas','link')+'<div class="heading"><div><div class="kicker">Realm '+roman+' · '+esc(w.math)+'</div><h1>'+esc(w.name)+'</h1><p class="sub">'+count(w)+' / 4 levels explored · '+bp+' BP</p></div></div></div><div class="realmtrail">'+w.levels.map(card).join('<div class="trailconnector" aria-hidden="true">◆</div>')+'<div class="trailconnector" aria-hidden="true">◆</div>'+boss+'</div>'+note;
}
function journalPage(){app.innerHTML='<div class="kicker tab-caption">Field notes</div><section class="panel pad journal-preview"><h2>Adventure journal</h2><p>'+completed.size+' of 28 levels completed in the preview.</p>'+worlds.map(w=>'<details><summary>'+esc(w.name)+' · '+count(w)+'/4</summary><p>'+esc(w.math)+'</p><ul>'+w.levels.map(l=>'<li>'+esc(l.name)+' — '+esc(l.focus)+(completed.has(l.id)?' ✓':'')+'</li>').join('')+'</ul></details>').join('')+'<p class="meta">Mastery: foundational 4/5 · intermediate 2/3 · advanced 1/1</p></section>'+note;}
function characterPage(){
 app.innerHTML='<div class="kicker tab-caption">Expedition camp</div><section class="panel pad"><p>Loading sample character…</p></section>'+note;
 getShared().then(([,camp])=>{if(page!=='pack')return;app.innerHTML=camp.camp(state,false)+note;app.querySelectorAll('[data-picker]').forEach(b=>{b.disabled=true;b.querySelector('span').textContent='Sample equipment'});camp.paint(state);}).catch(()=>{if(page==='pack')app.innerHTML='<div class="kicker tab-caption">Expedition camp</div><section class="panel pad"><h2>Sample character</h2><p>Character art could not load. Open the current game for the playable inventory.</p><a href="../">Current game →</a></section>'+note;});
}
function profilePage(){app.innerHTML='<div class="kicker tab-caption">Expedition camp</div><section class="panel pad profile-preview"><h2>3.0 preview profile</h2><p>Demo BP: '+bp+' · '+completed.size+' levels complete · '+portals.size+' portals open.</p><p>All preview progress is temporary. Your production character and saves are not loaded or changed.</p><div class="preview-actions">'+btn('Reset preview','reset','')+'<a class="link" href="../">Return to current game ↗</a></div><details><summary>Development notes</summary><p><a href="https://github.com/azyuen/battlepoints/blob/main/dragonbound-3-preview/README.md">World blueprint and implementation plan</a></p></details></section>';}
function render(){document.querySelector('nav').innerHTML=[['atlas','Atlas'],['journal','Journal'],['pack','Character']].map(([id,label])=>'<button class="'+(page===id||(page==='realm'&&id==='atlas')?'on':'')+'" data-nav="'+id+'">'+icon(id)+label+'</button>').join('');if(page==='realm')realmPage();else if(page==='journal')journalPage();else if(page==='pack')characterPage();else if(page==='profile')profilePage();else atlasPage();}
function go(next){page=next;render();window.scrollTo(0,0);}
document.body.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.nav){go(b.dataset.nav);return;}if(b.dataset.realm){current=b.dataset.realm;go('realm');return;}const a=b.dataset.action;if(!a)return;if(a==='atlas'){go('atlas');return;}if(a==='continue'){go('realm');return;}if(a==='reset'){completed.clear();portals.clear();bp=0;current=worlds[0].id;go('atlas');return;}const w=wNow();if(a.startsWith('level:')){const l=w.levels.find(l=>l.id===a.slice(6));if(l&&available(l,[...completed])&&!completed.has(l.id)){completed.add(l.id);bp+=100;const y=window.scrollY;render();window.scrollTo(0,y);}}else if(a==='portal'&&available(w.guardian,[...completed])&&!portals.has(w.id)&&bp>=w.guardian.entryBP){portals.add(w.id);bp-=w.guardian.entryBP;const y=window.scrollY;render();window.scrollTo(0,y);}});
render();
