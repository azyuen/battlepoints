import {debate,story} from './english-bank.mjs'
import {escape as h,uid} from './learning.mjs'
export const genres={
 Persuasive:[debate,'Who needs convincing? State your position.','Think about cost, fairness and long-term effects.','For each reason, explain why it matters and give a real example.','Opening • reason and example • another reason • objection and reply • call to action'],
 Narrative:[story,'Who wants what? What could go wrong?','Imagine different causes, choices and consequences.','What does the character risk? Give a sensory detail and an action that reveals a feeling.','Setting • problem • difficult choice • consequence • changed ending'],
 Informative:[['How can a school save water?','Explain how seeds travel.','How can a town reduce food waste?','How does a sundial work?'],'What should a younger reader understand at the end?','List different processes, causes or effects.','Explain each process with an example. Mark any facts that need checking.','Introduction • explanation in stages • worked example • conclusion']
}
export function createPiece(genre,index){
 const topics=genres[genre][0]
 return {id:uid(),genre,topic:topics[index%topics.length],step:0,notes:[],versions:[]}
}
export const stages=['Understand your topic','Generate ideas','Develop your ideas','Plan the structure','Write your response','Read the feedback','Revise and resubmit']
const words=t=>t.match(/[\p{L}’'-]+/gu)||[]
export function review(text,piece){
 const tokens=words(text),sentences=text.trim().split(/(?<=[.!?])\s+/),paragraphs=text.trim().split(/\n+/)
 const quote=s=>'“'+s.slice(0,110)+(s.length>110?'…':'')+'”'
 const long=sentences.find(s=>words(s).length>26)
 const weak=tokens.find(t=>/^(very|nice|good|bad|things?|stuff)$/i.test(t))
 const typo=text.match(/\b(teh|alot|becuase|seperate|recieve|definately|enviroment|freind)\b/i)
 const repeated=text.match(/\b(\w+)\s+\1\b/i)
 const issue=sentences.find(s=>/^[a-z]/.test(s)||!/[.!?]["”]?$/.test(s))
 const link=sentences.find(s=>/\b(because|for instance|for example|such as|so that|as a result)\b/i.test(s))
 return {count:tokens.length,paragraphs:paragraphs.length,checks:{
 'Relevance':'Read the opening '+quote(sentences[0])+'. Underline the words that answer “'+piece.topic+'”.',
 'Ideas and originality':'Compare your plan with the draft. Which idea would surprise a reader? Replace any repeated point with another perspective.',
 'Development':piece.genre==='Narrative'?'Show how one choice changes the ending. Find a place to reveal the stakes.':'After your strongest point, ask “Why does this matter?” Add the consequence.',
 'Support':link?'You used a connecting phrase in '+quote(link)+'. Check whether the detail actually supports your point.':'Try adding a specific action or example after '+quote(sentences[0])+'.',
 'Organisation and cohesion':paragraphs.length===1?'One paragraph so far. Start a new one where the focus changes.':paragraphs.length+' paragraphs. Read only the first sentence of each to check the sequence.',
 'Vocabulary':weak?'Try replacing '+quote(weak)+' with a precise description.':'Find a verb that helps the reader picture what happened. Explain your choice.',
 'Sentence structure':long?'Try a sentence break in '+quote(long)+'.':sentences.length+' possible sentences. Read them aloud and vary the openings.',
 'Grammar and punctuation':issue?'Check the initial capital and end mark in '+quote(issue)+'.':repeated?'Check the repeated words '+quote(repeated[0])+'.':'The sentence boundaries detected have end marks. Now check subject–verb agreement.',
 'Spelling':typo?'Look up '+quote(typo[0])+' and compare each letter.':'Check two uncertain words in an Australian dictionary. Only a small list of common errors was checked.'
 }}
}
export function feedback(v){
 return readerSummary(v)+(v.ai?'<p>AI reader · '+h(v.ai)+'</p>':'')+'<h3>'+v.report.count+' words · '+v.report.paragraphs+' paragraphs</h3><p>Editing checks and reader questions. Ask a reader to judge relevance, originality and quality.</p>'+Object.entries(v.report.checks).map(([k,x])=>'<p><b>'+h(k)+'</b> · '+h(x)+'</p>').join('')
}
export function portfolio(pieces){
 return '<h2>Writing portfolio</h2>'+([...pieces].reverse().map(p=>'<details class="box"><summary>'+h(p.genre)+' · '+h(p.topic)+' ('+p.versions.length+')</summary>'+p.notes.slice(0,4).map((x,i)=>'<p>'+stages[i]+' · '+h(x)+'</p>').join('')+p.versions.map((v,i)=>'<details><summary>'+(i?'Revision '+i:'Original')+' · '+new Date(v.at).toLocaleDateString('en-AU')+' · '+v.report.count+' words</summary><p style="white-space:pre-wrap">'+h(v.text)+'</p>'+feedback(v)+'</details>').join('')+'</details>').join('')||'<p>Your first draft and revisions will appear here.</p>')
}
export function instruction(piece){
 const {step,genre}=piece
 return [null,...genres[genre].slice(1)][step+1]|| (step===4?'Use your plan. Write in paragraphs and read the response aloud.':step===6?'Improve one idea and one sentence. Check your spelling before resubmitting.':'Choose two changes to make next.')
}

// Only a reader can score these descriptors. Mechanics checks never award a band.
export const rubric={
 'Relevance':'Addresses the prompt throughout and suits the audience.',
 'Ideas and originality':'Develops distinct ideas with a fresh angle or telling detail.',
 'Development':'Builds a convincing chain of reasons or shows how a choice changes events.',
 'Support':'Uses precise examples, facts or sensory details to support each main idea.',
 'Organisation and cohesion':'Groups related material and links paragraphs in a purposeful sequence.',
 'Vocabulary':'Chooses precise words and a consistent voice.',
 'Sentence structure':'Varies sentence openings and lengths while maintaining clarity.',
 'Grammar and punctuation':'Controls tense, agreement, sentence boundaries and punctuation.',
 'Spelling':'Uses accurate Australian spelling, including unfamiliar words.'
}
export function readerSummary(v){
 if(!v.reader)return ''
 return '<h4>Reader assessment</h4>'+Object.entries(v.reader.bands).map(([k,x])=>'<p>'+h(k)+' · '+h(x)+'</p>').join('')+'<p>'+h(v.reader.comment)+'</p>'
}
export function readerEditor(v){
 return '<form id="reader-review"><p>Rate each descriptor using the submission above. Developing means partial evidence. Independent means consistent evidence across the response.</p>'+
 Object.entries(rubric).map(([k,text],i)=>'<p><label><b>'+h(k)+'</b> · '+h(text)+'<br><select required name="band'+i+'"><option value="">Choose…</option>'+['Needs support','Developing','Independent','Extension'].map(b=>'<option>'+b+'</option>').join('')+'</select></label></p>').join('')+
 '<label>Quote a strength and give one specific next step<textarea name="comment" required maxlength="1200" rows="4" style="width:100%"></textarea></label><button>Save reader assessment</button><p role="status"></p></form>'
}
export function updateWriting(db){
 const mapped={ideas:['Ideas and originality','Relevance'],craft:['Development','Support','Sentence structure','Vocabulary'],writing:['Organisation and cohesion','Spelling','Grammar and punctuation']}
 for(const [k,criteria] of Object.entries(mapped)){
  const recent=db.portfolio.map(p=>p.versions.findLast(v=>v.reader)?.reader).filter(Boolean).slice(-2)
  if(!recent.length)continue
  const bands=recent.flatMap(r=>criteria.map(c=>r.bands[c]))
  const weak=criteria.filter(c=>['Needs support','Developing'].includes(recent.at(-1).bands[c]))
  ;(db.targets??={})[k]=weak.map(c=>rubric[c])
  ;(db.levels??={})[k]=bands.every(b=>b==='Extension')&&recent.length>1?3:bands.every(b=>['Independent','Extension'].includes(b))?2:1
 }
}
