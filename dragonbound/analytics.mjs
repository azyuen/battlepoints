import {canonical,day,estimate,DAY} from './progress.mjs'
import {level,title,subject,escape as h} from './learning.mjs'
import {allSkills,recommendations,locationFor,progress} from './quests.mjs'

const dateOf=t=>new Date(t).toISOString().slice(0,10)
export function period(date,unit){
 if(unit==='month')return date.slice(0,7)
 if(unit==='week'){
  const d=new Date(date)
  return dateOf(d.getTime()-(d.getUTCDay()+6)%7*DAY)
 }
 return date
}
export function trends(db,{unit='day',from='',to='9999',sub='Both',mode='Both'}={}){
 const groups=new Map()
 for(const [code,v] of Object.entries(db.snapshots||{})){
  const [date,source,area,tier]=code.split('/')
  if(date<from||date>to||sub!=='Both'&&sub!==area||mode!=='Both'&&mode!==source)continue
  const start=period(date,unit),key=[start,source,area,tier].join('/')
  if(!groups.has(key))groups.set(key,{start,source,area,tier,attempts:0,independent:0,correct:0,assisted:0,assistedCorrect:0,sec:0})
  const r=groups.get(key)
  for(const k of ['attempts','independent','correct','assisted','assistedCorrect','sec'])r[k]+=v[k]||0
 }
 return [...groups.values()].sort((a,b)=>b.start.localeCompare(a.start)||a.source.localeCompare(b.source)||a.area.localeCompare(b.area)||a.tier-b.tier)
}
export const percent=v=>v==null?'—':Math.round(v*100)+'%'
const fraction=(n,d)=>d?n+'/'+d+' · '+percent(n/d):'—'
export function action(a){
 if(a.due)return 'Try a fresh check from memory.'
 if(a.consolidate||a.attempts&&!a.proficient)return 'Practise the first step, then try a new problem.'
 if(a.mastered)return 'Extend the skill or revisit on '+day(a.next)+'.'
 if(a.proficient)return 'Try a different context on another day.'
 return 'Start with an independent check.'
}
export function overview(p,now=Date.now()){
 const rows=allSkills.map(k=>{
  const a=estimate(p.learning,k,now)
  return {k,title:title(k),subject:subject(k),level:level(p,k),...a,action:action(a)}
 })
 const count=key=>rows.reduce((n,r)=>n+r[key],0)
 return {rows,attempts:count('attempts'),independent:fraction(count('correct'),count('independent')),
  assisted:fraction(count('assistedCorrect'),count('assisted')),active:count('sec'),
  combat:(p.activity||[]).filter(a=>a.type==='bp').reduce((n,a)=>n+Number(a.seconds||0),0),
  assessed:rows.filter(a=>a.attempts).length,mastered:rows.filter(a=>a.status==='Mastered').length,
  consolidation:rows.filter(a=>a.due||a.consolidate||a.attempts&&!a.proficient).length}
}
export function exportData(p,now=Date.now()){
 const db=p.learning||{}
 return {schema:3,generated:new Date(now).toISOString(),timeZone:'Australia/Melbourne',
  overview:overview(p,now),assignment:progress(p,now),recommendations:recommendations(p,now),events:db.events||[],
  assistance:db.support||[],sessions:db.sessions||[],daily:trends(db),weekly:trends(db,{unit:'week'}),
  monthly:trends(db,{unit:'month'}),portfolio:db.portfolio||[],activity:p.activity||[],
  encounters:p.encounters||[],legacySkills:p.skills,legacyAssessments:p.assessments||[]}
}
const classification=e=>e.ok==null?'Writing':e.skipped||e.expired?'Skipped':e.conflicted?'Conflicting evidence':
 e.repeat?'Repeat practice':e.assessment?e.initial?'Independent then guided':e.reassessment?'Independent reassessment':'Independent':'Guided practice'
function csvField(value){
 let v=String(value??'')
 if(/^[\s]*[=+@-]/.test(v))v="'"+v
 return '"'+v.replaceAll('"','""')+'"'
}
export function csv(p){
 const db=p.learning||{}
 const lines=[['Record','Date (Melbourne)','Mode','Subject','Skill','Level','Context','Question','First response','Final response','Expected','Classification','Hints','Examples','Revealed','Seconds','Status','Retention','Attempts','Independent attempts','Independent correct','Assisted attempts','Assisted correct','Review due','Confidence','Next action']]
 for(const e of db.events||[])lines.push(['Response',day(e.at),e.mode,subject(e.k),title(e.k),e.level,e.context,
  questionText(e),e.initial??e.answer,e.answer,e.expected,classification(e),e.hints,e.demos,!!e.revealed,e.sec,e.status,e.retention,Number(e.ok!=null&&!e.skipped&&!e.expired),
  Number(!!e.assessment),Number(!!e.independent),Number(!!(e.help||e.initial)),Number(!!((e.help||e.initial)&&e.ok))])
 for(const e of db.support||[])lines.push(['Help',day(e.at),e.mode,subject(e.k),title(e.k),e.level,'',e.prompt,'','','',e.kind])
 for(const r of trends(db))lines.push(['Daily',r.start,r.source,r.area,'',r.tier,'','','','','','','','','',r.sec,'','',r.attempts,r.independent,r.correct,r.assisted,r.assistedCorrect])
 for(const r of overview(p).rows)lines.push(['Skill',r.last?day(r.last):'','',r.subject,r.title,r.level,'','','','','','',r.hints,r.demos,r.reveals,r.sec,r.status,
  fraction(r.retained,r.retention),r.attempts,r.independent,r.correct,r.assisted,r.assistedCorrect,r.next?day(r.next):'',r.confidence+'%',r.action])
 return '\uFEFF'+lines.map(row=>Array.from({length:lines[0].length},(_,i)=>csvField(row[i])).join(',')).join('\r\n')
}
function questionText(e){
 return [e.passage,e.prompt,e.options?.join(' / '),e.diagram&&JSON.stringify(e.diagram)].filter(Boolean).join('\n')
}
export function downloadReport(p,format){
 const link=document.createElement('a'),isCsv=format==='csv'
 const body=isCsv?csv(p):JSON.stringify(exportData(p),null,2)
 link.href=URL.createObjectURL(new Blob([body],{type:isCsv?'text/csv;charset=utf-8':'application/json'}))
 link.download='dragonbound-learning-'+day(Date.now())+'.'+format
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),1500)
}
const mins=sec=>sec<60?sec+' s':Math.round(sec/60)+' min'
const details=(name,body)=>'<details><summary>'+h(name)+'</summary>'+body+'</details>'
const metric=(label,value)=>'<div><small>'+label+'</small><strong>'+h(value)+'</strong></div>'
export function summaryHTML(p){
 const o=overview(p),today=progress(p)
 return '<section class="panel pad"><h2>Learning overview</h2><div class="learning-metrics">'+
  metric('Questions',o.attempts)+metric('Independent',o.independent)+metric('Assisted',o.assisted)+
  metric('Active learning',mins(o.active))+metric('BP combat',mins(o.combat))+
  metric('Skills assessed',o.assessed)+metric('Mastered',o.mastered)+metric('Consolidate or review',o.consolidation)+
  '</div><h3>Today’s quest · '+(today.complete?'Session finished':'In progress')+'</h3>'+
  '<p>'+today.correct+' independent successes'+(today.quest.target?' of '+today.quest.target+' requested':'')+' · '+mins(today.sec)+' of '+today.quest.minutes+' min'+
  (today.deferred.length?'<br>Saved for another day · '+today.deferred.map(k=>h(title(k))).join(', '):'')+'</p>'+
  '<p class="meta">All recorded sessions. An independent first miss and a supported correction can appear in both rates. Repeats never add independent credit.</p>'+
  '<div class="actions"><button id="csv-report">Download CSV</button><button id="json-report">Download JSON</button></div></section>'
}
export function insights(p,filters,rows,prev){
 const db=p.learning||{},o=overview(p)
 const summary=a=>a.length?a.length+' activities · '+mins(a.reduce((s,e)=>s+e.sec,0))+' · '+fraction(a.filter(e=>e.independent).length,a.filter(e=>e.assessment).length)+' independent':'No recorded evidence'
 const table=trends(db,filters).map(r=>'<tr><td>'+h(r.start)+'</td><td>'+h(r.source)+' '+h(r.area)+'</td><td>'+h(r.tier)+'</td><td>'+
  fraction(r.correct,r.independent)+'</td><td>'+fraction(r.assistedCorrect,r.assisted)+'</td><td>'+mins(r.sec)+'</td></tr>').join('')
 const recs=recommendations(p).filter(v=>filters.sub==='Both'||subject(v.k)===filters.sub).slice(0,4)
 const sessions=[...new Set(rows.map(r=>r.session))].reverse()
 return '<h3>'+summary(rows)+'</h3><p>Previous matching period · '+summary(prev)+'</p><h3>Practice suggestions</h3>'+
  recs.map(r=>'<div class="learning-suggestion"><div><strong>'+h(title(r.k))+'</strong><p>'+h(r.reason)+'</p><small>'+h(r.realm)+' · '+h(r.name)+' · Level '+r.level+' · 5 min</small></div><button data-assign="'+h(r.k)+'">Assign today</button></div>').join('')+
  '<p class="meta">Assign today replaces the current plan with three independent questions or five minutes of focused practice through today. PIN required.</p>'+
  '<h3>Progress by difficulty</h3><p>Compare the same level and subject across dates. Moving up a level changes the task. Weekly rows start on Monday.</p>'+
  (table?'<div class="tablewrap"><table><thead><tr><th>Period</th><th>Module</th><th>Level</th><th>Independent</th><th>Assisted</th><th>Active</th></tr></thead><tbody>'+table+'</tbody></table></div>':'<p>No submissions in this period.</p>')+
  details('Question and answer history',rows.slice().reverse().map(e=>'<article class="question-entry"><strong>'+h(new Date(e.at).toLocaleString('en-AU',{timeZone:'Australia/Melbourne'}))+
   ' · '+h(title(e.k))+' · L'+h(e.level)+'</strong><p>'+h(e.mode)+' · '+h(e.context)+' · '+mins(e.sec)+' · '+classification(e)+'</p>'+
   '<p style="white-space:pre-line">'+h(questionText(e))+'</p><p>Response · '+h(e.initial?e.initial+' → ':'')+h(e.answer||'Skipped')+
   '<br>Expected · '+h(e.expected??'Reader assessment')+'</p><small>'+h(e.hints||0)+' hints · '+h(e.demos||0)+' examples'+(e.revealed?' · solution shown':'')+
   (e.retention!=null?e.retention?' · retained':' · review again':'')+'</small></article>').join(''))+
  details('Help requests', (db.support||[]).filter(e=>day(e.at)>=filters.from&&day(e.at)<=filters.to&&(filters.mode==='Both'||e.mode===filters.mode)&&(filters.sub==='Both'||subject(e.k)===filters.sub)).reverse()
   .map(e=>'<p>'+day(e.at)+' · '+h(e.mode)+' · '+h(title(e.k))+' · '+h(e.kind)+'<br>'+h(e.prompt)+'</p>').join(''))+
  details('Sessions',sessions.map(id=>{
   const data=rows.filter(e=>e.session===id),entry=db.sessions.find(s=>s.id===id)
   return '<p>'+day(data[0].at)+' · '+h(data[0].mode)+' · '+summary(data)+' · '+(entry?entry.complete?'Completed':'Ended early':p.history.some(x=>x.id===id)?'Completed':'Open or unrecorded')+'</p>'
  }).join(''))+
  '<h3>Skill record</h3><p class="meta">Current estimates across all modules. Recent uses five independent checks. The confidence score reflects the amount and variety of evidence.</p>'+
  ['Maths','English'].filter(s=>filters.sub==='Both'||filters.sub===s).map(s=>details(s+' skills',o.rows.filter(r=>r.subject===s)
   .sort((a,b)=>b.attempts-a.attempts).map(r=>{
    const selected=rows.filter(e=>canonical(e.k)===String(r.k)&&e.assessment)
    return details(r.title+' · '+r.status+' · L'+r.level,
     '<p>'+h(r.action)+' '+h(locationFor(r.k).name)+'</p><p>Independent · '+fraction(r.correct,r.independent)+'<br>Assisted · '+fraction(r.assistedCorrect,r.assisted)+
     '<br>Recent · '+percent(r.recent)+' · Lifetime · '+percent(r.historical)+' · Selected period · '+fraction(selected.filter(e=>e.independent).length,selected.length)+
     '</p><p>'+r.distinct+' distinct questions · '+r.incorrect+' misses · '+r.hints+' hints · '+r.demos+' examples · '+r.reassessments+' fresh checks · '+r.reveals+' reveals</p>'+
     '<p>Retention · '+fraction(r.retained,r.retention)+' · Evidence confidence '+r.confidence+'%<br>Last practice · '+(r.last?day(r.last):'—')+' · Review · '+(r.next?day(r.next):'—')+'</p>'+
     Object.entries(r.levels).map(([l,a])=>'<p>Level '+h(l)+' · '+fraction(a.correct,a.independent)+' independent</p>').join('')+
     Object.entries(r.contexts).map(([c,a])=>'<p>'+h(c)+' · '+fraction(a.correct,a.independent)+'</p>').join('')+
     Object.entries(r.misconceptions).map(([error,n])=>'<p>'+h(error)+' × '+n+'</p>').join(''))
   }).join(''))).join('')
}
