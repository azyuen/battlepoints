"""Offline snapshots of production renderers. Requires Python Playwright and Chromium."""
import argparse
import base64
import json
import mimetypes
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'http://localhost:8137'
PAN = '/dragonbound-3-preview/panorama.mjs'
BP = '/phaser-demo/walking.html'


def patch(source, marker, replacement):
    if source.count(marker) != 1:
        raise RuntimeError(f'Renderer changed. Review audit hook at {marker}')
    return source.replace(marker, replacement)


def serve(route):
    url = route.request.url
    path = urlsplit(url).path
    file = (ROOT / path.lstrip('/')).resolve()
    if not url.startswith(ORIGIN + '/') or ROOT not in file.parents:
        return route.abort()
    if path == '/lesson':
        return route.fulfill(content_type='text/html', body='<canvas></canvas>')
    if path == '/dragonbound/effects.mjs':
        marker = 'function staffBeam(c,x,y,X,Y,t,progress,alpha,profile,reduce=false){'
        src = patch(file.read_text(), marker, marker + '''
          window.auditBeam(c,x,y,X,Y,progress);
        ''')
        return route.fulfill(content_type='text/javascript', body=src)
    if path == PAN:
        src = patch(file.read_text(), 'draw(0);if(!reduced||success)raf=requestAnimationFrame(frame);', '''
          auditStart(c,party);
          draw(duration * window.sample);
          stop();''')
        src = patch(src, '}\n function frame(now){', '''
          auditFinish(canvas,256,floor,[startX+(endX-startX)*walk,floor-jump],[],
            plate||lever ? [controlX,floor-(plate?18-power*4:64*46/256)] :
            [targetX,storm||elder||crystal||dune||ember||voidlands?targetY:floor-targetY]);
          }
          function frame(now){''')
        return route.fulfill(content_type='text/javascript', body=src)
    if path == BP:
        src = patch(file.read_text(), 'function render(c, now) {', '''
          window.captureRoom = async (index, delay, bossOnly, walk, action, growth, staff) => {
            await texturesReady;
            loadout.growth=growth; loadout.staff=staff;
            startGame.click();
            if(index){room=index; selectRoom(); resetRoom();}
            if(bossOnly){
              placeRoomEnemies();
              const boss=enemies.find(e=>e.dormant);
              if(!boss) throw Error('Missing boss');
              enemies.splice(0,enemies.length,boss);
              mobileQueue=[];
            }
            await new Promise(resolve=>setTimeout(resolve,delay));
            if(walk){
              held.add('right');
              await new Promise(resolve=>setTimeout(resolve,walk));
              held.delete('right');
            }
            if(action){
              attack(action);
              await new Promise(resolve=>setTimeout(resolve,action==='dragon'?750:240));
            }
            window.takeFrame=true;
          };
          function render(c, now) {
            const capture=window.takeFrame;
            if(capture) auditStart(c);
            paintFrame(c,now);
            if(!capture) return;
            window.takeFrame=false;
            const floor=floorY();
            const lines=platformMode()?platforms.map(p=>[p.a-camera,p.b-camera,floor-p.h]):[];
            const aim=state.targetDistance==null?null:[state.x+state.face*state.targetDistance,state.targetY];
            auditFinish(c.canvas,W,floor,[state.x,floor-state.jump],lines,aim);
          }
          function paintFrame(c, now) {''')
        return route.fulfill(content_type='text/html', body=src)
    if not file.is_file():
        return route.fulfill(status=404)
    mime = 'text/javascript' if file.suffix == '.mjs' else mimetypes.guess_type(path)[0]
    route.fulfill(path=file, content_type=mime or 'application/octet-stream')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('scene', help='panorama key, frost-bp or storm-bp')
    parser.add_argument('index', type=int, help='zero-based lesson step or BP room')
    parser.add_argument('--staff', type=int, choices=range(25), default=0)
    parser.add_argument('--growth', type=int, choices=range(1, 6), default=3)
    parser.add_argument('--progress', type=float, default=0, help='lesson success fraction')
    parser.add_argument('--walk', type=int, default=0, help='BP right input in ms after settling')
    parser.add_argument('--action', choices=['staff','dragon','melee'], help='BP input after walking')
    parser.add_argument('--boss', action='store_true', help='skip waves in reference BP room 3')
    parser.add_argument('--delay', type=int, default=500, help='BP settling time in ms')
    parser.add_argument('--out', type=Path, required=True, help='output directory')
    args = parser.parse_args()
    realms = {'frost-bp':'', 'storm-bp':'stormreach'}
    for name in ['elderwood','crystaldeep','dunewatch','emberfall','voidlands']:
        realms[name+'-bp'] = name
    combat = args.scene in realms
    if args.boss and (args.scene not in ('frost-bp','storm-bp') or args.index != 3):
        parser.error('--boss requires frost-bp or storm-bp and index 3')
    if combat and args.progress or not combat and (args.walk or args.action):
        parser.error('Use --progress for lessons and --walk or --action for BP')
    if min(args.index, args.walk, args.delay) < 0 or not 0 <= args.progress <= 1 or (combat and args.index > 3):
        parser.error('Invalid progress or index')
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        page = browser.new_page(service_workers='block')
        page.route('**/*', serve)
        page.add_init_script(path=Path(__file__).with_suffix('.js'))
        page.on('pageerror', lambda exc: print(exc))
        if combat:
            page.goto(ORIGIN + BP + ('?' + realms[args.scene]))
            page.evaluate('args=>captureRoom(...args)', [args.index, args.delay, args.boss, args.walk, args.action, args.growth, args.staff])
        else:
            page.goto(ORIGIN + '/lesson')
            page.evaluate("""async ([key,i,g,u,staff])=>{
              const mod=await import('/dragonbound-3-preview/panorama.mjs');
              if(!mod.scenes[key]?.steps?.[i]) throw Error('Unknown scene or step');
              window.sample=u;
              await mod.createPanoramaPlayback(document.querySelector('canvas'),key,i,
                {gender:0,costume:0,staff,book:0,growth:g,element:2},u?'success':'idle');
            }""", [args.scene, args.index, args.growth, args.progress, args.staff])
        page.wait_for_function('!!window.result', timeout=10000)
        data = page.evaluate('window.result')
        data['sample'] = {k:v for k,v in vars(args).items() if k != 'out'}
        data['chromium'] = browser.version
        browser.close()
    if not any(b['file'].startswith('wizard-walk') for b in data['bounds']) and args.progress < .99:
        raise RuntimeError('Missing wizard. Check the renderer, asset loading and sample time.')
    args.out.mkdir(parents=True, exist_ok=True)
    for name in ['clean', 'overlay']:
        (args.out / f'{name}.png').write_bytes(base64.b64decode(data.pop(name).split(',')[1]))
    (args.out / 'metrics.json').write_text(json.dumps(data, indent=2) + '\n')


if __name__ == '__main__':
    main()
