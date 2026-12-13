import test from 'node:test';
import assert from 'node:assert/strict';
import {costumeNames,staffNames} from '../catalogue.mjs';

test('BP party draws relative to the stance, including turns and casts', async t=>{
  // Use the real renderer with a single opaque staff-tip sample at (90, 44).
  const tip=new Uint8ClampedArray(200*280*4);
  tip[(44*200+90)*4+3]=255;
  globalThis.Image=class extends EventTarget {
    complete=true;
    set src(url){
      this.name=String(url).split('/').pop();
      const wizard=this.name.startsWith('wizard-walk');
      this.naturalWidth=wizard?1536:1000;
      this.naturalHeight=wizard?1280:this.name.startsWith('staff-')?1400:200;
    }
  };
  globalThis.document={createElement:()=>({getContext:()=>({drawImage(){},getImageData:()=>({data:tip})})})};
  t.after(()=>{delete globalThis.Image;delete globalThis.document});
  const {walkingAction,walkingCastTip,motion}=await import('../effects.mjs');
  motion(true);
  const state={x:112,floorY:240,usePartyScale:true,face:1,jump:30,airborne:false,
    visuals:{wizard:1.2,boots:3},moving:true,walkDistance:0};
  const loadout={staff:0,book:-1,costume:0,gender:0,element:2,growth:3};
  const calls=[];
  const c={
    save(){},restore(){},scale(x){if(x===1.35||x===-1.35)this.face=Math.sign(x)},translate(){},rotate(){},fillRect(){},
    createRadialGradient:()=>({addColorStop(){}}),
    drawImage:(image,...args)=>calls.push([image.name,...args])
  };
  function render(){
    calls.length=0;
    walkingAction(c,loadout,0,null,state);
    return calls.find(([name])=>name.startsWith('wizard-walk'));
  }
  for(const costume of costumeNames.keys())for(const gender of [0,1])for(const face of [1,-1]){
    Object.assign(loadout,{costume,gender});
    Object.assign(state,{face,airborne:false});
    for(const [step,col] of [0,1,2,1].entries()){
      state.walkDistance=step*23;
      const [name,x,y,w,h,left,top]=render();
      assert.equal(c.face,face);
      assert.equal(name,'wizard-walk-atlas-'+(1+Math.floor(costume/5))+'.webp');
      assert.deepEqual([x,y,w,h],[(gender*3+col)*256,costume%5*256,256,256]);
      assert.ok(-left*2.56>128&&-left*2.56<=165,'stance excludes cape padding');
      assert.ok(-top*2.56>=223&&-top*2.56<=230,'boots touch the floor');
    }
    state.airborne=true;
    assert.equal(render()[1],(gender*3+2)*256);
  }
  for(const growth of [3,4,5]){
    loadout.growth=growth;
    Object.assign(state,{dragonLife:2,dragonScreen:state.x});
    render();
    assert.equal(calls[0][0]==='terra-atlas.png',growth>=4);
  }
  state.dragonLife=0;
  state.attack='staff';
  state.attackTime=.12;
  let grip;
  c.rotate=angle=>{if(angle===Math.PI/6)grip=c.last};
  c.translate=(x,y)=>{c.last={x,y}};
  for(const staff of staffNames.keys()){
    loadout.staff=staff;
    render();
    const {x,y}=walkingCastTip(staff,state.visuals);
    const reach=(194-44)*.34*.98;
    assert.ok(Math.abs(x-(grip.x+reach/2)*1.08*1.2)<1e-6);
    assert.ok(Math.abs(y-(3+(grip.y-reach*Math.cos(Math.PI/6))*1.22*1.2))<1e-6);
  }
});
