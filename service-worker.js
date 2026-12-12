// Pages embeds the manifest in the worker so releases switch atomically.
// Direct branch hosting has no build step. Use the matching source manifest.
const release=/* generated */null;
if(!release) importScripts('./offline-source.js?v=f9c8a5279c93c6ec97441fa735c9c02a166709b1');
const {art,shell}=release||self.sourceRelease;
const scope=self.registration.scope;
const build=release?'__BUILD_VERSION__':self.sourceRelease.build;
const prefix='dragonbound-code-'+scope;
const code=prefix+build, artwork='dragonbound-art-'+scope;
const legacy='dragonbound-v2-'+scope+'-';
const entries=Object.keys(art);
const key=path=>scope+path+'?sha256='+art[path][1];

async function verified(response,hash){
  if(!response.ok || response.status===206) return false;
  const bytes=await response.clone().arrayBuffer();
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')===hash;
}
async function download(path,hash){
  const response=await fetch(scope+path+'?v='+hash,{cache:'no-store'});
  if(!await verified(response,hash)) throw Error('network');
  return response;
}
async function pool(items,count,task){
  const queue=items.slice();
  await Promise.all(Array.from({length:count},async()=>{
    while(queue.length) await task(queue.shift());
  }));
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
  if(!Object.keys(shell).length) throw Error('Missing Pages manifest');
  const cache=await caches.open(code);
  await pool(Object.keys(shell),3,async path=>{
    await cache.put(scope+path,await download(path,shell[path][1]));
  });
  await self.skipWaiting();
})()));

async function oldCaches(){
  return (await caches.keys()).filter(name=>name.startsWith(legacy));
}
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await self.clients.claim();
  for(const name of await caches.keys()) if(name.startsWith(prefix)&&name!==code) await caches.delete(name);
  const current=new Set(entries.map(key));
  const cache=await caches.open(artwork);
  for(const req of await cache.keys()) if(!current.has(req.url)) await cache.delete(req);
  // Migrate only byte-identical images from the previous all-in-one cache.
  for(const name of await oldCaches()){
    const old=await caches.open(name);
    await pool(entries,1,async path=>{
      const hit=await old.match(scope+path,{ignoreSearch:true});
      if(!hit) return;
      try{
        if(await verified(hit,art[path][1])) await cache.put(key(path),hit);
      }catch{} // Low storage must not prevent activation.
      await old.delete(scope+path,{ignoreSearch:true});
    });
    await caches.delete(name);
  }
})()));

const pending=new Map(), queue=[];
let running=0;
function pump(){
  while(running<3 && queue.length){
    running++;
    const {path,resolve,reject}=queue.shift();
    load(path).then(resolve,reject).finally(()=>{pending.delete(path);running--;pump()});
  }
}
// Quick start can load images before the first worker takes control.
// Reuse those HTTP cache entries only after verifying their contents.
const initialURLs=new Map();
async function initialImage(path){
  const url=initialURLs.get(path);
  if(!url) return;
  initialURLs.delete(path);
  try{
    const hit=await fetch(url,{cache:'force-cache'});
    if(await verified(hit,art[path][1])) return hit;
  }catch{}
}
async function load(path){
  let cache;
  try{
    cache=await caches.open(artwork);
    const hit=await cache.match(key(path));
    if(hit) return {response:hit};
  }catch{}
  const response=await initialImage(path)||await download(path,art[path][1]);
  try{
    await cache.put(key(path),response.clone());
    return {response};
  }catch(e){
    // An online player can still use the image if persistence fails.
    return {response,error:e.name==='QuotaExceededError'?'quota':'storage'};
  }
}
function image(path){
  if(!pending.has(path)) pending.set(path,new Promise((resolve,reject)=>{
    queue.push({path,resolve,reject});pump();
  }));
  return pending.get(path);
}
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(scope)) return;
  const url=new URL(req.url);
  let path=url.pathname.slice(new URL(scope).pathname.length);
  if(path.endsWith('/')||!path) path+='index.html';
  if(Object.hasOwn(art,path)){
    event.respondWith(image(path).then(({response})=>response.clone()));
  }else if(Object.hasOwn(shell,path)){
    // The embedded BP page has independent query labels. The active
    // release already pins all modules, including those in the iframe.
    if(path.endsWith('version.json')) return;
    event.respondWith(caches.open(code).then(async cache=>await cache.match(scope+path)||fetch(req)));
  }
});

async function command({action,path,initial=[]}){
  for(const url of initial){
    if(!url.startsWith(scope)) continue;
    const name=url.slice(scope.length).split('?')[0];
    if(Object.hasOwn(art,name)) initialURLs.set(name,url);
  }
  if(action==='clear'){
    await Promise.allSettled([...pending.values()]);
    await caches.delete(artwork);
  }
  if(action==='get' && Object.hasOwn(art,path)){
    try{return {error:(await image(path)).error}}catch{return {error:'network'}}
  }
  const cache=await caches.open(artwork);
  const keys=new Set((await cache.keys()).map(req=>req.url));
  const app=await caches.open(code);
  const files=new Set((await app.keys()).map(req=>req.url));
  return {missing:entries.filter(p=>!keys.has(key(p))).map(p=>[p,art[p][0]]),
    codeReady:Object.keys(shell).every(p=>files.has(scope+p)),
    codeBytes:Object.entries(shell).reduce((n,[p,[size]])=>n+(files.has(scope+p)?size:0),0)};
}
self.addEventListener('message',event=>{
  if(event.data==='activate-update') return event.waitUntil(self.skipWaiting());
  const port=event.ports[0];
  if(port) event.waitUntil(command(event.data).catch(()=>({error:'storage'})).then(result=>port.postMessage(result)));
});
