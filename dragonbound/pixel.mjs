// Raster primitives use integer world pixels, including diagonal edges.
export const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
export function ease(p,a=0,b=1){const u=clamp((p-a)/(b-a));return u*u*(3-2*u)}
export function rect(c,x,y,w,h,ink){c.fillStyle=ink;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
export function stroke(c,x,y,X,Y,ink,width=1){
 const n=Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y),1));
 for(let i=0;i<=n;i++)rect(c,x+(X-x)*i/n,y+(Y-y)*i/n,width,width,ink);
}
export function poly(c,ink,points){
 const ys=points.map(p=>p[1]);
 for(let y=Math.ceil(Math.min(...ys));y<Math.max(...ys);y++){
  const hits=[];let prev=points.at(-1);
  for(const pt of points){if((pt[1]>y)!==(prev[1]>y))hits.push(pt[0]+(y-pt[1])*(prev[0]-pt[0])/(prev[1]-pt[1]));prev=pt}
  hits.sort((a,b)=>a-b);
  for(let i=0;i<hits.length;i+=2)rect(c,Math.ceil(hits[i]),y,Math.ceil(hits[i+1])-Math.ceil(hits[i]),1,ink);
 }
}
export function oval(c,x,y,rx,ry,ink){
 for(let j=-Math.floor(ry);j<=ry;j++){const dx=Math.round(rx*Math.sqrt(Math.max(0,1-(j/ry)**2)));rect(c,x-dx,y+j,2*dx+1,1,ink)}
}
export function gem(c,x,y,size,light,shade){
 poly(c,shade,[[x,y-size],[x+size*.57,y-1],[x+2,y+size],[x-3,y+size-1],[x-size*.6,y]]);
 poly(c,light,[[x,y-size],[x+1,y+size-2],[x-size*.6,y]]);rect(c,x-1,y-size+2,1,3,'#fff4d0');
}
export function gear(c,x,y,r,t,brass,shadow){
 oval(c,x,y,r,r,shadow);oval(c,x,y,r-2,r-2,brass);oval(c,x,y,r*.70,r*.70,shadow);
 for(let i=0;i<8;i++){let a=t+i*Math.PI/4,dx=Math.cos(a),dy=Math.sin(a);rect(c,x+dx*r-2,y+dy*r-2,5,5,brass);if(i%2===0)stroke(c,x,y,x+dx*r*.8,y+dy*r*.8,brass,2)}
 oval(c,x,y,3,3,'#f0d399');rect(c,x-1,y-1,2,2,shadow);
}
export function sparkle(c,x,y,ink){rect(c,x-2,y,5,1,ink);rect(c,x,y-2,1,5,ink);rect(c,x,y,1,1,'#fff9df')}
