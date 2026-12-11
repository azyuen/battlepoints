export const emberKeys=['ashen-village','molten-foundry','inferno-crucible','heart-of-the-volcano'];
export const isEmber=id=>emberKeys.includes(id);
export const emberBoss=(id,step)=>id===emberKeys[3]&&step===6;
export const emberSkills=['Place value and regrouping','Rounding and ordering','Parity and divisibility','Arithmetic strategies','Division and remainders','Factors and multiples','Sequence rules','Numerical reasoning'];
const titles=['Ashen Village','Molten Foundry','Inferno Crucible','Heart of the Volcano'];
const focus=['Number properties & place value','Arithmetic & operations','Factors, multiples & patterns','Complex numerical reasoning'];
// Title, skill offset, mastery gate, visible device and discovery text.
export const emberRooms=[
 [
 ['Market tally',0,'F','counter','The market dial counts bolts in ones, tens and hundreds. Its pointer has slipped.'],
 ['Brass Crawler',0,'F','crawler','A brass crawler has scattered the labels on the delivery crates.'],
 ['Parcel exchange',0,'I','belt','Loose rivets are piling up. The packer must exchange ten for a full tube.'],
 ['Kiln dial',1,'F','kiln','The dial can click only onto its marked settings.'],
 ['Cinder Drone',2,'I','drone','A drone checks that the rivets can be loaded in equal rows.'],
 ['Dispatch lift',1,'I','lift','The loading lift must collect the pallet with the greatest serial number.'],
 ['Workshop shutter',7,'A','gate','A missing digit in the dispatch ledger has locked the workshop shutter.']
 ],[
 ['Billet conveyor',3,'F','belt','The morning delivery is waiting on three linked conveyor belts.'],
 ['Rivet Striker',3,'F','striker','A striker is stamping identical rows of rivets onto a boiler plate.'],
 ['Batch press',4,'I','press','The press needs a setting that will leave no mould partly filled.'],
 ['Pouring station',3,'I','ladle','The ladle must hold back metal for the next shift before pouring.'],
 ['Hammer Golem',4,'I','hammer','A hammer golem guards the last cart. Every casting needs a space.'],
 ['Reverse gear',3,'I','gear','One gear ratio is missing from the foundry’s output record.'],
 ['Foundry restart',7,'A','line','Two casting lines share one delivery order. One line has already stopped.']
 ],[
 ['Gear rack',5,'F','gear','Only gears whose teeth divide the rack into complete groups will mesh.'],
 ['Crawler drum',2,'F','crawler','The crawler advances when a numbered tooth reaches its divisibility mark.'],
 ['Synchronous pistons',5,'I','pistons','Two pistons must return to the top together before the lift can move.'],
 ['Crucible steps',6,'I','lift','The lift’s programmed stops follow a repeating numerical rule.'],
 ['Cinder Drone relay',6,'I','drone','The drone broadcasts a changing pulse sequence to the furnace.'],
 ['Equal casting trays',5,'I','press','Two batches must be split into as many identical trays as possible.'],
 ['Timing interlock',7,'A','gate','The interlock counts simultaneous piston strikes during the next shift.']
 ],[
 ['Cooling register',3,'F','counter','The cooling register records both rises and drops in temperature.'],
 ['Rivet Striker reserve',4,'I','striker','The last rivet order must fit the stock left after a repair.'],
 ['Fuel exchange',7,'I','kiln','Small and large fuel cartridges must supply exactly one firing.'],
 ['Lift program',6,'I','lift','The lift engineer left the rule for every stop but erased the destination.'],
 ['Hammer Golem lock',5,'I','hammer','The guardian’s two drums repeat at different intervals.'],
 ['Heart furnace',7,'A','line','Two feeds must fill the furnace while the cooling outlet stays open.'],
 ['The Forgewarden',7,'A','forgewarden','Three faults bind the Forgewarden to the furnace. Restore its timing, balance and output.']
 ]];
export const emberDungeons=Object.fromEntries(emberKeys.map((id,i)=>[id,{title:titles[i],focus:focus[i],skills:emberRooms[i].map(r=>84+r[1]),art:'gate',requires:i?[emberKeys[i-1]]:[]}]));
const gcd=(a,b)=>b?gcd(b,a%b):a;
const lcm=(a,b)=>a/gcd(a,b)*b;
function places(value){
 const digits=String(value).split('');
 return '<table style="margin:auto;text-align:center"><caption>Market register</caption><thead><tr>'+digits.map((_,i)=>'<th scope="col" style="padding:.25em">'+['Ones','Tens','Hundreds','Thousands','Ten thousands'][digits.length-i-1]+'</th>').join('')+'</tr></thead><tbody><tr>'+digits.map(d=>'<td>'+d+'</td>').join('')+'</tr></tbody></table>';
}
export function emberQuestion(id,step,seed,index=0,level=1){
 const room=emberKeys.indexOf(id),[name,offset,type,device,discovery]=emberRooms[room][step];
 let state=seed>>>0;
 const roll=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*n)};
 const a=3+roll(6+level*2),b=2+roll(5+level),k=2+roll(4),extra=1+roll(4),high=level>=3;
 const d=1+roll(9),ten=1+roll(9),one=roll(10),value=(high?k*1000:0)+100*d+10*ten+one;
 let story,guide,diagram='',field;
 function ask(prompt,answer,help,unit=''){story=prompt;guide=help;field={type:'number',label:'Answer',value:answer,unit}}
 function choose(prompt,answer,choices,help){
  const opts=choices.map(String),start=roll(opts.length);
  story=prompt;guide=help;field={type:'select',label:'Choose',options:opts.slice(start).concat(opts.slice(0,start)),value:String(answer)};
 }
 switch(room*7+step){
 case 0:diagram=places(value);ask('What value does the digit in the '+(high?'hundreds':'tens')+' column contribute?',high?100*d:10*ten,'Multiply that digit by the value of its column.');break;
 case 1:ask('A crate holds '+d+' hundreds, '+ten+' tens and '+one+' ones'+(high?', plus '+k+' thousands':'')+'. What is its total?',value,'Build the number one place at a time.');break;
 case 2:ask('There are '+a+' sealed tubes of ten rivets and '+(10*b+one)+' loose rivets. How many full tubes can you have after repacking?',a+b,'Group the loose rivets into tens, then include the tubes already sealed.','tubes');break;
 case 3:{const unit=high?100:10;ask('Round the kiln setting '+value+' to the nearest '+unit+'. Halfway rounds up.',Math.round(value/unit)*unit,'Find the two adjacent marked settings and choose the nearer one.');break}
 case 4:{const divisor=high?9:3,start=(a+b)*divisor;choose('Which crate count packs exactly into rows of '+divisor+'?',start,[start,start+1,start-1,start+2],'A multiple of '+divisor+' leaves no remainder. Try dividing each count.');break}
 case 5:{const base=value*10;choose('Which pallet has the largest serial number?',base+b,[base+b,base-1,base+1,base-b],'Compare digits from left to right until they differ.');break}
 case 6:ask('A three-digit serial has hundreds digit '+d+' and ones digit '+one+'. Its digits sum to '+(d+ten+one)+'. What is the serial number?',100*d+10*ten+one,'Subtract the two known digits from the digit sum. Put the missing digit in the tens column.');break;
 case 7:ask('The conveyor receives '+(10*a+k)+' billets, then '+(10*b+extra)+' more.'+(high?' It sends '+a+' straight to the kiln.':'')+' How many remain on the belt?',10*a+k+10*b+extra-(high?a:0),'Combine both deliveries, then subtract any billets sent away.','billets');break;
 case 8:ask('A plate has '+a+' rows of '+b+' rivets.'+(high?' There are '+k+' identical plates.':'')+' How many rivets are needed?',a*b*(high?k:1),'Multiply rows by rivets per row. Include all the plates.','rivets');break;
 case 9:ask('The batch contains '+(a*b+1)+' billets. Each complete mould takes '+b+'. How many complete moulds can be filled?',a,'Divide by the mould capacity and leave the spare billet aside.','moulds');break;
 case 10:ask('A vat holds '+(a*b+k)+' litres. Reserve '+k+' litres, then pour the rest equally into '+b+' moulds. How much goes into each?',a,'Set aside the reserve first, then divide what remains.','L');break;
 case 11:ask('All '+(a*b+1)+' castings must travel. A cart holds '+b+'. How many carts are needed?',a+1,'A spare casting still needs a cart. Round the quotient up.','carts');break;
 case 12:ask('The mill makes '+a+' parts each turn, then rejects '+k+' parts from the entire run. It keeps '+(a*b-k)+'. How many turns did it make?',b,'Undo the rejection before undoing the multiplication.','turns');break;
 case 13:ask('Line A casts '+a+' parts per minute for '+k+' minutes. Line B must finish an order of '+(a*k+b*(a+extra))+' at '+b+' per minute. How long must B run?',a+extra,'Subtract A’s output from the order and divide the remainder by B’s rate.','min');break;
 case 14:{const x=a*b;choose('Which number is a factor of '+x+'?',a,[a,x+1,x-1,x+2],'Divide the tooth count by each candidate. A factor gives a whole-number quotient.');break}
 case 15:ask('A drum clicks on multiples of '+b+'. What is the first click strictly after tooth '+(a*b+(high?0:1))+'?',(a+1)*b,'Find the next larger multiple. A click on the starting tooth does not count.');break;
 case 16:ask('Two pistons strike every '+a+' and '+b+' seconds. They strike together now. How many seconds until the next joint strike?',lcm(a,b),'List multiples of both intervals. Find the smallest positive match.','s');break;
 case 17:{const start=a,delta=high?-b:b,first=high?start+6*b:start;const seq=[0,1,2,3].map(i=>first+i*delta);ask('Lift stops change by the same amount each time: '+seq.join(', ')+', □. Find the missing stop.',first+4*delta,'Find the signed difference between adjacent stops and apply it once more.');break}
 case 18:{const seq=[a,a*k,a*k*k];ask('Each pulse count is multiplied by the same whole number: '+seq.join(', ')+', □. What comes next?',a*k*k*k,'Divide one term by its predecessor to find the multiplier.');break}
 case 19:ask('Split '+a*k+' copper and '+b*k+' iron castings into the largest possible number of identical trays. Use everything. How many trays?',gcd(a*k,b*k),'Find the greatest number dividing both counts exactly.','trays');break;
 case 20:{const cycle=lcm(a,b),end=k*cycle+extra;ask('The pistons meet at time zero and repeat every '+a+' and '+b+' seconds respectively. How many more joint strikes occur up to and including '+end+' seconds?',Math.floor(end/cycle),'Find the joint cycle and count completed cycles after time zero.');break}
 case 21:{const start=high?-a:a,result=start-k;
  choose('A probe reads '+start+'°C, rises by '+b+'°C, then falls by '+(k+b)+'°C. What is the final temperature?',result,[result,result+1,result-1,result+2],'Add the rise and subtract the fall. Cross zero if needed.');break}
 case 22:ask('An order needs '+b+' rivets per hinge. From '+(a*b+k+1)+' rivets, reserve '+k+' for repairs. How many full hinges can you make?',a,'Remove the reserve, then count complete groups.','hinges');break;
 case 23:ask('A large cartridge supplies '+k+' units of heat and a small one supplies 1. Use exactly '+(a+b)+' cartridges for '+(k*a+b)+' units. How many must be large?',a,'Start with all small cartridges. Each swap to a large one adds '+(k-1)+' units.');break;
 case 24:ask('Stop 1 is at height '+a+' m. Every subsequent stop is '+b+' m higher. Find the height of stop '+(a+k)+'.',a+(a+k-1)*b,'There is one fewer rise than the stop number.','m');break;
 case 25:{const cycle=lcm(a,b);ask('Two drums beat every '+a+' and '+b+' seconds. They last beat together at second '+extra+'. At what second will the '+k+'th joint beat after that occur?',extra+k*cycle,'Add the required number of complete joint cycles to the starting time.','s');break}
 case 26:ask('Two feeds deliver '+(a+k)+' and '+b+' units per minute. A vent removes '+k+' per minute. The furnace starts with '+extra+' units. How many minutes to reach '+(extra+(a+b)*k)+'?',k,'Find the net rate of change. Divide the required increase by that rate.','min');break;
 case 27:
  if(index%3===0)ask('The timing seal fires every '+a+' turns and the gear resets every '+b+'. Both align now. How many turns until their '+k+'th further alignment?',k*lcm(a,b),'Find their shortest common cycle and multiply by the number of alignments.');
  else if(index%3===1)ask('The balance seal holds '+(a+b)+' ingots. Heavy ingots weigh '+(k+1)+' kg and light ones weigh 1 kg. The load weighs '+((k+1)*a+b)+' kg. How many are heavy?',a,'Compare with the all-light load. Each heavy ingot adds '+k+' extra kilograms.');
  else ask('The output seal tests '+a+' runs. Each run forges '+b*k+' pins and loses '+extra+'. How many good pins do the runs produce?',a*(b*k-extra),'Work out the usable output of one run before multiplying by the run count.');
 }
 const enemy=['crawler','striker','hammer','drone','forgewarden'].includes(device);
 return {name,skill:[84+offset],type,device,scene:device,discovery,story,diagram,fields:[field],guide,hint:guide,difficulty:level,action:enemy?'Release dragon attack':'Power the machinery',clue:device==='forgewarden'?'The furnace settles to a steady glow. Its guardian lowers both hammers.':name+(enemy?' defeated.':' restored for now.')};
}
