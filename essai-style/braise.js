// La forme de l'Île-Volcan : une île mauve, un lac de lave rose au milieu, le volcan au nord, le camp des visiteurs à l'ouest,
// les orgues de basalte à l'est, la plage et la crique de la baleine au sud. Posée très loin à l'ouest (x < -1400) ; le ventre de la baleine plus loin encore (x < -1700).
import { THREE, clamp, lisse } from './formes.js';
const h2_ = (a, b) => Math.sqrt(a * a + b * b); // appelé des millions de fois : bien plus vif que Math.hypot
export const KV = -1600, KB = -1800, VOLC = x => x < -1400 && x > -1900, VENTRE = x => x < -1700 && x > -1900, ZV = [KV - 36, -39, 72];
const mini = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const seg = (x, z, a, b, c, e) => { const u = c - a, w = e - b, t = clamp(((x - a) * u + (z - b) * w) / (u * u + w * w), 0, 1); return h2_(x - a - u * t, z - b - w * t); }, fil = (R, x, z) => { let d = 99; for (let i = 1; i < R.length; i++) { const a = R[i - 1], b = R[i]; d = Math.min(d, seg(x, z, a[0], a[1], b[0], b[1])); } return d; };
// ---------- la côte : un grand galet, une crique au sud, un cap au sud-est ----------
const galet = (x, z, a, b, u, v, f, o = .05) => { const X = (x - a) / u, Z = (z - b) / v, q = Math.atan2(Z, X), l = h2_(X, Z); return (1 + o * Math.sin(2 * q + f) + o * .9 * Math.sin(3 * q + f * 2.1) + o * .45 * Math.sin(5 * q + f * .7) - l) * Math.min(u, v); };
export const CRIQUE = [4, 27.6, 8.6];
export const terreV = (x, z) => { let d = Math.max(galet(x, z, 0, -4, 30.4, 28, 1.3), galet(x, z, 22.5, 14.6, 8.4, 7.4, 2.2)); return mini(d, (h2_((x - CRIQUE[0]) / 1.3, z - CRIQUE[1]) - CRIQUE[2]) * 1.05, 3); };
// ---------- la lave : le lac Grenadine, et la rivière qui file à la mer ----------
export const LAC = [0, .6, 10.6, 7.2], RIV = [[-6, 5.4], [-8.4, 9], [-9.4, 12.4], [-10.6, 17], [-14, 22.6], [-17, 29]];
export const laveV = (x, z) => mini(galet(x, z, ...LAC, .9, .045) * -1, fil(RIV, x, z) - 1.12 - .14 * Math.sin(z * 1.1 + 1), 2.2);
// ---------- l'eau chaude des orgues : trois bassins en escalier, le plus bas se pêche ----------
export const BASS = [[20.2, -3.6, 4.3, 3.5, 0], [22.8, -9.3, 2.7, 1.75, 1.25], [25.6, -12.9, 2.1, 1.35, 2.45]];
export const bassV = (x, z, i = 0) => -galet(x, z, BASS[i][0], BASS[i][1], BASS[i][2], BASS[i][3], 1 + i * 2, .05);
export const eauV = (x, z) => x < -60 ? eauB(x + KV - KB, z) : Math.min(terreV(x, z), laveV(x, z), bassV(x, z));
// ---------- le volcan : un cône rond, une couronne plate autour du cratère, un balcon à mi-pente ----------
export const CONE = [1, -20.4, 11.6, 8.2], BALCON = [-7.2, -15.4, 2.35, 3.3], COUL = [[1, -17.6], [1.3, -14.4], [.8, -11.6], [1.1, -8.4], [.8, -5]];
export const coulV = (x, z) => fil(COUL, x, z) - .82 - .16 * Math.sin(z * 1.3);
const qC = (x, z) => { const X = x - CONE[0], Z = z - CONE[1], a = Math.atan2(Z, X); return h2_(X, Z) * (1 + .03 * Math.sin(a * 3 + 1) + .02 * Math.sin(a * 7)); };
const cone = (x, z) => { const q = qC(x, z); if (q > CONE[2] + 1) return 0; const t = lisse(CONE[2] + .4, 4.5, q); let h = CONE[3] * (.55 * t + .45 * t * t) + .16 * t * (1 - t) * 4 * Math.sin(q * 2.2); h -= 1.15 * lisse(3.1, 2.3, q); return h; };
// les orgues : trois marches de basalte autour d'un sommet plat
export const HAUTO = [25.4, -17.6, 2.5, 3.8]; const MAR = [[22.8, -9.6, 3.9, 2.9, 1.25], [25, -13.4, 3.9, 2.9, 2.45], [25.2, -17.7, 3.7, 3, 3.8]];
export const orgue = (x, z, d = .28) => { let h = 0; for (let i = 0; i < 3; i++) { const m = MAR[i], g = galet(x, z, m[0], m[1], m[2], m[3], i * 1.7, .06); h = Math.max(h, m[4] * lisse(-d, .06, g)); } return h; };
// ---------- les souffleurs : ils vont par deux, chacun te lance chez l'autre ----------
export const SOUF = [[[-11.4, -9.2], [-7.6, -16.3]], [[-6.4, -14.2], [-2.5, -21.2]], [[4.4, -21.6], [24.2, -18.2]], [[26.4, -16.6], [15.2, -10.2]]];
export const BRAS = [[-3.2, 14.6], [-15, 13.2], [-21.2, -1.4], [-14.6, -10.8], [10.4, -11], [17, 9.2]]; // les six braseros de la grande boucle
export const CAMP = [-20.6, 6.6], NIDV = [-21.6, -10.4], CERCLE = [22.6, 14.8, 4.1];
// ---------- les passages et le ponton de pierre ----------
const pont = (id, x, z, ax, az, l, w) => { const n = h2_(ax, az); return { id, pont: 1, x, z, ax: ax / n, az: az / n, l, w }; };
export const PONTS = [pont('riviere', -6.5, 12.3, -1, .06, 5.7, 1.05), pont('coulee', -1.5, -10.2, 1, 0, 5.1, 1)];
export const JETEE = { id: 'grenadine', x: 3.4, z: 9.2, ax: 0, az: -1, l: 4.6, w: .95 }, QUAIV = { id: 'baleine', x: 4, z: 17.7, ax: 0, az: 1, l: 5.4, w: .95 };
export const CHV = [[[4, 17.9], [3, 13.9]], [[3.4, 13.4], [3.4, 9.4]],
  [[3, 13.9], [-1.6, 12.6], [-6.4, 12.3]], [[-12.2, 12.6], [-15.4, 11], [-17.4, 7], [-18.2, 1.6], [-17, -3.4], [-16, -7.6], [-11.6, -9.6], [-6, -10.4], [-1.4, -10.2]],
  [[3.6, -10.2], [8.4, -9.8], [12.6, -8.4], [13.6, -3.4], [13.6, 2.6], [12.8, 8], [8.6, 12.4], [3, 13.9]], [[12.8, 8], [17, 11.6], [20.6, 13.6]], [[-16, -7.6], [-19.6, -9.4]], [[12.6, -8.4], [15, -9.8]], [[-17.4, 7], [-19, 6.8]]];
const BO = CHV.map(P => [Math.min(...P.map(q => q[0])) - 4, Math.max(...P.map(q => q[0])) + 4, Math.min(...P.map(q => q[1])) - 4, Math.max(...P.map(q => q[1])) + 4]);
export const cheminV = (x, z) => { let d = Math.min(h2_(x - CAMP[0], z - CAMP[1]) - 2.5, h2_(x - CERCLE[0], z - CERCLE[1]) - 2.7, h2_(x - 3, z - 13.6) - 1.7); CHV.forEach((P, i) => { const b = BO[i]; if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = Math.min(d, fil(P, x, z) - .64 - .07 * Math.sin(x * 1.9 + z * 1.4)); }); return Math.min(d, 3); };
export const sableV = (x, z) => .8 + 2.9 * lisse(13, 19, z) * lisse(-9, -3, x) * lisse(16, 11, x);
const surCone = (x, z) => qC(x, z) < CONE[2] - .5, surBalcon = (x, z) => BALCON[2] - h2_((x - BALCON[0]) / 1.1, z - BALCON[1]);
export const mondeV = (x, z) => { if (x < -60) return mondeB(x + KV - KB, z);
  let d = Math.min(terreV(x, z) - .42, laveV(x, z) - .5, bassV(x, z) - .3, coulV(x, z) - .4); if (orgue(x, z, .5) > .03) d = Math.min(d, HAUTO[2] - h2_((x - HAUTO[0]) / 1.2, z - HAUTO[1]));
  if (x > -12 && x < 14 && z < -7) { const q = qC(x, z); d = Math.min(d, Math.max(q - CONE[2] + .6, .62 - Math.abs(q - 3.95), surBalcon(x, z))); } return d; };
export const hautV = (x, z) => { if (x < -60) return hautB(x + KV - KB, z);
  const T = terreV(x, z), L = laveV(x, z), B = bassV(x, z), e = Math.min(T, L, B); if (e < 0) return .1 * Math.max(e, -1) - 1.3 * lisse(-.3, -4.5, e);
  const s = sableV(x, z), c = lisse(.2, -.25, cheminV(x, z)); let h = .1 * lisse(0, 1, e) + .22 * lisse(s - .2, s + .24, e) * (1 - c * .5) + .12 * lisse(1.5, 4, e) * Math.sin(x * .5 + 1) * Math.sin(z * .45) + .3 * lisse(3, 8, e) * lisse(-6, -14, x + z * .2);
  h += .35 * lisse(5.5, 2, h2_(x - CERCLE[0], z - CERCLE[1])) + .9 * lisse(4.6, 1.2, h2_(x + 24.6, z + 13.8)) + .7 * lisse(5, 1.4, h2_(x + 26.4, z - 1.4));
  if (z < -6 && x > -14 && x < 16) { let k = cone(x, z) * lisse(.3, 2.6, L); const b = surBalcon(x, z); k += (BALCON[3] - k) * lisse(-.55, .1, b); const q = coulV(x, z); k -= .34 * lisse(.3, -.35, q) * lisse(.2, 1, k); h = h * (1 - lisse(0, 2.4, k)) + k; }
  if (x > 14 && z < -4) { const o = orgue(x, z); if (o) h = Math.max(h, o); for (let i = 1; i < 3; i++) { const b = bassV(x, z, i); if (b < .3) h -= .5 * lisse(.1, -.5, b); } }
  return h; };
export const BAIESV = { grenadine: 1, orgues: 1, rive: 1, ventre: 1 };
export const baieV = (x, z) => x < -60 ? 'ventre' : bassV(x, z) < 1.2 ? 'orgues' : laveV(x, z) < Math.min(1.2, terreV(x, z)) ? 'grenadine' : 'rive';
// ---------- le ventre de la baleine : une salle ronde, une langue de sable, de l'eau tout autour ----------
// une grande plage au sud, et un bras de sable qui suit la paroi jusqu'à la gorge ; au milieu, le lagon
export const RB = 13, LUETTE = [1.5, -9.3], BOUT = [4.35, -7.9];
const arc = (x, z) => { let a = Math.atan2(z, x); if (a < -2.5) a += Math.PI * 2; const c = clamp(a, -1.06, 1.25), R = 9.1; return 1.45 + .28 * Math.sin(a * 5 + 1) + .5 * lisse(.2, 1.2, a) - h2_(x - Math.cos(c) * R, z - Math.sin(c) * R); };
export const langue = (x, z) => { const a = galet(x, z, -.7, 6.6, 8.2, 4.3, 2, .06), b = arc(x, z); return -mini(-a, -b, 1.6); };
export function eauB(x, z) { return Math.max(langue(x, z), h2_(x, z) - RB + .4); }
export function mondeB(x, z) { return Math.min(langue(x, z) - .4, RB - 1.1 - h2_(x, z)); }
export function hautB(x, z) { const l = langue(x, z); return l < 0 ? .16 * Math.max(l, -1) - .8 * lisse(-.3, -3, l) : .17 * lisse(-.05, .7, l) + .2 * lisse(.5, 3, l) + .05 * lisse(.6, 1.6, l) * Math.sin(x * 1.1) * Math.sin(z * .9); }
for (const p of PONTS) { const f = s => [p.x + p.ax * s, p.z + p.az * s], a = hautV(...f(0)), b = hautV(...f(p.l)), H = p.id === 'coulee' ? .75 : .85; p.y = s => { const t = clamp(s / p.l, 0, 1); return a + (b - a) * t + H * Math.sin(Math.PI * t) ** .85; }; }
JETEE.y = (s, h) => h + (.5 - h) * lisse(-.1, .6, s); QUAIV.y = (s, h) => h + (.5 - h) * lisse(-.1, .8, s);
export const PLANCHES_V = [...PONTS, JETEE, QUAIV].map(p => ({ ...p, x: p.x + KV }));
// la carte des distances, et celle de la roche (A) et de la chaleur (B)
export function* cartesV() {
  const N = 320, D = new Uint16Array(N * N * 4), h = THREE.DataUtils.toHalfFloat, t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat, THREE.HalfFloatType), M = 288, B = new Uint8Array(M * M * 4), b = new THREE.DataTexture(B, M, M, THREE.RGBAFormat);
  for (let j = 0, k = 0; j < N; j++) { if (j % 10 === 9) yield; for (let i = 0; i < N; i++, k += 4) { const x = ZV[0] - KV + (i + .5) / N * ZV[2], z = ZV[1] + (j + .5) / N * ZV[2], e = eauV(x, z); D[k] = h(e); D[k + 1] = h(e > -1 ? cheminV(x, z) : 3); D[k + 2] = h(sableV(x, z)); D[k + 3] = h(0); } }
  for (let j = 0, k = 0; j < M; j++) { if (j % 16 === 15) yield; for (let i = 0; i < M; i++) { const x = ZV[0] - KV + (i + .5) / M * ZV[2], z = ZV[1] + (j + .5) / M * ZV[2], q = qC(x, z); B[k++] = 0; B[k++] = 0; const L = Math.min(laveV(x, z), z < -7 ? coulV(x, z) : 9, q < 5 ? q - 2.4 : 9); B[k++] = 255 * lisse(4, -.4, L); B[k++] = 255 * Math.max(orgue(x, z) > .02 ? 1 : 0, z < -8 ? lisse(CONE[2] + .2, CONE[2] - 1.4, q) * (1 - lisse(-.2, .3, surBalcon(x, z))) : 0); } }
  for (const q of [t, b]) { q.minFilter = q.magFilter = THREE.LinearFilter; q.needsUpdate = true; } return [t, b]; }
// le sol : une grille fine, seulement là où il y a de la terre
export function* solV(f = hautV, x0 = -35, z0 = -38, w = 70, d = 70, PA = .34, dedans = (x, z) => terreV(x, z) > -1.6 && laveV(x, z) > -1.6) {
  const nx = Math.ceil(w / PA), nz = Math.ceil(d / PA), W = nx + 1, id = new Int32Array(W * (nz + 1)).fill(-1), P = [], N = [], I = [], v = new THREE.Vector3(), e = .13;
  for (let j = 0; j <= nz; j++) { if (j % 8 === 7) yield; for (let i = 0; i <= nx; i++) { const x = x0 + i * PA, z = z0 + j * PA; if (!dedans(x, z)) continue; id[j * W + i] = P.length / 3; P.push(x, f(x, z), z); v.set(f(x - e, z) - f(x + e, z), e * 2, f(x, z - e) - f(x, z + e)).normalize(); N.push(v.x, v.y, v.z); if (i && j) { const a = id[(j - 1) * W + i - 1], b = id[(j - 1) * W + i], c = id[j * W + i - 1], o = id[j * W + i]; if (a >= 0 && b >= 0 && c >= 0) I.push(a, c, b, b, c, o); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; }
