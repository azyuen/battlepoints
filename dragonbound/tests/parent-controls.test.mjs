import test from 'node:test';
import assert from 'node:assert/strict';
import {createParentPin,newCombatOverride,schoolCombatStatus} from '../school-combat.mjs';
import {REALM_IDS,makeFocus,activeFocus,realmAllowed,normalizeControls,cacheControls,readControlCache,watchAccountControls} from '../parent-controls.mjs';
import {fresh,validate,newRun} from '../state.mjs';
const NOW=Date.parse('2026-12-22T00:00:00Z');
test('realm focus allows one or multiple chosen realms and expires automatically',async()=>{
 const pin=await createParentPin('123456');
 const settings=normalizeControls({pin,focus:makeFocus(['frostveil','crystaldeep'],60,NOW)});
 assert.equal(activeFocus(settings,NOW).expiresAt,NOW+3600000);
 for(const id of REALM_IDS)assert.equal(realmAllowed(settings,id,NOW),['frostveil','crystaldeep'].includes(id));
 assert.equal(realmAllowed(settings,'stormreach',NOW+3600000),true);
 assert.equal(activeFocus(settings,NOW+3600000),null);
 assert.throws(()=>makeFocus([],60,NOW));
 assert.throws(()=>makeFocus(REALM_IDS,60,NOW));
 assert.throws(()=>makeFocus(['frostveil'],0,NOW));
});
test('PIN and focus cache is account scoped and contains no plaintext PIN',async()=>{
 const pin=await createParentPin('987654');
 const storage=new Map(),adapter={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
 const settings=normalizeControls({pin,focus:makeFocus(['frostveil'],30,NOW),override:newCombatOverride(pin,new Date(NOW))});
 cacheControls(adapter,'player-a',settings);
 assert.deepEqual(readControlCache(adapter),{uid:'player-a',controls:settings});
 assert.equal(JSON.stringify([...storage.values()]).includes('987654'),false);
 assert.equal(schoolCombatStatus(new Date(NOW),settings.override,settings.pin).blocked,false);
 assert.equal(schoolCombatStatus(new Date(NOW+1800000),settings.override,settings.pin).blocked,true);
 assert.equal(normalizeControls({pin:null,focus:settings.focus}).focus,null);
});
test('paused expedition survives a save restore and invalid parked runs are rejected',()=>{
 const state=fresh(),r=newRun(state,'snowfall-village');
 state.pausedExpeditions={[r.dungeon]:r};
 assert.deepEqual(validate(JSON.parse(JSON.stringify(state))).pausedExpeditions[r.dungeon],r);
 state.pausedExpeditions.bad={...r,dungeon:'bad'};
 assert.throws(()=>validate(state),/paused expedition/);
});
test('two listeners receive the same parent settings, separate from character progress',async()=>{
 const pin=await createParentPin('876543');
 const docs=new Map([['players/u',{payload:JSON.stringify({schoolCombatPin:pin,xp:123})}]]);
 const listeners=new Set();
 const snap=key=>({exists:()=>docs.has(key),data:()=>docs.get(key),metadata:{fromCache:false,hasPendingWrites:false}});
 const notify=()=>{for(const fn of [...listeners])fn(snap('parentControls/u'));};
 const Fire={
  doc:(_,collection,uid)=>collection+'/'+uid,
  onSnapshot:(key,options,fn)=>{listeners.add(fn);queueMicrotask(()=>fn(snap(key)));return()=>listeners.delete(fn)},
  serverTimestamp:()=>NOW,
  runTransaction:async(_,fn)=>{
   const writes=[];
   await fn({get:async key=>snap(key),set:(key,value)=>writes.push([key,value])});
   for(const [key,value] of writes)docs.set(key,value);
   if(writes.length)notify();
  }
 };
 let a,b;
 const create=receive=>watchAccountControls({Fire,store:{},uid:'u',legacyPin:()=>null,onChange:receive,onError:err=>{throw err}});
 const first=create((controls,ready)=>{if(ready)a=controls});
 await new Promise(resolve=>setTimeout(resolve,0));
 const second=create((controls,ready)=>{if(ready)b=controls});
 await new Promise(resolve=>setTimeout(resolve,0));
 assert.deepEqual(a.pin,pin);assert.deepEqual(b.pin,pin);
 await first.write({...a,focus:makeFocus(['crystaldeep'],60,NOW)});
 assert.deepEqual(a,b);assert.equal(realmAllowed(b,'frostveil',NOW),false);
 assert.equal(JSON.parse(docs.get('players/u').payload).xp,123);
 await second.write({...b,focus:null});
 assert.equal(a.focus,null);
 first.stop();second.stop();
});
