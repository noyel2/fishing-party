// Le Grand Large, les nombres : où sont les îles, la profondeur, la couleur de l'eau.
// C'est la suite du monde vers l'est (x > 98), derrière la ligne des grosses vagues. On y va en bateau, sans rideau.
import { THREE, lisse, clamp } from './formes.js';
const h2_ = (a, b) => Math.sqrt(a * a + b * b); // appelé des millions de fois : bien plus vif que Math.hypot
export const LARGE = x => x > 98 && x < 400, ZL = [98, -106, 208], EST = 292;
// nom, centre, rayon, allongement en x, en z
export const IL = { mouettes: [136, -8, 8.6, 1.15, 1], pirate: [170, 40, 11.5, 1.25, .95], epave: [178, -40, 8.4, 1.5, .8], atoll: [218, 6, 16.5, 1.12, 1], archeO: [135.5, -66, 5.2, 1, 1.15], archeE: [152, -69, 4.8, 1, 1.1], transat: [214, 66, 5, 1.2, 1], barge: [254, -40, 0, 1, 1], aiguilles: [262, 40, 0, 1, 1] };
const mini = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const pol = (x, z, [a, b, , u, v]) => { const X = (x - a) / u, Z = (z - b) / v; return [h2_(X, Z), Math.atan2(Z, X)]; };
const terreI = (x, z, k, f) => { const o = IL[k], [d, q] = pol(x, z, o); return o[2] * (1 + .1 * Math.sin(2 * q + f) + .07 * Math.sin(3 * q + f * 2) + .02 * Math.sin(7 * q)) - d; };
export const TROUB = [IL.barge[0], IL.barge[1], 15];
// distance au bord de l'eau : négatif dans l'eau
export const eauL = (x, z) => {
  let d = -20; for (const [k, f] of [['mouettes', 1], ['pirate', 2.2], ['epave', .4], ['archeO', 3], ['archeE', 5], ['transat', 1.7]]) { const o = IL[k]; if (Math.abs(x - o[0]) < o[2] * o[3] + 20 && Math.abs(z - o[1]) < o[2] + 20) { let e = terreI(x, z, k, f); if (k === 'pirate') e = -mini(-e, h2_(x - 157.4, z - 34) - 4, 5); /* la crique : un creux */ if (k === 'pirate') e = Math.min(e, h2_((x - 160.5) / 1.1, z - 47.5) - 4.6); d = Math.max(d, e); } }
  // le récif : un anneau, une passe au sud-ouest, deux îlots dessus
  const o = IL.atoll; if (Math.abs(x - o[0]) < 40 && Math.abs(z - o[1]) < 40) { const [r, q] = pol(x, z, o), g = Math.abs(Math.atan2(Math.sin(q - 2.3), Math.cos(q - 2.3))), g2 = Math.abs(Math.atan2(Math.sin(q + .9), Math.cos(q + .9))), w = 3 + .6 * Math.sin(3 * q + 1) + .5 * Math.sin(5 * q); d = Math.max(d, w - Math.abs(r - o[2]) - 9 * lisse(.4, .1, g) - 9 * lisse(.34, .08, g2)); }
  // le Trou Bleu : tout autour l'eau est peu profonde, et au milieu, rien
  { const h = h2_(x - TROUB[0], z - TROUB[1]); if (h < 40) d = Math.max(d, -1.35 - 20 * lisse(TROUB[2] + .5, TROUB[2] - 4, h) - 1.5 * lisse(TROUB[2] + 6, TROUB[2] + 13, h) * 6); }
  return d; };
// quel coin de l'océan
export const BAIES = { recif: [218, 6, 24], epave: [178, -40, 22], bleu: [254, -40, 24], aiguilles: [262, 40, 26], mouettes: [136, -8, 20] };
export const baieL = (x, z) => { for (const k in BAIES) { const [a, b, r] = BAIES[k]; if (h2_(x - a, z - b) < r) return k; } return 'pleine'; };
export const hautL = (x, z) => { const d = eauL(x, z); if (d < 0) return .1 * Math.max(d, -1) - 1.3 * lisse(-.3, -4.5, d) - 3 * lisse(-6, -16, d); let h = .1 * lisse(0, 1, d) + .24 * lisse(1.2, 3.2, d) + .1 * lisse(2, 5, d) * Math.sin(x * .55) * Math.sin(z * .5);
  const M = (a, b, r, k) => { h += k * lisse(r, r * .25, h2_(x - a, z - b)) * lisse(.6, 2.4, d); }; M(140, -11, 4.6, 2.2); M(174.5, 43.5, 6.5, 1.1); return h; };
export const sableL = (x, z) => 2.6 + (h2_(x - 178, z + 40) < 18 ? 6 : 0) + (h2_(x - 218, z - 6) < 30 ? .4 : 0);
export const mondeL = (x, z) => eauL(x, z) - .25;
// les petits chemins des îles
const CHL = [[[131.2, -2.4], [133.6, -4.6], [135.4, -6.6], [134.4, -9.6]], [[135.4, -6.6], [139.4, -5.2]], [[161.4, 35.6], [165, 38.6], [169.4, 42.2], [173, 45], [175.8, 44.8]]];
export const cheminL = (x, z) => { let d = 3; if (x > 190 || z < -20) return d; for (const P of CHL) for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [c, e] = P[i + 1], u = c - a, w = e - b, t = clamp(((x - a) * u + (z - b) * w) / (u * u + w * w), 0, 1); d = Math.min(d, h2_(x - a - u * t, z - b - w * t) - .5); } return d; };
// deux images : la distance à l'eau ; la couleur (lagon, bleu profond, orage)
export function cartesL() {
  const N = 416, D = new Uint16Array(N * N * 4), h = THREE.DataUtils.toHalfFloat, t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat, THREE.HalfFloatType), au = i => (i + .5) / N * ZL[2], z0 = h(0); for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k += 4) { const x = ZL[0] + au(i), z = ZL[1] + au(j); D[k] = h(eauL(x, z)); D[k + 1] = h(cheminL(x, z)); D[k + 2] = h(sableL(x, z)); D[k + 3] = z0; }
  const M = 104, B = new Uint8Array(M * M * 4), b = new THREE.DataTexture(B, M, M, THREE.RGBAFormat); for (let j = 0, k = 0; j < M; j++) for (let i = 0; i < M; i++) { const x = ZL[0] + (i + .5) / M * ZL[2], z = ZL[1] + (j + .5) / M * ZL[2], q = h2_(x - TROUB[0], z - TROUB[1]); let lag = Math.max(lisse(28, 15, h2_((x - 218) / 1.12, z - 6)), lisse(28, 19, q) * lisse(TROUB[2] - 3, TROUB[2] + .5, q)); for (const k of ['mouettes', 'pirate', 'epave', 'transat']) { const o = IL[k]; lag = Math.max(lag, .5 * lisse(o[2] + 7, o[2], h2_((x - o[0]) / o[3], (z - o[1]) / o[4]))); } B[k++] = lag * 255; B[k++] = 255 * lisse(TROUB[2] - .5, TROUB[2] - 4.5, q); B[k++] = 255; B[k++] = 255 * lisse(34, 16, h2_(x - 262, z - 40)); }
  for (const q of [t, b]) { q.minFilter = q.magFilter = THREE.LinearFilter; q.needsUpdate = true; } return [t, b]; }
// le sol : une grille par île, là où il y a quelque chose à voir
export function* solsL() { const PA = .5; for (const [k, m] of [['mouettes', 6], ['pirate', 6], ['epave', 6], ['atoll', 9], ['archeO', 5], ['archeE', 5], ['transat', 6]]) { const [a, b, r, u, v] = IL[k], x0 = a - r * u - m - 1, z0 = b - r * v - m - 1, nx = Math.ceil((r * u + m + 1) * 2 / PA), nz = Math.ceil((r * v + m + 1) * 2 / PA), W = nx + 1, P = [], N = [], I = [], H = new Float32Array(W * (nz + 1)), B = new Float32Array(H.length); for (let j = 0, n = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, n++) { const x = x0 + i * PA, z = z0 + j * PA; H[n] = hautL(x, z); B[n] = eauL(x, z); P.push(x, H[n], z); } const w = new THREE.Vector3();
    for (let j = 0, n = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, n++) { const f = (c, d) => H[clamp(d, 0, nz) * W + clamp(c, 0, nx)]; w.set(f(i - 1, j) - f(i + 1, j), PA * 2, f(i, j - 1) - f(i, j + 1)).normalize(); N.push(w.x, w.y, w.z); if (i < nx && j < nz && Math.max(B[n], B[n + 1], B[n + W], B[n + W + 1]) > -5.2) I.push(n, n + W, n + 1, n + 1, n + W, n + W + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); yield g; } }
