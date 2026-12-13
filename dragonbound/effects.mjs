import {cuts} from './dragon-cuts.mjs';
import {elements,tiers,staffNames,staffPower,staffFamilies,bookNames,bookEffects,costumeNames,runeFamilies} from './catalogue.mjs';
export {elements,tiers,staffNames,staffPower,staffFamilies,bookNames,bookEffects,costumeNames,runeFamilies};
const W=640,H=360,D=6.4,TAU=Math.PI*2;let reduced=false;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));const ease=t=>{t=clamp(t);return t*t*(3-2*t)};const span=(t,a,b)=>clamp((t-a)/(b-a));const lerp=(a,b,t)=>a+(b-a)*t;const rand=i=>{const n=Math.sin(i*127.1+311.7)*43758.5453;return n-Math.floor(n)};
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));}
function poly(c,pts,col,stroke){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();if(col){c.fillStyle=col;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}}
function line(c,x,y,X,Y,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function circle(c,x,y,r,col,w=1){c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function glow(c,x,y,r,col,a=1){if(r<=0)return;c.save();c.globalAlpha=a;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
function txt(c,s,x,y,size=10,col='#b0c5db',align='left'){c.font=`bold ${size}px monospace`;c.textAlign=align;c.fillStyle=col;c.fillText(s,x,y)}
function background(c,t,kind){
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b1224');g.addColorStop(.65,'#27334b');g.addColorStop(1,'#101623');c.fillStyle=g;c.fillRect(0,0,W,H);
 glow(c,328,115,225,'#48536e',.65);glow(c,330,185,140,'#b89e73',.13);
 // masonry, arches, recessed window and a great clock
 for(let j=0;j<12;j++){let y=j*23;for(let i=-1;i<12;i++){let x=i*61+(j%2)*30;rect(c,x,y,59,21,`rgba(0,0,0,${.07+rand(j*19+i+30)*.13})`);rect(c,x,y+20,59,1,'#343a4e')}}
 for(const x of [46,165,475,594]){rect(c,x-17,40,34,252,'#111827');rect(c,x-13,43,26,246,'#2b374b');rect(c,x-11,45,4,241,'#45516a');rect(c,x+8,45,5,241,'#172237');rect(c,x-21,50,42,8,'#4a5265');rect(c,x-23,277,46,14,'#1a2538');rect(c,x-21,278,42,3,'#4b586e')}
 for(const x of [106,534]){c.save();c.beginPath();c.rect(x-32,96,64,131);c.arc(x,96,32,Math.PI,0);c.clip();rect(c,x-33,60,66,170,'#0b1223');glow(c,x,131,86,'#476a88',.8);for(let i=0;i<5;i++){line(c,x-30+i*15,60,x-30+i*15,230,'#26344c',3)}for(let y=100;y<230;y+=24)line(c,x-35,y,x+35,y,'#26344c',3);c.restore();}
 if(kind!=='door'){
 const x=320,y=129;glow(c,x,y,110,'#c8a568',.23);circle(c,x,y,81,'#131d2c',15);circle(c,x,y,77,'#62647a',4);circle(c,x,y,66,'#b4a17e',1);circle(c,x,y,60,'#3e4b5c',2);
 for(let i=0;i<60;i++){let a=i*TAU/60;line(c,x+Math.cos(a)*(i%5?63:57),y+Math.sin(a)*(i%5?63:57),x+Math.cos(a)*70,y+Math.sin(a)*70,i%5?'#576175':'#c6b48d',i%5?1:2)}
 let a=-1.8+t*.03;line(c,x,y,x+Math.cos(a)*50,y+Math.sin(a)*50,'#bbaa84',3);line(c,x,y,x+31,y+18,'#a59172',5);circle(c,x,y,4,'#ddbe80',3);
 }
 for(let i=0;i<19;i++){let x=rand(i*4+51)*W,y=rand(i*4+52)*250;let a=.12+.18*Math.sin(t*1.4+i)**2;rect(c,x+Math.sin(t*.3+i)*5,y-t*2,1+i%2,1+i%2,`rgba(180,211,224,${a})`)}
 rect(c,0,284,W,76,'#111924');rect(c,0,283,W,3,'#546077');for(let j=0;j<4;j++){let y=288+j*20;for(let i=-1;i<15;i++){let x=i*52+j%2*26;rect(c,x,y,50,18,`rgb(${25+Math.floor(rand(i+j*14+52)*12)},${33+Math.floor(rand(i+j*14+52)*12)},${46+Math.floor(rand(i+j*14+52)*12)})`);line(c,x,y,x+49,y,'#414b5c')}}
 const vign=c.createRadialGradient(W/2,H/2,120,W/2,H/2,360);vign.addColorStop(0,'transparent');vign.addColorStop(1,'#060911c9');c.fillStyle=vign;c.fillRect(0,0,W,H);
}
function hero(c,x,y,t,attack=0){c.save();c.translate(Math.round(x),Math.round(y+Math.sin(t*4)*1.2));c.rotate(-attack*.09);c.fillStyle='#080b15a0';c.beginPath();c.ellipse(0,3,30,7,0,0,TAU);c.fill();
 // fluttering layered cape, armour, blade — procedural polygons
 let f=Math.sin(t*7)*4;poly(c,[[-9,-43],[-29,-36],[-37,-9+f],[-15,-14],[-1,-34]],'#4c243f','#171528');poly(c,[[-13,-36],[-27,-30],[-29,-13+f],[-13,-20]],'#8b4051');rect(c,-12,-13,10,16,'#18243a');rect(c,3,-13,10,16,'#18243a');rect(c,-15,0,15,5,'#667790');rect(c,1,0,15,5,'#667790');poly(c,[[-15,-41],[13,-41],[16,-17],[-12,-14]],'#263f56','#101827');poly(c,[[-9,-36],[9,-36],[8,-23],[-7,-24]],'#8194a9');rect(c,-13,-19,28,4,'#c3a16b');rect(c,-14,-56,26,17,'#152536');rect(c,-12,-59,22,5,'#647d91');rect(c,-11,-53,19,10,'#69889c');rect(c,-5,-50,18,4,'#101827');rect(c,3,-50,7,2,'#b5ffff');poly(c,[[11,-38],[24,-33],[22,-24],[10,-27]],'#738ea3','#1a293b');line(c,21,-28,29,-20,'#d2b780',4);line(c,25,-24,53,-57-attack*8,'#102032',8);line(c,25,-24,53,-57-attack*8,'#b0d9e6',4);line(c,29,-24,53,-57-attack*8,'#f6ffff',1);line(c,21,-35,34,-25,'#d4aa66',4);c.restore()}
function dragon(c,x,y,t,hit=0,freeze=0,friend=false){c.save();c.translate(Math.round(x+hit*12),Math.round(y+Math.sin(t*2.4)*3-hit*8));c.rotate(hit*.045);const wing=Math.sin(t*3.2)*9*(1-freeze),tail=Math.sin(t*3)*8*(1-freeze);
 c.fillStyle='#080b15ae';c.beginPath();c.ellipse(10,4,83,13,0,0,TAU);c.fill();
 const dark=friend?'#23465c':freeze>.4?'#254d67':'#30263d',mid=friend?'#478aa4':freeze>.4?'#548bab':'#70465c',light=friend?'#83c7d5':freeze>.4?'#a8e0f0':'#a36671',rim=friend?'#c4f4e8':freeze>.4?'#c9f7ff':'#c38983';
 // tail and segmented wing membranes with movable joints
 poly(c,[[32,-48],[70,-38],[95,-53+tail],[112,-77+tail],[110,-45+tail],[88,-23],[53,-18],[30,-27]],dark,'#131a29');poly(c,[[54,-39],[79,-35],[95,-49+tail],[102,-61+tail],[88,-30],[61,-26]],mid);
 poly(c,[[4,-61],[30,-116-wing],[85,-151-wing],[73,-116-wing],[98,-107-wing],[65,-88],[70,-67],[42,-70],[28,-46]],dark,'#141a2a');poly(c,[[10,-63],[31,-113-wing],[78,-142-wing],[65,-111-wing],[89,-105-wing],[60,-88],[63,-73],[35,-77]],mid);line(c,31,-113-wing,60,-88,rim,2);line(c,31,-113-wing,63,-73,'#422e44',3);
 poly(c,[[-11,-56],[-10,-102-wing*.55],[-65,-143-wing],[-60,-115-wing],[-94,-103-wing],[-63,-91],[-67,-72],[-34,-77],[-20,-46]],dark,'#141a2a');poly(c,[[-17,-62],[-16,-101-wing*.55],[-58,-135-wing],[-53,-110-wing],[-84,-103-wing],[-56,-91],[-60,-77],[-34,-83]],mid);line(c,-16,-101-wing*.55,-56,-91,rim,2);line(c,-16,-101-wing*.55,-60,-77,'#453043',3);
 // claws, plated body, neck, head, horns
 poly(c,[[21,-37],[45,-35],[42,-7],[55,0],[29,4],[18,-6]],dark,'#121a28');poly(c,[[-23,-34],[-3,-27],[-10,-2],[-3,4],[-32,4],[-37,-3]],mid,'#152031');for(let i=0;i<3;i++){poly(c,[[-32+i*9,1],[-27+i*9,1],[-30+i*9,7]],rim)}
 poly(c,[[-40,-54],[-22,-82],[7,-84],[38,-62],[50,-39],[29,-22],[-15,-20],[-35,-32]],mid,'#151a2a');poly(c,[[-30,-53],[-16,-72],[9,-68],[28,-53],[20,-29],[-7,-25],[-23,-36]],light);for(let j=0;j<4;j++)line(c,-20+j*3,-49+j*5,22-j*2,-45+j*5,dark,2);
 poly(c,[[-27,-43],[-43,-61],[-48,-91],[-66,-103],[-55,-119],[-30,-116],[-20,-95],[-10,-68],[-12,-52]],dark,'#131a29');poly(c,[[-33,-47],[-44,-66],[-47,-90],[-59,-104],[-46,-109],[-32,-102],[-25,-76],[-20,-54]],mid);
 poly(c,[[-64,-107],[-89,-111],[-105,-102],[-102,-91],[-80,-90],[-68,-83],[-45,-92],[-45,-110],[-57,-119]],mid,'#151a2b');poly(c,[[-100,-101],[-82,-107],[-58,-112],[-49,-107],[-62,-99],[-83,-97]],light);poly(c,[[-66,-113],[-77,-133],[-58,-121],[-54,-140],[-46,-116]],rim,'#262337');poly(c,[[-73,-91],[-68,-86],[-65,-93]],'#f2d9a7');rect(c,-75,-104,11,5,'#180f24');rect(c,-73,-104,7,3,freeze>.4?'#d6ffff':'#ffce76');glow(c,-71,-103,14,freeze>.4?'#89f7ff':'#ff9e61',.48);rect(c,-99,-98,4,2,'#25192a');
 for(let i=0;i<4;i++)poly(c,[[i*10-11,-80+i*4],[i*10-5,-92+i*4],[i*10+2,-77+i*4]],rim,dark);
 if(hit>.1){c.globalAlpha=hit*.3;glow(c,-15,-62,80,'#e7fbff',hit)}c.restore()}
function seal(c,x,y,r,t,col,alpha=1){c.save();c.globalAlpha=alpha;circle(c,x,y,r,col,1.5);circle(c,x,y,r-7,col,1);for(let i=0;i<12;i++){let a=i*TAU/12+t*.6;let X=x+Math.cos(a)*(r-2),Y=y+Math.sin(a)*(r-2);line(c,x+Math.cos(a)*(r-12),y+Math.sin(a)*(r-12),X,Y,col,i%3?1:2);if(i%3===0)poly(c,[[X,Y-4],[X+4,Y],[X,Y+4],[X-4,Y]],col)}let a=t*1.1;line(c,x,y,x+Math.cos(a)*r*.65,y+Math.sin(a)*r*.65,col,2);line(c,x,y,x+Math.cos(a-1.7)*r*.38,y+Math.sin(a-1.7)*r*.38,col,3);c.restore()}
function sparks(c,x,y,t,count,col,seed=0,speed=100){if(t<0||t>1.6)return;c.save();for(let i=0;i<count;i++){let a=rand(i+seed)*TAU,v=(.28+rand(i+seed+101)*.72)*speed,age=t/(.7+rand(i+seed+55)*.9);if(age>1)continue;let X=x+Math.cos(a)*v*t,Y=y+Math.sin(a)*v*t+30*t*t;c.globalAlpha=1-age;rect(c,X,Y,1+Math.floor(rand(i+seed+13)*4),1+Math.floor(rand(i+seed+15)*4),i%4===0?'#ffffff':col);if(i%6===0)line(c,X,Y,X-Math.cos(a)*v*.07,Y-Math.sin(a)*v*.07,col,1)}c.restore()}
function ring(c,x,y,p,col,max=160){if(p<=0||p>=1)return;c.save();c.globalAlpha=(1-p)**1.4;circle(c,x,y,12+max*p,col,3*(1-p)+.5);circle(c,x,y,7+max*p*.82,col,1);c.restore()}
function bolt(c,x,y,X,Y,t,col){c.save();c.lineJoin='bevel';let pts=[];for(let i=0;i<=12;i++){let f=i/12;pts.push([lerp(x,X,f),lerp(y,Y,f)+(i===0||i===12?0:(rand(i+Math.floor(t*18)*17)-.5)*22)])}for(let j=0;j<3;j++){c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.strokeStyle=j===2?'#f2ffff':col;c.globalAlpha=j===0?.13:j===1?.55:1;c.lineWidth=[15,5,1.5][j];c.stroke()}c.restore()}

const config={growth:3,element:0,gender:0,costume:0,staff:0,book:0};


const robes=[['Apprentice','#64534a','#b9a38b'],['Chronomancer','#253e68','#d7b778'],['Frostweaver','#5c829c','#d9f6ff'],['Flamekeeper','#803c39','#ffba76'],['Runekeeper','#365c4b','#a9d48b'],['Archmage','#513d73','#e4bf83']];


// Staff equipment: row-major 5×5 atlas, 96×128 cells, grip at (44,80).


 const staffColors=['#a77b51','#b38b59','#67c3e9','#4a9dff','#55b9ff','#b3d9ff','#ff8c39','#85deff','#b3a38c','#83cf65','#bb7ff8','#ffe180','#d991ff','#65ddff','#88b9ff','#e7d8be','#a666ff','#ffdf99','#ffe6ad','#ff7635','#ffad67','#ffe2a0','#8fc879','#c49aff','#e8a4ff'];
 // Independent staff spell profiles, aligned with the existing row-major equipment IDs.


const spellColors=['#e6b67d','#a8d875','#79d8fa','#4a9dff','#55b9ff','#c4edff','#ff8c39','#85deff','#cfb28b','#83cf65','#bb7ff8','#ffe180','#d991ff','#65ddff','#88b9ff','#e7d8be','#a666ff','#ffdf99','#fff0bf','#ff7635','#ffad67','#ffe2a0','#8fc879','#c49aff','#e8a4ff'];
function staffProfile(k=config.staff){return {family:staffFamilies[k],color:spellColors[k],power:staffPower[k],id:k};}


const bookColors=['#ffc478','#ffb05a','#8eea74','#5cdcff','#dba1ff','#ff8640','#a9efff','#8bf46b','#a8baff','#ffe38a','#b9c9de','#a8e66b','#75baff','#ff713b','#c4f5ff','#57e5df','#ce75ff','#ffdb81','#e6b66d','#ff9bd3','#7cd7ff','#ff8d79','#79fff0','#d49aff','#ffd78a','#e9d4ff','#ff7634','#9cecff','#67e9db','#ffb24d','#fff1b6','#c49aff','#a4ef70','#83caff','#d279ff','#ff8d48','#b8caff','#ffe06a','#9bff54','#b65dff','#ffe58a','#8deaff','#ff7733','#c6c77c','#65dfff','#ff9cda','#c698ff','#fff0a5','#bb69ff','#f4c7ff'];
const bookIdle=new Image(),bookActive=new Image();function loadBookAtlas(img,name){img.addEventListener('error',()=>{img.src=new URL('../phaser-demo/'+name+'.png',import.meta.url).href},{once:true});img.src=new URL('../phaser-demo/'+name+'.webp',import.meta.url).href}loadBookAtlas(bookIdle,'runebook-atlas');loadBookAtlas(bookActive,'runebook-active-atlas');
function bookProfile(){const i=config.book;if(i<0)return {id:-1,tier:0,color:staffProfile().color};return {id:i,tier:1+Math.floor(i/10),color:bookColors[i],effect:bookEffects[i]}}
const bookFrames=new WeakMap();function cleanBookFrame(img,id){let cache=bookFrames.get(img);if(!cache){cache=new Map();bookFrames.set(img,cache);}if(cache.has(id))return cache.get(id);const w=img.naturalWidth/10,h=img.naturalHeight/5,cv=document.createElement('canvas');cv.width=Math.floor(w);cv.height=Math.floor(h);const c=cv.getContext('2d',{willReadFrequently:true}),W=cv.width,H=cv.height;c.drawImage(img,id%10*w,Math.floor(id/10)*h,w,h,0,0,W,H);const im=c.getImageData(0,0,W,H),a=im.data,seen=new Uint8Array(W*H);let best=[];for(let i=0;i<seen.length;i++){if(seen[i]||a[i*4+3]<20)continue;const q=[i];seen[i]=1;for(let j=0;j<q.length;j++){const p=q[j],x=p%W;for(const v of [x>0?p-1:-1,x<W-1?p+1:-1,p-W,p+W])if(v>=0&&v<seen.length&&!seen[v]&&a[v*4+3]>=20){seen[v]=1;q.push(v);}}if(q.length>best.length)best=q;}if(best.length){const keep=new Uint8Array(W*H);for(const i of best)keep[i]=1;for(let i=0;i<keep.length;i++)if(!keep[i])a[i*4+3]=0;c.putImageData(im,0,0);}cache.set(id,cv);return cv;}function drawBook(c,t,p){if(config.book<0)return;const b=bookProfile(),x=-32,y=-28-p*20+(reduced?0:Math.sin(t*3)*2),size=24+b.tier*2;
 c.save();
 function frame(img,a){if(!img.complete||!img.naturalWidth)return false;c.globalAlpha=a;if(a>0)c.drawImage(cleanBookFrame(img,b.id),x-size/2,y-size/2,size,size);return true}
 if(!frame(bookIdle,1)){poly(c,[[x-10,y-12],[x+9,y-15],[x+13,y+9],[x-7,y+13]],b.color,'#49344c');line(c,x-5,y-8,x+2,y+6,'#fff0c9',2);circle(c,x+3,y-3,3,'#fff',1)}
 frame(bookActive,ease(p));c.globalAlpha=1;c.restore();
}
function runeTrail(c,x,y,X,Y,t,p,a,reduce){if(config.book<0)return;const b=bookProfile(),m=reduce?0:t;c.save();c.globalAlpha=a*.85;for(let i=0;i<8+b.tier*5;i++){const u=((i/(8+b.tier*5)+m*.65)%1)*p,off=Math.sin(i*7+m*6)*(5+b.tier*3),px=lerp(x,X,u),py=lerp(y,Y,u)+off,z=2+i%3;
 if(b.effect==='bubble'){circle(c,px,py,z+1,b.color,1.3);rect(c,px-1,py-2,1,1,'#fff')}
 else if(b.effect==='sizzle'){line(c,px-4,py-5,px+1,py,b.color,1.5);line(c,px+1,py,px-1,py+5,b.color,1.5)}
 else if(['leaf','petal','shard','ember'].includes(b.effect)){poly(c,[[px-z,py],[px,py-z*2],[px+z,py],[px,py+z]],b.color)}
 else{line(c,px-z,py,px+z,py,b.color,1);line(c,px,py-z,px,py+z,b.color,1)}
 }c.restore()}
function runeImpact(c,x,y,a,reduce){if(config.book<0)return;const b=bookProfile(),duration=.65+b.tier*.24;if(a<0||a>duration)return;const q=a/duration; sparks(c,x,y,a,5+b.tier*8,b.color,b.id*19,25+b.tier*17);
 if(b.tier>=3)ring(c,x,y,q,b.color,35+b.tier*13);
 if(b.tier>=4&&a>.32){sparks(c,x,y,a-.32,12+b.tier*5,b.color,b.id*31,55+b.tier*12);ring(c,x,y,(a-.32)/duration,b.color,65+b.tier*10)}
 if(b.tier===5&&a>.75){sparks(c,x,y,a-.75,32,b.color,b.id*41,130);ring(c,x,y,(a-.75)/duration,'#ffffff',125)}
}
const staffAtlas=new Image();staffAtlas.src=new URL('../phaser-demo/staff-atlas.png',import.meta.url);
 const walkingWizardAtlases=Array.from({length:4},(_,i)=>{const a=new Image();a.src=new URL('../phaser-demo/wizard-walk-atlas-'+(i+1)+'.webp',import.meta.url).href;return a;});
const walkingStaffAtlas=new Image();walkingStaffAtlas.src=new URL('../phaser-demo/staff-walking-atlas.webp',import.meta.url).href;
const staffAnchors=new Map();function staffAnchor(k){if(staffAnchors.has(k))return staffAnchors.get(k);const cv=document.createElement('canvas');cv.width=200;cv.height=280;const c=cv.getContext('2d',{willReadFrequently:true}),w=walkingStaffAtlas.naturalWidth/5,h=walkingStaffAtlas.naturalHeight/5;c.drawImage(walkingStaffAtlas,k%5*w,Math.floor(k/5)*h,w,h,0,0,200,280);const a=c.getImageData(0,0,200,280).data;let top=280;for(let y=0;y<280&&top===280;y++)for(let x=0;x<200;x++)if(a[(y*200+x)*4+3]>100){top=y;break;}let sx=0,sy=0,n=0;for(let y=top;y<Math.min(280,top+65);y++)for(let x=0;x<200;x++)if(a[(y*200+x)*4+3]>100){sx+=x;sy+=y;n++;}const p=n?{x:(sx/n-90)*.34,y:(sy/n-194)*.34}:{x:17,y:-62};staffAnchors.set(k,p);return p;}function drawWalkingStaff(c,p){if(!walkingStaffAtlas.complete||!walkingStaffAtlas.naturalWidth)return drawStaff(c,p,0,0);const k=config.staff,scale=.34,{x:tipX,y:tipY}=staffAnchor(k);if(p>0)glow(c,tipX,tipY,10+staffPower[k]*4,spellColors[k],p*.75);c.drawImage(walkingStaffAtlas,(k%5)*walkingStaffAtlas.naturalWidth/5,Math.floor(k/5)*walkingStaffAtlas.naturalHeight/5,walkingStaffAtlas.naturalWidth/5,walkingStaffAtlas.naturalHeight/5,-90*scale,-194*scale,200*scale,280*scale);return {x:tipX,y:tipY};}
function drawStaff(c,p,gx=23,gy=-29){if(walkingStaffAtlas.complete&&walkingStaffAtlas.naturalWidth){c.save();c.translate(gx,gy);c.scale(.85,.85);const tip=drawWalkingStaff(c,p);c.restore();return {x:gx+tip.x*.85,y:gy+tip.y*.85};}const k=config.staff,power=staffPower[k],color=staffColors[k],scale=.72,tipX=gx+10,tipY=gy-44;
 c.save();c.imageSmoothingEnabled=false;
 if(p>0)glow(c,tipX,tipY,10+power*4,spellColors[k],p*.75);
 if(staffAtlas.complete&&staffAtlas.naturalWidth===480&&staffAtlas.naturalHeight===640){
 c.drawImage(staffAtlas,(k%5)*96,Math.floor(k/5)*128,96,128,gx-44*scale,gy-80*scale,96*scale,128*scale);
 }else{
 // Distinct tinted placeholder until the production PNG is uploaded.
 line(c,gx-10,gy+30,gx+10,tipY+9,power>3?'#caa66f':'#78513c',4);
 line(c,gx-10,gy+30,gx+10,tipY+9,'#d0a377',1);
 if(k<3){circle(c,tipX,tipY,5+k,'#aa7b51',3);if(k===0)rect(c,tipX+6,tipY+3,5,3,'#79bc62');}
 else{if(k%3===0)poly(c,[[tipX,tipY-9],[tipX+7,tipY],[tipX,tipY+9],[tipX-7,tipY]],color,'#263349');else{circle(c,tipX,tipY,5+power,color,2);glow(c,tipX,tipY,7,color,.8);rect(c,tipX-2,tipY-2,4,4,color);}
 if(power>=4)for(let i=0;i<power;i++){const a=i*TAU/power+k;rect(c,tipX+Math.cos(a)*12,tipY+Math.sin(a)*12,2,2,color);}}
 if(!(staffAtlas.complete&&staffAtlas.naturalWidth===480&&staffAtlas.naturalHeight===640)){rect(c,gx-3,gy-4,7,8,'#573a35');rect(c,gx-2,gy-3,5,6,'#d6ab89');line(c,gx-1,gy,gx+3,gy,'#9a6857',1);}}c.restore();return {x:tipX,y:tipY};}
 const growthNames=['Hatchling','Fledgling','Drake','Ascendant','Ancient'];
const wizardAtlas=new Image();wizardAtlas.src=new URL('../phaser-demo/wizard-atlas.png',import.meta.url);


// One hand anchor for every costume/gender frame, in atlas reference pixels.
 const wizardGrips=[
 [[163,111],[360,111],[557,112],[750,111],[944,111]],
 [[166,303],[365,303],[563,303],[753,303],[948,302]],
 [[170,505],[360,505],[559,505],[754,505],[951,505]],
 [[171,695],[365,695],[565,695],[758,695],[951,695]],
 [[170,895],[360,895],[562,895],[757,895],[955,895]],
 [[170,1089],[365,1089],[562,1089],[754,1089],[954,1089]],
 [[165,1286],[360,1286],[560,1286],[751,1286],[954,1286]],
 [[170,1479],[365,1479],[563,1479],[755,1479],[955,1479]]
 ];
 const wizardFrames=new Map();
 function wizardFrame(row,col,ax,ay,aw,ah){
 const key=row*5+col;if(wizardFrames.has(key))return wizardFrames.get(key);
 const cv=document.createElement('canvas');cv.width=aw;cv.height=ah;
 const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
 ctx.drawImage(wizardAtlas,ax,ay,aw,ah,0,0,aw,ah);
 const [rx,ry]=wizardGrips[row][col],sx=wizardAtlas.naturalWidth/1003,sy=wizardAtlas.naturalHeight/1568;
 const gx=rx*sx-ax,gy=ry*sy-ay;
 // Erase the little built-in vertical wooden shaft below the closed fist.
 // Keep the original hand and the rest of the costume.
 ctx.clearRect(Math.floor(gx-6*sx),Math.floor(gy+10*sy),Math.ceil(14*sx),Math.ceil(47*sy));
 const frame={cv,gx,gy};wizardFrames.set(key,frame);return frame;
 }
 function wizard(c,x,y,t,p,walk){const atlas=walkingWizardAtlases[Math.floor(config.costume/5)];if(atlas?.naturalWidth){const row=config.costume%5,col=config.gender*3+(walk&&!reduced?[0,1,2,1][Math.floor(t*8)%4]:1),w=atlas.naturalWidth/6,h=atlas.naturalHeight/5;c.save();c.translate(x,y);c.scale(1,1);c.imageSmoothingEnabled=true;c.save();c.translate(27,-32);c.scale(.98,.98);const tip=drawWalkingStaff(c,p);c.restore();c.drawImage(atlas,col*w,row*h,w,h,-50,-100*226/256,100,100);drawBook(c,t,p);c.restore();return {x:x+(27+.98*tip.x),y:y+(-32+.98*tip.y)};}if(wizardAtlas.complete&&wizardAtlas.naturalWidth){const k=config.costume,rows=8,row=Math.floor(k/5)*2+config.gender,col=k%5,fw=wizardAtlas.naturalWidth/5,fh=wizardAtlas.naturalHeight/rows,dw=80*fw/fh,ax=Math.round(col*fw),ay=Math.round(row*fh),aw=Math.round((col+1)*fw)-ax,ah=Math.round((row+1)*fh)-ay;c.save();c.translate(x,y);c.fillStyle='#080b1577';c.beginPath();c.ellipse(0,1,22,5,0,0,TAU);c.fill();c.imageSmoothingEnabled=false;const frame=wizardFrame(row,col,ax,ay,aw,ah);c.drawImage(frame.cv,-dw/2,-80,dw,80);const tip=drawStaff(c,p,-dw/2+frame.gx*dw/aw,-80+frame.gy*80/ah);drawBook(c,t,p);c.restore();return {x:x+tip.x,y:y+tip.y};}const robe=robes[config.costume%robes.length],col=elements[config.element][3],stride=walk?Math.sin(t*17)*5:0;c.save();c.translate(x,y);
c.fillStyle='#080b1588';c.beginPath();c.ellipse(0,3,23,5,0,0,TAU);c.fill();
rect(c,-11+stride,-9,9,12,'#202231');rect(c,3-stride,-9,9,12,'#202231');
poly(c,[[-10,-40],[-19,-5+stride*.2],[18,-5-stride*.2],[10,-40]],robe[1],'#151a29');
poly(c,[[-9,-38],[-3,-36],[-7,-7],[0,-7],[3,-36],[9,-38],[13,-7],[-14,-7]],robe[2]);poly(c,[[-8,-41],[-20,-35],[-24,-20+Math.sin(t*5)*2],[-12,-23]],robe[1],'#151a29');
rect(c,-10,-23,23,4,'#302a32');rect(c,-2,-23,5,4,robe[2]);
poly(c,[[-15,-42],[-14,-55],[-5,-64],[9,-59],[15,-47],[8,-40]],robe[1],'#151a29');poly(c,[[-5,-55],[8,-53],[11,-45],[1,-42],[-5,-47]],'#d6ab89');rect(c,6,-51,3,2,'#292536');poly(c,[[-15,-42],[-12,-55],[-5,-64],[9,-59],[1,-57],[-7,-49],[-7,-42]],robe[1]);line(c,-7,-43,-7,-52,robe[2],2);
poly(c,[[10,-35],[20,-31],[23,-23],[13,-23]],robe[1],'#151a29');const tip=drawStaff(c,p,23,-26);
 drawBook(c,t,p);
c.restore();return {x:x+tip.x,y:y+tip.y};}
function emberDrake(c,x,y,t,charge=0){const n=config.growth,sz=n===5?.65:n===4?.56:.49;c.save();c.translate(x,y+Math.sin(t*3)*3);c.scale(-sz,sz);c.translate(0,65);const hit=0,freeze=0;const wing=Math.sin(t*3.2)*9*(1-freeze),tail=Math.sin(t*3)*8*(1-freeze);
 
 const dark=n===5?'#292332':'#482a36',mid=n===5?'#843a35':'#a54b39',light='#e28b50',rim='#f5c78b';
 // tail and segmented wing membranes with movable joints
 poly(c,[[32,-48],[70,-38],[95,-53+tail],[112,-77+tail],[110,-45+tail],[88,-23],[53,-18],[30,-27]],dark,'#131a29');poly(c,[[54,-39],[79,-35],[95,-49+tail],[102,-61+tail],[88,-30],[61,-26]],mid);
 poly(c,[[4,-61],[30,-116-wing],[85,-151-wing],[73,-116-wing],[98,-107-wing],[65,-88],[70,-67],[42,-70],[28,-46]],dark,'#141a2a');poly(c,[[10,-63],[31,-113-wing],[78,-142-wing],[65,-111-wing],[89,-105-wing],[60,-88],[63,-73],[35,-77]],mid);line(c,31,-113-wing,60,-88,rim,2);line(c,31,-113-wing,63,-73,'#422e44',3);
 poly(c,[[-11,-56],[-10,-102-wing*.55],[-65,-143-wing],[-60,-115-wing],[-94,-103-wing],[-63,-91],[-67,-72],[-34,-77],[-20,-46]],dark,'#141a2a');poly(c,[[-17,-62],[-16,-101-wing*.55],[-58,-135-wing],[-53,-110-wing],[-84,-103-wing],[-56,-91],[-60,-77],[-34,-83]],mid);line(c,-16,-101-wing*.55,-56,-91,rim,2);line(c,-16,-101-wing*.55,-60,-77,'#453043',3);
 // claws, plated body, neck, head, horns
 poly(c,[[21,-37],[45,-35],[42,-7],[55,0],[29,4],[18,-6]],dark,'#121a28');poly(c,[[-23,-34],[-3,-27],[-10,-2],[-3,4],[-32,4],[-37,-3]],mid,'#152031');for(let i=0;i<3;i++){poly(c,[[-32+i*9,1],[-27+i*9,1],[-30+i*9,7]],rim)}
 poly(c,[[-40,-54],[-22,-82],[7,-84],[38,-62],[50,-39],[29,-22],[-15,-20],[-35,-32]],mid,'#151a2a');poly(c,[[-30,-53],[-16,-72],[9,-68],[28,-53],[20,-29],[-7,-25],[-23,-36]],light);for(let j=0;j<4;j++)line(c,-20+j*3,-49+j*5,22-j*2,-45+j*5,dark,2);
 poly(c,[[-27,-43],[-43,-61],[-48,-91],[-66,-103],[-55,-119],[-30,-116],[-20,-95],[-10,-68],[-12,-52]],dark,'#131a29');poly(c,[[-33,-47],[-44,-66],[-47,-90],[-59,-104],[-46,-109],[-32,-102],[-25,-76],[-20,-54]],mid);
 poly(c,[[-64,-107],[-89,-111],[-105,-102],[-102,-91],[-80,-90],[-68,-83],[-45,-92],[-45,-110],[-57,-119]],mid,'#151a2b');poly(c,[[-100,-101],[-82,-107],[-58,-112],[-49,-107],[-62,-99],[-83,-97]],light);poly(c,[[-66,-113],[-77,-133],[-58,-121],[-54,-140],[-46,-116]],rim,'#262337');poly(c,[[-73,-91],[-68,-86],[-65,-93]],'#f2d9a7');rect(c,-75,-104,11,5,'#180f24');rect(c,-73,-104,7,3,freeze>.4?'#d6ffff':'#ffce76');glow(c,-71,-103,14,freeze>.4?'#89f7ff':'#ff9e61',.48);rect(c,-99,-98,4,2,'#25192a');
 // Mature armour follows the existing anatomy, not a row of spikes.
if(n>=4){
poly(c,[[20,-76],[36,-65],[47,-48],[34,-38],[18,-48],[12,-62]],dark,'#201b29');poly(c,[[20,-72],[32,-63],[39,-49],[29,-46],[19,-54]],light);line(c,22,-68,31,-56,'#ffcf80',2);
poly(c,[[-49,-113],[-40,-137],[-22,-150],[-31,-128],[-30,-112]],dark,'#201b29');poly(c,[[-40,-135],[-24,-146],[-33,-130],[-36,-117]],rim);
poly(c,[[30,-116-wing],[85,-151-wing],[73,-116-wing],[78,-130-wing],[40,-110-wing]],rim);
poly(c,[[-10,-102-wing*.55],[-65,-143-wing],[-60,-115-wing],[-55,-127-wing],[-18,-99-wing*.55]],rim);
}
if(n===5){
for(let j=0;j<5;j++){let xx=24+j*12,yy=-53+j*2;line(c,xx-6,yy-4,xx,yy+3,'#ff9d42',2);line(c,xx,yy+3,xx+4,yy-3,'#ffdc80',1)}
poly(c,[[-87,-111],[-73,-116],[-62,-112],[-74,-108]],dark);rect(c,-74,-103,7,2,'#fff3b4');
for(let j=0;j<6;j++){let xx=105+j*4,yy=-57+tail-j*4, flick=Math.sin(t*13+j*2)*7;glow(c,xx,yy,18,'#ff692e',.45);poly(c,[[xx-9,yy+9],[xx-8,yy-8],[xx+flick,yy-23],[xx+8,yy-5],[xx+6,yy+8]],'#e65a32');poly(c,[[xx-4,yy+5],[xx+flick*.4,yy-12],[xx+4,yy+4]],'#ffd37a')}
for(let j=0;j<7;j++){let f=(t*.8+j/7)%1,xx=75+f*50,yy=-45-f*50;glow(c,xx,yy,7,'#ff883c',1-f);rect(c,xx,yy,2,2,'#ffce75')}
}
 if(charge>0){glow(c,-78,-98,25,'#ff963d',charge*.7)}c.restore()}
function emberBaby(c,x,y,t,charge=0){const n=config.growth,young=n===1,flap=Math.sin(t*(young?10:7))*7,bob=Math.sin(t*5)*4; c.save();c.translate(x,y+bob);c.scale(young?.85:1.02,young?.85:1.02);
const edge='#292337',shadow='#753b3c',skin='#d47745',lit='#f6b36c',cream='#ffdc9d';
const P=(p,f,o=edge)=>poly(c,p,f,o);
function oval(x,y,rx,ry,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();c.strokeStyle=edge;c.lineWidth=1.5;c.stroke()}
P([[-13,5],[-29,9],[-42,2],[-48,-7],[-44,8],[-34,16],[-15,16]],shadow);P([[-20,9],[-34,11],[-43,5],[-35,14]],skin,null);
glow(c,-47,-6,13,'#ff9b42',.55);P([[-51,1],[-55,-9],[-48,-7],[-46,-19+Math.sin(t*9)*3],[-40,-7],[-42,2]],'#e76c38');P([[-49,0],[-47,-9],[-44,0]],cream,null);
function wing(x,y,f){P([[x,y],[x-7,y-13-flap*f],[x-23-(young?0:8),y-20-flap*f],[x-19,y-8],[x-26,y-4],[x-12,y+1],[x-13,y+7]],shadow);P([[x-3,y],[x-8,y-11-flap*f],[x-21-(young?0:8),y-17-flap*f],[x-16,y-7],[x-11,y+3]],'#b95a48');line(c,x-8,y-11-flap*f,x-11,y+3,lit,1)}
wing(3,-8,.6);oval(-5,7,young?17:21,young?15:14,skin);oval(0,12,11,9,cream);
for(let j=0;j<2;j++){let xx=-13+j*18;oval(xx,19,7,5,shadow);for(let i=0;i<2;i++)P([[xx+i*4,20],[xx+3+i*4,20],[xx+2+i*4,24]],cream,null)}
wing(-9,-4,1);
const hx=young?10:15,hy=young?-10:-13;oval(hx,hy,young?20:19,young?18:17,skin);
P([[hx-15,hy-10],[hx-19,hy-24-(young?0:5)],[hx-7,hy-17],[hx-4,hy-11]],cream);P([[hx+2,hy-15],[hx+1,hy-25-(young?0:6)],[hx+11,hy-17],[hx+12,hy-12]],cream);
oval(hx+13,hy+5,young?13:16,9,lit);rect(c,hx+20+(young?0:3),hy+1,3,2,edge);
oval(hx+3,hy-3,young?8:6,young?10:7,edge);oval(hx+4,hy-3,young?5:4,young?7:5,'#ffce68');rect(c,hx+5,hy-6,3,4,edge);rect(c,hx+2,hy-8,3,3,'#fff');
if(!young)line(c,hx-4,hy-11,hx+9,hy-8,shadow,3);else{rect(c,hx-7,hy+7,5,3,'#ef9a83');line(c,hx+12,hy+10,hx+19,hy+9,shadow,1)}
if(charge>0)glow(c,hx+24,hy+5,15,'#ffab4d',charge*.7);c.restore()}
const dragonAtlases=['ember','frost','terra','volt','umbra','solara','axiom','abyss','astral','fae','hydra'].map(name=>{const img=new Image();img.src=new URL('../phaser-demo/'+name+'-atlas.png',import.meta.url);return img});
const dragonSizes=[60,82,112,158,190];
// One atlas unit maps to one Frostveil BP unit, or 0.4 lesson units.
// Keep the combat coordinate transform intact for movement and targeting.
const partyScale=Object.freeze({wizardX:1.08,wizardY:1.22,dragon:1});
const combatScale=1.35;
const dragonMouths=[[[161,106],[388-200,96],[582-400,90],[789-600,100],[986-800,116]],[[149,99],[390-200,89],[588-400,75],[781-600,88],[989-800,106]],[[153,101],[384-200,90],[579-400,89],[785-600,100],[987-800,116]],...[[[161,102],[161,88],[170,91],[174,93],[177,112]],[[167,114],[181,91],[181,79],[181,93],[181,112]],[[156,100],[177,81],[172,91],[184,98],[170,107]],[[165,114],[177,95],[177,84],[184,102],[181,107]],[[163,102],[172,84],[174,98],[184,105],[184,98]],[[165,109],[179,105],[184,98],[184,93],[179,105]],[[167,128],[181,105],[181,109],[184,105],[184,114]],[[161,123],[179,100],[184,93],[174,98],[165,123]]]];
const dragonFrames=new Map();
function dragonTextureReady(){const img=dragonAtlases[config.element];return !!(img&&img.complete&&img.naturalWidth&&img.naturalHeight)}
function dragonFrame(k,n){const key=k+':'+n;if(dragonFrames.has(key))return dragonFrames.get(key);const img=dragonAtlases[k];if(!img.complete||!img.naturalWidth)return null;
if(img.naturalWidth===1000&&img.naturalHeight===200){const f={img,x:(n-1)*200,y:0,w:200,h:200,dx:0,dy:0,dw:1,dh:1};dragonFrames.set(key,f);return f}
const boundaries=cuts[k-3],left=boundaries[n-2]||[[0,0],[0,723]],right=boundaries[n-1]||[[2172,0],[2172,723]];
const x=Math.min(...left.map(p=>p[0])),end=Math.max(...right.map(p=>p[0])),w=end-x,h=img.naturalHeight;
const cv=document.createElement('canvas');cv.width=w;cv.height=h;const ctx=cv.getContext('2d',{willReadFrequently:true});
ctx.save();ctx.beginPath();for(const [px,py] of [...left,...right.slice().reverse()])ctx.lineTo(px-x,py);ctx.closePath();ctx.clip();ctx.drawImage(img,-x,0);ctx.restore();
let l=w,r=0,top=h,b=0;try{const data=ctx.getImageData(0,0,w,h).data;for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++)if(data[(yy*w+xx)*4+3]>40){l=Math.min(l,xx);r=Math.max(r,xx);top=Math.min(top,yy);b=Math.max(b,yy)}}catch(e){l=0;r=w-1;top=0;b=h-1}if(r<l||b<top){l=0;r=w-1;top=0;b=h-1}const fw=r-l+1,fh=b-top+1,scale=.98/Math.max(fw,fh),dw=fw*scale,dh=fh*scale;const f={img:cv,x:l,y:top,w:fw,h:fh,dx:(1-dw)/2,dy:1-dh,dw,dh};dragonFrames.set(key,f);return f}

function dragonMouthOffset(sz){const p=dragonMouths[config.element]?.[config.growth-1]||[170,110];return [(p[0]/200-.5)*sz,(p[1]/200-.5)*sz]}
function texturedDragon(c,x,y,t,charge,plant=false){if(!dragonTextureReady())return false;const n=config.growth,k=config.element,sz=dragonSizes[n-1],sway=reduced?0:Math.sin(t*16)*charge*3,col=elements[k][3];c.save();c.translate(x+sway,y);c.imageSmoothingEnabled=false;if(!reduced){const pivot=plant?sz*(k<3?.485:.5):0;c.translate(0,pivot);c.scale(1+Math.sin(t*2.5)*.009,1+Math.sin(t*2.5)*.012);c.translate(0,-pivot);}if(charge>0)glow(c,0,0,sz*.7,col,charge*.6);const f=dragonFrame(k,n);if(f)c.drawImage(f.img,f.x,f.y,f.w,f.h,(-.5+f.dx)*sz,(-.5+f.dy)*sz,f.dw*sz,f.dh*sz);
if(n>=4&&!reduced){const opacity=c.globalAlpha;for(let j=0;j<n*2;j++){let f=(t*.7+j/(n*2))%1,px=-sz*.3+Math.sin(j*7+t)*sz*.35,py=sz*.3-f*sz;c.globalAlpha=opacity*(1-f);if(k===0){rect(c,px,py,2,2,'#ffb34d')}else if(k===1){line(c,px-2,py,px+2,py,col,1);line(c,px,py-2,px,py+2,col,1)}else{poly(c,[[px-2,py],[px,py-3],[px+3,py],[px,py+2]],col)}}}
c.restore();return true;}
function ally(c,x,y,t,charge=0,plant=false){if(texturedDragon(c,x,y,t,charge,plant))return;if(config.element===0){if(config.growth<=2)emberBaby(c,x,y,t,charge);else emberDrake(c,x,y,t,charge);return;}
const n=config.growth,k=config.element,e=elements[k],dark=config.element===0&&config.growth>=3?'#272435':e[1],mid=config.element===0&&config.growth>=4?'#633a3c':e[2],light=e[3],outline='#141c29',g=(n-1)/4,baby=n===1,terra=k===2,frost=k===1;
const scale=[.77,.91,1.04,1.08,1.12][n-1], flap=Math.sin(t*(baby?9:terra?3.5:5.5))*(baby?7:13), bob=Math.sin(t*(terra?2.5:4))* (baby?5:3);
c.save();c.translate(Math.round(x),Math.round(y+bob));c.scale(scale,scale);
const P=(pts,col,edge=outline)=>poly(c,pts,col,edge);
const gem=(xx,yy,w,h)=>{P([[xx,yy-h],[xx+w,yy],[xx,yy+h],[xx-w,yy]],mid);P([[xx,yy-h],[xx,yy+h],[xx-w,yy]],light,null)};
const B=terra?24+g*15:frost?17+g*17:18+g*12,Hd=baby?17:13+g*2, hx=B*.65+g*(frost?18:9),hy=-9-g*(frost?25:12);
if(n>=3||charge>0)glow(c,0,-8,42+n*5,light,charge*.6+g*.18);
// articulated tail, with species-specific tip
let tx=-B-22-g*17,ty=8+Math.sin(t*4)*7;
P([[-B+5,0],[-B-12,5],[tx+8,ty-6],[tx,ty-13],[tx+3,ty+2],[-B-10,16],[-B+5,13]],dark);
P([[-B,5],[-B-12,9],[tx+5,ty-2],[-B-10,12]],mid,null);
if(k===0){glow(c,tx,ty-9,17, '#ff853b',.55);P([[tx-7,ty],[tx-11,ty-10],[tx-4,ty-8],[tx-1,ty-23],[tx+5,ty-11],[tx+7,ty-3],[tx,ty+4]],'#ef783a');P([[tx-3,ty],[tx,ty-13],[tx+3,ty-3]],'#ffe6a0',null)}
else if(frost){gem(tx,ty-7,5+g*3,10+g*5)}else{P([[tx-9,ty-7],[tx-5,ty-14],[tx+5,ty-13],[tx+10,ty-5],[tx+4,ty+4],[tx-6,ty+3]],'#66775a');gem(tx,ty-7,4,6)}
// wings: pointed bat membranes, ice blades or broad stone-feather fans
function wing(back){c.save();c.translate(back?7:-7,back?-7:0);const w=(baby?19:31+g*(frost?27:terra?16:22))*(back?.76:1),h=(baby?20:30+g*18)+flap*(back?.7:1);if(back)c.globalAlpha=.78;
if(k===0){P([[0,0],[-9,-h*.72],[-w,-h],[-w+5,-h*.45],[-w-7,-h*.22],[-w*.52,-h*.1],[-w*.55,8],[-7,13]],dark);P([[-4,1],[-10,-h*.68],[-w+3,-h+5],[-w+9,-h*.44],[-w*.48,-h*.08],[-w*.49,5]],'#a7473b');line(c,-10,-h*.68,-w*.49,5,'#ed9761',1);line(c,-10,-h*.68,-w+9,-h*.44,'#ed9761',1)}
else if(frost){P([[0,3],[-5,-h*.62],[-w*.75,-h-8],[-w*.72,-h*.55],[-w-10,-h*.42],[-w*.63,-h*.18],[-w*.83,3],[-w*.32,1],[-7,12]],dark);for(let j=0;j<3;j++){let xx=-w*(.48+j*.19),yy=-h*(.92-j*.29);P([[-5,-3],[xx,yy],[xx+5,yy+14],[-9,9]],j%2?mid:light,dark)}}
else{P([[0,5],[-5,-h*.75],[-w*.55,-h],[-w,-h*.76],[-w-3,-h*.32],[-w*.8,5],[-w*.35,13]],dark);for(let j=0;j<4;j++){let xx=-w*(.28+j*.19),yy=-h*(.8-j*.12);P([[xx+7,yy-4],[xx-5,yy],[xx-8,yy+15],[xx+1,yy+23],[xx+10,yy+11]],j%2?'#64794e':mid,dark);line(c,xx-4,yy+2,xx+5,yy+8,light,1)}}c.restore()}
wing(true);
// faceted torso and segmented belly
P([[-B,0],[-B+5,-12],[-7,-17-g*5],[12,-12],[B+6,-3],[B+5,12],[8,19],[-B+5,16]],dark);
P([[-B+3,0],[-B+9,-10],[-6,-14-g*5],[12,-9],[B+2,0],[B-1,10],[6,15],[-B+7,12]],mid,null);
P([[-B+8,8],[0,4],[B+1,1],[B-2,12],[7,18],[-B+8,14]],light,null);
for(let j=0;j<4;j++)line(c,-B+9+j*(B*.43),8,-B+13+j*(B*.43),15,dark,1);
for(let j=0;j<(baby?3:8);j++){let xx=-B+8+j*(B*1.35/(baby?3:8)),yy=-8+(j%2)*5;if(terra){P([[xx-4,yy],[xx,yy-4],[xx+5,yy],[xx+3,yy+5],[xx-3,yy+5]],'#566a4b',dark)}else{line(c,xx-3,yy,xx,yy+3,light,1);line(c,xx,yy+3,xx+3,yy,light,1)}}
// paws with claws
for(let j=0;j<2;j++){let xx=-B*.55+j*B*.9;P([[xx-4,8],[xx+5,9],[xx+6,17],[xx+12,20],[xx+1,22],[xx-5,17]],dark);P([[xx-2,10],[xx+3,11],[xx+4,17],[xx,18]],mid,null);for(let z=0;z<2;z++)P([[xx+3+z*4,19],[xx+6+z*4,19],[xx+5+z*4,23]],light,null)}
// Evolution-specific shoulder armour, mineral veins and elemental markings.
if(n>=2){for(let j=0;j<(n===2?2:n===3?3:4);j++){let xx=-B+10+j*B*.43,yy=-8+(j%2)*5;
if(terra){P([[xx-8,yy],[xx-5,yy-9-n],[xx+5,yy-11],[xx+10,yy-3],[xx+5,yy+8],[xx-5,yy+6]],n>=4?'#53644e':'#78876a');P([[xx-5,yy-8],[xx+5,yy-10],[xx+8,yy-4],[xx,yy-2]],'#a4ad85',null);if(n>=3)gem(xx,yy-8,4+n*.5,7+n*2);if(n>=4)line(c,xx-5,yy+3,xx+5,yy-1,'#d9b66b',2)}
else if(frost){P([[xx-6,yy+6],[xx-8,yy-3],[xx,yy-12-n*2],[xx+8,yy-2],[xx+5,yy+7]],mid);P([[xx,yy-12-n*2],[xx,yy+4],[xx-8,yy-3]],light,null)}
else if(n>=3){P([[xx-7,yy-5],[xx+4,yy-8],[xx+9,yy],[xx+4,yy+8],[xx-7,yy+5]],'#302735');line(c,xx-5,yy-4,xx+1,yy+1,'#ff9b49',2);line(c,xx+1,yy+1,xx+5,yy-4,'#ffce73',1)}}}
wing(false);
// neck and sculpted head, baby has rounded cheek and shorter muzzle
P([[B*.2,3],[B*.25,-11],[hx-8,hy-9],[hx+5,hy+2],[B+5,12]],dark);
P([[B*.35,1],[B*.4,-9],[hx-6,hy-6],[hx+3,hy+2],[B+1,8]],mid,null);
const muzzle=baby?8:13+g*5;
P([[hx-Hd,hy+2],[hx-Hd+2,hy-Hd*.65],[hx-5,hy-Hd],[hx+7,hy-Hd+1],[hx+Hd,hy-5],[hx+Hd+muzzle,hy-1],[hx+Hd+muzzle-1,hy+7],[hx+9,hy+12],[hx-6,hy+11]],dark);
P([[hx-Hd+3,hy],[hx-Hd+5,hy-Hd*.62],[hx-4,hy-Hd+3],[hx+6,hy-Hd+4],[hx+Hd-2,hy-3],[hx+Hd+muzzle-3,hy+1],[hx+Hd+muzzle-4,hy+5],[hx+8,hy+9],[hx-5,hy+8]],mid,null);
P([[hx+1,hy+5],[hx+Hd+muzzle-3,hy+4],[hx+8,hy+10],[hx-4,hy+8]],light,null);
rect(c,hx+Hd+muzzle-5,hy,3,2,dark);line(c,hx+9,hy+5,hx+Hd+muzzle-3,hy+5,dark,1);
for(let j=0;j<2;j++){let xx=hx-10+j*9,yy=hy-Hd*.7,hh=baby?6:11+g*10;if(k===0){P([[xx-3,yy],[xx-9-g*8,yy-hh],[xx+1,yy-hh*.55],[xx+5,yy]],light)}else if(frost){P([[xx-4,yy],[xx-3,yy-hh],[xx+3,yy-hh-3],[xx+7,yy-5],[xx+4,yy]],light)}else{P([[xx-5,yy],[xx-7,yy-hh*.6],[xx-1,yy-hh],[xx+5,yy-hh*.55],[xx+6,yy]],'#b3b68a');if(!baby)gem(xx,yy-hh*.5,3,5)}}
// Mature species-specific crowns, facial armour and crests.
if(n>=3){
if(k===0){for(let j=0;j<n-1;j++){let xx=hx-13+j*7,yy=hy-Hd+4;P([[xx-4,yy+3],[xx-9-n*2,yy-8-n*3],[xx+1,yy-5],[xx+5,yy+4]],n>=4?'#40303b':'#c88155');line(c,xx-4,yy-4,xx,yy+1,'#ffad64',1)}if(n===5){for(let j=0;j<5;j++){let xx=hx-18-j*5,yy=hy-10+j*5;glow(c,xx,yy,14,'#ff7435',.65);P([[xx-7,yy+7],[xx-11,yy-10-Math.sin(t*8+j)*5],[xx,yy-4],[xx+4,yy+7]],j%2?'#ffb64e':'#d85b35',null)}}}
else if(frost){for(let j=0;j<n;j++){let xx=hx-13+j*6,yy=hy-Hd+3;gem(xx,yy-5-(j%2)*4,3+n*.45,7+n*2)}if(n>=4){P([[hx-12,hy+1],[hx-24,hy-8],[hx-17,hy+9],[hx-5,hy+12]],light,dark);P([[hx-9,hy+8],[hx-20,hy+22],[hx+1,hy+13]],mid,dark)}}
else{P([[hx-Hd,hy-5],[hx-Hd-8,hy-15],[hx-Hd-5,hy-24],[hx-3,hy-13],[hx+1,hy-5]],'#77816a');if(n>=4){gem(hx-9,hy-Hd-5,6,13);P([[hx-16,hy+4],[hx-22,hy+12],[hx-10,hy+17],[hx+2,hy+9]],'#647b4b');}if(n===5){gem(hx+2,hy-Hd-7,7,16);line(c,hx-12,hy+7,hx-6,hy+2,'#e2c77d',2)}}
}
const eye=baby?8:5;P([[hx+3,hy-7],[hx+3+eye,hy-8],[hx+5+eye,hy-3],[hx+3+eye,hy+1],[hx+3,hy]],outline);rect(c,hx+5,hy-6,eye-2,eye-2,k===0?'#ffcc6e':frost?'#b5faff':'#d9f88b');rect(c,hx+6,hy-6,2,2,'#fff');rect(c,hx+5+eye*.5,hy-4,2,eye-3,outline);
if(baby){rect(c,hx+1,hy+3,5,2,k===0?'#ef9a76':frost?'#a9d9e9':'#b4c58b')}
if(n>=2){for(let j=0;j<n+1;j++){let xx=-B+5+j*(B/(n+1)),yy=-11-g*5;if(frost)gem(xx,yy,3+g*2,5+g*7);else if(terra)P([[xx-4,yy+4],[xx-3,yy-5-g*5],[xx+3,yy-8-g*5],[xx+6,yy+3]],'#a2bd72');else P([[xx-4,yy+4],[xx-7,yy-8-g*7],[xx+5,yy+2]],'#f5a15a')}}
if(n>=4){for(let j=0;j<n+2;j++){let a=t*(terra?.65:1.6)+j*TAU/(n+2),xx=Math.cos(a)*(B+27),yy=Math.sin(a)*25;if(k===0){glow(c,xx,yy,8,'#ff8a36',.6);rect(c,xx,yy,2,3,light)}else if(frost){line(c,xx-3,yy,xx+3,yy,light);line(c,xx,yy-3,xx,yy+3,light)}else{P([[xx-4,yy],[xx,yy-5],[xx+5,yy-1],[xx+2,yy+4]],mid)}}}
if(n===5){c.save();c.globalAlpha=.6;if(k===0){for(let j=0;j<7;j++){let xx=-B-12-j*4,yy=5+Math.sin(t*6+j)*8;glow(c,xx,yy,12,'#ff7735',.7);P([[xx-7,yy],[xx,yy-9],[xx+4,yy+4]],'#ffb14c',null)}}else if(frost){for(let j=0;j<4;j++){let xx=-B-12-j*7,yy=5+Math.sin(t*3+j)*10;gem(xx,yy,3,9)}}else{for(let j=0;j<3;j++){let a=t*.6+j*TAU/3,xx=Math.cos(a)*(B+24),yy=Math.sin(a)*34;P([[xx-8,yy-4],[xx,yy-10],[xx+9,yy-3],[xx+5,yy+7],[xx-5,yy+8]],'#69785d');gem(xx,yy-3,4,6)}}circle(c,0,-5,B+27,light,1);for(let j=0;j<6;j++){let a=j*TAU/6-t*.4;gem(Math.cos(a)*(B+27),-5+Math.sin(a)*(B+27),2,4)}c.restore()}
c.restore()}
function doorPair(c,t){
 const charge=ease(span(t,.25,1.25)),fade=1-ease(span(t,1.8,2.2)),profile=staffProfile(),book=bookProfile(),col=profile.color,m=reduced?0:t;
 const grounded=dragonTextureReady(),n=config.growth,sz=[60,82,112,158,190][n-1],hx=85,dx=grounded?(n>=4?236-sz/2:124+sz/2):170,dy=grounded?285-sz/2:206;
 const ax=grounded?dx:dx+n*3,ay=grounded?dy:dy-n*5,mx=grounded?dx+dragonMouthOffset(sz)[0]:ax+28,my=grounded?dy+dragonMouthOffset(sz)[1]:ay-8;
 let tip;const drawWizard=()=>{c.save();c.translate(hx+swayIdle,285);c.scale(1.08,1.22);tip=wizard(c,0,0,idleTime||t,charge*fade,false);c.restore()},drawDragon=()=>ally(c,ax,ay,t,charge*fade);
 if(grounded){c.save();c.fillStyle='#080b1577';c.beginPath();c.ellipse(dx,285,sz*.36,Math.max(4,sz*.045),0,0,TAU);c.fill();c.restore()}
 if(grounded&&n>=4){drawDragon();drawWizard()}else{drawWizard();drawDragon()}
 const x=hx+tip.x*1.08,y=285+tip.y*1.22;
 if(t>.25&&t<1.55){const a=charge*(1-ease(span(t,1.15,1.55)));glow(c,x,y,(16+profile.power*7)*(reduced?1:.8+.2*Math.sin(t*17)),col,a*.85);combatRune(c,x,y,15+charge*(17+book.tier*3),m*2,book,a,reduced);
 for(let i=0;i<12+book.tier*2;i++){let k=i*TAU/(12+book.tier*2)+m*2.6,rr=(55-i%3*7)*(1-.38*charge);c.save();c.globalAlpha=a;rect(c,x+Math.cos(k)*rr,y+Math.sin(k)*rr,2+i%2,2+i%2,book.color);c.restore()}}
 if(t>.5&&t<1.55){const a=ease(span(t,.5,.8))*(1-ease(span(t,1.25,1.55)));c.save();for(let i=0;i<12;i++){const u=reduced?i/12:((t*1.5+i/12)%1),px=lerp(x,ax,u),py=lerp(y,ay-12,u)-12*Math.sin(u*Math.PI);c.globalAlpha=a*Math.sin(u*Math.PI);glow(c,px,py,7,book.color,a*.6);rect(c,px,py,2+i%2,2+i%2,i%2?col:book.color)}c.restore();glow(c,mx,my,15+profile.power*4,col,a*.7)}
 if(t>=1.55&&t<2.4){const p=ease(span(t,1.55,2.1)),a=1-ease(span(t,2.1,2.4));staffBeam(c,mx,my,320,174,t,p,a,{...profile,power:Math.min(7,profile.power*.75+n*.45)},reduced);runeTrail(c,mx,my,320,174,t,p,a,reduced)}
 // Door receives ordinary light and sparks, never an enemy rune seal or damage.
 if(t>=2.1&&t<3.1){const a=t-2.1;glow(c,320,174,65,col,Math.max(0,1-a));sparks(c,320,174,a,24,col,77,55)}
 if(t>2.15&&t<5.9){let p=span(t,2.15,5.9),strength=Math.sin(Math.PI*p);for(let j=0;j<22;j++){let f=(p*1.8+j/22)%1,xx=320+Math.sin(j*17.1)*45*f,yy=174+f*103;c.save();c.globalAlpha=(1-f)*strength*.65;rect(c,xx,yy,2+j%3,2+j%3,'#ffe2a0');c.restore()}}
}
function vault(c,t){let p=ease(span(t,2.1,4.3)),charge=ease(span(t,.3,2));let x=320,y=152;glow(c,x,y,130,'#ffca64',p*.85);rect(c,225,75,190,209,'#0a1220');const grad=c.createLinearGradient(0,85,0,284);grad.addColorStop(0,'#fff0b0');grad.addColorStop(.4,'#d6a34e');grad.addColorStop(1,'#493422');c.fillStyle=grad;c.fillRect(232,84,176,200);c.save();c.beginPath();c.rect(232,84,176,200);c.clip();for(let side of [-1,1]){let X=side===-1?232-90*p:320+90*p;rect(c,X,84,88,200,'#343d4c');rect(c,X+3,87,82,194,'#546175');rect(c,X+7,91,74,186,'#2a3545');for(let j=0;j<5;j++){rect(c,X+10,96+j*36,68,32,'#374354');rect(c,X+10,96+j*36,68,2,'#657083');}rect(c,X+(side===-1?73:10),170,6,13,'#b79b65');for(let j=0;j<3;j++){let a=clamp((charge-j*.24)*3);let xx=X+44,yy=122+j*53;glow(c,xx,yy,32,'#ffc66a',a*.6);c.save();c.globalAlpha=a;poly(c,[[xx,yy-10],[xx+8,yy],[xx,yy+10],[xx-8,yy]],null,'#ffe4a1');line(c,xx-4,yy,xx+4,yy,'#ffe4a1',2);c.restore()}}c.restore();rect(c,218,73,14,213,'#222e40');rect(c,408,73,14,213,'#222e40');rect(c,218,66,204,15,'#505c70');rect(c,220,70,200,3,'#83847e');rect(c,218,281,204,6,'#92917b');if(p>.01){c.save();c.globalAlpha=p*.24;poly(c,[[320-88*p,84],[320+88*p,84],[535,360],[105,360]],'#ffda80');c.restore();for(let i=0;i<26;i++){let a=rand(i+52),X=320+(a-.5)*180*p,Y=284-((t*18+rand(i+8)*100)%100);rect(c,X,Y,2,2,'#f3d89a')}sparks(c,320,278,t-2.1,35,'#d2b18b',120,80)}doorPair(c,t);if(t>4.2){let a=ease(span(t,4.2,4.8));c.save();c.globalAlpha=a;txt(c,'GATE UNSEALED',320,51,16,'#ffe6a9','center');c.restore()}}
// Primary staff effects only. Rune enchantments can be layered on this renderer later.
function staffBeam(c,x,y,X,Y,t,progress,alpha,profile,reduce=false){
 const {family:f,color:col,power,id}=profile,dx=X-x,dy=Y-y,len=Math.max(1,Math.hypot(dx,dy)),nx=-dy/len,ny=dx/len;
 const motion=reduce?0:t, width=1.6+power*1.5, end=clamp(progress);
 function point(u,offset=0){return [x+dx*u+nx*offset,y+dy*u+ny*offset]}
 function trace(pts,color,w,a){c.globalAlpha=alpha*a;c.strokeStyle=color;c.lineWidth=w;c.beginPath();pts.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py));c.stroke()}
 function wave(u,lane=0){const envelope=Math.sin(Math.PI*u)*Math.sin(Math.PI*Math.min(1,u/Math.max(.001,end)));const a=u*(17+id%4*2)-motion*11+lane;
 if(f==='lightning')return envelope*(rand(Math.floor(u*31)+Math.floor(motion*22)*29+id)-.5)*(24+power*5);
 if(f==='nature'||f==='water'||f==='wind')return envelope*Math.sin(a)*(7+power*2);
 if(f==='void')return envelope*Math.sin(a*.7)*(5+power);
 if(f==='time')return envelope*Math.sin(a*1.7)*(4+power);
 if(f==='fire'||f==='frostfire')return envelope*Math.sin(a)*(3+power);
 return 0;}
 c.save();c.lineCap='round';c.lineJoin='bevel';
 const pts=Array.from({length:33},(_,i)=>{const u=end*i/32;return point(u,wave(u))});
 trace(pts,col,width*3,.14);
 if(f==='frost'||f==='earth'||f==='frostfire'){
 trace(pts,col,width*.55,.65);
 for(let i=0;i<5+power;i++){const u=end-i*.085;if(u<=0)continue;const [px,py]=point(u,wave(u));const a=Math.atan2(dy,dx);c.save();c.translate(px,py);c.rotate(a);c.globalAlpha=alpha*(1-i/(8+power));const z=3+power;
 poly(c,[[z*1.8,0],[0,-z],[-z*1.5,0],[0,z]],f==='frostfire'&&i%2?'#88e4ff':col,f==='earth'?'#735b45':'#e5fbff');c.restore();}
 }else{
 trace(pts,col,width,.9);trace(pts,f==='void'?'#211331':'#fff7e9',Math.max(1,width*.28),.95);
 if(f==='lightning'){for(let i=1;i<=3;i++){let u=end*i/4;trace([point(u,wave(u)),point(u+.025*end,wave(u)+15+i*3),point(u+.09*end,wave(u)+7)],col,1.5,.8)}}
 if(['water','nature','wind','time','void'].includes(f)){let other=Array.from({length:33},(_,i)=>{const u=end*i/32;return point(u,-wave(u))});trace(other,col,Math.max(1,width*.4),.85)}
 if(f==='fire'){for(let i=1;i<=12;i++){let u=end*i/12;const [px,py]=point(u,wave(u)+(rand(i+id)-.5)*width*2);c.globalAlpha=alpha*.85;poly(c,[[px-7,py],[px+3,py-5],[px+9,py],[px,py+5]],i%2?col:'#ffd07c')}}
 if(f==='light'||(f==='arcane'&&power>=4)){for(const sign of [-1,1])trace(pts.map(([px,py],i)=>{const o=sign*Math.sin(i/32*Math.PI)*width*1.35;return [px+nx*o,py+ny*o]}),col,1.5,.8)}
 }
 const [ex,ey]=point(end,wave(end));c.globalAlpha=1;glow(c,ex,ey,9+power*5,col,alpha*.65);c.restore();
}
// One combined attack: charge -> synchronized beams -> damage and rune detonation.
// Shared elemental motifs, selected by cover theme rather than generic stars.


function runeMotif(c,f,r,t,col,tier){
 const L=(x,y,X,Y,w=1.7)=>line(c,x*r,y*r,X*r,Y*r,col,w),P=(pts,fill=null)=>poly(c,pts.map(([x,y])=>[x*r,y*r]),fill,col),C=(x,y,z,w=1.5)=>circle(c,x*r,y*r,z*r,col,w);
 const arms=(n,fn)=>{for(let i=0;i<n;i++){c.save();c.rotate(i*TAU/n);fn(i);c.restore()}};
 const curve=(pts,w=2)=>{c.beginPath();c.moveTo(pts[0][0]*r,pts[0][1]*r);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0]*r,pts[i][1]*r);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
 const spiral=(n,turn)=>arms(n,()=>{let p=[];for(let i=0;i<=30;i++){let u=i/30,k=u*turn,rr=.12+.78*u;p.push([Math.cos(k)*rr,Math.sin(k)*rr])}curve(p,2)});
 switch(f){
 case 'ice':arms(6,()=>{L(0,0,0,-.94,2);L(0,-.42,-.23,-.65);L(0,-.42,.23,-.65);if(tier>=2){L(0,-.69,-.16,-.84);L(0,-.69,.16,-.84)}if(tier>=4)P([[0,-.98],[.08,-.85],[0,-.72],[-.08,-.85]])});break;
 case 'fire':arms(tier>=4?5:3,()=>{P([[0,-.94],[.25,-.62],[.32,-.28],[.12,-.08],[-.12,-.22],[-.22,-.49],[-.06,-.38],[-.1,-.64]],col+'44');if(tier>=3)P([[0,-.65],[.12,-.37],[0,-.18],[-.08,-.35]],col+'88')});break;
 case 'nature':arms(tier>=3?6:4,()=>{curve([[0,0],[-.15,-.2],[-.2,-.45],[0,-.72],[.12,-.94]]);P([[-.18,-.45],[-.43,-.55],[-.35,-.76],[-.12,-.62]],col+'55');P([[0,-.72],[.27,-.83],[.24,-.55],[0,-.42]],col+'33')});break;
 case 'water':spiral(3,3.5);arms(tier+2,()=>{C(.76,0,.08);if(tier>=3)C(.92,.15,.04)});break;
 case 'void':case 'shadow':spiral(tier>=4?5:3,5.8);C(0,0,.19,3);break;
 case 'thunder':arms(tier>=3?6:4,()=>{P([[0,-.96],[-.16,-.48],[.03,-.52],[-.08,-.1],[.27,-.63],[.07,-.59]],col+'55')});break;
 case 'time':C(0,0,.88);C(0,0,.72);arms(12,i=>L(0,-.72,0,-.85,i%3?1:3));c.save();c.rotate(t*2);L(0,0,0,-.65,3);c.restore();c.save();c.rotate(t*.4+1);L(0,0,0,-.43,4);c.restore();break;
 case 'celestial':for(let i=0;i<(tier>=3?3:2);i++){c.save();c.rotate(i*1.1+t*.3);c.beginPath();c.ellipse(0,0,r*.94,r*.36,0,0,TAU);c.strokeStyle=col;c.lineWidth=1.5;c.stroke();C(.84*Math.cos(t+i),.33*Math.sin(t+i),.07,3);c.restore()}P([[0,-.35],[.08,-.08],[.35,0],[.08,.08],[0,.35],[-.08,.08],[-.35,0],[-.08,-.08]],col+'55');break;
 case 'crystal':arms(tier>=3?6:4,()=>{P([[0,-.94],[.14,-.68],[0,-.35],[-.14,-.68]],col+'44');L(0,-.94,0,-.35);L(-.14,-.68,.14,-.68)});break;
 case 'earth':arms(4,()=>{P([[-.2,-.92],[.2,-.92],[.3,-.65],[0,-.45],[-.3,-.65]],col+'44');L(-.2,-.92,0,-.45)});P([[0,-.3],[.3,0],[0,.3],[-.3,0]]);break;
 case 'solar':arms(tier>=3?12:8,()=>{P([[0,-.98],[.09,-.57],[-.09,-.57]],col+'66')});C(0,0,.48,3);C(0,0,.33);break;
 case 'bone':P([[-.42,-.5],[.42,-.5],[.55,-.1],[.3,.2],[.3,.45],[-.3,.45],[-.3,.2],[-.55,-.1]],col+'33');C(-.23,-.12,.12,3);C(.23,-.12,.12,3);L(-.18,.32,.18,.32);break;
 case 'dragon':arms(tier>=5?2:1,()=>{P([[.35,-.75],[.55,-.95],[.53,-.68],[.8,-.55],[.58,-.4],[.35,-.48],[.02,-.4],[-.25,-.15],[-.24,.2],[.05,.42],[.35,.25],[.32,.04],[.1,.12],[.22,-.1],[.52,.03],[.62,.36],[.37,.67],[-.04,.76],[-.5,.55],[-.68,.1],[-.5,-.38],[-.15,-.65],[.15,-.67],[.02,-.9]],col+'33');C(.53,-.58,.045,3)});break;
 default:P([[0,-.9],[.78,-.45],[.78,.45],[0,.9],[-.78,.45],[-.78,-.45]]);P([[0,-.65],[.56,.33],[-.56,.33]]);if(tier>=3)P([[0,.65],[.56,-.33],[-.56,-.33]]);
 }
}
function combatRune(c,x,y,r,t,b,a,reduce){if(config.book<0)return;
 if(a<=0||r<12)return;const tier=b.tier,f=runeFamilies[b.id],spin=reduce?0:t,col=b.color,rr=r*(.65+tier*.085);
 glow(c,x,y,rr*(1.2+tier*.1),col,a*(.12+tier*.045));
 c.save();c.translate(x,y);c.rotate(spin*(.16+tier*.08));c.globalAlpha=a;runeMotif(c,f,rr,spin,col,tier);c.restore();
 if(tier>=3){c.save();c.globalAlpha=a*.45;circle(c,x,y,rr*1.12,col,1);c.restore()}
 if(tier>=4){c.save();c.translate(x,y);c.rotate(-spin*.35);c.globalAlpha=a*.5;for(let i=0;i<8;i++){let k=i*TAU/8,px=Math.cos(k)*rr*1.15,py=Math.sin(k)*rr*1.15;poly(c,[[px,py-4],[px+4,py],[px,py+4],[px-4,py]],col)}c.restore()}
 if(tier===5){c.save();c.translate(x,y);c.rotate(-spin*.28);c.globalAlpha=a*.3;runeMotif(c,f,rr*1.38,spin,col,3);c.restore()}
}
function staffScene(c,t,reduce,h,target,idleTime=0,labWizard=null,dragonOpacity=1,pose={}){
 const idle=reduce?0:idleTime, swayIdle=Math.sin(idle*1.15)*1.8;
 const profile=staffProfile(),b=bookProfile(),col=profile.color,power=profile.power,hit=3;
 const charge=ease(span(t,.25,1.75)),fade=1-ease(span(t,2.8,3.45)),m=reduce?0:t;
 const X=target?.x??430,Y=target?.y??198,n=config.growth,sz=[60,82,112,158,190][n-1],grounded=dragonTextureReady(),hx=85,dx=grounded?(n>=4?236-sz/2:124+sz/2):170,dy=grounded?285-sz/2:206;
 if(!target)dragon(c,480,285,t,h,0);
 // Match the opening-door formation and mouth anchors exactly.
 const ax=grounded?dx:dx+n*3,ay=grounded?dy:dy-n*5;
 const [ox,oy]=dragonMouthOffset(sz);
 const sway=reduce?0:Math.sin(t*16)*charge*fade*3;
 const mouthX=grounded?dx+sway+ox*(reduce?1:1+Math.sin(t*2.5)*.009):ax+28;
 const mouthY=grounded?dy+oy*(reduce?1:1+Math.sin(t*2.5)*.012):ay-8;
 let tip;
 const drawWizard=()=>{c.save();c.translate(hx+(pose.offset||0),285-(pose.rise||0));c.scale(partyScale.wizardX,partyScale.wizardY);tip=labWizard?labWizard(c,t,charge*fade):wizard(c,0,0,pose.walkTime??(idleTime||t),charge*fade,pose.walking);c.restore()};
 const drawDragon=()=>{if(dragonOpacity<=0)return;c.save();c.globalAlpha*=dragonOpacity;ally(c,ax+swayIdle*.75,ay,idleTime||t,charge*fade);c.restore()};
 if(grounded){c.save();c.globalAlpha*=dragonOpacity;c.fillStyle='#080b1577';c.beginPath();c.ellipse(dx,285,sz*.36,Math.max(4,sz*.045),0,0,TAU);c.fill();c.restore()}
 if(grounded&&n>=4){drawDragon();drawWizard()}else{drawWizard();drawDragon()}
 const x=hx+(pose.offset||0)+tip.x*partyScale.wizardX,y=285+tip.y*partyScale.wizardY;
 if(t>.25&&t<2.05){const a=charge*(1-ease(span(t,1.65,2.05))),pulse=reduce?1:.8+.2*Math.sin(t*17);
 glow(c,x,y,(16+power*7)*pulse,col,a*.85);combatRune(c,x,y,15+charge*(17+b.tier*3),m*2,b,a,reduce);
 for(let i=0;i<12+b.tier*2;i++){let k=i*TAU/(12+b.tier*2)+m*2.6,rr=(55-i%3*7)*(1-.38*charge);c.save();c.globalAlpha=a;rect(c,x+Math.cos(k)*rr,y+Math.sin(k)*rr,2+i%2,2+i%2,b.color);c.restore()}
 }
 // Transfer magic as discrete motes, never a second attack beam.
 if(t>.65&&t<2.05){const a=ease(span(t,.65,1.05))*(1-ease(span(t,1.8,2.05)));c.save();for(let i=0;i<12;i++){const u=reduce?i/12:((t*1.5+i/12)%1),px=lerp(x,ax,u),py=lerp(y,ay-12,u)-12*Math.sin(u*Math.PI);c.globalAlpha=a*Math.sin(u*Math.PI);glow(c,px,py,7,b.color,a*.6);rect(c,px,py,2+i%2,2+i%2,i%2?col:b.color)}c.restore();glow(c,mouthX,mouthY,15+power*4,col,a*.7)}
 // Only the dragon attacks; staff defines its breath, rune book enchants it.
 if(t>=2.05&&t<3.38){const p=ease(span(t,2.05,hit)),a=1-ease(span(t,hit,3.38));staffBeam(c,mouthX,mouthY,X,Y,t,p,a,{...profile,power:Math.min(7,profile.power*.75+n*.45)},reduce);runeTrail(c,mouthX,mouthY,X,Y,t,p,a,reduce);}
 // The target seal blooms just before contact, then expands and shatters after damage.
 if(!target?.environment&&t>2.75&&t<3.65+b.tier*.28){const end=3.65+b.tier*.28,a=ease(span(t,2.75,3.08))*(1-ease(span(t,end-.55,end))),r=25+ease(span(t,2.75,3.45))*(20+b.tier*10)+ease(span(t,3.45,end))*b.tier*4;combatRune(c,X,Y,r,m,b,a,reduce);}
 if(t>=hit){const a=t-hit;if(!target?.environment)runeImpact(c,X,Y,a,reduce);glow(c,X,Y,80+power*10,b.color,Math.max(0,1-a*2));if(!target?.environment)ring(c,X,Y,a/(.5+b.tier*.12),b.color,35+b.tier*17);sparks(c,X,Y,a,25+power*7,col,profile.id*31,75+power*12);
 if(!target?.environment&&!reduce&&a<.15&&b.tier>=3){c.save();c.globalAlpha=(1-a/.15)*(.035+b.tier*.018);rect(c,0,0,W,H,b.color);c.restore()}
 if(!target?.environment&&a>.08&&a<1.9){c.save();c.globalAlpha=1-ease(span(a,1.2,1.9));txt(c,'−'+(target?.damage??combinedDamage()),X,Y-45-a*19,26,'#fff','center');if(b.id>=0)txt(c,bookNames[b.id].toUpperCase(),X,Y-27-a*19,10,b.color,'center');c.restore()}}
}
function combinedDamage(){return 80+staffProfile().power*45+bookProfile().tier*25+config.growth*20}
function draw(c,t,kind,reduce=false){t=clamp(t,0,D);c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle='#101827';c.fillRect(0,0,W,H);let hitT=kind==='time'?3.18:3.0;let h=kind==='door'?0:Math.max(0,1-Math.abs(t-hitT-.14)/.4);let freeze=kind==='frost'?ease(span(t,3,3.35))*(1-ease(span(t,4.0,4.45))):0;let stop=kind==='time'&&t>1.55&&t<3.1;let col=kind==='staff'?staffProfile().color:kind==='time'?'#74f3de':'#94d8ff';let worldT=stop?1.55:t;c.save();if(!reduce&&h>0)c.translate(Math.sin(t*91)*h*(kind==='staff'?1+bookProfile().tier*.7:4),Math.cos(t*77)*h*(kind==='staff'?.7+bookProfile().tier*.5:3));background(c,worldT,kind);
 if(kind==='door'){vault(c,t)}else if(kind==='staff'){staffScene(c,t,reduce,h)}else{
 let ch=ease(span(t,.35,1.8));let launch=span(t,2.3,hitT);let heroX=105+(kind==='time'?14:7)*Math.sin(Math.PI*launch);hero(c,heroX,285,t,ch*(1-ease(span(t,2.2,2.6))));dragon(c,480,285,worldT,h,freeze);
 if(t>.3&&t<2.55){let a=ch*(1-ease(span(t,2.2,2.55)));glow(c,156,223,70,col,a*.7);seal(c,156,223,18+25*ch,t,col,a);for(let i=0;i<18;i++){let theta=i*TAU/18+t*2.6;let r=(65-i%3*9)*(1-.45*ch);let X=156+Math.cos(theta)*r,Y=223+Math.sin(theta)*r;rect(c,X,Y,2+i%3,2+i%3,col)} }
 if(kind==='time'){
 if(t>1.5&&t<3.3){let a=ease(span(t,1.5,2))*(1-ease(span(t,3.05,3.3)));c.save();c.globalAlpha=a*.24;rect(c,0,0,W,H,'#307b8b');c.restore();glow(c,454,194,105,col,a*.28);seal(c,454,194,65,t,col,a*.9);seal(c,454,194,78,-t*.6,col,a*.5);if(t<2.55)txt(c,'TIME LOCK',454,99,11,'#baffef','center')}
 if(t>2.25&&t<hitT+.04){let p=ease(launch),X=lerp(156,427,p),Y=lerp(223,194,p);glow(c,X,Y,60,col,.9);poly(c,[[X+35,Y-25],[X+14,Y+8],[X-42,Y+24],[X-17,Y+1]],'#56c7c8');poly(c,[[X+35,Y-25],[X+7,Y+7],[X-23,Y+15],[X+2,Y-4]],'#f2fff6');for(let i=0;i<4;i++)line(c,X-40-i*13,Y+16+i*3,X-10,Y+4,col,2);if(t>2.9)bolt(c,156,223,X,Y,t,col)}
 }else{
 if(t>.45&&t<2.4){for(let i=0;i<6;i++){let a=i*TAU/6+t*2.4,r=52-23*ch;let X=156+Math.cos(a)*r,Y=223+Math.sin(a)*r;poly(c,[[X,Y-11],[X+5,Y],[X,Y+11],[X-5,Y]],'#b7efff','#4c94c7')}}
 if(t>2.25&&t<hitT+.08){let p=ease(launch),X=lerp(156,430,p),Y=lerp(223,198,p);glow(c,X,Y,62,col,.95);poly(c,[[X+47,Y-4],[X-16,Y-17],[X-44,Y-5],[X-17,Y+13]],'#70c4ef','#d4faff');poly(c,[[X+47,Y-4],[X-16,Y-3],[X-40,Y-5],[X-10,Y-12]],'#e6ffff');for(let i=0;i<7;i++)line(c,X-20-i*9,Y+Math.sin(i*3)*16,X-60-i*12,Y+Math.sin(i*3)*23,col,1.5)}
 if(freeze>.02){c.save();c.globalAlpha=freeze*.7;for(let i=0;i<9;i++){let X=415+rand(i+85)*145,Y=274-rand(i+66)*55;poly(c,[[X-10,Y],[X+2,Y-20-rand(i+16)*23],[X+10,Y]],'#8ddbf6','#c8f5ff')}c.restore()}
 }
 if(t>=hitT){let a=t-hitT;glow(c,430,198,125,col,Math.max(0,1-a*1.6));ring(c,430,198,a/1.0,col,140);ring(c,430,198,(a-.11)/1.2,'#e8ffff',105);sparks(c,430,198,a,85,col,kind==='time'?10:85,kind==='time'?155:125);if(kind==='frost')sparks(c,478,232,a-1.05,55,'#b8ecff',66,105);if(!reduce&&a<.18){c.save();c.globalAlpha=(1-a/.18)*.22;rect(c,0,0,W,H,'#dcffff');c.restore()}if(a>.12&&a<1.9){c.save();c.globalAlpha=1-ease(span(a,1.2,1.9));txt(c,kind==='time'?'−480':'−360',455,155-a*22,27,'#ffffff','center');txt(c,kind==='time'?'CHRONO BREAK':'FROZEN',455,172-a*20,10,col,'center');c.restore()}}
 }
 c.restore();
 // persistent game HUD
 rect(c,0,0,W,38,'#090e1cdd');line(c,0,38,W,38,'#4a566c');txt(c,'CHRONOSIA',16,15,10,'#d5b985');txt(c,kind==='door'?'THE CLOCKWORK GATE':'FROZEN CLOCK TOWER',16,29,12,'#e3e8f1');if(kind!=='door'){txt(c,'CLOCKWYRM',620,13,10,'#d5b985','right');rect(c,436,19,184,9,'#0b0d15');let hp=1-(kind==='staff'?combinedDamage()/1000:kind==='time'?.48:.36)*ease(span(t,hitT,hitT+.65));rect(c,438,21,180*hp,5,'#bd5969');rect(c,438,21,180*hp,1,'#f5a5a3')}
 rect(c,0,319,W,41,'#090e1ce8');line(c,0,319,W,319,'#4a566c');txt(c,kind==='door'?'GATE UNLOCK':kind==='staff'?'COMBINED SPELL':kind==='time'?'TIME RUPTURE':'FROST LANCE',16,335,12,'#f0e7d6');let p=kind==='door'?ease(span(t,.3,2)):ease(span(t,.35,1.8));for(let i=0;i<5;i++){rect(c,16+i*19,342,15,6,'#2c364d');if(p>(i+.25)/5)rect(c,16+i*19,342,15,6,kind==='door'?'#e1b977':col)}let phase=t<.35?'READY':t<(kind==='staff'?2.05:kind==='door'?1.55:2.15)?'CHARGING':kind==='door'?(t<4.3?'OPENING':t<6.1?'ADVANCING':'UNSEALED'):(t<hitT?'CASTING':t<4.6?'IMPACT':'COMPLETE');txt(c,phase,620,335,12,'#d4e0ec','right');txt(c,'VFX PROTOTYPE  /  '+(Math.min(100,Math.round(t/D*100)))+'%',620,349,9,'#8598b2','right');}

export {draw,config,growthNames,staffProfile,bookProfile};
export function motion(value){reduced=value}
export function party(c,loadout,t,target,idleTime=0,pose={}){
 Object.assign(config,loadout);
 reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 staffScene(c,t,reduced,0,target,idleTime,null,pose.dragonOpacity??1,pose);
}
// Independent portrait framing keeps even the smallest hatchling visible
// and avoids the combat formation's overlap at higher growth stages.
export function campPortrait(canvas,loadout){
 const previous={...config};Object.assign(config,loadout);
 try{
  canvas.width=360;canvas.height=190;const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
  // Use the actual combat formation, framed around the party rather than the enemy.
  // Uniform scaling preserves the in-game wizard/dragon size ratio.
  const n=config.growth,zoom=1.05;
  c.save();c.translate(158-110*zoom,174-285*zoom);c.scale(zoom,zoom);
  staffScene(c,0,true,0,{environment:true,x:430,y:198});
  c.restore();
  if(canvas.classList.contains('atlas-portrait')){
   const pixels=c.getImageData(0,0,360,190).data;let l=360,r=0,t=190,b=0;
   for(let y=0;y<190;y++)for(let x=0;x<360;x++)if(pixels[(y*360+x)*4+3]>32){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
   if(r>l&&b>t){const copy=document.createElement('canvas');copy.width=360;copy.height=190;copy.getContext('2d').drawImage(canvas,0,0);canvas.width=320;canvas.height=300;const w=r-l+1,h=b-t+1,k=Math.min(296/w,276/h);c.imageSmoothingEnabled=true;c.drawImage(copy,l,t,w,h,(320-w*k)/2,(300-h*k)/2,w*k,h*k);}
  }
 }finally{Object.assign(config,previous)}
}
export function dragonIcon(canvas,element,growth,evolution=false){
 const ctx=canvas.getContext('2d');const resolution=evolution?4:1;canvas.width=canvas.height=128*resolution;
 const previous={...config};Object.assign(config,{element,growth});
 try{const size=dragonSizes[growth-1],scale=evolution?110/dragonSizes[4]:110/size;
 ctx.save();ctx.scale(resolution,resolution);ctx.imageSmoothingEnabled=evolution;ctx.imageSmoothingQuality='high';ctx.translate(64,evolution?112-size*scale/2:64);ctx.scale(scale,scale);
 ally(ctx,0,0,0,0);ctx.restore();}finally{Object.assign(config,previous)}
}
// Wait for the actual image load as well as decode (some WebKit versions reject decode early).
// Never block startup on WebKit image decoding or a stalled offline request.
function imageReady(img){
 return new Promise(resolve=>{
  let done=false;
  const finish=()=>{if(done)return;done=true;clearTimeout(timer);img.removeEventListener('load',finish);img.removeEventListener('error',finish);resolve(!!img.naturalWidth)};
  const timer=setTimeout(finish,2500);
  img.addEventListener('load',finish);img.addEventListener('error',finish);
  if(img.complete)finish();
 });
}
export const wizardReady=Promise.all(walkingWizardAtlases.map(imageReady));
export const texturesReady=Promise.all([wizardReady,...[walkingStaffAtlas,staffAtlas,bookIdle,bookActive,...dragonAtlases].map(imageReady)]);

export function lootPortrait(canvas,kind,id,gender=0){
 canvas.width=canvas.height=160;const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
 const previous={...config};
 try{
 if(kind==='egg'){const colors=elements.find(e=>e[0]===id)||elements[0];c.save();c.translate(80,85);c.scale(.8,1);c.beginPath();c.ellipse(0,0,43,58,0,0,TAU);const g=c.createLinearGradient(-43,-58,43,58);g.addColorStop(0,colors[3]);g.addColorStop(1,colors[1]);c.fillStyle=g;c.fill();c.strokeStyle=colors[2];c.lineWidth=3;c.stroke();c.clip();for(let i=0;i<12;i++){c.fillStyle=colors[2];c.beginPath();c.ellipse(rand(i+8)*80-40,rand(i+30)*100-50,5,8,.4,0,TAU);c.fill()}c.restore();return}
 if(kind==='staff'){config.staff=Number(id);c.translate(80,88);c.scale(1.65,1.65);drawStaff(c,0,0,0);return}
 if(kind==='book'){config.book=Number(id);c.translate(80,80);c.scale(3.5,3.5);c.translate(32,28);drawBook(c,0,0);return}
 if(kind==='costume'){Object.assign(config,{costume:Number(id),gender,staff:0,book:-1});c.translate(80,140);c.scale(1.45,1.45);wizard(c,0,0,0,0,false)}
 }finally{Object.assign(config,previous)}
}

const rewardEggAtlas=new Image();
rewardEggAtlas.src=new URL('./assets/reward-atlas.webp',import.meta.url).href;
export function eggPortrait(canvas,name,cracked=false){
 const paint=()=>{if(!canvas.isConnected)return;canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');if(!rewardEggAtlas.naturalWidth)return
 const w=rewardEggAtlas.naturalWidth/6,h=rewardEggAtlas.naturalHeight;ctx.drawImage(rewardEggAtlas,(cracked?1:0)*w,0,w,h,0,0,256,256);
 const colors=elements.find(e=>e[0]===name)||elements[0],rgb=colors[2].slice(1).match(/../g).map(x=>parseInt(x,16)),im=ctx.getImageData(0,0,256,256),p=im.data;
 for(let i=0;i<p.length;i+=4){const R=p[i],G=p[i+1],B=p[i+2],max=Math.max(R,G,B),min=Math.min(R,G,B);if(!p[i+3])continue;const y=Math.floor(i/4/256),x=i/4%256;const gold=Math.max(0,Math.min(1,(R-B-25)/55))*Math.max(0,Math.min(1,(y-155)/35));const gem=Math.max(0,Math.min(1,(B-R-12)/35))*Math.max(0,Math.min(1,(y-155)/35));const edge=Math.max(0,Math.min(1,(y-205)/25));const mask=1-Math.max(gold,gem,edge);const l=(R*.299+G*.587+B*.114)/255;for(let k=0;k<3;k++){const tint=Math.min(255,rgb[k]*l*.95+255*Math.pow(l,3)*.45);p[i+k]=p[i+k]*(1-mask)+tint*mask}}ctx.putImageData(im,0,0);
 };paint();if(!rewardEggAtlas.complete)rewardEggAtlas.addEventListener('load',paint,{once:true});
}


// Walking Lab only: reuse the production costume, staff, rune and dragon artwork.
// No combat or camp render paths are changed.
export function walkingParty(c,loadout,seconds,amount=1,strength=1,atlas=null){
 Object.assign(config,loadout);
 const t=reduced?0:seconds, a=reduced?0:clamp(amount)*strength, phase=t*TAU*1.65;
 const n=config.growth, sz=dragonSizes[n-1], grounded=dragonTextureReady();
 const hx=154, dx=hx+(grounded?(n>=4?216-sz/2:104+sz/2):150)-65;
 const dy=grounded?285-sz/2:206-n*5;
 const heroX=hx+a*1.5*Math.sin(phase*.5), heroY=285-a*(.5+2.5*Math.abs(Math.sin(phase)));
 const dragonX=dx+a*1.6*Math.sin(phase*.5-.9), dragonY=dy-a*(.4+1.9*Math.abs(Math.sin(phase-.8)));
 const drawWizard=()=>{c.save();c.translate(heroX,heroY);c.rotate(a*(.014+.023*Math.sin(phase*.5)));c.scale(1.08,1.22);if(atlas?.naturalWidth&&amount>.12&&!reduced){
 const row=config.costume%5,col=config.gender*3+[0,1,2,1][Math.floor(t*6)%4];
 const x0=Math.round(col*atlas.naturalWidth/6),x1=Math.round((col+1)*atlas.naturalWidth/6),y0=Math.round(row*atlas.naturalHeight/5),y1=Math.round((row+1)*atlas.naturalHeight/5);
 const w=x1-x0,h=y1-y0,dw=100*w/h;
 c.imageSmoothingEnabled=true;c.drawImage(atlas,x0,y0,w,h,-dw/2,-100*230/256,dw,100);drawBook(c,t,0);
 }else wizard(c,0,0,t,0,false);c.restore()};
 const drawDragon=()=>ally(c,dragonX,dragonY,t,0);
 if(grounded){c.save();c.fillStyle='#080b1577';c.beginPath();c.ellipse(dx,285,sz*.36*(1-a*.045*Math.abs(Math.sin(phase-.8))),Math.max(4,sz*.045),0,0,TAU);c.fill();c.restore()}
 if(grounded&&n>=4){drawDragon();drawWizard()}else{drawWizard();drawDragon()}
}

// The staff sheet includes the gripping hand. Rotate its cuff at the sleeve
// and use that same transform for the orb, tracking beam and projectile launch.
// Measured from the left cuff edge in each of the 25 staff cells.
const gripX=[20,18,17,17,18, 19,18,18,17,15, 21,19,19,18,18, 19,19,19,21,19, 18,18,17,18,17];
const gripY=-32,gripScale=.98;
function walkingStaffTip(staff,p,angle){
 return {
  x:gripX[staff]+gripScale*(p.x*Math.cos(angle)-p.y*Math.sin(angle)),
  y:gripY+gripScale*(p.x*Math.sin(angle)+p.y*Math.cos(angle))
 };
}
export function walkingCastTip(staff,visual={}){
 if(!walkingStaffAtlas.naturalWidth)return null;
 const p=walkingStaffTip(staff,staffAnchor(staff),Math.PI/6),size=visual.wizard??1;
 return {x:size*partyScale.wizardX*p.x,y:(visual.boots||0)+size*partyScale.wizardY*p.y};
}

// Stance centres and boot baselines in each 256px cell. The sheets centre
// the whole silhouette including the cape and hair. Mirror at the stance
// instead so the body stays over its collision point when turning.
// Each row is a costume, with three walk poses per character.
const walkAnchors=[
 [[146,225], [143,224], [146,223], [153,225], [145,225], [151,225]],
 [[144,224], [134,223], [141,224], [161,225], [158,224], [154,224]],
 [[146,223], [135,224], [142,223], [153,224], [150,224], [151,224]],
 [[143,223], [133,223], [140,223], [151,224], [143,223], [149,224]],
 [[144,223], [138,224], [138,223], [153,225], [151,224], [149,224]],
 [[152,230], [155,229], [152,230], [164,230], [160,230], [162,230]],
 [[144,229], [143,230], [139,230], [154,230], [160,230], [156,230]],
 [[144,230], [151,229], [145,229], [158,229], [156,230], [159,230]],
 [[156,229], [153,229], [152,230], [162,229], [160,229], [161,229]],
 [[142,230], [149,229], [140,230], [154,229], [159,229], [156,230]],
 [[145,230], [138,229], [142,230], [155,230], [147,229], [156,230]],
 [[139,230], [137,230], [138,230], [152,230], [146,230], [146,230]],
 [[135,230], [134,230], [136,230], [146,230], [142,230], [143,230]],
 [[148,230], [137,229], [145,230], [163,229], [151,229], [159,230]],
 [[148,229], [141,229], [144,230], [153,229], [153,230], [155,230]],
 [[141,229], [140,227], [143,229], [152,229], [150,229], [158,230]],
 [[141,228], [135,227], [143,228], [146,230], [142,229], [148,230]],
 [[140,228], [137,228], [142,228], [152,229], [151,229], [159,230]],
 [[146,227], [146,227], [145,226], [156,227], [151,228], [159,228]],
 [[150,228], [149,224], [152,229], [159,228], [153,227], [165,228]],
];
export function walkingAction(c,loadout,t,atlas,state){
 Object.assign(config,loadout);
 const {x,face,jump,moving,summoned,attack,attackTime,version}=state;
 const n=config.growth,sz=dragonSizes[n-1],grounded=dragonTextureReady();
 c.save();const floor=state.floorY??277;c.translate(x,floor-jump);c.scale(face*combatScale,combatScale);
 const dx=grounded?(n>=4?216-sz/2:104+sz/2)-65:85,dy=grounded?-sz/2:-79-n*5;
 const da=state.dragonAction||(attack==='dragon'?state:null),sa=state.staffAction||(attack==='staff'?state:null),dragonCast=!!da,dragonTime=da?.attackTime||0,charge=dragonCast?ease(span(dragonTime,0,.42))*(1-ease(span(dragonTime,.65,1.1))):0;
 const dragonAlpha=state.dragonLife>0?Math.min(1,state.dragonLife/.25)*(dragonCast?ease(span(dragonTime,0,.18)):1):0;
 const visuals=state.visuals||{},shift=(visuals.boots||0)/combatScale;
 const wizardX=state.usePartyScale?partyScale.wizardX*(visuals.wizard??1)/combatScale:1;
 const wizardY=state.usePartyScale?partyScale.wizardY*(visuals.wizard??1)/combatScale:1;
 const dragonScale=state.usePartyScale?partyScale.dragon*(visuals.dragon??1)/combatScale:.78;
 const dragonX=state.dragonScreen!=null?(state.dragonScreen-x)*face/combatScale:52+sz*.18,dragonY=(visuals.paws||0)/combatScale+(grounded?-sz*dragonScale*(config.element<3?.485:.5):-65)+(state.playerHeight??jump)/combatScale-(state.dragonFloorOffset||0)/combatScale,dragonFacing=(state.dragonFace||face)*face;
 
 // A large guardian can completely cover the wizard at the summon point.
 function drawGuardian(){
  if(!dragonAlpha)return;
  c.save();c.globalAlpha*=dragonAlpha;c.translate(dragonX,dragonY);
  c.scale(dragonScale*dragonFacing,dragonScale);ally(c,0,0,t,charge,true);c.restore();
 }
 if(n>=4)drawGuardian();
 c.save();c.translate(0,shift);c.scale(wizardX,wizardY);
 const phase=attack==='staff'||attack==='melee'?attackTime:0,tilt=attack==='melee'?(Math.PI/4)*ease(span(phase,.04,.18))*(1-ease(span(phase,.28,.55))):attack==='staff'?(Math.PI/6)*ease(span(phase,0,.12))*(1-ease(span(phase,.27,.48))):0;
 let tip;
 atlas=walkingWizardAtlases[Math.floor(config.costume/5)]?.naturalWidth?walkingWizardAtlases[Math.floor(config.costume/5)]:atlas;
 if(atlas?.naturalWidth){
 const row=config.costume%5,col=config.gender*3+((state.airborne??(jump>1))?2:moving?[0,1,2,1][Math.floor((state.walkDistance||0)/23)%4]:1);
 const w=atlas.naturalWidth/6,h=atlas.naturalHeight/5;
 const [bootX,bootY]=walkAnchors[config.costume]?.[col]??[128,226];
 c.imageSmoothingEnabled=true;
 c.save();c.translate(gripX[config.staff],gripY);c.rotate(tilt);
 c.scale(gripScale,gripScale);
 const p=drawWalkingStaff(c,dragonCast?charge:attack==='staff'?1-ease(span(phase,.2,.48)):0);
 c.restore();
 c.drawImage(atlas,col*w,row*h,w,h,-100*bootX/256,-100*bootY/256,100,100);
 tip=walkingStaffTip(config.staff,p,tilt);
 drawBook(c,t,charge);
 }else{tip=wizard(c,0,0,t,0,moving);}
 c.restore();
 // Convert the rotated staff tip back to the same space as the target.
 tip={x:tip.x*wizardX,y:tip.y*wizardY+shift};
 if(n<4)drawGuardian();
 if(sa&&sa.magicMode==='tracking'&&sa.attackTime>.12&&sa.attackTime<.46){const phase=sa.attackTime;
 const p=ease(span(phase,.12,.24)),a=1-ease(span(phase,.27,.46)),end=(sa.targetDistance??(sa.attackRange??300))/combatScale;
 staffBeam(c,tip.x,tip.y,end,sa.targetDistance!=null?((sa.targetY??floor-50)-floor+jump)/combatScale:tip.y,phase,p,a,staffProfile(),reduced);
 }
 if(dragonCast&&state.dragonLife>0){
 const profile=staffProfile(),b=bookProfile(),col=profile.color,power=profile.power,[ox,oy]=dragonMouthOffset(sz),mx=dragonX+ox*dragonScale*dragonFacing,my=dragonY+oy*dragonScale;
 const a=charge*(1-ease(span(dragonTime,.43,.55))),m=reduced?0:dragonTime*3;
 if(dragonTime<.55){
 glow(c,tip.x,tip.y,(16+power*7)*(reduced?1:.8+.2*Math.sin(m*17)),col,a*.85);
 combatRune(c,tip.x,tip.y,15+charge*(17+b.tier*3),m*2,b,a,reduced);
 for(let i=0;i<12+b.tier*2;i++){const k=i*TAU/(12+b.tier*2)+m*2.6,rr=(55-i%3*7)*(1-.38*charge);c.save();c.globalAlpha=a;rect(c,tip.x+Math.cos(k)*rr,tip.y+Math.sin(k)*rr,2+i%2,2+i%2,b.color);c.restore();}
 const transfer=ease(span(dragonTime,.12,.28))*(1-ease(span(dragonTime,.43,.55)));
 for(let i=0;i<12;i++){const u=reduced?i/12:(dragonTime*5+i/12)%1,px=lerp(tip.x,mx,u),py=lerp(tip.y,my,u)-12*Math.sin(u*Math.PI);c.save();c.globalAlpha=transfer*Math.sin(u*Math.PI);glow(c,px,py,7,b.color,transfer*.6);rect(c,px,py,2+i%2,2+i%2,i%2?col:b.color);c.restore();}
 glow(c,mx,my,15+power*4,col,transfer*.7);
 }
 const ex=(da.targetDistance??(dragonX*combatScale+(da.attackRange??420)*dragonFacing))/combatScale,ey=((da.targetY??floor-75)-floor+jump)/combatScale;
 if(dragonTime>=.48&&dragonTime<1.12){const p=ease(span(dragonTime,.48,.72)),alpha=1-ease(span(dragonTime,.85,1.12));staffBeam(c,mx,my,ex,ey,m,p,alpha,{...profile,power:Math.min(7,power*.75+n*.45)},reduced);runeTrail(c,mx,my,ex,ey,m,p,alpha,reduced);}
 if(da.target&&dragonTime>.64&&dragonTime<1.35){const end=1.35,alpha=ease(span(dragonTime,.64,.75))*(1-ease(span(dragonTime,1.05,end))),radius=25+ease(span(dragonTime,.64,1.02))*(20+b.tier*10);combatRune(c,ex,ey,radius,m,b,alpha,reduced);}
 if(da.target&&dragonTime>=.72){const impact=(dragonTime-.72)*3; runeImpact(c,ex,ey,impact,reduced);glow(c,ex,ey,80+power*10,b.color,Math.max(0,1-impact*2));ring(c,ex,ey,impact/(.5+b.tier*.12),b.color,35+b.tier*17);sparks(c,ex,ey,impact,25+power*7,col,profile.id*31,75+power*12);}
 }
 c.restore();
}
