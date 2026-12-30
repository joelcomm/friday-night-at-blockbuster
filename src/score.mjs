// "Friday at Eight" — original 64-bar arrangement. Run from the project root
// with Node and FFmpeg. Only the finished stereo recording ships to the browser.
import {execFileSync} from 'node:child_process'
const rate=44100,bpm=120,step=rate*60/bpm/4,bars=64,N=bars*16*step
const out=new Float32Array(N*2),room=new Float32Array(N),echo=new Float32Array(N)
const {sin,cos,exp,PI,min,max,round,tanh}=Math,T=2*PI
let seed=19951215
function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const bank=new Map()
function sample(id,len,wave){
 if(!bank.has(id)){
  const clip=new Float32Array(round(rate*len))
  for(let i=0;i<clip.length;i++)clip[i]=wave(i/rate)*min(1,i/20,(clip.length-i)/200)
  bank.set(id,clip)
 }
 return bank.get(id)
}
// All sends wrap around bar one. The tail of the final bar is already present
// under the downbeat, including the dotted eighth echo on the keyboard hook.
function play(at,clip,level,pan=0,send=.1,repeat=0){
 let n=(round(at*step+((at%2)>=1?.008:0)*rate)+N)%N
 const left=Math.sqrt(1-pan),right=Math.sqrt(1+pan)
 for(let i=0;i<clip.length;i++){
  const x=level*clip[i]
  out[2*n]+=left*x;out[2*n+1]+=right*x
  room[n]+=x*send;echo[n]+=x*repeat
  if(++n===N)n=0
 }
}
const kick=sample('kick',.42,t=>{
 const p=T*(55*t+2.45*(1-exp(-t*46))+.42*(1-exp(-t*320)))
 return tanh(1.8*sin(p))*exp(-t*10.8)+.13*sin(p*5)*exp(-t*150)
})
// Dry, short drum transients with no continuous air or tape bed.
let lp=0,slow=0
const snare=sample('snare',.26,t=>{
 lp+=.59*(2*random()-1-lp);slow+=.19*(lp-slow)
 let snap=(lp-slow)*(.82*exp(-t*19)+.39*exp(-t*65))
 return snap+.57*sin(T*(182*t+.52*(1-exp(-t*85))))*exp(-t*28)+.24*sin(T*341*t)*exp(-t*41)
})
const clap=sample('clap',.23,t=>{
 lp+=.43*(random()*2-1-lp);slow+=.14*(lp-slow)
 return (lp-slow)*(t<.034?exp(-(t%.011)*145):.86*exp(-(t-.034)*26))
})
const hat=sample('hat',.102,t=>{
 const p=t*T
 return (.35*sin(5771*p+2*sin(1282*p))+.26*sin(7321*p+3*sin(937*p))+.32*sin(8217*p+2*sin(1985*p))+.13*sin(11134*p))*exp(-t*55)
})
const rim=sample('rim',.11,t=>(sin(1735*T*t)+.48*sin(842*T*t)+.42*sin(2106*T*t))*exp(-t*79))
function tom(f){return sample('tom'+f,.3,t=>sin(T*(t*f+.9*(1-exp(-t*27))))*exp(-14*t))}
function key(kind,midi,duration){
 let f=440*2**((midi-69)/12),gate=duration*step/rate
 return sample([kind,midi,duration].join('/'),gate+(kind==='piano'?.46:.22),t=>{
  let w=T*f*t,tail=max(0,t-gate)
  if(kind==='bass'){
   let p=w+.12*(1-exp(-100*t))
   const pluck=exp(-t*18)
   return tanh(1.28*(sin(p)+.42*sin(p*2+.13)+(.25+pluck*.32)*sin(3*p)+pluck*(.38*sin(5*p)+.23*sin(8*p)+.12*sin(13*p))))*min(1,t*330)*exp(-t*2.2-57*tail)
  }
  if(kind==='piano'){
   const tone=.48*sin(w)+.29*sin(w*1.0018)+.23*sin(w*.998)
   const hammer=.41*sin(w*2.0004)+.26*sin(w*3.005)+.16*sin(w*4.009)+.09*sin(w*6.026)+.055*sin(w*8.08)
   return (tone+.105*sin(w*.5)+hammer*exp(-7*t)+.09*sin(w*11.21)*exp(-95*t))*min(1,t*400)*exp(-2.9*t-tail*16)
  }
  if(kind==='guitar'){
   let p=w+.032*sin(T*t*4.3)
   return (sin(p)+.56*sin(p*2.004)+.31*sin(3*p)+.22*sin(5.01*p)+.19*sin(7.03*p)*exp(-22*t))*min(1,t*900)*exp(-t*24-56*tail)
  }
  if(kind==='organ'){
   let p=w+.021*sin(T*5*t)
   return (.6*sin(p)+.4*sin(p*.5)+.29*sin(p*1.501)+.22*sin(p*2)+.12*sin(p*3)+.13*sin(5*p)*exp(-t*90))*min(1,t*180)*exp(-t*.9-tail*32)
  }
  // A pair of slightly detuned, bright keyboard brass voices.
  const p=w+.04*sin(T*t*5.4)+.25*exp(-t*56)
  const bite=.27+.68*exp(-t*15)
  return (.49*sin(p)+.51*sin(p*1.004)+bite*(.51*sin(p*2)+.28*sin(p*3.002)+.17*sin(p*4.012)+.12*sin(p*5)))*min(1,t*88)*exp(-t*2.8-tail*31)
 })
}
const chords={
 G:[31,59,62,67,69], A:[33,57,61,64,71], Bm:[35,57,62,66,71],
 D:[38,57,62,66,69], Em:[28,59,62,64,67], Fm:[30,57,61,64,66],
 C:[36,55,60,64,67], Asus:[33,57,62,64,69]
}
const verse=['G','A','Bm','D','G','A','D','D']
const lift=['Em','Fm','G','A','Em','G','Asus','A']
const chorus=['D','A','Bm','G','D','A','G','A']
const bridge=['Bm','Bm','G','G','Em','Fm','G','A']
const sections=[verse,verse,lift,chorus,bridge,verse,chorus,chorus]
const changes=sections.flat()
const hook=[
 [[2,74,1],[5,78,2],[8,81,2],[11,78,1],[14,76,2]],
 [[2,73,2],[6,71,1],[8,69,3]],
 [[0,71,1],[3,74,2],[6,78,3],[12,76,1],[14,74,1]],
 [[2,71,3],[8,69,1],[10,71,2],[13,74,2]],
 [[2,74,1],[5,78,2],[8,81,2],[11,83,1],[14,81,1]],
 [[1,76,3],[6,73,1],[8,69,2],[12,71,2]],
 [[2,74,2],[6,71,2],[9,69,2],[13,67,1]],
 [[0,69,3],[6,73,1],[8,76,3]]
]
const answer=[
 [[6,71,1],[8,74,2],[11,76,1],[14,74,1]],
 [[2,73,2],[6,69,3]],
 [[5,66,1],[7,69,1],[10,71,3]],
 [[2,69,1],[5,66,2],[10,64,1],[12,62,2]],
 [],[[6,69,1],[9,71,1],[11,73,3]],
 [[2,74,3],[8,69,2],[11,66,2]],[]
]
for(let bar=0;bar<bars;bar++){
 const start=bar*16,s=bar>>3,b=bar%8,high=sections[s]===chorus,breakdown=s===4&&b<4
 const [root,...notes]=chords[changes[bar]]
 const next=chords[changes[(bar+1)%bars]][0]
 const fill=b===7||b===3&&high
 const pick=pattern=>pattern[(bar+s)%pattern.length]
 const kicks=breakdown?[0,6,10]:fill?[0,4,8,11]:high||s===2?[0,4,8,12]:pick([[0,4,7,10,12],[0,4,8,12],[0,4,6,8,12],[0,4,8,10,12]])
 for(let n of kicks)play(start+n,kick,n%4?.42:.57,0,.02)
 for(let n of [4,12]){
  play(start+n+.032,snare,.41,0,.29)
  if(!breakdown)play(start+n-.012,clap,high?.58:.43,.16,.43)
 }
 if(!breakdown)for(let n of [2,6,10,14]){
  play(start+n,hat,.125,-.27,.16)
  if(high||s===1)play(start+n+1,hat,.044,.29,.12)
 }
 for(let n of [3,9,15])if((bar+n)%3)play(start+n,rim,.052,.41,.16)
 if(fill){
  if(b===7)for(const [i,f] of [187,151,119].entries())play(start+13+i,tom(f),.23,.32-.29*i,.29)
  else play(start+15,snare,.19,-.25,.18)
 }
 const bass=breakdown?[[0,0,5],[7,7,1],[10,12,2]]:pick([
  [[0,0,2.5],[3,12,.8],[6,0,1.6],[9,7,1],[11,12,1.6],[14,7,.9]],
  [[0,0,2],[3,7,1],[5,12,1.6],[8,0,1],[10,0,2],[14,12,1]],
  [[0,0,3],[5,12,1],[7,7,.8],[9,0,2],[12,12,1],[14,0,1.3]]
 ])
 for(const [n,offset,len] of bass)play(start+n,key('bass',root+offset,len),offset===12?.26:.34,0,.035)
 if(!fill&&b%2)play(start+15,key('bass',next-1,.71),.19)
 const strikes=breakdown?[[0,5],[10,2]]:high?[[0,2],[3,1.4],[6,2.7],[10,1.4],[13,2]]:pick([
  [[0,2.4],[3,1],[6,3],[12,1.4]],[[2,2],[6,1.5],[9,1.4],[12,2]],[[0,2],[6,2],[10,3.5]]
 ])
 for(const [n,len] of strikes)notes.forEach((m,i)=>{
  play(start+n+i*.023,key('piano',m,len),(.109+random()*.012)*(high?.85:1),i*.19-.36,.26)
 })
 if(!breakdown&&s!==2)for(let n of pick([[2,7,9,14],[1,5,10,15],[3,6,11,14]])){
  notes.slice(1).forEach((m,i)=>play(start+n+.028*i,key('guitar',m+(m<64?12:0),.48),.071,.36,.25,.095))
 }
 const melody=high?hook[b]:s===2||breakdown||s===0&&b<4?[]:answer[b]
 for(const [n,m,len] of melody)play(start+n,key(high?'brass':'organ',m,len),high?.136:.156,-.09,.27,.19)
 if(s===2||s===4&&b>3){
  notes.slice(0,3).forEach((m,i)=>play(start+2+i*2,key('organ',m+12,5-i),.09,i*.29-.25,.35,.12))
 }
}
function send(track,seconds,gain,pan){
 let j=round(seconds*rate)
 for(let i=0;i<N;i++){
  const x=track[i]*gain
  out[2*j]+=x*(1-pan);out[2*j+1]+=x*(1+pan)
  if(++j===N)j=0
 }
}
for(let i=0;i<22;i++)send(room,.022+.0126*i+random()*.007,.138*exp(-i*.109),i%2?.73:-.73)
send(echo,.375,.82,.5);send(echo,.75,.4,-.51);send(echo,1.125,.18,.39)
for(let i=0;i<out.length;i++)out[i]=.91*tanh(out[i]*1.19)
execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','f32le','-ar',String(rate),'-ac','2','-i','pipe:0','-c:a','libmp3lame','-b:a','128k','-metadata','title=Friday at Eight','art/friday.mp3'],{input:Buffer.from(out.buffer)})
