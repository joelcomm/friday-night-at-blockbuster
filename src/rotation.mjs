import {spots} from './intercom.mjs'
const voices={promo:'am_michael',special:'af_bella',close:'af_bella'}
for(const [id,[voice]] of Object.entries(spots))voices[id]=voice
const ids=Object.keys(voices)
const groups=[['pa01','pa05','pa12','pa19'],['pa02','pa09','pa17','close'],['pa03','pa06','pa11','promo'],['pa04','pa10','pa15'],['pa08','pa16','special'],['pa07','pa20'],['pa13','pa14','pa18']]
const topic=id=>groups.findIndex(g=>g.includes(id))
export function rotation(){
 let remaining=[],last=''
 const key='bbv-intercom-v1'
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(saved&&ids.includes(saved.last)&&Array.isArray(saved.remaining)&&saved.remaining.every(id=>ids.includes(id)&&id!==saved.last)){
   last=saved.last
   remaining=[...new Set(saved.remaining)]
  }
 }catch{}
 return ()=>{
  if(!remaining.length)remaining=ids.slice()
  const other=remaining.filter(id=>id!==last&&topic(id)!==topic(last))
  const variety=other.filter(id=>voices[id]!==voices[last])
  const pool=variety.length?variety:other.length?other:remaining
  last=pool[Math.floor(Math.random()*pool.length)]
  remaining.splice(remaining.indexOf(last),1)
  try{localStorage.setItem(key,JSON.stringify({remaining,last}))}catch{}
  return last
 }
}
