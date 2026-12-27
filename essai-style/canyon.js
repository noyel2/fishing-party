// La route du canyon : le grand saut en voiture au-dessus du ravin, puis le levier qui fait remonter le pont pour toujours.
import { THREE, Lot, clamp, lerp, lisse, TAU } from './formes.js';
import { haut, PLANCHES, PORTE_C } from './terrain.js';
import { HEURTE } from './decor.js';
import { RAMPE } from './voiture.js';
import { rouille } from './rouille.js';
const PI = Math.PI, [X0, Z0] = PORTE_C, SUD = Z0 + 3.3, NORD = Z0 - 3.4, LON = SUD - NORD, BO = ['#c98b4f', '#c08045', '#d29a5e'], LEV = [29.2, -60.3];
const PLA = { id: 'canyon', pont: 1, x: X0, z: SUD, ax: 0, az: -1, l: LON, w: 1.12, y: s => .3 + .42 * (.5 - .5 * Math.cos(clamp(s / LON, 0, 1) * TAU)) };
export function canyon(S, moi) {
  const RO = rouille(S, moi);
  const M = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62 }), G = new THREE.Group(); S.add(G); const pc = (f, p = G) => { const L = new Lot(); f(L); const m = new THREE.Mesh(L.geo(), M); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  // ---------- avant : les planches cassées, la barrière et le tremplin ----------
  const casse = new THREE.Group(); G.add(casse); const h0 = haut(X0, SUD + .1), h1 = haut(X0, NORD);
  pc(L => { for (const e of [1, -1]) { const zz = e > 0 ? SUD : NORD, h = e > 0 ? h0 : h1; for (let i = 0; i < 4; i++) L.bte(2.3, .1, .3, BO[i % 3], [X0 + (i === 3 ? .2 : 0), h + .1 - i * i * .025, zz - e * (.1 + i * .37)], { rr: .04, r: [e * .06 * i, i === 3 ? .16 : 0, 0] }); }
    L.bte(2.4, .2, .09, '#e8543c', [X0, h0 + .5, SUD + .1], { rr: .04, r: [0, 0, .05] }); for (let i = 0; i < 4; i++) L.bte(.26, .21, .1, '#fff3da', [X0 - .9 + i * .6, h0 + .455 + i * .03, SUD + .1], { rr: .02, r: [0, 0, .05 + .5] }); }, casse);
  const R0 = SUD + 2.35, R1 = SUD + .35, HR = .85, hr = haut(X0, R0); pc(L => { const n = 7; for (let i = 0; i < n; i++) { const u = (i + .5) / n, z = lerp(R0, R1, u), y = haut(X0, z) + HR * u ** 1.35; L.bte(2.5, .1, (R0 - R1) / n + .05, i % 2 ? '#fff3da' : '#e8543c', [X0, y, z], { rr: .03, r: [Math.atan(HR * 1.35 * u ** .35 / (R0 - R1)), 0, 0] }); }
    for (const s of [1, -1]) { L.tube([[X0 + s * 1.12, haut(X0, R0) + .02, R0], [X0 + s * 1.12, haut(X0, R0) + HR * .3, lerp(R0, R1, .45)], [X0 + s * 1.12, haut(X0, R1) + HR * .92, R1 - .02]], .07, '#8a5a36', { k: 14, n: 8 }); for (const u of [.55, .95]) { const z = lerp(R0, R1, u), h = HR * u ** 1.35; L.cyl(.08, .09, h, '#a56b38', [X0 + s * 1.05, haut(X0, z) + h / 2 - .05, z], { n: 10 }); }
      // deux fanions, pour le voir de loin
      L.cyl(.035, .04, 1.9, '#8a5a36', [X0 + s * 1.5, haut(X0, R1) + .9, R1 + .1], { n: 8 }); L.add(new THREE.ConeGeometry(.2, .62, 3), '#ffc83a', { p: [X0 + s * 1.5 + .28, haut(X0, R1) + 1.65, R1 + .1], r: [0, 0, -PI / 2], s: [1, 1, .2], doux: 0 }); L.sph(.06, '#fff3da', [X0 + s * 1.5, haut(X0, R1) + 1.88, R1 + .1], { n: 10 }); } }, casse);
  Object.assign(RAMPE, { on: 0, x: X0, w: 1.3, z0: R0, z1: R1, h: HR });
  const MUR = [[X0, SUD + .1, .5], [X0 - .65, SUD + .1, .5], [X0 + .65, SUD + .1, .5]].map(q => Object.assign(q, { m: 3, haut: 0 })), CORPS = [[X0, R1 + .4, 1.15], [X0, R1 + 1.2, 1.1]].map(q => Object.assign(q, { m: 3, haut: 0 })); const DUR = [...MUR, ...CORPS, Object.assign([...LEV, .42], { m: 0, haut: 0 })];
  // ---------- après : le pont neuf, planche après planche ----------
  const NP = 17, PL = Array.from({ length: NP }, (_, i) => { const s = (i + .5) / NP * LON, m = pc(L => { L.bte(2.3, .1, LON / NP - .035, BO[i % 3], [0, -.05, 0], { rr: .035 }); for (const e of [1, -1]) { L.sph(.035, '#7d8794', [e * .95, 0, 0], { s: [1, .5, 1], n: 8 }); if (i % 4 === 0) { L.cyl(.05, .06, .8, '#8a5a36', [e * 1.1, .36, 0], { n: 9 }); L.sph(.075, '#f2e3c4', [e * 1.1, .78, 0], { n: 10, s: [1, .7, 1] }); } } }); m.visible = false; m.userData = { y: PLA.y(s), s }; m.position.set(X0, PLA.y(s), SUD - s); m.rotation.x = Math.atan2(PLA.y(s + .1) - PLA.y(s - .1), .2); return m; });
  const cordes = pc(L => { for (const e of [1, -1]) for (let i = 0; i < 4; i++) { const a = (i * 4 + .5) / NP * LON, b = ((i + 1) * 4 + .5) / NP * LON, y = s => PLA.y(s) + .74; L.tube([[X0 + e * 1.1, y(a), SUD - a], [X0 + e * 1.1, y((a + b) / 2) - .14, SUD - (a + b) / 2], [X0 + e * 1.1, y(b), SUD - b]], .03, '#f2e3c4', { k: 8, n: 6 }); } }); cordes.visible = false;
  // ---------- le levier ----------
  const lev = new THREE.Group(), bras = new THREE.Group(); lev.position.set(LEV[0], haut(...LEV), LEV[1]); lev.rotation.y = -.35; G.add(lev); pc(L => { L.boules([[0, .1, 0, .34, .7], [.22, .05, .1, .24, .7], [-.22, .05, .05, .26, .7]], .14, '#b4562c', { n: 26, q: .8, c2: '#d98a4a' }); L.bte(.5, .34, .4, '#a56b38', [0, .38, 0], { rr: .06 }); L.bte(.54, .07, .44, '#7d4f30', [0, .54, 0], { rr: .03 }); L.tore(.15, .035, '#ffc83a', [0, .38, .2], { n: 22, q: .3 }); L.sph(.05, '#7d8794', [0, .38, .22], { n: 10 }); }, lev); bras.position.set(0, .54, 0); lev.add(bras); pc(L => { L.cyl(.045, .055, .85, '#7d8794', [0, .4, 0], { n: 12, q: .35 }); L.sph(.13, '#e8412f', [0, .86, 0], { n: 20, q: .25 }); }, bras); bras.rotation.x = -.7;
  const rond = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 44).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd23a', transparent: true, depthWrite: false })); rond.position.set(LEV[0], haut(...LEV) + .06, LEV[1]); rond.renderOrder = 2; G.add(rond);
  // ---------- le souffle du turbo ----------
  const feu = new THREE.Group(), fm = [['#ff8a2e', .85, 1], ['#ffe27a', .95, .55]].map(([c, o, s]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(.17 * s, 1.1 * s, 14).rotateX(-PI / 2).translate(0, 0, -.55 * s), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false })); return m; }); for (const x of [.24, -.24]) for (const m of fm) { const q = m.clone(); q.position.set(x, .3, -.98); feu.add(q); } feu.visible = false;
  const st = () => moi.S(), ouvert = () => !!st()?.pontC, turbo = () => !!st()?.a.divers.includes('turbo'); let pose = 0, ok = null, vol = null, monte = null, dit = 0;
  const regle = () => { if (!pose) { if (!moi.fini()) return; pose = 1; HEURTE.push(...DUR); }  const o = ouvert(); if (ok === o) return; ok = o; if (!o) { casse.visible = true; RAMPE.on = 1; return; } if (!monte) fini(); };
  const fini = () => { casse.visible = false; RAMPE.on = 0; for (const h of [...MUR, ...CORPS]) h[2] = -9; if (!PLANCHES.includes(PLA)) PLANCHES.push(PLA); PL.forEach(m => { m.visible = true; m.position.y = m.userData.y; m.scale.setScalar(1); }); cordes.visible = true; rond.visible = false; bras.rotation.x = .7; };
  const LEVIER = { mot: 'Baisser le levier', fait() { if (monte || ouvert()) return; Snd_.start(); Snd_.clonk(); monte = { t: 0, n: 0 }; st().pontC = 1; ok = true; FP.save(); } };
  const nuages = (x, y, z, n, v, r = .13) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; moi.nuage(x + Math.cos(a) * .4, y, z + Math.sin(a) * .4, r, Math.cos(a) * v, Math.sin(a) * v); } };
  // rend 1 tant que la voiture est en l'air
  function vole(dt, A) {
    if (feu.parent !== A.g) A.g.add(feu); const T = turbo(); feu.visible = !!vol && vol.T && vol.t < vol.d * .8;
    if (!vol) { if (!A.rou || ouvert()) return 0; const pr = Math.abs(A.x - X0); if (A.z < R0 + 1.7 && A.z > R1 - .3 && pr < 2 && A.vz < -1.5 && Math.abs(A.vx) < -A.vz) { const q = (X0 - A.x) * Math.min(1, dt * 6); A.x += q; if (pr < 1.2) { const d = Math.atan2(Math.sin(PI - A.m), Math.cos(PI - A.m)); A.m += d * Math.min(1, dt * 8); A.v = Math.max(A.v, T ? 9 : 6); } if (T && !A.elan) { A.elan = .5; Snd_.whoosh(1); } feu.visible = T; }
      if (!(A.z < R1 + .6 && A.z > R1 - .9 && pr < 1.1 && A.vz < -1)) return 0; vol = { p: 0, t: 0, T, d: T ? 1.25 : .8, x: A.x, z: A.z, y: haut(X0, R1) + HR, z1: T ? NORD - 2.1 : Z0 + .5, h: T ? 2.7 : 1.1 }; A.dr = 0; Snd_.whoosh(1); if (T) Snd_.boom(.2); if (T) Snd_.pouet(); moi.vibre(40); }
    const v = vol; v.t += dt; const u = Math.min(1, v.t / v.d), s = PI; A.m = A.c = s; A.sl = A.sv = A.w = 0; A.vx = 0; A.vz = (v.z1 - v.z) / v.d; A.ro += dt * 30;
    A.x = lerp(v.x, v.x1 ?? X0, u); A.z = lerp(v.z, v.z1, u); const y1 = v.p === 0 && !v.T ? -.75 : haut(v.x1 ?? X0, v.z1); let y = lerp(v.y, y1, u) + v.h * 4 * u * (1 - u), rx = v.T ? lerp(-.42, .24, lisse(0, .9, u)) : lerp(-.3, .75, u), rz = 0;
    if (v.p === 1) { rx = v.t / v.d * TAU; rz = Math.sin(u * PI) * .3; } A.g.position.set(A.x, y, A.z); A.g.rotation.order = 'YXZ'; A.g.rotation.set(rx, s, rz);
    if (v.T && (v.n = (v.n || 0) - dt) < 0) { v.n = .035; moi.nuage(A.x + (Math.random() - .5) * .5, y + .2, A.z + 1.1, .12, 0, 1.2); }
    if (u >= 1) {
      if (!v.T && v.p === 0) { Snd_.splash(1); Snd_.boing(); moi.vibre(50); nuages(A.x, .2, A.z, 10, 2.2, .2); vol = { p: 1, t: -.35, T: 0, d: 1.15, x: A.x, z: A.z, y: -.5, x1: X0 - 3.1, z1: -50.4, h: 3.6 }; return 1; }
      A.y = undefined; A.pi = 0; A.bo.v = -1.6; A.lev = 0; A.m = A.c = PI; Snd_.paf(); nuages(A.x, y + .06, A.z, 12, 2.4, .16); const T0 = v.T; vol = null; feu.visible = false;
      if (T0) { A.v = 6; A.elan = 0; const s = st(); if (!s.sautC) { s.sautC = 1; FP.save(); Snd_.win(1); FP.confetti(70); moi.annonce('Quel saut !', 'Le Canyon Brûlant est à toi. Le levier rouge fait remonter le pont.'); } }
      else { A.v = 0; A.vz = 0; moi.annonce('Plouf !', 'La source chaude t’a recraché. Il manque un turbo : Mado en vend un.'); }
    } else if (v.p === 1 && v.t < 0) { A.g.position.y = -.55; A.x = v.x; A.z = v.z; A.g.position.z = v.z; A.g.rotation.set(.5, PI, Math.sin(v.t * 40) * .05); if ((v.n = (v.n || 0) - dt) < 0) { v.n = .05; nuages(A.x, .1, A.z, 3, .8); } } else if (v.p === 1 && !v.j) { v.j = 1; Snd_.splash(.8); Snd_.hop?.(); nuages(A.x, .1, A.z, 12, 1.6, .22); }
    return 1;
  }
  function maj(dt, P, t) {
    if (!st()) return; RO.maj(dt, P, t); regle(); const pres = Math.hypot(P.x - X0, P.z - Z0) < 34; G.visible = pres; if (!pres) return;
    rond.visible = !ouvert(); if (rond.visible) { const q = t * .55 % 1; rond.scale.setScalar(.45 + q * .85); rond.material.opacity = (1 - q) * .85; }
    if (monte) { monte.t += dt; const m = monte; bras.rotation.x = lerp(-.7, .7, lisse(0, .35, m.t) + .12 * Math.sin(m.t * 18) * Math.exp(-m.t * 5)); casse.position.y = -4 * lisse(.35, 1.1, m.t); PL.forEach((o, i) => { const q = (m.t - .7 - (NP - 1 - i) * .085) / .5; o.visible = q > 0; if (q > 0) { const u = Math.min(1, q), b = 1 - Math.exp(-u * 6) * Math.cos(u * 11); o.position.y = lerp(-1.2, o.userData.y, u < 1 ? b : 1); if (i >= NP - 1 - m.n && u > .3) { m.n = Math.max(m.n, NP - i); Snd_.boite(260 + (NP - i) * 34, 1); moi.nuage(X0 + (i % 2 ? .9 : -.9), .15, o.position.z, .1, i % 2 ? .8 : -.8, 0); } } }); if (m.t > 2.75) { monte = null; casse.position.y = 0; fini(); Snd_.win(1); FP.confetti(50); moi.annonce('Le pont est réparé !', 'Il restera là pour toujours. Même à pied, tu peux passer.'); } }
  }
  // une voiture oubliée de l'autre côté, sans pont, revient toute seule au bord du ravin
  const revient = a => a && !ouvert() && a.z < -57 && a.x > 3 ? { x: X0 - 3, z: -48.6, c: .3 } : a;
  const act = P => st() && !ouvert() && !monte && Math.hypot(P.x - LEV[0], P.z - LEV[1]) < 1.7 ? LEVIER : RO.act(P);
  return { maj, vole, act, revient, RO, get vol() { return vol; }, LEV };
}
