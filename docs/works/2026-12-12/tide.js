const sea = document.querySelector('#sea');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let time = 0, moon = .64, swell = .48, inverted = false, paused = reduced.matches;
const palettes = [
  ['#ffdca4','#ff6b39','#531e2b','#223b47','#092d39','#ffbd76'],
  ['#e4f0dc','#ffbf6a','#7f6d8e','#415975','#142943','#b4dbce']
];
function render() {
  const w = innerWidth, h = innerHeight, colors = palettes[Number(inverted)];
  const radius = Math.min(w*.22,h*.24), cx = moon*w, cy = h*.36;
  const bits = ['<rect width="100%" height="100%" fill="'+colors[0]+'"/>'];
  const circle = (x,y,r,fill) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
  bits.push(circle(cx,cy,radius,colors[1]));
  for(let i=0;i<45;i++){
    const y = (i+.5)/45*2-1;
    const edge = Math.sqrt(1-y*y)*radius;
    const x = cx-edge;
    bits.push('<path d="M'+x+' '+(cy+y*radius)+'h'+(edge*(.12+.09*Math.sin(i*17)))+'" stroke="'+colors[0]+'" stroke-width="1.5"/>');
  }
  for(let layer=0;layer<9;layer++){
    const base=h*(.41+layer*.061);
    function surface(x){
      const u=x/w, shift=time*(.22+layer*.016)+layer*.91;
      const wind=.24+swell*.9;
      return base+h*wind*(.044*Math.sin(u*6+shift)+.026*Math.cos(u*11-shift*.7)+.018*Math.sin(u*15+moon*5+layer));
    }
    const points=[];
    for(let i=0;i<=100;i++){
      const x=w*i/100;
      points.push(x.toFixed(1)+' '+surface(x).toFixed(1));
    }
    const ridge='M'+points.join(' L');
    bits.push('<path d="'+ridge+' V'+h+' H0 Z" fill="'+colors[2+layer%3]+'"/>');
    for(let line=0;line<7;line++){
      const marks=[];
      for(let i=0;i<25;i++){
        const x=(i+.45*Math.sin(i*77+line*7+layer))*w/24;
        const length=w*(.003+.027*(.5+.5*Math.cos(i*13+line+layer)));
        const depth=h*(.003+line*.006);
        marks.push('M'+x.toFixed(1)+' '+(surface(x)+depth).toFixed(1)+'l'+length.toFixed(1)+' '+(surface(x+length)-surface(x)).toFixed(1));
      }
      bits.push('<path d="'+marks.join(' ')+'" fill="none" stroke="'+colors[5]+'" opacity="'+(.82-line*.09)+'" stroke-width="'+(line===0?1.8:1)+'"/>');
    }
  }
  sea.setAttribute('viewBox','0 0 '+w+' '+h);
  sea.innerHTML=bits.join('');
}
function steer(x,y){
  moon=Math.max(.08,Math.min(.92,x)); swell=Math.max(0,Math.min(1,y)); render();
}
sea.onpointerdown=e=>{sea.setPointerCapture(e.pointerId);sea.focus();steer(e.clientX/innerWidth,e.clientY/innerHeight)};
sea.onpointermove=e=>{if(sea.hasPointerCapture(e.pointerId))steer(e.clientX/innerWidth,e.clientY/innerHeight)};
sea.onkeydown=e=>{
  const delta={ArrowLeft:[-.05,0],ArrowRight:[.05,0],ArrowUp:[0,-.08],ArrowDown:[0,.08]}[e.key];
  if(delta){e.preventDefault();steer(moon+delta[0],swell+delta[1])}
};
const pause=document.querySelector('#pause');
function setPaused(value){paused=value;pause.textContent=value?'Play':'Pause'}
setPaused(paused);
pause.onclick=()=>setPaused(!paused);
reduced.onchange=e=>setPaused(e.matches);
document.querySelector('#ink').onclick=()=>{inverted=!inverted;render()};
document.querySelector('#reset').onclick=()=>{time=0;inverted=false;steer(.64,.48)};
const collection=document.querySelector('dialog');
document.querySelector('#browse').onclick=()=>collection.showModal();
document.querySelector('#close').onclick=()=>collection.close();
let last=0;
function tick(now){
  if(now-last>=50){if(!paused && !collection.open){time+=Math.min(.1,(now-last)/1000);render()}last=now}
  requestAnimationFrame(tick);
}
onresize=render;render();requestAnimationFrame(tick);
