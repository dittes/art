const sheet = document.querySelector("canvas");
const ink = sheet.getContext("2d");
const readout = document.querySelector("output");
const initial = { bend: 0.46, wind: 0.62 };
let { bend, wind } = initial;
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));

function draw() {
  const { width, height } = sheet.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  sheet.width = Math.round(width * ratio);
  sheet.height = Math.round(height * ratio);
  ink.setTransform(ratio, 0, 0, ratio, 0, 0);
  ink.fillStyle = "#191917";
  ink.fillRect(0, 0, width, height);
  const scale = Math.min(width / 630, height / 466);
  ink.translate(width / 2, height / 2);
  ink.scale(scale, scale);
  // Register marks sit outside the moving impression.
  ink.strokeStyle = "#68675e";
  ink.lineWidth = 0.8;
  for (const x of [-282, 282]) {
    for (const y of [-187, 187]) {
      ink.beginPath();
      ink.moveTo(x - 5, y); ink.lineTo(x + 5, y);
      ink.moveTo(x, y - 5); ink.lineTo(x, y + 5);
      ink.stroke();
    }
  }
  for (let layer = 0; layer < 72; layer++) {
    const t = layer / 71;
    const phase = t * Math.PI * (1.25 + 1.5 * wind);
    const x = bend * 93 * Math.sin(phase - 1);
    const y = 132 - 264 * t;
    const tilt = 0.48 * Math.sin(phase + bend) - 0.16;
    const accent = layer >= 31 && layer < 44;
    ink.beginPath();
    ink.ellipse(x, y, 150 + 26 * Math.cos(phase), 34 + 9 * Math.sin(phase), tilt, 0, 2 * Math.PI);
    ink.fillStyle = accent ? "#ff613e" : "#191917";
    ink.fill();
    ink.strokeStyle = accent ? "#291c16" : "#e4e0cf";
    ink.lineWidth = accent ? 1.4 : 1.65;
    ink.stroke();
    if (layer === 71) {
      for (let radius = 0.93; radius > 0.06; radius -= 0.07) {
        ink.beginPath();
        ink.ellipse(x,y,(150 + 26 * Math.cos(phase))*radius,(34 + 9 * Math.sin(phase))*radius,tilt,0,2*Math.PI);
        ink.stroke();
      }
    }
  }
  readout.value = 'BEND ' + Math.round(bend * 100) + ' / WIND ' + Math.round(wind * 100);
}
function position(event) {
  const box = sheet.getBoundingClientRect();
  bend = clamp(2 * (event.clientX - box.left) / box.width - 1, -1, 1);
  wind = clamp(1 - (event.clientY - box.top) / box.height, 0, 1);
  draw();
}
sheet.addEventListener("pointerdown", event => {
  sheet.setPointerCapture(event.pointerId);
  sheet.focus({preventScroll:true});
  position(event);
});
sheet.addEventListener("pointermove", event => {
  if (sheet.hasPointerCapture(event.pointerId)) position(event);
});
sheet.addEventListener("keydown", event => {
  const delta = {ArrowLeft:[-0.05,0], ArrowRight:[0.05,0], ArrowUp:[0,0.05], ArrowDown:[0,-0.05]}[event.key];
  if (!delta) return;
  event.preventDefault();
  bend = clamp(bend + delta[0], -1, 1);
  wind = clamp(wind + delta[1], 0, 1);
  draw();
});
document.querySelector("button").addEventListener("click", () => {
  ({ bend, wind } = initial);
  draw();
});
// All changes follow input directly, including with reduced motion enabled.
new ResizeObserver(draw).observe(sheet);
