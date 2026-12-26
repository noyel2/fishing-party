'use strict';
// Sons et musique entièrement synthétisés : aucun fichier audio à charger.
const Snd = (() => {
  let ac, out, mus, noiseBuf, hO, hG, wG, on = true, step = 0, next = 0, party = false;
  function init() {
    if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); out = ac.createGain(); out.gain.value = on ? .55 : 0; out.connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = .32; mus.connect(out);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // Fil qui chante et clapotis : deux sons continus, dosés en direct
    hO = ac.createOscillator(); hO.type = 'sawtooth'; hG = ac.createGain(); hG.gain.value = 0; const hf = ac.createBiquadFilter(); hf.type = 'bandpass'; hf.frequency.value = 900; hf.Q.value = 2; hO.connect(hf).connect(hG).connect(out); hO.start();
    const ws = ac.createBufferSource(), wf = ac.createBiquadFilter(), lf = ac.createOscillator(), lg = ac.createGain(); ws.buffer = noiseBuf; ws.loop = true; wf.type = 'lowpass'; wf.frequency.value = 420; wG = ac.createGain(); wG.gain.value = 0; lf.frequency.value = .23; lg.gain.value = 190; lf.connect(lg).connect(wf.frequency); lf.start(); ws.connect(wf).connect(wG).connect(out); ws.start();
    next = ac.currentTime + .1; setInterval(sched, 90);
  }
  function tone(f, d = .15, type = 'sine', v = .3, f2 = f, at = 0, dest = out) {
    if (!ac || !on) return; const t = (at > 1e-9 && dest === mus ? at : ac.currentTime + at);
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type;
    o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(dest); o.start(t); o.stop(t + d + .02);
  }
  function noise(d = .3, v = .3, f = 1200, f2 = f, at = 0, dest = out) {
    if (!ac || !on) return; const t = (dest === mus ? at : ac.currentTime + at);
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; b.type = 'bandpass'; b.Q.value = .8; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(b).connect(g).connect(dest); s.start(t, Math.random() * .5); s.stop(t + d);
  }
  const hz = n => 220 * 2 ** (n / 12), CH = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]], PENT = [0, 2, 4, 7, 9, 12, 14, 16];
  function sched() {
    if (!ac || ac.state !== 'running' || document.hidden || !on) { if (ac) next = ac.currentTime + .1; return; }
    if (next < ac.currentTime - .3) next = ac.currentTime + .05;
    while (next < ac.currentTime + .25) {
      const s = step % 16, c = CH[(step >> 4) % 4], d = 60 / (party ? 126 : 84) / (party ? 4 : 2), t = next;
      if (party) {
        if (s % 4 === 0) tone(130, .16, 'sine', .9, 42, t, mus);
        if (s % 8 === 4) noise(.12, .45, 1800, 1200, t, mus);
        if (s % 4 === 2) noise(.05, .3, 8000, 8000, t, mus);
        if (s % 2 === 0) tone(hz(c[0] - 12 + (s % 4 ? 12 : 0)), .13, 'sawtooth', .22, undefined, t, mus);
        if ([0, 3, 6, 10, 12].includes(s)) c.forEach(n => tone(hz(n + 12), .14, 'square', .08, undefined, t, mus));
      } else {
        if (s % 8 === 0) tone(hz(c[0] - 12), .9, 'triangle', .35, undefined, t, mus);
        if (s % 4 === 2) c.forEach((n, i) => tone(hz(n), .3, 'triangle', .1, undefined, t + i * .02, mus));
        if (Math.random() < .3) tone(hz(12 + PENT[Math.random() * 8 | 0]), .4, 'sine', .16, undefined, t, mus);
      }
      step++; next += d;
    }
  }
  return {
    init, setOn(v) { on = v; if (out) out.gain.value = v ? .55 : 0; }, setParty(v) { party = v; step = 0; },
    charge: p => tone(200 + p * 500, .05, 'triangle', .1),
    cast() { noise(.4, .3, 600, 3500); }, plop() { tone(700, .16, 'sine', .4, 130); noise(.3, .3, 900, 300); },
    splash() { noise(.55, .5, 1600, 350); tone(260, .25, 'sine', .3, 70); },
    nibble() { tone(520, .06, 'sine', .25, 380); }, bite() { tone(880, .1, 'square', .16); tone(1320, .16, 'square', .16, 1320, .09); },
    hook(p) { tone(300, .14, 'square', .2, 900); if (p) [0, 4, 7, 12].forEach((n, i) => tone(hz(n + 24), .16, 'triangle', .25, undefined, i * .05)); },
    click(t) { tone(900 + t * 900, .025, 'square', .05); }, snap() { noise(.12, .7, 3000, 700); tone(500, .35, 'sawtooth', .25, 60); },
    sad() { [0, -2, -5].forEach((n, i) => tone(hz(n + 5), .26, 'triangle', .28, undefined, i * .17)); },
    win(r) { const s = [0, 4, 7, 12, 16, 19, 24]; for (let i = 0; i < 3 + r; i++) tone(hz(12 + s[Math.min(i, 6)]), .3, 'triangle', .32, undefined, i * .085); if (r > 2) noise(1, .15, 6000, 9000, .3); },
    junk() { tone(180, .2, 'sawtooth', .18, 140); tone(150, .4, 'sawtooth', .18, 90, .22); },
    coin(i = 0) { tone(1250 + i * 45, .07, 'square', .07, undefined, 0); tone(1870 + i * 45, .12, 'square', .07, undefined, .05); },
    buy() { [0, 7, 12].forEach((n, i) => tone(hz(n + 12), .15, 'square', .12, undefined, i * .07)); }, no() { tone(160, .16, 'square', .14, 110); },
    drag(k) { for (let i = 0; i < 5; i++) tone(1500 + k * 900, .018, 'square', .035, 900, i * .028); noise(.14, .05 + k * .05, 3800, 2600); }, whoosh() { noise(1.1, .16, 300, 1500); },
    line(k, water) { if (!ac) return; const t = ac.currentTime; hG.gain.setTargetAtTime(k > .3 ? Math.min(.09, (k - .3) * .13) : 0, t, .06); hO.frequency.setTargetAtTime(150 + k * 330, t, .05); wG.gain.setTargetAtTime(water ? .22 : 0, t, .6); },
    whip() { noise(.22, .5, 900, 6500); noise(.9, .12, 5200, 2200, .16); }, run() { noise(.5, .45, 700, 2400); tone(90, .35, 'sine', .5, 45); }, boom() { noise(.7, .7, 1900, 260); tone(150, .4, 'sine', .6, 40); },
    tick(i) { tone(600 + i * 42, .03, 'square', .06); }, stamp() { tone(120, .2, 'sine', .6, 50); noise(.08, .4, 1500, 500); }, bird(n) { if (n) for (let i = 0; i < 4; i++) tone(4100, .03, 'sine', .035, 4000, i * .07); else for (let i = 0; i < 3; i++) tone(2300 + Math.random() * 900, .09, 'sine', .04, 3100, i * .13); },
    talk(p, n, loud = 1) { for (let i = 0; i < Math.min(9, n); i++) { const f = (150 + 330 * p) * (.8 + Math.random() * .55); tone(f, .065, 'sawtooth', .085 * loud, f * (.8 + Math.random() * .5), i * .072); tone(f * 2.6, .05, 'square', .03 * loud, f * 2.1, i * .072); } },
    gulp() { tone(420, .16, 'sine', .7, 90); tone(120, .3, 'sine', .7, 45, .12); noise(.5, .6, 1500, 250, .02); }, bat(i, p) { noise(.09, .8, 1400, 500); tone(170, .14, 'sine', .7, 70); const k = [0, 2, 4, 7, 9, 12, 14, 16, 19][Math.min(i, 8)]; tone(hz(12 + k), .22, 'triangle', .34); if (p) tone(hz(24 + k), .3, 'triangle', .22, undefined, .05); },
    lid() { noise(.1, .8, 700, 300); tone(95, .22, 'sine', .8, 50); tone(1500, .05, 'square', .06, 1500, .06); }, quack() { tone(560, .13, 'sawtooth', .22, 380); tone(520, .16, 'sawtooth', .22, 300, .15); }, wind() { noise(.5, .16, 900, 1500); },
    step() { noise(.05, .05, 500, 300); },
    ui() { tone(620, .05, 'triangle', .18); }, gull() { tone(1100, .22, 'sawtooth', .08, 700); tone(1200, .25, 'sawtooth', .08, 750, .25); }
  };
})();
