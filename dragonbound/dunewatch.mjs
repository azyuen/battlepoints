export const duneKeys=['oasis-of-fortune','temple-of-chance','sunspire-observatory','sanctum-of-the-sands'];
export const duneFiles=['oasis','temple','observatory','sanctum'];
export const isDune=id=>duneKeys.includes(id);
export const duneBoss=(id,step)=>id===duneKeys[3]&&step===6;
export const duneSkills=['Likelihood','Counting outcomes','Simple probability','Compound probability','Frequencies and graphs','Centre and spread','Sampling and prediction'];
const titles=['Oasis of Fortune','Temple of Chance','Sunspire Observatory','Sanctum of the Sands'];
const subjects=['Chance and possible outcomes','Probability and equally likely outcomes','Collecting and interpreting data','Probability and statistics challenges'];
export const duneRooms=[
 [
 ['Caravan signal',0,'F','signal','A brass dial once told travellers which caravan flags they might see.'],
 ['Scorpion patrol',1,'F','scorpion','A scorpion guards the tile bag beside the well.'],
 ['Fortune wheel',2,'F','wheel','Sand has jammed the spinner that assigns the water turns.'],
 ['Well counterweight',0,'I','balance','Two token baskets hang beside the well. The heavier chance must tip the balance.'],
 ['Gilded Scarab',2,'I','scarab','The scarab has covered one colour on the caravan tally.'],
 ['Water allotment',2,'I','gauge','The cistern regulator needs a forecast of the next water deliveries.'],
 ['Oasis crossing',2,'A','ferry','The ferryman needs a fair draw before the last caravan crosses.']
 ],[
 ['Paired rune doors',1,'F','gate','The gate takes one sun rune and one moon rune.'],
 ['Sunspire Sentinel',2,'F','obelisk','The sentinel marks a safe interval on a numbered die.'],
 ['Two-dial lock',3,'I','twins','Two independent wheels must agree to release the lock.'],
 ['Return chute',3,'I','chute','A brass chute returns each token before the next draw.'],
 ['Sandstone Golem',3,'I','golem','The golem seals the chute. Drawn tokens now stay out.'],
 ['Temple hourglass',3,'I','glass','The timer gives the gatekeeper two tries to call a sun.'],
 ['Fair passage',3,'A','templeSeal','Choose a fair entry price to bring the temple ledger back into balance.']
 ],[
 ['Weather register',4,'F','register','The night watch left wind readings in the brass recorder.'],
 ['Scarab census',4,'F','scarab','The scouts recorded beetles with a pictograph key.'],
 ['Signal comparison',4,'I','signal','The beacon must compare readings from two outposts.'],
 ['Median lens',5,'I','lens','The telescope needs the middle observation to focus.'],
 ['Stone archive guard',5,'I','golem','A stone guard blocks the shelf holding the temperature records.'],
 ['Missing observation',5,'I','register','One plate has fallen out of a set of star counts.'],
 ['Sunspire forecast',6,'A','forecast','The star table must combine reports from two different watches.']
 ],[
 ['Sand sample',6,'F','gauge','The surveyors have brought a random sample from the dunes.'],
 ['Sunspire sentry',2,'I','obelisk','The sentry challenges travellers to compare two scouts’ records.'],
 ['Forecast balance',5,'I','balance','Two teams logged different numbers of journeys. Their records must be combined.'],
 ['Conditional gate',3,'I','gate','A scout has narrowed the search to a single caravan.'],
 ['Scorpion seal',3,'I','scorpion','A scorpion guards a pouch with two colours of seal stones.'],
 ['Forecast engine',6,'A','forecast','The engine prices a delivery using its reward and its risk.'],
 ['The Sandwarden',3,'A','sandwarden','Three forecasting seals bind the guardian. Restore each one to let the Sandwarden rest.']
 ]];
export const duneDungeons=Object.fromEntries(duneKeys.map((id,i)=>[id,{title:titles[i],focus:subjects[i],skills:duneRooms[i].map(row=>77+row[1]),requires:i?[duneKeys[i-1]]:[],art:'gate'}]));
const gcd=(a,b)=>b?gcd(b,a%b):a;
function ratio(n,d){const g=gcd(n,d);return (n/g)+'/'+(d/g)}
function chart(labels,values,unit){
 const max=Math.max(...values);
 return '<figure style="margin:.25em auto;width:min(100%,19em)"><figcaption>'+unit+'</figcaption>'+labels.map((label,i)=>'<div style="display:grid;grid-template-columns:4em 1fr 2em;align-items:center;gap:.5em"><span>'+label+'</span><span style="background:#b88643;height:.7em;width:'+values[i]*100/max+'%"></span><b>'+values[i]+'</b></div>').join('')+'</figure>';
}
function spinner(n,gold){
 const path=i=>{const a=i*2*Math.PI/n-Math.PI/2,b=a+2*Math.PI/n;return 'M50 50L'+(50+44*Math.cos(a))+' '+(50+44*Math.sin(a))+'A44 44 0 0 1 '+(50+44*Math.cos(b))+' '+(50+44*Math.sin(b))+'Z'};
 return '<svg role="img" aria-label="Wheel with '+gold+' gold and '+(n-gold)+' blue equal sectors" viewBox="0 0 100 100" width="104">'+Array.from({length:n},(_,i)=>'<path d="'+path(i)+'" fill="'+(i<gold?'#e5ae48':'#3e759c')+'" stroke="#fff6e0" stroke-width="1.4"/>').join('')+'</svg>';
}
export function duneQuestion(id,step,seed,index=0,level=1){
 const room=duneKeys.indexOf(id),[name,skill,type,device,discovery]=duneRooms[room][step];
 let state=seed>>>0;const roll=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*n)};
 const a=2+roll(4+level),b=2+roll(4+level),k=2+roll(4),n=4+roll(4+level),g=1+roll(n-1),extra=1+roll(4),hard=level>=3;
 let diagram='',story,guide,field;
 function number(s,v,h,u=''){story=s;guide=h;field={type:'number',label:'Answer',unit:u,value:v}}
 function chance(s,num,den,h){story=s;guide=h;field={type:'fraction',label:'Probability',value:ratio(num,den)}}
 function pick(s,v,choices,h){story=s;guide=h;const offset=roll(choices.length);field={type:'select',label:'Choose',value:v,options:choices.slice(offset).concat(choices.slice(0,offset))}}
 const bag=a+' gold and '+b+' blue tokens',total=a+b;
 const records=[a,a+extra,a+b+extra,a+b+extra+k,a+b+extra+k+1];
 const shuffled=records.map(v=>[roll(65536),v]).sort((l,r)=>l[0]-r[0]).map(pair=>pair[1]);
 switch(room*7+step){
 case 0:{const count=[0,n,g][roll(3)];pick('A pouch contains '+n+' flags, including '+count+' gold. One flag is drawn at random. Is drawing gold impossible, possible but uncertain, or certain?',count===0?'Impossible':count===n?'Certain':'Possible but uncertain',['Impossible','Possible but uncertain','Certain'],'Look for no gold flags, all gold flags, or a mix.');break}
 case 1:number('A bag has tiles numbered 1 to '+(n+extra)+'. How many different numbers '+(hard?'are greater than '+extra:'can be drawn')+'?',hard?n:n+extra,'Count the eligible numbers, including the last one.');break;
 case 2:diagram=spinner(n,g);chance('Spin this fair wheel once. What is the probability of landing on '+(hard?'blue':'gold')+'?',hard?n-g:g,n,'Count sectors of the requested colour over all equal sectors.');break;
 case 3:{const delta=roll(3)-1;pick('Bag A has '+a+' gold and '+a+' blue. Bag B has '+(a*k+delta)+' gold and '+(a*k)+' blue. Which bag gives the greater chance of gold?',delta===0?'Equal chance':delta>0?'Bag B':'Bag A',['Bag A','Bag B','Equal chance'],'Bag A is half gold. Decide whether Bag B is above, below or exactly half gold.');break}
 case 4:chance('Of '+(total+k)+' seal stones, '+a+' are red and '+b+' are blue. The rest are gold. What is the chance of drawing gold at random?',k,total+k,'Subtract both known counts from the total.');break;
 case 5:number('Each delivery independently reaches the oasis with probability '+ratio(g,n)+'. About how many of '+n*k+' deliveries would you expect to arrive?',g*k,'Multiply the number of deliveries by the chance of one arrival.','deliveries');break;
 case 6:number('A bag contains '+a+' gold and '+(a*k+extra)+' blue stones. Add only gold stones until the chance of gold is '+k+'/'+(k+1)+'. How many must be added?',k*(a*k+extra)-a,'At the target ratio there are k gold stones per blue stone, where k is the numerator. Find the target gold count first.');break;
 case 7:number('Each gate code uses one of '+a+' sun runes followed by one of '+b+' moon runes'+(hard?' and one of '+k+' star runes':'')+'. How many distinct codes are possible?',a*b*(hard?k:1),'Multiply the number of choices at each position.');break;
 case 8:chance('A fair die has faces numbered 1 to '+n+'. Find the probability of rolling '+(hard?'strictly greater than ':'at most ')+g+'.',hard?n-g:g,n,'Count the faces meeting the condition, then divide by all faces.');break;
 case 9:chance('Two independent wheels have '+a+' and '+b+' equal sectors. The first has one sun. The second has '+(hard?'two suns':'one sun')+'. What is the chance of two suns?',hard?2:1,a*b,'Multiply the chances from the two independent wheels.');break;
 case 10:chance('Draw twice from '+bag+', replacing and mixing after each draw. What is the chance of '+(hard?'two gold tokens':'gold then blue')+'?',a*(hard?a:b),total*total,'Replacement keeps the second draw’s probabilities the same.');break;
 case 11:chance('Draw twice from '+bag+' without replacement. What is the chance of '+(hard?'two gold tokens':'gold then blue')+'?',a*(hard?a-1:b),total*(total-1),'Remove the first gold token from the bag before calculating the second chance.');break;
 case 12:chance('On each of two independent turns, the chance of sun is 1/'+n+'. What is the chance of at least one sun?',2*n-1,n*n,'Subtract the chance of two misses from one.');break;
 case 13:number('One of '+n+' equally likely doors pays '+n*k+' tokens. The others pay '+a+' tokens each. If all prizes are increased by '+b+' tokens, what is the fair entry fee for '+n+' independent plays in total?',n*k+(n-1)*a+n*b,'For n plays the expected total equals the sum of the n possible prizes, with the increase applied to every prize.','tokens');break;
 case 14:diagram=chart(['North','East','West'],[a,b,k],'Days of wind from each direction');number(hard?'How many days were recorded altogether?':'How many days had an east wind?',hard?a+b+k:b,'Read the labelled bars. A total uses all three bars.','days');break;
 case 15:diagram='<div role="img" aria-label="'+a+' symbols. Each symbol represents '+k+' scarabs.">'+Array(a).fill('◆').join(' ')+'<br>◆ = '+k+' scarabs</div>';number('How many scarabs does this row represent'+(hard?' after adding one more symbol':'')+'?',(a+(hard?1:0))*k,'Multiply the number of symbols by the key.','scarabs');break;
 case 16:diagram=chart(['Oasis','Temple','Spire'],[a,a+b,a+b+k],'Signals received');number('How many more signals reached the Spire than the Oasis?',b+k,'Read both values, then subtract the smaller.','signals');break;
 case 17:{
  const values=hard?[...shuffled,a-1]:shuffled;
  number('The lens readings are '+values.join(', ')+'. Find their median.',hard?(records[1]+records[2])/2:records[2],hard?'Order the six readings, then average the middle pair.':'Order the five readings and take the middle one.');break
 }
 case 18:number('The stone archive records '+shuffled.join(', ')+' degrees. Find the range'+(hard?' after excluding the highest reading':'')+'.',(hard?records[3]:records[4])-a,'Subtract the lowest retained value from the highest retained value.','°');break;
 case 19:number('Four plates have a mean of '+(a+b)+'. Three show '+a+', '+(a+b+1)+' and '+(a+b-1)+'. What does the fourth show?',a+2*b,'Multiply the mean by four, then subtract all three known readings.');break;
 case 20:chance('The first watch saw '+a+' storms in '+total+' days. The second saw '+k+' in '+(k+extra)+' different days. Use both records to estimate the storm probability for a day.',a+k,total+k+extra,'Pool storm days and total observed days before dividing.');break;
 case 21:if(index%2===1){
  const options=[['Mix the whole batch and draw blindly','Use random numbers to select labelled grains','Draw from a thoroughly shuffled bag without looking'][roll(3)],'Pick only shiny grains','Take only grains from the top layer'];
  pick('Which method gives a fair sample of '+n+' grains from a mixed batch of '+n*(a+k)+' grains?',options[0],options,'Give each grain the same chance of selection.');
 }else number('In a random sample of '+n+' sand grains, '+g+' are amber. Estimate how many amber grains are in a batch of '+n*(a+k)+'.',g*(a+k),'Scale the sample count by the batch-to-sample size ratio.','grains');break;
 case 22:{const delta=roll(3)-1;pick('Scout A found shelter on '+a+' of '+total+' journeys. Scout B found shelter on '+(a*k+delta)+' of '+total*k+'. Who had the higher success rate?',delta===0?'Equal rates':delta>0?'Scout B':'Scout A',['Scout A','Scout B','Equal rates'],'Compare successful journeys using the same denominator.');break}
 case 23:number('The first team made '+k+' trips averaging '+a+' days. A second made '+(2*k)+' trips averaging '+(a+3*b)+' days. What was the mean across all trips?',a+2*b,'Find total days for each team and divide their sum by the total number of trips.','days');break;
 case 24:chance('East caravan carries '+bag+'. West carries '+b+' gold and '+k+' blue. You know a randomly drawn token came from East. What is its chance of being gold?',a,total,'Use only tokens from the caravan identified by the clue.');break;
 case 25:chance('Two tokens are drawn without replacement from '+bag+'. What is the chance they have different colours?',2*a*b,total*(total-1),'Add the probabilities of gold then blue and blue then gold.');break;
 case 26:number('A delivery succeeds with probability '+ratio(g,n)+'. A success earns '+(n-g)*a+' tokens and a failure loses '+g+' tokens. What net gain is expected across '+n+' deliveries?',g*(n-g)*(a-1),'Multiply each outcome by its expected frequency, then subtract expected losses.','tokens');break;
 case 27:
  if(index%3===0)chance('The first seal opens if two independent fair '+n+'-sector wheels show the same symbol. Both have the same '+n+' distinct symbols. What is the chance?',1,n,'Once the first wheel stops, exactly one sector on the second matches.');
  else if(index%3===1)number('The second seal records '+k+' calm days averaging '+a+' signals and '+(2*k)+' windy days averaging '+(a+3*b)+' signals. Find the overall daily mean.',a+2*b,'Combine the total signals and divide by all observed days.');
  else chance('The final seal draws twice without replacement from '+bag+'. Given that the first stone was blue, what is the chance the second is gold?',a,total-1,'One blue stone is gone. Count the remaining gold stones over the remaining total.');
 }
 const enemy=['scorpion','scarab','obelisk','golem','sandwarden'].includes(device);
 return {name,skill:[77+skill],type,device,scene:device,discovery,story,diagram,fields:[field],guide,hint:guide,action:enemy?'Release dragon attack':'Power the mechanism',clue:device==='sandwarden'?'The seals lift. The Sandwarden settles into the quiet sand.':name+(enemy?' subdued.':' restored for now.'),difficulty:level};
}
