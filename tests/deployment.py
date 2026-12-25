"""Check the exact assets used by the editor, optionally waiting for a rollout."""
import argparse
import json
import os
import re
from http.client import HTTPException
from pathlib import Path
from time import monotonic, sleep
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]


def target():
    url = os.getenv('RENDER_URL', '').strip().rstrip('/')
    if not url:
        return 'http://127.0.0.1:10000'
    if not re.fullmatch(r'https://[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.onrender\.com', url):
        raise ValueError('Expected https://<service>.onrender.com')
    return url


def verify(url, deadline):
    def fetch(path, timeout):
        with urlopen(url + path, timeout=max(1, min(timeout, deadline - monotonic()))) as r:
            if r.status != 200 or r.geturl() != url + path:
                raise ValueError('Unexpected response for ' + path)
            return r.read()

    if json.loads(fetch('/healthz', 75)) != {'ok': True}:
        raise ValueError('Invalid health response')
    public = ROOT / 'public'
    index = (public / 'index.html').read_bytes()
    if fetch('/', 30) != index:
        raise ValueError('Remote HTML differs from checkout')
    paths = re.findall(r'(?:src|href)="([\w.-]+\.(?:js|css)(?:\?[^"]*)?)"', index.decode())
    included = {path.split('?')[0] for path in paths}
    paths.extend(p.name for p in sorted(public.iterdir()) if p.is_file()
                 and p.name != 'index.html' and p.name not in included)
    for path in paths:
        if fetch('/' + path, 30) != (public / path.split('?')[0]).read_bytes():
            raise ValueError('Remote version differs from checkout: ' + path)


def check(wait_seconds=0):
    url = target()
    deadline = monotonic() + (wait_seconds or 150)
    attempt = 0
    while True:
        attempt += 1
        try:
            verify(url, deadline)
            break
        except (OSError, HTTPException, ValueError) as exc:
            remaining = deadline - monotonic()
            if remaining <= 0 or (not wait_seconds and attempt >= 5):
                raise
            print('Waiting for deployment:', exc, flush=True)
            sleep(min(remaining, 10 if wait_seconds else 3))
    print('PASS deployment', url)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--wait-seconds', type=int, default=0)
    args = parser.parse_args()
    if args.wait_seconds < 0:
        parser.error('Wait time must be nonnegative')
    check(args.wait_seconds)
