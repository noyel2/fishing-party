// La pêche : armer, fouetter, animer le leurre, ferrer, se battre, attraper
(() => {
  const $ = i => document.getElementById(i), KEY = 'fp-peche-1', CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } };
  const D0 = { rec: {}, cast: 0, pop: 0, hook: 0, reel: 0, kept: 0, far: 0, ctr: 0, yank: 0, hold: 0, side: 0, pump: 0, tk: '', ts: -1, amb: 'auto', ai: 'jour', an: 0, neuf: [] }; let S; try { S = { ...D0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { S = { ...D0 }; } const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const { cam, scene, hands, drop, spray, stars, crown } = W, G = Gear.S, rad = Math.PI / 180, ease = (dt, r) => 1 - Math.exp(-dt * r);
  const V = () => new V3(), a = V(), b = V(), c = V(), u = V(), X = V(), Y = V(), Z = V(), M = new THREE.Matrix4();
  const flat = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);

  // ---------- état ----------
  let st = 'ready', t = 0, slow = 1; const go = s => { st = s; t = 0; document.body.dataset.st = s; };
  let yaw = .06, pit = -.17, yawT = .06, kick = 0, shake = 0, fov = 66, castYaw = 0;                   // caméra
  let rp = 29, ry = -4, rpT = 29, ryT = -4, rv = 0, rw = 0, lean = 0, load = 0; const SIDE = 50;                         // canne, en degrés
  let power = 0, armed = 0, peak = 0, notch = 0, perfect = false;                                      // lancer
  let L = .55, T = 0, slip = 0, strain = 0, slack = 0, reel = 0, cw = 0, tk = 0;  // fil et manivelle
  let f = null, popT = 0, still = 0, wk = 0, ko = 0, ctr = 0, yank = 0, rpAir = 0, hs = 2, hn = 0, bz = 0;
  // punch : arrêt sur image, zoom d'impact, enchaînements
  let stop = 0, punch = 0, combo = 0, comboT = 0, his = 0, upT = 0, pkS = 0, sbz = 0, slam = 0, tickN = 0; const hitstop = (d, z = .6) => { if (!CALM) { stop = Math.max(stop, d); punch = Math.max(punch, z); } };
  const GAM = [523, 587, 659, 784, 880, 1047, 1175, 1319]; function bravo(txt, p, z = .7) { combo++; comboT = 6; const k = Math.min(combo, 8) - 1; word(txt + (combo > 1 ? ' ×' + combo : ''), p, 'big' + (combo > 2 ? ' feu' : '')); Snd.note(GAM[k]); Snd.note(GAM[k] * 1.5, .07); f.st -= f.max * .004 * Math.min(combo, 6); hitstop(.06, z); }
  const lp = V(), lv = V(), tip = V(), base = V(), dir = V(), pull = V();
  const heft = k => clamp(Math.sqrt(k) / 3.2, 0, 1), metres = p => Math.max(1, Math.round((flat(p, EYE) - 3) * 2)), near = () => f ? flat(f.p, EYE) : 99;

  // plus c'est loin, plus tout est ample et rapide : l'action garde la même taille à l'écran
  let gz = 1; const far = p => 1 + Math.max(0, flat(p, EYE) - 8) * .05;

  // ---------- doigts ----------
  // haut de l'écran : bouger la canne. Bas de l'écran : appuyer mouline, et on peut bouger la canne en même temps.
  const BAS = .58, pts = new Map(), keys = {}, fing = { id: null, down: 0, x: 0, y: 0, vx: 0, vy: 0, t: 0, dy: 9 }, cv = $('c'), rb = $('reel'), at = e => e.isTrusted ? e.timeStamp : performance.now(), unit = () => Math.min(W.h, 900), grab = () => st === 'water' || st === 'fight' || st === 'bite';
  const touch = () => { reel = keys.Space ? 1 : 0; for (const q of pts.values()) if (q.reel) reel = 1; fing.down = pts.size + (keys.ArrowLeft || keys.ArrowRight || keys.ArrowUp || keys.ArrowDown ? 1 : 0); };
  for (const n of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, () => Snd.start(), { passive: true });
  cv.addEventListener('pointerdown', e => {
    Snd.start(); if (fermer()) return; if (st === 'hold') { fing.x = e.clientX; poke(); return; } try { cv.setPointerCapture(e.pointerId); } catch (x) { }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY, reel: st !== 'ready' && st !== 'whip' && e.clientY > W.h * BAS }); if (fing.id === null) Object.assign(fing, { id: e.pointerId, x: e.clientX, y: e.clientY, vx: 0, vy: 0, t: at(e) }); touch();
  });
  cv.addEventListener('pointermove', e => {
    const q = pts.get(e.pointerId); if (!q) return; const h = unit(), px_ = e.clientX - q.x, dx = px_ / h, dy = (e.clientY - q.y) / h; q.x = e.clientX; q.y = e.clientY;
    if (st === 'ready' && e.pointerId === fing.id) {
      const n = at(e), dt = Math.max(4, n - fing.t) / 1000, k = Math.min(1, dt * 22); fing.vx = lerp(fing.vx, dx / dt, k); fing.vy = lerp(fing.vy, dy / dt, k); fing.t = n;
      yawT = clamp(yawT - dx * 1.4, -.95, .95); rpT = clamp(rpT + dy * 290, 14, 128); const nk = Math.floor((rpT - 58) / 9); if (nk > notch && nk > 0) { Snd.notch(nk); buzz(6 + nk); } notch = Math.max(0, nk);
      if (rpT > 78) { armed = 1; peak = Math.max(peak, rpT); } if (armed && dy < 0 && (fing.vy < -.85 || rpT < 52)) cast(clamp((peak - 70) / 55, 0, 1) * .45 + clamp((-fing.vy - .7) / 2.7, 0, 1) * .55, -fing.vx);
    } else if (grab()) { rpT = clamp(rpT + dy * 270, 12, 100); ryT = clamp(ryT + px_ / Math.min(W.w, 520) * 125, -SIDE, SIDE); if (Math.abs(dy) > .0025) fing.dy = 0; }
  });
  const up = e => { if (!pts.delete(e.pointerId)) return; if (e.pointerId === fing.id) { fing.id = null; if (st === 'ready' && armed) cast(clamp((peak - 70) / 55, 0, 1) * .62, 0); peak = notch = 0; } touch(); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const rOff = () => { for (const q of pts.values()) q.reel = false; touch(); }, calm = () => { pts.clear(); for (const k in keys) keys[k] = 0; fing.id = null; touch(); }; addEventListener('contextmenu', e => e.preventDefault()); addEventListener('blur', calm); document.addEventListener('visibilitychange', calm);
  const isKey = e => e.code === 'Space' || e.code.startsWith('Arrow'); addEventListener('keydown', e => { if (!isKey(e) || e.target.tagName === 'BUTTON' && (st === 'hold' || document.querySelector('.pan:not([hidden])') || Bestiaire.open())) return; e.preventDefault(); keys[e.code] = 1; touch(); }); addEventListener('keyup', e => { if (isKey(e)) { keys[e.code] = 0; touch(); } });
  function arrows(dt) { const x = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), y = (keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0); if (!x && !y) return; if (st === 'ready') yawT = clamp(yawT - x * dt * .8, -.95, .95); else if (grab()) { ryT = clamp(ryT + x * dt * 170, -SIDE, SIDE); rpT = clamp(rpT + y * dt * 130, 12, 100); if (y) fing.dy = 0; } }

  // mode triche : choisir le poisson et sa taille
  const triche = () => S.tk || S.ts >= 0, box = $('cheat'), paintCheat = () => { for (const b of box.querySelectorAll('button')) if ('k' in b.dataset || 's' in b.dataset) b.setAttribute('aria-pressed', 'k' in b.dataset ? b.dataset.k === S.tk : +b.dataset.s === S.ts); $('tri').classList.toggle('on', !!triche()); };
  for (const k in SP) { const b = document.createElement('button'); b.dataset.k = k; b.textContent = SP[k].n; $('ck').append(b); }
  box.addEventListener('click', e => { const d = e.target.dataset; if ('k' in d) S.tk = d.k; else if ('s' in d) S.ts = +d.s; else if (e.target.id === 'cok') { box.hidden = true; return; } else return; save(); paintCheat(); if (st === 'water' && f && f.s !== 'rush') { bubble(lp, ''); hunter(1); } });
  const fermer = () => { let n = 0; for (const p of document.querySelectorAll('.pan')) if (!p.hidden) { p.hidden = true; n++; } return n; }, ouvrir = p => { const o = p.hidden; calm(); fermer(); p.hidden = !o; };
  $('tri').onclick = () => ouvrir(box); paintCheat();
  $('bst').onclick = () => { calm(); fermer(); Bestiaire.show(); save(); }; Bestiaire.init(S, k => { S.tk = k; save(); paintCheat(); if (st === 'water' && f && f.s !== 'rush') { bubble(lp, ''); hunter(1); } say(S.rec[k] ? SP[k].n : 'Surprise…', 1400); });

  // ambiances : au choix, ou une nouvelle toutes les deux prises
  const paintAmb = () => { for (const b of $('al').children) b.setAttribute('aria-pressed', b.dataset.a === S.amb); }; let voile = 0;
  function ambiance(id) { if (id === Look.id || voile) return; S.ai = id; save(); voile = 1; const e = $('fade'); e.hidden = false; e.className = ''; void e.offsetWidth; e.className = 'on'; setTimeout(() => { Look.set(id, [Gear.lure, Gear.line, ...(f ? [f.m] : [])]); requestAnimationFrame(() => requestAnimationFrame(() => { e.className = 'off'; say(Look.name(id), 1300); setTimeout(() => { e.hidden = true; voile = 0; }, 430); })); }, CALM ? 0 : 300); }
  for (const [id, n] of [['auto', 'Change toute seule'], ...Look.list.map(i => [i, Look.name(i)])]) { const b = document.createElement('button'); b.dataset.a = id; b.textContent = n; $('al').append(b); }
  $('al').onclick = e => { const id = e.target.dataset.a; if (!id) return; S.amb = id; S.an = 0; save(); paintAmb(); fermer(); if (id !== 'auto') ambiance(id); else say('Elle change toute seule', 1300); }; $('aok').onclick = fermer; $('amb').onclick = () => ouvrir($('ambs')); paintAmb();
  $('snd').onclick = () => { $('snd').setAttribute('aria-pressed', Snd.toggle()); }; $('keep').onclick = () => finish(1); $('free').onclick = () => finish(0);

  // chaque cran s'entend, la charge freine la main
  function wind(dt, e) { cw += ((reel ? 10.4 * e : 0) - cw) * Math.min(1, dt * (reel ? 9 : 14)); if (cw < .05) cw = 0; crankBy(cw * dt); return cw * .2; }
  function crankBy(d) { G.crank += d; G.rotor += d * 4.4; tk += d; while (tk > .57) { tk -= .57; Snd.tic(cw, T); if ((bz = (bz + 1) % 3) === 0) buzz(4); } }

  // ---------- lancer : une trajectoire tracée d'avance, donc toujours propre ----------
  const fly = { a: V(), b: V(), d: 1, h: 3, m: 0 };
  function cast(p, side) { if (st !== 'ready') return; power = clamp(p, .06, 1); perfect = power > .9; notch = armed = peak = 0; go('whip'); rpT = 24; castYaw = yaw + clamp(side * .06, -.16, .16); Snd.whoosh(power); Snd.bail(1); buzz(12); kick = -.04 - power * .05; lines(.12 + power * .3); }
  function launch() {
    let R = perfect ? 64 : 11 + 44 * Math.pow(power, 1.15), q = 6; const dx = -Math.sin(castYaw), dz = -Math.cos(castYaw); while (q < R && lake(dx * (q + 2), dz * (q + 2)) > (q > 14 ? 4 : 2.4)) q += .5; R = Math.min(R, Math.max(8, q));
    fly.a.copy(lp); fly.b.set(dx * R, 0, dz * R); fly.d = .8 + R * .031; fly.h = 1.4 + R * .16; fly.k = Math.min(1, 15 / R); fly.m = 0; go('cast'); Snd.spool(1 + power); buzz(18); S.cast++;
    if (perfect) { hitstop(.07, 1); word('PARFAIT !', fly.b, 'big'); Snd.note(784); Snd.note(1175, .08); lines(.5); buzz([15, 25, 35]); } if (!CALM) slow = .6;
  }
  function flight(dt) {
    const q = Math.min(1, t / fly.d), e = 1 - Math.pow(1 - q, 1.35); c.copy(lp); lp.lerpVectors(fly.a, fly.b, e); lp.y = fly.a.y * (1 - q) + fly.h * 4 * q * (1 - q); lv.copy(lp).sub(c).divideScalar(Math.max(dt, .001)); fly.m += lv.length() * fly.k * dt; if (fly.m > .34 + t * .2) { fly.m = 0; Snd.peel(lv.length() * fly.k * 1.6); } G.spool = (G.spool || 0) - dt * lv.length() * fly.k * 2; L = tip.distanceTo(lp) + .15;
    if (q >= 1) { const fr = zoom(lp); lp.y = 0; lv.set(0, 0, 0); spray(lp.x, .02, lp.z, 14, 2.4, 1.1, .05 * fr); crown(lp.x, lp.z, .2 * fr, .26 * fr, .36); drop(lp.x, lp.z, .32 * Math.sqrt(fr), 1); Snd.plop(1); Snd.bail(0); buzz(15); punch = .35; L = G.tip0.distanceTo(lp) + .1; go('water'); rpT = 30; ryT = 0; still = 0; const m = metres(lp), rec = m > (S.far || 0) && S.cast > 2; S.far = Math.max(S.far || 0, m); save(); $('dist').textContent = m + ' m'; $('dist').className = 'pop' + (rec ? ' rec' : ''); if (rec) Snd.win(0); hunter(); }
  }

  // ---------- poisson ----------
  const zoom = p => 1 + Math.max(0, flat(p, EYE) - 3) * .075 + Math.max(0, flat(p, EYE) - 15) * .035, vis = () => 1 + (zoom(f.p) - 1) / (.6 + f.len * 1.1), tall = () => SP[f.k].h * f.len * vis(), EY = V(), gone = [];
  function clearFish() { if (f) { f.m.removeFromParent(); f = null; } }
  function hunter(wait = 0) {
    clearFish(); const r = Fish.roll(S.hook > 2 ? 0 : -.4, S.tk, S.ts, { amb: Look.id, far: metres(lp), rec: S.rec }), m = Fish.make(r.k); m.visible = false; scene.add(m); let x, z, i = 0; do { const w = Math.random() * 6.28, d = (3.6 + Math.random() * 1.8) * Math.sqrt(gz); x = lp.x + Math.sin(w) * d; z = lp.z + Math.cos(w) * d; } while (lake(x, z) < 1.4 && i++ < 20);
    f = { ...r, tr: triche(), m, p: new V3(x, -.5, z), v: V(), h: new V3(1, 0, 0), s: 'wait', t: 0, wait: wait || rnd(.9, 2.4), mood: 0, ph: 0, roll: 0, miss: 0, sc: 1, hov: SP[r.k].up || 0, cp: SP[r.k].cp, inert: SP[r.k].cp === 'lourd' };
  }
  function turn(w, k) { a.copy(w); if (a.lengthSq() < 1e-6) return; f.h.lerp(a.normalize(), Math.min(1, k)); if (f.h.lengthSq() < 1e-4) f.h.copy(a); f.h.normalize(); }
  // nage à plat, à une hauteur voulue : le poisson reste toujours lisible
  function swim(dt, want, acc, y) { f.v.x += (want.x - f.v.x) * Math.min(1, acc * dt); f.v.z += (want.z - f.v.z) * Math.min(1, acc * dt); f.v.y = 0; f.p.addScaledVector(f.v, dt * gz); f.p.y += (y - f.p.y) * ease(dt, 6); if (f.v.lengthSq() > .02) turn(f.v, dt * 7); }
  function poseFish(dt, amp, sc = 1) { const U = f.m.userData.u, sp = f.v.length() / Math.max(.3, f.len); f.ph += dt * (3.5 + sp * 3 + amp * 24); U.uP.value = f.ph; U.uA.value = lerp(U.uA.value, .05 + Math.min(.1, sp * .012) + amp * .2, ease(dt, 16)); const uq = SP[f.k].up; if (uq) { X.set(Math.sin(f.ph * .13) * .13, 1, Math.cos(f.ph * .1) * .1).normalize(); Z.set(-f.p.x + f.h.x * 2, 0, -f.p.z + f.h.z * 2).normalize(); Y.crossVectors(Z, X).normalize(); Z.crossVectors(X, Y); } else { X.copy(f.h); Y.set(0, 1, 0); if (Math.abs(X.y) > .96) Y.set(0, 0, 1); Z.crossVectors(X, Y).normalize(); Y.crossVectors(Z, X); } M.makeBasis(X, Y, Z); f.m.quaternion.setFromRotationMatrix(M); if (f.roll) f.m.rotateX(f.roll); f.m.position.copy(f.p); if (uq) f.m.position.y += f.hov * f.len * vis() * sc; f.m.visible = !(f.inv > 0); f.m.scale.setScalar(f.len * vis() * sc); }
  function trail(dt, k = 1) { const s = f.v.length(); k *= lerp(Math.min(1, Math.pow(1 / Math.max(1, s * gz), 1.6)), 1, smooth(18, 32, near())); if (s > .35) drop(f.p.x, f.p.z, (.12 + f.len * .14) * Math.sqrt(zoom(f.p)), .014 * Math.min(4, s) * k * (.7 + f.len)); return s; }
  const burst = (p, k) => { k = Math.min(k, .85); const z = zoom(p), v = Math.sqrt(z); spray(p.x, .03, p.z, 10 + k * 16 | 0, (3 + k * 1.6) * v, (1.3 + k) * v, (.055 + k * .035) * z); crown(p.x, p.z, (.26 + k * .36) * z, (.2 + k * .34) * z, .4 + k * .12); drop(p.x, p.z, (.36 + k * .3) * v, 1.4); };
  function stalk(dt) {
    f.t += dt; const d = flat(f.p, lp), hh = tall(); let sc = 1;
    if (f.s === 'wait') { if (f.t > f.wait * (f.inert ? 1.6 : 1)) { if (f.inert) { f.p.copy(lp); f.miss = 1; return strike(); } f.s = 'come'; f.t = 0; } return; }
    if (f.s === 'come') { b.copy(lp).sub(f.p).setY(0).setLength(clamp(d, .7, 2.6)); swim(dt, b, 3, -.62 * hh); wk = trail(dt, 1.6); if (d < .7 + f.len * vis() * .55) { f.s = 'look'; f.t = 0; f.side = Math.random() < .5 ? 1 : -1; f.need = rnd(.8, 1.35); } }
    else if (f.s === 'look') { // il sort les yeux de l'eau et tourne autour du leurre
      const an = Math.atan2(f.p.x - lp.x, f.p.z - lp.z) + f.side * .5, r = .5 + f.len * vis() * .5; b.set(lp.x + Math.sin(an) * r, 0, lp.z + Math.cos(an) * r).sub(f.p).setY(0); b.setLength(Math.min(1.3, b.length() * 2.2)); swim(dt, b, 4, -.16 * hh); turn(c.copy(lp).sub(f.p).setY(0), dt * 5); wk = trail(dt); const m = lv.length(); f.mood += dt * (m > .2 && m < 1.7 ? .45 : .2); if (f.mood > f.need) { f.s = 'rush'; f.t = 0; } }
    else if (f.s === 'rush') { b.copy(lp).sub(f.p).setY(0); if (f.t < .3) { b.setLength(-1.2); swim(dt, b, 8, -.5 * hh); turn(c.copy(lp).sub(f.p).setY(0), dt * 14); } else { b.setLength(6.5); swim(dt, b, 14, -.1 * hh); wk = trail(dt, 3); sc = 1.1; if (d < .3 * gz || f.t > 1.6) return strike(); } }
    poseFish(dt, f.s === 'rush' ? .5 : 0, sc); Fish.face(f.m, dt, { open: f.s === 'rush' && f.t > .3 ? 1.5 : f.s === 'look' ? .3 : .1, wide: f.s === 'come' ? 0 : 1, look: EY.set(.75, .1, .55) });
    a.copy(f.p).setY(.15 + hh * .75); bubble(a, f.s === 'come' ? (f.t < 1.1 ? '!' : '') : f.s === 'look' ? (f.mood > f.need * .75 ? '' : '?') : '!!');
  }
  let rpB = 0;
  function strike() {
    const k = clamp(f.len, .3, 1.2); bubble(lp, '');
    if (S.hook > 1 && !f.miss && Math.random() < .2) { f.miss = 1; burst(lp, k * .4); Snd.splash(.8); buzz(25); lv.set(rnd(-1, 1), 1.9, rnd(-1, 1)); shake = .3; f.s = 'look'; f.t = 0; f.mood = f.need * .45; f.v.multiplyScalar(.3); word('RATÉ !', lp, 'red'); Snd.boing(); return; }
    burst(lp, k); Snd.boom(k); buzz([30, 20, 60]); slow = CALM ? 1 : .32; shake = .8; lines(.45); hitstop(.1, 1); f.s = 'bite'; f.t = 0; f.p.copy(lp); f.v.set(f.v.x * .2, 3.3, f.v.z * .2); f.dash = new V3(rnd(-.7, .7), 0, -1).normalize(); f.h.set(f.h.x, 1.1, f.h.z).normalize(); rpB = rpT; go('bite');
  }
  function biting(dt) {
    f.t += dt; const wet = f.p.y < -.1 * tall() && f.v.y < 0; if (wet) { if (!f.in) { f.in = 1; burst(f.p, f.len * .5); Snd.splash(.5); } f.v.set(f.dash.x * 1.5, 0, f.dash.z * 1.5); f.p.y = -.12 * tall(); } else f.v.y -= 9.8 * dt; f.p.addScaledVector(f.v, dt * gz); turn(b.copy(f.v), dt * 7); poseFish(dt, .8); Fish.face(f.m, dt, { open: Math.abs(Math.sin(f.t * 12)), wide: 1, look: EY.set(.1, .1, .95) }); trail(dt, 2); lp.copy(f.p); T = .35 + Math.abs(Math.sin(f.t * 9)) * .35; rpB = Math.min(rpB, rpT);
    if (reel && f.t > .3 || fing.down && rpT - rpB > 9) hook(); else if (f.t > 2.6) lose(f.inert ? 'Décroché !' : 'Il a recraché !');
  }
  function hook() {
    const net = f.t < .45 && !reel; combo = his = pkS = 0; S.hook++; Object.assign(f, { s: 'run', t: 0, dur: rnd(1.6, 2.4), out: 1, lat: Math.random() < .5 ? 1 : -1, air: 0, spin: 0, fury: 0, fu: [.7, .36], th: 0, far: near() }); f.st = f.max = (20 + Math.sqrt(Math.min(f.kg, 90)) * 8) * (f.inert ? .2 : f.cp === 'tank' ? 1.35 : 1); f.cd = rnd(3, 4.5); f.zw = f.zt = f.inv = f.puff = f.dan = 0; f.dodo = f.cp === 'dort' ? 6 : 0; if (f.inert) { f.s = 'rest'; f.dur = 99; f.fu = []; } f.F = clamp(.74 + Math.sqrt(f.kg) * .24 * SP[f.k].f, .95, 1.62); L = G.tip0.distanceTo(f.p) - .35; T = strain = slack = ko = ctr = 0; hs = .8; hn = 3; kick = .08; Snd.hook(); buzz([12, 18, 45]); shake = .6; hitstop(.11, 1); stars(f.p, 8, .16 * zoom(f.p)); lines(.35); go('fight'); if (reel || !fing.down) rpT = 60; if (net) { f.st -= f.max * .07; ko = .8; bravo('PILE POIL !', f.p, 1); } else word(f.inert ? 'C’EST LOURD…' : f.dodo ? 'RON… PCHI…' : f.kg > 4.5 ? 'OH, DU GROS !' : 'TCHAK !', f.p, f.kg > 4.5 && !f.dodo ? 'big red' : 'big'); if (f.kg > 4.5) Snd.creak(1);
  }
  function lose(msg, broke) { const g = f; f = null; if (g) { g.t = 0; g.v.set(rnd(-.6, .6), -.35, -1).setLength(2.8); g.h.copy(g.v).normalize(); gone.push(g); } T = strain = slip = 0; buzz(broke ? 60 : 30); say(msg, 1700); lp.y = 0; lv.set(0, 0, 0); go(broke ? 'broke' : 'water'); if (broke) Snd.snap(); else { L = G.tip0.distanceTo(lp) + .1; Snd.splash(.4); hunter(rnd(2.5, 4)); } }

  // ---------- combat ----------
  function fight(dt) {
    f.t += dt; const kg = f.kg, hv = .3 + .7 * heft(kg), hh = tall(), D = u.copy(G.tip0).sub(f.p).length(); u.divideScalar(D); const s = (D - L) / gz, DRAG = .98; T = clamp(s, 0, 2.2); slip = 0; wk = 0;
    if (T > DRAG) { slip = (T - DRAG) * 7.5; L += slip * dt * gz; G.spool = (G.spool || 0) - slip * dt * 16; if ((bzD -= dt) < 0) { bzD = .11; buzz(9); } }
    if (comboT > 0 && (comboT -= dt) <= 0) combo = 0; if (f.st <= 0 && !f.cuit) { f.cuit = 1; f.fury = 0; ko = 0; word(f.inert ? 'ÇA VIENT !' : 'IL EST CUIT !', f.p, 'big vert'); stars(f.p, 12, .18 * zoom(f.p)); [523, 659, 784, 1047].forEach((n, i) => Snd.note(n, i * .06)); buzz([20, 30, 20, 30, 50]); hitstop(.12, 1); burst(f.p, f.len * .4); }
    const tired = f.st <= 0, vig = tired ? .16 : .55 + .45 * f.st / f.max, R = near(); f.st -= dt * (T * 1 + .16 + Math.max(0, t - 40) * .1);
    L = Math.max(.9, L - wind(dt, clamp(1.14 - T * .84, .08, 1)) * (tired ? 1.55 : .52) * (1 + .45 * smooth(38, 62, rp)) * dt * gz); if (reel) { S.reel += dt; S.hold += dt; }
    if (reel && slip > .05) strain += dt * (.5 + (T - .9) * 1.5) * (.5 + .5 * hv) * (f.cp === 'coupe' ? 1.4 : 1); else strain = Math.max(0, strain - dt * .85); pkS = Math.max(pkS, strain); if (strain > .3 && (sbz -= dt) < 0) { sbz = .16; buzz(18); shake = Math.max(shake, .15 + strain * .25); } if (strain < .12) { if (pkS > .7) { word('OUF !', f.p, 'big'); Snd.note(659); Snd.note(988, .08); } if (pkS > .3) combo = 0; pkS = 0; } if (strain > 1.05) { word('CRAC !', f.p, 'red big'); return lose('Cassé !', 1); }
    if (rv > 25 && T > .12 && fing.down) { L = Math.max(.9, L - rv * dt * .011 * gz); f.st -= dt * .5; S.pump += dt; his += rv * dt; } else if (rv < 5) his = 0; // pomper : lever la canne le ramène et le fatigue
    upT -= dt; if (his > 20 && upT < 0 && !f.air) { his = -99; upT = 1.7; const z = zoom(f.p), q = Math.sqrt(z); f.v.x += u.x * 2.6; f.v.z += u.z * 2.6; spray(f.p.x, .05, f.p.z, 12, 2.6 * q, 1.8 * q, .045 * z); drop(f.p.x, f.p.z, .3 * q, 1.1); Snd.whoosh(.25); Snd.splash(.35); buzz(22); punch = Math.max(punch, .5); if (!tired && (f.s === 'rest' || ko > 0)) { f.st -= f.max * .015; bravo('HISSE !', f.p, .6); } }
    if (s < -.4 && !reel) { slack += dt; if (slack > 4 && !tired) return lose('Décroché !'); } else slack = Math.max(0, slack - dt * 2);
    if (f.air) return leapFish(dt, D); pouvoir(dt, tired, R); if (st !== 'fight') return;
    // coups de tête, sentis dans la canne
    if (!tired && !f.inert && !f.dodo && ko <= 0 && (hs -= dt * (f.cp === 'frappe' ? 2.2 : 1)) < 0) { if (hn > 0) { hn--; hs = rnd(.11, .16); if (f.cp === 'frappe' && hn === 0) { word('PAF !', f.p, 'red big'); Snd.cri('paf'); stars(f.p, 4, .14 * zoom(f.p)); shake = .4; } G.qv.addScaledVector(u, -(1.6 + hv * 5)); G.qv.y -= 1 + hv * 3; Snd.knock(hv); buzz(10 + hv * 26 | 0); shake = Math.max(shake, .08 + hv * .18); rv -= 14 * hv; } else { hn = 2 + Math.random() * (2 + hv * 3) | 0; hs = f.s === 'run' ? rnd(.35, .9) : rnd(.8, 2); } }
    if (!tired && !f.dodo && ko <= 0 && f.st / f.max < f.fu[0]) { f.fu.shift(); Object.assign(f, { s: 'run', t: 0, dur: rnd(2, 2.8), fury: 1, out: 1.2, lat: -f.lat }); word(f.reveil ? 'IL SE RÉVEILLE !' : 'IL SE DÉBAT !', f.p, 'red big'); f.reveil = 0; burst(f.p, f.len * .8); Snd.splash(1); Snd.boom(.5); lines(.5); shake = .7; hitstop(.09, .8); buzz([40, 30, 40, 30, 60]); hs = .1; hn = 5; }
    if (f.t > f.dur) { f.t = 0; if (!tired && ko <= 0 && R > 5 && !f.puff && !f.dodo && !f.inv && SP[f.k].jump > 0 && Math.random() < .12 + SP[f.k].jump * .6) { f.air = 1; yank = 0; rpAir = rpT; f.spin = rnd(-6, 6); f.v.set(-u.z * f.lat * 1.2, rnd(3.6, 4.7) / (1 + Math.min(kg, 110) * .012), u.x * f.lat * 1.2); f.p.y = 0; burst(f.p, f.len * .5); Snd.splash(.7); buzz(15); if (!CALM) slow = .5; return; } if (f.s === 'run' || tired) { f.s = 'rest'; f.fury = 0; f.dur = rnd(.7, 1.5) * (tired ? 1.5 : 1); } else { f.s = 'run'; f.dur = rnd(1.6, 2.9) * (f.cp === 'zigzag' ? .6 : 1); f.lat = Math.random() < (f.cp === 'zigzag' ? .95 : .75) ? -f.lat : f.lat; const o = Math.random(); f.out = o < .45 ? .35 : o < .88 ? 1 : -.35; if (R < 8) f.out = 1.3; Snd.splash(.35); } }
    const running = f.s === 'run' && ko <= 0 && !f.puff && !f.dodo && !f.inert; X.set(-u.x, 0, -u.z).normalize(); c.copy(X).multiplyScalar(f.out * .8); c.x += -X.z * f.lat; c.z += X.x * f.lat; if (lake(f.p.x, f.p.z) < 1.8 || R > Math.max(19, f.far + 7) || Math.abs(Math.atan2(f.p.x, -f.p.z)) > .97) c.set(-f.p.x * .3, 0, -10 - f.p.z); else if (R > 20 && [.5, .65, .8, .92].some(q => lake(f.p.x * q, f.p.z * q) < 5)) c.set(-f.p.x, 0, -f.p.z * .15); c.normalize();
    // contre : la canne penchée à l'opposé de sa course
    if (ko > 0) { ko -= dt; if (Math.random() < dt * 5) stars(a.copy(f.p).setY(.3), 1, .12 * zoom(f.p)); } const bon = running ? clamp(ry * (f.lat > 0 ? -1 : 1) / 36, -1, 1) : 0; if (bon > .5 && T > .15) { ctr += dt; S.side += dt; f.st -= dt * .7; f.need = f.fury ? 2.1 : f.cp === 'zigzag' ? 1 : 1.5; if (Math.random() < dt * 9) { a.copy(f.p); spray(a.x, .05, a.z, 2, 1.6, 1.2, .035 * zoom(f.p)); } if (ctr > f.need) { ctr = 0; ko = 1.3; f.fury = 0; f.st -= f.max * .035; S.ctr++; bravo('RETOURNÉ !', f.p, .9); burst(f.p, f.len * .5); stars(f.p, 9, .16 * zoom(f.p)); Snd.boing(); Snd.splash(.5); buzz([15, 20, 30]); shake = .3; } } else ctr = Math.max(0, ctr - dt * 1.5);
    const A = 6.4 / (1 + Math.min(kg, 95) * .03), F = f.F * vig * (ko > 0 ? .02 : running ? (R < 7 ? 1.5 : 1.3) * (f.fury ? 1.3 : 1) * (1 - bon * .28) : .3), k = T * A * (tired ? 1.25 : 1); f.v.x += (c.x * F * A + u.x * k - f.v.x * 2.15) * dt; f.v.z += (c.z * F * A + u.z * k - f.v.z * 2.15) * dt; f.v.y = 0; f.p.x += f.v.x * dt * gz; f.p.z += f.v.z * dt * gz;
    const y = ko > 0 || tired ? -.05 * hh : (running ? -.13 : -.06) * hh; const haut = .24 * hh * smooth(12, 35, R); f.p.y += (y + haut + Math.sin(f.ph * .5) * .05 * hh - f.p.y) * ease(dt, 7);
    b.copy(c).multiplyScalar(F * 1.2).addScaledVector(u, T * .7 + .05).setY(0); turn(b, dt * (4 + F * 3)); f.roll = lerp(f.roll, ko > 0 ? 2.7 : tired ? 1.05 : f.dan > 0 ? f.roll + 1.6 : running ? Math.sin(t * 13) * (f.fury ? .9 : .45) : 0, ease(dt, ko > 0 || running || f.dan > 0 ? 9 : 3)); if (f.dan <= 0) f.roll %= 6.28318; f.hov = lerp(f.hov, (SP[f.k].up || 0) * (f.cp === 'vole' && (ko > 0 || tired) ? .42 : 1), ease(dt, 3)); f.sc = lerp(f.sc, f.puff > 0 ? 1.75 : 1, ease(dt, f.puff > 0 ? 9 : 5)); poseFish(dt, clamp(F * .5 + T * .15, 0, .95) * (tired || f.puff > 0 ? .5 : f.inert ? .15 : 1), f.sc); Fish.face(f.m, dt, { shut: f.dodo ? 1.4 : 0, open: f.dodo ? .15 : f.puff > 0 ? .05 : ko > 0 ? .9 : .35 + Math.abs(Math.sin(t * 7)) * .6, wide: running || f.puff > 0 || f.zw > 0 ? 1 : f.dodo ? 0 : .3, dizzy: ko > 0, look: SP[f.k].up ? EY.set(.05, .1, .95) : EY.set(.2, .5, .7) });
    G.heat = clamp((G.heat || 0) + dt * (slip > .5 ? .9 : -.8), 0, 1); if (slip > .5 && running && kg > 2) lines(.12);
    wk = trail(dt, 2.2); if (running && (f.th -= dt) < 0) { f.th = f.fury ? .28 : rnd(.45, .8); a.copy(f.p).addScaledVector(f.h, -f.len * vis() * .7); const z = zoom(f.p), q = Math.sqrt(z); spray(a.x, .05, a.z, 9 + f.len * 8 | 0, 2.6 * q, 1.7 * q, .045 * z); crown(a.x, a.z, .16 * z, .17 * z, .3); drop(a.x, a.z, .24 * q, .9); Snd.splash(.18 + f.len * .15); }
    if (running && Math.random() < dt * 8) { a.copy(f.p).addScaledVector(f.h, -f.len * vis() * .85); spray(a.x, .03, a.z, 4, 1.8, .8, .035 * zoom(f.p)); drop(a.x, a.z, .18, .5); }
    if (R < 5.7 && (tired || f.st < f.max * .35) || R < 4.7 || tired && L < 2.7) lift();
  }
  let bzD = 0;
  // les capacités : chacune se voit venir, aucune n'est imparable
  function pouvoir(dt, tired, R) {
    if (f.dan > 0) f.dan -= dt; if (f.inv > 0 && ((f.inv -= dt) <= 0 || tired)) { f.inv = 0; burst(f.p, f.len * .5); smokes(f.p); word('COUCOU !', f.p, 'big'); Snd.splash(.5); Snd.cri('pouf'); }
    if (f.puff > 0 && ((f.puff -= dt) <= 0 || tired)) { f.puff = 0; word('PFFFT !', f.p, 'big'); Snd.cri('pfff'); f.v.addScaledVector(u, -4); f.s = 'run'; f.t = 0; f.dur = 1.2; f.lat = -f.lat; burst(f.p, f.len * .5); }
    if (f.dodo) { f.dodo = Math.max(0, f.dodo - dt * (reel ? 1 : .6)); if (Math.random() < dt * .9) word('Zzz', f.p); if (!f.dodo) { f.reveil = 1; f.fu = [2, .4]; } return; }
    if (f.zw > 0) { stars(a.copy(f.p).add(b.set(rnd(-.4, .4), rnd(.1, .6), 0)), 1, .1 * zoom(f.p)); if ((f.zw -= dt) <= 0) { Snd.cri('zap'); flash(); shake = .6; buzz([30, 15, 30, 15, 60]); if (reel || cw > 2) { strain += .5; word('AÏE !', f.p, 'red big'); } else { f.st -= f.max * .05; bravo('BIEN VU !', f.p, .7); } } return; }
    if (tired || ko > 0 || f.fury || (f.cd -= dt) > 0) return; f.cd = rnd(5, 7.5); const p = f.cp;
    if (p === 'zap') { f.zw = 1.05; word('BZZZ…', f.p, 'big'); Snd.cri('gres'); buzz([10, 40, 10, 40, 10]); }
    else if (p === 'encre') { word('PLOUTCH !', f.p, 'big'); Snd.splat(); encre(7); buzz(40); shake = .3; }
    else if (p === 'gonfle') { f.puff = 2.8; f.s = 'rest'; f.t = 0; f.dur = 9; word('POUF !', f.p, 'big'); Snd.cri('gonf'); buzz(30); }
    else if (p === 'disp') { f.inv = 1.5; smokes(f.p); word('DISPARU !', f.p, 'big'); Snd.cri('pouf'); f.s = 'run'; f.t = 0; f.dur = 2.2; f.lat = -f.lat; }
    else if (p === 'danse') { f.dan = 2; word('DANSE !', f.p, 'big'); Snd.cri('disco'); confetti(10); for (let i = 0; i < 3; i++) stars(f.p, 4, .15 * zoom(f.p)); }
    else f.cd = 9;
  }
  const smokes = p => { const z = zoom(p); for (let i = 0; i < 9; i++) W.smoke(new V3(p.x + rnd(-.4, .4) * z * .6, .15 + Math.random() * .3 * z, p.z + rnd(-.2, .2)), 1, .16 * z); stars(p, 5, .13 * z); };
  const sec = () => { for (const d of document.querySelectorAll('#lens .en')) d.remove(); };
  const flash = () => { lines(.3); linT = CALM ? 0 : linT; }, encre = n => { sec(); for (let i = 0; i < n; i++) { const d = document.createElement('i'), s = 44 + Math.random() * 100; d.className = 'en'; d.style.cssText = `left:${Math.random() * 88 - 4}%;top:${8 + Math.random() * 56}%;width:${s}px;height:${s * rnd(.8, 1.2)}px;animation-delay:${Math.random() * .25}s`; $('lens').append(d); setTimeout(() => d.remove(), 3700); } };
  function leapFish(dt, D) { // en l'air : un coup sec le fait voler vers toi
    f.v.y -= 9.8 * dt; L = Math.min(L, D + .15); rpAir = Math.min(rpAir, rpT); Fish.face(f.m, dt, { open: 1.2, wide: 1, look: EY.set(Math.sin(t * 9) * .5, .3, .7) });
    if (!yank && fing.down && rpT - rpAir > 13) { yank = 1; S.yank++; const ay = Math.max(f.v.y, 3.6), q = Math.min(near() * .35, 3.6) / (2 * ay / 9.8); a.set(-f.p.x, 0, -f.p.z).setLength(q); f.v.set(a.x, ay, a.z); f.spin = f.spin > 0 ? 14 : -14; f.st -= f.max * .14; bravo('HOP LÀ !', f.p, 1); stars(f.p, 6, .16 * zoom(f.p)); Snd.whoosh(.8); Snd.boing(); buzz([20, 20, 40]); kick = .1; lines(.4); if (!CALM) slow = .4; }
    f.p.addScaledVector(f.v, dt * gz); f.roll += dt * f.spin; turn(b.copy(f.v), dt * 5); poseFish(dt, 1); if (Math.random() < dt * 30) spray(f.p.x, f.p.y, f.p.z, 1, .6, .5, .03 * zoom(f.p));
    if (f.p.y < 0 && f.v.y < 0) { f.air = 0; f.roll %= 6.28318; f.v.multiplyScalar(.4); f.v.y = 0; burst(f.p, f.len * .7); Snd.splash(clamp(.4 + f.len * .6, .5, 1)); buzz(20); shake = .25; if (yank) ko = 1.3; L = Math.min(L, G.tip0.distanceTo(f.p)); f.s = 'rest'; f.t = 0; f.dur = rnd(.7, 1.3); }
  }

  // ---------- hors de l'eau : il pend au bout du fil, devant toi ----------
  const hp = V(), hq = new THREE.Quaternion(), from = V(), fq = new THREE.Quaternion(), pd = { x: 0, vx: 0, r: 0, vr: 0 }; let yawH = 0, splat = 0, slapT = 1, fl = 0, LT = 1;
  function hang() { const k = f.len, fr = lerp(.36, .6, clamp((k - .28) / 1, 0, 1)), n = clamp(k * Math.max(1, (SP[f.k].wd || 1) * (W.w < W.h ? 1 : .8)) / (2 * Math.tan(W.fov * rad / 2) * fr), .42, 2.6), hx = n * Math.tan(W.fov * rad / 2); a.set(-hx * Math.min(.3, W.w / W.h * .42) + pd.x * k * .25, hx * .47, -n); hp.copy(a).applyQuaternion(cam.quaternion).add(cam.position); X.set(-pd.x * .5, 1, .04).normalize(); Z.set(Math.sin(.35 + pd.r), 0, Math.cos(.35 + pd.r)); Y.crossVectors(Z, X).normalize(); Z.crossVectors(X, Y); M.makeBasis(X, Y, Z); hq.setFromRotationMatrix(M).premultiply(cam.quaternion); }
  function sway(dt) { pd.vx += (-pd.x * 26 - pd.vx * 1.3) * dt; pd.x += pd.vx * dt; pd.vr += (-pd.r * 16 - pd.vr * 2.4) * dt; pd.r = clamp(pd.r + pd.vr * dt, -.95, .6); }
  function poke() { pd.vx += (fing.x > W.w / 2 ? -1 : 1) * 1.6 + rnd(-.5, .5); pd.vr += rnd(-4, 4); fl = .5; Snd.slap(); buzz(12); }
  function lift() { yawH = yaw; go('lift'); bubble(f.p, ''); sec(); f.inv = f.dodo = f.puff = 0; f.m.visible = true; splat = !CALM && !SP[f.k].mk && S.hook > 2 && f.len < .72 && Math.random() < .3 ? 1 : 0; T = strain = slip = 0; f.air = 0; from.copy(f.p); fq.copy(f.m.quaternion); f.s0 = f.m.scale.x; burst(f.p, f.len * .6); Snd.splash(.9); Snd.zip(); buzz([15, 30, 25]); word('HOP !', f.p, 'big'); pd.x = 0; pd.vx = 2.6; pd.r = 0; pd.vr = 3; }
  function lifting(dt) {
    const q = Math.min(1, t / LT); hang(); if (splat) hp.set(-.02, .16, -.5).applyQuaternion(cam.quaternion).add(cam.position); f.p.lerpVectors(from, hp, smooth(0, 1, q)); f.p.y = lerp(from.y, hp.y, 1 - Math.pow(1 - q, 2.4)) + Math.sin(q * 3.1416) * .55; f.m.quaternion.copy(fq).slerp(hq, smooth(.1, .8, q)); if (q < .8) f.m.rotateX(smooth(.8, 0, q) * 6.283); f.m.scale.setScalar(lerp(f.s0, f.len, smooth(0, .7, q))); f.m.position.copy(f.p); f.ph += dt * 30; f.m.userData.u.uP.value = f.ph; f.m.userData.u.uA.value = .2; Fish.face(f.m, dt, { open: 1.2, wide: 1, look: EY.set(.2, .2, .9) }); if (Math.random() < dt * 40) spray(f.p.x, f.p.y, f.p.z, 1, .1, .2, .02);
    if (q === 1) { f.m.removeFromParent(); hands.add(f.m); if (splat) { go('splat'); Snd.splat(); buzz([60, 20, 30]); shake = .7; lens(9); word('SPLAF !', a.copy(from), 'big'); } else show(); }
  }
  function splatting(dt) { const q = t / .95, w = 1 + Math.sin(t * 38) * Math.exp(-t * 7) * .3, K = .3; hang(); Fish.face(f.m, dt, { open: 1.4, wide: 1, look: EY.set(0, 0, .95) }); a.set(.03, .06 - Math.pow(Math.max(0, q - .35), 2) * .22, -.27).applyQuaternion(cam.quaternion).add(cam.position); X.set(.9, .3, 0).normalize(); Z.set(0, 0, 1); Y.crossVectors(Z, X); M.makeBasis(X, Y, Z); f.m.quaternion.setFromRotationMatrix(M).premultiply(cam.quaternion); f.m.position.copy(a); f.m.scale.set(K * w, K / w, K * .16); f.m.translateX((SP[f.k].snout ? .2 : .14) * K); f.ph += dt * 24; f.m.userData.u.uP.value = f.ph; f.m.userData.u.uA.value = .15; if (q > 1) { pd.vx = 3; pd.vr = 9; show(); } }
  const fmt = Bestiaire.fmt;
  function show() { go('hold'); const r = S.rec[f.k], nw = !r, best = !f.tr && (!r || f.kg > r.kg), kg = f.kg; if (!f.tr && nw) S.neuf = [...(S.neuf || []), f.k]; if (!f.tr) S.rec[f.k] = { n: (r ? r.n : 0) + 1, kg: Math.max(kg, r ? r.kg : 0) }; save(); Bestiaire.badge(); Snd.cri(SP[f.k].cri); const sp = SP[f.k], msg = sp.msg ? MSG[sp.msg][Math.random() * MSG[sp.msg].length | 0] : ''; f.nw = nw && !f.tr; $('nm').textContent = SP[f.k].n; $('kg').textContent = fmt(0); $('sub').textContent = msg ? msg : f.tr ? sp.say.replace(/([^.!?])$/, '$1.') + ' Triche : hors records.' : nw ? 'Bestiaire ' + Bestiaire.nb() + ' / ' + Bestiaire.total + '. ' + sp.say : best ? 'Record battu ! Avant : ' + fmt(r.kg) : 'Ton record : ' + fmt(r.kg); $('sub').textContent = $('sub').textContent.replace(/ ([:!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); $('card').hidden = false; $('card').classList.toggle('best', best); lines(.4); slapT = 1.9; slam = 0; tickN = 0; f.best = best; const q = f.q, n = q < .17 ? 0 : q < .38 ? 1 : q < .7 ? 2 : q < .95 ? 3 : 4; f.cls = n; $('tam').textContent = ['Riquiqui', 'Pas mal', 'Belle prise', 'Énorme', 'MONSTRE'][n]; $('tam').className = 't' + n; if (sp.r > 2) { $('tam').textContent = RAR[sp.r] + (n > 2 ? ' et énorme' : '') + ' !'; $('tam').className = 'r' + sp.r; f.cls = Math.max(n, 3); } $('card').classList.remove('slam'); CT = CALM ? .3 : .7 + n * .18; }
  let CT = 1; const COL = ['#ffd23a', '#ff5140', '#4fd06a', '#49c3f2', '#fff'];
  function confetti(n) { if (CALM) return; for (let i = 0; i < n; i++) { const d = document.createElement('i'); d.className = 'cf'; d.style.cssText = `left:${Math.random() * 100}%;background:${COL[i % 5]};--x:${rnd(-70, 70)}px;--a:${rnd(400, 1100)}deg;animation-delay:${Math.random() * .35}s;animation-duration:${rnd(1.5, 2.6)}s`; $('lens').append(d); setTimeout(() => d.remove(), 3100); } }
  function weigh() { const q = Math.min(1, t / CT), e = 1 - Math.pow(1 - q, 2.2), n = Math.floor(e * 14); $('kg').textContent = fmt(f.kg * e); if (n > tickN) { tickN = n; Snd.notch(n * .7); buzz(6); } if (q === 1 && !slam) { slam = 1; $('card').classList.add('slam'); Snd.boom(.2 + f.cls * .2); Snd.win(f.best ? 2 : f.cls > 2 ? 1 : 0); buzz([40, 40, 20, 40, 60]); shake = .3 + f.cls * .14; punch = .5 + f.cls * .12; pd.vx += 1.5; pd.vr += 3; fl = .6; if (f.best || f.nw || f.cls > 1) confetti(18 + f.cls * 10); if (f.cls > 2) lens(4); } }
  function holding(dt) {
    slapT -= dt; if (slapT < 0) { slapT = rnd(1.4, 3.2); fl = .55; pd.vx += rnd(-1.4, 1.4); pd.vr += rnd(-3, 3); Snd.slap(); buzz(10); } fl = Math.max(0, fl - dt); sway(dt); hang(); const k = ease(dt, 14), sq = fl ? 1 + Math.sin(t * 34) * .05 : 1 + Math.sin(t * 3) * .012; f.m.position.lerp(hp, k); f.m.quaternion.slerp(hq, k); a.set(f.len * sq, f.len / sq, f.len / sq); f.m.scale.lerp(a, k); f.ph += dt * (fl ? 40 : 5); f.m.userData.u.uP.value = f.ph; f.m.userData.u.uA.value = lerp(f.m.userData.u.uA.value, fl ? .24 : .035, ease(dt, 14)); Fish.face(f.m, dt, { open: fl ? 1.2 : Math.max(0, Math.sin(t * 5)) * .55, wide: fl ? 1 : 0, look: t % 4 < 2.6 ? EY.set(.05, -.05, .98) : EY.set(-.55, .3, .7) }); lp.copy(f.m.position); if (!slam) weigh();
  }
  function finish(keep) { if (st !== 'hold') return; $('card').hidden = true; f.m.removeFromParent(); scene.add(f.m); from.copy(f.m.position); fq.copy(f.m.quaternion); Snd.whoosh(.1); if (keep) S.kept++; save(); go(keep ? 'keep' : 'free'); }
  function leaving(dt) {
    const q = Math.min(1, t / .6), kp = st === 'keep'; if (kp) { a.copy(W.bucket.position); a.y += .34; } else a.set(-Math.sin(yawH) * 5.4, 0, -Math.cos(yawH) * 5.4); f.m.position.lerpVectors(from, a, q); f.m.position.y += Math.sin(q * 3.1416) * .3; X.copy(a).sub(from).setY(-1.2 + (1 - q) * 2).normalize(); Z.set(1, 0, 0).applyQuaternion(cam.quaternion); Y.crossVectors(Z, X).normalize(); Z.crossVectors(X, Y); M.makeBasis(X, Y, Z); hq.setFromRotationMatrix(M); f.m.quaternion.copy(fq).slerp(hq, smooth(0, .6, q)); f.m.scale.setScalar(kp ? lerp(f.len, Math.min(f.len, SP[f.k].up ? .42 : .7), q) : f.len * lerp(1, 1.12, q)); f.ph += dt * 30; f.m.userData.u.uP.value = f.ph; f.m.userData.u.uA.value = .2;
    if (q === 1) { if (kp) { bucketAdd(f.m, f.len); Snd.thud(); Snd.splash(.2); buzz(25); a.copy(W.bucket.position); spray(a.x, a.y + .3, a.z, 8, 1.6, .5, .02); f = null; } else { burst(a, clamp(f.len, .3, 1)); Snd.splash(.8); f.p.copy(a).setY(-.1); f.v.set(-Math.sin(yawH), -.12, -Math.cos(yawH)).multiplyScalar(2.2); f.h.copy(f.v).normalize(); f.roll = 0; f.t = 0; poseFish(dt, .3); gone.push(f); f = null; } ready(); tourne(); }
  }
  const stock = []; function bucketAdd(m, len) { if (stock.length > 4) stock.shift().m.removeFromParent(); m.removeFromParent(); W.bucket.add(m); const an = Math.random() * 6.28, l = Math.min(len, SP[m.userData.k].up ? .42 : .7); m.scale.setScalar(l); X.set(Math.sin(an) * .22, -1, Math.cos(an) * .22).normalize(); Z.set(Math.cos(an), 0, -Math.sin(an)); Y.crossVectors(Z, X).normalize(); Z.crossVectors(X, Y); M.makeBasis(X, Y, Z); m.quaternion.setFromRotationMatrix(M); m.position.set(-Math.sin(an) * .03, .05, -Math.cos(an) * .03); m.userData.u.uC.value = .3; stock.push({ m, t: Math.random() * 3, w: 1, f: .8 }); }
  function tourne() { if (S.amb === 'auto' && ++S.an >= 2) { S.an = 0; ambiance(Look.list[(Look.list.indexOf(S.ai) + 1) % Look.list.length]); } }
  function ready(len = .12) { clearFish(); go('ready'); rpT = 29; ryT = -4; armed = peak = notch = 0; T = load = 0; yawT = clamp(yaw, -.95, .95); L = len; if (len < .5) { lp.copy(tip).y -= len; lv.set(0, 0, 0); } }

  // ---------- leurre dans l'eau ----------
  function water(dt) {
    const D = u.copy(G.tip0).sub(lp).length(); u.divideScalar(D); if (!reel && cw < .1 && D < L) L = Math.max(D, L - dt * .7 * gz);
    L -= wind(dt, 1) * (f && (f.s === 'look' || f.s === 'rush') ? .6 : f && f.s === 'wait' && t > 5 ? 1.7 : 1) * dt * gz; if (reel) S.reel += dt * .3; const s = (D - L) / gz; T = clamp(s * .8, 0, .45);
    if (s > 0) { a.copy(u).setY(0).normalize().multiplyScalar(Math.min(5, s * 11)); lv.x += (a.x - lv.x) * Math.min(1, dt * 16); lv.z += (a.z - lv.z) * Math.min(1, dt * 16); L = Math.max(L, D - .35 * gz); } else { const k = Math.exp(-dt * 2.6); lv.x *= k; lv.z *= k; }
    const hv = Math.hypot(lv.x, lv.z); lv.y += (lp.y < .03 ? -lp.y * 70 - lv.y * 5 : -9.8) * dt; lp.x += lv.x * dt * gz; lp.z += lv.z * dt * gz; lp.y += lv.y * dt; popT -= dt; still = hv < .3 && !reel ? still + dt : 0;
    if ((rv > 70 || hv > 2.4 && !reel) && hv > .9 && popT < 0) { popT = .32; const k = clamp(hv / 3, .45, 1), z = zoom(lp); spray(lp.x, .03, lp.z, 8 + k * 10 | 0, 1.6 + k, .8, .035 * z); crown(lp.x, lp.z, .14 * z, .14 * z, .26); drop(lp.x, lp.z, .22 * Math.sqrt(z), .95 * k); Snd.pop(k); buzz(8); S.pop++; if (f) { if (f.s === 'wait') f.t += 1.1; if (f.s === 'look') f.mood += .42; } }
    if (hv > .12) drop(lp.x, lp.z, .09, Math.min(.12, hv * .06)); wk = hv * .5; if (f) stalk(dt); if (st !== 'water') return;
    if (flat(lp, EYE) < 3.5 || L < 1.7) { bubble(lp, ''); Snd.zip(); drop(lp.x, lp.z, .2, .5); lv.set(0, 1, 0); ready(Math.max(.6, tip.distanceTo(lp))); }
  }
  // ---------- vie du lac, seulement quand on ne pêche pas ----------
  let ambT = 2; const leap = { m: null, p: V(), v: V() };
  function life(dt) {
    ambT -= dt; if (ambT < 0) { ambT = rnd(1.1, 2.8); const q = yaw + rnd(-.45, .45), r = rnd(9, 20), x = -Math.sin(q) * r, z = -Math.cos(q) * r; if (st === 'ready' && lake(x, z) > 1.4) { if (Math.random() < .22 && !leap.m) { const k = Fish.roll(0, '', -1, { amb: Look.id, far: 20 }); if (k.len < .8 && !SP[k.k].mk) { leap.m = Fish.make(k.k); leap.m.scale.setScalar(k.len * 1.6); scene.add(leap.m); leap.p.set(x, 0, z); leap.v.set(rnd(-1.6, 1.6), rnd(3.4, 4.6), rnd(-.8, .8)); burst(leap.p, .1); Snd.splash(.22); } } else drop(x, z, .16, .6); } }
    if (leap.m) { leap.v.y -= 9.8 * dt; leap.p.addScaledVector(leap.v, dt); X.copy(leap.v).normalize(); Y.set(0, 1, 0); Z.crossVectors(X, Y).normalize(); Y.crossVectors(Z, X); M.makeBasis(X, Y, Z); leap.m.quaternion.setFromRotationMatrix(M); leap.m.position.copy(leap.p); leap.m.userData.u.uP.value += dt * 30; leap.m.userData.u.uA.value = .16; if (leap.p.y < -.1) { burst(leap.p, .15); Snd.splash(.25); leap.m.removeFromParent(); leap.m = null; } }
    for (let i = gone.length; i--;) { const g = gone[i]; g.t += dt; g.p.addScaledVector(g.v, dt); g.p.y = Math.min(-.1, g.p.y); g.m.position.copy(g.p); X.copy(g.h); Y.set(0, 1, 0); Z.crossVectors(X, Y).normalize(); Y.crossVectors(Z, X); M.makeBasis(X, Y, Z); g.m.quaternion.setFromRotationMatrix(M); g.m.userData.u.uP.value += dt * 22; g.m.userData.u.uA.value = .14; drop(g.p.x, g.p.z, .16, .05); if (g.t > 2) { g.m.removeFromParent(); gone.splice(i, 1); } }
    for (const s of stock) { s.t -= dt; if (s.t < 0) { s.t = rnd(2, 7) * s.w; s.w = Math.min(4, s.w + .4); s.f = .7; } s.f = Math.max(0, s.f - dt); const U = s.m.userData.u; U.uA.value = lerp(U.uA.value, s.f ? .26 : .01, ease(dt, 13)); U.uP.value += dt * 34; }
  }

  // ---------- textes : un seul message à la fois, toujours au même endroit ----------
  const proj = V(), px = p => { proj.copy(p).project(cam); return [(proj.x * .5 + .5) * W.w, (-proj.y * .5 + .5) * W.h]; };
  let sayT = 0; const say = (s, ms) => { const e = $('say'); e.textContent = s; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); sayT = ms / 1000; };
  const word = (s, p, cls = '') => { const [x, y] = px(p), e = document.createElement('b'), mg = Math.min(W.w / 2, 26 + s.length * (cls.includes('big') ? 15 : 12)); e.className = 'word ' + cls + (s.length > 11 ? ' lg' : ''); e.textContent = s; e.style.left = clamp(x, mg, W.w - mg) + 'px'; e.style.top = clamp(y - W.h * .13, W.h * .24, W.h * .42) + 'px'; e.style.setProperty('--r', rnd(-9, 9) + 'deg'); $('words').replaceChildren(e); setTimeout(() => e.remove(), 1000); };
  let mark = ''; const bubble = (p, k) => { const e = $('mark'); if (k !== mark) { mark = k; e.hidden = !k; e.dataset.m = k; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); if (k === '!') Snd.alert(); } if (k) { const [x, y] = px(p); e.style.transform = `translate(${x}px,${y}px)`; } };
  let tipK = null; function hint() {
    let k = '', s = '', hot = 0;
    if (st === 'ready' && S.cast < 3) { if (armed) { k = 'up'; s = 'Fouette vers le haut !'; } else if (t > .6) { k = 'down'; s = 'Tire vers le bas pour armer'; } }
    else if (st === 'water' && S.pop < 5 && still > .5 && t > 1.2) { k = 'twitch'; s = 'Petits coups vers le bas'; }
    else if (st === 'bite') { k = S.hook < 3 ? 'down' : ''; s = 'Ferre ! Tire vers le bas'; hot = 1; }
    else if (st === 'fight') { if (f.zw > 0) { s = 'Lâche tout !'; hot = 1; } else if (strain > .3) { s = 'Lâche, il tire trop fort !'; hot = 1; } else if (slack > 1) s = 'Mouline, ça se détend !'; else if (S.hold < 2.5 && !reel && slip < .05) s = 'Appuie en bas pour mouliner'; else if (S.pump < 1.6 && t > 4) { s = 'Lève la canne : tire vers le bas'; S.pump += .002; } }
    if (k + s === tipK) return; tipK = k + s; $('tip').textContent = s; $('tip').className = (s ? 'on' : '') + (hot ? ' hot' : ''); $('gf').hidden = !k; $('gf').dataset.k = k;
  }
  let linT = 0, linOn = 0; const lines = d => { if (!CALM) linT = Math.max(linT, d); };
  function lens(n) { for (let i = 0; i < n; i++) { const d = document.createElement('i'), s = 8 + Math.random() * 26; d.style.cssText = `left:${Math.random() * 96}%;top:${10 + Math.random() * 60}%;width:${s}px;height:${s * (1 + Math.random() * .4)}px`; $('lens').append(d); setTimeout(() => d.remove(), 2600); } }
  let hud = {}; const put = (k, v, fn) => { if (hud[k] !== v) { hud[k] = v; fn(v); } };

  // ---------- canne ----------
  function rodFrame(dt) {
    const rest = { ready: 29, water: 30, bite: 42, fight: 44, cast: 30, broke: 42 }[st]; if (!fing.down) { if (rest) rpT = lerp(rpT, rest, ease(dt, 3.2)); if (st !== 'ready') ryT = lerp(ryT, 0, ease(dt, 2.4)); } arrows(dt); fing.dy += dt; if (reel && fing.dy > .22 && grab()) rpT = lerp(rpT, Math.min(rpT, 33), ease(dt, .95)); // on redescend en moulinant
    if (st === 'lift' || st === 'splat' || st === 'hold') { rpT = 64; ryT = 9; } else if (st === 'keep' || st === 'free') { rpT = 44; ryT = 4; }
    load = lerp(load, st === 'fight' && !f.air ? Math.min(1.25, T * (.26 + .74 * heft(f.kg)) * 1.15) : st === 'hold' ? heft(f.kg) * .5 : 0, ease(dt, 9)); if (load > .5 && st === 'fight' && Math.random() < dt * (.6 + load * 2.4)) Snd.creak(load);
    const w = st === 'whip' ? 30 : 19, want = Math.max(Math.min(rpT, 10), rpT - load * (st === 'fight' ? 22 : 0)); rv += ((want - rp) * w * w - rv * w * 1.5) * dt; rp += rv * dt; rw += ((ryT - ry) * 260 - rw * 26) * dt; ry += rw * dt; lean = lerp(lean, st === 'fight' ? load * 20 * (ry < -6 ? -1 : 1) * (1 - Math.min(1, Math.abs(ry) / 40)) : 0, ease(dt, 5));
    const wide = W.w / W.h, bk = clamp((rp - 60) / 70, 0, 1), n = W.time.value, tr = CALM || st !== 'fight' ? 0 : Math.max(0, load - .45) * .006, k = cw * .00045, sd = st === 'ready' ? 0 : ry / SIDE; base.set(clamp(.05 + wide * .07, .082, .2) + bk * .03 + sd * (wide > 1 ? .05 : -.055) + Math.sin(n * 53 + 1) * tr + Math.sin(G.crank) * k, (wide > 1 ? -.165 : -.225) + bk * .1 - load * .045 + Math.sin(n * 61) * tr + Math.cos(G.crank) * k, -.7 + bk * .1 - load * .05).applyQuaternion(cam.quaternion).add(cam.position);
    // l'angle se compte depuis le regard : les mains restent toujours bien cadrées
    const y = yaw - (ry + lean) * rad, p = Math.min(2.2, (rp + Math.sin(G.crank) * cw * .035) * rad + (pit + .17) * (1 - bk)); dir.set(-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p));
    pull.set(0, -.045, 0); if (f && (st === 'fight' || st === 'bite')) pull.copy(f.p).sub(G.tip0).normalize().multiplyScalar(T * (1.05 + .9 * heft(f.kg))); else if (st === 'water') pull.copy(lp).sub(G.tip0).normalize().multiplyScalar(T * .6); else if (st === 'lift' || st === 'splat' || st === 'hold') pull.copy(st === 'hold' ? hp : lp).sub(G.tip0).normalize().multiplyScalar(.35 + heft(f.kg) * .8); Gear.step(dt, base, dir, pull); tip.copy(G.tip);
  }
  function dangle(dt) { lv.y -= 9.8 * dt; lv.multiplyScalar(Math.exp(-dt * 1.1)); lp.addScaledVector(lv, dt); a.copy(lp).sub(tip); const d = a.length(); if (d > L) { a.divideScalar(d); lp.copy(tip).addScaledVector(a, L); const v = lv.dot(a); if (v > 0) lv.addScaledVector(a, -v); } if (lv.length() > 9) lv.setLength(9); }
  function step(dt) {
    t += dt; gz = st === 'fight' || st === 'bite' ? far(f.p) : st === 'water' || st === 'cast' ? far(lp) : 1; rodFrame(dt); wk = 0; if (st !== 'fight') slip = 0;
    if (st === 'ready' || st === 'whip') { T = 0; const l = L; L += (.55 - L) * ease(dt, L > .7 ? 4.5 : 5); if (l > .75) { cw = 11; crankBy(cw * dt); } else cw *= Math.exp(-dt * 10); dangle(dt); if (st === 'whip' && (rp < 48 || t > .3)) launch(); }
    else if (st === 'cast') flight(dt); else if (st === 'water') water(dt); else if (st === 'bite') biting(dt); else if (st === 'fight') { fight(dt); if (f && st === 'fight') lp.copy(f.p); }
    else if (st === 'lift') { lifting(dt); lp.copy(f.m.position); } else if (st === 'splat') { splatting(dt); if (st === 'splat') lp.copy(tip).y -= .5; } else if (st === 'hold') holding(dt); else if (st === 'keep' || st === 'free') leaving(dt);
    else if (st === 'broke') { cw = 9; crankBy(cw * dt); if (t > 1.4) ready(); }
    if (st !== 'fight' && st !== 'water' && st !== 'broke' && st !== 'ready') cw *= Math.exp(-dt * 10); life(dt); W.drip(dt);
  }

  // ---------- caméra ----------
  const camOff = V(), camV = V(); let rise = 0;
  function look(dt) {
    const wide = W.fov, tall_ = W.w < W.h; let ax = yawT, ay = -.17, wf = wide, r = 5, up_ = 0; const q = st === 'fight' || st === 'bite' ? f.p : st === 'water' || st === 'cast' ? lp : null;
    if (q) { const d = Math.max(3, flat(q, EYE)), span = st === 'fight' ? 3.5 + f.len * 1.7 : st === 'bite' ? 4 : f && (f.s === 'look' || f.s === 'rush') ? 4 : 5; ax = Math.atan2(-q.x, -q.z); const z = smooth(15, 55, d); wf = clamp(2 * Math.atan(span / (tall_ ? 1.5 : 2.1) / d) / rad, tall_ ? lerp(28, 26, z) : lerp(17, 15, z), wide); if (st === 'cast') wf = lerp(wide - 4, wf, smooth(.35, 1, t / fly.d)); if (st === 'fight' && f.air) wf *= .84; up_ = z * 3.4; ay = Math.atan2(Math.max(0, q.y) * .6 - EYE.y - rise, d) - wf * rad * (tall_ ? .05 : .1); if (st === 'cast') ay = Math.min(.12, ay); yawT = clamp(ax, -.95, .95); ax -= Math.atan(Math.tan(wf * rad / 2) * W.w / W.h) * (tall_ ? .27 : .12) * (st === 'fight' ? clamp(1 - ry / 40, -1, 1) : 1); r = st === 'fight' ? 2.6 : 4; } // l'action se joue à gauche de la canne
    else if (st === 'lift' || st === 'hold' || st === 'splat') { ax = yawH; ay = -.1; r = 7; } else if (st === 'keep') { ay = -.4; ax = Math.atan2(EYE.x - W.bucket.position.x, EYE.z - W.bucket.position.z) - .13; r = 8; }
    if (st === 'ready' && armed) wf += 5 * clamp((rp - 70) / 55, 0, 1); yaw += (ax - yaw) * ease(dt, st === 'ready' ? 13 : r); pit += (ay - pit) * ease(dt, r); fov += (wf - fov) * ease(dt, st === 'lift' ? 8 : 2.6); kick *= Math.exp(-dt * 7); punch *= Math.exp(-dt * 6.5); shake = Math.max(0, shake - dt * 1.9);
    const e = CALM ? 0 : shake * shake * .03, n = W.time.value, br = CALM ? 0 : 1; cam.rotation.set(pit + kick * .5 + Math.sin(n * 47) * e + Math.sin(n * .9) * .003 * br, yaw + Math.sin(n * 41 + 2) * e + Math.sin(n * .6) * .0025 * br, Math.sin(n * 37) * e * .6 + (st === 'fight' ? -ry * .0009 : 0), 'YXZ');
    a.set(0, 0, 0); if (st === 'fight' && !CALM) { const k = clamp(load - .3, 0, 1); a.copy(f.p).sub(EYE).setY(0).normalize().multiplyScalar(k * .4); a.y = -k * .14; } camV.addScaledVector(b.copy(a).sub(camOff), dt * 60).multiplyScalar(Math.exp(-dt * 11)); camOff.addScaledVector(camV, dt); rise += (up_ - rise) * ease(dt, 1.8); cam.position.copy(EYE).add(camOff); cam.position.y += rise; cam.fov = fov * (1 - punch * .1) - clamp(linT, 0, .4) * 5; W.sync();
  }
  function paintLure() {
    const l = Gear.lure; l.visible = st === 'ready' || st === 'whip' || st === 'cast' || st === 'water'; if (!l.visible) return; l.scale.setScalar(1.35 * (st === 'water' || st === 'cast' ? zoom(lp) : 1)); l.position.copy(lp);
    if (st === 'water') l.rotation.set(-Math.min(.4, lv.length() * .13) + Math.sin(W.time.value * 3) * .05, Math.atan2(lp.x - G.tip0.x, lp.z - G.tip0.z) + (S.pop % 2 ? .3 : -.3) * clamp(lv.length() * .5, 0, 1), Math.sin(W.time.value * 2.3) * .07); else if (st === 'cast') l.rotation.set(t * 15, castYaw, t * 4); else { l.position.copy(Gear.mapTip()).add(a.copy(lp).sub(tip)); l.rotation.set(1.45, yaw, 0); }
  }
  let prev = 0, simA = 0; const simC = { x: 0, z: -8.5 };
  function frame(now) { requestAnimationFrame(frame); const dt = clamp((now - prev) / 1000, .001, .05); prev = now; if (document.hidden) return; W.pace(dt); W.time.value += dt; slow = Math.min(1, slow + dt * 1.15); tick(dt * slow, dt); W.draw(); }
  function tick(sd, dt) {
    if (stop > 0) { stop -= dt; sd *= .06; }
    const n = Math.max(1, Math.ceil(sd / .0125)); for (let i = 0; i < n; i++) step(sd / n); look(dt);
    G.two = st === 'ready' && (armed || rp > 60) || st === 'whip'; G.open = st === 'cast' || st === 'whip'; G.finger = clamp((G.finger || 0) + dt * (st === 'ready' || st === 'whip' ? 5 : -7), 0, 1); G.out = st === 'ready' ? 0 : L * 3;
    Gear.draw(cam, dt); paintLure(); W.deco(sd, st === 'ready' && rp < 40 && t > 3.5 || st === 'water' && !reel && still > 3 ? G : null);
    const l = Gear.line; l.visible = !(st === 'splat' || st === 'keep' || st === 'free' || st === 'broke'); if (l.visible) { const fishy = f && (st === 'fight' || st === 'bite' || st === 'lift' || st === 'hold'); a.copy(fishy ? f.m.position : Gear.lure.position); if (st === 'fight' || st === 'bite') a.y = Math.max(a.y, .05 * zoom(f.p)); const D = tip.distanceTo(a), ex = st === 'fight' ? Math.max(0, L - G.tip0.distanceTo(f.p)) / gz : st === 'water' ? .015 + clamp(L - G.tip0.distanceTo(lp), 0, .12) : st === 'cast' ? .12 : 0; Gear.thread(a.clone(), D + ex, dt, st === 'fight' ? Math.max(0, T - .5) + strain : 0, strain > .3 ? '#ff5140' : 0); }
    // la zone d'ondes ne bouge que canne au repos : jamais de cassure dans l'eau
    if (st === 'ready' || st === 'whip') { simC.x = -Math.sin(yaw) * 8.5; simC.z = -Math.cos(yaw) * 8.5; } else if (st === 'cast' || st === 'water' || st === 'bite' || st === 'fight') { const p = st === 'cast' ? fly.b : st === 'water' ? lp : f.p, d = Math.max(.1, flat(p, EYE)), k = Math.max(8.5, d) / d, e = st === 'cast' ? 1 : ease(dt, 5); simC.x += (p.x * k - simC.x) * e; simC.z += (p.z * k - simC.z) * e; } simA = Math.min(.05, simA + dt); while (simA > 1 / 60) { simA -= 1 / 60; W.stepSim(simC.x, simC.z); }
    Snd.run(dt, st === 'cast' ? lv.length() * fly.k * 1.5 : 0, slip, T, wk, strain);
    const g_ = grab(); put('reel', g_, v => { rb.hidden = !v; if (!v) rOff(); }); if (g_) { Gear.hub(proj).project(W.vcam); rb.style.transform = `translate(${(proj.x * .5 + .5) * W.w}px,${(-proj.y * .5 + .5) * W.h}px)`; } put('new', S.hold < 2.5 && !reel && (st === 'fight' || st === 'water' && t > 1.5), v => rb.classList.toggle('new', v));
    put('vig', Math.round(clamp(strain * .7, 0, .9) * 20) / 20, v => { $('vig').style.opacity = v; }); if (sayT > 0 && (sayT -= dt) <= 0) $('say').classList.remove('on'); linT = Math.max(0, linT - dt); put('lines', linT > 0, v => { $('lines').hidden = !v; });
    put('dist', st === 'cast' || st === 'fight' || st === 'water' && t < 2.2, v => { $('dist').style.opacity = v ? 1 : 0; }); if (st === 'cast' || st === 'fight') { put('pop', '', v => { }); if ($('dist').className) $('dist').className = ''; put('m', metres(st === 'cast' ? lp : f.p), v => { $('dist').textContent = v + ' m'; }); } else hud.m = null;
    const arm = st === 'ready' && armed; put('pow', st === 'fight' || !!arm, v => { $('pow').hidden = !v; }); if (arm) put('st', Math.round(clamp((peak - 70) / 55, .04, 1) * 50) / 50, v => { $('pw').style.transform = `scaleX(${v})`; $('pow').dataset.l = v > .9 ? 0 : 1; }); if (st === 'fight') put('st', Math.round(clamp(f.st / f.max, 0, 1) * 50) / 50, v => { $('pw').style.transform = `scaleX(${v})`; $('pow').dataset.l = v > .6 ? 2 : v > .25 ? 1 : 0; }); put('fury', !!(f && f.fury), v => $('pow').classList.toggle('fury', v));
    if (st !== 'water') bubble(lp, ''); hint();
  }
  addEventListener('resize', () => W.size()); $('snd').setAttribute('aria-pressed', 'true'); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
  Promise.all(W.loads).then(() => new Promise(r => setTimeout(r, 60))).then(() => { W.size(); lp.set(0, 2, -2); Look.set(S.amb === 'auto' ? S.ai : S.amb, [], false); W.bake(); go('ready'); step(.01); lp.copy(tip).y -= .5; look(.01); if (!window.TEST) requestAnimationFrame(frame); $('load').classList.add('off'); setTimeout(() => $('load').remove(), 900); document.body.dataset.ok = 1; }).catch(e => { $('lt').textContent = 'Ton téléphone n’arrive pas à afficher la 3D.'; console.error(e); });
  window.FP = { S, tick, Fish, hunter, get st() { return st; }, get f() { return f; }, get T() { return T; }, get L() { return L; }, get strain() { return strain; }, get slip() { return slip; }, get rp() { return rp; }, get lp() { return lp; }, get D() { return near(); }, get load() { return load; }, get cw() { return cw; }, set splat(v) { splat = v; } };
})();
