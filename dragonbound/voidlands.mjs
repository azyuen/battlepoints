export const voidKeys=['starlight-market','astral-library','rift-crossing','grand-nexus'];
export const isVoid=id=>voidKeys.includes(id);
export const voidBoss=(id,step)=>id===voidKeys[3]&&step===6;
export const voidSkills=['Equality and unknowns','Inverse operations','Substitution','Linear rules','Logical conditions','Deduction','Linear equations','Simultaneous constraints'];
const titles=['Starlight Market','The Astral Library','Rift Crossing','The Grand Nexus'];
const focus=['Balance both sides of an equation','Read formulas and find rules','Test clues and eliminate possibilities','Solve linked equations'];
// Encounter, skill offset, mastery tier, sprite or mechanism, story beat.
export const voidLessons=[
 [
 ['Lantern count',0,'F','relay','Half the market lights have gone dark. The dial needs the missing sparks.'],
 ['Dusk Fox',0,'F','fox','A fox has hidden some stars under its tail.'],
 ['Twin scales',0,'I','balance','The scales must balance before the traders can open their stalls.'],
 ['Star packs',1,'F','lift','The lift will rise when every pack holds the same number of stars.'],
 ['Rune Golem',1,'I','golem','The golem split a shipment into identical crates. The total has rubbed off.'],
 ['Toll collector',1,'I','coil','A toll comes out of each delivery before the coil counts it.'],
 ['The library key',0,'A','gate','Two merchants share a key. Their star counts must add up exactly.']
 ],[
 ['The first shelf',2,'F','lift','The librarian uses a letter to stand for the number on each book.'],
 ['Astral Orb',2,'F','orrery','An orb follows the formula on the spine of a star atlas.'],
 ['Paired shelves',2,'I','balance','The index uses two letters. Each stands for a different shelf label.'],
 ['Light trail',3,'F','relay','The lights climb the stairs in equal jumps.'],
 ['Twilight Griffin',3,'I','griffin','The griffin has torn a page out of a table of portal settings.'],
 ['The hidden rule',3,'I','coil','A machine multiplies every input by the same number, then adds a fixed amount.'],
 ['The final page',3,'A','gate','A repeating pattern of lights reveals the route to Rift Crossing.']
 ],[
 ['Twin locks',4,'F','balance','The bridge accepts a code only if it passes both tests.'],
 ['Dusk Fox',4,'F','fox','The fox scratched out a warning. One of the remaining codes will jam the lock.'],
 ['Signal lights',4,'I','relay','Two signals arrive together. Only one may be true.'],
 ['Ferry order',5,'I','ferry','Three ferries must cross in the right order.'],
 ['Twilight Griffin',5,'I','griffin','The griffin knows which chest holds the key. Only one inscription is true.'],
 ['Missing plank',5,'I','bridge','Each bridge plank carries a different number. One label is missing.'],
 ['The far gate',5,'A','gate','The key has two digits. Use both clues to reconstruct it.']
 ],[
 ['Nexus lift',6,'F','lift','The lift dial shows the result. Find the input that took it there.'],
 ['Rune Golem',6,'I','golem','The golem has sealed equal bundles inside each vault.'],
 ['Opposing currents',6,'I','balance','A number beside x means multiplication. For example, 3x means 3 × x. Balance both currents.'],
 ['Astral Orb',7,'I','orrery','The orb tracks two stars. Their combined light and their difference are known.'],
 ['The last ferry',7,'I','ferry','Small and large crystals share a ferry. The manifest lists only totals.'],
 ['The broken link',7,'A','bridge','Two energy readings share a hidden value. Use the difference to reconnect the bridge.'],
 ['The Riftkeeper',7,'A','riftkeeper','Free the Riftkeeper. Balance the seals, find the code and join the realms.']
 ]];
export const voidDungeons=Object.fromEntries(voidKeys.map((id,i)=>[id,{title:titles[i],focus:focus[i],skills:voidLessons[i].map(r=>92+r[1]),art:'gate',requires:i?[voidKeys[i-1]]:[]}]));

export function voidQuestion(id,step,seed,index=0,level=1){
 const room=voidKeys.indexOf(id),[name,offset,type,device,discovery]=voidLessons[room][step];
 let state=seed>>>0;
 const roll=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*n)};
 const a=3+roll(6+level*4),b=2+roll(4+level*2),k=2+roll(2+level),d=1+roll(6),high=level>=3;
 let story,guide,field;
 function ask(prompt,value,help){
  story=prompt;guide=help;field={type:'number',label:'Answer',value,unit:''};
 }
 function choose(prompt,value,options,help){
  for(let i=options.length-1;i>0;i--){const j=roll(i+1);[options[i],options[j]]=[options[j],options[i]]}
  story=prompt;guide=help;field={type:'select',label:'Choose',value:String(value),options:options.map(String)};
 }
 const pair=()=>ask(`Two stars total ${2*a+b} units. One is ${b} brighter. How bright is the dimmer star?`,a,'Take away the extra brightness. Split what remains equally.');
 const code=()=>{
  const ones=1+roll(7),tens=ones+1+roll(9-ones);
  ask(`The digits add to ${ones+tens}. The tens digit is ${tens-ones} greater than the ones digit. What is the two-digit code?`,10*tens+ones,'Subtract the difference from the sum. Half the result is the ones digit.');
 };
 switch(room*7+step){
 case 0:ask(`□ + ${b} = ${a+b}. Find □.`,a,'Subtract the known part from the total.');break;
 case 1:ask(`${a+b} − □ = ${b}. How many stars did the fox hide?`,a,'Count up from the stars left to the starting number.');break;
 case 2:ask(`${a+k} + ${b} = □ + ${k}. Find □.`,a+b,'Find the total on the left, then take away the number beside the box.');break;
 case 3:ask(`${a*k} stars fill ${k} equal packs. How many in one pack?`,a,'Divide the total by the number of packs.');break;
 case 4:ask(`□ ÷ ${k} = ${a}. How many stars were there before sharing?`,a*k,'Multiply the number in one crate by the number of crates.');break;
 case 5:ask(`After paying ${b} stars, a trader fills ${k} bags with ${a} stars each. How many stars did she start with?`,a*k+b,'Count all the bagged stars, then add the toll back.');break;
 case 6:ask(`A trader has ${k} times as many stars as her friend. Together they have ${a*(k+1)}. How many does the friend have?`,a,'Count the friend as one share. How many equal shares are there altogether?');break;
 case 7:ask(high?`If n = ${a}, find 2 × n + ${b}.`:`If n = ${a}, find n + ${b}.`,(high?2:1)*a+b,'Replace n with its number. Multiply before adding.');break;
 case 8:ask(`If x = ${a}, find ${k} × x${high?' − '+d:''}.`,k*a-(high?d:0),'Put the value of x in its place. Multiply first.');break;
 case 9:ask(`p = ${a} and q = ${b}. Find ${k} × p + ${high?d+' × ':''}q.`,k*a+(high?d:1)*b,'Replace both letters. Work out each product separately, then add.');break;
 case 10:{const n=high?6:4;ask(`The lights start at ${a}, then ${a+b}, then ${a+2*b}. The increase is constant. What is light number ${n}?`,a+(n-1)*b,'Find the difference. Light 1 is already lit, so count one fewer jump.');break}
 case 11:ask(`The rule is “multiply by ${k}, then add ${b}”. Which input gives ${a*k+b}?`,a,'Reverse the steps. Subtract first, then divide.');break;
 case 12:ask(`A machine multiplies by a fixed number then adds a constant. 1 → ${k+b}, 2 → ${2*k+b}. What does ${a} give?`,a*k+b,'The output difference is the multiplier. Subtract it from the first output to find the constant.');break;
 case 13:ask(`Row 1 has ${a} lights. Each new row adds ${k}. Which row has ${a+b*k} lights?`,b+1,'Find how many increases occurred. Remember the first row.');break;
 case 14:{const n=k*a;choose(`Which code is greater than ${n-1} AND divisible by ${k}?`,n,[n,n-k,n+1,n-1],'First discard small codes. Then look for a multiple.');break}
 case 15:{const n=a*2;choose(`Which code is NOT allowed? A code must be even and below ${n+4}.`,high?n+4:n+1,[n-2,n,n+2,high?n+4:n+1],'Look for a code that breaks at least one rule. Below excludes the limit.');break}
 case 16:{const n=a*2,answer=roll(2)?n+1:n-2;choose(`Exactly one clue is true. The code is even. The code is greater than ${n}. Which code works?`,answer,[answer,n-1,n+2,n+4],'Mark each clue true or false for every option. Keep one true and one false.');break}
 case 17:{const boats=['Red','Gold','Blue'];const first=boats.splice(roll(3),1)[0],mid=boats.splice(roll(2),1)[0],last=boats[0];
  choose(`${mid} crosses before ${last} but after ${first}. Which ferry crosses ${['first','second','last'][index%3]}?`,[first,mid,last][index%3],[first,mid,last],'Place the ferry that must be earlier on the left, then the later one on the right.');break}
 case 18:{const nums=[a,a+b,a+b+k],y=nums.splice(roll(3),1)[0],[x,z]=nums;
  choose(`One key, three chests. Exactly one claim is true. “In ${x}.” “Not in ${y}.” “Not in ${x}.” Which chest has the key?`,y,[x,y,z],'Two claims are opposites. One must be true, so the remaining claim must be false.');break}
 case 19:ask(`Use each number from ${a} to ${a+4} once. The four visible planks total ${4*a+10-k%5}. What is hidden?`,a+k%5,'Add all five consecutive numbers and subtract the visible total.');break;
 case 20:code();break;
 case 21:ask(`${k} × x + ${b} = ${k*a+b}. Find x.`,a,'Subtract the extra amount, then divide by the multiplier.');break;
 case 22:ask(`${k} × (x + ${b}) = ${k*(a+b)}. Find x.`,a,'Divide by the number of identical groups before subtracting.');break;
 case 23:ask(`${k+1}x + ${b} = x + ${k*a+b}. Find x.`,a,'Remove one x from both sides. Subtract the fixed amount, then divide.');break;
 case 24:pair();break;
 case 25:ask(`${a+b} crystals weigh ${a*k+b} g. Small crystals weigh 1 g and large ones weigh ${k} g. How many are large?`,a,'Start with all small crystals. Each swap adds '+(k-1)+' g.');break;
 case 26:ask(`x + y = ${a+b}.   ${k}x + y = ${k*a+b}. Find y.`,b,'Subtract the first equation from the second to remove y. Find x, then use the first total.');break;
 case 27:
  if(index%3===0)ask(`Balance seal · ${k}x + ${b} = ${k-1===1?'':k-1}x + ${a+b}. Find x.`,a,'Remove matching copies of x from both sides. One x remains.');
  else if(index%3===1)code();
  else ask(`Last seal · ${a+b} portals need ${2*a+(k+2)*b} stars. Each blue portal needs 2 and each gold one needs ${k+2}. How many are gold?`,b,'Imagine all portals are blue. Divide the extra stars by the extra cost of one gold portal.');
 }
 const enemy=['fox','orrery','griffin','golem','riftkeeper'].includes(device);
 return {name,skill:[92+offset],type,device,scene:device,discovery,story,diagram:'',fields:[field],guide,hint:guide,difficulty:level,action:enemy?'Cast dragon magic':'Channel starlight',clue:device==='riftkeeper'?'The three seals dissolve. The Riftkeeper bows as seven paths of light open across Chronosia.':name+(enemy?' steps aside.':' restored.')};
}
