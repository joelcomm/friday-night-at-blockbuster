"""Repack local poster reference thumbnails into mobile-sized atlas pages."""
import json,os
from PIL import Image
movies=json.load(open('src/collection.json'))
credits=['# Artwork and film references','', 'Poster designs belong to their respective studios and artists. This fan project uses small reproductions on rental cases. Movie data includes [TMDB](https://huggingface.co/datasets/ada-datadruids/full_tmdb_movies_dataset) and [Cinemeta](https://v3-cinemeta.strem.io/). Film cards mix original summaries and brief catalog excerpts attributed below. This product uses the TMDB API but is not endorsed or certified by TMDB.','']
for page in range((len(movies)+299)//300):
 width,height=(160,240) if page<2 or page==8 else (108,162)
 atlas=Image.new('RGB',(20*width,min(15,(len(movies)-page*300+19)//20)*height))
 mini=Image.new('RGB',(1200,1350))
 for cell in range(min(300,len(movies)-page*300)):
  i=page*300+cell;m=movies[i]
  key=('.cache/%02d'%i if i<60 else '.cache/new/'+m['imdb'][0])
  im=Image.open(key+'.jpg')
  x,y=cell%20,cell//20
  atlas.paste(im.resize((width,height),Image.Resampling.LANCZOS),(x*width,y*height))
  mini.paste(im.resize((60,90)),(x*60,y*90))
  source=m.get('summarySource','original')
  link=f"https://v3-cinemeta.strem.io/meta/movie/{m['imdb'][0]}.json" if source=='Cinemeta' else m['ref']
  note=f" · [Synopsis excerpt from {source}]({link})" if source!='original' else ''
  credits.append(f"- {m['name']} ({m['year']}) · [poster]({m['art']}) · [film details]({m['ref']}) · [IMDb](https://www.imdb.com/title/{m['imdb'][0]}/){note}")
 atlas.save(f'art/cases{page}.webp',quality=79 if page<2 or page==8 else 74,method=5)
 mini.save(f'.cache/page{page}.jpg',quality=90)
open('Artwork.md','w').write('\n'.join(credits)+'\n')
