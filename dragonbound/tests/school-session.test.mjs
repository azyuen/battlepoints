import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {KEY,LEGACY_KEY,fresh} from '../state.mjs';
import {clearLocalSession,SHARED_DEVICE_KEYS} from '../school-session.mjs';

function storage(entries){
 const values=new Map(entries);
 return {
  getItem:key=>values.has(key)?values.get(key):null,
  setItem:(key,value)=>values.set(key,String(value)),
  removeItem:key=>values.delete(key),
  entries:()=>[...values.entries()]
 };
}
test('school sign-out clears local player data but keeps artwork download settings',()=>{
 const profile=JSON.stringify(fresh()),local=storage([
  [KEY,profile],[LEGACY_KEY,'older hero'],
  ['dragonbound.bpPotions','{"hp":2}'],
  ['dragonbound.stormreach.demo.v1','{"progress":{}}'],
  ['dragonbound.storage.preference','{"mode":"full"}'],
  ['dragonbound.ui','storybook']
 ]);
 assert.ok(SHARED_DEVICE_KEYS.includes(KEY));
 clearLocalSession(local,profile);
 for(const key of SHARED_DEVICE_KEYS)assert.equal(local.getItem(key),null);
 assert.equal(local.getItem('dragonbound.storage.preference'),'{"mode":"full"}');
 assert.equal(local.getItem('dragonbound.ui'),'storybook');
});
test('school sign-out refuses to erase another tab’s modified save',()=>{
 const local=storage([[KEY,'newer changes'],['dragonbound.bpPotions','saved']]);
 assert.throws(()=>clearLocalSession(local,'outdated'),/another browser tab/);
 assert.equal(local.getItem(KEY),'newer changes');
 assert.equal(local.getItem('dragonbound.bpPotions'),'saved');
});
test('shared-device button is in main header and Google panel has both sign-out choices',()=>{
 const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const cloud=readFileSync(new URL('../firebase-cloud.mjs',import.meta.url),'utf8');
 const app=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
 assert.match(index,/id="school-signout"[^>]+hidden/);
 assert.match(cloud,/data-cloud="logout-clear"/);
 assert.match(cloud,/Sign out \(keep local save\)/);
 assert.match(app,/cloud\.signOut\(\{clearAfter:true\}\)/);
});
test('school logout verifies the cloud payload before Firebase sign-out and local deletion',()=>{
 const source=readFileSync(new URL('../firebase-cloud.mjs',import.meta.url),'utf8');
 const start=source.indexOf('async function signOutUser(');
 const end=source.indexOf('async function connect()',start);
 assert.ok(start>=0&&end>start);
 const method=source.slice(start,end);
 const readIndex=method.indexOf('snapshot.data().payload!==read()');
 const signOutIndex=method.indexOf('await Auth.signOut(auth)');
 const clearIndex=method.indexOf('clearDevice();');
 assert.ok(readIndex>=0&&readIndex<signOutIndex);
 assert.ok(signOutIndex<clearIndex);
 assert.match(method,/conflict !== null/);
 assert.match(method,/pending !== null/);
});
