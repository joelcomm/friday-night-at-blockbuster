import {chromium} from 'playwright'
import fs from 'node:fs'
fs.mkdirSync('.cache',{recursive:true})
import assert from 'node:assert/strict'
const catalog=JSON.parse(fs.readFileSync('src/collection.json'))
assert.equal(catalog.length,2412)
const games=JSON.parse(fs.readFileSync('src/games.json'))
for(const kind of ['Super NES','Sega Genesis'])assert.equal(games.filter(g=>g.kind===kind).length,126)
for(const field of ['name','code','plot'])assert.equal(new Set(games.map(g=>g[field])).size,252)
for(const game of games)assert.ok(game.year<=1995&&game.year>=1989&&/^[0-6]([0-2][0-9]|3[0-5])$/.test(game.art)&&game.genre)
for(const key of [m=>m.name.toLowerCase(),m=>m.imdb[0],m=>m.plot,m=>m.art]){
 assert.equal(new Set(catalog.map(key)).size,2412)
}
for(let {name,plot,imdb,details,year,shelf} of catalog){
 assert.ok(imdb[0].match(/^tt[0-9]+$/)&&imdb[1]&&details[0]&&+details[1]>50&&plot.length>=55&&year<=1995&&shelf,name)
}
const releases=catalog.filter(m=>m.shelf==='New Releases')
assert.equal(releases.length,24)
const {rotation}=await import('./src/rotation.mjs')
let saved=null
globalThis.localStorage={getItem:()=>saved,setItem:(_,value)=>saved=value}
let prev
for(let round=0;round<4;round++){
 const cycle=Array.from({length:23},()=>rotation()())
 assert.equal(new Set(cycle).size,23)
 assert.notEqual(cycle[0],prev)
 for(const name of cycle)assert.ok(fs.statSync('art/'+name+'.mp3').size>10000)
 prev=cycle.at(-1)
}
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 const errors=[]
 page.on('pageerror',e=>{console.log(e);errors.push(e)})
 page.on('console',m=>{if(m.text().includes("Stock audit"))console.log(m.text());if(m.type()==='error'){console.log(m.text().slice(0,1000));errors.push(m.text())}})
 await page.addInitScript(()=>{document.addEventListener("pointerlockerror",()=>console.log("Pointer capture unavailable, testing alternate mouse look"));document.addEventListener("pointerlockchange",()=>console.log("lock changed",document.pointerLockElement?.id))})
 await page.addInitScript(()=>{
  window.dialogue=[]
  window.audioLoops=[]
  const mediaSource=AudioContext.prototype.createMediaElementSource
  AudioContext.prototype.createMediaElementSource=function(element){
   if(element.loop)window.music=element
   return mediaSource.call(this,element)
  }
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.loop)window.audioLoops.push(this.buffer.duration)
   return start.apply(this,args)
  }
  // Reproducible walking distances on both hardware and software WebGL.
  const frame=window.requestAnimationFrame.bind(window)
  let simulated=0
  window.requestAnimationFrame=callback=>frame(t=>{
   const motion=window.walkSteps
   if(motion){
    simulated+=50
    callback(simulated)
    if(--motion.count===0){
     window.walkSteps=null
     window.dispatchEvent(new KeyboardEvent('keyup',{code:motion.code}))
     motion.done()
    }
   }else{simulated=t;callback(t)}
  })
  const Base=window.Audio
  window.Audio=class extends Base{
   constructor(src){super(src);this.addEventListener('playing',()=>window.dialogue.push(this.duration))}
  }
 })
 await page.goto('file://'+process.cwd()+'/index.html#stock-check')
 await page.waitForSelector('#load',{state:'detached',timeout:20000})
 const shot=async name=>page.screenshot({path:'.cache/'+name+'.jpg',quality:93})
 const press=async key=>{await page.keyboard.press(key);await page.waitForTimeout(290)}
 await shot('main')
 const misses=await page.locator('#scene').getAttribute('data-audit')
 const walk=(key,n)=>page.evaluate(([code,count])=>new Promise(done=>{
  window.walkSteps={code,count,done}
  window.dispatchEvent(new KeyboardEvent('keydown',{code}))
 }),['Key'+key.toUpperCase(),n])
 const turn=async(dx,dy)=>{
  const x=dx< -620?1100:720
  await page.mouse.move(x,450);await page.mouse.down()
  await page.mouse.move(x+dx,450+dy);await page.mouse.up()
  await page.waitForTimeout(260);console.log('aim',dx,dy,await page.locator('#hint').evaluate(e=>e.hidden?'none':e.innerText))
 }
 const blocked=async(x,y)=>{
  await page.mouse.move(x,y);await page.waitForTimeout(200)
  assert.ok(await page.isHidden('#hint'),'No prompt outside reach or aim')
  await page.mouse.click(x,y);await press('e')
  assert.ok(await page.isHidden('#panel'),'Blocked interaction should stay closed')
  assert.equal(await page.evaluate(()=>!!document.pointerLockElement),false)
 }
 // Centered aisle from the entrance, distant employee and staff shelves.
 await press('r')
 await blocked(720,450);await blocked(382,385);await blocked(1128,407)
 await page.mouse.wheel(0,-900)
 await blocked(720,450)
 await press('k');await shot('familyStart')
 await blocked(805,385)
 await turn(-70,30)
 await page.mouse.click(720,450)
 assert.match(await page.innerText('#panel'),/Lucy/)
 await press('Escape')
 await press('k');await walk('w',12);await turn(143,-50);await shot('rosa')
 await page.mouse.click(720,450)
 assert.match(await page.innerText('#panel'),/Rosa/)
 await press('Escape')
 await press('k');await walk('w',22);await turn(85,-8);await shot('ben')
 await page.mouse.click(720,450)
 assert.match(await page.innerText('#panel'),/Ben/)
 await press('Escape')
 await press('k');await turn(-820,-370);await press('e')
 assert.match(await page.innerText('#note'),/Channel 03/)
 await press('e');await press('e');await press('e')
 await press('7');await walk('d',17);await walk('w',8);await turn(-90,-50);await shot('mike')
 await page.evaluate(()=>window.dialogue.length=0)
 await page.mouse.click(720,450)
 await page.waitForSelector('[data-do="see12"]',{timeout:2400})
 await page.waitForTimeout(1200)
 const dialogue=await page.evaluate(()=>window.dialogue)
 assert.ok(dialogue.length===1&&dialogue[0]>5&&dialogue[0]<6,'Clerk should speak without interruption')
 await press('Escape')
 await press('2')
 await blocked(400,450)
 await page.mouse.click(720,450)
 await page.waitForSelector('.imdb',{timeout:3000})
 await shot('panel')
 await press('e')
 assert.equal(await page.innerText('#count'),'1')
 await press('7')
 await blocked(540,515)
 await turn(-87,15)
 await page.mouse.click(720,450)
 await page.waitForSelector('.detail',{timeout:3000})
 await press('e')
 await press('b');await page.click('[data-do="pay"]')
 await shot('receipt')
 const download=page.waitForEvent('download')
 await page.click('[data-do="download"]')
 const image=await download
 assert.equal(image.suggestedFilename(),'friday-night.png')
 await image.saveAs('.cache/receipt.png')
 // Intercept both OS-level actions. Nothing leaves the test browser.
 await page.evaluate(()=>{
  Object.defineProperty(navigator,'canShare',{configurable:true,value:({files})=>files[0]?.type==='image/png'})
  Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.testPost=data}})
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{write:async items=>{window.copied=await items[0].getType('image/png')}}})
 })
 await page.click('[data-do="share"]')
 await shot('shareReceipt')
 const url=new URL(await page.getAttribute('.post a','href'))
 assert.equal(url.hostname,'twitter.com')
 const text=url.searchParams.get('text')
 assert.ok(text.includes('https://comm.us/blockbuster'))
 await page.click('[data-do="nativeShare"]')
 const result=await page.evaluate(()=>[window.testPost.text,window.testPost.files[0].size])
 assert.deepEqual(result,[text,fs.statSync('.cache/receipt.png').size])
 await page.click('[data-do="copyImage"]')
 await page.waitForFunction(()=>window.copied?.size)
 assert.equal(await page.evaluate(()=>window.copied.size),result[1])
 await page.click('[data-do="receipt"]')
 await page.evaluate(()=>{Object.defineProperty(navigator,'canShare',{value:()=>false})})
 await page.click('[data-do="share"]')
 assert.equal(await page.locator('[data-do="nativeShare"]').count(),0)
 await page.click('[data-do="receipt"]')
 await press('Escape')
 for(let i of [2,1,3,4,7,8,9,6,5]){
  await press(''+i);await shot('view'+i)
 }
 await press('e');console.log('E',await page.innerText('#panel'));await press('Escape')
 await press('g');await shot('kiosk');await press('e');await page.click('#go',{timeout:2500});await press('a');await shot('rally');await press('Escape')
 await press('r')
 await page.keyboard.down('w');await page.waitForTimeout(810)
 await page.keyboard.up('w');await shot('walk')
 await page.mouse.move(770,460);await page.mouse.down();await page.mouse.move(420,530,{steps:5})
 await page.mouse.up();await shot('look')
 await press('r')
 await page.mouse.click(725,701)
 await page.waitForTimeout(450)
 await shot("pointer");console.log('mouse look',await page.evaluate(()=>!!document.pointerLockElement))
 await page.mouse.move(590,410);await page.waitForTimeout(350);await shot('pointerMoved');await press('Escape');await press('r')
 await page.setViewportSize({width:1440,height:810});await press('h');await shot('share')
 await press('h')
 await page.setViewportSize({width:390,height:844});await shot('phone')
 await press('2');await press('e');await shot('phonefilm');assert.ok(await page.isVisible('.detail'))
 await press('Escape')
 await press('3');await shot('phonegames');await press('e')
 assert.ok(await page.isVisible('.detail'))
 console.log('game',await page.innerText('#panel'))
 await press('Escape')
 await page.setViewportSize({width:1440,height:900})
 await page.click('#find');await page.fill('#query','indiana jones')
 await shot('finder')
 await page.getByText('Indiana Jones and the Last Crusade',{exact:false}).first().click()
 await page.waitForTimeout(400);await shot('located')
 await press('e')
 assert.match(await page.innerText('#panel'),/Last Crusade/)
 await press('Escape')
 await page.click('#find');await page.fill('#query','terminal velocity')
 await page.locator('#titles button').first().click()
 await page.waitForTimeout(400);await shot('bottom')
 await page.mouse.click(720,450)
 assert.match(await page.innerText('#panel'),/Terminal Velocity/)
 await press('Escape');await press('r')
 for(const [key,kind,name] of [['3','Super NES','Super Mario Kart'],['j','Sega Genesis','Ecco the Dolphin']]){
  await press(key);await shot('shelf'+key)
  await press('e')
  assert.ok((await page.innerText('#panel')).includes(kind.toUpperCase()))
  await press('Escape')
  await page.click('#find');await page.selectOption('#section',kind)
  await page.fill('#query','')
  assert.equal(await page.locator('#titles button').count(),126)
  await page.fill('#query',name)
  await page.locator('#titles button').first().click()
  await page.waitForTimeout(330)
  await page.mouse.click(720,450)
  assert.ok((await page.innerText('#panel')).includes(name))
  await shot('card'+key)
  await press('e')
 }
 await press('b')
 assert.match(await page.innerText('#panel'),/5\.98/)
 await page.click('[data-do="pay"]');assert.match(await page.innerText('.paper'),/Ecco the Dolphin/)
 await press('Escape')
 await page.click('#find');await page.selectOption('#section','New Releases')
 await page.fill('#query','')
 assert.equal(await page.locator('#titles button').count(),24)
 await page.fill('#query','Dolores Claiborne')
 await page.locator('#titles button').first().click()
 await page.waitForTimeout(350)
 await press('e')
 assert.match(await page.innerText('#panel'),/Dolores Claiborne/)
 assert.match(await page.innerText('#panel'),/3\.49/)
 await press('Escape');await press('k');await shot('family')
 await press('r')
 assert.deepEqual(await page.evaluate(()=>window.audioLoops),[],'No looping noise or old score')
 const duration=await page.evaluate(()=>window.music.duration)
 assert.ok(Math.abs(duration-353.35)<.1,'Expected the two complete tracks, got '+duration)
 await page.evaluate(()=>{window.music.currentTime=191.45})
 await page.waitForFunction(()=>!window.music.paused&&window.music.currentTime>192,null,{timeout:5000})
 await page.evaluate(()=>{window.music.currentTime=window.music.duration-.5})
 await page.waitForFunction(()=>window.music.currentTime<4&&!window.music.paused,null,{timeout:5000})
 await press('m')
 assert.ok(await page.evaluate(()=>window.music.paused))
 await press('m')
 await page.waitForFunction(()=>!window.music.paused,null,{timeout:5000})
 console.log('Two-track playlist, wraparound and mute OK')
 console.log('Assertions complete')
}finally{
 await Promise.all(browser.contexts().map(context=>context.close()))
 await browser.close()
}
// Chrome can leave transport handles open on macOS after teardown.
process.exit(0)
