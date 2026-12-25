const el=id=>document.getElementById(id)
const canvas=el('sea'),c=canvas.getContext('2d')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const {sin,cos,PI}=Math
let w,h,u,X,Y,time=0,last=0,playing=!motion.matches,yarn=0
let x=.09,y=.32,tx=x,ty=y
const ink='#222240',cream='#fff6df',orange='#fa501d'
const wool=[['#d90a41','#ffb22f','#fff1bb'],['#18226a','#23b998','#cdff77'],['#7733ab','#ff74a3','#ffd8cf']]
function oval(x,y,a,b,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fill()
}
function shape(path,color){c.fillStyle=color;c.fill(new Path2D(path))}
function rand(i){const r=sin(i*70.8)*2375;return r-Math.floor(r)}
function hills(){
  const sky=c.createLinearGradient(0,0,0,h*.68)
  sky.addColorStop(0,'#426b94');sky.addColorStop(.55,'#ffb69e');sky.addColorStop(1,'#ffecb9')
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  const r=Math.min(w*.17,h*.139)
  oval(w*.32,h*.3,r,r,'#fff6ca')
  for(let j=0;j<3;j++){
    const color=['#ab8ba0','#656a92','#234769'][j]
    for(let i=0;i<130;i++){
      const a=i/128,b=h*(.51+j*.068+.06*sin(a*7+j*2)+.018*cos(a*14))
      const size=h*(.015+rand(i+78*j)*.065)*(1+j*.4)
      c.fillStyle=color;c.fillRect(a*w,b,w/128+1,h)
      c.save();c.translate(a*w,b+5);c.scale(size,size)
      shape('M0 -1L.11 -.5L.06 -.53L.18 -.18L.12 -.2L.21 .1H-.21L-.12 -.2L-.18 -.18L-.06 -.53L-.11 -.5Z',color)
      c.restore()
    }
  }
  c.fillStyle='#e6f4f3';c.beginPath();c.moveTo(0,h*.77)
  c.quadraticCurveTo(X*.32,Y-h*.038,X,Y-3)
  c.quadraticCurveTo(w,Y,w,h*.7);c.lineTo(w,h);c.lineTo(0,h);c.fill()
  oval(X-u*22,Y+3,u*100,u*10,'#98bed4')
}
function fox(){
  c.save();c.translate(X,Y);c.scale(u,u)
  c.save();c.translate(-27,-22);c.rotate(.06*sin(time*2))
  shape('M0 0Q-120 36 -168 -67Q-131 -43 -93 -51Q-37 -65 0 0',orange)
  shape('M-168 -67Q-131 -43 -109 -50L-121 -40L-96 -37L-115 -29L-95 -13Q-140 -20 -168 -67',cream)
  c.restore()
  shape('M-58 -5Q-94 -54 -14 -133L30 -122L33 -1Z',orange)
  shape('M0 -116Q-8 -62 24 -34L34 -4L37 -120Z',cream)
  shape('M-3 -51L4 -6Q24 -7 18 0H-11L-15 -51ZM29 -45L33 -6Q52 -6 48 0H23L20 -45Z',ink)
  oval(-37,-28,31,25,'#e94316')
  c.restore()
}
function scarf(){
  const colors=wool[yarn]
  const sx=X,sy=Y-117*u,dx=x*w-sx,dy=y*h-sy
  const length=Math.hypot(dx,dy)||1
  const width=15*u
  function strand(t){
    const wave=Math.min(length*.21,h*.108)*sin(PI*t)*sin(t*10-time*2.7)
    const bend=wave+sin(t*PI)*h*.07
    return [sx+t*dx-dy/length*bend,sy+t*dy+dx/length*bend]
  }
  let prev=strand(0)
  c.lineCap='round'
  for(let i=1;i<=180;i++){
    const t=i/180,next=strand(t)
    const idx=Math.floor(i/10)%6
    const color=colors[idx===1?2:idx===4?1:0]
    c.beginPath();c.moveTo(...prev);c.lineTo(...next)
    c.lineWidth=width*(1.9+.2*cos(t*10-time*2.7));c.strokeStyle=color;c.stroke()
    prev=next
  }
  for(let i=-4;i<=4;i++){
    const a=width*i/4
    c.strokeStyle=colors[0];c.lineWidth=width*.16;c.beginPath()
    c.moveTo(prev[0]-dy/length*a,prev[1]+dx/length*a)
    c.lineTo(prev[0]+2*width*dx/length-1.3*a*dy/length,prev[1]+2*width*dy/length+1.3*a*dx/length+sin(time*4+i)*width*.23);c.stroke()
  }
  c.save();c.translate(X,Y);c.scale(u,u)
  oval(7,-117,52,19,colors[0])
  shape('M-40 -119L-48 -215L-4 -182L24 -187L53 -223L53 -163L91 -143L22 -118Z',orange)
  shape('M-40 -200L-12 -177L-34 -164ZM34 -180L49 -207L47 -173Z',ink)
  shape('M-51 -152Q-23 -160 8 -136Q27 -154 87 -144L20 -115Z',cream)
  oval(86,-144,7,5,ink)
  oval(31,-158,5,1+5*Math.min(1,Math.abs(sin(time*.8+1))*14),ink)
  oval(32,-160,1.4,1.4,cream)
  c.restore()
}
function draw(){
  hills();fox();scarf()
  for(let i=0;i<w*h/1650;i++){
    const z=rand(i+44),a=(rand(i)*w-time*(22+z*38))%w
    oval((a+w)%w,(rand(i+58)*h+time*(10+z*26))%h,1+2*z,1+2*z,'#fffcf2bc')
  }
  el('pause').textContent=playing?'Pause':'Play'
}
function move(a,b){
  tx=Math.max(.04,Math.min(.96,a));ty=Math.max(.09,Math.min(.84,b))
  if(!playing){x=tx;y=ty;draw()}
}
function point(e){move(e.clientX/w,e.clientY/h)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);point(e)}
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))point(e)}
el('pause').onclick=()=>{playing=!playing;draw()}
el('flip').onclick=()=>{yarn=(yarn+1)%3;draw()}
el('reset').onclick=()=>{x=tx=.09;y=ty=.32;yarn=time=0;draw()}
el('browse').onclick=()=>document.querySelector('dialog').showModal()
el('close').onclick=()=>document.querySelector('dialog').close()
motion.onchange=()=>{playing=!motion.matches;draw()}
window.onkeydown=e=>{
  if(document.querySelector('dialog').open)return
  const v={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
  if(v){e.preventDefault();move(tx+v[0]*.05,ty+v[1]*.05)}
  if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();el('flip').click()}
}
window.onresize=()=>{
  w=innerWidth;h=innerHeight;X=w*.746;Y=h*.66;u=Math.min(w/440,h/740)
  const scale=Math.min(devicePixelRatio,2)
  canvas.width=w*scale;canvas.height=h*scale
  c.setTransform(scale,0,0,scale,0,0);draw()
}
function frame(now){
  const dt=Math.min(.06,(now-last)/1000)
  if(playing){time+=dt;x+=(tx-x)*dt*8;y+=(ty-y)*dt*8;draw()}
  last=now;requestAnimationFrame(frame)
}
window.onresize();requestAnimationFrame(frame)
