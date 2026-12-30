import {surface,canvas,tex,rand,pics,PI} from './engine'
export const blue='#083c91',gold='#ffcf28',ink='#072150'
export const movies=assets.filmsData.map((m,i)=>({...m,id:i,price:m.shelf==='New Releases'?349:199,kind:'VHS'}))
export function fill(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
export function type(c,s,x,y,w,h,col='white',font='900 100px "Arial Black",Arial'){
 c.save();c.font=font;c.fillStyle=col;c.textAlign='center';c.textBaseline='alphabetic'
 let m=c.measureText(s)
 c.translate(x,y);c.scale(w/m.width,h/(m.actualBoundingBoxAscent||72));c.fillText(s,0,0);c.restore()
}
export function ticket(c,x,y,w,h,rot=0){
 c.save();c.translate(x,y);c.rotate(rot);c.scale(w/1000,h/550)
 c.beginPath();c.moveTo(-477,-271);c.lineTo(477,-271);c.lineTo(496,-250);c.lineTo(496,-68);c.bezierCurveTo(429,-56,429,56,496,68);c.lineTo(496,250);c.lineTo(477,271);c.lineTo(-477,271);c.lineTo(-496,250);c.lineTo(-496,68);c.bezierCurveTo(-429,56,-429,-56,-496,-68);c.lineTo(-496,-250);c.closePath()
 let g=c.createLinearGradient(0,-300,0,325);g.addColorStop(0,'#134fa5');g.addColorStop(.5,'#063d99');g.addColorStop(1,'#052960')
 c.fillStyle=g;c.fill();c.lineWidth=32;c.strokeStyle=gold;c.stroke()
 c.shadowColor='#041745';c.shadowOffsetY=h*.014
 type(c,'BLOCKBUSTER',0,-18,824,172,gold)
 type(c,'V I D E O',0,190,587,157,gold)
 c.restore()
}
export function grain(c,w,h,power){
 let a=c.getImageData(0,0,w,h)
 for(let i=0;i<a.data.length;i+=4){let v=(rand()+rand()-1)*power;for(let j=0;j<3;j++)a.data[i+j]+=v}
 c.putImageData(a,0,0)
}
export const brand=surface(tex(canvas(1536,848,(c,w,h)=>ticket(c,w/2,h/2,1496,818))),1)
const labels={}
export function label(s,bg=blue,fg='white',aspect=5,scale=.78,lit=.6,font){
 let key=[s,bg,fg,aspect,scale,lit,font].join()
 return labels[key]??=surface(tex(canvas(768,Math.round(768/aspect),(c,w,h)=>{
  if(bg){fill(c,bg,0,0,w,h);let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffffff14');g.addColorStop(1,'#0007191e');fill(c,g,0,0,w,h)}
  c.shadowColor='#0006';c.shadowOffsetY=h*.038
  type(c,s,w*.5,h*.785,w*scale,h*.58,fg,font)
 })),lit)
}
export const games=assets.gamesData.map((m,i)=>({...m,id:i+movies.length,shelf:m.kind,price:299,alias:m.kind==='Super NES'?'snes super nintendo':'sega genesis'}))
export const inventory=[...movies,...games]
export const snacks=['Milk Duds','Raisinets','Junior Mints','Sour Patch Kids','Buncha Crunch','Twizzlers','Reese’s Pieces','Whoppers','Butter Popcorn','M&M’s','Sno-Caps','Skittles'].map((name,i)=>({name,id:movies.length+games.length+i,price:i===8?199:129,kind:'Candy',plot:['Chocolate-covered caramel. Keep an eye on your fillings.','Chocolate on the outside, raisins on the inside.','Mint centers in dark chocolate. Try them cold.','First sour, then sweet.','Little clusters of crispy milk chocolate.','Red strawberry twists for the ride home.','Peanut butter in a crackly candy shell.','Malted milk balls in a cardboard carton.','Fresh from the popper at the front counter. Extra butter is on the house.','Milk chocolate in a candy shell.','Dark chocolate with crunchy white sprinkles.','A whole rainbow in one bag.'][i]}))
snacks[8].kind='Popcorn'
export const stock=[...movies,...games,...snacks]
export const uv=i=>{
 const rows=Math.min(15,Math.ceil((movies.length-300*Math.floor(i/300))/20))
 return [(i%20+.01)/20,1-(Math.floor(i%300/20)+.994)/rows,(i%20+.99)/20,1-(Math.floor(i%300/20)+.006)/rows]
}
export const page=i=>pics['cases'+Math.floor(i/300)]
export let posters,spines,packages
export const labelRows=n=>Math.min(24,Math.ceil((movies.length-n*600)/25))
export function initArt(){
 const sheets=Array.from({length:Math.ceil(movies.length/300)},(_,n)=>surface(tex(page(n*300)),.36,'GLOSS'))
 posters=i=>sheets[Math.floor(i/300)]
 const labels=Array.from({length:Math.ceil(movies.length/600)},(_,n)=>surface(tex(canvas(4000,labelRows(n)*48,(c,w,h)=>{
  for(let i=n*600;i<Math.min((n+1)*600,movies.length);i++){
   c.save();c.translate(i%25*160,Math.floor(i%600/25)*48)
   fill(c,'#fff9ea',0,0,160,48)
   fill(c,blue,0,0,160,6);fill(c,gold,0,6,160,2)
   let s=movies[i].name.toUpperCase()
   let mid=s.split(' ').reduce((p,_,i,l)=>{let n=l.slice(0,i).join(' ').length;return Math.abs(s.length/2-n)<Math.abs(s.length/2-p)?n:p},0)
   if(s.length>19&&mid){
    type(c,s.slice(0,mid),80,25,Math.min(mid*14,149),14,'#101525')
    type(c,s.slice(mid+1),80,42,Math.min((s.length-mid-1)*14,149),14,'#101525')
   }else{
    type(c,s,80,32,Math.min(149,s.length*13),18,'#101525')
    type(c,'VHS    •    BLOCKBUSTER VIDEO    •    '+String(100143+i),80,44,107,6,blue)
   }
   c.restore()
  }
 })),.44))
 spines=i=>labels[Math.floor(i/600)]
 packages=surface(tex(canvas(2048,768,(c)=>{
  for(let i=0;i<12;i++)c.drawImage(pics.candy,(i%3)*512,Math.floor(i/3)*256,512,256,i%4*512,Math.floor(i/4)*256,512,256)
  grain(c,2048,768,12)
 })),.6,'GLOSS')
 gameArt=[false,true].map(sega=>makeCovers(sega))
}
export function packuv(i){return [(i%4+.003)/4,1-(Math.floor(i/4)+.995)/3,(i%4+.997)/4,1-(Math.floor(i/4)+.005)/3]}
export let gameArt
function makeCovers(sega){
 const w=sega?210:300,h=sega?288:210
 return surface(tex(canvas(12*w,11*h,(c)=>{
  games.slice(sega?126:0,sega?252:126).forEach((game,i)=>{
   c.save();c.translate(i%12*w,Math.floor(i/12)*h)
   c.beginPath();c.rect(0,0,w,h);c.clip()
   if(pics[game.code]){c.drawImage(pics[game.code],0,0,w,h);c.restore();return}
   const sheet=pics['games'+game.art[0]],cell=Number(game.art.slice(1)),tw=sheet.width/6,th=sheet.height/6
   const bw=sega?24:0,bh=sega?0:26
   const x=cell%6*tw,y=Math.floor(cell/6)*th
   const crop=sega?.48:.93,cw=tw*crop
   fill(c,'#0d1016',0,0,w,h)
   c.drawImage(sheet,x+(tw-cw)/2,y+4,cw,th-8,bw,0,w-bw,h-bh)
   const g=c.createLinearGradient(0,h*.28,0,h-bh)
   g.addColorStop(0,'#01041300');g.addColorStop(.35,'#02041835');g.addColorStop(1,'#020418df')
   fill(c,g,bw,0,w-bw,h-bh)
   if(sega){
    fill(c,game.year<1993?'#131416':'#c3232a',0,0,bw,h)
    for(let j=0;j<h;j+=4)fill(c,'#0003',0,j,bw,1)
    fill(c,'#fff',bw-1,0,2,h)
    c.save();c.translate(0,h);c.rotate(-Math.PI/2)
    type(c,'GENESIS',h/2,19,211,15,'white','900 90px Arial');c.restore()
   }else{
    type(c,'SUPER NINTENDO',94,h-9,170,12,'#fc3843','italic 900 90px Arial')
    type(c,'ENTERTAINMENT SYSTEM',236,h-10,108,6,'white')
   }
   const words=game.name.toUpperCase().split(' '),lines=[]
   let line=''
   for(const word of words){
    if(line&&(line+' '+word).length>(sega?14:19)){lines.push(line);line=''}
    line+=(line?' ':'')+word
   }
   lines.push(line)
   const size=Math.min(sega?24:28,(h-bh)*.58/lines.length)
   const tint=['#fff5af','#ffc042','#eaf4ff','#8febff','#efff90','#ff9162'][i%6]
   c.save();c.translate((w+bw)/2,h-bh-15);c.rotate(i%3===1?-.07:0)
   c.shadowOffsetY=3;c.shadowBlur=4;c.shadowColor='#020317'
   lines.forEach((l,j)=>{
    const y=(j+1-lines.length)*size*1.22
    const font=(i%4?'italic 900 100px Arial':'bold 100px Georgia')
    const width=Math.min(w-bw-16,size*l.length)
    type(c,l,0,y+2,width,size*.89,'#140d26',font)
    type(c,l,0,y,width,size*.89,j===lines.length-1?tint:'#fff',font)
   })
   c.restore()
   fill(c,'#ffdc42',bw+6,6,53,17)
   type(c,game.code.slice(-3)+' • BBV',bw+32,18,46,8,ink)
   c.restore()
  })
 })),.39,'GLOSS')
}
export function gameUV(game){
 const i=(game.id-movies.length)%126
 return [(i%12+.006)/12,1-(Math.floor(i/12)+.994)/11,(i%12+.994)/12,1-(Math.floor(i/12)+.006)/11]
}
export function artUrl(item){
 const movie=item.kind==='VHS',sega=item.kind==='Sega Genesis'
 const [l,b,r,t]=movie?uv(item.id):item.code?gameUV(item):packuv(item.id-inventory.length)
 const img=movie?page(item.id):(item.code?gameArt[+sega]:packages).material.uniforms.art.value.image
 return canvas(movie?240:sega?315:510,movie?360:sega?432:item.code?357:250,(c,w,h)=>c.drawImage(img,l*img.width,(1-t)*img.height,(r-l)*img.width,(t-b)*img.height,0,0,w,h)).toDataURL('image/jpeg',.94)
}
