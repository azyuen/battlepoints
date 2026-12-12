// Preferences are independent of the save and of the release version.
const preference='dragonbound.download';
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const mb=n=>(n/1e6).toFixed(1)+' MB';
const messages={
  network:'Download interrupted. Check your connection and resume.',
  quota:'Storage is full. Free some space, then resume.',
  storage:'Offline storage unavailable. Allow site data or try another browser.',
  code:'Some game files are missing. Reopen online to finish setup.'
};
function ask(action,path){
  return new Promise((resolve,reject)=>{
    const worker=navigator.serviceWorker?.controller;
    if(!worker) return reject('storage');
    const channel=new MessageChannel();
    const timer=setTimeout(()=>{channel.port1.close();reject('network')},60000);
    channel.port1.onmessage=({data})=>{
      clearTimeout(timer);
      channel.port1.close();
      if(data.error) reject(data.error);
      else resolve(data);
    };
    const initial=action==='status' ? performance.getEntriesByType('resource')
      .filter(entry=>entry.initiatorType==='img').map(entry=>entry.name) : [];
    worker.postMessage({action,path,initial},[channel.port2]);
  });
}

export function setup(total,launch){
  let mode='',automatic=true,waiting=false;
  try{
    const saved=JSON.parse(localStorage.getItem(preference));
    if(saved){({mode,automatic,waiting}=saved)}
  }catch{}
  function remember(){
    try{localStorage.setItem(preference,JSON.stringify({mode,automatic,waiting}))}catch{}
  }
  let done=0,codeBytes=0,ready=false,busy=false,issue='',generation=0,started=false;
  const gate=document.querySelector('#download-gate');
  const meter=`<div class="download-meter">
    <progress max="100" aria-label="Artwork downloaded"></progress>
    <div class="amount"></div><div class="download-status" role="status"></div>
    <div class="usage"></div></div>`;
  function paint(){
    const percent=total?Math.floor(done*100/total):0;
    for(const el of document.querySelectorAll('.download-meter')){
      el.querySelector('progress').value=percent;
      el.querySelector('.amount').textContent=percent+'% · '+mb(done)+' of '+mb(total);
      el.querySelector('.download-status').textContent=messages[issue]||
        (ready?'Ready for offline play':busy?'Downloading · Keep the game open':done?'Download paused':'Online play only');
      el.querySelector('.usage').textContent='Estimated storage used · '+mb(done+codeBytes);
    }
    for(const button of document.querySelectorAll('.download-full')){
      button.disabled=busy||ready||!total;
      button.textContent=ready?'Downloaded':busy?'Downloading…':done||issue?'Resume download':'Download full game';
    }
  }
  function start(){
    waiting=false;remember();
    if(started) return;
    started=true;
    gate.remove();
    document.body.classList.remove('choosing');
    if(mode==='quick'){
      // Put the map ahead of scene-specific textures in the request queue.
      const map=new Image();
      map.src='./assets/realm-atlas.webp?v=a6d8e992';
      window.quickStart=true;
    }
    launch();
  }
  async function run(kind){
    const token=++generation;
    busy=true;issue='';paint();
    try{
      if(!total||!navigator.serviceWorker) throw 'storage';
      for(let i=0;!navigator.serviceWorker.controller&&i<200;i++) await sleep(100);
      if(token!==generation) return;
      const status=await ask(kind==='clear'?'clear':'status');
      if(token!==generation) return;
      const files=status.missing;
      codeBytes=status.codeBytes;
      done=total-files.reduce((n,[,size])=>n+size,0);
      ready=!files.length&&status.codeReady;
      if(!status.codeReady) issue='code';
      if(ready&&waiting) start();
      if(kind==='check'||kind==='clear'||!files.length) return;
      paint();
      async function next(){
        while(files.length&&token===generation&&!issue){
          if(document.hidden){await sleep(750);continue}
          const [path,size]=files.shift();
          try{await ask('get',path)}catch(e){
            if(token===generation) issue=messages[e]?e:'storage';
            return;
          }
          if(token!==generation) return;
          done+=size;paint();
          if(kind==='background') await sleep(450);
        }
      }
      await Promise.all(kind==='background'?[next()]:[next(),next()]);
      if(token===generation&&!issue) return run('check');
    }catch(e){
      if(token===generation) issue=messages[e]?e:'storage';
    }finally{
      if(token===generation){busy=false;paint()}
    }
  }
  function full(){
    mode='full';waiting=!started;remember();
    gate.querySelector('.download-meter').hidden=false;
    run('full');
  }
  window.mountGameStorage=el=>{
    el.innerHTML=`<h2>Game Storage &amp; Offline Play</h2>
      <label><input type="checkbox"> Automatically download missing artwork</label>
      ${meter}<div class="actions"><button class="primary download-full"></button>
      <button class="clear-art">Clear downloaded artwork</button></div>
      <p>Keep the game open to finish. Your device may remove downloads if space runs low or you delete the app.</p>`;
    const check=el.querySelector('input');
    check.checked=automatic;
    check.onchange=()=>{
      automatic=check.checked;remember();
      run(automatic?'background':'check');
    };
    el.querySelector('.download-full').onclick=full;
    el.querySelector('.clear-art').onclick=()=>{
      if(!confirm('Remove downloaded artwork and turn off automatic downloads? Your player progress will stay on this device.')) return;
      check.checked=automatic=false;remember();run('clear');
    };
    paint();
    if(!busy) run('check');
  };
  gate.innerHTML=`<div class="panel pad">
    <img src="./dragonbound-icon.png" alt="" width="84" height="84">
    <div class="kicker">The Seven Realms of Chronosia</div>
    <h1>Dragonbound</h1>
    <div class="download-option">
      <small class="kicker">Recommended · About ${mb(total)}</small>
      <button class="primary download-full">Download full game</button>
      <p>Play all seven realms offline, including lessons and BP encounters.</p>
      ${meter}
    </div>
    <button id="quick-start">Quick start</button>
    <p>Play online now. Artwork downloads in the background while the game is open.</p>
  </div>`;
  gate.querySelector('.download-meter').hidden=!waiting;
  gate.querySelector('.download-full').onclick=full;
  gate.querySelector('#quick-start').onclick=()=>{
    mode='quick';start();background();
  };
  function background(){
    if(automatic) setTimeout(()=>{if(automatic&&!busy&&!ready) run('background')},4000);
  }
  addEventListener('online',()=>{if(!busy&&!ready&&(waiting||automatic)) run(waiting?'full':'background')});
  if(waiting) full();
  else if(mode){start();background()}
  else paint();
}
