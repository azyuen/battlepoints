import {skills as skillNames} from '../dragonbound/content.mjs';
import {scenes,loadPanorama,createPanoramaPlayback} from './panorama.mjs?v=5';
import {worlds,available,rules} from './world.mjs';
const $=s=>document.querySelector(s),app=$('#app');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iconPaths={atlas:'M2 5l6-2 6 2 6-2v14l-6 2-6-2-6 2z M8 3v14m6-12v14',journal:'M3 3h13l3 3v13H3z M7 7h7M7 11h8M7 15h5',pack:'M5 7h12l2 12H3z M8 7V5a3 3 0 016 0v2'};
const icon=n=>'<svg class="icon" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="'+iconPaths[n]+'"/></svg>';
const anchors=[[32,59.5],[16,24],[66,26],[17,87],[60,87],[77,64],[87,41]];
let page='atlas',current='frostveil',bp=0;
const completed=new Set(),portals=new Set();
const state={name:'Preview Explorer',dragon:'Ember',xp:0,skills:{},run:null,rpg:{gender:0,owned:{costume:[0],staff:[0],book:[]},equipped:{costume:0,staff:0,book:-1},dragons:{Ember:0},eggs:[]}};
const wNow=()=>worlds.find(w=>w.id===current);
const count=w=>w.levels.filter(l=>completed.has(l.id)).length;
const btn=(label,action,cls='primary',disabled=false)=>'<button class="'+cls+'" data-action="'+action+'" '+(disabled?'disabled':'')+'>'+esc(label)+'</button>';
const note='<p class="preview-note">3.0 playtest · Frostveil playable · other realms are design previews · production save untouched.</p>';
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
function thumb(l,n){const newArt=scenes[l.id]?.file;const fallback=l.art?'../dragonbound/assets/'+esc(l.art):'';return newArt||fallback?'<div class="realmthumb unillustrated"><span class="level-symbol">'+n+'</span><img src="'+(newArt?'../dragonbound/assets/'+newArt:fallback)+'" alt="'+esc(l.name)+' artwork" loading="lazy" '+(fallback&&newArt?'data-fallback="'+fallback+'"':'')+' onerror="if(this.dataset.fallback){this.src=this.dataset.fallback;delete this.dataset.fallback}else{this.remove()}"></div>':'<div class="realmthumb unillustrated" aria-label="Artwork not yet created"><span class="level-symbol">'+n+'</span></div>';}
function realmPage(){
 const w=wNow(),done=[...completed],eligible=available(w.guardian,done),portal=portals.has(w.id),roman=['I','II','III','IV','V','VI','VII'][worlds.indexOf(w)];
 const card=l=>{const isDone=completed.has(l.id),open=available(l,done);return '<article class="panel realmstop '+(!open?'sealed':'')+'">'+thumb(l,l.order)+'<div class="pad"><div class="kicker">Level '+l.order+' · '+(isDone?'Complete':open?'Unexplored':'Sealed')+'</div><h2>'+esc(l.name)+'</h2><p>'+esc(l.focus)+'</p><p class="meta">'+(!open?'Complete previous level':isDone?'Reward earned':'Adventure')+'</p>'+btn(isDone?'Completed':open?(w.id==='frostveil'?(adventure?.level.id===l.id?'Resume adventure →':'Enter level →'):'Simulate completion →'):'Locked','level:'+l.id,'primary',isDone||!open)+detail(l)+'</div></article>';};
 const boss='<article class="panel realmstop guardian-stop '+(!eligible?'sealed':'')+'">'+thumb({},'♜')+'<div class="pad"><div class="kicker">Guardian Trial · '+(portal?'Portal open':eligible?'Available':'Sealed')+'</div><h2>'+esc(w.guardian.name)+'</h2><p>'+esc(w.guardian.mechanic)+'</p><p class="meta">Optional · '+w.guardian.entryBP+' BP · free retries</p>'+btn(portal?'Portal unlocked':eligible?'Open portal · '+w.guardian.entryBP+' BP':'Locked','portal','primary',portal||!eligible||bp<w.guardian.entryBP)+'<details><summary>Trial design</summary><p>One multi-part maths problem followed by a skill-based boss battle. The battle is not implemented in this preview.</p></details></div></article>';
 app.innerHTML='<div class="realm-heading">'+btn('← Atlas','atlas','link')+'<div class="heading"><div><div class="kicker">Realm '+roman+' · '+esc(w.math)+'</div><h1>'+esc(w.name)+'</h1><p class="sub">'+count(w)+' / 4 levels explored · '+bp+' BP</p></div></div></div><div class="realmtrail">'+w.levels.map(card).join('<div class="trailconnector" aria-hidden="true">◆</div>')+'<div class="trailconnector" aria-hidden="true">◆</div>'+boss+'</div>'+note;
}
function journalPage(){app.innerHTML='<div class="kicker tab-caption">Field notes</div><section class="panel pad journal-preview"><h2>Adventure journal</h2><p>'+completed.size+' of 28 levels completed in the preview.</p>'+worlds.map(w=>'<details><summary>'+esc(w.name)+' · '+count(w)+'/4</summary><p>'+esc(w.math)+'</p><ul>'+w.levels.map(l=>'<li>'+esc(l.name)+' — '+esc(l.focus)+(completed.has(l.id)?' ✓':'')+'</li>').join('')+'</ul></details>').join('')+'<h3>Learning progress</h3>'+Object.entries(state.skills).map(([id,s])=>'<p class="meta">'+esc(skillNames[id]||id)+' · '+esc(rank(s))+' · difficulty '+s.difficulty+'/5</p>').join('')+'<p class="meta">Mastery: foundational 4/5 · intermediate 2/3 · advanced 1/1</p></section>'+note;}
function characterPage(){
 app.innerHTML='<div class="kicker tab-caption">Expedition camp</div><section class="panel pad"><p>Loading sample character…</p></section>'+note;
 getShared().then(([,camp])=>{if(page!=='pack')return;app.innerHTML=camp.camp(state,false)+note;app.querySelectorAll('[data-picker]').forEach(b=>{b.disabled=true;b.querySelector('span').textContent='Sample equipment'});camp.paint(state);}).catch(()=>{if(page==='pack')app.innerHTML='<div class="kicker tab-caption">Expedition camp</div><section class="panel pad"><h2>Sample character</h2><p>Character art could not load. Open the current game for the playable inventory.</p><a href="../">Current game →</a></section>'+note;});
}
function profilePage(){app.innerHTML='<div class="kicker tab-caption">Expedition camp</div><section class="panel pad profile-preview"><h2>3.0 preview profile</h2><p>Demo BP: '+bp+' · '+completed.size+' levels complete · '+portals.size+' portals open.</p><p>All preview progress is temporary. Your production character and saves are not loaded or changed.</p><div class="preview-actions">'+btn('Reset preview','reset','')+'<a class="link" href="../">Return to current game ↗</a></div><details><summary>Development notes</summary><p><a href="https://github.com/azyuen/battlepoints/blob/main/dragonbound-3-preview/README.md">World blueprint and implementation plan</a></p></details></section>';}
function render(){document.body.classList.toggle('playing',page==='game');if(page!=='game')stopFilm();document.querySelector('nav').innerHTML=[['atlas','Atlas'],['journal','Journal'],['pack','Character']].map(([id,label])=>'<button class="'+(page===id||(page==='realm'&&id==='atlas')?'on':'')+'" data-nav="'+id+'">'+icon(id)+label+'</button>').join('');if(page==='game')gamePage();else if(page==='realm')realmPage();else if(page==='journal')journalPage();else if(page==='pack')characterPage();else if(page==='profile')profilePage();else atlasPage();}
function go(next){page=next;render();window.scrollTo(0,0);}
document.body.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.nav){go(b.dataset.nav);return;}if(b.dataset.realm){current=b.dataset.realm;go('realm');return;}const a=b.dataset.action;if(!a)return;if(a==='atlas'){go('atlas');return;}if(a==='continue'){current='frostveil';go(adventure?'game':'realm');return;}if(a==='reset'){adventure=null;state.skills={};completed.clear();portals.clear();bp=0;current='frostveil';go('atlas');return;}if(a.startsWith('frost-')||a.startsWith('dial:')){frostAction(a);return;}const w=wNow();if(a.startsWith('level:')){const l=w.levels.find(l=>l.id===a.slice(6));if(l&&available(l,[...completed])&&!completed.has(l.id)){if(w.id==='frostveil'){beginFrost(l.id);return;}completed.add(l.id);bp+=100;const y=window.scrollY;render();window.scrollTo(0,y);}}else if(a==='portal'&&available(w.guardian,[...completed])&&!portals.has(w.id)&&bp>=w.guardian.entryBP){portals.add(w.id);bp-=w.guardian.entryBP;const y=window.scrollY;render();window.scrollTo(0,y);}});
import {frostLevels,makeSet,submitSet,advanceSet,passed,perfect,answerText,difficultyFor,assessAnswer,solutionPlan,rank,lifts,routes,actions} from './frost-time.mjs?v=6';
let adventure=null,film=null,dialControl=null,serial=0;
const seed=()=>Math.floor(Math.random()*4294967296);
const roomOf=()=>adventure.level.rooms[adventure.step];
const nextSet=room=>makeSet(room,seed(),difficultyFor(room,state.skills));
function beginFrost(id){const level=frostLevels.find(l=>l.id===id);if(!level)return;if(adventure&&adventure.level.id!==id&&!confirm('Abandon this preview expedition?'))return;if(!adventure||adventure.level.id!==id){adventure={level,step:0,bonus:0,set:nextSet(level.rooms[0]),values:[],plan:{}};}go('game');}
function stopFilm(){film?.stop();film=null;serial++;}
function drawAdventure(mode='idle',done){
 const a=adventure,canvas=$('#frost-scene'),token=++serial;if(!a||!canvas)return;
 const valid=()=>token===serial&&canvas.isConnected;
 const finish=()=>{if(valid())done?.();};
 import('../dragonbound/rpg.mjs').then(async rpg=>{
  if(!valid())return;
  const party=rpg.loadout(state);
  const custom=await createPanoramaPlayback(canvas,a.level.id,a.step,party,mode,finish,valid);
  if(!valid()){custom?.stop();return;}
  if(custom){film=custom;return;}
  const cinema=await import('../dragonbound/cinema.mjs');if(!valid())return;
  const context={id:a.level.scene,step:a.step,party,name:state.dragon,level:1,stage:0,item:'',variant:0,title:roomOf()[0],visual:null};
  film=cinema.playback(canvas,context,mode,finish);
 }).catch(()=>{if(valid()){canvas.hidden=true;done?.();}});
}
function rescueFields(q,a,feedback){
 if(!q.plan)return '';
 const opts=(key,label,items)=>'<label class="field">'+label+'<select data-plan="'+key+'" '+(feedback?'disabled':'')+'><option value="">Choose</option>'+items.map(([value,text])=>'<option value="'+esc(value)+'" '+(a.plan?.[key]===value?'selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>';
 return '<details class="panel pad rescue-journal" open><summary>Rescue journal</summary><p>Generator: 8 sparks every 3 minutes; 60 sparks needed. Charge at either landing. Lift departures every 15 minutes starting on the stated bell. Rescue takes 2 minutes. All actions are sequential.</p><p>'+Object.entries(lifts).map(([n,v])=>esc(n)+': '+v.length+' m at '+v.speed+' m/min').join(' · ')+'</p><p>'+Object.entries(routes).map(([n,v])=>esc(n)+': '+v.length+' m at '+v.speed+' m/min, '+v.delay+' min stop').join(' · ')+'</p></details><div class="fields">'+opts('order','Action order',[['charge','Charge → Lift → Rescue → Exit'],['lift','Lift → Charge → Rescue → Exit']])+opts('lift','Lift',Object.keys(lifts).map(x=>[x,x]))+opts('route','Exit route',Object.keys(routes).map(x=>[x,x]))+'</div>';
}
function planFeedbackText(q){const plan=solutionPlan(q);return plan?'One optimal plan: '+plan.order.join(' → ')+' · '+plan.lift+' · '+plan.route+'.':'';}
function gamePage(){
 stopFilm();const a=adventure;if(!a){go('realm');return;}const room=roomOf(),s=a.set,q=s.questions[s.index],last=s.answers.at(-1),label=worlds.find(w=>w.id==='frostveil').levels.find(l=>l.id===a.level.id).name;
 const win=s.phase==='result'&&passed(s),fail=s.phase==='result'&&!win,feedback=s.phase==='feedback';
 const fields=q.fields.map((f,i)=>{if(f.type==='dial')return '<div class="field"><span>'+esc(f.label)+'</span><canvas class="dial" id="frost-dial" aria-label="Interactive clock"></canvas><div class="dialpad"><button data-action="dial:-60">−1 hr</button><button data-action="dial:-1">−1 min</button><button data-action="dial:1">+1 min</button><button data-action="dial:60">+1 hr</button></div></div>';const val=a.values[i]??'';return '<label class="field">'+esc(f.label+(f.unit?' ('+f.unit+')':''))+(f.type==='select'?'<select data-field="'+i+'" '+(feedback?'disabled':'')+'><option value="">Choose</option>'+f.options.map(o=>'<option '+(val===o?'selected':'')+'>'+esc(o)+'</option>').join('')+'</select>':'<input data-field="'+i+'" inputmode="'+(f.type==='number'?'numeric':'text')+'" autocomplete="off" value="'+esc(val)+'" placeholder="'+(f.type==='time'?'e.g. 3:25 pm':f.type==='formatted'?'Enter time':'Answer')+'" '+(feedback?'disabled':'')+'>')+'</label>';}).join('');
 const panel=win||fail?'<div class="set-result"><h2>'+(win?'Passage restored':'Try the passage again')+'</h2><p>'+s.answers.filter(x=>x.ok).length+' / '+s.questions.length+' correct · '+s.required+' required</p><p>'+(win?(perfect(s)?'Perfect mastery · +5 bonus BP':'Mastery achieved'):'A new question set will be generated.')+'</p><div class="actions">'+btn(win?(a.step===7?'Claim level reward →':'Continue →'):'Retry passage','frost-next')+'</div></div>':
 '<div class="runes"><b>'+esc(room[0])+'</b><span>Question '+(s.index+1)+' / '+s.questions.length+' · '+s.required+' to pass</span></div><p>'+esc(q.story)+'</p>'+rescueFields(q,a,feedback)+'<div class="question-layout '+(q.clock!==undefined?'clock-layout':'')+'">'+(q.clock!==undefined?'<canvas id="reader" class="dial" aria-label="Analogue clock to read"></canvas>':'')+'<div class="fields">'+fields+'</div></div>'+
 (feedback?'<div class="feedback"><strong>'+(last.ok?'Correct!':'Not quite')+'</strong><p>'+esc(q.fields.map(f=>f.label+': '+answerText(f)).join(' · ')+(q.plan?' · '+planFeedbackText(q):''))+'</p><p>'+esc(q.guide)+'</p></div><div class="actions">'+btn('Continue →','frost-feedback')+'</div>':'<div id="frost-error" role="status"></div>'+(s.hint?'<p class="feedback">'+esc(q.guide)+'</p>':'')+'<div class="actions">'+btn('Cast spell','frost-answer')+btn('Hint','frost-hint','')+'</div>');
 app.innerHTML='<div class="game frost-adventure"><div class="playbar">'+btn('☰ Atlas','atlas','link')+'<span>'+esc(label)+'</span>'+btn('Quit','frost-quit','link')+'</div><section class="panel"><div class="hero"><div class="spread hud"><span>LV 1 · Ember</span><span>'+bp+' BP · '+(a.step+1)+'/8</span></div><canvas class="scenery" id="frost-scene" aria-label="'+esc(room[0])+' scene"></canvas><div class="rail">'+Array.from({length:8},(_,i)=>'<b class="'+(i<=a.step?'done':'')+'"></b>').join('')+'</div></div><div class="room compact-question">'+panel+'</div></section></div>';
 const scene=$('#frost-scene');scene.style.background='#24384d';drawAdventure(win?'success':'idle');
 if(!win&&!fail&&(q.clock!==undefined||q.fields.some(f=>f.type==='dial'))){import('../dragonbound/clock.mjs').then(({clock})=>{const reader=$('#reader'),dial=$('#frost-dial');if(reader&&q.clock!==undefined)clock(reader,q.clock,{labels:q.clockLabels!==false,alternate:!!q.clockFace});if(dial){const i=q.fields.findIndex(f=>f.type==='dial');dialControl=clock(dial,Number(a.values[i]??0),{editable:!feedback,labels:true,alternate:true,concealReading:true,onChange:v=>{a.values[i]=v;}});if(a.values[i]===undefined)a.values[i]=0;}});}
}
function frostAction(action){
 const a=adventure;if(!a)return;const s=a.set;
 if(action.startsWith('dial:')&&s.phase==='question'){dialControl?.set(dialControl.get()+Number(action.slice(5)));return;}
 if(action==='frost-quit'){if(confirm('Abandon this preview expedition?')){adventure=null;go('realm');}return;}
 if(action==='frost-hint'&&s.phase==='question'){s.hint=true;render();return;}
 if(action==='frost-answer'){const plan=a.plan||{};const order=plan.order==='charge'?actions:plan.order==='lift'?['Lift','Charge','Rescue','Exit']:null;if(!submitSet(s,a.values.slice(0,s.questions[s.index].fields.length),{order,lift:plan.lift,route:plan.route})){$('#frost-error').textContent='Enter every answer before casting.';return;}assessAnswer(state,s,a.level.id+'/'+a.step);render();return;}
 if(action==='frost-feedback'){if(advanceSet(s)){a.values=[];a.plan={};render();}return;}
 if(action==='frost-next'&&s.phase==='result'){
 if(!passed(s)){a.set=nextSet(roomOf());a.values=[];a.plan={};render();return;}
 if(perfect(s))a.bonus+=5;
 if(a.step===7){const earned=100+a.bonus,first=!completed.has(a.level.id);if(first){completed.add(a.level.id);bp+=earned;}adventure=null;go('realm');return;}
 a.step++;a.values=[];a.plan={};a.set=nextSet(roomOf());render();
 }
}
document.body.addEventListener('input',e=>{if(page==='game'&&e.target.dataset.field!==undefined&&adventure?.set.phase==='question')adventure.values[+e.target.dataset.field]=e.target.value;});
document.body.addEventListener('change',e=>{if(page==='game'&&adventure?.set.phase==='question'){if(e.target.dataset.field!==undefined)adventure.values[+e.target.dataset.field]=e.target.value;if(e.target.dataset.plan){adventure.plan??={};adventure.plan[e.target.dataset.plan]=e.target.value;}}});

render();
