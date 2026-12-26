'use strict';
{
const $ = id => document.getElementById(id), rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0], CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FMT = n => { n = Math.round(n); if (n < 1e4) return n.toLocaleString('fr-FR'); const [d, u] = n < 1e6 ? [1e3, 'k'] : n < 1e9 ? [1e6, 'M'] : [1e9, 'Md']; return (Math.floor(n / d * 10) / 10).toLocaleString('fr-FR') + ' ' + u; };
const KG = k => k < 1 ? Math.max(1, Math.round(k * 1000)) + ' g' : k.toLocaleString('fr-FR', { maximumFractionDigits: k < 10 ? 2 : 1 }) + ' kg';

/* ---------- Sauvegarde ---------- */
const KEY = 'fishing-party-v1';
const S = { coins: 0, scrap: 0, zone: 0, zones: [0], gear: { rod: 0, reel: 0, line: 0, bait: 0 }, hat: 'bob', hats: ['bob'], dex: {}, arts: {}, weird: {}, junk: {}, msg: 0, gauge: 0, casts: 0, caught: 0, cups: 0, quests: [], sound: true };
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) Object.assign(S, o, { gear: { ...S.gear, ...o.gear } }); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const has = id => S.arts[id] === 2, zone = () => ZONES[S.zone], stat = k => GEAR[k].v[S.gear[k]];
const reelSpd = () => stat('reel') * (has('moteur') ? 1.2 : 1);
const mult = () => (1 + HATS.find(h => h.id === S.hat).b / 100 + Object.keys(S.dex).length * .02 + (has('tirelire') ? .2 : 0)) * (1 + Math.min(streak, 10) * .05) * (party > 0 ? 2 : 1);

/* ---------- Écran et état ---------- */
const cv = $('game'), g = cv.getContext('2d');
let W = 390, H = 780, U = 1, T = 0, phase = 'idle', held = false, party = 0, streak = 0, shake = 0, slow = 0;
let cam = { x: 90, y: 0 }, hook = { x: 0, y: 0, vx: 0, vy: 0 }, rod = { a: -1, v: 0, to: -1, bend: 0 }, tip = { x: 0, y: 0 };
let ents = [], parts = [], texts = [], power = 0, pT = 0, castPerfect = false, prey = null, tens = 0, over = 0, slackT = 0, mood = '', moodT = 0;
let fight = { rage: false, warn: 0, t: 0 }, land = null, gull = null, gullT = 14, tour = null, hintT = 0, clickT = 0, coinShown = S.coins, emptyT = 0;
function resize() { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2); U = Math.min(w / 380, h / 640); U = Math.max(U, Math.min(h / 820, 1.5)); if (w < 600) U = w / 390; W = w / U; H = h / U; cv.width = w * d; cv.height = h * d; g.setTransform(d * U, 0, 0, d * U, 0, 0); cv._k = d * U; }
addEventListener('resize', resize); resize();
const deckY = () => -34 + (S.zone ? Math.sin(T * 1.3) * 3 : 0), deckX = () => 34;
const homeX = () => W * .5 - 70 > 200 ? 200 : W * .5 - 85, handPos = () => ({ x: deckX() + 25, y: deckY() - 47 });
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const setMood = (m, t = 1.5) => { mood = m; moodT = t; };

/* ---------- Effets ---------- */
function burst(x, y, n, o = {}) { if (CALM) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = o.up ? rnd(-2.7, -.45) : rnd(TAU), s = rnd(o.s || 120) + (o.s || 120) * .3; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: o.g ?? 420, l: rnd(.5, o.l || 1), t: 0, r: rnd(2, o.r || 5), c: Array.isArray(o.c) ? pick(o.c) : o.c || '#e9fbff', k: o.k || 0, a: rnd(TAU) }); } if (parts.length > 260) parts.splice(0, parts.length - 260); }
const splash = (x, n = 22, s = 210) => { burst(x, -2, n, { up: 1, s, c: ['#ffffff', '#c9f6ff', zone().water[0]] }); };
const say = (s, x, y, c = '#fff', z = 24, l = 1.3) => texts.push({ s, x, y, c, z, l, t: 0 });
function toast(s, c) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = s; if (c) d.style.background = c; $('toasts').append(d); setTimeout(() => d.remove(), 2700); while ($('toasts').children.length > 2) $('toasts').firstChild.remove(); }
function flyCoins(n) { const to = $('coins').getBoundingClientRect(); for (let i = 0; i < Math.min(14, 3 + n); i++) { const d = document.createElement('i'); d.className = 'coin fly'; const x = innerWidth / 2 + rnd(-70, 70), y = innerHeight * .66 + rnd(-40, 40); d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.append(d); const an = d.animate([{ transform: 'scale(.3)' }, { transform: 'scale(1.3)', offset: .25 }, { transform: `translate(${to.left + 14 - x}px,${to.top + 14 - y}px) scale(.8)` }], { duration: 520 + i * 45, easing: 'cubic-bezier(.5,0,.8,.6)' }); an.onfinish = () => { d.remove(); Snd.coin(i); }; } }
function earn(n) { S.coins += Math.round(n); flyCoins(Math.log2(n + 1)); save(); hud(); }

/* ---------- Population sous l'eau ---------- */
function species(y) {
  const z = zone(), luck = stat('bait') + (has('longuevue') ? .5 : 0) + (party > 0 ? 1.2 : 0) + (castPerfect ? .25 : 0), d = y / z.depth;
  const base = [100, 46, 17, 5, 1.3], l = FISH.filter(f => f.z === S.zone && d >= f.y[0] - .03 && d <= f.y[1] + .03).map(f => [f, base[f.r] * (1 + luck * f.r * .8)]);
  if (S.msg >= MESSAGES.length && d > .5) l.push([FISH.find(f => f.id === 'plouf'), S.dex.plouf ? .5 : 4]);
  return wpick(l);
}
function wpick(l) { let s = l.reduce((a, b) => a + b[1], 0) * Math.random(); for (const [v, w] of l) if ((s -= w) <= 0) return v; return l.length ? l[l.length - 1][0] : null; }
function spawn(any) {
  const z = zone(), dir = pick([-1, 1]), hx = phase === 'idle' || phase === 'charge' ? cam.x : hook.x, hy = Math.max(cam.y, 0);
  let x = any ? rnd(cam.x - W * .5, cam.x + W * 1.1) : cam.x - dir * (W * .5 + rnd(50, 160)), y = clamp(hy + rnd(-H * .5, H * .62), 34, z.depth - 6); 
  // La ligne qui coule vite doit rencontrer du monde : on peuple juste sous l'écran.
  if (!any && phase === 'sink' && !held && cam.y + H * .5 + 30 < z.depth && Math.random() < .75) { y = Math.min(z.depth - 6, cam.y + H * .5 + rnd(30, 240)); x = cam.x + rnd(-W * .5, W * .5); }
  if (x < 150) x = rnd(170, 160 + W);
  const e = { x, y, by: y, dir, st: 'swim', t: rnd(9), ph: rnd(9), cool: 0 };
  const r = Math.random(), wm = has('boussole') ? 2 : 1, junkP = party > 0 || (tour && tour.on) ? 0 : GEAR.bait.junk[S.gear.bait];
  const arts = ARTS.filter(a => a.z <= S.zone && !S.arts[a.id]);
  if (!(tour && tour.on) && phase !== 'idle' && r < .022 * wm) { e.kind = 'weird'; e.def = wpick(WEIRD.filter(w => w.id !== 'bouteille' || S.msg < MESSAGES.length).map(w => [w, w.w])); e.L = 44; }
  else if (!(tour && tour.on) && phase !== 'idle' && arts.length && r < .022 * wm + .02 && S.caught > 2) { e.kind = 'art'; e.def = pick(arts); e.L = 44; }
  else if (Math.random() < junkP) { e.kind = 'junk'; e.def = pick(JUNK); e.L = 38; }
  else {
    const f = species(y); if (!f) return; e.kind = 'fish'; e.def = f; const k = Math.random() ** 1.8; e.k = k; e.kg = lerp(f.kg[0], f.kg[1], k); e.L = f.L * (.82 + k * .42); e.gold = Math.random() < (party > 0 ? .06 : .015) && f.r < 5; e.v = rnd(16, 42) + f.r * 5;
    if (ents.filter(o => o.kind === 'fish' && o.def.r > 2).length && f.r > 2) return;
  }
  if (e.kind !== 'fish') { e.v = rnd(5, 14); e.rot = rnd(-.6, .6); if (Math.random() < .35) { e.y = e.by = z.depth - 4; e.v = 0; } }
  ents.push(e);
}
function repop() { ents = ents.filter(e => e === prey); for (let i = 0; i < 9 + W * H / 45000; i++) spawn(true); }

/* ---------- Déroulé d'une pêche ---------- */
const maxCast = () => 230 + S.gear.rod * 85, maxDepth = () => Math.min(stat('line'), zone().depth - 8);
function press() {
  Snd.init(); held = true; if (!$('card').hidden || !$('sheet').hidden) return;
  if (phase === 'idle') { phase = 'charge'; pT = 0; document.body.classList.add('busy'); }
  else if (phase === 'sink') { const b = ents.find(e => e.st === 'bite'); if (b) hookIt(b); }
}
function release() {
  if (!held) return; held = false;
  if (phase === 'charge') {
    castPerfect = power > .9; phase = 'cast'; S.casts++; rod.to = -.35; rod.v = 16; const h = tip, d = 90 + maxCast() * Math.max(.12, power), t = .55 + d / 900;
    hook = { x: h.x, y: h.y, vx: d / t, vy: -330 * t - h.y / t * -1, g: 0 }; hook.g = 2 * (-h.y - hook.vy * t) / (t * t); prey = null; Snd.cast();
    if (castPerfect) say('Lancer parfait !', h.x + 40, h.y - 40, '#ffe45c', 24);
  }
}
function hookIt(e) {
  const perfect = e.t < .32; prey = e; e.st = 'hooked'; phase = 'fight'; tens = .35; over = slackT = 0; fight = { rage: false, warn: 0, t: rnd(.9, 1.6) }; ents.forEach(o => { if (o !== e && o.st !== 'swim') o.st = 'swim'; });
  Snd.hook(perfect); buzz(perfect ? [30, 30, 60] : 40); shake = 7; burst(e.x, e.y, perfect ? 26 : 12, { g: 0, s: 150, c: perfect ? ['#ffe45c', '#fff'] : '#fff' });
  if (perfect) { e.perfect = 1; tens = .6; say('PARFAIT !', e.x, e.y - 42, '#ffe45c', 34); quest('perfect'); gauge(5); }
}
function grab(e) { prey = e; e.st = 'hooked'; phase = 'haul'; Snd.hook(); buzz(25); shake = 4; e.rot = 0; say(e.kind === 'junk' ? 'Oh… quelque chose !' : 'C’EST QUOI ÇA ?!', e.x, e.y - 36, e.kind === 'junk' ? '#fff' : '#7bf5d0', e.kind === 'junk' ? 20 : 28); }
function endCast(msg, bad) { phase = 'idle'; prey = null; hook.gone = true; document.body.classList.remove('busy'); if (msg) toast(msg); if (bad) { if (streak > 2) toast('Série de ' + streak + ' perdue'); streak = 0; setMood('strain', 1.6); Snd.sad(); } save(); hud(); }
function lose(why) { const e = prey; e.st = 'flee'; e.dir = 1; e.t = 0; if (why === 'snap') { Snd.snap(); shake = 14; buzz([80, 40, 80]); } endCast(pick(FAILS[why]), true); }
function landIt() { const e = prey; ents = ents.filter(o => o !== e); land = { e, t: 0, x: e.x, y: Math.min(e.y, 0) }; phase = 'land'; splash(e.x, 34, 270); Snd.splash(); shake = 6; setMood('wow', 2); rod.to = -1.5; }

function stepEnt(e, dt) {
  e.t += dt; const sx = Math.abs(e.x - cam.x), sy = Math.abs(e.y - cam.y); if (phase === 'sink' && !held && e.st === 'swim' && e.y < cam.y - H * .5 - 60) return false; if (e !== prey && (sx > W * .5 + 420 || sy > H * .5 + 330)) return false;
  if (e.st === 'hooked') return true;
  if (e.st === 'flee') { e.x += e.dir * 330 * dt; e.y = Math.max(20, e.y + 60 * dt); return e.t < 2; }
  const dx = hook.x - e.x, dy = hook.y - e.y, d = Math.hypot(dx, dy), active = phase === 'sink' && hook.y > 6;
  if (e.kind !== 'fish') { e.x += e.dir * e.v * dt; if (e.x < 150) e.dir = 1; if (e.v) e.y = e.by + Math.sin(T * .8 + e.ph) * 7; if (active && d < 26 && !ents.some(o => o.st === 'nib' || o.st === 'bite')) grab(e); return true; }
  const m = e.L * .42;
  if (e.st === 'swim') {
    e.x += e.dir * e.v * dt; e.y += (e.by + Math.sin(T * .7 + e.ph) * 9 - e.y) * dt * 2; if (e.x < 150 && e.dir < 0) e.dir = 1; e.cool -= dt;
    const R = (GEAR.bait.rad[S.gear.bait] + e.L * .3) * (has('aimant') ? 1.25 : 1) * (party > 0 ? 1.6 : 1);
    if (active && d < R && e.cool <= 0 && !ents.some(o => ['come', 'nib', 'bite'].includes(o.st)) && Math.random() < dt * (3.2 - e.def.r * .35)) { e.st = 'come'; e.t = 0; }
  } else if (!active) { e.st = 'swim'; e.by = e.y; }
  else if (e.st === 'come') { e.dir = dx > 0 ? 1 : -1; const gx = hook.x - e.dir * m - e.x, gy = hook.y - e.y, q = Math.hypot(gx, gy), v = Math.min(q / dt, 105 + e.def.r * 16); e.x += gx / q * v * dt || 0; e.y += gy / q * v * dt || 0; if (q < 7) { e.st = 'nib'; e.t = 0; e.n = 1 + (Math.random() * 2.2 | 0); } else if (e.t > 5) { e.st = 'swim'; e.by = e.y; e.cool = 3; } }
  else if (e.st === 'nib') { e.x = hook.x - e.dir * (m + 9 * Math.abs(Math.sin(e.t * 5))); e.y = hook.y; if (e.t > .5) { e.t = 0; if (e.n-- <= 0) { e.st = 'bite'; Snd.bite(); buzz(60); burst(hook.x, hook.y, 8, { g: 0, s: 90, c: '#ffe45c' }); } else { Snd.nibble(); burst(hook.x, hook.y, 3, { g: -60, s: 30 }); } } }
  else if (e.st === 'bite') { e.x = hook.x - e.dir * m; e.y = hook.y; if (e.t > (has('montre') ? 1.45 : 1.05)) { e.st = 'flee'; e.t = 0; e.dir = 1; toast(pick(FAILS.miss)); Snd.sad(); setMood('strain'); } }
  return true;
}

function update(dt) {
  T += dt; if (moodT > 0 && (moodT -= dt) <= 0) mood = ''; shake = Math.max(0, shake - dt * 26);
  if (phase === 'charge') { pT += dt; power = .5 - .5 * Math.cos(pT * 3.1); rod.to = -1 - power * 1.65; if ((clickT -= dt) < 0) { Snd.charge(power); clickT = .07; } }
  rod.v += ((rod.to - rod.a) * 190 - rod.v * 17) * dt; rod.a += rod.v * dt; const hp = handPos(), len = 92 + S.gear.rod * 4;
  let bx = Math.cos(rod.a) * len, by = Math.sin(rod.a) * len, bend = 0; if (phase === 'fight') bend = .25 + tens * .75; else if (phase === 'haul') bend = held ? .55 : .25;
  rod.bend += (bend - rod.bend) * Math.min(1, dt * 9); { const a = Math.atan2(hook.y - hp.y - by, hook.x - hp.x - bx), k = rod.bend * 40; bx += Math.cos(a) * k; by += Math.sin(a) * k; } tip.x = hp.x + bx; tip.y = hp.y + by;

  if (phase === 'cast') { hook.vy += hook.g * dt; hook.x += hook.vx * dt; hook.y += hook.vy * dt; if (hook.vy > 0 && hook.y >= 0) { hook.y = 3; phase = 'sink'; rod.to = -.85; Snd.plop(); splash(hook.x, 16, 160); emptyT = 0; if (!S.caught || (party <= 0 && !(tour && tour.on) && Math.random() < GEAR.bait.junk[S.gear.bait] * .5)) { const j = S.caught ? pick(JUNK) : JUNK[0], y = S.caught ? rnd(60, Math.min(maxDepth() - 20, 190)) : 80; ents.push({ kind: 'junk', def: j, x: hook.x + 6, y, by: y, dir: 1, v: 0, L: 40, st: 'swim', t: 0, ph: 0 }); } } }
  if (phase === 'sink') {
    const busy = ents.find(e => e.st === 'bite' || e.st === 'nib'), mx = maxDepth();
    if (busy) hook.y += Math.sin(T * 40) * (busy.st === 'bite' ? .8 : .15);
    else if (held) { const dx = tip.x + 8 - hook.x, dy = -hook.y, d = Math.hypot(dx, dy) || 1, v = 70 + reelSpd() * .75; hook.x += dx / d * v * dt; hook.y += dy / d * v * dt; if ((clickT -= dt) < 0) { Snd.click(.2); clickT = .08; } if (hook.y < 5 || d < 14) endCast(pick(FAILS.empty)); }
    else if (hook.y < mx) { hook.y = Math.min(mx, hook.y + (66 + S.gear.line * 48) * (has('scaphandre') ? 2 : 1) * dt); hook.x += Math.sin(T * 1.7) * 6 * dt; }
  }
  if (phase === 'haul') {
    const e = prey, dx = tip.x + 10 - e.x, dy = 4 - e.y, d = Math.hypot(dx, dy) || 1;
    if (held) { const v = reelSpd() * 1.35 + 40; e.x += dx / d * v * dt; e.y += dy / d * v * dt; if ((clickT -= dt) < 0) { Snd.click(.3); clickT = .07; } } else e.y = Math.min(zone().depth, e.y + 16 * dt);
    e.rot = Math.sin(T * 5) * .25; hook.x = e.x; hook.y = e.y - e.L * .3; if (d < 26) landIt();
  }
  if (phase === 'fight') fightStep(dt);
  if (phase === 'land') { land.t += dt * (land.t > .4 && land.t < .62 ? .45 : 1); const k = Math.min(1, land.t / .85), to = handPos(); land.cx = lerp(land.x, to.x + 22, k); land.cy = lerp(land.y, to.y - 30, k) - Math.sin(k * Math.PI) * 120; hook.x = land.cx; hook.y = land.cy; if (Math.random() < .5) burst(land.cx, land.cy, 1, { s: 30, c: '#c9f6ff' }); if (k >= 1) { phase = 'card'; showCard(land.e); land = null; hook.gone = true; rod.to = -1; } }
  if (phase === 'idle') { rod.to = -1 + (party > 0 ? Math.sin(T * 13) * .12 : Math.sin(T) * .03); held = false; }

  ents = ents.filter(e => stepEnt(e, dt)); if (ents.length < 9 + W * H / 45000) spawn();
  for (const p of parts) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k) { p.a += dt * 6; p.vx *= .98; } } parts = parts.filter(p => p.t < p.l);
  for (const t of texts) t.t += dt; texts = texts.filter(t => t.t < t.l);

  const under = phase !== 'idle' && phase !== 'charge' && phase !== 'card', f = prey && phase !== 'land' ? prey : hook;
  let cx = homeX(), cy = -H * .02; if (under) { cx = Math.max(cx, f.x - W * .08); cy = Math.max(cy, f.y + (phase === 'fight' ? H * .08 : H * .1)); cy = Math.max(-H * .02, Math.min(cy, zone().depth + 100 - H / 2)); if (phase === 'cast') cy = -H * .02; }
  const k = 1 - Math.exp(-dt * (phase === 'cast' ? 5 : 4.2)); cam.x += (cx - cam.x) * k; cam.y += (cy - cam.y) * k;

  const paused = phase === 'card' || !$('sheet').hidden;
  if (party > 0 && !paused) { party -= dt; if (party <= 0) { party = 0; Snd.setParty(false); toast('Fin de la fête… pour l’instant'); document.body.classList.remove('party'); hud(); } if (!CALM && Math.random() < .3) parts.push({ x: cam.x + rnd(-W / 2, W / 2), y: cam.y - H / 2, vx: rnd(-30, 30), vy: 80, g: 20, l: 3, t: 0, r: 5, c: pick(['#ff4f9a', '#ffe45c', '#7bf0ff', '#8dff9a']), k: 1, a: 0 }); }
  if (party > 0) $('fill').style.width = party / (28 + (has('boule') ? 12 : 0)) * 100 + '%';
  if (tour && tour.on && !paused) tourStep(dt);
  if (!paused && phase === 'idle') { gullT -= dt; if (gullT < 0 && !gull) { gull = { x: cam.x + W / 2 + 40, y: -H * .24, hit: 0 }; Snd.gull(); gullT = rnd(28, 55); } }
  if (gull) { gull.x -= (gull.hit ? 190 : 62) * dt; gull.y += gull.hit ? -120 * dt : Math.sin(T * 3) * 14 * dt; if (gull.x < cam.x - W / 2 - 60) gull = null; }
  hintT -= dt; if (hintT < 0) { hintT = .2; hint(); }
}

function fightStep(dt) {
  const e = prey, f = e.def, F0 = fight, P = stat('rod'), str = f.r === 5 ? P * 1.6 : f.s * (.88 + (e.k || 0) * .3), q = clamp(str / P, .15, 4);
  F0.t -= dt; if (F0.t <= 0) { if (F0.rage) { F0.rage = false; F0.t = rnd(1.4, 2.7) / Math.max(.8, Math.sqrt(q)); } else if (F0.warn) { F0.warn = 0; F0.rage = true; F0.t = rnd(.7, 1.1) + Math.min(.7, q * .3); Snd.splash(); if (e.y < 110) { F0.jump = .01; } } else { F0.warn = 1; F0.t = .45; } }
  const tg = held ? (F0.rage ? 1.35 : .46 + .23 * q) : (F0.rage ? .3 : 0), sp = held ? (F0.rage ? 1.5 * Math.sqrt(Math.max(.6, q)) : 2.1) : 2.4; tens = clamp(tens + (tg - tens) * sp * dt * (held && has('trident') ? .72 : 1), 0, 1.2);
  const sweet = tens > .52 && tens < .86, dx = tip.x + 10 - e.x, dy = 6 - e.y, d = Math.hypot(dx, dy) || 1; let v;
  if (held) { v = reelSpd() * (sweet ? 1.45 : .8) * (F0.rage ? .22 : 1) / (.55 + .45 * q); if ((clickT -= dt) < 0) { Snd.click(tens); clickT = .1 - tens * .05; } } else v = F0.rage ? -(45 + 55 * Math.min(2, q)) : -10;
  const w = Math.sin(T * (F0.rage ? 7 : 2.6) + e.ph) * (F0.rage ? 95 : 32), ux = dx / d, uy = dy / d; e.x += (ux * v - uy * w) * dt; e.y += (uy * v + ux * w) * dt;
  e.x = Math.min(e.x, maxCast() + 420); e.y = clamp(e.y, 14, zone().depth - 5); e.dir = held && !F0.rage ? -1 : (F0.rage ? 1 : e.dir); e.jy = 0;
  if (F0.jump) { F0.jump += dt * 1.5; if (F0.jump < 1) { e.jy = -Math.sin(F0.jump * Math.PI) * (95 + e.y); if (F0.jump < .06 || F0.jump > .95) splash(e.x, 5, 190); } else F0.jump = 0; }
  if (sweet && held && Math.random() < .35) burst(e.x, e.y + e.jy, 1, { g: -40, s: 50, c: '#8dff9a' }); if (Math.random() < .25) burst(e.x, e.y, 1, { g: -130, s: 26, r: 4 });
  hook.x = e.x + e.dir * e.L * .4; hook.y = e.y + e.jy; setMood('strain', .2); if (tens > .88 && !CALM) shake = Math.max(shake, 3);
  if (tens >= 1) { over += dt; if (over > (has('trident') ? .75 : .38)) return lose('snap'); } else over = Math.max(0, over - dt);
  if (tens < .04 && !held) { slackT += dt; if (slackT > 3.4) return lose('slack'); } else slackT = 0;
  if (d < 34 + e.L * .22 && !F0.jump) landIt();
}

/* ---------- Party, défis, tournoi ---------- */
function gauge(n) { if (party > 0) return; const b = S.gauge; S.gauge = Math.min(100, S.gauge + n * (has('radio') ? 1.4 : 1)); if (b < 100 && S.gauge >= 100) { toast('La Fishing Party est prête !', '#ff4f9a'); Snd.win(2); } hud(); }
function startParty() { if (S.gauge < 100 || party > 0) return; Snd.init(); S.gauge = 0; party = 28 + (has('boule') ? 12 : 0); Snd.setParty(true); document.body.classList.add('party'); quest('party'); say('FISHING PARTY !', cam.x, cam.y - 60, '#ffe45c', 40, 2.2); toast('Gains doublés, zéro bricole, poissons en folie', '#ff4f9a'); buzz([50, 50, 50, 50, 120]); if (phase === 'idle') repop(); hud(); }
function newQuest(not) { const o = pick(QUESTS.filter(q => !S.quests.some(x => x.k === q.k) && q.k !== not)); S.quests.push({ k: o.k, n: pick(o.n), p: 0 }); }
function quest(k, n = 1, abs) { for (const q of S.quests) if (q.k === k && q.p < q.n) { q.p = abs ? Math.max(q.p, n) : q.p + n; if (q.p >= q.n) { q.p = q.n; toast('Défi réussi ! Va chercher ta prime', '#1f9d63'); } } hud(); }
while (S.quests.length < 3) newQuest();
const qReward = q => { const o = QUESTS.find(x => x.k === q.k); return Math.round(zone().avg * o.m * (o.max ? 1 : Math.sqrt(q.n)) * 1.4); };
const fee = () => Math.round(zone().avg * 2);
function startTour() { if (S.coins < fee()) return Snd.no(); S.coins -= fee(); const av = FISH.filter(f => f.z === S.zone && f.r < 3).reduce((a, f) => a + (f.kg[0] + f.kg[1]) / 2, 0) / 4; tour = { on: true, t: 120, me: 0, r: [...RIVALS].sort(() => Math.random() - .5).slice(0, 4).map((n, i) => ({ n, s: 0, k: av * [1.2, 2.6, 4.2, 6.2][i] * rnd(.8, 1.25), nx: rnd(8, 20) })) }; closeSheet(); toast('Deux minutes. Le plus gros total gagne !', '#ff7a2e'); Snd.win(2); repop(); save(); hud(); }
function tourStep(dt) { tour.t -= dt; for (const r of tour.r) if (tour.t < 118 && (r.nx -= dt) < 0) { r.nx = rnd(12, 24); r.s += r.k / 6 * rnd(.4, 1.6); } const l = rank(); $('tour').textContent = `${Math.max(0, Math.ceil(tour.t))} s · ${l.findIndex(x => x.me) + 1}ᵉ sur 5 · ${KG(tour.me)}`; if (tour.t <= 0 && phase === 'idle') { tour.on = false; endTour(l); } }
const rank = () => [{ n: 'Toi', s: tour.me, me: 1 }, ...tour.r].sort((a, b) => b.s - a.s || (a.me ? 1 : -1));
function endTour(l) { const p = l.findIndex(x => x.me), pr = Math.round(zone().avg * [14, 7, 3.5, 0, 0][p] * (tour.me ? 1 : 0)); if (!p) S.cups++; tour = null; hud(); phase = 'card'; openCard({ tag: 'Tournoi', col: '#ff7a2e', title: p ? `${p + 1}ᵉ place` : 'Victoire !', sub: p ? 'Le héron se moque de toi.' : 'La foule est en délire. Enfin, le canard.', html: '<ol class="rank">' + l.map(x => `<li${x.me ? ' class="me"' : ''}><span>${x.n}</span><b>${KG(x.s)}</b></li>`).join('') + '</ol>', btns: [[pr ? `Encaisser ${FMT(pr)}` : 'La revanche viendra', () => { if (pr) earn(pr); shut(); }]] }); Snd.win(p ? 1 : 4); }

/* ---------- Carte de prise ---------- */
let cardDraw = null;
function openCard(o) { const c = $('card'); c.hidden = false; c.style.setProperty('--r', o.col); $('ctag').textContent = o.tag; $('ctitle').textContent = o.title; $('csub').textContent = o.sub || ''; $('cextra').innerHTML = o.html || ''; $('cpic').hidden = !o.draw; cardDraw = o.draw || null; const b = $('cbtns'); b.replaceChildren(); const born = performance.now(); o.btns.forEach(([t, f, k], i) => { const e = document.createElement('button'); e.className = 'btn ' + (k || (i ? 'alt' : '')); e.textContent = t; e.onclick = () => { if (performance.now() - born > 350) f(); }; b.append(e); }); }
function shut() { $('card').hidden = true; cardDraw = null; endCast(); if (party <= 0) mood = ''; }
const drawBig = (fn) => (c, w, h, t) => { c.save(); c.translate(w / 2, h / 2); c.rotate(CALM ? 0 : Math.sin(t * 1.6) * .05); fn(c, t); c.restore(); };
function showCard(e) {
  streak++; quest('streak', streak, true); const z = zone(); setMood('happy', 9);
  if (e.kind === 'fish') {
    const f = e.def, d = S.dex[f.id], isNew = !d, rec = d && e.kg > d.kg, price = Math.max(1, Math.round((f.r === 5 ? 250000 : f.p) * (.75 + (e.k || 0) * .7) * (e.gold ? 5 : 1) * mult()));
    S.dex[f.id] = { n: (d ? d.n : 0) + 1, kg: Math.max(e.kg, d ? d.kg : 0), gold: (d && d.gold) || e.gold ? 1 : 0 }; S.caught++; if (tour && tour.on) tour.me += e.kg; quest('fish'); if (f.r > 1) quest('rare'); gauge(9 + f.r * 5);
    Snd.win(f.r); buzz(f.r > 2 ? [60, 40, 60, 40, 140] : 40); burst(handPos().x + 20, handPos().y - 40, 24 + f.r * 14, { s: 220, c: [RAR[f.r].c, '#fff', '#ffe45c'], k: 1, l: 1.6 });
    const tags = []; if (isNew) tags.push('Nouvelle espèce, +2 % sur les ventes'); if (rec) tags.push('Record battu'); if (e.gold) tags.push('Doré, prix ×5'); if (party > 0) tags.push('Party ×2'); if (streak > 1) tags.push('Série de ' + streak);
    openCard({ tag: RAR[f.r].n, col: RAR[f.r].c, title: f.n, sub: f.q, draw: drawBig((c, t) => Draw.fish(c, f, 0, 0, Math.min(250, 170 + f.r * 16) * (f.h > .28 ? .85 : 1), t, { gold: e.gold, party: party > 0, gasp: 1 })), html: `<p class="kg">${KG(e.kg)}</p>` + (tags.length ? `<p class="tags">${tags.map(t => `<span>${t}</span>`).join('')}</p>` : ''), btns: [[`Vendre ${FMT(price)}`, () => { earn(price); shut(); }]] });
  } else if (e.kind === 'junk') {
    const j = e.def, price = Math.round(z.avg * .28 * mult()) + 1; S.junk[j.id] = (S.junk[j.id] || 0) + 1; S.caught++; quest('junk'); gauge(5); Snd.junk();
    openCard({ tag: 'Bricole', col: '#b08a5a', title: j.n, sub: j.q, draw: drawBig(c => Draw.thing(c, j.id, 0, 0, 130)), btns: [[`Vendre ${FMT(price)}`, () => { earn(price); shut(); }], [`Démonter +${j.s} ferraille`, () => { S.scrap += j.s; Snd.buy(); shut(); }]] });
  } else if (e.kind === 'art') {
    const a = e.def; S.arts[a.id] = 1; Snd.win(4); gauge(20); openCard({ tag: 'Objet à réparer', col: '#ff7a2e', title: a.n, sub: a.q, draw: drawBig(c => Draw.thing(c, a.id, 0, 0, 135, { broken: 1 })), html: `<p class="tags"><span>Réparé : ${a.b.toLowerCase()}</span></p>`, btns: [['Direction l’atelier', () => { shut(); openSheet('atelier'); }], ['Plus tard', shut]] });
  } else weird(e.def, z);
  save();
}
function weird(w, z) {
  S.weird[w.id] = (S.weird[w.id] || 0) + 1; Snd.win(3); gauge(15); const A = z.avg * mult(), base = { tag: 'Bizarre', col: '#12b89a', title: w.n, sub: w.q, draw: drawBig(c => Draw.thing(c, w.id, 0, 0, 140)) };
  const gain = n => () => { earn(n); shut(); };
  if (w.id === 'bouteille') { const m = MESSAGES[S.msg++] || MESSAGES[0]; openCard({ ...base, html: `<p class="msg">${m}</p><p class="tags"><span>Message ${S.msg} sur ${MESSAGES.length}</span></p>`, btns: [[`Garder les ${FMT(A * 2)} pièces au fond`, gain(A * 2)]] }); }
  else if (w.id === 'coffre') { const l = [['Le jackpot !', () => earn(A * 9)], ['Un peu de ferraille', () => { S.scrap += 12; }], ['Une petite bourse', () => earn(A * 2.5)]].sort(() => Math.random() - .5); openCard({ ...base, btns: ['Coffre gauche', 'Coffre du milieu', 'Coffre droit'].map((t, i) => [t, () => { const r = l[i]; r[1](); Snd.win(r[0][3] === 'j' ? 4 : 1); toast(r[0], '#b26a33'); shut(); }, 'alt']) }); }
  else if (w.id === 'lampe') openCard({ ...base, btns: [[`La richesse : ${FMT(A * 6)}`, gain(A * 6), 'alt'], ['La fête : jauge Party pleine', () => { shut(); if (party <= 0) { S.gauge = 99; gauge(5); } }, 'alt'], ['Le bricolage : 15 ferraille', () => { S.scrap += 15; Snd.buy(); shut(); }, 'alt']] });
  else if (w.id === 'bouchon') openCard({ ...base, btns: [['Le remettre, discrètement', () => { S.gauge = Math.min(99, S.gauge); gauge(35); toast('Les poissons t’applaudissent : jauge Party +35'); shut(); }], [`Le vendre ${FMT(A * 3)}`, gain(A * 3)]] });
  else openCard({ ...base, btns: [[`Vendre ${FMT(A * 4)}`, gain(A * 4)], ['Démonter +9 ferraille', () => { S.scrap += 9; Snd.buy(); shut(); }]] });
}

/* ---------- Interface ---------- */
function hint() {
  let s = ''; if (!$('card').hidden || !$('sheet').hidden) s = ''; else if (phase === 'idle') s = S.casts < 4 ? 'Maintiens le doigt pour armer' : ''; else if (phase === 'charge') s = S.casts < 5 ? 'Relâche quand la jauge est en haut !' : '';
  else if (phase === 'sink') s = ents.some(e => e.st === 'bite') ? 'TOUCHE !' : S.casts < 7 ? 'Maintiens pour remonter la ligne' : ''; else if (phase === 'haul') s = S.caught < 6 ? 'Maintiens pour remonter' : '';
  else if (phase === 'fight') s = fight.rage ? 'IL TIRE, LÂCHE !' : fight.warn ? 'Attention…' : held ? '' : 'Maintiens pour mouliner !';
  const h = $('hint'); if (h.textContent !== s) { h.textContent = s; h.className = /!$/.test(s) && phase !== 'charge' ? 'hot' : ''; }
}
function hud() {
  $('zone').textContent = zone().n; $('scrap').textContent = S.scrap; if (party <= 0) $('fill').style.width = S.gauge + '%'; const rdy = S.gauge >= 100 && party <= 0; $('party').classList.toggle('ready', rdy); $('plabel').textContent = party > 0 ? 'Gains ×2 !' : rdy ? 'Lancer la fête !' : 'Fishing Party';
  $('tour').hidden = !(tour && tour.on); const can = Object.keys(GEAR).some(k => { const c = GEAR[k].cost[S.gear[k] + 1]; return c && c <= S.coins && useful(k); }); $('n-shop').classList.toggle('dot', can);
  $('n-quests').classList.toggle('dot', S.quests.some(q => q.p >= q.n)); $('n-atelier').classList.toggle('dot', ARTS.some(a => S.arts[a.id] === 1 && a.sc <= S.scrap)); const nz = ZONES[S.zones.length]; $('n-map').classList.toggle('dot', !!nz && nz.cost <= S.coins);
}
const useful = k => k !== 'line' || stat('line') < zone().depth || S.zones.length > S.zone + 1;
const bars = (n, m) => `<span class="lv">${Array.from({ length: m }, (_, i) => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span>`, coin = '<i class="coin"></i>';
let tab = '', dexZ = 0;
const PANEL = {
  shop: ['Boutique', () => Object.entries(GEAR).map(([k, o]) => { const l = S.gear[k], c = o.cost[l + 1]; return `<article><canvas data-gear="${k}" width="112" height="112"></canvas><div><h3>${o.names[l]}</h3>${bars(l, o.cost.length)}<p>${c ? `Ensuite : ${o.names[l + 1]}. ${o.up}.` : 'Tu as le meilleur du monde.'}</p></div>${c ? `<button class="btn buy" data-buy="${k}" ${c > S.coins ? 'aria-disabled="true"' : ''}>${coin}${FMT(c)}</button>` : '<b class="ok">Max</b>'}</article>`; }).join('') + '<h3 class="sep">Chapeaux</h3><div class="grid">' + HATS.map(h => { const own = S.hats.includes(h.id); return `<button class="cell${S.hat === h.id ? ' sel' : ''}" data-hat="${h.id}" ${!own && h.cost > S.coins ? 'aria-disabled="true"' : ''}><canvas data-hatpic="${h.id}" width="160" height="110"></canvas><b>${h.n}</b><small>${own ? (S.hat === h.id ? 'Porté' : 'Mettre') : coin + FMT(h.cost)}${h.b ? `, ventes +${h.b} %` : ''}</small></button>`; }).join('') + '</div>'],
  atelier: ['Atelier', () => `<p class="lead">Repêche des objets cassés, démonte des bricoles pour la ferraille, et répare. Chaque objet réparé donne un bonus pour toujours.</p><p class="stock">Ferraille en stock : <b>${S.scrap}</b></p>` + ARTS.map(a => { const s = S.arts[a.id]; return `<article class="${s ? '' : 'off'}"><canvas data-thing="${a.id}" data-sil="${s ? '' : 1}" data-broken="${s === 1 ? 1 : ''}" width="112" height="112"></canvas><div><h3>${s ? a.n : 'Objet perdu'}</h3><p>${s ? a.b : 'À repêcher : ' + ZONES[a.z].n}</p></div>${s === 2 ? '<b class="ok">Réparé</b>' : s ? `<button class="btn buy" data-fix="${a.id}" ${a.sc > S.scrap ? 'aria-disabled="true"' : ''}>${a.sc} ferraille</button>` : ''}</article>`; }).join('')],
  map: ['Où pêcher ?', () => ZONES.map((z, i) => { const own = S.zones.includes(i), next = i === S.zones.length; return `<article class="place" style="background:linear-gradient(${z.sky[0]},${z.sky[1]} 44%,${z.water[0]} 45%,${z.water[1]})"><div><h3>${own || next ? z.n : 'Eaux inconnues'}</h3><p>${own || next ? z.d : 'Achète d’abord le bateau précédent.'}</p><p><b>${z.boat}</b>, ${Math.round(z.depth / 20)} m de fond</p></div>${S.zone === i ? '<b class="ok">Tu es ici</b>' : own ? `<button class="btn buy" data-go="${i}">Y aller</button>` : next ? `<button class="btn buy" data-boat="${i}" ${z.cost > S.coins ? 'aria-disabled="true"' : ''}>${coin}${FMT(z.cost)}</button>` : ''}</article>`; }).join('')],
  dex: ['Carnet', () => { const n = Object.keys(S.dex).length, zs = [...ZONES.map((z, i) => [i, z.n.replace(/^(La |Le |Les )/, '')]), [9, 'Bizarre']]; return `<p class="lead">${n} espèces sur ${FISH.length}. Ventes : +${n * 2} %.${S.cups ? ` Tournois gagnés : ${S.cups}.` : ''}</p><div class="tabs">${zs.map(([i, t]) => `<button data-dex="${i}" class="${dexZ === i ? 'sel' : ''}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div><div class="grid">` + (dexZ === 9 ? [...WEIRD.map(w => cell('thing', w, S.weird[w.id])), ...JUNK.map(w => cell('thing', w, S.junk[w.id])), dexCell(FISH.find(f => f.r === 5))] : FISH.filter(f => f.z === dexZ).map(dexCell)).join('') + '</div>'; }],
  quests: ['Défis', () => `<article class="cup"><canvas data-cup="1" width="112" height="112"></canvas><div><h3>Grand tournoi</h3><p>Deux minutes contre quatre rivaux. Le plus gros poids total gagne jusqu’à ${FMT(zone().avg * 14)}.</p></div>${tour ? '<b class="ok">En cours</b>' : `<button class="btn buy" data-tour="1" ${fee() > S.coins ? 'aria-disabled="true"' : ''}>${coin}${FMT(fee())}</button>`}</article>` + S.quests.map((q, i) => { const o = QUESTS.find(x => x.k === q.k), done = q.p >= q.n; return `<article><div><h3>${o.t(q.n)}</h3><div class="prog"><i style="width:${q.p / q.n * 100}%"></i></div><p>${q.p} sur ${q.n}</p></div><button class="btn buy" data-claim="${i}" ${done ? '' : 'aria-disabled="true"'}>${coin}${FMT(qReward(q))}</button></article>`; }).join('')]
};
const cell = (k, w, n) => `<div class="cell"><canvas data-thing="${w.id}" data-sil="${n ? '' : 1}" width="160" height="110"></canvas><b>${n ? w.n : '???'}</b><small>${n ? 'Repêché ' + n + ' fois' : 'Jamais vu'}</small></div>`;
const dexCell = f => { const d = S.dex[f.id]; return `<div class="cell" style="--r:${RAR[f.r].c}"><canvas data-fish="${f.id}" data-sil="${d ? '' : 1}" width="160" height="110"></canvas><b>${d ? f.n : '???'}</b><small class="rar">${RAR[f.r].n}</small><small>${d ? `${d.n} pris, record ${KG(d.kg)}` : 'Encore dans l’eau'}</small></div>`; };
function openSheet(t) { if (phase !== 'idle') return; tab = t; if (t === 'dex') dexZ = S.zone; renderSheet(); $('sheet').hidden = false; $('sbody').scrollTop = 0; Snd.init(); Snd.ui(); }
function closeSheet() { $('sheet').hidden = true; tab = ''; hud(); }
function renderSheet() {
  const y = $('sbody').scrollTop; $('stitle').textContent = PANEL[tab][0]; $('smoney').textContent = FMT(S.coins); $('sbody').innerHTML = PANEL[tab][1](); $('sbody').scrollTop = y;
  for (const c of $('sbody').querySelectorAll('canvas')) {
    const x = c.getContext('2d'), w = c.width, h = c.height, d = c.dataset, sil = d.sil ? '#23506b' : null; x.translate(w / 2, h / 2);
    if (d.fish) { const f = FISH.find(f => f.id === d.fish); Draw.fish(x, f, f.acc === 'sword' ? -14 : 0, 6, f.h > .28 ? 108 : 132, 1, { sil }); }
    if (d.thing) Draw.thing(x, d.thing, 0, 0, h * .8, { sil, broken: d.broken }); if (d.hatpic) Draw.hat(x, d.hatpic, 0, 26, d.hatpic === 'sombrero' ? 1.5 : 1.9);
    if (d.cup) { x.lineWidth = 5; x.strokeStyle = INK; x.fillStyle = '#ffc933'; x.beginPath(); x.arc(-24, -18, 14, 0, TAU); x.moveTo(38, -18); x.arc(24, -18, 14, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(-28, -40); x.lineTo(28, -40); x.quadraticCurveTo(26, 8, 6, 12); x.lineTo(6, 26); x.lineTo(20, 38); x.lineTo(-20, 38); x.lineTo(-6, 26); x.lineTo(-6, 12); x.quadraticCurveTo(-26, 8, -28, -40); x.closePath(); x.fill(); x.stroke(); }
    if (d.gear) gearPic(x, d.gear, S.gear[d.gear]);
  }
}
function gearPic(x, k, l) {
  const col = GEAR.rod.col[l] || '#ffc933'; x.lineCap = x.lineJoin = 'round'; const st = (c, w) => { x.strokeStyle = c; x.lineWidth = w; x.stroke(); };
  if (k === 'rod') { x.beginPath(); x.moveTo(-38, 40); x.quadraticCurveTo(-2, 8, 34, -42); st(INK, 15); st(col, 9); x.beginPath(); x.moveTo(-38, 40); x.lineTo(-20, 25); st('#3a2a24', 12); x.beginPath(); x.moveTo(34, -42); x.lineTo(36, 18); st(INK, 2.5); x.beginPath(); x.arc(36, 24, 7, 0, TAU); x.fillStyle = '#e5484d'; x.fill(); st(INK, 3); }
  if (k === 'reel') { x.beginPath(); x.arc(0, 0, 34, 0, TAU); x.fillStyle = col; x.fill(); st(INK, 5); for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(Math.cos(i * 1.047) * 20, Math.sin(i * 1.047) * 20, 5, 0, TAU); x.fillStyle = INK; x.fill(); } x.beginPath(); x.moveTo(0, 0); x.lineTo(30, 28); st(INK, 11); st('#e9eef5', 5); x.beginPath(); x.arc(32, 31, 9, 0, TAU); x.fillStyle = '#e5484d'; x.fill(); st(INK, 4); }
  if (k === 'line') { const c = ['#e9d9b0', '#f4fbff', '#9fe3a0', '#e5484d', '#4fe0c8', '#d08bff'][l]; x.beginPath(); x.roundRect(-24, -30, 48, 60, 6); x.fillStyle = c; x.fill(); st(INK, 5); for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(-22, -20 + i * 11); x.lineTo(22, -24 + i * 11); st(mix(c, INK, .3), 3); } for (const y of [-40, 28]) { x.beginPath(); x.roundRect(-34, y, 68, 13, 5); x.fillStyle = '#b98049'; x.fill(); st(INK, 5); } }
  if (k === 'bait') bait(x, 0, 2, 4.6, l);
}
function bait(x, X, Y, s, l) {
  x.save(); x.translate(X, Y); x.scale(s, s); x.lineWidth = 1; x.strokeStyle = INK; x.lineCap = x.lineJoin = 'round'; const E = (a, b, r, q, c, n) => { x.beginPath(); x.ellipse(a, b, r, q, 0, 0, TAU); x.fillStyle = c; x.fill(); n || x.stroke(); };
  if (l === 0) { E(-2, 0, 5, 4, '#f4dfb0'); E(3, 1, 4, 3.5, '#ecd096'); } if (l === 1) { x.beginPath(); x.moveTo(-7, 3); x.quadraticCurveTo(-3, -6, 0, 0); x.quadraticCurveTo(3, 6, 7, -3); x.lineWidth = 5; x.stroke(); x.strokeStyle = '#ff9d9a'; x.lineWidth = 3; x.stroke(); }
  if (l === 2) { E(0, 0, 7, 7, '#c4473f'); for (const p of [[-2, -3], [3, -1], [-3, 2], [1, 3]]) E(p[0], p[1], 1.2, 1.1, '#ffd9cf', 1); } if (l === 3) { x.beginPath(); x.moveTo(-8, 4); x.lineTo(7, -5); x.lineTo(8, 5); x.quadraticCurveTo(2, 8, -8, 4); x.closePath(); x.fillStyle = '#ffeeb0'; x.fill(); x.stroke(); E(3, 1, 1.3, 1.2, '#e8c862', 1); }
  if (l === 4) { E(0, 0, 7, 7, '#c9d6f5'); E(-2, -2, 2, 2, '#ff7ac8', 1); E(3, 0, 2, 2, '#7be6ff', 1); E(-1, 3, 2, 2, '#fff2a0', 1); } if (l === 5) { x.beginPath(); x.moveTo(-8, -5); x.lineTo(8, -5); x.lineTo(0, 9); x.closePath(); x.fillStyle = '#ffc94d'; x.fill(); x.stroke(); E(-2, -1, 1.8, 1.8, '#e5484d', 1); E(2, -2, 1.8, 1.8, '#e5484d', 1); E(0, 3, 1.6, 1.6, '#e5484d', 1); }
  if (l === 6) { E(0, -2, 8, 5, '#ffc933'); x.beginPath(); x.roundRect(-8, -1, 16, 3, 1); x.fillStyle = '#7bc043'; x.fill(); x.beginPath(); x.roundRect(-7.5, 1, 15, 3, 1); x.fillStyle = '#7c4526'; x.fill(); x.stroke(); x.beginPath(); x.roundRect(-7.5, 4, 15, 4, 2); x.fillStyle = '#ffc933'; x.fill(); x.stroke(); } x.restore();
}
$('sbody').onclick = ev => {
  const b = ev.target.closest('button'); if (!b) return; const d = b.dataset; if (b.getAttribute('aria-disabled')) { Snd.no(); b.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 160); return; }
  const pay = c => { if (c > S.coins) return false; S.coins -= c; Snd.buy(); buzz(30); return true; };
  if (d.buy) { const o = GEAR[d.buy], l = S.gear[d.buy]; if (o.cost[l + 1] && pay(o.cost[l + 1])) { S.gear[d.buy]++; toast(o.names[l + 1] + ' !', '#1f9d63'); } }
  if (d.hat) { const h = HATS.find(h => h.id === d.hat); if (S.hats.includes(h.id) || pay(h.cost)) { if (!S.hats.includes(h.id)) S.hats.push(h.id); S.hat = h.id; Snd.ui(); setMood('happy', 3); } }
  if (d.fix) { const a = ARTS.find(a => a.id === d.fix); if (S.scrap >= a.sc && S.arts[a.id] === 1) { S.scrap -= a.sc; S.arts[a.id] = 2; Snd.win(3); toast('Réparé : ' + a.b, '#1f9d63'); } }
  if (d.boat) { const i = +d.boat; if (i === S.zones.length && pay(ZONES[i].cost)) { S.zones.push(i); go(i); toast(ZONES[i].boat + ' : à toi !', '#1f9d63'); Snd.win(4); return; } }
  if (d.go) return go(+d.go); if (d.dex) { dexZ = +d.dex; Snd.ui(); } if (d.tour) return startTour();
  if (d.claim) { const i = +d.claim, q = S.quests[i]; if (q.p >= q.n) { earn(qReward(q)); S.quests.splice(i, 1); newQuest(q.k); } }
  save(); hud(); renderSheet();
};
function go(i) { if (tour) { toast('Finis d’abord le tournoi !'); return; } const w = $('wipe'); closeSheet(); w.hidden = false; w.getAnimations().forEach(a => a.cancel()); w.animate([{ transform: 'translateY(100%)' }, { transform: 'none', offset: .45 }, { transform: 'none', offset: .55 }, { transform: 'translateY(-100%)' }], { duration: 900, easing: 'ease-in-out' }).onfinish = () => { w.hidden = true; }; setTimeout(() => { S.zone = i; repop(); save(); hud(); }, 440); Snd.splash(); }
for (const t of Object.keys(PANEL)) $('n-' + t).onclick = () => openSheet(t);
$('close').onclick = closeSheet; $('sheet').onclick = e => { if (e.target === $('sheet')) closeSheet(); }; $('party').onclick = startParty;
const snd = () => { $('sound').classList.toggle('off', !S.sound); $('sound').setAttribute('aria-pressed', S.sound); Snd.setOn(S.sound); }; $('sound').onclick = () => { S.sound = !S.sound; Snd.init(); snd(); save(); }; snd();
cv.addEventListener('pointerdown', e => { e.preventDefault(); if (e.button) return; if (gull && !gull.hit && phase === 'idle') { const x = e.clientX / U - W / 2 + cam.x, y = e.clientY / U - H / 2 + cam.y; if (Math.hypot(x - gull.x, y - gull.y) < 48) { Snd.init(); gull.hit = 1; Snd.gull(); burst(gull.x, gull.y, 16, { c: '#fff', k: 1 }); const n = zone().avg * rnd(1, 2.5); earn(n); toast('La mouette a lâché ses économies'); return; } } try { cv.setPointerCapture(e.pointerId); } catch (_) {} press(); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, release); addEventListener('blur', release); addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); if (e.code === 'Space' && !e.repeat && !(e.target.closest && e.target.closest('button'))) { e.preventDefault(); if (!$('card').hidden) $('cbtns').firstChild.click(); else press(); } }); addEventListener('keyup', e => { if (e.code === 'Space') release(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { release(); save(); } });

/* ---------- Rendu ---------- */
function render() {
  const z = zone(), L = cam.x - W / 2 + (CALM ? 0 : rnd(-shake, shake)), Tt = cam.y - H / 2 + (CALM ? 0 : rnd(-shake, shake)), night = S.zone === 4, sy = -Tt, B = Tt + H; g.lineCap = g.lineJoin = 'round';
  if (sy > -120) sky(z, L, sy, night);
  g.save(); g.translate(-L, -Tt);
  // Eau
  const top = Math.max(Tt, 0), wc = y => mix(z.water[0], z.water[1], clamp(y / Math.max(z.depth, 420), 0, 1) ** .8); let gr = g.createLinearGradient(0, top, 0, B); gr.addColorStop(0, wc(top)); gr.addColorStop(.5, wc((top + B) / 2)); gr.addColorStop(1, wc(B)); g.fillStyle = gr; g.fillRect(L - 9, top, W + 18, B - top + 9);
  if (Tt < 420) { g.globalAlpha = .1 * clamp(1 - Tt / 420, 0, 1); { const c = party > 0 ? '#ff8ad0' : '#ffffff', q = g.createLinearGradient(0, 0, 0, 460); q.addColorStop(0, c); q.addColorStop(1, c + '00'); g.fillStyle = q; } for (let i = 0; i < 7; i++) { const x = Math.floor(L / 130) * 130 + i * 130 + Math.sin(T * .4 + i) * 22, w = 26 + hash(i + Math.floor(L / 130)) * 34; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x - 130 + w * 2.2, 460); g.lineTo(x - 170, 460); g.fill(); } g.globalAlpha = 1; }
  // Collines sous-marines lointaines et fond
  const F0 = z.depth + 16; if (B > F0 - 190) { g.fillStyle = mix(z.water[1], z.floor, .28); g.beginPath(); g.moveTo(L - 9, B + 20); for (let x = L - 9; x <= L + W + 20; x += 18) { const u = x * .8 + L * .2; g.lineTo(x, F0 - 62 - Math.sin(u * .011) * 38 - Math.sin(u * .027) * 14); } g.lineTo(L + W + 20, B + 20); g.fill(); weeds(z, L, F0); g.fillStyle = z.floor; g.beginPath(); g.moveTo(L - 9, B + 40); for (let x = L - 9; x <= L + W + 20; x += 14) g.lineTo(x, F0 + Math.sin(x * .02) * 7); g.lineTo(L + W + 20, B + 40); g.fill(); g.globalAlpha = .25; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); for (let x = L - 9; x <= L + W + 20; x += 14) g.lineTo(x, F0 + Math.sin(x * .02) * 7 + 2); g.stroke(); g.globalAlpha = 1; }
  for (let i = 0; i < 16; i++) { const s = hash(i), x = L + ((s * 900 + i * 71 - L * .6) % (W + 40) + W + 40) % (W + 40) - 20, y = Tt + H - ((T * (14 + s * 20) + s * 900) % (H + 20)); if (y > 8) { g.globalAlpha = .22; g.fillStyle = '#fff'; g.beginPath(); g.arc(x + Math.sin(T + i) * 5, y, 1 + s * 2.6, 0, TAU); g.fill(); } } g.globalAlpha = 1;
  // Limite du fil
  if (phase === 'sink' && maxDepth() < z.depth - 20) { const y = maxDepth() + 12; g.globalAlpha = .4; g.strokeStyle = '#fff'; g.lineWidth = 2; g.setLineDash([9, 9]); g.beginPath(); g.moveTo(L, y); g.lineTo(L + W, y); g.stroke(); g.setLineDash([]); g.globalAlpha = .75; txt('Ton fil s’arrête ici', L + W - 12, y + 17, 13, '#fff', 'right', 0); g.globalAlpha = 1; }
  if (phase !== 'idle' && phase !== 'charge' && phase !== 'card' && tip.y < 0) fishLine();
  for (const e of ents) drawEnt(e);
  if (!hook.gone || phase !== 'idle') if (['sink', 'cast'].includes(phase)) { g.strokeStyle = INK; g.lineWidth = 4.5; g.beginPath(); g.arc(hook.x - 3, hook.y + 4, 6, -.2, 3.3); g.stroke(); g.strokeStyle = '#dfe8f5'; g.lineWidth = 2; g.stroke(); bait(g, hook.x - 3, hook.y + 9, 1.15, S.gear.bait); }
  dark(z, L, Tt, B);
  const bt = ents.find(e => e.st === 'bite'); if (bt) { const k = 1 - bt.t / (has('montre') ? 1.45 : 1.05), s = 1 + Math.sin(T * 24) * .1; g.strokeStyle = k > .7 ? '#ffe45c' : '#fff'; g.lineWidth = 5; g.beginPath(); g.arc(hook.x, hook.y, 24 + k * 46, 0, TAU); g.stroke(); g.save(); g.translate(hook.x, hook.y - 62); g.scale(s, s); txt('!', 0, 0, 70, '#ffe45c'); g.restore(); }
  // Surface
  if (Tt < 30) { surf(L, 0, mix(z.water[0], '#ffffff', .55), 5); }
  // Bateau et pêcheur
  if (L < 260 && Tt < 260) {
    const bob = S.zone ? Math.sin(T * 1.3) * 3 : 0; g.save(); g.translate(0, bob); Draw.boat(g, S.zone, T); g.restore(); rodDraw();
    const h = handPos(), dY = deckY(); Draw.angler(g, { x: deckX(), y: dY, t: T, hat: S.hat, mood: mood || (party > 0 ? 'happy' : ''), party: party > 0 && phase === 'idle', lean: phase === 'fight' ? -.1 - tens * .12 : phase === 'charge' ? -power * .16 : 0, look: phase === 'sink' || phase === 'fight' ? 1 : 0, hand: [h.x - deckX(), h.y - dY] });
    if (S.zone) surf(L, 9, z.water[0], 0, .62);
  }
  if (land) { const e = land.e, r = land.t * 9; e.kind === 'fish' ? Draw.fish(g, e.def, land.cx, land.cy, e.L, T * 2, { gold: e.gold, rot: -r * .6, mad: 1, flip: 1 }) : Draw.thing(g, e.def.id, land.cx, land.cy, e.L, { rot: r, broken: e.kind === 'art' }); }
  if (gull) seagull();
  for (const p of parts) { g.globalAlpha = clamp((p.l - p.t) * 2.5, 0, 1); g.fillStyle = p.c; if (p.k) { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillRect(-p.r, -p.r * .5, p.r * 2, p.r); g.restore(); } else { g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); } } g.globalAlpha = 1;
  for (const t of texts) { const k = t.t / t.l, s = Math.min(1, t.t * 7) * (1 + .25 * Math.max(0, 1 - t.t * 5)); g.save(); g.globalAlpha = clamp((1 - k) * 3, 0, 1); const z2 = Math.min(t.z, W * 1.5 / t.s.length + 8); g.translate(clamp(t.x, L + t.s.length * z2 * .28, L + W - t.s.length * z2 * .28), t.y - k * 34); g.scale(s, s); txt(t.s, 0, 0, z2, t.c); g.restore(); }
  g.restore();
  if (party > 0) disco(); if (phase === 'charge') powerBar(); if (phase === 'fight') tensBar();
  if (['sink', 'fight', 'haul'].includes(phase)) { const y = Math.max(0, hook.y) / 20; g.globalAlpha = .92; txt(y.toFixed(1).replace('.', ',') + ' m', W - 16, H * .5 - 90, 20, '#fff', 'right'); g.globalAlpha = 1; }
}
function txt(s, x, y, z, c, al = 'center', st = 1) { g.font = `${z}px "Lilita One",system-ui,sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; if (st) { g.strokeStyle = INK; g.lineWidth = z * .24; g.lineJoin = 'round'; g.strokeText(s, x, y); } g.fillStyle = c; g.fillText(s, x, y); }
function sky(z, L, sy, night) {
  const gr = g.createLinearGradient(0, sy - H * .52, 0, sy); gr.addColorStop(0, z.sky[0]); gr.addColorStop(1, z.sky[1]); g.fillStyle = gr; g.fillRect(-9, -9, W + 18, Math.max(0, sy) + 18);
  if (night) { g.fillStyle = '#fff'; for (let i = 0; i < 50; i++) { g.globalAlpha = .4 + .5 * Math.sin(T * 1.5 + i); g.globalAlpha = Math.max(.1, g.globalAlpha); g.fillRect(hash(i) * W, sy - H * .5 + hash(i + 60) * H * .4, 2, 2); } g.globalAlpha = 1; }
  const sx = W * .76 - L * .03, su = sy - H * .3; g.fillStyle = night ? '#efe9ff' : '#fff6c4'; g.globalAlpha = .25; g.beginPath(); g.arc(sx, su, 52, 0, TAU); g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(sx, su, 34, 0, TAU); g.fill(); if (night) { g.fillStyle = mix(z.sky[0], z.sky[1], .4); g.beginPath(); g.arc(sx - 14, su - 7, 29, 0, TAU); g.fill(); }
  g.fillStyle = '#fff'; g.globalAlpha = night ? .1 : .82; for (let i = 0; i < 5; i++) { const x = ((hash(i + 5) * 700 + T * (4 + i) - L * .12) % (W + 220) + W + 220) % (W + 220) - 110, y = sy - H * (.2 + hash(i + 2) * .22), s = .6 + hash(i) * .6; g.beginPath(); g.ellipse(x, y, 46 * s, 12 * s, 0, 0, TAU); g.ellipse(x - 12 * s, y - 10 * s, 20 * s, 17 * s, 0, 0, TAU); g.ellipse(x + 14 * s, y - 7 * s, 16 * s, 13 * s, 0, 0, TAU); g.fill(); } g.globalAlpha = 1;
  for (const [i, p, h, c] of [[0, .1, 74, mix(z.hill[0], z.sky[1], .35)], [1, .2, 50, z.hill[0]], [2, .34, 27, z.hill[1]]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-9, sy + 5); for (let x = -9; x <= W + 20; x += 10) { const u = x + L * p + i * 300; g.lineTo(x, sy - h - Math.sin(u * .012) * h * .4 - Math.sin(u * .031 + i) * h * .16); } g.lineTo(W + 20, sy + 5); g.fill(); }
  const o = L * .34, col = mix(z.hill[1], INK, .18); for (let i = Math.floor(o / 62); i < (o + W) / 62 + 1; i++) { const x = i * 62 + hash(i) * 30 - o, s = .7 + hash(i + 9) * .6; g.fillStyle = col;
    if (S.zone === 2) { g.fillStyle = mix(z.hill[1], '#ffe08a', hash(i) * .35); g.fillRect(x, sy - 54 * s, 34, 54 * s); g.fillStyle = mix(z.hill[1], INK, .4); g.beginPath(); g.moveTo(x - 4, sy - 54 * s); g.lineTo(x + 17, sy - 72 * s); g.lineTo(x + 38, sy - 54 * s); g.fill(); g.fillStyle = '#ffe9a8'; g.fillRect(x + 8, sy - 42 * s, 6, 8); g.fillRect(x + 21, sy - 42 * s, 6, 8); }
    else if (S.zone === 3) { if (i % 2) continue; g.strokeStyle = '#8a6038'; g.lineWidth = 6 * s; g.beginPath(); g.moveTo(x, sy); g.quadraticCurveTo(x + 4, sy - 40 * s, x + 17 * s, sy - 78 * s); g.stroke(); g.strokeStyle = '#1f8f6a'; g.lineWidth = 7 * s; for (let k = 0; k < 6; k++) { const a = -2.9 + k * .56, q = Math.sin(T + i) * 3; g.beginPath(); g.moveTo(x + 17 * s, sy - 78 * s); g.quadraticCurveTo(x + 17 * s + Math.cos(a) * 24 * s, sy - 78 * s + Math.sin(a) * 22 * s - 8, x + 17 * s + Math.cos(a) * 42 * s + q, sy - 66 * s + Math.sin(a) * 14 * s); g.stroke(); } }
    else if (S.zone === 4) { if (i % 3) continue; g.beginPath(); g.moveTo(x - 16, sy); g.lineTo(x + 4, sy - 90 * s); g.lineTo(x + 12, sy - 62 * s); g.lineTo(x + 20, sy - 74 * s); g.lineTo(x + 38, sy); g.fill(); }
    else { g.beginPath(); if (S.zone) { g.moveTo(x - 15 * s, sy); g.lineTo(x, sy - 66 * s); g.lineTo(x + 15 * s, sy); } else { g.ellipse(x, sy - 30 * s, 19 * s, 24 * s, 0, 0, TAU); g.rect(x - 2.5, sy - 20, 5, 22); } g.fill(); } }
}
function surf(L, y, c, lw, al = 1) { g.beginPath(); for (let x = L - 9; x <= L + W + 12; x += 8) g.lineTo(x, y + Math.sin(x * .035 + T * 2) * 2.6 + Math.sin(x * .013 - T * 1.3) * 2.4); if (lw) { g.strokeStyle = c; g.lineWidth = lw; g.stroke(); } else { g.lineTo(L + W + 12, y + 36); g.lineTo(L - 9, y + 36); const q = g.createLinearGradient(0, y, 0, y + 36); q.addColorStop(0, c); q.addColorStop(1, c + '00'); g.fillStyle = q; g.globalAlpha = al; g.fill(); g.globalAlpha = 1; } }
function weeds(z, L, F0) { for (let i = Math.floor(L / 34) - 1; i < (L + W) / 34 + 1; i++) { const h = hash(i + S.zone * 77), x = i * 34 + h * 20; if (h < .5) { const n = 34 + h * 120, w = Math.sin(T * 1.3 + i) * 9; g.strokeStyle = mix(['#2f8f5a', '#3f7f86', '#7a5a96', '#ff7f8f', '#4c3f9a'][S.zone], z.water[1], h * .7); g.lineWidth = 7; g.beginPath(); g.moveTo(x, F0 + 6); g.quadraticCurveTo(x + 9, F0 - n * .5, x + w, F0 - n); g.stroke(); g.beginPath(); g.moveTo(x + 7, F0 + 6); g.quadraticCurveTo(x + 18, F0 - n * .3, x + 14 + w * .7, F0 - n * .6); g.stroke(); } else if (h > .82) { g.fillStyle = mix(z.floor, INK, .3); g.beginPath(); g.ellipse(x, F0 + 4, 26, 20 * h, 0, 0, TAU); g.fill(); g.fillStyle = mix(z.floor, '#ffffff', .12); g.beginPath(); g.ellipse(x - 6, F0 - 4, 11, 5, -.3, 0, TAU); g.fill(); } } }
// Silhouette des espèces inconnues : sombre en eau claire, claire dans les Abysses.
const shade = k => S.zone === 4 ? mix(zone().water[1], '#7f8df0', k + .22) : mix(zone().water[1], '#000814', k);
function drawEnt(e) {
  const x = e.x, y = e.y + (e.jy || 0), mad = e === prey && fight.rage && phase === 'fight';
  if (e.kind === 'fish') { const known = S.dex[e.def.id] || e === prey; if (e.gold) glow(x, y, e.L * .8, '#ffe45c'); else if (!known && e.def.r > 2) glow(x, y, e.L * .75, RAR[e.def.r].c);
    if (e === prey && phase === 'fight' && (fight.warn || mad)) glow(x, y, e.L * .9, '#ff3b3b');
    Draw.fish(g, e.def, x + (fight.warn && e === prey ? rnd(-3, 3) : 0), y, e.L, T + e.ph, { flip: e.dir < 0, gold: e.gold, mad, party: party > 0, sil: known ? null : e.gold ? '#a86f00' : shade(.35), rot: e.jy ? -.6 * Math.cos(fight.jump * Math.PI) * e.dir : e.st === 'hooked' ? Math.sin(T * 14) * .14 : 0 }); }
  else { if (e.kind !== 'junk') glow(x, y, 46, e.kind === 'art' ? '#ffb347' : '#4dffd0'); Draw.thing(g, e.def.id, x, y, e.L, { rot: (e.rot || 0) + Math.sin(T + e.ph) * .15, sil: e === prey || e.kind !== 'junk' || S.junk[e.def.id] ? (e.kind === 'junk' || e === prey ? null : shade(.2)) : shade(.35) }); }
}
function glow(x, y, r, c) { r *= 1 + Math.sin(T * 5) * .08; const q = g.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, c + 'aa'); q.addColorStop(1, c + '00'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
function dark(z, L, Tt, B) { const d = clamp(cam.y / 900, 0, 1) * .55 + 0; if (d < .05) return; const q = g.createRadialGradient(hook.x, hook.y, 90, hook.x, hook.y, H * .62), c = z.water[1]; q.addColorStop(0, c + '00'); q.addColorStop(1, c + Math.round(d * 255).toString(16).padStart(2, '0')); g.fillStyle = q; const t = Math.max(0, Tt); g.fillRect(L - 9, t, W + 18, B - t + 9); }
function fishLine() { const s = phase === 'fight' ? (1 - tens) * 40 : phase === 'cast' ? 20 : held ? 4 : 36, mx = (tip.x + hook.x) / 2, my = (tip.y + hook.y) / 2 + s; g.strokeStyle = phase === 'fight' && tens > .88 ? '#ff5a5a' : '#ffffff'; g.globalAlpha = .85; g.lineWidth = 1.8; g.beginPath(); g.moveTo(tip.x, tip.y); g.quadraticCurveTo(mx, my, hook.x, hook.y); g.stroke(); g.globalAlpha = 1; }
function rodDraw() { const h = handPos(), len = 92 + S.gear.rod * 4, mx = h.x + Math.cos(rod.a) * len * .6, my = h.y + Math.sin(rod.a) * len * .6, bx = h.x - Math.cos(rod.a) * 22, by = h.y - Math.sin(rod.a) * 22, c = GEAR.rod.col[S.gear.rod]; const P = () => { g.beginPath(); g.moveTo(bx, by); g.lineTo(h.x, h.y); g.quadraticCurveTo(mx, my, tip.x, tip.y); }; if (S.gear.rod > 4) { g.globalAlpha = .35; P(); g.strokeStyle = c; g.lineWidth = 14; g.stroke(); g.globalAlpha = 1; } P(); g.strokeStyle = INK; g.lineWidth = 7.5; g.stroke(); g.strokeStyle = c; g.lineWidth = 3.8; g.stroke(); g.beginPath(); g.arc(h.x + Math.cos(rod.a) * 13, h.y + Math.sin(rod.a) * 13 + 5, 6.5, 0, TAU); g.fillStyle = GEAR.rod.col[S.gear.reel]; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke();
  if (phase === 'idle' || phase === 'charge') { const sw = Math.sin(T * 1.8) * 5 - rod.v * 1.2, y = tip.y + 34; g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(tip.x, tip.y); g.lineTo(tip.x + sw, y); g.stroke(); bait(g, tip.x + sw, y + 7, 1.15, S.gear.bait); } }
function seagull() { const f = Math.sin(T * (gull.hit ? 22 : 7)) * 13; g.save(); g.translate(gull.x, gull.y); g.lineWidth = 2.4; g.strokeStyle = INK; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 20, 9, .1, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(-18, -6, 8, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ffab2e'; g.beginPath(); g.moveTo(-25, -7); g.lineTo(-36, -3); g.lineTo(-24, -1); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(-20, -8, 1.8, 0, TAU); g.fill(); g.fillStyle = '#c4d2e4'; g.beginPath(); g.moveTo(-6, -4); g.quadraticCurveTo(4, -16 - f, 26, -10 - f * 1.5); g.quadraticCurveTo(14, 0, 8, 2); g.closePath(); g.fill(); g.stroke(); if (!gull.hit) { g.fillStyle = '#d9a13b'; g.beginPath(); g.arc(-4, 19, 9, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-8, 11); g.lineTo(0, 11); g.stroke(); } g.restore(); }
function disco() { if (!CALM) { g.save(); g.globalCompositeOperation = 'screen'; const cs = ['#ff3fa0', '#36d9ff', '#ffe14a', '#7dff8a']; for (let i = 0; i < 6; i++) { const a = Math.PI / 2 + Math.sin(T * .9 + i * 1.05) * .95; g.globalAlpha = .17; g.fillStyle = cs[i % 4]; g.beginPath(); g.moveTo(W / 2, 104); g.lineTo(W / 2 + Math.cos(a - .1) * H * 1.2, 104 + Math.sin(a - .1) * H * 1.2); g.lineTo(W / 2 + Math.cos(a + .1) * H * 1.2, 104 + Math.sin(a + .1) * H * 1.2); g.fill(); } g.restore(); } Draw.thing(g, 'boule', W / 2, 116, 62); }
function powerBar() { const w = 210, x = W / 2 - w / 2, y = H - 128; g.fillStyle = INK; g.beginPath(); g.roundRect(x - 5, y - 5, w + 10, 34, 17); g.fill(); const q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, '#36d0c0'); q.addColorStop(.6, '#ffd23c'); q.addColorStop(1, '#ff4f6d'); g.fillStyle = q; g.beginPath(); g.roundRect(x, y, Math.max(24, w * power), 24, 12); g.fill(); g.fillStyle = '#fff'; g.fillRect(x + w * .9, y, 3, 24); }
function tensBar() { const w = Math.min(300, W - 60), x = W / 2 - w / 2, y = H - 118, h = 30, k = clamp(tens / 1.08, 0, 1); g.save(); g.fillStyle = INK; g.beginPath(); g.roundRect(x - 5, y - 5, w + 10, h + 10, 20); g.fill(); g.beginPath(); g.roundRect(x, y, w, h, 15); g.clip(); g.fillStyle = '#4b6b8c'; g.fillRect(x, y, w, h); g.fillStyle = '#3ddc84'; g.fillRect(x + w * .48, y, w * .32, h); g.fillStyle = '#ffb13c'; g.fillRect(x + w * .8, y, w * .13, h); g.fillStyle = '#ff3f52'; g.fillRect(x + w * .925, y, w * .08, h); g.fillStyle = '#ffffff44'; g.fillRect(x, y, w, h * .35); g.restore(); g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(x + w * k - 6, y - 10, 12, h + 20, 6); g.stroke(); g.fill(); txt(prey && prey.def.r > 2 ? 'C’est un gros !' : 'Reste dans le vert', W / 2, y - 26, 17, '#fff'); }

/* ---------- Boucle ---------- */
let last = 0; const cp = $('cpic'), cx = cp.getContext('2d');
function frame(t) {
  const dt = Math.min(.04, (t - last) / 1000 || 0); last = t; update(dt); render();
  if (cardDraw) { cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cp.width, cp.height); cx.scale(2, 2); cardDraw(cx, 320, 180, T); }
  if (coinShown !== S.coins) { const d = S.coins - coinShown; coinShown = Math.abs(d) < 1 ? S.coins : coinShown + d * Math.min(1, dt * 7); if (Math.abs(S.coins - coinShown) < 1) coinShown = S.coins; $('coins').textContent = FMT(coinShown); }
  requestAnimationFrame(frame);
}
hook.gone = true; cam.x = homeX(); repop(); hud(); $('coins').textContent = FMT(S.coins); requestAnimationFrame(frame);
// Petit accès pour les tests automatiques et le débogage.
window.FP = { S, hud, repop, go, showCard, startParty, gauge, get st() { return { T, phase, tens, fight, prey, hook, power, party, tour, ents }; }, set(o) { Object.assign(S, o); hud(); } };
}
