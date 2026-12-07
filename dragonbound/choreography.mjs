import {towerProp} from './machinery-art.mjs';
import {towerEnemy} from './tower-enemies.mjs';
import {tideEncounter} from './tide-art.mjs';
import {foundryEncounter} from './foundry-art.mjs';
import {rect,poly,stroke,oval,gear,gem,sparkle,ease} from './pixel.mjs';
import {ledge,island} from './scenery.mjs';
export const titles={
 tower:['Unseal the clockwork gate','Restore the ice crossing','Defeat the clockwork guardian','Activate the bell lift','Shatter the frozen barrier','Defeat the sentinel','Open the inner sanctum'],
 observatory:['Unlock the lunar iris','Activate the current bridge','Defeat the abyssal jellyfish','Raise the lunar lift','Defeat the moonfin wraith','Defeat the coral sentinel','Recover the moon pearl'],
 foundry:['Calibrate the furnace valve','Start the conveyor','Defeat the slag mite','Activate the casting press','Defeat the rivet drone','Defeat the forge automaton','Release the forge core'],
 citadel:['Raise the inscribed seal','Raise the causeway','Pass the waking idol','Dive into the archive','Restore the mosaic','Raise the fallen columns','Open the drowned vault'],
 skybridge:['Wake the wind bridge','Leap between isles','Evade the storm lances','Dive for the wind pearl','Charge the storm spires','Glide the air lanes','Land at the eyrie'],
 palace:['Part the time mirror','Cross yesterday’s stair','Dodge a temporal echo','Open the mirror gate','Rebuild the astral engine','Reverse the falling bridge','Free the crystal from stasis']
};
export const setbacks={lake:'The floe drifts away.',orchard:'The frozen branches hold.',mirror:'The beam misses its lens.',crown:'The beacon stays dark.',grotto:'The prism seam stays sealed.',glacier:'The floe drifts out of reach.',tower:'The escapement catches.',observatory:'The sluice turns the current back.',foundry:'The foundry mechanism stalls.',citadel:'The stones sink beneath the surface.',skybridge:'A crosswind drives you back.',palace:'Time pulls you back to the threshold.'};
const arc=u=>Math.sin(Math.PI*u);
function breath(c,x,y,X,Y,p,t,power){
 for(let i=0;i<17;i++){const u=i/16;oval(c,x+(X-x)*u,y+(Y-y)*u+Math.sin(t*8+i)*u*2,1+u*(2+power*.35),1+u*2,i%3?p[5]:p[4])}
}
function chain(c,x,y,end,p){for(let j=y;j<end;j+=5){rect(c,x+(j%2),j,2,4,p[3]);rect(c,x+1,j,1,1,p[4])}}
function water(c,y,p,t){
 rect(c,-30,y,340,170-y,p[2]);rect(c,-30,y,340,2,p[3]);
 for(let i=0;i<35;i++)rect(c,(i*43+8*Math.sin(i+t))%270,y+3+i%20,i%7+2,1,p[i%3+2]);
}
function entry(c,s){
 const {id,p,step}=s,split=(id==='tower'?step===1:[1,3,5].includes(step))||id==='skybridge';
 ledge(c,-45,119,split?144:346,p,id);if(split)ledge(c,165,119,135,p,id);
}
// Spell choreography uses world coordinates so the muzzle and target stay in frame.
function spellPuffs(c,u,p,targetX,targetY){
 for(let i=0;i<5;i++){
  const f=(u-.055-i*.043)/.32;
  if(f<0||f>1)continue;
  const x=102+(targetX-102)*f;
  const y=90+(targetY-90)*f-8*Math.sin(Math.PI*f)+Math.sin(f*6+i)*2;
  oval(c,x-2,y+1,4,3,p[3]);oval(c,x,y-1,3,3,p[4]);rect(c,x,y-2,2,2,'#fff8d8');
  rect(c,x-6,y+2,2,1,p[5]);
 }
}
function tideSluice(c,{p,t},open){
 water(c,109+6*open,p,t);
 ledge(c,-12,119,110,p,"observatory");
 for(const x of [143,192]){
  rect(c,x,62,8,54,p[1]);rect(c,x+1,63,3,53,p[3]);rect(c,x-2,60,12,4,p[5]);
 }
 const y=70-45*open;
 for(let i=0;i<5;i++){rect(c,151,y+i*8,41,8,p[1]);rect(c,151,y+i*8,41,2,p[3])}
 oval(c,171,y+14,8,8,p[4]);oval(c,168,y+11,6,6,p[1]);
 for(let i=0;i<5;i++)rect(c,151+i*8,113+Math.sin(t*3+i)*open*3,6*open,1,p[4]);
}
function furnaceShutters(c,{p},open){
 rect(c,141,65,60,54,p[0]);rect(c,139,60,64,7,p[3]);
 for(let i=0;i<6;i++){const h=8+i%3*5;poly(c,p[5],[[147+i*8,114],[150+i*8,114-h*open],[155+i*8,114]])}
 for(const side of [-1,1]){
  const x=side===-1?142-open*21:171+open*21;
  rect(c,x,68,29,49,p[1]);rect(c,x+2,70,25,44,p[2]);
  for(let j=0;j<4;j++)rect(c,x+4,76+j*9,20,2,p[1]);
  gear(c,x+14,83,7,side*open*2,p[5],p[0]);
 }
}
function citadelSeal(c,{p},open){
 rect(c,141,56,60,63,p[1]);rect(c,149,64,44,55,p[0]);
 for(const x of [141,194]){rect(c,x,61,6,56,p[3]);for(let j=0;j<4;j++)rect(c,x,68+j*13,6,2,p[1])}
 for(let i=0;i<6;i++){
  const y=66+i*9-open*53;if(y<64)continue;
  rect(c,149,y,44,8,p[2]);rect(c,150,y,41,1,p[3]);gem(c,171,y+4,3,p[4],p[1]);
 }
 rect(c,137,55,67,6,p[3]);gem(c,171,58,5,p[4],p[2]);
}
function cloudCrossing(c,{p},open){
 for(let i=0;i<6;i++){
  const rise=ease(open,i*.065,.63+i*.065);
  const x=99+i*11,y=145-28*rise;
  rect(c,x,y,11,5,p[2]);rect(c,x,y,11,2,p[4]);
  if(rise>0&&rise<1)stroke(c,x+3,y+7,x+5,y+11,p[3]);
 }
 rect(c,168,73,5,45,p[2]);gear(c,170,75,11,open*4,p[5],p[1]);
 for(let i=0;i<3;i++){const a=i*Math.PI*2/3+open*4;stroke(c,170,75,170+Math.cos(a)*18,75+Math.sin(a)*18,p[4],3)}
}
function mirrorPassage(c,{p},open){
 oval(c,171,86,26,32,p[2]);oval(c,171,86,22,29,p[5]);oval(c,171,86,20,27,p[1]);
 for(let i=0;i<7;i++)rect(c,166+(i*7)%13,65+i*6,2,1,p[4]);
 for(const side of [-1,1]){
  const x=171+side*open*22;
  poly(c,p[3],[[x,60],[x+side*16,68],[x+side*19,87],[x+side*14,105],[x,113]]);
  stroke(c,x,63,x,110,p[4]);stroke(c,x+side*3,84,x+side*13,74,p[4]);
 }
}
const entrances={
 observatory:{draw:tideSluice,target:[171,84],pose:'fly'},
 foundry:{draw:furnaceShutters,target:[157,83],pose:'walk'},
 citadel:{draw:citadelSeal,target:[171,58],pose:'walk'},
 skybridge:{draw:cloudCrossing,target:[170,75],pose:'glide'},
 palace:{draw:mirrorPassage,target:[171,86],pose:'walk'}
};
function castAtEntrance(c,s,h){
 const {draw,target,pose}=entrances[s.id],u=s.u;
 draw(c,s,s.failed?0:ease(u,.47,.80));
 s.target=target;if(!s.party)spellPuffs(c,u,s.p,...target);
 if(!s.failed&&u>.38&&u<.6){
  const radius=(u-.38)*42;
  for(let i=0;i<5;i++)sparkle(c,target[0]+Math.cos(i*1.26)*radius,target[1]+Math.sin(i*1.26)*radius,s.p[5]);
 }
 const cross=s.failed?0:ease(u,.78,1);
 h.x+=92*cross;h.y-=pose==='glide'||pose==='fly'?16*arc(cross):0;
 h.pose=cross>0?pose:u>.04&&u<.49?'attack':'idle';
}
// Later mechanisms reuse their own room's response after the spell hits.
const mechanisms={observatory:[4,160,59],foundry:[3,151,61],citadel:[4,159,67],skybridge:[5,166,115],palace:[3,119,87]};

function clockworkGate(c,s,h){
 const {p,u,failed}=s, open=failed?0:ease(u,3/6.4,.78);
 // Pointed portal framed by masonry piers, with no rectangular overlay.
 const x=171,base=119, gold='#d4ad70', shadow='#101e31';
 const arch=(w,top)=>{c.beginPath();c.moveTo(x-w,base);c.lineTo(x-w,67);c.quadraticCurveTo(x-w,43,x,top);c.quadraticCurveTo(x+w,43,x+w,67);c.lineTo(x+w,base);c.closePath()};
 arch(37,23);c.fillStyle='#172b43';c.fill();c.strokeStyle='#0b192b';c.lineWidth=5;c.stroke();
 arch(34,27);c.strokeStyle='#52728e';c.lineWidth=4;c.stroke();
 arch(29,34);c.strokeStyle='#9ab8ca';c.lineWidth=2;c.stroke();
 arch(26,39);c.fillStyle='#081322';c.fill();
 c.save();arch(26,39);c.clip();
 const passage=c.createLinearGradient(0,40,0,119);passage.addColorStop(0,'#081322');passage.addColorStop(1,'#294760');rect(c,145,39,52,80,passage);
 for(const side of [-1,1]){
 c.save();c.translate(side*open*27,0);
 const left=side<0?145:171;
 const wood=c.createLinearGradient(left,0,left+26,0);wood.addColorStop(0,'#382c32');wood.addColorStop(.5,'#75513e');wood.addColorStop(1,'#302832');
 rect(c,left,36,26,83,wood);
 for(let j=0;j<26;j+=6){rect(c,left+j,36,1,83,'#261f29');rect(c,left+j+1,36,1,83,'#946b4c')}
 rect(c,left+2,36,2,83,gold);rect(c,left+23,36,2,83,gold);
 for(const y of [73,108]){rect(c,left,y,26,4,'#755438');rect(c,left,y,26,1,gold);for(let j=4;j<26;j+=8)rect(c,left+j,y+2,1,1,'#ffe0a0')}
 stroke(c,left+3,103,left+23,78,gold,1);
 c.restore();
 }
 c.restore();
 for(const xx of [134,202]){
 rect(c,xx-4,65,8,54,'#253d56');rect(c,xx-3,65,2,54,'#7798b1');
 for(let y=69;y<119;y+=9)rect(c,xx-4,y,8,1,shadow);
 rect(c,xx-6,115,12,4,'#57768f');rect(c,xx-6,64,12,3,'#7192a9');
 }
 if(open<.92){c.save();c.globalAlpha=1-open;gem(c,x,86,7,gold,shadow);gem(c,x,86,4,'#a9edff','#3984bc');c.restore()}
 gem(c,x,31,4,gold,'#284f76');
 const walk=ease(u,.84,1);
 h.x+=failed?0:57*walk;h.pose=walk>0?'walk':u>.04&&u<.49?'attack':'idle';
 // Each puff leaves the muzzle, curls towards the lock, then breaks into sparks.
 if(!s.party)spellPuffs(c,u,p,167,90);
 if(!failed&&u>.38&&u<.63){const r=(u-.38)*50;for(let i=0;i<6;i++)sparkle(c,170+Math.cos(i)*r,91+Math.sin(i)*r,p[5])}
}
function tower(c,s,h){
 const {p,t,step,failed}=s,u=failed?0:s.u;
 const hit=ease(u,3/6.4,.76),move=ease(u,.76,.8);
 const gold='#c8a36a',ice='#a8e8f5',dark='#14283d';
 if(step===0){s.target=[171,86];if(towerProp(c,step,hit,t)){h.x+=move*57;h.pose=move?'walk':u?'attack':'idle';}else clockworkGate(c,{...s,u},h);return}
 if(step===6){
 s.target=[177,79];if(towerProp(c,step,hit,t)){h.pose=u?'attack':'idle';return}const x=177,y=79;
 for(const side of [-1,1]){const xx=x+side*31;rect(c,xx-5,35,10,84,'#263e58');rect(c,xx-4,35,2,84,'#7999b0');gem(c,xx,39,5,gold,dark)}
 c.save();c.globalAlpha=1-hit;oval(c,x,y,29,37,'#193c58');c.beginPath();c.ellipse(x,y,27,35,0,0,Math.PI*2);c.strokeStyle=gold;c.lineWidth=2;c.stroke();
 for(let i=0;i<8;i++){const a=i*Math.PI/4+hit*2;const xx=x+Math.cos(a)*23,yy=y+Math.sin(a)*29;gem(c,xx,yy,3,ice,gold);stroke(c,xx,yy,x,y,'#487c9c',1)}
 gem(c,x,y,10,ice,gold);c.restore();
 if(hit>0&&hit<1)for(let i=0;i<12;i++)sparkle(c,x+Math.cos(i*2.4)*hit*42,y+Math.sin(i*2.4)*hit*40,ice);
 h.pose=u?'attack':'idle';return;
 }
 if(step===1){
 s.target=[132,110];
 if(!towerProp(c,step,hit,t))for(let i=0;i<6;i++){const k=ease(hit,i*.08,.55+i*.08),x=99+i*11,y=142-23*k;
 rect(c,x,y,11,8,dark);rect(c,x,y,10,3,'#719db4');rect(c,x,y,10,1,ice);
 if(k>0&&k<1)sparkle(c,x+5,y-3,ice)}
 h.x+=move*96;h.pose=move?'walk':u?'attack':'idle';
 }else if(step===3){
 s.target=[179,55];if(towerProp(c,step,hit,t)){h.pose=u?'attack':'idle';return}const y=119-42*hit;
 // A suspended counterweighted barrier blocks the corridor until raised.
 for(const x of [142,212]){rect(c,x-5,15,10,104,'#263e58');rect(c,x-4,15,2,104,'#7799ad');rect(c,x-7,15,14,5,gold)}
 rect(c,139,17,78,9,dark);rect(c,139,17,78,2,gold);
 gear(c,179,43,12,hit*4,gold,dark);gear(c,195,57,7,-hit*6,'#7799ad',dark);
 gem(c,179,55,4,hit?ice:gold,dark);
 for(const x of [151,204])chain(c,x,27,y-37,p);
 c.save();c.beginPath();c.rect(147,26,60,93);c.clip();
 for(let i=0;i<7;i++){const x=149+i*8;rect(c,x,y-39,5,39,'#354e64');rect(c,x,y-39,1,39,'#a2bdcd');poly(c,gold,[[x,y],[x+5,y],[x+2,y+4]])}
 for(const yy of [y-36,y-12]){rect(c,148,yy,57,5,dark);rect(c,148,yy,57,1,gold)}
 c.restore();
 h.pose=u?'attack':'idle';
 }else if(step===4){
 s.target=[174,88];
 // The frost wraith guards the barrier; it vanishes with the existing ice-break spell.
 if(hit<.98){c.save();c.globalAlpha=1-hit;towerEnemy(c,'wraith',failed?'attack':hit>0?'hit':'idle',174+hit*12,115,t);c.restore()}
 if(!towerProp(c,step,hit,t))for(let i=0;i<7;i++){const x=151+i*7,ht=30+(i%3)*8,dy=hit*hit*(25+i*3);
 if(hit<.98){c.save();c.globalAlpha=1-hit;poly(c,'#447eaa',[[x,119-dy],[x+3,119-ht-dy],[x+9,119-dy]]);poly(c,ice,[[x+3,119-ht-dy],[x+5,119-8-dy],[x,119-dy]]);c.restore()}}
 h.x+=move*91;h.pose=move?'walk':u?'attack':'idle';
 }else{
 // Uploaded enemy art with the original procedural silhouette as a loading/error fallback.
 s.target=[179,91];const x=179+hit*13;
 if(hit<.98){c.save();c.globalAlpha=1-hit;
 oval(c,x,117,17,3,'#101b2b');
 const pose=failed?'attack':hit>0?'hit':'idle';
 if(!towerEnemy(c,step===5?'sentinel':'cog',pose,x,118,t)){
 rect(c,x-12,85,24,24,dark);rect(c,x-9,87,18,20,'#526f85');
 for(const side of [-1,1]){rect(c,x+side*13-4,87,8,20,'#354e64');rect(c,x+side*7-4,107,8,12,dark);rect(c,x+side*7-4,116,10,3,gold)}
 rect(c,x-9,73,18,13,dark);rect(c,x-7,75,14,9,'#66879b');rect(c,x-5,79,10,2,ice);gem(c,x,96,5,step===5?gold:ice,dark);}
 c.restore()}
 h.x+=move*92;h.pose=move?'walk':u?'attack':'idle';
 }
 if(u>3/6.4&&u<.76){for(let i=0;i<8;i++){const a=i*Math.PI/4,r=hit*22;sparkle(c,s.target[0]+Math.cos(a)*r,s.target[1]+Math.sin(a)*r,ice)}}
 if(!s.party)spellPuffs(c,u,p,...s.target);
}
function observatory(c,s,h){
 const {p,t,u,step}=s,waterline=107+Math.sin(t)*2-(step===1||step===5?u*17:0);
 water(c,waterline,p,t);const a=t*.21+u*2;
 for(let i=0;i<32;i++){let v=i*Math.PI/16;rect(c,160+Math.cos(v)*24,59+Math.sin(v)*14+Math.cos(v)*Math.sin(a)*10,2,2,p[5])}
 oval(c,160,59,5,5,p[4]);stroke(c,160,76,154,98,p[5],2);
 if([0,4,6].includes(step)){
 const stars=[[111,41],[128,29],[146,33],[161,17],[180,26],[195,19]];
 for(let i=0;i<stars.length;i++){sparkle(c,...stars[i],p[4]);if(i>0&&u>=i/6)stroke(c,...stars[i-1],...stars[i],p[3])}
 if(u>.3)poly(c,p[3],[[161,21],[163,21],[185,99],[178,99]]);
 gem(c,181,98-u*12,8,p[4],p[2]);h.x+=u*37;h.pose=step===6?'jump':'walk';h.y-=arc(u)*(step===6?23:0);
 }else if(step===1||step===5){
 for(let i=0;i<5;i++)rect(c,136+i*5,82-u*23,3,29,p[3]);
 const x=76+u*88;poly(c,p[5],[[x-22,waterline-2],[x+24,waterline-2],[x+15,waterline+5],[x-12,waterline+5]]);
 h.x=x;h.y=waterline-2;h.pose='idle';
 }else{h.x+=u*85;h.y=107+arc(u)*(step===3?13:-30);h.pose=step===3?'swim':'fly';for(let i=0;i<12;i++)rect(c,136+i*3,waterline-4-Math.sin(i/12*Math.PI)*arc(u)*19,3,2,p[4])}
}
function foundry(c,s,h){
 const {p,t,u,step}=s;const travel=step===1||step===5;
 rect(c,107,104,110,12,p[1]);for(let i=0;i<7;i++)gear(c,112+i*16,111,4,t,p[3],p[0]);
 for(let i=0;i<12;i++)rect(c,108+(i*9+t*7)%105,104,5,2,p[5]);
 if(travel){for(let i=0;i<4;i++){const x=106+(i*22+u*55)%91;rect(c,x,100,15,4,p[3]);rect(c,x,99,15,1,p[4])}h.x+=u*106;h.y-=ease(u,0,.35)*15;h.pose='run'}
 else if(step===2||step===4){for(let i=0;i<2+s.level%2;i++){const y=54+(1+Math.sin(t*2+i))*12;rect(c,130+i*22,16,6,y-15,p[3]);rect(c,124+i*22,y,18,13,p[2]);rect(c,124+i*22,y+11,18,3,p[5])}
 h.x+=u*88;h.y-=arc(u)*15;h.pose='run';
 }else{
 poly(c,p[1],[[127,56],[170,56],[162,81],[136,81]]);rect(c,125,55,47,4,p[5]);rect(c,130,55,36,2,p[4]);
 if(u>.12){rect(c,157,77,4,23,p[5]);rect(c,157,98,37*u,4,p[4]);for(let i=0;i<13;i++)rect(c,158+(i-6)*2,99-(i*7+t*22)%19,1,2,p[4])}
 if(step===0){h.pose='attack';if(u&&!s.party)breath(c,h.x+35,90,136,66,p,t,s.level)}else{gem(c,185,96-u*10,5+u*4,p[4],p[2]);h.pose='walk';h.x+=u*40}
 }
}
function citadel(c,s,h){
 const {p,t,u,step}=s;water(c,116,p,t);const bridge=step===1||step===5;
 if(bridge){for(let i=0;i<7;i++){let rise=ease(u,i*.065,.53+i*.065);ledge(c,95+i*12,135-rise*21,12,p,s.id)}h.x+=ease(u,.45,1)*103;h.pose='run'}
 else if(step===3){h.x+=u*89;h.y=113+arc(u)*13;h.pose='swim';for(let i=0;i<7;i++)oval(c,h.x+26+i*2,h.y-24-(t*10+i*5)%24,1,1,p[4]);}
 else{for(let i=0;i<2;i++){const x=135+i*35,y=57+(step===2?ease(u,.3,.8)*i*30:0);
 rect(c,x,y,13,60,p[2]);rect(c,x-3,y-3,19,6,p[3]);for(let j=0;j<4;j++)rect(c,x+2,y+j*13,7,2,p[1])}
 rect(c,149,72,20,43,p[0]);for(let i=0;i<6;i++)rect(c,149,72+i*7-u*22,20,6,p[2]);
 for(let i=0;i<5;i++)if(i/5<=u)gem(c,136+i*9,67,3,p[4],p[3]);h.x+=u*(step===2?80:42);h.pose=step===2?'jump':'walk';h.y-=arc(u)*(step===2?24:0);
 }
}
function skybridge(c,s,h){
 const {p,t,u,step}=s;for(let i=0;i<3;i++)island(c,107+i*39,119-i%2*13+Math.sin(t+i)*3,11+i*2,p);
 for(let i=0;i<5;i++){let x=(t*17+i*41)%234;stroke(c,x,67+i*7,x+10,64+i*7,p[3])}
 h.x+=u*(step===6?107:91);h.y=113-arc(u)*(step===3?10:37)-ease(u,0,.4)*11;
 if(step===3){h.y=99-22*Math.sin(u*Math.PI*2);gem(c,148,95,6,p[5],p[3])}
 if(step===2){for(let i=0;i<3;i++){let x=135+i*24-u*25;poly(c,p[5],[[x,36],[x+7,42],[x-2,58],[x+1,47],[x-4,47]])}h.y+=Math.sin(u*Math.PI*3)*9}
 if(step===5)for(let i=0;i<6;i++){const k=ease(u,i*.08,.5+i*.08);rect(c,98+i*12,130-k*20,11,4,p[4])}
 if(step===6)h.y+=ease(u,.65,1)*16;
 h.pose=!u?'idle':step===6&&u>.86?'land':step===3&&u<.7?'dive':u>.55?'glide':'fly';
}
function palace(c,s,h){
 const {p,t,u,step}=s;const reversal=step===1||step===5;
 for(let i=0;i<5;i++){const a=t*.4+i*1.26;const x=159+Math.cos(a)*25,y=68+Math.sin(a)*25;
 gear(c,x,y,4+i%2,a,p[5],p[1]);if(i===0)gem(c,159,68,9,p[4],p[3])}
 if(reversal){for(let i=0;i<6;i++){const yy=130-ease(u,0,.76)*(15+i*2);rect(c,96+i*13,yy,12,5,p[3]);rect(c,96+i*13,yy,12,1,p[5])}
 h.x+=ease(u,.4,1)*105;h.y-=u*10;h.pose='run'}
 else if(step===2||step===3){for(let i=0;i<2;i++){const x=119+i*57;oval(c,x,87,7+u*4,26,p[3]);oval(c,x,87,4+u*4,23,p[0])}
 h.x+=u<.5?u*70:65+u*30;h.pose='jump';h.y-=arc(u)*17;
 }else{h.x+=u*35;h.pose=step===4?'attack':'walk';for(let i=0;i<4;i++){const k=ease(u,i*.1,.6+i*.1);gem(c,135+i*13,109-k*23,4,p[4],p[2])}}
}
// The dragon strikes the moving room mechanism before the passage responds.
const targets={
 observatory:[[171,85],[143,91],[153,100],[160,59],[160,59],[146,88],[181,98]],
 foundry:[[171,83],[152,105],[145,74],[151,61],[152,71],[153,101],[185,96]],
 citadel:[[171,85],[136,115],[163,79],[158,110],[159,67],[145,115],[159,77]],
 skybridge:[[170,75],[145,110],[159,47],[148,95],[155,104],[166,115],[184,106]],
 palace:[[171,86],[140,115],[175,87],[119,87],[159,68],[147,115],[159,68]]
};
// The last seal in each hall releases a different relic when the dragon hits it.
function relicSeal(c,s,h){
 const {id,p,t}=s,hit=s.failed?0:ease(s.u,3/6.4,.80),x=177,y=81;
 s.target=[x,y];
 const relicY=y-hit*13;
 if(id==='observatory'){
  water(c,108,p,t);
  for(const side of [-1,1]){
   const angle=side*(.5+hit*.8);
   c.save();c.translate(x,99);c.rotate(angle);
   poly(c,p[3],[[0,0],[-8,-8],[-6,-27],[0,-32],[6,-23],[6,-5]]);
   stroke(c,0,-2,0,-27,p[4]);c.restore();
  }
  oval(c,x,relicY,6,6,p[4]);oval(c,x-2,relicY-2,2,2,'#fff7e5');
 }else if(id==='foundry'){
  rect(c,x-25,101,50,18,p[1]);rect(c,x-27,100,54,3,p[5]);
  for(const side of [-1,1]){
   const jaw=x+side*(9+hit*14);
   rect(c,jaw-6,66,12,35,p[2]);rect(c,jaw-5,68,3,31,p[3]);gear(c,jaw,97,6,hit*side*2,p[5],p[0]);
  }
  gear(c,x,relicY,8,t*.6+hit*3,p[5],p[1]);gem(c,x,relicY,5,p[4],p[5]);
 }else if(id==='citadel'){
  rect(c,x-26,91,52,27,p[2]);rect(c,x-27,90,54,4,p[3]);
  for(const side of [-1,1]){
   const xx=x+side*(12+hit*11);rect(c,xx-12,75,24,16,p[1]);
   stroke(c,xx-7,82,xx,76,p[3]);stroke(c,xx,76,xx+7,82,p[3]);
  }
  gem(c,x,relicY,7,p[4],p[3]);
 }else if(id==='skybridge'){
  for(let i=0;i<3;i++){
   c.save();c.globalAlpha=(1-hit)*.85;
   c.beginPath();c.ellipse(x,y+i*7,20-i*3,5,-.22,0,Math.PI*2);c.strokeStyle=p[4];c.stroke();c.restore();
  }
  island(c,x,109,25,p);oval(c,x,relicY,6,8,p[5]);stroke(c,x-3,relicY+2,x+3,relicY-3,p[4]);
 }else{
  for(let i=0;i<8;i++){
   const angle=i*Math.PI/4+t*.25+hit*2;
   const xx=x+Math.cos(angle)*(19+hit*13),yy=y+Math.sin(angle)*(19+hit*13);
   c.save();c.globalAlpha=1-hit;gear(c,xx,yy,4,angle,p[5],p[1]);c.restore();
  }
  gem(c,x,relicY,9,p[4],p[3]);
 }
 if(hit>0&&hit<1)for(let i=0;i<7;i++)sparkle(c,x+Math.cos(i)*hit*29,y+Math.sin(i)*hit*22,p[4]);
 h.x+=ease(s.u,.68,.85)*60;h.pose=hit?'walk':'idle';
}
const directors={tower,observatory,foundry,citadel,skybridge,palace};
export function encounter(c,s){
 const h={x:68,y:118,pose:'idle'};const mechanism=mechanisms[s.id];
 if(s.id!=='observatory'&&s.id!=='foundry')entry(c,s);
 if(s.id==='observatory'){tideEncounter(c,s,h);if(!s.party)spellPuffs(c,s.u,s.p,...s.target)}
 else if(s.id==='foundry'){foundryEncounter(c,s,h);if(!s.party)spellPuffs(c,s.u,s.p,...s.target)}
 else if(s.id==='tower')tower(c,s,h);
 else if(entrances[s.id]&&s.step===0)castAtEntrance(c,s,h);
 else if(s.step===6)relicSeal(c,s,h);
 else if(mechanism&&s.step===mechanism[0]){
  const [,x,y]=mechanism;
  directors[s.id](c,{...s,u:s.failed?0:ease(s.u,3/6.4,.83)},h);
  if(s.u>.04&&s.u<.43){h.x=68;h.y=118;h.pose='attack'}
  gem(c,x,y,4,s.u>.38&&!s.failed?s.p[4]:s.p[3],s.p[1]);
  s.target=[x,y];if(!s.party)spellPuffs(c,s.u,s.p,x,y);
 }else{
  s.target=targets[s.id][s.step];
  directors[s.id](c,{...s,u:s.failed?0:ease(s.u,3/6.4,.83)},h);
  if(!s.party)spellPuffs(c,s.u,s.p,...s.target);
 }
 if(s.failed){const lift={tower:3,observatory:8,foundry:5,citadel:-5,skybridge:20,palace:0}[s.id];
 h.x=72-24*s.back;h.y=117-lift*arc(s.back);h.pose=s.id==='skybridge'?'glide':'land'}
 if(s.idle)h.pose=s.id==='skybridge'&&s.step===2?'glide':'idle';
 return h;
}
export {breath};
