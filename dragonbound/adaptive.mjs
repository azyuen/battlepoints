import {num,stamp,dial,pick} from './content.mjs';
import {time,mod,readTime} from './math.mjs';
export function adaptive(id,seed,level=1){
 const L=Math.max(1,Math.min(5,level)), random=(salt,min,max)=>{let x=(seed+salt*2654435761)>>>0;x=Math.imul(x^(x>>>16),0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return min+((x^(x>>>16))>>>0)%(max-min+1)};
 const n=(a,b,s=1)=>random(s,a,b), make=(story,fields,guide,extra={})=>({story,fields:Array.isArray(fields)?fields:[fields],hint:guide,guide,...extra});
 const hour=n(1,11), minute=L===1?n(0,3,2)*15:L===2?n(0,11,2)*5:n(0,59,2), t=720+hour*60+minute;
 const a=n(2,3+L*3,3), b=n(2,4+L*2,4), d=n(2,2+L,5), m=n(5,10+L*17,6);
 switch(id){
 case 0:case 1:case 2:{const v=id===1?n(1,59,7):minute, clock=720+hour*60+v;return make('Read the ancient dial to set the mechanism.',stamp('Bell time',clock),'Locate the hour just passed, then count the minute ticks.',{clock})}
 case 3:case 4:case 5:case 19:{const start=id===5?1440-n(1,20,7):id===4?720+hour*60+n(0,15,7):720+(id===3?Math.min(9,hour):hour)*60+n(45,59,7);const span=id===4?n(5,40,8):id===5?1440-start+m:id===3?60-start%60+m:m;const end=start+span;return make(id===19?'The signal ends at '+time(end)+' after '+span+' minutes. When did it begin?':'The signal begins at '+time(start)+' and lasts '+span+' minutes. When does it end?',stamp(id===19?'Start':'End',mod(id===19?start:end,1440)),id===19?'Work backwards from the finish.':id===4?'Add the minutes within the hour.':'Count to the hour boundary and then count the remaining minutes.',{visual:{kind:'clock',start,end}})}
 case 6:{const v=L<3?a:(10*a+b)/10;return make('A rope measures '+v+' metres. Set the cutter in centimetres.',num('Length',Math.round(v*100),'cm'),'One metre equals 100 centimetres.',{visual:{kind:'ruler',length:Math.round(v*100),unit:'cm'}})}
 case 7:{const k=n(1,9,8);return make('Read the brass gauge at the pointer.',num('Gauge',k*5,'m'),'Divide the full scale into ten equal intervals.',{scale:k})}
 case 8:{const day=n(24,30,8),span=31-day+n(1,8+L,9);return make('A gate opens on '+day+' April. It opens again '+span+' days later. Enter the date in May.',num('May date',day+span-30),'April has 30 days. Count across the month boundary.',{visual:{kind:'calendar',day,span}})}
 case 9:case 10:case 11:return make('A rectangular chamber is '+a+' m long, '+b+' m wide'+(id===11?' and '+d+' m deep':'')+'. Find its '+['perimeter','floor area','volume'][id-9]+'.',num('Measurement',[2*(a+b),a*b,a*b*d][id-9],['m','m²','m³'][id-9]),'Use the edge lengths, square units or cubic layers as appropriate.',{visual:{kind:['edge','tiles','cubes'][id-9],a,b,depth:d}})
 case 12:{const need=a*b+1;return make('A generator releases '+a+' sparks every '+d+' minutes, in full batches. How long until at least '+need+' sparks are ready?',num('Runtime',Math.ceil(need/a)*d,'min'),'Count complete batches, rounding up if necessary.',{visual:{kind:'batch',batch:a,cycles:Math.ceil(need/a),minutes:d}})}
 case 13:case 14:{const x=a+b,y=a+d+L,z=b+d;return make('Three routes take '+x+', '+y+' and '+z+' minutes of travel. Their inspection delays are '+d+', '+b+' and '+a+' minutes respectively. Starting at '+time(t)+', find the earliest arrival.',stamp('Arrival',mod(t+Math.min(x+d,y+b,z+a),1440)),'Add each route’s travel and waiting times before comparing.')}
 case 15:{const span=L<3?d:d+.5, length=a*span+b/2;return make('A gap is '+length+' m wide. Each spell creates a '+span+' m platform. How many whole platforms are needed?',num('Platforms',Math.ceil(length/span)),'Divide the gap by the platform length and round up.',{visual:{kind:'spans',count:Math.ceil(length/span),span,length}})}
 case 16:{const h=n(1,12,9),v=n(0,1,10);return make('Set the dial to quarter '+(v?'past ':'to ')+h+'.',dial('Setting',mod(h*60+(v?15:-15),720)),'A quarter hour is 15 minutes.')}
 case 17:return make('Convert '+time(t)+' to 24-hour time.',num('Four digits',Number(time(t,true).replace(':',''))),'For afternoon hours add twelve, except at noon.')
 case 18:return make('A signal lasts '+a+' minutes'+(L>=3?' and '+b+' seconds':'')+'. Enter its duration in seconds.',num('Duration',a*60+(L>=3?b:0),'s'),'Multiply minutes by 60 and add remaining seconds.')
 case 20:{const v=n(101,999,10);return make('Round '+(v/100).toFixed(2)+' kg to the nearest tenth.',num('Mass',Math.round(v/10)/10,'kg'),'Inspect the hundredths digit.')}
 default:return make('Find '+a+' × '+b+'.',num('Answer',a*b),'Multiply the two quantities.')
 }
}
const matchesArrival=(v,t)=>readTime(v,mod(t,1440)>=720?'pm':'am')===mod(t,1440);
export function challenge(dungeon,seed,level=1){
 const L=Math.max(1,Math.min(5,level)), a=3+seed%7,b=4+Math.floor(seed/7)%8,delay=2+Math.floor(seed/56)%5, start=dungeon==='observatory'?1430+seed%9:900+seed%40;
 const routes=[a+b+delay,a+2*b,b+2*a+1], best=Math.min(...routes),names=['Reed','Deep','Spire'], choices=names.filter((_,i)=>routes[i]===best);
 const cost=2+L, capacity=best*cost, story='The rescue starts at '+time(start)+'. Three passages take '+(a+b)+', '+(a+2*b)+', and '+(b+2*a+1)+' minutes. Reed has an additional '+delay+' minute wait. '+(L>=3?'Your dragon uses '+cost+' energy per minute including waits. ':'')+'Choose the earliest route and arrival time'+(L>=3?', then calculate energy needed.':'.');
 const fields=[pick('Passage',names,choices[0]),stamp('Arrival',mod(start+best,1440)),...(L>=3?[num('Energy',capacity)]:[])];
 return {name:'The final rescue',skill:[13,14],story,fields,hint:'Include the waiting time before comparing routes.',guide:'Compare the three total durations, then add the shortest to the departure time.',clue:'The rescue succeeds. The treasure vault opens.',scene:'escape',validate:(v)=>choices.includes(v[0])&&String(v[1]).trim()!==''&&matchesArrival(v[1],start+best)&&(L<3||Number(v[2])===capacity)};
}
