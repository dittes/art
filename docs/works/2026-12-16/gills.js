const el = id => document.getElementById(id)
const canvas = el('sea'), c = canvas.getContext('2d')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const {sin,cos,PI} = Math
let w,h,r,time=0,last=0,playing=!reduced.matches,target=null,boost=0
let trail=[]
function resize(){
  w=innerWidth; h=innerHeight; r=Math.min(w*.32,h*.245)
  const scale=Math.min(2,devicePixelRatio)
  canvas.width=w*scale; canvas.height=h*scale
  c.setTransform(scale,0,0,scale,0,0)
  trail=[]
  draw()
}
function glow(x,y,radius,color){
  const g=c.createRadialGradient(x,y,0,x,y,radius)
  g.addColorStop(0,color); g.addColorStop(1,'transparent')
  c.fillStyle=g; c.fillRect(x-radius,y-radius,radius*2,radius*2)
}
function position(t){
  return target || [w*(.5+.125*sin(t*.71+.5)),h*.395+r*.17*cos(t*1.6)]
}
function draw(){
  c.globalCompositeOperation='source-over'
  c.fillStyle='#07051c'; c.fillRect(0,0,w,h)
  const [x,y]=position(time)
  if(!trail.length || !playing) trail=Array.from({length:101},(_,i)=>position(time-i*.033))
  const width=r*(1+.09*sin(time*3)+boost*.24)
  c.globalCompositeOperation='lighter'
  glow(x,y,r*2.35,'#193d7c')
  glow(x,y+r,r*2,'#310e59')
  for(let i=1;i<470;i++){
    c.fillStyle=i%8?'#a699ff44':'#dfffffaf'
    c.beginPath()
    c.arc((i*137.58+12*sin(i+time*.4))%w,((i*331.77-time*6)%h+h)%h,.4+i%7*.12,0,2*PI)
    c.fill()
  }
  // Each strand samples the same path with its own drag and flutter.
  const ink=c.createLinearGradient(0,y,0,y+3*r)
  ink.addColorStop(0,'#2bf8cc66'); ink.addColorStop(.28,'#695cff88')
  ink.addColorStop(.65,'#fe63d46a'); ink.addColorStop(1,'#794afd00')
  c.strokeStyle=ink
  for(let i=0;i<96;i++){
    const a=i*2.4, length=1.55+1.65*(.5+.5*sin(i*7.31))
    c.lineWidth=(i%9===0?2.3:.76)*r/160
    c.beginPath()
    for(let j=0;j<=100;j++){
      const u=j/100, [px,py]=trail[j]
      const sway=sin(7*u-time*1.8+a*.013)+.38*cos(14*u-time*3+a)
      c.lineTo(px+width*(cos(a)*(.72-.36*u)+u*.54*sway+.036*sin(58*u+a+time*3)),py+r*(length*u+.08*sin(9*a+time)))
    }
    c.stroke()
  }
  c.save(); c.translate(x,y); c.scale(width,r*(1-.12*sin(time*3)))
  glow(0,-.34,1.1,'#0c635d')
  // Meridians and a scalloped hem, drawn through the transparent bell.
  for(let i=0;i<240;i++){
    const a=i*PI/120, frill=sin(15*a+time*2)
    c.beginPath()
    for(let j=0;j<=42;j++){
      const u=j/42, b=u*1.74
      c.lineTo(cos(a)*sin(b)*(1+.045*frill*u),-.85*cos(b)+.19*sin(a)*u+.065*frill*u**5-.09)
    }
    c.lineWidth=i%10===0?.009:.003
    c.strokeStyle=i%10===0?'#84ffd86b':'#1deab630'; c.stroke()
  }
  for(let i=0;i<76;i++){
    const u=i/75
    c.beginPath()
    for(let j=0;j<=360;j++){
      const a=j*PI/180, f=sin(15*a+2*time)
      c.lineTo(cos(a)*(1+.045*f)*(1-u*.2),.19*sin(a)+.065*f+u*(.12+.05*cos(21*a-time))-.04)
    }
    c.lineWidth=.004; c.strokeStyle=i%10?'#49e9ae18':'#cbffdf99'; c.stroke()
  }
  for(let i=0;i<9;i++){
    const a=i*2.4+time*.35
    glow(.53*cos(a),-.25+.15*sin(a),.16,'#ff815e')
  }
  c.restore()
}
function animate(now){
  if(playing && now-last>=30){
    time+=Math.min(.06,(now-last)/1000); last=now
    boost*=.91
    trail.unshift(position(time)); trail.length=101
    draw()
  }
  requestAnimationFrame(animate)
}
function play(on){
  playing=on; el('pause').textContent=on?'Pause':'Play'
  draw()
}
function steer(x,y){
  target=[Math.max(0,Math.min(w,x)),Math.max(0,Math.min(h,y))]
  trail[0]=target; draw()
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId); steer(e.clientX,e.clientY)}
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)) steer(e.clientX,e.clientY)}
const panel=document.querySelector('dialog')
onkeydown=e=>{
  if(panel.open || !e.key.startsWith('Arrow')) return
  e.preventDefault()
  const [x,y]=position(time)
  steer(x+24*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),y+24*((e.key==='ArrowDown')-(e.key==='ArrowUp')))
}
el('pause').onclick=()=>play(!playing)
el('flip').onclick=()=>{boost=playing?1:1-boost; draw()}
el('reset').onclick=()=>{target=null; trail=[]; boost=time=0; draw()}
el('browse').onclick=()=>panel.showModal()
el('close').onclick=()=>panel.close()
reduced.onchange=()=>play(!reduced.matches)
onresize=resize
resize(); play(playing); requestAnimationFrame(animate)
