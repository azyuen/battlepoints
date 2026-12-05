export const relics={tower:['Frostblade','Time Freeze','#a8efff'],observatory:['Lunar Amulet','Tidal Surge','#9daaff'],foundry:['Molten Armour','Inferno Blast','#ff9b55'],citadel:['Abyssal Shield','Tsunami','#65e4cf'],skybridge:['Storm Wings','Chain Lightning','#e1d3ff'],palace:['Chronos Crown','Temporal Rift','#ffda83']};
export const relicFor=item=>Object.values(relics).find(r=>item===r[0]||item?.endsWith(' · '+r[0]));
export const abilities=s=>Object.entries(relics).filter(([id])=>s.history.some(h=>h.dungeon===id)).map(([,r])=>r[1]);
