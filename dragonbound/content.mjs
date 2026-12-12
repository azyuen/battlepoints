import {voidSkills} from './voidlands.mjs';
import {emberSkills} from './emberfall.mjs';
import {duneSkills} from './dunewatch.mjs';
import {elderSkills} from './elderwood.mjs';
import {time,duration,lifts,routes,cycleTime,allPlans,finish,readTime,mod} from './math.mjs';
import {fractionMatches} from './fractions.mjs';
export const dragons={Ember:['Cinderwing','#ee8854','#933f40'],Frost:['Glacierwing','#83dce8','#426baf'],Terra:['Mosswing','#a6cc79','#4e8068']};
export const realms=[['Dunewatch','Probability & Statistics'],['Emberfall','Number & Patterns'],['Frostveil','Time & Scheduling'],['Elderwood','Geometry & Spatial Reasoning'],['Crystaldeep','Measurement'],['Stormreach','Fractions, Decimals & Percentages'],['Voidlands','Algebra & Logic']];
import {windSkills,skySkills,cloudSkills,heartSkills} from './windhaven.mjs';
export const skills=['Clock · five minutes','Clock · one minute','Hour hand','Elapsed · across hours','Elapsed · within hour','Elapsed · midnight','Metric conversion','Scale reading','Calendar','Perimeter','Area','Volume','Rates','Optimisation','Multistep reasoning','Length & estimation','Quarter hours','24-hour time','Seconds','Starting times','Decimal rounding','Equal parts','Equivalent fractions','Simplifying fractions','Comparing fractions','Fractions of quantities','Fraction addition','Fraction subtraction','Mixed numbers','Number-line position','Fractional distance','Recovering the whole','Changing the whole','Fraction multiplication','Unit-fraction division','Benchmarks',...windSkills,...skySkills,...cloudSkills,...heartSkills,...elderSkills,...duneSkills,...emberSkills,...voidSkills]
export const num=(label,value,unit='')=>({type:'number',label,value,unit});
export const stamp=(label,value)=>({type:'time',label,value});
export const pick=(label,options,value)=>({type:'select',label,options,value});
export const dial=(label,value)=>({type:'dial',label,value});
export function matches(f,raw){
 if(f.type==='formattedTime')return String(raw).trim().toLowerCase().replace(/\s/g,'')===f.value.replace(/\s/g,'');
 if(f.type==='fraction')return fractionMatches(f.value,raw);
  if(raw==null||String(raw).trim()==='')return false;
  if(f.type==='time')return readTime(raw,f.value%1440>=720?'pm':'am')===mod(f.value,1440);
  if(f.type==='dial')return Number(raw)===mod(f.value,720);
  if(f.type==='number'||f.type==='scale'){
    const text=String(raw).trim();
    const fraction=text.match(/^([+-]?\d+)\s*\/\s*(\d+)$/);
    if(fraction)return +fraction[2]>0 && +fraction[1]/+fraction[2]===f.value;
    if(!/^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(text))return false;
    return Number(text.replace(/,/g,''))===f.value;
  }
  return raw===f.value;
}
const room=(name,skill,story,fields,hint,guide,clue,scene)=>({name,skill,story,fields,hint,guide,clue,scene});
export function tower(r){
 const gate=r.gate,deadline=945,plans=allPlans(),best=Math.min(...plans.map(p=>p.end));
 return [
 {...room('The Clockwork Gate',[gate%5?1:0,2],'This dial records a '+(gate>=1080?'night':'daytime')+' bell. Read it to release the bolts.',[stamp('Gate time',gate)],'Find the last number the short hand passed.','Each long tick is five minutes. Count the small ticks after it.', 'Gate inscription · '+time(gate),'gate'),clock:gate},
 {...room('The Moving Platforms',[15],'A 12 m chasm breaks the path. Your dragon forges 2.5 m of bridge with each spell. Cast the fewest spells that reach the far side.',[num('Platforms',Math.ceil(12/2.5))],'Four spells cover ten metres.','The last platform may overlap the far ledge.','Five 2.5 m spans bridge the chasm.','bridge'),visual:{kind:'spans',count:5,span:2.5,length:12}},
 room('The Guardian’s Schedule',[3],'The brass sentinel leaves on a bell every 15 minutes. Its last bell rang at 2:50 pm. Set the next bell to slip through.',[dial('Next patrol bell (pm)',905)],'Reach three o’clock first.','Ten minutes reach the hour. Five minutes remain.','Departure bells · 3:05 pm, then every 15 min. Rescue starts on the 3:05 bell.','guardian'),
 room('The Ancient Lift',[12],'Copper climbs 120 m at 20 m/min. Silver climbs 180 m at 45 m/min. Choose the shorter ride and measure its advantage.',[pick('Lift',Object.keys(lifts),'Silver'),num('Time saved',2,'min')],'How many minutes of motion cover each shaft?','Copper takes six minutes. Compare it with the silver ride.','Copper lift · 6 min. Silver lift · 4 min. Both leave only on a bell.','lift'),
 {...room('The Crystal Reservoir',[12],'The cage needs 60 sparks. Your portable generator releases 8 sparks at the end of each 3-minute cycle. How soon can you open it?',[num('Generator runtime',cycleTime(60,8,3),'min')],'Check whether seven complete cycles supply enough.','Seven cycles give 56 sparks. The cage needs one more full cycle.','Charge · 24 min. Generator works at either landing, only while stationary.','charge'),visual:{kind:'batch',batch:8,cycles:8,minutes:3}},
 {...room('The Escape Routes',[12,4],'Scout the three exits. Include every obstacle stop in each travel time.',Object.entries(routes).map(([name,v])=>num(name,duration(v),'min')),'Use the speed to find the moving time.','A delay happens once, after the journey.','Aqueduct · 7 min. Causeway · 6 min. Gallery · 7 min.','routes'),routes:true},
 {...room('The Dragon Chamber',[0,2],'Read the shutdown dial. The cage must be charged and the lift journey complete before the two-minute rescue. The exit closes at the dial time this afternoon.',[stamp('Shutdown time',deadline)],'The long hand points to a five-minute group.','The short hand has passed three. The long hand is three quarters around.','Deadline · '+time(deadline)+'. Rescue · 2 min. Arriving exactly at shutdown is safe.','cage'),clock:deadline},
 {...room('Escape the Clock Tower',[13,14],'Bring the time dragon home as early as possible. Start at the 3:05 pm bell. Use your journal and build the rescue sequence.',[stamp('Predicted arrival',best)],'Check where you will be when a departure bell rings.','Try both charging locations. A lift cannot depart between bells.','The time dragon is free. Frostveil’s great clock turns again.','escape'),plan:true,validate:(v,order,lift,route)=>finish(order,lift,route)===best&&matches(stamp('',best),v[0])}
 ];
}
export function planFeedback(draft){
 const end=finish(draft.order,draft.lift,draft.route);
 if(end===null)return 'The cage is still locked. Check what has to happen before the rescue.';
 if(end>945)return 'The exit closes before this plan reaches it.';
 if(!matches(stamp('Arrival',end),draft[0]))return 'Check the arrival time against the bell schedule.';
 return 'This plan reaches safety. Can you bring the dragon home earlier?';
}
export function errorTag(f,v){
 if(f.type==='time'){
 const got=readTime(v,f.value>=720?'pm':'am'), actual=f.value;
 if(mod(got,60)===mod(actual,60)&&mod(got-actual,720)===60)return 'Rounded hour hand forward';
 if(mod(actual,60)%5===0&&mod(got,60)===mod(actual,60)/5)return 'Read minute-hand numeral as minutes';
 if(mod(got,720)===mod(Math.round(mod(actual,60)/5)*60+Math.floor(mod(actual,720)/60)*5,720))return 'Swapped clock hands';
 }
 return 'Recheck '+f.label.toLowerCase();
}
