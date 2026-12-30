import {plan,aisleCount,staffSide} from './stock.js'
import {T,reach,cam,canvas,tex,surface,box,face,flat,group,PI,rand,glow,shade,target,block,solids,pics} from './engine'
import {fill,type,ticket,grain,label,brand,blue,gold,ink,posters,uv,spines,labelRows,movies,games,snacks,packuv,packages,gameUV,gameArt} from './art'
const navy=0x082665,royal=0x114d9e,yellow=0xffcd16,cream=0xf6f3e7,black=0x212229,steel=0x9fa6ab
const lit=surface(undefined,1),gloss=surface(undefined,.05,'GLOSS'),H=4.24
const sections=plan(movies),releases=sections['New Releases']
function floor(){
 let carpet=surface(tex(canvas(1024,1024,(c,w,h)=>{
  fill(c,'#35538a',0,0,w,h)
  for(let i=0;i<170000;i++){
   let x=rand()*w,y=rand()*h
   fill(c,['#1917377a','#151c3a88','#b5bec366','#62395580','#0d1d5899','#9e9ec655'][i%6],x,y,1+rand()*4,rand()*6)
  }
  for(let i=0;i<512;i++)fill(c,'#0002',0,i*2,w,1)
  grain(c,w,h,68)
 }),12))
 flat(carpet,0,0,0,20,18,[0,0,10,9])
 let shadow=canvas(1536,1382,(c,w,h)=>{
  c.fillStyle="#020421";c.shadowOffsetX=3000
  for(let [a,b,z,d] of [[-11,-10,-10,10],[10,11,-10,10],[-11,11,9,10],[-11,11,-10,-9],...solids]){
   for(let [blur,opacity] of [[80,.59],[29,.45],[11,.4]]){
    c.shadowColor='rgba(2,4,22,'+opacity+')';c.shadowBlur=blur;c.fillRect((10+a)*w/20-3000,(9+z)*h/18,(b-a)*w/20,(d-z)*h/18)
   }
  }
 })
 let mat=new T.MeshBasicMaterial({transparent:true,map:tex(shadow),depthWrite:false})
 let mesh=new T.Mesh(new T.PlaneGeometry(20,18),mat);mesh.rotation.x=-PI/2;mesh.position.y=.002
 cam.parent.add(mesh)
}
function ceiling(){
 let tile=surface(tex(canvas(512,256,(c,w,h)=>{
  fill(c,'#e3e1d8',0,0,w,h);grain(c,w,h,24)
  for(let i=0;i<1600;i++)fill(c,'#48372636',rand()*w,rand()*h,rand()*3,rand()*2)
  c.strokeStyle='#f8f5ef';c.lineWidth=12;c.strokeRect(0,0,w,h)
  c.strokeStyle='#696353';c.lineWidth=1.6;c.strokeRect(6,6,w-12,h-12)
 }),10),0,'CEILING')
 group(0,H,0,0,()=>flat(tile,0,0,0,22.4,19.2,[0,0,14,24]),PI)
 let lamp=surface(tex(canvas(512,256,(c,w,h)=>{
  fill(c,'#fffef5',0,0,w,h)
  for(let j=0;j<4;j++){
   let g=c.createLinearGradient(0,j*64,0,j*64+64);g.addColorStop(0,'#cdcfc5');g.addColorStop(.42,'#fffff7');g.addColorStop(.65,'#fff');g.addColorStop(1,'#d8dccf');fill(c,g,0,j*64,w,64)
  }
  for(let k=0;k<32;k++)fill(c,'#888c8030',16*k,0,2,h)
 })),1)
 for(let x=-9.6;x<10;x+=3.2)for(let z=-7.2;z<9;z+=3.6){
  box(steel,x,H-.027,z,1.61,.054,.805)
  group(x,H-.057,z,0,()=>flat(lamp,0,0,0,1.53,.74),PI)
  glow(x,H-.11,z,3.1,1.1,0xfffbd3,.17)
  if(rand()<.41){box(0xb1ada2,x+.8,H-.015,z+1.2,.74,.04,.72)
   for(let k=1;k<=9;k++)box(k%2?0x71706c:0xbab8a9,x+.8,H-.035-k*.004,z+1.2,.72-k*.06,.012,.7-k*.06)}
 }
}
function shell(){
 for(let [x,z,a,w] of [[0,-9,0,20],[-10,0,PI/2,18],[10,0,-PI/2,18]]){
 group(x,0,z,a,()=>{
  box(cream,0,H/2,-.07,w,H,.14)
  box(royal,0,2.96,.01,w,1.67,.11,.74)
  for(let y of [2.12,3.81]){box(yellow,0,y,.076,w,.085,.07);box(navy,0,y-.068,.055,w,.045,.066)}
  box(black,0,.1,0,w,.2,.07)
  for(let k=-8;k<=8;k+=2){
   box(0xe1ddcd,k,3.99,.27,.29,.14,.36)
   glow(k,3.89,.24,.85,.55,0xffefa1,.26)
  }
  if(x===0){
   face(label('NEW RELEASES',null,gold,10,.94,1),0,2.84,.09,7.55,.99)
   for(let sign of [-1,1]){
    face(brand,sign*4.73,2.95,.096,1.64,.91)
    for(let j=0;j<4;j++)poster(sign*(6.05+j*1.03),2.96,.103,1.44,movies[(sign===1?0:5)+j])
   }
   for(let j=0;j<12;j++)group((j-5.5)*1.565,0,.04,0,()=>rack(1.565,[releases[j],releases[j+12]],11,8,'new'))
  }else{
   for(let i=0;i<6;i++){
    let name=(x>0?['Thriller','Crime','Family','Adventure','Sci-Fi','Horror']:['Classics','Drama','Comedy','Romance','Cult','Action'])[i]
    group((i-2.5)*2.8,0,.03,0,()=>{
     face(label(name.toUpperCase(),null,gold,5,.92,1),0,3,.075,2.47,.65)
     featureWall(name)
    })
   }
  }
 })
 }
 group(0,0,9,PI,()=>{
  face(surface(tex(pics.lot),1),0,1.63,-12,64,21.3)
  box(0x1b1b26,0,-.06,-6,38,.1,12)
  box(navy,0,3.87,0,20,.74,.2)
  for(let k=-8;k<=8;k++)box(0x30333d,k*1.25,1.8,0,.062,3.6,.1)
  for(let y of [.08,2.69,3.47])box(black,0,y,0,20,.109,.12)
  for(let k of [-1,1]){
   box(steel,k*.62,1.04,.1,1.2,.09,.08);box(steel,k*.145,1.15,.13,.043,.52,.08)
   face(label('PUSH','#c9291d','white',2),k*.32,1.27,.12,.2,.096)
   face(brand,k*.63,1.89,.11,.66,.36)
   target(k*.65,1.35,0,1.3,2.7,.2,'door')
   for(let j=0;j<3;j++)poster(k*(3.13+j*2.5),1.72,.12,1.56,movies[(k===1?3:9)+j])
  }
  face(label('EXIT','#c91f1c','white',2),0,2.91,.13,.56,.26)
  glow(0,2.95,.14,.97,.5,0xff2600,.18)
  box(0x1a2436,0,.01,1.03,3.15,.022,1.99)
  group(0,.023,1,0,()=>face(brand,0,0,0,2.08,1.14),-PI/2,-.14)
  face(label('OPEN',null,'#ff4131',2.6,.92,1),1.875,2,.03,1,.44)
  glow(1.875,2,.1,1.68,1,0xff371a,.35)
 })
}
function poster(x,y,z,h,m){
 let w=h*.666
 box(0x1d2030,x,y,z,w+.066,h+.075,.063)
 face(posters(m.id),x,y,z+.034,w,h,uv(m.id))
 target(x,y,z,w,h,.082,m)
}
// Rental clamshell in metres, including the clear outer sleeve.
const vhs={width:.120,height:.205,depth:.027}
function rack(w,items,cols,rows,mode='aisle'){
 const sega=mode==='Sega Genesis',game=sega||mode==='Super NES',release=mode==='new'
 const H=release?2.085:1.60,base=release?.14:game?.14:.16
 const pitch=(H-base)/rows,gap=(w-.044)/cols
 const {width,height,depth}=sega?{width:.135,height:.185,depth:.025}:game?{width:.178,height:.125,depth:.030}:vhs
 if(pitch<height+.021||gap<width)throw Error("Cases do not fit")
 if(release?items.length!==2||rows%2:items.length!==cols*rows)throw Error('Unbalanced bay')
 box(0x252733,0,.063,.16,w,.126,.316)
 box(royal,0,base/2+.056,.17,w,base-.12,.325)
 box(0xa39f96,0,H/2,.029,w,H,.06)
 box(cream,0,H,.17,w,.029,.34)
 for(let edge of [-1,1])box(cream,edge*(w/2-.012),H*.5,.17,.022,H,.34)
 if(release)block(0,.18,w,.36)
 target(0,H/2,.08,w,H,.16,null,0)
 if(game)face(label(sega?'SEGA GENESIS     •     SUPER NES ON REVERSE':'SUPER NES     •     SEGA GENESIS ON REVERSE',blue,gold,18,.92),0,.075,.338,2.29,.10)
 for(let j=0;j<rows;j++){
  let y=base+pitch*j
  if(release&&j===rows/2)box(royal,0,y-.002,.358,w,.027,.004)
  box(cream,0,y,.194,w,.021,.32)
  box(release?cream:royal,0,y,.345,w,.034,.022)
  box(release?royal:yellow,0,y+.016,.355,w,.005,.006)
  for(let i=0;i<cols;i++){
   let m=items[release?(j<rows/2?1:0):(rows-1-j)*cols+i],x=(i-(cols-1)*.5)*gap
   let z=.314+rand()*.009
   group(x,y+(game?.0115:.0113)+height*.5,z,(rand()-.5)*.055,()=>{
    box(game?black:rand()<.14?black:cream,0,0,0,width,height,depth,.73)
    face(game?gameArt[+sega]:posters(m.id),0,0,depth/2+.0005,width-.004,height-.005,game?gameUV(m):uv(m.id),0xffffff,.83)
    if(!game){
     let a=m.id%25,b=Math.floor(m.id%600/25),rows=labelRows(Math.floor(m.id/600))
     face(spines(m.id),0,-height*.399,depth/2+.001,width-.004,height*.177,[(a+.005)/25,1-(b+.99)/rows,(a+.995)/25,1-(b+.01)/rows])
    }
    target(0,0,depth/2,gap,pitch,.008,m)
   },-.065)
  }
 }
}
function featureWall(name){
 const set=sections[name]
 block(0,.16,2.79,.35)
 box(navy,0,.99,.086,2.79,1.98,.139)
 box(0x252733,0,.08,.17,2.79,.16,.35)
 box(royal,0,.431,.173,2.79,.58,.328)
 box(cream,0,.74,.19,2.79,.053,.38)
 box(yellow,0,.702,.336,2.79,.027,.014)
 for(let i=0;i<4;i++){
  let m=set[aisleCount+3+i],x=(i-1.5)*.684
  poster(x,1.425,.189,.91,m)
  face(label(m.name.toUpperCase(),blue,'white',5.5,.93),x,.864,.213,.635,.135)
  target(x,.864,.222,.65,.145,.04,m,reach.shelf,true)
  box(0xbfc4bf,x,.594,.35,.134,.025,.017)
 }
 face(label('FEATURED FAVORITES',blue,gold,9,.86),0,.389,.342,1.43,.201)
}
function aisleSide(name,len){
 let set=sections[name]
 rack(4.08,set.slice(0,aisleCount),30,6)
 for(let k of [-1,1]){
  group(k*2.526,0,0,0,()=>{
   box(navy,0,.825,.16,.958,1.65,.31)
   poster(0,.896,.32,1.237,set[aisleCount+(k>0?2:1)])
   face(label(name.toUpperCase(),blue,gold,6,.82),0,.162,.321,.88,.159)
  })
 }
 box(navy,0,1.646,.17,len,.093,.34)
 for(let a of [-1,1])face(label(name.toUpperCase(),blue,gold),a*1.63,1.64,.346,.63,.092)
}
function aisles(){
 for(let s of [-1,1])for(let j=0;j<3;j++){
  let x=s*(1.91+2.76*j),z=-2.21,len=6.05
  let names=(s===1?[['Action','Sci-Fi'],['Horror','Thriller'],['Crime','Adventure']]:[['Drama','Comedy'],['Romance','Family'],['Classics','Cult']])[j]
  block(x,z,.78,len+.69)
  group(x,0,z,0,()=>{
   box(0xeeeae2,0,.8,0,.07,1.6,len)
   for(let k of [-1,1]){
    let name=names[(k+1)/2]
    group(0,0,0,k*PI/2,()=>aisleSide(name,len))
    group(0,0,k*(len/2+.001),k<0?PI:0,()=>{
     box(royal,0,.848,.075,.8,1.696,.15)
     let end=names[k===1?(s>0?0:1):(s>0?1:0)]
     poster(0,1.05,.17,1.04,sections[end][aisleCount])
     face(brand,0,.28,.151,.61,.335)
     box(yellow,0,1.688,.18,.815,.055,.056)
     box(navy,0,1.867,.12,1.14,.33,.073)
     face(label(end.toUpperCase(),blue,gold,3.8,.88,1),0,1.867,.159,1.128,.312)
    })
   }
  })
 }
}
function hanging(){
 group(0,3.27,.17,0,()=>{
  for(let x of [-1,1])box(0x454649,x,.632,0,.016,.89,.016)
  group(0,0,0,0,()=>{
   for(let j=-4;j<=4;j++)face(brand,0,0,j*.013,2.81,1.55,null,j===4?0xffffff:0x967938)
   group(0,0,-.055,PI,()=>face(brand,0,0,0,2.81,1.55))
   target(0,0,0,2.81,1.55,.13,'card',reach.overhead)
  },0,.139)
 })
}
export let monitors=[]
function tv(x,y,z,a){
 let display=canvas(512,384)
 monitors.push({display,mode:0,x,z})
 let mat=surface(tex(display),1);monitors.at(-1).map=mat.material.uniforms.art.value
 group(x,y,z,a,()=>{
  box(0x363638,0,(H-y)*.5,0,.067,H-y,.067)
  box(black,0,-.421,0,1.14,.045,.72)
  for(let k of [-1,1])box(black,k*.55,0,0,.044,.91,.074)
  group(0,0,0,0,()=>{
   box(0x393b3e,0,.035,-.126,.89,.65,.61)
   box(0x292831,0,0,.097,1.04,.804,.441)
   box(0x46464c,0,.013,.328,1.016,.766,.042)
   box(0x0e0d18,-.032,.026,.35,.879,.665,.048)
   face(mat,-.032,.028,.376,.829,.616)
   for(let i=0;i<25;i++)box(0x191920,.456,.277-i*.016,.356,.068,.008,.008)
   for(let i=0;i<4;i++)box(0x1b1b1f,.45,-.18-i*.039,.358,.052,.023,.028)
   box(0x95fe4a,.452,-.327,.36,.018,.011,.011,.95,lit)
   face(label('SONY',null,'#eee'),0,-.336,.355,.113,.027)
   target(0,0,.03,1.14,.87,.73,monitors.at(-1),reach.overhead)
   monitors.at(-1).light=glow(0,0,.415,1.62,1.14,0x82bcff,.12)
  },.192)
 })
}
export function drawTV(time){
 for(let tv of monitors){
  let c=tv.display.getContext('2d'),t=time+tv.x,mode=tv.mode
  let idx=[0,4,8,1,5,3][Math.abs(Math.floor(t/8))%6]
  fill(c,'#101423',0,0,512,384)
  if(mode===0){
   c.drawImage(pics.cases0,idx*160,45+30*Math.sin(t*.5),160,120,0,0,512,384)
   fill(c,'#062252dc',0,295,512,75);type(c,movies[idx].name.toUpperCase(),256,350,401,40,gold)
   if((t+1000)%8>6){fill(c,blue,0,0,512,384);ticket(c,256,188,427,242,.13)}
  }else if(mode===1){
   ;['#ddd','#ffdf31','#00eedd','#20e34f','#e21fbb','#e54543','#193ed9'].forEach((a,i)=>fill(c,a,i*74,0,75,308))
   type(c,'CH 03    •    NO SIGNAL',256,353,378,33)
  }else if(mode===2){
   fill(c,'#102ca3',0,0,512,384)
   type(c,'PLAY  ▶',107,62,146,31);type(c,'SP   00:00:'+String(Math.floor(time)%60).padStart(2,'0'),330,342,270,34)
  }
  if(mode!==3){
   for(let i=0;i<384;i+=4)fill(c,'#02011447',0,i,512,2)
   fill(c,'#becfff22',0,0,512,384)
   fill(c,'#fff2',0,(t*60)%410,512,9);tv.light.visible=true
  }else tv.light.visible=false
  tv.map.needsUpdate=true
 }
}
function snackShelf(x,y,z,n,rows){
 group(x,y,z,0,()=>{
  let w=n*.207
  box(navy,0,rows*.15/2,0,w,rows*.15,.055)
  for(let j=0;j<rows;j++){
   box(cream,0,j*.15,.084,w,.025,.2)
   box(yellow,0,j*.15,.188,w,.019,.016)
   for(let i=0;i<n;i++){
    let k=(j*3+Math.floor(i/3))%12,p=(i-(n-1)*.5)*.206
    box([0xe9be37,0xce2a16,cream][k%3],p,j*.15+.069,.094,.195,.11,.13)
    face(packages,p,j*.15+.069,.161,.194,.109,packuv(k))
    target(p,j*.15+.069,.11,.202,.143,.15,snacks[k])
   }
  }
 })
}
function register(x){
 group(x,1.06,4.16,PI,()=>{
  box(0xc4bda8,0,.075,0,.484,.142,.396)
  box(black,0,.15,0,.272,.07,.22)
  box(0xc3bdaa,0,.341,-.05,.362,.303,.348)
  box(cream,0,.344,.12,.39,.32,.093)
  box(0x21262a,0,.344,.168,.33,.25,.015)
  for(let i=0;i<8;i++)face(label(['BLOCKBUSTER VIDEO','RENTAL    12/15/95','-----------------','CUSTOMER   051934','BALANCE    $0.00','SCAN NEXT ITEM','F1 HELP    F2 ADD','READY  >  _'][i],null,'#70ef9a'),0,.437-.026*i,.177,.26,.022)
  for(let i=0;i<12;i++)box(0x615f56,0,.425-i*.008,-.225,.315,.003,.004)
  face(label('IBM',null,'#333'),.117,.227,-.229,.05,.019)
  box(0xddd8c8,0,.023,.292,.453,.042,.157)
  for(let i=0;i<15;i++)for(let k=0;k<5;k++)box(i<2||k===4?0xabaa99:cream,(i-7)*.029,.051,.239+k*.027,.026,.018,.024)
  box(0x1f2429,-.327,.041,.04,.121,.084,.175)
  box(black,-.327,.145,.04,.034,.186,.04)
  box(0x24252b,-.327,.24,.012,.21,.132,.115)
  box(0xed2315,-.327,.239,-.05,.152,.01,.01,.95,lit)
  box(black,.308,.205,-.135,.043,.373,.043)
  box(0x22232b,.309,.378,-.135,.252,.093,.074)
  group(.31,.378,-.174,PI,()=>face(label('  $ 0.00','#081d22','#69ffba',3),0,0,0,.23,.071))
  target(0,.243,0,.91,.63,.73,'checkout')
 })
}
function popcorn(x,z){
 group(x,1.06,z,0,()=>{
  box(0xc42a24,0,.106,0,.65,.208,.49)
  for(let k of [-1,1])group(k*.347,.859,0,k*PI/2,()=>face(label('POPCORN','#ca2319','#ffea96',3.2,.91,1,'900 100px Georgia'),0,0,0,.5,.156))

  box(0xe43425,0,.859,0,.69,.171,.529)
  face(label('POPCORN','#ca2319','#ffea96',4.3,.93,1,'900 100px Georgia'),0,.863,.266,.65,.151)
  for(let k of [-1,1])for(let j of [-1,1])box(0xcc3024,k*.301,.494,j*.219,.034,.6,.034)
  box(0xffdb8a,0,.771,0,.594,.022,.437,1,lit)
  box(steel,0,.682,0,.044,.17,.056)
  box(0x494342,0,.584,0,.329,.151,.296)
  box(steel,0,.658,0,.36,.026,.316)
  kernels()
  box(0xe6af55,0,.238,0,.543,.057,.384)
  glow(0,.485,.253,1.05,1.1,0xffb32e,.52)
  face(label('HOT & FRESH','#c42419','#fffadc'),0,.117,.248,.48,.106)
  target(0,.483,0,.7,.956,.58,snacks[8])
 })
}
function counter(){
 block(-4.23,4.37,5.76,1.32)
 box(navy,-4.23,.492,4.33,5.63,.99,.91)
 box(royal,-4.23,.574,4.805,5.59,.737,.043)
 for(let i=0;i<3;i++)box(yellow,-4.23,.947-i*.043,4.828,5.6,.022,.04)
 box(0xd1ccc4,-4.23,1,4.29,5.81,.12,1.09,.86,gloss)
 box(royal,-4.23,.977,4.839,5.81,.043,.024)
 snackShelf(-2.54,.18,4.85,10,4);snackShelf(-5.92,.18,4.85,10,4)
 group(-4.23,.533,4.838,0,()=>face(brand,0,0,0,1.04,.574),0,.15)
 returnedTapes();register(-3.35);register(-5.54);popcorn(-2.59,4.36)
 snackShelf(-4.26,1.08,4.523,5,2)
 target(-4.23,.5,4.25,5.79,1.08,1.12,'checkout')
 box(0x353439,-6.38,1.112,4.48,.27,.095,.234)
 box(black,-6.38,1.187,4.417,.292,.061,.082)
 for(let i=0;i<3;i++)for(let k=0;k<4;k++)box(cream,-6.416+i*.047,1.166,4.482+.025*k,.039,.01,.018)
 target(-6.38,1.16,4.47,.34,.25,.27,'phone')
 box(royal,-6.753,.502,5.895,.826,1.05,.708)
 group(-6.336,.528,5.895,PI/2,()=>{
  face(brand,0,0,0,.55,.304)
  face(label('VIDEO RETURN',blue,gold),0,.275,0,.65,.12)
 })
 box(cream,-6.753,1.052,5.895,.864,.078,.735)
 box(black,-6.753,.867,6.257,.523,.072,.03)
 face(label('VIDEO RETURN',blue,gold),-6.753,.627,6.258,.76,.171)
 target(-6.75,.57,5.9,.88,1.17,.75,'return')
 block(-6.75,5.9,.88,.75)
 group(-3.55,2.86,2.76,1.49,()=>{
  box(navy,0,0,0,2.32,.503,.151)
  for(let k of [-1,1])box(steel,k*.88,.883,0,.017,1.22,.017)
  group(0,0,0,PI,()=>face(label('CHECK OUT',blue,gold,6,.86,1),0,0,.078,2.31,.494))
  face(label('CHECK OUT',blue,gold,6,.86,1),0,0,.078,2.31,.494)
  target(0,0,0,2.32,.50,.16,'checkout',reach.overhead)
 })
}
export function buildStore(){
 shell();aisles();counter();kiosk();ceiling();hanging()
 for(let [x,z,category] of [[2.35,4.01,'STAFF PICKS'],[5.45,4.13,'VIDEO GAMES']]){
  let gamesHere=x>4,w=gamesHere?2.72:1.86
  group(x,0,z,-.32,()=>{
   box(navy,0,.835,-.032,w+.031,1.67,.117)
   for(let k of [0,PI])group(0,0,0,k,()=>{
    let first=k===0?0:1
    if(gamesHere){
     const set=games.slice(first*126,(first+1)*126).sort((a,b)=>a.name.localeCompare(b.name,'en'))
     rack(w,set,first?18:14,first?7:9,set[0].kind)
    }
    else rack(1.86,sections['Staff Picks'].slice(first*staffSide,(first+1)*staffSide),12,6,'staff')
    box(royal,0,1.755,.165,w+.046,.312,.362)
    face(label(gamesHere?(first?'VIDEO GAMES   •   GENESIS':'VIDEO GAMES   •   SNES'):category,blue,gold,gamesHere?10:6,.91,1),0,1.75,.351,w+.01,.298)
    box(yellow,0,1.593,.342,w+.05,.029,.03)
    target(0,1.737,.26,w+.02,.36,.183,gamesHere?(first?'genesis':'snes'):'staff')
   })
   block(0,0,w,.7)
  })
 }
 tv(-2.63,2.83,1.44,.46);tv(2.72,2.84,1.42,-.53)
 tv(-6,2.88,-4.94,1.02);tv(6,2.88,-4.94,-1.02)
 for(let m of [...movies,...games])if(!m.spots?.length||m.shelf!=='New Releases'&&m.spots.length!==1)throw Error('Stock error '+m.name)
 floor()
}
function kiosk(){
 group(7.57,0,5.86,-PI/2,()=>{
  box(black,0,.08,0,1.19,.16,.86)
  box(royal,0,.566,0,1.15,.86,.78)
  face(brand,0,.53,.397,.83,.46)
  box(navy,0,1.58,-.285,1.15,1.39,.236)
  box(yellow,0,2.143,-.06,1.25,.292,.707)
  face(label('PLAY IT HERE!',gold,blue,4.7,.88,1),0,2.144,.297,1.21,.271)
  box(black,0,1.485,-.03,1.02,.809,.57)
  box(0x41424b,0,1.487,.26,.95,.747,.016)
  const screen=surface(tex(canvas(512,384,c=>{
   fill(c,'#071141',0,0,512,384)
   c.drawImage(pics.games0,pics.games0.width/2+4,4,pics.games0.width/6-8,pics.games0.height/6-8,0,0,512,340)
   fill(c,'#110b38ce',0,190,512,120)
   type(c,'LATE FEE RALLY',256,275,468,61,gold,'italic 900 100px Arial')
   type(c,'PRESS START',256,371,183,24)
   for(let i=0;i<384;i+=4)fill(c,'#0004',0,i,512,2)
  })),1)
  face(screen,0,1.51,.27,.863,.636)
  glow(0,1.52,.31,1.56,1.4,0x5498fc,.14)
  box(0xc0c0bb,0,1.011,.21,1.17,.131,1.11)
  for(let x of [-.261,.261]){
   box(0x33333d,x,1.108,.52,.367,.07,.174)
   box(black,x-.097,1.152,.52,.111,.025,.042);box(black,x-.097,1.152,.52,.042,.025,.111)
   for(let j=0;j<2;j++)box(0xe43839,x+.064+j*.063,1.155,.53-j*.025,.045,.027,.045)
  }
  target(0,1.18,.133,1.23,2.36,1.12,'demo')
  block(0,.155,1.24,1.26)
 })
}
function kernels(){
 const shape=new T.IcosahedronGeometry(1,0)
 const count=900
 const m=new T.InstancedMesh(shape,new T.MeshStandardMaterial({roughness:.85,flatShading:true}),count)
 let color=new T.Color()
 for(let i=0;i<count;i++){
  let x=rand()*.523-.261,z=rand()*.37-.185,y=.25+rand()*.081+.105*(1-Math.abs(x)*3.5)*(1-Math.abs(z)*2)
  let f=.015+.014*rand()
  let q=new T.Quaternion().setFromEuler(new T.Euler(rand()*6,rand()*6,rand()*6))
  m.setMatrixAt(i,new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(f*1.19,f,f*.84)))
  m.setColorAt(i,color.setRGB(1,.65+rand()*.31,.21+rand()*.44))
 }
 m.position.set(-2.59,1.06,4.36)
 cam.parent.add(m)
}
function returnedTapes(){
 let sleeve=surface(tex(canvas(384,640,(c,w,h)=>{
  fill(c,'#eeeae0',0,0,w,h)
  fill(c,blue,0,0,w,245)
  ticket(c,192,124,307,176,-.11)
  type(c,'BE KIND',192,316,302,46,ink)
  type(c,'VHS   •   PLEASE REWIND',192,361,282,22,ink)
  for(let i=0;i<48;i++)fill(c,'#17131a',44+6*i,398,1+rand()*5,94)
  type(c,'1   8 4 0 3 9 5 4 4 1   5',192,521,260,17,ink)
  fill(c,gold,0,550,w,90)
  type(c,'BE KIND. REWIND.',192,605,334,34,ink)
 })),.4,'GLOSS')
 for(let i=0;i<3;i++)group(-1.923,1.06+(i+.5)*vhs.depth,4.44,-.27+i*.17,()=>{
  box(0x292b2a,0,0,0,vhs.width,vhs.depth,vhs.height)
  box(cream,0,.003,0,.121,.016,.206)
  flat(sleeve,0,.014,0,.116,.198)
  face(label('VIDEO   •   VHS','#ece9d5',ink,5,.85),0,.003,.1035,.106,.014)
  target(0,0,0,vhs.width,vhs.depth,vhs.height,'rewind')
 })
 box(0x292c2f,-1.693,1.068,4.586,.215,.015,.223)
 for(let j=0;j<12;j++)box(0x7e7b78,-1.693,1.077,4.48+j*.019,.203,.003,.002)
 target(-1.693,1.077,4.586,.215,.021,.224,'checkout')
 group(-1.381,.525,4.31,PI/2,()=>{
  face(label('BE KIND',blue,gold,3,.89),0,.113,0,.684,.207)
  face(label('REWIND',blue,gold,3,.89),0,-.092,0,.684,.207)
  target(0,.011,0,.68,.42,.06,'rewind')
 })
}
