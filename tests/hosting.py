"""Loopback HTTP smoke test. Serves only the deployable directory on a temporary port."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import urlopen, Request
from urllib.error import HTTPError
from urllib.parse import urlsplit
from pathlib import Path
from threading import Thread
from concurrent.futures import ThreadPoolExecutor
import re,sys
root=Path(__file__).resolve().parent.parent
public=root/'public'
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kw):
        super().__init__(*args,directory=str(public),**kw)
    def log_message(self,*args): pass

def check(host):
    body=urlopen(host+'/').read()
    assert body==(public/'index.html').read_bytes()
    assets=re.findall(r'(?:src|href)="([^":]+)"',body.decode())
    assert len(assets)==12,assets
    def load(name):
        path=urlsplit(name).path
        with urlopen(host+'/'+name,timeout=10) as resp:
            assert resp.status==200
            data=resp.read()
            assert data==(public/path).read_bytes()
            assert ('javascript' if path.endswith('.js') else 'css') in resp.headers['Content-Type']
            return len(data)
    with ThreadPoolExecutor(8) as pool:
        results=list(pool.map(load,assets*20))
    assert sum(results)>0
    for path in ('/missing.js','/render.yaml','/tests/files.js','/README.md'):
        try:urlopen(host+path)
        except HTTPError as e:assert e.code==404
        else:raise AssertionError(path)
    req=Request(host+'/',method='HEAD')
    assert not urlopen(req).read()
    print('PASS HTTP',len(results),'asset requests, 8 clients, 4 expected 404s, HEAD, UTF-8 and content types')
if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as srv:
        Thread(target=srv.serve_forever,daemon=True).start()
        try:check('http://127.0.0.1:'+str(srv.server_port))
        finally:srv.shutdown()
