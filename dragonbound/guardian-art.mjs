import {towerEnemy} from './tower-enemies.mjs';
import {rect,poly,oval,gear,gem,stroke,sparkle,ease} from './pixel.mjs';
import {ledge} from './scenery.mjs';
import {dial} from './solution-art.mjs';
import {breath} from './choreography.mjs';
export const guardians={lake:['Moonfin Ray', 'The seal stirs', 'Cast the spell', 'The vault opens'],orchard:['The Rime Owl', 'The seal stirs', 'Cast the spell', 'The vault opens'],mirror:['The Glass Moth', 'The seal stirs', 'Cast the spell', 'The vault opens'],crown:['The Eclipse Wyrm', 'The seal stirs', 'Cast the spell', 'The vault opens'],
 grotto:['The Faceted Lynx','The crystal shield rises','Light the missing facets','The Prism Fang awakens'],glacier:['The Aurora Stag','The frozen spring stirs','Restore the spring','The Aurora Antler awakens'],
 tower:['The Bellkeeper','Orbiting shields','Strike the escapement','The frost seal breaks'],
 observatory:['The Midnight Leviathan','The moon draws the tide','Turn the lunar current','The moon pearl rises'],
 foundry:['The Brass Colossus','The hammer descends','Vent the molten core','The forge casts its prize'],
 citadel:['The Flooded Guardian','A colossus surfaces','Wake the heart inscription','The reliquary opens'],
 skybridge:['The Storm Drake','Dive beneath the squall','Break through the cloud bank','The storm egg descends'],
 palace:['The Timekeeper','The pendulum stops','Reverse the fractured hour','The last seal dissolves']
};
function armour(c,x,y,w,h,p){
 poly(c,p[0],[[x+4,y],[x+w-5,y],[x+w,y+5],[x+w-2,y+h-2],[x+5,y+h],[x,y+h-6],[x,y+5]]);
 poly(c,p[2],[[x+4,y+2],[x+w-6,y+2],[x+w-2,y+6],[x+w-4,y+h-5],[x+6,y+h-3],[x+2,y+h-7],[x+2,y+6]]);
 stroke(c,x+4,y+3,x+w-7,y+3,p[4]);rect(c,x+4,y+6,2,h-14,p[3]);rect(c,x+w-7,y+h-7,2,2,p[5]);
}
function bell(c,{p,t,u,visual,pose}){
 if(towerEnemy(c,'bell',pose||(u>.55?'hit':'idle'),0,89,t)){
  // Subtle orbiting frost sparks are independent of the static pose art.
  for(let i=0;i<6;i++){const a=t*.8+i*Math.PI/3;sparkle(c,Math.round(Math.cos(a)*36),Math.round(42+Math.sin(a)*35),p[4])}
  return;
 }
 for(const x of [-17,6])armour(c,x,61,15,28,p);
 armour(c,-24,29,47,41,p);armour(c,-16,7,30,26,p);
 dial(c,0,18,12,visual?.end??0,p);gear(c,0,50,12,t,p[5],p[1]);
 for(const side of [-1,1]){
 const x=side*(23+Math.sin(t)*6+ease(u,.42,.62)*10);armour(c,x-7,37,14,28,p);
 gear(c,x,48,13,side*t,p[3],p[1]);for(let j=0;j<3;j++)gem(c,x-7+j*7,44,4,p[4],p[2]);
 }
}
function leviathan(c,{p,t,u}){
 for(let i=13;i>=0;i--){let x=Math.sin(i*.32+t*.6)*11+i*1.9,y=19+i*5;
 oval(c,x,y,13-i*.55,10-i*.3,p[1]);oval(c,x-2,y-1,11-i*.5,8-i*.3,p[3]);
 if(i%2===0)gem(c,x+5,y-5,5,p[4],p[2]);}
 const x=Math.sin(t*.6)*11;
 poly(c,p[2],[[x+10,17],[x+16,-2],[x+3,9],[x-4,-5],[x-9,8],[x-19,13],[x-26,20],[x-17,26],[x+10,24]]);
 stroke(c,x-22,20,x-10,18,p[4],2);rect(c,x-13,14,5,3,p[5]);
 for(let i=0;i<3;i++){let a=t+i*2.1;oval(c,-11+Math.cos(a)*25,39+Math.sin(a)*15,3,3,p[4])}
 if(u>.2&&u<.62)for(let i=0;i<32;i++)rect(c,-i*3,69-18*Math.sin(i*.19+t*2),4,3,p[4]);
}
function colossus(c,{p,t,u}){
 for(const x of [-16,5]){gear(c,x+5,62,8,t,p[5],p[1]);armour(c,x,69,15,21,p)}
 armour(c,-23,25,46,40,p);armour(c,-14,6,27,20,p);rect(c,-11,15,18,3,p[5]);
 for(let i=0;i<5;i++)rect(c,-12+i*6,40,3,14,p[i%2?4:5]);
 for(const sign of [-1,1]){let x=sign*31,y=35+Math.sin(t*2+sign)*10;
 stroke(c,sign*18,32,x,y,p[2],7);gear(c,x,y,8,t,p[5],p[0]);stroke(c,x-2,y+7,x-4,y+22,p[3],6);armour(c,x-12,y+19,23,14,p)}
 if(u>.47)for(let i=0;i<14;i++){const a=(t*24+i*7)%35;rect(c,-15+i*2+Math.sin(a*.18)*4,23-a,2,3,p[3])}
}
function idol(c,{p,t,u}){
 const rise=(1-ease(u,0,.26))*16;c.save();c.translate(0,rise);
 for(let j=0;j<3;j++)armour(c,-24+j*2,51+j*12,48-j*4,15,p);
 armour(c,-27,30,54,30,p);armour(c,-18,2,36,32,p);
 for(let j=0;j<3;j++)rect(c,-20+j*2,-3+j*3,40-j*4,3,p[j+1]);
 for(const side of [-1,1]){armour(c,side*29-8,32+Math.sin(t+side)*3,16,32,p);rect(c,side*8-4,13,8,3,p[4])}
 poly(c,p[3],[[-2,12],[4,12],[7,24],[-3,24]]);rect(c,-9,27,18,2,p[1]);
 gem(c,0,45,9,p[4],p[2]);for(let i=0;i<7;i++)stroke(c,-18+i*4,56+i%2*3,-16+i*4,61,p[5]);
 c.restore();
}
function tempest(c,{p,t}){
 const lift=Math.sin(t*3)*8;
 for(const s of [-1,1]){const pts=[[s*4,42],[s*18,22],[s*45,10+lift],[s*38,26+lift],[s*49,39+lift],[s*31,35],[s*34,48],[s*20,42],[s*13,53]];
 poly(c,p[1],pts);stroke(c,s*6,40,s*43,12+lift,p[4],2);for(let i=0;i<3;i++)stroke(c,s*28,21+lift,s*(20+i*8),36+i*3,p[3])}
 poly(c,p[2],[[-11,36],[-15,21],[-26,18],[-29,12],[-21,12],[-22,2],[-13,10],[-7,3],[-5,15],[6,29],[14,43],[9,57],[16,65],[32,64],[20,71],[9,68],[-1,55],[-8,51]]);
 rect(c,-21,14,5,2,p[5]);for(let i=0;i<5;i++)gem(c,-5+i*3,29+i*5,4,p[4],p[3]);
}
function keeper(c,{p,t,u}){
 const freeze=u>.22&&u<.44,phase=freeze?2:t;
 for(let i=0;i<10;i++){let a=i*Math.PI/5+phase*.35;gem(c,Math.cos(a)*27,29+Math.sin(a)*27,3,p[5],p[2])}
 poly(c,p[1],[[-12,24],[-18,38],[-29,75],[-18,70],[-10,81],[0,73],[10,82],[20,72],[28,75],[15,36],[10,24]]);
 for(let i=-2;i<=2;i++)poly(c,i%2?p[2]:p[3],[[i*4,33],[i*10-3,71],[i*10+4,75]]);
 poly(c,p[0],[[0,3],[-13,16],[-11,29],[0,36],[13,28],[13,16]]);stroke(c,-11,17,0,6,p[5],2);rect(c,-6,21,12,2,p[4]);
 for(const s of [-1,1]){stroke(c,s*9,36,s*22,45,p[2],5);stroke(c,s*22,45,s*29,30,p[3],4);gem(c,s*29,26,5,p[4],p[2])}
 dial(c,0,42,9,phase*90,p);
}
const cast={tower:bell,observatory:leviathan,foundry:colossus,citadel:idol,skybridge:tempest,palace:keeper};
function treasure(c,s){
 const {p,id,u,t}=s,x=157,y=108,k=ease(u,.81,.97);
 armour(c,x-18,y-9,36,18,p);rect(c,x-19,y-10-9*k,38,6,p[5]);rect(c,x-15,y-9-9*k,30,3,p[2]);rect(c,x-2,y-5,5,6,p[5]);
 c.save();c.translate(x,Math.round(y-7-18*k));
 if(id==='tower'){stroke(c,-5,4,6,-9,p[4],3);stroke(c,-7,0,0,7,p[5],2)}
 if(id==='observatory'){oval(c,0,0,7,7,p[4]);oval(c,-3,-2,5,5,p[1])}
 if(id==='foundry')gear(c,0,0,7,t,p[5],p[1]);
 if(id==='citadel')poly(c,p[4],[[-7,-8],[7,-8],[8,1],[0,9],[-8,1]]);
 if(id==='skybridge')for(const sign of [-1,1])poly(c,p[4],[[0,4],[sign*4,-4],[sign*12,-9],[sign*9,0],[sign*3,5]]);
 if(id==='palace')poly(c,p[5],[[-10,-7],[-5,-1],[0,-10],[5,-1],[10,-7],[8,5],[-8,5]]);
 c.restore();for(let i=0;i<4;i++)sparkle(c,x-22+i*15,94-(i*9+t*8)%21,p[4]);
}
export function bossShot(c,s){
 const {id,p,u,t,idle,failed}=s;
 ledge(c,-30,119,320,p,id);
 const h={x:62,y:118,pose:'idle'};
 const exit=ease(u,.68,.82);
 if(u<.82){
 c.save();c.translate(Math.round(166+exit*24),Math.round(29+(id==='skybridge'?Math.sin(t*1.5)*4:0)+exit*35));
 if(id==='palace'&&u>.43&&u<.69){for(const side of [-1,1]){c.save();c.globalAlpha=.34;c.translate(side*24,-5);keeper(c,s);c.restore()}}
 c.globalAlpha=1-exit;cast[id](c,s);c.restore();
 }
 if(!idle&&!failed){h.x+=ease(u,.26,.57)*18+ease(u,.78,.98)*37;
 if(u<.55&&u>.22){h.pose=id==='skybridge'?'dive':'jump';h.y-=Math.sin((u-.22)/.33*Math.PI)*(id==='skybridge'?28:14)}
 if(u>=.55&&u<.76){h.pose='attack';breath(c,h.x+33,h.y-28,160,72,p,t,s.level)}
 if(u>.82){treasure(c,s);h.pose='walk'}
 }
 if(failed){h.x-=s.back*19;h.pose='land'}
 return h;
}

export function combatGuardian(c,id,phase,frame){
 if(id!=='palace'){cast[id](c,frame);return}
 const {t,p}=frame;
 const armour=[['#241b29','#5b363a','#a36c3d','#e4ae5c','#fff0b0','#ffc76d'],['#172940','#364573','#6776ad','#9ce0ec','#d5ffff','#ffcddd'],['#181535','#403162','#7854a9','#c781cb','#f4bfff','#ffdf94']][phase];
 if(phase===2){for(let i=0;i<18;i++){const a=i*.35+t*.3;sparkle(c,Math.cos(a)*42,34+Math.sin(a)*32,p[5])}}
 tempest(c,{...frame,p:armour});
 if(phase===0){gear(c,3,43,10,t,armour[5],armour[1]);dial(c,3,43,6,t*48,armour)}
 else for(let i=0;i<7;i++)gem(c,-13+i*5,20+i*5,phase===1?7:4,armour[4],armour[2]);
}
