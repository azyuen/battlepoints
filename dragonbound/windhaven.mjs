// Native educational content: no browser or save dependencies.
export const WINDHAVEN='windhaven-village';
export const windSkills=['Fraction · equal partitions','Fraction · numerator and denominator','Fraction · constructing a share','Fraction · collections','Fraction · number-line position','Fraction · unit comparisons','Fraction · equivalent shares and reference whole','Fraction · mixed conceptual reasoning'];
export const windRooms=[
 ['The wind regulator','wind-regulator','The regulator and its fan stand beside the path. Restore the balanced chambers to restart the fan.','The handle engages and the fan spins.','Restore the regulator','F'],
 ['The rogue rotor drone','cog','A rogue drone blocks the skywalk. Read its divided energy core to charge the dragon’s spell.','The drone falls silent.','Cast the spell','F'],
 ['The crystal distributor','wind-crystal','A crystal pedestal feeds a dark receiver. Choose the share of its chambers that must carry the signal.','The crystal glows and the receiver answers.','Send the charge','F'],
 ['The cloud wraith','wraith','A wraith has captured a collection of wind crystals. Work out the share to release them.','The wraith disperses and the crystals are freed.','Cast the spell','F'],
 ['The wind gauge','wind-gauge','The brass receiver has lost its position along the wind scale. Find the correct fraction of the scale.','The receiver sends a wind pulse.','Set the gauge','F'],
 ['The skywalk griffin','sentinel','An armoured griffin guards the wind tower. Compare the size of its shield sectors to break the defence.','The griffin yields and the path is clear.','Cast the spell','I'],
 ['The twin receivers','wind-relay','Two receivers must balance their charges. Check the size of each whole before sending the final signal.','The receivers flash in sequence.','Synchronise receivers','I'],
 ['The sealed wind portal','wind-portal','A sealed portal blocks the end of the skywalk. Solve the four inscriptions on its crystal-powered unlocking device to open the passage.','The receiver sends its charge to the lock. The portal opens and Windhaven’s winds return.','Unlock the portal','A']
].map(([name,device,discovery,clue,action,type],i)=>({name,device,discovery,clue,action,type,skill:36+i}));
const num=(label,value)=>({type:'number',label,value});
const pick=(label,options,value)=>({type:'select',label,options,value});
const frac=(label,n,d)=>({type:'fraction',label,value:n+'/'+d});
const bar=(d,n=0,label='',weights)=>({kind:'bar',d,n,label,weights});
const dots=(d,n,label)=>({kind:'dots',d,n,label});
function random(seed,salt,max){let x=(seed+Math.imul(salt+1,0x9e3779b9))>>>0;x=Math.imul(x^(x>>>16),0x45d9f3b);return ((x^(x>>>16))>>>0)%max}
export function windPuzzle(skill,seed,L=1,index=0){
 L=Math.max(1,Math.min(5,L));const roll=(s,m)=>random(seed,s,m);
 const d=2+(L-1)*2+roll(0,5),n=1+roll(1,d-1),k=2+roll(2,L+2),m=1+roll(3,d-1);
 const q=(story,fields,guide,models=[],extra={})=>({story,fields,hint:guide,guide,models,...extra,skill:[skill],difficulty:L});
 const sides=['A','B'],compare=['A','B','Equal'];
 switch(skill){
 case 36:{
  const flip=roll(4,2),weights=Array.from({length:d},(_,i)=>i===roll(5,d)?2:1);
  const models=flip?[bar(d,0,'A',weights),bar(d,0,'B')]:[bar(d,0,'A'),bar(d,0,'B',weights)];
  return q(L<3?'Which regulator is divided into equal parts?':L===3?'Which diagram can represent '+d+' equal shares of one regulator?':L===4?'Both diagrams have '+d+' parts. Which actually allows every part to be called 1/'+d+'?':'A technician claims counting '+d+' chambers is enough to make each chamber 1/'+d+'. Which diagram supports that claim?', [pick('Equal partition',sides,flip?'B':'A')],'Every part must be the same size, not just the same count.',models);
 }
 case 37:{
  if(L<3)return q('The blue parts of the drone core are charged. How many parts are charged, and how many equal parts make the whole?', [num('Numerator',n),num('Denominator',d)],'The numerator counts selected parts; the denominator counts all equal parts.',[bar(d,n,'Drone core')]);
  if(L===3)return q('The drone core is '+n+'/'+d+' charged. How many of its equal sections are NOT charged?', [num('Uncharged sections',d-n)],'Count the total parts, then remove the selected parts.');
  if(L===4)return q('A drone has '+d+' equal cells and '+n+' glow. A scout writes '+d+'/'+n+'. Enter the correct fraction.',[frac('Charged share',n,d)],'The total number of equal cells belongs below the fraction bar.');
  return q('The '+n+' glowing cells are the numerator of a charge reading '+n+'/'+d+'. How many dark cells would make this reading true?', [num('Dark cells',d-n)],'The denominator counts every cell, including the dark ones.');
 }
 case 38:{
  const options=Array.from({length:d+1},(_,i)=>String(i));
  if(L<=3)return q('The distributor has '+d+' equal chambers. Select the number to charge '+n+'/'+d+' of the whole.',[pick('Chambers to charge',options,String(n))],'Select as many equal parts as the numerator.',[bar(d,0,'Distributor chambers')],{construct:{d,field:0}});
  return q('The distributor requires '+n+'/'+d+' charge. '+Math.min(n,m)+' chambers already glow. How many more must glow?', [num('Extra chambers',n-Math.min(n,m))],'The final number lit must equal the numerator.',[bar(d,Math.min(n,m),'Current charge')]);
 }
 case 39:{
  if(L===1)return q('What fraction of the crystal collection glows?', [frac('Glowing share',n,d)],'The whole is all crystals, including those not glowing.',[dots(d,n,'Crystal collection')]);
  if(L<=3)return q('The wraith holds '+d*k+' crystals in '+d+' equal groups. Free '+n+'/'+d+' of them. How many crystals is that?', [num('Crystals to free',n*k)],'Each of the equal groups contains '+k+' crystals.',L===2?[dots(d*k,0,'Crystal collection')]:[]);
  return q(n*k+' crystals are '+n+'/'+d+' of the wraith’s collection. '+(L===5?'How many crystals are still unaccounted for?':'How many crystals make the whole collection?'),[num('Crystals',L===5?(d-n)*k:d*k)],'Find the size of one group by dividing the known count by the numerator.');
 }
 case 40:{
  const target=L>=4?d+n:n,ticks=L>=4?2*d:d,end=L>=4?2:1;
  const opts=Array.from({length:ticks+1},(_,i)=>i+'/'+d);
  if(L===1||L===3)return q('Read the marked position on the wind scale as a fraction of one unit.',[frac('Position',target,d)],'Count equal gaps, not tick marks. The distance from 0 to 1 is one whole.',[],{line:{start:0,end,ticks,mark:target}});
  return q('Tap the tick for '+target+'/'+d+' on the wind scale.',[pick('Position',opts,opts[target])],'Count equal gaps from zero. Each whole has '+d+' gaps.',[],{lineChoice:{ticks,end,field:0}});
 }
 case 41:{
  const a=d,b=d+1+roll(4,L+2),flip=roll(5,2),left=flip?b:a,right=flip?a:b;
  return q(L<3?'Which is the larger share of identical shield plates?':L===3?'Which unit fraction is greater: A = 1/'+left+' or B = 1/'+right+'?':'Two equally large shields are each divided into equal sectors. Which single sector protects more of the shield: A = 1/'+left+' or B = 1/'+right+'?', [pick('Larger share',sides,flip?'B':'A')],'For the same whole, dividing into more equal parts makes each part smaller.',L<3?[bar(left,1,'A'),bar(right,1,'B')]:[],L<3?{}:{});
 }
 case 42:{
  if(L<=2&&roll(7,3)===0){const a=d*k,b=d*(k+1),flip=roll(8,2),left=flip?b:a,right=flip?a:b;return q('Both receivers send '+n+'/'+d+' of their own collection. Which sends more crystals?', [pick('Larger delivery',sides,flip?'A':'B')],'A fraction describes a share of a particular whole; the larger collection sends more.',[dots(left,flip?n*(k+1):n*k,'A'),dots(right,flip?n*k:n*(k+1),'B')]);}
  if(L<=2){const equal=roll(6,2)===0;return q('Both receivers have the same total size. Do the blue shares represent the same fraction?',[pick('Same share?',['Yes','No'],equal?'Yes':'No')],'Each original part can be divided into two smaller equal parts; compare the selected areas.',[bar(d,n,'A'),bar(d*2,n*2+(equal?0:1),'B')]);}
  if(L===3)return q('Both receivers have the same total size. Receiver A is '+n+'/'+d+' full. How many of B’s '+d*k+' cells must glow to match it?', [num('Cells in B',n*k)],'Split every old cell into '+k+' equal new cells, including the selected ones.');
  const a=d*k,b=d*(k+1);
  return q('Receiver A holds '+a+' crystals and B holds '+b+'. Both send '+n+'/'+d+' of their own collection. '+(L===4?'Which sends more crystals?':'How many MORE crystals does B send than A?'),[L===4?pick('Larger quantity',compare,'B'):num('Difference',n)],'The same fraction of different wholes can be different quantities. Find one equal group in each collection.');
 }
 default:{
  const a=d*k,b=d*(k+1);
  return q('The portal lock has four inscriptions. Read the blue chamber share, match it on a panel with twice as many cells, identify the marked number-line position, then decide which collection sends more when both send '+n+'/'+d+'. A has '+a+' crystals; B has '+b+'.',
   [frac('Blue share',n,d),num('Matching cells',2*n),frac('Marked position',m,d),pick('Larger crystal delivery',compare,'B')],
   'Count equal cells, double both counts for an equivalent share, count gaps on the scale, and compare the two reference wholes.',[bar(d,n,'Lock panel'),bar(d*2,0,'Matching panel')],{line:{start:0,end:1,ticks:d,mark:m}});
 }
 }
}
export function windQuestion(step,seed,index=0,L=1){const r=windRooms[step];return {...windPuzzle(r.skill,seed,L,index),...r,skill:[r.skill],scene:r.device,difficulty:L}}
export const windDungeon={title:'Windhaven Village',focus:'Understanding fractions',skills:windRooms.slice(0,7).map(r=>r.skill),art:'wind',requires:[],realm:'stormreach'};
export function windExpedition(r){return windRooms.map((room,i)=>windQuestion(i,((r.seed||0)+7919*i)>>>0,0,r.adaptiveLevels?.[room.skill]||1))}
