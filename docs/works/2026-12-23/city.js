const el=id=>document.getElementById(id)
const canvas=el('sea'), c=canvas.getContext('2d')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const {sin,cos,PI}=Math
let w,h,u,time=0,last=0,playing=!motion.matches,blocks=[]
let sound=false,audio,focusBlock=null
const lit=new Set()
function rand(n){
  const z=sin(n*173.47+11)*9432.234
  return z-Math.floor(z)
}
function chime(b){
  if(!sound)return
  const notes=[0,3,5,7,10,12,15,17,19,22]
  const pitch=196*2**(notes[Math.max(0,Math.min(9,Math.floor(b.x/w*9.99)))]/12)
  for(const ratio of [1,2.005,3.01]){
    const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime
    osc.frequency.value=pitch*ratio
    gain.gain.setValueAtTime(0,now)
    gain.gain.linearRampToValueAtTime(.055/ratio,now+.018)
    gain.gain.exponentialRampToValueAtTime(.0001,now+2.6/ratio)
    osc.connect(gain).connect(audio.destination)
    osc.start();osc.stop(now+2.7)
  }
}
function diamond(x,y,r,color){
  c.fillStyle=color
  c.beginPath()
  c.moveTo(x-r,y);c.lineTo(x,y-r*.46);c.lineTo(x+r,y);c.lineTo(x,y+r*.46)
  c.fill()
}
function dot(x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill()
}
function build(){
  blocks=[]
  for(let row=0;row<Math.ceil(h/u*1.35)+2;row++){
    for(let i=-1;i<w/(2*u)+1;i++){
      const id=row*100+i+2,x=(2*i+row%2)*u
      const y=h*.32+u*(row*.72+rand(id)*1.3-.85)+Math.sin(x/w*PI)*h*.09
      if(y<h+u)blocks.push({x,y,id,row})
    }
  }
}
function tower(b){
  const {x,y,id,row}=b
  const on=lit.has(id),r=u*.93
  const shade=Math.min(1,row/7)
  c.save()
  c.translate(x,y)
  c.scale(r,r)
  for(const side of [-1,1]){
    c.save()
    c.transform(side,-.46,0,1,0,.46)
    c.fillStyle=on?(side===1?'#8f3959':'#e47451'):
      'hsl('+(254+rand(id)*22)+' 40% '+((side===1?26:44)-shade*14+rand(id+73)*9)+'%)'
    c.fillRect(0,0,1.005,5)
    c.fillStyle='#cec8ff'
    c.fillRect(0,0,1,.065)
    for(let j=0;j<7;j++)for(let k=0;k<4;k++){
      const seed=id*1000+j*9+k+side*111
      const warm=on||rand(seed)<.13
      c.fillStyle=warm?(rand(seed+1)<.45?'#ffb548':'#fff3ad'):'#1a113a99'
      const a=.08+k*.23,t=.18+j*.37
      c.fillRect(a,t,.135,.21)
      if(warm){
        c.fillStyle='#ffae382f';c.fillRect(a-.05,t-.05,.235,.31)
        c.fillStyle='#51244588';c.fillRect(a+.06,t,.014,.21)
      }
    }
    c.restore()
  }
  diamond(0,0,1,on?'#fff5be':'#e5e3ff')
  diamond(.12,.06,.42,on?'#ffc763':'#aca5e0')
  c.fillStyle='#595384';c.fillRect(-.24,-.24,.25,.3)
  c.fillStyle='#f9f5ff';c.fillRect(-.26,-.27,.29,.07)
  if(rand(id+4)>.6){
    c.fillStyle='#382858';c.fillRect(.22,-.72,.025,.75);c.fillRect(.08,-.54,.3,.025)
    dot(.23,-.73,.045,'#ff453d')
  }
  if(on){
    const glow=c.createRadialGradient(0,.35,0,0,.35,1.5)
    glow.addColorStop(0,'#ffac4477');glow.addColorStop(1,'#ff881100')
    c.fillStyle=glow;c.fillRect(-2,-2,4,4)
  }
  c.restore()
}
function draw(){
  const sky=c.createLinearGradient(0,0,0,h*.5)
  sky.addColorStop(0,'#46276b');sky.addColorStop(.58,'#f28a99');sky.addColorStop(1,'#ffce87')
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  for(let j=0;j<3;j++){
    c.fillStyle=['#a3548577','#723d79aa','#462961'][j]
    for(let i=0;i<w/u*4;i++)c.fillRect(i*u*.25,h*(.18+j*.06+rand(i+j*71)*.14),u*.27,h)
  }
  blocks.forEach(tower)
  for(let i=0;i<w*h/1250;i++){
    const depth=rand(i+61)
    const x=(rand(i)*w+time*depth*12+sin(time+i)*8+w)%w
    const y=(rand(i+910)*h+time*(12+depth*45))%h
    dot(x,y,.5+depth**4*2.7,'#fffaffbd')
  }
  if(focusBlock)diamond(focusBlock.x,focusBlock.y,u*.16,'#ff4340')
  el('pause').textContent=playing?'Pause':'Play'
}
function light(b){
  if(!b||focusBlock===b)return
  focusBlock=b;lit.add(b.id);chime(b);draw()
}
function point(e){
  const x=e.clientX,y=e.clientY
  const hit=blocks.slice().reverse().find(b=>Math.abs(x-b.x)<u*.93&&y>=b.y-.46*(u*.93-Math.abs(x-b.x)))
  light(hit||blocks.reduce((a,b)=>Math.hypot(x-a.x,y-a.y)<Math.hypot(x-b.x,y-b.y)?a:b))
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);focusBlock=null;point(e)}
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))point(e)}
el('pause').onclick=()=>{playing=!playing;draw()}
el('flip').onclick=()=>{
  audio??=new AudioContext()
  audio.resume();sound=!sound
  el('flip').textContent=sound?'Sound on':'Sound off'
  if(sound)chime(focusBlock||{x:w/2})
}
function reset(){
  lit.clear();focusBlock=null;time=0
  for(const b of blocks)if(Math.abs(b.x-w*(.5+.23*sin(b.row*1.23)))<u&&b.row%2===0)lit.add(b.id)
  draw()
}
el('reset').onclick=reset
el('browse').onclick=()=>document.querySelector('dialog').showModal()
el('close').onclick=()=>document.querySelector('dialog').close()
motion.onchange=()=>{playing=!motion.matches;draw()}
window.onkeydown=e=>{
  if(document.querySelector('dialog').open)return
  const v={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
  if(v){
    e.preventDefault()
    const {x,y}=focusBlock||{x:w/2,y:h*.5}
    const score=b=>Math.hypot(b.x-x-u*v[0]*2,b.y-y-u*v[1]*1.45)
    light(blocks.filter(b=>b.x>=0&&b.x<w&&b.y<h*.9&&(b.x-x)*v[0]+(b.y-y)*v[1]>1).sort((a,b)=>score(a)-score(b))[0])
  }
  if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();lit.clear();focusBlock=null;draw()}
}
window.onresize=()=>{
  w=innerWidth;h=innerHeight;u=Math.max(32,Math.min(w/10,h/13))
  const scale=Math.min(devicePixelRatio,2)
  canvas.width=w*scale;canvas.height=h*scale
  c.setTransform(scale,0,0,scale,0,0)
  build();reset()
}
function frame(now){
  if(playing){time+=Math.min(.06,(now-last)/1000);draw()}
  last=now;requestAnimationFrame(frame)
}
window.onresize()
requestAnimationFrame(frame)
