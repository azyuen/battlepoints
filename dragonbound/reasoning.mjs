import {adaptive} from './adaptive.mjs';
import {num,stamp,pick} from './content.mjs';
import {time,mod} from './math.mjs';
export function reasoning(id,seed,L=1){
 if(L<2)return adaptive(id,seed,L);
 const a=3+seed%7,b=2+Math.floor(seed/7)%6,k=2+Math.floor(seed/42)%4;
 let visual;
 const make=(story,fields,guide)=>({story,fields,hint:guide,guide,visual});
 const n=(label,value,unit)=>num(label,value,unit);
 if([3,4,5,19].includes(id)){
 const offset=Math.floor(seed/168)%11
 const start=id===5?1428+offset:720+a*60+(id===4?offset:45+offset)
 const wait=id===4?b:b*5,travel=id===4?a*3:a*7+offset,end=start+wait+travel;
 visual={kind:'clock',start,end:L===2?start+travel:end};
 if(L===2)return make('A bell rings at '+time(start)+'. It rings again '+travel+' minutes later. When?', [stamp('Next bell',mod(start+travel,1440))],'Cross the hour boundary before adding remaining minutes.');
 if(L===3)return make('Depart at '+time(start)+', wait '+wait+' minutes, then travel '+travel+' minutes. Find total duration and arrival.',[n('Duration',wait+travel,'min'),stamp('Arrival',mod(end,1440))],'Add waiting and travel, then advance the clock.');
 if(L===4)return make('Arrive at '+time(mod(end,1440))+'. Travel takes '+travel+' minutes after a '+wait+' minute wait. When must you depart?', [stamp('Departure',mod(start,1440))],'Subtract both intervals from arrival.');
 return make('A gate closes at '+time(mod(end,1440))+'. Route A takes '+travel+' minutes plus '+wait+' minutes waiting. Route B takes '+(travel+wait+k)+' minutes with no wait. Which allows the latest departure, and when?', [pick('Route',['A','B'],'A'),stamp('Departure',mod(start,1440)),n('Minutes saved',k,'min')],'Compare total durations, then work backwards from the deadline.');
 }
 if(id===9||id===10||id===11){
 const unit=id===9?'m':id===10?'m²':'m³',v=id===9?2*(a+b):id===10?a*b:a*b*k;
 visual={kind:['edge','tiles','cubes'][id-9],a,b:L>=4?b+k:b,depth:k};
 if(L===2)return make('A rectangle is '+a+' m by '+b+' m'+(id===11?' and '+k+' m deep':'')+'. Find '+['perimeter','area','volume'][id-9]+'.',[n('Measure',v,unit)],'Use the appropriate edge, surface or layer measure.');
 if(L===3)return make('A rectangle has '+['perimeter','area','volume'][id-9]+' '+v+' '+unit+' and length '+a+' m'+(id===11?' and depth '+k+' m':'')+'. Find its width.',[n('Width',b,'m')],'Reverse the measurement formula.');
 const extra=id===9?2*k:id===10?a*k:a*k*k;
 return make('A chamber is '+a+' m long and '+b+' m wide'+(id===11?' and '+k+' m deep':'')+'. Extend its width by '+k+' m. Find the new '+['perimeter','area','volume'][id-9]+(L===5?' and the increase.':'.'),[n('New measure',v+extra,unit),...(L===5?[n('Increase',extra,unit)]:[])],'Compare the original and extended measurements.');
 }
 if(id===6||id===15){
 const cm=a*100+b*10,part=k*10;
 if(L===2)return adaptive(id,seed,L);
 return make('A cable is '+(cm/100)+' m long. Cut '+part+' cm pieces. '+(L===3?'How many complete pieces fit?': 'How many complete pieces fit and how many centimetres remain?')+(L===5?' How many additional centimetres are needed for one more piece?':''),[n('Pieces',Math.floor(cm/part)),...(L>=4?[n('Remainder',cm%part,'cm')]:[]),...(L===5?[n('Extra needed',part-cm%part,'cm')]:[])],'Convert to centimetres, divide into complete pieces and check the remainder.');
 }
 if([12].includes(id)&&L>=3){const need=a*b+1,batches=Math.ceil(need/a),duration=batches*k;visual={kind:'batch',batch:a,cycles:batches,minutes:k};return make('A machine makes '+a+' crystals every '+k+' minutes in complete batches. You need '+need+' crystals. '+(L===3?'Find the runtime.': 'Find the runtime and surplus crystals.')+(L===5?' A second machine takes one minute longer per batch. How much slower is it?':''),[n('Runtime',duration,'min'),...(L>=4?[n('Surplus',batches*a-need)]:[]),...(L===5?[n('Extra time',batches,'min')]:[])],'Round the number of batches up, then calculate time and surplus.');}
 return adaptive(id,seed,L);
}
