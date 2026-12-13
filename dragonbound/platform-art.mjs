// A deck's full collision span can be much longer than a single sprite.
// Preserve the end caps and repeat the middle at the same scale on both axes.
export function drawDeck(c,image,[sx,sy,sw,sh],x,y,width,maxHeight,inset=2){
 if(!image?.naturalWidth||!(width>0&&sw>0&&sh>0&&maxHeight>0))return;
 const scale=Math.min(width/sw,maxHeight/sh),height=sh*scale;
 const top=y-Math.min(inset,height*.4);
 if(width<=sw*scale+.01){
  c.drawImage(image,sx,sy,sw,sh,x,top,width,height);
  return;
 }
 const cap=sw*.25,edge=cap*scale;
 const part=(start,len,left)=>c.drawImage(image,start,sy,len,sh,left,top,len*scale,height);
 part(sx,cap,x);
 const end=x+width-edge;
 for(let pos=x+edge;pos<end-.001;pos+=2*edge){
  part(sx+cap,Math.min(2*cap,(end-pos)/scale),pos);
 }
 part(sx+sw-cap,cap,end);
}

// Scale a mechanism around its ground contact without moving its trigger.
export function atScale(c,x,y,scale,draw){
 if(scale===1)return draw();
 c.save();
 try{
  c.translate(x,y);c.scale(scale,scale);c.translate(-x,-y);
  draw();
 }finally{c.restore()}
}
