import {poly,rect,stroke,oval,gem,sparkle} from './pixel.mjs';
import {relicFor} from './loot.mjs';
const skins={
 Ember:['#39232e','#793849','#bc4e43','#ea7851','#ffb970','#ffe5a2','#854052'],
 Terra:['#20383a','#345347','#508466','#85b777','#cabf73','#f3e2a0','#526459'],
 Frost:['#272c50','#414b78','#517eac','#76b8d1','#b4ebeb','#f1ffec','#62689a']
};
// Pivot at the feet. Rear wing, legs, tail, near wing and jaw articulate independently.
export function companion(c,x,y,name,pose,t,stage=0,item=''){
 const [ink,dark,mid,light,belly,horn,web]=skins[name]||skins.Ember;
 const fly=['fly','glide','dive','swim','jump'].includes(pose),moving=['run','walk','swim'].includes(pose);
 const beat=Math.sin(t*(pose==='run'?12:pose==='walk'?6:3.4)),stride=moving?beat*5:0;
 const crouch=pose==='land'?3:0, bob=fly?beat*1.3:moving?-Math.abs(beat)*2:Math.sin(t*2)*.8;
 c.save();c.translate(Math.round(x),Math.round(y+bob+crouch));
 const shape=(col,...pts)=>poly(c,col,pts);
 function leg(lx,ly,shift,back){
  shape(ink,[lx-4,ly-4],[lx+5,ly-4],[lx+6+shift,ly+3],[lx+2+shift,ly+6],[lx+8+shift,ly+7],[lx+8+shift,ly+9],[lx-4+shift,ly+9],[lx-5+shift,ly+4]);
  shape(back?dark:mid,[lx-3,ly-4],[lx+3,ly-4],[lx+4+shift,ly+2],[lx+shift,ly+5],[lx+3+shift,ly+7],[lx-2+shift,ly+7],[lx-3,ly+2]);rect(c,lx+4+shift,ly+6,3,2,horn);
 }
 leg(-7,-11,-stride,true);leg(8,-11,stride,true);
 const tip=-19+beat*3;
 shape(ink,[-6,-20],[-17,-16],[-27,-17],[-34,tip-5],[-31,tip+3],[-24,-10],[-10,-8],[0,-13]);
 shape(mid,[-5,-18],[-18,-14],[-27,-15],[-32,tip-2],[-27,-12],[-18,-10],[-7,-11]);
 for(let i=0;i<4;i++)shape(belly,[-26+i*5,-15-i%2],[-26+i*5,-19-i%2],[-22+i*5,-15-i%2]);
 shape(ink,[-15,-17],[-11,-24],[-2,-27],[9,-26],[14,-36],[22,-37],[22,-22],[16,-11],[5,-7],[-8,-8],[-14,-11]);
 shape(mid,[-13,-16],[-9,-23],[0,-25],[11,-24],[16,-34],[21,-34],[20,-21],[14,-12],[4,-9],[-7,-10]);
 shape(belly,[-6,-10],[5,-13],[12,-19],[17,-29],[20,-27],[17,-17],[12,-12],[4,-9]);
 for(let i=0;i<3;i++)stroke(c,12+i*2,-13-i*4,16+i,-15-i*4,dark);
 leg(-8,-9,stride,false);leg(9,-10,-stride,false);
 // Ribbed bat wing. The folded silhouette has two scallops at rest.
 let lift=fly?(pose==='glide'?2:beat*9):beat*1.4;
 let wx=fly?-27:-18,wy=(fly?-35:-31)+lift;
 shape(ink,[4,-21],[-4,-30],[wx,wy-8],[wx-4,wy-11],[wx-2,wy+2],[wx-8,wy+15],[wx,wy+12],[-16,-15],[-10,-18],[-7,-13]);
 shape(web,[2,-22],[-5,-28],[wx-2,wy-7],[wx,wy+2],[wx-5,wy+12],[wx,wy+9],[-16,-18],[-10,-20],[-7,-16]);
 stroke(c,2,-22,wx-2,wy-8,light,2);stroke(c,wx-2,wy-7,-16,-18,mid);stroke(c,wx-2,wy-7,-8,-17,mid);
 const attack=pose==='attack',head=attack?3:0;c.translate(head,attack?2:0);
 shape(ink,[10,-29],[9,-37],[13,-38],[12,-45],[19,-40],[24,-40],[27,-37],[29,-34],[34,-33],[35,-28],[31,-25],[20,-25],[16,-23]);
 shape(mid,[12,-29],[12,-36],[15,-38],[15,-41],[20,-38],[24,-38],[27,-35],[27,-32],[33,-32],[33,-29],[29,-27],[19,-27],[17,-25]);
 shape(light,[15,-36],[21,-38],[25,-36],[27,-33],[31,-32],[31,-30],[24,-31],[17,-32]);
 shape(horn,[13,-37],[8,-44-stage*2],[12,-43-stage*2],[18,-37]);shape(belly,[18,-39],[18,-45-stage],[22,-40]);
 shape(dark,[22,-29],[33,-30],[32,-27],[24,-26]);if(attack){shape(ink,[19,-26],[33,-27],[29,-22],[19,-22]);stroke(c,21,-23,29,-24,belly)}
 rect(c,22,-35,5,4,ink);rect(c,23,-35,3,pose==='land'?1:3,horn);rect(c,25,-35,1,2,'#24243b');rect(c,31,-32,2,1,ink);
 for(let i=0;i<4;i++){rect(c,13+i%2*2,-31+i,2,1,light);rect(c,-8+i*3,-13-i%2,2,1,light)}
 if(name==='Terra')shape(belly,[15,-35],[7,-39],[9,-32],[14,-30]);if(name==='Frost')gem(c,13,-33,4,horn,light);
 if(stage>0)stroke(c,12,-26,18,-24,belly,2);
 const relic=relicFor(item);if(relic){gem(c,14,-24,4,relic[2],dark);if(/Rare|Epic|Legendary|Mythical/.test(item))sparkle(c,11+Math.cos(t)*7,-25+Math.sin(t)*6,relic[2])}
 c.restore();
}
