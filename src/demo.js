import {el,clamp} from './engine'
import {select,scan,rewind} from './audio'
export function demo(){
 const screen=el('demo'),g=screen.getContext('2d')
 let lane=1,car=160,running=false,over=false,score=0,best=0,last=0,travel=0,spawn=0,drops=[],lives=3
 try{best=+localStorage.getItem('late95')||0}catch{}
 function move(dir){
  if(!running)return
  lane=clamp(lane+dir,0,2);select()
 }
 function go(){
  if(running)return
  lane=1;car=160;over=false;score=travel=spawn=0;drops=[];lives=3;running=true
  el('go').textContent='Driving…'
  scan()
 }
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
 function text(s,y,size,color){g.fillStyle=color;g.textAlign='center';g.font='900 '+size+'px monospace';g.fillText(s,160,y)}
 function frame(ms){
  if(!screen.isConnected){document.removeEventListener('keydown',key);return}
  let dt=Math.min((ms-last)/1000,.045);last=ms
  if(running){
   let v=(97+Math.min(116,score*.085))*dt
   spawn-=v;travel+=v
   if(spawn<=0){drops.push({x:80+Math.floor(Math.random()*3)*80,y:-13,tape:Math.random()>.46});spawn=84}
   car+=(80+lane*80-car)*Math.min(1,dt*17)
   for(let d of drops){
    d.y+=v
    if(Math.abs(d.x-car)<26&&Math.abs(d.y-199)<26){
     if(d.tape){score+=100;scan()}else{lives--;rewind()}
     d.y=300
    }
   }
   drops=drops.filter(d=>d.y<254)
   if(lives===0){
    over=true;running=false;best=Math.max(best,score);el('go').textContent='Play again'
    try{localStorage.setItem('late95',String(best))}catch{}
   }
  }
  rect(0,0,320,240,'#113e57');rect(31,0,258,240,'#eee8ce');rect(39,0,242,240,'#23233d')
  for(let y=travel%40-40;y<240;y+=40){
   for(let x of [119,199])rect(x,y,3,24,'#ffcf27')
   for(let x of [31,281])rect(x,y,8,20,'#ee4b37')
  }
  for(let d of drops){
   let {x,y}=d
   if(d.tape){
    rect(x-18,y-10,36,20,'#ffcd2c');rect(x-16,y-8,32,16,'#111126')
    rect(x-13,y-4,26,9,'#d7d7ce');rect(x-9,y-3,5,6,'#252545');rect(x+4,y-3,5,6,'#252545')
   }else{
    for(let i=0;i<6;i++)rect(x-i*2-2,y-12+i*4,i*4+4,4,i===2||i===4?'#fff':'#ff5923')
    rect(x-16,y+11,32,4,'#ff652c')
   }
  }
  rect(car-16,184,32,37,'#080816');rect(car-13,178,26,42,'#009fed')
  rect(car-10,184,20,11,'#98ffff');rect(car-10,205,20,7,'#061341')
  for(let x of [-11,5]){rect(car+x,178,6,3,'#fffda4');rect(car+x,216,6,4,'#ff3551')}
  rect(0,0,320,21,'#030926');text('SCORE '+String(score).padStart(5,0)+'     CARS '+lives,15,13,'#ffde36')
  if(!running){rect(0,53,320,115,'#020937ee');text(over?'GAME OVER':'LATE FEE RALLY',94,29,'#ffdc22')
   text('BEST   '+best,123,15,'#53f2ff');text('PRESS START',151,12,'white')}
  requestAnimationFrame(frame)
 }
 function key(e){if(['ArrowLeft','KeyA'].includes(e.code))move(-1);if(['ArrowRight','KeyD'].includes(e.code))move(1);if(e.code==='Space'){e.preventDefault();go()}}
 document.addEventListener('keydown',key)
 el('left').onclick=()=>move(-1);el('right').onclick=()=>move(1);el('go').onclick=go
 frame(0)
}
