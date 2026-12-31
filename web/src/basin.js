const steel="434c56",dark="222935",black="101924",rim="919ca1",sand="c69f77",white="dfddd0",gold="ed9238",red="c95133",ice="69ddfa";
const queue=[],mist=[],glow=[];
function draw(mesh,m=I,casts=true){queue.push([mesh,m,casts])}
const hAt=(i,j)=>DATA.height[j*41+i]*.01;
function height(x,z){
 // Same diagonal and interpolation as the terrain mesh, including the last cell.
 let u=clamp(x/12+20,0,40),v=clamp(z/12+20,0,40),i=min(39,floor(u)),j=min(39,floor(v));u-=i;v-=j;
 return u+v<=1?hAt(i,j)*(1-u-v)+hAt(i+1,j)*u+hAt(i,j+1)*v:
 hAt(i+1,j+1)*(u+v-1)+hAt(i+1,j)*(1-v)+hAt(i,j+1)*(1-u);
}
const terrain=new Mesh(),cliffs=new Mesh(),outpost=new Mesh(),wind=new Mesh(),towers=[],beacons=[];
for(let i=0;i<40;i++)for(let j=0;j<40;j++){
 const at=(x,z)=>[(x-20)*12,hAt(x,z),(z-20)*12];
 const a=at(i,j),b=at(i,j+1),c=at(i+1,j),d=at(i+1,j+1);
 terrain.tri(a,b,c,sand,3);terrain.tri(b,d,c,sand,3);
}
terrain.upload();
function rock(x,z,rad,high,shade){
 const y=height(x,z)-high*.25,ang=rand()*tau,n=6,offset=rand()*.42;
 const ring=([r,h])=>Array.from({length:n},(_,i)=>{
  let a=ang+i*tau/n,R=r*rad*(.91+rand()*.16);
  return [x+cos(a)*R+offset*h*rad,y+high*(h+rand()*.061),z+sin(a)*R*.83];
 });
 let low=ring([1,0]);
 for(let profile of [[.88,.73],[.62,1.05]]){
  const top=ring(profile);
  for(let k=0;k<n;k++){
   let j=(k+1)%n;
   cliffs.face([low[k],top[k],top[j],low[j]],shade,4);
  }
  low=top;
 }
 cliffs.face(low.reverse(),shade,4);
}
for(let i=0;i<112;i++){
 const a=i*2.4,r=124+rand()*90,x=cos(a)*r,z=sin(a)*r;
 rock(x,z,8+rand()*20,7+rand()*26,"965e45");
}
for(let i=0;i<1450;i++){
 const x=rand()*230-86,z=rand()*190-95,d=abs(Math.hypot(x-38,z)-38);
 const r=.08+Math.pow(rand(),4)*min(3.6,d*.11);
 if(d>4.5+r)rock(x,z,r,r*(.45+rand()*1.1),rand()>.48?"946852":"bb8761");
}
cliffs.upload();
function tower(x,z,h){
 const b=height(x,z),p=[x,b+h,z],t=outpost;
 t.tube([x,b-1,z],p,1.12,white,1,12,.39);
 for(let i=0;i<3;i++){
  let y=b+h*.23+i*.88;t.tube([x,y,z],[x,y+.44,z],1.-i*.02,red);
 }
 t.box([x,b+h,z-1],[2.1,1.84,4.18],white,.34);
 t.box([x,b+h+.88,z-1.94],[1.42,.38,1.8],red,.09);
 t.tube(p,add(p,[0,0,2.5]),1.05,steel,1,12,.53);
 towers.push([x,b+h,z+1.7]);beacons.push([x,b+h+1.2,z-1.96]);
}
for(const a of [[-66,-3,26],[-48,-29,21],[8,-71,24],[-26,-76,29],[58,-72,25],[92,52,21],[12,67,22]])tower(...a);
for(let n=0;n<3;n++){
 let m=roll(n*tau/3);
 wind.box([0,3,0],[1.12,5,.42],white,.16,1,m);
 wind.box([0,8.6,0],[.76,6.6,.29],white,.1,1,m);
 wind.box([0,12.4,0],[.66,1.02,.29],red,.08,1,m);
}
wind.upload();
function gantry(x,z,w){
 const b=height(x,z),t=outpost;
 for(const s of [-1,1]){
  t.box([x+w*s,b+8,z],[2,19,2.2],steel,.21);
  t.box([x+w*s,b+2,z],[3,6,3.4],sand,.22);
  for(let j=0;j<3;j++)t.box([x+w*s,b+6+j*2,z],[2.16,.47,2.34],gold,.11);
  t.tube([x+w*s,b+9,z],[x+w*.52*s,b+16,z],.5,red,1,6);
  beacons.push([x+w*s,b+18,z]);
 }
 t.box([x,b+16.5,z],[2*w+3,2.15,2.7],red,.27);
 t.box([x,b+16.5,z+1.4],[2*w-1,1.34,.15],dark);
 for(let j=-2;j<=2;j++)t.box([x+2*j,b+16.5,z+1.52],[1.5,.26,.16],gold,0,2);
}
gantry(38,-48,11);gantry(38,48,11);
function works(x,z){
 let t=outpost,b=height(x,z)-.45;
 for(let i=0;i<4;i++){
  let X=x+i*6.5,h=6+(i%2)*3;
  t.tube([X,b,z],[X,b+h,z],2.94,"b6ada2",1,16);
  t.tube([X,b+h,z],[X,b+h+.8,z],3,steel,1,16,.6);
  for(let j=0;j<2;j++)t.tube([X,b+h-2+j*.7,z],[X,b+h-1.73+j*.7,z],3,red,1,16);
  t.tube([X,b+h,z+2.86],[X,b,z+2.86],.16,dark);
 }
 t.box([x+8,b+2.73,z+7],[23,6.25,7.55],dark,.4);
 for(let j=0;j<12;j++)t.box([x-2+j*1.9,b+4,z+10.8],[1.35,.57,.15],"ffc688",0,2);
 t.box([x+7,b+5.84,z+7],[24,.52,8],red,.1);
 for(let i=0;i<4;i++){
  let X=x+25+(i%2)*5,Z=z+floor(i/2)*6;
  t.box([X,b+1.44,Z],[4.5,3.1,5.6],i%2?red:steel,.12);
  for(let j=0;j<6;j++)t.box([X-2+j*.8,b+1.44,Z+2.83],[.12,2.86,.15],dark);
 }
}
works(21,-15);works(-27,-72);works(72,68);
for(let i=0;i<48;i++){
 let a=tau*i/48,r=i%2?43.6:32.4,x=38-cos(a)*r,z=sin(a)*r,y=height(x,z);
 outpost.box([x,y+.37,z],[.25,.95,.25],dark,.04);
 outpost.box([x,y+.78,z],[.29,.16,.29],gold,0,2);
 if(i%6==3){
  outpost.tube([x,y,z],[x,y+6.3,z],.095,steel,1,7);
  outpost.box([x,y+6.35,z],[1.57,.18,.48],black);
  outpost.box([x,y+6.22,z],[1.39,.09,.45],ice,0,2);
  beacons.push([x,y+6.24,z]);
 }
}
outpost.upload();
function landscape(){
 draw(terrain,I,false);draw(cliffs);draw(outpost);
 for(let i=0;i<towers.length;i++)draw(wind,mat(move(...towers[i]),roll(.33*time+i*.71)));
 for(const p of beacons)glow.push(...p,1,.37,.08,.73,.89);
}
