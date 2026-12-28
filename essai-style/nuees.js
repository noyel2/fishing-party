// La forme des Îles du Ciel : six îles qui flottent en rond autour d'un grand lac de nuages, et un îlot caché.
// Elles sont posées très loin à l'ouest de la carte (x < -1050). « lac » y veut dire nuage : c'est là qu'on lance.
import { THREE, clamp, lisse } from './formes.js';
export const KN = -1200, CIEL = x => x < -1050 && x > -1400, ZN = [KN - 68, -64, 128]; // la petite image des distances : coin, taille
// centre, rayon, allongement en x puis en z, et de quoi faire onduler le bord
export const IN = { quai: [2, 28.6, 10.2, 1.4, .95, 1], pre: [-30, 10, 12.6, 1, 1.18, 2.6], hameau: [-21, -22, 12.6, 1.24, .96, .5], source: [10, -34, 11.4, 1.22, .98, 4], verger: [34, -11, 11.4, .98, 1.2, 1.9], etoiles: [31, 19, 8.6, 1.08, 1, 3.3], nid: [-52, -7, 3.7, 1.1, 1, 5] };
export const NOMI = Object.keys(IN), LN = [2, -2, 31, 28]; // le lac de nuages : un grand ovale
const RO = (q, r, f) => r * (1 + .06 * Math.sin(2 * q + f) + .055 * Math.sin(3 * q + f * 2.1) + .025 * Math.sin(5 * q + f * .7) + .008 * Math.sin(11 * q + f));
export const bordI = (k, q) => { const [a, b, r, u, v, f] = IN[k], R = RO(q, r, f); return [a + Math.cos(q) * R * u, b + Math.sin(q) * R * v]; };
const T1 = (x, z, k) => { const [a, b, r, u, v, f] = IN[k], X = (x - a) / u, Z = (z - b) / v; return (RO(Math.atan2(Z, X), r, f) - Math.hypot(X, Z)) * Math.min(u, v); };
// au sec si c'est positif : la distance au bord de l'île
export const terreN = (x, z) => { let d = -30; for (const k of NOMI) { const [a, b, r, u, v] = IN[k]; if (Math.abs(x - a) < r * u + 14 && Math.abs(z - b) < r * v + 14) d = Math.max(d, T1(x, z, k)); } return d; };
export const ileDe = (x, z) => { let m = -1e9, o = 'quai'; for (const k of NOMI) { const d = T1(x, z, k); if (d > m) { m = d; o = k; } } return o; };
// dans le banc de nuages si c'est positif
export const bancN = (x, z) => { const X = (x - LN[0]) / LN[2], Z = (z - LN[1]) / LN[3], q = Math.atan2(Z, X); return (1 + .035 * Math.sin(3 * q + 1) + .03 * Math.sin(5 * q) + .018 * Math.sin(9 * q + 2) - Math.hypot(X, Z)) * 29; };
export const eauN = (x, z) => Math.max(terreN(x, z), -bancN(x, z));
export const mondeN = (x, z) => terreN(x, z) - .42;
// ---------- les ponts de corde et le ponton : ils trouvent seuls les deux bords ----------
const PO = [['quai', 'pre', [-6, 25.4], [-23, 17]], ['pre', 'hameau', [-28, 2], [-26, -14]], ['hameau', 'source', [-11, -26], [1, -30]], ['source', 'verger', [18, -29], [30, -18]], ['verger', 'etoiles', [33, -3], [32, 14]], ['etoiles', 'quai', [26, 23], [10, 27]]];
export const PASSES = PO.map(([a, b, A, B], i) => { const u = B[0] - A[0], w = B[1] - A[1], l = Math.hypot(u, w), ax = u / l, az = w / l; let s = 0, e = l; while (s < l && T1(A[0] + ax * s, A[1] + az * s, a) > .75) s += .05; while (e > 0 && T1(A[0] + ax * e, A[1] + az * e, b) > .75) e -= .05; return { id: 'nue' + i, pont: 1, x: A[0] + ax * s, z: A[1] + az * s, ax, az, l: e - s, w: 1.02 }; });
export const PONTON = { id: 'nues', x: 1.4, z: 19.8, ax: 0, az: -1, l: 7.8, w: .95 };
// l'eau de la source : le bassin du haut, le bassin du bas, puis le ruisseau jusqu'aux nuages
export const BASSIN = [11.4, -31.6, 3.1], RUIS = [[10.4, -30], [8.6, -27.8], [9.4, -25.6], [7.8, -23.4], [7.6, -21.4]];
const seg = (x, z, a, b, c, e) => { const u = c - a, w = e - b, t = clamp(((x - a) * u + (z - b) * w) / (u * u + w * w), 0, 1); return Math.hypot(x - a - u * t, z - b - w * t); }, fil = (R, x, z) => { let d = 99; for (let i = 1; i < R.length; i++) { const a = R[i - 1], b = R[i]; d = Math.min(d, seg(x, z, a[0], a[1], b[0], b[1])); } return d; };
export const ruisN = (x, z) => Math.min(fil(RUIS, x, z) - .5 - .08 * Math.sin(z * 2.1), Math.hypot((x - BASSIN[0]) / 1.12, z - BASSIN[1]) - BASSIN[2] - .22 * Math.sin(3 * Math.atan2(z - BASSIN[1], x - BASSIN[0]) + 1));
// ---------- les chemins : une boucle qui passe par tous les ponts, et des bouts vers chaque chose à voir ----------
const P_ = i => PASSES[i], deb = i => [P_(i).x - P_(i).ax * .2, P_(i).z - P_(i).az * .2], fin = i => [P_(i).x + P_(i).ax * (P_(i).l + .2), P_(i).z + P_(i).az * (P_(i).l + .2)];
export const CHN = [
  [fin(5), [8.6, 27.6], [4.6, 26], [1.4, 24.6], [-2.6, 25.4], [-6, 25.6], deb(0)], [[1.4, 24.6], [1.4, 20.2]], [[4.6, 26], [6.4, 30], [9.4, 32.4], [12.2, 33.4]],
  [fin(0), [-24.6, 14.4], [-26.8, 9.6], [-27.6, 4.6], deb(1)], [[-26.8, 9.6], [-31.6, 9.4], [-35, 6]],
  [fin(1), [-25, -17], [-21.4, -21.4], [-16.4, -23.6], deb(2)], [[-21.4, -21.4], [-27, -23.4], [-30.6, -26]], [[-21.4, -21.4], [-19.6, -15.6]],
  [fin(2), [3.4, -29.4], [6, -27.4], [10.6, -26.6], [15.6, -28.2], deb(3)], [[3.4, -29.4], [1.6, -33.4], [4.6, -37.6]],
  [fin(3), [31.4, -16.4], [33.6, -11], [33.8, -5.6], deb(4)], [[33.6, -11], [38.6, -9.4]],
  [fin(4), [31, 15.6], [29.4, 19.4], [27, 21.6], deb(5)], [[31, 15.6], [34.4, 18.6]]];
const BO = CHN.map(P => [Math.min(...P.map(q => q[0])) - 4, Math.max(...P.map(q => q[0])) + 4, Math.min(...P.map(q => q[1])) - 4, Math.max(...P.map(q => q[1])) + 4]);
export const PLACEN = [-21.4, -21.4, 2.7];
export const cheminN = (x, z) => { let d = Math.hypot(x - PLACEN[0], z - PLACEN[1]) - PLACEN[2]; CHN.forEach((P, i) => { const b = BO[i]; if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = Math.min(d, fil(P, x, z) - .62 - .07 * Math.sin(x * 1.9 + z * 1.4)); }); return Math.min(d, 3); };
// ---------- le relief : une berge douce côté nuages, un bord net côté vide, deux buttes et la corniche de la source ----------
export const MOULINS = [[-31.6, -27.4, 1.5], [-28.4, -14.6, .9]];
export const corniche = (x, z) => lisse(-35.2, -36.5, z + .5 * Math.sin(x * .7) + .25 * Math.sin(x * 1.9)) * lisse(1.2, 4.4, x) * lisse(.2, 1.4, terreN(x, z) + .5);
export const hautN = (x, z) => {
  const t = terreN(x, z), b = bancN(x, z); if (t < 0) return b > 0 ? -.55 * lisse(0, -2, t) - 1.3 * lisse(-1.5, -5, t) : .34 * lisse(-1.4, 0, t) - .3;
  const k = lisse(-1.5, 1.8, b); let h = .36 * (1 - k) + k * (.1 * lisse(0, .8, t) + .26 * lisse(.7, 1.9, t)); h += .12 * lisse(1.5, 4, t) * Math.sin(x * .55 + 1) * Math.sin(z * .5) + .25 * lisse(2, 7, t);
  for (const [a, c, H] of MOULINS) h += H * lisse(5, 1.6, Math.hypot(x - a, z - c)); h += .7 * lisse(6.5, 1.5, Math.hypot(x + 36.4, z - 4.6)) + .5 * lisse(5, 1.4, Math.hypot(x - 35.6, z - 20.4)) + .6 * lisse(7, 2, Math.hypot(x - 39, z + 13));
  if (x > -4 && x < 25 && z < -18) { h += 2.7 * corniche(x, z); const r = ruisN(x, z); h -= .3 * lisse(.25, -.4, r) * lisse(.1, .7, h); }
  return h; };
export const BAIES = { coton: [-12, 6], arc: [5, -17], orage: [17, 6] };
export const baieN = (x, z) => { let b = 'coton', m = 1e9; for (const k in BAIES) { const d = Math.hypot(x - BAIES[k][0], z - BAIES[k][1]); if (d < m) { m = d; b = k; } } return b; };
const y0 = p => [hautN(p.x, p.z), hautN(p.x + p.ax * p.l, p.z + p.az * p.l)];
for (const p of PASSES) { const [a, b] = y0(p), l = p.l; p.y = s => { const t = clamp(s / l, 0, 1); return a + (b - a) * t + .16 * Math.min(1, t * 9, (1 - t) * 9) - .018 * l * Math.sin(Math.PI * t); }; }
PONTON.y = (s, h) => h + (.56 - h) * lisse(-.1, .5, s);
export const PLANCHES_N = [...PASSES, PONTON].map(p => ({ ...p, x: p.x + KN }));
// la carte des distances (bord, chemin, sable) et celle de la roche
export function* cartesN() {
  const N = 320, D = new Uint16Array(N * N * 4), h = THREE.DataUtils.toHalfFloat, t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat, THREE.HalfFloatType), M = 256, B = new Uint8Array(M * M * 4), b = new THREE.DataTexture(B, M, M, THREE.RGBAFormat);
  for (let j = 0, k = 0; j < N; j++) { if (j % 12 === 11) yield; for (let i = 0; i < N; i++, k += 4) { const x = ZN[0] - KN + (i + .5) / N * ZN[2], z = ZN[1] + (j + .5) / N * ZN[2], T = terreN(x, z), s = T > -3; D[k] = h(Math.max(T, -bancN(x, z))); D[k + 1] = h(s ? Math.min(cheminN(x, z), 3) : 3); D[k + 2] = h(.85); D[k + 3] = h(s && x < -8 && z < 0 ? 0 : 0); } }
  for (let j = 0, k = 0; j < M; j++) for (let i = 0; i < M; i++) { const x = ZN[0] - KN + (i + .5) / M * ZN[2], z = ZN[1] + (j + .5) / M * ZN[2]; B[k++] = 0; B[k++] = 0; B[k++] = 0; const f = x > 0 && x < 24 && z < -33 && z > -39 ? Math.abs(hautN(x, z + .3) - hautN(x, z - .3)) / .6 : 0; B[k++] = 255 * lisse(.62, .84, f) * lisse(4.7, 5.2, x); }
  for (const q of [t, b]) { q.minFilter = q.magFilter = THREE.LinearFilter; q.needsUpdate = true; } return [t, b]; }
// le dessus d'une île : une grille en éventail, serrée au bord
export function dessus(k) { const [a, b] = IN[k], NQ = 96, NR = 30, P = [], I = [], N = [], v = new THREE.Vector3(), H = (x, z) => terreN(x, z) < .02 ? hautN(x + (a - x) * .004, z + (b - z) * .004) : hautN(x, z);
  for (let j = 0; j <= NR; j++) { const t = 1 - (1 - j / NR) ** 1.35; for (let i = 0; i < NQ; i++) { const [X, Z] = bordI(k, i / NQ * 6.283185), x = a + (X - a) * t, z = b + (Z - b) * t, e = .16; P.push(x, H(x, z), z); const f = (x, z) => { const s = t > .97 ? .97 / t : 1; return H(a + (x - a) * s, b + (z - b) * s); }; v.set(f(x - e, z) - f(x + e, z), e * 2, f(x, z - e) - f(x, z + e)).normalize(); N.push(v.x, v.y, v.z); if (j < NR) { const o = j * NQ + i, q = j * NQ + (i + 1) % NQ; I.push(o, q, o + NQ, q, q + NQ, o + NQ); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; }
