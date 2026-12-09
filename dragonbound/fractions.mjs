// Fractions stay as integer pairs through generation, display and assessment.
import {windPuzzle} from './windhaven.mjs';
import {num,pick} from './content.mjs';
export const frostDungeons={
 grotto:{title:'Prism Grotto',focus:'Read, compare and rebuild fractions',art:'prism',skills:[21,22,23,24,25,22,24],requires:[],realm:'frostveil'},
 glacier:{title:'Aurora Glacier',focus:'Combine fractions and reason beyond one whole',art:'aurora',skills:[28,26,27,25,26,27,28],requires:['grotto'],realm:'frostveil'}
};
const trails={
 lake:['Moonlit Jetty','Two-Stride Crossing','The Beacon Gap','Halfway Reef','Far Shore','Drifting Markers','The Hidden Bank','Moonfin Ray'],
 orchard:['Glass Apple Grove','The Frozen Flock','Lantern Harvest','The Missing Branch','Two Baskets','The Thawing Nest','Root Cellar','The Rime Owl'],
 mirror:['Silver Aperture','The Second Mirror','Prism Vials','The Broken Reflector','Mirror Stair','Cavern Chorus','The Last Lens','The Glass Moth'],
 crown:['The Reservoir','The Spillway','The Shield Mould','The North Beacon','The South Beacon','The Short Passage','The Long Passage','The Eclipse Wyrm']
};
function trailPuzzle(id,seed,L){
 const d=4+2*((seed+L)%4),n=1+seed%(d-1),k=2+Math.floor(seed/5)%(L+2);
 const visual={kind:'fraction',n,d};
 const task=(story,fields,guide,v=visual)=>({story,fields,hint:guide,guide,visual:v});
 if(id===29||id===30){
  const start=L>=3?1:0,end=start+2,ticks=d,mark=1+seed%(ticks-1),target=start*d+2*mark;
  const line={start,end,ticks,mark};
  const distance=id===30;
  return {...task(distance?'How far is the marked floe from the right bank, in strides?':'At what stride reading should your dragon land on the marked floe?',
   [answer(distance?'Distance':'Landing reading',distance?end*d-target:target,d)],'Divide the distance between the labelled banks by the number of equal gaps. Count gaps from the relevant bank.',
   {...visual,n:distance?end*d-target:target,landing:mark/ticks}),line};
 }
 if(id===31)return task(n*k+' birds are frozen. They are '+n+'/'+d+' of the whole flock. How many birds are free?',[num('Free birds',(d-n)*k)],'Find one group, then count the groups outside the frozen part.');
 if(id===32)return task('An orchard has '+2*d*k+' fruit. '+n+'/'+d+' are on the north tree. Half of those are silver. What fraction of ALL the fruit is silver if the other trees have none?', [answer('Silver share',n,2*d)],'The second fraction describes just the north tree.',{...visual,n,d:2*d});
 if(id===33)return task('A mirror receives '+n+'/'+d+' of a full beam. A second mirror passes '+(k-1)+'/'+k+' of what it receives. What fraction of the original beam emerges?', [answer('Original beam share',n*(k-1),d*k)],'Multiply the two shares because the second acts on the first.',{...visual,n:n*(k-1),d:d*k});
 if(id===34)return task('A prism holds '+n+'/'+d+' of a litre. Each vial holds 1/'+(d*k)+' of a litre. How many vials can it fill?', [num('Full vials',n*k)],'Rename the liquid in vial-sized portions.');
 return task('The dragon lands at '+n+'/'+d+' of one stride. Which benchmark is nearer?', [pick('Nearest benchmark',['Zero','One','Equally near'],2*n===d?'Equally near':2*n<d?'Zero':'One')],'Compare the landing point with half a stride.');
}
function crownRooms(r){
 const d=4+2*((r.seed||0)%3),stored=d-1,usable=d-2,north=1,south=usable-north,delay=2+(r.seed||0)%4;
 const defs=[
 ['The tank has '+d+' equal chambers. All but one are full. What fraction is stored?',answer('Stored share',stored,d),'Stored water = '+stored+'/'+d+' tank.',21],
 ['Only '+usable+' of the '+stored+' filled chambers can drain. What fraction of the stored water is usable?',answer('Usable share of stored water',usable,stored),'Usable share of stored water = '+usable+'/'+stored+'.',24],
 ['A full tank fills '+d+' identical shields. What fraction of a tank powers one shield?',answer('Tank per shield',1,d),'Each shield needs 1/'+d+' tank.',34],
 ['The north beacon houses two nests. Half need shields. How many north shields are needed?',num('North shields',north),'North needs one shield.',25],
 ['The south beacon has '+2*south+' nests. Half need shields. How many south shields are needed?',num('South shields',south),'South needs '+south+' shields.',25],
 ['The ridge route takes '+delay+' minutes per half. How long for both halves?',num('Ridge minutes',2*delay),'Ridge route takes '+2*delay+' minutes.',28],
 ['The tunnel takes '+(delay+1)+' minutes per half. How long for the whole tunnel?',num('Tunnel minutes',2*(delay+1)),'Tunnel route takes '+2*(delay+1)+' minutes.',28]
 ];
 const rooms=defs.map(([story,field,clue,skill],i)=>({name:trails.crown[i],story,fields:[field],skill:[skill],difficulty:r.adaptiveLevels?.[skill]||1,clue,hint:'Use the equal groups described in the inscription.',guide:clue,visual:{kind:'fraction',n:[stored,usable,1,1,1,1,1][i],d:[d,stored,d,2,2,2,2][i]}}));
 rooms.push({name:trails.crown[7],story:'Use the seven journal clues to rescue both beacons. What fraction of the full tank can drain? How many complete shields does it power? Allocate them to the south after covering the north, then choose the quicker route.',
 fields:[answer('Usable tank share',usable,d),num('Total shields',usable),num('South shields',south),pick('Quickest route',['Tunnel','Ridge'],'Ridge')],
 skill:[33,34],difficulty:r.adaptiveLevels?.[33]||1,clue:'Both beacons are safe.',hint:'Multiply the stored share by its usable fraction.',guide:'Divide usable water by the cost of one shield, reserve the north allocation, then compare both paths.',
 visual:{kind:'fraction',n:usable,d,stored,shields:usable}});
 return rooms;
}

Object.assign(frostDungeons,{lake:{'title': 'Moonshard Lake', 'focus': 'Number lines and benchmarks', 'skills': [29, 29, 30, 35, 29, 30, 35], 'requires': ['grotto'], 'realm': 'frostveil', 'art': 'lake'},orchard:{'title': 'Crystal Orchard', 'focus': 'Recover a whole and identify the reference group', 'skills': [25, 31, 25, 31, 32, 31, 32], 'requires': ['grotto'], 'realm': 'frostveil', 'art': 'orchard'},mirror:{'title': 'Mirrorfall Caverns', 'focus': 'Fractions of fractions and unit-fraction division', 'skills': [33, 33, 34, 33, 34, 34, 33], 'requires': ['glacier', 'lake', 'orchard'], 'realm': 'frostveil', 'art': 'mirror'},crown:{'title': 'Crown of the Northern Lights', 'focus': 'Seven clues for the final rescue', 'skills': [21, 24, 34, 25, 25, 28, 28], 'requires': ['mirror'], 'realm': 'frostveil', 'art': 'crown'}});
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
 if(id>=36)return windPuzzle(id,seed,L);
 const d=[4,6,8,10,12][Math.min(4,L-1+(seed%2))],n=1+(seed%(d-1)),k=2+Math.floor(seed/11)%Math.min(2+L,6);
 if(id>=29)return trailPuzzle(id,seed,L);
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
 if(id==='crown')return crownRooms(r);
 const rooms=d.skills.map((skill,i)=>{const L=r.adaptiveLevels?.[skill]||1;
 return {...fractionPuzzle(skill,(seed+i*7919)>>>0,L),name:(names[id]||trails[id])[i],difficulty:L,skill:[skill],scene:d.art,clue:(names[id]||trails[id])[i]+' restored.'}});
 if(trails[id]){
 const skill={lake:30,orchard:31,mirror:33}[id],level=r.adaptiveLevels?.[skill]||1;
 const q=trailPuzzle(skill,seed,level);const fields=[...q.fields];
 let extra;
 if(id==='lake'){extra=' Then give the distance between the two banks.';fields.push(num('Bank-to-bank strides',q.line.end-q.line.start))}
 if(id==='orchard'){extra=' Each free bird needs two seeds. How many seeds should you scatter?';fields.push(num('Seeds',2*fields[0].value))}
 if(id==='mirror'){extra=' The rest of the original beam stays behind. What fraction is that?';fields.push(answer('Remaining light',q.visual.d-q.visual.n,q.visual.d))}
 rooms.push({...q,story:q.story+extra,fields,name:trails[id][7],difficulty:level,skill:[skill],clue:trails[id][7]+' freed.',scene:'escape'});return rooms;
 }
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
