import test from 'node:test';
import assert from 'node:assert/strict';
import {bindGameHold,bindGameTap,bindMenuTap} from '../bp-input.mjs';

function fixture(touch=true){
 const win=new EventTarget();
 win.navigator={userAgent:touch?'iPhone':'Desktop',maxTouchPoints:touch?5:0};
 if(touch)win.ontouchstart=null;
 const button=new EventTarget();
 button.ownerDocument={defaultView:win};
 button.disabled=false;
 button.setPointerCapture=()=>{throw Error('No active capture')};
 button.getBoundingClientRect=()=>({left:0,right:50,top:0,bottom:50});
 return {win,button};
}
function emit(target,type,props={}){
 const event=Object.assign(new Event(type,{cancelable:true}),props);
 target.dispatchEvent(event);
 return event;
}
const finger=(identifier,clientX=10,clientY=10)=>({identifier,clientX,clientY});
const pointer=(pointerId,pointerType='touch')=>({pointerId,pointerType,button:0});

test('iOS touch fires an action once even with pointer and compatibility click events',()=>{
 const {button}=fixture();let calls=0;
 bindGameTap(button,()=>calls++);
 emit(button,'pointerdown',pointer(1));
 assert.equal(calls,0);
 assert.ok(emit(button,'touchstart',{changedTouches:[finger(1)]}).defaultPrevented);
 emit(button,'click',{detail:1});
 assert.equal(calls,1);
 emit(button,'touchstart',{changedTouches:[finger(2)]});
 emit(button,'click',{detail:0}); // keyboard or assistive technology
 assert.equal(calls,3);
 button.disabled=true;
 emit(button,'touchstart',{changedTouches:[finger(3)]});
 assert.equal(calls,3);
});

test('multi-touch movement holds until the last finger releases; cancel/reset clears it',()=>{
 const {win,button}=fixture();const changes=[];
 const reset=bindGameHold(button,value=>changes.push(value));
 emit(button,'pointerdown',pointer(1));
 emit(button,'touchstart',{changedTouches:[finger(1)]});
 emit(button,'touchstart',{changedTouches:[finger(2)]});
 emit(win,'touchend',{changedTouches:[finger(1)]});
 assert.deepEqual(changes,[true]);
 emit(win,'touchcancel',{changedTouches:[finger(2)]});
 assert.deepEqual(changes,[true,false]);
 emit(button,'touchstart',{changedTouches:[finger(3)]});
 reset();
 emit(win,'touchend',{changedTouches:[finger(3)]});
 assert.deepEqual(changes,[true,false,true,false]);
});

test('movement is independent of a concurrent attack and blocked while paused',()=>{
 const {win,button}=fixture();const {button:attack}=fixture();let allowed=true,moving=false,hits=0;
 bindGameHold(button,value=>moving=value,()=>allowed);
 bindGameTap(attack,()=>hits++);
 emit(button,'touchstart',{changedTouches:[finger(1)]});
 emit(attack,'touchstart',{changedTouches:[finger(2)]});
 assert.equal(moving,true);assert.equal(hits,1);
 emit(win,'touchend',{changedTouches:[finger(1)]});
 allowed=false;
 emit(button,'touchstart',{changedTouches:[finger(3)]});
 assert.equal(moving,false);
});

test('mouse and pen work even if pointer capture throws; blur clears the held key',()=>{
 const {win,button}=fixture(false);const changes=[];
 bindGameHold(button,value=>changes.push(value));
 emit(button,'pointerdown',pointer(1,'mouse'));
 emit(win,'pointerup',pointer(1,'mouse'));
 emit(button,'pointerdown',pointer(2,'pen'));
 emit(win,'blur');
 assert.deepEqual(changes,[true,false,true,false]);
});

test('menu touch fires once on release inside, but not after a drag or cancellation',()=>{
 const {button}=fixture();let calls=0;
 bindMenuTap(button,()=>calls++);
 emit(button,'touchstart',{changedTouches:[finger(1)]});
 assert.equal(calls,0);
 emit(button,'touchend',{changedTouches:[finger(1)]});
 emit(button,'click',{detail:1});
 assert.equal(calls,1);
 emit(button,'touchstart',{changedTouches:[finger(2)]});
 emit(button,'touchend',{changedTouches:[finger(2,60,60)]});
 emit(button,'touchstart',{changedTouches:[finger(3)]});
 emit(button,'touchcancel',{changedTouches:[finger(3)]});
 emit(button,'touchend',{changedTouches:[finger(3)]});
 assert.equal(calls,1);
 emit(button,'click',{detail:0});
 assert.equal(calls,2);
});
