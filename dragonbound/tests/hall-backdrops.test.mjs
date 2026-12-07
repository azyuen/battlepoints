import test from 'node:test';
import assert from 'node:assert/strict';
import {hallFrame,paintedHallActive} from '../hall-backdrops.mjs';
test('painted backgrounds choose three halls and remain within image bounds',()=>{
 for(const [id,stride] of [['tower',67],['observatory',49]]){
  for(let step=0;step<8;step++){
   const f=hallFrame(id,step*stride);
   assert.equal(f.index,step<3?0:step<6?1:2);assert.ok(f.sx>=0&&f.sx+f.sw<=2048+.001);assert.ok(f.sh<=683);assert.equal(f.height,144);assert.equal(f.floorY,123);
  }
  assert.equal(paintedHallActive(id),false);
 }
 assert.equal(hallFrame('foundry',0),null);
});
