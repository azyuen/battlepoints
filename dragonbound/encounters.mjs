import {adaptive} from './adaptive.mjs';
import {reasoning} from './reasoning.mjs';
import {tower,num,stamp,pick,dial} from './content.mjs';
import {fractionPuzzle,frostRooms} from './fractions.mjs';
import {boss} from './bosses.mjs';
import {time,allPlans,finish,readTime} from './math.mjs';

// Order follows the room definitions, including the separate first-visit rescue.
export const profiles={
 tutorial:'FIIAAAFB', tower:'FFFIIIFB', observatory:'IFIFIIAB',
 foundry:'FFIFFFFB', citadel:'FFIFFIIB', skybridge:'AIAAAAAB', palace:'FIFFIAAB',
 grotto:'FFFIIFIB', glacier:'IIIIIIIB', lake:'IIIFIIFB',
 orchard:'IAIAAAAB', mirror:'AAIAIIAB', crown:'FFFIIFFB'
};
export function classification(key,step,id,L,review=false){
 if(!review&&step===7)return 'B';
 let c=review?('0 1 2 6 7 16 17 18 20 21 22 23 35'.split(' ').includes(String(id))?'F':[12,13,14,31,32,33].includes(id)?'A':'I'):profiles[key][step];
 if(key!=='tutorial'&&key!=='crown'||review){
  if([3,4,5,19].includes(id)&&L>=3||[6,15].includes(id)&&L>=3||[9,10,11].includes(id)&&L>=4||id===25&&L>=3)c='A';
  else if([9,10].includes(id)&&L===3)c='I';
 }
 return c;
}
function task(story,field,guide,extra={}){return {story,fields:[field],hint:guide,guide,...extra}}
function clockTask(seed,index,L,id){
 const hour=seed%12,minutes=[0,30,seed%2?15:45,5*(1+seed%11),1+(seed%11)*5+seed%4];
 const minute=id===1?1+seed%59:minutes[index%5],value=(seed%2?720:0)+60*hour+minute;
 return task('Read the '+(value>=720?'afternoon or evening':'morning')+' bell on the tower dial.',stamp('Bell time',value),'Read the last hour mark passed by the short hand. Count the minute marks from twelve.',{clock:value,clockFace:index%2,clockLabels:L<3||index%2===0});
}
function metric(seed,index){
 const [large,small,k,object]=[['m','cm',100,'rope'],['L','mL',1000,'flask'],['kg','g',1000,'crate'],['cm','mm',10,'gear'],['km','m',1000,'trail']][index%5];
 const reverse=(index+Math.floor(seed/7))%2===0,v=(2+seed%89)/10;
 return task('The '+object+' measures '+(reverse?Math.round(v*k):v)+' '+(reverse?small:large)+'. Convert the reading.',num('Measurement',reverse?v:Math.round(v*k),reverse?large:small),'One '+large+' equals '+k+' '+small+'.');
}
function tutorial(step,seed,index,L){
 if(step===0||step===6)return clockTask(seed,index,L,0);
 if(step===1)return adaptive(15,seed,2);
 if(step===2){const start=720+(1+seed%10)*60+45+seed%14,span=16+seed%25;
 return task('The patrol rings at '+time(start)+'. Set the next bell, '+span+' minutes later.',dial('Next bell',(start+span)%720),'Count the minutes to the next hour, then add the remainder.');}
 if(step===3){const a=3+seed%7,b=a+1+seed%4,swap=seed%2,x=swap?a:b,y=swap?b:a;
 return {story:'Copper climbs '+x*20+' m at 20 m/min. Silver climbs '+y*45+' m at 45 m/min. Which lift saves time, and how much?',fields:[pick('Lift',['Silver','Copper'],x<y?'Copper':'Silver'),num('Time saved',b-a,'min')],hint:'Divide each distance by its speed.',guide:'Compare the two ride times and subtract the shorter from the longer.'};}
 if(step===4)return adaptive(12,seed,L);
 if(step===5){const a=3+seed%7,b=4+seed%5;
 return {story:'An aqueduct spans '+a*30+' m at 30 m/min, with a '+b+' minute inspection. The causeway spans '+(a+1)*20+' m at 20 m/min without stops. Find both travel times.',
 fields:[num('Aqueduct',a+b,'min'),num('Causeway',a+1,'min')],hint:'Include stopped time.',guide:'Divide each route length by its speed and add its stops.'};}
 const q=tower({gate:875})[7],start=905+15*(seed%19),best=Math.min(...allPlans(start).map(p=>p.end));
 return {...q,story:'The rescue now starts on the '+time(start)+' bell. Bells continue every 15 minutes. The exit closes at '+time(start+40)+'. Use the lift, generator and route specifications in your journal to find the earliest rescue.',fields:[stamp('Predicted arrival',best)],validate:(d,o,l,r)=>finish(o,l,r,start)===best&&readTime(d[0],'pm')===best};
}
function crown(step,seed,index,base){
 if(step===7){const q={...base},extra=1+seed%20;
 return {...q,story:q.story+' Each south shield also needs '+extra+' binding gems. Enter the south allocation in gems.',fields:q.fields.map((f,i)=>i===2?num('South binding gems',f.value*extra):f)};}
 const d=4+seed%12,n=1+Math.floor(seed/17)%(d-1),k=2+seed%8;
 if(step<3){const prompts=['A tank has '+d+' equal chambers. '+n+' are full. What fraction is stored?','Of '+d+' filled chambers, '+n+' can drain. What fraction of the stored water is usable?','A full tank powers '+d+' identical shields. What fraction powers one?'];
 return task(prompts[step],{type:'fraction',label:'Share',value:(step===2?1:n)+'/'+d},'Use the indicated whole as the denominator.');}
 if(step<5)return task('The beacon houses '+d*k+' nests. '+n+'/'+d+' need shields. How many shields are needed?',num('Shields',n*k),'Find one equal group, then multiply by the numerator.');
 return task('A passage takes '+k+' minutes per equal section. There are '+d+' sections. How long is the passage?',num('Duration',d*k,'min'),'Multiply the time for one section by the number of sections.');
}
export function generate(key,step,id,L,seed,index,base,review=false){
 if(!review&&key==='tutorial')return tutorial(step,seed,index,L);
 if(!review&&key==='crown')return crown(step,seed,index,base);
 if(!review&&step===7)return id>=21?frostRooms({dungeon:key,seed,adaptiveLevels:{[id]:L}})[7]:boss(key,seed,L);
 if(id<=1)return clockTask(seed,index,L,id);
 if(id===6&&L<3)return metric(seed,index);
 if(id===2){
  const hour=1+seed%12,minute=36+Math.floor(seed/13)%24,value=hour*60+minute;
  return task('The short hand is approaching the next hour. Which hour has already begun?',num('Hour',hour),'Trace backwards from the short hand to the most recent hour mark.',{clock:value,clockFace:index%2,clockLabels:true});
 }
 if(id===7){const unit=['m','g','mL','cm','L'][index%5],interval=[2,5,10,20,50][seed%5],start=(seed%6)*interval,mark=1+Math.floor(seed/7)%9;
 return task('Read the pointer on the '+unit+' gauge.',num('Reading',start+mark*interval,unit),'Subtract the endpoint readings and divide by ten gaps. Count from the first label.',{line:{start,end:start+10*interval,ticks:10,mark},visual:{kind:'ruler',unit,length:start+mark*interval,max:start+10*interval}});}
 if(id===17){const v=seed%1440,reverse=index%2;
 return task('Convert '+time(v,!reverse)+' to '+(reverse?'24-hour':'12-hour')+' time.',{type:'formattedTime',label:reverse?'HH:MM':'h:mm am/pm',value:time(v,!!reverse)},'Midnight is 00:00 and noon is 12:00. Afternoon hours after noon are twelve higher on a 24-hour clock.');}
 if(id===18){const v=2+seed%58;return task('Convert '+(index%2?v*60+' seconds':v+' minutes')+'.',num('Duration',index%2?v:v*60,index%2?'min':'s'),'One minute is sixty seconds.');}
 if(id===25&&L<3&&index%3!==0){
  const d=3+seed%8,n=1+seed%(d-1),k=2+seed%7;
  return index%3===1?task('There are '+d*k+' berries. Your dragon eats '+n+'/'+d+' of them. How many berries remain?',num('Berries left',(d-n)*k),'Find one equal group, then count the groups left over.'):
   task('Each crate holds '+k+' crystals. '+n+' of '+d+' equal crates glow. How many crystals belong to the glowing share?',num('Glowing crystals',n*k),'Count the crystals in the selected crates.');
 }
 if(id===24&&index%2){const q=fractionPuzzle(id,seed,L),f=q.fields[0];return {...q,story:q.story.replace('greater frozen length','shorter frozen length'),fields:[{...f,value:({West:'East',East:'West',Equal:'Equal'})[f.value]}]};}
 if(id===21&&index%2){const q=fractionPuzzle(id,seed,L),{n,d}=q.given;return {...q,story:'What fraction of the gate is still dark?',fields:[{...q.fields[0],value:(d-n)+'/'+d}]};}
 if(id===22&&index%2){const d=3+seed%9,n=1+seed%(d-1),k=2+seed%5;return task('A lens has '+n*k+' of '+d*k+' panes lit. Group the panes into '+d+' equal sectors. How many sectors represent the same share?',num('Sectors',n),'Divide both pane counts by the same factor.');}
 return id>=21?fractionPuzzle(id,seed,L):reasoning(id,seed,L);
}
