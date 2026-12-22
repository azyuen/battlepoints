import {bank} from './english-bank.mjs'
import {title,escape,choose,level} from './learning.mjs'
export const bankSkill=b=>['ideas',/Inference|Reasoning|Assumption|Evaluation|Evidence|Interpretation/.test(b.k)?'inference':'reading',b.k==='Sentence craft'?'craft':'writing','grammar','vocab','spelling'][b.m]
export const themes=['inference','craft','grammar','vocab','reading','spelling','inference']
const cases=[
 ['boats','the jetty','a ramp','wheelchair users could board','three visitors boarded independently'],
 ['books','the library','a return chute','borrowers could return books after closing','ten books came back overnight'],
 ['trees','the park','a water tank','seedlings could survive drought','all twelve saplings survived February'],
 ['bikes','the school','a covered rack','seats would stay dry','no seats were wet after the storm'],
 ['lamps','the path','a solar panel','walkers could see the steps','the lights stayed on until dawn'],
 ['birds','the reserve','a viewing hide','visitors could watch without disturbing nests','two wrens nested beside the hide'],
 ['buses','the station','a timetable','passengers could plan connections','fewer travellers missed the last bus'],
 ['seeds','the garden','a fence','rabbits would stay out','no new leaves were bitten'],
 ['benches','the square','a shade sail','people could rest in summer','six people sat there at noon']
]
const meanings=[
 ['crept','moved quietly','The fox ___ past the sleeping dog.'],['persistent','unwilling to give up','Despite ten failures, she was ___.'],
 ['fragile','easily broken','Wrap the ___ glass carefully.'],['reluctant','unwilling','He was ___ to leave his friends.'],
 ['precise','exact','The engineer needed a ___ measurement.'],['scarce','in short supply','Water became ___ during the drought.'],
 ['tentative','subject to change','Our plan is ___ until we see the forecast.'],['impartial','fair to both sides','The judge must remain ___.'],
 ['ambiguous','open to more than one interpretation','The instructions were ___ so we asked for clarification.']
]
export function language(k,L,seed){
 const i=seed%cases.length,[noun,place,change,why,fact]=cases[i]
 const rotate=a=>a.slice(seed%a.length).concat(a.slice(0,seed%a.length))
 const question=(prompt,answer,hint,options,passage='',extra={})=>({k,level:L,prompt,answer,hint,options,passage,...extra})
 const list=bank.filter(b=>bankSkill(b)===k&&b.l===L&&b.a.length)
 if(list.length&&(k==='spelling'||seed%5<2)){
  const b=list[(seed>>>8)%list.length]
  if(k==='spelling'){
   const w=b.a[0]
   const letters=[...w]
   let z=seed
   for(let j=letters.length-1;j>0;j--){
    z=(Math.imul(z,1664525)+1013904223)>>>0
    const n=z%(j+1)
    ;[letters[j],letters[n]]=[letters[n],letters[j]]
   }
   if(letters.join('')===w)letters.push(letters.shift())
   return {...question(b.q+' Unscramble '+letters.join(' · ')+'.',w,b.h),tiles:letters.join(''),bankId:b.id}
  }
  return {...question(b.q,b.a[0],b.h,rotate(b.a),b.t),bankId:b.id}
 }
 if(k==='grammar'){
  const text=L===1?'Are the '+noun+' ready?':L===2?'The '+noun+' are near '+place+'.':'Although it was late, the '+noun+' were still there.'
  return question('Restore capitals, punctuation and agreement. '+text.toLowerCase().replace(/[?,.]/g,'').replace(' are near',' is near').replace(' were ',' was '),text,'Check the opening capital, plural verb and end mark. Separate an introductory clause with a comma.',null,'',{exact:true})
 }
 if(k==='vocab'){
  const [word,meaning,line]=meanings[(i+3*(L-1))%9]
  return question(line+' Supply the word meaning “'+meaning+'” ('+word[0]+'…, '+word.length+' letters).',word,'Build the word from '+word.split('').reverse().join(' · ')+'.')
 }
 const claim='We added '+change+' at '+place
 const gap=['did not record how many people boarded before the change','kept no earlier figures for book returns','never counted saplings in the previous summer','had no record of damp seats before the rack was built','did not measure how long the old lights lasted','had not counted nesting birds before the hide was built','had no earlier figures for missed connections','had not counted damaged leaves beforehand','had no observations from before the shade was added'][i]
 const passage=claim+' so '+why+'. In the first week, '+fact+'. '+(L>1?'A local paper called the project a complete success. ':'')+(L>2?'The council '+gap+'.':'')
 if(k==='craft'){
  const parts=['We should keep '+change+' at '+place+'.','The aim was clear: '+why+'.','For instance, '+fact+'.']
  if(L>=2)parts.push('Even so, a single week cannot show whether the benefit will last.')
  if(L>=3)parts.push('We should therefore repeat the observations next term.')
  const order=parts.map((_,index)=>index)
  let z=seed
  for(let j=order.length-1;j>0;j--){
   z=(Math.imul(z,1664525)+1013904223)>>>0
   const swap=z%(j+1)
   ;[order[j],order[swap]]=[order[swap],order[j]]
  }
  const letters='ABCDE'
  const answer=parts.map((_,index)=>letters[order.indexOf(index)]).join('')
  const plan=['recommendation','purpose','observation','limitation','next step'].slice(0,parts.length)
  return question('Arrange the argument. Tap the letters in order: '+plan.join(' → ')+'.',answer,
   'Start with what should happen. Look for the example that supports the aim.'+(L>1?' “Even so” signals a limitation.':''),null,
   order.map((index,j)=>letters[j]+' · '+parts[index]).join('\n'))
 }
 const inference=k==='inference'
 const target=inference?L===1?why:L===2?fact:gap:L===1?change:L===2?place:fact
 return question(inference?['','Copy the intended benefit after “so”.','Quote the observation that could support the newspaper’s opinion.','Which words after “The council” reveal why a comparison is unreliable?'][L]:['','What was added? Include the article.','Where was the change made? Include the article.','Copy the observation, leaving out the time phrase.'][L],target,'Use the exact words. Distinguish an aim from a measured result.',null,passage)
}
export function accepts(q,value){
 const clean=x=>String(x).trim().replace(/\s+/g,' ')
 const normal=x=>q.exact?clean(x):clean(x).toLowerCase().replace(/[.!]$/,'')
 return normal(q.answer)===normal(value)
}
export function languageRoom(base,t,seed){
 const q=language(t.language,t.level,seed)
 return {name:title(q.k),scene:base.scene,clue:base.clue,skill:[t.skill],difficulty:t.level,english:q,
 story:(q.passage?'<span style="white-space:pre-line">'+escape(q.passage)+'</span><br><br>':'')+escape(q.prompt),
 hint:q.hint,guide:q.hint,validate:d=>accepts(q,d[0]),fields:[{label:'Your answer',type:q.options?'select':'text',options:q.options,value:q.answer}]}
}
export function roomSkill(p,realm){
 const focus=themes[realm],pool=realm===6?['inference','reading','grammar','craft','vocab','spelling']:[focus,focus,focus,focus, ...({grammar:['craft'],craft:['inference'],vocab:['spelling'],reading:['inference'],spelling:['vocab'],inference:['reading']}[focus])]
 return choose(p,pool)
}

// The text field remains editable for keyboard and assistive technology users.
export function attachTiles(input,q){
 if(!input||!q||!['craft','spelling'].includes(q.k)||q.options)return
 const letters=q.k==='craft'?'ABCDE'.slice(0,q.answer.length):q.tiles||q.answer.split('').sort().join('')
 const box=document.createElement('div')
 box.className='letter-tiles'
 box.style.cssText='display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-block:8px'
 const update=value=>{
  input.value=value
  input.dispatchEvent(new Event('input',{bubbles:true}))
 }
 const add=(label,fn)=>{
  const b=document.createElement('button')
  b.type='button';b.textContent=label;b.onclick=fn
  b.style.cssText='min-width:42px;min-height:44px;padding:6px;flex:0 0 auto'
  box.append(b)
  return b
 }
 const tiles=[...letters].map(letter=>add(letter,()=>update(input.value+letter)))
 add('Undo',()=>update(input.value.slice(0,-1)))
 function sync(){
  let used=input.value.toLowerCase()
  tiles.forEach(b=>{
   const ch=b.textContent.toLowerCase()
   b.disabled=used.includes(ch)
   used=used.replace(ch,'')
  })
 }
 sync()
 input.addEventListener('input',sync)
 input.closest('label').insertAdjacentElement('afterend',box)
}
