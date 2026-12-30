import {makeHead,animateEyes} from './heads'
import {T,reach,cam,scene,PI,clamp,sin,cos,tex,pics,target,shade,canvas} from './engine'
const people=[]
const centers=[254,602,946,1298], heights=[1.79,1.68,1.82,1.7],tops=[11,46,15,44]
const details=[
 ['Mike','Oh, hey. I just put a copy of Speed back in Action. You want me to grab it for you?',12],
 ['Jennifer','My weekend pick? While You Were Sleeping. It’s set at Christmas, and the whole family is in love with her before he even wakes up.',6],
 ['Marcus','I promised my brother I’d bring home a comedy. He’s already seen Dumb and Dumber three times. Think he’ll mind a fourth?',22],
 ['Amy','I came in for a Christmas movie. Does Die Hard count?',13],
 ['Rosa','I told them one movie each. Somehow we still end up watching The Lion King every Friday.',54,'rosa'],
 ['Ben','Mom says we can get two! I’m picking The Sandlot. My favorite part is when they try to get the ball back.',56,'ben'],
 ['Lucy','I found the dinosaur one! Can we get this one, Mom? Please?',391,'lucy'],
 ['Andre','You ever see Cool Runnings? We rented it last winter. My buddies still quote it.',30,'andre'],
 ['Dave','My roommate just got surround sound. We’re gonna put on Jurassic Park and see if the neighbors notice.',40,'dave']
]
// Horizontal contours in the costume photographs, from crown to sole.
// Each profile supplies vertical position, width, depth, lateral and forward offset.
// Front and back share each column. Crown, chin, shoulders, hips, hand,
// knee, ankle and sole landmarks preserve each shopper's proportions.
const visitors=[
 [175,1.65, .53,[8,83,106,235,294,362,469,502]],
 [476,1.38, .48,[39,108,133,260,307,374,450,497]],
 [767,1.17, .385,[73,146,167,260,322,388,466,497]],
 [1058,1.85,.57,[3,71,97,236,294,363,453,502]],
 [1362,1.79,.49,[3,69,100,240,289,363,453,501]]
]
// Extend costume edges across the key color before filtering the atlas.
// This prevents green speckling on narrow limbs at a distance.
const costumes=new Map()
function costumeTexture(photo){
 if(costumes.has(photo))return costumes.get(photo)
 const sheet=canvas(photo.width,photo.height,(c,w,h)=>{
  c.drawImage(photo,0,0)
  const data=c.getImageData(0,0,w,h),a=data.data
  const key=p=>a[p+1]>1.05*Math.max(a[p],a[p+2])
  for(let y=0;y<h;y++){
   let last=-1
   for(let x=0;x<w;x++){
    let p=4*(y*w+x)
    if(key(p)||key(p-4)||key(p+4)||key(p-8)||key(p+8))continue
    if(x-last>1){
     for(let j=last+1;j<x;j++){
      const source=last<0||x-j<=j-last?p:4*(y*w+last)
      const dest=4*(y*w+j)
      for(let k=0;k<3;k++)a[dest+k]=a[source+k]
     }
    }
    last=x
   }
   if(last>=0)for(let x=last+1;x<w;x++){
    for(let k=0;k<3;k++)a[4*(y*w+x)+k]=a[4*(y*w+last)+k]
   }
  }
  c.putImageData(data,0,0)
 })
 const material=new T.MeshBasicMaterial({map:tex(sheet),vertexColors:true,side:T.DoubleSide})
 costumes.set(photo,material)
 return material
}
function actor(id){
 const visitor=visitors[id-4],kid=id===5||id===6
 let root=new T.Group(),center=visitor?.[0]??centers[id],height=visitor?.[1]??heights[id],unit=height/(997-(tops[id]??11)),female=id<4&&id%2
 const levels=[11,138,209,477,578,727,920,997]
 function photoY(y){
  if(!visitor)return y
  let n=1
  while(y>levels[n]&&n<7)n++
  let q=(y-levels[n-1])/(levels[n]-levels[n-1])
  return visitor[3][n-1]*(1-q)+visitor[3][n]*q
 }
 const Y=y=>visitor?(visitor[3][7]-photoY(y))*height/(visitor[3][7]-visitor[3][0]):(997-y)*unit
 const X=x=>visitor?x*visitor[2]*height/(visitor[3][7]-visitor[3][0]):x*unit
 scene.add(root)
 let materials=(visitor?[pics.shoppers,pics.shoppers]:[pics.staff,pics.back]).map(costumeTexture)
 // Crossfade the collar and shoulder textures where the two halves meet.
 const torso=materials.map((base,k)=>{
  const m=base.clone()
  m.onBeforeCompile=shader=>{
   shader.uniforms.other={value:materials[1-k].map}
   shader.vertexShader='attribute vec3 seam; varying vec3 edgeUV;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nedgeUV=seam;')
   shader.fragmentShader='uniform sampler2D other; varying vec3 edgeUV;\n'+shader.fragmentShader.replace('#include <map_fragment>','diffuseColor*=mix(texture2D(map,vMapUv),texture2D(other,edgeUV.xy),edgeUV.z);')
  }
  return m
 })
 function joint(parent,x,y,z=0){
  const g=new T.Group();parent.add(g);g.position.set(X(x),Y(y),X(z))
  if(parent!==root)g.position.sub(parent.userData.origin)
  g.userData.origin=new T.Vector3(X(x),Y(y),X(z))
  return g
 }
 function skin(parent,profile,part){
  for(let k=0;k<2;k++){
   let pos=[],uv=[],idx=[],colors=[],seam=[],N=16
   for(let j=0;j<profile.length;j++){
    let [y,w,d,x=0,z=0]=profile[j]
    for(let i=0;i<=N;i++){
     let a=(i/N-.5)*PI,b=sin(a),depth=cos(a)*(k?-1:1)
     let p=new T.Vector3(X(x+w*b),Y(y),X(z+d*depth)).sub(parent.userData.origin)
     pos.push(...p.toArray())
     let u=center+(k?-1:1)*(x+b*w*.94)*(visitor?.[2]??1)
     if(visitor&&part==='leg'){
      const side=Math.sign(x),factor=y>912?.35:y<585?.395:.41
      let point=side*([27,24,21,30,26][id-4])+b*w*factor
      if(y<=585){
       const edge=[46,36,34,43,40][id-4]
       point=clamp(point,-edge,edge)
      }
      u=center+(k?-1:1)*point
     }
     if(visitor&&part==='forearm'){
      const hand=[63,53,46,58,57][id-4]
      const distance=hand+clamp((533-y)/110,0,1)*8
      u=center+(k?-1:1)*(Math.sign(x)*distance+b*w*.33)
     }
     uv.push(u/1536,1-(photoY(y)+(visitor?k*512:0))/1024)
     let light=(.67+.32*cos(a))*(k?.82:1)
     if(parent===body){
      const blend=.5*clamp(1-Math.abs(depth)*1.55,0,1)
      seam.push((2*center-u)/1536,1-(photoY(y)+(visitor?(1-k)*512:0))/1024,blend)
      light=(.70+.28*cos(a))*(1-(k?1-blend:blend)*.18)
     }
     if(parent===body&&y<=top+146)light*=j===0?.50:.85
     colors.push(light,light*.974,light*.92)
     let n=pos.length/3-1
     if(i&&j)idx.push(n-N-2,n-N-1,n,n-N-2,n,n-1)
    }
   }
   let geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(idx)
   if(parent===body)geom.setAttribute('seam',new T.Float32BufferAttribute(seam,3))
   parent.add(new T.Mesh(geom,(parent===body?torso:materials)[k]))
  }
 }
 let top=tops[id]??11,dy=female?37:0,body=joint(root,0,477),head=joint(body,0,top)
 head.position.y-=makeHead(head,id,materials[1])
 skin(body,[[top+85,27,29,0,-4],[top+127,29,33,0,-3],[top+146,33,36],[172+dy,71,50],[209+dy,103,63],[270,97,68],[355,85,60],[413,87,55],[437,91,61],[490,96,65],[529,92,48],[544,68,24],[547,0,0]])
 let limbs=[]
 for(let k of [-1,1]){
  let shoulder=joint(body,k*103,223+dy),elbow=joint(shoulder,k*127,391+dy*.5),thigh=joint(root,k*53,496),knee=joint(thigh,k*58,727)
  let s=id===2?1.038:female?.89:.962
  skin(shoulder,[[195+dy,4,4,k*97],[211+dy,22,27,k*102],[257+dy,28,35,k*112*s],[335+dy*.6,28,32,k*124*s],[360+dy*.6,22,25,k*125*s],[404+dy*.5,19,21,k*125*s]])
  skin(elbow,[[378+dy*.5,20,21,k*126*s],[425,22,22,k*125*s,4],[494,15,16,k*121*s,9],[516,18,18,k*121*s,12],[552,18,23,k*121*s,18],[581,10,12,k*116*s,23],[584,0,0,k*115*s,23]],'forearm')
  skin(thigh,[[474,26,36,k*50],[509,47,57,k*51],[580,46,52,k*53],[674,40,46,k*56,4],[718,38,43,k*57,5],[747,36,37,k*58,5]],'leg')
  skin(knee,[[708,37,39,k*57,4],[742,38,42,k*58],[817,37,43,k*59,-4],[886,35,40,k*61,-6],[924,35,39,k*61],[938,26,34,k*62],[961,30,66,k*63,19],[981,32,75,k*64,27],[993,30,69,k*64,27],[994,0,0,k*64,27]],'leg')
  limbs.push({k,shoulder,elbow,thigh,knee})
 }
 let item={person:details[id],id},hit=target(0,0,0,kid?.36:.51,height,kid?.28:.39,item,reach.conversation)
 let shadow=shade(0,.009,0,height*.85,height*.47)
 let route=[
  [[-1.91,3.39,0,6],[-2.19,3.32,.3,5]],
  [[-5.96,3.32,0,8],[-4.8,3.27,-.19,6]],
  [[-.98,-1.85,-1.94,6],[-.94,2.23,0,0],[-.96,-3.26,-PI/2,8],[-.92,-6.92,PI,6],[3.27,-6.89,PI,4],[3.3,-.83,PI/2,7],[3.3,-6.48,PI,0],[-.98,-6.48,PI,0]],
  [[.86,-4.41,1.98,4],[.94,-7.72,PI,5],[-5.97,-7.7,PI,5],[-5.98,-.58,-PI/2,7],[-5.97,-7.34,PI,0],[.92,-7.36,PI,4],[.89,-.51,PI/2,7]],
  // A family moving between neighboring sections of the same rack.
  [[-2.99,-2.24,-.54,5],[-3.04,-1.69,-1.36,7],[-2.97,-2.66,-1.95,4]],
  [[-3.73,-3.44,-.91,5],[-3.69,-2.89,-1.18,6],[-3.66,-3.85,-1.4,4]],
  [[-3.83,-.92,-1.31,5],[-3.66,-.49,-1.67,5],[-3.76,-1.13,2.72,3]],
  [[6.13,-.87,-1.57,4],[6.1,-5.95,PI,0],[6.16,-7.82,PI,6],[8.72,-7.68,PI,3],[8.64,-2.8,PI/2,5],[8.54,1.99,0,0],[6.13,1.93,0,5]],
  [[4.46,2.18,-.31,3],[3.35,2.02,PI,1],[2.64,1.97,-.28,4],[4.91,2.18,0,0],[5.35,2.68,-.35,5]]
 ][id]
 let [x,z,a,pause]=route[0];root.position.set(x,0,z);root.rotation.y=a
 let phase=0,step=0,moving=0,turn=0
 people.push({root,update(t,dt,stop){
  let [tx,tz,dir,delay]=route[(step+1)%route.length],dx=tx-root.position.x,dz=tz-root.position.z,len=Math.hypot(dx,dz)
  let near=root.position.distanceTo(new T.Vector3(cam.position.x,0,cam.position.z))
  let chatting=(stop===item||near<1.12||id<2&&near<3.8)
  if(!stop&&!chatting)pause-=dt
  let walk=pause<=0&&!stop&&!chatting
  if(walk&&len<.034){step=(step+1)%route.length;pause=delay;walk=false}
  let desired=chatting?Math.atan2(cam.position.x-root.position.x,cam.position.z-root.position.z):walk?Math.atan2(dx,dz):route[step][2]
  turn=desired-root.rotation.y;turn=Math.atan2(sin(turn),cos(turn))
  root.rotation.y+=clamp(turn,-dt*3.1,dt*3.1)
  let velocity=walk&&Math.abs(turn)<.78?(id<2?.46:kid?.59:id===4?.39:.81):0
  moving+=(velocity-moving)*Math.min(dt*10,1)
  phase+=moving*dt*6.29*(kid?1.38:1)
  if(velocity){root.position.x+=dx/len*dt*velocity;root.position.z+=dz/len*dt*velocity}
  let browse=id>=2&&id!==4&&!walk&&!chatting?clamp(Math.min(pause,5-pause),0,1):0
  for(let {k,shoulder,elbow,thigh,knee} of limbs){
   let stride=k*sin(phase)*moving
   thigh.rotation.x=stride*.39-.06*moving
   knee.rotation.x=Math.max(0,k*cos(phase))*.45*moving
   shoulder.rotation.x=-stride*.31-(k===1?browse*.89:0)
   elbow.rotation.x=-.1-Math.abs(stride)*.2-(k===1?browse*.36:0)
  }
  // Ease into eye contact rather than snapping the neck on approach.
  const gaze=clamp(Math.atan2(height-.125-cam.position.y,near),-.45,.45)
  const ease=1-Math.exp(-7*dt)
  const glance=sin(t*.92+id)*sin(t*.43+id*2)
  const look=clamp(turn,-.45,.45)+glance*(chatting?.045:.17)
  const nod=(chatting?gaze:id===4?.20:.04)+sin(t*1.41+id)*.028+browse*.21
  head.rotation.y+=(look-head.rotation.y)*ease
  head.rotation.x+=(nod-head.rotation.x)*ease
  body.rotation.z=.014*sin(t*1.7+id)
  body.rotation.x=browse*.062+.01*sin(t*2+id)
  root.position.y=Math.abs(sin(phase))*.023*moving
  hit.inv.makeTranslation(-root.position.x,-height*.5,-root.position.z)
  shadow.position.x=root.position.x;shadow.position.z=root.position.z
 }})
}
export function addPeople(){
 scene.add(new T.HemisphereLight(0xfff7dd,0xc7d9ff,2))
 let d=new T.DirectionalLight(0xffedda,1.32);d.position.set(1,3,2);scene.add(d)
 for(let i=0;i<details.length;i++)actor(i)
}
export function animatePeople(time,dt,stop){animateEyes(time);for(let p of people)p.update(time,dt,stop)}

export function canPass(x,z,oldX,oldZ){
 return people.every(({root:{position:p}})=>{
  const d=(x-p.x)**2+(z-p.z)**2
  return d>.148||d>(oldX-p.x)**2+(oldZ-p.z)**2
 })
}
