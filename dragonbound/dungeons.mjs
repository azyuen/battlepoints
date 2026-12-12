import {isVoid,voidDungeons,voidQuestion} from './voidlands.mjs';
import {isEmber,emberDungeons,emberQuestion} from './emberfall.mjs';
import {duneDungeons,isDune,duneQuestion} from './dunewatch.mjs';
import {crystalDungeons,isCrystal,crystalQuestion} from './crystaldeep.mjs';
import {elderDungeons,isElder,elderQuestion} from './elderwood.mjs';
import {frostKeys,isFrost,frostRoom,frostQuestion,skillIds} from './frostveil-v3.mjs';
import {reasoning} from './reasoning.mjs';
import {adaptive,challenge} from './adaptive.mjs';
import {boss} from './bosses.mjs';
import {frostRooms,frostDungeons} from './fractions.mjs';
import {WINDHAVEN,SKYFORGE,CLOUDSPIRE,STORMHEART,heartDungeon,cloudDungeon,isStormEducation,skyDungeon,windDungeon,windExpedition} from './windhaven.mjs';
export const dungeons={...voidDungeons,...emberDungeons,...duneDungeons,...crystalDungeons,...elderDungeons,
 [WINDHAVEN]:windDungeon,[SKYFORGE]:skyDungeon,[CLOUDSPIRE]:cloudDungeon,[STORMHEART]:heartDungeon,
 ...frostDungeons,
 ...Object.fromEntries(frostKeys.map((k,i)=>[k,{title:['Snowfall Village','Glacier Caverns','Frozen Clock Tower','Winter Citadel'][i],focus:['Reading clocks','Elapsed time','Clockwork schedules','Calendars & complex planning'][i],skills:Array.from({length:7},(_,j)=>skillIds[frostRoom(k,j)[1]][0]),art:'gate',requires:i?[frostKeys[i-1]]:[]}])) ,
 tower:{title:'Frozen Clock Tower',focus:'Time fundamentals',skills:[0,16,2,3,4,19,1],art:'gate',requires:[]},
 observatory:{title:'Tide Observatory',focus:'Calendars, midnight and scheduling',skills:[8,17,5,18,19,3,14],art:'charge',requires:['tower']},
 foundry:{title:'Brass Foundry',focus:'Metric conversion, scales and precision',skills:[6,7,15,20,6,7,20],art:'lift',requires:['tower']},
 citadel:{title:'Sunken Citadel',focus:'Perimeter, area and volume',skills:[9,10,11,9,10,11,15],art:'bridge',requires:['tower']},
 skybridge:{title:'Skybridge Sanctum',focus:'Rates and optimisation',skills:[12,15,13,12,14,13,12],art:'routes',requires:['observatory','foundry','citadel']},
 palace:{title:'Palace of the Timekeeper',focus:'Realm boss · mixed reasoning',skills:[0,5,6,10,11,12,14],art:'cage',requires:['tower','observatory','foundry','citadel','skybridge']}
};
export const unlocked=(s,k)=>!!dungeons[k]&&dungeons[k].requires.every(id=>s.history.some(h=>h.dungeon===id));
export const ranks=['Bronze','Silver','Gold','Platinum','Legendary'];
export function mastery(q){if(!q)return 'Bronze';const clean=q.clean||0,hard=q.hard||0,errors=q.errors||0,hints=q.hints||0;return ranks[clean>=8&&hard>=7&&!errors&&!hints?4:clean>=7&&hard>=5&&!hints?3:clean>=6&&hard>=3&&hints<=1?2:clean>=5&&hints<=2?1:0]}
export function expedition(r){if(isVoid(r.dungeon))return voidDungeons[r.dungeon].skills.map((skill,i)=>voidQuestion(r.dungeon,i,(r.seed+i*7919)>>>0,0,r.adaptiveLevels?.[skill]||1));if(isEmber(r.dungeon))return emberDungeons[r.dungeon].skills.map((skill,i)=>emberQuestion(r.dungeon,i,(r.seed+i*7919)>>>0,0,r.adaptiveLevels?.[skill]||1));if(isDune(r.dungeon))return duneDungeons[r.dungeon].skills.map((skill,i)=>duneQuestion(r.dungeon,i,(r.seed+i*7919)>>>0,0,r.adaptiveLevels?.[skill]||1));if(isCrystal(r.dungeon))return crystalDungeons[r.dungeon].skills.map((skill,i)=>crystalQuestion(r.dungeon,i,(r.seed+i*7919)>>>0,0,r.adaptiveLevels?.[skill]||1));if(isElder(r.dungeon))return elderDungeons[r.dungeon].skills.map((skill,i)=>elderQuestion(r.dungeon,i,(r.seed+i*7919)>>>0,0,r.adaptiveLevels?.[skill]||1));if(isStormEducation(r.dungeon))return windExpedition(r);if(isFrost(r.dungeon))return Array.from({length:8},(_,i)=>frostQuestion(r.dungeon,i,((r.seed||0)+i*7919)>>>0,0,r.adaptiveLevels?.[skillIds[frostRoom(r.dungeon,i)[1]][0]]||1));if(frostDungeons[r.dungeon])return frostRooms(r);const d=dungeons[r.dungeon],seed=r.seed??0;return [...d.skills.map((id,i)=>{const L=r.adaptiveLevels?.[id]||1,p=(r.engineVersion>=3?reasoning:adaptive)(id,(seed+i*7919)>>>0,L);return {...p,name:(r.dungeon==='observatory'?['Lunar iris','Current bridge','Abyssal jellyfish','Lunar lift','Moonfin wraith','Coral sentinel','Moon pearl seal']:r.dungeon==='foundry'?['Furnace valve','Conveyor gauge','Slag mite','Casting press','Rivet drone','Forge automaton','Forge core seal']:['Entrance mechanism','First passage','Ancient guardian','Hidden chamber','Crystal engine','Trial of the bridge','Vault sentinel'])[i],skill:[id],scene:[d.art,'bridge','guardian','lift','charge','routes','cage'][i],clue:'Passage '+(i+1)+' restored.',difficulty:L}}),{...(r.engineVersion>=2?boss(r.dungeon,seed,r.adaptiveLevels?.[14]||1):challenge(r.dungeon,seed,r.adaptiveLevels?.[14]||1)),difficulty:r.adaptiveLevels?.[14]||1}];}
