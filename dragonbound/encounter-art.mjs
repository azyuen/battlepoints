// Shared encounter presentation and sprite behaviours.
export const behaviours={
 enemy:{ready:'Spell charged!',action:'Cast magic attack',failure:'Spell needs more energy',reaction:'defeat'},
 portal:{ready:'Lock spell ready!',action:'Unlock portal',failure:'Portal remains sealed',reaction:'hinge'},
 gate:{ready:'Unlocking spell ready!',action:'Open gate',failure:'Gate remains locked',reaction:'hinge'},
 lock:{ready:'Lock spell ready!',action:'Unlock mechanism',failure:'Lock remains sealed',reaction:'activate'},
 gear:{ready:'Mechanism energised!',action:'Activate gears',failure:'More energy needed',reaction:'rotate'},
 bridge:{ready:'Restoration spell ready!',action:'Restore bridge',failure:'Bridge remains broken',reaction:'restore'},
 lift:{ready:'Lift controls unlocked!',action:'Activate lift',failure:'Lift remains inactive',reaction:'lift'},
 ice:{ready:'Melting spell charged!',action:'Melt barrier',failure:'Barrier remains frozen',reaction:'shatter'},
 seal:{ready:'Seal-breaking spell ready!',action:'Break seal',failure:'Seal remains intact',reaction:'shatter'},
 mechanism:{ready:'Magic ready!',action:'Activate mechanism',failure:'More energy needed',reaction:'activate'}
};
export const enemyKinds=new Set(['cog','wraith','sentinel','bell']);
export const encounterBehaviour=key=>behaviours[enemyKinds.has(key)?'enemy':key]||behaviours.mechanism;
export function groundShadow(c,x,y,rx=19,ry=4){c.save();c.fillStyle='rgba(12,25,39,.28)';c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();c.restore()}
export const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
