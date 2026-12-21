#!/usr/bin/env python3
import argparse,hashlib,json,re
from html.parser import HTMLParser
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
class Links(HTMLParser):
 def __init__(self):super().__init__();self.urls=[];self.ids=[]
 def handle_starttag(self,tag,attrs):
  attrs=dict(attrs)
  if 'id' in attrs:self.ids.append(attrs['id'])
  for key in ['src','href']:
   if key in attrs:self.urls.append(attrs[key])
def main():
 args=argparse.ArgumentParser();args.add_argument('--online',action='store_true');args=args.parse_args()
 data=json.loads((ROOT/'assets/poems.json').read_text());poems=data['poems']
 assert [p['id'] for p in poems]==list(range(1,179))
 assert sum(p['multipleAttribution'] for p in poems)==28
 for p in poems:
  assert len(p['lines'])==4 and all(isinstance(s,str) and s.strip()==s and s for s in p['lines'])
  assert p['source']==f'https://ganjoor.net/khayyam/robaee/sh{p["id"]}'
  assert hashlib.sha256('\n'.join(p['lines']).encode()).hexdigest()==p['textSha256']
 refs=json.loads((ROOT/'assets/reflections.json').read_text())['reflections']
 assert set(map(int,refs))==set(range(1,179))
 assert all(r['kind'] in ['individual','thematic'] and r['title'] and r['body'] for r in refs.values())
 dom=Links();dom.feed((ROOT/'index.html').read_text());assert len(set(dom.ids))==len(dom.ids)
 for link in dom.urls:
  if link.startswith('#'):assert link[1:] in dom.ids,link
  elif not link.startswith(('https:','http:')):assert (ROOT/link).exists(),link
 for css in (ROOT/'assets').glob('*.css'):
  for target in re.findall(r'url\(([^)]+)\)',css.read_text()):assert (css.parent/target.strip("'\"")).exists(),target
 for filename in ['vazirmatn-OFL.txt','notonaskharabic-OFL.txt']:assert (ROOT/'assets'/filename).exists()
 print('PASS: 178 complete source poems, 28 attribution flags, 178 editorial entries, digests and local assets.')
 if args.online:
  from import_ganjoor import extract
  for n in [2,8,66,93,174,178]:
   fresh=extract(f'/khayyam/robaee/sh{n}')
   assert fresh==poems[n-1],f'Source changed: {n}'
  print('PASS: 6 live Ganjoor pages independently re-fetched and matched exactly, including attribution flags.')
if __name__=='__main__':main()
