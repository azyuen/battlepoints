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
 return (v.ai?'<p>AI reader · '+h(v.ai)+'</p>':'')+'<h3>'+v.report.count+' words · '+v.report.paragraphs+' paragraphs</h3><p>Editing checks and reader questions. Ask a reader to judge relevance, originality and quality.</p>'+Object.entries(v.report.checks).map(([k,x])=>'<p><b>'+h(k)+'</b> · '+h(x)+'</p>').join('')
}
export function portfolio(pieces){
 return '<h2>Writing portfolio</h2>'+([...pieces].reverse().map(p=>'<details class="box"><summary>'+h(p.genre)+' · '+h(p.topic)+' ('+p.versions.length+')</summary>'+p.notes.slice(0,4).map((x,i)=>'<p>'+stages[i]+' · '+h(x)+'</p>').join('')+p.versions.map((v,i)=>'<details><summary>'+(i?'Revision '+i:'Original')+' · '+new Date(v.at).toLocaleDateString('en-AU')+' · '+v.report.count+' words</summary><p style="white-space:pre-wrap">'+h(v.text)+'</p>'+feedback(v)+'</details>').join('')+'</details>').join('')||'<p>Your first draft and revisions will appear here.</p>')
}
export function instruction(piece){
 const {step,genre}=piece
 return [null,...genres[genre].slice(1)][step+1]|| (step===4?'Use your plan. Write in paragraphs and read the response aloud.':step===6?'Improve one idea and one sentence. Check your spelling before resubmitting.':'Choose two changes to make next.')
}
