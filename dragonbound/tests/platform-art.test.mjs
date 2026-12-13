import {test} from 'node:test';
import assert from 'node:assert/strict';
import {drawDeck} from '../platform-art.mjs';

test('Deck rendering keeps the atlas aspect ratio and continuous span at any width',()=>{
 for(const width of [30,62,86,130.5,400,1452]){
  const calls=[];
  drawDeck({drawImage:(...args)=>calls.push(args)},{naturalWidth:1024},[10,20,221,98],40,125,width,32);
  let at=40;
  for(const [,sx,sy,sw,sh,x,y,w,h] of calls){
   assert.ok(sx>=10&&sx+sw<=231.001);
   assert.equal(sy,20);
   assert.ok(Math.abs(sw/sh-w/h)<1e-6);
   assert.ok(Math.abs(x-at)<1e-6);
   assert.equal(y,123);
   at+=w;
  }
  assert.ok(Math.abs(at-40-width)<1e-6);
 }
});
