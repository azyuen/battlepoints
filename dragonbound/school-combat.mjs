// Local, lightweight school-hours safeguard for Dragonbound combat.
// Uses the device clock, interpreted in Australia/Melbourne irrespective of device timezone.
export const SCHOOL_TIME_ZONE='Australia/Melbourne';
export const SCHOOL_START=9*60;
export const SCHOOL_END=15*60+30;
export const PARENT_COMBAT_MINUTES=30;
export const SCHOOL_OVERRIDE_KEY='dragonbound.school-combat-override.v1';
const pinPattern=/^[0-9]{4,8}$/;
export function melbourneSchoolHours(now=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-AU',{
  timeZone:SCHOOL_TIME_ZONE,weekday:'short',hour:'2-digit',minute:'2-digit',
  hourCycle:'h23'
 }).formatToParts(now).map(p=>[p.type,p.value]));
 const day=parts.weekday,minutes=Number(parts.hour)*60+Number(parts.minute);
 return ['Mon','Tue','Wed','Thu','Fri'].includes(day)&&
  minutes>=SCHOOL_START&&minutes<SCHOOL_END;
}
export function schoolCombatStatus(now=new Date(),override=null,parentPin=null){
 const schoolHours=melbourneSchoolHours(now);
 const unlocked=!!parentPin?.salt&&typeof parentPin?.hash==='string'&&
  override?.parentId===parentPin.salt&&
  Number.isFinite(override?.expiresAt)&&override.expiresAt>now.getTime()&&
  override.expiresAt<=now.getTime()+PARENT_COMBAT_MINUTES*60000;
 return {schoolHours,unlocked,blocked:schoolHours&&!unlocked};
}
export const validParentPin=pin=>pinPattern.test(String(pin||''));
const bytesToHex=array=>Array.from(array,b=>b.toString(16).padStart(2,'0')).join('');
async function digest(salt,pin){
 if(!globalThis.crypto?.subtle)throw Error('A secure browser connection is required for the parent PIN.');
 return bytesToHex(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',
  new TextEncoder().encode(salt+':'+pin))));
}
export async function createParentPin(pin){
 if(!validParentPin(pin))throw Error('Choose a 4–8 digit parent PIN.');
 if(!globalThis.crypto?.getRandomValues)throw Error('A secure browser connection is required for the parent PIN.');
 const salt=bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
 return {salt,hash:await digest(salt,pin)};
}
export async function verifyParentPin(saved,pin){
 if(!saved?.salt||typeof saved.hash!=='string'||!validParentPin(pin))return false;
 return (await digest(saved.salt,pin))===saved.hash;
}
export const newCombatOverride=(parentPin,now=new Date())=>({
 parentId:parentPin.salt,expiresAt:now.getTime()+PARENT_COMBAT_MINUTES*60000
});
