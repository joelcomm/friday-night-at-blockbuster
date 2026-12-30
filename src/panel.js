import {souvenir,caption,draft} from './receipt'
import {demo} from "./demo"
import {el,canvas} from './engine'
import {artUrl,stock,movies,games,ticket,inventory} from './art'
import {speak,scan,chime,select,rewind} from './audio'
let basket=[],receipt=[],bill=0,timer
const panel=el('panel'),veil=el('veil')
const money=n=>'$'+(n/100).toFixed(2)
export let current=null
export function toast(s){clearTimeout(timer);el('note').textContent=s;el('note').hidden=false;timer=setTimeout(()=>el('note').hidden=true,2450)}
export function close(){
 current=null;veil.hidden=true;document.body.classList.remove('modal');panel.replaceChildren()
}
function show(item,html){
 document.exitPointerLock?.()
 el('menu').hidden=true;el('views').setAttribute('aria-expanded','false')
 document.body.classList.add('modal');current=item;veil.hidden=false;el('note').hidden=true
 panel.innerHTML='<button class="close" aria-label="Close" data-do="close">×</button>'+html
 panel.scrollTop=0;panel.querySelector('.close').focus({preventScroll:true})
}
const btn=(s,action,style='primary')=>'<button class="'+style+'" data-do="'+action+'">'+s+'</button>'
const row=m=>'<div class="row"><img alt="" src="'+artUrl(m)+'">'+m.name+'<span>'+money(m.price)+'</span><button aria-label="Remove '+m.name+'" data-do="remove'+m.id+'">×</button></div>'
function list(){
 show('basket','<div class="overline">Blockbuster Video</div><h1>My rentals</h1>'+(basket.length?basket.map(row).join('')+'<div class="row">Total <span>'+money(basket.reduce((a,m)=>a+m.price,0))+'</span></div>':'<p>Pick a movie, a game or something sweet. Click a case to take a closer look.</p>')+
 '<div class="actions">'+(basket.length?btn('Check out','pay'):'')+btn('Keep browsing','close','secondary')+(receipt.length?btn('Last receipt','receipt','secondary'):'')+btn('Membership card','card','secondary')+'</div>')
}
let checkoutTime='',picture
function pay(){
 if(basket.length){
  receipt=basket.slice();bill=basket.reduce((a,m)=>a+m.price,0);basket=[];count()
  checkoutTime=el('clock').textContent
  picture=null
  scan();setTimeout(()=>speak('thanks'),420)
 }
 if(!receipt.length)return list()
 const due=receipt.some(m=>m.id<inventory.length)
 picture??=souvenir(receipt,bill,checkoutTime,due)
 show('receipt','<div class="paper"><h1>BLOCKBUSTER VIDEO</h1><p>STORE #0195 • REGISTER 02<br>FRI 12/15/95 &nbsp; '+checkoutTime+'</p><hr>'+receipt.map(m=>'<div>'+m.name+'<span>'+money(m.price)+'</span></div>').join('')+'<hr><div><b>TOTAL</b><b>'+money(bill)+'</b></div><p>'+(due?'DUE SUN 12/17 BEFORE MIDNIGHT<br>':'')+'BE KIND • PLEASE REWIND</p></div><div class="actions">'+btn('Share on X','share')+btn('Save receipt','download','secondary')+btn('Browse again','close','secondary')+'</div>')
}
function download(){
 const a=document.createElement('a')
 a.href=picture.src;a.download=picture.file.name;a.click()
}
function share(){
 const files=[picture.file]
 const native=!!(navigator.share&&navigator.canShare?.({files}))
 const copy=!!(navigator.clipboard?.write&&window.ClipboardItem)
 show('sharing','<div class="overline">Friday night • 1995</div><h1>Share on X</h1>'+
  '<div class="post"><img alt="Your Blockbuster receipt" src="'+picture.src+'"><div><p>'+caption+'</p>'+
  (native?btn('Share image and text','nativeShare')+'<small>Choose X in the share menu. Check the caption before posting.</small>':'')+
  '<small id="shareHelp">'+(copy?'Copy the receipt, then paste it into the X draft.':'Save the receipt, then attach it to the X draft.')+'</small>'+
  '<div class="actions">'+(copy?btn('Copy receipt','copyImage','secondary'):'')+btn('Save PNG','download','secondary')+
  '<a class="primary" target="_blank" rel="noopener noreferrer" href="'+draft+'">Open X draft ↗</a></div></div></div>'+
  '<div class="actions">'+btn('Back to receipt','receipt','secondary')+'</div>')
}
async function shareFile(){
 try{
  await navigator.share({files:[picture.file],text:caption})
 }catch(error){
  if(error.name!=='AbortError'&&current==='sharing')el('shareHelp').textContent='Use Save PNG and attach the receipt in the X draft.'
 }
}
async function copyImage(){
 const help=el('shareHelp')
 try{
  await navigator.clipboard.write([new ClipboardItem({'image/png':picture.file})])
  help.textContent='Receipt copied. Open the X draft and paste your image.'
 }catch{
  help.textContent='Copy unavailable. Save the PNG and attach it to the X draft.'
 }
}
function count(){el('count').textContent=basket.length}
function card(){
 let c=canvas(840,465,(c,w,h)=>{
  c.fillStyle='#fff8d7';c.fillRect(0,0,w,h);c.fillStyle='#104196';c.fillRect(0,0,w,191);ticket(c,210,111,319,175,-.1)
  c.fillStyle='#ffcf28';c.font='bold 44px Arial';c.fillText('MEMBERSHIP',447,112)
  c.fillStyle='#121723';c.font='bold 33px monospace';c.fillText('MEMBER SINCE   12/15/95',52,275)
  for(let i=0;i<132;i++)c.fillRect(50+i*5.56,316,1+i%4,77)
  c.fillText('0001 9950 1215',280,439)
 })
 show('card','<div class="overline">Your membership card</div><br><img style="border-radius:14px;width:100%" src="'+c.toDataURL()+'"><p>Good at participating stores. Please bring this card and a photo ID when renting.</p>'+btn('My rentals','basket'))
}
export function title(item){
 if(!item)return ''
 if(item.person)return 'Talk to '+item.person[0]
 if(item.display)return 'Change channel'
 return item.name||({rewind:'Rewind a tape',demo:"Play Late Fee Rally",basket:'My rentals',card:'Membership card',staff:'Staff pick',snes:'Pick a Super NES game',genesis:'Pick a Genesis game',checkout:'Check out',return:'Return rentals',phone:'Answer phone',door:'Front door'})[item]||''
}
export function action(item){
 if(!item)return
 select()
 if(item.person){
  let [name,line,id,voice]=item.person
  speak(voice||['mike','jen','marcus','amy'][item.id])
  show(item,'<div class="overline">'+(item.id<2?'Blockbuster staff':'Fellow movie fan')+'</div><h1>'+name+'</h1><p>“'+line+'”</p><div class="actions">'+btn('See '+movies[id].name,'see'+id)+(item.id<2?btn('Check out','checkout','secondary'):'')+'</div>');return
 }
 if(item.display){item.mode=(item.mode+1)%4;rewind();toast(['Blockbuster TV','Channel 03','VCR • Play','TV off'][item.mode]);return}
 if(item.name){
  let m=item,inBag=basket.includes(m)
  let details=m.imdb?'<p><a class="imdb" href="https://www.imdb.com/title/'+m.imdb[0]+'/" target="_blank" rel="noopener" title="View on IMDb" aria-label="Open '+m.name+' on IMDb">IMDb</a> <small>'+m.year+' • '+m.details[1]+' min • '+m.genre+'</small></p><small>Directed by '+m.details[0]+'<br>Starring '+m.imdb[1]+'</small>':m.code?'<small>'+m.year+' • '+m.genre+' • Cartridge</small>':''
  show(m,'<div class="detail"><img class="cover" src="'+artUrl(m)+'" alt="'+m.name+'"><div><div class="overline">'+m.kind+(m.id<movies.length+games.length?' • 2 nights':'')+'</div><h1>'+m.name+'</h1>'+details+'<p>'+m.plot+'</p><div class="actions">'+(inBag?btn('View basket','basket'):btn('Add for '+money(m.price),'add'))+btn('Put back','close','secondary')+'</div></div></div>')
  return
 }
 switch(item){
  case "demo":show("demo",'<div class="overline">In-store demo • Late Fee Rally</div><br><canvas width="320" height="240" id="demo"></canvas><p>Collect the tapes. Dodge the cones. Steer with A and D or the arrow buttons.</p><div class="actions"><button class="secondary" id="left">◀</button><button class="primary" id="go">Start</button><button class="secondary" id="right">▶</button></div>');demo();break
  case "basket":list();break
  case 'card':card();break
  case 'staff':action(movies.find(m=>m.shelf==='Staff Picks'&&Math.random()<.09)||movies.find(m=>m.shelf==='Staff Picks'));break
  case 'snes':case 'genesis':action(games[(item==='snes'?0:126)+Math.floor(Math.random()*126)]);break
  case 'rewind':rewind();toast('Rewinding the returns…');setTimeout(()=>{select();toast('00:00:00 • Ready for the next rental.')},1350);break
  case 'phone':speak('phone');toast('“Hey, it’s me. Did you get the last copy?”');break
  case 'door':chime();if(basket.length)list();else toast('Rain’s coming down hard. Better stay for one more aisle.');break
  case 'return':
   if(!receipt.some(m=>m.id<movies.length+games.length))toast('No rentals due. You’re all caught up.')
   else{receipt=[];picture=null;rewind();toast('Returned • No late fees!')}
   break
  case 'checkout':if(basket.length||receipt.length)pay();else list();break
 }
}
export function confirmAction(){
 if(current?.name&&!basket.includes(current)){basket.push(current);count();scan();toast(current.name+' added');close()}
 else close()
}
panel.onclick=e=>{
 let a=e.target.closest('button')?.dataset.do
 if(!a)return
 if(a.startsWith('remove')){basket=basket.filter(m=>m.id!==Number(a.slice(6)));count();list()}
 else if(a.startsWith('see'))action(stock[Number(a.slice(3))])
 else if(a==='close')close()
 else if(a==='add')confirmAction()
 else if(a==='pay'||a==='receipt')pay()
 else if(a==='share')share()
 else if(a==='nativeShare')shareFile()
 else if(a==='copyImage')copyImage()
 else if(a==='download')download()
 else action(a)
}
veil.onclick=e=>{if(e.target===veil)close()}
const terms=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'')
const index=inventory.map(m=>({m,title:terms(m.name),match:terms([m.name,m.alias,m.year,m.shelf,m.genre,m.imdb?.[1],m.details?.[0]].join(' '))}))
 .sort((a,b)=>a.title.localeCompare(b.title))
let lastSearch='',lastSection=''
export function finder(visit){
 const sections=[...new Set(inventory.map(m=>m.shelf))].sort()
 show('finder','<div class="overline">Blockbuster Video • Store #0195</div><h1>Find a movie or game</h1><div class="filters"><input type="search" aria-label="Title, console, actor, director or year" placeholder="Title, console, actor, director or year" id="query" autocomplete="off"><select id="section" aria-label="Section"><option value="">All shelves</option>'+sections.map(s=>'<option>'+s+'</option>').join('')+'</select></div><small id="matches"></small><div id="titles"></div>')
 const q=el('query'),s=el('section'),results=el('titles')
 function filter(){
  lastSearch=q.value;lastSection=s.value
  let needle=terms(q.value)
  let matches=index.filter(r=>(!s.value||r.m.shelf===s.value)&&r.match.includes(needle))
  if(needle)matches.sort((a,b)=>Number(b.title.startsWith(needle))-Number(a.title.startsWith(needle)))
  el('matches').textContent=matches.length+' of '+inventory.length+' rentals • Choose a title to visit its shelf'
  results.replaceChildren()
  if(!matches.length){results.textContent='Try a shorter title or select All shelves.';return}
  for(const {m} of matches){
   let b=document.createElement('button')
   b.innerHTML='<span>'+m.name+' <small>('+m.year+')</small></span><small>'+m.shelf+' ›</small>'
   b.onclick=()=>{close();visit(m)}
   results.append(b)
  }
  results.scrollTop=0
 }
 q.oninput=s.onchange=filter
 q.onkeydown=e=>{if(e.key==='Enter')results.firstElementChild?.click()}
 q.value=lastSearch;s.value=lastSection;filter();q.focus();q.select()
}
