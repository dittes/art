const canvas = document.querySelector('canvas'), c = canvas.getContext('2d');
const dialog = document.querySelector('dialog'), get = id => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let running = !reduced.matches, t = 0, last = 0, blink = -10;
let x = .54, y = .42, held = false, audio, timer;
const tau = Math.PI*2;
function oval(x,y,w,h,color,angle=0){
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x,y,w,h,angle,0,tau);
  c.fill();
}
function cat(cx,cy,size,i,mx,my){
  const fur = ['#100d31','#4230cc','#151452','#2453ed','#090a22'][i%5];
  const iris = ['#dbff48','#ffa135','#69fddc','#ff769e'][i%4];
  const dx = (mx-cx)/size, dy = (my-cy)/size;
  const distance = Math.hypot(dx,dy);
  const lid = Math.max(.035,1-Math.max(0,1-Math.abs(t-blink-distance*.14-.14)*7),
    0);
  const open = Math.min(lid,Math.min(1,.04+Math.abs(Math.sin(t*.49+i*1.72))*19));
  c.save();
  c.translate(cx,cy);
  c.scale(size,size);
  c.rotate(.13*Math.tanh(dx)+.05*Math.sin(i+t));
  oval(0,.29,.514,.52,fur);
  for(const s of [-1,1]){
    c.save();
    c.scale(s,1);
    c.fillStyle = fur;
    c.beginPath();
    c.moveTo(.04,-.23);
    c.quadraticCurveTo(.29,-.5,.44,-.54);
    c.lineTo(.48,.16);
    c.lineTo(0,.04);
    c.fill();
    c.fillStyle = '#ff708b';
    c.beginPath();
    c.moveTo(.26,-.27); c.lineTo(.406,-.46); c.lineTo(.404,-.18); c.fill();
    c.restore();
  }
  oval(0,.093,.51,.389,fur);
  for(const s of [-1,1]){
    c.save();
    c.translate(s*.194,0);
    c.scale(1,open);
    oval(0,0,.159,.124,iris,-s*.2);
    const u = dx-s*.194, norm = Math.hypot(u,dy,.28);
    const a = .095*u/norm, b = .051*dy/norm;
    oval(a,b,.031+.023/(1+distance),.071,'#07061a');
    oval(a-.012,b-.031,.012,.012,'white');
    c.restore();
    c.strokeStyle = '#dfdfff99'; c.lineWidth=.004;
    for(let k=-1;k<=1;k++){
      c.beginPath(); c.moveTo(.15*s,.168+k*.024);
      c.lineTo(.49*s,.18+k*.095); c.stroke();
    }
  }
  oval(0,.115,.04,.021,'#ff87a2');
  c.restore();
}
function draw(){
  const w = innerWidth, h = innerHeight;
  const size = w/Math.max(3,Math.round(w/(h*.32)));
  const mx = x*w, my = y*h;
  c.fillStyle = '#7061fe'; c.fillRect(0,0,w,h);
  for(let row=0; row*size*.71<h+size; row++){
    for(let col=0;col<=w/size+1;col++){
      const i = row*37+col*13+1;
      cat((col+.5*(row%2))*size,(row*.71+.09+.027*Math.sin(i*3+t))*size,size,i,mx,my);
    }
  }
  c.save();
  c.translate(mx,my);
  const r = Math.min(42,size*.19);
  c.rotate(.35*Math.sin(t*3));
  c.scale(r,r);
  c.shadowBlur=18; c.shadowColor='#fffbb0';
  for(const s of [-1,1]){
    const flap = .72+.27*Math.cos(17*t);
    oval(s*.56*flap,-.26,.68*flap,.33,'#fffde1',-s*.54);
    oval(s*.34*flap,.26,.38*flap,.25,'white',s*.68);
  }
  oval(0,0,.09,.46,'#ffbc47');
  c.restore();
}
function resize(){
  const ratio = Math.min(devicePixelRatio,2);
  canvas.width = innerWidth*ratio; canvas.height = innerHeight*ratio;
  c.setTransform(ratio,0,0,ratio,0,0);
  draw();
}
function frame(now){
  const dt = Math.min(.05,(now-last)/1000);
  last = now;
  if(running && !dialog.open){
    t += dt;
    if(!held){
      x += dt*(.5+.33*Math.sin(t*.87)-x)*1.6;
      y += dt*(.43+.23*Math.sin(t*1.57)-y)*1.6;
    }
    draw();
  }
  requestAnimationFrame(frame);
}
function move(a,b){
  x=Math.max(.04,Math.min(.96,a)); y=Math.max(.05,Math.min(.94,b));
  draw();
}
canvas.onpointerdown = e=>{
  canvas.setPointerCapture(e.pointerId);
  held=true; blink=t; move(e.clientX/innerWidth,e.clientY/innerHeight);
};
canvas.onpointermove = e=>{if(held) move(e.clientX/innerWidth,e.clientY/innerHeight)};
canvas.onlostpointercapture=()=>held=false;
window.onkeydown=e=>{
  if(dialog.open) return;
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(delta){ e.preventDefault(); move(x+delta[0]*.08,y+delta[1]*.08); }
};
function motion(value){
  running=value;
  get('pause').textContent=running?'Pause':'Play';
}
get('pause').onclick=()=>motion(!running);
reduced.onchange=()=>motion(!reduced.matches);
get('reset').onclick=()=>{t=0; blink=-10; move(.54,.42)};
get('browse').onclick=()=>dialog.showModal();
get('close').onclick=()=>dialog.close();
let beat=0;
function pluck(){
  const notes=[0,19,26,7,22,19,3,19,27,10,26,22];
  const osc=audio.createOscillator(), gain=audio.createGain(), now=audio.currentTime;
  osc.frequency.value=110*2**((notes[beat++%12]+(y<.4?5:0))/12);
  gain.gain.setValueAtTime(0,now);
  gain.gain.linearRampToValueAtTime(.09,now+.018);
  gain.gain.exponentialRampToValueAtTime(.0001,now+1.15);
  osc.connect(gain).connect(audio.destination);
  osc.start(); osc.stop(now+1.2);
}
get('sound').onclick=async()=>{
  audio ||= new AudioContext();
  if(timer){clearInterval(timer); timer=null; await audio.suspend()}
  else {await audio.resume(); pluck(); timer=setInterval(pluck,360)}
  get('sound').textContent=timer?'Sound on':'Sound off';
  get('sound').setAttribute('aria-pressed',String(!!timer));
};
window.onresize=resize;
motion(running); resize(); requestAnimationFrame(frame);
