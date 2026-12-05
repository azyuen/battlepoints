import {num,stamp,dial,pick} from './content.mjs';
export function practice(id,n=0,level=1){
 const k=n%3;
 const make=(story,field,explain,extra={})=>({story,fields:[field],guide:explain,hint:explain,...extra});
 switch(id){
 case 0:case 1:case 2:{let t=720+(Math.floor(n/3)%12)*60+(level>=3||id!==0?n%60:5*(n%12));return make('The watchmaker’s spare dial marks an evening bell. Read its face.',stamp('Evening bell',t),'Trace the short hand back to the last hour. Count minute ticks clockwise.',{clock:t})}
 case 3:case 4:case 5:case 18:case 19:{let t=id===5?1430:id===4?910:950,m=level>=3?11+n%49:15+k*5;if(id===18)return make('A signal lasts '+(2+k)+' minutes. Set its timer.',num('Timer',(2+k)*60,'s'),'Each minute holds 60 seconds.');
 if(id===19)return make('The lift arrives at 4:00 pm after '+m+' minutes. When did it leave?',stamp('Departure',960-m),'Count back from four o’clock.');
 return make('The beacon starts at '+(id===5?'11:50 pm':id===4?'3:10 pm':'3:50 pm')+' and burns for '+m+' minutes. When does it fade?',stamp('End time',(t+m)%1440),'Count the minutes to the next hour, then use the remainder.')}
 case 6:return make('A coil holds '+(2+k*.5)+' metres of wire. Set the cutter in centimetres.',num('Cutter',(2+k*.5)*100,'cm'),'Each metre spans 100 centimetres.');
 case 7:if(k===1)return make('Set the measuring rail to the halfway mark between 20 and 30 metres.',{type:'scale',label:'Rail position',value:25,unit:'m'},'Each notch is five metres.');
 return make('Read the brass gauge at the gold pointer.',num('Gauge',(3+k)*5,'m'),'The ten equal spaces run from zero to fifty metres.',{scale:3+k});
 case 8:return make('The tide gate opened on Monday 27 April. It opens again '+(5+k)+' days later. Choose the May date.',num('Day of May',2+k),'April ends on the 30th.');
 case 9:case 10:case 11:{let w=3+k;return make('The reservoir is '+w+' m wide, 4 m long and 2 m deep. '+['How much rail surrounds the rim?','How much tile covers the floor?','How much water fits inside?'][id-9],num(['Rail','Tile','Capacity'][id-9],[2*(w+4),w*4,w*8][id-9],['m','m²','m³'][id-9]),'Sketch the rectangular floor; each layer is one metre deep.')}
 case 12:return make('A small cell gives 4 sparks every 2 minutes, in full batches. When are '+(13+k)+' sparks available?',num('Runtime',8,'min'),'Three cycles give 12 sparks. You need the next batch.');
 case 13:case 14:return make('From noon, a ferry takes 6 min plus a 3 min wait. A bridge crossing takes '+(7+k)+' min. Enter the earliest arrival.',stamp('Arrival',720+Math.min(9,7+k)),'Compare the complete travel times.');
 case 16:return make('Turn the shrine dial to quarter to '+['four','five','six'][k]+'.',dial('Shrine setting',(3+k)*60+45),'Quarter to means fifteen minutes before the hour.');
 case 20:return make('A crystal weighs '+['2.76','3.94','4.95'][k]+' kg. The lift scale reads to the nearest tenth. Set its counterweight.',num('Counterweight',[2.8,3.9,5][k],'kg'),'Compare the hundredths digit with five.');
 case 17:return make('The night ferry leaves at '+(8+k)+':15 pm. Choose its 24-hour departure.',pick('Departure',['08:15','10:15','20:15','21:15','22:15'],(20+k)+':15'),'Add twelve to evening hours from one through eleven.');
 default:return make('A ledge is '+(7+k)+' metres away. Each plank spans 2 metres. Take the fewest whole planks.',num('Planks',Math.ceil((7+k)/2)),'A partial plank still uses one whole plank.');
 }
}
