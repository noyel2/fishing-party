// Le terrain : un lac tout rond, une plage, une pelouse en feutre, un chemin.
import { THREE, lisse, clamp } from './formes.js';
export const LAC = [.4, -7], PONT = { x: 0, w: .82, z0: 2.6, z1: -3.1, y: .4 };
// la petite anse du ponton s'ouvre sur un grand lac, pour lancer loin
const anse = (x, z) => { const X = (x - LAC[0]) / 1.22, Z = z - LAC[1], a = Math.atan2(Z, X); return Math.hypot(X, Z) - (8 + .55 * Math.sin(2 * a + .6) + .4 * Math.sin(3 * a + 2) + .18 * Math.sin(5 * a)); };
const large = (x, z) => { const X = (x - 3) / 1.22, Z = z + 28, a = Math.atan2(Z, X); return Math.hypot(X, Z) - (19 + 1.1 * Math.sin(2 * a + 2.2) + .8 * Math.sin(3 * a + .7) + .45 * Math.sin(5 * a + 1)); };
export const lac = (x, z) => { const a = anse(x, z), b = large(x, z), h = Math.max(5 - Math.abs(a - b), 0) / 5; return Math.min(a, b) - h * h * 1.25; };
export const PLACE = [0, 20.6, 2.75]; // la place du village : x, z, rayon
export const CH = [[0, 20, .4, 9], [0, 20.6, -4.6, 18.9], [0, 20.6, 4.7, 18.8], [-1, 21.4, -6.6, 23.9], [1, 21.4, 6.8, 23.6], [-.3, 21.6, -.3, 25.1], [.4, 9, -.1, 5.6], [-.1, 5.6, 0, 1.9], [-.1, 5.5, -2.5, 5.6]];
export const chemin = (x, z) => { let d = 9; for (const [a, b, c, e] of CH) { const u = c - a, w = e - b, t = clamp(((x - a) * u + (z - b) * w) / (u * u + w * w), 0, 1); d = Math.min(d, Math.hypot(x - a - u * t, z - b - w * t)); } d = Math.min(d, Math.hypot(x - PLACE[0], z - PLACE[1]) - PLACE[2] + .62); return d - .62 - .1 * Math.sin(x * 2.1 + z * 1.3); };
export function haut(x, z) {
  const d = lac(x, z); if (d < 0) return .1 * Math.max(d, -1) - 1.3 * lisse(-.3, -4.5, d);
  const c = lisse(.2, -.25, chemin(x, z)), bord = 1.25 + .16 * Math.sin(x * 1.3 + z * .9); let h = .1 * lisse(0, 1, d) + .2 * lisse(bord - .2, bord + .24, d) * (1 - c * .55);
  h += lisse(5, 15, d) * lisse(3, -7, z) * (2.3 + .8 * Math.sin(x * .33 + 1) + .5 * Math.sin(x * .7 + z * .3)); h += .1 * lisse(2, 5, d) * Math.sin(x * .55 + 1) * Math.sin(z * .5); return h;
}
export const ZONE = [-41, -57, 88]; // zone où les ombres sont préparées : x0, z0, taille
// distances au bord de l'eau et au chemin, rangées dans une petite image : une seule lecture par point
export function distances() { const N = 768, D = new Uint16Array(N * N * 2), h = THREE.DataUtils.toHalfFloat; for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = ZONE[0] + (i + .5) / N * ZONE[2], z = ZONE[1] + (j + .5) / N * ZONE[2]; D[k++] = h(lac(x, z)); D[k++] = h(chemin(x, z)); } const t = new THREE.DataTexture(D, N, N, THREE.RGFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
export const glsl = `uniform sampler2D uD;vec2 zuv(vec2 p){return (p-vec2(${ZONE[0].toFixed(2)},${ZONE[1].toFixed(2)}))/${ZONE[2].toFixed(2)};}`;
export function maille(plein) {
  // plus fin au bord de l'eau, là où l'œil va
  const nx = 220, nz = 330, ax = t => { const s = t * 2 - 1; return s * 18 + Math.sign(s) * Math.abs(s) ** 3 * 44; }, az = t => { const s = t * 2 - 1; return 4 + (s < 0 ? s * 24 + s * s * s * 56 : s * 27 + s ** 4 * 12); };
  const P = [], N = [], I = [], v = new THREE.Vector3(), e = .05; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = ax(i / nx), z = az(j / nz), h = haut(x, z); P.push(x, h, z); v.set(haut(x - e, z) - haut(x + e, z), 2 * e, haut(x, z - e) - haut(x, z + e)).normalize(); N.push(v.x, v.y, v.z); if (i < nx && j < nz && Math.min(lac(x, z), 0) > (plein ? -99 : -5.2)) { const k = j * (nx + 1) + i; I.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
