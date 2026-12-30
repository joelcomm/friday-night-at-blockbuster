import {T,pics,tex,PI,sin,cos,clamp} from './engine'

// Atlas landmarks in pixels: face axis, crown, eyes, base of nose, lips,
// chin, cheek radius, outer hair radius. Last fields control physical size,
// jaw width, nose projection and how far the hair falls below the crown.
const cast=[
 [222,  13,192,251,281,357, 97,147,247,1.03,24,  0],
 [640,  14,195,255,286,354, 98,161,231, .94,21,319],
 [1052, 16,166,222,262,349,109,114,240,1.09,21,  0],
 [218, 433,622,686,712,779, 96,158,231, .93,21,239],
 [640, 431,603,664,696,764, 96,172,233,1.00,21,257],
 [1053,436,624,681,716,788,105,135,214,1.00,16,  0],
 [228, 850,1065,1122,1151,1210,97,132,203, .96,15,250],
 [633, 844,1008,1070,1111,1185,104,110,237,1.08,22,  0],
 [1054,849,1022,1080,1118,1185, 99,158,245, .96,23,  0]
]
// Source coordinates for the back of the hair on each costume sheet.
const rear=[
 [255,16,132,48],[599,59,223,58],[949,23,123,39],[1292,54,173,55],
 [176,524,592,36],[477,554,605,23],[766,587,658,29],[1059,517,570,20],[1363,520,570,27]
]
// In profile the origin is the ear canal. Use the same projection
// on both sides of the temple seam, including the outer ear itself.
const profile=[
 [242,224,18,338],[651,215,17,332],[1083,211,19,331],
 [235,644,437,750],[653,637,437,742],[1097,653,442,760],
 [249,1085,876,1187],[661,1039,853,1160],[1080,1056,864,1165]
]
const mix=(a,b,t)=>a+(b-a)*t
const ramp=(a,b,t)=>clamp((t-a)/(b-a),0,1)
const bell=(x,w)=>Math.exp(-(x*x)/(w*w))
function sample(keys,t){
 let i=1
 while(i<keys.length-1&&t>keys[i][0])i++
 const a=keys[i-1],b=keys[i]
 return a.slice(1).map((v,j)=>mix(v,b[j+1],ramp(a[0],b[0],t)))
}
// Left and right lid centers and half spans in the front plate.
const eyes=[
 [178,191,267,193,26],[590,197,682,193,26],[1003,166,1103,166,29],
 [171,624,261,620,26],[595,605,685,601,26],[1003,625,1099,623,27],
 [189,1066,274,1064,24],[583,1009,684,1008,28],[1011,1022,1101,1021,26]
]
const blinkTime={value:0}
export function animateEyes(time){blinkTime.value=time}
const maps=new Map()
let profiles
function projection(map){
 if(maps.has(map))return maps.get(map)
 const material=new T.ShaderMaterial({
  side:T.DoubleSide,
  uniforms:{blinkTime,front:{value:map},sideView:{value:profiles??=tex(pics.profiles)}},
  vertexShader:`
   attribute vec4 profileUV,eyeData;
   uniform float blinkTime;
   varying vec4 lids;
   varying vec2 st;
   varying vec4 side;
   void main(){
    st=uv;side=profileUV;
    float id=eyeData.w;
    float period=3.6+1.7*fract(id*.613);
    float t=mod(blinkTime+id*1.691,period);
    float close=smoothstep(0.,.083,t)*(1.-smoothstep(.113,.23,t));
    lids=vec4(eyeData.xyz,close);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   uniform sampler2D front,sideView;
   varying vec4 lids;
   varying vec2 st;
   varying vec4 side;
   void main(){
    vec3 base=texture2D(front,st).rgb;
    vec3 temple=texture2D(sideView,side.xy).rgb;
    // Cover the iris from above. The crease follows the arch of each lid.
    vec2 p=vec2(st.x,1.-st.y)*1254.-lids.xy;
    if(lids.w>0. && abs(p.x)<lids.z && abs(p.y)<14.){
     float x=p.x/lids.z;
     float arch=max(0.,1.-x*x);
     float edge=mix(-10.*arch,6.1*arch,lids.w);
     float lid=(1.-smoothstep(edge-1.,edge+1.4,p.y))*smoothstep(-12.,-6.,p.y);
     float mask=(1.-smoothstep(.7,1.,abs(x)))*smoothstep(0.,.4,lids.w);
     vec2 skinUV=lids.xy+vec2(p.x*.8,20.+p.y*.3);
     vec3 skin=texture2D(front,vec2(skinUV.x,1254.-skinUV.y)/1254.).rgb;
     float lash=(1.-smoothstep(.4,2.8,abs(p.y-edge)));
     base=mix(base,skin*(.86+.08*arch),lid*mask);
     base*=1.-mask*lash*.53;
    }
    gl_FragColor=vec4(mix(base,temple,smoothstep(0.,1.,side.z))*side.w*vec3(1.,.98,.944),1.);
   }`
 })
 maps.set(map,material)
 return material
}
let faces
export function makeHead(parent,id,back){
 const [cx,top,eye,nose,mouth,chin,r,h,size,jaw,tip,length]=cast[id]
 const [bx,bt,bb,bw]=rear[id],short=id===2||id===7,kid=id===5||id===6
 faces??=tex(pics.portraits)
 const [sx,sy,st,sb]=profile[id]
 const sideY=[[0,st],[143,sy],[230,sb],[320,Math.min(sb+130,418*(1+Math.floor(id/3))-14)]]
 const scale=size/230/1000
 // Distances measured in head space, pivot just below the ears.
 const head=new T.Group()
 parent.add(head)
 head.scale.setScalar(scale)
 head.position.z=.01
 const photo=[[0,top],[121,eye],[156,nose],[180,mouth],[230,chin]]
 const portraitY=y=>sample(photo,y)[0]
 const layers=new Map()
 const [lx,ly,rx,ry,span]=eyes[id]
 // Batch all patches sharing a map into one draw per side.
 function patch(n,m,point,material=faces){
  if(!layers.has(material))layers.set(material,{pos:[],uv:[],col:[],idx:[],lids:[]})
  const {pos,uv,col,idx,lids}=layers.get(material)
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const [x,y,z,u,v,c,blend,hair=false]=point(i/n,j/m)
   // Flow side hair behind the ears, outside the cheek projection.
   const px=hair?sx+52-z*.62:sx-z*(z>0?1.63:1.28)
   const py=sample(sideY,hair?Math.max(46,y):y)[0]
   const k=pos.length/3
   pos.push(x,169-y,z)
   uv.push(u/material.image.width,1-v/material.image.height)
   col.push(px/1254,1-py/1254,blend,c)
   lids.push(x<0?lx:rx,x<0?ly:ry,material===faces&&!hair&&Math.abs(x)>7?span:0,id+1)
   if(i&&j)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
  }
 }
 // Skull, cheekbone, mandible and underside of the jaw. Each row gives
 // height from crown, half breadth, front, ear plane and occipital depth.
 const fullness=short?0:kid?8:id===8?18:11
 const contours=[
  [0,1,0,0,0],[4,29,32,0,-34],[13,48,55,0,-57],[28,63,76,0,-77],
  [48,72,89,0,-92],[72,76,96,0,-99],[92,76,97,0,-101],
  [109,74,97,0,-100],[121,73,93,1,-98],[135,73,95,2,-93],
  [149,71,96,3,-86],[161,69,96,5,-75],[173,66,97,8,-63],
  [186,62*jaw,96,15,-42],[196,57*jaw,93,27,-21],
  [205,49*jaw,93,43,4],[214,39*jaw,94,57,29],
  [221,29*jaw,91,65,47],[227,17,85,70,60],[230,1,74,73,72]
 ]
 function ring(y){
  const [w,f,s,b]=sample(contours,y)
  const crown=ramp(0,40,y)*ramp(148,78,y)
  return [w+fullness*crown,f+fullness*crown*.6,s,b-fullness*crown]
 }
 patch(60,80,(u,v)=>{
  const y=230*v,[w,f,s]=ring(y),a=(u-.5)*PI,x=w*sin(a),d=cos(a)
  const cheek=bell(y-139,17),brow=bell(y-105,8),socket=bell(y-120,10)
  const dx=Math.abs(x)-32
  let z=mix(s,f,d*(1+.24*(1-d*d)))
  // Depth of the bridge, tip, alae and philtrum is independent of UVs.
  z+=d*(bell(dx,23)*(4.3*brow-7*socket+4*cheek)
    +bell(x,11)*ramp(102,145,y)*ramp(160,150,y)*tip*.72
    +bell(x,13)*bell(y-147,6)*2.5
    +bell(Math.abs(x)-13,6)*bell(y-153,5)*6
    +bell(x,23)*(4*bell(y-175,4)+4.2*bell(y-185,5)-2*bell(y-195,6)+2*bell(y-211,10)))
  const upper=ramp(115,60,y)
  const limit=mix(.90*r,h,upper)*(short?.91:1)
  const px=Math.min(Math.abs(x)*r/70,limit*(.95+.05*d))
  const light=(.81+.21*d)*(1-.18*ramp(213,231,y))*(1-.045*socket*bell(dx,22))
  const blend=ramp(.77,.39,d)
  return [x,y,z,cx+Math.sign(x)*px,portraitY(y),light,blend]
 })
 patch(32,80,(u,v)=>{
  let y=230*v,[w,,s,b]=ring(y),a=(u-.5)*PI
  let t=ramp(0,short?188:198,y)
  let width=sample([[0,.04],[.1,.56],[.23,.83],[.45,.94],[.71,.93],[1,.56]],t)[0]
  let blend=Math.max(ramp(.95,.5,cos(a)),ramp(159,192,y))
  return [w*sin(a),y,mix(s,b,cos(a)),bx-bw*width*sin(a),mix(bt,length?mix(bt,bb,.68):bb,t),.79+.13*cos(a),blend]
 },back.map)
 if(length){
  // A curved curtain of hair wraps the nape, leaving the face open.
  const wide=[0,113,0,108,121,0,106][id]
  const path=[[0,0,0,0],[.12,59,63,-70],[.26,80,62,-101],[.40,89,48,-113],[.66,wide-10,32,-113],[.88,wide,38,-116],[.96,wide-5,46,-107],[1,wide-20,24,-87]]
  for(const side of [-1,1]){
   function strand(t,v){
    let [w,front,backZ]=sample(path,v)
    const wave=(id===4?4:2.3)*sin(18*t+2*sin(9*v))*sin(PI*v)
    let y=v*length+(3*sin(19*t)+5*sin(7*t))*v**4
    let [x,z]=sample([[0,.49*w,front-58*ramp(0,.25,v)],[.12,.61*w,front-6*ramp(0,.1,v)],[.24,.76*w,front],[.37,.93*w,front-12*ramp(0,.12,v)],[.5,w,front*.22],[.63,.97*w,backZ*.52],[.78,.77*w,backZ*.87],[.9,.45*w,backZ*.98],[1,0,backZ]],t)
    return [side*(x+wave*sin(PI*t)),y,z+wave*cos(PI*t)]
   }
   patch(19,34,(u,v)=>{
    const [x,y,z]=strand(.5*u,v)
    const outer=sample([[0,8],[.16,82],[.3,h*.8],[.46,h*.93],[.8,h],[1,h*.88]],v)[0]
    return [x,y,z,cx+side*outer*(.75+.20*u),mix(top,Math.min(top+length*(chin-top)/230,418*(1+Math.floor(id/3))-18),v),.72+.22*sin(u*PI),ramp(.34,.94,u),true]
   })
   patch(20,34,(u,v)=>{
    const [x,y,z]=strand(.5+.5*u,v)
    const width=sample([[0,.12],[.15,.53],[.36,.68],[.66,.86],[.92,.98],[1,.73]],v)[0]
    return [x,y,z,bx-side*width*bw*(1-u),mix(bt,bb,v),.72+.21*sin(u*PI*.5),ramp(.82,.31,u),true]
   },back.map)
  }
 }
 if(!length)for(const side of [-1,1]){
  patch(24,20,(u,v)=>{
   const a=(u-.5)*2*PI,b=(v-.5)*PI,p=sin(a)*cos(b),q=sin(b)
   return [side*(71+10.5*cos(a)*cos(b)-4*p-2*q),143+27*q,17*p+6*q,
    cx,eye,.86+.05*cos(a),1]
  })
 }
 for(const [mat,{pos,uv,col,idx,lids}] of layers){
  const geo=new T.BufferGeometry()
  for(const [name,data,n] of [['position',pos,3],['uv',uv,2],['profileUV',col,4],['eyeData',lids,4]])geo.setAttribute(name,new T.Float32BufferAttribute(data,n))
  geo.setIndex(idx)
  head.add(new T.Mesh(geo,projection(mat)))
 }
 return 169*scale
}
