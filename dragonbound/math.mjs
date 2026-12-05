export const mod = (n, base) => ((n % base) + base) % base;
export const angles = t => ({hour: mod(t,720)/2, minute: mod(t,60)*6});
export function time(t, digital=false) {
  const h=Math.floor(mod(t,1440)/60), m=String(mod(t,60)).padStart(2,'0');
  return digital ? String(h).padStart(2,'0')+':'+m : (h%12||12)+':'+m+' '+(h<12?'am':'pm');
}
export function readTime(value, period) {
  const m=String(value).trim().toLowerCase().replace(/[.](?=[mp]|$)/g,'').match(/^(\d{1,2})[:. ]?(\d{2})\s*(am|pm)?$/);
  if(!m) return NaN;
  let h=Number(m[1]), minutes=Number(m[2]);
  if(h>23||minutes>59||(m[3]&&(h<1||h>12))) return NaN;
  if(m[3]||(h>=1&&h<=12&&period)) h=h%12+((m[3]||period)==='pm'?12:0);
  return h*60+minutes;
}
export const cycleTime=(need,yieldPer,cycle)=>Math.ceil(need/yieldPer)*cycle;
export const lifts={Copper:{length:120,speed:20},Silver:{length:180,speed:45}};
export const routes={Aqueduct:{length:240,speed:60,delay:3},Causeway:{length:300,speed:50,delay:0},Gallery:{length:120,speed:40,delay:4}};
export const duration=r=>r.length/r.speed+(r.delay||0);
export const patrolAfter=t=>t+mod(5-t,15);
export const actions=['Charge','Lift','Rescue','Exit'];
// Charging opens the cage. The portable generator can run at either landing.
// The lift ONLY departs on a patrol bell. All actions are sequential.
export function finish(order,lift,route,start=905){
  if(!lifts[lift]||!routes[route]||order.length!==4||new Set(order).size!==4||
    !actions.every(a=>order.includes(a))||order[2]!=='Rescue'||order[3]!=='Exit') return null;
  let t=start;
  for(const a of order) {
    if(a==='Charge') t+=cycleTime(60,8,3);
    if(a==='Lift') t=patrolAfter(t)+duration(lifts[lift]);
    if(a==='Rescue') t+=2;
    if(a==='Exit') t+=duration(routes[route]);
  }
  return t;
}
export const allPlans=(start=905)=>[actions,['Lift','Charge','Rescue','Exit']].flatMap(order=>
  Object.keys(lifts).flatMap(lift=>Object.keys(routes).map(route=>({order,lift,route,end:finish(order,lift,route,start)}))));
