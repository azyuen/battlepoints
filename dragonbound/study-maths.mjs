import {grant,participation} from './education-rewards.mjs'
import {setLevel,level,estimate} from './learning.mjs'
import {skills} from './content.mjs';
import {time,angles} from './math.mjs';
import {observe,record} from './state.mjs';
import {rules} from './mastery.mjs';
export {skills};
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
export const areas=[
 ['Number & algebra','Arithmetic, patterns and equations',range(84,95).concat(98)],
 ['Fractions & decimals','Ratios, percentages and rounding',[20,...range(21,66)]],
 ['Measurement','Clocks, calendars, units and volume',[...range(0,11),...range(15,19)]],
 ['Geometry','Angles, symmetry and coordinates',range(68,76)],
 ['Statistics & probability','Data, likelihood and outcomes',range(77,83)],
 ['Problem solving','Optimisation, logic and constraints',[12,13,14,67,96,97,99]]
];
export const exams=[
 ['ICAS-style reasoning',[7,8,13,24,55,71,81,90]],
 ['AMC-style challenges',[14,35,66,70,78,89,96,99]],
 ['Olympiad-style problems',[13,64,78,89,96,97,99]],
 ['Scholarship reasoning',[5,14,47,65,72,82,91,97]],
 ['NAPLAN-style extension',[0,6,9,20,25,52,79,84,88,92]]
];
export const label=id=>id===67?'Capacity planning':skills[id];
const gcd=(a,b)=>b?gcd(b,a%b):a;
const tidy=n=>+n.toFixed(6);
export function task(id,L,seed){
 let z=seed>>>0;
 const random=(lo,hi)=>{z=(Math.imul(z,1664525)+1013904223)>>>0;return lo+Math.floor(z/4294967296*(hi-lo+1))};
 const a=random(3,5+L*4),b=random(2,4+L*2),d=random(3,7+2*L),k=random(2,6+Math.floor(L/2)),n=random(1,d-1);
 const q=(prompt,answer,hint,unit='',diagram=null)=>({id,L,seed,prompt,answer:String(typeof answer==='number'?tidy(answer):answer),hint,unit,diagram});
 const f=(prompt,x,y,hint)=>q(prompt,x/gcd(x,y)+'/'+y/gcd(x,y),hint,'fraction');
 const hour=random(1,11),minute=id===0?5*random(1,11):random(1,59),t=hour*60+minute;
 const money=20*a,percent=5*b,angle=5*random(2,32),start=1440-random(3,55);
 const compare='Use a common denominator and compare the numerators.';
 switch(id){
 case 0:case 1:return q('What time does the clock show this morning?',time(t,true),'Read the short hand first. Each small tick is one minute.','hh:mm',{clock:t});
 case 2:return q('Which hour has the short hand just passed?',hour,'Look anticlockwise from the short hand to the last number.','',{clock:t});
 case 3:case 4:case 5:{
  const s=id===5?start:hour*60+(id===3?random(40,58):random(1,18)),e=id===5?1440+a:id===3?s+25+a*L:s+a;
  return q('How long from '+time(s)+' to '+time(e)+'?',e-s,'Count to the next hour, then add any remaining minutes.','min')}
 case 6:return q('A ribbon measures '+(a+b/100).toFixed(2)+' m. How many centimetres is that?',100*a+b,'Each metre contains 100 centimetres.','cm');
 case 7:return q('Read the marked value on the scale.',a*k,'Divide the labelled gap by ten, then count intervals.','m',{scale:a,mark:k});
 case 8:{const day=30-b;return q('A project starts on '+day+' April. What date in May is '+(b+a)+' days later?',a,'April ends on the 30th. The following day is 1 May.','May')}
 case 9:case 69:return q('A rectangle measures '+a+' m by '+b+' m. Find its perimeter.',2*(a+b),'Add all four sides.','m');
 case 10:return q('A rectangular floor measures '+a+' m by '+b+' m. Find its area.',a*b,'Multiply the two side lengths.','m²');
 case 11:return q('A box measures '+a+' cm by '+b+' cm by '+d+' cm inside. Find its volume.',a*b*d,'Multiply length, width and height.','cm³');
 case 12:return q('A printer finishes '+b+' cards every '+k+' minutes in batches. How long to get at least '+(a*b-1)+' cards?',a*k,'Round the number of batches up before multiplying.','min');
 case 13:return q('Two buses leave now. One takes '+(a+b)+' minutes plus '+k+' stops of 2 minutes. The other takes '+(a+3*k)+' minutes plus a '+d+' minute wait. How long is the quicker trip?',Math.min(a+b+2*k,a+3*k+d),'Add each route’s delays before comparing.','min');
 case 14:return q('Buy '+b+' tickets at $'+a+' each. You pay with $'+(a*b+10*k)+'. How much change after a $'+d+' booking fee?',10*k-d,'Subtract both the total ticket cost and the single fee.','$');
 case 15:case 67:return q('Each crate holds '+b+' bottles. How many crates are needed for '+(a*b-1)+' bottles?',a,'A partially filled crate still counts.');
 case 16:return q('Write quarter to '+(hour+1)+' in the morning as a digital time.',time(hour*60+45,true),'Go back 15 minutes from the stated hour.','hh:mm');
 case 17:return q('Write '+time(t+720)+' in 24-hour time.',time(t+720,true),'Add 12 to the afternoon hour.','hh:mm');
 case 18:return q('Convert '+a+' minutes and '+b+' seconds into seconds.',60*a+b,'Multiply the minutes by 60 first.','s');
 case 19:return q('A class ends at '+time(900+a)+'. It lasts '+(30+b)+' minutes. Find the start in 24-hour time.',time(900+a-30-b,true),'Count backwards from the finish.','hh:mm');
 case 20:{const v=100*a+(L>1?90:10*k)+random(1,9);return q('Round '+(v/100).toFixed(2)+' to the nearest tenth.',Math.round(v/10)/10,'If the hundredths digit is 5 or more, increase the tenths by one. Carry if needed.')}
 case 21:case 36:case 38:return f('A sheet is divided into '+d+' equal strips. What fraction is '+n+' strips?',n,d,'Write selected parts over total equal parts.');
 case 22:case 42:case 44:return q(n+'/'+d+' = ?/'+(d*k)+'. Find the missing numerator.',n*k,'Multiply both parts by the same scale factor.');
 case 23:case 45:return q('Reduce '+(k*(d-1))+'/'+(k*d)+' to lowest terms.',(d-1)+'/'+d,'Divide both numbers by their highest common factor.','simplest fraction');
 case 24:case 41:case 46:return f('Which is larger, '+n+'/'+d+' or '+n+'/'+(d+1)+'?',n,d,compare);
 case 25:case 30:case 39:return q('A walk is '+(d*a)+' km long. How far is '+n+'/'+d+' of the walk?',a*n,'Divide by the denominator, then multiply by the numerator.','km');
 case 26:case 48:return f(n+'/'+d+' + 1/'+d,n+1,d,'Keep the common denominator and add the numerators.');
 case 27:case 50:return f((n+1)+'/'+d+' − 1/'+d,n,d,'Subtract the numerators only.');
 case 28:case 60:return f('Write '+a+' and '+n+'/'+d+' as an improper fraction.',a*d+n,d,'Convert each whole to '+d+' parts.');
 case 29:case 40:return f('A line from 0 to 1 has '+d+' equal intervals. What value is '+n+' intervals after zero?',n,d,'Each step is one divided by the number of intervals.');
 case 31:case 63:return q(n+'/'+d+' of a collection is '+(n*a)+'. How many in total?',d*a,'Find the value of one part, then rebuild the whole.');
 case 32:case 43:return f('A jar has '+a+' red beads and '+b+' blue beads. Add '+k+' blue beads. What fraction is now red?',a,a+b+k,'Recount all beads after the change.');
 case 33:case 61:return f('Find '+n+'/'+d+' of 1/'+k,n,d*k,'Multiply the numerators and multiply the denominators.');
 case 34:case 62:return q('How many portions of 1/'+d+' litre fit in '+a+' litres?',a*d,'Each litre makes '+d+' portions.');
 case 35:return f('How far below one half is '+(d-1)+'/'+(2*d)+'?',1,2*d,compare);
 case 37:return q('What is the denominator of '+n+'/'+d+'?',d,'The denominator names the total number of equal parts.');
 case 47:return f('Which lies in the middle when ordered by size? 1/'+d+', 1/'+(d+2)+', 1/'+(d+1),1,d+1,'Smaller unit fractions have larger denominators.');
 case 49:return f('1/'+d+' + 1/'+(2*d),3,2*d,'Rewrite both fractions in parts of size 1/'+(2*d)+'.');
 case 51:return f(a+' and 1/'+d+' minus 1/'+(2*d)+'. Give a single fraction.',2*d*a+1,2*d,'Convert the whole number and both fractions to the same denominator.');
 case 52:return q('How many hundredths are in '+(a/100).toFixed(2)+'?',a,'Two decimal places show hundredths.');
 case 53:case 57:return q('Write '+a+'/20 as a decimal.',a/20,'Multiply the numerator and denominator by five.');
 case 54:return q('Which is larger, '+(seed%2?a+'.'+k+' or '+a+'.0'+k:a+'.0'+k+' or '+a+'.'+k)+'?',a+k/10,'Compare tenths first.');
 case 55:return q((a/10).toFixed(1)+' + '+(b/100).toFixed(2)+' − 0.01',a/10+b/100-.01,'Line up decimal points.');
 case 56:return q('What percentage is '+a+' out of 100?',a,'Per cent means out of 100.','%');
 case 58:case 59:case 65:return q('A $'+money+' jacket is reduced by '+percent+'%. '+(id===58?'How much is saved?':'What is the new price?'),id===58?a*b:money-a*b,'Find 5% by dividing the price by 20.','$');
 case 64:return q('A tank holds '+(4*a*b)+' litres. Half is used, then a quarter of what remains. How much is left?',1.5*a*b,'After halving, keep three quarters of the remaining amount.','L');
 case 66:return q('Red to blue marbles are in the ratio '+b+' to '+d+'. There are '+(a*b)+' red marbles. How many blue?',a*d,'Find how many equal groups make the red total.');
 case 68:return q('A polygon has '+d+' sides. How many diagonals can be drawn from one vertex?',d-3,'Exclude the starting point and its two neighbours.');
 case 70:return q('A '+(a+k)+' m by '+(b+k)+' m rectangle has a square corner of side '+k+' m cut away. What area remains?',(a+k)*(b+k)-k*k,'Subtract the missing square from the whole rectangle.','m²');
 case 71:return q('Two adjacent angles form a straight line. One is '+angle+'°. Find the other.',180-angle,'A straight angle measures 180 degrees.','°');
 case 72:return q('Starting north, turn '+k+' quarter turns clockwise. How many degrees clockwise from north is the final direction? Give 0 to 359.',90*(k%4),'Remove groups of four turns.','°');
 case 73:return q('How many lines of symmetry does a regular '+d+'-sided polygon have?',d,'Each vertex lies on a symmetry axis. Count distinct axes, including those through edges.');
 case 74:case 75:return q('Translate ('+a+', '+b+') by '+k+' units right and '+d+' up. What is the new '+(id===74?'x':'y')+' coordinate?',id===74?a+k:b+d,'Horizontal movement changes x and vertical movement changes y.');
 case 76:return q('Stack '+a+' layers of '+b+' rows of '+d+' cubes. How many cubes?',a*b*d,'Count one layer before counting the stack.');
 case 77:case 79:return f('Draw one ball at random from '+a+' green and '+b+' gold balls. Find the probability of green.',a,a+b,'Favourable outcomes go over total outcomes.');
 case 78:return q('A code uses two different digits chosen from 1 to '+k+'. How many ordered codes are possible?',k*(k-1),'The first choice removes one option for the second.');
 case 80:return f('Draw twice without replacement from '+a+' red and '+b+' blue balls. What is the probability both are red?',a*(a-1),(a+b)*(a+b-1),'Multiply the red probabilities, reducing the counts on the second draw.');
 case 81:return q('Votes for three designs are shown. How many votes in total?',a+b+d,'Sum the frequencies.','',{bars:[a,b,d]});
 case 82:return q('Find the range of '+[a,b,d,k,a+b].join(', ')+'.',Math.max(a+b,d,k)-Math.min(a,b,d,k),'Subtract the smallest from the largest.');
 case 83:return q('A random sample of 20 contains '+b+' left-handers. Estimate how many in a group of '+(20*a)+'.',b*a,'Scale the sample to the population size.');
 case 84:return q('Combine '+a+' hundreds and '+(10+b)+' tens.',100*a+10*(10+b),'Regroup ten tens as a hundred.');
 case 85:return q('Round '+(a*100+10*b+k)+' to the nearest hundred.',100*Math.round((a*100+10*b+k)/100),'Compare the distances to the two nearest hundreds.');
 case 86:return q('Find the smallest multiple of '+b+' greater than '+a+'.',b*(1+Math.floor(a/b)),'Find how many full groups fit, then add one group.');
 case 87:return q(a+' × '+(10*b-1),a*(10*b-1),'Multiply by '+(10*b)+' then subtract one group.');
 case 88:return q('What is the remainder when '+(a*d+n)+' is divided by '+d+'?',n,'Find the largest whole multiple that fits.');
 case 89:return q('Bells ring every '+a+' and '+b+' minutes. They ring together now. When do they next coincide?',a*b/gcd(a,b),'Find the least common multiple.','min');
 case 90:case 95:return q('Term 1 is '+b+'. Add '+k+' each time. Find term '+a+'.',b+k*(a-1),'There is one fewer jump than the term number.');
 case 91:return q('Double a number then add '+a+' to get '+(2*b+a)+'. Find the number.',b,'Undo the addition before halving.');
 case 92:case 98:return q(k+'x + '+b+' = '+(k*a+b)+'. Find x.',a,'Subtract the constant and divide by the coefficient.');
 case 93:return q('I divide a number by '+b+' and get '+a+'. What was it?',a*b,'Reverse division with multiplication.');
 case 94:return q('Find '+b+'x + '+d+' when x = '+a+'.',a*b+d,'Replace x with its value before multiplying.');
 case 96:{const m=a*b+n;return q('Find the smallest whole number greater than '+m+' that leaves remainder 1 on division by '+b+'.',b*(Math.floor((m-1)/b)+1)+1,'Start with multiples and add one.')}
 case 97:return q('Three consecutive whole numbers sum to '+(3*a)+'. What is the largest?',a+1,'The middle number is the mean.');
 case 99:return q('There are '+(a+b)+' bicycles and tricycles with '+(2*a+3*b)+' wheels. How many tricycles?',b,'Imagine all vehicles have two wheels. Each extra wheel identifies a tricycle.');
 default:throw Error('Unknown skill');
 }
}
export function check(q,v){
 const s=v.trim();
 if(q.unit==='hh:mm')return /^\d{1,2}:\d{2}$/.test(s)&&s.padStart(5,'0')===q.answer;
 if(q.unit.endsWith('fraction')){
  const m=s.match(/^(\d{1,6})\s*\/\s*([1-9]\d{0,5})$/);
  const [a,b]=q.answer.split('/').map(Number);
  if(!m)return b===1&&String(a)===s;
  return a*Number(m[2])===b*Number(m[1])&&(q.unit==='fraction'||gcd(+m[1],+m[2])===1);
 }
 return /^(?:\d+\.?\d*|\.\d+)$/.test(s)&&Number(s)===Number(q.answer);
}
export function band(L){return L<=2?'F':L<=4?'I':'A'}
export const levels={F:'Foundational',I:'Intermediate',A:'Advanced'};
export const structure=L=>rules[band(L)];
export function makeSet(id,L,seed){
 const [count,required]=structure(L),qs=[],used=new Set();
 for(let i=0;i<count;i++){
  let t,h;
  for(let j=0;j<60;j++){
   t=task(id,L,(seed+=2654435761)>>>0);
   h=t.prompt+JSON.stringify(t.diagram);
   if(!used.has(h))break;
  }
  used.add(h);qs.push(t);
 }
 return {id,L,required,qs};
}
const day=t=>new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Melbourne',dateStyle:'short'}).format(t);
export function finish(p,run,now=Date.now()){
 const m=p.maths;
 if(m.run!==run||run.sets.flatMap(s=>s.qs).some(q=>!q.result))return;
 const assess=run.mode==='Assess',learn=run.mode==='Learn';
 let total=0,correct=0,passed=0,eligible=0,seconds=0;
 for(const set of run.sets){
  const {id,L,qs}=set;
  const score=qs.filter(q=>q.result.correct&&!q.result.help).length;
  total+=qs.length;correct+=score;
  const prev=level(p,id);
  for(const q of qs){
   const {help,correct:ok,elapsed}=q.result;
   seconds+=elapsed;
   if(learn||q.result.skipped)continue;
   if(help)observe(p,[id],{hint:true,adaptiveSet:true});
   observe(p,[id],{first:true,ok,independent:ok&&!help,tag:'maths practice',context:'study-'+run.mode,adaptiveSet:true});
  }
  if(learn||assess)continue;
  const v=p.skills[id]??=record();
  if(score>=set.required){
   passed++;
   if(L===prev)eligible++;
   v.masteredTiers??=[];
   if((!run.id||estimate(p.learning,id).mastered)&&!v.masteredTiers.includes(L))v.masteredTiers.push(L);
   if(L===prev)setLevel(p,id,L+1);
   v.failedTier=null;
  }else if(L===prev&&!qs.some(q=>q.result.skipped||q.result.help)){
   if(v.failedTier===L||score<set.required-1)setLevel(p,id,L-1);
   v.failedTier=L;
  }
 }
 const daily=run.mode==='Daily';
 const key=daily?'Daily':'Practice';
 const rows=p.learning?.events.filter(e=>e.session===run.id)||[]
 const trivial=rows.length&&rows.every(e=>e.repeat||e.previouslyMastered&&e.level<=2&&!e.retention)
 const earn=daily?eligible>=2&&correct>=Math.ceil(total*.6):eligible>0;
 const paid=m.rewards.some(r=>r.day===day(now)&&(r.kind===key||daily&&r.chest));
 let reward=null;
 if(!paid&&earn&&!learn&&!assess&&!trivial){
  const bp=daily?30:5;
  reward=grant(p,m,{kind:key,session:run.id||key+day(now),day:day(now),at:now,bp,xp:2*bp,chest:daily})
 }else if(!assess&&run.id)reward=participation(p,m,run.id,rows,now)
 const summary={at:now,name:run.name,seconds,correct,total,passed,reward,mode:run.mode};
 m.history.unshift(summary);m.history.length=Math.min(100,m.history.length);
 m.seconds=(m.seconds||0)+seconds;
 m.last={run,summary};m.run=null;
 return summary;
}

// Short original reasoning questions with the same skill IDs as practice.
export function examTask(i,id,seed){
 const q=task(id,i===2?5:3,seed);
 const a=3+seed%6,b=2+Math.floor(seed/10)%4,c=2+Math.floor(seed/64)%4;
 const set=(prompt,answer,hint,unit='')=>({...q,prompt,answer:String(answer),hint,unit,diagram:null});
 if(i===2||i===1){
  if(id===78)return set('A team of '+(a+2)+' pupils needs a captain and a deputy. Two pupils may serve as deputy only. How many different appointments are possible?',a*(a+1),'Choose a captain from the eligible pupils. All remaining pupils can be deputy.');
  if(id===99)return set('A quiz awards '+b+' points for a correct answer and subtracts 1 for a mistake. I answer all '+(a+c)+' questions and score '+(a*b-c)+'. How many did I get right?',a,'Imagine all answers were wrong. Each one changed to correct increases the score by '+(b+1)+'.');
  if(id===89)return set('Two lights flash together at noon. One flashes every '+a+' seconds, the other every '+(a+1)+' seconds. How often do they flash together in the next '+b+' minutes, excluding noon but including the end?',Math.floor(60*b/(a*(a+1))),'Consecutive periods share no factor above 1. Count complete common cycles.');
  if(id===96)return set('Find the smallest whole number greater than '+(a*b)+' that leaves remainder 1 when divided by either '+b+' or '+(b+1)+'.',(Math.floor((a*b-1)/(b*(b+1)))+1)*b*(b+1)+1,'Subtract one to look for a common multiple. Consecutive numbers are coprime.');
  if(id===97)return set('Five different positive whole numbers add to '+(5*a+15)+'. How large can the smallest one be?',a+1,'For a fixed smallest number, consecutive values minimise the sum. Their mean is the middle number.');
  if(id===64)return set('A box loses one third of its counters. Then one quarter of those remaining are removed. There are '+(3*a)+' left. How many were there originally?',6*a,'Reverse the second removal by multiplying by 4/3. Then reverse the first by multiplying by 3/2.');
  if(id===13)return set('A van holds '+(a+1)+' people and costs $'+(a*10)+' per trip. A car holds '+a+' people and costs $'+(a*10-4)+'. What is the least cost to take '+(2*a+1)+' people on separate trips?',20*a-4,'Two cars fall short by one. Compare one van and a car with two vans or three cars.','$');
  if(id===70)return set('A square garden has side '+(a+2*b)+' m. A path runs inside all four edges and is '+b+' m wide. What is the area of the path?',(a+2*b)**2-a*a,'Subtract the unpaved inner square. Its side loses two path widths.','m²');
 }
 if(i===3&&id===91)return set('A number machine adds '+a+', doubles the result, then subtracts '+c+'. Its output is '+(2*(a+b)-c)+'. What went in?',b,'Reverse the steps from last to first.');
 if(i===0&&id===8)return set('A camp begins on '+(30-a)+' April and runs for '+(a+b)+' days, counting arrival as day one. On what date in May does it end?',b-1,'Include the first day when counting the April dates.','May');
 return q;
}
