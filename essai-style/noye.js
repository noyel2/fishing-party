// La forme du Manoir Noyé : une grande maison sans toit, posée dans un parc inondé, sous une nuit qui ne finit jamais.
// On entre au sud par le hall ; au milieu, le grand salon est devenu un lac. À l'ouest la serre, à l'est la salle de bain,
// au nord en haut de l'escalier la bibliothèque, au nord-est la cave, et au nord-ouest une chambre que personne n'a vue depuis longtemps.
// Tout au bout du monde, plus loin que la baleine (x < -1900).
import { THREE, clamp, lisse } from './formes.js';
const h2_ = (a, b) => Math.sqrt(a * a + b * b); // appelé des millions de fois : bien plus vif que Math.hypot
export const KM = -2000, MANO = x => x < -1900 && x > -2200, ZM = [KM - 40, -43, 80], SOLB = .3, HAUTB = 2.4;
// ---------- les pièces : [x0, z0, x1, z1] ----------
export const P_ = { hall: [-7, 13.2, 7, 25], salon: [-16, -8, 15, 12], serre: [-33, -8, -17.4, 13.4], bain: [16.4, -7.4, 31, 12], cave: [9.4, -27, 31, -9.2], biblio: [-16, -26.4, 8, -9], tresor: [-31.4, -26.4, -17.4, -9.4] };
const dansR = (x, z, r) => Math.min(x - r[0], r[2] - x, z - r[1], r[3] - z);
export const piece = (x, z) => { let k = '', b = -9; for (const n in P_) { const d = dansR(x, z, P_[n]); if (d > b) { b = d; k = n; } } return k; };
// les passages d'une pièce à l'autre
export const ARCHE = [-2.4, 11, 2.4, 14.4], PORTES_ = { arche: ARCHE, serre: [-18.6, 6.6, -14.8, 9.6], bain: [13.8, 6.6, 17.8, 9.6], cave: [21.4, -11, 24.4, -5.6], descente: [6.8, -17.6, 13.6, -14.8] };
export const SECRET = [-18.8, -19.4, -14.6, -16.8];
export const ESC = [-3, -13.4, 3, -8.2]; // le grand escalier : il monte vers le nord
export const DESC = [7.6, 12.4]; // l'escalier dérobé, de la bibliothèque à la cave
const maison = (x, z) => Math.max(dansR(x, z, [-33.6, -27.6, 31.6, 13.8]), dansR(x, z, [-7.6, 9, 7.6, 25.6]));
// ---------- les bassins ----------
const galet = (x, z, a, b, u, v, f, o) => { const X = (x - a) / u, Z = (z - b) / v, q = Math.atan2(Z, X), l = h2_(X, Z); return (1 + o * Math.sin(2 * q + f) + o * .9 * Math.sin(3 * q + f * 2.1) + o * .45 * Math.sin(5 * q + f * .7) - l) * Math.min(u, v); };
const carre = (x, z, a, b, u, v, r) => { const X = Math.abs(x - a) - u + r, Z = Math.abs(z - b) - v + r; return r - h2_(Math.max(X, 0), Math.max(Z, 0)) - Math.min(Math.max(X, Z), 0); };
export const ILE = [-6.6, .6, 2.7], BAIGN = [23.7, 2.6, 5.7, 4.7], CANAL = [-20, -3.4, -12, 1.1];
export const lacSalon = (x, z) => carre(x, z, -1, 2, 11.9, 6.6, 3.4) + .34 * Math.sin(x * .9 + 1) * Math.sin(z * .7 + x * .3);
const ile = (x, z) => ILE[2] - h2_((x - ILE[0]) / 1.15, z - ILE[1]) + .12 * Math.sin(x * 2 + z);
const canal = (x, z) => Math.min(CANAL[3] + .1 * Math.sin(x * 1.3) - Math.abs(z - CANAL[1]), x - CANAL[0] + 3, CANAL[2] - x);
export const mare = (x, z) => galet(x, z, -25.6, -1.4, 5, 4.7, .6, .07), bainD = (x, z) => { const X = (x - BAIGN[0]) / BAIGN[2], Z = (z - BAIGN[1]) / BAIGN[3], l = h2_(X, Z); return (1 - l) * BAIGN[3] * (1 + .1 * Math.abs(X)); }, puits = (x, z) => galet(x, z, 21.4, -19.6, 7.4, 4.9, 2.1, .06);
// la distance au bord : positive au sec, négative dans l'eau. Dehors, tout est inondé
export const eauM = (x, z) => { const m = maison(x, z); if (m < 0) return m; let w = -9; if (z > -9 && x < 16) { w = Math.max(x > -17 ? lacSalon(x, z) : -9, canal(x, z), x < -16 ? mare(x, z) : -9); if (x > -14 && x < 4) w = Math.min(w, -ile(x, z)); } else if (x > 16 && z > -8) w = bainD(x, z); else if (x > 9 && z < -8) w = puits(x, z); return clamp(-w, -9, 6); };
export const baieM = (x, z) => { const k = piece(x, z); return k === 'serre' ? 'serre' : k === 'bain' ? 'baignoire' : k === 'cave' ? 'cave' : 'salon'; }, BAIESM = { salon: 1, serre: 1, baignoire: 1, cave: 1 };
// ---------- où l'on marche ----------
let ouvertS = 0; export const ouvreS = v => { ouvertS = v; }; // la bibliothèque qui pivote
const MA = .38;
export const mondeM = (x, z) => { let d = -9; for (const n in P_) { if (n === 'tresor' && !ouvertS) continue; d = Math.max(d, dansR(x, z, P_[n]) - MA); } for (const n in PORTES_) d = Math.max(d, dansR(x, z, PORTES_[n]) - .3); if (ouvertS) d = Math.max(d, dansR(x, z, SECRET) - .3);
  if (z > -14.4 && z < -7 && Math.abs(x) < 5) { d = Math.max(d, dansR(x, z, [ESC[0], ESC[1] - 1.2, ESC[2], ESC[3] + 1.2]) - .36); if (z > ESC[1] - .1 && z < -8.3) d = Math.min(d, Math.abs(Math.abs(x) - 3.1) - .34); }
  if (x > 6.6 && x < 13.8 && z < -13 && z > -19.4) { if (x > 7.6 && x < 12.6) d = Math.min(d, Math.max(dansR(x, z, PORTES_.descente) - .3, x > 9.4 ? Math.abs(z + 16.2) - 1.75 : -1)); } return d; };
// ---------- la hauteur du sol ----------
export const marches = z => clamp((ESC[3] - z) / (ESC[3] - ESC[1]), 0, 1), descente = x => 1 - clamp((x - DESC[0]) / (DESC[1] - DESC[0]), 0, 1);
export const hautM = (x, z) => { const k = piece(x, z), e = eauM(x, z); if (Math.abs(x) < 3.1 && z < ESC[3] + .1 && z > ESC[1] - .1) return SOLB + (HAUTB - SOLB) * marches(z); if (x > DESC[0] - .1 && x < DESC[1] + .1 && z > -17.7 && z < -14.7) return SOLB + (HAUTB - SOLB) * descente(x);
  if (z < -9 && x < 8.6) return HAUTB; if (z > 25.6) return SOLB - .5 * lisse(26.6, 29.4, z); if (e < 0) return -.1 - 1.2 * lisse(-.2, -3.6, e) + .12 * lisse(-.6, 0, e) - (k === 'bain' ? .5 : 0);
  if (k === 'bain') return SOLB; if (k === 'serre') return .04 + .3 * lisse(0, 1, e) + .06 * lisse(1, 2, e) * Math.sin(x * 1.1) * Math.sin(z * .9); return .02 + (SOLB - .02) * lisse(0, k === 'cave' ? .7 : 1.5, e); };
export const solPlat = (x, z) => Math.min(hautM(x, z), z < -8.6 && x < 8.6 ? -3 : 9);
// ---------- les ponts : un rayonnage tombé, une porte arrachée, une barrique ----------
const pont = (id, x, z, ax, az, l, w, h) => { const n = h2_(ax, az); return { id, pont: 1, x, z, ax: ax / n, az: az / n, l, w, h }; };
export const PONTSM = [pont('rayon', -4.2, 8.9, -.36, -1, 6.9, .95, .24), pont('porte', -14.35, -1.55, 0, -1, 3.7, .95, .2)];
for (const p of PONTSM) { const f = s => [p.x + p.ax * s, p.z + p.az * s], a = hautM(...f(0)), b = hautM(...f(p.l)); p.y = s => { const t = clamp(s / p.l, 0, 1); return a + (b - a) * t + p.h * Math.sin(Math.PI * t) ** .8; }; }
export const PLANCHES_M = PONTSM.map(p => ({ ...p, x: p.x + KM }));
export const allee = (x, z) => { if (x > -17) return 3; let d = 9; const R = [[-16, 8.1], [-20.4, 8.2], [-25.4, 7.4], [-30.4, 4.6], [-31.2, -1], [-29.4, -6.2], [-24, -7]]; for (let i = 1; i < R.length; i++) { const [a, b] = R[i - 1], [c, e] = R[i], u = c - a, w = e - b, t = clamp(((x - a) * u + (z - b) * w) / (u * u + w * w), 0, 1); d = Math.min(d, h2_(x - a - u * t, z - b - w * t)); } return d - .72 - .06 * Math.sin(x * 2 + z * 1.6); };
// ---------- les bougies : leur lumière est peinte sur les murs et sur le sol ----------
export const BOUG = [[-6.2, 14.4, 1.6, 1], [6.2, 14.4, 1.6, 1], [-6.2, 23.4, 1.3, .8], [6.2, 23.4, 1.3, .8], [-3.3, 11.4, 1.5, 1], [3.3, 11.4, 1.5, 1], [-14.6, 10.8, 1.3, 1], [13.6, 10.9, 1.3, 1], [-13.6, -7.2, 1.7, 1.1], [-8.4, -7.3, 1.7, 1.1], [5.6, -7.3, 1.7, 1.1], [13.2, -6.8, 1.5, 1], [ILE[0] - .9, ILE[1] - .7, 1.6, 1.1], [-3.4, -8.1, 1.7, 1.1], [3.4, -8.1, 1.7, 1.1],
  [17.4, 11, 1.3, .9], [30, 11, 1.3, .9], [17.6, -7, 1.7, .9], [29.8, -7, 1.7, .9], [-18.6, 12.4, 1.1, .8], [-31.8, 11.6, 1.1, .8], [-31.9, -6.6, 1.1, .8], [-21.2, -6.9, 1, .7],
  [10.6, -10, 1.6, .9], [29.6, -10, 1.6, .9], [29.8, -25.6, 1.6, .9], [12.4, -25.4, 1.6, .9], [20.4, -26.2, 1.6, .9], [-14.8, -25, 3.7, 1.1], [-9, -20.4, 3.4, 1.1], [1.6, -20.6, 3.4, 1.1], [6.8, -25, 3.7, 1.1], [-3.5, -13.2, 3.6, 1], [3.5, -13.2, 3.6, 1], [-30.2, -25.2, 3.8, 1.1], [-18.6, -25.2, 3.8, 1.1], [-30.2, -10.6, 3.5, 1], [-18.6, -10.6, 3.5, 1]];
export const chaleur = (x, y, z) => { let s = 0; for (const b of BOUG) { const X = x - b[0], Z = z - b[1]; if (X > 5 || X < -5 || Z > 5 || Z < -5) continue; const Y = y - b[2]; if ((y > 2.2) !== (b[2] > 2.6) && z < -8.5) continue; const q = X * X + Y * Y + Z * Z; s += b[3] * Math.max(1 - q / 21, 0) ** 2 / (1 + q * .42); } return s; };
// la carte des distances (R), des allées (V), et la lueur des bougies (B)
export function* cartesM() {
  const N = 400, D = new Uint16Array(N * N * 4), h = THREE.DataUtils.toHalfFloat, t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat, THREE.HalfFloatType), M = 256, B = new Uint8Array(M * M * 4), b = new THREE.DataTexture(B, M, M, THREE.RGBAFormat);
  for (let j = 0, k = 0; j < N; j++) { if (j % 10 === 9) yield; for (let i = 0; i < N; i++, k += 4) { const x = ZM[0] - KM + (i + .5) / N * ZM[2], z = ZM[1] + (j + .5) / N * ZM[2]; D[k] = h(eauM(x, z)); D[k + 1] = h(allee(x, z)); D[k + 2] = h(.8); D[k + 3] = h(0); } }
  for (let j = 0, k = 0; j < M; j++) { if (j % 10 === 9) yield; for (let i = 0; i < M; i++, k += 4) { const x = ZM[0] - KM + (i + .5) / M * ZM[2], z = ZM[1] + (j + .5) / M * ZM[2]; B[k + 2] = 255 * Math.min(1, chaleur(x, hautM(x, z), z) * .9); } }
  for (const q of [t, b]) { q.minFilter = q.magFilter = THREE.LinearFilter; q.needsUpdate = true; } return [t, b]; }
