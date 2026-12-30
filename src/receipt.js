import {canvas} from './engine'
import {ticket} from './art'

export const storeLink=assets.storeLink||'https://comm.us/blockbuster'
export const caption='It’s Friday night in 1995 and I just checked out at the Blockbuster Nostalgia Store! 📼\n\nWhat would you rent? Pick yours here 👉 '+storeLink
export const draft='https://twitter.com/intent/tweet?text='+encodeURIComponent(caption)
const cash=c=>'$'+(c/100).toFixed(2)
const mono='"Courier New",monospace'

// Lay out the paper at social image resolution, preserving long titles.
export function souvenir(items,total,time,due){
 const lines=[]
 for(let item of items){
  let line=''
  for(const word of item.name.split(' ')){
   if(line&&(line+' '+word).length>28){lines.push([line,'']);line=''}
   line+=(line?' ':'')+word
  }
  lines.push([line,cash(item.price)])
 }
 const h=Math.max(1350,1148+lines.length*58)
 const scale=Math.min(1,8192/h)
 const card=canvas(Math.ceil(1080*scale),Math.ceil(h*scale),c=>{
  c.scale(scale,scale)
  const blue='#073887',ink='#202437',gold='#ffd136'
  const text=(s,x,y,size,align='center',color=ink,max=890)=>{
   c.fillStyle=color;c.textAlign=align;c.font='bold '+size+'px '+mono;c.fillText(s,x,y,max)
  }
  const rule=y=>{
   c.strokeStyle=ink;c.lineWidth=3;c.setLineDash([15,10])
   c.beginPath();c.moveTo(132,y);c.lineTo(948,y);c.stroke();c.setLineDash([])
  }
  const bg=c.createLinearGradient(0,0,1080,h)
  bg.addColorStop(0,'#1552b3');bg.addColorStop(1,'#041e53')
  c.fillStyle=bg;c.fillRect(0,0,1080,h)
  c.save()
  c.fillStyle='#fff9e7';c.shadowColor='#00102ca8';c.shadowBlur=22;c.shadowOffsetY=12
  c.beginPath();c.moveTo(84,60)
  for(let x=84;x<996;x+=24){c.lineTo(x+12,49);c.lineTo(x+24,60)}
  for(let x=996;x>84;x-=24){c.lineTo(x,h-140);c.lineTo(x-12,h-129)}
  c.lineTo(84,h-140);c.closePath();c.fill()
  c.restore()
  ticket(c,540,227,468,256,-.105)
  text('STORE #0195     REGISTER 02',540,430,35)
  text('FRI  DEC 15 1995    '+time,540,481,35)
  rule(518)
  let y=589
  for(const [name,price] of lines){
   text(name,136,y,39,'left',ink,650)
   if(price)text(price,944,y,39,'right',ink,154)
   y+=58
  }
  rule(y-17)
  text('TOTAL',136,y+61,53,'left')
  text(cash(total),944,y+61,53,'right')
  if(due)text('DUE SUN 12/17 BEFORE MIDNIGHT',540,y+129,35)
  c.fillStyle=ink
  for(let i=0;i<108;i++){
   const x=216+i*6
   c.fillRect(x,h-363,1+(i*17+Math.floor(i/4)+total)%5,65)
  }
  text('BE KIND • PLEASE REWIND',540,h-208,44,'center',blue)
  text(storeLink.slice(8),540,h-46,48,'center',gold)
 })
 const src=card.toDataURL('image/png')
 const bytes=Uint8Array.from(atob(src.split(',')[1]),ch=>ch.charCodeAt(0))
 const file=new File([bytes],'friday-night.png',{type:'image/png'})
 return {src,file}
}
