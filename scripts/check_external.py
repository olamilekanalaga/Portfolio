"""Best-effort external link audit; access blocks are not treated as dead websites."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.request import Request,urlopen
from urllib.error import HTTPError
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime,timezone
import json
class Links(HTMLParser):
 def __init__(self):super().__init__();self.urls=set()
 def handle_starttag(self,t,attrs):
  d=dict(attrs)
  if t=='a' and d.get('href','').startswith('https://'):self.urls.add(d['href'])
p=Links()
for f in Path('dist').rglob('*.html'):p.feed(f.read_text())
def check(url):
 try:
  with urlopen(Request(url,headers={'User-Agent':'Mozilla/5.0 (Portfolio link audit)'}),timeout=15) as r:return {'url':url,'status':r.status,'result':'reachable','final_url':r.url}
 except HTTPError as e:
  msg=e.read(500).decode(errors='replace')
  return {'url':url,'status':e.code,'result':'unverified: access denied or automated-request restriction' if e.code in [401,403,429,999] or 'proxy' in msg.lower() or 'blocked' in msg.lower() else 'requires review'}
 except Exception as e:return {'url':url,'result':'unverified: '+str(e)[:180]}
with ThreadPoolExecutor(max_workers=6) as pool:results=list(pool.map(check,sorted(p.urls)))
Path('docs/link-audit.json').write_text(json.dumps({'checked_at':datetime.now(timezone.utc).isoformat(),'links':results},indent=2))
print(json.dumps(results,indent=2))
