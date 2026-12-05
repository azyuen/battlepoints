// The tower's restored bell unlocks a signal station on Chronosia's tidal coast.
import {num,stamp,pick,dial} from './content.mjs';
import {time} from './math.mjs';
export const channels={Reed:{run:8,stop:6},Deep:{run:10,stop:0},Spire:{run:9,stop:3}};
export const tank=3*3*2;
export function sail(launch,name){const r=channels[name];return r&&r.run*2<=tank?launch+r.run+r.stop:null}
export function observatory(){
 const room=(name,skill,story,fields,hint,guide,clue,scene,extra={})=>({name,skill,story,fields,hint,guide,clue,scene,...extra});
 const ready=23*60+57, sailings=[1438,1446],best=Math.min(...sailings.flatMap(t=>Object.keys(channels).map(c=>sail(t,c)??Infinity)));
 return [
 room('The Tide Almanac',[8],'The April chart ends on Thursday 30 April. The Moon Buoy rises the following Sunday night. Enter the date in May.',[num('May date',3)],'Follow the days across the month edge.','Friday is 1 May. Move forward to Sunday.','Launch night · Sunday 3 May. The following day is Monday 4 May.','gate'),
 room('The Mooring Gauge',[7,6],'Read the pointer on the mooring gauge. Set the rope cutter in centimetres.',[num('Rope length',1500,'cm')],'Each interval spans five metres.','Three intervals give 15 m. A metre holds 100 cm.','Mooring rope · 15 m. The survey skiff is secured.','bridge',{scale:3}),
 room('The Solar Deck',[9,10],'Fit the new rectangular deck, 3 m wide and 4 m long. Order rail for the rim and panels for the floor.',[num('Rail',14,'m'),num('Panels',12,'m²')],'Trace the edge, then count the squares inside.','Two long and two short edges enclose three rows of four squares.','Solar deck installed · 14 m rail, 12 m² panels.','lift'),
 room('The Fuel Locker',[11],'A tank measures 3 dm by 3 dm by 2 dm inside. Each cubic decimetre holds one litre. Set its safe capacity.',[num('Tank capacity',tank,'L')],'Count cubes in one layer, then count the layers.','Two layers of nine litre cubes fit inside.','Fuel tank · 18 L maximum. Full at launch.','charge'),
 room('The Midnight Beacon',[1,2,17],'The buoy arms at this late-night clock reading on Sunday. Enter its digital time.',[stamp('Beacon ready',ready)],'Find the hour just passed.','The short hand is nearly at twelve. The night still belongs to Sunday.','Ready · '+time(ready,true)+' Sunday. Sail on the first available launch or later.','cage',{clock:ready}),
 room('The Harbour Bells',[5,18],'The first launch leaves 60 seconds after the beacon arms. The second leaves eight minutes later. Programme both departures.',[stamp('First departure',1438),stamp('Second departure',6)],'Use the beacon reading in your journal.','60 seconds make one minute. Eight more minutes cross midnight.','Launches · Sunday 23:58 and Monday 00:06.','guardian'),
 room('The Channel Beacons',[12,4],'The motor burns 2 L per moving minute. It stops during inspections. Record fuel for Reed (8 min sailing), Deep (10 min) and Spire (9 min).',[num('Reed',16,'L'),num('Deep',20,'L'),num('Spire',18,'L')],'Only minutes under power consume fuel.','Two litres are used for each moving minute.','Reed · 8 min + 6 min inspection. Deep · 10 min, no stop. Spire · 9 min + 3 min inspection. Motor · 2 L/min.','routes'),
 room('Light the Moon Buoy',[5,13,14],'Carry the lens to the buoy as early as possible with one full tank. Choose your departure, channel, arrival date and time. The light goes dark at 00:15.',[pick('Departure',['23:58','00:06'],'23:58'),pick('Channel',Object.keys(channels),'Spire'),pick('Arrival date',['Sunday 3 May','Monday 4 May'],'Monday 4 May'),stamp('Arrival time',best%1440)],'Check which channel your tank can supply.','Deep runs dry. Compare the two remaining channels including their inspections.','Moon Buoy restored. The night fleet has a light to steer by.','escape')];
}
