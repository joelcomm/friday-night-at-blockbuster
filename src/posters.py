from PIL import Image
import subprocess as sp,re,io,os,html,time
from concurrent.futures import ThreadPoolExecutor
os.makedirs('.cache',exist_ok=True)
titles=[line.strip().split('|') for line in open('src/catalog.txt') if '|' in line]
def fetch(u):
 return sp.run(['curl','--max-time','18','-fsL',u],stdout=sp.PIPE).stdout
def poster(pair):
 i,(t,slug,*_)=pair
 p='.cache/%02d'%i
 if os.path.exists(p+".url") and "commons" not in open(p+".url").read():return
 time.sleep(2.2)
 page=fetch('https://en.wikipedia.org/wiki/'+slug).decode(errors='ignore')
 for link in re.findall(r'src="((?:https:)?//(?:thumb|upload).wikimedia.org/wikipedia/en/[^"]+)',page):
  if re.search(r'svg|Robot_Not|Question_book|Wiki|disambig|\.png/\d?\dpx',link):continue
  url=html.unescape(link.split('?')[0])
  if url.startswith('//'):url='https:'+url
  original=url.rsplit('/',1)[0].replace('/thumb/','/').replace('thumb.wikimedia','upload.wikimedia')
  for target in ([original,url] if "/thumb/" in url else [url]):
   try:
    im=Image.open(io.BytesIO(fetch(target))).convert('RGB')
    if im.height<im.width*1.13:continue
    im.thumbnail((384,560));im.save(p+'.jpg',quality=94);open(p+'.url','w').write(target)
    print(t,im.size,flush=True);return
   except:pass
  break
 print('FAILED',t,len(page),flush=True)
with ThreadPoolExecutor(1) as pool:list(pool.map(poster,enumerate(titles)))
