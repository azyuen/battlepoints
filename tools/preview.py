"""Serve the offline release from a checkout. Excludes Git data, tests and services."""
import argparse
import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]


class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_head(self):
        path = unquote(urlsplit(self.path).path).lstrip('/')
        if not path or path.endswith('/'):
            path += 'index.html'
        if path not in self.server.release or (ROOT / path).resolve() != ROOT / path:
            return self.send_error(404)
        return super().send_head()

    def list_directory(self, path):
        self.send_error(404)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--bind', default='127.0.0.1')
    parser.add_argument('--port', type=int, default=3000)
    args = parser.parse_args()
    text = (ROOT / 'offline-source.js').read_text()
    manifest = json.loads(text.split('=', 1)[1].strip().rstrip(';'))
    with ThreadingHTTPServer((args.bind, args.port), Preview) as server:
        server.release = set(map(unquote, [*manifest['shell'], *manifest['art'],
                                           'offline-source.js', 'service-worker.js']))
        print(f"Serving {manifest['build'][:7]} on http://{args.bind}:{args.port}/", flush=True)
        server.serve_forever()
