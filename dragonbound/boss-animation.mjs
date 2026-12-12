// Reference heights exclude transparent cell padding. The bottom row follows
// the attack order on each sheet, independent of the combat rotation.
export const bosses = {
  frostveil:   {height:435, ms:330, moves:['bolt','slam','wave']},
  stormreach:  {height:384, ms:300, moves:['gale','cyclone','spread']},
  elderwood:   {height:460, ms:360, moves:['slam','log','whip'], flip:true},
  crystaldeep: {height:395, ms:335, moves:['throw','quake','fall'], flip:true},
  dunewatch:   {height:393, ms:280, moves:['bolt','vortex','sunfall'], flip:true},
  emberfall:   {height:425, ms:310, moves:['slam','slag','eruption']},
  voidlands:   {height:405, ms:330, moves:['claw','nova','rift'], flip:true}
};
const sheets = new Map();
const idle = [0,1,2,1];

export function loadBoss(realm) {
  if (!bosses[realm] || typeof Image==='undefined') return;
  if (!sheets.has(realm)) {
    const image = new Image();
    image.src = new URL('./assets/'+realm+'-boss-animation.webp',import.meta.url).href;
    sheets.set(realm,image);
  }
  return sheets.get(realm);
}

// null delegates impact, defeat and damage reactions to the original atlas.
export function combatPose(realm,e,reduced=false) {
  if (e.kind!=='bell' || !(e.hp>0) || e.dormant || e.arrival>0 || e.freeze>0) return null;
  if (e.cast>0) {
    // These two encounters release at 0.3 seconds and clear pending.
    if (realm==='stormreach' || realm==='frostveil') {
      if (!e.pending) return null;
      if (realm==='stormreach') return bosses.stormreach.moves[(e.pattern||0)%3];
    }
    return e.move ?? null;
  }
  return (reduced || e.hit>0 || e.poseTime>0 || e.pulse>0) ? null : 'idle';
}

export function drawBoss(c,realm,pose,t,height,x=0,y=0) {
  const def=bosses[realm];
  if (!def || !pose) return false;
  const sheet=loadBoss(realm);
  if (!sheet?.complete || sheet.naturalWidth!==1920 || sheet.naturalHeight!==1088) return false;
  const resting=pose==='idle';
  const col=resting ? idle[Math.floor(Math.max(0,t)*1000/def.ms)%4] : def.moves.indexOf(pose);
  if (!(col>=0)) return false;
  const s=height/def.height;
  c.save();
  c.translate(x,y);
  if (def.flip) c.scale(-1,1);
  c.imageSmoothingEnabled=true;
  c.imageSmoothingQuality='high';
  c.drawImage(sheet,col*640,resting?0:544,640,544,-320*s,-512*s,640*s,544*s);
  c.restore();
  return true;
}

// Lesson spell time runs from 0 to 6.2. End the cue at the first impact.
export function lessonBoss(c,realm,t,height,spell,move,release,x=0,y=0) {
  if (spell>=release) return false;
  return drawBoss(c,realm,spell>0 ? move : 'idle',t,height,x,y);
}
