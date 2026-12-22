import {hintFor} from './teaching.mjs'
import {presentCard} from './combat.mjs'
import {enemies,choices,createBattle,phaseName,prepare,card,hint,seal,nextCard,resolve,simulate,enableProgression,restart,threat,effects} from './combat.mjs';
import {spells,example} from './spells.mjs';
import {mountInstrument} from './instruments.mjs';
import {arena} from './combat-art.mjs';

const btn=(key,text,primary=false)=>'<button data-boss="'+key+'" class="'+(primary?'primary':'')+'">'+text+'</button>';
const bar=(name,value,max)=>'<div class="life"><span>'+name+' <b>'+value+'/'+max+'</b></span><progress aria-label="'+name+' progress" value="'+value+'" max="'+max+'"></progress></div>';
export function battleView(root,s,{save,refresh,collect,developer}){
 const r=s.run,b=r.battle||createBattle(s),enemy=enemies[b.id],t=threat(b);
 if(developer&&s.name==='Arkon_Den'&&!b.sim){b.developer=true;r.devProgress=true}
 const current=b.cards?card(b):null,stage=b.status,aim=stage==='aim',aimOrFeedback=aim||stage==='feedback';
 const title=phaseName(b),last=b.answers.at(-1);
 if(aim&&!b.cards[b.index].ticket&&presentCard(s))save()
 const hintText=aim&&b.hint?'<p class="battle-note">Try this step. '+hintFor(current.skill,2)+'</p>':'';
 const guidance=a=>a.ok?'Rune magic charged.':a.timedOut?'The casting window closed. Try the next rune.':'Cracked rune. '+current.hint+' One solution · '+example(current);
 const runes='<div class="charge-runes" aria-label="'+b.answers.filter(a=>a.ok).length+' charged out of five">'+Array.from({length:5},(_,i)=>'<i class="'+(!b.answers[i]?'':b.answers[i].ok?'charged':'cracked')+'">'+(!b.answers[i]?'◇':b.answers[i].ok?'◆':'×')+'</i>').join('')+'</div>';
 let controls='';
 if(stage==='intro')controls='<h2>'+title+'</h2><p>'+enemy.name+' enters the chamber.</p>'+btn('awaken','Face the guardian →',true);
 if(stage==='ready')controls='<p class="tell">'+(b.cast?.critical?'Stunned · the guardian missed its strike. ':'')+t.name+' is coming. '+spells[t.weak][0]+' can soften the counterattack.</p><h2>Choose your spell</h2><div class="spell-menu">'+choices(s,b).map(k=>btn('spell-'+k,spells[k][0],k===t.weak)).join('')+'</div>';
 if(aimOrFeedback){
  controls='<div class="spell-caption"><b>'+spells[current.key][0]+'</b><span>Rune '+(b.index+1)+' / 5</span></div>'+runes;
  if(aim)controls+='<h2 class="target">'+current.prompt+'</h2><div id="instrument"></div>'+hintText+'<div class="seal-row">'+btn('seal','Seal rune ◆',true)+(!r.hardMode&&!b.hint?btn('hint','Hint · −1 chest coin'):'')+'<output id="countdown"></output></div>';
  else controls+='<p role="status" class="battle-note">'+guidance(last)+'</p>'+btn('next','Next rune →',true);
 }
 if(stage==='cast')controls=runes+'<h2>'+effects[b.cast.critical?5:Math.min(4,b.cast.score)]+' · '+b.cast.score+'/5 correct</h2><p>'+guidance(last)+'</p>'+btn('skip','Skip spell animation');
 if(stage==='counter')controls='<h2>'+b.cast.attack+'</h2><p>The guardian remains. Try another spell.'+'</p>'+btn('skip','Skip retaliation');
 if(stage==='won'||stage==='lost'){
  controls='<h2>'+(stage==='won'?'Guardian pacified':'Your dragon retreats')+'</h2><p>'+b.history.filter(a=>a.ok).length+' / '+b.history.length+' runes charged · '+(b.perfectSpells||0)+' critical spells</p>';
  if(b.sim)controls+='<p>Sandbox complete. No rewards unless progression is enabled.</p>'+btn('retry','Return to boss chamber',true);
  else if(stage==='won')controls+='<p>'+(b.id==='palace'?'Chronos pacified · Legendary vault and Temporal Rift ability':'The guardian enters magical dormancy. The vault opens')+(r.dragonReward?' · '+r.dragonReward.name+' gained '+r.dragonReward.xp+' XP':'')+' · '+r.ledger[7].xp+' Battle Points (XP) · '+r.ledger[7].coins+' coins from combat</p>'+btn('collect','Open treasure chest →',true);
  else controls+=btn('retry',r.hardMode?'Return to final passage →':'Retry boss →',true);
 }
 if(developer&&s.name==='Arkon_Den'&&!['won','lost'].includes(stage))controls+='<details class="debug-controls"><summary>Developer battle controls</summary><div>'+ (aim?btn('dev-fill','Fill instrument')+btn('dev-wrong','Set wrong answer')+btn('dev-inspect','Inspect generated values'):'')+btn('dev-phase','Next phase')+btn('dev-win','Simulate victory')+btn('dev-lose','Simulate defeat')+'<label>Spell charge <select id="test-power">'+Array.from({length:6},(_,i)=>'<option>'+i+'</option>').join('')+'</select> / 5</label>'+btn('preview','Preview animation')+btn('strike','Test spell')+'</div><output id="inspect"></output></details>';
 if(developer&&s.name==='Arkon_Den'&&b.sim)controls+='<p class="sm">Sandbox battle · no rewards.</p>'+btn('dev-progress','Enable real progression');
 root.innerHTML='<div class="game battle"><div class="playbar"><button data-act="pause">☰ Atlas</button><span>Round '+b.round+(r.hardMode?' · HARD':'')+'</span><button data-act="quit">Quit</button></div><section class="panel"><div class="battle-hud">'+bar('Mastery',b.answers.filter(a=>a.ok).length,5)+'</div><canvas class="battle-arena" aria-label="'+enemy.name+' and your dragon"></canvas><div class="spell-room">'+controls+'</div></section></div>';
 const canvas=root.querySelector('.battle-arena');let film,raf,live=true,previous=null,lastSave=b.elapsed;
 function visible(){const bounds=root.querySelector('#instrument')?.getBoundingClientRect();return bounds?.height>0&&bounds.top>=0&&bounds.bottom<=window.innerHeight&&live&&!document.hidden&&document.hasFocus()&&!document.querySelector('dialog[open]')}
 function tick(now){
  if(!live||!aim||b.status!=='aim')return;
  if(!visible()){previous=null;raf=requestAnimationFrame(tick);return}
  if(previous!==null)b.elapsed+=Math.min(1000,now-previous);previous=now;
  const limit=b.cards[b.index].limit;
  if(limit){root.querySelector('#countdown').textContent=Math.max(0,Math.ceil((limit-b.elapsed)/1000))+' s';if(b.elapsed>=limit){seal(s,true);update();return}}
  if(b.elapsed-lastSave>=1000){save();lastSave=b.elapsed}
  raf=requestAnimationFrame(tick);
 }
 function stop(){live=false;film?.stop();cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',suspend);window.removeEventListener('blur',suspend);window.removeEventListener('pagehide',suspend)}
 function suspend(){previous=null;save()}
 function update(){stop();save();refresh()}
 const animDone=stage==='intro'?()=>{b.status='ready';update()}:['cast','counter'].includes(stage)?()=>{resolve(s);update()}:null;
 film=arena(canvas,s,b,stage,animDone,undefined,()=>{
  const health=root.querySelector('.life:last-child');
  health.querySelector('progress').value=b.cast.score;health.querySelector('b').textContent=b.cast.score+'/5';
 });
 if(aim){mountInstrument(root.querySelector('#instrument'),current,b.draft,v=>{if(b.status==='aim'){b.draft=v;save()}});document.addEventListener('visibilitychange',suspend);window.addEventListener('blur',suspend);window.addEventListener('pagehide',suspend);raf=requestAnimationFrame(tick)}
 root.querySelectorAll('[data-boss]').forEach(el=>el.onclick=()=>{
  if(!live)return;const a=el.dataset.boss;
  if(a==='skip'||a==='awaken'){film.finish();return}
  if(a==='collect'){if(b.status==='won'&&!b.sim){stop();collect()}return}
  if(a==='dev-progress'){if(!enableProgression(s,developer))return}
  else if(a==='retry')restart(s);
  else if(a.startsWith('spell-'))prepare(s,a.slice(6));
  else if(a==='seal')seal(s);
  else if(a==='next')nextCard(b);
  else if(a==='hint')hint(s);
  else if(a==='strike'&&developer){simulate(s,'strike-'+root.querySelector('#test-power').value,developer)}
  else if(a==='preview'&&simulate(s,'preview',developer)){
   stop();save();film=arena(canvas,s,b,'preview',()=>refresh(),Number(root.querySelector('#test-power').value));return;
  }else if(a.startsWith('dev-')){
   if(!simulate(s,a.slice(4),developer))return;
   if(a==='dev-inspect'){save();root.querySelector('#inspect').textContent=JSON.stringify({seed:b.cards[b.index].seed,challenge:current});return}
  }
  update();
 });
 save();return {stop};
}
