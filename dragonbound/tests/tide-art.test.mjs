import test from 'node:test';
import assert from 'node:assert/strict';
import {paintTide,tideAtmosphere,tideFloor,tideEncounter,tideEnemy,tideLeviathan} from '../tide-art.mjs';
import {expedition} from '../dungeons.mjs';
function context(){
 const gradient={addColorStop(){}};
 return new Proxy({}, {get:(o,k)=>k in o?o[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:()=>{}});
}
test('Tide art supports every room, idle, success and setback',()=>{
 const c=context();paintTide(c,c);tideAtmosphere(c,8,35,70);tideFloor(c,0,119,256,3);
 for(let step=0;step<7;step++)for(const [u,failed] of [[0,false],[.65,false],[1,false],[.4,true]]){
  const s={step,t:2,u,failed};const h={x:68,y:118,pose:'idle'};
  tideEncounter(c,s,h);assert.ok(s.target.every(Number.isFinite));assert.ok(Number.isFinite(h.x)&&Number.isFinite(h.y));
 }
 for(const kind of ['jelly','ray','crab'])for(const pose of ['idle','attack','hit'])tideEnemy(c,kind,pose,180,118,3);
 for(const pose of ['idle','attack','hit'])tideLeviathan(c,{t:3,u:.4,pose});
});
test('Tide encounters have distinct room names without changing the skills',()=>{
 const rooms=expedition({dungeon:'observatory',seed:12,engineVersion:3});
 assert.deepEqual(rooms.slice(0,7).map(r=>r.skill[0]),[8,17,5,18,19,3,14]);
 assert.equal(rooms[2].name,'Abyssal jellyfish');assert.equal(rooms[5].name,'Coral sentinel');
});
