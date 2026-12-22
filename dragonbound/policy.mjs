import {canonical,day} from './progress.mjs'

export const defaults={mode:'free',subjects:[],realms:[],dungeons:[],skills:[],min:1,max:5,
 minutes:18,target:0,weights:[40,30,30],from:'',until:'',weekdays:[],expires:0}
const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max
const names=xs=>Array.isArray(xs)&&xs.length<=120&&xs.every(x=>typeof x==='string'&&/^[a-zA-Z0-9-]{1,64}$/.test(x))
const date=s=>s===''||typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))
export function validatePlan(input){
 const v=Object.fromEntries(Object.keys(defaults).map(k=>[k,input[k]??defaults[k]]))
 if(!['free','guided','focused'].includes(v.mode)||!names(v.subjects)||!names(v.realms)||!names(v.dungeons)||!names(v.skills)||
    !v.subjects.every(x=>['Maths','English'].includes(x))||!integer(v.min,1,5)||!integer(v.max,v.min,5)||
    !integer(v.minutes,1,60)||!integer(v.target,0,50)||!Array.isArray(v.weights)||v.weights.length!==3||
    !v.weights.every(x=>integer(x,0,100))||v.weights.reduce((a,b)=>a+b,0)!==100||
    !date(v.from)||!date(v.until)||v.from&&v.until&&v.from>v.until||!integer(v.expires,0,Number.MAX_SAFE_INTEGER)||
    !Array.isArray(v.weekdays)||!v.weekdays.every(x=>integer(x,0,6)))throw Error('Check the dates, levels and targets. Quest percentages must add to 100.')
 v.skills=[...new Set(v.skills.map(canonical))]
 return v
}
export function planFor(p,now=Date.now()){
 const config=p.learning?.plan
 if(!config)return defaults
 const today=day(now)
 if(config.expires&&config.expires<=now||config.from&&today<config.from||config.until&&today>config.until||
  config.weekdays.length&&!config.weekdays.includes(new Date(today).getUTCDay()))return defaults
 return config
}
export const subjectOf=k=>Number.isInteger(Number(k))?'Maths':'English'
const realmNames=['Dunewatch','Emberfall','Frostveil','Elderwood','Crystaldeep','Stormreach','Voidlands']
export const realmFor=k=>{
 if(subjectOf(k)==='English')return ({grammar:'Frostveil',spelling:'Stormreach',reading:'Crystaldeep',vocab:'Elderwood',inference:'Dunewatch',craft:'Emberfall'})[k]||'Voidlands'
 const i=+k
 return realmNames[i>=92?6:i>=84?1:i>=77?0:i>=68?3:i>=21?5:[6,7,9,10,11,12,13,14,15,20].includes(i)?4:2]
}
export function levelRange(p,k,now){
 const plan=planFor(p,now),cap=subjectOf(k)==='English'?3:5
 return plan.mode==='focused'?[plan.min,Math.min(cap,plan.max)]:[1,cap]
}
export function inScope(plan,k,{realm,dungeon,level,catalog={}}={}){
 if(plan.mode!=='focused')return true
 const subject=subjectOf(k),id=canonical(k)
 if(plan.subjects.length&&!plan.subjects.includes(subject))return false
 if(plan.realms.length&&!plan.realms.includes(realm||realmFor(k)))return false
 if(plan.dungeons.length){
  if(dungeon&&!plan.dungeons.includes(dungeon))return false
  if(!dungeon&&!plan.dungeons.some(d=>catalog[d]?.skills?.some(x=>canonical(x)===id)||
    subject==='English'&&catalog[d]?.realm===realmFor(k)))return false
 }
 if(plan.skills.length&&!plan.skills.includes(id))return false
 if(subject==='English'&&plan.min>3)return false
 return level==null||level>=plan.min&&level<=plan.max
}
