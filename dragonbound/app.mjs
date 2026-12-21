import {isVoid,voidKeys,voidBoss} from './voidlands.mjs';
import {isEmber,emberKeys,emberBoss} from './emberfall.mjs';
import {duneFiles,duneKeys,isDune,duneBoss} from './dunewatch.mjs';
import {crystalKeys,isCrystal,crystalBoss} from './crystaldeep.mjs';
import {isElder,elderKeys,elderFiles,rooms as elderRooms} from './elderwood.mjs';
import {dungeonIntroductions,campaign,realmLore,guardianLore} from './lore.mjs';
import {encounterBehaviour} from './encounter-art.mjs';
import {frostKeys,isFrost as isFrostRealm} from './frostveil-v3.mjs';
import {WINDHAVEN,SKYFORGE,CLOUDSPIRE,STORMHEART,isStormEducation} from './windhaven.mjs';
const isFrost=k=>isFrostRealm(k)||isStormEducation(k)||isElder(k)||isCrystal(k)||isDune(k)||isEmber(k)||isVoid(k);
import {scenes,createPanoramaPlayback} from '../dragonbound-3-preview/panorama.mjs';
import {loadout} from './rpg.mjs';
import {tideArtReady} from './tide-art.mjs';
import {foundryArtReady} from './foundry-art.mjs';
import {backdropsReady} from './hall-backdrops.mjs';
import {machineryReady} from './machinery-art.mjs';
import {towerEnemiesReady} from './tower-enemies.mjs';
import {wizardReady,lootPortrait,texturesReady,eggPortrait} from './effects.mjs';
import {nursery,camp,face,paint,picker,currentItem,previewItem,paintCandidate} from './camp.mjs?v=atlas17';
import {awardLoot,stageOf,stages,thresholds,names,species,equip,hatch,locked} from './rpg.mjs';
import {equipmentUnlocks,advancedMastery} from './loot-balance.mjs';
import {battleView} from './combat-view.mjs';
import {enemies} from './combat.mjs';
import {allPlans} from './math.mjs';
let developerMode=false, unlockBackup=null;
const devAllowed=()=>state.name==='Arkon_Den';
const canPractice=()=>developerMode&&devAllowed();
import {reasoning} from './reasoning.mjs';
import {relicFor,abilities,relics} from './loot.mjs';
import {playback,shotContext,preview} from './cinema.mjs';
import {openSet,question,assist,submit,advance,result,retry} from './mastery.mjs';
import {atlas,islands,portrait} from './art.mjs';
import {clock} from './clock.mjs';
import {dragons,realms,skills,tower,matches,errorTag,planFeedback} from './content.mjs';
import {time,mod,actions,lifts,routes} from './math.mjs';
import {KEY,LEGACY_KEY,fresh,record,validate,newRun,observe,rank,claim,priorities} from './state.mjs';
import {openScholar} from './scholar.mjs';
import {createCloudSave} from './firebase-cloud.mjs';
import {clearLocalSession} from './school-session.mjs';
import {PARENT_CONTROLS_KEY,REALM_IDS,FOCUS_MINUTES,normalizeControls,activeFocus,realmAllowed,makeFocus,readControlCache,cacheControls} from './parent-controls.mjs';
import {schoolCombatStatus,createParentPin,verifyParentPin,newCombatOverride,
 SCHOOL_OVERRIDE_KEY,PARENT_COMBAT_MINUTES} from './school-combat.mjs';
import {observatory} from './observatory.mjs';
import {practice} from './practice.mjs';
import {createPracticeBridge, showPracticeMenu} from './bp-practice.mjs';
import {adaptive,challenge} from './adaptive.mjs';
import {fractionPuzzle,frostDungeons} from './fractions.mjs';
import {dungeons,unlocked as normallyUnlocked,ranks,expedition} from './dungeons.mjs';
const $=q=>document.querySelector(q), app=$('#app'), modal=$('#modal');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iconPaths={atlas:'M2 5l6-2 6 2 6-2v14l-6 2-6-2-6 2z M8 3v14m6-12v14',journal:'M3 3h13l3 3v13H3z M7 7h7M7 11h8M7 15h5',collection:'M11 2l8 5v9l-8 5-8-5V7z M3 7l8 5 8-5m-8 5v9',pack:'M5 7h12l2 12H3z M8 7V5a3 3 0 016 0v2',tower:'M4 3h3v3h3V3h3v3h3V3h3v6l-2 2v9H6v-9L4 9z'};
const icon=n=>'<svg class="icon" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="'+iconPaths[n]+'"/></svg>';
let state=fresh(),loadIssue='',storageOK=true,lastSaved=null;
const readSchoolOverride=()=>{
 try{return JSON.parse(sessionStorage.getItem(SCHOOL_OVERRIDE_KEY)||'null')}catch{return null}
};
const schoolCombat=()=>schoolCombatStatus(new Date(),parentSettings.override,parentSettings.pin);
const combatLocked=()=>schoolCombat().blocked;
const schoolLockMessage='Combat trials are locked Monday–Friday, 9:00 am–3:30 pm Melbourne time. Educational maths dungeons remain available.';

try{lastSaved=localStorage.getItem(KEY);const raw=lastSaved;if(raw)state=validate(JSON.parse(raw))}catch{loadIssue='Saved data could not be loaded. Import a backup from Player profile.';storageOK=false}
let page=globalThis.location?.hash==='#parent'?'parent':'atlas',film=null,feedback='',review=null,viewClock=null,activeSince=0,noticeTimer=0;
let cachedControls=readControlCache(localStorage),controlUid=cachedControls?.uid||null,legacyMigrationPin=null;
let parentSettings=normalizeControls(cachedControls?.controls||{pin:state.schoolCombatPin,override:readSchoolOverride()});
let controlState=cachedControls?.uid?'cached':'guest',controlBusy=false;
const realmNames=()=>REALM_IDS.filter(id=>activeFocus(parentSettings)?.allowed.includes(id)).map(id=>realms[REALM_IDS.indexOf(id)][0]);
const focusNotice=()=> 'Realm focus: '+realmNames().join(', ')+' only until '+new Date(activeFocus(parentSettings)?.expiresAt||0).toLocaleString('en-AU',{timeZone:'Australia/Melbourne',dateStyle:'medium',timeStyle:'short'})+' (Melbourne).';
const allowedRealm=id=>realmAllowed(parentSettings,id);
const dungeonRealm=id=>pageRealm(trialFor(id))||(id&&Object.hasOwn(dungeons,id)?'frostveil':null);
function pageRealm(to){
 if(REALM_IDS.includes(to))return to;
 if(to==='game')return dungeonRealm(run()?.dungeon);
 if(to==='realm'||to==='bp'||to==='quest-bp')return 'frostveil';
 if(to==='storm-education')return 'stormreach';
 if(to==='bp-playtest')return practiceChoice.realm.toLowerCase();
 return {'storm-bp':'stormreach','elder-bp':'elderwood','crystal-bp':'crystaldeep','dune-bp':'dunewatch','ember-bp':'emberfall','void-bp':'voidlands'}[to];
}
function controlChanged(next,ready){
 const old=JSON.stringify(parentSettings),previous=controlState;
 parentSettings=normalizeControls(next);
 controlState=controlUid?(ready?'synced':'cached'):'guest';
 cacheControls(localStorage,controlUid,parentSettings);
 if(old!==JSON.stringify(parentSettings)||previous!==controlState)refreshSchoolCombat(true);
}
async function writeControls(next){
 if(controlUid){
  if(controlState!=='synced')throw Error('Sign in and connect to Firebase before changing account parent controls.');
  await cloud.writeParentControls(next);
 }else{
  controlChanged(next,true);
 }
}

const cloud = createCloudSave({
 parentControls:{
  account(uid){
   if(uid){
    const cache=readControlCache(localStorage);
    legacyMigrationPin=!controlUid?parentSettings.pin:controlUid===uid?parentSettings.pin:null;
    if(controlUid!==uid){
     parentSettings=normalizeControls(cache?.uid===uid?cache.controls:{pin:!controlUid?parentSettings.pin:null});
    }
    controlUid=uid;controlState='connecting';refreshSchoolCombat(true);
   }else{
    controlState=controlUid?'cached':'guest';refreshSchoolCombat(true);
   }
  },
  legacyPin:()=>legacyMigrationPin,
  receive:controlChanged,
  error(error){controlState='error';console.warn('Parent controls:',error);refreshSchoolCombat(true);}
 },
 read: () => JSON.stringify(state),
 verify: payload => validate(JSON.parse(payload)),
 prepareClearDevice: () => {
  if(unlockBackup)throw Error('Exit developer unlock-all before signing out of a shared device.');
  if(localStorage.getItem(KEY)!==lastSaved)throw Error('Browser save changed in another tab. Reload before signing out.');
 },
 clearDevice: () => {
  clearLocalSession(localStorage,lastSaved);
  try{sessionStorage.removeItem(SCHOOL_OVERRIDE_KEY)}catch{}
  try{localStorage.removeItem(PARENT_CONTROLS_KEY)}catch{}
  cachedControls=null;controlUid=null;legacyMigrationPin=null;parentSettings=normalizeControls(null);controlState='guest';
  lastSaved=null;state=fresh();storageOK=true;loadIssue='';
  unlockBackup=null;developerMode=false;activeSince=0;
  if(modal.open)modal.close();
  go('atlas');
  notify('Signed out. Your cloud progress is safe; this device is cleared.');
 },
 apply: payload => {
  if(unlockBackup) throw Error('Turn off developer unlock-all before restoring progress.');
  if(localStorage.getItem(KEY)!==lastSaved) throw Error('Browser save changed in another tab. Reload first.');
  const wasCreatingHero=!Object.keys(state.rpg.dragons).length;
  const restored=validate(JSON.parse(payload));
  const serialized=JSON.stringify(restored);
  localStorage.setItem(KEY,serialized);
  state=restored;
  lastSaved=serialized;
  storageOK=true;
  loadIssue='';
  developerMode=false;
  go(wasCreatingHero?'atlas':'profile');
 }
});
const run=()=>state.run;
function suspendRestrictedRun(){
 const r=run();
 if(!r||allowedRealm(dungeonRealm(r.dungeon)))return false;
 tally();activeSince=0;
 (state.pausedExpeditions??={})[r.dungeon]=r;
 state.run=null;save();return true;
}
function resumePausedRun(kind){
 const r=state.pausedExpeditions?.[kind];
 if(!r||run()||!allowedRealm(dungeonRealm(kind)))return false;
 delete state.pausedExpeditions[kind];state.run=r;save();go('game');return true;
}
const unlocked=(s,k)=>!!dungeons[k]&&(!!unlockBackup||(developerMode&&devAllowed())||normallyUnlocked(s,k));
const book={tower,observatory};
const rooms=()=>{const r=run();if(r.seed===undefined&&book[r.dungeon])return book[r.dungeon](r,state);if(r.dungeon==='tower'&&!state.history.length&&!r.hardMode)return tower(r);return expedition(r.hardMode?{...r,seed:((r.seed||0)+(r.revision||0)*104729)>>>0}:r);};
const level=()=>1+Math.floor(state.xp/100);
const stage=()=>stages[stageOf(state.rpg.dragons[state.dragon]||0)];
function save(){if(unlockBackup||!storageOK)return;try{if(localStorage.getItem(KEY)!==lastSaved){storageOK=false;location.reload();return}
 const next=JSON.stringify(state);if(next!==lastSaved){localStorage.setItem(KEY,next);lastSaved=next;cloud.changed(next)}}catch{notify('Device storage unavailable. Export a backup from Player profile.')}}
window.addEventListener('storage',event=>{if(event.key===KEY&&event.newValue!==lastSaved){storageOK=false;location.reload()}else if(event.key===PARENT_CONTROLS_KEY&&!controlUid){const cached=readControlCache(localStorage);if(cached&&!cached.uid)controlChanged(cached.controls,true)}});
function notify(s){$('#notice').textContent=s;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#notice').textContent='',4000)}
function tally(){if(activeSince){let ms=Math.max(0,Date.now()-activeSince),seconds=Math.floor(ms/1000);state.seconds+=seconds;if(run())run().activeSeconds=(run().activeSeconds||0)+seconds;activeSince+=seconds*1000;save()}}
function activity(){return Array.isArray(state.activity)?state.activity:(state.activity=[])}
function recordEducation(r,outcome){if(!r)return;activity().push({type:'education',dungeon:r.dungeon,started:r.started,ended:new Date().toISOString(),seconds:r.activeSeconds||0,outcome,developer:!!r.testBattle||!!r.devProgress});}
function endTrialRecord(outcome){if(!encounterTicket)return;const row=activity().find(x=>x.id===encounterTicket.activityId);if(row){row.outcome=outcome;row.ended=new Date().toISOString();}save();}
function durationLabel(seconds){const n=Math.max(0,Math.floor(Number(seconds)||0));return Math.floor(n/60)+'m '+n%60+'s';}
function activityPanel(){const rows=activity().filter(r=>!r.developer),sum=type=>rows.filter(r=>r.type===type).reduce((n,r)=>n+(Number(r.seconds)||0),0);
return '<section class="panel pad"><h3>Activity time</h3><p>Educational dungeons: <b>'+durationLabel(sum('education'))+'</b> · BP encounters: <b>'+durationLabel(sum('bp'))+'</b></p><p class="sm">Active play time; time away from the game and BP pauses excluded. Older sessions have no detailed timing.</p>'+rows.slice().reverse().map(r=>'<details><summary>'+esc(r.type==='education'?'Education':r.dungeon?'Dungeon battle':r.realm==='quest-bp'?'BP Quest Mode':'BP trial')+' · '+esc(r.dungeon?dungeons[r.dungeon]?.title||r.dungeon:r.realm==='quest-bp'?'Frostveil':r.realm)+' · '+durationLabel(r.seconds)+'</summary><p>Started: '+esc(new Date(r.started).toLocaleString())+'<br>Ended: '+esc(r.ended?new Date(r.ended).toLocaleString():'Not recorded')+'<br>Result: '+esc(r.outcome)+'</p></details>').join('')+'</section>';}

document.addEventListener('visibilitychange',()=>{tally();activeSince=!document.hidden&&page==='game'?Date.now():0});window.addEventListener('pagehide',tally);setInterval(tally,15000);
function go(to){
 if(!allowedRealm(pageRealm(to))){notify(focusNotice());return;}
 if((trials.includes(to)||to==='bp-practice'||to==='bp-playtest')&&combatLocked()){
  notify(schoolLockMessage);return;
 }
 if(to==='quest-bp'||(to==='bp-practice'||to==='bp-playtest')&&!canPractice())return;
 if(page==='bp-playtest')delete window.bpPractice;
 if(!trials.includes(to))selectedPass=null;if(page==='fracture'){openingFilm?.stop();openingFilm=null;}if(to==='collection')to='pack';tally();activeSince=0;film?.stop();film=null;page=to;feedback='';review=null;render();scrollTo(0,0)}
function button(label,act,cls=''){return '<button class="'+cls+'" data-act="'+act+'">'+label+'</button>'}
function heading(k,title,sub='',side=''){return '<div class="heading"><div><div class="eyebrow">'+k+'</div><h1>'+title+'</h1><p class="sub">'+sub+'</p></div>'+side+'</div>'}
let modalScroll=null;
function lockModalScroll(){if(modalScroll!==null)return;modalScroll=window.scrollY;document.body.style.top=-modalScroll+'px';document.body.classList.add('modal-scroll-lock')}
modal.addEventListener('close',()=>{if(modal.open||modalScroll===null)return;const y=modalScroll;modalScroll=null;document.body.classList.remove('modal-scroll-lock');document.body.style.top='';window.scrollTo(0,y)});
function popup(html){$('#sheet').innerHTML=html;if(!modal.open){lockModalScroll();modal.showModal()}drawPortraits()}
$('#close').onclick=()=>modal.close();
function drawPortraits(){paint(state)}
function evolutionArt(name,before){return '<div class="evolving">'+face(name).replace('data-face','data-stage="'+before+'" data-face')+face(name)+'</div>'}
function revealDragon(title,previous){
 if(previous!==undefined){popup('<section class="reveal"><div class="kicker">Dragon sanctuary</div><h2>'+title+'</h2>'+evolutionArt(state.dragon,previous)+'<p>'+state.dragon+' · '+stage()+'</p></section>');return}
 popup('<section class="reveal hatch-sequence"><div class="kicker">Dragon sanctuary</div><h2>Something is hatching…</h2><div class="hatch-stage"><canvas class="egg-sprite hatch-full" data-egg="'+state.dragon+'"></canvas><canvas class="egg-sprite hatch-open" data-egg="'+state.dragon+'" data-cracked></canvas>'+face(state.dragon).replace('class="portrait"','class="portrait hatch-dragon"')+'</div><div class="hatch-result"><h2>'+esc(title)+'</h2><p>'+esc(state.dragon)+' · '+stage()+'</p><button class="primary" id="hatch-done">Continue →</button></div></section>');
 $('#hatch-done').onclick=()=>modal.close();
}

function showScene(q,mode='idle',done,context){
 film?.stop();
 const canvas=$('.game .scenery'),r=run();
 if(!isFrost(r.dungeon)){film=playback(canvas,context||shotContext(state,r,q),mode,done,$('.shot-caption'));return}
 let active=true,inner=null;const finish=()=>{if(!active)return;active=false;inner?.stop();done?.()};const valid=()=>active&&canvas.isConnected&&run()?.id===r.id;
 film={stop(){active=false;inner?.stop()},finish};
 createPanoramaPlayback(canvas,r.dungeon,r.introPending?-1:r.step,loadout(state),mode,finish,valid,r.reviewId!==undefined,{cycle:r.set?.index||0,final:r.cleared}).then(p=>{if(!valid()){p?.stop();return}inner=p;if(!p){canvas.style.background='url(assets/'+scenes[r.dungeon]?.file+') center bottom/cover';console.error('Scene asset unavailable',r.dungeon);if(mode==='success')finish()}}).catch(error=>{console.error('Educational scene failed',r.dungeon,error);if(valid()){canvas.style.background='url(assets/'+scenes[r.dungeon]?.file+') center bottom/cover';if(mode==='success')finish()}});
}
function scholarChest(){
 const pending=[...(state.english?.rewards||[]),...(state.maths?.rewards||[])].filter(r=>r.chest&&!r.opened).length||0;
 return pending?'<button class="primary" id="scholar-open">Open Scholar’s chest · '+pending+'</button>':'';
}
addEventListener('pageshow',event=>{if(event.persisted)location.reload()});
document.addEventListener('click',async event=>{
 const link=event.target.closest('a[data-module]');
 if(link&&!event.ctrlKey&&!event.metaKey){
  event.preventDefault();
  tally();
  if(await cloud.flush()||confirm('Cloud save is not ready. Continue with device progress?'))location.assign(link.href);
 }
 if(!event.target.closest('#scholar-open')||page!=='atlas')return;
 if(unlockBackup||!storageOK||cloud.status().conflict||lastSaved!==localStorage.getItem(KEY)){
  notify('Return to your regular profile and check saved progress first.');return;
 }
 const copy=JSON.parse(JSON.stringify(state));
 const item=openScholar(copy,awardLoot);
 if(!item)return;
 const next=JSON.stringify(copy);
 try{localStorage.setItem(KEY,next)}catch{notify('Storage full. Your chest is still waiting.');return}
 state=copy;lastSaved=next;cloud.changed(next);
 render();
 popup('<section class="panel pad"><div class="kicker">Study · Scholar’s chest</div><h2>'+esc(item.name)+'</h2><p>Your reward has been added to Dragonbound.</p></section>');
});
function mapPage(){
 suspendRestrictedRun();
 const r=run(),sel=state.dragon,mapAnchors=[[50,59.5],[28,30.5],[70,31],[17,59],[29,90],[68,90],[83,58]];
 app.innerHTML=scholarChest()+'<div class="kicker tab-caption">Chronosia · World map</div>'+(activeFocus(parentSettings)?'<section class="panel pad realm-focus-notice"><strong>🔒 Realm focus</strong><p>'+esc(focusNotice())+'</p></section>':'')+(!r&&Object.keys(state.pausedExpeditions||{}).length?'<section class="panel pad layers"><strong>Paused expeditions</strong>'+Object.keys(state.pausedExpeditions).map(id=>'<div class="actions"><span>'+esc(dungeons[id]?.title||id)+'</span>'+(allowedRealm(dungeonRealm(id))?button('Resume','dungeon-'+id,'primary'):'<small>🔒 Realm focus</small>')+'</div>').join('')+'</section>':'')+(r?'<section class="panel resume-expedition"><div><small>Expedition in progress</small><b>'+esc(dungeons[r.dungeon]?.title||'Current dungeon')+'</b></div>'+(allowedRealm(dungeonRealm(r.dungeon))?button('Continue expedition →','continue','primary'):'<div><small>Paused by realm focus</small>'+button('Abandon paused expedition','quit','link')+'</div>')+'</section>':'')+
 '<section class="mapframe" aria-label="Seven-realm world map"><div class="mapart"><canvas id="map" aria-label="Illustrated island kingdoms"></canvas>'+
 realms.map(([name,subject],i)=>'<button class="maplabel '+(allowedRealm(REALM_IDS[i])?'available':'sealed')+'" data-realm="'+i+'" aria-pressed="false" aria-label="'+esc(name+' — '+subject)+'" style="left:'+mapAnchors[i][0]+'%;top:'+mapAnchors[i][1]+'%"><span class="realm-diamond">◇</span> '+esc(name)+'</button>').join('')+
 '</div></section><aside class="atlas-sidebar"><div id="realm-selection" class="realm-selection" hidden aria-live="polite"></div>'+
 '<section class="panel atlas-combined" data-nav="pack" style="padding:12px;margin-top:12px;cursor:pointer;overflow:hidden"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><span class="kicker">Expedition party</span><span style="font-size:12px;color:#b99a60;font-weight:700">◆ '+state.bp+' BP</span></div><div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);align-items:center;gap:10px;margin-top:8px"><div style="min-width:0"><b style="font-family:Georgia,serif;font-size:1.25em;overflow-wrap:anywhere">'+esc(state.name)+'</b><div class="meta" style="font-size:10px">Dragonbound · Level '+level()+'</div><div style="height:5px;border-radius:5px;background:#8883;overflow:hidden;margin:7px 0 3px"><div style="height:100%;background:#b99a60;width:'+state.xp%100+'%"></div></div><small style="font-size:11px;opacity:.8">'+state.xp+' XP · '+(100-state.xp%100)+' to next</small><div style="margin:10px 0;border-top:1px solid #8883"></div><b style="font-family:Georgia,serif;font-size:1.15em">'+esc(sel)+'</b><div class="meta" style="font-size:10px">'+stage()+'</div><div style="height:5px;border-radius:5px;background:#8883;overflow:hidden;margin:7px 0 3px"><div style="height:100%;background:#8e9ebc;width:'+Math.min(100,thresholds[stageOf(state.rpg.dragons[sel]||0)+1]?100*((state.rpg.dragons[sel]||0)-thresholds[stageOf(state.rpg.dragons[sel]||0)])/Math.max(1,thresholds[stageOf(state.rpg.dragons[sel]||0)+1]-thresholds[stageOf(state.rpg.dragons[sel]||0)]):100)+'%"></div></div><small style="font-size:11px;opacity:.8">'+(state.rpg.dragons[sel]||0)+' dragon XP</small></div><div style="border-radius:10px;background:radial-gradient(ellipse at 50% 70%,#b99a6022,transparent 72%);align-self:stretch;display:flex;align-items:center;justify-content:center"><canvas class="party-preview atlas-portrait" style="width:100%;height:auto;aspect-ratio:16/15;display:block;transform:scaleX(-1)" aria-label="Equipped wizard and dragon"></canvas></div></div></section></aside>';
 if(canPractice()){
  $('.atlas-sidebar').insertAdjacentHTML('beforeend',button(
   '<span><small>Developer mode</small>Dev BP Encounter</span><span aria-hidden="true">→</span>',
   'bp-practice','bp-launch'));
 }
 const mapCanvas=$('#map');
 // Normalized island footprints, traced against the 1536 × 1024 atlas.
 const footprints=[
 [[34,46],[37,35],[46,27],[58,32],[65,43],[66,53],[59,58],[43,59],[34,53]],
 [[11,20],[17,12],[24,7],[29,2],[36,9],[43,16],[45,24],[39,29],[25,31],[13,26]],
 [[52,22],[58,10],[67,3],[74,5],[83,15],[87,24],[82,29],[69,32],[55,28]],
 [[1,49],[4,36],[11,28],[19,28],[27,36],[32,48],[32,54],[25,59],[8,58]],
 [[10,78],[17,68],[23,61],[33,60],[41,68],[47,79],[44,86],[35,90],[21,89],[11,83]],
 [[50,78],[56,68],[64,60],[74,59],[86,60],[87,69],[84,80],[77,87],[63,89],[52,85]],
 [[68,47],[74,37],[82,30],[92,29],[98,39],[99,50],[93,56],[81,58],[70,54]]
 ];
 const inside=(x,y,p)=>{let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit}return hit};
 mapCanvas.addEventListener('click',e=>{const rect=mapCanvas.getBoundingClientRect();if(!rect.width||!rect.height)return;const x=100*(e.clientX-rect.left)/rect.width,y=100*(e.clientY-rect.top)/rect.height;const i=footprints.findIndex(p=>inside(x,y,p));if(i>=0)mapCanvas.parentElement.querySelector('.maplabel[data-realm="'+i+'"]')?.click()});
 const mapImage=new Image();mapImage.onload=()=>{if(!mapCanvas.isConnected)return;mapCanvas.width=mapImage.naturalWidth;mapCanvas.height=mapImage.naturalHeight;mapCanvas.getContext('2d').drawImage(mapImage,0,0);mapCanvas.style.imageRendering='auto';mapCanvas.parentElement.style.aspectRatio='3 / 2';mapCanvas.parentElement.querySelectorAll('.maplabel').forEach((el,i)=>{el.style.left=mapAnchors[i][0]+'%';el.style.top=mapAnchors[i][1]+'%';});};mapImage.onerror=()=>{if(mapCanvas.isConnected)atlas(mapCanvas)};mapImage.src=new URL('./assets/realm-atlas.webp?v=a6d8e992',import.meta.url).href;
}
// Keep the developer picker and its session separate from paid encounters.
let practiceChoice={realm:'Stormreach',stage:null,quest:false,party:'preview'};
function practicePage(){
 if(combatLocked()){go('atlas');notify(schoolLockMessage);return}
 if(!canPractice()){go('atlas');return}
 if(page==='bp-practice'){
  showPracticeMenu(app,practiceChoice,choice=>{
   if(!canPractice()||page!=='bp-practice')return;
   if(!allowedRealm(choice.realm.toLowerCase())){notify(focusNotice());return;}
   practiceChoice=choice;
   go('bp-playtest');
  });
  return;
 }
 const session=createPracticeBridge(practiceChoice,loadout(state),
  ()=>canPractice()&&allowedRealm(practiceChoice.realm.toLowerCase())&&!combatLocked()&&page==='bp-playtest'&&window.bpPractice===session,
  ()=>go('bp-practice'));
 if(!session){go('bp-practice');return}
 window.bpPractice=session;
 const realm=practiceChoice.realm;
 const url=new URL('../phaser-demo/walking.html',import.meta.url);
 url.search=new URLSearchParams({game:1,practice:1,[realm.toLowerCase()]:1,
  v:new URL(import.meta.url).searchParams.get('v')||'practice1'});
 app.innerHTML='<div class="game bp-rehearsal"><div class="playbar">'+
  button('← Stages','bp-practice','link')+'<span>Dev BP Encounter</span>'+
  button('Restart','bp-restart','link')+'</div><iframe allow="fullscreen"></iframe></div>';
 const frame=app.querySelector('iframe');
 frame.title=realm+' BP practice';
 frame.src=url;
}
let encounterTicket=null;
function battlePointPage(){
 if(combatLocked()){go('atlas');notify(schoolLockMessage);return}
 const elder=page==='elder-bp',crystal=page==='crystal-bp',dune=page==='dune-bp',ember=page==='ember-bp',voidlands=page==='void-bp',name=voidlands?'Voidlands':ember?'Emberfall':dune?'Dunewatch':crystal?'Crystaldeep':elder?'Elderwood':'Frostveil';
 if(run()){go('realm');return;}
 encounterTicket=null;
 app.innerHTML='<div class="game frost-panorama"><div class="playbar">'+button('← '+name,'leave-bp','link')+'<span>'+'Battle Point encounter'+'</span></div><iframe title="'+name+' Battle Point encounter'+'" src="../phaser-demo/walking.html?game=1&'+(voidlands?'voidlands=1&':ember?'emberfall=1&':dune?'dunewatch=1&':crystal?'crystaldeep=1&':elder?'elderwood=1&':'')+'v=bp-hud2" allow="fullscreen" style="display:block;width:100vw;max-width:none;margin-left:calc((100% - 100vw)/2);height:calc(100dvh - 112px);border:0;border-radius:0"></iframe></div>';
 const back=app.querySelector('[data-act=leave-bp]');back.onclick=e=>{e.stopPropagation();if(encounterTicket&&!confirm(leaveMessage()))return;endTrialRecord('Abandoned');encounterTicket=null;go(voidlands?'voidlands':ember?'emberfall':dune?'dunewatch':crystal?'crystaldeep':elder?'elderwood':'realm');};
}
const combatKeys=realm=>({'bp':frostKeys,'elder-bp':elderKeys,'crystal-bp':crystalKeys,'dune-bp':duneKeys,'void-bp':voidKeys,'ember-bp':emberKeys,'storm-bp':[WINDHAVEN,SKYFORGE,CLOUDSPIRE,STORMHEART]})[realm]||[];
const combatDiscount=realm=>{const keys=combatKeys(realm);return keys.length===4&&keys.every(k=>state.history.some(h=>h.dungeon===k));};
const combatFee=realm=>developerMode&&devAllowed()?0:combatDiscount(realm)?100:150;
const combatPriceText=realm=>(combatLocked()?'<span class="school-combat-locked">🔒 Combat trials locked until 3:30 pm Melbourne time · maths remains available.</span>':'')+combatFee(realm)+' BP per entry · win a special reward chest'+(combatDiscount(realm)?' · Education discount earned':combatFee(realm)?'<br><small>Complete all four educational dungeons in this realm to reduce entry to 100 BP.</small>':' · Developer entry');
const trials=['bp','storm-bp','elder-bp','crystal-bp','dune-bp','ember-bp','void-bp'];
const trialFor=id=>trials.find(t=>combatKeys(t).includes(id));
let selectedPass=null;
function offerTrial(trial,pass=null){
 if(!allowedRealm(pageRealm(trial))){notify(focusNotice());return;}
 if(combatLocked()){popup('<h2>🔒 Combat locked for school hours</h2><p>'+schoolLockMessage+'</p><p>Your saved battle opportunities and BP remain available after school.</p>');return}
 if(run()||encounterTicket)return;
 const single=!!pass;
 popup('<section class="layers"><h2>'+(single?esc(dungeons[pass.dungeon].title):'Combat trial')+'</h2><p>'+
  (single?'One free battle in this dungeon. Win a chest or earn 5 BP if defeated.':('Cost '+combatFee(trial)+' BP · Ready?'))+
  '</p><button class="primary" id="trial-start">'+(single?'Play now':'Yes')+'</button><button id="trial-later">'+(single?'Save for later':'Cancel')+'</button>'+
  (single?'<small>Saved battles appear on the matching dungeon card.</small>':'')+'</section>');
 $('#trial-later').onclick=()=>modal.close();
 $('#trial-start').onclick=()=>{
  selectedPass=pass;
  modal.close();
  go(trial);
 };
}
function savedBattles(trial){
 for(const id of combatKeys(trial)){
  const passes=state.history.filter(h=>h.dungeon===id&&h.battleReady===true);
  if(!passes.length)continue;
  const card=Array.from(app.querySelectorAll('.realmstop')).find(el=>el.querySelector('[data-act="dungeon-'+id+'"]'));
  const pad=card?.querySelector('.pad');
  if(!pad)continue;
  const btn=document.createElement('button');
  btn.type='button';btn.className='saved-battle-pass';
  btn.innerHTML='<span class="saved-battle-icon" aria-hidden="true"></span><span class="saved-battle-copy"><strong>Saved battle</strong><small>'+passes.length+' free '+(passes.length===1?'attempt':'attempts')+' · Win a chest</small></span><span aria-hidden="true" class="saved-battle-arrow">›</span>';
  btn.setAttribute('aria-label','Play saved battle: '+dungeons[id].title+', '+passes.length+' free '+(passes.length===1?'attempt':'attempts'));
  btn.disabled=!!run()||combatLocked();
  if(combatLocked())btn.title='Combat unlocks at 3:30 pm Melbourne time';
  btn.onclick=()=>offerTrial(trial,passes[0]);
  pad.append(btn);
 }
}
const leaveMessage=()=>encounterTicket.single?'Leave battle? Your free attempt will be used.':'Leave encounter? Your entry fee will not be refunded.';
window.frostveilEncounter=window.stormreachPreview={
 info(){
  if(!trials.includes(page)||combatLocked())return null;
  if(!allowedRealm(pageRealm(page)))return null;
  return {bp:state.bp,quest:false,freeEntry:developerMode&&devAllowed(),entryFee:selectedPass?0:combatFee(page),
   singleRoom:selectedPass?combatKeys(page).indexOf(selectedPass.dungeon):null,loadout:loadout(state)};
 },
 enter(){
  const pass=selectedPass,fee=pass?0:combatFee(page);
  if(!trials.includes(page)||combatLocked()||encounterTicket||run()||state.bp<fee||!storageOK)return null;
  if(!allowedRealm(pageRealm(page)))return null;
  if(pass){
   if(!pass.battleReady||!state.history.includes(pass)||trialFor(pass.dungeon)!==page)return null;
   delete pass.battleReady;
  }
  state.bp-=fee;
  save();
  if(!storageOK||(!unlockBackup&&lastSaved!==JSON.stringify(state))){
   state.bp+=fee;
   if(pass)pass.battleReady=true;
   return null;
  }
  const activityId='bp-'+Date.now()+'-'+Math.random().toString(36).slice(2);
  encounterTicket={fee,single:!!pass,activityId};
  activity().push({id:activityId,type:'bp',realm:page,dungeon:pass?.dungeon||null,started:new Date().toISOString(),seconds:0,outcome:'In progress / interrupted',developer:developerMode&&devAllowed()});save();
  return state.bp;
 },
 timing(seconds){if(!encounterTicket||!Number.isFinite(seconds))return;const row=activity().find(x=>x.id===encounterTicket.activityId);if(row){row.seconds=Math.max(row.seconds,Math.floor(seconds));save();}},
 returnToAtlas(){if(trials.includes(page)&&!encounterTicket)go('atlas')},
 finish(success,cleared=0,defeated=false){
  if(!trials.includes(page)||!encounterTicket)return null;
  if(!allowedRealm(pageRealm(page))||combatLocked()){refreshSchoolCombat();return null;}
  const {single,fee,activityId}=encounterTicket;
  endTrialRecord(success?'Victory':defeated?'Defeat':'Abandoned');encounterTicket=null;
  const recovered=single?(defeated&&!success?5:0):!success&&fee?10*Math.max(0,Math.min(3,Math.floor(Number(cleared)||0))):0;
  state.bp+=recovered;
  const item=success?awardLoot(state,state.history.length+1,Math.random,{source:single?'bp-single':'bp-full',realm:page,realmKeys:combatKeys(page),dungeon:single?selectedPass?.dungeon:null,activityId}):null;
  save();
  return {bp:state.bp,item,recovered};
 }
};
// School-hours changes are enforced even when a trial was opened before 9 am.
// Any interrupted paid trial is refunded, and a saved free battle is returned.
let lastSchoolLock=combatLocked(),lastFocus=JSON.stringify(activeFocus(parentSettings));
function refreshSchoolCombat(force=false){
 const lockedNow=combatLocked(),focus=JSON.stringify(activeFocus(parentSettings)),restricted=!allowedRealm(pageRealm(page));
 const suspended=suspendRestrictedRun();
 if(restricted||lockedNow&&(trials.includes(page)||page==='bp-playtest'||page==='bp-practice')){
  if(modal.open)modal.close();
  let refunded=false;
  if(encounterTicket){
   const ticket=encounterTicket;
   state.bp+=ticket.fee;
   if(ticket.single&&selectedPass)selectedPass.battleReady=true;
   const row=activity().find(x=>x.id===ticket.activityId);
   if(row){row.outcome=restricted?'Stopped by realm focus · entry refunded':'Stopped for school hours · entry refunded';row.ended=new Date().toISOString();}
   encounterTicket=null;
   save();
   refunded=true;
  }
  go('atlas');
  notify(restricted?focusNotice()+(refunded?' Your BP or free attempt was returned.':' Your expedition progress is saved.'):'School hours started. Combat paused'+(refunded?' and your BP or free attempt was returned':'')+'. Maths dungeons are available.');
 }else if((suspended||force===true||focus!==lastFocus||lockedNow!==lastSchoolLock)&&
  ['atlas','realm','frostveil','elderwood','crystaldeep','dunewatch','emberfall','voidlands','stormreach','parent'].includes(page)){
  render();
 }
 lastSchoolLock=lockedNow;lastFocus=focus;
}
setInterval(refreshSchoolCombat,10000);
window.addEventListener('focus',refreshSchoolCombat);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshSchoolCombat()});
function emberfallPage(){
 const keys=emberKeys,trial='ember-bp',number='II',cover='emberfall-heart-of-the-volcano',positions=[65,75,48,86];
 const [name,subject]=realms[1];
 const fee=combatFee(trial),short=state.bp<fee;
 const r=run();
 const cards=keys.map((id,i)=>{
  const d=dungeons[id],file="emberfall-"+id,active=r?.dungeon===id,open=unlocked(state,id),history=state.history.filter(h=>h.dungeon===id);
  const status=active?'In progress':history.length?ranks[Math.max(0,...history.map(h=>ranks.indexOf(h.mastery)))]+' mastery':open?'Unexplored':'Sealed';
  return '<article class="panel realmstop"><div class="realmthumb"><img src="assets/'+file+'.webp" alt="'+d.title+'" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:'+('50% '+positions[i]+'%')+'"></div><div class="pad"><div class="kicker">'+status+'</div><h2>'+d.title+'</h2><p>'+d.focus+'</p>'+(!open?'<p class="meta">Requires '+dungeons[d.requires[0]].title+'</p>':'')+'<button class="primary" data-act="dungeon-'+id+'" '+(!open||r&&!active?'disabled':'')+'>'+((active||state.pausedExpeditions?.[id])?'Resume expedition →':!open?'Locked':r?'Expedition in progress':'Enter dungeon →')+'</button></div></article>';
 }).join('<div class="trailconnector">◆</div>');
 app.innerHTML=button('← Atlas','pause','link')+heading('Realm '+number+' · '+subject,name,keys.filter(id=>state.history.some(h=>h.dungeon===id)).length+' / 4 dungeons explored')+'<div class="realmtrail">'+cards+'<div class="trailconnector">◆</div><article class="panel" style="overflow:hidden"><div style="min-height:116px;padding:18px;background:linear-gradient(90deg,#142a3bef,#142a3b55),url(assets/'+cover+'.webp) center '+positions[3]+'%/cover;color:#fff5d9"><div class="kicker" style="color:#eed6a0">✦ Battle Point Encounter</div><h2 style="font-size:1.2rem;color:#fffaf0;margin:8px 0">'+name+' combat trial</h2><span style="font-size:.72rem;color:#eed6a0">Four-stage combat challenge</span></div><div class="pad"><p>'+combatPriceText(trial)+'</p><button id="realm-trial" class="primary" style="width:100%;background:'+(short?'#a33b3b':'#945329')+';color:white" '+(short||run()||combatLocked()?'disabled':'')+'>'+(combatLocked()?'🔒 School-hours lock':short?'Need '+fee+' BP':'Enter combat trial →')+'</button></div></article></div>';
 $('#realm-trial').onclick=()=>offerTrial(trial);
 savedBattles(trial);
}
function dunewatchPage(){
 const fee=combatFee('dune-bp'),short=state.bp<fee;
 const r=run();
 const cards=duneKeys.map((id,i)=>{
  const d=dungeons[id],file=duneFiles[i],active=r?.dungeon===id,open=unlocked(state,id),history=state.history.filter(h=>h.dungeon===id);
  const status=active?'In progress':history.length?ranks[Math.max(0,...history.map(h=>ranks.indexOf(h.mastery)))]+' mastery':open?'Unexplored':'Sealed';
  return '<article class="panel realmstop"><div class="realmthumb"><img src="assets/dunewatch-'+file+'.webp" alt="'+d.title+'" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:'+(file==='sanctum'?'80% center':file==='observatory'?'50% 25%':'50% center')+'"></div><div class="pad"><div class="kicker">'+status+'</div><h2>'+d.title+'</h2><p>'+d.focus+'</p>'+(!open?'<p class="meta">Requires '+dungeons[d.requires[0]].title+'</p>':'')+'<button class="primary" data-act="dungeon-'+id+'" '+(!open||r&&!active?'disabled':'')+'>'+((active||state.pausedExpeditions?.[id])?'Resume expedition →':!open?'Locked':r?'Expedition in progress':'Enter dungeon →')+'</button></div></article>';
 }).join('<div class="trailconnector">◆</div>');
 app.innerHTML=button('← Atlas','pause','link')+heading('Realm I · Probability & Statistics','Dunewatch',duneKeys.filter(id=>state.history.some(h=>h.dungeon===id)).length+' / 4 dungeons explored')+'<div class="realmtrail">'+cards+'<div class="trailconnector">◆</div><article class="panel" style="overflow:hidden"><div style="min-height:116px;padding:18px;background:linear-gradient(90deg,#142a3bef,#142a3b55),url(assets/dunewatch-sanctum.webp) center 48%/cover;color:#fff5d9"><div class="kicker" style="color:#eed6a0">✦ Battle Point Encounter</div><h2 style="font-size:1.2rem;color:#fffaf0;margin:8px 0">Dunewatch combat trial</h2><span style="font-size:.72rem;color:#eed6a0">Four-stage combat challenge</span></div><div class="pad"><p>'+combatPriceText('dune-bp')+'</p><button id="dune-trial" class="primary" style="width:100%;background:'+(short?'#a33b3b':'#806035')+';color:white" '+(short||run()||combatLocked()?'disabled':'')+'>'+(combatLocked()?'🔒 School-hours lock':short?'Need '+fee+' BP':'Enter combat trial →')+'</button></div></article></div>';
 $('#dune-trial').onclick=()=>offerTrial('dune-bp');
 savedBattles('dune-bp');
}
function realmPage(){
 const [realm,number,keys,trial,cover]=({
  elderwood:[3,'IV',elderKeys,'elder-bp',elderFiles[3]],
  crystaldeep:[4,'V',crystalKeys,'crystal-bp','crystaldeep-obsidian-abyss.webp'],
  voidlands:[6,'VII',voidKeys,'void-bp','voidlands-bg-4.webp']
 })[page]||[2,'III',frostKeys,'bp','citadel-panorama.webp'];
 const [name,subject]=realms[realm],fee=combatFee(trial);
 const r=run();
 const card=(kind)=>{const d=dungeons[kind],open=unlocked(state,kind),history=state.history.filter(h=>h.dungeon===kind),active=r?.dungeon===kind,best=history.reduce((n,h)=>Math.max(n,ranks.indexOf(h.mastery||'Bronze')),0);
 return '<article class="panel realmstop '+(!open?'sealed':'')+'"><div class="realmthumb"><canvas class="scenery" data-preview="'+d.art+'" data-dungeon="'+kind+'" aria-label="'+d.title+'"></canvas></div><div class="pad"><div class="kicker">'+(active?'In progress':history.length?ranks[best]+' mastery':open?'Unexplored':'Sealed')+'</div><h2>'+d.title+'</h2><p>'+d.focus+'</p><p class="meta">'+(open?(history.length?'Completed '+history.length+' times':''):'Requires '+d.requires.filter(k=>!state.history.some(h=>h.dungeon===k)).map(k=>dungeons[k].title).join(', '))+'</p><button class="primary" data-act="dungeon-'+kind+'" '+(!open||(r&&!active)?'disabled':'')+'>'+((active||state.pausedExpeditions?.[kind])?'Resume expedition →':!open?'Locked':r?'Expedition in progress':'Enter dungeon →')+'</button></div></article>';};
 app.innerHTML=button('← Atlas','pause','link')+heading('Realm '+number+' · '+subject,name,keys.filter(k=>state.history.some(h=>h.dungeon===k)).length+' / 4 dungeons explored')+'<div class="realmtrail">'+keys.map(card).join('<div class="trailconnector">◆</div>')+'<div class="trailconnector">◆</div><article class="panel" style="overflow:hidden;border:1px solid #b5a071;background:#fffaf0;box-shadow:0 3px 12px #78602f16"><div style="position:relative;min-height:116px;padding:18px;background:linear-gradient(90deg,#142a3bef,#142a3b55),url(assets/'+cover+') center 48%/cover;color:#fff5d9"><div class="kicker" style="color:#eed6a0">✦ Battle Point Encounter</div><h2 style="font-size:1.2rem;color:#fffaf0;margin:8px 0"> ' +name+' combat trial</h2><span style="font-size:.72rem;letter-spacing:.12em;text-transform:uppercase;color:#eed6a0">Four-stage combat challenge</span></div><div style="padding:16px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;align-items:center;gap:12px"><div aria-hidden="true" style="flex:none;width:64px;height:64px;background:url(assets/reward-atlas.webp) 40% center/600% 100% no-repeat"></div><p style="margin:0">'+combatPriceText(trial)+'</p></div><button id="bp-enter" style="width:100%;background:'+((state.bp<fee)?'#a33b3b':'#405f56')+';color:#fffaf0" class="primary" '+(r||state.bp<fee||combatLocked()?'disabled':'')+'>'+(combatLocked()?'🔒 School-hours lock':(state.bp<fee)?'Need '+fee+' BP':'Enter combat trial →')+'</button></div></article></div>';
 $('#bp-enter').onclick=()=>offerTrial(trial);
 savedBattles(trial);
 document.querySelectorAll('[data-preview]').forEach(canvas=>{const scene=scenes[canvas.dataset.dungeon];if(!scene)return;const im=new Image();im.onload=()=>{if(!canvas.isConnected)return;canvas.width=512;canvas.height=isVoid(canvas.dataset.dungeon)?Math.round(512*im.naturalHeight/im.naturalWidth):280;const c=canvas.getContext('2d');c.drawImage(im,0,0,canvas.width,canvas.height)};im.src=new URL('./assets/'+scene.file,import.meta.url).href;});
}
function stormBattlePage(){
 if(combatLocked()){go('atlas');notify(schoolLockMessage);return}
 if(run()){go('stormreach');return;}
 encounterTicket=null;
 app.innerHTML='<div class="game frost-panorama"><div class="playbar">'+button('← Stormreach','storm-back','link')+'<span>Battle Point encounter</span></div><iframe title="Stormreach Battle Point encounter" src="../phaser-demo/walking.html?game=1&stormreach=1&v=bp-hud2" allow="fullscreen" style="display:block;width:100vw;max-width:none;margin-left:calc((100% - 100vw)/2);height:calc(100dvh - 112px);border:0;border-radius:0"></iframe></div>';
 app.querySelector('[data-act=storm-back]').onclick=e=>{e.stopPropagation();if(encounterTicket&&!confirm(leaveMessage()))return;endTrialRecord('Abandoned');encounterTicket=null;go('stormreach');};
}
let stormDungeon=0;
function stormreachPage(){
 const fee=combatFee('storm-bp');
 const names=['Windhaven Village','Skyforge','Cloudspire Observatory','Stormheart Citadel'],focus=['Understanding fractions','Equivalent fractions & arithmetic','Decimals & percentages','Advanced fraction reasoning'],files=['windhaven','skyforge','cloudspire','stormheart'],counts=[7,6,5,5];let progress={};try{progress=JSON.parse(localStorage.getItem('dragonbound.stormreach.demo.v1'))?.progress||{}}catch{}
 const complete=i=>i===0?state.history.some(h=>h.dungeon===WINDHAVEN):Array.from({length:counts[i]+1},(_,j)=>progress[i+':'+j]?.done).every(Boolean);
 const cards=names.map((name,i)=>{if(i<4){const key=[WINDHAVEN,SKYFORGE,CLOUDSPIRE,STORMHEART][i],r=run(),active=r?.dungeon===key,open=unlocked(state,key),history=state.history.filter(h=>h.dungeon===key),best=history.reduce((n,h)=>Math.max(n,ranks.indexOf(h.mastery||'Bronze')),0);return '<article class="panel realmstop '+(!open?'sealed':'')+'"><div class="realmthumb" style="background:url(assets/'+(['stormreach-skywalk.webp','stormreach-observatory.webp','stormreach-tower.webp','stormreach-sky-docks.webp'][i])+') center/cover"></div><div class="pad"><div class="kicker">'+(active?'In progress':history.length?ranks[best]+' mastery':open?'Unexplored':'Sealed')+'</div><h2>'+name+'</h2><p>'+focus[i]+'</p><p class="meta">'+(open?(history.length?'Completed '+history.length+' times':''):'Requires '+dungeons[dungeons[key].requires[0]].title)+'</p><button class="primary" data-act="dungeon-'+key+'" '+(!open||r&&!active?'disabled':'')+'>'+((active||state.pausedExpeditions?.[key])?'Resume expedition →':!open?'Locked':r?'Expedition in progress':'Enter dungeon →')+'</button></div></article>'}let started=Object.keys(progress).some(k=>k.startsWith(i+':'));return '<article class="panel realmstop"><div class="realmthumb" style="background:url(assets/'+files[i]+'-panorama.webp) center/cover"></div><div class="pad"><div class="kicker">'+(complete(i)?'Mastered':started?'In progress':'Unexplored')+'</div><h2>'+name+'</h2><p>'+focus[i]+'</p><p class="meta">'+(complete(i)?'Dungeon mastered':started?'Skills mastered '+Array.from({length:counts[i]},(_,j)=>progress[i+':'+j]?.done).filter(Boolean).length+' / '+counts[i]:'')+'</p><button class="primary" data-act="storm-education-'+i+'" '+(run()?'disabled':'')+'>'+(started&&!complete(i)?'Resume expedition →':'Enter dungeon →')+'</button></div></article>'}).join('<div class="trailconnector">◆</div>');
 app.innerHTML=button('← Atlas','pause','link')+
 heading('Realm VI · '+realms[5][1],'Stormreach',names.filter((_,i)=>complete(i)).length+' / 4 dungeons explored')+
 '<div class="realmtrail">'+cards+'<div class="trailconnector">◆</div><article class="panel" style="overflow:hidden;border:1px solid #b5a071;background:var(--panel);box-shadow:0 3px 12px #78602f16">'+
 '<div style="position:relative;min-height:116px;padding:18px;background:linear-gradient(90deg,#142a3bef,#142a3b55),url(assets/stormreach-sky-docks.webp) center 48%/cover,url(assets/windhaven-panorama.webp) center 48%/cover;color:#fff5d9"><div class="kicker" style="color:#eed6a0">✦ Battle Point Encounter</div><h2 style="font-size:1.2rem;color:#fffaf0;margin:8px 0">Stormreach combat trial</h2><span style="font-size:.72rem;letter-spacing:.12em;text-transform:uppercase;color:#eed6a0">Four-stage combat challenge</span></div>'+
 '<div style="padding:16px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;align-items:center;gap:12px"><div aria-hidden="true" style="flex:none;width:64px;height:64px;background:url(assets/reward-atlas.webp) 40% center/600% 100% no-repeat"></div><p style="margin:0">'+combatPriceText('storm-bp')+'</p></div><button style="width:100%;background:'+((state.bp<fee)?'#a33b3b':'#405f56')+';color:#fffaf0" class="primary" data-act="storm-preview" '+(run()||state.bp<fee||combatLocked()?'disabled':'')+'>'+(combatLocked()?'🔒 School-hours lock':(state.bp<fee)?'Need '+fee+' BP':'Enter combat trial →')+'</button></div></article></div>';
 savedBattles('storm-bp');
}
function journal(){
 const r=run(),groups={Voidlands:voidKeys,Emberfall:emberKeys,Dunewatch:duneKeys,Frostveil:frostKeys,Elderwood:elderKeys,Crystaldeep:crystalKeys,Stormreach:[WINDHAVEN,SKYFORGE,CLOUDSPIRE,STORMHEART]};
 const entry=(title,body)=>'<details class="chronicle-entry"><summary>'+esc(title)+'</summary><div class="chronicle-body">'+body+'</div></details>';
 const paragraph=t=>'<p>'+esc(t)+'</p>';
 const realmsBody=Object.entries(realmLore).map(([name,lore])=>{
  const keys=groups[name]||[],done=keys.filter(k=>state.history.some(h=>h.dungeon===k)),visited=done.length>0||keys.includes(r?.dungeon);
  return entry(name+(keys.length?' · '+done.length+' / '+keys.length+' restored':''),paragraph(lore)+(visited?'<div class="chronicle-dungeons">'+keys.filter(k=>done.includes(k)||r?.dungeon===k).map(k=>'<div><b>'+esc(dungeons[k]?.title||k)+'</b>'+paragraph(dungeonIntroductions[k]||'')+'<small>'+(done.includes(k)?'Restoration recorded':'Expedition in progress')+'</small></div>').join('')+'</div>':''));
 }).join('');
 const guardians=paragraph(campaign.protection)+Object.entries(guardianLore).map(([realm,g])=>entry(g.name+' · '+realm,paragraph(g.story))).join('');
 return '<section class="chronicle-intro"><div class="kicker">Chronosia chronicles</div><h2>The Great Fracture</h2>'+paragraph(campaign.goldenAge)+paragraph(campaign.fracture)+button('Replay opening cinematic','replay-fracture','primary')+'</section>'+
 entry('The Last Dragonbound',paragraph(campaign.dragonbound)+paragraph(campaign.restoration))+
 entry('The Seven Realms',realmsBody)+entry('The Ancient Guardians',guardians)+
 entry('Dragon Lore',paragraph('Dragons naturally channel mathematical magic. As the bond between wizard and dragon strengthens, the dragon evolves and its magical power grows.'))+
 entry('The Ancient Trials',paragraph(campaign.mastery)+paragraph('The trials are not yet available.'))+
 entry('Expedition notes',r?.clues.length?'<ol>'+r.clues.map(c=>'<li>'+esc(c)+'</li>').join('')+'</ol>':paragraph('Discovered clues appear here.'));
}
let pendingDeparture=null;
function pack(){app.innerHTML=(pendingDeparture&&!run()?'<button class="primary departure-return" data-act="return-departure">Return to '+esc(dungeons[pendingDeparture].title)+' →</button>':'')+'<div class="layers character-layout">'+camp(state,developerMode&&devAllowed())+'</div>'}
function profile(){app.innerHTML=heading('Player Profile','Settings','Progress saves locally and can sync to your Google account.')+'<section class="panel pad layers"><label class="field">Dragonbound name<input id="name" maxlength="32" value="'+esc(state.name)+'"></label><p>Level '+level()+' · '+state.xp+' XP · '+stage()+'</p><div class="actions">'+(devAllowed()?button(developerMode?'Disable developer mode':'Enable developer mode','dev-toggle'):'')+(canPractice()?button('Dev BP Encounter','bp-practice','primary')+'<a class="primary" href="./editor.html" target="_blank" rel="noopener">BP level editor ↗</a>':'')+(devAllowed()?button(unlockBackup?'Turn off unlock-all sandbox':'Unlock all items and dungeons (sandbox)','dev-unlock'): '')+button('Save name','name','primary')+button('Export save','export')+'<label class="field">Import save<input type="file" id="import" accept=".json,application/json"></label></div></section><section class="panel pad layers appearance-settings"><h2>Settings</h2><label class="field">Appearance<select id="appearance"><option value="system">Follow device (automatic)</option><option value="light">Light</option><option value="dark">Dark</option></select></label><p class="meta">Automatic follows your device’s light and dark appearance.</p><label class="field">Interface style<select id="ui-style"><option value="storybook">Storybook (bright RPG)</option><option value="classic">Classic</option></select></label><p class="meta">Storybook decorates the light theme. Dark appearance stays unchanged.</p></section>';
 const unlocks=equipmentUnlocks(state),independentlyAdvanced=advancedMastery(state);
 app.querySelector('.appearance-settings').insertAdjacentHTML('beforebegin',
  '<section class="panel pad layers gear-milestones"><div><h2>Equipment milestones</h2><p class="sm">Harder independent maths improves chest quality. Easy replays give mostly BP and XP.</p></div>'+
  '<p><strong>Epic equipment:</strong> '+(unlocks.epic?'Unlocked':unlocks.distinct+' / 6 different educational dungeons completed')+'</p>'+
  '<p><strong>Legendary equipment:</strong> '+(unlocks.legendary?'Unlocked':Math.min(unlocks.distinct,12)+' / 12 different dungeons · '+(independentlyAdvanced?'Advanced maths mastered':'Master an independent level 4–5 maths set'))+'</p></section>');
 const accountPanel=Object.assign(document.createElement('section'),{className:'panel pad layers cloud-settings'});
 app.querySelector('.gear-milestones').before(accountPanel);
 cloud.mount(accountPanel);
  window.mountGameStorage?.(app.appendChild(Object.assign(document.createElement('section'),{className:'panel pad layers storage-settings'})));
 const appearance=$('#appearance');appearance.value=window.dragonboundAppearance?.get()||'system';appearance.onchange=()=>window.dragonboundAppearance?.set(appearance.value);
 const uiStyle=$('#ui-style');uiStyle.value=window.dragonboundUI?.get()||'storybook';uiStyle.onchange=()=>window.dragonboundUI?.set(uiStyle.value);
 $('#import').onchange=async e=>{if(unlockBackup){notify('Turn off unlock-all before importing');return}try{let file=e.target.files[0];if(!file)return;let candidate=validate(JSON.parse(await file.text()));popup('<h2>Restore this profile?</h2><p>'+esc(candidate.name)+' · '+candidate.xp+' XP. This replaces the profile on this browser.</p>'+button('Restore profile','restore','primary'));$('#sheet [data-act=restore]').onclick=e=>{e.stopPropagation();state=candidate;storageOK=true;loadIssue='';save();modal.close();go('profile');notify('Profile restored')}}catch(err){notify(err.message)}}}
function download(name,obj){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function learningReport(){
 const groups=[['Time and calendar',[0,1,2,3,4,5,8,16,17,18,19]],['Measurement and geometry',[6,7,9,10,11,15]],['Number and reasoning',[12,13,14,20]],['Fractions',[21,22,23,24,25,26,27,28,29,30,31,32,33,34,35]]];
 const rows=skills.map((skill,i)=>{const v=state.skills[i]||record();return {id:i,skill,estimate:rank(v),attempted:v.attempted,first:v.first,independent:v.independent,hints:v.hints,incorrect:v.incorrect,difficulty:v.difficulty||1,contexts:v.contexts||[],errors:v.errors||{},last:v.last||null,independentRate:v.attempted?Math.round(100*v.independent/v.attempted):null}});
 return {generated:new Date().toISOString(),scope:'Informal in-game evidence; not a curriculum year-level assessment',rows,groups:groups.map(([name,ids])=>({name,ids})),recommended:priorities(state).slice(0,5).map(i=>skills[i]),assessments:state.assessments||[],encounters:state.encounters||[],history:state.history,battles:state.battles||[],seconds:state.seconds,activity:activity(),parentPriorities:state.priority.map(i=>skills[i])};
}
function combatReport(){
 const battles=state.battles||[],attempts=(state.assessments||[]).filter(a=>a.type==='spell');
 if(!battles.length&&!attempts.length)return '';
 const wins=battles.filter(b=>b.won).length;
 return '<section class="panel pad"><h3>Boss battles</h3><p>'+wins+' victories · '+(battles.length-wins)+' defeats · '+battles.reduce((n,b)=>n+b.perfectSpells,0)+' critical spells</p>'+
 '<p>'+attempts.filter(a=>a.independent).length+' independent runes / '+attempts.length+' submissions · '+attempts.filter(a=>a.hint).length+' hints · '+attempts.filter(a=>a.timedOut).length+' expired timers</p></section>';
}
function evidencePanel(){
 const report=learningReport(),rows=report.rows,assessed=rows.filter(v=>v.attempted),total=assessed.reduce((n,v)=>n+v.attempted,0),ind=assessed.reduce((n,v)=>n+v.independent,0);
 const card=(label,value)=>'<div class="panel pad"><div class="kicker">'+label+'</div><h3>'+value+'</h3></div>';
 return '<section class="panel pad"><h3>Learning overview</h3><div class="tilegrid">'+card('Skills assessed',assessed.length+' / '+rows.length)+card('Independent accuracy',total?Math.round(ind/total*100)+'%':'No evidence')+card('Independent solutions',ind)+'</div><p class="sm">Independent means correct on the first attempt without hints or demonstrations. Counts are historical, not a standardised test.</p></section>'+report.groups.map(g=>'<section class="panel pad"><h3>'+g.name+'</h3>'+g.ids.map(i=>{const v=rows[i],rate=v.independentRate;return '<details style="padding:10px 0;border-bottom:1px solid #52605b"><summary>'+esc(v.skill)+' · '+esc(v.estimate)+'</summary><p>Difficulty '+v.difficulty+' / 5 · '+v.independent+' independent / '+v.attempted+' first attempts</p>'+(rate===null?'<p>No assessment evidence yet.</p>':'<progress style="width:100%" max="100" value="'+Math.min(100,rate)+'"></progress><p>'+rate+'% independent · '+v.hints+' hints · '+v.incorrect+' incorrect submissions</p>')+'<p>Distinct recorded contexts: '+v.contexts.length+'</p><p>Observed errors: '+(Object.entries(v.errors).map(([k,n])=>esc(k)+' × '+n).join(', ')||'None recorded')+'</p><p>Last activity: '+esc(v.last?v.last.slice(0,10):'Not assessed')+'</p></details>'}).join('')+'</section>').join('')+'<section class="panel pad"><h3>Suggested next practice</h3><ol>'+report.recommended.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol><p>Priorities combine parent selections and recorded performance. Unassessed skills are not assumed to be weaknesses.</p><h3>Curriculum scope</h3><p>Australian Curriculum Mathematics content areas represented: Measurement, Space and Number, with mathematical reasoning across tasks. Exact year-level alignment has not been validated. Game difficulty is not a school year level.</p></section>';
}
function schoolControlPanel(){
 const status=schoolCombat(),pin=!!parentSettings.pin,focus=activeFocus(parentSettings),remote=!!controlUid;
 const detail=status.schoolHours?(status.unlocked?'Temporarily unlocked':'Combat trials currently locked'):'Outside school hours: combat trials available';
 const syncLabel=controlState==='synced'?'Synced across signed-in devices':controlState==='guest'?'Guest mode · this device only':controlState==='error'?'Parent sync unavailable · check Firebase rules/connection':'Waiting for account connection · last known settings still apply';
 const disabled=remote&&controlState!=='synced';
 return '<section class="panel pad layers school-control-panel"><div class="kicker">Parent controls</div>'+
  '<p class="meta" role="status">'+esc(syncLabel)+'</p>'+
  '<div class="actions">'+button(pin?'Change parent PIN':'Set parent PIN','school-pin')+'</div>'+
  (!pin?'<p class="meta">Set a PIN before letting your child change these controls.</p>':'')+
  '<h2>Realm focus</h2><p>Choose which realms can be played. All others will be locked for the selected period, including their combat trials.</p>'+
  '<p role="status"><strong>'+esc(focus?focusNotice():'All seven realms available')+'</strong></p>'+
  '<div class="realm-focus-options">'+realms.map(([name,subject],i)=>'<label class="check"><input type="checkbox" data-focus-realm="'+REALM_IDS[i]+'" '+((focus?.allowed||REALM_IDS).includes(REALM_IDS[i])?'checked':'')+'>'+esc(name)+' · '+esc(subject)+'</label>').join('')+'</div>'+
  '<label class="field">Focus duration<select id="focus-duration">'+FOCUS_MINUTES.map(m=>'<option value="'+m+'" '+(m===60?'selected':'')+'>'+ (m<60?m+' minutes':m<1440?m/60+' hour'+(m===60?'':'s'):m/1440+' day'+(m===1440?'':'s'))+'</option>').join('')+'</select></label>'+
  '<div class="actions">'+button('Apply realm focus','school-focus','primary')+(focus?button('Clear realm focus','school-clear-focus'):'')+'</div>'+
  '<h2>School-hours combat lock</h2><p>Combat is locked every Monday–Friday, 9:00 am–3:30 pm Melbourne time. Allowed maths realms remain available.</p>'+
  '<p role="status"><strong>'+detail+'</strong></p>'+
  '<div class="actions">'+(pin&&status.schoolHours&&!status.unlocked?button('Unlock combat for 30 minutes','school-unlock','primary'):'')+
  (pin&&status.unlocked?button('Relock combat now','school-relock'):'')+'</div>'+
  (disabled?'<p class="meta">Account changes require an online connection. Try reloading after reconnecting.</p>':'')+
  '<p class="meta">Parent PINs and timed settings follow the same Google account when online. This is an in-game safeguard, not tamper-proof parental control.</p></section>';
}
async function parentSchoolAction(action){
 if(page!=='parent'||controlBusy)return;
 controlBusy=true;
 try{
  if(unlockBackup)throw Error('Exit the developer sandbox before changing parent settings.');
  if(controlUid&&controlState!=='synced')throw Error('Account parent controls are not connected. Reconnect and reload before changing them.');
  const current=parentSettings,existing=current.pin;
  // Snapshot selections before any async PIN verification / remote refresh.
  const selected=[...document.querySelectorAll('[data-focus-realm]:checked')].map(el=>el.dataset.focusRealm);
  const minutes=Number($('#focus-duration')?.value);
  if(existing){
   const pin=prompt('Enter your parent PIN:');
   if(pin===null)return;
   if(!await verifyParentPin(existing,pin))throw Error('Incorrect parent PIN.');
  }else if(action!=='school-pin')throw Error('Please set a parent PIN first.');
  let next={...current},message='';
  if(action==='school-pin'){
   const pin=prompt('Choose a 4–8 digit parent PIN:');
   if(pin===null)return;
   if(!/^[0-9]{4,8}$/.test(pin))throw Error('Your parent PIN must be 4–8 digits.');
   const repeated=prompt('Confirm your new parent PIN:');
   if(repeated===null)return;
   if(pin!==repeated)throw Error('The PIN entries do not match.');
   next.pin=await createParentPin(pin);
   next.override=null;message='Parent PIN saved.';
  }else if(action==='school-unlock'){
   next.override=newCombatOverride(existing);message='Combat unlocked for 30 minutes.';
  }else if(action==='school-relock'){
   next.override=null;message='Combat school-hours lock restored.';
  }else if(action==='school-focus'){
   next.focus=makeFocus(selected,minutes);message='Realm focus applied.';
  }else if(action==='school-clear-focus'){
   next.focus=null;message='Realm focus cleared.';
  }else return;
  if(JSON.stringify(current)!==JSON.stringify(parentSettings))throw Error('Parent settings changed. Please try again.');
  await writeControls(next);
  if(page==='parent')parent();
  notify(message+(controlUid?' Synced to your account.':' Saved on this device.'));
 }catch(error){notify(error.message||'Unable to update parent control.');}
 finally{controlBusy=false;}
}
function parent(){const list=priorities(state),seen=Object.entries(state.skills),strong=seen.filter(([,v])=>['Proficient','Mastered'].includes(rank(v))),recent=seen.sort((a,b)=>(b[1].introduced||b[1].last).localeCompare(a[1].introduced||a[1].last)).slice(0,3);
 app.innerHTML=heading('Parent dashboard','Learning Record','In-game estimates of independent performance. These observations are informal.')+'<div class="layers">'+'<a data-module class="panel pad" href="../english/#parent" style="color:inherit">English progress, rewards & writing review →</a><a data-module class="panel pad" href="../maths/#progress" style="color:inherit">Maths practice & skill progress →</a>'+schoolControlPanel()+activityPanel()+combatReport()+evidencePanel()+'<div class="tilegrid"><div class="panel"><div class="kicker">Learning priorities</div><p>'+list.slice(0,3).map(i=>skills[i]).join(' · ')+'</p></div><div class="panel"><div class="kicker">Strengths</div><p>'+(strong.map(([k])=>skills[k]).join(', ')||'Gathering independent evidence')+'</p></div><div class="panel"><div class="kicker">Expedition time</div><h3>'+Math.floor(state.seconds/60)+' min</h3><p>'+state.history.length+' dungeons completed</p></div></div><section class="panel pad"><h3>Parent priorities</h3><p>Selected skills appear in watchmaker commissions during the next expedition.</p>'+skills.map((s,i)=>'<label class="check"><input type="checkbox" data-priority="'+i+'" '+(state.priority.includes(i)?'checked':'')+'>'+s+'</label>').join('')+'</section><section class="panel pad"><h3>Skill observations</h3><p>Recently introduced · '+(recent.map(([k])=>skills[k]).join(', ')||'None yet')+'</p><div class="tablewrap"><table><thead><tr><th>Skill</th><th>Estimate</th><th>First try</th><th>Independent</th><th>Hints</th><th>Revision notes</th></tr></thead><tbody>'+skills.map((s,i)=>{let v=state.skills[i]||record();return '<tr><td>'+s+'</td><td>'+rank(v)+'</td><td>'+v.first+' / '+v.attempted+'</td><td>'+v.independent+'</td><td>'+v.hints+'</td><td>'+Object.entries(v.errors).map(([k,n])=>esc(k)+' ×'+n).join(', ')+'</td></tr>'}).join('')+'</tbody></table></div></section><div class="panel pad"><h3>Expedition history</h3>'+state.history.map(h=>'<p>'+esc(h.date.slice(0,10))+' · '+esc(h.dungeon)+' · '+esc(h.rarity)+' chest · '+esc(h.mastery||'Not recorded')+' mastery'+(h.developer?' · Developer test':'')+'</p>').join('')+button('Export learning record','records')+'</div></div>';
 document.querySelectorAll('[data-priority]').forEach(e=>e.onchange=()=>{state.priority=e.checked?[...state.priority,+e.dataset.priority]:state.priority.filter(i=>i!==+e.dataset.priority);save();parent()})}
let openingFilm=null;
function openingStory(first){
 openingFilm?.stop();
 const target=document.createElement('div');
 if(first){app.replaceChildren(target);document.querySelector('nav').innerHTML='';}
 else{app.innerHTML=button('← Journal','exit-fracture','link')+'<div id="fracture-replay"></div>';$('#fracture-replay').append(target);}
 const frame=document.createElement('iframe');
 frame.title='The Great Fracture opening cinematic';
 frame.style.cssText='display:block;width:100%;height:min(780px,calc(100dvh - 145px));min-height:420px;border:0;border-radius:12px;background:#101b29';
 const stop=()=>{window.removeEventListener('message',receive);frame.remove();};
 const done=()=>{stop();openingFilm=null;if(first){state.openingStage='egg';save();render();}else go('journal');};
 function receive(e){if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data?.type==='dragonbound-fracture-done'&&target.isConnected)done();}
 window.addEventListener('message',receive);
 openingFilm={stop};
 frame.src='./opening-story.html?v=story1';
 target.append(frame);
 const skip=document.createElement('button');skip.type='button';skip.textContent=first?'Skip to dragon selection':'Return to Journal';skip.style.cssText='display:block;margin:12px auto;padding:12px 18px';skip.onclick=done;target.append(skip);
}
function onboarding(){
 document.querySelector('nav').innerHTML='';
 if(state.openingStage==='story'){openingStory(true);return;}
 if(state.openingStage==='egg'){
  app.innerHTML=nursery(state,esc);
  for(const id of ['starter-name','starter-gender'])$('#'+id)?.closest('label')?.remove();
  drawPortraits();return;
 }
 app.innerHTML='<section class="nursery panel opening-profile-card"><div class="kicker">The Seven Realms of Chronosia</div><h1>Become Dragonbound</h1><p>Begin your journey.</p><div id="opening-cloud" class="opening-cloud" aria-label="Save your character with Google"></div><div class="opening-divider"><span>Create your character</span></div><form id="opening-profile"><label>Your name<input id="opening-name" maxlength="32" required placeholder="Enter your name" value="'+esc(state.name==='Explorer'?'':state.name)+'"></label><label>Wizard<select id="opening-gender"><option>Male</option><option>Female</option></select></label><button class="primary" type="submit">Begin your story →</button></form></section>';
 cloud.mount($('#opening-cloud'),{mode:'onboarding'});
 $('#opening-gender').selectedIndex=state.rpg.gender||0;
 $('#opening-profile').onsubmit=e=>{e.preventDefault();if(cloud.status().conflict){notify('Choose which saved progress to keep above, or switch to guest mode.');return;}const name=$('#opening-name').value.trim();if(!name)return;state.name=name;state.rpg.gender=$('#opening-gender').selectedIndex;state.openingStage='story';save();openingStory(true);};
}
function layoutJournal(){
 const panel=app.querySelector('.chronicles');if(!panel)return;
 const intro=panel.querySelector(':scope > .chronicle-intro'),entries=[...panel.querySelectorAll(':scope > .chronicle-entry')];if(!intro||!entries.length)return;
 const side=document.createElement('div'),index=document.createElement('div'),chapters=document.createElement('div');side.className='journal-side';index.className='journal-index';index.setAttribute('aria-label','Chronicle chapters');chapters.className='journal-chapters';
 side.append(intro,index);for(const entry of entries){const b=document.createElement('button');b.type='button';b.textContent=entry.querySelector('summary').textContent;b.addEventListener('click',()=>{for(const other of entries)other.open=other===entry;entry.scrollIntoView({block:'nearest'});entry.querySelector('summary').focus({preventScroll:true})});index.append(b);chapters.append(entry);}panel.append(side,chapters);
}
function render(){document.body.dataset.page=page;document.body.classList.toggle('playing',(page==='bp-playtest'||page==='game'||page==='bp'||page==='storm-bp'||page==='elder-bp'||page==='crystal-bp'||page==='dune-bp'||page==='ember-bp'||page==='void-bp'));document.body.classList.toggle('unlock-sandbox',!!unlockBackup);document.querySelector('nav').innerHTML=[['atlas','Atlas'],['pack','Character'],['journal','Journal']].map(([id,label])=>'<button class="'+(page===id?'on':'')+'" data-nav="'+id+'">'+icon(id)+label+'</button>').join('');
 if(!Object.keys(state.rpg.dragons).length&&page!=='profile'&&page!=='parent'){onboarding();return}if(page==='fracture')openingStory(false);else if(page==='atlas')mapPage();else if(page==='bp-practice'||page==='bp-playtest')practicePage();else if(page==='realm'||page==='frostveil'||page==='elderwood')realmPage();else if(page==='crystaldeep')realmPage();else if(page==='dunewatch')dunewatchPage();else if(page==='voidlands')realmPage();else if(page==='emberfall')emberfallPage();else if(page==='stormreach')stormreachPage();else if(page==='storm-education'){app.innerHTML=button('← Stormreach','storm-back','link')+'<iframe title="Stormreach educational dungeons" src="../stormreach-demo/?embedded=1&dungeon='+stormDungeon+'" style="display:block;width:100%;height:calc(100dvh - 112px);border:0"></iframe>'}else if(page==='storm-bp')stormBattlePage();else if(['bp','elder-bp','crystal-bp','dune-bp','ember-bp','void-bp'].includes(page))battlePointPage();else if(page==='game')game();else if(page==='parent')parent();else if(page==='profile')profile();else if(page==='pack')pack();else app.innerHTML=heading('Journal','Dragonbound Chronicles','The history and restoration of Chronosia')+'<div class="layers"><div class="panel pad chronicles">'+journal()+'</div>'+evidencePanel()+'</div>';if(page==='journal')layoutJournal();drawPortraits();if(loadIssue)notify(loadIssue)}
function numberLine({start,end,ticks,mark}){
 const x=i=>20+240*i/ticks;
 return '<svg viewBox="0 0 280 54" role="img" aria-label="Endpoints at '+start+' and '+end+'. Mark at tick '+mark+' after the left bank, across '+ticks+' equal gaps." style="width:min(100%,360px)"><path d="M20 24h240" stroke="#9acabf"/>'+Array.from({length:ticks+1},(_,i)=>'<path d="M'+x(i)+' 18v12" stroke="#9acabf"/>').join('')+'<circle cx="'+x(mark)+'" cy="24" r="5" fill="#ffd38e"/><g fill="#ddebe6" text-anchor="middle" font-size="12"><text x="20" y="46">'+start+'</text><text x="260" y="46">'+end+'</text></g></svg>';
}
function windVisual(q,d){
 const controls=q.construct||q.lineChoice,selected=controls?d[controls.field]:undefined;
 const models=(q.models||[]).filter(m=>!q.construct).map(m=>'<div style="width:100%;max-width:360px"><small>'+esc(m.label)+'</small><div role="img" aria-label="'+m.n+' of '+m.d+' parts selected" style="display:flex;flex-wrap:'+(m.kind==='dots'?'wrap':'nowrap')+';gap:3px;margin:5px 0 12px">'+Array.from({length:m.d},(_,i)=>'<span style="'+(m.kind==='dots'?'width:15px;height:15px;border-radius:50%;':'height:29px;flex:'+(m.weights?.[i]||1)+';min-width:0;border-radius:3px;')+'border:1px solid #7798a1;background:'+(i<m.n?'#48b7c8':'#8a9ca12b')+'"></span>').join('')+'</div></div>').join('');
 if(!controls)return models;
 const options=q.fields[controls.field].options;
 const tap=(v,label,lit,extra='')=>'<button type="button" data-wind-field="'+controls.field+'" data-wind-value="'+esc(v)+'" aria-label="'+esc(label)+'" aria-pressed="'+(selected===v)+'" style="min-width:28px;flex:1;padding:8px 0;font-size:12px;'+(lit?'background:#357a88;color:white;':'')+extra+'">'+(q.construct?esc(v):'│')+'</button>';
 if(q.construct)return '<div style="width:100%;max-width:360px"><small>Tap the last chamber you want to charge.</small><div style="overflow-x:auto"><div style="display:flex;gap:3px;margin:8px 0;min-width:'+controls.d*30+'px">'+options.slice(1).map(v=>tap(v,'Charge '+v+' chambers',selected!==undefined&&Number(v)<=Number(selected),'height:42px;')).join('')+'</div></div><button type="button" data-wind-field="'+controls.field+'" data-wind-value="0" aria-pressed="'+(selected==='0')+'">Clear all chambers</button></div>';
 const ticks=controls.ticks,whole=ticks/controls.end;
 return models+'<div style="width:100%;max-width:360px"><small>Tap a tick on the number line.</small><div style="overflow-x:auto;padding:8px 0"><div style="display:flex;position:relative;gap:0;min-width:'+Math.max(260,(ticks+1)*28)+'px;background:linear-gradient(#7798a1,#7798a1) center 18px / calc(100% - 28px) 2px no-repeat">'+options.map((v,i)=>'<div style="flex:1;min-width:28px;text-align:center">'+tap(v,'Tick '+i,selected===v,'width:100%;border-color:transparent;background-color:'+(selected===v?'#357a88':'transparent')+';')+'<small>'+ (i%whole===0?i/whole:'&nbsp;')+'</small></div>').join('')+'</div></div></div>';
}
function fields(q,d){return q.fields.map((f,i)=>{if(f.type==='scale')return '<label class="field chart">Rail position · 0 to 50 m<input type="range" min="0" max="50" step="5" data-field="'+i+'" value="'+esc(d[i]??0)+'"><div class="meter"></div><output id="railvalue">'+esc(d[i]??0)+' m</output></label>';
 if(f.type==='dial')return '<div style="width:100%"><canvas class="dial" id="setter"></canvas><div class="dialpad">'+[-60,-1,1,60].map(v=>button((v>0?'+':'−')+(Math.abs(v)===60?'1 hour':'1 min'),'tick'+v)).join('')+'</div><p class="sm" style="text-align:center">'+esc(f.label)+' · drag a hand or tap a control</p></div>';
 return '<label class="field">'+esc(f.label)+(f.unit?' ('+f.unit+')':'')+(f.type==='select'?'<select data-field="'+i+'"><option value="">Choose…</option>'+f.options.map(v=>'<option '+(v===d[i]?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>':'<input data-field="'+i+'" autocomplete="off" inputmode="'+(['time','formattedTime','fraction'].includes(f.type)?'text':'decimal')+'" placeholder="'+(f.type==='formattedTime'?f.label:f.type==='time'?'h:mm':f.type==='fraction'?'e.g. 3/4':'Enter number')+'" value="'+esc(d[i])+'">')+'</label>'}).join('')}
function planner(d){const order=d.order||[];return '<div class="chart"><b>Rescue sequence</b><div class="order">'+actions.map(a=>button((order.includes(a)?(order.indexOf(a)+1)+'. ':'')+a,'order'+a)).join('')+'</div><small>Tap actions in order. Tap a chosen action to remove it.</small><div class="fields">'+[['lift',lifts],['route',routes]].map(([key,obj])=>'<label class="field">'+key+'<select data-plan="'+key+'"><option value="">Choose…</option>'+Object.keys(obj).map(n=>'<option '+(d[key]===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label>').join('')+'</div></div>'}
function routeChart(){return '<div class="chart"><svg class="routepic" viewBox="0 0 300 65" aria-label="Three paths from cage to exit"><g fill="none" stroke-width="3"><path stroke="#85ccc4" d="M10 33L55 9H240L290 33"/><path stroke="#d9be7d" d="M10 33H290"/><path stroke="#aa97ba" d="M10 33L55 58H240L290 33"/></g>'+['Aqueduct','Causeway','Gallery'].map((n,i)=>'<g><rect x="108" y="'+(i*24+1)+'" width="84" height="15" fill="#19292b"/><text x="150" y="'+(i*24+12)+'" fill="#ebe7d1" font-size="11" text-anchor="middle">'+n+'</text></g>').join('')+'</svg>'+Object.entries(routes).map(([n,v])=>'<div>'+n+' · '+v.length+' m · '+v.speed+' m/min · stop '+v.delay+' min</div>').join('')+'</div>'}
function baseRoom(){const r=run(),base=rooms()[r.step];return r.reviewId!==undefined?{...(r.reviewId>=21?fractionPuzzle:r.engineVersion>=3?reasoning:adaptive)(r.reviewId,r.variant||0,r.reviewLevel||1),name:r.reviewId>=21?'The Prism Beacon':'The Watchmaker’s Beacon',skill:[r.reviewId],scene:'charge',discovery:'A side beacon flickers beside the path. Give it one more setting to send a signal home.',clue:'The side beacon answers.',action:'Light the beacon'}:base}
function current(){return question(run(),baseRoom())}
function runes(t,title=''){
 const frost=!!frostDungeons[run().dungeon],noun=frost?'crystals':'runes';
 return '<div class="runes '+(frost?'frost':'brass')+'"><b>'+(title?esc(title)+' · ':'')+'Question '+(t.index+1)+' of '+t.seeds.length+' · Charge '+t.required+' '+noun+'</b><span aria-hidden="true">'+t.seeds.map((_,i)=>{const a=t.answers[i];return '<i class="'+(!a?'dormant':a.ok?'lit':'cracked')+'">'+(!a?'◇':a.ok?'◆':'×')+'</i>'}).join('')+'</span></div>';
}
function game(){
 if(!allowedRealm(pageRealm('game'))){go('atlas');notify(focusNotice());return;}
 const r=run();if(!r){go('atlas');return}if(!activeSince&&!document.hidden)activeSince=Date.now();
 if(r.step===7&&enemies[r.dungeon]&&r.reviewId===undefined&&(r.battle||r.gatePassed)){
  film?.stop();film=battleView(app,state,{save,refresh:game,developer:developerMode&&devAllowed(),collect:()=>collectTreasure(r)});return
 }
 if(r.introPending){app.innerHTML='<div class="game frost-panorama"><div class="playbar">'+button('☰ Atlas','pause','link')+'<span>'+dungeons[r.dungeon].title+'</span></div><section class="panel"><div class="hero intro-hero"><div class="scene-frame"><canvas class="scenery"></canvas><p class="scene-story">'+esc(dungeonIntroductions[r.dungeon]||(isElder(r.dungeon)?elderRooms[elderKeys.indexOf(r.dungeon)][0][4]:'')||'Prepare for the adventure ahead.')+'</p></div></div><div class="room dungeon-intro">'+button('Begin adventure →','village-intro','primary')+'</div></section></div>';showScene(null);return}
 const t=openSet(state,baseRoom());save();const q=current(),d=r.draft;
 app.innerHTML='<div class="game'+(isFrost(r.dungeon)?' frost-panorama':'')+((isFrost(r.dungeon)||frostDungeons[r.dungeon])?'':' chronosia-theme theme-'+r.dungeon)+'"><div class="playbar">'+button('☰ Atlas','pause','link')+'<span>'+dungeons[r.dungeon].title+'</span>'+button('Journal','notes','link')+button('Quit','quit','link')+'</div><section class="panel"><div class="hero"><div class="spread hud"><span>♥ ♥ ♥ &nbsp; LV '+level()+' · '+state.dragon+'</span><span>'+state.xp+' XP &nbsp; · '+state.bp+' BP'+'</span></div><div class="scene-frame"><canvas class="scenery" aria-label="'+esc(q.name)+' dungeon scene"></canvas>'+(q.discovery?'<p class="scene-story">'+esc(q.discovery)+'</p>':'')+'</div><div class="rail">'+Array.from({length:rooms().length},(_,i)=>'<b class="'+(i<=r.step?'done':'')+'"></b>').join('')+'</div></div><div class="room compact-question">'+(t?runes(t,q.name):'<h2>'+esc(q.name)+'</h2>')+'<p>'+q.story+'</p><div class="question-layout'+(q.clock!==undefined?' clock-layout':'')+'">'+
 (q.clock!==undefined?'<canvas id="reader" class="dial" role="img" aria-label="Analogue clock with short gold hour hand and long teal minute hand"></canvas>':'')+
 (q.scale!==undefined?'<div class="chart"><div style="margin-left:'+q.scale*10+'%">▼</div><div class="meter"></div><div class="spread"><span>0 m</span><span>50 m</span></div></div>':'')+
 (q.diagram||'')+(q.line?numberLine(q.line):'')+(q.models||q.lineChoice||q.construct?'<div class="wind-visual" style="width:100%">'+windVisual(q,d)+'</div>':'')+(q.given?'<div class="fraction-strip" role="img" aria-label="'+q.given.n+' of '+q.given.d+' equal panes glow">'+Array.from({length:q.given.d},(_,i)=>'<i class="'+(i<q.given.n?'lit':'')+'"></i>').join('')+'</div>':'')+(q.routes?routeChart():'')+(q.plan&&isFrost(r.dungeon)?'<details><summary>Crew timings</summary><p>Lifts leave on a bell. Copper takes 6 minutes and Silver takes 4. Charge 60 sparks in batches of 8 every 3 minutes, at either landing.</p><p>Finish both jobs before the 2-minute rescue. Then exit by Aqueduct (7 minutes), Causeway (6) or Gallery (7).</p></details>':'')+(q.plan?planner(d):'')+'<div class="fields">'+fields(q,d)+'</div></div><div id="feedback" aria-live="polite">'+(feedback?'<div class="feedback">'+esc(feedback)+'</div>':'')+'</div><div class="actions">'+
 button(q.plan?'Launch rescue →':'Cast rune →','answer','primary')+button('Hint (reduces reward)','hint')+button('Show demonstration','demo')+(developerMode&&devAllowed()?button('DEV: Progress →','dev-fill'):'')+'</div></div></section></div>';
 // Keep the guardian's crown and seal effects clear of the long story caption.
 if((r.dungeon==='elder-guardian'&&r.step===6||crystalBoss(r.dungeon,r.step)||duneBoss(r.dungeon,r.step)||emberBoss(r.dungeon,r.step)||voidBoss(r.dungeon,r.step))&&q.discovery){
  const story=$('.game .scene-story');
  story.removeAttribute('class');
  $('.room').prepend(story);
 }
 if(q.clock!==undefined)clock($('#reader'),q.clock,{labels:q.clockLabels??true,alternate:!!q.clockFace});
 q.fields.forEach((f,i)=>{if(f.type==='dial'){const start=d[i]??(q.skill.includes(3)?170:0);viewClock=clock($('#setter'),start,{editable:true,onChange:v=>{d[i]=v;save()}});if(d[i]===undefined){d[i]=start;save()}}});
 document.querySelectorAll('[data-field]').forEach(e=>{e.oninput=e.onchange=()=>{d[e.dataset.field]=e.value;if((q.construct||q.lineChoice)&&$('.wind-visual'))$('.wind-visual').innerHTML=windVisual(q,d);if(e.type==='range')$('#railvalue').textContent=e.value+' m';save()};e.onkeydown=k=>{if(k.key==='Enter')answer()}});
 document.querySelectorAll('[data-plan]').forEach(e=>e.onchange=()=>{d[e.dataset.plan]=e.value;save()});
 showScene(q);
 if(t?.phase==='feedback'){
  const a=t.answers[t.index],answers=q.fields.map(f=>f.label+' · '+(['time','dial'].includes(f.type)?time(f.value).split(f.type==='dial'?' ':'|')[0]:f.value)+(f.unit?' '+f.unit:'')).join(' / ');
  $('.room').innerHTML=runes(t)+'<div role="status" class="verdict '+(a.ok?'charged':'broken')+'"><h2>'+(a.ok?'◆ Charged!':frostDungeons[r.dungeon]?'✧ Crystal cracked':'✧ Rune extinguished')+'</h2><p>'+esc(a.ok?answers:q.guide+' '+answers)+'</p></div>'+button(t.index+1===t.seeds.length?'See result →':'Next question →','next-question','primary');
 }else if(t?.phase==='result'||r.cleared)readyAnimation();
}
function msg(s){feedback=s;const node=$('#feedback');if(node)node.innerHTML='<div class="feedback">'+esc(s)+'</div>'}
function answer(){
 const r=run();if(r?.set?.phase!=='question')return;
 if(developerMode&&devAllowed()){assist(r,'developer');r.devProgress=true}
 if(!submit(state,current())){msg('Complete each answer before casting your spell.');return}
 feedback='';save();game();if((r.dungeon==='elder-guardian'&&r.step===6||voidBoss(r.dungeon,r.step)||emberBoss(r.dungeon,r.step)||duneBoss(r.dungeon,r.step)||crystalBoss(r.dungeon,r.step))&&r.set.answers.at(-1)?.ok&&r.set.index<2)showScene(current(),'success');
}
function resetRoom(r){delete r.set;delete r.devFilled;r.tries=0;r.hints=0;r.assist=false;r.draft={};r.cleared=false}
function readyAnimation(){
 const r=run(),t=r.set, art=encounterBehaviour(scenes[r.dungeon]?.steps[r.step]||baseRoom().scene);
 if(!t){$('.room').innerHTML='<h2>'+art.ready+'</h2>'+button(art.action+' →','watch','primary');return}
 const v=result(t,r.hardMode),noun=frostDungeons[r.dungeon]?'crystals':'runes';
 const room=baseRoom();
 const title=v.passed?(room.action?'Ready to act':art.ready):art.failure;
 const reward=r.reviewId!==undefined?'Practice commission · no chest share':v.passed?v.xp+' XP · '+(v.xp+v.coins)+' BP pending in chest':'No completion reward';
 $('.room').innerHTML='<div class="set-result '+(v.perfect?'gold':'')+'" role="status"><div class="kicker">'+(v.passed?'Pass':'Encounter failed')+'</div><h2>'+title+'</h2>'+runes(t)+'<p><b>'+v.score+'/'+t.seeds.length+' '+noun+' charged</b> · Required '+t.required+'/'+t.seeds.length+'</p><p>'+v.independent+' independent · '+v.hints+' hints · '+v.demos+' demonstrations</p><p>'+(v.perfect?'Independent bonus · '+v.multiplier*100+'%':'Perfect bonus forfeited')+'<br>'+reward+'</p>'+(v.passed&&r.reviewId===undefined?'':'')+button(v.passed?(room.action||art.action)+' →':r.hardMode&&r.step?'Return to previous encounter →':'Retry with fresh questions →',v.passed?'watch':'retry-set','primary')+'</div>';
}
function evolutionScreen(d){
 const duration=d.stage===stages.length-1?7:d.stage===1?4:5;
 popup('<section class="evolution-cinema" style="--evolve-time:'+duration+'s"><div class="kicker">Dragon evolution</div><h2 class="evolution-before">Something is happening to '+esc(d.name)+'…</h2><h2 class="evolution-after">'+esc(d.name)+' has evolved!</h2><div class="evolution-stage">'+face(d.name).replace('data-face','data-stage="'+d.previous+'" data-face').replace('class="portrait"','class="portrait evolution-old"')+face(d.name).replace('class="portrait"','class="portrait evolution-new"')+'<div class="evolution-energy"></div><div class="evolution-flash"></div></div><div class="evolution-after"><h3>'+stages[d.previous]+' → '+stages[d.stage]+'</h3><p>Your magical bond has grown stronger.</p><p>Evolution stage '+(d.stage+1)+' / '+stages.length+'</p><button class="primary" id="evolution-done">Continue adventure →</button></div><button class="evolution-skip" id="evolution-skip">Skip animation</button></section>');
 const scene=$('.evolution-cinema');modal.classList.add('evolution-modal');
 modal.addEventListener('close',()=>modal.classList.remove('evolution-modal'),{once:true});
 $('#evolution-done').onclick=()=>modal.close();
 $('#evolution-skip').onclick=()=>scene.classList.add('evolution-complete');
}
function collectTreasure(r){
 tally();const timedRun=run();if(!claim(state))return;recordEducation(timedRun,'Completed');activeSince=0;
 const pass=state.history.at(-1),trial=trialFor(pass.dungeon);
 if(trial)pass.battleReady=true;
 save();go('atlas');
 const h=state.history.at(-1),d=h.dragon,item=h.loot;const bpRows=(h.reward.bpBreakdown||[['Dungeon earnings',h.reward.bp]]).filter(([,n])=>n!==0);if(item.duplicate)bpRows.push(['Duplicate loot',15]);if(item.kind==='bp')bpRows.push(['Chest bonus',item.amount]);const bpSummary='<div style="text-align:left;margin:12px auto;max-width:320px"><h3 style="margin:0 0 8px">Battle Points earned</h3>'+bpRows.map(([label,n])=>'<div style="display:flex;justify-content:space-between;gap:12px;padding:3px 0"><span>'+esc(label)+'</span><b>'+(n>=0?'+':'')+n+'</b></div>').join('')+'<div style="display:flex;justify-content:space-between;border-top:1px solid currentColor;margin-top:6px;padding-top:6px"><b>Total earned</b><b>+'+(h.reward.bp+(item.duplicate?15:0)+(item.kind==='bp'?item.amount:0))+' BP</b></div><small>Balance: '+state.bp+' BP</small></div>';
 const hue=({Common:0,Uncommon:75,Rare:175,Epic:245,Legendary:20})[item.rarity]||0;
 popup('<section class="reveal reward-stage"><div class="kicker">'+dungeons[r.dungeon].title+' cleared</div><div class="reward-display"><div class="loot-reveal" hidden><canvas id="loot-item" aria-label="Reward item"></canvas></div><canvas id="reward-chest" aria-label="Closed treasure chest"></canvas><canvas id="reward-chest-open" aria-label="Open treasure chest"></canvas></div><div id="reward-details" hidden><h2>'+esc(item.rarity+' · '+item.name)+'</h2><p>'+(item.duplicate?'Duplicate converted to 15 Battle Points':item.kind==='egg'?'Hatch your egg in Character → Dragon':item.amount?'Bonus added to your progress':'Added to your collection')+'</p><p>+'+d.xp+' dragon XP · +'+h.reward.bp+' BP · +'+h.reward.xp+' Dragonbound XP</p>'+bpSummary+'</div><button id="reward-open" class="primary">Open chest</button><button id="reward-continue" class="primary" hidden>Collect reward →</button></section>');
 const chest=$('#reward-chest'),openChest=$('#reward-chest-open'),canvas=$('#loot-item'),atlas=new Image();let opened=false;
 const frame=(target,index,shift=0,egg=false)=>{
 if(!target?.isConnected)return;target.width=target.height=256;const ctx=target.getContext('2d');
 if(atlas.complete&&atlas.naturalWidth){const w=atlas.naturalWidth/6,h=atlas.naturalHeight;ctx.drawImage(atlas,index*w,0,w,h,0,0,256,256);if(shift){const im=ctx.getImageData(0,0,256,256),p=im.data;for(let i=0;i<p.length;i+=4){const R=p[i],G=p[i+1],B=p[i+2],max=Math.max(R,G,B),min=Math.min(R,G,B);if(!p[i+3]||(!egg&&!(R>G*1.18&&G>B*1.1&&max<185))||(egg&&!(max-min<65&&R>110&&G>B)))continue;const l=(R+G+B)/3,rad=shift*Math.PI/180;p[i]=Math.min(255,l*(1+.35*Math.cos(rad)));p[i+1]=Math.min(255,l*(1+.35*Math.cos(rad-2.094)));p[i+2]=Math.min(255,l*(1+.35*Math.cos(rad+2.094)))}ctx.putImageData(im,0,0)}}
 else if(!atlas.complete)return;
 else if(egg)return;
 else{ctx.fillStyle='#81532f';ctx.fillRect(35,index===3?115:85,186,115);ctx.strokeStyle='#d9ac55';ctx.lineWidth=12;ctx.strokeRect(35,index===3?115:85,186,115);ctx.fillStyle='#d9ac55';ctx.fillRect(112,125,32,35);if(index===3){ctx.fillStyle='#81532f';ctx.fillRect(35,45,186,60);ctx.strokeRect(35,45,186,60)}}
 };
 const draw=()=>{frame(chest,2,hue);frame(openChest,3,hue);if(atlas.naturalWidth){const bounds=target=>{const d=target.getContext('2d').getImageData(0,0,256,256).data;let l=256,r=0,b=0;for(let y=0;y<256;y++)for(let x=0;x<256;x++)if(d[(y*256+x)*4+3]>40){l=Math.min(l,x);r=Math.max(r,x);b=Math.max(b,y)}return {l,r,b}};for(const target of [chest,openChest]){const z=bounds(target);if(z.r<=z.l)continue;const copy=document.createElement('canvas');copy.width=copy.height=256;copy.getContext('2d').drawImage(target,0,0);const c=target.getContext('2d'),scale=172/(z.r-z.l+1);c.clearRect(0,0,256,256);c.drawImage(copy,128-(z.l+z.r)/2*scale,224-z.b*scale,256*scale,256*scale)}}if(item.kind==='egg')eggPortrait(canvas,item.name);else if(canvas?.isConnected){if(item.amount){canvas.width=canvas.height=256;const c=canvas.getContext('2d');c.fillStyle='#e5c477';c.font='bold 64px Georgia';c.textAlign='center';c.fillText('+'+item.amount,128,125);c.font='bold 24px Georgia';c.fillText(item.kind==='bp'?'BP':item.kind==='xp'?'Dragonbound XP':'Dragon XP',128,165);}else lootPortrait(canvas,item.kind,item.id,state.rpg.gender)}};
 atlas.onload=draw;atlas.src=new URL('./assets/reward-atlas.webp',import.meta.url).href;draw();texturesReady.then(draw);
 let pending=d.evolved;
 const offer=()=>{if(trial&&pass.battleReady)offerTrial(trial,pass)};
 const next=()=>{
  if(!pending){offer();return}
  pending=false;
  evolutionScreen(d);
  modal.addEventListener('close',offer,{once:true});
 };
 modal.addEventListener('close',next,{once:true});
 $('#reward-open').onclick=()=>{if(opened)return;opened=true;const display=chest.parentElement;canvas.parentElement.hidden=false;display.classList.add('reward-opening');$('#reward-open').hidden=true;setTimeout(()=>{if(!chest.isConnected)return;$('#reward-details').hidden=false;$('#reward-continue').hidden=false},matchMedia('(prefers-reduced-motion: reduce)').matches?0:5000)};
 $('#reward-continue').onclick=()=>{if(pending){modal.removeEventListener('close',next);next()}else modal.close()};
}
function fadeTravel(advance){
 const old=$('.game .scenery');if(!old){advance();return}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,ms=reduced?0:350;
 old.style.transition='opacity '+ms+'ms ease';old.style.opacity='0';
 setTimeout(()=>{advance();const next=$('.game .scenery');if(!next)return;next.style.transition='none';next.style.opacity='0';requestAnimationFrame(()=>requestAnimationFrame(()=>{next.style.transition='opacity '+ms+'ms ease';next.style.opacity='1'}))},ms);
}
function transition(){const r=run();if(!r||!r.cleared||$('.game')?.classList.contains('animating'))return;$('.game').classList.add('animating');const q=current(),context=isFrost(r.dungeon)?{title:q.name,result:baseRoom().clue}:shotContext(state,r,q),last=r.step===rooms().length-1;
 $('.game').classList.toggle('victory',last);
 $('.room').innerHTML='<div class="kicker">'+esc(dungeons[r.dungeon].title)+'</div><h2 class="shot-caption">'+esc(context.title)+'</h2><p>'+esc(context.result)+'</p>'+button('Skip animation','skip');
 $('.room [data-act=skip]').focus({preventScroll:true});
 showScene(q,'success',()=>{if(page!=='game'||run()?.id!==r.id)return;
 const advance=()=>{if(page!=='game'||run()?.id!==r.id)return;if(last&&isFrost(r.dungeon)){collectTreasure(r);return}if(last){r.gatePassed=true;r.gateReward=r.ledger?.[7];resetRoom(r);save();game();return}
 if(r.nextReview!==undefined){r.reviewId=r.nextReview;delete r.nextReview;feedback='A nearby beacon needs a second setting.'}
 else{delete r.reviewId;r.step++;feedback=''}
 resetRoom(r);save();game();
 };if(isFrost(r.dungeon))fadeTravel(advance);else advance();
 },context)}
function demo(){const r=run(),q=current();if(!assist(r,'demo'))return;save();
 const answers=q.fields.map(f=>f.label+' · '+(f.type==='dial'?time(f.value).split(' ')[0]:f.type==='time'?time(f.value):f.value)+(f.unit?' '+f.unit:'')).join(' / ');
 popup('<div class="kicker">Watchmaker’s workbench</div><h2>Trace the mechanism</h2><p>'+q.guide+'</p>'+(q.models?.length?windVisual({...q,construct:null,lineChoice:null},{}):'')+(q.clock!==undefined||q.fields[0].type==='dial'?'<canvas class="dial" id="teaching"></canvas>':'<div class="guide"><div class="meter"></div></div>')+'<p>'+esc(q.plan?'Lift on the first bell, charge upstairs, rescue, then take the causeway.':answers)+'</p>');if($('#teaching')){let goal=q.clock??q.fields[0].value,base=goal-mod(goal,60),dial=clock($('#teaching'),base,{labels:true});let n=0;const tick=()=>{if(!modal.open||!$('#teaching'))return;dial.set(base+Math.min(n++,goal-base));if(n<=goal-base)setTimeout(tick,40)};tick()}game()}
function begin(kind='snowfall-village'){
 if(!allowedRealm(dungeonRealm(kind))){notify(focusNotice());return;}
 if(!unlocked(state,kind)||(!isFrost(kind)&&!developerMode)||run()&&run().dungeon!==kind)return;
 if(run()){go('game');return}
 if(resumePausedRun(kind))return;
 pendingDeparture=kind;
 popup('<section class="departure"><div class="kicker">Before departure</div><h2>'+dungeons[kind].title+'</h2><canvas class="party-preview" aria-label="Equipped wizard and dragon"></canvas><div class="departure-actions"><button data-act="departure-gear">Change equipment</button><button class="primary" data-start="'+kind+'">Enter dungeon →</button></div></section>')
}
function openPicker(k,id=currentItem(state,k)){if(page!=='pack'||locked(state)||!previewItem(state,k,id))return;const oldList=modal.open?modal.querySelector('.picker-items'):null;const listY=oldList?.scrollTop||0,dialogY=modal.open?modal.scrollTop:0;popup(picker(state,k,id,developerMode&&devAllowed()));modal.querySelector('#gear-choice').onchange=e=>openPicker(k,e.target.value);const list=modal.querySelector('.picker-items');if(list)list.scrollTop=listY;modal.scrollTop=dialogY;paintCandidate(state,k,id)}
document.addEventListener('click',e=>{
 let el=e.target.closest('button');if(!el)return;
 if(['school-pin','school-unlock','school-relock','school-focus','school-clear-focus'].includes(el.dataset.act)){void parentSchoolAction(el.dataset.act);return}
 if(el.dataset.act==='bp-practice'){if(canPractice())go('bp-practice');return}
 if(el.dataset.act==='bp-restart'){if(canPractice()&&page==='bp-playtest')go('bp-playtest');return}
 if(el.dataset.geometryPoint&&run()?.set?.phase==='question'){
  const input=document.querySelector('[data-field="0"]');input.value=el.dataset.geometryPoint;input.dispatchEvent(new Event('change'));el.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));return
 }
 if(el.dataset.windField!==undefined&&run()?.set?.phase==='question'){const field=el.dataset.windField;run().draft[field]=el.dataset.windValue;save();const input=document.querySelector('[data-field="'+field+'"]');if(input)input.value=el.dataset.windValue;const area=el.closest('.wind-visual');if(area)area.innerHTML=windVisual(current(),run().draft);else game();return}
 if(el.dataset.picker){openPicker(el.dataset.picker);return}
 if(el.dataset.pickKind){openPicker(el.dataset.pickKind,el.dataset.pickId);return}
 if(el.dataset.equipKind){const k=el.dataset.equipKind,id=el.dataset.equipId;if(page!=='pack'||locked(state)||!previewItem(state,k,id))return;let ok=false;if(k==='dragon'&&id.startsWith('egg:')){const n=id.slice(4);ok=hatch(state,n)&&equip(state,k,n)}else ok=equip(state,k,k==='dragon'?id:Number(id),developerMode&&devAllowed());if(ok){save();modal.close();render();if(id.startsWith('egg:'))revealDragon('A new companion');else notify('Equipment updated')}return}
 if(el.dataset.starter&&!Object.keys(state.rpg.dragons).length&&species.slice(0,3).includes(el.dataset.starter)){
 if(state.openingStage!=='egg')return;delete state.openingStage;state.dragon=el.dataset.starter;state.rpg.dragons[state.dragon]=0;save();go('atlas');revealDragon('Your egg has hatched');return
 }
 if(el.dataset.test&&devAllowed()&&developerMode&&!locked(state)){
 const a=el.dataset.test,old=stage();
 if(a==='stage'){state.dragon=$('#dev-species').value;state.rpg.eggs=state.rpg.eggs.filter(n=>n!==state.dragon);state.rpg.dragons[state.dragon]=thresholds[$('#dev-stage').selectedIndex]}
 if(a==='xp')state.rpg.dragons[state.dragon]+=500;
 if((a==='boss'||a==='boss-sandbox')&&!run()){if(!allowedRealm(dungeonRealm($('#dev-boss').value))){notify(focusNotice());return;}state.run=newRun(state,$('#dev-boss').value);Object.assign(state.run,{step:7,gatePassed:true,simBoss:a==='boss-sandbox',testBattle:true,devProgress:a==='boss'});save();go('game');return}
 if(a==='gear')for(const k of ['book','costume','staff'])state.rpg.owned[k]=names[k].map((_,i)=>i);
 if(a==='chest'){const loot=awardLoot(state,state.history.length+1);notify('Test chest · '+loot.name)}
 if(a==='migration'){const sample=structuredClone(state);sample.version=1;delete sample.rpg;validate(sample);notify('Legacy migration passed on a copy.')}
 save();render();if(old!==stage())revealDragon('Dragon evolution',stages.indexOf(old));return
 }
 if(el.dataset.act==='replay-fracture'&&Object.keys(state.rpg.dragons).length){if(modal.open)modal.close();go('fracture');return}if(el.dataset.act==='exit-fracture'){go('journal');return}if(el.dataset.nav){go(el.dataset.nav);return}
 if(el.dataset.realm!==undefined){const i=+el.dataset.realm,open=allowedRealm(REALM_IDS[i]),banner=$('#realm-selection');if(!banner||!realms[i])return;document.querySelectorAll('.maplabel').forEach(b=>{const selected=+b.dataset.realm===i;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected));b.querySelector('.realm-diamond').textContent=selected&&open?'◆':'◇'});banner.hidden=false;banner.innerHTML='<div><b>'+esc(realms[i][0])+'</b><small>'+esc(realms[i][1])+'</small></div>'+(open?'<button class="realm-enter" data-enter-realm="'+i+'">Enter realm →</button>':'<span class="realm-sealed-note">🔒 Realm focus</span>');return}
 if(el.dataset.enterRealm!==undefined){const dest={0:'dunewatch',1:'emberfall',2:'frostveil',3:'elderwood',4:'crystaldeep',5:'stormreach',6:'voidlands'}[+el.dataset.enterRealm];if(dest)go(dest);return}
 if(el.dataset.start){if(!allowedRealm(dungeonRealm(el.dataset.start))){modal.close();notify(focusNotice());return;}if(run()||!unlocked(state,el.dataset.start))return;if(resumePausedRun(el.dataset.start)){modal.close();return;}state.run=newRun(state,el.dataset.start);state.run.hardMode=false;if(dungeonIntroductions[el.dataset.start])state.run.introPending=true;pendingDeparture=null;save();modal.close();go('game');return}
 let a=el.dataset.act;if(!a)return;if(a.startsWith('storm-education-')){stormDungeon=Number(a.slice(-1));const key=[WINDHAVEN,SKYFORGE,CLOUDSPIRE,STORMHEART][stormDungeon];if(key)begin(key);return}if(a==='storm-preview'){offerTrial('storm-bp');return}if(a==='storm-back'){go('stormreach');return}
 if(a==='village-intro'){delete run().introPending;save();fadeTravel(()=>game());return}if(a==='departure-gear'){modal.close();go('pack')}else if(a==='return-departure'){if(pendingDeparture)begin(pendingDeparture)}else if(a.startsWith('dungeon-')){begin(a.slice(8))}else if(a==='continue'){go(run()?'game':'realm')}else if(a==='coast'){if(state.history.length&&(!run()||run().dungeon==='observatory'))begin('observatory')}else if(a==='enter'){modal.close();go('frostveil')}else if(a==='quit'){if(run())popup('<h2>Abandon expedition?</h2><p>Current dungeon progress and unclaimed treasure will be lost. Your learning records and previously earned rewards are kept.</p>'+button('Abandon dungeon','confirm-quit','primary')+button('Keep playing','cancel-quit'));}else if(a==='cancel-quit'){modal.close()}else if(a==='confirm-quit'){const dest=isVoid(run()?.dungeon)?'voidlands':isEmber(run()?.dungeon)?'emberfall':isDune(run()?.dungeon)?'dunewatch':isCrystal(run()?.dungeon)?'crystaldeep':isElder(run()?.dungeon)?'elderwood':isStormEducation(run()?.dungeon)?'stormreach':'frostveil';tally();recordEducation(run(),'Abandoned');state.run=null;save();modal.close();go(allowedRealm(dest)?dest:'atlas')}else if(a==='pause')go('atlas');else if(a==='notes')popup(journal());else if(a==='dev-unlock'&&devAllowed()){if(unlockBackup){state=unlockBackup;unlockBackup=null;developerMode=false;render();notify('Normal progress restored');return}if(run()){notify('Finish or abandon your expedition before enabling unlock-all.');return}unlockBackup=state;state=structuredClone(state);for(const k of ['costume','staff','book'])state.rpg.owned[k]=names[k].map((_,i)=>i);for(const n of species)state.rpg.dragons[n]??=0;state.rpg.eggs=[];if(!species.includes(state.dragon))state.dragon=species[0];developerMode=true;render();notify('Sandbox enabled · changes are not saved')}else if(a==='dev-toggle'&&devAllowed()){developerMode=!developerMode;render()}else if(a==='dev-fill'&&developerMode&&devAllowed()&&run()&&!run().cleared){const r=run(),q=current(),d={};q.fields.forEach((f,i)=>{d[i]=f.type==='time'?time(f.value):f.type==='dial'?mod(f.value,720):f.value});if(q.plan){const p=allPlans(q.planStart).find(p=>q.validate(d,p.order,p.lift,p.route));if(!p){msg('Developer fill: no valid rescue plan found.');return}Object.assign(d,{order:p.order,lift:p.lift,route:p.route})}if(!assist(r,'developer'))return;r.draft=d;r.devFilled=true;r.devProgress=true;if(!submit(state,q)){msg('Developer progression could not submit this question.');return}advance(state,baseRoom());feedback='';save();game()}else if(a==='answer')answer();else if(a==='next-question'){
 const r=run();if(advance(state,baseRoom())){
 if(!isVoid(r.dungeon)&&!isEmber(r.dungeon)&&!isDune(r.dungeon)&&!isCrystal(r.dungeon)&&!isElder(r.dungeon)&&!isStormEducation(r.dungeon)&&r.cleared&&r.step<7&&r.reviewId===undefined&&[1,4].includes(r.step)&&(state.priority.length||state.history.length)&&!r.set.answers.some(v=>v.developer)){
 const pool=priorities(state).filter(i=>frostDungeons[r.dungeon]?i>=21&&i<36:i<21);r.nextReview=pool[r.step===4?1:0];
 }
 feedback='';save();game()}
 }else if(a==='retry-set'){if(retry(run())){feedback='';save();game()}}else if(a==='watch')transition();else if(a==='skip')film?.finish();
 else if(a==='hint'){const r=run(),q=current();if(!assist(r,'hint'))return;save();feedback=r.set.hints===1?q.hint:q.guide;game()}
 else if(a==='demo')demo();
 else if(a.startsWith('order')){const d=run().draft;let v=a.slice(5);d.order??=[];d.order=d.order.includes(v)?d.order.filter(x=>x!==v):[...d.order,v];save();game()}
 else if(a.startsWith('tick'))viewClock.set(viewClock.get()+Number(a.slice(4)));
 else if(a==='collection')go('collection');
 else if(a.startsWith('equip-')&&!locked(state)){state.equipped=state.inventory[Number(a.slice(6))];save();render()}
 else if(a==='name'){if(unlockBackup){notify('Turn off unlock-all before changing your name');return}state.name=$('#name').value.trim()||'Explorer';if(!devAllowed())developerMode=false;save();render();notify('Dragonbound name saved')}
 else if(a==='export')download('dragonbound-save.json',unlockBackup||state);else if(a==='records')download('dragonbound-learning.json',learningReport());
});
app.innerHTML='<p class="panel pad" role="status">Preparing your adventurer…</p>';
const preloadArt=path=>new Promise(resolve=>{const im=new Image();im.onload=im.onerror=resolve;im.src=new URL(path,import.meta.url).href});
Promise.race([Promise.allSettled([texturesReady,tideArtReady,foundryArtReady,backdropsReady,machineryReady,towerEnemiesReady,preloadArt('./assets/realm-atlas.webp?v=a6d8e992'),preloadArt('./assets/reward-atlas.webp')]),new Promise(resolve=>setTimeout(resolve,window.quickStart?350:3500))]).then(()=>{if(page!=='bp-playtest'&&!trials.includes(page))render();});
