// Skill numbers reference the existing measurement records in content.mjs.
export const crystalKeys=['shimmerstone-mines','amethyst-vault','sunken-reservoir','obsidian-abyss'];
export const isCrystal=id=>crystalKeys.includes(id);
export const crystalBoss=(id,step)=>id==='obsidian-abyss'&&step===6;
const titles=['Shimmerstone Mines','Amethyst Vault','Sunken Reservoir','Obsidian Abyss'];
const focus=['Length, mass & precision','Perimeter & compound area','Volume & capacity','Advanced measurement'];
export const crystalRooms=[
 [
 ['Surveyor’s bench',7,'F','gauge','The brass pointer still marks the last survey cut.'],
 ['Ore conveyor',15,'F','conveyor','Set the conveyor gauge to transport the crystal to the next chamber.'],
 ['Cable drum',6,'F','drum','A stranded ore cart needs a replacement cable.'],
 ['Ore balance',6,'I','cart','One last crate will bring the cart to its rated load.'],
 ['Geode Warden',20,'I','warden','The warden only accepts ore graded to the nearest marked division.'],
 ['Crystal cutter',7,'I','piston','Trim the crystal to the exact length required by the exit lock.'],
 ['Mine exit lock',14,'A','seal','Measure the crystal rails needed to unlock the mine exit.']
 ],[
 ['Vault frame',9,'F','gate','The frame needs a continuous strip of amethyst trim.'],
 ['Amethyst Prowler',10,'F','prowler','A prowler stalks the rows of loose floor tiles.'],
 ['Split gallery',10,'I','bridge','A rock pillar occupies one corner of the new gallery.'],
 ['Inlay press',10,'I','forge','The press stamps square tiles from each slab.'],
 ['Prism Sentinel',9,'I','prism','A sentinel blocks the three-sided guard rail.'],
 ['Expansion joint',10,'I','deck','A raised rim protects the vault’s fragile centre.'],
 ['Vault seal',13,'A','seal','Only the largest possible seal will hold the vault shut.']
 ],[
 ['Sight glass',7,'F','tank','The water mark sits between the numbered divisions.'],
 ['Shardwing cistern',6,'F','bat','A thirsty Shardwing guards the reserve bottles.'],
 ['Storage chamber',11,'F','reservoir','The chamber must be filled to its rated capacity.'],
 ['Pump regulator',12,'I','pump','The pump must stop before the overflow grate floods.'],
 ['Prism spillway',11,'I','prism','A crystal below the surface has displaced the spillway water.'],
 ['Return valve',12,'I','valve','Water escapes through a return pipe while the pump runs.'],
 ['Floodgate',14,'A','floodgate','The gate can open once the reservoir reaches its safe depth.']
 ],[
 ['Survey beacon',6,'F','beacon','An old mine plan shows a safe route across the fissure.'],
 ['Geode checkpoint',6,'I','warden','The guardian weighs the ore left after refining.'],
 ['Cooling jacket',11,'I','manifold','A hollow cooling jacket surrounds the furnace core.'],
 ['Obsidian press',13,'I','engine','The press needs whole trays for its next firing.'],
 ['Prowler crossing',12,'I','prowler','The prowler races the ore wagon to the crossing.'],
 ['Emergency bypass',14,'A','bypass','One pump has failed. The second must finish its work.'],
 ['Obsidian Colossus',14,'A','colossus','Break the guardian’s three crystal seals to restart the deep mine.']
 ]];
export const crystalDungeons=Object.fromEntries(crystalKeys.map((id,i)=>[id,{title:titles[i],focus:focus[i],skills:crystalRooms[i].map(r=>r[1]),requires:i?[crystalKeys[i-1]]:[],art:'gate'}]));
function scaleDiagram(start,interval,mark,unit){
 const ticks=Array.from({length:11},(_,i)=>'<path d="M'+(15+i*18)+' 33v'+(i%5?6:11)+'"/>'+(i%5?'':'<text x="'+(15+i*18)+'" y="58">'+(start+i*interval)+'</text>')).join('');
 return '<svg viewBox="0 0 215 65" width="215" role="img" aria-label="Pointer at division '+mark+' after '+start+'. Five divisions reach '+(start+5*interval)+' '+unit+'."><g fill="currentColor" text-anchor="middle" font-size="10"><path d="M15 33h180" stroke="currentColor"/><g stroke="currentColor">'+ticks+'</g><path fill="#9961c4" d="M'+(10+mark*18)+' 17h10l-5 13z"/></g></svg>';
}
export function crystalQuestion(id,step,seed,index=0,level=1){
 const room=crystalKeys.indexOf(id),[name,skill,type,device,discovery]=crystalRooms[room][step];
 let s=seed>>>0;
 const roll=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s/4294967296*n)};
 const a=3+roll(8+level*3),b=2+roll(5+level),k=2+roll(4),mark=1+roll(9),high=level>=3;
 let diagram='',options;
 function reading(unit,interval){
  const start=level===1?0:a*interval;
  diagram=scaleDiagram(start,interval,mark,unit);
  return ['What reading does the pointer show?',start+mark*interval,unit,'Divide the difference between two labels by the number of spaces, then count from the first label.'];
 }
 function length(){
  const cm=10*a+b;
  if(high)return ['A crystal measures '+cm+' mm. Which length is equal to it?',cm/10+' cm','','Ten millimetres make one centimetre.'];
  return ['A crystal is '+a+' cm and '+b+' mm long. Choose its length in millimetres.',cm+' mm','','Convert centimetres first, then add the remaining millimetres.'];
 }
 const tasks=[
 ()=>reading('mm',[1,2,5,10][Math.min(level-1,3)]),
 ()=>{const q=length(),n=high?(10*a+b)/10:10*a+b,u=high?' cm':' mm';options=[n,n*10,n/10,n+1].map(x=>Number(x.toFixed(2))+u);options.push(...options.splice(0,roll(4)));return q},
 ()=>['A cable needs '+a+' m and '+b*5+' cm'+(high?' plus '+k+' cm for a knot':'')+'. How many centimetres should be cut?',100*a+b*5+(high?k:0),'cm','Convert the metres to centimetres before adding.'],
 ()=>['The limit is '+a+' kg. The cart holds '+(a-1)+' kg and '+b*50+' g. How many grams can be added?',1000-b*50,'g','Convert both masses to grams and subtract.'],
 ()=>{const mass=a*100+b*10+k,div=high?100:10;return ['Round '+mass+' g to the nearest '+div+' g.',Math.round(mass/div)*div,'g','Find the nearer of the two adjacent marked masses. Halfway rounds up.']},
 ()=>['The crystal starts at '+a+' mm and ends at '+(a+b*k)+' mm. '+(high?'What is the length of '+k+' such crystals?':'How long is it?'),b*k*(high?k:1),'mm','Subtract the starting reading from the ending reading.'],
 ()=>['The exit lock needs '+b+' crystal rails, each '+a+' cm long, with '+k+' mm between neighbouring rails. What is the total length in millimetres?',10*a*b+(b-1)*k,'mm','Convert rail lengths to millimetres and add one fewer gap than rails.'],
 ()=>['A rectangular gate is '+a+' m wide and '+b+' m tall. Find the trim needed around '+(high?k+' identical gates.':'one gate.'),2*(a+b)*(high?k:1),'m','Add two lengths and two widths for each frame.'],
 ()=>['There are '+a+' rows of '+b+' square tiles. Each tile covers '+(high?k:1)+' square metres. What area do they cover?',a*b*(high?k:1),'m²','Multiply rows by columns, then by the area per tile.'],
 ()=>['A '+(a+k)+' m by '+(b+k)+' m floor has a '+k+' m by '+b+' m corner occupied by rock. What area is free?',(a+k)*(b+k)-k*b,'m²','Subtract the rock footprint from the full rectangle.'],
 ()=>['How many square tiles of side '+k+' cm fit exactly on a '+a*k+' cm by '+b*k+' cm slab?',a*b,'tiles','Count how many tile widths fit along each edge and multiply.'],
 ()=>['A '+a+' m by '+b+' m bay shares one '+a+' m edge with a wall. How much rail encloses the other three edges?',a+2*b,'m','Sketch the rectangle and omit the edge against the wall.'],
 ()=>['A '+a+' by '+b+' metre floor has a border '+k+' m wide all around its outside. What area does the border cover?',(a+2*k)*(b+2*k)-a*b,'m²','Add twice the border width to each dimension, then subtract the original area.'],
 ()=>['You have '+(4*a+2)+' m of edging for a rectangle with whole-metre sides. What is its largest possible area?',a*(a+1),'m²','The length and width add to half the perimeter. Choose the closest possible pair.'],
 ()=>reading('mL',[10,20,25,50][Math.min(level-1,3)]),
 ()=>['Each bottle holds '+(a*100)+' mL. How many litres do '+b+' bottles hold?',a*b/10,'L','Multiply by the number of bottles, then divide millilitres by 1,000.'],
 ()=>['A rectangular tank measures '+a+' by '+b+' by '+k+' '+(high?'dm inside. How many litres does it hold?':'cm inside. What is its volume?'),a*b*k,high?'L':'cm³','Multiply the three dimensions. A cubic decimetre holds one litre.'],
 ()=>['A tank starts with '+a+' L. The pump adds '+k+' L each minute. How many minutes until it contains '+(a+b*k)+' L?',b,'min','Subtract the starting volume, then divide by the pump rate.'],
 ()=>['Water in a straight-sided tank rises from '+b+' cm to '+(b+k)+' cm when a crystal is submerged. The base is '+a+' cm by '+b+' cm. Find the crystal’s volume.',a*b*k,'cm³','Multiply the base area by the change in water height.'],
 ()=>['A pipe delivers '+(a+k)+' L/min while a drain removes '+k+' L/min. How much water is gained in '+b+' minutes?',a*b,'L','Find the net flow for one minute, then multiply by time.'],
 ()=>['A tank with base area '+a+' m² must rise '+k+' cm. A pump supplies '+a+' L/min. '+(b*a)+' L have already been added towards this rise. How many more minutes are needed?',10*k-b,'min','A rise of 1 cm over 1 m² takes 10 L. Subtract water already added before dividing by the rate.'],
 ()=>['On a mine plan, 1 cm stands for '+b+' m. A route is '+a+' cm'+(high?' plus '+k+' mm':'')+' on the plan. How long is it underground?',(10*a+(high?k:0))*b/10,'m','Convert the full plan distance to centimetres, then apply the scale.'],
 ()=>['A batch of '+a+' kg loses '+(b*25)+' g per kilogram during refining. How many grams remain?',a*(1000-b*25),'g','Work out the amount remaining from one kilogram, then scale up.'],
 ()=>['A jacket is '+(a+2)+' by '+(b+2)+' by '+k+' cm inside. A solid '+a+' by '+b+' by '+k+' cm core fills its centre. How much coolant fits?',((a+2)*(b+2)-a*b)*k,'mL','Subtract the core volume. One cubic centimetre holds one millilitre.'],
 ()=>['Each tray holds '+b+' pieces. The press makes '+(a*b+k)+' pieces. How many trays carry the whole batch?',Math.ceil((a*b+k)/b),'trays','A partly filled tray still counts. Round up after dividing.'],
 ()=>['A wagon travels '+a*b+' m in '+b+' seconds at constant speed. How far will it go in '+(b+k)+' seconds?',a*(b+k),'m','Find the distance in one second, then scale to the new duration.'],
 ()=>['A sump holds '+(a*b+k*b)+' L. The first pump removes '+a+' L/min for '+b+' minutes. A backup drains '+k+' L/min. How long do both jobs take altogether?',2*b,'min','Find what remains after the first pump, time the second pump and add the durations.'],
 ()=>[
 ['The first seal needs '+b+' rails of '+a+' cm each, plus '+k+' mm for each join between consecutive rails. Find the total length.',10*a*b+(b-1)*k,'mm','Count one fewer join than rails and use millimetres throughout.'],
 ['The second seal is a '+(a+2)+' by '+(b+2)+' cm plate with a '+a+' by '+b+' cm opening. Find the mass if each square centimetre weighs '+k+' g.',((a+2)*(b+2)-a*b)*k,'g','Subtract the opening area, then multiply by mass per square centimetre.'],
 ['The final seal needs '+a*b*k+' mL of coolant. '+a*b+' mL is ready. The pump supplies '+a+' mL/s. How many seconds remain?',b*(k-1),'s','Subtract the coolant already prepared, then divide by flow per second.']
 ][index%3]
 ];
 const stage=room*7+step;
 const [story,value,unit,guide]=tasks[stage]();
 if([7,9,11,12,16,18,23].includes(stage)){
  const corner=stage===9,border=stage===12||stage===23,solid=stage===16;
  const length=corner?a+k:border?a+(stage===12?2*k:2):a;
  const width=corner?b+k:border?b+(stage===12?2*k:2):b;
  const outline=corner?'M27 21h91v18h-28v29H27z':stage===11?'M27 21v47h91V21':'M27 21h91v47H27z';
  const inside=border?'<rect x="39" y="30" width="67" height="29" fill="none" stroke="currentColor"/>':'';
  const depth=solid?'<path d="M27 21l13-11h91v47l-13 11 M118 21l13-11" fill="none" stroke="currentColor"/><text x="145" y="18">'+k+'</text>':'';
  diagram='<svg viewBox="0 0 165 89" width="165" aria-hidden="true" style="color:inherit"><g fill="currentColor" font-size="11" text-anchor="middle"><path d="'+outline+'" fill="'+(stage===11?'none':'#9175bd33')+'" stroke="currentColor"/>'+inside+depth+'<text x="73" y="83">'+length+'</text><text x="14" y="48">'+width+'</text></g></svg>';
 }

 return {name,skill:[skill],type,device,scene:device,discovery,story,diagram,fields:[{type:options?'select':'number',label:'Answer',unit,value,...(options?{options}:{})}],hint:guide,guide,action:['bat','prism','warden','prowler','colossus'].includes(device)?'Release dragon attack':'Power the mechanism',clue:name+(type==='A'&&device==='colossus'?' released from its seals.':['bat','prism','warden','prowler'].includes(device)?' subdued.':' restored for now.'),difficulty:level};
}
