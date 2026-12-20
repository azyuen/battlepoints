import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,validate} from '../state.mjs';
import {awardLoot} from '../rpg.mjs';
import {credit,openScholar} from '../scholar.mjs';

const start=Date.parse('2026-12-21T12:59Z');
function fixture(){
 const player=fresh();
 player.rpg.dragons[player.dragon]=0;
 const log=Array.from({length:6},(_,id)=>({id,value:'a reason with an example',ok:id===5?null:id<3,mode:'Practise'}));
 const run={name:'Daily practice',start:0,end:6};
 player.english={log,runs:[run]};
 return {player,study:player.english,run};
}
test('one daily award per Melbourne date, never twice for the same session',()=>{
 const {player,study,run}=fixture();
 const repeat={...run};
 assert.equal(credit(player,study,run,start).bp,30);
 assert.equal(credit(player,study,repeat,start),undefined);
 assert.equal(credit(player,study,run,start+60000),undefined);
 assert.equal(credit(player,study,repeat,start+60000).xp,60);
 assert.equal(player.bp,60);
 assert.equal(player.xp,120);
});
test('cloud round trip preserves English and an unopened chest, opening persists once',()=>{
 const {player,study,run}=fixture();
 credit(player,study,run,start);
 const restored=validate(JSON.parse(JSON.stringify(player)));
 const prize=openScholar(restored,awardLoot);
 assert.ok(prize.name);
 const next=validate(JSON.parse(JSON.stringify(restored)));
 assert.equal(next.english.rewards[0].prize,prize.name);
 assert.equal(openScholar(next,awardLoot),undefined);
 assert.equal(next.history.length,0);
});
test('no award for skips, hints below threshold or short answers',()=>{
 for(const change of [{value:''},{help:true},{mode:'Learn'}]){
  const {player,study,run}=fixture();
  Object.assign(study.log[0],change);
  assert.equal(credit(player,study,run),undefined);
 }
 const {player,study,run}=fixture();
 study.log[5].value='a b';
 assert.equal(credit(player,study,run),undefined);
});
test('writing requires review and cannot be re-awarded by toggling a rating',()=>{
 const {player,study,run}=fixture();
 run.name='Ideas Lab';run.start=5;
 assert.equal(credit(player,study,run),undefined);
 study.log[5].rating=true;
 assert.equal(credit(player,study,run).bp,15);
 assert.equal(credit(player,study,run),undefined);
});
