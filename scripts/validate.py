from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import json
root=Path(__file__).resolve().parents[1]/'dist'
class Document(HTMLParser):
 def __init__(self):super().__init__();self.refs=[];self.ids=[]
 def handle_starttag(self,t,attrs):
  a=dict(attrs)
  if 'id' in a:self.ids.append(a['id'])
  for k in ('src','href'):
   if k in a:self.refs.append(a[k])
docs={}
for p in root.rglob('*.html'):
 d=Document();d.feed(p.read_text());docs[p.resolve()]=d
 assert len(d.ids)==len(set(d.ids)),f'Duplicate IDs: {p}'
for p,d in docs.items():
 for ref in d.refs:
  u=urlsplit(ref)
  if u.scheme or u.netloc:continue
  target=root/unquote(u.path).lstrip('/') if u.path.startswith('/') else p.parent/unquote(u.path)
  if not u.path:target=p
  if target.is_dir():target=target/'index.html'
  assert target.exists(),f'Broken local link: {p} -> {ref}'
  if u.fragment and target.suffix=='.html':assert u.fragment in docs[target.resolve()].ids,f'Missing anchor {ref}'
assert not list((root/'assets/downloads').glob('*.pdf')),'Unapproved CV must stay outside public output'
for name in ['home','web3','business','about','insights','contact']:assert (root/f'assets/sharing/{name}.png').exists()
print(f'Validated {len(docs)} HTML pages: local links, assets, anchors, unique IDs, sharing images and CV publication boundary.')
