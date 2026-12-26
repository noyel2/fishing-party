// Tous les sons sont synthétisés
const Snd = (() => {
  let A, out, nb, on = true, reelG, dragT = 0, clickT = 0, hum, humG, wake, wakeG; const strings = {};
  function start() {
    if (A) { A.resume && A.resume(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { A = new AC(); } catch (e) { return; }
    out = A.createGain(); out.gain.value = on ? .8 : 0; const cp = A.createDynamicsCompressor(); out.connect(cp); cp.connect(A.destination);
    nb = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // clapotis et vent
    const loop = (f, q, g, lf, ld) => { const s = A.createBufferSource(); s.buffer = nb; s.loop = true; const b = A.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; const v = A.createGain(); v.gain.value = g; s.connect(b); b.connect(v); v.connect(out); if (lf) { const o = A.createOscillator(), og = A.createGain(); o.frequency.value = lf; og.gain.value = ld; o.connect(og); og.connect(v.gain); o.start(); } s.start(); return [v, b]; };
    loop(420, .7, .012, .31, .008); loop(180, .5, .02, .09, .012); [wakeG, wake] = loop(700, .8, 0);
    hum = A.createOscillator(); hum.type = 'triangle'; humG = A.createGain(); humG.gain.value = 0; hum.connect(humG); humG.connect(out); hum.start(); birds();
  }
  const env = (g, a, v, d, t) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const noise = (f, f2, q, v, a, d, type = 'bandpass', wait = 0) => { if (!A) return; const t = A.currentTime + wait, s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = nb; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + a + d); env(g, a, v, d, t); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + a + d + .05); };
  const tone = (f, f2, v, d, type = 'sine', wait = 0, a = .004) => { if (!A) return; const t = A.currentTime + wait, o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, a, v, d, t); o.connect(g); g.connect(out); o.start(t); o.stop(t + a + d + .05); };
  const pluck = (f, v, wait = 0) => { if (!A) return; if (!strings[f]) { const n = A.sampleRate * 1.6 | 0, b = A.createBuffer(1, n, A.sampleRate), d = b.getChannelData(0), p = Math.round(A.sampleRate / f); for (let i = 0; i < n; i++) d[i] = i < p ? (Math.random() * 2 - 1) * .8 : (d[i - p] + d[i - p + (i > p ? -1 : 0)]) * .4985; strings[f] = b; } const s = A.createBufferSource(), g = A.createGain(); s.buffer = strings[f]; g.gain.value = v; s.connect(g); g.connect(out); s.start(A.currentTime + wait); };
  function birds() { setTimeout(() => { if (A && on && !document.hidden) { const f = 2200 + Math.random() * 1700, n = 2 + Math.random() * 4 | 0; for (let i = 0; i < n; i++) tone(f * (1 + Math.random() * .12), f * (.8 + Math.random() * .4), .011, .09, 'sine', i * .13, .015); } birds(); }, 2500 + Math.random() * 6500); }
  return {
    start, toggle() { on = !on; start(); if (out) out.gain.value = on ? .8 : 0; return on; }, get on() { return on; },
    whoosh: p => { noise(500, 2600 + p * 1500, 1.2, .3 + p * .3, .05, .2); }, spool: d => noise(3600, 1500, 3, .1, .05, d), tick: () => tone(1500, 900, .05, .03, 'square'),
    plop: k => { tone(520, 130, .3 * k, .13); noise(1300, 420, .8, .35 * k, .004, .22); }, pop: k => { tone(240, 70, .55 * k, .1); noise(900, 300, .9, .42 * k, .003, .17, 'lowpass'); noise(2600, 1200, 1, .1 * k, .02, .2); },
    boom: k => { tone(130, 32, .9, .35); noise(2200, 240, .5, .95, .004, .5 + k * .3, 'lowpass'); noise(5200, 1500, .7, .28, .05, .7); }, splash: k => { noise(1700, 300, .6, .7 * k, .006, .4 + k * .2, 'lowpass'); noise(4200, 1600, .8, .2 * k, .04, .5); tone(150, 50, .4 * k, .16); }, hook: () => { tone(90, 44, .8, .16, 'triangle'); tone(760, 1500, .12, .1, 'sawtooth'); noise(1800, 700, 1.4, .3, .002, .09); },
    snap: () => { noise(5200, 900, 1, .8, .001, .12); tone(1900, 180, .4, .2, 'square'); tone(300, 120, .3, .5, 'triangle', .15); }, boing: () => { if (!A) return; const t = A.currentTime, o = A.createOscillator(), g = A.createGain(), l = A.createOscillator(), lg = A.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(420, t + .42); l.frequency.value = 17; lg.gain.value = 75; l.connect(lg); lg.connect(o.frequency); env(g, .005, .32, .42, t); o.connect(g); g.connect(out); o.start(t); l.start(t); o.stop(t + .5); l.stop(t + .5); }, alert: () => { tone(880, 900, .1, .07, 'square'); tone(1320, 1340, .11, .16, 'square', .07); }, splat: () => { noise(1100, 160, .7, 1, .002, .22, 'lowpass'); tone(210, 48, .7, .2); noise(500, 1400, 3, .3, .1, .5, 'bandpass', .3); }, slap: () => { noise(1500, 500, 1.2, .4, .002, .07); tone(190, 90, .2, .06); }, thud: () => { tone(120, 60, .6, .12, 'triangle'); noise(700, 200, 1, .4, .002, .14); },
    win: k => { const n = [196, 246.9, 293.7, 392, 493.9, 587.3]; n.slice(0, 4 + k).forEach((f, i) => pluck(f, .34, i * .07)); if (k) [392, 493.9, 587.3, 784].forEach((f, i) => pluck(f, .3, .62 + i * .055)); }, note: f => pluck(f, .25), zip: () => noise(2400, 5200, 5, .16, .05, .22),
    // appelé à chaque image : vitesses du moulinet, du frein, tension, sillage
    run(dt, reel, slip, T, wk, strain) {
      if (!A) return; const t = A.currentTime; if (reel > .05) { clickT -= dt * reel; if (clickT < 0) { clickT = .072; noise(3300, 2500, 7, .085, .001, .018); tone(210, 160, .03, .03, 'triangle'); } }
      if (slip > .08) { dragT -= dt * (.6 + slip * .55); let c = 0; while (dragT < 0 && c++ < 4) { dragT += .021; noise(4300 + slip * 380, 3700, 11, .23, .001, .02, 'bandpass', c * .006); } }
      hum.frequency.setTargetAtTime(150 + T * 210 + strain * 330, t, .04); humG.gain.setTargetAtTime(T > .55 ? Math.min(.04, (T - .55) * .035) + strain * .045 : 0, t, .06); wakeG.gain.setTargetAtTime(Math.min(.14, wk * .05), t, .09); wake.frequency.setTargetAtTime(500 + wk * 260, t, .1);
    }
  };
})();
