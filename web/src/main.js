const el=id=>document.getElementById(id), keys=new Set(), buttons=["track","cab","free"];
const hud=el("hud"),overlay=el("aim"),ctx=overlay.getContext("2d");
const badge=el("badge").getContext("2d");
for(let i=0;i<1024;i++){
 const a=Number(DATA.mark[i]);
 if(a){badge.fillStyle=["","#253640","#ffb357","#fff8db"][a];badge.fillRect(i%32,floor(i/32),1,1)}
}
let time=0,paused=false,mode=0,spin=.599,elev=-.049,zoom=18.7,pan=0,tip=0,eye=[14,5,17],look=[0,4,0];
let shots=[],last=0,measure=0,frames=0,anchor=0,shotCount=0,hits=0;
const params=new URLSearchParams(location.search),test=params.has("check");
const sampleMode=Number(params.get("view")||0);
const dir=(a,p)=>[sin(a)*cos(p),sin(p),cos(a)*cos(p)];
function resize(){
 const q=min(1.5,devicePixelRatio,1920/innerWidth,1200/innerHeight);
 const [w,h]=test?(params.has("surface")?[800,600]:params.has("bench")?[1280,720]:[1440,900]):[max(2,floor(innerWidth*q)),max(2,floor(innerHeight*q))];
 if(canvas.width===w&&canvas.height===h&&overlay.width===w)return;
 canvas.width=w;canvas.height=h;overlay.width=w;overlay.height=h;
}
function select(i){
 mode=i;buttons.forEach((id,j)=>el(id).setAttribute("aria-pressed",i===j?"true":"false"));
 const d=unit(sub(look,eye));pan=Math.atan2(d[0],d[2]);tip=Math.asin(d[1]);
 el("guide").textContent=["Drag to orbit   ·   Wheel to zoom   ·   H hides controls","Drag to aim   ·   F fires a pulse   ·   H hides controls","WASD to fly   ·   Q / E down and up   ·   Drag to look"][i];
}
function pause(value){
 paused=value;el("pause").textContent=paused?"Resume":"Pause";el("state").textContent=paused?"Paused":"Running";
 document.querySelector(".live").style.background=paused?"#ffb357":"#91ebe4";
}
function reset(){
 spin=.599;elev=-.049;zoom=18.7;time=0;aim=tilt=0;shots=[];lastShot=-10;keys.clear();select(0);pause(false);
}
function shoot(){
 if(paused||time-lastShot<.42)return;
 lastShot=time;shotCount++;
 shots.push({p:muzzle.slice(),v:scale(beam,94),born:time,hit:-1});
}
function effects(dt){
 shots=shots.filter(q=>time-q.born<2.6&&(q.hit<0||time-q.hit<.69));
 for(let q of shots){
  if(q.hit<0){
   const steps=max(1,Math.ceil(dt*220));
   for(let j=0;j<steps;j++){
    q.v[1]-=9.81*dt/steps;q.p=add(q.p,scale(q.v,dt/steps));
    if(q.p[1]<=height(q.p[0],q.p[2])){q.hit=time;hits++;break}
   }
  }
  if(q.hit<0){
   for(let j=0;j<18;j++)glow.push(...sub(q.p,scale(q.v,j*.0023)),.13,.84,1,1-j/18,.46);
   glow.push(...q.p,.52,.93,1,1,1.86);
  }else{
   let age=time-q.hit;
   for(let j=0;j<18;j++)mist.push(...add(q.p,[cos(j)*age*5,age*(j%8)*.82,sin(j)*age*5]),.85,.62,.39,max(0,.5-age*.74),1.7+age*2);
   glow.push(...q.p,.57,.94,1,max(0,1-age*6),5);
  }
 }
}
function instruments(c,w,h){
 const scaleUI=min(w/1280,h/800),cx=w*.5;
 c.save();
 function shape(points,fill,stroke){
  c.beginPath();for(const [x,y] of points)c.lineTo(x*w,y*h);
  c.closePath();c.fillStyle=fill;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}
 }
 for(const side of [0,1]){
  c.save();if(side){c.translate(w,0);c.scale(-1,1)}
  shape([[0,0],[.202,0],[.134,.094],[.047,.57],[.139,.831],[0,.88]],"#111b24","#4d5357");
  shape([[.007,.091],[.148,.037],[.023,.549],[0,.502]],"#27333a");
  shape([[0,.50],[.023,.59],[.075,.784],[.031,.825],[0,.704]],"#42484b");
  shape([[0,.71],[.23,.783],[.377,.819],[.531,.847],[.531,1],[0,1]],"#121d25","#55585a");
  shape([[0,.687],[.209,.731],[.365,.784],[.372,.812],[.23,.793],[0,.745]],"#374145","#171e22");
  for(let j=0;j<6;j++){
   c.fillStyle="#111a21";c.fillRect(w*(.077+j*.017),h*(.734+j*.003),w*.01,h*.014);
  }
  c.restore();
 }
 shape([[0,0],[1,0],[.85,.085],[.66,.058],[.59,.105],[.41,.105],[.34,.058],[.15,.085]],"#111b24","#484e53");
 shape([[.318,1],[.36,.799],[.424,.765],[.576,.765],[.64,.799],[.682,1]],"#28363b","#101c24");
 shape([[.37,.950],[.396,.799],[.604,.799],[.63,.95]],"#0a1b21","#506468");
 c.translate(cx,h*.84);c.scale(scaleUI,scaleUI);
 c.fillStyle="#82ede8";c.font="bold 14px Consolas";c.textAlign="center";
 let hdg=((Math.round((time*2.7/38+aim)*180/pi)%360)+360)%360;
 c.fillText("TERN  /  01"+"     "+String(hdg).padStart(3,"0")+"°",0,0);
 c.fillStyle="#fff0cd";c.font="bold 20px Consolas";c.fillText("9.7 km/h",0,31);
 for(let s of [-1,1])for(let j=0;j<9;j++){
  c.fillStyle=(s==-1||j<8*clamp((time-lastShot)*2.4,0,1))?"#68c5c5":"#213a43";
  c.fillRect(s*(62+j*5)-1,30-j*2,3,11+j*2);
 }
 c.restore();
}
function cabHUD(){
 ctx.clearRect(0,0,canvas.width,canvas.height);
 if(mode!==1||hud.hidden)return;
 instruments(ctx,canvas.width,canvas.height);
 const x=canvas.width/2,y=canvas.height/2,r=canvas.height*.035;
 ctx.save();ctx.translate(x,y);ctx.strokeStyle="#a4fcf1";ctx.lineWidth=1.7;
 for(let i=0;i<4;i++){
  ctx.rotate(pi/2);ctx.beginPath();ctx.arc(0,0,r,.16,1.42);ctx.moveTo(r*.75,0);ctx.lineTo(r*1.32,0);ctx.stroke();
 }
 ctx.fillStyle="#cefffb";ctx.fillRect(-1.7,-1.7,3.4,3.4);
 ctx.font="bold 14px Consolas";ctx.textAlign="center";ctx.fillText(time-lastShot<.42?"CYCLING":"PULSE READY",0,r+35);
 ctx.restore();
}
function frame(dt){
 const w=canvas.width,h=canvas.height;
 if(!paused)time+=dt;
 queue.length=mist.length=glow.length=0;
 landscape();
 const dist=2.7*time,lead=walker(dist,true),a=lead.root.a;
 walker(dist-16.75,false);
 const eyeAt=add(lead.root.p,[0,4.17,0]);
 let fov=clamp(.715*max(1,1.58/(w/h)),.61,1.37);
 if(mode===0){
  look=eyeAt;
  eye=add(look,scale(dir(a+spin,elev),zoom));
  eye[1]=max(eye[1],height(eye[0],eye[2])+.52);
 }else if(mode===1){
  eye=point(lead.body,[0,1.17,2.17]);
  look=add(muzzle,scale(beam,75));fov=.98;
 }else{
  const f=dir(pan,tip),r=unit(cross(f,up)),key=k=>keys.has(k)?1:0;
  const input=add(add(scale(f,key("w")-key("s")),scale(r,key("d")-key("a"))),scale(up,key("e")-key("q")));
  eye=add(eye,scale(unit(input),dt*(keys.has("shift")?34:11)));
  for(let k of [0,2])eye[k]=clamp(eye[k],-191,191);
  eye[1]=clamp(eye[1],height(eye[0],eye[2])+.68,115);look=add(eye,f);
 }
 effects(paused?0:dt);
 const vp=mat(perspective(fov,w/h,.085,565),view(eye,look));
 paint(vp,eye,look,fov,lead.root.p);cabHUD();
}
function tick(now){
 const dt=last?min(.06,(now-last)*.001):0;last=now;
 if(!document.hidden){
  frame(dt);
  frames++;
  if(now-measure>850){
   if(measure)el("perf").textContent=Math.round(frames*1000/(now-measure))+" FPS";
   frames=0;measure=now;
  }
 }
 requestAnimationFrame(tick);
}
buttons.forEach((name,i)=>el(name).onclick=()=>select(i));
el("pause").onclick=()=>pause(!paused);el("fire").onclick=shoot;el("reset").onclick=reset;
addEventListener("keydown",e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key.toLowerCase();keys.add(k);
 if(k===" ")e.preventDefault();
 if(e.repeat)return;
 if(["1","2","3"].includes(k))select(Number(k)-1);
 if(k===" ")pause(!paused);
 if(k==="h")hud.hidden=!hud.hidden;
 if(k==="r")reset();
 if(k==="f")shoot();
});
addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
addEventListener("blur",()=>keys.clear());
document.addEventListener("visibilitychange",()=>{last=0;keys.clear()});
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);anchor=[e.clientX,e.clientY]};
canvas.onpointermove=e=>{
 if(!anchor||!canvas.hasPointerCapture(e.pointerId))return;
 let x=e.clientX-anchor[0],y=e.clientY-anchor[1];anchor=[e.clientX,e.clientY];
 if(mode===0){spin-=x*.007;elev=clamp(elev+y*.005,-.47,1.32)}
 if(mode===1){aim=clamp(aim-x*.005,-1.21,1.21);tilt=clamp(tilt+y*.004,-.48,.69)}
 if(mode===2){pan-=x*.005;tip=clamp(tip-y*.005,-1.39,1.39)}
};
canvas.onlostpointercapture=()=>anchor=0;
canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(e.deltaY*.001),10.8,63)};
canvas.addEventListener("webglcontextlost",()=>fail("Graphics context lost. Reload to reset the range."));
addEventListener("resize",()=>{resize();if(test)frame(0)});
resize();reset();frame(0);
if(test){
 const assert=(v,s)=>{if(!v)throw Error(s)};
 let maxDrift=0,legError=0;
 for(let i=0;i<7168;i++){
  const d=i*4.32/128,cur=pose(d),next=pose(d+4.32/128);
  cur.legs.forEach((leg,k)=>{
   const {phase,sole,knee,ankle,hip}=leg;
   for(let p of [hip,ankle])legError=max(legError,abs(Math.hypot(...sub(p,knee))-2.34));
   if(phase<.5){
    maxDrift=max(maxDrift,Math.hypot(...sub(sole,next.legs[k].sole)));
    assert(abs(sole[1]-height(sole[0],sole[2]))<1e-6,"contact");
   }
  });
 }
 assert(maxDrift<.00001 && legError<.0001,"gait "+maxDrift+" "+legError);
 el("pause").click();frame(.02);assert(time===0,"pause");
 el("pause").click();el("free").click();const prev=eye.slice();keys.add("w");frame(.05);
 assert(Math.hypot(...sub(eye,prev))>.4,"travel");
 el("cab").click();tilt=.29;frame(.02);el("fire").click();el("fire").click();
 assert(shotCount===1,"recoil interlock");
 for(let n=0;n<14;n++){time+=.05;effects(.05)}
 assert(hits===1,"ground impact");
 reset();time=Number(params.get("t")||.37);frame(0);
 select(sampleMode);if(sampleMode===1)tilt=.075;
 if(params.has("shot")){shoot();time+=.04}
 frame(.001);
 const px=new Uint8Array(4);gl.readPixels(floor(canvas.width/2),floor(canvas.height/2),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
 assert(gl.getError()===gl.NO_ERROR&&px[3]===255,"framebuffer");
 if(params.has("surface")){
  if(canvas.width!==800 || canvas.height!==600)throw Error("Expected 800 by 600");
  hud.hidden=true;
  const bytes=new Uint8Array(800*600*4);
  gl.readPixels(0,0,800,600,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
  let encoded="";
  for(let start=0;start<bytes.length;start+=8192)encoded+=String.fromCharCode(...bytes.subarray(start,start+8192));
  document.body.dataset.rgba=btoa(encoded);
 }
 const cost=[];
 if(params.has("bench")){
  for(let i=0;i<40;i++){
   const start=performance.now();
   frame(1/60);
   gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
   if(i>=8)cost.push(performance.now()-start);
  }
 }
 const ext=gl.getExtension("WEBGL_debug_renderer_info");
 document.body.dataset.result=JSON.stringify({cost,w:canvas.width,h:canvas.height,renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),triangles:queue.reduce((n,q)=>n+q[0].count/3,0),maxDrift,legError,hits,draws:queue.length,center:Array.from(px)});
 document.title="FOUNDRY PASS";
}else requestAnimationFrame(tick);
