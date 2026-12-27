// L'heure du monde : les couleurs glissent sans arrêt de l'aube à la nuit.
import { THREE, clamp } from './formes.js';
const C = c => new THREE.Color(c), V = (...a) => new THREE.Vector3(...a);
// s, i : soleil ou lune. e : ciel ambiant. n : lampes. f : studio du jour (0) ou du soir (1). k : teinte de la lumière ambiante. l, u : lointain, nuages. o : étoiles
const A = {
  matin: { s: C('#ffe6bf'), i: 3.7, e: .5, n: 0, f: 0, k: V(1, 1, 1), ciel: ['#d9efe6', '#6cc4e0', '#1f7fbd'].map(C), b: C('#0e6f86'), h: C('#4fb8ac'), l: V(1.2, 1.2, 1.2), u: 1.9, o: 0 },
  soir: { s: C('#ffb06c'), i: 2.3, e: .95, n: 1, f: 1, k: V(1, 1, 1), ciel: ['#ff9a5e', '#d5698a', '#37407f'].map(C), b: C('#1d3568'), h: C('#5b6fa0'), l: V(1.15, .6, .55), u: 0, o: .1 },
  nuit: { s: C('#8fa9ff'), i: 1.25, e: .9, n: 1, f: 1, k: V(.42, .62, 1.12), ciel: ['#38549a', '#1c2f6b', '#0a1236'].map(C), b: C('#0b2148'), h: C('#234a7c'), l: V(.24, .34, .62), u: 0, o: 1 },
  aube: { s: C('#ffc09a'), i: 2.4, e: .8, n: .35, f: .67, k: V(1, .95, 1.02), ciel: ['#ffd9b0', '#f0a3ac', '#5a86c9'].map(C), b: C('#28587f'), h: C('#79a9b4'), l: V(1.15, .86, .84), u: .5, o: .12 } };
const CLES = [[0, 'nuit'], [5, 'nuit'], [6.5, 'aube'], [8.4, 'matin'], [16.8, 'matin'], [18.8, 'soir'], [19.8, 'soir'], [21.4, 'nuit'], [24, 'nuit']];
export const NOM = { matin: 10, soir: 19.3, nuit: 23.5, aube: 6.5 };
export const moment = h => h >= 20.6 || h < 5.8 ? 'nuit' : h >= 17.6 ? 'soir' : 'matin';
const R = { s: C(0), k: V(), ciel: [C(0), C(0), C(0)], b: C(0), h: C(0), l: V() };
export function lumiere(h) { let j = 1; while (CLES[j][0] < h) j++; const [h0, a] = CLES[j - 1], [h1, b] = CLES[j], x = clamp((h - h0) / (h1 - h0), 0, 1), t = x * x * (3 - 2 * x), p = A[a], q = A[b]; for (const c of ['i', 'e', 'n', 'f', 'u', 'o']) R[c] = p[c] + (q[c] - p[c]) * t; for (const c of ['s', 'b', 'h']) R[c].copy(p[c]).lerp(q[c], t); for (const c of ['k', 'l']) R[c].copy(p[c]).lerp(q[c], t); R.ciel.forEach((c, i) => c.copy(p.ciel[i]).lerp(q.ciel[i], t)); return R; }
