const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d');
const pause = document.querySelector('#pause'), full = document.querySelector('#full');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const forms = ['Trefoil', 'Binary star', 'Halo'];
const tau = 2 * Math.PI, rings = 168, sides = 26;
let w, h, t = 0, last = 0, yaw = -.3, tilt = -.39, drag, charge = 0;
let paused = reduced.matches, form = 0, mixture = [1,0,0], waves = [], centers = [];
function resize(){
  w = canvas.clientWidth; h = canvas.clientHeight;
  const d = Math.min(devicePixelRatio, 1.65);
  canvas.width = Math.round(w*d); canvas.height = Math.round(h*d);
  ctx.setTransform(d,0,0,d,0,0); draw();
}
function spine(u){
  const c = Math.cos, s = Math.sin, [a,b,k] = mixture;
  const r = a*(1+.43*c(3*u)) + b*(1+.66*c(2*u)) + k*(1+.09*c(5*u));
  return [r*(a*c(2*u)+(1-a)*c(u)), r*(a*s(2*u)+(1-a)*s(u)),
    a*.68*s(3*u)+b*.68*s(2*u)+k*.29*s(3*u+t*.35)];
}
function draw(){
  const cx = w*.5, cy = h*(w<600?.44:.47);
  const scale = Math.min(w*.285,h*.219);
  const bg = ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(w,h)*.69);
  bg.addColorStop(0,'#251824'); bg.addColorStop(.59,'#11101a'); bg.addColorStop(1,'#080910');
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  for(let i=1;i<145;i++){
    ctx.fillStyle='rgba(250,220,199,'+(.10+.13*(1+Math.sin(i+t*.4)))+')';
    ctx.fillRect(((i*.618034)%1)*w,((i*i*.414214)%1)*h,i%7===0?1.6:1,1);
  }
  const angle=yaw+.22*Math.sin(t*.22), ca=Math.cos(angle),sa=Math.sin(angle);
  const cb=Math.cos(tilt),sb=Math.sin(tilt);
  function project(x,y,z){
    const X=x*ca+z*sa, Z=z*ca-x*sa, Y=y*cb-Z*sb, depth=y*sb+Z*cb;
    const k=scale/(1-depth*.12);
    return [cx+X*k,cy+Y*k,depth];
  }
  const loops=[]; centers=[];
  for(let i=0;i<rings;i++){
    const u=i*tau/rings, [x,y,z]=spine(u), next=spine(u+.001);
    let dx=next[0]-x,dy=next[1]-y,dz=next[2]-z;
    const length=Math.hypot(dx,dy,dz)||1; dx/=length;dy/=length;dz/=length;
    const xy=Math.hypot(dx,dy)||1, nx=-dy/xy, ny=dx/xy;
    let pulse=0;
    for(const wave of waves){
      const dist=Math.acos(Math.max(-1,Math.min(1,Math.cos(u-wave.u))));
      pulse+=wave.power*Math.exp(-32*(dist-wave.age*1.65)**2-wave.age*.75);
    }
    const radius=.20+.033*Math.sin(5*u-t*1.6)+.14*pulse+.075*charge*(1+Math.cos(u-(drag?.u||0)));
    const points=[],center=project(x,y,z); centers.push(center);
    for(let j=0;j<=sides;j++){
      const v=j*tau/sides+.34*Math.sin(3*u-t*.6), n=radius*Math.cos(v), b=radius*Math.sin(v);
      points.push(project(x+n*nx-b*dz*ny,y+n*ny+b*dz*nx,z+b*xy));
    }
    loops.push({points,z:center[2],u,pulse});
  }
  loops.sort((a,b)=>a.z-b.z);
  ctx.lineJoin='round';
  for(const {points,z,u,pulse} of loops){
    const f=(Math.cos(u-t*.23)+1)/2, light=Math.min(90,47+12*z+10*Math.sin(3*u+t*.45)+24*pulse+8*charge);
    ctx.beginPath();points.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();ctx.fillStyle='rgba(19,13,26,.36)';ctx.fill();
    ctx.strokeStyle='hsl('+(f>.48?12+32*f:262+70*f)+' 94% '+light+'%)';
    ctx.lineWidth=Math.max(.85,scale*.006);ctx.stroke();
    ctx.beginPath(); for(let j=4;j<=10;j++){const [x,y]=points[j];if(j===4)ctx.moveTo(x,y);else ctx.lineTo(x,y);}
    ctx.strokeStyle='rgba(255,230,193,'+Math.min(.94,.38+.17*z+.3*pulse)+')';ctx.stroke();
  }
}
function frame(now){
  const dt=Math.min(.05,(now-last)/1000); last=now;
  if(!paused){
    t+=dt;
    charge=Math.max(0,Math.min(1,charge+(drag?dt*1.45:-dt*3)));
    waves.forEach(v=>v.age+=dt); waves=waves.filter(v=>v.age<2.6);
    mixture=mixture.map((v,i)=>v+((i===form?1:0)-v)*Math.min(1,dt*4));
    draw();
  }
  requestAnimationFrame(frame);
}
function strike(u){
  waves=waves.slice(-6);waves.push({u,age:0,power:1+charge*1.6});
  if(paused){waves=waves.slice(-1);draw();}
}
canvas.onpointerdown=e=>{
  if(drag)return;
  let index=0, best=Infinity;
  centers.forEach(([x,y],i)=>{const d=(x-e.clientX)**2+(y-e.clientY)**2;if(d<best){best=d;index=i;}});
  canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,u:index*tau/rings};
};
canvas.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return;
  yaw+=(e.clientX-drag.x)*.009;tilt+=(e.clientY-drag.y)*.009;
  drag.x=e.clientX;drag.y=e.clientY;if(paused)draw();
};
canvas.onpointerup=e=>{if(e.pointerId===drag?.id){strike(drag.u);drag=null;}};
canvas.onlostpointercapture=()=>{drag=null;};
canvas.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))return;
  e.preventDefault();if(e.key===' ')strike(t%tau);
  else if(e.key==='ArrowRight'||e.key==='ArrowLeft')yaw+=e.key==='ArrowRight'?.16:-.16;
  else tilt+=e.key==='ArrowDown'?.16:-.16;
  draw();
};
document.querySelector('#shape').onclick=()=>{
  form=(form+1)%forms.length;document.querySelector('output').value=forms[form];
  if(paused){mixture=mixture.map((_,i)=>Number(i===form));draw();}
};
function syncPause(){pause.textContent=paused?'Play':'Pause';}
pause.onclick=()=>{paused=!paused;syncPause();};
reduced.onchange=()=>{paused=reduced.matches;syncPause();};
full.hidden=!document.fullscreenEnabled;
full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{full.hidden=true;}};
document.onfullscreenchange=()=>{full.textContent=document.fullscreenElement?'Exit fullscreen':'Fullscreen';};
window.addEventListener('resize',resize);resize();syncPause();requestAnimationFrame(frame);
