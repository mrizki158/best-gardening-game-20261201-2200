// Tiny synthesised sounds (WebAudio, no audio files): a plip for planting,
// a splash for watering, a chime for harvest, a clink for coins, a thud
// for squashing a pest. Silent until the player first interacts.
let ctx = null;

function audio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  g.gain.setValueAtTime(gain || 0.08, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(g).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const sfx = {
  plant() { tone(420, 0.12, 'triangle', 0.09, 640); },
  water() { tone(900, 0.18, 'sine', 0.05, 300); tone(1200, 0.1, 'sine', 0.03, 500); },
  harvest() { tone(660, 0.1, 'triangle', 0.08); setTimeout(() => tone(880, 0.14, 'triangle', 0.08), 70); },
  coin() { tone(1320, 0.1, 'square', 0.04, 1760); },
  squash() { tone(180, 0.12, 'sawtooth', 0.07, 90); },
  error() { tone(160, 0.15, 'square', 0.05, 120); },
  endDay() { tone(330, 0.2, 'sine', 0.06, 220); },
};
