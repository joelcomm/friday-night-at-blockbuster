import {rotation} from './rotation.mjs'
const nextAnnouncement=rotation()
let ctx,main,enabled=false,started=false,voice,score,music,nextPA=32
// Stream the embedded stereo pair to keep six minutes of decoded audio
// out of memory on phones. Music and speech share the master mute.
const musicLevel=.16,underVoice=.043
function playMusic(){
 if(enabled&&!document.hidden&&music.paused){
  music.play().catch(error=>{
   if(error.name!=='AbortError')console.error('Music playback failed',error)
  })
 }
}
export function sound(on,manual=false){
 if(!manual&&started)return
 started=true
 if(!ctx){
  ctx=new AudioContext()
  main=ctx.createGain();main.gain.value=0;main.connect(ctx.destination)
  score=ctx.createGain();score.gain.value=musicLevel;score.connect(main)
  music=document.createElement('audio')
  music.loop=true
  music.src=assets.playlist
  ctx.createMediaElementSource(music).connect(score)
 }
 enabled=on
 ctx.resume()
 if(on)playMusic()
 else music.pause()
 main.gain.setTargetAtTime(on?.58:0,ctx.currentTime,.03)
 document.body.classList.toggle('audio',on)
 document.getElementById('sound').setAttribute('aria-label',on?'Mute sound':'Enable sound')
 if(!on)voice?.pause()
 else if(!manual){chime();setTimeout(()=>{if(!voice)speak('hello')},900)}
}
export function toggle(){sound(!enabled,true);if(enabled)chime()}
function noise(freq,volume,duration){
 const buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate)
 let a=buf.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 let src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
 src.buffer=buf;f.type='lowpass';f.frequency.value=freq;g.gain.value=volume
 g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration)
 src.connect(f).connect(g).connect(main);src.start()
}
function note(hz,v,d,delay=0,type='sine',out=main){
 if(!ctx)return
 let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay
 o.type=type;o.frequency.value=hz;g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(v,t+.012)
 o.connect(g).connect(out);o.start(t)
 g.gain.exponentialRampToValueAtTime(.00001,t+d);o.stop(t+d+.01)
}
export function chime(){note(1046,.16,1.2);note(784,.14,1.65,.21)}
export function select(){if(ctx){noise(2800,.084,.082);note(332,.072,.08,.032,'triangle')}}
export function scan(){note(1330,.145,.153);note(1326,.085,.129,.1)}
export function step(){if(ctx&&enabled){noise(430,.172,.165);noise(2360,.019,.111);note(87,.051,.095)}}
export function rewind(){if(ctx){noise(4800,.046,1.3);for(let i=0;i<14;i++)note(770+i*65,.019,.19,i*.074,'triangle')}}
export function speak(name){
 if(!ctx||!enabled)return
 voice?.pause();voice=new Audio(assets[name])
 voice.onended=()=>{nextPA=Math.max(nextPA,ctx.currentTime+10)}
 ctx.createMediaElementSource(voice).connect(main)
 voice.play().catch(()=>{})
}
export function muteBackground(){
 if(!ctx)return
 if(document.hidden){
  music.pause();voice?.pause();ctx.suspend()
 }else if(enabled){
  ctx.resume();playMusic()
 }
}
export function soundtrack(browsing){
 if(!enabled||!ctx)return
 const now=ctx.currentTime
 const speaking=voice&&!voice.paused
 score.gain.setTargetAtTime(speaking?underVoice:musicLevel,now,speaking?.045:.32)
 if(now>nextPA&&browsing&&!document.hidden&&(!voice||voice.paused)){
  speak(nextAnnouncement())
  nextPA=now+55+Math.random()*35
 }
}
