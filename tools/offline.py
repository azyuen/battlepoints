"""Run after release stamping, in the Pages staging tree."""
from pathlib import Path
import hashlib
import json
from urllib.parse import quote

game = Path('dragonbound')
images = {'.png', '.webp', '.jpg', '.jpeg', '.gif', '.avif', '.svg', '.mp3', '.ogg', '.wav'}
art = sorted(p for folder in (game, Path('phaser-demo'), Path('stormreach-demo'), Path('dragonbound-3-preview'))
             for p in folder.rglob('*') if p.is_file() and 'tests' not in p.parts
             and (p.suffix.lower() in images or 'assets' in p.parts))
shell = [Path(p) for p in ('index.html', 'manifest.webmanifest', 'phaser-demo/walking.html',
                            'stormreach-demo/index.html', 'dragonbound-3-preview/panorama.mjs')]
shell += sorted(p for p in game.rglob('*') if p.is_file() and 'tests' not in p.parts
                and p.suffix in {'.html', '.js', '.mjs', '.css', '.json'} and p not in art)

def manifest(paths):
    return {quote(str(p)): [p.stat().st_size, hashlib.sha256(p.read_bytes()).hexdigest()] for p in paths}

index = game / 'index.html'
size = sum(p.stat().st_size for p in art)
index.write_text(index.read_text().replace('__ART_BYTES__', str(size)))
worker = Path('service-worker.js')
data = json.dumps(dict(art=manifest(art), shell=manifest(shell)), separators=(',', ':'))
worker.write_text(worker.read_text().replace('/* generated */{art:{},shell:{}}', data))
print(len(art), 'art files,', size, 'bytes plus', sum(p.stat().st_size for p in shell), 'bytes of game code')
