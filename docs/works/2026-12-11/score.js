const collection = document.querySelector('#collection');
document.querySelector('#browse').onclick = () => collection.showModal();
document.querySelector('#close').onclick = () => collection.close();
if (location.hash === '#collection') collection.showModal();

const sound = document.querySelector('#sound');
let audio, master, beat, step = 0;
const notes = [146.83, 220, 293.66, 329.63, 440, 392, 293.66, 220];
function chime(hz, duration) {
  const voice = audio.createOscillator(), envelope = audio.createGain();
  const now = audio.currentTime;
  voice.frequency.value = hz;
  envelope.gain.setValueAtTime(0.0001, now);
  envelope.gain.exponentialRampToValueAtTime(0.09, now + 0.1);
  envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  voice.connect(envelope).connect(master);
  voice.start(now);
  voice.stop(now + duration);
  voice.onended = () => { voice.disconnect(); envelope.disconnect(); };
}
function phrase() {
  chime(notes[step++ % notes.length] * [1, 1.125, 1.5][form], 3.2);
  if (step % 4 === 1) chime(73.415, 5);
}
sound.onclick = async () => {
  sound.disabled = true;
  try {
    if (beat) {
      clearInterval(beat); beat = null;
      await audio.suspend();
    } else {
      if (!audio) {
        audio = new AudioContext();
        master = audio.createGain();
        master.gain.value = 0.6;
        master.connect(audio.destination);
      }
      await audio.resume();
      phrase(); beat = setInterval(phrase, 950);
    }
    sound.textContent = beat ? 'Sound on' : 'Sound off';
    sound.setAttribute('aria-pressed', String(Boolean(beat)));
  } catch { sound.textContent = 'Sound unavailable'; }
  finally { sound.disabled = false; }
};
function accent() {
  if (beat) chime(notes[(step + 2) % notes.length] * 2, 2.4);
}
canvas.addEventListener('pointerup', accent);
canvas.addEventListener('keydown', event => { if (event.key === ' ') accent(); });
