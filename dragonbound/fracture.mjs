import {campaign} from './lore.mjs';
const chapters=[
 ['The Golden Age','chronosia-united.webp',campaign.goldenAge+' Mathematics powered the magic that sustained their civilisation.'],
 ['The Great Fracture','chronosia-fracture-01.webp','Then a mysterious force emerged. The land trembled, and the magical connections between the realms began to break.'],
 ['The Seven Realms','chronosia-fracture-02.webp','Machines fell silent. Creatures and ancient guardians were corrupted, turning against the people they once protected.'],
 ['The Last Dragonbound','realm-atlas.webp','You are one of the last Dragonbound. Bond with a dragon, decipher mathematical runes, restore machinery and subdue the corrupted. Master the seven Ancient Trials to reunite Chronosia.']
];
let phaserPromise;
function loadPhaser(){
 if(window.Phaser)return Promise.resolve(window.Phaser);
 return phaserPromise??=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=new URL('./vendor/phaser.min.js',import.meta.url).href;s.onload=()=>window.Phaser?resolve(window.Phaser):reject(Error('Phaser unavailable'));s.onerror=reject;document.head.append(s)});
}
export function playFracture(root,onDone){
 let index=0,game=null,timer=null,closed=false,scene=null;
 const duration=12000;
 root.innerHTML='<section style="max-width:860px;margin:auto;background:#101b29;color:#fff4d9;border-radius:12px;overflow:hidden"><div class="fracture-art" style="position:relative;aspect-ratio:3/2;background-size:cover;background-position:center;overflow:hidden"><div class="fracture-canvas" style="position:absolute;inset:0"></div></div><div style="padding:18px;min-height:155px"><div class="fracture-count" style="font-size:12px;color:#e3bc76"></div><h2 class="fracture-title" style="color:#fff4d9;margin:8px 0"></h2><p class="fracture-story" style="line-height:1.55;margin:0"></p></div><div style="display:flex;justify-content:space-between;gap:12px;padding:12px 18px"><button class="fracture-skip">Skip story</button><button class="primary fracture-next">Next →</button></div></section>';
 const art=root.querySelector('.fracture-art'),host=root.querySelector('.fracture-canvas');
 const asset=file=>new URL('./assets/'+file,import.meta.url).href;
 function stop(){closed=true;clearTimeout(timer);game?.destroy(true);game=null;}
 function finish(){if(closed)return;stop();onDone();}
 function show(){
  if(closed)return;clearTimeout(timer);const [title,file,story]=chapters[index];
  art.style.backgroundImage='url("'+asset(file)+'")';
  root.querySelector('.fracture-count').textContent='CHRONOSIA · '+(index+1)+' / '+chapters.length;
  root.querySelector('.fracture-title').textContent=title;
  root.querySelector('.fracture-story').textContent=story;
  root.querySelector('.fracture-next').textContent=index===3?'Continue →':'Next →';
  if(scene)scene.displayChapter(index);
  if(index<3&&!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setTimeout(next,duration);
 }
 function next(){if(index===3)finish();else{index++;show();}}
 root.querySelector('.fracture-skip').onclick=finish;root.querySelector('.fracture-next').onclick=next;
 show();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)loadPhaser().then(P=>{
  if(closed||!root.isConnected)return;
  class FractureScene extends P.Scene{
   preload(){chapters.forEach((c,i)=>this.load.image('chapter'+i,asset(c[1])))}
   create(){scene=this;this.displayChapter(index);}
   displayChapter(i){
    this.tweens.killAll();this.children.removeAll(true);
    if(!this.textures.exists('chapter'+i))return;
    const im=this.add.image(768,512,'chapter'+i').setDisplaySize(1536,1024);
    this.cameras.main.fadeIn(750,12,20,32);
    this.tweens.add({targets:im,scaleX:im.scaleX*1.035,scaleY:im.scaleY*1.035,duration:duration,ease:'Sine.easeInOut'});
    if(i===1||i===2){this.cameras.main.shake(550,0.003);const glow=this.add.rectangle(768,512,1536,1024,0xffbd6a,0.15);this.tweens.add({targets:glow,alpha:0,duration:1100});}
   }
  }
  game=new P.Game({type:P.AUTO,parent:host,width:1536,height:1024,transparent:true,scale:{mode:P.Scale.FIT,autoCenter:P.Scale.CENTER_BOTH},scene:FractureScene,audio:{noAudio:true}});
 }).catch(()=>{});
 return {stop};
}
