import {defaults,validatePlan} from './policy.mjs'
import {log,escape as h,title,day} from './learning.mjs'
import {catalog,allSkills,recommendations} from './quests.mjs'
import {verifyParentPin} from './school-combat.mjs'
import {endpoint} from './parent-api.mjs'

export async function parentAccess(p,cloud,pin){
 if(!pin)throw Error('A parent PIN is required.')
 if(endpoint)await cloud.override(pin)
 else if(!await verifyParentPin(p.schoolCombatPin,pin))throw Error('Incorrect PIN.')
}
export function editor(root,p,cloud,save){
 const current=p.learning?.plan||defaults
 const field=(name,label,min,max,value=current[name])=>'<label>'+label+'<input type="number" name="'+name+'" min="'+min+'" max="'+max+'" value="'+value+'" required></label>'
 const multi=(name,caption,options)=>'<label>'+caption+'<select name="'+name+'" multiple size="'+Math.min(5,options.length)+'">'+options.map(([id,label])=>
  '<option value="'+h(id)+'"'+(current[name].map(String).includes(String(id))?' selected':'')+'>'+h(label)+'</option>').join('')+'</select></label>'
 const labels=xs=>xs.map(x=>[x,x])
 const regions=[...new Set(Object.values(catalog).map(d=>d.realm))]
 root.innerHTML='<details class="panel pad"><summary>Adventure settings · '+({free:'Free Adventure',guided:'Guided Adventure',focused:'Focused Training'})[current.mode]+'</summary>'+
  '<form id="plan-form"><p>Free Adventure keeps normal unlocks. Guided Adventure opens exploration after today’s quest. Focused Training stays within the selected activities until the schedule ends or you release it.</p>'+
  '<div class="report-fields"><label>Learning mode<select name="mode"><option value="free">Free Adventure</option><option value="guided">Guided Adventure</option><option value="focused">Focused Training</option></select></label>'+
  field('minutes','Active minutes per day',1,60)+field('target','Independent target (0 for automatic)',0,50)+'</div>'+
  '<p>Quest allocation · percentages must total 100</p><div class="report-fields">'+['Foundations','Review','Extension'].map((s,i)=>field('weight',s+' %',0,100,current.weights[i])).join('')+'</div>'+
  '<fieldset><legend>Focused Training</legend><p>Leave a list empty to include all. Selections across lists must overlap. Choose a skill to practise it directly from any daily quest.</p><div class="report-fields">'+
  multi('subjects','Subjects',labels(['Maths','English']))+multi('realms','Realms',labels(regions))+
  multi('dungeons','Dungeons',Object.entries(catalog).map(([key,v])=>[key,v.title]))+
  multi('skills','Skills',allSkills.map(k=>[k,title(k)]))+field('min','Minimum level',1,5)+field('max','Maximum level',1,5)+'</div></fieldset>'+
  '<fieldset><legend>Schedule · Melbourne time</legend><p>Leave blank for manual release. A duration starts when saved.</p><div class="report-fields">'+
  '<label>First day<input type="date" name="from" value="'+h(current.from)+'"></label><label>Last day<input type="date" name="until" value="'+h(current.until)+'"></label>'+
  field('duration','Duration in minutes (0 for none)',0,525600,Math.ceil(Math.max(0,current.expires-Date.now())/60000))+
  multi('weekdays','Repeat on selected days',['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].map((s,i)=>[i,s]))+'</div></fieldset>'+
  '<div class="actions"><button class="primary">Save with PIN</button><button type="button" id="release-plan">Release to Free Adventure</button></div></form>'+
  '<p role="status" id="plan-status"></p></details>'
 const form=root.querySelector('form'),status=root.querySelector('#plan-status')
 form.elements.mode.value=current.mode
 async function commit(input){
  try{
   const plan=validatePlan(input)
   if(plan.mode==='focused'&&!recommendations({...p,learning:{...p.learning,plan:{...plan,from:'',until:'',weekdays:[],expires:0}}}).length)
    throw Error('These selections leave no activities. Check the subject, dungeon, difficulty and skill together.')
   if(!endpoint&&!p.schoolCombatPin)throw Error('Set your parent PIN in school controls first.')
   const pin=prompt('Parent PIN to save this learning assignment')
   if(!pin)return
   if(!endpoint)await parentAccess(p,cloud,pin)
   await cloud.setPlan(plan,pin)
   const db=log(p)
   db.plan=plan
   db.policyAt=Date.now()
   delete db.quest
   save()
   editor(root,p,cloud,save)
   root.querySelector('details').open=true
   root.querySelector('#plan-status').textContent='Saved · '+day(Date.now())+(cloud.status().signedIn?' · Syncing with your account.':' · Saved on this device.')
  }catch(e){status.textContent=e.message;root.querySelector('details').open=true}
 }
 form.onsubmit=e=>{
  e.preventDefault()
  const data=new FormData(form),input=Object.fromEntries(data)
  for(const key of ['subjects','realms','skills','dungeons'])input[key]=data.getAll(key)
  for(const key of ['min','max','target','minutes'])input[key]=Number(input[key])
  input.weekdays=data.getAll('weekdays').map(Number)
  input.weights=data.getAll('weight').map(Number)
  input.expires=+input.duration?Date.now()+60000*Number(input.duration):0
  void commit(input)
 }
 root.querySelector('#release-plan').onclick=()=>commit(defaults)
 return k=>commit({...current,mode:'focused',skills:[String(k)],subjects:[],realms:[],dungeons:[],min:1,max:5,
  target:3,minutes:5,from:day(Date.now()),until:day(Date.now()),weekdays:[],expires:0})
}
