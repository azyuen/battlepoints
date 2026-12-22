const bank=[]
function add(m,l,k,q,a,h,t=''){bank.push({id:bank.length,m,l,k,q,a:a?a.split('|'):[],h,t})}
function choices(m,data,t=''){
data.trim().split('\n').forEach(row=>{let [l,k,q,a,h]=row.split('~');add(m,+l,k,q,a,h,t)})}
choices(3,`
1~Possession~Two foxes share a den. Which phrase means their den?~the foxes’ den|the fox’s den|the foxes den|the foxs’ den~Make fox plural first. The apostrophe follows the plural s.
1~Dialogue~Which sentence is punctuated correctly?~“Wait,” said Leo.|“Wait” said Leo.|“Wait,” Said Leo.|“Wait”, said Leo.~The comma belongs inside the speech marks. The reporting clause continues the sentence.
1~Tense~Yesterday he caught the ball and ___ home.~ran|runs|run|running~Both actions happened in the past.
1~Clauses~Which is a complete sentence?~Although it rained, we stayed.|Although it rained.|After the heavy rain.|Staying in the rain.~Although introduces a dependent clause. It needs a main clause.
2~Agreement~The box of old maps ___ missing.~is|are|have been|were~The subject is the singular box. Ignore the phrase describing its contents.
2~Reference~Asha won. Which sentence makes that clear?~After winning, Asha rang Eve.|Asha rang Eve after she won.|Eve rang Asha after she won.|She won and rang her.~The introductory phrase describes the subject immediately following it.
2~Editing~Which joins two complete thoughts correctly?~We waited, but nobody came.|We waited, nobody came.|We waited nobody came.|We waited, however nobody came.~A comma alone cannot join these independent clauses. Add a coordinating conjunction.
2~Contractions~The bird stretched ___ wings. ___ ready to fly.~its / It’s|it’s / Its|its / Its|it’s / It’s~Only the second gap expands to it is.
3~Modifiers~Who looked through the telescope? Choose the clearest sentence.~Looking through the telescope, I spotted a moon.|Looking through the telescope, a moon appeared.|A moon appeared looking through the telescope.|Looking through the telescope, the sky darkened.~Place the person doing the looking next to the opening phrase.
3~Parallel structure~The role involves collecting seeds, recording their mass and ___ .~labelling jars|to label jars|jars are labelled|we label jars~Keep all three actions in the same grammatical form.
3~Precision~Which edit keeps the meaning of “Only Liv saw the comet”?~Nobody except Liv saw the comet.|Liv saw nothing except the comet.|Liv only glimpsed the comet.|Liv saw the comet alone that evening.~Only limits who saw it. We know nothing about what else Liv saw.
3~Punctuation~Which sentence uses a colon correctly?~One tool was missing: a compass.|The tool was: a compass.|We needed: a compass.|We searched for: a compass.~Here the colon follows a complete statement and introduces its explanation.`)
choices(4,`
1~Context~The creek was shallow enough to wade across. What does wade suggest?~walk through water|jump over water|swim underwater|float downstream~Shallow water lets feet touch the bottom.
1~Nuance~Which word suggests continuing despite setbacks?~persistent|reluctant|careless|hesitant~A persistent person keeps trying even when progress is difficult.
1~Roots~A telescope and a telephone both involve what idea?~distance|sound|light|speed~The Greek element tele means far.
1~Precision~Which verb suggests moving quietly to avoid attention?~crept|marched|dashed|strode~Creeping suggests slow, cautious movement.
2~Connotation~Which suggests careful spending with a positive tone?~thrifty|stingy|miserly|mean~Thrifty praises wise use of resources. The others suggest unwillingness to share.
2~Multiple meanings~The committee tabled a motion at the Australian council meeting. What was the motion?~a formal proposal|a movement|a table decoration|a vote count~The council context points to an idea put forward for discussion.
2~Analogy~Blueprint is to building as outline is to …~essay|architect|paragraph heading|pencil~The first item is a plan for the finished work.
2~Context~The results were inconclusive. What can we say?~They settled nothing for certain.|They proved the claim false.|They were invented.|They confirmed the prediction.~The prefix in- negates conclusive. Uncertainty does not imply failure.
3~Nuance~Which suggests accepting something unwillingly?~grudgingly|cautiously|eagerly|quietly~Caution implies care. Grudging acceptance implies resentment.
3~Precision~The findings are tentative. Which paraphrase fits best?~They may change with more evidence.|They are certainly wrong.|They cannot be tested.|They are permanent.~Tentative conclusions are provisional.
3~Figurative language~The mayor tried to pour oil on troubled waters. What was the aim?~ease a conflict|hide evidence|increase pressure|delay a vote~The image suggests calming a rough surface.
3~Roots~Which word means to speak against a claim?~contradict|dictate|predict|confer~Contra means against and dict relates to saying.`)
function read(t,d){choices(1,d,t)}
read(`At the last stop, Nell watched the bus pull away. Inside her pocket, the medal pressed a cold circle into her palm. She had imagined running up the path, shouting the news. Instead she paused at the gate. Through the window she could see her brother folding his racing chair into its bag.\n\nShe slipped the medal under her collar and went inside. “How did your race go?” she asked.`,`
1~Detail~Where does Nell hide the medal at the end?~Under her collar|In her pocket|In the bag|On the bus~Track the medal from the first paragraph to the second.
2~Inference~What best explains Nell’s change of plan?~She wants to hear about her brother before celebrating.|She knows her brother lost.|She stole the medal.|She dislikes racing.~She hides her medal and asks about his race. His result is unknown.
3~Writer’s craft~What does the imagined run up the path achieve?~It makes her later restraint stand out.|It reveals the race distance.|It explains why she missed the bus.|It shows she is tired.~Compare the noisy arrival in her imagination with the quiet action at the gate.`)
read(`School bulletin\n“Our new shade sails have doubled lunchtime reading!” On Tuesday, 24 children read outside. A week earlier, before the sails went up, only 12 did.\n\nLibrarian’s diary\nTuesday was the first day of our outdoor comic swap. Last Tuesday it rained until halfway through lunch.`,`
1~Comparison~What doubled according to the actual counts?~Children reading outside on those two days|Minutes spent reading|Books borrowed|All readers in the school~The counts describe children outside, with no measure of time or indoor reading.
2~Evidence~How does the diary affect the headline?~It offers other reasons for the increase.|It proves the counts are wrong.|It proves shade has no effect.|It confirms shade caused the change.~Weather and the swap also changed.
3~Evaluation~Which follow-up would best test the shade claim?~Compare similar areas with and without shade over many similar lunches, keeping events alike.|Count sails at nearby schools.|Ask the comic organiser whether children smiled.|Count readers only on sunny days after installation.~Compare like with like and vary shade while keeping other factors similar.`)
read(`Night shift\nThe houses button up their lights,\nthe last train pulls a silver thread.\nBeneath the bins, a whiskered nose\nreads every story dinner left.`,`
1~Setting~When is the scene most likely set?~Late evening|At noon|At breakfast|Mid-afternoon~The title, last train and lights going out work together.
2~Imagery~What links the first two lines?~Images of sewing and clothing|Sounds of wildlife|Different meals|The smell of metal~Button and thread belong to the same family of images.
3~Interpretation~What does “reads every story” suggest?~Smells reveal what people ate.|The bins contain newspapers.|A child is reading aloud.|The animal remembers every house.~The nose acts like a reader, piecing together clues from scraps.`)
read(`On a windy ridge, two identical dishes caught rain. One stood beside a low wall. The other stood out in the open. The sheltered dish collected more water on four of five nights.\n\n“We should move the vegetable beds beside the wall,” said Sol. “Plants will grow faster there.”`,`
1~Detail~Which dish usually collected more water?~The sheltered one|The exposed one|Neither|The account never says~Four of five nights favoured the dish beside the wall.
2~Reasoning~What was measured directly?~Water in dishes|Plant growth|Hours of sunlight|Water in the soil~Separate observations from Sol’s prediction.
3~Assumption~Which assumption connects Sol’s evidence to the prediction?~Extra collected water will translate into better growing conditions.|The dishes have different shapes.|Every night is calm.|Vegetables can grow without light.~No plants were tested. The wall might also affect sunlight.`)
const words=[
['colour','The wall needs a brighter ___.','Keep the Australian ending -our.'],['because','We stopped ___ it rained.','Break it into be + cause.'],['separate','Keep the colours ___.','Remember the a after p.'],['caught','She ___ the ball.','The middle letters are aug.'],['library','He borrowed a novel from the ___.','Listen for both r sounds.'],['believe','I ___ your story.','The middle vowel pair is ie.'],
['necessary','Is a permit ___?','One c and two s letters.'],['environment','Protect the natural ___.','Keep the n before ment.'],['disappear','The sun will ___ behind the hill.','Join dis and appear.'],['beginning','Start at the ___.','Double the final n before adding ing.'],['privilege','It was a ___ to meet her.','The ending is lege.'],['neighbour','Our ___ lives next door.','Use eigh and the Australian ending our.'],
['accommodation','We booked overnight ___.','Double both c and m.'],['conscience','His guilty ___ kept him awake.','Join con and science.'],['rhythm','Clap the ___ of the music.','The only vowel letter here is y.'],['exaggerate','Do not ___ the size of the fish.','Double g and single r.'],['maintenance','The lift is closed for ___.','Maintain changes to mainten before ance.'],['parliament','The bill passed through ___.','Remember the ia after l.']]
words.forEach(([a,q,h],i)=>add(5,1+Math.floor(i/6),'Dictation',q,a,h))
const debate=['Should school start an hour later?','Should children choose their own seats in class?','Should every school have a vegetable garden?','Should a town switch off streetlights to see the stars?','Should museums return fossils to where they were found?','Should robots mark schoolwork?','Should the first Mars settlement have a school?','Should public transport be free?','Should inventions always be shared freely?']
const story=['A key arrives in an envelope addressed to nobody.','The school bell rings at midnight.','A page in the atlas is still wet.','Your shadow starts counting down.','A museum exhibit remembers your name.','Every clock except one stops.','The last message from Earth','A promise worth breaking','The price of silence']
debate.forEach((p,i)=>{
let l=1+Math.floor(i/3),s=story[i]
add(0,l,'Three angles',p+' Give three different reasons for your position.',null,'Change perspective each time. Who gains time? Who pays? Who might be left out? Check whether two reasons could use the same example.')
add(0,l,'Story seeds',s+' Invent three different ways this could unfold.',null,'Change the cause. Try an accident, a secret and a deliberate choice. Give each a different consequence.')
add(0,l,'Consequences',p+' Imagine the answer is yes. Trace three linked effects.',null,'Start with tomorrow. What changes a month later because of that? What might nobody have predicted?')
add(0,l,'Opposite view',p+' Defend the side you usually disagree with.',null,'Choose the person with the most to lose. What would they want others to understand?')
add(2,l,'Elaboration',p+' Develop one convincing paragraph.',null,'Make a claim. Explain why it matters. Show a specific example. Link it back to your claim.')
add(2,l,'Essay plan',p+' Plan a persuasive essay.',null,'State your view, choose distinct reasons and anticipate a reasonable objection. Finish with a call to action.')
add(2,l,'Narrative',s+' Write a short story with a turning point.',null,'Give someone a goal, put a choice in their way and show how that decision changes the ending.')
add(2,l,'Persuasive writing',p+' Write your case for the school magazine.',null,'Open with a reason to care. Give each reason its own paragraph and example. Answer an objection before closing.')
})
;['The storm was bad.','The tunnel was scary.','The garden was beautiful.','The journey was difficult.','The crowd was angry.','The experiment was strange.'].forEach((p,i)=>add(2,1+i%3,'Sentence craft',p+' Rewrite this so the reader can picture it without the adjective.',null,'Use a precise verb and a sensory detail. What would a camera capture?'))
export {bank,debate,story};
