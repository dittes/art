const el=id=>document.getElementById(id)
const canvas=el('sea'),c=canvas.getContext('2d')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const {sin,cos,PI,sqrt,hypot}=Math
let w,h,u,time=0,last=0,playing=!motion.matches,balls=[],selected=-1,serial=0
// Paint the thin film once per colour family. The path through it varies
// with viewing angle and with the swirls in the draining liquid.
function film(phase){
  const s=document.createElement('canvas'),size=640
  s.width=s.height=size
  const g=s.getContext('2d'),im=g.createImageData(size,size)
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=(i+.5)/320-1,y=(j+.5)/320-1,r=x*x+y*y
    if(r>=1)continue
    const z=sqrt(1-r),a=Math.atan2(y,x)
    const swirl=sin(5*a+8*z+phase)+.45*sin(11*a-5*z+phase)
    const path=phase+z*13+3*y+swirl*r*1.1
    const rim=(1-z)**3
    const gloss=Math.exp(-((x+.38)**2+(y+.55)**2)*13)
    const band=Math.exp(-((z-.35-.08*sin(4*a+phase))**2)*94)
    const bright=.24+.57*r+.23*band+.27*gloss
    const p=(j*size+i)*4
    for(let k=0;k<3;k++){
      const interference=.5+.5*cos(path+k*2.08+.18*k*sin(a*3))
      im.data[p+k]=15+18*k+bright*(206*interference+90*band)+rim*160+gloss*115
    }
    im.data[p+3]=98+145*r+90*gloss
  }
  g.putImageData(im,0,0)
  return s
}
const films=[0,1.8,3.8].map(film)
function add(x,y,r,vx=0,vy=0){
  if(balls.length>=68)balls.shift()
  balls.push({x,y,r,vx,vy,id:serial++})
}
function reset(){
  balls=[];time=serial=0;selected=-1
  add(w*.5,h*.43,u*.223)
  for(let i=0;i<24;i++){
    const a=i*2.4,d=u*(.32+.019*i)
    add(w*.5+d*cos(a)*Math.min(1.62,w/h+.4),h*.43+d*sin(a),u*(.038+.115*(1-i/24)**2))
  }
  settle(35);draw()
}
function settle(passes){
  for(let pass=0;pass<passes;pass++)balls.forEach((b,i)=>{
    for(let j=0;j<i;j++){
      const q=balls[j],dx=b.x-q.x,dy=b.y-q.y,d=hypot(dx,dy)||.01
      const overlap=b.r+q.r+2-d
      if(overlap<=0)continue
      const share=q.r*q.r/(b.r*b.r+q.r*q.r)
      const sx=dx/d*overlap,sy=dy/d*overlap
      b.x+=sx*share;b.y+=sy*share
      q.x-=sx*(1-share);q.y-=sy*(1-share)
    }
    b.x=Math.max(b.r,Math.min(w-b.r,b.x))
    b.y=Math.max(b.r,Math.min(h-b.r,b.y))
  })
}
function draw(){
  const bg=c.createRadialGradient(w/2,h*.45,0,w/2,h*.45,u*.8)
  bg.addColorStop(0,'#2c1750');bg.addColorStop(1,'#070519')
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  for(let i=0;i<185;i++){
    c.fillStyle='rgba(183,218,255,'+(.35+.25*sin(time+i))+')'
    c.fillRect((i*137.1)%w,(i*i*3.59+time*3)%h,1.6,1.6)
  }
  balls.forEach(({x,y,r,id},i)=>{
    c.save();c.translate(x,y)
    c.rotate(id*2.4+time*(.17+.08*sin(id)))
    c.drawImage(films[id%3],-r,-r,r*2,r*2)
    c.restore()
    c.save();c.translate(x,y)
    c.lineCap='round'
    for(const [a,b,size,color] of [[3.85,4.42,.065,'#fffaffdc'],[4.57,4.63,.045,'white'],[.6,1.34,.023,'#ffecf6bd']]){
      c.beginPath();c.arc(0,0,r*.82,a,b);c.strokeStyle=color;c.lineWidth=r*size;c.stroke()
    }
    if(i===selected){
      c.beginPath();c.arc(0,0,r+4,0,2*PI);c.strokeStyle='white';c.lineWidth=2;c.stroke()
    }
    c.restore()
  })
  el('pause').textContent=playing?'Pause':'Play'
  el('flip').disabled=balls.length<2
}
function split(i,a){
  const b=balls.splice(i,1)[0]
  if(b.r>13){
    const r=b.r/Math.SQRT2
    for(const k of [-1,1])add(b.x+k*r*cos(a),b.y+k*r*sin(a),r,cos(a)*k*u*.18,sin(a)*k*u*.18)
  }else if(!balls.length)add(w/2,h*.45,u*.15)
  selected=-1;settle(16);draw()
}
canvas.onpointerdown=e=>{
  const x=e.clientX,y=e.clientY
  const i=balls.findIndex(b=>hypot(x-b.x,y-b.y)<=b.r)
  if(i>=0)split(i,Math.atan2(y-balls[i].y,x-balls[i].x))
  else{selected=-1;add(x,y,u*.105);settle(16);draw()}
}
el('flip').onclick=()=>{
  const a=balls.pop(),b=balls.pop()
  add((a.x+b.x)/2,(a.y+b.y)/2,Math.min(u*.32,hypot(a.r,b.r)))
  selected=-1;settle(24);draw()
}
el('pause').onclick=()=>{playing=!playing;draw()}
el('reset').onclick=reset
el('browse').onclick=()=>document.querySelector('dialog').showModal()
el('close').onclick=()=>document.querySelector('dialog').close()
motion.onchange=()=>{playing=!motion.matches;draw()}
window.onkeydown=e=>{
  if(document.querySelector('dialog').open)return
  if(e.key.startsWith('Arrow')){
    e.preventDefault();canvas.focus()
    const step=['ArrowDown','ArrowRight'].includes(e.key)?1:-1
    selected=selected<0?0:(selected+step+balls.length)%balls.length
    draw()
  }
  if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();split(Math.max(0,selected),time)}
}
window.onresize=()=>{
  w=innerWidth;h=innerHeight;u=Math.min(w,h)
  const scale=Math.min(devicePixelRatio,2)
  canvas.width=w*scale;canvas.height=h*scale
  c.setTransform(scale,0,0,scale,0,0);reset()
}
function frame(now){
  const dt=Math.min(.05,(now-last)/1000)
  if(playing){
    time+=dt
    for(const b of balls){
      const a=b.id*2.4+time*.72
      b.vx+=(u*.06*cos(a)+(w*.5-b.x)*.09-b.vx)*dt*2
      b.vy+=(u*.06*sin(a)+(h*.44-b.y)*.09-b.vy)*dt*2
      b.x+=dt*b.vx;b.y+=dt*b.vy
    }
    settle(3);draw()
  }
  last=now;requestAnimationFrame(frame)
}
window.onresize();requestAnimationFrame(frame)
