import {scene,cam,load,pics,decoded,gameSheets,movieSheets,costumes,finish,renderer,el,PI,screen,solids,clamp,cos,sin,pick} from './engine'
import {initArt,posters,movies,inventory} from './art'
import {buildStore,drawTV} from './store'
import {addPeople,animatePeople,canPass} from './people'
import {render} from './photo'
import {finder,toast,current,close,title,action,confirmAction} from './panel'
import {sound,toggle,step,soundtrack,muteBackground} from './audio'

const positions=[
 ['Entrance',0,7.84,0,-.095],
 ['New Releases',-2.1,-7.28,0,-.135],
 ['Staff Picks',1.86,5.48,-.32,-.31],
 ['Video Games · SNES',4.97,5.58,-.32,-.34],
 ['Comedy',-.48,-3.88,PI/2,-.43],
 ['Action',.64,-1.61,-PI/2,-.4],
 ['Horror',3.19,-2.1,-PI/2,-.39],
 ['Check out',-3.85,5.72,-.30,-.22],
 ['Behind the counter',-4.16,2.5,PI,-.137],
 ['Parking lot',0,7.76,PI,-.02],['Game demo',5.75,5.86,-PI/2,-.105],
 ['Sega Genesis',6.06,2.70,PI-.32,-.34],['Family aisle',-2.66,.57,.395,-.269]
]
let yaw=0,pitch=0,bob=0,walk=0,zoom=0,time=0,elapsed=0,frames=0,last=0,showTV=0,allow=true,ratio=1,active=false
const keys=new Set(),stick={x:0,y:0},menu=el('menu'),focusDot=el('focus'),hint=el('hint')
let freeLook=false,closeUp=false,crouched=false
const eyeHeight=()=>crouched?.84:1.59
const captured=()=>document.pointerLockElement===screen
const locked=()=>captured()||freeLook
function fallback(){
 if(current||freeLook||captured())return
 pointer=hover=null
 freeLook=true
 screen.style.cursor='none'
 toast('Mouse look • Esc to release')
}
function release(){
 freeLook=false;screen.style.cursor='grab'
 if(captured())document.exitPointerLock()
}

let pointer=null,hover=null,lastHint='',selected
function at(e){return {x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight}}
function aim(coords=hover){return pick(coords?.x??0,coords?.y??0)}
function setMenu(on){menu.hidden=!on;el('views').setAttribute('aria-expanded',String(on));if(on)release()}
function visit(movie){
 release();pointer=null;hover=null;keys.clear()
 const {point,dir,display}=movie.spots.reduce((a,b)=>Math.abs(a.point.y-1.37)<Math.abs(b.point.y-1.37)?a:b)
 const angle=Math.atan2(dir.x,dir.z)
 const bestDistance=display?1.29:.84
 const eye=display?eyeHeight():clamp(point.y+.23,.84,eyeHeight())
 for(const offset of [0,.33,-.33,.62,-.62,.94,-.94,1.23,-1.23]){
  for(const d of [bestDistance,1.04,.68,1.55,.44]){
   const x=point.x+d*sin(angle)+offset*cos(angle),z=point.z+d*cos(angle)-offset*sin(angle)
   if(Math.abs(x)>9.36||Math.abs(z)>8.66||solids.some(([l,r,a,b])=>x>l-.25&&x<r+.25&&z>a-.25&&z<b+.25)||!canPass(x,z,x,z))continue
   yaw=Math.atan2(x-point.x,z-point.z)
   pitch=Math.atan2(point.y-eye,Math.hypot(d,offset))
   cam.position.set(x,eye,z)
   cam.rotation.set(pitch,yaw,0,'YXZ');cam.updateMatrixWorld()
   if(aim(null)===movie){
    closeUp=!display;zoom=closeUp?21:0;project()
    return true
   }
  }
 }
 return false
}
function openFinder(){
 release()
 finder(m=>{
  const before=cam.position.clone(),a=yaw,b=pitch
  if(!visit(m)){
   cam.position.copy(before);yaw=a;pitch=b
   cam.rotation.set(pitch,yaw,0,'YXZ');cam.updateMatrixWorld()
   toast('Someone’s in the way. Try that shelf again in a moment.')
  }
 })
}
function jump(i){
 release();let [,x,z,a,b]=positions[i];cam.position.set(x,eyeHeight(),z);yaw=a;pitch=b;hover=null;setMenu(false)
 closeUp=false;zoom=0;project()
}
function look(dx,dy){
 yaw-=dx*.00335;pitch=clamp(pitch-dy*.00335,-1.435,1.435);hover=null
}
function move(dt){
 let forward=(+keys.has('KeyW')||+keys.has('ArrowUp'))-(+keys.has('KeyS')||+keys.has('ArrowDown'))-stick.y
 let strafe=(+keys.has('KeyD')||+keys.has('ArrowRight'))-(+keys.has('KeyA')||+keys.has('ArrowLeft'))+stick.x
 if(forward||strafe){
  if(closeUp){closeUp=false;zoom=0;project()}
  let scale=dt*(keys.has('ShiftLeft')?3.55:2.05)/Math.max(1,Math.hypot(forward,strafe))
  let x=cam.position.x,z=cam.position.z
  const valid=(x,z)=>Math.abs(x)<9.39&&Math.abs(z)<8.71&&!solids.some(([l,r,a,b])=>x>l-.24&&x<r+.24&&z>a-.24&&z<b+.24)
  let nextX=x+scale*(strafe*cos(yaw)-forward*sin(yaw))
  if(valid(nextX,z)&&canPass(nextX,z,x,z))cam.position.x=nextX
  let nextZ=z-scale*(forward*cos(yaw)+strafe*sin(yaw))
  if(valid(cam.position.x,nextZ)&&canPass(cam.position.x,nextZ,x,z))cam.position.z=nextZ
  let dist=Math.hypot(cam.position.x-x,cam.position.z-z)
  walk+=dist;bob+=dist*5.1
  if(walk>.79){step();walk=0}
  hover=null
 }
 if(!closeUp){
  const eye=eyeHeight()
  cam.position.y+=(eye+(forward||strafe?.017*sin(bob*2):0)-cam.position.y)*(1-Math.exp(-13*dt))
 }
}
function project(){
 cam.aspect=innerWidth/innerHeight
 cam.fov=(cam.aspect<.8?84:cam.aspect<1.2?73:cam.aspect>1.94?57:62)-zoom
 cam.updateProjectionMatrix()
}
function resize(){
 project()
 renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(2380000/(innerWidth*innerHeight)))*ratio)
 renderer.setSize(innerWidth,innerHeight,false)
}
function fullscreen(){
 if(document.fullscreenElement)document.exitFullscreen()
 else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>toast('Fullscreen is unavailable in this browser.'))
 else toast('Rotate your device for a wider view.')
}
function input(){
 onresize=resize
 el('find').onclick=openFinder
 el('full').onclick=fullscreen
 el('sound').onclick=toggle
 el('basket').onclick=()=>action('basket')
 el('views').onclick=()=>setMenu(menu.hidden)
 positions.forEach(([name],i)=>{
  let b=document.createElement('button');b.innerHTML='<kbd>'+(['G','J','K'][i-10]||i)+'</kbd>'+name;b.onclick=()=>jump(i);menu.append(b)
 })
 el('action').onclick=()=>action(aim(null))
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#sound'))sound(true);active=true;if(!e.target.closest('nav')&&e.target!==screen)setMenu(false)},true)
 document.addEventListener('pointerlockchange',()=>{pointer=null;hover=null;freeLook=false})
 document.addEventListener('pointerlockerror',fallback)
 screen.onpointerdown=e=>{
  if(!menu.hidden){setMenu(false);return}
  if(e.button!==0||pointer)return
  if(locked()){action(aim(null));return}
  screen.setPointerCapture(e.pointerId)
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY,travel:0,item:aim(at(e))}

 }
 screen.onpointermove=e=>{
  if(current||locked())return
  if(pointer&&pointer.id===e.pointerId){
   let dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
   pointer.travel+=Math.hypot(dx,dy)
   if(pointer.travel>4)look(dx,dy)
   pointer.x=e.clientX;pointer.y=e.clientY
  }else if(e.pointerType==='mouse')hover=at(e)
 }
 document.addEventListener('mousemove',e=>{if(locked()&&!current)look(e.movementX,e.movementY)})
 screen.onpointerup=e=>{
  if(!pointer||pointer.id!==e.pointerId)return
  if(pointer.travel<=4){
   let obj=aim(at(e))
   if(obj&&obj===pointer.item)action(obj)
   else if(obj===undefined&&pointer.item===undefined&&e.pointerType==='mouse'){
    if(screen.requestPointerLock){
     try{screen.requestPointerLock()?.catch(fallback)}catch{fallback()}
    }else fallback()
   }
  }
  pointer=null
 }
 screen.onpointercancel=()=>pointer=null
 screen.onwheel=e=>{closeUp=false;zoom=clamp(zoom-e.deltaY*.04,0,31);project()}
 screen.oncontextmenu=e=>e.preventDefault()
 const joy=el('stick')
 joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);joy.onpointermove(e)}
 joy.onpointermove=e=>{
  if(!joy.hasPointerCapture(e.pointerId))return
  let b=joy.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2,m=Math.max(33,Math.hypot(x,y))
  stick.x=x/m;stick.y=y/m;joy.firstElementChild.style.transform='translate('+stick.x*33+'px,'+stick.y*33+'px)'
 }
 joy.onlostpointercapture=()=>{stick.x=stick.y=0;joy.firstElementChild.style.transform=''}
 onkeydown=e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
  if(current==='finder'){if(e.code==='Escape')close();return}
  active=true;const code=e.code
  if(code!=='KeyM')sound(true)
  if(current){if(code==='Escape')close();if(code==='KeyE')confirmAction();return}
  if(code==='Escape'){release();setMenu(false);document.body.classList.remove('clean')}
  else if(code==='KeyC'){
   crouched=!crouched
   closeUp=false
   el('stance').textContent=crouched?'Stand up':'Crouch'
  }
  else if(code==='KeyE'&&menu.hidden)action(aim())
  else if(code==='KeyH'){document.body.classList.toggle('clean');setMenu(false)}
  else if(code==='KeyV')setMenu(menu.hidden)
  else if(code==='KeyF')fullscreen()
  else if(code==='KeyB')action('basket')
  else if(code==='KeyR')jump(0)
  else if(code==='KeyG')jump(10)
  else if(code==='KeyJ')jump(11)
  else if(code==='KeyK')jump(12)
  else if(code==='Slash'){e.preventDefault();openFinder()}
  else if(code==='KeyM')toggle()
  else if(/^Digit/.test(code))jump(Number(code[5]))
  else{keys.add(code);hover=null}
 }
 onkeyup=e=>keys.delete(e.code)
 onblur=()=>{release();keys.clear();pointer=null;stick.x=stick.y=0}
 document.onvisibilitychange=muteBackground
}
function hud(){
 focusDot.hidden=!locked()&&!(active&&!hover)
 selected=active&&!current&&menu.hidden?aim():null
 let desc=title(selected)
 if(desc!==lastHint){
  lastHint=desc;hint.hidden=!desc
  hint.innerHTML='<kbd class="gold">E</kbd>'+desc
  screen.style.cursor=freeLook?'none':desc?'pointer':'grab'
 }
}
function loop(ms){
 requestAnimationFrame(loop)
 let dt=clamp((ms-last)*.001,0,.06);last=ms
 if(document.hidden)return
 time+=dt;soundtrack(!current&&menu.hidden)
 if(current){keys.clear();if(freeLook)release();return}
 move(dt)
 cam.rotation.set(pitch,yaw,0,'YXZ');cam.updateMatrixWorld()
 animatePeople(time,dt,null)
 if(time>showTV){
  drawTV(time);showTV=time+.102
  let n=Math.floor(time/60)+42
  el('clock').textContent=((8+Math.floor(n/60)-1)%12+1)+':'+String(n%60).padStart(2,'0')+' PM'
 }
 hud();render()
 if(time>2&&allow){
  elapsed+=dt;frames++
  if(elapsed>2){
   if(frames/elapsed<26&&ratio>.74){ratio-=.14;resize()}else allow=false
   elapsed=frames=0
  }
 }
}
async function start(){
 scene.add(cam)
 const all=load()
 const whenReady=keys=>Promise.all(keys.map(key=>decoded[key]))
 // Construct the room using stable image references. Only the game and
 // candy canvases sample pixels here. Movie sheets can still be decoding.
 const room=whenReady(['candy',...gameSheets]).then(()=>{
  initArt();buildStore();finish()
 })
 const people=Promise.all([room,whenReady(costumes)]).then(addPeople)
 const uploads=room.then(()=>{
  // On a cache hit let the renderer upload everything in its usual draw order.
  if(movieSheets.every(key=>pics[key].complete))return
  return Promise.all(movieSheets.map((key,i)=>decoded[key].then(()=>{
   renderer.initTexture(posters(i*300).material.uniforms.art.value)
  })))
 })
 await Promise.all([all,people,uploads])
 drawTV(0)
 input();resize()
 if(location.hash==='#stock-check'){
  animatePeople(0,0,null)
  const errors=inventory.filter(m=>(m.shelf==='New Releases'?m.spots.filter(s=>!s.display).length!==44:m.spots?.length!==1)||!visit(m)).map(m=>m.name)
  console.log('Stock audit '+movies.length+' films and '+(inventory.length-movies.length)+' games. Missed '+JSON.stringify(errors))
  screen.dataset.audit=JSON.stringify(errors)
 }
 jump(0);loop(performance.now());el('load').remove()
}
start().catch(e=>{console.error(e);el('load').textContent='Could not load the store. Check WebGL and reload.'})
