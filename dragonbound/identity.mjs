export function fingerprint(text){
 let a=2166136261,b=5381
 for(let i=0;i<text.length;i++){
  a=Math.imul(a^text.charCodeAt(i),16777619)
  b=Math.imul(b,33)^text.charCodeAt(i)
 }
 return (a>>>0).toString(36)+'.'+(b>>>0).toString(36)
}
export function identity(raw){
 const q=raw.english||raw
 if(q.bankId!=null)return 'bank.'+q.bankId
 const text=(q.sourcePrompt??q.prompt??q.story??'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
 return fingerprint(JSON.stringify([text,q.passage||'',q.diagram||null,q.clock,q.scale,q.given,q.line,q.models,q.lineChoice,q.construct,q.fields?.map(f=>[f.label,f.unit,f.options?.slice().sort()]),q.options?.slice().sort()]))
}

// The old room signature ended with the solution. Match the displayed parts
// of that signature even when the new renderer also has labels and choices.
export function legacyKey(q){
 const text=(q.story??q.sourcePrompt??q.prompt??'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
 return fingerprint(JSON.stringify(q.story!==undefined?
  [text,q.clock,q.given,q.line,q.models,q.lineChoice,q.construct]:
  [text,q.diagram||null,q.passage||'']))
}
export function rememberLegacy(db,e){
 let parts
 try{parts=JSON.parse(e.key)}catch{return}
 if(!Array.isArray(parts)||typeof parts[0]!=='string')return
 const [story,clock,given,line,models,lineChoice,construct]=parts
 const q=parts.length===8?{story,clock,given,line,models,lineChoice,construct}:
  {prompt:story,diagram:parts[1],passage:parts[2]}
 ;(db.legacySeen??={})[legacyKey(q)]=true
}
