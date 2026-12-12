import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bosses,combatPose,drawBoss,lessonBoss} from '../boss-animation.mjs';

const boss={kind:'bell',hp:40,cast:0};
test('all seven sheets have six aligned lossless cells',()=>{
  assert.equal(Object.keys(bosses).length,7);
  for(const realm of Object.keys(bosses)){
    const bytes=readFileSync(new URL('../assets/'+realm+'-boss-animation.webp',import.meta.url));
    assert.equal(bytes.toString('ascii',12,16),'VP8L');
    const dims=bytes.readUInt32LE(21);
    assert.equal((dims&16383)+1,1920);
    assert.equal(((dims>>>14)&16383)+1,1088);
  }
});

test('warnings survive damage and give way to the original release and defeat',()=>{
  for(const [realm,{moves}] of Object.entries(bosses)){
    assert.equal(combatPose(realm,boss),'idle');
    assert.equal(combatPose(realm,boss,true),null);
    for(const [pattern,move] of moves.entries()){
      const e={...boss,move:realm==='stormreach'?'bolt':move,pattern,pending:true,cast:.7,hit:.2};
      assert.equal(combatPose(realm,e,true),move);
      assert.equal(combatPose(realm,{...e,hp:0}),null);
      const pendingModel=['stormreach','frostveil'].includes(realm);
      assert.equal(combatPose(realm,{...e,hit:0,pending:false,cast:pendingModel ? .28 : 0,poseTime:pendingModel ? 0 : .3}),null);
    }
  }
});

test('idle loop, cue columns, lesson timing and image fallback',t=>{
  let img;
  globalThis.Image=class{constructor(){img=this}};
  t.after(()=>delete globalThis.Image);
  const c={save(){},restore(){},translate(){},scale(){},drawImage(_,x,y){this.crop=[x,y]}};
  for(const [realm,{moves,height,ms}] of Object.entries(bosses)){
    assert.equal(drawBoss(c,realm,'idle',0,height),false);
    Object.assign(img,{complete:true,naturalWidth:1920,naturalHeight:1088});
    for(const [i,col] of [0,1,2,1,0].entries()){
      assert.ok(drawBoss(c,realm,'idle',(i+.1)*ms/1000,height));
      assert.deepEqual(c.crop,[640*col,0]);
    }
    for(const [i,move] of moves.entries()){
      assert.ok(lessonBoss(c,realm,1,height,.5,move,1));
      assert.deepEqual(c.crop,[640*i,544]);
      assert.equal(lessonBoss(c,realm,1,height,1,move,1),false);
    }
  }
});
