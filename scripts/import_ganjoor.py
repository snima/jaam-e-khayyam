#!/usr/bin/env python3
"""Import only the original verse markup; never comments or AI summaries."""
import concurrent.futures, hashlib, html, json, re, time, urllib.request
from pathlib import Path
BASE='https://ganjoor.net'
ROOT=Path(__file__).resolve().parents[1]
def get(url):
    for attempt in range(2):
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Jaam-e-Khayyam/1.0 (literary source import)'}),timeout=30) as r:
                return r.read().decode('utf-8')
        except Exception:
            if attempt: raise
            time.sleep(1)
def clean(s):
    return html.unescape(re.sub('<[^>]+>','',s)).strip()
def extract(path):
    raw=get(BASE+path)
    article=raw.split('<article id="garticle">',1)[1].split('</article>',1)[0]
    lines=[clean(x) for x in re.findall(r'<div class="m[12]">\s*<p>(.*?)</p>',article,re.S)]
    if len(lines)!=4 or any(not x for x in lines):
        raise ValueError(f'{path}: expected exactly 4 original verse lines, got {len(lines)}')
    return {'id':int(path.rsplit('sh',1)[1]),'lines':lines,'source':BASE+path,'multipleAttribution':'<div class="ribbon"><a href="#qpoems">منتسب به چند شاعر</a>' in raw,'textSha256':hashlib.sha256('\n'.join(lines).encode()).hexdigest()}
def main():
    index=get(BASE+'/khayyam/robaee/')
    paths=sorted(set(re.findall(r'href="(/khayyam/robaee/sh\d+)"',index)),key=lambda p:int(p.rsplit('sh',1)[1]))
    assert len(paths)==178, f'Source collection changed: {len(paths)} poems; review before importing'
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        poems=list(pool.map(extract,paths))
    output={'collection':'رباعیات خیام مطابق انتخاب و تصحیح محمدعلی فروغی و دکتر قاسم غنی، به روایت گنجور','sourceIndex':BASE+'/khayyam/robaee/','retrieved':'2026-12-21','attributionNote':'حضور در این مجموعه، به معنای اثبات انتساب قطعی به خیام نیست. اختلاف نسخه‌ها و انتساب در رباعیات وجود دارد.','poems':poems}
    target=ROOT/'assets/poems.json'
    if target.exists():
        prior=json.loads(target.read_text())
        changes=[p['id'] for p,q in zip(prior['poems'],poems) if p['lines']!=q['lines']]
        if changes: raise SystemExit(f'Source text changed for {changes}; review manually before replacing')
    target.write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n')
    print(f'Imported {len(poems)} complete rubaiyat; {sum(p["multipleAttribution"] for p in poems)} flagged by source as attributed to multiple poets.')
    for p in poems: print(p['id'], ' / '.join(p['lines']))
if __name__=='__main__': main()
