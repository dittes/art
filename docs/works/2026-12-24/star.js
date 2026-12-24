const el=id=>document.getElementById(id)
const canvas=el('sea'), c=canvas.getContext('2d')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const {sin,cos,PI}=Math
let w,h,R,X,Y,time=0,last=0,playing=!motion.matches,n=8
let angle=0,aim=null,previous=null
const cuts=[]
function dot(x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill()
}
function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'#ff630000')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function face(side){
  const a=PI/n,b=225*cos(a),d=225*sin(a)
  c.save()
  c.scale(1,side)
  c.beginPath();c.moveTo(0,0);c.lineTo(420,0);c.lineTo(b,d);c.closePath()
  const g=c.createLinearGradient(0,0,390,80)
  const bright=side===1
  g.addColorStop(0,'#fff5b0')
  g.addColorStop(.21,bright?'#ffb024':'#ff6114')
  g.addColorStop(.55,bright?'#ff4720':'#b71019')
  g.addColorStop(1,bright?'#c00817':'#57001a')
  c.fillStyle=g;c.fill();c.strokeStyle='#ffbf6166';c.lineWidth=1;c.stroke()
  c.clip()
  for(let i=1;i<34;i++){
    const t=i/34
    c.strokeStyle=i%4?'#ffe19f1c':'#60010940'
    c.beginPath();c.moveTo(t*420,0);c.lineTo(b,d);c.stroke()
  }
  for(let i=0;i<18;i++){
    const t=i/18
    dot(b+(407-b)*t,(d-7)*(1-t),1.9,'#ffcf70')
  }
  for(let j=1;j<=4;j++){
    const x=52+j*55,y=d*(.13+.42*sin(j*.7))
    c.beginPath()
    c.moveTo(x-25,y-9);c.quadraticCurveTo(x,y-16,x+25,y+9)
    c.quadraticCurveTo(x,y+15,x-25,y-9)
    c.fillStyle='#ffed9b';c.fill()
    for(let i=0;i<6;i++)dot(x-22+i*8,y*.36,1.8,'#fff9cf')
  }
  for(const [radius,fraction] of cuts){
    const t=fraction*a,x=radius*cos(t),y=radius*sin(t)
    dot(x,y,8,'#ffeb6244');dot(x,y,4.6,'#fffef2')
  }
  c.restore()
}
function draw(){
  c.fillStyle='#140607';c.fillRect(0,0,w,h)
  glow(X,Y,R*1.48,'#fc4001bc')
  for(let i=0;i<420;i++){
    const a=i*2.4+.014*time,r=R*(.5+(i%103)/65)
    const x=X+r*cos(a),y=Y+r*sin(a)
    dot(x,y,.5+(1+sin(i+time))*1.1,'#ffb34e88')
    if(i%11===0)glow(x,y,14,'#ff8b3099')
  }
  c.save()
  c.translate(X,Y);c.scale(R/420,R/420)
  angle=-PI/2+time*.065
  c.rotate(angle)
  for(let i=0;i<n;i++){
    c.rotate(2*PI/n)
    face(1);face(-1)
    for(let j=0;j<12;j++)dot(80+j*26,0,3+j*.13,'#fff6b8')
  }
  glow(0,0,138+9*sin(time*2),'#fff492ed')
  dot(0,0,26,'#fffbd6')
  c.restore()
  if(aim){
    c.strokeStyle='white';c.lineWidth=2;c.beginPath();c.arc(...aim,9,0,PI*2);c.stroke()
  }
  el('pause').textContent=playing?'Pause':'Play'
}
// Fold the point back into one triangular face. Project outside taps to the edge.
function pierce(x,y){
  const a=PI/n,t=Math.acos(Math.max(-1,Math.min(1,cos(n*(Math.atan2(y-Y,x-X)-angle)))))/n
  const edge=420/(cos(t)+(420-225*cos(a))*sin(t)/(225*sin(a)))
  const radius=Math.max(42,Math.min(edge-11,Math.hypot(x-X,y-Y)*420/R))
  if(previous&&Math.hypot(previous[0]-radius,(previous[1]-t)*radius)<10)return
  previous=[radius,t]
  cuts.push([radius,t/a])
  if(cuts.length>220)cuts.shift()
  draw()
}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);aim=previous=null; pierce(e.clientX,e.clientY)
}
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))pierce(e.clientX,e.clientY)}
el('pause').onclick=()=>{playing=!playing;draw()}
el('flip').onclick=()=>{n=n===12?6:n+2;draw()}
el('reset').onclick=()=>{cuts.length=0;aim=previous=null;n=8;time=0;draw()}
el('browse').onclick=()=>document.querySelector('dialog').showModal()
el('close').onclick=()=>document.querySelector('dialog').close()
motion.onchange=()=>{playing=!motion.matches;draw()}
window.onkeydown=e=>{
  if(document.querySelector('dialog').open)return
  const v={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
  if(v){
    e.preventDefault();canvas.focus()
    aim??=[X+R*.42,Y]
    aim=aim.map((p,i)=>Math.max(10,Math.min((i?h:w)-10,p+v[i]*R*.04)))
    draw()
  }
  if(e.code==='Space'&&!e.target.closest('button,a')){
    e.preventDefault();previous=null;pierce(...(aim||[X+R*.45,Y]))
  }
}
window.onresize=()=>{
  w=innerWidth;h=innerHeight;X=w/2;Y=h*.443;R=Math.min(w*.475,h*.399);aim=null
  const scale=Math.min(devicePixelRatio,2)
  canvas.width=w*scale;canvas.height=h*scale
  c.setTransform(scale,0,0,scale,0,0)
  draw()
}
function frame(now){
  if(playing){time+=Math.min(.06,(now-last)/1000);draw()}
  last=now;requestAnimationFrame(frame)
}
window.onresize()
requestAnimationFrame(frame)
