const sheet = document.querySelector('#sea');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let playing = !motion.matches, blue = false, x = .54, y = .49, time = 0, last = 0;
const faces = Array.from({length: 66}, () => {
  const face = document.createElementNS(sheet.namespaceURI,'polygon');
  sheet.append(face);
  return face;
});
function draw(){
  const w = innerWidth, h = innerHeight;
  const span = Math.min(w*.92,h*1.35);
  faces.forEach((face,index)=>{
    const row = Math.floor(index/3), panel = index%3, t = row/21;
    const wave = Math.sin(time*.7+t*4);
    const cy = h*y+(t-.5)*h*.39;
    const cx = w*x+(t-.5)*span*.39+wave*span*.055;
    const ridge = span*(.10+.07*Math.cos(t*4+time*.55));
    const nodes = [[w*.5-span*.48, h*(.63-.26*t)], [cx-ridge,cy-span*.13], [cx+ridge*.6,cy+span*.07], [w*.5+span*.47,h*(.30+.24*t)]];
    const [a,b]=nodes.slice(panel,panel+2);
    const depth=h*(.014+.009*t);
    face.setAttribute('points',[a,b,[b[0]+2,b[1]+depth],[a[0]+2,a[1]+depth]].join(' '));
    face.setAttribute('fill',blue?['#8dceff','#34438c','#cbff92'][panel]:['#ffaccb','#913459','#ff9b43'][panel]);
  });
  document.querySelector('#pause').textContent=playing?'Pause':'Play';
}
function tick(now){
  if(playing){time+=Math.min(.05,(now-last)/1000);draw();}
  last=now;requestAnimationFrame(tick);
}
function move(a,b){x=Math.max(.15,Math.min(.85,a));y=Math.max(.22,Math.min(.72,b));draw();}
sheet.onpointerdown=e=>{sheet.setPointerCapture(e.pointerId);move(e.clientX/innerWidth,e.clientY/innerHeight);};
sheet.onpointermove=e=>{if(sheet.hasPointerCapture(e.pointerId))move(e.clientX/innerWidth,e.clientY/innerHeight);};
sheet.onkeydown=e=>{const step={ArrowLeft:[-.04,0],ArrowRight:[.04,0],ArrowUp:[0,-.04],ArrowDown:[0,.04]}[e.key];if(step){e.preventDefault();move(x+step[0],y+step[1]);}};
document.querySelector('#ink').onclick=()=>{blue=!blue;draw();};
document.querySelector('#reset').onclick=()=>{blue=false;time=0;move(.54,.49);};
document.querySelector('#pause').onclick=()=>{playing=!playing;draw();};
const collection=document.querySelector('dialog');
document.querySelector('#browse').onclick=()=>collection.showModal();
document.querySelector('#close').onclick=()=>collection.close();
motion.onchange=()=>{playing=!motion.matches;draw();};
onresize=draw;draw();requestAnimationFrame(tick);
