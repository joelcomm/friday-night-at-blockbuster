import re,time,json,os,subprocess,html
data={}
films=[l.split('|') for l in open('src/catalog.txt') if '|' in l]
for i,(t,slug,*_) in enumerate(films):
 path='.cache/wiki%d'%i
 if not os.path.exists(path):
  time.sleep(1.25)
  page=subprocess.run(['curl','--max-time','13','-fsSL','https://en.wikipedia.org/wiki/'+slug],stdout=subprocess.PIPE).stdout.decode()
  if page:open(path,'w').write(page)
 else:page=open(path).read()
 try:
  director=re.search('>Directed by</th>.*?</tr>',page,re.S).group()
  director=html.unescape(re.sub('<[^>]+>','',director.replace('</li>',', '))).replace('Directed by','').strip(' >,\n')
  minutes=re.search(r'>Running time.*?<td[^>]*>.*?(\d{2,3}).{0,7}min',page,re.S)[1]
  print(t,director[:80],minutes,flush=True)
  data[t]=[director,minutes]
 except:print('MISSING',t,flush=True)
data.update({'The Lion King':['Roger Allers & Rob Minkoff','88'],'Outbreak':['Wolfgang Petersen','127'],'The Mighty Ducks':['Stephen Herek','101'],'Cliffhanger':['Renny Harlin','112']})
json.dump(data,open('src/more.json','w'),indent=2)
