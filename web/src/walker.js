// Tern / heavy survey frame. All attachments use the same rigid transforms as their hardpoints.
const make=fn=>{const m=new Mesh();fn(m);return m.upload()};
const armor=[black,steel,"c6bda5",gold,ice,"ff5139"];
const [pelvis,cabin,carriage]=[0,1,2].map(bone=>make(m=>{
 for(let [parent,id,x,y,z,w,h,d,b] of DATA.parts)if(parent===bone)
  m.box(scale([x,y,z],.01),scale([w,h,d],.01),armor[id],b*.01,id>=4?2:1);
 if(bone==0){
  m.tube([0,.27,0],[0,.78,0],1.08,dark,1,18);
  for(let y of [.44,.57,.68])m.tube([0,y,0],[0,y+.06,0],1.12,rim,1,18);
  for(const side of [-1,1]){
   m.tube([side*1.2,0,0],[side*1.85,0,0],.61,black);
   m.box([side*1.35,-.21,.83],[.76,.43,.4],gold,.09);
  }
 }else if(bone==1){
  for(let s of [-1,1]){
   m.box([s*.78,.71,1.979],[.28,.10,.074],ice,.015,2);
   m.box([s*.59,1.12,1.9],[.067,.35,.118],black,.015);
   m.box([1.27*s,.22,1.358],[.37,.45,.21],rim,.038);
   for(let i=0;i<6;i++){
    m.box([s*(.32+i*.16),.44,1.976],[.09,.19,.06],black);
    m.box([s*2.433,1.28,-1.17+i*.172],[.06,.39,.091],dark);
    m.box([s*.96,.46+i*.134,-2.325],[.58,.038,.045],rim);
   }
   m.box([s*1.68,.41,.49],[.31,.59,.11],black,.036);
   m.box([s*1.71,.46,.559],[.21,.34,.046],red,.01);
   m.tube([s*2.15,.48,-.22],[s*2.83,.48,-.22],.59,dark);
   m.tube([s*2.42,.48,-.22],[s*2.6,.48,-.22],.62,rim);
   m.tube([s*1.33,1.54,-1.13],[s*1.52,s==1?3.27:2.73,-1.25],.037,steel,1,7,.016);
   m.box([s*1.33,1.72,-1.13],[.18,.37,.19],dark,.03);
   m.box([s*2.14,1.67,-.82],[.18,.11,.28],red,0,2);
  }
  for(let s of [-1,1]){
   m.box([s*2.28,.46,.586],[.20,.50,.12],steel,.04);
   for(let i=0;i<3;i++)m.box([s*2.28,.3+i*.15,.65],[.11,.044,.03],rim);
   m.box([s*2.47,1.31,-.63],[.025,.28,.043],white);
   m.box([s*2.47,1.31,-.46],[.025,.28,.043],white);
  }
  m.box([0,1.54,1.84],[1.73,.19,.18],gold,.04);
  m.tube([0,1.97,-.72],[0,2.12,-.72],.45,black);
  m.box([0,2.22,-.74],[1.04,.34,.63],steel,.07);
  m.box([0,2.22,-.417],[.68,.105,.05],ice,0,2);
  // Counterweight with a sealed seven-cell instrument cluster.
  m.box([-3,.56,-.06],[1.28,1.52,2.15],steel,.16);
  m.box([-3,.74,-.03],[1.38,1.37,1.8],gold,.16);
  m.box([-3,.58,1.06],[1.26,1.23,.24],black,.1);
  for(let j=0;j<7;j++){
   let x=-3+(j==6?0:cos(j*pi/3)*.392),y=.58+(j==6?0:sin(j*pi/3)*.392);
   m.tube([x,y,1.13],[x,y,1.236],.187,rim,1,8);
   m.tube([x,y,1.23],[x,y,1.24],.133,black,1,10);
   m.tube([x,y,1.24],[x,y,1.25],.056,j==6?ice:red,2,8);
  }
  m.box([2.91,.43,-.35],[1.14,1.33,1.65],steel,.17);
  m.box([2.91,.92,-.42],[1.32,.56,1.52],gold,.12);
  for(let j=0;j<4;j++)m.box([3.583,.97,-.86+.21*j],[.05,.24,.124],dark);
 }else{
  m.tube([0,0,1],[0,0,3.77],.335,dark,1,16);
  for(let j=0;j<6;j++)m.tube([0,0,1.5+j*.205],[0,0,1.62+j*.205],.388,rim);
  m.tube([0,0,2.74],[0,0,3.12],.353,white);
  m.tube([0,0,3.28],[0,0,4.09],.45,black);
  m.tube([0,0,3.47],[0,0,3.69],.473,gold);
  m.tube([0,0,4.09],[0,0,4.17],.36,rim);
  m.tube([0,0,4.17],[0,0,4.18],.308,black);
  m.tube([0,0,4.18],[0,0,4.19],.153,ice,2);
  for(let s of [-1,1]){
   m.tube([s*.43,-.31,1],[s*.43,-.31,2.56],.09,steel);
   m.box([s*.48,.41,1.68],[.195,.29,1.73],steel,.034);
  }
 }
}));
const shoe=make(m=>{
 m.box([0,.178,.12],[1.52,.355,2.25],black,.107);
 m.box([0,.39,-.1],[1.31,.45,1.61],steel,.09);
 m.box([0,.4,.75],[1.515,.36,1.095],armor[2],.1);
 m.box([0,.53,1],[1.42,.13,.22],gold,.04);
 m.tube([-.76,.64,0],[.76,.64,0],.365,dark);
 for(let s of [-1,1]){
  m.tube([s*.75,.64,0],[s*.82,.64,0],.247,rim);
  for(let j=0;j<6;j++)m.box([.73*s,.16,-.75+j*.34],[.148,.23,.15],steel);
 }
});
const upperLeg=make(m=>{
 m.box([0,1.14,0],[1.034,2.05,1.11],steel,.173);
 m.box([0,1.49,.236],[1.23,1.54,1.24],armor[2],.174);
 m.box([0,1.06,.24],[1.27,.285,1.28],gold,.068);
 for(let j=0;j<3;j++)m.box([0,1.446+j*.103,.872],[.64,.06,.05],dark);
 for(let s of [-1,1]){
  m.tube([s*.392,.04,-.665],[s*.392,1.76,-.665],.123,rim);
  m.tube([s*.392,1.12,-.665],[s*.392,2.1,-.665],.16,black);
 }
});
const shin=make(m=>{
 m.box([0,1.08,0],[.86,2.15,.927],dark,.13);
 m.box([0,1.13,.41],[1.06,1.76,.59],armor[2],.13);
 m.box([0,1.6,.46],[1.099,.26,.645],gold,.062);
 m.box([0,2.1,.34],[1.22,.945,.962],steel,.156);
 m.box([0,2.1,.813],[.95,.485,.191],gold,.072);
 for(let s of [-1,1]){
  m.tube([s*.53,.35,-.26],[s*.53,1.96,-.26],.10,rim);
  m.tube([s*.53,.52,-.26],[s*.53,1.18,-.26],.146,black);
  m.tube([0,2.34,0],[s*.788,2.34,0],.54,dark);
  m.tube([s*.775,2.34,0],[s*.84,2.34,0],.365,rim);
  m.tube([s*.84,2.34,0],[s*.87,2.34,0],.219,steel);
  m.box([s*.42,.68,.692],[.09,.487,.062],dark);
 }
});
const rod=make(m=>m.tube([0,0,0],[0,1,0],.089,rim,1,8));
function gait(cycle){
 const t=(cycle-floor(cycle))*64,i=floor(t);
 return scale(mix(DATA.step[i],DATA.step[(i+1)%64],t-i),.001);
}
function lane(distance,r=38){
 const a=distance/r,x=38-r*cos(a),z=r*sin(a);
 return {p:[x,height(x,z),z],a};
}
function pose(distance,radius=38){
 const root=lane(distance,radius),cycle=distance/4.32;
 const [, ,bounce,sway]=gait(cycle);
 const base=mat(move(...root.p),yaw(root.a),move(sway,4.78+bounce,0));
 const legs=[];
 for(let s of [-1,1]){
  const f=cycle+(s==1?.5:0),[reach,lift]=gait(f);
  // Hold the exact position between the two Entail contact keys.
  const lock=DATA.step[0][0]*.001-(f-floor(f))*4.32;
  const place=lane(distance+(f-floor(f)<.5?lock:reach),radius);
  const sole=point(mat(move(...place.p),yaw(place.a)),[1.19*s,0,0]);
  sole[1]=height(sole[0],sole[2])+lift;
  const foot=mat(move(...sole),yaw(place.a+.072*s));
  const hip=point(base,[s*1.19,0,0]),ankle=point(foot,[0,.64,0]),axis=sub(hip,ankle);
  const side=[cos(root.a),0,-sin(root.a)],k=unit(cross(side,axis));
  const knee=add(mix(ankle,hip,.5),scale(k,sqrt(max(0,2.34**2-dot(axis,axis)*.25))));
  legs.push({sole,foot,ankle,knee,hip,side,phase:f-floor(f)});
 }
 return {base,legs,root,cycle};
}
let muzzle=[0,0,0],beam=[0,0,1],flash=0,lastShot=-10,aim=0,tilt=0;
function walker(dist,lead){
 const state=pose(dist),{base,legs,cycle}=state;
 const body=mat(base,move(0,.67,0),yaw(.098*sin(cycle*pi*2)+(lead?aim:.34)),roll(.019*sin(cycle*tau)));
 const recoil=lead?.51*Math.exp(-max(0,time-lastShot)*10):0;
 const gun=mat(body,move(2.98,.35,-.06),pitch(lead?tilt:.082),move(0,0,-recoil));
 draw(pelvis,base);draw(cabin,body);draw(carriage,gun);
 for(const {sole,foot,ankle,knee,hip,side,phase} of legs){
  draw(shoe,foot);
  draw(shin,along(ankle,knee,2.34,side));
  draw(upperLeg,along(knee,hip,2.34,side));
  draw(rod,along(point(foot,[0,.41,-.82]),mix(knee,ankle,.27),1,side));
  if(phase<.46)for(let i=0;i<13;i++){
   let q=phase*2.17,d=(.72+q*1.24),p=point(foot,[cos(i*2.4)*d,.22+q*(.27+(i%3)*.21),sin(i*2.4)*d-q]);
   mist.push(...p,.88,.692,.49,(1-q)*.235,1.18+q*2.41);
  }
 }
 for(let s of [-1,1])glow.push(...point(body,[s*.79,1.16,1.916]),.22,.71,1,.46,.97);
 if(lead){
  muzzle=point(gun,[0,0,4.23]);beam=unit(point(gun,[0,0,1],0));
  flash=max(0,1-(time-lastShot)*4);
  if(flash>0)glow.push(...muzzle,.5,.92,1,1,flash*4.5,...muzzle,.89,1,1,1,flash*1.57);
 }
 return {...state,body};
}
