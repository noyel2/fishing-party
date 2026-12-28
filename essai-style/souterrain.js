// Sous la montagne : la forme de la Grotte aux Cristaux. Un grand lac, quatre baies, une rive qui en fait le tour.
// Elle est posée très loin à l'ouest du monde (x < -200) : on n'y va qu'en descendant par le trou de la vieille mine.
import { THREE, lisse } from './formes.js';
const h2_ = (a, b) => Math.sqrt(a * a + b * b); // appelé des millions de fois : bien plus vif que Math.hypot
export const GX = -300, TROU = [-27.9, -53.2], SOUS = x => x < -200 && x > -450; // TROU : l'entrée, dehors
export const ZG = [GX - 52, -52, 104], ENTRE = [GX + 3.4, 29.2], TOBO = [GX + 40, -1.4];
const mini = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const ov = (x, z, [a, b, r, k], f) => { const X = (x - a) / k, Z = z - b, t = Math.atan2(Z, X); return h2_(X, Z) - r * (1 + .05 * Math.sin(2 * t + f) + .045 * Math.sin(3 * t + f * 2) + .02 * Math.sin(5 * t + f)); };
// les baies : le bassin aux cristaux à l'ouest, le jardin au nord, la cascade à l'est, le gouffre au milieu, la rive des mineurs au sud
export const BAIES = { cristal: [-26, 4], jardin: [-5, -18], cascade: [26, -8], gouffre: [7, -3], mine: [0, 11] };
export const ILE = [-7.4, -4.2, 3.5];
const EAU = [[1, -2, 13.6, 1.56], [-25.4, 4.6, 7.8, 1.08], [25.4, -7.4, 7.4, 1.1], [-5, -17, 6.6, 1.35]];
const SALLE = [[0, 0, 22.4, 1.33], [-31, 5, 12.4, 1.02], [30.5, -5.6, 12.6, 1.05], [-4, -23, 11, 1.62], [2.4, 25, 8.4, 1.25], [-19, 14, 6.4, 1.5], [19.5, -17.6, 6.6, 1.5], [28.5, -19, 5.4, 1.2]];
const seg = (x, z, [a, b, c, e]) => { const u = c - a, w = e - b, t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * w) / (u * u + w * w))); return h2_(x - a - u * t, z - b - w * t); };
// tout ce qui suit parle en pas depuis le milieu de la grotte
export const eauG = (x, z) => { let d = 99; EAU.forEach((e, i) => d = mini(d, ov(x, z, e, i * 1.7 + .6), 4.5)); d = mini(d, seg(x, z, [28, -21, 27, -12]) - 1.3 - .15 * Math.sin(z * 1.4), 1.6); const q = Math.atan2(z - ILE[1], x - ILE[0]); return Math.max(d, ILE[2] + .3 * Math.sin(3 * q + 1) - h2_(x - ILE[0], z - ILE[1])); };
export const paroi = (x, z) => { let d = 99; SALLE.forEach((e, i) => d = mini(d, ov(x, z, e, i * 2.1 + .3), 6)); return -d - .3 * Math.sin(x * .9 + z * .5) - .22 * Math.sin(z * 1.3 - x * .4); };
const C = [[3.4, 30, 1.6, 23], [1.6, 23, .2, 14.4], [1.6, 23, -10, 20.2], [-10, 20.2, -19, 16.6], [-19, 16.6, -25.4, 15.4], [-25.4, 15.4, -34.6, 14], [-34.6, 14, -38, 6.6], [-38, 6.6, -36.6, -1.6], [-36.6, -1.6, -28.6, -7.4], [-28.6, -7.4, -21.6, -14], [-21.6, -14, -19.6, -21], [-19.6, -21, -12.6, -27.2], [-12.6, -27.2, -3, -28.6], [-3, -28.6, 6.4, -25.4], [6.4, -25.4, 13, -17.6], [13, -17.6, 21.4, -17.4], [21.4, -17.4, 25, -17], [30.4, -17, 35, -13.6], [35, -13.6, 38.4, -6], [38.4, -6, 38.6, -1.4], [38.6, -1.4, 34.6, 3.4], [34.6, 3.4, 25.4, 9], [25.4, 9, 16, 16], [16, 16, 8, 21], [8, 21, 1.6, 23]];
export const cheminG = (x, z) => { let d = 9; for (const c of C) d = Math.min(d, seg(x, z, c)); return d - .72 - .12 * Math.sin(x * 1.9 + z * 1.4); };
// la paroi du côté de la caméra reste plate : vue d'en haut, elle cacherait la rive
export const sudG = (x, z) => { const a = paroi(x + .1, z) - paroi(x - .1, z), b = paroi(x, z + .1) - paroi(x, z - .1); return lisse(.15, -.3, b / (h2_(a, b) || 1)); };
export const hautG = (x, z) => { const p = paroi(x, z); return hautDe(x, z, eauG(x, z), p, p > .75 ? 0 : sudG(x, z)); };
export const hautDe = (x, z, d, p, sud, m = 9) => {
  const mur = p > .75 ? 0 : (1 - sud) * (2.7 * lisse(.75, -1, p) + (.3 * Math.sin(x * 1.1 + 1) + .25 * Math.sin(z * 1.4 + x * .5)) * lisse(0, -1.4, p) + 1.1 * lisse(-1.6, -7, p));
  if (d < 0) return .1 * Math.max(d, -1) - 1.3 * lisse(-.3, -4.5, d) + mur * 1.6;
  const h = h2_(x - ILE[0], z - ILE[1]) < 6 ? .5 * lisse(0, 2.4, d) : .1 * lisse(0, 1, d) + .17 * lisse(1, 1.6, d + .16 * Math.sin(x * 1.3 + z)) * (1 - .5 * lisse(.2, -.25, m > 8 ? cheminG(x, z) : m));
  return h + .05 * Math.sin(x * .8) * Math.sin(z * .7) * lisse(1.5, 3, d) + mur;
};
// quelle baie : la plus proche, le gouffre prend tout le milieu
export const baieG = (x, z) => { let b = 'gouffre', m = 1e9; for (const k in BAIES) { const [a, c] = BAIES[k], d = h2_((x - a) / (k === 'mine' ? 1.7 : 1), z - c) * (k === 'gouffre' ? .72 : 1); if (d < m) { m = d; b = k; } } return b; };
// les couleurs de l'eau, mélangées doucement d'une baie à l'autre
const TON = { cristal: [.62, .22, .86], jardin: [.10, .70, .46], cascade: [.20, .74, .92], gouffre: [.10, .24, .74], mine: [.16, .42, .74] };
export const tonG = (x, z) => { const o = [0, 0, 0]; let s = 0; for (const k in BAIES) { const [a, c] = BAIES[k], w = 1 / (.02 + ((x - a) ** 2 / (k === 'mine' ? 3 : 1) + (z - c) ** 2) / 60) ** 2; s += w; for (let i = 0; i < 3; i++) o[i] += TON[k][i] * w; } return o.map(v => v / s); };
export function cartesG() { const g = cartesGl(); let r; do r = g.next(); while (!r.done); return r.value; }
export function* cartesGl() {
  const N = 256, D = new Uint16Array(N * N * 4), h = THREE.DataUtils.toHalfFloat, t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat, THREE.HalfFloatType); for (let j = 0, k = 0; j < N; j++) { if (j % 8 === 7) yield; for (let i = 0; i < N; i++, k += 4) { const x = -52 + (i + .5) / N * 104, z = -52 + (j + .5) / N * 104, e = eauG(x, z); D[k] = h(e); D[k + 1] = h(e > -1.5 && e < 14 ? cheminG(x, z) : 3); D[k + 2] = h(3); } }
  const M = 104, B = new Uint8Array(M * M * 4), b = new THREE.DataTexture(B, M, M, THREE.RGBAFormat); for (let j = 0, k = 0; j < M; j++) { if (j % 20 === 19) yield; for (let i = 0; i < M; i++) { const c = tonG(-51.5 + i, -51.5 + j); for (let q = 0; q < 3; q++) B[k++] = c[q] * 255; B[k++] = 255; } }
  for (const q of [t, b]) { q.minFilter = q.magFilter = THREE.LinearFilter; q.needsUpdate = true; } return [t, b];
}
