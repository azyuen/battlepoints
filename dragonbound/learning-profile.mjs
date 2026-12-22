import {log} from './learning.mjs';
import {KEY,fresh,validate} from './state.mjs';
import {createCloudSave} from './firebase-cloud.mjs';
import {clearLocalSession} from './school-session.mjs';
import {SCHOOL_OVERRIDE_KEY} from './school-combat.mjs';
import {credit} from './scholar.mjs';

const root=new URL('../',import.meta.url);
const get=id=>document.getElementById(id);
let raw=localStorage.getItem(KEY);
let player=raw?validate(JSON.parse(raw)):fresh();
let cloud,blocked=false;
function guard(){
 if(localStorage.getItem(KEY)!==raw)throw Error('Progress changed in another tab. Reload first.');
}
function store(){
 guard();
 const next=JSON.stringify(player);
 localStorage.setItem(KEY,next);
 raw=next;
}
function paint(){
 const waiting=[...(player.english?.rewards||[]),...(player.maths?.rewards||[])].filter(r=>r.chest&&!r.opened).length;
 if(get('maths'))get('maths').textContent=player.maths?.run?'Resume your session':'Build skills and solve problems';
 get('balance').textContent=player.name+'  ·  Level '+(1+Math.floor(player.xp/100))+'  ·  '+player.bp+' BP  ·  '+player.xp+' XP'+(waiting?'  ·  '+waiting+' unopened':'');
 if(get('treasure'))get('treasure').textContent=waiting?waiting+' Scholar’s chest'+(waiting===1?'':'s')+' waiting on the Atlas':'Explore the seven realms';
 if(get('practice'))get('practice').textContent=player.english?.s?'Resume your session':'Practise reading, writing and language';
}
export function connect(){
 paint();
 cloud=createCloudSave({
  read:()=>JSON.stringify(player),
  verify:data=>validate(JSON.parse(data)),
  prepareClearDevice:guard,
  clearDevice(){
    clearLocalSession(localStorage,raw);
    sessionStorage.removeItem(SCHOOL_OVERRIDE_KEY);
    location.replace(root);
  },
  apply(data){
    guard();
    player=validate(JSON.parse(data));
    store();
    location.reload();
  },
  onStatusChange(s){
    blocked=s.conflict;
    get('sync').textContent=s.message;
    if(s.conflict)get('account').open=true;
    if(get('links'))document.querySelector('main').inert=s.conflict;
  }
 });
 document.addEventListener('learning-policy',e=>{log(player).settings=e.detail;if(!blocked){store();cloud.changed(raw)}});
 cloud.mount(get('cloud'));
 addEventListener('storage',e=>{if(e.key===KEY||e.key===null)location.reload()});
 addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 document.addEventListener('click',async e=>{
   const a=e.target.closest('a[data-module]');
   if(!a||e.metaKey||e.ctrlKey)return;
   e.preventDefault();
   if(blocked){get('account').open=true;get('account').scrollIntoView();return}
   if(!await cloud.flush()&&!confirm('Your latest changes are saved on this device only. Continue?'))return;
   location.assign(a.href);
 });
 return {
  get data(){return player.english},
  activity:player.activity||[],
  get player(){return player},
  saveMaths(){
   guard();
   if(blocked)throw Error('Resolve the account conflict first.');
   store();cloud.changed(raw);paint();
  },
  save(study,run){
    guard();
    const reward=credit(player,study,run);
    player.english=study;
    store();
    cloud.changed(raw);
    paint();
    return reward;
  }
 };
}
