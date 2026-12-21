const el=id=>document.getElementById(id)
const canvas=el('sea'), c=canvas.getContext('2d')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const {sin,cos,PI}=Math
let w,h,t=0,last=0,playing=!motion.matches,x=.5,y=.36,held=false
let audio,sound=false,step=0,beat=0,previous=-1
const notes=[0,7,12,15,19,22,24,27,31,34]
function note(i){
  if(!sound)return
  const now=audio.currentTime
  for(const harmonic of [1,2,3]){
    const osc=audio.createOscillator(),gain=audio.createGain()
    osc.frequency.value=98*2**(notes[i]/12)*harmonic
    gain.gain.setValueAtTime(0,now)
    gain.gain.linearRampToValueAtTime(.043/harmonic,now+.06)
    gain.gain.exponentialRampToValueAtTime(.0001,now+2.6/harmonic)
    osc.connect(gain).connect(audio.destination)
    osc.start();osc.stop(now+2.7)
  }
}
function resize(){
  w=innerWidth;h=innerHeight
  const d=Math.min(devicePixelRatio,2)
  canvas.width=w*d;canvas.height=h*d;c.setTransform(d,0,0,d,0,0)
  draw()
}
const count=23
let hit=-1,at=0
function draw(){
  c.fillStyle='#160611';c.fillRect(0,0,w,h)
  const span=Math.min(w*.49,h*.88), gap=span/26
  const floor=h*(w<650?.71:.78)
  for(let i=0;i<count;i++){
    const u=i/count,r=span-i*gap
    const wave=sin(t*1.35-i*.26)
    const pulse=hit<0?0:Math.exp(-3*(t-at)-.25*Math.abs(i-hit))
    const top=h*(.12+u*.44+(y-.36)*.38+.032*wave-.09*pulse)
    const lean=span*((x-.5)*1.15+.16*cos(t*.85-i*.19))
    let path=new Path2D()
    // Sweep each bent pipe with a narrow moving specular stripe.
    function arch(offset){
      const radius=r+offset, peak=top-offset*.65
      path.moveTo(w/2-radius,floor)
      path.bezierCurveTo(w/2-radius,floor-(floor-peak)*.61,w/2+lean-radius*.84,peak,w/2+lean,peak)
      path.bezierCurveTo(w/2+lean+radius*.84,peak,w/2+radius,floor-(floor-peak)*.61,w/2+radius,floor)
    }
    const hot=i===hit&&pulse>.08
    for(const [offset,width,color] of [[0,.95,'#68082f'],[.09,.72,hot?'#c6f22f':'#e31b63'],[.18,.45,hot?'#ecff94':'#ff699f'],[.23,.16,'#fff2df'],[-.31,.06,'#ff4889']]){
      arch(offset*gap)
      c.strokeStyle=color;c.lineWidth=gap*width
      c.stroke(path)
      // start a fresh stroke for the next band
      path=new Path2D()
    }
    for(const sign of [-1,1]){
      const cx=w/2+sign*r
      c.beginPath();c.ellipse(cx,floor,gap*.43,gap*.19,0,0,2*PI)
      c.fillStyle='#210313';c.fill();c.strokeStyle=hot?'#eaff79':'#ff91b6';c.lineWidth=gap*.08;c.stroke()
    }
  }
}
function frame(now){
  if(playing){
    const dt=Math.min(.06,(now-last)/1000)
    t+=dt;beat+=dt
    if(beat>.62){beat=0;note([0,2,4,6,3,1,5,4][step++%8])}
    draw()
  }
  last=now;requestAnimationFrame(frame)
}
function bend(a,b){
  x=Math.max(0,Math.min(1,a));y=Math.max(.08,Math.min(.78,b))
  const key=Math.min(9,Math.floor(x*10))
  if(key!==previous)note(key)
  previous=key;hit=Math.round(22*(1-Math.abs(2*x-1)));at=t;draw()
}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);held=true;previous=-1;bend(e.clientX/w,e.clientY/h)
}
canvas.onpointermove=e=>{if(held)bend(e.clientX/w,e.clientY/h)}
canvas.onlostpointercapture=()=>held=false
onkeydown=e=>{
  if(document.querySelector('dialog').open||e.target.closest('button,a'))return
  const delta={ArrowLeft:[-.06,0],ArrowRight:[.06,0],ArrowUp:[0,-.06],ArrowDown:[0,.06],' ':[0,0]}[e.key]
  if(!delta)return
  e.preventDefault();previous=-1;bend(x+delta[0],y+delta[1])
}
el('flip').onclick=()=>{
  audio??=new AudioContext();audio.resume();sound=!sound
  el('flip').textContent=sound?'Sound on':'Sound off'
  note(0);canvas.focus()
}
function play(value){playing=value;el('pause').textContent=value?'Pause':'Play'}
motion.onchange=()=>play(!motion.matches)
el('pause').onclick=()=>{play(!playing);canvas.focus()}
el('reset').onclick=()=>{t=step=beat=0;x=.5;y=.36;hit=previous=-1;draw();canvas.focus()}
el('browse').onclick=()=>document.querySelector('dialog').showModal()
el('close').onclick=()=>document.querySelector('dialog').close()
onresize=resize;resize();play(playing);requestAnimationFrame(frame)
