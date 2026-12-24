// Battle controls deliberately use native touch events on touch-capable browsers.
// WebKit can cancel or omit pointer events inside a resized/fullscreen iframe.
function nativeTouch(button) {
  const win=button.ownerDocument.defaultView;
  return 'ontouchstart' in win || (/iPhone|iPad|iPod/i.test(win.navigator.userAgent) ||
    win.navigator.maxTouchPoints>1) && typeof win.TouchEvent==='function';
}
function consume(event) {
  if(event.cancelable)event.preventDefault();
}
const touchOptions={passive:false};

// Immediate actions must fire once per press, including a second finger while
// the player is holding a movement button. Keyboard/AT clicks still work.
export function bindGameTap(button, action) {
  const touch=nativeTouch(button);
  button.addEventListener('touchstart',event=>{
    if(!touch||button.disabled)return;
    consume(event);
    action();
  },touchOptions);
  button.addEventListener('pointerdown',event=>{
    if(button.disabled||event.button!==0||touch&&event.pointerType==='touch')return;
    consume(event);
    action();
  });
  button.addEventListener('click',event=>{
    if(!button.disabled&&event.detail===0)action();
  });
}

// Hold movement until the final finger/pointer is released. Document-level
// release listeners also cover a thumb sliding off a button and failed capture.
export function bindGameHold(button, onChange, allowed=()=>true) {
  const touch=nativeTouch(button), win=button.ownerDocument.defaultView;
  const contacts=new Set();
  const change=(id,down)=>{
    const wasHeld=contacts.size>0;
    if(down){if(!allowed())return;contacts.add(id);}
    else contacts.delete(id);
    if(wasHeld!==(contacts.size>0))onChange(contacts.size>0);
  };
  const reset=()=>{if(contacts.size){contacts.clear();onChange(false);}};
  button.addEventListener('touchstart',event=>{
    if(!touch)return;
    consume(event);
    for(const finger of event.changedTouches)change('t'+finger.identifier,true);
  },touchOptions);
  const releaseTouch=event=>{
    if(!touch)return;
    for(const finger of event.changedTouches)change('t'+finger.identifier,false);
  };
  for(const type of ['touchend','touchcancel'])win.addEventListener(type,releaseTouch,true);
  button.addEventListener('pointerdown',event=>{
    if(event.button!==0||touch&&event.pointerType==='touch')return;
    consume(event);
    change('p'+event.pointerId,true);
    // Capture is best-effort, not a prerequisite for movement.
    try{button.setPointerCapture(event.pointerId)}catch{}
  });
  const releasePointer=event=>change('p'+event.pointerId,false);
  for(const type of ['pointerup','pointercancel'])win.addEventListener(type,releasePointer,true);
  button.addEventListener('lostpointercapture',releasePointer);
  win.addEventListener('blur',reset);
  win.addEventListener('pagehide',reset);
  return reset;
}

// Menu actions use release rather than press so dragging away cancels the tap.
// Consuming the native touch prevents an extra compatibility click.
export function bindMenuTap(button, action) {
  const touch=nativeTouch(button);
  let finger=null,lastTouchEnd=-Infinity;
  button.addEventListener('touchstart',event=>{
    if(!touch||button.disabled)return;
    consume(event);
    if(finger===null)finger=event.changedTouches[0]?.identifier??null;
  },touchOptions);
  button.addEventListener('touchcancel',event=>{
    if(Array.from(event.changedTouches).some(t=>t.identifier===finger))finger=null;
  });
  button.addEventListener('touchend',event=>{
    if(!touch||finger===null)return;
    const released=Array.from(event.changedTouches).find(t=>t.identifier===finger);
    if(!released)return;
    finger=null;
    consume(event);
    lastTouchEnd=performance.now();
    const rect=button.getBoundingClientRect();
    if(!button.disabled&&released.clientX>=rect.left&&released.clientX<=rect.right&&
       released.clientY>=rect.top&&released.clientY<=rect.bottom)action(event);
  },touchOptions);
  button.addEventListener('click',event=>{
    if(event.detail!==0&&performance.now()-lastTouchEnd<500)return;
    if(!button.disabled)action(event);
  });
}
