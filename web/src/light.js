const sun=unit([-.46,.58,.68]),skyBody=unit([-.92,.261,-.347]);
const noiseGL=`
float hash(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
 q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fractal(vec2 p){return noise(p)*.56+noise(p*2.14)*.27+noise(p*4.7)*.12+noise(p*9.3)*.05;}
vec3 horizon(vec3 d,vec3 light){
 return mix(vec3(.84,.69,.54),vec3(1.,.85,.62),pow(max(dot(d,light),0.),4.));
}
`;
const sky=program(`
out vec2 p;
void main(){p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,.999999,1.);}
`,noiseGL+`
in vec2 p;out vec4 col;
uniform vec3 ahead,right,upper,light,moon;
uniform float clock;
void main(){
 vec3 d=normalize(ahead+right*p.x+upper*p.y);
 float h=max(0.,d.y),a=max(0.,dot(d,light));
 vec3 base=mix(horizon(d,light),vec3(.12,.29,.42),1.-exp(-6.5*h));
 float radius=length(d-moon);
 if(radius<.158){
  vec3 n=normalize(d-moon-moon*sqrt(max(0.,.025-radius*radius)));
  float bands=noise(vec2(dot(d,vec3(-9.,83.,12.)),3.2));
  vec3 disc=mix(vec3(.47,.46,.45),vec3(1.,.85,.65),max(0.,dot(n,light))*(.8+.2*bands));
  base=mix(base,disc,.73*(1.-smoothstep(.154,.158,radius)));
 }
 vec2 uv=d.xz/(h+.055)*vec2(1.3,2.8)+vec2(clock*.009,0.);
 float clouds=fractal(uv)*.8+.2*fractal(uv*4.);
 base=mix(base,mix(vec3(.53,.52,.52),vec3(1.,.93,.82),smoothstep(.37,.74,clouds)),.73*smoothstep(.47,.64,clouds)*smoothstep(.02,.25,h));
 base+=vec3(.98,.64,.32)*(.24*pow(a,9.)+.39*pow(a,130.)+.65*smoothstep(.99930,.99942,a));
 col=vec4(base,1.);
}
`);
const attributes=`
layout(location=0) in vec3 p;
uniform mat4 model,lightVP;
`;
const depthShader=program(attributes+`
void main(){gl_Position=lightVP*model*vec4(p,1.);}
`,`void main(){}`);
const surface=program(attributes+`
layout(location=1) in vec3 n;
layout(location=2) in vec3 ink;
layout(location=3) in float mode;
uniform mat4 vp;
out vec3 w,N,c;out vec4 shadow; flat out int kind;
void main(){
 vec4 q=model*vec4(p,1.);w=q.xyz;
 N=normalize(transpose(inverse(mat3(model)))*n);c=ink;kind=int(mode+.5);
 shadow=lightVP*q;gl_Position=vp*q;
}
`,noiseGL+`
uniform highp sampler2DShadow depthMap;
uniform vec3 eye,light,blast;
uniform float flare;
in vec3 w,N,c;in vec4 shadow;flat in int kind;
out vec4 pixel;
float visible(float ndl){
 vec3 q=.5*shadow.xyz+.5;
 float edge=max(abs(q.x-.5),abs(q.y-.5));
 if(edge>=.499||q.z>1.||q.z<0.)return 1.;
 q.z-=.00022+.00066*(1.-ndl);
 float sum=texture(depthMap,q)*2.;
 sum+=textureOffset(depthMap,q,ivec2(-1,-1))+textureOffset(depthMap,q,ivec2(1,-1))
     +textureOffset(depthMap,q,ivec2(-1,1))+textureOffset(depthMap,q,ivec2(1,1));
 return mix(sum/6.,1.,smoothstep(.43,.495,edge));
}
void main(){
 vec3 view=normalize(eye-w),n=normalize(N);
 float dist=length(w-eye),s=max(0.,dot(n,light));
 float lit=visible(s);
 vec3 color=c;
 if(kind==3){
  vec2 p=w.xz;
  float hills=smoothstep(2.,36.,w.y);
  float dry=fractal(p*.145);
  float fine=noise(p*4.)-.5;
  color=mix(vec3(.52,.335,.237),vec3(.85,.67,.49),dry);
  color=mix(color,vec3(.40,.28,.255),hills*.69);
  float lane=abs(length(p-vec2(38.,0.))-38.);
  float dust=1.-smoothstep(2.6,4.2,lane+fine*.6);
  color=mix(color,vec3(.73,.555,.408)+.055*dry,.68*dust);
  color*=1.-.15*(1.-smoothstep(.33,.57,abs(lane-1.08)))*dust;
  color*=1.+.13*fine+.085*(noise(p*21.)-.5);
  color*=mix(.89,1.,smoothstep(0.,1.2,abs(lane-4.8)));
 }else if(kind==4){
  color*=.77+.35*noise(w.xz*.32+w.y*.025)+.11*noise(vec2(w.y*4.,w.x*.06));
 }else if(kind==1){
  float patina=noise((w.xz+w.y*.53)*14.);
  color*=.93+.095*patina;
 }
 float hemi=clamp(n.y*.5+.5,0.,1.);
 vec3 amb=mix(vec3(.43,.325,.298),vec3(.55,.68,.865),hemi);
 vec3 shaded=color*(amb*.76+lit*s*vec3(.88,.744,.537));
 vec3 halfV=normalize(light+view);
 float fres=pow(1.-clamp(dot(n,view),0.,1.),4.);
 if(kind==1 || kind==5){
  shaded+=vec3(.99,.85,.69)*pow(max(0.,dot(n,halfV)),46.)*.49*lit;
  shaded+=vec3(.36,.49,.62)*fres*(.3+.37*hemi);
  if(kind==5)shaded+=vec3(.16,.56,.71)*(.3+.5*fres);
 }
 if(kind==2)shaded=c*1.5;
 vec3 delta=blast-w;
 shaded+=vec3(.5,.96,1.)*flare*max(.12,dot(n,normalize(delta)))*6./(1.+dot(delta,delta));
 float fog=1.-exp(-max(0.,dist-7.)*.0068);
 vec3 air=mix(vec3(.69,.612,.573),horizon(-view,light),smoothstep(65.,300.,dist));
 shaded=mix(shaded,air,fog);
 pixel=vec4(shaded,1.);
}
`);
const shadeSize=1536;
const tex=gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D,tex);
gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,shadeSize,shadeSize);
for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
const shadowBuffer=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,shadowBuffer);
gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);
gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!=gl.FRAMEBUFFER_COMPLETE)throw Error("No shadow depth buffer");
gl.bindFramebuffer(gl.FRAMEBUFFER,null);
const sprite=program(`
layout(location=0) in vec3 p;
layout(location=1) in vec4 color;
layout(location=2) in float size;
uniform mat4 vp;
uniform float pixels;
out vec4 tint;
void main(){
 gl_Position=vp*vec4(p,1.);
 gl_PointSize=clamp(size*pixels/max(.1,gl_Position.w),1.,245.);
 tint=color;
}
`,`
in vec4 tint;out vec4 pixel;
void main(){
 vec2 d=gl_PointCoord*2.-1.;
 float r=dot(d,d);
 pixel=vec4(tint.rgb,tint.a*pow(max(1.-r,0.),2.));
}
`);
const particles=gl.createVertexArray(),sparkBuffer=gl.createBuffer();
gl.bindVertexArray(particles);gl.bindBuffer(gl.ARRAY_BUFFER,sparkBuffer);
for(let i=0;i<3;i++){
 gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,[3,4,1][i],gl.FLOAT,false,32,[0,12,28][i]);
}
gl.bindVertexArray(null);
function paint(vp,eye,focus,fov,sunFocus){
 const w=canvas.width,h=canvas.height;
 const L=mat(ortho(32,1,210),view(add(sunFocus,scale(sun,104)),sunFocus));
 function pass(program,shadow){
  for(const [mesh,model,casts] of queue){
   if(shadow&&!casts)continue;
   program.m("model",model);gl.bindVertexArray(mesh.vao);gl.drawArrays(gl.TRIANGLES,0,mesh.count);
  }
 }
 gl.enable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,shadowBuffer);
 gl.viewport(0,0,shadeSize,shadeSize);gl.clear(gl.DEPTH_BUFFER_BIT);
 depthShader.use();depthShader.m("lightVP",L);pass(depthShader,true);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);
 gl.clear(gl.DEPTH_BUFFER_BIT);
 const d=unit(sub(focus,eye)),r=unit(cross(d,up)),k=Math.tan(fov*.5);
 gl.disable(gl.DEPTH_TEST);sky.use();sky.v("ahead",d);sky.v("right",scale(r,k*w/h));sky.v("upper",scale(cross(r,d),k));
 sky.v("light",sun);sky.v("moon",skyBody);sky.f("clock",time);
 gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.DEPTH_TEST);surface.use();surface.m("lightVP",L);surface.m("vp",vp);
 surface.v("eye",eye);surface.v("light",sun);surface.v("blast",muzzle);surface.f("flare",flash);
 surface.i("depthMap",0);gl.bindTexture(gl.TEXTURE_2D,tex);pass(surface,false);
 gl.enable(gl.BLEND);gl.depthMask(false);sprite.use();sprite.m("vp",vp);sprite.f("pixels",h/(2*k));
 gl.bindVertexArray(particles);gl.bindBuffer(gl.ARRAY_BUFFER,sparkBuffer);
 for(const list of [mist,glow]){
  if(!list.length)continue;
  gl.blendFunc(gl.SRC_ALPHA,list===mist?gl.ONE_MINUS_SRC_ALPHA:gl.ONE);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(list),gl.STREAM_DRAW);
  gl.drawArrays(gl.POINTS,0,list.length/8);
 }
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null);
}
