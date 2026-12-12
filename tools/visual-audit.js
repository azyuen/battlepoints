// Injected by visual-audit.py in a disposable browser context only.
const originalDraw = CanvasRenderingContext2D.prototype.drawImage;
let calls = null;
CanvasRenderingContext2D.prototype.drawImage = function(image, ...args) {
  originalDraw.call(this, image, ...args);
  if (calls?.includes(this) && image instanceof HTMLImageElement && this.globalAlpha > 0) {
    spritesInFrame.push({ image, args, matrix: this.getTransform(), smooth: this.imageSmoothingEnabled });
  }
};

let spritesInFrame, beam;
window.auditBeam = (ctx,x,y,X,Y,progress) => {
  if (!calls?.includes(ctx)) return;
  const transform = ctx.getTransform();
  const point = (x,y) => {
    const p = transform.transformPoint({x,y});
    return [p.x,p.y];
  };
  beam = {origin:point(x,y), end:point(X,Y), progress};
};
window.auditStart = (...contexts) => { calls = contexts; spritesInFrame = []; beam = null; };
window.auditFinish = (canvas, width, floor, player, surfaces, target) => {
  const sprites = spritesInFrame;
  calls = null;
  const scale = canvas.width / width;
  const copy = () => {
    const layer = document.createElement('canvas');
    layer.width = canvas.width;
    layer.height = canvas.height;
    return layer.getContext('2d', {willReadFrequently: true});
  };
  const overlay = copy(), probe = copy(), bounds = [];
  overlay.drawImage(canvas, 0, 0);
  overlay.scale(scale, scale);
  overlay.lineWidth = 1 / scale;
  for (const {image, args, matrix, smooth} of sprites) {
    // Replay each crop alone, including flips, rotations and party-layer transforms.
    probe.resetTransform();
    probe.clearRect(0, 0, canvas.width, canvas.height);
    probe.setTransform(matrix);
    probe.imageSmoothingEnabled = smooth;
    probe.drawImage(image, ...args);
    const {data} = probe.getImageData(0, 0, canvas.width, canvas.height);
    let l = canvas.width, r = 0, top = canvas.height, bottom = 0;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 32) continue;
      const x = (i >> 2) % canvas.width, y = Math.floor((i >> 2) / canvas.width);
      l = Math.min(x,l); r = Math.max(x+1,r);
      top = Math.min(y,top); bottom = Math.max(y+1,bottom);
    }
    if (r <= l || (r-l === canvas.width && bottom-top === canvas.height)) continue;
    const box = [l,top,r-l,bottom-top].map(v => +(v/scale).toFixed(2));
    bounds.push({file:image.src.split('/').pop(), box});
    overlay.strokeStyle = '#ff54ef';
    overlay.strokeRect(...box);
  }
  function line(x,y,x2,y2,color) {
    overlay.strokeStyle = color;
    overlay.beginPath(); overlay.moveTo(x,y); overlay.lineTo(x2,y2); overlay.stroke();
  }
  line(0,floor,width,floor,'#ffff00');
  for (const [a,b,y] of surfaces) line(a,y,b,y,'#00ffaf');
  if (beam) {
    beam.origin = beam.origin.map(v=>v/scale);
    beam.end = beam.end.map(v=>v/scale);
  }
  for (const [point,color] of [[player,'#00ffff'],[target,'#ff4020'],[beam?.origin,'#fff']]) {
    if (!point) continue;
    const [x,y] = point;
    line(x-6,y,x+6,y,color); line(x,y-6,x,y+6,color);
  }
  window.result = {floor, player, surfaces, target, beam, bounds,
    clean:canvas.toDataURL(), overlay:overlay.canvas.toDataURL()};
};
