// Native educational content: no browser or save dependencies.
export const WINDHAVEN='windhaven-village';
export const windSkills=['Fraction · equal partitions','Fraction · numerator and denominator','Fraction · constructing a share','Fraction · collections','Fraction · number-line position','Fraction · unit comparisons','Fraction · equivalent shares and reference whole','Fraction · mixed conceptual reasoning'];
export const windRooms=[
 ['The wind regulator','wind-regulator','The regulator and its fan stand beside the path. Restore the balanced chambers to restart the fan.','Rune magic restores the regulator and the fan spins.','Restore the regulator','F'],
 ['The rogue rotor drone','cog','A corrupted drone blocks the skywalk. Read its divided energy core to charge the dragon’s spell.','The drone falls dormant.','Cast the spell','F'],
 ['The crystal distributor','wind-crystal','A crystal pedestal feeds a dark receiver. Choose the share of its chambers that must carry the signal.','The crystal glows and the receiver answers.','Send the charge','F'],
 ['The cloud wraith','wraith','A wraith has captured a collection of wind crystals. Work out the share to release them.','The wraith falls dormant and the crystals are freed.','Cast the spell','F'],
 ['The wind gauge','wind-gauge','The brass receiver has lost its position along the wind scale. Find the correct fraction of the scale.','The receiver sends a wind pulse.','Set the gauge','F'],
 ['The skywalk griffin','sentinel','An armoured griffin guards the wind tower. Compare the size of its shield sectors to break the defence.','The corrupted griffin falls dormant and the path is clear.','Cast the spell','I'],
 ['The twin receivers','wind-relay','Two receivers must balance their charges. Check the size of each whole before sending the final signal.','The receivers flash in sequence.','Synchronise receivers','I'],
 ['The sealed wind portal','wind-portal','A sealed portal blocks the end of the skywalk. Solve the four inscriptions on its crystal-powered unlocking device to open the passage.','The receiver sends its charge to the lock. The portal opens and Windhaven’s winds return for now.','Unlock the portal','A']
].map(([name,device,discovery,clue,action,type],i)=>({name,device,discovery,clue,action,type,skill:36+i}));
const num=(label,value)=>({type:'number',label,value});
const pick=(label,options,value)=>({type:'select',label,options,value});
const frac=(label,n,d)=>({type:'fraction',label,value:n+'/'+d});
const bar=(d,n=0,label='',weights)=>({kind:'bar',d,n,label,weights});
const dots=(d,n,label)=>({kind:'dots',d,n,label});
function random(seed,salt,max){let x=(seed+Math.imul(salt+1,0x9e3779b9))>>>0;x=Math.imul(x^(x>>>16),0x45d9f3b);return ((x^(x>>>16))>>>0)%max}
export function windPuzzle(skill,seed,L=1,index=0){
 if(skill>=60)return heartPuzzle(skill,seed,L);
 if(skill>=52)return cloudPuzzle(skill,seed,L);
 if(skill>=44)return skyPuzzle(skill,seed,L);
 L=Math.max(1,Math.min(5,L));const roll=(s,m)=>random(seed,s,m);
 const d=2+(L-1)*2+roll(0,5),n=1+roll(1,d-1),k=2+roll(2,L+2),m=1+roll(3,d-1);
 const q=(story,fields,guide,models=[],extra={})=>({story,fields,hint:guide,guide,models,...extra,skill:[skill],difficulty:L});
 const sides=['A','B'],compare=['A','B','Equal'];
 switch(skill){
 case 36:{
  const flip=roll(4,2),weights=Array.from({length:d},(_,i)=>i===roll(5,d)?2:1);
  const models=flip?[bar(d,0,'A',weights),bar(d,0,'B')]:[bar(d,0,'A'),bar(d,0,'B',weights)];
  return q(L<3?'Which regulator is divided into equal parts?':L===3?'Which diagram can represent '+d+' equal shares of one regulator?':L===4?'Both diagrams have '+d+' parts. Which actually allows every part to be called 1/'+d+'?':'A technician claims counting '+d+' chambers is enough to make each chamber 1/'+d+'. Which diagram supports that claim?', [pick('Equal partition',sides,flip?'B':'A')],'Every part must be the same size, not just the same count.',models);
 }
 case 37:{
  if(L<3)return q('The blue parts of the drone core are charged. How many parts are charged, and how many equal parts make the whole?', [num('Numerator',n),num('Denominator',d)],'The numerator counts selected parts; the denominator counts all equal parts.',[bar(d,n,'Drone core')]);
  if(L===3)return q('The drone core is '+n+'/'+d+' charged. How many of its equal sections are NOT charged?', [num('Uncharged sections',d-n)],'Count the total parts, then remove the selected parts.');
  if(L===4)return q('A drone has '+d+' equal cells and '+n+' glow. A scout writes '+d+'/'+n+'. Enter the correct fraction.',[frac('Charged share',n,d)],'The total number of equal cells belongs below the fraction bar.');
  return q('The '+n+' glowing cells are the numerator of a charge reading '+n+'/'+d+'. How many dark cells would make this reading true?', [num('Dark cells',d-n)],'The denominator counts every cell, including the dark ones.');
 }
 case 38:{
  const options=Array.from({length:d+1},(_,i)=>String(i));
  if(L<=3)return q('The distributor has '+d+' equal chambers. Select the number to charge '+n+'/'+d+' of the whole.',[pick('Chambers to charge',options,String(n))],'Select as many equal parts as the numerator.',[bar(d,0,'Distributor chambers')],{construct:{d,field:0}});
  return q('The distributor requires '+n+'/'+d+' charge. '+Math.min(n,m)+' chambers already glow. How many more must glow?', [num('Extra chambers',n-Math.min(n,m))],'The final number lit must equal the numerator.',[bar(d,Math.min(n,m),'Current charge')]);
 }
 case 39:{
  if(L===1)return q('What fraction of the crystal collection glows?', [frac('Glowing share',n,d)],'The whole is all crystals, including those not glowing.',[dots(d,n,'Crystal collection')]);
  if(L<=3)return q('The wraith holds '+d*k+' crystals in '+d+' equal groups. Free '+n+'/'+d+' of them. How many crystals is that?', [num('Crystals to free',n*k)],'Each of the equal groups contains '+k+' crystals.',L===2?[dots(d*k,0,'Crystal collection')]:[]);
  return q(n*k+' crystals are '+n+'/'+d+' of the wraith’s collection. '+(L===5?'How many crystals are still unaccounted for?':'How many crystals make the whole collection?'),[num('Crystals',L===5?(d-n)*k:d*k)],'Find the size of one group by dividing the known count by the numerator.');
 }
 case 40:{
  const target=L>=4?d+n:n,ticks=L>=4?2*d:d,end=L>=4?2:1;
  const opts=Array.from({length:ticks+1},(_,i)=>i+'/'+d);
  if(L===1||L===3)return q('Read the marked position on the wind scale as a fraction of one unit.',[frac('Position',target,d)],'Count equal gaps, not tick marks. The distance from 0 to 1 is one whole.',[],{line:{start:0,end,ticks,mark:target}});
  return q('Tap the tick for '+target+'/'+d+' on the wind scale.',[pick('Position',opts,opts[target])],'Count equal gaps from zero. Each whole has '+d+' gaps.',[],{lineChoice:{ticks,end,field:0}});
 }
 case 41:{
  const a=d,b=d+1+roll(4,L+2),flip=roll(5,2),left=flip?b:a,right=flip?a:b;
  return q(L<3?'Which is the larger share of identical shield plates?':L===3?'Which unit fraction is greater: A = 1/'+left+' or B = 1/'+right+'?':'Two equally large shields are each divided into equal sectors. Which single sector protects more of the shield: A = 1/'+left+' or B = 1/'+right+'?', [pick('Larger share',sides,flip?'B':'A')],'For the same whole, dividing into more equal parts makes each part smaller.',L<3?[bar(left,1,'A'),bar(right,1,'B')]:[],L<3?{}:{});
 }
 case 42:{
  if(L<=2&&roll(7,3)===0){const a=d*k,b=d*(k+1),flip=roll(8,2),left=flip?b:a,right=flip?a:b;return q('Both receivers send '+n+'/'+d+' of their own collection. Which sends more crystals?', [pick('Larger delivery',sides,flip?'A':'B')],'A fraction describes a share of a particular whole; the larger collection sends more.',[dots(left,flip?n*(k+1):n*k,'A'),dots(right,flip?n*k:n*(k+1),'B')]);}
  if(L<=2){const equal=roll(6,2)===0;return q('Both receivers have the same total size. Do the blue shares represent the same fraction?',[pick('Same share?',['Yes','No'],equal?'Yes':'No')],'Each original part can be divided into two smaller equal parts; compare the selected areas.',[bar(d,n,'A'),bar(d*2,n*2+(equal?0:1),'B')]);}
  if(L===3)return q('Both receivers have the same total size. Receiver A is '+n+'/'+d+' full. How many of B’s '+d*k+' cells must glow to match it?', [num('Cells in B',n*k)],'Split every old cell into '+k+' equal new cells, including the selected ones.');
  const a=d*k,b=d*(k+1);
  const swap=L===4&&roll(12,2);
  return q('Receiver A holds '+(swap?b:a)+' crystals and B holds '+(swap?a:b)+'. Both send '+n+'/'+d+' of their own collection. '+(L===4?'Which sends more crystals?':'How many MORE crystals does B send than A?'),[L===4?pick('Larger quantity',compare,swap?'A':'B'):num('Difference',n)],'The same fraction of different wholes can be different quantities. Find one equal group in each collection.');
 }
 default:{
  const a=d*k,b=d*(k+1);
  return q('The portal lock has four inscriptions. Read the blue chamber share, match it on a panel with twice as many cells, identify the marked number-line position, then decide which collection sends more when both send '+n+'/'+d+'. A has '+a+' crystals; B has '+b+'.',
   [frac('Blue share',n,d),num('Matching cells',2*n),frac('Marked position',m,d),pick('Larger crystal delivery',compare,'B')],
   'Count equal cells, double both counts for an equivalent share, count gaps on the scale, and compare the two reference wholes.',[bar(d,n,'Lock panel'),bar(d*2,0,'Matching panel')],{line:{start:0,end:1,ticks:d,mark:m}});
 }
 }
}
export function windQuestion(step,seed,index=0,L=1,key=WINDHAVEN){const r=stormRooms(key)[step];return {...windPuzzle(r.skill,seed,L,index),...r,skill:[r.skill],scene:r.device,difficulty:L}}
export const windDungeon={title:'Windhaven Village',focus:'Understanding fractions',skills:windRooms.slice(0,7).map(r=>r.skill),art:'wind',requires:[],realm:'stormreach'};
export function windExpedition(r){return stormRooms(r.dungeon).map((room,i)=>windQuestion(i,((r.seed||0)+7919*i)>>>0,0,r.adaptiveLevels?.[room.skill]||1,r.dungeon))}

export const SKYFORGE='skyforge';
export const isStormEducation=k=>k===WINDHAVEN||k===SKYFORGE||k===CLOUDSPIRE||k===STORMHEART;
export const skySkills=['Equivalent fraction scaling','Fraction reduction','Common denominator comparison','Fraction ordering','Like-denominator addition','Unlike-denominator addition','Fraction subtraction','Mixed fraction operations'];
export const skyRooms=[
 ['The calibration receiver','wind-crystal','Calibrate the crystal receiver to match the original charge.','The crystal transfers its charge to the receiver.','Calibrate','F'],
 ['The rogue drone','cog','Reduce the drone’s shield reading to its simplest form.','The corrupted drone falls dormant.','Cast the spell','F'],
 ['The balancing turbine','wind-regulator','Compare the two charge readings to set the turbine regulator.','The regulator starts the mounted turbine.','Start turbine','I'],
 ['The cloud wraith','wraith','Order the captured charges to break the wraith’s shield.','The wraith falls dormant.','Cast the spell','I'],
 ['The charge accumulator','wind-relay','Combine the two charges in the accumulator.','The first receiver charges the second.','Combine charges','I'],
 ['The observatory griffin','sentinel','Combine unlike shield fractions to break the defence.','The griffin falls dormant.','Cast the spell','I'],
 ['The discharge valve','observatory-drive','Calculate the remaining charge to engage the receiver, gearbox and crystal in sequence.','The receiver turns the linked gears, which power the crystal.','Activate machine','I'],
 ['The observatory exit engine','observatory-portal','Balance the exit engine’s three readings to charge its glowing orb and unlock the portal.','The orb powers the portal through its conduit, restoring the passage.','Unlock exit','A']
].map(([name,device,discovery,clue,action,type],i)=>({name,device,discovery,clue,action,type,skill:44+i}));
export const stormRooms=k=>k===STORMHEART?heartRooms:k===CLOUDSPIRE?cloudRooms:k===SKYFORGE?skyRooms:windRooms;
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
export function skyPuzzle(skill,seed,L=1){
 L=Math.max(1,Math.min(5,L));const roll=(s,m)=>random(seed,s,m),d=3+L+roll(0,4),n=1+roll(1,d-2),k=2+roll(2,L+2),b=d+1+roll(3,L+1),m=1+roll(4,b-1),g=gcd(n,d);
 const q=(story,fields,guide,models=[])=>({story,fields,guide,hint:guide,models,skill:[skill],difficulty:L});
 const reduced=(label,a,b)=>[num(label+' numerator',a/gcd(a,b)),num(label+' denominator',b/gcd(a,b))];
 const compare=(a,b,c,d)=>a*d===c*b?'Equal':a*d>c*b?'A':'B';
 switch(skill){
 case 44:return q('Match '+n+'/'+d+' using '+d*k+' equal chambers.',[num('Charged chambers',n*k)],'Multiply both numerator and denominator by the same factor.',L<3?[bar(d,n,'Original'),bar(d*k,0,'Receiver')]:[]);
 case 45:return q('Reduce '+n*k+'/'+d*k+' to its simplest form.',reduced('Simplest fraction',n,d),'Divide both numbers by their greatest common factor.',L===1?[bar(d*k,n*k,'Shield')]:[]);
 case 46:return q('Which charge is larger: A = '+n+'/'+d+' or B = '+m+'/'+b+'?',[pick('Larger charge',['A','B','Equal'],compare(n,d,m,b))],'Use equal denominators or compare cross products.',L<3?[bar(d,n,'A'),bar(b,m,'B')]:[]);
 case 47:{const vals=[['A',n,d],['B',m,b],['C',1,d+b]].sort((a,b)=>a[1]*b[2]-b[1]*a[2]||a[0].localeCompare(b[0]));return q('Order from smallest to largest (if equal, use alphabetical order): A = '+n+'/'+d+', B = '+m+'/'+b+', C = 1/'+(d+b)+'.',[pick('Order',['A B C','A C B','B A C','B C A','C A B','C B A'],vals.map(v=>v[0]).join(' '))],'Compare using a common denominator.');}
 case 48:return q('Combine '+n+'/'+d+' and '+m+'/'+d+' of the same charge capacity.',[frac('Total',n+m,d)],'Add numerators; keep the denominator.',L<3?[bar(d,n,'First charge'),bar(d,Math.min(m,d),'Second charge')]:[]);
 case 49:return q('Combine '+n+'/'+d+' and '+m+'/'+b+'.',[frac('Total',n*b+m*d,d*b)],'Convert to a common denominator before adding.');
 case 50:{const a=Math.max(n*b,m*d),c=Math.min(n*b,m*d);return q('A tank contains '+a+'/'+(d*b)+' of its capacity. Release '+c+'/'+(d*b)+'. What remains?',[frac('Remaining charge',a-c,d*b)],'Subtract numerators when denominators match.');}
 default:return q('Set the engine: simplify '+n*k+'/'+d*k+', combine '+n+'/'+d+' and '+m+'/'+b+', then calculate the remaining charge after releasing '+n+'/'+d+' from one whole.',[...reduced('Calibration',n,d),frac('Combined charge',n*b+m*d,d*b),frac('Remaining charge',d-n,d)],'Simplify by common factors, add using a common denominator, then subtract from one whole.');
 }
}
export const skyDungeon={title:'Skyforge',focus:'Equivalent fractions & arithmetic',skills:skyRooms.slice(0,7).map(r=>r.skill),art:'wind',requires:[WINDHAVEN],realm:'stormreach'};

export const CLOUDSPIRE='cloudspire-observatory';
export const cloudSkills=['Decimal place value','Fraction to decimal','Decimal comparison','Decimal addition and subtraction','Percentage meaning','Fraction decimal percentage conversion','Percentage of quantities','Mixed decimal and percentage reasoning'];
export const cloudRooms=[
 ['The decimal calibration crystal','cloud-lift','Calibrate the crystal using its decimal place values.','The crystal charges the receiver and raises the platform.','Calibrate','F'],
 ['The rogue rotor','cog','Decode the fractional charge as a decimal.','The corrupted rotor falls dormant.','Cast spell','F'],
 ['The wind comparator','cloud-turbine','Compare decimal readings to start the turbine.','The mounted turbine drives the gears and charges the crystal.','Start turbine','I'],
 ['The cloud wraith','wraith','Calculate the remaining decimal charge.','The wraith falls dormant.','Cast spell','I'],
 ['The percentage receiver','cloud-orbs','Read the percentage of the charged cells.','A glowing orb travels between the receivers.','Synchronise','I'],
 ['The conversion lift','cloud-engine','Convert the lift calibration between fractions, decimals and percentages.','The gearbox raises the lift.','Cast spell','I'],
 ['The three-stage wind engine','cloud-engine','Calculate the percentage of the available crystals needed by the engine.','The crystal drives the gearbox and raises the suspended platform.','Start engine','I'],
 ['The Cloudspire exit','cloud-portal','Complete the engine’s decimal and percentage calibrations to unlock the exit.','The machinery powers the glowing portal.','Unlock exit','A']
].map(([name,device,discovery,clue,action,type],i)=>({name,device,discovery,clue,action,type,skill:52+i}));
export const cloudDungeon={title:'Cloudspire Observatory',focus:'Decimals & percentages',skills:cloudRooms.slice(0,7).map(r=>r.skill),art:'wind',requires:[SKYFORGE],realm:'stormreach'};
export function cloudPuzzle(skill,seed,L=1){
 L=Math.max(1,Math.min(5,L));const roll=(s,m)=>random(seed,s,m),scale=L<3?10:L<5?100:1000,a=1+roll(0,scale-1),b=1+roll(1,scale-1),d=[2,4,5,10,20,25,50,100][roll(2,Math.min(8,L+3))],n=1+roll(3,d-1),p=n*100/d,qty=d*(2+roll(4,5*L)),dec=x=>String(x/scale);
 const q=(story,fields,guide,models=[])=>({story,fields,guide,hint:guide,models,skill:[skill],difficulty:L});
 switch(skill){
 case 52:return q('The crystal reads '+dec(a)+'. What digit is in the '+(scale===10?'tenths':scale===100?'hundredths':'thousandths')+' place?',[num('Digit',a%10)],'Count decimal places from the decimal point.');
 case 53:return q('Convert '+n+'/'+d+' to a decimal.',[num('Decimal',n/d)],'Divide numerator by denominator.');
 case 54:{
  const x=dec(a),y=String(b/(L===1?scale:scale*10)),swap=roll(8,2)
  const A=swap?y:x,B=swap?x:y
  return q('Which reading is greater: A = '+A+' or B = '+B+'?',[pick('Greater reading',['A','B','Equal'],+A===+B?'Equal':+A>+B?'A':'B')],'Align decimal points and compare place values.')
 }
 case 55:return q('A reservoir has '+dec(Math.max(a,b))+' units. It releases '+dec(Math.min(a,b))+'. How much remains?',[num('Remaining',Math.abs(a-b)/scale)],'Align decimal points before subtracting.');
 case 56:return q(n+' of '+d+' equal cells are charged. What percentage is charged?',[num('Percentage',p)],'Percent means out of 100.',L<3?[bar(d,n,'Charge cells')]:[]);
 case 57:return q('Convert '+n+'/'+d+' into a decimal and a percentage.',[num('Decimal',n/d),num('Percentage',p)],'Divide to get the decimal, then multiply by 100.');
 case 58:return q('The engine needs '+p+'% of '+qty+' crystals. How many crystals does it need?',[num('Crystals',qty*n/d)],'Multiply the total by the percentage divided by 100.');
 default:return q('Set the exit engine: convert '+n+'/'+d+' to a decimal and percentage, find '+p+'% of '+qty+' crystals, then combine '+dec(a)+' and '+dec(b)+' units.',[num('Decimal',n/d),num('Percentage',p),num('Crystals',qty*n/d),num('Combined units',(a+b)/scale)],'Convert the fraction, scale the quantity, then align decimal places to add.');
 }
}

export const STORMHEART='stormheart-citadel';
export const heartSkills=['Improper fractions and mixed numbers','Fraction multiplication','Fraction division','Recovering the whole','Successive fractional changes','Percentage change','Ratio and proportional reasoning','Integrated cargo planning'];
export const heartRooms=[
 ['The cargo lift','dock-airlift','Convert the cargo manifest to a mixed number to raise the loading platform.','The engine starts the floor turbine, lifting the cargo platform on a cushion of air.','Raise lift','I'],
 ['The rogue dock drone','cog','Calculate a fraction of a fractional charge to disable the drone.','The drone falls dormant.','Cast spell','I'],
 ['The ration distributor','wind-crystal','Divide the supply into fractional portions to calibrate the distributor.','The receiver accepts the charge.','Distribute supplies','I'],
 ['The cargo wraith','wraith','Recover the original cargo quantity from the fraction captured by the wraith.','The wraith falls dormant and releases the cargo.','Cast spell','I'],
 ['The cargo pressure pump','dock-pump','Calculate successive fractional changes to fill the cargo pressure reservoir.','The lamp activates the pump, filling the reservoir and charging the crystal.','Start cargo engine','I'],
 ['The loading crane','dock-crane','Calculate the crane’s percentage change in energy.','The gearbox winds the crane cable and raises the cargo.','Raise cargo','I'],
 ['The navigation engine','dock-navigation','Balance the cargo and fuel ratio to activate the navigation machinery.','The lamp starts the gears, fills the reservoir and energises the navigation crystal.','Calibrate navigation','I'],
 ['The departure engine','dock-launch','Complete the cargo, fuel and navigation calculations to power the airship departure engine.','The linked machinery charges the departure beacon.','Power departure','A']
].map(([name,device,discovery,clue,action,type],i)=>({name,device,discovery,clue,action,type,skill:60+i}));
export const heartDungeon={title:'Stormheart Citadel',focus:'Advanced fraction reasoning',skills:heartRooms.slice(0,7).map(r=>r.skill),art:'wind',requires:[CLOUDSPIRE],realm:'stormreach'};
export function heartPuzzle(skill,seed,L=1){
 L=Math.max(1,Math.min(5,L));const roll=(s,m)=>random(seed,s,m),d=2+roll(0,L+3),n=1+roll(1,d-1),b=2+roll(2,L+3),m=1+roll(3,b-1),k=2+roll(4,L+3),whole=d*b*k,part=n*b*k;
 const q=(story,fields,guide)=>({story,fields,guide,hint:guide,skill:[skill],difficulty:L});
 switch(skill){
 case 60:return q('The manifest lists '+(k*d+n)+'/'+d+' crates. Write this as a mixed number.',[num('Whole crates',k),frac('Fractional crate',n,d)],'Divide the numerator by the denominator; the remainder is the fractional part.');
 case 61:return q('Find '+n+'/'+d+' of '+m+'/'+b+' of a full charge.',[frac('Charge',n*m,d*b)],'Multiply numerators and denominators.');
 case 62:return L<3?q('How many 1/'+d+' crate portions fit in '+k+' crates?',[num('Portions',k*d)],'Each whole contains '+d+' portions.'):q('How many '+m+'/'+b+' portions fit in '+(k*m)+'/'+b+' crates?',[num('Portions',k)],'Divide the total by the size of one portion.');
 case 63:return q(part+' crates represent '+n+'/'+d+' of the original cargo. How many crates were there originally?',[num('Original cargo',whole)],'Divide by the numerator and multiply by the denominator.');
 case 64:return q('There are '+whole+' crystals. Send '+n+'/'+d+' of them to the lift, then '+m+'/'+b+' of the remaining crystals to the turbine. How many remain?',[num('Remaining', (d-n)*(b-m)*k)],'Subtract the first share, then take the second share of the new remainder.');
 case 65:{const base=100*k,percent=5*(1+roll(5,3*L)),up=roll(6,2)===0;return q('A shield has '+base+' energy units. It '+(up?'increases':'decreases')+' by '+percent+'%. What is its new energy?',[num('New energy',base+(up?1:-1)*k*percent)],'Calculate the percentage of the original and add or subtract it.');}
 case 66:return q('Cargo and fuel are loaded in the ratio '+d+':'+b+'. There are '+d*k+' cargo units. How many fuel units are needed?',[num('Fuel units',b*k)],'Find the common scale factor, then multiply the other part.');
 default:return q('The airship starts with '+whole+' crystals. Reserve '+n+'/'+d+' for cargo, then use '+m+'/'+b+' of the remainder for fuel. Find cargo, fuel and remaining crystals, then express the remaining share of the original as a fraction.',[num('Cargo',part),num('Fuel',(d-n)*m*k),num('Remaining',(d-n)*(b-m)*k),frac('Remaining share',(d-n)*(b-m),d*b)],'Work in sequence: the second fraction refers to the remainder, not the original whole.');
 }
}
