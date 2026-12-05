// Fractions stay as integer pairs through generation, display and assessment.
import {num,pick} from './content.mjs';
export const frostDungeons={
 grotto:{title:'Prism Grotto',focus:'Read, compare and rebuild fractions',art:'prism',skills:[21,22,23,24,25,22,24],requires:[],realm:'frostveil'},
 glacier:{title:'Aurora Glacier',focus:'Combine fractions and reason beyond one whole',art:'aurora',skills:[28,26,27,25,26,27,28],requires:['grotto'],realm:'frostveil'}
};
const gcd=(a,b)=>b?gcd(b,a%b):a;
export function fraction(n,d){const k=gcd(n,d);return n/k+'/'+d/k}
function answer(label,n,d){return {type:'fraction',label,value:fraction(n,d)}}
export function fractionMatches(expected,input){
 const s=String(input).trim();
 const m=s.match(/^(?:(\d{1,6})\s+)?(\d{1,6})\s*\/\s*(\d{1,6})$/);
 const decimal=s.match(/^(\d{0,6})(?:\.(\d{1,6}))?$/);
 let n,d;
 if(m){d=+m[3];if(!d||(m[1]&&+m[2]>=d))return false;n=Number(m[1]||0)*d+Number(m[2])}
 else if(decimal&&s){d=10**(decimal[2]?.length||0);n=Number((decimal[1]||'0')+(decimal[2]||''))}
 else return false;
 const [a,b]=expected.split('/').map(Number);return n*b===a*d;
}
const names={grotto:['The Prism Gate','Twin Ice Lenses','The Shard Cutter','The Mirror Fork','The Lantern Flock','The Echo Lens','The Split Crossing','The Faceted Lynx'],glacier:['The Cairn Stair','The Meltwater Channel','The Leaking Cistern','The Aurora Flock','The Joining of Streams','The Broken Floe','The Summit Marker','The Aurora Stag']};
export function fractionPuzzle(id,seed,L=1){
 const d=[4,6,8,10,12][Math.min(4,L-1+(seed%2))],n=1+(seed%(d-1)),k=2+Math.floor(seed/11)%Math.min(2+L,6);
 const bar=(n,d)=>({kind:'fraction',n,d});
 const make=(story,fields,hint,guide,visual,given)=>({story,fields,hint,guide,visual,given});
 switch(id){
 case 21:return make('The gate is divided into equal panes. What fraction of the whole gate glows?', [answer('Glowing fraction',n,d)],'Count all the equal panes first.','The glowing panes form the numerator. All the panes form the denominator.',bar(n,d),bar(n,d));
 case 22:return make('One lens is lit to '+n+'/'+d+'. Its twin has '+d*k+' equal panes. How many must glow to match it?',[num('Glowing panes',n*k)],'Both lenses are the same size.','Each old pane becomes '+k+' new panes. Multiply the lit count by '+k+' too.',bar(n*k,d*k),bar(n,d));
 case 23:{const [a,b]=fraction(n,d).split('/').map(Number);return make('The cutter reads '+n*k+'/'+(d*k)+'. Enter this fraction in its simplest form.',[num('Numerator',a),num('Denominator',b)],'Look for a factor shared by the top and bottom.','Divide both numbers by their greatest common factor.',bar(a,b))}
 case 24:{const m=1+Math.floor(seed/7)%(d/2);const right=d/2,left=n*right,other=m*d;
 return make('Two paths use identical whole bridges. The west path has '+n+'/'+d+' of its bridge frozen solid. The east has '+m+'/'+right+'. Which has the greater frozen length?',[pick('Path',['West','East','Equal'],left===other?'Equal':left>other?'West':'East')],'Express both lengths in the same sized pieces.','Double the east numerator and denominator, then compare the numerators.',bar(Math.max(n,2*m),d))}
 case 25:if(L>=3)return make(n+'/'+d+' of the flock carries '+n*k+' crystals, one per bird. How many birds are in the whole flock?',[num('Whole flock',d*k)],'Find how many birds make one part.','Divide the known group by '+n+', then multiply by '+d+'.',bar(n,d));
 return make('A flock carries '+d*k+' crystals. The dragon needs '+n+'/'+d+' of them to wake the lanterns. How many crystals is that?',[num('Crystals',n*k)],'Find one equal group first.','Divide '+d*k+' by '+d+' to find one group, then take '+n+' groups.',bar(n,d));
 case 26:case 27:{const half=d/2,b=1+Math.floor(seed/5)%(half-1),a=id===27?2*b+1+seed%(d-2*b):n;
 const op=id===26?' + ':' − ',result=id===26?a+2*b:a-2*b;
 if(L>=3&&id===26)return make('The gauge rose from '+a+'/'+d+' to '+result+'/'+d+' of a flask. What fraction of a flask did you add?',[answer('Amount added',2*b,d)],'Find the change between the two readings.','Subtract the starting reading from the final reading.',bar(2*b,d));
 return make('The cistern gauge measures whole flasks. Set it to '+a+'/'+d+op+b+'/'+half+' of a flask.',[answer('Amount in flasks',result,d)],'Rewrite the second amount with denominator '+d+'.','Multiply both parts of the second fraction by two. Then combine or remove equal pieces.',bar(result,d))}
 default:{const whole=1+seed%Math.min(L+1,4);return make('One floe spans one whole stride. A trail covers '+whole+' whole strides and '+n+'/'+d+' of another. If each piece is 1/'+d+' of a stride, how many pieces is that?',[num('Individual pieces',whole*d+n)],'Count the pieces in the complete strides first.','Each complete stride contains '+d+' pieces. Add the remaining '+n+' pieces.',bar(whole*d+n,d))}
 }
}
export function frostRooms(r){
 const id=r.dungeon,seed=r.seed||0,d=frostDungeons[id];
 const rooms=d.skills.map((skill,i)=>{const L=r.adaptiveLevels?.[skill]||1;
 return {...fractionPuzzle(skill,(seed+i*7919)>>>0,L),name:names[id][i],difficulty:L,skill:[skill],scene:d.art,clue:names[id][i]+' restored.'}});
 const parts=4+2*(seed%4),unit=2+seed%5,lit=1+seed%(parts-1);
 const grotto=id==='grotto',needed=parts-lit;
 rooms.push({name:names[id][7],scene:'escape',skill:grotto?[21,25]:[26,27],difficulty:r.adaptiveLevels?.[grotto?25:27]||1,
 story:grotto?'The lynx guards '+parts+' equal lanterns. '+lit+' already glow. What fraction is dark? Each dark lantern needs '+unit+' crystals. How many crystals will light them all?':
 'The stag guards a spring holding 2 whole flasks. You pour out '+lit+'/'+parts+' of a flask, then return half a flask. Find the amount after each move.',
 fields:grotto?[answer('Dark fraction',needed,parts),num('Crystals needed',needed*unit)]:[answer('After pouring out',2*parts-lit,parts),answer('After returning half',2*parts-lit+parts/2,parts)],
 hint:grotto?'Count the unlit lanterns first.':'Write two whole flasks using denominator '+parts+'.',
 guide:grotto?'Subtract the glowing lanterns from the total. Multiply the missing count by the crystals per lantern.':'Subtract the poured pieces first. Half a flask restores '+parts/2+' pieces.',
 visual:{kind:'fraction',n:grotto?needed:2*parts-lit+parts/2,d:parts},clue:names[id][7]+' released the aurora.'});
 return rooms;
}
