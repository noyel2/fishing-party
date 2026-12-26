// La pêche : armer, fouetter, animer le leurre, ferrer, se battre, attraper
(() => {
  const $ = i => document.getElementById(i), KEY = 'fp-peche-1', buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } };
  const D0 = { rec: {}, cast: 0, pop: 0, hook: 0, reel: 0, kept: 0 }; let S; try { S = { ...D0, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { S = { ...D0 }; } const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches, { cam, scene, hands, drop, spray } = W, G = Gear.S, rad = Math.PI / 180;
  let st = 'ready', t = 0, slow = 1, yaw = .3, pit = -.17, yawT = .3, pitT = -.17, kick = 0, kickX = 0, shake = 0, fov = 66;
  let rp = 29, ry = -4, rpT = 29, ryT = -4, rv = 0, rw = 0, power = 0, armed = 0, peak = 0;       // canne, en degrés
  let L = 1, T = 0, strain = 0, slack = 0, slip = 0, reel = 0, reelT = 0, reelY = 0, popT = 0, f = null, prize = null, still = 0;
  const lp = new V3(), lv = new V3(), tip = new V3(), u = new V3(), a = new V3(), b = new V3(), c = new V3(), base = new V3(), dir = new V3(), pull = new V3(), lq = new THREE.Quaternion(), M = new THREE.Matrix4(), X = new V3(), Y = new V3(), Z = new V3();
  const flat = (p, q) => Math.hypot(p.x - q.x, p.z - q.z), go = s => { st = s; t = 0; document.body.dataset.st = s; };

  // ---------- doigts ----------
  const fing = { id: null, x: 0, y: 0, sx: 0, sy: 0, vy: 0, vx: 0, t: 0, rp0: 0, ry0: 0, down: 0 }, unit = () => Math.min(W.h, 900);
  const cv = $('c'), rb = $('reel'), at = e => e.isTrusted ? e.timeStamp : performance.now();
  cv.addEventListener('pointerdown', e => { Snd.start(); if (st === 'hold' || fing.id !== null) return; try { cv.setPointerCapture(e.pointerId); } catch (x) { } Object.assign(fing, { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, vx: 0, vy: 0, t: at(e), rp0: rpT, ry0: ryT, down: 1 }); if (st === 'cast') brake = 1; });
  let brake = 0;
  cv.addEventListener('pointermove', e => {
    if (e.pointerId !== fing.id) return; const n = at(e), dt = Math.max(4, n - fing.t) / 1000, h = unit(), dx = (e.clientX - fing.x) / h, dy = (e.clientY - fing.y) / h, k = Math.min(1, dt * 22); fing.vx = lerp(fing.vx, dx / dt, k); fing.vy = lerp(fing.vy, dy / dt, k); fing.x = e.clientX; fing.y = e.clientY; fing.t = n;
    if (st === 'ready') { yawT = clamp(yawT - dx * 1.55, -1.15, 1.25); rpT = clamp(rpT + dy * 290, 8, 132); if (rpT > 78) { armed = 1; peak = Math.max(peak, rpT); } if (armed && dy < 0 && (fing.vy < -.85 || rpT < 52)) cast(clamp((peak - 70) / 62, 0, 1) * .42 + clamp((-fing.vy - .7) / 3.2, 0, 1) * .58, -fing.vx); }
    else if (st === 'water' || st === 'fight' || st === 'bite') { rpT = clamp(rpT + dy * 250, 4, 112); ryT = clamp(ryT + dx * 210, -72, 72); }
  });
  const up = e => { if (e.pointerId !== fing.id) return; fing.id = null; fing.down = 0; brake = 0; if (st === 'ready') { if (armed) cast(clamp((peak - 70) / 62, 0, 1) * .62, 0); else { armed = 0; peak = 0; } } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const rOn = e => { Snd.start(); e.preventDefault(); reel = 1; reelY = e.clientY || 0; reelT = 1; try { rb.setPointerCapture(e.pointerId); } catch (x) { } }, rOff = () => { reel = 0; }; rb.addEventListener('pointerdown', rOn); rb.addEventListener('pointermove', e => { if (reel) reelT = clamp(1 + (reelY - e.clientY) / 110, .45, 1.7); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) rb.addEventListener(n, rOff);
  addEventListener('contextmenu', e => e.preventDefault()); addEventListener('blur', () => { reel = 0; fing.id = null; fing.down = 0; });
  addEventListener('keydown', e => { if (e.repeat) return; if (e.code === 'Space') { if (e.target.tagName === 'BUTTON' && st === 'hold') return; e.preventDefault(); Snd.start(); reel = 1; reelT = 1.2; } }); addEventListener('keyup', e => { if (e.code === 'Space') reel = 0; });
  $('snd').onclick = () => { $('snd').setAttribute('aria-pressed', Snd.toggle()); }; $('keep').onclick = () => finish(1); $('free').onclick = () => finish(0);

  // ---------- lancer ----------
  function cast(p, side) {
    if (st !== 'ready') return; power = clamp(p, .08, 1); go('whip'); rpT = 16; armed = 0; peak = 0; castYaw = yaw + clamp(side * .06, -.16, .16); Snd.whoosh(power); buzz(12); kick = -.05 - power * .06;
  }
  let castYaw = 0;
  function launch() {
    let R = 4.5 + power * 23; const from = lp.clone(), dx = -Math.sin(castYaw), dz = -Math.cos(castYaw); for (let i = 0; i < 60 && lake(dx * R, dz * R) < .9 && R > 3.6; i++) R -= .4;
    const th = 36 * rad, hgt = from.y, R1 = Math.max(1.5, R - Math.hypot(from.x, from.z) * (from.z < 0 ? 1 : -1)); const v = Math.sqrt(9.8 * R1 * R1 / (2 * Math.cos(th) ** 2 * (hgt + R1 * Math.tan(th)))); lv.set(dx * v * Math.cos(th), v * Math.sin(th), dz * v * Math.cos(th)); a.set(dx * R, 0, dz * R).sub(from); a.y = 0; const h = Math.hypot(lv.x, lv.z); a.setLength(h); lv.x = a.x; lv.z = a.z;
    go('cast'); brake = fing.down ? 0 : 0; Snd.spool(1 + power * .7); buzz(18); S.cast++;
  }
  function wet() { const s = Math.min(1, lv.length() / 12); lp.y = 0; spray(lp.x, .02, lp.z, 20, 2.4 * s + .8, 1.3, .045); drop(lp.x, lp.z, .3, .9); Snd.plop(.6 + s * .5); buzz(15); lv.set(0, 0, 0); L = G.tip0.distanceTo(lp) + .2; go('water'); rpT = 30; ryT = 0; still = 0; hunter(); }

  // ---------- le poisson curieux ----------
  function clearFish() { if (f) { f.m.removeFromParent(); f = null; } }
  function hunter(wait = 0) { clearFish(); const r = Fish.roll(S.hook > 2 ? 0 : -.4), m = Fish.make(r.k); m.scale.setScalar(r.len); m.visible = false; scene.add(m); const q = Math.random() * 6.28, d = 5 + Math.random() * 2.5; let x = lp.x + Math.sin(q) * d, z = lp.z + Math.cos(q) * d; for (let i = 0; i < 12 && lake(x, z) < 1.6; i++) { const w = Math.random() * 6.28; x = lp.x + Math.sin(w) * d; z = lp.z + Math.cos(w) * d; } f = { ...r, m, p: new V3(x, -.5, z), v: new V3(), h: new V3(1, 0, 0), s: 'wait', t: 0, wait: wait || rnd(.9, 2.6), mood: 0, seen: 0, ph: 0, roll: 0, miss: 0 }; }
  function swim(dt, want, acc) { a.copy(want).sub(f.v); f.v.addScaledVector(a, Math.min(1, acc * dt)); f.p.addScaledVector(f.v, dt); const g = ground(f.p.x, f.p.z) + .12 + f.len * .1; if (f.p.y < g) f.p.y = Math.min(g, -.08); if (f.v.lengthSq() > .02) turn(f.v, dt * 7); }
  function turn(w, k) { a.copy(w).normalize(); f.h.lerp(a, Math.min(1, k)).normalize(); }
  function poseFish(dt, amp, up = 1) { const U = f.m.userData.u, sp = f.v.length() / Math.max(.3, f.len); f.ph += dt * (3.5 + sp * 3.4 + amp * 24); U.uP.value = f.ph; U.uA.value = lerp(U.uA.value, .05 + Math.min(.1, sp * .012) + amp * .2, .25); X.copy(f.h); Y.set(0, up, 0); if (Math.abs(X.y) > .96) Y.set(0, 0, 1); Z.crossVectors(X, Y).normalize(); Y.crossVectors(Z, X); M.makeBasis(X, Y, Z); f.m.quaternion.setFromRotationMatrix(M); if (f.roll) f.m.rotateX(f.roll); f.m.position.copy(f.p); f.m.visible = true; f.m.scale.setScalar(f.len * (1 + Math.max(0, flat(f.p, cam.position) - 3) * .03)); }
  function trail(dt, k = 1) { const s = f.v.length(), n = Math.exp(f.p.y * 1.6); if (s > .35) drop(f.p.x, f.p.z, .12 + f.len * .16, .016 * Math.min(4, s) * n * k * (.7 + f.len)); return s * n; }
  let wk = 0;
  function stalk(dt) {
    f.t += dt; wk = 0; const d = flat(f.p, lp);
    if (f.s === 'wait') { if (f.t > f.wait) { f.s = 'come'; f.t = 0; } return; }
    if (f.s === 'come') { b.set(lp.x, -.16 - f.len * .1, lp.z).sub(f.p); const D = b.length(); b.setLength(clamp(D * .9, .7, 2.9)); swim(dt, b, 3); wk = trail(dt, 1.5); if (D < .75 + f.len * .55) { f.s = 'look'; f.t = 0; f.side = Math.random() < .5 ? 1 : -1; f.need = rnd(.8, 1.35); } }
    else if (f.s === 'look') { // il tourne autour, l'humeur monte
      const an = Math.atan2(f.p.x - lp.x, f.p.z - lp.z) + f.side * .55, r = .62 + f.len * .55; b.set(lp.x + Math.sin(an) * r, -.17 - f.len * .1, lp.z + Math.cos(an) * r).sub(f.p); const m = b.length(); b.setLength(Math.min(1.5, m * 2.2)); swim(dt, b, 4); turn(c.copy(lp).sub(f.p), dt * 3); wk = trail(dt, 1.1); f.mood += dt * (lv.length() > .25 && lv.length() < 1.6 ? .42 : .2); if (f.mood > f.need) { f.s = 'rush'; f.t = 0; f.back = .28; } }
    else if (f.s === 'rush') { if (f.t < f.back) { b.copy(f.p).sub(lp).setLength(1.1); b.y = -.6; swim(dt, b, 8); turn(c.copy(lp).sub(f.p), dt * 12); } else { b.copy(lp).sub(f.p); b.y += .02; const D = b.length(); b.setLength(6.5); swim(dt, b, 14); wk = trail(dt, 3) * 1.6; if (D < .26 || f.t > 1.6) strike(); } }
    else if (f.s === 'flee') { b.copy(f.p).sub(lp).setLength(3); b.y = -.7; swim(dt, b, 3); wk = trail(dt); if (f.t > 1.6) hunter(rnd(1.5, 3)); if (!f) return; if (f.s === 'wait') return; }
    poseFish(dt, f.s === 'rush' ? .5 : 0); f.m.position.y -= 0;
  }
  function burst(p, k) { spray(p.x, .03, p.z, 34 + k * 46 | 0, 3.2 + k * 2, 1.5 + k, .05 + k * .03); drop(p.x, p.z, .4 + k * .35, 1.6); drop(p.x + .2, p.z, .2 + k * .2, -1.2); }
  function strike() {
    const k = clamp(f.len, .3, 1.2);
    if (S.hook > 1 && !f.miss && Math.random() < .24) { f.miss = 1; burst(lp, k * .5); Snd.splash(.8); buzz(25); lv.set(rnd(-1.4, 1.4), 1.9, rnd(-1.4, 1.4)); shake = .3; f.s = 'look'; f.t = 0; f.mood = f.need * .45; f.v.multiplyScalar(.4); say('Raté !', 900); return; }
    burst(lp, k); Snd.boom(k); buzz([30, 20, 60]); slow = CALM ? 1 : .28; shake = .9; f.s = 'bite'; f.t = 0; f.p.copy(lp); f.v.set(f.v.x * .25, 2.4, f.v.z * .25); go('bite'); if (navigator.userActivation && fing.down) fing.sy = fing.y; f.dash = b.set(rnd(-1, 1), 0, -1).normalize().clone(); rpB = rpT;
  }
  let rpB = 0;
  function hook() { S.hook++; f.s = 'run'; f.t = 0; f.dur = rnd(1, 1.8); f.st = f.max = 3.2 + Math.sqrt(f.kg) * 6; f.F = clamp(.36 + Math.pow(f.kg, .5) * .36 * SP[f.k].f, .4, 1.62); f.air = 0; f.n = 0; f.out = 1; f.lat = Math.random() < .5 ? 1 : -1; L = G.tip0.distanceTo(f.p) - .35; T = 0; strain = 0; slack = 0; kick = .09; Snd.hook(); buzz([12, 18, 45]); shake = .5; go('fight'); if (!fing.down) rpT = 48; }
  function lose(msg, broke) { if (f) { f.s = 'flee'; f.t = 0; const g = f; f = null; g.v.set(rnd(-1, 1), -.6, -1).setLength(2.5); gone.push(g); } T = strain = 0; buzz(broke ? [60] : 30); say(msg, 1700); lp.y = 0; go(broke ? 'broke' : 'water'); if (broke) Snd.snap(); else { Snd.splash(.4); hunter(rnd(3, 5)); } }
  const gone = [];

  // ---------- combat ----------
  function fight(dt) {
    f.t += dt; const kg = f.kg, D = u.copy(G.tip0).sub(f.p).length(); u.divideScalar(D); const s = D - L; T = s > 0 ? Math.min(2.2, s) : 0; slip = 0; const DRAG = .98;
    if (T > DRAG) { slip = (T - DRAG) * 7.5; L += slip * dt; }
    const tired = f.st <= 0, vig = tired ? .2 : .55 + .45 * f.st / f.max, near = flat(f.p, cam.position); f.st -= dt * (T * 1.15 + .12); wk = 0;
    // moulinet
    if (reel) { const e = clamp(1.12 - T * .82, .04, 1), sp = 1.75 * reelT * e; L = Math.max(.9, L - sp * dt); G.crank += dt * (4 + sp * 9); if (T > .9 && slip > .05) strain += dt * (.5 + (T - .9) * 1.5) * (reelT > 1.2 ? 1.25 : 1); S.reel += dt; } strain = Math.max(0, strain - dt * (reel && T > .9 ? 0 : .85)); if (strain > 1.5) return lose('Cassé !', 1);
    if (s < -.35) { slack += dt; if (slack > 3.6 && !tired) return lose('Décroché !'); } else slack = Math.max(0, slack - dt * 2);
    if (f.air) { // en l'air
      f.v.y -= 9.8 * dt; f.v.addScaledVector(u, T * 1.6 * dt); f.p.addScaledVector(f.v, dt); f.roll += dt * f.spin; a.copy(f.v); a.y *= 1.1; turn(a, dt * 5); poseFish(dt, 1); if (Math.random() < .55) spray(f.p.x, f.p.y, f.p.z, 1, .6, .7, .035); if (f.p.y < -.02 && f.v.y < 0) { f.air = 0; f.roll = 0; f.v.multiplyScalar(.4); burst(f.p, f.len * .8); Snd.splash(clamp(.4 + f.len * .6, .5, 1)); shake = .25; buzz(20); f.s = 'rest'; f.t = 0; f.dur = rnd(.7, 1.4); } return;
    }
    if (f.t > f.dur) { f.t = 0; f.n++; const q = Math.random(); if (!tired && f.p.y > -1.3 && D > 4 && q < SP[f.k].jump * .55) { f.air = 1; f.spin = rnd(-7, 7); const h = rnd(3.3, 4.6) / (1 + kg * .012); a.set(-u.z, 0, u.x).multiplyScalar(f.lat * 1.3); f.v.set(a.x, h, a.z); f.p.y = Math.max(f.p.y, -.05); burst(f.p, f.len * .6); Snd.splash(.7); buzz(15); if (!CALM) slow = .5; return; } if (f.s === 'run' || tired) { f.s = 'rest'; f.dur = rnd(1.1, 2.3) * (tired ? 1.3 : 1); } else { f.s = 'run'; f.dur = rnd(1.1, 2.7); f.lat = -f.lat * (Math.random() < .8 ? 1 : -1); f.out = Math.random() < .78 ? 1 : -.4; if (near < 6 && !tired) { f.out = 1.4; Snd.splash(.6); burst(f.p, .4); } } }
    // le poisson pousse, la ligne tire
    a.set(-u.x, 0, -u.z).normalize(); b.set(-a.z, 0, a.x); const run = f.s === 'run' ? 1 : .22; c.copy(a).multiplyScalar(f.out * .8).addScaledVector(b, f.lat * .85).normalize(); if (lake(f.p.x, f.p.z) < 2.2) { c.set(0, 0, -20).sub(f.p).setY(0).normalize(); } c.y = f.s === 'run' ? -.28 : .1; if (f.p.y < -1.6) c.y = .2;
    const A = 6.4 / (1 + kg * .03), F = f.F * vig * run; a.copy(c).multiplyScalar(F * A).addScaledVector(u, T * A * (tired ? 1.25 : 1)).addScaledVector(f.v, -2.15); f.v.addScaledVector(a, dt); f.p.addScaledVector(f.v, dt); const top = -.07 - f.len * .05; if (f.p.y > top) { f.p.y = top; if (f.v.y > 0) f.v.y = 0; } const g = ground(f.p.x, f.p.z) + .1 + f.len * .1; if (f.p.y < g) f.p.y = Math.min(top, g);
    if (c.dot(f.v) * F > 0 && T > .3) f.st -= dt * .35; a.copy(c).multiplyScalar(F * 1.2).addScaledVector(u, T * .9 + .05); turn(a, dt * (4 + F * 3)); f.roll = lerp(f.roll, tired ? 1.05 : 0, dt * 2); poseFish(dt, clamp(F * .55 + T * .12, 0, .75) * (tired ? .5 : 1));
    wk = trail(dt, 2.2); if (f.p.y > -.3 && F > .3 && Math.random() < dt * 9) { spray(f.p.x - f.h.x * f.len * .8, .03, f.p.z - f.h.z * f.len * .8, 5, 1.7, .9, .04); drop(f.p.x - f.h.x * f.len * .8, f.p.z - f.h.z * f.len * .8, .18, .55); if (Math.random() < .35) Snd.splash(.3); }
    if (near < 4.6 && (tired || f.st < f.max * .3) && (rp > 74 || D < 2.6) || near < 3.9 && (reel || rp > 70) || tired && (D < 3.6 || L < 2.6) && reel) lift();
  }
  // ---------- hors de l'eau ----------
  const hp = new V3(), hq = new THREE.Quaternion(), from = new V3(), fq = new THREE.Quaternion(); let slapT = 1, fl = 0;
  function lift() { go('lift'); T = .8; strain = slip = 0; from.copy(f.p); fq.copy(f.m.quaternion); burst(f.p, f.len * .7); Snd.splash(.9); Snd.zip(); buzz([15, 30, 25]); prize = f; yawH = yaw; spray(f.p.x, .1, f.p.z, 20, 4, .6, .05); }
  let yawH = 0;
  function holdAt() { const n = clamp(.34 + prize.len * .85, .46, 1.3); a.set(W.w < W.h ? .01 : -.05, (.07 + Math.min(.16, prize.len * .3)) * n * 1.25, -n); hp.copy(a).applyQuaternion(cam.quaternion).add(cam.position); X.set(.05, 1, .05).normalize(); Z.set(Math.sin(t * .9) * .4 - .12, 0, 1).normalize(); Y.crossVectors(Z, X).normalize(); Z.crossVectors(X, Y); M.makeBasis(X, Y, Z); hq.setFromRotationMatrix(M).premultiply(cam.quaternion); return n; }
  function show() {
    go('hold'); f.m.removeFromParent(); hands.add(f.m); const r = S.rec[f.k], nw = !r, best = !r || f.kg > r.kg; S.rec[f.k] = { n: (r ? r.n : 0) + 1, kg: Math.max(f.kg, r ? r.kg : 0) }; save(); $('nm').textContent = SP[f.k].n; const kg = f.kg; $('kg').textContent = ''; $('sub').textContent = nw ? 'Première ! ' + SP[f.k].say : best ? 'Ton record, avant : ' + fmt(r.kg) : 'Ton record : ' + fmt(r.kg); $('card').hidden = false; $('card').classList.toggle('best', best); Snd.win(best ? 2 : 0); buzz([20, 40, 20, 40, 60]); const t0 = performance.now(), run = () => { const q = Math.min(1, (performance.now() - t0) / 900); $('kg').textContent = fmt(kg * (1 - Math.pow(1 - q, 3))); if (q < 1 && st === 'hold') requestAnimationFrame(run); }; run(); slapT = .5; }
  const fmt = k => k < 1 ? Math.round(k * 1000) + ' g' : k.toFixed(k < 10 ? 2 : 1).replace('.', ',') + ' kg';
  function lens(n) { for (let i = 0; i < n; i++) { const d = document.createElement('i'), s = 8 + Math.random() * 26; d.style.cssText = `left:${Math.random() * 96}%;top:${10 + Math.random() * 70}%;width:${s}px;height:${s * (1 + Math.random() * .4)}px`; $('lens').append(d); setTimeout(() => d.remove(), 2600); } }
  function finish(keep) { if (st !== 'hold') return; $('card').hidden = true; go(keep ? 'keep' : 'free'); f.m.removeFromParent(); scene.add(f.m); from.copy(f.m.position); fq.copy(f.m.quaternion); Snd.whoosh(.1); if (keep) S.kept++; save(); }
  const stock = []; function store() { const m = f.m; bucketAdd(m, f.len); Snd.thud(); buzz(25); f = null; ready(); }
  function bucketAdd(m, len) { if (stock.length > 4) stock.shift().m.removeFromParent(); m.removeFromParent(); W.bucket.add(m); const i = stock.length, an = i * 2.4, l = Math.min(len, .75); m.scale.setScalar(l); X.set(Math.sin(an) * .22, -1, Math.cos(an) * .22).normalize(); Z.set(Math.cos(an), 0, -Math.sin(an)); Y.crossVectors(Z, X).normalize(); Z.crossVectors(X, Y); M.makeBasis(X, Y, Z); m.quaternion.setFromRotationMatrix(M); m.position.set(-Math.sin(an) * .03, .05, -Math.cos(an) * .03); m.userData.u.uC.value = .3; stock.push({ m, t: Math.random() * 3, w: 1 }); }
  function ready() { prize = null; go('ready'); rpT = 29; ryT = -4; L = .55; armed = peak = 0; yawT = clamp(yaw, -1.15, 1.25); Gear.PINCH(); clearFish(); }

  // ---------- vie du lac ----------
  let ambT = 1.5; const leap = { m: null, p: new V3(), v: new V3() };
  function life(dt) {
    ambT -= dt; if (ambT < 0) { ambT = rnd(.9, 2.6); const q = yaw + rnd(-.45, .45), r = rnd(7, 26), x = -Math.sin(q) * r, z = -Math.cos(q) * r; if (lake(x, z) > 1.4) { if (Math.random() < .13 && !leap.m && st !== 'fight') { const k = Fish.roll(); if (k.k !== 'silure') { leap.m = Fish.make(k.k); leap.m.scale.setScalar(k.len * 1.15); scene.add(leap.m); leap.p.set(x, 0, z); leap.v.set(rnd(-1.6, 1.6), rnd(3.2, 4.4), rnd(-.8, .8)); burst(leap.p, .25); Snd.splash(.22); } } else { drop(x, z, .16, .6); if (Math.random() < .5) Snd.plop(.07); } } }
    if (leap.m) { leap.v.y -= 9.8 * dt; leap.p.addScaledVector(leap.v, dt); X.copy(leap.v).normalize(); Y.set(0, 1, 0); Z.crossVectors(X, Y).normalize(); Y.crossVectors(Z, X); M.makeBasis(X, Y, Z); leap.m.quaternion.setFromRotationMatrix(M); leap.m.position.copy(leap.p); leap.m.userData.u.uP.value += dt * 30; leap.m.userData.u.uA.value = .16; if (leap.p.y < -.1) { burst(leap.p, .3); Snd.splash(.25); leap.m.removeFromParent(); leap.m = null; } }
    for (let i = gone.length; i--;) { const g = gone[i]; g.t += dt; g.p.addScaledVector(g.v, dt); g.p.y = Math.min(-.15, g.p.y); g.m.position.copy(g.p); g.m.userData.u.uP.value += dt * 22; drop(g.p.x, g.p.z, .16, .05); if (g.t > 2) { g.m.removeFromParent(); gone.splice(i, 1); } }
    for (const s of stock) { s.t -= dt; if (s.t < 0) { s.t = rnd(2, 7) * s.w; s.w = Math.min(4, s.w + .4); s.f = .7; } s.f = Math.max(0, (s.f || 0) - dt); const U = s.m.userData.u; U.uA.value = lerp(U.uA.value, s.f ? .26 : .01, .2); U.uP.value += dt * 34; }
  }

  // ---------- consignes : un doigt fantôme, seulement tant qu'on apprend ----------
  let sayT = 0; const say = (s, ms) => { $('say').textContent = s; $('say').classList.remove('on'); void $('say').offsetWidth; $('say').classList.add('on'); sayT = ms / 1000; };
  let gk = ''; function ghost() {
    let k = '', s = ''; if (st === 'ready' && S.cast < 3) { if (armed) { k = 'up'; s = 'Fouette vers le haut'; } else if (t > .7) { k = 'down'; s = 'Tire la canne en arrière'; } }
    else if (st === 'water' && f && S.pop < 5 && f.s !== 'rush' && still > .5) { k = 'twitch'; s = 'Petits coups vers le bas'; } else if (st === 'bite' && S.hook < 4) { k = 'down'; s = 'Ferre !'; }
    else if (st === 'fight') { if (strain > .45) { k = 'none'; s = 'Lâche le moulinet !'; } else if (slack > 1.1) { k = 'reel'; s = 'Mouline, ça se détend !'; } else if (S.hook < 4) { if (slip > .4) { k = 'none'; s = 'Il tire, laisse filer'; } else if (S.reel < 3.5 && !reel) { k = 'reel'; s = 'Mouline'; } else if (near() < 5 && f.st < f.max * .35) { k = 'down'; s = 'Lève la canne'; } } }
    else if (st === 'water' && !f) k = ''; if (k + s === gk) return; gk = k + s; const g = $('ghost'); g.dataset.k = k; g.hidden = !k; $('gt').textContent = s;
  }
  const near = () => f ? flat(f.p, cam.position) : 99;

  // ---------- boucle ----------
  function rodFrame(dt) {
    if (!fing.down) { const r = { ready: 29, water: 30, bite: 40, fight: 40, cast: 22, broke: 40 }[st]; if (r) rpT = lerp(rpT, r, Math.min(1, dt * 3.2)); if (st !== 'ready') ryT = lerp(ryT, 0, Math.min(1, dt * 2)); }
    if (st === 'lift') rpT = 88; else if (st === 'hold') { rpT = 30; ryT = 40; } else if (st === 'keep' || st === 'free') { rpT = 40; ryT = 10; }
    const w = st === 'whip' ? 30 : 19; rv += ((rpT - rp) * w * w - rv * w * 1.5) * dt; rp += rv * dt; rw += ((ryT - ry) * 260 - rw * 26) * dt; ry += rw * dt;
    const wide = W.w / W.h, bk = clamp((rp - 60) / 70, 0, 1); base.set(clamp(.034 + wide * .09, .07, .19) + bk * .05, -.235 + bk * .1 - (st === 'hold' ? .12 : 0), -.52 + bk * .1); if (T > 0) base.y -= Math.min(.03, T * .014); base.applyQuaternion(cam.quaternion).add(cam.position); const y = yaw - ry * rad, p = rp * rad; dir.set(-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p));
    pull.set(0, 0, 0); if ((st === 'fight' || st === 'bite') && f) pull.copy(f.p).sub(G.tip0).normalize().multiplyScalar(T * .95); else if (st === 'water' || st === 'broke') pull.copy(lp).sub(G.tip0).normalize().multiplyScalar(T * .6); else if (st === 'lift') pull.set(0, -.5 - Math.min(.7, prize.len), 0); else pull.set(0, -.045, 0); Gear.step(dt, base, dir, pull); tip.copy(G.tip);
  }
  function hang(dt, len) { lv.y -= 9.8 * dt; lv.multiplyScalar(Math.exp(-dt * .9)); lp.addScaledVector(lv, dt); a.copy(lp).sub(tip); const d = a.length(); if (d > len) { a.divideScalar(d); lp.copy(tip).addScaledVector(a, len); const v = lv.dot(a); if (v > 0) lv.addScaledVector(a, -v); } }
  function step(dt) {
    t += dt; rodFrame(dt); slip = st === 'fight' ? slip : 0; wk = 0; const lure = Gear.lure;
    if (st === 'ready') { hang(dt, L); T = 0; }
    else if (st === 'whip') { hang(dt, L); if (rp < 46 || t > .3) launch(); }
    else if (st === 'cast') { if (brake || fing.down && t > .25) { const k = Math.exp(-dt * 4.5); lv.x *= k; lv.z *= k; } lv.y -= 9.8 * dt; lp.addScaledVector(lv, dt); L = tip.distanceTo(lp) + .12 + t * .1; if (lp.y <= .02 && lv.y < 0) wet(); }
    else if (st === 'water' || st === 'broke') water(dt);
    else if (st === 'bite') { f.t += dt; f.v.y -= 9.8 * dt; f.p.addScaledVector(f.v, dt); if (f.p.y < -.12) { f.p.y = -.12; f.v.set(f.dash.x * 1.6, 0, f.dash.z * 1.6); } a.copy(f.v).setY(f.v.y * .8); if (a.lengthSq() > .1) turn(a, dt * 6); poseFish(dt, .8); trail(dt, 2); T = clamp(G.tip0.distanceTo(f.p) - L + .3, .25, .85); lp.copy(f.p); if ((rpT - rpB > 9 && fing.down) || reel || rpT < rpB && (rpB = rpT)) { if (rpT - rpB > 9 || reel) hook(); } else if (f.t > 2.1) { const g = f; f.s = 'flee'; lose('Il a recraché !'); } }
    else if (st === 'fight') { fight(dt); if (f) lp.copy(f.p); }
    else if (st === 'lift') { const q = smooth(0, 1, t / .85); holdAt(); f.p.copy(from).lerp(hp, q); f.p.y += Math.sin(q * 3.1416) * .55; f.m.quaternion.copy(fq).slerp(hq, smooth(0, .8, q)); f.m.position.copy(f.p); const U = f.m.userData.u; U.uP.value += dt * 32; U.uA.value = .24; f.v.set(0, 0, 0); if (Math.random() < .7) spray(f.p.x, f.p.y, f.p.z, 1, .1, .3, .03); lp.copy(f.p); T = .8 * (1 - q); if (t > .9) show(); }
    else if (st === 'hold') { const n = holdAt(); slapT -= dt; if (slapT < 0) { slapT = rnd(.9, 2.6); fl = .55; Snd.slap(); buzz(10); if (Math.random() < .4) { lens(5); shake = .18; } } fl = Math.max(0, fl - dt); const U = f.m.userData.u; U.uP.value += dt * (fl ? 40 : 5); U.uA.value = lerp(U.uA.value, fl ? .3 : .035, .22); f.m.position.lerp(hp, Math.min(1, dt * 16)); f.m.quaternion.slerp(hq, Math.min(1, dt * 14)); lp.copy(f.m.position); T = 0; }
    else if (st === 'keep' || st === 'free') { const q = Math.min(1, t / .55), U = f.m.userData.u; if (st === 'keep') { a.copy(W.bucket.position); a.y += .3; } else a.set(-Math.sin(yaw) * 5.4, 0, -Math.cos(yaw) * 5.4); f.m.position.copy(from).lerp(a, q); f.m.position.y += Math.sin(q * 3.1416) * .42; f.m.rotateZ(-dt * 6); U.uP.value += dt * 30; U.uA.value = .2; lp.copy(tip).setY(tip.y - .5); if (q === 1) { if (st === 'keep') store(); else { burst(a, clamp(f.len, .3, 1)); Snd.splash(.8); f.p.copy(a).setY(-.2); f.v.set(-Math.sin(yaw), -.2, -Math.cos(yaw)).multiplyScalar(2.2); f.h.copy(f.v).normalize(); poseFish(dt, .3); f.t = 0; gone.push(f); f = null; ready(); } } }
    life(dt); W.drip(dt);
  }
  let lastTw = 0;
  function water(dt) { // le leurre flotte ; la canne et le moulinet le tirent
    const D = u.copy(G.tip0).sub(lp).length(); u.divideScalar(D); if (!reel && D < L) L = Math.max(D, L - dt * .7); let sp = 0; if (reel) { sp = (st === 'broke' ? 6 : 1.5) * reelT; if (st !== 'broke' && f && f.s === 'wait' && t > 6) sp *= 1.8; L -= sp * dt; G.crank += dt * (4 + sp * 8); S.reel += dt * .3; } if (st === 'broke') L -= dt * 7;
    const s = D - L; T = clamp(s * .8, 0, .45); if (s > 0) { a.copy(u).setY(0).normalize().multiplyScalar(Math.min(4.2, s * 11)); b.copy(a).sub(lv); b.y = 0; lv.addScaledVector(b, Math.min(1, dt * 16)); if (L < D - .35) L = D - .35; } else { const k = Math.exp(-dt * 2.6); lv.x *= k; lv.z *= k; } const hv = Math.hypot(lv.x, lv.z);
    lv.y += ((0 - lp.y) * (lp.y < .03 ? 70 : 0) - 9.8 * (lp.y > .02 ? 1 : 0) - lv.y * (lp.y < .03 ? 5 : 0)) * dt; lp.addScaledVector(lv, dt); popT -= dt; still = hv < .3 ? still + dt : 0;
    if (st === 'water') { const j = rv > 70 || hv > 1.7 && reel === 0; if (j && hv > .95 && popT < 0) { popT = .32; const k = clamp(hv / 3, .45, 1); spray(lp.x, .03, lp.z, 12 + k * 14 | 0, 1.6 + k, .8, .04); drop(lp.x, lp.z, .22, .95 * k); Snd.pop(k); buzz(8); S.pop++; if (f) { if (f.s === 'wait') f.t += 1.1; if (f.s === 'look') f.mood += .42; } } if (hv > .12) drop(lp.x, lp.z, .09, Math.min(.12, hv * .06)); wk = hv * .5; if (f) stalk(dt); if (st !== 'water') return; }
    if (flat(lp, cam.position) < 3.7 || L < 1.7) { lv.set(0, 1, 0); Snd.zip(); clearFish(); ready(); L = Math.min(2.2, tip.distanceTo(lp)); pullIn = 1; }
  }
  let pullIn = 0, prev = 0, simA = 0;
  function look(dt) {
    let ax = yawT, ay = -.17, wf = 66; const wide = W.fov; wf = wide; const q = st === 'fight' || st === 'bite' ? f.p : st === 'water' || st === 'cast' ? lp : null;
    if (q) { const d = Math.max(2.5, flat(q, cam.position)); ax = Math.atan2(-q.x, -q.z); ay = Math.atan2(Math.max(-.3, q.y * .6) - cam.position.y, d) + (st === 'cast' ? .1 : .055); const span = st === 'fight' ? 4.3 + f.len : st === 'bite' ? 3.4 : f && (f.s === 'look' || f.s === 'rush') ? 3.5 : 4.8; wf = clamp(2 * Math.atan(span / 1.5 / d) / rad, 27, wide); ay += (wide - wf) * .0016; if (st === 'cast') wf = wide - 6; yawT = clamp(ax, -1.15, 1.25); }
    if (st === 'lift' || st === 'hold') { ax = yawH; ay = -.06; } if (st === 'keep') { ay = -.42; ax = yaw + (Math.atan2(-W.bucket.position.x, -W.bucket.position.z) - yaw) * .5; }
    const k = 1 - Math.exp(-dt * (st === 'ready' ? 14 : st === 'bite' ? 7 : 4)); yaw += (ax - yaw) * k; pit += (ay - pit) * (1 - Math.exp(-dt * 5)); fov += (wf - fov) * (1 - Math.exp(-dt * (st === 'lift' ? 9 : 2.6)));
    kick *= Math.exp(-dt * 7); shake = Math.max(0, shake - dt * 1.9); const e = CALM ? 0 : shake * shake * .035, n = performance.now() * .001, br = CALM ? 0 : 1; cam.rotation.set(pit + kick * .5 + Math.sin(n * 47) * e + Math.sin(n * .9) * .0035 * br, yaw + Math.sin(n * 41 + 2) * e + Math.sin(n * .6) * .003 * br, Math.sin(n * 37) * e * .6 + (st === 'fight' ? -ry * .0006 : 0), 'YXZ'); cam.fov = fov; W.sync();
  }
  function paintLure() { const l = Gear.lure; l.visible = !(st === 'fight' || st === 'bite' || st === 'lift' || st === 'hold' || st === 'keep' || st === 'free' || st === 'broke'); l.position.copy(lp); l.scale.setScalar(1.35 * (st === 'water' || st === 'cast' ? 1 + flat(lp, cam.position) * .06 : 1)); if (st === 'water') { a.set(lp.x - G.tip0.x, 0, lp.z - G.tip0.z); l.rotation.set(-Math.min(.4, lv.length() * .13) + Math.sin(W.time.value * 3) * .05, Math.atan2(a.x, a.z) + (S.pop % 2 ? .3 : -.3) * clamp(lv.length() * .5, 0, 1), Math.sin(W.time.value * 2.3) * .07); } else if (st === 'cast') { l.rotation.set(t * 17, castYaw, t * 5); } else { l.position.copy(Gear.mapTip()).add(a.copy(lp).sub(tip)); l.rotation.set(1.45, yaw, 0); lp2.copy(l.position); } }
  const lp2 = new V3();
  function frame(now) {
    requestAnimationFrame(frame); let dt = Math.min(.05, (now - prev) / 1000 || .016); prev = now; if (document.hidden) return; W.pace(dt); W.time.value += dt; slow = Math.min(1, slow + dt * 1.15); const sd = dt * slow; tick(sd, dt); W.draw();
  }
  function tick(sd, dt) {
    const n = Math.max(1, Math.ceil(sd / .0125)); for (let i = 0; i < n; i++) step(sd / n); look(dt); if (pullIn) { L = Math.max(.55, L - dt * 4.5); if (L <= .55) pullIn = 0; }
    const hold = st === 'lift' || st === 'hold'; if (reel) G.rotor += dt * 26 * reelT; Gear.draw(cam, hold); Gear.line.visible = !(st === 'keep' || st === 'free' || st === 'hold' || st === 'broke'); if (hold) { Gear.LIP(); const q = st === 'hold' ? 1 : smooth(.45, 1, t / .85), n = clamp(.34 + prize.len * .85, .46, 1.3); a.set(-.7, -.45, .75).normalize().applyQuaternion(cam.quaternion); X.set(.72, .5, -.35).normalize().applyQuaternion(cam.quaternion); Y.set(-.45, .8, .35).normalize().applyQuaternion(cam.quaternion); b.copy(st === 'hold' ? f.m.position : hp).addScaledVector(X, -.096).addScaledVector(Y, .054); c.set(-.5, -.75, -.1).applyQuaternion(cam.quaternion).add(cam.position); b.lerpVectors(c, b, q); c.set(-.42, -.78, .1).applyQuaternion(cam.quaternion).add(cam.position); Gear.LH.place(b, X, Y, c); }
    paintLure(); const to = st === 'water' || st === 'cast' ? a.copy(lp) : f && (st === 'fight' || st === 'bite' || st === 'lift') ? a.copy(f.m.position) : a.copy(Gear.lure.position); const eff = st === 'fight' ? tip.distanceTo(to) + Math.max(0, L - G.tip0.distanceTo(f.p)) : st === 'water' ? tip.distanceTo(to) + .015 + Math.min(.12, Math.max(0, L - G.tip0.distanceTo(lp))) : st === 'cast' ? L : 0; Gear.thread(a.clone(), eff, dt, st === 'fight' ? Math.max(0, T - .5) + strain : 0, strain > .3 ? '#ff6a4a' : 0);
    const q = f && st !== 'ready' ? f.p : lp; simA += dt; let c2 = 0; while (simA > 1 / 60 && c2++ < 2) { simA -= 1 / 60; const lx = st === 'ready' || st === 'hold' || st === 'whip' ? -Math.sin(yaw) * 9.5 : q.x, lz = st === 'ready' || st === 'hold' || st === 'whip' ? -Math.cos(yaw) * 9.5 : q.z; W.stepSim(lx, lz); } if (simA > .1) simA = 0;
    Snd.run(dt, reel && (st === 'water' || st === 'fight' || st === 'broke') ? reelT : 0, slip, T, wk, strain); $('kn').style.transform = `rotate(${G.crank * 57.3}deg)`; rb.hidden = !(st === 'water' || st === 'fight' || st === 'bite'); rb.classList.toggle('hot', strain > .3); rb.classList.toggle('on', !!reel); $('vig').style.opacity = clamp(strain * .7, 0, .9); if (sayT > 0 && (sayT -= dt) <= 0) $('say').classList.remove('on'); ghost();
  }
  const fit = () => W.size(); addEventListener('resize', fit); $('snd').setAttribute('aria-pressed', 'true');
  Promise.all(W.loads).then(() => new Promise(r => setTimeout(r, 60))).then(() => { W.size(); lp.set(0, 2, -2); W.bake(); go('ready'); if (!window.TEST) requestAnimationFrame(frame); $('load').classList.add('off'); setTimeout(() => $('load').remove(), 900); document.body.dataset.ok = 1; }).catch(e => { $('lt').textContent = 'Ton téléphone n’arrive pas à afficher la 3D.'; console.error(e); });
  window.FP = { S, tick, get st() { return st; }, get f() { return f; }, get T() { return T; }, get L() { return L; }, get strain() { return strain; }, get slip() { return slip; }, get rp() { return rp; }, get lp() { return lp; }, get D() { return near(); }, hold: (k, kg) => { clearFish(); hunter(9); }, Fish, hunter };
})();
