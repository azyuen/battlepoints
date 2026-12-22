import {grant as settle,participation} from './education-rewards.mjs'
import {progress,foundation} from './quests.mjs'
import {planFor,subjectOf,realmFor} from './policy.mjs'
import {diagram as defaultDiagram} from './study-diagram.mjs'
import {worked,identity,alternative,exposed,present,support,hintFor,exampleHTML} from './teaching.mjs'
import {canonical,log,choose,allowed,priority,level,title,recordEvent,seconds,startClock,escape as h,day,uid,estimate} from './learning.mjs'
import {language,accepts,attachTiles} from './language.mjs'
import {task,check,areas,examTask} from './study-maths.mjs'
import {observe} from './state.mjs'
import {createPiece,stages,genres,feedback,instruction,review,portfolio} from './workshop.mjs'
const button=(id,label)=>'<button type="button" data-guide="'+id+'">'+label+'</button>'
const englishKeys=['grammar','spelling','vocab','reading','inference','craft']
const writingKeys=['ideas','craft','writing']
const mathsKeys=[0,1,3,4,5,6,7,8,14,19,24,68,77,89,96,99,...areas.flatMap(a=>a[2])]
const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0]
const field=id=>document.getElementById(id)
export {worked}
// Change the setting of review tasks while retaining the original identity.
// A change of story alone cannot turn a repeat into fresh evidence.
export function varyContext(q){
 const original=q.prompt
 const variations={
  0:['What time does the clock show this morning?','The clock shows the start of swimming practice this morning. What time is it?','swimming'],
  1:['What time does the clock show this morning?','The ferry leaves at the time on this clock. What is the morning departure time?','ferry'],
  6:['A ribbon','A diving board','pool'],
  8:['A project starts','A library loan begins','library'],
  9:['A rectangle measures','A rectangular garden measures','garden'],
  10:['A rectangular floor','A rectangular playground','playground'],
  11:['A box','An aquarium','aquarium'],
  18:['Convert','A race lasts','race'],
  19:['A class','A rehearsal','theatre'],
  21:['A sheet','A piece of fabric','sewing'],
  23:['Reduce ','A recipe uses this fraction of a cup. Reduce ','recipe'],
  25:['A walk','A cycle route','cycling'],
  31:['of a collection','of a bag of marbles','marbles'],
  58:[' jacket',' tent','camping'],59:[' jacket',' tent','camping']
 }
 if([3,4,5].includes(q.id)){
  q.prompt=q.prompt.replace('How long from','A train travels from').replace('?','. How many minutes is the journey?')
  q.setting='railway'
 }else if(variations[q.id]){
  const [phrase,replacement,setting]=variations[q.id]
  q.prompt=q.prompt.replace(phrase,replacement)
  if(q.id===18)q.prompt=q.prompt.replace(' into seconds.','. How many seconds is that altogether?')
  q.setting=setting
 }
 if(q.prompt!==original)q.sourcePrompt=original
 return q
}
export function diagnose(q,value){
 if([9,69].includes(q.id)&&+value*2===+q.answer)return 'counting only two sides'
 if(q.id===18){
  const [m,s]=q.prompt.match(/\d+/g).map(Number)
  if(+value===100*m+s)return 'using 100 seconds per minute'
  if(+value===60*m)return 'missing the extra seconds'
 }
 if([23,45].includes(q.id)&&/^\d+\/\d+$/.test(value)){
  const [a,b]=value.split('/').map(Number),[c,d]=q.answer.split('/').map(Number)
  if(b&&a*d===b*c)return 'equivalent fraction still needs simplifying'
 }
 if(q.id===8&&Math.abs(+value-Number(q.answer))===1)return 'counting the starting day'
 if(q.id===6&&[10,100].includes(+q.answer/+value))return 'metric place value'
 if([3,4,5].includes(q.id)&&+value===Number(q.answer)+40)return 'using 100 minutes per hour'
 return ''
}
export function reward(p,s,rows,now=Date.now()){
 const book=s.subject==='English'?(p.english??={log:[],done:[],runs:[],s:null}):(p.maths??={history:[],rewards:[],seconds:0,run:null})
 const rewards=book.rewards??=[]
 if(rewards.some(r=>r.session===s.id||day(r.at)===day(now)&&(r.kind==='Guided'||r.chest)))return
 const unique=new Set(),score=rows.reduce((n,r)=>{
  if(unique.has(r.key)||r.repeat||r.independent===false||!r.first||r.help||r.sec<2||r.previouslyMastered&&r.level<=2&&!r.retention)return n
  unique.add(r.key)
  return n+1+(r.level>=3?1:0)+(['reading','inference'].includes(r.k)?1:0)
 },0)
 const writing=s.revised&&s.words>=40&&s.sec>=120
 if(s.sec<90||score<3&&!writing)return participation(p,book,s.id,rows,now)
 const bp=Math.min(30,5+Math.min(15,score*2)+(writing?15:0)+(s.sec>=600?10:0))
 const grant={kind:'Guided',session:s.id,at:now,day:new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Melbourne',dateStyle:'short'}).format(now),ids:[],bp,xp:2*bp,chest:bp===30}
 return settle(p,book,grant)
}
let listeners
export function questCard(p){
 const a=progress(p),next=a.pending[0],plan=planFor(p)
 const name=['Free Adventure','Guided Adventure','Focused Training'][['free','guided','focused'].indexOf(plan.mode)]
 return '<section class="box panel pad quest-card"><div><small class="kicker">'+name+' · Daily quest</small><h2>'+
  (a.complete?'The beacon is lit!':next?h(next.realm)+' · '+h(title(next.k)):'Rest at camp')+'</h2>'+
  (next&&!a.complete?'<p>'+a.done+' of '+a.total+' steps · '+Math.ceil(Math.max(0,a.quest.minutes*60-a.sec)/60)+' min left</p>':
    '<p>'+(a.complete?'Good work today. Take a break or choose another adventure.':'Ask a parent to check the learning settings.')+'</p>')+
  '<progress aria-label="Daily quest" style="width:100%" value="'+(a.complete?a.total:a.done)+'" max="'+Math.max(1,a.total)+'"></progress></div>'+
  (next&&!a.complete?'<button class="primary" data-guide="quest">'+(a.attempts||p.learning?.guided?.Daily?'Continue quest':'Start quest')+' →</button>':'')+'</section>'
}
export function install(profile,subject,save,diagram=defaultDiagram,mode='Hub'){
 listeners?.abort()
 listeners=new AbortController()
 const p=profile.player,main=document.querySelector('main')
 let db=p.learning||log({}),slot=subject,en=subject==='English'
 function recordUnfinishedMiss(q){
  if(!q?.miss||q.result)return
  const sec=seconds()
  s.sec+=sec
  recordEvent(p,{mode,quest:s.daily,session:s.id,k:q.k,level:q.level,context:q.setting||'guided',guided:true,
   key:q.key,ticket:q.ticket,hints:q.hints,initialHelp:q.initialHelp,first:false,ok:false,help:!!q.initialHelp,
   prompt:q.prompt,answer:q.miss,expected:q.answer,diagram:q.diagram,error:q.error,sec})
 }
 const rows=()=>db.events.filter(e=>e.session===s.id)
 let s=db.guided[slot]
 const canWrite=()=>writingKeys.every(k=>allowed(p,k))||['ideas','writing'].some(k=>allowed(p,k)&&planFor(p).skills.includes(k))
 function home(){
  return questCard(p)+'<section class="box guide"><small>GUIDED LEARNING · '+subject+'</small><h1>'+(s?'Continue your session':'One step at a time')+'</h1><p>'+(en?'Edit sentences, read for evidence and develop a piece of writing.':'Build confidence, revisit tricky skills and try a stretch problem.')+'</p>'+
  (s?button('resume','Resume · '+Math.floor(s.sec/60)+' active minutes'):'<label>Session length <select id="length"><option value="10">Short · 10 min</option><option selected value="18">Standard · 18 min</option><option value="40">Extended · 40 min</option></select></label> '+button('begin','Start guided session')+(en&&canWrite()?'<p>Writing workshop <select aria-label="Genre" id="genre">'+Object.keys(genres).map(g=>'<option>'+g+'</option>').join('')+'</select> '+button('write','Start workshop')+'</p>':''))+
  '<p><a href="../dragonbound/#parent">Parent dashboard</a></p></section><h2>More ways to practise</h2>'
 }
 function paint(content){
  main.innerHTML='<section id="guided" class="box panel pad quest-run" style="max-width:740px;margin:1em auto;overflow-wrap:anywhere">'+content+'</section>'
  scrollTo(0,0)
 }
 function finish(complete){
  recordUnfinishedMiss(s.q)
  seconds()
  const data=rows(),marked=data.filter(e=>e.ok!=null),correct=marked.filter(e=>e.independent).length
  const next=[...new Set(marked.filter(e=>!e.first||e.help).map(e=>title(e.k)))].slice(0,3)
  const grant=complete&&reward(p,s,data)
  db.sessions.unshift({id:s.id,at:Date.now(),subject,sec:s.sec,complete,correct,total:marked.length})
  db.sessions.length=Math.min(120,db.sessions.length)
  delete db.guided[slot]
  save()
  paint('<h1>Session '+(complete?'complete':'ended')+'</h1><p>'+s.sec+' active seconds'+(marked.length?' · '+correct+' of '+marked.length+' independently correct':'')+'</p><p>'+h([...new Set(data.map(e=>title(e.k)))].join(' · '))+'</p><p>'+(next.length?'Revisit '+h(next.join(', ')):'Try applying these skills in a new setting.')+'</p>'+(grant?'<b>+'+grant.bp+' BP · +'+grant.xp+' XP'+(grant.chest?' · Scholar’s chest':'')+'</b>':'')+(s.revised?portfolio(db.portfolio.filter(x=>x.id===s.piece.id)):'')+button('home','Back to practice'))
  s=null
 }
 function generate(){
  if(s.sec>=s.goal&&rows().length)return finish(true)
  const today=s.daily&&progress(p)
  if(today&&(today.complete||today.quest.date!==s.daily||!today.pending.length))return finish(true)
  const target=today?.pending[0]
  if(target){
   en=subjectOf(target.k)==='English'
   if(['writing','ideas'].includes(target.k)&&!s.piece){
    s.piece=createPiece('Narrative',db.portfolio.length)
    s.writingTarget=target.k
    s.only=true
    return show()
   }
  }
  const pool=en?englishKeys:mathsKeys
  const writingWeight=Math.max(...writingKeys.map(k=>priority(p,k)))
  const write=!s.daily&&en&&canWrite()&&!s.piece&&rows().length>=(writingWeight>1?2:writingKeys.some(k=>priority(p,k)<1)?10:5)
  if(write){
   s.piece=createPiece(Object.keys(genres)[db.portfolio.length%3],Math.floor(db.portfolio.length/3))
   return show()
  }
  const index=rows().length
  const cycle=en?[['grammar','spelling','vocab'],['reading','inference'],pool,['craft'],pool]:
   [[0,1,3,4,5,6,7,8,19],[89,91,92,96,97,98,99],pool,[12,13,14,20,24,68,70,77,79],pool]
  const candidates=cycle[index%cycle.length]
  const prerequisite=s.prerequisite!=null&&allowed(p,s.prerequisite,{prerequisite:true})?s.prerequisite:null
  const k=prerequisite??(s.follow!=null&&allowed(p,s.follow)?s.follow:target?.k??choose(p,candidates)??choose(p,pool))
  en=subjectOf(k)==='English'
  delete s.prerequisite
  if(k==null){
   if(en&&canWrite()){s.piece=createPiece('Persuasive',db.portfolio.length);s.only=true;return show()}
   delete db.guided[slot];s=null;save()
   return paint('<p>No activities are available under the current settings.</p>'+button('home','Back'))
  }
  const L=level(p,k),recent=db.events.filter(e=>e.k===String(k)).slice(-12).map(e=>e.key)
  const vary=s.follow!=null||estimate(db,k).due
  let best=-1
  for(let i=0;i<60;i++){
   const extension=L>=4&&[78,89,96,97,99].includes(k)
   const q=en?language(k,L,seed()):extension?examTask(2,k,seed()):task(k,L,seed())
   if(!en&&vary)varyContext(q)
   q.k=k;q.level=L
   q.key=identity(q);q.extension=extension
   const distance=exposed(p,q)?recent.length-recent.lastIndexOf(q.key):99
   if(distance>best){s.q=q;best=distance}
   if(best===99)break
  }
  s.q.transfer=s.follow!=null
  s.q.prerequisite=prerequisite!=null
  delete s.follow
  show()
 }
 function show(){
  if(!s)return
  if(s.daily){
   const a=progress(p)
   if(!s.q?.result&&!s.piece&&(a.complete||a.quest.date!==s.daily))return finish(true)
   if(s.q)en=subjectOf(s.q.k)==='English'
  }
  if(!s.q&&!s.piece)return generate()
  if(s.q&&!s.q.result)present(p,s.q,s.q)
  save()
  const journey=s.daily?progress(p):null
  const head=(journey?'<div class="kicker">◆ '+h(realmFor(s.q?.k??'writing'))+' · Daily quest · '+journey.done+' / '+journey.total+'</div>':'')+'<div class="line">'+button('home','Save and pause')+'<small>'+Math.floor(s.sec/60)+' / '+s.goal/60+' active min</small>'+button('end','End session')+'</div><progress style="width:100%" max="'+s.goal+'" value="'+s.sec+'"></progress>'
  if(s.piece&&!s.revised)return workshop(head)
  const q=s.q
  if(!q)return generate()
  if(!q.result&&!allowed(p,q.k,{level:q.level,prerequisite:q.prerequisite}))return paint(head+'<p>Paused by parent settings.</p>')
  const prompt=head+(s.example?exampleHTML(s.example,q.k,diagram(s.example.diagram)):'')+'<small>'+h(title(q.k))+' · Level '+q.level+(q.prerequisite?' · Build the first step':q.transfer?' · Try another':'')+'</small><p style="white-space:pre-line">'+h(q.passage)+'</p><h2>'+h(q.prompt)+'</h2>'+diagram(q.diagram)
  if(q.result){
   paint(prompt+'<h3>'+(q.result.ok?'Correct':'Let’s work through it')+'</h3><p>Your answer · '+h(q.result.answer)+'</p><p>'+h(en?q.hint+' → '+q.answer:worked(q))+'</p>'+(q.coach?'<p>'+h(q.coach)+'</p>':'')+button('next','Continue →'))
   return
  }
  startClock(s.id+q.key)
  paint(prompt+'<form id="response"><label>Your answer '+(q.options?'<select id="entry"><option value="">Choose…</option>'+q.options.map(o=>'<option>'+h(o)+'</option>').join('')+'</select>':'<input id="entry" maxlength="450" autocomplete="off" spellcheck="false">')+' '+h(q.unit)+'</label> <button class="primary">Check</button></form>'+button('hint',q.help?'Next hint':'Hint')+button('demo','Worked example')+
   (q.help?'<p>'+h(hintFor(q.k,q.hints))+'</p>':'')+(q.miss?'<p role="status">Have another go. '+h(q.error||hintFor(q.k,2))+'</p>':''))
  const input=field('entry');input.value=q.draft||''
  input.oninput=()=>{q.draft=input.value;save()}
  if(en)attachTiles(input,q)
  field('response').onsubmit=e=>{
   e.preventDefault()
   const answer=input.value.trim()
   if(!answer||q.result||!allowed(p,q.k,{level:q.level,prerequisite:q.prerequisite}))return
   const ok=en?accepts(q,answer):check(q,answer)
   if(!ok&&!q.miss){
    q.miss=answer;q.initialHelp=!!q.help;q.error=en?'':diagnose(q,answer)
    q.hints=(q.hints||0)+1
    support(p,q,q,'hint',{session:s.id,k:q.k,mode,level:q.level,automatic:true})
    return show()
   }
   const sec=seconds();s.sec+=sec
   q.result={answer,ok}
   const first=!q.miss&&ok
   if(!en&&q.help)observe(p,[q.k],{hint:true,adaptiveSet:true})
   if(!en)observe(p,[q.k],{first:true,ok:first,independent:first&&!q.help,context:'guided',tag:q.error||'Guided retry',adaptiveSet:true})
   recordEvent(p,{mode,quest:s.daily,prerequisite:q.prerequisite,ticket:q.ticket,hints:q.hints||0,reassessment:!!q.transfer,revealed:!ok||!!q.miss,passage:q.passage,options:q.options,diagram:q.diagram,initialHelp:q.initialHelp,session:s.id,k:q.k,level:q.level,guided:true,context:q.setting||(q.transfer?'follow-up':s.daily?realmFor(q.k)+' quest':'guided'),key:q.key,prompt:q.prompt,answer,initial:q.miss,first,ok,expected:q.answer,sec,help:!!q.help,error:q.error||(!first&&en?title(q.k):'')})
   delete s.example
   if((!first||q.help)&&!q.transfer&&!q.prerequisite)s.follow=q.k
   if(!first||q.help){
    const latest=rows().filter(e=>String(e.k)===String(q.k)).slice(-2)
    if(latest.length===2&&latest.every(e=>!e.independent)){
     delete s.follow
     s.prerequisite=foundation(q.k)
     const stats=db.profiles[canonical(q.k)]
     stats.consolidate=true
     q.coach='Let’s take a smaller step. '+hintFor(s.prerequisite??q.k,2)+' We’ll come back to this skill another day.'
    }
   }
   show()
  }
 }
 function workshop(head){
  if(!canWrite())return paint(head+'<p>Writing paused by parent settings.</p>')
  const piece=s.piece,{step,notes,versions}=piece
  const k=step===1?'ideas':step===2?'craft':'writing'
  const focus=db.targets?.[k]?.[0]
  const challenge=level(p,k)>=3?'Challenge yourself to anticipate a different interpretation.':level(p,k)===2?'Try a deliberate change of sentence rhythm.':''
  startClock(piece.id+step)
  paint(head+'<small>'+h(piece.genre)+' · '+(step+1)+' of 7</small><h2>'+h(piece.topic)+'</h2><h3>'+stages[step]+'</h3><p>'+instruction(piece)+'</p><p>'+h(focus||challenge)+'</p>'+
   (step>0?'<details><summary>Your plan</summary>'+notes.slice(0,4).map(x=>'<p style="white-space:pre-wrap">'+h(x)+'</p>').join('')+'</details>':'')+
   (step>=5?feedback(versions[0]):'')+
   (step===5?'<p style="white-space:pre-wrap">'+h(notes[4])+'</p>':(step===1?'<p>Write at least two distinct ideas, one per line.</p>':'')+'<textarea id="draft" aria-label="Your writing" maxlength="12000" rows="'+(step>=4?13:5)+'" style="width:100%;font:inherit;padding:12px">'+h(notes[step]??(step===6?notes[4]:''))+'</textarea><small id="count"></small>')+'<p role="alert" id="error"></p>'+button('stage',step===4?'Submit draft':step===6?'Save revision':'Continue →'))
  const draft=field('draft')
  if(draft)draft.oninput=()=>{notes[step]=draft.value;field('count').textContent=draft.value.trim().split(/\s+/).filter(Boolean).length+' words';save()}
  field('guided').querySelector('[data-guide=stage]').onclick=()=>{
   const text=draft?.value.trim()||''
   if(step!==5&&(!text||step===1&&new Set(text.toLowerCase().split(/\n/).map(x=>x.trim()).filter(Boolean)).size<2||step===6&&text===notes[4].trim())){
    field('error').textContent=step===1?'Separate two different ideas with Enter.':step===6?'Make a change before resubmitting.':'Add your thoughts before moving on.';return
   }
   const sec=seconds();s.sec+=sec
   recordEvent(p,{mode,pieceId:piece.id,quest:s.daily,revised:step===6,k:s.writingTarget??k,session:s.id,sec,context:piece.genre,level:level(p,k),prompt:stages[step]+' · '+piece.topic,answer:text.slice(0,180),ok:null})
   if(step===4||step===6){
    versions.push({at:Date.now(),text,report:review(text,piece)})
    const saved=structuredClone(piece),index=db.portfolio.findIndex(x=>x.id===piece.id)
    if(index<0)db.portfolio.push(saved);else db.portfolio[index]=saved
   }
   piece.step++
   if(step===6){
    s.revised=true;s.words=versions.at(-1).report.count
    if(s.only||s.sec>=s.goal)return finish(true)
    save();return generate()
   }
   show()
  }
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('[data-guide]')?.dataset.guide
  if(!a)return
  if(a==='home'){seconds();save();location.reload();return}
  if(a==='quest'){
   db=p.learning??=db
   const a=progress(p)
   if(a.complete||!a.pending.length)return
   db.quest=a.quest
   slot='Daily'
   if(db.guided.Daily?.daily!==a.quest.date||db.guided.Daily?.settings!==a.quest.settings)delete db.guided.Daily
   s=db.guided.Daily??={id:uid(),subject,daily:a.quest.date,settings:a.quest.settings,sec:0,goal:a.quest.minutes*60}
   if(s.q&&!s.q.result&&(!allowed(p,s.q.k,{level:s.q.level})||!a.pending.some(t=>String(t.k)===String(s.q.k))))delete s.q
   show()
  }else if((a==='begin'||a==='write')&&!s){
   db=p.learning??=db
   s=db.guided[subject]={id:uid(),subject,sec:0,goal:Number(field('length').value)*60,only:a==='write'}
   if(s.only)s.piece=createPiece(field('genre').value,db.portfolio.length)
   show()
  }else if(a==='resume')show()
  else if(a==='end'&&confirm('End this session? Submitted work stays saved.'))finish(false)
  else if((a==='hint'||a==='demo')&&s?.q&&!s.q.result){
   const q=s.q,k=q.k,L=q.level,meta={session:s.id,k,mode,level:L}
   if(a==='hint'){
    q.help=true;q.hints=(q.hints||0)+1
    support(p,q,q,'hint',meta)
   }else{
    const make=n=>en?language(k,L,n):q.extension?examTask(2,k,n):task(k,L,n)
    const example=alternative(q,make)?.q
    if(!example){q.help=true;q.hints=2;support(p,q,q,'hint',meta);return show()}
    support(p,q,q,'example',meta,example)
    const next=alternative(example,make,x=>exposed(p,x))?.q
    if(next){
     recordUnfinishedMiss(q)
     s.q={...next,k,level:L,transfer:true,extension:q.extension,key:identity(next)}
    }else q.help=true
    s.example=example
   }
   show()
  }
  else if(a==='next'){delete s.q;generate()}
 },{signal:listeners.signal})
 return {home,portfolio:()=>portfolio(p.learning?.portfolio||[])}
}
