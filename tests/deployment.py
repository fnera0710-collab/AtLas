"""Check health and match deployed assets to this commit before browser QA."""
from pathlib import Path
from urllib.request import urlopen
from time import sleep
import os,re,json
ROOT=Path(__file__).resolve().parents[1]
def target():
    url=os.getenv('RENDER_URL','').strip().rstrip('/')
    if not url:
        return 'http://127.0.0.1:10000'
    if not re.fullmatch(r'https://[a-z0-9][a-z0-9-]{0,61}[a-z0-9]\.onrender\.com',url):
        raise ValueError('Expected https://<service>.onrender.com')
    return url

def check():
    url=target()
    for attempt in range(5):
        try:
            with urlopen(url+'/healthz',timeout=75) as r:
                if r.status!=200 or json.load(r)!={'ok':True}:raise ValueError('Invalid health response')
            break
        except OSError:
            if attempt==4:raise
            sleep(3)
    for asset in sorted((ROOT/'public').iterdir()):
        path='/' if asset.name=='index.html' else '/'+asset.name
        with urlopen(url+path,timeout=30) as r:
            if r.status!=200 or r.read()!=asset.read_bytes():
                raise ValueError('Remote version differs from checkout: '+path)
    print('PASS deployment',url)
if __name__=='__main__':check()
