#!/usr/bin/env python3
# Usage: python -I scripts/paint-photos.py public/assets/photos credits.json scripts/photos.tsv  (needs numpy and pillow)
# Then write public/js/data/photos.js from credits.json (see the README section "Photographs").
"""Fetch the chosen Commons photographs, oil-paint them (Kuwahara), save WebP at 1200 and 600 px wide, and write their credits."""
import sys, io, json, re, time, html, urllib.parse, urllib.request, urllib.error
import numpy as np
from PIL import Image
API='https://commons.wikimedia.org/w/api.php'; UA='art-search/1.0 (personal project)'
out_dir, credits_path = sys.argv[1], sys.argv[2]
def get(url, binary=False):
    for w in (0,15,45,90,180):
        time.sleep(w)
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':UA}),timeout=90) as r: d=r.read()
            time.sleep(1.5); return d if binary else json.loads(d)
        except urllib.error.HTTPError as e:
            if e.code!=429: raise
    raise SystemExit('rate limited')
def kuwahara(img, r):
    a=img.astype(np.float64); H,W,_=a.shape
    lum=a@[0.299,0.587,0.114]
    def sat(x):
        s=np.zeros((x.shape[0]+1,x.shape[1]+1)+x.shape[2:]); s[1:,1:]=x.cumsum(0).cumsum(1); return s
    P=np.pad(a,((r,r),(r,r),(0,0)),mode='edge'); Lp=np.pad(lum,r,mode='edge')
    S=sat(P); SL=sat(Lp); SL2=sat(Lp*Lp)
    def box(s,y0,x0):  # (r+1)x(r+1) box whose top-left is offset (y0,x0) from each pixel in padded coords
        y=np.arange(H)[:,None]+y0; x=np.arange(W)[None,:]+x0; k=r+1
        return s[y+k,x+k]-s[y,x+k]-s[y+k,x]+s[y,x]
    n=(r+1)**2; best=None
    for y0,x0 in ((0,0),(0,r),(r,0),(r,r)):
        m=box(SL,y0,x0)/n; v=box(SL2,y0,x0)/n-m*m
        col=np.stack([box(S[...,c],y0,x0) for c in range(3)],-1)/n
        if best is None: best,bv=col,v
        else:
            take=v<bv; best=np.where(take[...,None],col,best); bv=np.where(take,v,bv)
    return np.clip(best,0,255).astype(np.uint8)
rows=[l.rstrip('\n').split('\t') for l in open(sys.argv[3])]
credits=[]
for lang,name,title,caption in rows:
    q=API+'?'+urllib.parse.urlencode({'action':'query','titles':title,'prop':'imageinfo','iiprop':'url|extmetadata|size','iiurlwidth':1800,'format':'json'})
    pg=next(iter(get(q)['query']['pages'].values())); ii=pg['imageinfo'][0]; m=ii['extmetadata']
    artist=re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>','',m.get('Artist',{}).get('value','Unknown')))).strip()
    lic=m.get('LicenseShortName',{}).get('value',''); licurl=m.get('LicenseUrl',{}).get('value','')
    im=Image.open(io.BytesIO(get(ii['thumburl'],True))).convert('RGB')
    im.thumbnail((1200,1200*3)); arr=np.asarray(im)
    painted=Image.fromarray(kuwahara(arr, max(3,round(im.width/260))))
    for w,suffix in ((1200,''),(600,'-600')):
        p=painted.copy(); p.thumbnail((w,w*3)); p.save(f"{out_dir}/{lang}-{name}{suffix}.webp",'WEBP',quality=72,method=6)
    credits.append({'lang':lang,'name':name,'caption':caption,'title':title.replace('File:',''),'author':artist[:120],'licence':lic,'licenceUrl':licurl,'source':ii['descriptionurl'],'width':painted.width,'height':painted.height})
    print(lang,name,painted.size,lic,'|',artist[:40],flush=True)
json.dump(credits,open(credits_path,'w'),ensure_ascii=False,indent=1)
