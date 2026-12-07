import test from 'node:test';
import assert from 'node:assert/strict';
import {paintFoundry,foundryAtmosphere,foundryFloor,foundryEncounter,foundryEnemy,brassColossus} from '../foundry-art.mjs';
import {expedition} from '../dungeons.mjs';
import {encounter} from '../choreography.mjs';
import {palettes} from '../scenery.mjs';
function context(){
 const gradient={addColorStop(){}};
 return new Proxy({}, {get:(o,k)=>k in o?o[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:()=>{}});
}
test('Foundry renders every mechanism and enemy at idle, success and setback',()=>{
 const c=context();paintFoundry(c,c);foundryAtmosphere(c,8,35,70);foundryFloor(c,0,119,256,3);
 for(let step=0;step<7;step++)for(const [u,failed] of [[0,false],[.3,false],[.65,false],[.88,false],[1,false],[.4,true]]){
  const s={id:'foundry',p:palettes.foundry,step,t:2,u,failed,back:.5,level:1};const h=encounter(c,s);
  assert.ok(s.target.every(Number.isFinite));assert.ok(Number.isFinite(h.x)&&Number.isFinite(h.y));
 }
 for(const kind of ['mite','drone','automaton'])for(const pose of ['idle','attack','hit'])foundryEnemy(c,kind,pose,180,118,3);
 for(const pose of ['idle','attack','hit'])brassColossus(c,{t:3,u:.4,pose});
});
test('Foundry retains the learning sequence and has three distinct enemy rooms',()=>{
 const rooms=expedition({dungeon:'foundry',seed:12,engineVersion:3});
 assert.deepEqual(rooms.slice(0,7).map(r=>r.skill[0]),[6,7,15,20,6,7,20]);
 assert.deepEqual([rooms[2].name,rooms[4].name,rooms[5].name],['Slag mite','Rivet drone','Forge automaton']);
 assert.equal(rooms[7].name,'The Brass Colossus');
});
