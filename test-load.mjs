import {chromium} from 'playwright'
import fs from 'node:fs'
const [url,label,device='desktop',mb='20']=process.argv.slice(2)
if(!/^https?:\/\//.test(url)||!label||!/^[a-z0-9_-]+$/i.test(label)){
 throw Error('Usage: node test-load.mjs URL LABEL [desktop|phone] [Mbps]')
}
fs.mkdirSync('.cache/speed',{recursive:true})
const mobile=device==='phone'
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage(mobile?{viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true}:{viewport:{width:1440,height:900}})
 p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,140))})
 p.on('pageerror',e=>console.log(e.message.slice(0,140)))
 const d=await p.context().newCDPSession(p)
 await d.send('Network.enable')
 if(+mb)await d.send('Network.emulateNetworkConditions',{offline:false,latency:60,downloadThroughput:+mb*125000,uploadThroughput:500000})
 await p.addInitScript(()=>{
  window.shifts=0;window.lcp=0;window.tasks=[]
  new PerformanceObserver(list=>{for(let t of list.getEntries())if(!t.hadRecentInput)shifts+=t.value}).observe({type:'layout-shift',buffered:true})
  new PerformanceObserver(list=>{for(let t of list.getEntries())lcp=t.startTime}).observe({type:'largest-contentful-paint',buffered:true})
  new PerformanceObserver(list=>{for(let t of list.getEntries())tasks.push([t.startTime,t.duration])}).observe({type:'longtask',buffered:true})
  new MutationObserver((_,o)=>{if(document.querySelector('#scene')&&!document.querySelector('#load')){window.readyTime=performance.now();o.disconnect();requestAnimationFrame(()=>requestAnimationFrame(()=>window.drawn=performance.now()))}}).observe(document,{childList:true,subtree:true})
 })
 for(let i=0;i<2;i++){
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:90000})
  await p.waitForFunction(()=>window.drawn,null,{timeout:90000})
  await p.waitForTimeout(200)
  let results=await p.evaluate(()=>{
  const net=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].map(e=>[e.name.split('/').pop(),Math.round(e.startTime),Math.round(e.responseEnd),e.transferSize,e.encodedBodySize,e.decodedBodySize])
  const pics=net.filter(([name])=>/\.(webp|jpg|png|avif)$/.test(name))
  return {ready:Math.round(readyTime),frame:Math.round(drawn),transfer:net.reduce((a,x)=>a+x[3],0),requests:net.length,images:[Math.min(...pics.map(e=>e[1])),Math.max(...pics.map(e=>e[2]))],fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,lcp,shifts,tasks:tasks.filter(e=>e[0]<drawn).map(e=>Math.round(e[1])),net}
  })
  fs.writeFileSync('.cache/speed/'+label+i+'.json',JSON.stringify(results,null,2))
  const images=results.net.filter(([name])=>/\.(webp|jpg|png|avif)$/.test(name))
  if(images.length!==new Set(images.map(row=>row[0])).size)throw Error('Duplicate artwork requests')
  if(results.net.some(([name])=>name.endsWith('.mp3')))throw Error('Audio loaded before interaction')
  delete results.net
  console.log(label,i?'warm':'cold',results)
  if(!i){
  await p.keyboard.press('h')
  await p.screenshot({path:'.cache/speed/'+label+'.png'})
  }
 }
}finally{await b.close()}
