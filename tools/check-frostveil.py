"""Compare rendered Frostveil silhouettes with the approved cb49751 captures."""
import argparse
import json
from pathlib import Path
import subprocess
import sys

AUDIT = Path(__file__).with_name('visual-audit.py')
ENEMY = 'frostveil-enemies.png'
WIZARD = 'wizard-walk-atlas-1.webp'
TERRA = 'terra-atlas.png'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args()
    failures = []
    samples = [
        ('lesson', 'snowfall-village 0', [(WIZARD, 22.7, 38), (TERRA, 43.3, 39)]),
        ('summon', 'frost-bp 0 --action dragon', [(TERRA, 108, 98)]),
        ('village', 'frost-bp 0', [(ENEMY, 133, 121)]),
        ('glacier', 'frost-bp 1 --delay 1200', [('moving cog', 90, 99), ('moving wraith', 93, 112)]),
        ('boss', 'frost-bp 3 --boss --delay 3000 --walk 1100', [(ENEMY, 186, 223)]),
    ]
    for name, command, expected in samples:
        output = args.out / name
        subprocess.run([sys.executable, str(AUDIT), *command.split(), '--out', str(output)],
                       check=True)
        data = json.loads((output / 'metrics.json').read_text())
        lesson = name == 'lesson'
        tolerance = 0.7 if lesson else 3
        if not lesson:
            expected.append((WIZARD, 58, 95))
        for file, width, height in expected:
            sizes = [b['box'][2:] for b in data['bounds'] if b['file'] == file]
            if file.startswith('moving '):
                # Shared ground pivot, different leg widths and cloak lengths per frame.
                sizes = [b['box'][2:] for b in data['bounds']
                         if b['file'] == 'frostveil-enemy-movement.webp']
                poses = ([(103, 100), (88, 99), (95, 101)] if file == 'moving cog'
                         else [(113, 110), (100, 109), (80, 116)])
                if not any(abs(w-a) <= tolerance and abs(h-b) <= tolerance
                           for w, h in sizes for a, b in poses):
                    failures.append(f'{name}: missing {file}, got {sizes}')
                continue
            if name == 'boss' and file == ENEMY and not sizes:
                # The idle loop changes arm span while feet and clock stay anchored.
                sizes = [b['box'][2:] for b in data['bounds']
                         if b['file'] == 'frostveil-boss-animation.webp']
                if any(abs(w-a) <= tolerance and abs(h-224) <= tolerance
                       for w, h in sizes for a in (171, 181, 187)):
                    continue
            print(name, file, sizes)
            if not any(abs(w-width) <= tolerance and abs(h-height) <= tolerance
                       for w, h in sizes):
                failures.append(f'{name}: expected {file} near {width} x {height}, got {sizes}')
    if failures:
        raise SystemExit('\n'.join(failures) + '\nInspect the saved frames for clipping or pose changes.')


if __name__ == '__main__':
    main()
