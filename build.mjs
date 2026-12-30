import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {build} from 'esbuild'
const hosted=process.argv.includes('--hosted')
const site=process.env.SITE_URL||(hosted?'https://vhs95.vercel.app':'')
const dir='.cache/friday-night-at-blockbuster'
const out=hosted?dir+'/public':'.'
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const published=new Set()
const catalog=fs.readFileSync('src/games.json')
const packed='src/packed/'
const manifest=fs.existsSync(packed+'manifest.json')?JSON.parse(fs.readFileSync(packed+'manifest.json')):null
function artwork(file){
 const original=fs.readFileSync('art/'+file)
 const hashes=manifest?.files[file]
 if(!hashes||!fs.existsSync(packed+file)||digest(original)!==hashes[0])return original
 if(file.startsWith('games')&&digest(catalog)!==manifest.catalog)return original
 const smaller=fs.readFileSync(packed+file)
 return digest(smaller)===hashes[1]?smaller:original
}
if(hosted){
 fs.mkdirSync(out+'/media',{recursive:true})
 fs.copyFileSync('friday-night.jpg',out+'/friday-night.jpg')
 fs.writeFileSync(dir+'/vercel.json',JSON.stringify({
  outputDirectory:'public',
  headers:[{source:'/media/(.*)',headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]}]
 }))
}
function publish(name,bytes){
 const tag=digest(bytes).slice(0,16)
 const url='media/'+tag+'-'+name
 published.add(url)
 fs.writeFileSync(out+'/'+url,bytes)
 return url
}
const files={}
if(hosted)files.storeLink=new URL(site).origin
for(let file of fs.readdirSync('art')){
 if(['films.jpg','games.jpg','friday.mp3'].includes(file))continue
 const [key,ext]=file.split('.')
 const bytes=artwork(file)
 files[key]=hosted?publish(file,bytes):'data:'+(ext==='webp'?'image/webp':ext=='jpg'?'image/jpeg':'audio/mpeg')+';base64,'+bytes.toString('base64')
}
files.gamesData=JSON.parse(catalog)
for(const game of files.gamesData){
 for(const ext of ['jpg','webp','png']){
  const path='covers/'+game.code+'.'+ext
  if(!fs.existsSync(path))continue
  const bytes=fs.readFileSync(path)
  files[game.code]=hosted?publish(game.code+'.'+ext,bytes):'data:image/'+(ext==='jpg'?'jpeg':ext)+';base64,'+bytes.toString('base64')
  break
 }
}
files.filmsData=JSON.parse(fs.readFileSync('src/collection.json')).map(({art,ref,summarySource,...m})=>m)
let {outputFiles:[js]}=await build({entryPoints:['src/main.js'],bundle:true,minify:true,write:false,target:'es2020',legalComments:'none'})
let html=fs.readFileSync('src/page.html','utf8').replace('/*CSS*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*APP*/',()=> 'const assets='+JSON.stringify(files)+';'+js.text.replace(/<\/script/gi,'<\\/script'))
html=html.replace("<head>","<head><!--"+fs.readFileSync("node_modules/three/LICENSE","utf8")+"-->")
if(site){const img=new URL("friday-night.jpg",site).href;html=html.replaceAll('content="friday-night.jpg"','content="'+img+'"')}
if(hosted){
 const start=html.indexOf('<script>const assets=')
 const end=html.lastIndexOf('</script>')
 if(start<0||end<start)throw Error('Missing game script')
 const script=publish('store.js',html.slice(start+8,end))
 // Fetch art in parallel with the deferred bundle. Game sheets and snacks
 // unlock scene construction while the larger movie sheets are in flight.
 const images=[...published].filter(path=>/\.(jpg|webp|png)$/.test(path))
 const order=path=>/-(games\d+|candy)\./.test(path)?0:/-cases\d+\./.test(path)?2:1
 const hints=images.sort((a,b)=>order(a)-order(b)).map(path=>'<link rel="preload" as="image" href="'+path+'">')
 html=(html.slice(0,start)+html.slice(end+9)).replace('</head>',
  '<script defer fetchpriority="high" src="'+script+'"></script>'+hints.join('')+'</head>')
}
fs.writeFileSync(out+'/index.html',html)
if(hosted){
 for(const name of fs.readdirSync(out+'/media')){
  if(published.has('media/'+name)||!/^[0-9a-f]{16}-[\w.-]+\.(js|jpg|webp|png|mp3)$/.test(name))continue
  fs.mkdirSync('.cache/previous-media',{recursive:true})
  fs.renameSync(out+'/media/'+name,'.cache/previous-media/'+name)
 }
}
console.log((html.length/1e6).toFixed(2)+' MB')
