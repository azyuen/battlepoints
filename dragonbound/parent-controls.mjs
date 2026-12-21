// Parent settings have their own account record, independent of learning progress.
export const PARENT_CONTROLS_KEY='dragonbound.parent-controls.v1';
export const REALM_IDS=['dunewatch','emberfall','frostveil','elderwood','crystaldeep','stormreach','voidlands'];
export const FOCUS_MINUTES=[15,30,60,120,240,480,1440,4320,10080];
const pinValid=p=>typeof p?.salt==='string'&&/^[0-9a-f]{32}$/.test(p.salt)&&typeof p?.hash==='string'&&/^[0-9a-f]{64}$/.test(p.hash);
export function normalizeControls(raw){
 const pin=pinValid(raw?.pin)?{salt:raw.pin.salt,hash:raw.pin.hash}:null;
 const allowed=REALM_IDS.filter(id=>Array.isArray(raw?.focus?.allowed)&&raw.focus.allowed.includes(id));
 const focus=pin&&allowed.length&&allowed.length<REALM_IDS.length&&Number.isSafeInteger(raw?.focus?.expiresAt)?
  {allowed,expiresAt:raw.focus.expiresAt}:null;
 const override=pin&&raw?.override?.parentId===pin.salt&&Number.isSafeInteger(raw.override.expiresAt)?
  {parentId:pin.salt,expiresAt:raw.override.expiresAt}:null;
 return {pin,focus,override};
}
export function activeFocus(controls,now=Date.now()){
 const focus=controls?.focus;
 return focus?.expiresAt>now?focus:null;
}
export function realmAllowed(controls,realm,now=Date.now()){
 const focus=activeFocus(controls,now);
 return !realm||!focus||focus.allowed.includes(realm);
}
export function makeFocus(allowed,minutes,now=Date.now()){
 if(!FOCUS_MINUTES.includes(minutes))throw Error('Choose a valid focus duration.');
 const ids=REALM_IDS.filter(id=>allowed.includes(id));
 if(!ids.length||ids.length===REALM_IDS.length)throw Error('Choose at least one but fewer than seven realms.');
 return {allowed:ids,expiresAt:now+minutes*60000};
}
export function readControlCache(storage){
 try{const item=JSON.parse(storage.getItem(PARENT_CONTROLS_KEY)||'null');return item?{uid:typeof item.uid==='string'?item.uid:null,controls:normalizeControls(item.controls)}:null}catch{return null}
}
export function cacheControls(storage,uid,controls){
 try{storage.setItem(PARENT_CONTROLS_KEY,JSON.stringify({uid,controls:normalizeControls(controls)}))}catch{}
}

// Uses a separate document and a transaction to prevent stale PIN/setting writes.
export function watchAccountControls({Fire,store,uid,legacyPin,onChange,onError}){
 const ref=Fire.doc(store,'parentControls',uid);
 let stopped=false,ready=false,revision=null,initializing=false;
 const receive=snap=>{
  if(stopped)return;
  if(snap.exists()){
   const data=snap.data();
   try{
    if(data.schema!==1||typeof data.payload!=='string'||typeof data.rev!=='string')throw Error('Unsupported parent settings format.');
    const controls=normalizeControls(JSON.parse(data.payload));
    revision=data.rev;ready=!snap.metadata.fromCache&&!snap.metadata.hasPendingWrites;
    onChange(controls,ready);
   }catch(error){ready=false;onError(error)}
  }else if(!snap.metadata.fromCache&&!initializing){
   initializing=true;
   void Fire.runTransaction(store,async tx=>{
    const current=await tx.get(ref);
    if(current.exists())return;
    // Prefer the existing account's PIN, not a stale local progress copy.
    const progress=await tx.get(Fire.doc(store,'players',uid));
    let pin=null;
    if(progress.exists()){try{pin=JSON.parse(progress.data().payload).schoolCombatPin}catch{}}
    const controls=normalizeControls({pin:pinValid(pin)?pin:legacyPin()});
    tx.set(ref,{schema:1,payload:JSON.stringify(controls),rev:crypto.randomUUID(),updatedAt:Fire.serverTimestamp()});
   }).catch(error=>{if(!stopped)onError(error)}).finally(()=>{initializing=false});
  }
 };
 const unsubscribe=Fire.onSnapshot(ref,{includeMetadataChanges:true},receive,error=>{ready=false;if(!stopped)onError(error)});
 return {
  stop(){stopped=true;ready=false;unsubscribe()},
  async write(next){
   if(!ready||stopped)throw Error('Parent settings are not connected. Reconnect before changing them.');
   const expected=revision,rev=crypto.randomUUID(),controls=normalizeControls(next);
   await Fire.runTransaction(store,async tx=>{
    const current=await tx.get(ref);
    if(stopped||!current.exists()||current.data().rev!==expected)throw Error('Parent settings changed on another device. Please try again.');
    tx.set(ref,{schema:1,payload:JSON.stringify(controls),rev,updatedAt:Fire.serverTimestamp()});
   });
   if(!stopped){revision=rev;onChange(controls,true)}
  }
 };
}
