import {recordHelp} from './progress.mjs'
// The identity describes what the learner sees. Never include a random seed,
// session, module, skill alias, answer, or the order of multiple-choice options.
import {angles,time} from './math.mjs'
import {escape as h,log,uid} from './learning.mjs'

import {identity,legacyKey} from './identity.mjs'
export {identity,fingerprint} from './identity.mjs'
export const exposed=(p,q)=>p.learning?.seen?.[identity(q)]!==undefined||!!p.learning?.legacySeen?.[legacyKey(q)]
export function present(p,q,holder){
 const db=log(p),key=identity(q),seen=db.seen??={}
 if(holder.ticket?.key!==key)holder.ticket={key,id:uid()}
 const ticket=holder.ticket
 if(seen[key]===undefined)seen[key]=db.legacySeen?.[legacyKey(q)]?true:ticket.id
 if(seen[key]!==ticket.id&&!ticket.assisted)ticket.repeat=true
 return ticket
}
export function support(p,q,holder,kind,meta,example){
 const db=log(p),ticket=present(p,q,holder)
 ticket.assisted=true
 // Retain disclosures even after the detailed support log rotates.
 if(!ticket.repeat)db.seen[ticket.key]='guided'
 if(example&&db.seen[identity(example)]!==true)db.seen[identity(example)]='guided'
 recordHelp(db,meta,kind)
 const rows=db.support??=[]
 rows.push({id:uid(),at:Date.now(),kind,key:ticket.key,k:String(meta.k),...meta,
  prompt:q.english?.prompt||q.prompt||q.story,example:example&&identity(example)})
 if(rows.length>240)rows.shift()
}
const languageHints={
 grammar:'Check the subject and verb together. Read the sentence aloud for a pause or an end mark.',
 vocab:'Try the meaning in the gap. Which word has the right tone and fits the sentence?',
 spelling:'Say each syllable slowly. Check the vowel sounds, double letters and word ending.',
 craft:'Find the main point first. Then connect each supporting sentence to the point it explains.',
 reading:'Scan for the key words. Read the whole sentence around them before copying a phrase.',
 inference:'Separate what the writer has seen from what they think or hope. Find evidence for your idea.'
}
// Active hints deliberately do not read guide, hint, options, fields or answer.
// Legacy lesson authors sometimes used the solution as their guide.
export function hintFor(k,step=1){
 if(languageHints[k])return step===1?'Read the instruction again. What kind of word or evidence do you need?':languageHints[k]
 const i=Number(k)
 if(step===1)return i<=5||i>=16&&i<=19?'Find the starting point. Are you reading a time, measuring a gap or moving a hand?':
  i>=21&&i<=67?'Name the whole first. Which parts or groups belong to it?':'What are you finding? Pick out the useful facts and the unit for your answer.'
 if(i===16)return 'A quarter of an hour is fifteen minutes. For “to”, work backwards from the named hour.'
 if(i===17)return 'Check morning or afternoon. Count from midnight and keep the minutes unchanged.'
 if([0,1,2].includes(i))return 'The short hand moves gradually. Look back to the last hour it passed. Count minute marks from the top.'
 if([3,4,5,19].includes(i))return 'Break the journey at an hour mark. For a starting time, work backwards from the finish.'
 if(i===18)return 'Convert the whole minutes first. Keep any extra seconds separate until the end.'
 if(i===8)return 'Mark the starting date. Count the jumps between dates and check the length of each month.'
 if([6,7,15].includes(i))return 'Use one unit throughout. On a scale count the spaces between marks.'
 if([9,10,11].includes(i)||i>=68&&i<=76)return 'Sketch the shape or movement. Label each length or turn. Distinguish edges, covered space and stacked layers.'
 if([12,13,14,67].includes(i))return 'List the steps in order. Include waits or fees, then check every limit before choosing.'
 if([22,23,42,44,45].includes(i))return 'Keep the share unchanged by multiplying or dividing both numbers by the same factor.'
 if([25,30,31,39,63].includes(i))return 'Find how much one equal group holds, then count the groups you need.'
 if([20,52,53,54,55,56,57,58,59,65].includes(i))return 'Line up place values. Write the fraction or percentage in hundredths if that helps.'
 if(i>=21&&i<=66)return 'Draw equal strips. Label the size of each piece before counting or comparing pieces.'
 if(i>=77&&i<=83)return 'List the possibilities or readings. Count each one once. What changes after each choice?'
 if(i>=91)return 'Give the missing value a symbol. Work backwards one operation at a time, then substitute to check.'
 return 'Break the numbers into smaller chunks. Estimate the result and check by reversing the operation.'
}
const values=q=>q.fields?.map(f=>f.value)??[q.answer]
function normal(v){
 const f=String(v).match(/^(\d+)\/(\d+)$/)
 return f?String(+f[1]/+f[2]):String(v).trim().toLowerCase()
}
export function distinct(a,b){
 return identity(a)!==identity(b)&&JSON.stringify(values(a).map(normal))!==JSON.stringify(values(b).map(normal))
}
function shape(q){
 if(q.english)return shape(q.english)
 if(q.fields)return JSON.stringify(q.fields.map(f=>[f.type,f.unit,f.label]))
 return [!!q.options,!!q.passage,!!q.exact,q.unit].join('|')
}
// Same room, index, skill, tier and interaction. Prefer disjoint answers even
// for composite tasks where an invariant such as the weekday can recur.
export function alternative(active,generate,exclude=()=>false,seed=Math.random()*2**32){
 let fallback
 for(let i=0;i<128;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const q=generate(seed)
  if(shape(active)!==shape(q)||!distinct(active,q)||exclude(q))continue
  const match={q,seed}
  if(!values(q).some(v=>values(active).map(normal).includes(normal(v))))return match
  fallback??=match
 }
 return fallback
}
export function answerText(q){
 if(!q.fields)return q.answer+(!q.unit||q.unit.includes('fraction')||q.unit==='hh:mm'?'':' '+q.unit)
 return q.fields.map(f=>f.label+' · '+(f.type==='time'?time(f.value):f.type==='dial'?time(f.value).split(' ')[0]:f.value)+(f.unit?' '+f.unit:'')).join(' / ')
}
function equation(q,k){
 const text=q.prompt||q.story
 const [a,b,c,d]=text.match(/\d+(?:\.\d+)?/g)?.map(Number)||[]
 const ans=answerText(q)
 if(q.plan)return 'Compare a lift taken on the bell with charging first and waiting for the next bell. Add the ride, charging, rescue and shortest exit times.'
 if(q.clock!=null||q.diagram?.clock!=null){
  const t=q.clock??q.diagram.clock
  return 'The short hand has reached '+(Math.floor(t/60)%12||12)+'. The long hand shows '+Math.floor(t%60/5)+' groups of five and '+t%5+' extra minute marks. '+(q.guide||q.hint)
 }
 if(q.prompt&&q.id!=null){
  if([3,4,5].includes(q.id)){
   const mins=+q.answer,toHour=60-b
   return mins<toHour?d+' − '+b+' minutes':toHour+' minutes to the hour + '+(mins-toHour)+' more minutes'
  }
  if(q.id===8&&!text.includes('camp'))return '30 − '+a+' days remain in April. Take these from '+b+' to find the day in May.'
  if(q.id===7&&q.diagram)return q.diagram.scale*10+' ÷ 10 = '+q.diagram.scale+' per interval. Count '+q.diagram.mark+' intervals.'
  if(q.id===6)return a+' × 100 cm'
  if(q.id===18)return a+' × 60 + '+b+' seconds'
  if(q.id===9||q.id===69)return '2 × ('+a+' + '+b+') metres around the boundary'
  if(q.id===10)return a+' × '+b+' square metres'
  if(q.id===11)return a+' × '+b+' × '+c+' cubic centimetres'
  if(q.id===14)return '$'+c+' − ('+a+' × $'+b+') − $'+d
  if(q.id===16)return 'Count back fifteen minutes from '+a+' o’clock. Move to the previous hour and use 60 − 15 for the minutes.'
  if(q.id===17)return 'Keep the minutes. The afternoon hour is '+a+' + 12.'
  if([21,36,38].includes(q.id))return 'Put the '+b+' selected strips over the '+a+' equal strips. Simplify if possible.'
  if([22,42,44].includes(q.id))return 'The denominator scales by '+c+' ÷ '+b+' = '+c/b+'. Do the same to the numerator. '+a+' × '+c/b
  if([24,41,46].includes(q.id))return 'Compare equal counts of pieces. Each 1/'+b+' is larger than 1/'+d+', so choose the fraction with the larger pieces.'
  if([25,30,39].includes(q.id))return 'One part is '+a+' ÷ '+c+' = '+a/c+' km. Take '+b+' parts.'
  if([26,27,48,50].includes(q.id))return 'Both pieces have size 1/'+b+'. Keep that size and count the pieces. ('+a+(text.includes('−')?' − ':' + ')+c+') / '+b
  if([28,60].includes(q.id))return 'Each whole has '+c+' parts. ('+a+' × '+c+' + '+b+') / '+c
  if([31,63].includes(q.id))return 'One part is '+c+' ÷ '+a+' = '+c/a+'. The whole needs '+b+' parts.'
  if([33,61].includes(q.id))return 'Split each piece into '+d+' equal parts. ('+a+' × '+c+') / ('+b+' × '+d+')'
  if(q.id===49)return 'Split each 1/'+b+' into two. 2/'+d+' + 1/'+d+' = 3/'+d+'. Simplify if possible.'
  if([58,59,65].includes(q.id))return 'One per cent is $'+a+' ÷ 100. The saving is $'+a+' × '+b+' ÷ 100'+(q.id===58?'':'. Take that saving from $'+a+'.')
  if(q.id===68)return 'Leave out the starting corner and its two neighbours. '+a+' − 3'
  if(q.id===70&&text.includes('cut away'))return 'Whole rectangle minus missing square. '+a+' × '+b+' − '+c+' × '+c
  if(q.id===71)return 'The two angles add to a straight angle. 180° − '+a+'°'
  if(q.id===72)return 'Four quarter turns make one full turn. Keep '+a%4+' quarter turns and multiply by 90°.'
  if(q.id===74||q.id===75)return 'Move right along x and up along y. ('+a+' + '+c+', '+b+' + '+d+')'
  if(q.id===76)return 'Each layer has '+b+' × '+c+' cubes. Multiply by '+a+' layers.'
  if(q.id===92||q.id===98)return 'Subtract '+b+' on both sides. Then divide '+(c-b)+' by '+a+'.'
  if(q.id===99&&text.includes('tricycles'))return b+' − 2 × '+a+' extra wheels. Each extra wheel means one tricycle.'
 }
 if(/^(Reduce|Simplify) /i.test(q.sourcePrompt||text)&&a&&b&&ans.includes('/')){
  const divisor=a/Number(ans.match(/(\d+)\//)?.[1])
  if(Number.isInteger(divisor))return 'Divide both parts by their common factor. ('+a+' ÷ '+divisor+') / ('+b+' ÷ '+divisor+')'
 }
 return q.guide||q.hint||hintFor(k,2)
}
export function worked(q,k=q.k??q.id??q.skill?.[0]){
 return equation(q,k)+' → '+answerText(q)
}
function visual(q,k){
 const t=q.clock??q.diagram?.clock??(q.fields?.[0]?.type==='dial'?q.fields[0].value:null)
 const svg=(caption,body)=>'<figure style="margin:.5rem auto;max-width:310px"><svg width="100%" viewBox="0 0 300 112" role="img" aria-label="'+h(caption)+'" stroke="currentColor" fill="none" stroke-width="2">'+body+'</svg><figcaption>'+h(caption)+'</figcaption></figure>'
 if(t!=null){
  const a=angles(t)
  return svg('Short hand for hours, long hand for minutes · '+time(t).split(' ')[0],'<g transform="translate(150 56)"><circle r="53"/>'+Array.from({length:60},(_,i)=>'<path transform="rotate('+i*6+')" d="M0 -51v'+(i%5?3:7)+'"/>').join('')+'<path transform="rotate('+a.hour+')" stroke-width="5" d="M0 0V-28"/><path transform="rotate('+a.minute+')" stroke="#2eada4" stroke-width="3" d="M0 0V-43"/></g>')
 }
 const text=q.prompt||q.story
 const fraction=([23,45].includes(q.id)?q.answer:text).match(/(\d+)\/(\d+)/)
 const strips=text.match(/into (\d+) equal strips.*?is (\d+) strips/)
 const parts=q.given||(strips?{n:+strips[2],d:+strips[1]}:fraction&&{n:+fraction[1],d:+fraction[2]})
 if(parts&&parts.d>0&&parts.d<=40&&parts.n<=parts.d){
  const w=280/parts.d
  return svg(([23,45].includes(q.id)?'After grouping · ':'')+parts.n+' of '+parts.d+' equal parts',Array.from({length:parts.d},(_,i)=>'<rect x="'+(10+i*w)+'" y="31" width="'+w+'" height="48" fill="'+(i<parts.n?'#2eada4':'none')+'"/>').join(''))
 }
 const [a,b,c,d]=text.match(/\d+(?:\.\d+)?/g)?.map(Number)||[]
 if([3,4,5].includes(q.id)&&text.includes(':')){
  const total=+q.answer
  const marks=[]
  for(let m=60-b;m<total;m+=60)marks.push(18+264*m/total)
  const caption='Start at '+a+':'+String(b).padStart(2,'0')+'. Cross '+marks.length+' hour marks to reach '+c+':'+String(d).padStart(2,'0')+'.'
  return svg(caption,'<path d="M18 58H282l-9 -6M282 58l-9 6M18 45v26M282 45v26"/>'+
   marks.map(x=>'<path d="M'+x+' 35v46" stroke="#258978" stroke-width="4"/>').join('')+
   '<g fill="currentColor" stroke="none" font-size="16"><text x="12" y="24">Start</text><text x="238" y="24">Finish</text></g>')
 }
 if(q.scale!=null&&Number.isFinite(q.scale))return svg('Each of the ten spaces is 5 metres. The pointer is at mark '+q.scale+'.','<path d="M10 65H290"/>'+
  Array.from({length:11},(_,i)=>'<path d="M'+(10+28*i)+' 58v16"/>').join('')+'<path stroke="#258978" d="M'+(10+28*q.scale)+' 10v40l-7 -7m7 7l7 -7"/>')
 if(q.id===68||q.id===73){
  const point=i=>[150+51*Math.sin(i*2*Math.PI/a),56-51*Math.cos(i*2*Math.PI/a)].join(',')
  const outline='<polygon points="'+Array.from({length:a},(_,i)=>point(i)).join(' ')+'"/>'
  const lines=q.id===68?Array.from({length:a-3},(_,i)=>'<path stroke="#258978" d="M150 5L'+point(i+2)+'"/>').join(''):
   Array.from({length:a},(_,i)=>'<path stroke="#258978" stroke-dasharray="4 3" transform="rotate('+i*180/a+' 150 56)" d="M150 4v104"/>').join('')
  return svg(q.id===68?'Join the top corner to each non-neighbour.':'Each dashed line divides the shape into mirror halves.',outline+lines)
 }
 if(q.id===71){
  const rad=a*Math.PI/180
  return svg(a+'° and the missing angle share a straight line.','<path d="M30 94H270M150 94l'+(80*Math.cos(rad))+' '+(-80*Math.sin(rad))+'"/><path stroke="#258978" d="M180 94 A30 30 0 0 0 '+(150+30*Math.cos(rad))+' '+(94-30*Math.sin(rad))+'"/>')
 }
 if(q.id===72)return svg('Face north. Each clockwise quarter turn moves the arrow by 90 degrees.','<circle cx="150" cy="56" r="45"/><path d="M150 11v90M105 56h90" stroke-dasharray="3 3"/><path stroke="#258978" stroke-width="4" transform="rotate('+(a*90)+' 150 56)" d="M150 56v-42l-6 9M150 14l6 9"/>')
 if(q.id===70&&text.includes('path runs'))return svg('Remove the inner square. Take two path widths off each side.','<rect x="100" y="6" width="100" height="100" fill="#2eada4"/><rect x="125" y="31" width="50" height="50" fill="white"/>')
 const solid=[11,76].includes(+k)&&!!c
 if([9,10,11,69,70,76].includes(+k)&&a&&b)return svg('Sketch · '+a+' by '+b+(solid?' by '+c:''),'<path d="M67 17h160v78H67Z'+(+k===70?'M195 17v32h32':'')+'"/>'+(solid?'<path d="M67 17l19 -12h160v78l-19 12M227 17l19 -12"/>':''))
 if([74,75].includes(+k)&&text.startsWith('Translate'))return svg('Move right '+c+', then up '+d,'<path d="M34 10v87h250M60 83h165V18l-6 9M225 18l6 9"/><circle cx="60" cy="83" r="4"/>')
 if(+k===6&&text.includes('ribbon'))return svg('Each metre contains one hundred centimetres.','<path d="M12 68H288"/>'+Array.from({length:11},(_,i)=>'<path d="M'+(12+27.6*i)+' 68v-'+(i%5?14:30)+'"/>').join(''))
 return ''
}
export function exampleHTML(example,k,diagram=''){
 if(!example)return '<p>'+h(hintFor(k,2))+'</p><p>Let’s practise the method together. This task stays as practice.</p>'
 const q=example.english||example
 return '<section class="note" role="region" aria-label="Worked example"><h3>Try the method on a different question</h3><p style="white-space:pre-line">'+h([q.passage,q.prompt||q.story].filter(Boolean).join('\n'))+'</p>'+
  (diagram||visual(q,k))+'<p>'+h(worked(q,k))+'</p><small>Now try a fresh challenge on your own.</small></section>'
}
