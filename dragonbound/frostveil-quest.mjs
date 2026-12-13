// Coordinates are measured on the source artwork. A deck is [left,right,feetY].
// The fourth field marks an extra ice platform. Guards use [kind,deck,x].
const wide=[2172,724,.7], square=[1254,1254,.76], tall=[887,1774,.82], hall=[1774,887,.75];
const C='cog', W='wraith', S='sentinel';
const route=[
 ['Snowfall Village',wide,542,[],[0,2090],[[C,0,540],[W,0,1100],[S,0,1690]],'snowfall-panorama'],
 ['Snowfall Outskirts',wide,585,[[640,925,460,1],[1030,1340,362,1],[1480,1760,455,1]],[0,2050],
  [[C,0,510],[W,1,795],[S,2,1190],[C,0,1630]]],
 ['Whispering Pine Forest',square,1180,[[75,362,905],[245,535,817],[830,1254,838],[800,1254,606],[98,518,606],[105,480,390],[842,1254,440],[480,696,1010,1],[565,757,718,1]],
  [7,1145],[[C,0,710],[W,1,195],[S,3,1050],[C,5,300],[W,7,1010]]],
 ['Frostbite Pass',tall,1650,[[0,380,1397],[493,887,1248],[0,390,1107],[500,887,957],[0,355,806],[540,887,673],[0,370,498],[470,887,360],[375,539,1520,1]],
  [8,790],[[C,1,186],[W,2,701],[S,4,734],[C,5,152],[W,7,215],[S,8,603]]],
 ['Glacier Caverns',hall,775,[[210,392,703],[317,505,615],[466,667,553],[647,839,498],[825,1039,444],[1025,1227,390],[1196,1412,329],[1389,1556,361],[1462,1665,262],[823,1065,706],[1054,1240,647],[1224,1468,614],[1530,1663,441],[0,496,426],[513,619,447],[1519,1612,570],[1694,1774,513]],
  [0,1660],[[C,2,420],[W,14,302],[S,5,920],[W,9,1575],[C,10,930],[S,12,1370]],'glacier-bp-platforms'],
 ['Underground Ice Lake',wide,591,[[455,748,463,1],[843,1120,328,1],[1242,1535,437,1],[1640,1880,307,1]],
  [0,1950],[[C,0,490],[W,1,640],[W,2,960],[C,0,1170],[S,4,1770]]],
 ['Crystal Ice Tunnels',square,1178,[[760,1200,859],[0,550,745],[0,319,575],[705,1254,651],[0,400,412],[648,1254,340],[0,474,212],[462,685,1020,1],[467,645,516,1]],
  [6,1060],[[W,0,687],[C,1,1080],[S,2,296],[W,4,995],[C,5,150],[W,7,240],[S,6,850]]],
 ['The Frozen Ascent',tall,1664,[[502,887,1267],[0,343,1107],[530,887,959],[0,335,780],[570,887,635],[0,307,422],[531,887,311],[276,465,1524,1],[505,708,1394,1],[352,498,525,1]],
  [7,764],[[C,0,627],[W,1,703],[S,2,132],[C,3,714],[W,4,154],[S,5,753],[W,6,165]]],
 ['Frozen Clock Tower',hall,775,[[0,503,354],[1283,1774,354],[616,1158,364],[118,1653,595],[1155,1355,526]],
  [2,1630],[[C,0,503],[W,4,422],[S,4,966],[W,1,245],[C,3,828],[S,2,1450]],'tower-bp-platforms'],
 ['Abandoned Clockworks',tall,1664,[[0,313,334],[383,887,466],[0,465,648],[371,887,823],[0,492,989],[350,887,1157],[0,474,1360],[493,667,1511,1]],
  [0,733],[[W,2,685],[C,3,172],[S,4,680],[W,5,235],[C,6,623],[W,7,165],[S,0,542]],null,1],
 ['The Snowbound Bridge',wide,526,[[527,843,392,1],[927,1250,255,1],[1355,1676,387,1]],
  [0,2060],[[C,0,485],[S,1,692],[W,2,1099],[C,0,1124],[W,3,1510],[S,0,1805]]],
 ['Citadel Gates',square,1120,[[714,1080,950],[0,458,836],[785,1254,705],[0,450,632],[184,421,434],[420,1254,456],[0,311,289],[512,708,760,1]],
  [6,1050],[[C,0,455],[W,1,890],[S,2,173],[C,3,1052],[W,4,255],[S,7,135],[W,6,793]]],
 ['Winter Citadel',wide,523,[],null,[[C,0,500],[W,0,837],[S,0,1150],[W,0,1490],[S,0,1710]],'citadel-panorama']
];
export const questMaps=route.map(([title,[w,h,s],base,ledges,exit,guards,file,entry=0],index)=>{
 const platforms=[[0,w,base],...ledges].map(([a,b,y,ice])=>({a:a*s,b:b*s,h:(base-y)*s,ice}));
 return {title,file:(file||'frostveil-quest-'+String(index+1).padStart(2,'0'))+'.webp',
  width:w*s,height:h*s,floor:base*s,platforms,entryHeight:platforms[entry].h,
  exit:exit&&{x:exit[1]*s,h:platforms[exit[0]].h},guards:guards.map(([kind,i,x])=>({kind,platform:platforms[i],x:x*s}))};
});
export function questEnemies(map,health){
 const list=map.guards.map(({kind,platform,x})=>{
  const hp=health(kind);
  return {kind,platform,x,anchor:x,hp,maxHp:hp,hit:0,fire:2.5,arrival:.5,
   patrol:kind===W?{left:Math.max(platform.a+24,x-85),right:Math.min(platform.b-24,x+85),dir:-1}:null};
 });
 if(!map.exit){
  const x=map.width-190,hp=health('bell');
  list.push({kind:'bell',x,anchor:x,platform:map.platforms[0],hp,maxHp:hp,hit:0,fire:2.5,dormant:true});
 }
 return list;
}
export function atQuestExit(map,x,h,grounded,cleared){
 return !!(cleared&&grounded&&map.exit&&Math.abs(x-map.exit.x)<36&&Math.abs(h-map.exit.h)<2);
}
export function paintQuest(c,map,image,camera,cameraY,open,time){
 c.save();
 c.translate(-camera,-cameraY);
 if(image.naturalWidth)c.drawImage(image,0,0,map.width,map.height);
 for(const p of map.platforms){
  if(!p.ice)continue;
  const y=map.floor-p.h,w=p.b-p.a;
  const g=c.createLinearGradient(0,y,0,y+22);
  g.addColorStop(0,'#fff');g.addColorStop(.24,'#93eaff');g.addColorStop(.5,'#3e89c5');g.addColorStop(1,'#103062');
  c.fillStyle=g;c.strokeStyle='#234670';c.lineWidth=2;
  c.beginPath();c.moveTo(p.a,y);c.lineTo(p.b,y);
  for(let i=0;i<=12;i++)c.lineTo(p.b-i*w/12,y+[5,15,13,26,16,15,20,14,16,23,12,14,5][i]);
  c.closePath();c.stroke();c.fill();
  c.fillStyle='#e9ffff';c.fillRect(p.a,y,w,3);
 }
 if(open&&map.exit){
  const x=map.exit.x,y=map.floor-map.exit.h;
  c.translate(x,y-45);c.shadowColor='#30dfff';c.shadowBlur=14;
  c.strokeStyle='#dbffff';c.lineWidth=3;c.fillStyle='#0b9ae275';
  c.beginPath();c.ellipse(0,0,30+3*Math.sin(time*4),47,0,0,Math.PI*2);c.fill();c.stroke();
  c.fillStyle='white';c.font='bold 32px sans-serif';c.textAlign='center';c.fillText('➜',0,10);
 }
 c.restore();
}
