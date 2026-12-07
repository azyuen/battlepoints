import {relicFor} from './loot.mjs';
// Original low-resolution atlas, scenery and creatures. All coordinates are world pixels.
import {dragons} from './content.mjs';
const palettes=[
 ['#8eaf74','#668b5d','#405f52','#5e6966','#343f47'],['#db9565','#b26847','#84483e','#76504c','#41373c'],
 ['#deebdb','#a5cdd0','#7096af','#6b8197','#404b68'],['#a4bd71','#698f57','#456f50','#636c56','#344c45'],
 ['#c4a1cf','#9b7aa5','#666482','#6a6179','#413f59'],['#adc2b2','#839da0','#627885','#68737c','#3c4b56'],
 ['#a397b3','#7c728e','#5e596c','#5a526b','#353449']];
export const islands=[[148,139,78,32],[87,61,53,20],[310,60,65,23],[82,235,52,20],[285,235,53,20],[365,166,51,19],[392,105,40,15]];
function rand(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
function line(c,x,y,X,Y,col){let n=Math.max(Math.abs(X-x),Math.abs(Y-y));for(let i=0;i<=n;i++)box(c,x+(X-x)*i/n,y+(Y-y)*i/n,1,1,col)}
function pine(c,x,y,h,p){box(c,x-1,y-2,2,4,'#403e43');for(let i=0;i<h;i++){let w=Math.floor(i/3)+1;if(i%4===0)w--;box(c,x-w,y-h+i,2*w+1,1,p[2]);box(c,x-w,y-h+i,w,1,p[1]);}}
function peak(c,x,y,h,p){for(let i=0;i<h;i++){let w=Math.floor(i*.82);box(c,x-w,y-h+i,w+1,1,i<h*.33?'#e4ded3':p[1]);box(c,x+1,y-h+i,w,1,i<h*.3?'#b7c3bc':p[2]);}}
function turret(c,x,y,w,h,roof='#426f79'){
 box(c,x,y-h,w,h,'#545c63');box(c,x+1,y-h,w*.65,h,'#bec2a3');box(c,x+2,y-h+3,w*.4,h-3,'#d7cfaa');
 for(let i=0;i<w;i++){const a=Math.ceil(w/2)-Math.abs(i-w/2);box(c,x+i-2,y-h-a*1.5-1,1,a*1.5+2,roof)}
 box(c,x+w/2-1,y-h/2,2,4,'#434e56');box(c,x+w/2-1,y-h-w*.8-4,1,6,'#d8bc78');box(c,x+w/2,y-h-w*.8-4,4,2,'#df8b62');
}
function castle(c,x,y,s=1){
 c.save();c.translate(Math.floor(x),Math.floor(y));c.scale(s,s);
 turret(c,-13,-2,7,10);turret(c,4,-3,8,15);turret(c,-6,-1,10,24);
 box(c,-12,-6,23,7,'#a3a794');box(c,-3,-5,5,7,'#454b51');box(c,-4,-18,6,6,'#e6c679');
 box(c,-2,-17,1,3,'#544e43');box(c,-2,-15,3,1,'#544e43');c.restore();
}
export function atlas(canvas){
 const c=canvas.getContext('2d'),w=460,h=290;c.canvas.width=w;c.canvas.height=h;let r=rand(19);
 box(c,0,0,w,h,'#284b54');
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let a=Math.sin(x/26+y/15)+Math.cos(x/17-y/23)+Math.sin(x/58-y/9);if(Math.abs(a%0.78)<.08)box(c,x,y,1,1,'#30545a');}
 for(let i=0;i<780;i++)box(c,r()*w,r()*h,1+r()*4,1,r()>.6?'#42646a':'#264750');
 for(const [id,[x,y,a,b]] of islands.entries()){
 let p=palettes[id],r=rand(21+id);
 let top=[];for(let dx=-a;dx<=a;dx++){
 const k=dx/a,s=Math.sqrt(1-k*k),z=(Math.sin(dx*.21+id)*.09+Math.cos(dx*.44)*.04+Math.sin(dx*.1)*.09)*s;
 const start=Math.round(y-(s+z)*b),end=Math.round(y+(s-z)*b*.62),depth=Math.round((4+8*s+3*Math.sin(dx*.51))*s);
 box(c,x+dx,start-2,1,end-start+depth+6,'#628287');box(c,x+dx,start,1,end-start+depth,p[4]);
 box(c,x+dx,end,1,depth*(.45+r()*.42),r()>.48?p[3]:p[2]);
 box(c,x+dx,start,1,end-start,p[1]);top.push([dx,start,end]);
 for(let yy=start;yy<end;yy++){let v=Math.sin(dx/8+yy/4)+Math.cos(dx/11-yy/6);if(v>.2||r()<.16)box(c,x+dx,yy,1,1,p[0]);}
 }
 const features=[];for(let i=0;i<a*.47;i++){const [dx,lo,hi]=top[Math.floor(r()*top.length)];let yy=lo+(hi-lo)*r();if(Math.abs(dx)<16&&id===0)continue;features.push([x+dx,yy,4+Math.floor(r()*9)])}
 for(const [xx,yy,hh] of features.sort((a,b)=>a[1]-b[1])){
 if([1,2,4,6].includes(id)&&hh>7)peak(c,xx,yy,hh*(id===2?1.8:1.35),p);else pine(c,xx,yy,hh,p);
 }
 if(id===0){castle(c,x,y-5,1.25);for(let k=0;k<19;k++)box(c,x+Math.sin(k/4)*5,y-4+k,3,1,'#d5bf8e')}
 else if(id===5)turret(c,x,y,7,13);
 }
 // Compass rose and the chart's ruled border.
 const x=424,y=263;for(let i=0;i<12;i++){box(c,x-Math.floor(i/4),y-13+i,Math.floor(i/4)+1,1,'#d9c68c');box(c,x+1,y-13+i,Math.floor(i/4),1,'#82918a');box(c,x-Math.floor(i/4),y+13-i,Math.floor(i/4)*2+1,1,'#94a69c')}
 line(c,x-12,y,x+12,y,'#beae85');c.fillStyle='#dbd1ab';c.font='7px monospace';c.fillText('N',x-2,y-16);
}
const body=['...............11...','.......1......121...','..1...121...111211..','..21.1221..12222221.','..122221..1222322221','...12221112222242221','....122222222222111.','..11122222223331....','112222222223331.....','..1111222222331.....','......121..121......','......11...11.......'];
export function dragon(c,x,y,name='Ember',t=0,scale=1,stage=0){
 const colors=dragons[name]||dragons.Frost;let p=['','#28373e',colors[2],colors[1],'#fff1c0'];
 if(name==='Terra')p[1]='#324639';
 c.save();c.translate(Math.floor(x),Math.floor(y+Math.sin(t)*1.6));c.scale(scale,scale);
 body.forEach((s,j)=>[...s].forEach((a,i)=>{if(a!=='.')box(c,i,j,1,1,p[+a])}));
 let lift=Math.round(Math.sin(t)*2);for(let j=0;j<5;j++){box(c,7-j,3+lift+j,1+j,1,p[2]);box(c,7-j,3+lift+j,1,1,p[3])}
 if(name==='Frost'){box(c,14,-2,1,4,'#ccf8f6');box(c,12,0,1,3,'#ccf8f6')}
 if(name==='Terra'){box(c,9,3,3,2,'#d8c784');box(c,6,5,3,2,'#d8c784')}
 if(stage){box(c,15,-1,3,2,'#f6cd74');for(let i=0;i<4;i++)box(c,6-i,2-i,2,3+i,p[3]);}
 if(stage===2){box(c,11,-2,1,5,'#e9d7a9');box(c,13,-4,2,5,'#e9d7a9');box(c,1,6,3,2,'#dbc686')}c.restore();
}
export function portrait(canvas,name,stage=0){const c=canvas.getContext('2d');canvas.width=52;canvas.height=36;dragon(c,5,6,name,0,2,stage)}
const hero=['....2222..','...222222.','...33343..','...3333...','..55255...','.1555513..','.155551...','..22222...','..22.22...','..11.11...'];
function player(c,x,y,t,walk){let p=['','#242d37','#57434a','#e7b788','#2e3036','#79a7a0'];hero.forEach((row,j)=>[...row].forEach((a,i)=>{if(a!=='.')box(c,x+i+(walk&&j>7?Math.round(Math.sin(t)*1.5):0),y+j,1,1,p[a])}))}
const realms={
tower:['#182b49','#365878','#709bb1','#c8edf3','#536f89'],
observatory:['#101d3e','#263c70','#465e99','#b8d5ff','#394d76'],
foundry:['#321d29','#65332e','#a65a38','#ffbd62','#68433d'],
citadel:['#102f40','#185564','#39888a','#91ead5','#386568'],
skybridge:['#28264e','#55578c','#929dc5','#e0e5ff','#555d85'],
palace:['#30233f','#624566','#a17c79','#ffe1a0','#786071']};
function environment(c,id,t){
 const p=realms[id]||realms.tower,r=rand(71);
 for(let y=0;y<86;y++)box(c,0,y,320,1,p[y<25?0:y<53?1:2]);
 for(let i=0;i<48;i++)box(c,r()*320,r()*65,1,1,p[3]);
 for(let i=0;i<9;i++){
 let x=i*41-12,h=24+r()*40;
 if(id==='skybridge'){box(c,x,30+i%3*17,30,5,p[3]);for(let j=0;j<12;j++)box(c,x+j,35+i%3*17+j,30-j*2,1,p[4]);}
 else if(id==='foundry'){box(c,x,86-h,25,h,p[4]);box(c,x+4,90-h,16,12,p[0]);box(c,x+7,93-h,10,7,p[3]);box(c,x+19,65-h,5,24,p[0]);}
 else if(id==='citadel'){box(c,x,86-h,9,h,p[4]);box(c,x-3,86-h,15,4,p[3]);for(let j=0;j<5;j++)box(c,x+13+j,82-j*3,2,4,p[2]);}
 else {box(c,x,86-h,25,h,p[4]);box(c,x+3,86-h,4,h,p[2]);box(c,x-2,84-h,29,4,p[3]);box(c,x+10,92-h,7,13,p[0]);if(id==='tower')for(let j=0;j<5;j++)box(c,x+j*5,88-h,2,5+j%3,p[3]);}
 }
 if(id==='observatory'||id==='palace'||id==='tower'){let x=246,y=25;for(let j=-15;j<=15;j++){let a=Math.floor(Math.sqrt(225-j*j));box(c,x-a,y+j,a*2+1,1,p[3]);}line(c,x,y,x+7,y-9,p[0]);line(c,x,y,x-8,y,p[0]);}
 for(let i=0;i<20;i++){let x=(i*53+t*(id==='foundry'?3:1))%320,y=(i*17+t*(id==='citadel'?-2:1)+1000)%85;box(c,x,y,2,1,p[3]);}
}
const monsters={
tower:['....1111....','...122221...','..12233221..','..12244221..','...122221...','.1112222111.','122222222221','122222222221','..12222221..','..11....11..'],
observatory:['.........11.','.......11221','..1111122441','.1222222221.','1222332221..','122221111...','.12221......','..122211....','....111221..','.......111..'],
foundry:['...111111...','...122221...','...144441...','.1112222111.','122122221221','122123321221','111122221111','...122221...','..12211221..','..111..111..'],
citadel:['..1......1..','..11....11..','...122221...','..12422421..','.1222222221.','122233332221','..12222221..','..121..121..','.121....121.','111......111'],
skybridge:['1..........1','121......121','1221.11.1221','122212212221','.1222442221.','..12222221..','...123321...','....1221....','...11..11...','..11....11..'],
palace:['..1.1..1.1..','..12111121..','...122221...','...144441...','..11222211..','.1223333221.','122233332221','..12222221..','..12222221..','.1111111111.']};
function bossSprite(c,id,t,progress){
 const p=realms[id]||realms.tower,rows=monsters[id]||monsters.tower,colors=['',p[0],p[2],p[3],'#fff4d0'];
 if(progress>.86)return;
 c.save();c.translate(Math.floor(187+progress*30),Math.floor(45+Math.sin(t)*2));c.scale(4,4);
 rows.forEach((row,y)=>[...row].forEach((v,x)=>{if(v!=='.')box(c,x,y,1,1,colors[+v])}));c.restore();
}

export function scene(canvas,kind='gate',name='Ember',elapsed=0,progress=0,preview=false,stage=0,equipped='',dungeon='tower',difficulty=1){
 let c=canvas.getContext('2d'),w=320,h=112;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 let t=elapsed/400,r=rand(16);
 for(let y=0;y<h;y++)box(c,0,y,w,1,y<22?'#22394b':y<48?'#355565':y<78?'#557579':'#81928a');
 for(let i=0;i<55;i++)box(c,r()*320,r()*53,1,1,'#a7b9b1');box(c,249,10,13,13,'#e3d4a6');box(c,246,13,19,7,'#e3d4a6');
 for(let i=0;i<27;i++)peak(c,i*15-20,77,12+r()*28,['','#496574','#3b5765']);
 for(let i=0;i<42;i++)pine(c,i*9,88,11+r()*23,['','#344f54','#263f48']);
 castle(c,preview?202:250,81,2);for(let i=0;i<16;i++)pine(c,i*22-8,91,9+r()*22,['','#314b48','#253b40']);
 environment(c,dungeon,t);
 if(!preview&&['guardian','lift','charge','cage'].includes(kind)){
  // Stone galleries reveal slices of the landscape through the arched windows.
  for(let x=0;x<w;x+=48){
    for(let y=0;y<86;y++){
      const aperture=y>16&&y<70?Math.min(11,Math.floor((y-16)*.8)):0;
      box(c,x,y,24-aperture,1,'#34454a');box(c,x+24+aperture,y,24-aperture,1,'#34454a');
      if(y%8===0){box(c,x,y,24-aperture,1,'#425257');box(c,x+24+aperture,y,24-aperture,1,'#425257')}
    }
    box(c,x+2,4,5,82,'#526066');box(c,x,3,12,4,'#71807a');box(c,x,80,12,6,'#66756e');
    box(c,x+16,69,18,3,'#80928b');
  }
 }
 let shift=progress*35;
 for(let i=-2;i<17;i++){let x=i*24-shift;if(kind==='bridge'&&x>98&&x<210)continue;box(c,x,87,24,25,'#304249');box(c,x,86,24,3,'#a5b49c');box(c,x,89,23,3,'#697b71');for(let j=0;j<3;j++)box(c,x+(j%2)*7,94+j*6,21,4,j===1?'#405650':'#4a5d58')}
 for(const x of [36,278]){box(c,x,75,2,11,'#665349');box(c,x-2,72,6,4,'#a98959');box(c,x-1,67+Math.sin(t)*2,4,7,'#d37f46');box(c,x,69,2,5,'#f6d58a')}
 if(kind==='gate'||kind==='cage'){for(let i=0;i<7;i++)box(c,177+i*4,62-progress*20,2,23,'#a1aa94');box(c,174,58,31,5,'#d3bb86')}
 if(kind==='bridge')for(let i=0;i<Math.floor(progress*5);i++){box(c,95+i*23,84,23,4,'#afc9ae');box(c,96+i*23,88,20,4,'#538f93')}
 if(kind==='guardian'){let x=162+progress*125;box(c,x,67,14,16,'#9d8464');box(c,x-2,61,18,9,'#c0a580');box(c,x+3,64,9,2,'#e77c59');box(c,x,83,4,4,'#4c4549');box(c,x+9,83,4,4,'#4c4549')}
 if(kind==='charge'){box(c,174,62,29,24,'#486575');box(c,177,65,23,18,'#243d51');box(c,177,82-progress*16,23,2+progress*16,'#8bded0')}
 if(kind==='lift'){box(c,175,31,2,55,'#697c79');box(c,199,31,2,55,'#697c79');box(c,170,80-progress*40,36,5,'#bdad85')}
 if(kind==='escape'&&!preview)bossSprite(c,dungeon,t,progress);
 if(kind==='treasure'||(kind==='escape'&&progress>.86)){box(c,176,77,19,10,'#966542');box(c,175,73-progress*5,21,6,'#d9aa5a');box(c,184,77,3,5,'#ffe09a')}
 let px=preview?78:66+progress*110;player(c,px,76-(kind==='bridge'?Math.abs(Math.sin(progress*16))*5:0),t*3,progress>0);dragon(c,px+14,64,name,t,1,stage);
 if(equipped){box(c,px+9,81,3,4,'#ad894c');box(c,px+10,82,1,2,'#ffe39a')}
 if(progress>0){
   const relic=relicFor(equipped),color=relic?.[2]||dragons[name][1];
   if(relic){const ability=relic[1];for(let k=0;k<24;k++){let u=k/24,angle=u*Math.PI*2+t;let x=190+Math.cos(angle)*progress*34,y=65+Math.sin(angle)*progress*22;if(ability==='Chain Lightning')line(c,px+20+k*3,65+Math.sin(k*3+t)*9,px+23+k*3,65+Math.sin((k+1)*3+t)*9,color);else if(ability==='Tidal Surge'||ability==='Tsunami')box(c,120+k*5,76+Math.sin(k*.5-t*3)*8,4,3,color);else if(ability==='Inferno Blast')box(c,px+25+u*100,70-Math.sin(u*Math.PI)*20+Math.sin(k+t)*5,3,3,color);else box(c,x,y,2,2,color);}}
   for(let j=0;j<14+Math.max(0,difficulty-1)*6;j++){let u=(progress*2+j/(14+Math.max(0,difficulty-1)*6))%1;box(c,px+32+(173-px-32)*u,69-Math.sin(u*Math.PI)*12+Math.sin(t+j)*3,2,1,color)}
   if(kind==='treasure'){
     for(let j=0;j<16;j++){let a=j*2.4;box(c,185+Math.cos(a)*progress*32,74+Math.sin(a)*progress*20-progress*19,2,2,j%2?'#ebc978':'#95ded5')}
     dragon(c,179,69-progress*30,'Frost',t,1,1);
   }
 }
 for(let i=0;i<22;i++){let x=(i*83+t*2)%320,y=(i*29+Math.sin(t+i)*3)%95;box(c,x,y,1,1,i%3?'#aebd9c':'#f2ca87')}
}
