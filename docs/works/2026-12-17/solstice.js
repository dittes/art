const el=id=>document.getElementById(id)
const canvas=el('sea'), c=canvas.getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const {sin,cos,exp}=Math
let w,h,r,time=0,last=0,playing=!reduced.matches,night=false,x=.56,y=.32
const paper=document.createElement('canvas')
function resize(){
  w=innerWidth; h=innerHeight; r=Math.min(w*.213,h*.171)
  const scale=Math.min(2,devicePixelRatio)
  canvas.width=w*scale; canvas.height=h*scale
  c.setTransform(scale,0,0,scale,0,0)
  paper.width=paper.height=240
  const ink=paper.getContext('2d')
  for(let i=0;i<19000;i++){
    ink.fillStyle=i%2?'#341e141a':'#fffad626'
    ink.fillRect(Math.random()*240,Math.random()*240,1,1)
  }
  draw()
}
function draw(){
  const sx=x*w,sy=y*h
  c.fillStyle=night?'#25205c':'#ffe6b7'
  c.fillRect(0,0,w,h)
  c.beginPath(); c.arc(sx,sy,r,0,7)
  c.fillStyle=night?'#ffde87':'#fa4019'; c.fill()
  // Thin cuts in the lower half of the sun
  c.save(); c.clip()
  c.fillStyle=night?'#ff9361':'#bd2213'
  for(let j=0;j<42;j++) c.fillRect(sx-r,sy+r*(j/32-.26),2*r,r*j/1900)
  c.restore()
  const colors=night?['#ec796b','#cc4870','#922b66','#5b245c','#32194e','#1b133e','#0f1030']:
    ['#93b7bd','#548cad','#2969a3','#194d90','#123776','#10275a','#0d1943']
  for(let i=0;i<7;i++){
    const ridge=[]
    for(let u=-4;u<w+5;u+=4){
      const a=u/w, t=time*.36+i*2.7
      const fold=exp(-((a-x)**2)*20)
      const wave=sin(a*8+t)*.067+cos(a*17-i+time*.24)*.027+sin(a*35+t)*.007
      ridge.push(h*(.387+i*.086+wave*(1-.68*fold)+fold*(y-.24)*(.85-i*.125)))
    }
    c.beginPath()
    ridge.forEach((v,k)=>c.lineTo(k*4-4,v))
    c.lineTo(w,h); c.lineTo(0,h); c.closePath()
    c.fillStyle=colors[i];c.fill()
    c.strokeStyle=night?'#ffbf95aa':'#fff0c4bb';c.lineWidth=1.6;c.stroke()
    for(let j=1;j<=30;j++){
      c.beginPath()
      ridge.forEach((v,k)=>c.lineTo(k*4-4,v+j*(3.6+1.1*sin(k*.031+i+time*.25)+j*.035)))
      c.lineWidth=1.45-j*.04;c.stroke()
    }
  }
  c.fillStyle=c.createPattern(paper,'repeat'); c.fillRect(0,0,w,h)
}
function animate(now){
  if(playing && now-last>32){
    time+=Math.min(.07,(now-last)/1000); last=now;draw()
  }
  requestAnimationFrame(animate)
}
function move(a,b){
  x=Math.max(0,Math.min(1,a));y=Math.max(.08,Math.min(.78,b));draw()
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);move(e.clientX/w,e.clientY/h)}
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))move(e.clientX/w,e.clientY/h)}
const panel=document.querySelector('dialog')
onkeydown=e=>{
  if(panel.open || !e.key.startsWith('Arrow'))return
  e.preventDefault()
  move(x+.04*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),y+.04*((e.key==='ArrowDown')-(e.key==='ArrowUp')))
}
function light(dark){
  night=dark;document.body.classList.toggle('night',dark)
  el('flip').textContent=dark?'Dawn':'Dusk';draw()
}
function play(on){
  playing=on;el('pause').textContent=on?'Pause':'Play'
}
el('pause').onclick=()=>play(!playing)
el('reset').onclick=()=>{time=0;x=.56;y=.32;light(false)}
el('flip').onclick=()=>light(!night)
el('browse').onclick=()=>panel.showModal()
el('close').onclick=()=>panel.close()
reduced.onchange=()=>play(!reduced.matches)
onresize=resize
resize();play(playing);requestAnimationFrame(animate)
