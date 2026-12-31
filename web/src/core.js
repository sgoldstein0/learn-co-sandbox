// Column-major, metres, +Y up, +Z forward. Model transforms are rigid unless noted.
const pi=Math.PI, tau=pi*2, {sin,cos,sqrt,min,max,abs,floor}=Math;
const add=(a,b)=>a.map((x,i)=>x+b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i]);
const scale=(a,k)=>a.map(x=>x*k), dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const unit=a=>scale(a,1/(Math.hypot(...a)||1)), mix=(a,b,t)=>add(scale(a,1-t),scale(b,t));
const clamp=(x,a,b)=>max(a,min(b,x)), up=[0,1,0], origin=[0,0,0];
const basis=(x,y,z,p)=>[...x,0,...y,0,...z,0,...p,1];
const move=(x=0,y=0,z=0)=>basis([1,0,0],up,[0,0,1],[x,y,z]), I=move();
const yaw=a=>basis([cos(a),0,-sin(a)],up,[sin(a),0,cos(a)],origin);
const pitch=a=>basis([1,0,0],[0,cos(a),sin(a)],[0,-sin(a),cos(a)],origin);
const roll=a=>basis([cos(a),sin(a),0],[-sin(a),cos(a),0],[0,0,1],origin);
function product(a,b){
 const out=new Array(16);
 for(let k=0;k<16;k+=4)for(let j=0;j<4;j++)
  out[k+j]=a[j]*b[k]+a[j+4]*b[k+1]+a[j+8]*b[k+2]+a[j+12]*b[k+3];
 return out;
}
const mat=(...ms)=>ms.reduce(product);
const point=(m,[x,y,z],w=1)=>[0,1,2].map(i=>m[i]*x+m[i+4]*y+m[i+8]*z+m[i+12]*w);
function view(p,at){
 const z=unit(sub(p,at)), x=unit(cross(up,z)), y=cross(z,x);
 return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,p),-dot(y,p),-dot(z,p),1];
}
function perspective(fov,aspect,n,f){
 const k=1/Math.tan(fov/2);
 return [k/aspect,0,0,0,0,k,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0];
}
const ortho=(r,n,f)=>[1/r,0,0,0,0,1/r,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1];
function along(a,b,length=1,ref=[1,0,0]){
 const y=sub(b,a),z=unit(cross(ref,y)),x=unit(cross(y,z));
 return basis(x,scale(y,1/length),z,a);
}
let seed=37519;
function rand(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296 }
const colors=new Map();
function rgb(c){
 if(!colors.has(c))colors.set(c,[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255));
 return colors.get(c);
}
class Mesh{
 constructor(){this.data=[]}
 tri(a,b,c,t,k=1){
  const n=unit(cross(sub(b,a),sub(c,a))),color=rgb(t);
  for(const p of [a,b,c])this.data.push(...p,...n,...color,k);
 }
 face(poly,t,k=1){for(let i=1;i<poly.length-1;i++)this.tri(poly[0],poly[i],poly[i+1],t,k)}
 // Convex, bevelled panels with all 26 faces. Normals oriented away from centre.
 box(p,d,t,b=0,k=1,m=I){
  if(b<0||b>Math.min(...d)*.5+.00001)throw Error("Invalid bevel "+b+" in "+d);
  const r=scale(d,.5),h=r.map(x=>max(0,x-b)),P=q=>point(m,add(q,p));
  const side=(q,n)=>{
   if(dot(cross(sub(q[1],q[0]),sub(q[2],q[0])),n)<0)q.reverse();
   this.face(q.map(P),t,k);
  };
  for(let i=0;i<3;i++)for(let s of [-1,1]){
   const j=(i+1)%3,l=(i+2)%3;
   function at(x,y,z){let q=[0,0,0];q[i]=x;q[j]=y;q[l]=z;return q}
   const a=r[i]*s,u=h[j],v=h[l];
   side([at(a,-u,-v),at(a,u,-v),at(a,u,v),at(a,-u,v)],at(s,0,0));
   if(b>0)for(let f of [-1,1])
    side([at(a,u*f,-v),at(a,u*f,v),at(s*h[i],r[j]*f,v),at(s*h[i],r[j]*f,-v)],at(s,f,0));
  }
  if(b>0)for(let x of [-1,1])for(let y of [-1,1])for(let z of [-1,1]){
   const n=[x,y,z];side([0,1,2].map(i=>n.map((s,j)=>s*(i==j?r[j]:h[j]))),n);
  }
 }
 tube(a,b,r,t,k=1,N=12,r2=r){
  const y=unit(sub(b,a)),x=unit(cross(y,abs(y[1])>.95?[1,0,0]:up)),z=cross(y,x);
  const ring=i=>add(scale(x,cos(tau*i/N)),scale(z,sin(tau*i/N)));
  for(let i=0;i<N;i++){
   const u=ring(i),v=ring(i+1),A=add(a,scale(u,r)),B=add(a,scale(v,r)),C=add(b,scale(u,r2)),D=add(b,scale(v,r2));
   this.face([A,B,D,C],t,k);this.tri(a,B,A,t,k);this.tri(b,C,D,t,k);
  }
 }
 upload(){
  this.count=this.data.length/10;
  if(!Number.isInteger(this.count/3)||!this.data.every(Number.isFinite))throw Error("Invalid mesh");
  this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);
  this.buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(this.data),gl.STATIC_DRAW);
  for(let i=0;i<4;i++){
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i==3?1:3,gl.FLOAT,false,40,i*12);
  }
  gl.bindVertexArray(null);this.data=null;return this;
 }
}
const canvas=document.querySelector("#scene"), gl=canvas.getContext("webgl2",{alpha:false,antialias:true,preserveDrawingBuffer:new URLSearchParams(location.search).has("check")});
if(!gl)throw Error("WebGL 2 unavailable. Use a browser with WebGL 2 enabled.");
function program(v,f){
 const p=gl.createProgram(),locations={};
 for(let [kind,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
  const shader=gl.createShader(kind);
  gl.shaderSource(shader,"#version 300 es\nprecision highp float;\n"+src);
  gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(p,shader);gl.deleteShader(shader);
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 const loc=name=>locations[name]??(locations[name]=gl.getUniformLocation(p,name));
 return {use:()=>gl.useProgram(p),m:(n,v)=>gl.uniformMatrix4fv(loc(n),false,v),v:(n,v)=>gl.uniform3fv(loc(n),v),f:(n,v)=>gl.uniform1f(loc(n),v),i:(n,v)=>gl.uniform1i(loc(n),v)};
}
