export const elderKeys=['forgotten-temple','worldroot-sanctuary','emerald-labyrinth','elder-guardian'];
export const isElder=id=>elderKeys.includes(id);
export const elderTitles=['The Forgotten Temple','Worldroot Sanctuary','The Emerald Labyrinth','Throne of the Elder Guardian'];
export const elderFocus=['Shapes, perimeter and area','Angles, rotation and symmetry','Coordinates and transformations','Advanced spatial reasoning'];
export const elderFiles=elderKeys.map(id=>'elderwood-'+id+'.webp');
export const floors=[757,1320,782,760], heights=[887,1448,887,887];
export const elderSkills=['Polygon properties','Boundary lengths','Composite area','Angle relationships','Turns and orientation','Symmetry','Coordinate navigation','Transformations','Solid geometry'];
// Each encounter identifies its skill, mastery gate and visible mechanism or creature.
export const rooms=[
 [
 ['Ancient Stone Lock',0,'F','lock','A carved seal holds the sandstone door shut.'],
 ['Stump Golem',1,'F','stump','A corrupted guardian patrols the rectangular courtyard.'],
 ['Broken Temple Bridge',1,'I','bridge','Three mossy spans hang apart above the crossing.'],
 ['Temple Floor Restoration',2,'F','floor','Sunken tiles break the pattern in the temple floor.'],
 ['Thorn Boar',1,'I','boar','A corrupted thorn-backed boar guards a winding boundary.'],
 ['Ancient Counterweight Machine',2,'I','balance','Two stone beds pull against a wooden balance.'],
 ['Temple Guardian',2,'A','elder','A corrupted stone elder bars the passage to Worldroot.']
 ],[
 ['Wooden Balance Platform',3,'F','angle','A wooden beam rests against an engraved angle scale.'],
 ['Forest Owl',3,'I','owl','A corrupted owl wheels above the sanctuary’s angle markers.'],
 ['Ancient Windmill',4,'F','mill','Four still sails cast a cross-shaped shadow.'],
 ['Symmetry Gate',5,'F','symmetry','Two halves of the root gate have slipped out of alignment.'],
 ['Fairy Moth',3,'I','moth','A corrupted moth traces a triangle of green sparks.'],
 ['Rotating Rune Machine',4,'I','disc','Two wheels must turn to the same heading.'],
 ['Worldroot Ascension',5,'A','ascent','The canopy lift waits beneath a sealed emerald arch.']
 ],[
 ['Labyrinth Navigation',6,'F','barrier','A map marks the stone blocking the passage.'],
 ['Thorn Boar Ambush',6,'I','boar','Hoofprints cross the grid and disappear behind a pillar.'],
 ['Moving Stone Passage',7,'F','translate','Stone blocks must slide together without turning.'],
 ['Reflection Chamber',7,'I','reflect','Twin pillars face one another across a mirror line.'],
 ['Forest Spirit Encounter',4,'I','owl','A corrupted forest owl circles the compass rose.'],
 ['Labyrinth Control Machine',7,'I','maze','Three pressure plates control the old stone passages.'],
 ['The Emerald Maze',7,'A','path','A sequence of transformations reveals the way out.']
 ],[
 ['Sacred Geometry',0,'F','rune','Carved polygons surround an unlit rune.'],
 ['Elder Golem',2,'I','elder','A corrupted golem guards the courtyard boundary.'],
 ['Ancient Construction Machine',8,'F','build','Stone pieces wait beneath the construction frame.'],
 ['Spatial Transformation Engine',4,'I','rotate','The compass wheel must face the throne.'],
 ['Guardian’s Defences',3,'I','elder','A corrupted stone sentinel raises its shield.'],
 ['Heart of Elderwood',2,'A','heart','A crystal, windmill and counterweight feed the heart of the tree.'],
 ['Thornak, the Ancient Guardian',7,'A','thornak','Thornak, once Elderwood’s protector, is bound by corruption. Break its three seals to send him into dormancy.']
 ]];
export const elderDungeons=Object.fromEntries(elderKeys.map((id,i)=>[id,{title:elderTitles[i],focus:elderFocus[i],skills:rooms[i].map(r=>68+r[1]),requires:i?[elderKeys[i-1]]:[],art:'gate'}]));
const kinds=['triangle','quadrilateral','pentagon','hexagon','heptagon','octagon','nonagon','decagon'];
function polygon(n){return Array.from({length:n},(_,i)=>[75+43*Math.sin(i*2*Math.PI/n),50-43*Math.cos(i*2*Math.PI/n)].join(',')).join(' ')}
const svg=body=>'<svg viewBox="0 0 150 100" width="150" height="100" aria-hidden="true" style="display:block;margin:auto;color:inherit">'+body+'</svg>';
function outline(points){return svg('<polygon points="'+points+'" fill="#5f9b7340" stroke="currentColor" stroke-width="2"/>')}
export function elderQuestion(id,step,seed,index=0,level=1){
 const dungeon=elderKeys.indexOf(id),[name,skill,type,device,discovery]=rooms[dungeon][step];
 let s=seed>>>0;const roll=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s/4294967296*n)};
 const a=4+roll(7+level*3),b=2+roll(5+level),k=1+roll(3),x=1+roll(4),y=1+roll(4),turn=1+roll(3);
 let story,value,label='Answer',unit='',guide,diagram='',options;
 const number=(prompt,answer,tip,units='')=>{story=prompt;value=answer;guide=tip;unit=units};
 const choose=(prompt,answer,choices,tip)=>{number(prompt,answer,tip);options=choices};
 const coord=(prompt,X,Y,tip)=>{const fmt=(i,j)=>'('+i+', '+j+')';let choices=[fmt(X,Y),fmt(X+1,Y),fmt(X,Y-1),fmt(X-1,Y+1)];choices.push(...choices.splice(0,roll(4)));choose(prompt,fmt(X,Y),choices,tip)};
 const tile=outline('12,12 136,12 136,48 82,48 82,87 12,87');
 const n=3+roll(8),angle=5*(1+roll(35)),angleTypes=['Acute','Right','Obtuse','Straight','Reflex'];
 const stage=dungeon*7+step;
 switch(stage){
 case 0:case 21:
  diagram=outline(polygon(n));
  if((level>=3||stage===21)&&index%2===0)number('How many diagonals join non-adjacent vertices of this '+kinds[n-3]+'?',n*(n-3)/2,'Count the n − 3 destinations per vertex, then halve the total.');
  else choose('Which polygon has '+n+' straight sides and '+n+' vertices?',kinds[n-3],kinds,'Count the sides around the boundary.');break;
 case 1:case 2:
  if(stage===2||level>=3)number('A rectangular span has perimeter '+2*(a+b)+' m. One side is '+a+' m. Find the adjacent side.',b,'Halve the perimeter, then subtract the known side.','m');
  else number('A rectangular court measures '+a+' m by '+b+' m. How far is one lap?',2*(a+b),'Add both lengths and both widths.','m');break;
 case 3:case 22:
  if(stage===22||level>=3){diagram=tile;number('From an '+(a+k)+' by '+(b+k)+' rectangle, a '+k+' by '+b+' corner is cut away. What area remains?',(a+k)*(b+k)-k*b,'Subtract the cut-out rectangle from the full rectangle.','square units')}
  else{diagram=svg(Array.from({length:a*b},(_,i)=>'<rect x="'+(6+i%a*(138/a))+'" y="'+(5+Math.floor(i/a)*(90/b))+'" width="'+138/a+'" height="'+90/b+'" fill="none" stroke="currentColor" stroke-width=".6"/>').join(''));number('Each tile is one square unit. What is the area of the rectangular patch?',a*b,'Multiply rows by columns.','square units')}break;
 case 4:diagram=tile;number('An L-shaped bed fits exactly in a '+a+' by '+b+' rectangle. A rectangular corner was removed. Find the perimeter.',2*(a+b),'The two new inside edges replace the two removed lengths.','units');break;
 case 5:number('Two beds each cover '+(2*a*b)+' m². One measures '+2*a+' by '+b+', the other '+a+' by '+2*b+'. How much do their perimeters differ?',2*Math.abs(a-b),'Calculate each perimeter and subtract the smaller.','m');break;
 case 6:case 26:{const side=a+b;number('With '+4*side+' metres of edging, find the largest rectangular area. '+(stage===26?'Then subtract a square hatch of side '+k+' m.':''),side*side-(stage===26?k*k:0),'Equal sides maximise the area for a fixed perimeter.','m²');break}
 case 7:{const deg=[angle,90,180,180+angle][roll(4)];choose('The beam turns through '+deg+'°. Classify the turn.',angleTypes[deg<90?0:deg===90?1:deg<180?2:deg===180?3:4],angleTypes,'Compare with a quarter, half and full turn.');break}
 case 8:case 11:case 25:{const u=10+roll(65),v=15+roll(60);if(stage===8&&level<=2)number('An owl sweeps through a right angle in two turns. The first is '+u+'°. Find the second.',90-u,'The two turns sum to 90°.','°');else if(index%2)number('Angles around one point are '+(180+u)+'°, '+v+'° and one unknown. Find the unknown.',180-u-v,'A full turn is 360°.','°');else number('Two angles of a triangle are '+u+'° and '+v+'°. Find the remaining angle.',180-u-v,'Triangle angles sum to 180°.','°');break}
 case 9:case 12:case 18:case 24:{const dirs=['north','east','south','west'],start=roll(4),extra=level>=2||step>2?k:0;
 if(stage===9&&level===1)number('The windmill makes '+turn+' quarter turns, then '+k+' half turns. How many degrees does it rotate?',90*turn+180*k,'A quarter turn is 90°, a half turn 180°.','°');
 else choose('Face '+dirs[start]+'. Turn '+turn+' quarter turns clockwise, then '+extra+' quarter turns anticlockwise. Which way do you face?',dirs[(start+turn-extra+8)%4],dirs,'Trace the turns on a compass.');break}
 case 10:case 13:diagram=outline(polygon(n));if(stage===13||level>=3)number('A regular '+kinds[n-3]+' has '+n+' equal sides. What fraction of a full turn is its smallest positive rotational symmetry? Enter the denominator of 1/□.',n,'There is one matching orientation per side.');else number('How many mirror lines does this regular '+kinds[n-3]+' have?',n,'Each side has a corresponding symmetry axis.');break;
 case 14:{const position=(v)=>10+16*v;diagram=svg(Array.from({length:6},(_,i)=>'<path d="M'+position(i)+' 10v80 M10 '+position(i)+'h80" stroke="currentColor" opacity=".4"/><text x="'+position(i)+'" y="99" font-size="8" fill="currentColor">'+i+'</text><text x="0" y="'+(92-16*i)+'" font-size="8" fill="currentColor">'+i+'</text>').join('')+'<circle cx="'+position(x)+'" cy="'+(90-16*y)+'" r="4" fill="#e29530"/>');coord('Read the marked rune as (x, y).',x,y,'Read across first, then up.');break}
 case 15:case 16:coord('Start at ('+x+', '+y+'). Move '+a+' squares east and '+b+' south. Where do you finish?',x+a,y-b,'East increases x. South decreases y.');break;
 case 17:{const vertical=roll(2);coord('Reflect ('+x+', '+y+') across '+(vertical?'x':'y')+' = '+k+'.',vertical?2*k-x:x,vertical?y:2*k-y,'Place the image the same distance beyond the mirror line.');break}
 case 19:case 20:case 27:{const X=x-a,Y=y+b;if(stage===27&&index===1){number('Thornak’s triangular shield has area '+(a*b)+' cm² and base '+(2*a)+' cm. What is its perpendicular height?',b,'Double the area and divide by the base.','cm');break}
 if(stage===27&&index===2){number('An isosceles crown has vertex angle '+(2*a)+'°. How large is either base angle?',90-a,'Subtract the vertex angle from 180° and halve the remainder.','°');break}
 coord('Translate ('+x+', '+y+') by (−'+a+', +'+b+'), then rotate '+(stage===19?'180°':'90° anticlockwise')+' about the origin.',stage===19?-X:-Y,stage===19?-Y:X,'Translate first. A half turn maps (x,y) to (−x,−y). A left quarter turn maps it to (−y,x).');break}
 case 23:{if(index%2===1){
 const face=roll(4),letters=['A','B','C','D'],opposite=letters[(face+2)%4];
 diagram=svg([[1,0,'E'],[0,1,'A'],[1,1,'B'],[2,1,'C'],[3,1,'D'],[1,2,'F']].map(([i,j,l])=>'<rect x="'+(18+i*28)+'" y="'+(6+j*28)+'" width="28" height="28" stroke="currentColor" fill="none"/><text x="'+(32+i*28)+'" y="'+(25+j*28)+'" text-anchor="middle" fill="currentColor">'+l+'</text>').join(''));
 choose('Fold the net into a cube. Which face is opposite '+letters[face]+'?',opposite,['A','B','C','D','E','F'],'Wrap the row around the cube. Opposite faces lie two steps apart.');break}
 const sides=3+roll(8),part=roll(3);number('A prism has two '+kinds[sides-3]+' bases. How many '+['faces','edges','vertices'][part]+' does it have?',[sides+2,3*sides,2*sides][part],'Count both bases and the connecting rectangular band.');break}
 }
 // Extension tasks change the reasoning required as the learner masters the skill.
 if(level>=3&&stage===2){const long=a+b;number('Two sides of a rectangular bridge are in the ratio '+a+' : '+long+'. Its perimeter is '+2*k*(a+long)+' m. Find its longer side.',k*long,'Divide the half-perimeter in proportion to the two side lengths.','m')}
 if(level>=3&&stage===4){diagram=tile;number('A rectangular enclosure '+a+' m by '+b+' m has a notch '+k+' m deep cut into the middle of one side. What is its new perimeter?',2*(a+b+k),'The width removed is replaced. The notch adds two lengths equal to its depth.','m');diagram=''}
 if(level>=3&&stage===5){number('A '+a+' by '+b+' rectangle is enlarged by scale factor '+(k+1)+'. How many more square units does it cover?',a*b*((k+1)**2-1),'Scale both dimensions before subtracting the original area.','square units')}
 if(level>=3&&(stage===8||stage===25)){const base=12+roll(24);number('Two angles in a triangle are in the ratio 1 : 2. The third is '+(180-3*base)+'°. Find the larger of the first two.',2*base,'Subtract the third angle from 180°, then split the remainder into three equal shares.','°')}
 if(level>=3&&stage===13){const teeth=[6,8,10,12][roll(4)];number('Two rune wheels have '+n+' and '+teeth+' equally spaced identical marks. Both rotate together. What is the smallest whole number of full-turn fractions 1/'+(n*teeth)+' that realigns both wheels?',(()=>{let i=1;while(i%teeth||i%n)i++;return i})(),'Find the smallest step count divisible by both tooth counts.');diagram=''}
 if(level>=3&&stage===24){const faces=['top','east','bottom','west'],start=roll(4);choose('A marked cube face starts on the '+faces[start]+'. Roll the cube east '+a+' quarter turns, then west '+b+'. Where is the mark?',faces[((start+a-b)%4+4)%4],faces,'For each eastward roll follow top → east → bottom → west → top.');}
 if(level>=3&&stage===26){const L=a+b,w=b;number('A '+L+' m by '+w+' m court has a path '+k+' m wide all the way around its outside. How much paving remains after omitting a '+k+' m by '+k+' m hatch?',(L+2*k)*(w+2*k)-L*w-k*k,'Find the outer rectangle, remove the court, then remove the hatch.','m²')}
 if([15,16,17,19,20].includes(stage)&&options){
  const points=options.map(v=>v.slice(1,-1).split(', ').map(Number)),minX=Math.min(...points.map(v=>v[0])),minY=Math.min(...points.map(v=>v[1]));
  diagram='<div class="elder-grid" aria-label="Choose a destination on the coordinate grid">'+Array.from({length:9},(_,i)=>{
   const xx=minX+i%3,yy=minY+2-Math.floor(i/3),v='('+xx+', '+yy+')';
   return options.includes(v)?'<button type="button" data-geometry-point="'+v+'">'+v+'</button>':'<span>'+v+'</span>'
  }).join('')+'</div>';
 }
 return {name,skill:[68+skill],type,device,scene:device,discovery,story,diagram,fields:[{type:options?'select':'number',label,unit,value,...(options?{options}:{})}],hint:guide,guide,clue:['stump','boar','elder','owl','moth','thornak'].includes(device)?name+' subdued.':name+' restored for now.',action:'Charge the dragon',difficulty:level};
}
