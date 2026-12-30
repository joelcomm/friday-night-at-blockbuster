import json,subprocess,urllib.parse,time,os
movies=[line.strip().split('|') for line in open('src/catalog.txt') if '|' in line]
records={}
for i,(name,slug,yr,summary) in enumerate(movies):
 path='.cache/imdb'+str(i)+'.json'
 q=name.lower().replace('’',"'").replace(' & ',' and ')
 if not os.path.exists(path):
  time.sleep(.7)
  data=subprocess.run(['curl','-fsSL','--max-time','12','https://v3.sg.media-imdb.com/suggestion/'+q[0]+'/'+urllib.parse.quote(q)+'.json'],stdout=subprocess.PIPE).stdout
  if data:open(path,'wb').write(data)
 try:
  choices=json.load(open(path))['d']
  hit=next(d for d in choices if d.get('y')==1900+int(yr) and d.get('qid')=='movie')
  print(i,name,hit['l'],hit['id'],hit['s'],flush=True)
  records[name]=[hit['id'],hit['s']]
 except:print('MISS',i,name,flush=True)
json.dump(records,open('src/credits.json','w'),indent=2)
