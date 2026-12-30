// Optional voice rebuild. The browser only loads the rendered MP3s.
import {KokoroTTS} from '../.cache/speech/node_modules/kokoro-js/dist/kokoro.js'
import {execFileSync} from 'node:child_process'
const tts=await KokoroTTS.from_pretrained(process.cwd()+'/model',{device:'cpu',dtype:'q8'})
import {spots} from './intercom.mjs'
const lines={
...spots,
rosa:['af_sarah',1.05,"I told them one movie each. Somehow we still end up watching The Lion King every Friday."],
ben:['am_puck',1.13,"Mom says we can get two! I'm picking The Sandlot. My favorite part is when they try to get the ball back."],
lucy:['af_sky',1.15,"I found the dinosaur one! Can we get this one, Mom? Please?"],
andre:['am_onyx',1.04,"You ever see Cool Runnings? We rented it last winter. My buddies still quote it."],
dave:['am_liam',1.1,"My roommate just got surround sound. We’re gonna put on Jurassic Park and see if the neighbors notice."],
hello:['af_heart',1.12,"Hey, welcome to Blockbuster! How's it going?"],
close:['af_bella',1.03,"Just a reminder, folks. If you're returning tapes tonight, you can drop 'em in the blue bin by the front door. Thanks!"],
promo:['am_michael',1.03,"Houston, we have a problem. Apollo Thirteen, starring Tom Hanks. Now available on video, right here at Blockbuster."],
special:['af_bella',1.05,"Hey, gamers. Check out the new releases for Super Nintendo and Sega Genesis. And try a free demo, over in the games section."],
thanks:['af_heart',1.1,"All right, you're all set. Just get those back to us by midnight on Sunday. Have a good weekend!"],
phone:['am_fenrir',1.08,"Hey, it's me. Did you get the last copy? Oh, and don't forget the popcorn. See you in ten."],
mike:['am_michael',1.09,"Oh, hey. I just put a copy of Speed back in Action. You want me to grab it for you?"],
jen:['af_heart',1.06,"My weekend pick? While You Were Sleeping. It's set at Christmas, and the whole family's in love with her before he even wakes up."],
marcus:['am_fenrir',1.11,"I promised my brother I'd bring home a comedy. He's already seen Dumb and Dumber three times. Think he'll mind a fourth?"],
amy:['af_nicole',1.08,"I came in for a Christmas movie. Does Die Hard count?"]
}
for(let [name,[voice,speed,line]] of Object.entries(lines)){
 if(process.argv.length>2&&!process.argv.slice(2).includes(name))continue
 let sound=await tts.generate(line,{voice,speed})
 await sound.save(name+'.wav')
 let filter=name==='phone'?'highpass=f=315,lowpass=f=3700,': (name in spots||['special','promo','close'].includes(name))?'highpass=f=180,lowpass=f=6800,aecho=0.92:0.89:62:0.12,':'highpass=f=78,'
 execFileSync('ffmpeg',['-loglevel','error','-y','-i',name+'.wav','-af',filter+(name==='ben'?'asetrate=29520,aresample=24000,atempo=0.813,':name==='lucy'?'asetrate=28800,aresample=24000,atempo=0.833,':'')+'loudnorm=I=-18:TP=-2:LRA=9','-ar','24000','-b:a','80k',name+'.mp3'])
 console.log(name)
}
