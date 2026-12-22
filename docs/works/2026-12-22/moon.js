const el=id=>document.getElementById(id)
const pond=el('sea'), c=pond.getContext('2d')
const {sin,cos,PI}=Math, tau=2*PI
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let w,h,u,time=0,last=0,dir=1,playing=!motion.matches
let x=.5,y=.44,tx=x,ty=y
const cream='#fff8dc', ink='#071934', red='#ff471c', gold='#ffda50'
function oval(x,y,a,b,color,angle=0){
  c.beginPath()
  c.ellipse(x,y,a,b,angle,0,tau)
  c.fillStyle=color
  c.fill()
}
function fish(i,phase){
  const skin=i%7===2?ink:i%5===1?red:cream
  const mark=skin===red?cream:red
  // Follow a travelling bend along the spine, with a wider sweep at the tail.
  const bend=s=>s*s*22*sin(phase-4*s)+15*s*s
  const width=s=>3+18*Math.sqrt(Math.max(0,1-s))*Math.exp(-3*(s-.27)**2)
  for(const sign of [-1,1]){
    c.save()
    c.translate(-106,bend(1))
    c.rotate(-.43*cos(phase-4)+sign*.34)
    oval(-18,0,24,7,skin)
    c.restore()
    c.save()
    c.translate(-24,sign*14)
    c.rotate(-sign*(.76+.2*sin(phase)))
    oval(-14,0,21,9,skin)
    for(let k=-2;k<=2;k++)oval(-14,k*3,14,.45,'#41869477',-k*.09)
    c.restore()
  }
  c.save()
  c.beginPath()
  c.arc(0,0,width(0),-PI/2,PI/2)
  for(const sign of [1,-1])for(let j=0;j<=40;j++){
    const s=sign===1?j/40:1-j/40
    c.lineTo(-108*s,bend(s)+sign*width(s))
  }
  c.closePath()
  c.fillStyle=skin
  c.fill()
  c.clip()
  for(let k=0;k<8;k++){
    const s=k*.116
    oval(-108*s,bend(s)+13*sin(i*8+k*17),9+5*sin(k+i),14,k>1&&(i+k)%4===0?ink:mark,k)
  }
  for(let j=0;j<12;j++)for(let k=-3;k<=3;k++)
    oval(-28-j*6,7*k+j%2*3+bend(.26+j*.055),2,3,'#ffffff38')
  oval(-47,bend(.45),24,2,'#ffffff99',-.08)
  c.restore()
  for(const sign of [-1,1]){
    oval(-4,sign*14,4,3,gold)
    oval(-3,sign*14,2.7,2.5,ink)
  }
}
function draw(){
  const X=x*w,Y=y*h
  const water=c.createRadialGradient(X,Y,0,X,Y,u*.85)
  water.addColorStop(0,'#1adaca')
  water.addColorStop(.48,'#046da0')
  water.addColorStop(1,'#031b35')
  c.fillStyle=water
  c.fillRect(0,0,w,h)
  c.save()
  c.translate(X,Y)
  c.scale(u/800,u/800)
  for(let i=0;i<175;i++){
    const a=i*2.4+time*.09,r=68+i*4
    c.beginPath()
    c.arc(0,0,r+4*sin(time+i),a,a+.05+.65*(1+sin(i)))
    c.strokeStyle=i%8?'#97fff332':'#affff799'
    c.lineWidth=i%8?1:2
    c.stroke()
    oval(cos(a)*r,sin(a)*r,1+i%3,1+i%3,'#befff59a')
  }
  let i=0
  for(const [radius,count] of [[126,4],[223,7],[326,10],[458,14],[595,18],[744,22]]){
    for(let j=0;j<count;j++,i++){
      const a=j*tau/count+radius+time*73/radius
      const r=radius+18*sin(a*3+time*.55+i)
      c.save()
      c.rotate(a)
      c.translate(r,0)
      c.rotate(dir*PI/2+.11*sin(time*2+i))
      const size=.84+.14*sin(i*13)
      c.scale(size,size)
      c.shadowColor='#00204999'
      c.shadowOffsetY=u*.018
      c.shadowBlur=6
      fish(i,time*4+i)
      c.restore()
    }
  }
  c.shadowColor=gold
  c.shadowBlur=28
  oval(0,0,55,55,gold)
  c.shadowBlur=0
  oval(-15,-18,24,19,'#fff6b04d')
  c.restore()
  el('pause').textContent=playing?'Pause':'Play'
}
function frame(now){
  const dt=Math.min(.05,(now-last)/1000)
  last=now
  if(playing){
    time+=dir*dt
    x+=(tx-x)*dt*5
    y+=(ty-y)*dt*5
    draw()
  }
  requestAnimationFrame(frame)
}
function move(a,b){
  tx=Math.max(.08,Math.min(.92,a))
  ty=Math.max(.12,Math.min(.82,b))
  if(!playing){x=tx;y=ty;draw()}
}
function point(e){move(e.clientX/w,e.clientY/h)}
pond.onpointerdown=e=>{pond.setPointerCapture(e.pointerId);point(e)}
pond.onpointermove=e=>{if(pond.hasPointerCapture(e.pointerId))point(e)}
el('pause').onclick=()=>{playing=!playing;draw()}
el('flip').onclick=()=>{dir*=-1;draw()}
el('reset').onclick=()=>{time=0;dir=1;x=tx=.5;y=ty=.44;draw()}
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
  w=innerWidth;h=innerHeight;u=Math.min(w*1.25,h)
  const scale=Math.min(devicePixelRatio,2)
  pond.width=w*scale;pond.height=h*scale
  c.setTransform(scale,0,0,scale,0,0)
  draw()
}
window.onresize()
requestAnimationFrame(frame)
