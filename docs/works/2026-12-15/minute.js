const get = id => document.getElementById(id)
const canvas = get('sea'), c = canvas.getContext('2d')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const tau = Math.PI * 2
let x = .19, y = -.07, angle = 0, direction = 1, playing = !reduced.matches
let w, h, r, cx, cy, last = 0

// Each tooth curves like a minute hand seen through thick glass.
function dial(teeth, phase, bend) {
  const shape = new Path2D()
  const step = tau / teeth
  for (let i=0; i<teeth; i++) {
    for (let j=0; j<=80; j++) {
      const t = j<=40 ? j/40 : (80-j)/40
      const a = step*(i+(j>40 ? .43 : 0)) + phase + bend*Math.sin(t*4.2)
      const radius = r*(.13+.87*t)
      const u = radius*Math.cos(a), v = radius*Math.sin(a)
      if (!j) shape.moveTo(u,v)
      else shape.lineTo(u,v)
    }
    shape.closePath()
  }
  c.fillStyle='#191916'
  c.fill(shape)
  for(const size of [.134,.85,.98,1.015,1.025]){
    c.beginPath()
    c.arc(0,0,r*size,0,tau)
    c.strokeStyle='#191916'
    c.lineWidth=size===.85 ? 2 : 1
    c.stroke()
  }
}
function draw(){
  c.fillStyle='#f5edda'
  c.fillRect(0,0,w,h)
  c.save()
  c.translate(cx,cy)
  dial(60,angle,.48)
  c.translate(x*r,y*r)
  dial(61,-angle*.68,.48*direction)
  c.restore()
  for(const [u,v] of [[cx,cy],[cx+x*r,cy+y*r]]){
    for(const [size,color] of [[.126,'#ed331b'],[.043,'#191916'],[.016,'#f5edda']]){
      c.fillStyle=color
      c.beginPath()
      c.arc(u,v,r*size,0,tau)
      c.fill()
    }
  }
}
function resize(){
  w=innerWidth
  h=innerHeight
  const d=Math.min(devicePixelRatio,2)
  canvas.width=w*d
  canvas.height=h*d
  c.setTransform(d,0,0,d,0,0)
  r=Math.min(w*.415,h*.374)
  cx=w*.46
  cy=h*.447
  draw()
}
function frame(now){
  if(playing){
    angle+=direction*Math.min(now-last,50)*.000014
    draw()
  }
  last=now
  requestAnimationFrame(frame)
}
function move(u,v){
  x=Math.max(-cx/r,Math.min((w-cx)/r,u))
  y=Math.max(-cy/r,Math.min((h-cy)/r,v))
  draw()
}
function point(e){move((e.clientX-cx)/r,(e.clientY-cy)/r)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);point(e)}
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))point(e)}
function play(value){
  playing=value
  get('pause').textContent=playing?'Pause':'Play'
}
get('pause').onclick=()=>play(!playing)
get('flip').onclick=()=>{direction*=-1;draw()}
get('reset').onclick=()=>{direction=1;angle=0;move(.19,-.07)}
const collection=document.querySelector('dialog')
get('browse').onclick=()=>collection.showModal()
get('close').onclick=()=>collection.close()
window.onkeydown=e=>{
  if(collection.open || e.target.closest('button,a'))return
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
  if(delta){e.preventDefault();move(x+delta[0]*.05,y+delta[1]*.05)}
  if(e.code==='Space'){e.preventDefault();play(!playing)}
}
reduced.onchange=()=>play(!reduced.matches)
window.onresize=resize
resize()
play(playing)
requestAnimationFrame(frame)
