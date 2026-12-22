import {day,canonical} from './progress.mjs'

// Receipts and wallet are saved together, and only receipt keys are unioned
// during conflict resolution. Never replay a payout when rebuilding evidence.
export function reserve(p,...keys){
 const db=p.learning??={schema:3,events:[],sessions:[],portfolio:[],guided:{},settings:{}}
 const claims=db.claims??={}
 if(keys.some(key=>Object.hasOwn(claims,key)))return false
 for(const key of keys)claims[key]=true
 return true
}
export function grant(p,book,receipt){
 const date=day(receipt.at),keys=['session:'+receipt.session]
 if(receipt.chest){
  const previous=[...(p.maths?.rewards||[]),...(p.english?.rewards||[])]
  if(previous.some(x=>x.chest&&day(x.at)===date))return
  keys.push('scholar:'+date)
 }
 if(!reserve(p,...keys))return
 ;(book.rewards??=[]).push(receipt)
 p.bp+=receipt.bp
 p.xp+=receipt.xp
 return receipt
}
export function recognise(p,e){
 if(!e.independent||e.repeat||e.conflicted)return
 const key=canonical(e.k),date=day(e.at)
 const rewards=[]
 if(e.newMastery)rewards.push(['Mastery',key,10])
 if(e.retention)rewards.push(['Retention',key+date,4])
 if(e.improved)rewards.push(['Improvement',key+date,2])
 for(const [kind,id,bp] of rewards){
  if(!reserve(p,'bonus:'+kind+':'+id))continue
  p.bp+=bp;p.xp+=bp*2
  ;(e.bonuses??=[]).push({kind,bp,xp:bp*2})
 }
}
export function participation(p,book,session,rows,at=Date.now()){
 const genuine=rows.filter(r=>r.ok&&!r.repeat&&(r.help||r.initial)&&r.sec>=3)
 if(genuine.length<2||!reserve(p,'participation:'+day(at)))return
 return grant(p,book,{session,kind:'Practice together',day:new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Melbourne',dateStyle:'short'}).format(at),at,ids:[],bp:2,xp:4,chest:false})
}
export function roomReward(t,passed,perfect,multiplier,hints,demos){
 const independent=t.answers.filter(a=>a.independent)
 const repeat=t.answers.every(a=>a.repeat)
 const easy=t.level<=2&&independent.length&&independent.every(a=>a.previouslyMastered&&!a.retention&&!a.improved)
 const limited=!!(passed&&(repeat||easy||!independent.length))
 const xp=!passed?0:repeat?1:limited?3:Math.max(5,10*multiplier-Math.min(2,2*(hints+demos)))
 const coins=!passed||limited?0:Math.max(1,4*multiplier-Math.min(3,3*(hints+demos)))
 return {xp,coins,limited,completion:!passed?'practice':independent.length>=t.required?'independent':'assisted'}
}
