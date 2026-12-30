import {T,scene,cam,renderer} from './engine'
// Contact shadows, fluorescent halation and fine grain in the final camera pass.
const view=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.PlaneGeometry(2,2)
const raw=new T.WebGLRenderTarget(1,1,{samples:matchMedia('(pointer:coarse)').matches?0:4,depthTexture:new T.DepthTexture(1,1)})
const blur=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
const pixel=new T.Vector2()
const vertexShader='varying vec2 p;void main(){ p=uv;gl_Position=vec4(position.xy,0.,1.); }'
function pass(fragmentShader){
 let m=new T.ShaderMaterial({vertexShader,fragmentShader:'varying vec2 p; uniform sampler2D img,deep,blurred;uniform vec2 pixel;'+fragmentShader,
 uniforms:{pixel:{value:pixel},img:{value:raw.texture},deep:{value:raw.depthTexture},blurred:{value:blur.texture}}})
 return new T.Mesh(quad,m)
}
const bright=pass(`
void main(){
 vec3 total=vec3(0.);
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 vec3 c=texture2D(img,p+pixel*vec2(float(i),float(j))*2.).rgb;
 total+=c*smoothstep(.56,.98,dot(c,vec3(.3,.6,.1)));}
 gl_FragColor=vec4(total/9.,1.);
}`)
bright.material.uniforms.blurred.value=null
const lens=pass(`
float depth(vec2 st){return 1.95/(78.-texture2D(deep,st).x*77.975);}
float grain(vec2 st){return fract(52.982*fract(dot(st,vec2(.06711,.005837))));}
void main(){
 vec3 c=texture2D(img,p).rgb;
 float d=depth(p);
 float noise=grain(gl_FragCoord.xy);
 vec2 R=vec2(cos(noise*6.28),sin(noise*6.28));
 float occ=0.; vec3 bloom=vec3(0.);
 for(int j=0;j<14;j++){
  float r=(float(j)+.75)/14.;
  R=mat2(-.737,.676,-.676,-.737)*R;
  vec2 axis=R*vec2(pixel.x/pixel.y,1.);
  vec2 uv=axis*(.001+min(.11,.255/d)*r*r);
  float z=d-depth(p+uv);
  float z2=d-depth(p-uv);
  float bias=.002+.009*r;
  occ+=smoothstep(bias,bias+.026,z)*smoothstep(.49,.05,z)*smoothstep(-.009,.028,z+z2);
  bloom+=texture2D(blurred,p+axis*(.003+.061*r*r)).rgb;
 }
 float vig=dot(p-.5,p-.5);
 c*=1.-.059*occ;
 c=pow(max(c,vec3(0.)),vec3(1.12));
 c=c*vec3(1.02,.99,.953)+vec3(.004,.009,.024);
 c+=bloom*vec3(.026,.024,.023);
 c*=1.03-.59*vig;
 c+=(noise-.5)*.028;
 gl_FragColor=vec4(c,1.);
}`)
export function render(){
 const {width,height}=renderer.domElement
 if(width!==raw.width||height!==raw.height){raw.setSize(width,height);blur.setSize(width>>2,height>>2);pixel.set(1/width,1/height)}
 renderer.setRenderTarget(raw);renderer.render(scene,cam)
 renderer.setRenderTarget(blur);renderer.render(bright,view)
 renderer.setRenderTarget(null);renderer.render(lens,view)
}
