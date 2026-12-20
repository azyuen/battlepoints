"""Run after release stamping, in the Pages staging tree."""
from pathlib import Path
import re
import hashlib
import json
from urllib.parse import quote

game = Path('dragonbound')
images = {'.png', '.webp', '.jpg', '.jpeg', '.gif', '.avif', '.svg', '.mp3', '.ogg', '.wav'}
art = sorted(p for folder in (game, Path('phaser-demo'), Path('stormreach-demo'), Path('dragonbound-3-preview'))
             for p in folder.rglob('*') if p.is_file() and 'tests' not in p.parts
             and (p.suffix.lower() in images or 'assets' in p.parts))
# Existing installations may still serve an older root page while refreshing.
hub = Path('hub/index.html')
hub.parent.mkdir(exist_ok=True)
hub.write_text(Path('index.html').read_text().replace('<meta charset="utf-8">', '<meta charset="utf-8"><base href="../">', 1))
shell = [Path(p) for p in ('index.html', 'hub/index.html', 'english/index.html', 'maths/index.html', 'manifest.webmanifest', 'phaser-demo/walking.html',
                            'stormreach-demo/index.html', 'dragonbound-3-preview/panorama.mjs')]
shell += sorted(p for p in game.rglob('*') if p.is_file() and 'tests' not in p.parts
                and p.suffix in {'.html', '.js', '.mjs', '.css', '.json'} and p not in art)

def manifest(paths):
    return {quote(str(p)): [p.stat().st_size, hashlib.sha256(p.read_bytes()).hexdigest()] for p in paths}

index = game / 'index.html'
size = sum(p.stat().st_size for p in art)
worker = Path('service-worker.js')
assets = manifest(art)
if '__BUILD_VERSION__' in worker.read_text():
    # Keep an installable fallback for hosts that publish main verbatim.
    source = re.sub(r"current='[a-f0-9]{40}'; // source build",
                    "current='" + '0'*40 + "'; // source build", index.read_text())
    source = re.sub(r"\|\|[0-9]+; // source size", f"||{size}; // source size", source)
    # Change the top-level worker even on browsers that miss imported script changes.
    template = re.sub(r"offline-source\.js\?v=[a-f0-9]{40}",
                      'offline-source.js?v=' + '0'*40, worker.read_text())
    files = manifest([p for p in shell if p != index])
    fingerprint = hashlib.sha256((source + template + json.dumps([assets, files])).encode()).hexdigest()[:40]
    worker.write_text(template.replace('0'*40, fingerprint))
    index.write_text(source.replace('0'*40, fingerprint))
    data = dict(build=fingerprint, art=assets, shell=manifest(shell))
    Path('offline-source.js').write_text('self.sourceRelease=' + json.dumps(data, indent=1) + ';\n')
else:
    index.write_text(index.read_text().replace('__ART_BYTES__', str(size)))
    data = json.dumps(dict(art=assets, shell=manifest(shell)), separators=(',', ':'))
    worker.write_text(worker.read_text().replace('/* generated */null', data))
print(len(art), 'art files,', size, 'bytes plus', sum(p.stat().st_size for p in shell), 'bytes of game code')
