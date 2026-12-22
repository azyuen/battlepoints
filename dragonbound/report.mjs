import {summaryHTML,insights,downloadReport} from './analytics.mjs'
import {allSkills} from './quests.mjs'
import {editor} from './parent-plan.mjs'
import {endpoint,reviewEnabled} from './parent-api.mjs'
import {realms} from './content.mjs'
import {groups as priorityGroups,escape as h,day,log,subject,title} from './learning.mjs'
import {portfolio,rubric,readerEditor,updateWriting} from './workshop.mjs'
import {verifyParentPin} from './school-combat.mjs'
const dateOffset=(date,n)=>new Date(Date.parse(date)+n*86400000).toISOString().slice(0,10)
const option=(v,text)=>'<option value="'+h(v)+'">'+h(text)+'</option>'
const weights={0:'Off',0.3:'Low',1:'Normal',4:'High'}
export function report(root,p,save,cloud){
 const db=p.learning||log({}),today=day(Date.now())
 const get=id=>root.querySelector('#'+id)
 const controls=['Maths','English','combat','minutes',...realms.map(r=>r[0])]
 root.innerHTML=summaryHTML(p)+`<div id="parent-plan"></div><section class="panel pad"><h2>Learning across both modes</h2>
 <div class="report-fields"><label>Subject<select id="sub"><option>Both</option><option>Maths</option><option>English</option></select></label>
 <label>Mode<select id="mode"><option>Both</option><option>Dragonbound</option><option value="Hub">Learning Hub</option></select></label>
 <label>Trend<select id="trend"><option value="day">Daily</option><option value="week">Weekly</option><option value="month">Monthly</option></select></label><label>From<input type="date" id="from" value="${dateOffset(today,-6)}"></label><label>To<input type="date" id="to" value="${today}"></label></div>
 <div id="insights"></div><p class="meta">Rolling history of up to 480 responses from this update. Melbourne dates. Active time excludes hidden tabs and pauses after 45 seconds without interaction. Submitted activities only. Older reports below include play time.</p></section>
 <details class="panel pad"><summary>Priorities and restrictions</summary><p>Set a parent PIN under school controls before saving. Frequency applies to guided practice. Off pauses matching activities. Individual skills take precedence over groups.</p>
 <div class="report-fields"><label>Activity<select id="target">${controls.map(k=>option(k,k==='minutes'?'Learning minutes before combat':k)).join('')+Object.keys(priorityGroups).map(g=>option(g,g+' · group')).join('')+allSkills.map(k=>option(k,title(k))).join('')}</select></label>
 <label>Setting<select id="weight"></select></label>
 <label>Duration<select id="period"><option value="">Until changed</option><option value="0">Today</option><option value="6">One week</option><option value="month">One month</option><option value="custom">Custom expiry</option></select></label>
 <label id="custom" hidden>Last day<input id="until" type="date" min="${today}"></label></div>
 <button id="apply-rule">Save with PIN</button><p role="status" id="confirmation"></p><div id="rules"></div></details>`
 const assign=editor(get('parent-plan'),p,cloud,save)
 get('csv-report').onclick=()=>downloadReport(p,'csv')
 get('json-report').onclick=()=>downloadReport(p,'json')
 get('insights').onclick=async e=>{
  const k=e.target.dataset.assign
  if(k==null)return
  await assign(k)
  get('parent-plan').scrollIntoView({block:'center'})
 }
 function draw(){
  const from=get('from').value,to=get('to').value,sub=get('sub').value,mode=get('mode').value
  const view=get('insights')
  if(!from||!to||to<from){view.textContent='Choose a valid date range.';return}
  const prior=dateOffset(from,-1-(Date.parse(to)-Date.parse(from))/86400000)
  const all=db.events.filter(e=>(sub==='Both'||subject(e.k)===sub)&&(mode==='Both'||e.mode===mode))
  const rows=all.filter(e=>day(e.at)>=from&&day(e.at)<=to),prev=all.filter(e=>day(e.at)>=prior&&day(e.at)<from)
  view.innerHTML=insights(p,{from,to,mode,sub,unit:get('trend').value},rows,prev)+
    (sub!=='Maths'?portfolio(db.portfolio.filter(x=>x.versions.some(v=>day(v.at)>=from&&day(v.at)<=to))):'')
 }
 const submissions=db.portfolio.flatMap(piece=>piece.versions.map((v,i)=>({piece,v,i}))).reverse()
 if(submissions.length){
  const section=document.createElement('details')
  section.className='panel pad'
  section.innerHTML='<summary>Assess a writing submission</summary><select style="max-width:100%">'+submissions.map(({piece,v,i},index)=>option(index,piece.topic+' · '+(i?'Revision':'Original')+' · '+day(v.at))).join('')+'</select><div></div>'
  root.append(section)
  const select=section.querySelector('select')
  select.onchange=()=>{
   const {v}=submissions[+select.value],body=section.lastElementChild
   body.innerHTML='<p style="white-space:pre-wrap">'+h(v.text)+'</p>'+(v.reader?'Assessment saved. See the portfolio.':readerEditor(v))
   const form=body.querySelector('form')
   if(!form)return
   form.onsubmit=async e=>{
    e.preventDefault()
    const status=form.lastElementChild,data=new FormData(form)
    if(!endpoint&&!p.schoolCombatPin){status.textContent='Set your parent PIN first.';return}
    const pin=prompt('Parent PIN')
    if(!endpoint&&!await verifyParentPin(p.schoolCombatPin,pin)){status.textContent='Incorrect PIN.';return}
    try{
     await cloud.override(pin)
     const bands=Object.fromEntries(Object.keys(rubric).map((k,i)=>[k,data.get('band'+i)]))
     v.reader={at:Date.now(),bands,comment:data.get('comment')}
     updateWriting(db);save();draw();select.onchange()
    }catch(error){status.textContent=error.message}
   }
  }
  select.onchange()
 }
 if(endpoint&&reviewEnabled&&db.portfolio.length){
  const review=document.createElement('section')
  review.innerHTML='<h3>Optional AI reader</h3><p>With parent consent, send the latest revision and topic to OpenAI for feedback. Remove personal details first. Check the suggestions with a reader.</p><button>Request feedback with PIN</button><p role="status"></p>'
  root.append(review)
  review.querySelector('button').onclick=async()=>{
   const piece=db.portfolio.at(-1),version=piece.versions.at(-1),status=review.lastElementChild
   const pin=prompt('Parent PIN to send this writing for assessment')
   if(!pin)return
   try{
    const result=await cloud.review(pin,piece.topic,version.text)
    version.ai=result.feedback;save();draw();status.textContent='Saved in the portfolio.'
   }catch(e){status.textContent=e.message}
  }
 }
 for(const id of ['from','to','sub','mode','trend'])get(id).onchange=draw
 const describe=(k,v)=>k==='minutes'?v+' min':weights[v]
 function list(){
  get('rules').innerHTML=Object.entries(db.settings).map(([k,r])=>'<p>'+h(title(k))+' · '+h(describe(k,r.weight))+' · '+h(r.until?(r.until<today?'Expired ':'Through ')+r.until:'Until changed')+'</p>').join('')
 }
 get('target').onchange=()=>{
  const k=get('target').value
  get('weight').innerHTML=(k==='minutes'?[0,5,10,15,20,30,45,60]:controls.includes(k)?[0,1]:[0,.3,1,4]).map(v=>option(v,describe(k,v))).join('')
  get('weight').value=db.settings[k]?.weight??(k==='minutes'?0:1)
 }
 get('period').onchange=()=>get('custom').hidden=get('period').value!=='custom'
 get('apply-rule').onclick=async()=>{
  const msg=get('confirmation'),k=get('target').value,d=get('period').value
  const month=new Date(today),number=month.getUTCDate()
  month.setUTCMonth(month.getUTCMonth()+1)
  if(month.getUTCDate()!==number)month.setUTCDate(1)
  const until=d==='custom'?get('until').value:d==='month'?dateOffset(month.toISOString().slice(0,10),-1):d?dateOffset(today,+d):''
  if(d==='custom'&&until<today){msg.textContent='Choose a current or future expiry.';return}
  if(!endpoint&&!p.schoolCombatPin){msg.textContent='Set your PIN in school controls first.';return}
  const pin=prompt('Parent PIN')
  if(!endpoint&&!await verifyParentPin(p.schoolCombatPin,pin)){msg.textContent='Incorrect PIN.';return}
  const rule={weight:+get('weight').value,until}
  try{
   await cloud.setRule?.(k,rule,pin)
   log(p).policyAt=Date.now();log(p).settings[k]=rule;db.settings[k]=rule;save();list();msg.textContent='Saved '+title(k)
  }catch(e){msg.textContent=e.message}
 }
 get('target').onchange();list();draw()
}
