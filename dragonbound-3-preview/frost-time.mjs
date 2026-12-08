import {generate} from '../dragonbound/encounters.mjs';
import {adaptive,challenge} from '../dragonbound/adaptive.mjs';
import {boss} from '../dragonbound/bosses.mjs';
import {matches as v2Matches,errorTag,tower} from '../dragonbound/content.mjs';
import {observe,rank} from '../dragonbound/state.mjs';
import {rules as v2Rules} from '../dragonbound/mastery.mjs';
import {allPlans,lifts,routes,actions,time as v2Time,mod as v2Mod} from '../dragonbound/math.mjs';
export {rank,lifts,routes,actions};
// Isolated 3.0 Frostveil time adventure. Pure question/progression logic.
export const frostLevels=[
 {id:'snowfall-village',scene:'orchard',rooms:[['Village clock','clock5','F'],['Watch bell','quarter','F'],['Snow sprite','hour','F'],['Lantern dial','clock1','F'],['Frozen crossing','digital','I'],['Frost hare','clock5','F'],['Night gate','setclock','F'],['The village watch','final1','A']]},
 {id:'glacier-caverns',scene:'glacier',rooms:[['Cavern entrance','within','F'],['Ice crossing','across','F'],['Frost wraith','duration','I'],['Lantern relay','seconds','F'],['Crystal lift','start','I'],['Cavern sentinel','midnight','I'],['Frozen seal','setafter','I'],['The thawing passage','final2','A']]},
 {id:'frozen-clock-tower',scene:'tower',rooms:[['Clockwork gate','format','F'],['Ice crossing','across','F'],['Clockwork guardian','nextbell','I'],['Bell lift','timetable','I'],['Frozen barrier','batch','I'],['Sentinel patrol','start','I'],['Inner sanctum','setafter','I'],['The Bellkeeper','final3','A']]},
 {id:'winter-citadel',scene:'crown',rooms:[['Calendar gate','weekday','F'],['Frozen archive','month','F'],['Rime owl','leap','I'],['Watch rotation','midnight','I'],['Winter bridge','routes','I'],['Eclipse wyrm','deadline','A'],['Royal seal','calendarspan','I'],['The winter rescue','final4','A']]}
];
export const gateRules={F:v2Rules.F,I:v2Rules.I,A:v2Rules.A};
export const mod=v2Mod,fmt=v2Time;
const time=(label,value)=>({type:'time',label,value:mod(value,1440)});
const num=(label,value,unit='')=>({type:'number',label,value,unit});
const pick=(label,options,value)=>({type:'select',label,options,value});
const dial=(label,value)=>({type:'dial',label,value:mod(value,720)});
const formatted=(label,value)=>({type:'formatted',label,value});
const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
const date=(y,m,d)=>new Date(Date.UTC(y,m,d));
const dateName=d=>d.getUTCDate()+' '+months[d.getUTCMonth()];
const dayDiff=(a,b)=>Math.round((b-a)/86400000);
function extension(skill,seed,index=0,difficulty=1){
 const n=(lo,hi,salt)=>{let x=(seed+Math.imul(salt,0x9e3779b9))>>>0;x=Math.imul(x^(x>>>16),0x45d9f3b);return lo+((x^(x>>>16))>>>0)%(hi-lo+1)};
 const h=n(1,11,1),m=n(1,59,2),span=n(12,49,3),a=n(3,10,4),b=n(4,12,5),k=n(2,5,6);
 const t=h*60+m+(index%2?720:0);
 const q=(story,fields,guide,extra={})=>({story,fields,guide,...extra});
 switch(skill){
 case 'clock5':{const v=h*60+5*n(0,11,7)+(index%2?720:0);return q('Read the '+(v>=720?'afternoon':'morning')+' clock.',[time('Time',v)],'Each large mark represents five minutes. Read the last hour the short hand passed.',{clock:v});}
 case 'clock1':return q('Read the '+(t>=720?'afternoon':'morning')+' clock to the nearest minute.',[time('Time',t)],'Count each small minute mark from twelve.',{clock:t});
 case 'hour':{const v=h*60+n(35,59,8);return q('Which hour has already begun? Look carefully at the short hand.',[num('Hour',h)],'The short hand has not reached the next hour yet.',{clock:v});}
 case 'quarter':{let past=index%2===0,v=h*60+(past?15:-15);return q('Wind the clock to quarter '+(past?'past ':'to ')+h+'.',[dial('Set clock',v)],'Quarter past is 15 minutes after the hour; quarter to is 15 minutes before.');}
 case 'setclock':return q('Wind the clock to '+fmt(t).split(' ')[0]+'.',[dial('Set clock',t)],'Move the minute hand to the requested minute and check the short hand.');
 case 'digital':return q('Read the '+(t>=720?'afternoon':'morning')+' clock and enter its 24-hour time.',[formatted('HH:MM',fmt(t,true))],'For afternoon times after noon, add twelve to the hour.',{clock:t});
 case 'format':{const v=n(0,1439,9),rev=index%2===0;return q('Convert '+fmt(v,!rev)+' to '+(rev?'24-hour':'12-hour')+' time.',[formatted(rev?'HH:MM':'h:mm am/pm',fmt(v,rev))],'Noon is 12:00; midnight is 00:00.');}
 case 'within':{const s=h*60+n(0,20,9),d=n(5,30,10);return q('The lantern lights at '+fmt(s)+' and burns for '+d+' minutes. When does it go out?',[time('Finish',s+d)],'Add the minutes without changing the hour.');}
 case 'across':{const s=h*60+45+n(0,12,9)+720;return q('The bridge opens at '+fmt(s)+'. Crossing takes '+span+' minutes. When do you arrive?',[time('Arrival',s+span)],'Count to the next hour, then add the remaining minutes.');}
 case 'duration':return q('The crystal lift starts at '+fmt(t)+' and stops at '+fmt(t+span)+'. How many minutes does it travel?',[num('Duration',span,'min')],'Count forward from the starting time.');
 case 'seconds':{let v=a*60+(difficulty>=3?b:0);return index%2?q('A signal lasts '+v+' seconds. Give its length in minutes and remaining seconds.',[num('Minutes',Math.floor(v/60)),num('Seconds',v%60)],'Divide by 60 and keep the remainder.'):q('A signal lasts '+a+' minutes'+(difficulty>=3?' and '+b+' seconds':'')+'. How many seconds?',[num('Duration',v,'s')],'One minute is 60 seconds.');}
 case 'start':return q('The patrol finishes at '+fmt(t+span)+' after '+span+' minutes. When did it begin?',[time('Start',t)],'Count backwards by the duration.');
 case 'midnight':{const s=1440-n(3,19,10),d=span+20;return q('On Friday at '+fmt(s)+', a watch begins. It lasts '+d+' minutes. When does it end?',[time('Finish',s+d),pick('Day',days,'Saturday')],'Cross midnight at 12:00 am, then count the remaining minutes.');}
 case 'setafter':return q('A bell rings at '+fmt(t)+'. Wind the dial to the time '+span+' minutes later.',[dial('Next bell',t+span)],'Count through any hour boundary before setting the dial.');
 case 'nextbell':{const s=720+h*60+m,d=mod(-s,15);return q('The guardian rings a bell on every quarter hour. It is '+fmt(s)+'. When is the next bell (or now if already on a bell)?',[time('Bell',s+d),num('Wait',d,'min')],'The bells ring at :00, :15, :30 and :45.');}
 case 'timetable':{const s=720+h*60+5*n(0,10,8),w=mod(-s,10);return q('You reach the lift at '+fmt(s)+'. It leaves every ten minutes, including on the hour. A ride takes '+a+' minutes. Find the departure and arrival.',[time('Departure',s+w),time('Arrival',s+w+a)],'Find the first departure at or after arrival, then add the ride.');}
 case 'batch':{const need=a*b+1;return q('The barrier needs '+need+' sparks. The dragon charges '+a+' sparks every '+k+' minutes in complete batches. How long does charging take?',[num('Minutes',(b+1)*k,'min')],'Round the required number of batches up, then multiply by time per batch.');}
 case 'weekday':{const v=n(1,6,10),start=n(0,6,11);return q('The watch begins on '+days[start]+'. What weekday is it '+v+' days later?',[pick('Weekday',days,days[(start+v)%7])],'Count forward through the seven weekdays.');}
 case 'month':{const y=2027,mn=n(0,11,9),last=date(y,mn+1,0).getUTCDate(),s=date(y,mn,last-n(0,3,10)),end=date(y,mn,s.getUTCDate()+a);return q('The seal opens on '+dateName(s)+' '+s.getUTCFullYear()+'. It reopens '+a+' days later. Enter the new date.',[num('Day of month',end.getUTCDate()),pick('Month',months,months[end.getUTCMonth()])],'Count the remaining days in the month, then start at day one of the next.');}
 case 'leap':{const y=[2024,2025,2028,2100,2000,2032][n(0,5,10)],d=date(y,1,28+a);return q('In '+y+', a watch starts on 28 February. What March date is '+a+' days later?',[num('March date',d.getUTCDate())],'February has 29 days in leap years (century years must be divisible by 400).');}
 case 'calendarspan':{const s=date(2027,n(0,11,9),n(20,26,10)),end=new Date(s.getTime()+(a+b)*86400000);return q('A rescue starts on '+dateName(s)+' '+s.getUTCFullYear()+' and ends on '+dateName(end)+' '+end.getUTCFullYear()+'. How many days elapse?',[num('Days',dayDiff(s,end))],'Do not count the starting date as an elapsed day.');}
 case 'routes':{const s=720+h*60+m,fast=a+b,slow=fast+k;return q('From '+fmt(s)+', the ridge takes '+a+' minutes plus '+b+' waiting. The tunnel takes '+slow+' minutes with no wait. Choose the earlier route and arrival.',[pick('Route',['Ridge','Tunnel'],'Ridge'),time('Arrival',s+fast)],'Include waiting time in each total.');}
 case 'deadline':{const end=720+h*60+m,d=a+b+k;return q('The royal gate closes at '+fmt(end)+'. A journey takes '+a+' minutes, inspection '+b+' and rescue '+k+'. What is the latest start time to arrive exactly by closing?',[time('Latest start',end-d)],'Add all durations, then subtract from the deadline.');}
 case 'final1':{let s=h*60+5*n(0,11,8)+720;return q('Read the village clock. The guard arrives '+a+' minutes later and the gate closes '+b+' minutes after that. Find the clock time, guard arrival and closing time.',[time('Clock time',s),time('Guard arrives',s+a),time('Gate closes',s+a+b)],'Read the clock, then add each interval in order.',{clock:s});}
 case 'final2':{const s=1430-n(0,8,8),wait=20+a,travel=b+k;return q('On Friday at '+fmt(s)+', the ice bridge must thaw for '+wait+' minutes. Crossing takes '+b+' minutes and a rescue takes '+k+' minutes. Find total duration, arrival and day.',[num('Total minutes',wait+travel),time('Arrival',s+wait+travel),pick('Day',days,'Saturday')],'Add every interval and count across midnight.');}
 case 'final3':{const s=720+h*60+m,wait=mod(-s,15),charge=(b+1)*k;return q('At '+fmt(s)+', a lift leaves on each quarter hour. The ride takes '+a+' minutes. After arrival, generate '+(a*b+1)+' sparks in batches of '+a+' every '+k+' minutes, then spend '+b+' minutes freeing the Bellkeeper. Find departure, charging duration and rescue completion.',[time('Lift departure',s+wait),num('Charging minutes',charge),time('Rescue complete',s+wait+a+charge+b)],'Wait for the bell, round batches up, and add all durations.');}
 case 'final4':{const s=date(2028,1,27),arrival=date(2028,1,27+a),deadline=23*60+50,travel=a+b,wait=k,depart=deadline-travel-wait;return q('The winter rescue begins on '+dateName(s)+' 2028 and the team reaches the citadel '+a+' days later. On that date the gate closes at '+fmt(deadline)+'. Travel takes '+travel+' minutes and inspection takes '+wait+' minutes. Find the arrival date, latest departure and total journey time.',[num('Day of month',arrival.getUTCDate()),pick('Month',months,months[arrival.getUTCMonth()]),time('Latest departure',depart),num('Total minutes',travel+wait)],'2028 is a leap year. Count across February, then work backwards from closing time.');}
 default:throw Error('Unknown time skill '+skill);
 }
}
// Stable v2 skill IDs, shared across different adventure contexts.
export const skillIds={clock5:[0],clock1:[1],hour:[2],quarter:[16],setclock:[1],digital:[17],format:[17],within:[4],across:[3],duration:[4],seconds:[18],start:[19],midnight:[5],setafter:[3],nextbell:[3],timetable:[3,19],batch:[12],weekday:[8],month:[8],leap:[8],calendarspan:[8],routes:[13,14],deadline:[19],final1:[0,3],final2:[5,8],final3:[13,14],final4:[8,19]};
export function difficultyFor(room,skills={}){return Math.max(1,Math.min(5,skills[skillIds[room[1]][0]]?.difficulty||1));}
export function question(skill,seed,index=0,difficulty=1){
 const ids=skillIds[skill];if(!ids)throw Error('Unknown skill '+skill);
 const L=Math.max(1,Math.min(5,difficulty)),v2=(id,i=index)=>generate('tower',0,id,L,seed,i,{},true);
 let q,source='v2';
 switch(skill){
  case 'clock5':q=v2(0,index%4);break;
  case 'clock1':case 'hour':case 'quarter':case 'format':case 'across':case 'batch':case 'month':q=v2(ids[0]);break;
  case 'seconds':q=L>=3?adaptive(18,seed,L):v2(18);break;
  case 'within':case 'start':q=adaptive(ids[0],seed,L);break;
  case 'setafter':q=generate('tutorial',2,3,L,seed,index,{});break;
  case 'timetable':q=boss('tower',seed,L);break;
  case 'routes':q=challenge('observatory',seed,L);break;
  case 'final2':q=boss('observatory',seed,L);break;
  case 'final3':{
   // Original v2 rescue puzzle and its authoritative plan validator.
   q=generate('tutorial',7,13,L,seed,index,tower({gate:875})[7]);
   q={...q,planStart:905+15*(seed%19)};
   break;
  }
  default:q=extension(skill,seed,index,L);source='frostveil-extension';
 }
 return {...q,skill:ids,difficulty:L,source,guide:q.guide||q.hint,fields:q.fields.map(f=>f.type==='formattedTime'?{...f,type:'formatted'}:f)};
}
export function matches(field,raw){
 if(raw===null||raw===undefined||String(raw).trim()==='')return false;
 return v2Matches(field.type==='formatted'?{...field,type:'formattedTime'}:field,raw);
}
export function solutionPlan(q){if(!q.plan)return undefined;return allPlans(q.planStart).sort((a,b)=>a.end-b.end)[0];}
export function assessAnswer(state,set,context){
 const q=set.questions[set.index],a=set.answers.at(-1);if(!a||set.phase!=='feedback')return;
 if(a.hint)observe(state,q.skill,{hint:true,context});
 observe(state,q.skill,{first:true,ok:a.ok,independent:a.ok&&!a.hint,tag:a.tag,context,difficulty:q.difficulty});
}
export function answerText(f){return f.type==='time'?fmt(f.value):f.type==='dial'?fmt(f.value).split(' ')[0]:String(f.value)+(f.unit?' '+f.unit:'')}
const signature=q=>JSON.stringify([q.story,q.clock,q.fields]);
export function makeSet(room,seed,difficulty=1){
 const [size,required]=gateRules[room[2]],questions=[],seen=new Set();
 for(let i=0;i<size;i++){let q,key;for(let j=0;j<200;j++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;q=question(room[1],seed,i,difficulty);key=signature(q);if(!seen.has(key))break;}if(seen.has(key))throw Error('Question variants exhausted');seen.add(key);questions.push(q);}
 return {questions,required,answers:[],index:0,phase:'question',hint:false};
}
export function submitSet(set,values,plan){
 if(set.phase!=='question'||values.length!==set.questions[set.index].fields.length||set.questions[set.index].fields.some((_,i)=>values[i]===undefined||values[i]===null||String(values[i]).trim()===''))return false;
 const q=set.questions[set.index];
 if(q.plan&&(!plan||!Array.isArray(plan.order)||!plan.lift||!plan.route))return false;
 const bad=q.fields.findIndex((f,i)=>!matches(f,values[i]));
 const ok=q.plan?q.validate(values,plan.order,plan.lift,plan.route):q.validate?q.validate(values):bad===-1;
 set.answers.push({ok,hint:set.hint,tag:ok?'':bad<0?'Rescue plan':errorTag(q.fields[bad],values[bad])});set.phase='feedback';return true;
}
export function advanceSet(set){if(set.phase!=='feedback')return false;if(set.index+1<set.questions.length){set.index++;set.phase='question';set.hint=false;return true;}set.phase='result';return true;}
export const passed=set=>set.phase==='result'&&set.answers.filter(a=>a.ok).length>=set.required;
export const perfect=set=>passed(set)&&set.answers.every(a=>a.ok&&!a.hint);
