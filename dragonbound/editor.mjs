import * as components from './studio-parts.mjs'
const {parts,decks,paths}=components
// All edits use world units measured from the top-left of the artwork.
const $=id=>document.getElementById(id), canvas=$('scene'),ctx=canvas.getContext('2d'),frame=$('engine')
const realms=['Frostveil','Stormreach','Elderwood','Crystaldeep','Dunewatch','Emberfall','Voidlands']
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),round=Math.round,copy=v=>JSON.parse(JSON.stringify(v))
const realm=$('realm'),stage=$('stage')
for(const r of realms)realm.add(new Option(r,r.toLowerCase()))
realm.value='emberfall'
for(let i=0;i<4;i++)stage.add(new Option('Stage '+(i+1),i))
const layers={Wizard:true,Enemies:true,Platforms:true,Mechanisms:true,Labels:true,Hitboxes:false,Grid:false}
for(const key in layers){
 const el=document.createElement('label'),cb=document.createElement('input')
 cb.type='checkbox';cb.checked=layers[key];cb.onchange=()=>{layers[key]=cb.checked;draw()}
 el.append(cb,key);$('layers').append(el)
}
let api,layout,selected,tool='pick',zoom=1,left=0,top=0,drag,space=false,timer,session=0,testing=false,dirty=false
let past=[],future=[]
const key=()=>'dragonbound.bp.layout.1.'+realm.value+'.'+stage.value
const all=()=>[layout.start,...layout.enemies,...layout.devices,...layout.platforms]
const find=id=>all().find(a=>a.id===id)
const label=a=>a.type?api.icons[a.type].name:a.name||a.skin||a.device||(a.fixed?'Floor':a.w?(a.lift?'Lift':'Platform'):'Player start')
const color=a=>a.id==='B'?'#e7b2ff':a.type?'#ff9286':a.w?((a.dx||a.dy)?'#ffda69':'#69edff'):a.name?'#ffd568':'#89ffbe'
const point=a=>[a.x,a.type?find(a.p).y:a.y]
function say(msg,time=2600){
 clearTimeout(timer);$('notice').textContent=msg
 if(time)timer=setTimeout(()=>$('notice').textContent='',time)
}
function save(){
 try{localStorage.setItem(key(),JSON.stringify(layout));$('save').textContent='✓ Saved locally';dirty=false}
 catch{$('save').textContent='Unsaved';dirty=true;say('Browser storage unavailable. Export to keep this stage.',0)}
}
function commit(before){
 if(JSON.stringify(before)===JSON.stringify(layout))return
 past.push(before);if(past.length>100)past.shift();future=[];save();refresh()
}
function history(from,to){
 if(!api||!from.length)return
 to.push(layout);layout=from.pop();save();refresh()
}
function valid(d){
 if(!d||!Array.isArray(d.enemies)||!Array.isArray(d.devices)||!Array.isArray(d.platforms)||!d.start)return false
 const xs=[d.start,...d.enemies,...d.devices,...d.platforms]
 const num=v=>Number.isFinite(v)&&Math.abs(v)<10000
 return xs.length<3000&&xs.every(a=>a&&num(a.x)&&typeof a.id==='string')&&new Set(xs.map(a=>a.id)).size===xs.length&&
 d.start.id==='S'&&num(d.start.y)&&d.platforms[0]?.id==='P0'&&
 d.platforms.every(a=>/^P\d+$/.test(a.id)&&[a.w,a.y,a.dx,a.dy].every(num)&&a.w>0&&num(a.contact??0))&&
 d.enemies.every(a=>num(a.footX??0)&&num(a.footY??0)&&/^(E\d+|B)$/.test(a.id)&&Object.hasOwn(api.icons,a.type)&&api.icons[a.type].boss===(a.id==='B')&&d.platforms.some(p=>p.id===a.p))&&
 d.enemies.some(a=>a.id==='B')===api.data.enemies.some(a=>a.id==='B')&&
 d.platforms.every(a=>(!a.skin||Object.hasOwn(decks,a.skin))&&(!a.path||paths.includes(a.path))&&num(a.period??4)&&(a.period??4)>=1)&&
 d.devices.length>=api.data.devices.length&&d.devices.every((a,i)=>num(a.y)&&(i<api.data.devices.length?
 a.id===api.data.devices[i].id&&!a.custom:a.custom&&/^M\d+$/.test(a.id)&&Object.hasOwn(parts,a.name)&&Object.hasOwn(parts[a.name],a.skin)&&num(a.power)&&a.power>=300&&a.power<=800))
}
async function open(keep=false){
 const id=++session,old=layout
 selected=drag=null;api=null;space=false;testing=false
 $('testing').classList.remove('show')
 $('play').disabled=true;document.querySelector('main').inert=true
 $('save').textContent='';say('Loading stage…',0)
 const n=Number(stage.value)
 for(const o of stage.options)o.textContent='Stage '+(+o.value+1)
 try{
  await new Promise((ok,fail)=>{
   const timeout=setTimeout(()=>fail(Error('Stage timed out')),25000)
   frame.onload=()=>{clearTimeout(timeout);ok()}
   frame.src='../phaser-demo/walking.html?studio&'+realm.value+'&stage='+n
  })
  if(id!==session)return
  const model=await frame.contentWindow.openStage(n,components)
  await Promise.all(Object.values(model.icons).map(async icon=>{
   icon.img=new Image();icon.img.src=icon.url;await icon.img.decode()
  }))
  if(id!==session)return
  api=model;layout=copy(api.data);palette()
  if(keep){layout=old;$('save').textContent=dirty?'Unsaved':'✓ Local preview'}
  else{
   past=[];future=[]
   try{const saved=JSON.parse(localStorage.getItem(key()));if(valid(saved)){layout=saved;$('save').textContent='✓ Local draft'}}catch{}
  }
  stage.selectedOptions[0].textContent=(n+1)+' · '+api.title
  $('palette').replaceChildren()
  for(const [k,icon] of Object.entries(api.icons)){
   if(icon.boss)continue
   const b=document.createElement('button')
   b.append(icon.img,icon.name);b.draggable=true;b.dataset.item=k
   $('palette').append(b);bindItem(b,k)
  }
  $('waves').textContent=api.queue.length?api.queue.length+' additional roaming enemies spawn as you advance. Their positions are dynamic.':''
  $('play').disabled=false;document.querySelector('main').inert=false
  say('');setTool('pick');if(!keep)fit();refresh()
 }catch(e){if(id===session){console.error(e);say('Could not open stage. Try reloading this page. '+e.message,0)}}
}
function fit(){
 if(!api)return
 zoom=Math.min((canvas.clientWidth-44)/api.width,(canvas.clientHeight-44)/api.height)
 left=(canvas.clientWidth-api.width*zoom)/2;top=(canvas.clientHeight-api.height*zoom)/2;draw()
}
function scale(k,x=canvas.clientWidth/2,y=canvas.clientHeight/2){
 const next=clamp(zoom*k,.1,5)
 left=x-(x-left)*next/zoom;top=y-(y-top)*next/zoom;zoom=next;draw()
}
import {elements,costumeNames} from './catalogue.mjs'
const styleKey='dragonbound.editor.visuals.1'
const defaults={enemy:1,boss:1,object:1,wizard:1,dragon:1,boots:0,paws:0}
const defaultParty={gender:0,costume:0,element:2,growth:3}
let visuals={...defaults},party={...defaultParty}
function readStyle(v){
 if(v && v.object===undefined)v={...v,object:1}
 if(!v||!Object.entries(defaults).every(([k,d])=>Number.isFinite(v[k])&&(d?v[k]>=.5&&v[k]<=1.6:Math.abs(v[k])<=30)))throw Error('Invalid sprite settings')
 return Object.fromEntries(Object.keys(defaults).map(k=>[k,v[k]]))
}
try{
 const saved=JSON.parse(localStorage.getItem(styleKey))
 visuals=readStyle(saved.visuals)
 for(const [k,n] of Object.entries({gender:2,costume:20,element:11,growth:6})){
  const v=saved.party[k]
  if(Number.isInteger(v)&&v>=(k==='growth'?1:0)&&v<n)party[k]=v
 }
}catch{}
function saveStyle(){
 try{localStorage.setItem(styleKey,JSON.stringify({visuals,party}));say('Sprite settings saved for all stages.')}
 catch{say('Storage unavailable. Export to keep these settings.')}
 draw()
}
function factor(a){return a.id==='B'?visuals.boss:visuals.enemy}
function spriteBox(a){
 const i=api.icons[a.type],s=factor(a)
 return {x:a.x+(i.left-(a.footX||0))*s,y:find(a.p).y+i.pivot+(i.top-i.pivot-(a.footY||0))*s,w:i.w*s,h:i.h*s}
}
const dialog=$('sizes')
let working,look
for(const [k,title] of Object.entries({enemy:'Enemies',boss:'Bosses',wizard:'Wizard',boots:'Boot offset',dragon:'Dragons',paws:'Dragon offset',object:'Objects'})){
 const row=document.createElement('label'),slider=document.createElement('input'),value=document.createElement('output')
 slider.type='range';slider.id='size-'+k;slider.min=defaults[k]?50:-30;slider.max=defaults[k]?160:30
 slider.oninput=()=>{working[k]=Number(slider.value)/(defaults[k]?100:1);preview()}
 row.append(title,slider,value);$('sliders').append(row)
}
for(const [k,items] of Object.entries({gender:['Male','Female'],costume:costumeNames,element:elements.map(e=>e[0]),growth:['Stage 1','Stage 2','Stage 3','Stage 4','Stage 5']})){
 items.forEach((name,n)=>$(k).add(new Option(name,k==='growth'?n+1:n)))
 $(k).onchange=()=>{look[k]=+$(k).value;preview()}
}
function preview(){
 for(const k in working){
  const el=$('size-'+k),v=round(working[k]*(defaults[k]?100:1))
  el.value=v;el.nextElementSibling.value=v+(defaults[k]?'%':' px')
 }
 const c=$('sample').getContext('2d'),i=api.icons[$('sampleEnemy').value],s=i.boss?working.boss:working.enemy
 const scale=Math.min(1.5,260/(i.w*s),254/(-i.top*s),252/(working.dragon*[60,82,112,158,190][look.growth-1]+30))
 c.resetTransform();c.clearRect(0,0,1020,320)
 c.save();c.translate(0,268);c.scale(scale,scale)
 api.previewParty(c,working,120/scale,0,380/scale,+$('step').value,look)
 c.drawImage(i.img,660/scale+i.left*s,i.pivot+(i.top-i.pivot)*s,i.w*s,i.h*s)
 const name=$('sampleObject').value
 components.drawPart(c,parts[name][$('style').value]||parts[name].Forge,914/scale,0,components.objectWidth(name)*working.object)
 c.restore()
 c.fillStyle='#78ebcb';c.fillRect(0,268,1020,1.5)
 c.font='bold 14px sans-serif';c.textAlign='center'
 for(const [x,caption] of [[120,'Wizard'],[380,'Dragon'],[660,i.name],[914,name]])c.fillText(caption,x,310)
}
for(const key in parts)$('sampleObject').add(new Option(key,key))
$('sampleObject').value='Portal'
$('sampleObject').onchange=$('sampleEnemy').onchange=$('step').onchange=preview
$('resize').onclick=()=>{
 if(!api)return
 working={...visuals};look={...party}
 for(const k in look)$(k).value=look[k]
 $('sampleEnemy').replaceChildren()
 for(const [k,i] of Object.entries(api.icons))$('sampleEnemy').add(new Option(i.name,k))
 if(find(selected)?.type)$('sampleEnemy').value=find(selected).type
 dialog.showModal();preview()
}
$('defaultSizes').onclick=()=>{working={...defaults};preview()}
$('applySizes').onclick=()=>{visuals=working;party=look;dialog.close();saveStyle()}

function draw(){
 if(!api||testing)return
 const c=ctx,dpr=Math.min(2,devicePixelRatio),w=canvas.clientWidth,h=canvas.clientHeight
 if(canvas.width!==round(w*dpr)||canvas.height!==round(h*dpr)){canvas.width=round(w*dpr);canvas.height=round(h*dpr)}
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h)
 c.save();c.translate(left,top);c.scale(zoom,zoom);c.beginPath();c.rect(0,0,api.width,api.height);c.clip()
 api.paint(c,layout,visuals)
 if(layers.Wizard)api.previewParty(c,visuals,layout.start.x,layout.start.y,null,1,party)
 if(layers.Grid){
  c.fillStyle='#ffffff44'
  for(let x=0;x<api.width;x+=25)c.fillRect(x,0,1/zoom,api.height)
  for(let y=0;y<api.height;y+=25)c.fillRect(0,y,api.width,1/zoom)
 }
 if(layers.Enemies)for(const a of layout.enemies){
  const i=api.icons[a.type],{x,y,w,h}=spriteBox(a)
  c.drawImage(i.img,x,y,w,h)
  if(layers.Hitboxes){
   const bx=a.x-i.reach,by=find(a.p).y-i.hover-i.body
   c.fillStyle='#ff515c44';c.strokeStyle='#ff99a3';c.lineWidth=1.6/zoom
   c.fillRect(bx,by,2*i.reach,i.body);c.strokeRect(bx,by,2*i.reach,i.body)
  }
  if(a.id===selected){
   c.strokeStyle=a.id===selected?'white':color(a);c.lineWidth=2/zoom;c.strokeRect(x,y,w,h)
  }
 }
 c.restore()
 function line(x,y,u,v,col,dash=false){
  c.setLineDash(dash?[5,4]:[])
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v)
  c.strokeStyle='#08101edd';c.lineWidth=4;c.stroke();c.strokeStyle=col;c.lineWidth=2;c.stroke();c.setLineDash([])
 }
 function dot(x,y,col,size=4){
  c.fillStyle=col;c.strokeStyle='#071827';c.lineWidth=1.6;c.beginPath();c.arc(x,y,size,0,7);c.fill();c.stroke()
 }
 function mark(a){
  const [px,py]=point(a),x=left+px*zoom,y=top+py*zoom,sel=selected===a.id,col=sel?'white':color(a)
  if(a.w){
   const r=a.w*zoom/2
   if(a.dx||a.dy){
    const u=x+a.dx*zoom,v=y+a.dy*zoom
    line(x,y,u,v,col,true);line(u-r,v,u+r,v,col,true);dot(u,v,col,6)
   }
   line(x-r,y,x+r,y,col);dot(x-r,y,col,sel?6:3);dot(x+r,y,col,sel?6:3)
  }
  const offset=a.w?13:a.name?-32:-14
  if(sel||layers.Labels){
   const text=a.id+(a.name?' '+a.name:'')
   c.font='bold 11px sans-serif';c.textAlign='center';c.textBaseline='middle'
   const width=c.measureText(text).width+10
   line(x,y,x,y+offset,col)
   c.fillStyle=col;c.strokeStyle='#101827';c.lineWidth=1.5
   c.beginPath();c.roundRect(x-width/2,y+offset-9,width,18,4);c.fill();c.stroke()
   c.fillStyle='#081628';c.fillText(text,x,y+offset)
  }
  dot(x,y,col,sel?6:3.5)
 }
 if(layers.Platforms)layout.platforms.forEach(mark)
 if(layers.Mechanisms){
  for(const a of [...layout.platforms,...layout.devices]){
   const b=find(a.trigger||a.target)
   if(b&&(a.id===selected||b.id===selected))line(left+a.x*zoom,top+a.y*zoom,left+b.x*zoom,top+b.y*zoom,'#ffdf77',true)
  }
  layout.devices.forEach(mark)
 }
 if(layers.Enemies)layout.enemies.forEach(mark)
 mark(layout.start)
 $('scale').textContent=round(zoom*100)+'%'
}
function setTool(v){
 tool=v
 for(const b of document.querySelectorAll('[data-item],#pick,#pan'))b.classList.toggle('active',(b.dataset.item||b.id)===v)
 canvas.style.cursor=v==='pick'?'default':v==='pan'?'grab':'crosshair'
 $('hint').textContent=v==='pick'?'Scroll to zoom  ·  Space + drag to pan':v==='pan'?'Drag to pan':'Click to place  ·  Esc to finish'
}
function bindItem(b,k){
 b.dataset.item=k;b.onclick=()=>setTool(tool===k?'pick':k)
 b.ondragstart=e=>{e.dataTransfer.setData('text/plain',k);e.dataTransfer.effectAllowed='copy'}
}
function select(id,center=false){
 if(selected!==id)$('inspector').parentElement.scrollTop=0
 selected=id;setTool('pick')
 if(center&&find(id)){
  const [x,y]=point(find(id));zoom=Math.max(.8,zoom);left=canvas.clientWidth/2-x*zoom;top=canvas.clientHeight/2-y*zoom
 }
 refresh()
}
// Separating the contact point from the bitmap lets designers adjust one
// without moving the world spawn, hitbox or texture with the pointer.
function setContact(a,value){
 const origin=a.y-(a.contact||0)
 a.contact=clamp(round(value),Math.max(-80,10-origin),Math.min(80,api.floor-origin))
 a.y=origin+a.contact
}
function setFoot(a,x,y){
 a.footX=clamp(round(x),-160,160)
 a.footY=clamp(round(y),-200,100)
}
function anchorPanel(a,box,field,note){
 const icon=a.type?api.icons[a.type]:null
 const preview=document.createElement('canvas')
 preview.id='contact';preview.width=420;preview.height=300
 preview.title=icon?'Click the sprite where the feet should touch':'Drag the walkable line on the platform'
 const c=preview.getContext('2d'),z=icon?Math.min(350/icon.w,200/icon.h):Math.min(4,360/a.w)
 const mid=210,base=icon?240-(icon.h+icon.top+icon.hover)*z:110
 const origin=a.y-(a.contact||0)
 function renderPin(){
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,420,300)
  c.save()
  if(icon)c.drawImage(icon.img,mid+icon.left*z,base+(icon.top+icon.hover)*z,icon.w*z,icon.h*z)
  else{
   c.translate(mid,base);c.scale(z,z);c.translate(-a.x,-origin)
   api.paint(c,layout,visuals)
  }
  c.restore()
  const x=mid+(a.footX||0)*z,y=base+(icon?a.footY||0:a.contact||0)*z
  c.strokeStyle='#0a1322';c.lineWidth=7;c.beginPath();c.moveTo(0,y);c.lineTo(420,y);c.stroke()
  c.lineWidth=3;c.strokeStyle='#78ffde';c.stroke()
  c.beginPath();c.arc(x,y,10,0,2*Math.PI);c.fillStyle='#0a1322';c.fill();c.stroke()
  c.fillStyle='#78ffde';c.fillRect(x-3,y-3,6,6)
 }
 box.append(preview);renderPin()
 if(icon){
  note('Click or drag the dot to the feet. Flying enemies keep their hover.')
  field('footX','Foot X',a.footX||0);field('footY','Foot Y',a.footY||0)
 }else{
  note('Drag the mint line here to set the landing surface without moving the artwork.')
  field('contact','Line offset',a.contact||0)
 }
 const reset=document.createElement('button')
 reset.className='wide';reset.textContent=icon?'Reset foot point':'Reset landing line'
 reset.onclick=()=>{
  const before=copy(layout)
  if(icon)setFoot(a,0,0);else setContact(a,0)
  commit(before)
 }
 box.append(reset)
 if(icon&&!icon.boss){
  const same=layout.enemies.filter(e=>e.type===a.type&&e!==a)
  if(same.length){
   const apply=document.createElement('button')
   apply.className='wide';apply.style.marginTop='6px'
   apply.textContent='Apply to all '+(same.length+1)+' on this stage'
   apply.onclick=()=>{
    const before=copy(layout)
    for(const e of same)setFoot(e,a.footX||0,a.footY||0)
    commit(before);say('Updated matching enemies on this stage.')
   }
   box.append(apply)
  }
 }
 let start
 function update(e){
  const r=preview.getBoundingClientRect()
  const x=((e.clientX-r.left)*420/r.width-mid)/z,y=((e.clientY-r.top)*300/r.height-base)/z
  if(icon)setFoot(a,x,y);else setContact(a,y)
  for(const input of box.querySelectorAll('input'))if(input.name in a)input.value=round(a[input.name])
  draw();renderPin()
 }
 preview.onpointerdown=e=>{
  if(e.button!==0)return
  e.preventDefault();start=copy(layout);preview.setPointerCapture(e.pointerId);update(e)
 }
 preview.onpointermove=e=>{if(start)update(e)}
 preview.onlostpointercapture=preview.onpointerup=preview.onpointercancel=()=>{
  if(!start)return
  const before=start;start=null;commit(before)
 }
}

function refresh(){
 if(!api)return
 const a=find(selected),box=$('inspector'),list=$('objects')
 $('undo').disabled=!past.length;$('redo').disabled=!future.length
 $('copy').disabled=!(a&&(a.w||a.type||a.custom)&&!a.fixed&&a.id!=='B')
 $('remove').disabled=!a||a.fixed||(a.name&&!a.custom)||a.device||a.lift||['B','S'].includes(a.id)
 box.replaceChildren()
 function note(s){const p=document.createElement('p');p.textContent=s;box.append(p)}
 if(!a)note(layout.enemies.length+' placed enemies · '+layout.platforms.length+' surfaces. Select an enemy or platform to adjust its contact point here.')
 else{
  const title=document.createElement('strong');title.textContent=a.id+' · '+label(a);box.append(title)
  function field(k,name,value,options){
   const line=document.createElement('label'),input=document.createElement(options?'select':'input')
   if(options)for(const item of options)input.add(new Option(item,item))
   else{input.type='number';input.step='any'}
   input.name=k;input.value=options?value:round(value)
   input.onchange=()=>{
    const before=copy(layout),v=options?input.value:Number(input.value)
    if(!options&&(!Number.isFinite(v)||!input.value))return refresh()
    if(k==='footX'||k==='footY')setFoot(a,k==='footX'?v:a.footX||0,k==='footY'?v:a.footY||0)
    else if(k==='skin')a.skin=v==='Plain'?'':v
    else if(k==='path')preset(a,v)
    else if(k==='period')a.period=clamp(round(v),1,60)
    else if(k==='power')a.power=clamp(round(v),300,800)
    else if(k==='trigger')a.trigger=v==='Always'?'':v
    else if(k==='target')a.target=v==='None'?'':v
    else if(k==='contact')setContact(a,v)
    else if(k==='p'){a.p=v;attach(a,find(v))}
    else if(k==='size'){if(v!=='Custom'){a.w=Math.min(widths[v],api.width);move(a,a.x,a.y)}else{box.querySelector('[name=w]').select();return}}
    else if(k==='w'){a.w=clamp(v,30,api.width);move(a,a.x,a.y)}
    else if(k==='dx'||k==='dy')end(a,k==='dx'?v:a.dx,k==='dy'?v:a.dy)
    else move(a,k==='x'?v:a.x,k==='y'?v:point(a)[1],true)
    commit(before);refresh()
   }
   line.append(name,input);box.append(line)
  }
  if(a.fixed)note('The base floor is locked.')
  else{
   field('x','X',a.x)
   if(a.type)field('p','Surface',a.p,layout.platforms.map(p=>p.id))
   else field('y','Y',a.y)
   if(resizable(a)){
    field('size','Size',widthLabel(a.w),widthOptions)
    field('w','Width (px)',a.w)
   }else if(a.w)note('This mechanism has a fixed contact width. Use Platforms to add a resizable surface.')
   const added=a.w&&!api.data.platforms.some(q=>q.id===a.id)
   if(added){
    field('skin','Artwork',a.skin||'Plain',['Plain',...Object.keys(decks)])
    field('path','Movement',a.path||'Still',paths)
    if(a.path&&a.path!=='Still'){
     field('period','Cycle (sec)',a.period||4)
     field('trigger','Start with',a.trigger||'Always',['Always',...switches().map(b=>b.id)])
     note('Drag the far dot to change travel. Add a lever or plate to control this platform.')
    }
   }
   if(a.custom&&a.name){
    field('skin','Artwork',a.skin,Object.keys(parts[a.name]))
    if(a.name==='Spring'){field('power','Launch speed',a.power);note('Step on the spring to launch. Speed ranges from 300 to 800.')}
    if(a.name==='Portal'){
     field('target','Destination',a.target||'None',['None',...layout.devices.filter(b=>b.custom&&b.name==='Portal'&&b!==a).map(b=>b.id)])
     note('Add two portals to make a pair. Walk into one to travel.')
    }else if(a.name!=='Spring'){
     const driven=layout.platforms.filter(b=>b.trigger===a.id)
     note((a.name==='Lever'?'Cast beside it to start or stop motion.':'Stand on it to start motion.')+' '+(driven.length?'Controls '+driven.map(b=>b.id).join(', '):'Select a moving platform and set Start with to '+a.id+'.'))
    }
   }
   if((added&&a.path&&a.path!=='Still')||a.dx||a.dy||a.lift||['lift','bridge','wood'].includes(a.device)){
    if(!a.lift)field('dx','Travel X',a.dx)
    field('dy','Travel Y',a.dy)
   }
   if(a.type||a.w)anchorPanel(a,box,field,note)
   if(resizable(a))note('Option-drag the line on the map to adjust contact. Drag the ends to resize.')
   if(a.type)note('Option-drag the sprite on the map to adjust the artwork around its anchor.')
  }
 }
 const scroll=list.scrollTop;list.replaceChildren()
 for(const item of all()){
  const b=document.createElement('button'),tag=document.createElement('b')
  tag.textContent=item.id;tag.style.color=color(item);b.append(tag,label(item))
  b.classList.toggle('active',item===a);b.onclick=()=>select(item.id,true);list.append(b)
 }
 list.scrollTop=scroll;draw()
}
function nearest(x,y){
 const dist=p=>Math.hypot(Math.max(0,Math.abs(x-p.x)-p.w/2)*2,y-p.y)
 return layout.platforms.reduce((p,b)=>dist(p)<=dist(b)?p:b)
}
function attach(a,p){
 a.p=p.id
 const r=Math.max(0,p.w/2-12)
 a.x=clamp(a.x,p.x-r,p.x+r)
}
function end(a,dx,dy){
 a.dx=a.lift?0:clamp(dx,a.w/2-a.x,api.width-a.w/2-a.x)
 a.dy=clamp(dy,15-a.y,api.floor-a.y)
 if(a.path)a.path=a.dx?(a.dy?'Diagonal':'Horizontal'):a.dy?'Vertical':'Still'
}
function move(a,x,y,stay=false){
 if(a.fixed)return
 if(a.type){a.x=x;attach(a,stay?find(a.p):nearest(x,y));return}
 const pad=a.w?a.w/2:a.id==='S'?65:0,prev=a.x
 a.x=clamp(x,pad,api.width-pad);a.y=clamp(y,10,api.floor)
 if(a.w){
  if(a.dx||a.dy)end(a,a.dx,a.dy)
  for(const e of layout.enemies)if(e.p===a.id){e.x+=a.x-prev;attach(e,a)}
 }
}
function nextId(prefix){
 return prefix+(1+Math.max(0,...[...all(),...api.data.platforms,...api.data.enemies].filter(a=>a.id.startsWith(prefix)).map(a=>+a.id.slice(1))))
}
function enable(k){
 layers[k]=true;$('layers').querySelectorAll('input')[Object.keys(layers).indexOf(k)].checked=true
}
const widths={'Tiny · 50':50,'Small · 80':80,'Medium · 130':130,'Large · 200':200,'Wide · 300':300,'Bridge · 450':450}
const widthOptions=[...Object.keys(widths),'Custom']
const widthLabel=w=>Object.keys(widths).find(key=>widths[key]===w)||'Custom'
const resizable=a=>a.w&&!a.fixed&&a.device!=='spring'
const presetWidth=$('presetWidth'),deckWidth=$('deckWidth')
for(const item of widthOptions)presetWidth.add(new Option(item,item))
presetWidth.value=widthLabel(130)
presetWidth.onchange=()=>{
 if(presetWidth.value==='Custom')deckWidth.select()
 else deckWidth.value=widths[presetWidth.value]
}
deckWidth.oninput=()=>presetWidth.value=widthLabel(+deckWidth.value)
deckWidth.onchange=()=>{deckWidth.value=placementWidth();deckWidth.oninput()}
function placementWidth(){return clamp(round(+deckWidth.value||130),30,api?.width||5000)}
function add(k,x,y,w=placementWidth(),p=null,source=null){
 if(!api||x<0||y<0||x>api.width||y>api.height)return say('Place inside the map.')
 const before=copy(layout)
 let a
 if(k==='deck'||Object.hasOwn(decks,k)){
  a={id:nextId('P'),x,y,w,dx:0,dy:0,skin:k==='deck'?'':k,period:4}
  layout.platforms.push(a);enable('Platforms')
  move(a,x,y);preset(a,$('motion').value)
  if(source)Object.assign(a,{skin:source.skin||'',period:source.period||4,path:source.path||'Still',dx:source.dx,dy:source.dy,trigger:source.trigger,contact:source.contact})
  const controls=switches()
  if(!source&&a.path!=='Still'&&controls.length===1&&!layout.platforms.some(q=>q.trigger===controls[0].id))a.trigger=controls[0].id
 }else if(Object.hasOwn(parts,k)){
  const skin=Object.hasOwn(parts[k],$('style').value)?$('style').value:'Forge'
  a={id:nextId('M'),custom:true,name:k,skin:source?.skin||skin,power:source?.power||530,x,y}
  const ledge=nearest(x,y)
  if(Math.abs(ledge.y-y)<42&&Math.abs(ledge.x-x)<ledge.w/2+15)y=ledge.y
  if(k==='Portal'){
   const pair=layout.devices.find(b=>b.custom&&b.name===k&&!b.target)
   if(pair){a.target=pair.id;pair.target=a.id}
  }
  layout.devices.push(a);enable('Mechanisms')
  if(k==='Lever'||k==='Plate'){
   const free=layout.platforms.filter(b=>b.path&&b.path!=='Still'&&!b.trigger)
   if(free.length===1){free[0].trigger=a.id;say('Linked '+a.id+' to '+free[0].id)}
  }
 }else{
  if(!Object.hasOwn(api.icons,k)||api.icons[k].boss)return
  a={id:nextId('E'),type:k,x,p,footX:source?.footX||0,footY:source?.footY||0};layout.enemies.push(a);enable('Enemies')
 }
 move(a,x,y,!!p);selected=a.id;commit(before)
}
function duplicate(){
 const a=find(selected)
 if(!a||$('copy').disabled)return
 if(a.custom&&a.name)add(a.name,a.x+75>api.width?a.x-75:a.x+75,a.y,0,null,a)
 else if(a.w)add('deck',a.x,Math.max(16,a.y-58),a.w,null,a.path?a:null)
 else{
  const p=find(a.p),offset=Math.min(80,p.w/2-12)
  add(a.type,a.x+(a.x>=p.x?-offset:offset),p.y,0,a.p,a)
 }
}
function remove(){
 if($('remove').disabled)return
 const before=copy(layout),a=find(selected)
 if(a.type)layout.enemies.splice(layout.enemies.indexOf(a),1)
 else if(a.custom&&a.name){
  layout.devices.splice(layout.devices.indexOf(a),1)
  for(const p of layout.platforms)if(p.trigger===a.id)p.trigger=''
  for(const d of layout.devices)if(d.target===a.id)d.target=''
 }
 else{
  layout.platforms.splice(layout.platforms.indexOf(a),1)
  for(const e of layout.enemies)if(e.p===a.id)attach(e,nearest(e.x,a.y))
 }
 selected=null;commit(before)
}
function position(e){
 const r=canvas.getBoundingClientRect()
 return [(e.clientX-r.left-left)/zoom,(e.clientY-r.top-top)/zoom]
}
function hit(x,y){
 const near=(u,v,r=10)=>Math.hypot(x-u,y-v)*zoom<r
 const ps=layers.Platforms?[...layout.platforms].reverse():[]
 for(const a of ps)if((a.dx||a.dy)&&near(a.x+a.dx,a.y+a.dy))return [a,'end']
 for(const a of ps)if(resizable(a)){
  if(near(a.x-a.w/2,a.y,7))return [a,'left']
  if(near(a.x+a.w/2,a.y,7))return [a,'right']
 }
 if(near(layout.start.x,layout.start.y-10/zoom,16))return [layout.start]
 if(layers.Mechanisms)for(const a of [...layout.devices].reverse())if((a.custom&&components.contains(a,x,y,visuals.object))||near(a.x,a.y-32/zoom,25)||near(a.x,a.y))return [a]
 for(const a of ps)if(!a.fixed&&((Math.abs(a.x-x)<=a.w/2&&Math.abs(a.y-y)*zoom<5)||near(a.x,a.y+14/zoom,12)))return [a]
 if(layers.Enemies)for(const a of [...layout.enemies].reverse()){
  const v=find(a.p).y,{x:ix,y:iy,w,h}=spriteBox(a)
  if(near(a.x,v-14/zoom,12)||(x>=ix&&x<=ix+w&&y>=iy&&y<=iy+h))return [a]
 }
 return []
}
canvas.ondragover=e=>{e.preventDefault();e.dataTransfer.dropEffect='copy'}
canvas.ondrop=e=>{e.preventDefault();add(e.dataTransfer.getData('text/plain'),...position(e));setTool('pick')}
canvas.onpointerdown=e=>{
 if(!api||e.button===2)return
 document.activeElement?.blur()
 const [x,y]=position(e)
 if(space||tool==='pan'||e.button===1)drag={pan:true,x:e.clientX-left,y:e.clientY-top}
 else if(tool!=='pick')return add(tool,x,y)
 else{
  const [a,mode]=hit(x,y)
  if(e.altKey&&a?.type)enable('Enemies')
  select(a?.id)
  if(!a||a.fixed)return
  drag={a,mode:e.altKey&&a.w?'line':e.altKey&&a.type?'foot':mode,x,y,before:copy(layout),orig:copy(a)}
 }
 canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
 if(!api)return
 const [x,y]=position(e)
 $('coords').textContent='X '+round(x)+'    Y '+round(y)
 if(!drag){
  if(tool==='pick')canvas.style.cursor=space?'grab':hit(x,y)[0]?'move':'default'
  return
 }
 const {a,orig:o,mode}=drag
 if(drag.pan){left=e.clientX-drag.x;top=e.clientY-drag.y}
 else if(mode==='foot')setFoot(a,(o.footX||0)+(drag.x-x)/factor(a),(o.footY||0)+(drag.y-y)/factor(a))
 else if(mode==='line')setContact(a,(o.contact||0)+y-drag.y)
 else if(mode==='end')end(a,round(x-a.x),round(y-a.y))
 else if(mode){
  const l=o.x-o.w/2,r=o.x+o.w/2
  const lo=mode==='left'?clamp(x,0,r-30):l,hi=mode==='right'?clamp(x,l+30,api.width):r
  a.w=hi-lo;a.x=(lo+hi)/2;move(a,a.x,a.y)
 }else move(a,round(o.x+x-drag.x),round((a.type?find(o.p).y:o.y)+y-drag.y))
 draw()
}
function release(){
 if(drag?.before)commit(drag.before)
 drag=null
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release
canvas.addEventListener('wheel',e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0025),e.offsetX,e.offsetY)},{passive:false})
window.onkeydown=e=>{
 if(dialog.open||!api||testing||e.target.matches('input,select')||drag&&e.key!=='Escape')return
 const k=e.key.toLowerCase(),cmd=e.metaKey||e.ctrlKey,a=find(selected)
 if(k==='escape'){if(drag?.before)layout=drag.before;drag=null;select(null)}
 else if(k===' '){space=true;canvas.style.cursor='grab'}
 else if(cmd&&k==='z')e.shiftKey?history(future,past):history(past,future)
 else if(cmd&&k==='d')duplicate()
 else if(k==='backspace'||k==='delete')remove()
 else if(k==='f'&&!cmd)fit()
 else if(a&&k.startsWith('arrow')){
  const before=copy(layout),d=e.shiftKey?10:1,[x,y]=point(a)
  move(a,x+(k==='arrowright'?d:k==='arrowleft'?-d:0),y+(k==='arrowup'?-d:k==='arrowdown'?d:0),true)
  commit(before)
 }else return
 e.preventDefault()
}
window.onkeyup=e=>{if(e.key===' ')space=false}
window.onblur=()=>{space=false;release()}
$('copy').onclick=duplicate;$('remove').onclick=remove
$('undo').onclick=()=>history(past,future);$('redo').onclick=()=>history(future,past)
$('fit').onclick=fit;$('minus').onclick=()=>scale(.8);$('plus').onclick=()=>scale(1.25)
$('pick').onclick=()=>setTool('pick');$('pan').onclick=()=>setTool('pan')
const categories=document.querySelectorAll('#categories button')
for(const button of categories)button.onclick=()=>{
 for(const tab of categories){
  tab.classList.toggle('active',tab===button)
  $(tab.dataset.show).hidden=tab!==button
 }
 setTool('pick')
}
function switches(){return layout.devices.filter(d=>d.custom&&['Lever','Plate'].includes(d.name))}
function preset(a,path){
 a.path=path;a.period??=4
 const dx=a.x+160+a.w/2<=api.width?160:-160
 end(a,['Horizontal','Diagonal'].includes(path)?dx:0,['Vertical','Diagonal'].includes(path)?(a.y>=135?-120:120):0)
 if(a.path==='Still')a.trigger=''
}
for(const path of paths)$('motion').add(new Option(path,path))
for(const style of ['Forge','Crystal','Forest'])$('style').add(new Option(style+' artwork',style))
$('style').onchange=palette
function palette(){
 for(const [id,group] of [['decks',decks],['parts',parts]]){
  const panel=$(id);panel.replaceChildren()
  for(const [k,v] of Object.entries(group)){
   const b=document.createElement('button'),pic=document.createElement('canvas')
   pic.width=160;pic.height=84
   const sprite=id==='decks'?v:v[$('style').value]||v.Forge
   components.drawPart(pic.getContext('2d'),sprite,80,81,Math.min(152,78*sprite[1][2]/sprite[1][3]))
   b.draggable=true;b.append(pic,k);bindItem(b,k);panel.append(b)
  }
 }
}

bindItem($('add'),'deck')
$('reset').onclick=()=>{
 if(confirm('Restore the original layout for this stage? You can undo this change.')){
  const before=layout;layout=copy(api.data);selected=null;commit(before)
 }
}
$('export').onclick=()=>{
 if(!api)return
 const payload={version:1,visuals,realm:realm.value,stage:Number(stage.value)+1,layout}
 const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}))
 const link=document.createElement('a');link.href=url;link.download=realm.value+'-bp-'+payload.stage+'.json';link.click()
 setTimeout(()=>URL.revokeObjectURL(url),10000);say('Exported this stage. The live game is unchanged.')
}
$('import').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file||!api)return
 try{
  const v=JSON.parse(await file.text())
  if(v.realm!==realm.value||v.stage!==Number(stage.value)+1)return say('Select the matching realm and stage before importing.')
  if(v.version!==1||!valid(v.layout))throw Error()
  if(v.visuals){
   const incoming=readStyle(v.visuals)
   if(JSON.stringify(incoming)!==JSON.stringify(visuals)&&confirm('Apply the imported sprite settings to all stages too? Cancel to import just this stage.')){visuals=incoming;saveStyle()}
  }
  const before=layout;selected=null;layout=v.layout;commit(before);say('Imported stage. Use Undo to revert.')
 }catch{say('Invalid stage file. Import a JSON file exported from this editor.')}
}
$('play').onclick=()=>{
 if(!api)return
 release();testing=true;$('testing').classList.add('show')
 api.test(copy(layout),copy(visuals),copy(party));frame.focus()
}
$('stop').onclick=()=>open(true)
realm.onchange=()=>{stage.value='0';open()}
stage.onchange=()=>open()
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=''}}
window.addEventListener('message',e=>{
 if(e.source===frame.contentWindow&&e.origin===location.origin&&e.data==='stage-tested'&&testing){
  $('stop').textContent='Stage cleared · Return to editor'
 }
})
$('play').addEventListener('click',()=>{$('stop').textContent='Return to editor'})
new ResizeObserver(fit).observe($('view'))
open()
