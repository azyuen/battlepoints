import {angles} from './math.mjs'
export function diagram(d){
 if(!d)return '';
 if(d.bars)return '<figure>'+d.bars.map((v,i)=>'<div class="line">'+String.fromCharCode(65+i)+'<div class="bar" style="width:'+v*3+'%">'+v+'</div></div>').join('')+'</figure>';
 if(d.scale)return '<figure><svg viewBox="0 0 340 80" role="img" aria-label="Measurement scale with ten intervals" style="width:100%;max-width:340px"><path d="M20 40H320" stroke="currentColor"/>'+Array.from({length:11},(_,i)=>'<path d="M'+(20+i*30)+' 30v20" stroke="currentColor"/>').join('')+'<path d="M'+(20+30*d.mark)+' 28l-7 -15h14Z" fill="#b15a23"/><text x="20" y="70">0</text><text x="320" y="70" text-anchor="end">'+10*d.scale+' m</text></svg></figure>';
 const {hour,minute}=angles(d.clock);
 return '<figure><svg viewBox="-110 -110 220 220" role="img" aria-label="Clock with a short hour hand and a long minute hand" width="220"><circle r="106" fill="#faf9f2" stroke="#20384a" stroke-width="2"/>'+Array.from({length:60},(_,i)=>'<path transform="rotate('+i*6+')" d="M0 -102v'+(i%5?5:10)+'" stroke="#20384a" stroke-width="'+(i%5?1:2)+'"/>').join('')+Array.from({length:12},(_,i)=>'<text x="'+80*Math.sin(i*Math.PI/6)+'" y="'+(-80*Math.cos(i*Math.PI/6)+5)+'" text-anchor="middle">'+(i||12)+'</text>').join('')+'<path transform="rotate('+hour+')" d="M0 0V-53" stroke="#20384a" stroke-width="7"/><path transform="rotate('+minute+')" d="M0 0V-86" stroke="#14756a" stroke-width="4"/><circle r="5" fill="#20384a"/></svg></figure>';
}
