import * as T from 'three'
export {T}
export const PI=Math.PI, sin=Math.sin, cos=Math.cos, clamp=T.MathUtils.clamp
export const scene=new T.Scene(),cam=new T.PerspectiveCamera(64,1,.025,78)
export const el=id=>document.getElementById(id)
export const screen=el('scene')
export const renderer=new T.WebGLRenderer({canvas:screen,antialias:true,alpha:false,powerPreference:'high-performance'})
scene.background=new T.Color('#0a0d1b')
let seed=429
export function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
export function canvas(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 if(draw)draw(c.getContext('2d'),w,h)
 return c
}
export function tex(img,repeat=1){
 let t=new T.CanvasTexture(img);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
 if(repeat!==1)t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}
export const pics={},decoded={}
export const gameSheets=[...Array.from({length:7},(_,i)=>'games'+i),...assets.gamesData.map(m=>m.code).filter(key=>assets[key])]
export const movieSheets=Array.from({length:Math.ceil(assets.filmsData.length/300)},(_,i)=>'cases'+i)
export const costumes=['portraits','profiles','shoppers','staff','back']
export function load(){
 for(const key of ['candy',...gameSheets,...costumes,'lot',...movieSheets]){
  const im=pics[key]=new Image()
  im.src=assets[key]
  decoded[key]=im.decode()
 }
 return Promise.all(Object.values(decoded))
}
const batches=new Map()
let frame=new T.Matrix4()
export function group(x,y,z,ry,fn,rx=0,rz=0){
 let prev=frame
 frame=prev.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z))
 fn()
 frame=prev
}
const v=new T.Vector3()
const vertexShader=`
varying vec3 C,P,N;
varying vec2 U;
attribute vec3 tint;
void main(){
 vec4 pos=modelMatrix*vec4(position,1.);
 P=pos.xyz; C=tint; U=uv; N=mat3(modelMatrix)*normal;
 gl_Position=projectionMatrix*viewMatrix*pos;
}`
const fragmentShader=`
varying vec3 C,P,N;
varying vec2 U;
uniform sampler2D art;
uniform float glow;
void main(){
 vec4 paper=texture2D(art,U);
 if(paper.a<.45)discard;
 vec3 col=paper.rgb*C;
 vec3 V=normalize(cameraPosition-P);
 vec2 pool=cos((P.xz-vec2(0.,0.))*vec2(1.9635,1.74533));
 float lamps=(pool.x+pool.y)*.5;
 float up=smoothstep(0.,3.7,P.y);
 float edge=min(10.-abs(P.x),9.-abs(P.z));
 float fall=1.-.19*exp(-max(0.,edge)*1.9);
 float lum=(.79+.14*up+.12*lamps+.12*N.y)*fall;
 lum+=.11*smoothstep(.4,1.9,P.y);
 vec3 tint=vec3(1.04,1.01,.965)+.055*(1.-up)*vec3(-1.,-.3,1.);
 #ifdef CEILING
 float dist=length(max(abs(mod(P.xz+vec2(1.6,1.8),vec2(3.2,3.6))-vec2(1.6,1.8))-vec2(.815,.31),vec2(0.)));
 lum=(.62+.32*exp(-dist*1.75))*fall;
 #endif
 #ifdef GLOSS
 vec3 R=reflect(-V,N);
 vec2 rp=P.xz+R.xz*clamp((4.18-P.y)/max(R.y,.01),0.,10.);
 vec2 d=abs(mod(rp+vec2(1.6,1.8),vec2(3.2,3.6))-vec2(1.6,1.8));
 float bounce=smoothstep(.28,0.,length(max(d-vec2(.72,.21),vec2(0.))))*smoothstep(.0,.26,R.y);
 col+=vec3(.14*bounce+.12*pow(1.-abs(dot(N,V)),3.));
 #endif
 col*=mix(lum*tint,vec3(1.),glow);
 float fog=smoothstep(4.,32.,distance(cameraPosition,P));
 gl_FragColor=vec4(mix(col,vec3(.74,.77,.88),.125*fog),1.);
}`
let plain=tex(canvas(2,2,(c)=>{c.fillStyle='white';c.fillRect(0,0,2,2)}))
export function surface(map=plain,glow=0,flag=''){
 let key=map.uuid+glow+flag
 if(!batches.has(key)){
  let material=new T.ShaderMaterial({uniforms:{art:{value:map},glow:{value:glow}},vertexShader,fragmentShader,defines:flag?{[flag]:1}:{}})
  batches.set(key,{material,p:[],c:[],u:[],n:[],i:[]})
 }
 return batches.get(key)
}
export function finish(){
 for(let {p,c,u,n,i,material} of batches.values()){
  if(!p.length)continue
  let g=new T.BufferGeometry()
  for(let [k,a,s] of [['position',p,3],['tint',c,3],['uv',u,2],['normal',n,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,s))
  g.setIndex(i)
  // Three has copied the mesh data into typed arrays.
  p.length=c.length=u.length=n.length=i.length=0
  scene.add(new T.Mesh(g,material))
 }
 batches.clear()
}
const white=surface()
let normal=new T.Vector3()
function quad(b,col,x,y,z,dx,dy,dz,ex,ey,ez,brightness=1,uv,shade=1){
 let idx=b.p.length/3
 let r=(col>>16)/255*brightness,g=(col>>8&255)/255*brightness,bl=(col&255)/255*brightness
 normal.set(dy*ez-dz*ey,dz*ex-dx*ez,dx*ey-dy*ex).transformDirection(frame)
 for(let j=0;j<4;j++){
  let a=(j===1||j===2)?.5:-.5,h=j>=2?.5:-.5,l=j>=2?1:shade
  v.set(x+a*dx+h*ex,y+a*dy+h*ey,z+a*dz+h*ez).applyMatrix4(frame)
  b.p.push(v.x,v.y,v.z);b.n.push(normal.x,normal.y,normal.z)
  b.c.push(r*l,g*l,bl*l)
 }
 let [u0,v0,u1,v1]=uv||[0,0,1,1]
 b.u.push(u0,v0,u1,v0,u1,v1,u0,v1)
 b.i.push(idx,idx+1,idx+2,idx,idx+2,idx+3)
}
export function face(b,x,y,z,w,h,uv,col=0xffffff,shade=1){quad(b,col,x,y,z,w,0,0,0,h,0,1,uv,shade)}
export function flat(b,x,y,z,w,d,uv,col=0xffffff){quad(b,col,x,y,z,w,0,0,0,0,-d,1,uv)}
export function box(col,x,y,z,w,h,d,shade=.93,b=white){
 quad(b,col,x,y,z+d/2,w,0,0,0,h,0,1,null,shade)
 quad(b,col,x,y,z-d/2,-w,0,0,0,h,0,.96,null,shade)
 quad(b,col,x-w/2,y,z,0,0,d,0,h,0,.81,null,shade)
 quad(b,col,x+w/2,y,z,0,0,-d,0,h,0,.85,null,shade)
 quad(b,col,x,y+h/2,z,w,0,0,0,0,-d,1)
 quad(b,col,x,y-h/2,z,-w,0,0,0,0,-d,.62)
}
export const solids=[],targets=[]
export function block(x,z,w,d){
 const pos=new T.Vector3(x,0,z).applyMatrix4(frame),e=frame.elements
 const a=(Math.abs(w*e[0])+Math.abs(d*e[8]))/2,b=(Math.abs(w*e[2])+Math.abs(d*e[10]))/2
 solids.push([pos.x-a,pos.x+a,pos.z-b,pos.z+b])
}
// Metres to the nearest surface under the pointer, independent of zoom.
export const reach={shelf:1.55,conversation:2.1,overhead:2.4}
export function target(x,y,z,w,h,d,item,range=reach.shelf,caption=false){
 let mat=frame.clone().multiply(new T.Matrix4().makeTranslation(x,y,z))
 let size=new T.Vector3(w/2,h/2,d/2)
 let t={inv:mat.invert(),bounds:new T.Box3(size.clone().negate(),size),item,range}
 if(!caption&&(item?.kind==='VHS'||item?.code)){
  let matrix=t.inv.clone().invert()
  let point=new T.Vector3().setFromMatrixPosition(matrix)
  let dir=new T.Vector3(0,0,1).transformDirection(matrix)
  let found=item.spots??=[]
  found.push({point,dir,display:w>.3})
 }
 targets.push(t);return t
}
const ray=new T.Raycaster(),local=new T.Ray(),hit=new T.Vector3()
const forward=new T.Vector3(),minLook=Math.cos(14*PI/180)
export function pick(x,y){
 ray.setFromCamera({x,y},cam)
 // Keep the active area central even at high zoom. An empty ray allows
 // mouse capture. A blocked or distant object consumes the click quietly.
 const looking=x*x+y*y<=.45**2&&ray.ray.direction.dot(cam.getWorldDirection(forward))>=minLook
 let best=Infinity,found
 for(let t of targets){
  local.copy(ray.ray).applyMatrix4(t.inv)
  if(!local.intersectBox(t.bounds,hit))continue
  let dist=hit.distanceTo(local.origin)
  if(dist<best){best=dist;found=looking&&dist<=t.range?t.item:null}
 }
 return found
}
export function glow(x,y,z,w,h,color,opacity){
 let m=new T.SpriteMaterial({map:halo,opacity,color,blending:T.AdditiveBlending,depthWrite:false})
 let s=new T.Sprite(m);s.position.set(x,y,z).applyMatrix4(frame);s.scale.set(w,h,1);scene.add(s)
 return s
}
const halo=tex(canvas(128,128,c=>{
 let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.36,'#ffffff55');g.addColorStop(1,'#ffffff00')
 c.fillStyle=g;c.fillRect(0,0,128,128)
}))
export function shade(x,y,z,w,d){
 let m=new T.MeshBasicMaterial({map:halo,color:0x00000a,transparent:true,opacity:.8,depthWrite:false})
 let s=new T.Mesh(new T.PlaneGeometry(w,d),m);s.position.set(x,y,z).applyMatrix4(frame);s.rotation.x=-PI/2;scene.add(s);return s
}
