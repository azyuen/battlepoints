import {recommendations} from './quests.mjs'
import {alternative,identity,hintFor,present,support,exampleHTML,exposed} from './teaching.mjs'
import {install,diagnose} from './guided.mjs'
import {level,estimate,closePractice,allowed,uid,startClock,seconds,recordEvent} from './learning.mjs'
import {connect} from './learning-profile.mjs';
import {areas,exams,label,task,examTask,check,band,levels,structure,makeSet,finish} from './study-maths.mjs';
import {diagram} from './study-diagram.mjs';
const main=document.querySelector('main'),get=id=>document.getElementById(id);
const profile=connect(),p=profile.player;
const m=p.maths||{history:[],rewards:[],seconds:0,run:null};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(action,title,c='')=>'<button type="button" class="'+c+'" data-do="'+action+'">'+title+'</button>';
const primary=(a,t)=>btn(a,t,'primary');
const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const skill=i=>p.skills[i]||{};
const difficulty=i=>level(p,i);
const all=areas.flatMap(a=>a[2]);
const actionNav=['Practice','Assess','Progress'];
const icons=['x²','½','cm','∠','%','?'];
const colours=['#f5e3c1','#dbece5','#e6e3f7','#f8ddd0','#dceaf7','#f4edca'];
const save=()=>{p.maths=m;try{profile.saveMaths()}catch(e){alert('Could not save. Check your storage or account status before continuing.');throw e}};
const guided=install(profile,"Maths",save,diagram);
let interval,active=false,began=0,page=0;
const queue=()=>m.run.sets.flatMap(s=>s.qs);
const current=()=>queue()[m.run.index];
function accountTime(){
 if(active&&began&&m.run&&!current().result){
  const r=m.run;
  r.ms=(r.ms||0)+Math.max(0,Date.now()-began);
 }
 began=active&&!document.hidden?Date.now():0;
}
function stop(){accountTime();began=0;active=false;clearInterval(interval)}
document.addEventListener('visibilitychange',()=>{if(active){accountTime();save()}});
function nav(i){
 page=i;
 document.querySelector('nav').innerHTML=actionNav.map((t,j)=>btn('go:'+j,t,j===i?'on':'')).join('');
}
function display(s){main.innerHTML=s;scrollTo(0,0)}
function go(i=0){
 seconds();
 if(active){stop();save()}
 nav(i);
 display((m.run?'<div class="line note">'+esc(m.run.name)+' · In progress '+primary('resume','Resume')+btn('end','End early')+'</div>':'')+[home,assess,progress][i]());
}
function home(){
 return guided.home()+'<div class="hero"><section><small>Daily practice · About 15 minutes</small><h1>Maths for today</h1><p>Work through three short sets. Practise a skill that needs attention, revisit an earlier topic and try something new.</p>'+primary(m.run?'resume':'daily',m.run?'Continue session →':'Start session →')+'</section></div>'+
 '<h2>Learning areas</h2><div class="grid">'+areas.map(([title,desc],i)=>btn('area:'+i,'<span class="icon" style="background:'+colours[i]+'">'+icons[i]+'</span><span class="title">'+title+'</span><span class="muted">'+desc+'</span>','card')).join('')+'</div>'+
 '<details class="box"><summary>Practice and rewards</summary><p>Pass independently with 4 out of 5 at foundational level, 2 out of 3 at intermediate level or 1 advanced challenge. A hint makes that question guided. Learn mode counts as practice. Show what you remember on different days to strengthen a skill.</p><p>Once per Melbourne day, pass two of three daily sets and get at least 60% independently correct overall for 30 BP, 60 XP and a Scholar’s chest. Pass a separate targeted set at your current level for 5 BP and 10 XP once a day. Open chests on the Dragonbound Atlas.</p></details>';
}
function daily(){
 const ids=[...new Set(recommendations(p).filter(o=>typeof o.k==='number'&&allowed(p,o.k)).map(o=>o.k))].slice(0,3)
 if(!ids.length)return alert('Open today’s quest to see your next step.')
 start('Daily','Daily practice',ids.map(i=>makeSet(i,difficulty(i),seed())))
}
function setup(i,selected){
 const [area,,ids]=areas[i];
 display('<div id="work">'+btn('go:0','← All areas','link')+'<h1>'+area+'</h1><div class="box"><label>Skill<br><select id="skill">'+ids.map(id=>'<option value="'+id+'" '+(id===selected?'selected':'')+'>'+label(id)+'</option>').join('')+'</select></label><div id="target"></div><div class="line">'+primary('practise','Practise')+btn('learn','Learn')+'</div><p class="muted">Learn with a separate example. Practise to update your shared skill record.</p></div></div>');
 function update(){const id=+get('skill').value,L=difficulty(id),[count,need]=structure(L);
 get('target').innerHTML='<div class="note">'+levels[band(L)]+' · Level '+L+'/5 · Aim for '+need+' of '+count+' independently</div>'}
 get('skill').onchange=update;update();
}
function assess(){
 return '<h1>Assessment centre</h1><p>Original short practice sets. These are informal exercises, with feedback at the end. Results contribute to your skill record without changing your practice level.</p><label>Time per set <select id="minutes"><option value="0">Untimed</option>'+[10,15,20,30].map(i=>'<option value="'+i+'">'+i+' minutes</option>').join('')+'</select></label><p class="muted">A timed assessment continues if you leave. Unanswered questions count towards the score.</p>'+exams.map(([name,ids],i)=>'<div class="box row"><div><small>'+ids.length+' questions</small><span class="title">'+name+'</span></div>'+btn('exam:'+i,'Start →')+'</div>').join('');
}
function progress(){
 return '<h1>Maths progress</h1><p>Shared with Dragonbound · '+Math.round(m.seconds/60)+' minutes of submitted maths practice</p>'+
 (m.last?primary('review','Review latest session'):'')+
 '<h2>Skills</h2>'+areas.map(([name,,ids],i)=>'<details class="box"><summary>'+name+' · '+ids.filter(id=>skill(id).attempted).length+' / '+ids.length+' attempted</summary>'+ids.map(id=>{const v=skill(id);return '<div class="row"><div>'+label(id)+'<br><span class="muted">Level '+difficulty(id)+' · '+(estimate(p.learning,id).proficient?'Ready for another challenge':'Practise to strengthen this skill')+'</span></div>'+btn('skill:'+id,'Practise')+'</div>'}).join('')+'</details>').join('')+
 '<h2>Recent sessions</h2>'+m.history.slice(0,20).map(r=>'<div class="row">'+new Date(r.at).toLocaleDateString('en-AU')+' · '+esc(r.name)+' · '+(r.mode==='Learn'?'Guided':r.correct+'/'+r.total+' independent')+(r.reward?' · +'+Number(r.reward.bp)+' BP':'')+'</div>').join('')+
 '<p><a data-module href="../dragonbound/#parent">All subjects & parent review →</a></p>';
}
function start(mode,name,sets,minutes=0){
 if(m.run){alert('Resume or end the current session first.');go();return}
 if(sets.some(t=>t.qs.some(q=>!allowed(p,q.id,{level:q.L}))))return alert("One of these skills is paused by parent settings.");
 m.run={id:uid(),mode,name,sets,index:0,deadline:minutes?Date.now()+minutes*60000:0};save();show();
}
const solution=q=>esc(q.answer)+' '+(q.unit==='hh:mm'||q.unit.includes('fraction')?'':esc(q.unit));
function explanation(q){
 const r=q.result;
 if(!r.value)return '<p class="note">Unanswered · Try a fresh one next time.</p>'
 return '<div class="note '+(r.correct?'':'warn')+'"><b>'+(r.correct?(r.help?'Correct with support':'Correct'):'Answer · '+solution(q))+'</b><p>Your answer · '+(esc(r.value)||'Unanswered')+'</p>'+esc(q.hint)+'</div>';
}
function tick(){
 const left=Math.ceil((m.run.deadline-Date.now())/1000);
 if(left<=0){complete(true);return}
 get('timer').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
}
function show(){
 stop();active=true;began=document.hidden?0:Date.now();
 const r=m.run,q=current(),learn=r.mode==='Learn',exam=r.mode==='Assess',text=q.unit.includes('fraction')||q.unit==='hh:mm';
 if(!q.result&&!allowed(p,q.id,{level:q.L})){stop();go();alert('Paused by parent settings.');return}
 if(!q.result){
  startClock((r.id??=uid())+r.index)
  present(p,q,q)
  save()
 }
 const extra=q.example?exampleHTML(q.example,q.id,diagram(q.example.diagram)):''
 display('<div id="work"><div class="line">'+btn('go:0','Save & exit')+'<small>'+esc(r.name)+' · '+(r.index+1)+' of '+queue().length+'</small><b id="timer"></b></div><progress max="'+queue().length+'" value="'+(r.index+Number(!!q.result))+'"></progress>'+extra+
 '<div class="box"><small>'+(exam?'Independent assessment':label(q.id)+' · Level '+q.L)+'</small><h2>'+esc(q.prompt)+'</h2>'+diagram(q.diagram)+
 (q.result?explanation(q)+primary('next',r.index===queue().length-1?'See summary':'Next →'):
 '<form id="response"><label for="answer">Your answer'+(text?' · '+(q.unit==='hh:mm'?'hh:mm':q.unit+' e.g. 2/3'):'')+'</label><div class="line"><input required autocomplete="off" id="answer" maxlength="32" inputmode="'+(text?'text':'decimal')+'" value="'+esc(r.draft||'')+'">'+(text?'':esc(q.unit))+'</div>'+
 (r.help?'<p class="note">'+esc(hintFor(q.id,q.hints))+'</p>':'')+'<div class="line"><button class="primary">Submit</button>'+(!exam?btn('hint',r.help?'Next hint':'Hint')+btn('demo','Worked example'):'')+btn('skip','Skip','link')+'</div></form>')+'</div></div>');
 if(!q.result){
  get('answer').oninput=e=>{r.draft=e.target.value;save()};
  get('response').onsubmit=e=>{e.preventDefault();submit(false)};
 }
 if(r.deadline){interval=setInterval(tick,500);tick()}
}
function submit(skip){
 const r=m.run,q=current();if(q.result||!allowed(p,q.id,{level:q.L}))return;
 if(r.deadline&&Date.now()>=r.deadline)return complete(true);
 const value=skip?'':(r.draft||'').trim();
 if(!value&&!skip)return;
 accountTime();
 q.result={value,skipped:skip,correct:!skip&&check(q,value),elapsed:Math.round(r.ms/1000),help:!!r.help||r.mode==='Learn'};
 const row=recordEvent(p,{setBased:true,error:skip||q.result.correct?undefined:diagnose(q,value),skipped:skip,ticket:q.ticket,hints:q.hints||0,revealed:!skip&&!q.result.correct,reassessment:!!q.transfer,diagram:q.diagram,session:r.id,k:q.id,level:q.L,sec:seconds(),context:r.mode,learn:r.mode==='Learn',prompt:q.prompt,key:identity(q),answer:value,expected:q.answer,ok:q.result.correct,help:q.result.help});
 q.result.help||=!!row.repeat;delete q.example
 r.ms=0;r.help=false;r.draft='';
 if(r.mode==='Assess')next();else{save();show()}
}
function next(){
 stop();if(m.run.index===queue().length-1)return complete(false);
 m.run.index++;save();show();
}
function complete(timeout){
 stop();
 if(timeout){
  seconds()
  // Unopened questions never appear in the review. No answer is published
  // for a skipped item or the active item when the timer expires.
  for(const q of queue())if(!q.result)q.result={value:'',skipped:true,unopened:q!==current(),correct:false,elapsed:q===current()?Math.round((m.run.ms||0)/1000):0,help:false}
 }
 closePractice(p,m.run.id,"Maths",!timeout);finish(p,m.run);save();review();
}
function review(){
 const {run,summary:s}=m.last;
 display('<div id="work"><small>'+esc(s.name)+'</small><h1>'+(s.mode==='Learn'?'Guided review':s.correct+' of '+s.total+' independently correct')+'</h1>'+
 (s.reward?'<div class="note">+'+Number(s.reward.bp)+' BP · +'+Number(s.reward.xp)+' XP'+(s.reward.chest?' · Scholar’s chest waiting on the Atlas':'')+'</div>':'')+primary('go:0','Back to practice')+run.sets.map(t=>'<h2>'+label(t.id)+'</h2>'+t.qs.filter(q=>!q.result.unopened).map(q=>'<div class="box">'+esc(q.prompt)+diagram(q.diagram)+explanation(q)+'</div>').join('')).join('')+'</div>');
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b)return;
 const [a,x]=b.dataset.do.split(':'),i=Number(x);
 if(a==='go')go(i);
 if(a==='area')setup(i);
 if(a==='skill')setup(areas.findIndex(t=>t[2].includes(i)),i);
 if(a==='review')review();
 if(a==='daily')daily();
 if(a==='resume')show();
 if(a==='end'&&confirm('Discard this unfinished set? It will not change your skill record.')){closePractice(p,m.run.id,"Maths",false);m.run=null;save();go()}
 if(a==='learn'||a==='practise'){
  const id=+get('skill').value;start(a==='learn'?'Learn':'Practice',label(id),[makeSet(id,difficulty(id),seed())]);
 }
 if(a==='exam')start('Assess',exams[i][0],exams[i][1].map(id=>({id,L:3,qs:[examTask(i,id,seed())]})),+get('minutes').value);
 if(a==='hint'||a==='demo'){
  const r=m.run,q=current()
  if(q.result||r.mode==='Assess')return
  const meta={session:r.id,mode:'Hub',k:q.id,level:q.L}
  if(a==='hint'){
   r.help=true;q.hints=(q.hints||0)+1
   support(p,q,q,'hint',meta)
  }else{
   const make=n=>task(q.id,q.L,n)
   const example=alternative(q,make,x=>queue().some(y=>identity(y)===identity(x)))?.q||alternative(q,make)?.q
   if(!example){r.help=true;q.hints=2;support(p,q,q,'hint',meta);save();return show()}
   support(p,q,q,'example',meta,example)
   const next=alternative(example,make,x=>exposed(p,x)||queue().some(y=>identity(y)===identity(x)))?.q
   if(next){
    Object.assign(q,next,{ticket:null,hints:0,transfer:true})
    r.draft='';r.help=false
   }else r.help=true
   q.example=example
  }
  save();show()
 }
 if(a==='skip')submit(true);
 if(a==='next')next();
});
go(location.hash==='#progress'?2:location.hash==='#assess'?1:0);
