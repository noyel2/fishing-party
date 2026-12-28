// La forme de la planète Mirabou : une terre de mousse turquoise, au milieu d'une mer pleine d'étoiles.
// On se pose au sud. À l'ouest le Lac Rose, à l'est le Lac à l'Envers, où la pluie remonte ; un ruisseau va de l'un à l'autre.
// Au nord le village, au nord-ouest la butte de Papi, au nord-est le bois des Lampions, au sud-est le champ des Chantefleurs.
// Plus loin que tout le reste (x < -2200).
import { THREE, clamp, lisse } from './formes.js';
const h2_ = (a, b) => Math.sqrt(a * a + b * b); // appelé des millions de fois : bien plus vif que Math.hypot
export const KP = -2400, PLA = x => x < -2200, ZP = [KP - 43, -43, 86];
const mini = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const seg = (x, z, a, b, c, e) => { const u = c - a, w = e - b, t = clamp(((x - a) * u + (z - b) * w) / (u * u + w * w), 0, 1); return h2_(x - a - u * t, z - b - w * t); };
export const fil = (R, x, z) => { let d = 99; for (let i = 1; i < R.length; i++) { const a = R[i - 1], b = R[i]; d = Math.min(d, seg(x, z, a[0], a[1], b[0], b[1])); } return d; };
const galet = (x, z, a, b, u, v, f, o = .05) => { const X = (x - a) / u, Z = (z - b) / v, q = Math.atan2(Z, X), l = h2_(X, Z); return (1 + o * Math.sin(2 * q + f) + o * .9 * Math.sin(3 * q + f * 2.1) + o * .45 * Math.sin(5 * q + f * .7) - l) * Math.min(u, v); };
// ---------- la côte ----------
export const ANSE = [8.5, 34.5, 7.4];
export const terreP = (x, z) => { const d = Math.max(galet(x, z, 0, -2, 34.6, 31.4, .7, .045), galet(x, z, 19, 17, 13, 11.4, 2, .05)); return mini(d, (h2_((x - ANSE[0]) / 1.25, z - ANSE[1]) - ANSE[2]) * 1.05, 3); };
// ---------- les deux lacs, et le ruisseau ----------
export const ROSE = [-12.6, 6.6, 11.2, 7.9], ENV = [18.2, -4.2, 8.4, 8.6], ILOT = [-15.4, 4.9, 2.5], RUIS = [[11.4, -.6], [8, 2.4], [4.4, 3.2], [.6, 3.6], [-3.4, 5.6]];
export const roseP = (x, z) => Math.max(-galet(x, z, ...ROSE, 1.9, .06), (ILOT[2] - h2_((x - ILOT[0]) / 1.12, z - ILOT[1]) + .14 * Math.sin(x * 1.9 + z)));
export const envP = (x, z) => -galet(x, z, ...ENV, .5, .055), ruisP = (x, z) => fil(RUIS, x, z) - 1 - .16 * Math.sin(x * 1.2 + 1);
export const eauP = (x, z) => Math.min(terreP(x, z), mini(mini(roseP(x, z), ruisP(x, z), 1.8), envP(x, z), 1.8));
export const BAIESP = { rose: 1, envers: 1, etoiles: 1 };
export const baieP = (x, z) => { const T = terreP(x, z), E = envP(x, z), O = Math.min(roseP(x, z), ruisP(x, z)); return E < Math.min(O, T) || x > 8 && E < 1.5 && E < T ? 'envers' : O < T ? 'rose' : 'etoiles'; };
// ---------- les lieux ----------
export const PISTE = [2.4, 19.6, 3.5], PLACE = [.6, -13.6, 3.5], PAPI_ = [-20.6, -17.4, 2.7], CHANT = [22.4, 16.6, 5.2], BOIS_ = [21.5, -21, 7], PRE = [-26.6, 6.4, 4.6];
export const MAIS = { meduse: [-6.4, -18.4], coquille: [7.6, -18.6], oignon: [.6, -22], grappe: [-7.6, -9.6], musee: [6.4, -10.2] };
const pont = (id, x, z, ax, az, l, w) => { const n = h2_(ax, az); return { id, pont: 1, x, z, ax: ax / n, az: az / n, l, w }; };
export const PONTP = pont('ruban', 3.9, 6, .03, -1, 5.7, 1.05);
export const QUAI_R = { id: 'rose', x: -5.4, z: 13.2, ax: -.62, az: -.78, l: 5.2, w: .92 }, QUAI_E = { id: 'envers', x: 9.2, z: -6.4, ax: 1, az: .1, l: 5, w: .92 }, QUAI_S = { id: 'etoiles', x: 8.4, z: 26.2, ax: 0, az: 1, l: 6.4, w: 1 };
for (const q of [QUAI_R, QUAI_E]) { const n = h2_(q.ax, q.az); q.ax /= n; q.az /= n; }
// les fleurs qui lancent : elles vont par deux, chacune t'envoie chez l'autre, dans une bulle
export const SAUTS = [[[-4.4, -.2], [-14.6, 3.7]], [[-24.6, 9.8], [-16.2, 6.1]], [[14.6, 8.4], [25.4, -13.6]], [[-16.4, -20.4], [-2.8, -18.2]]];
// ---------- les chemins de coquilles ----------
export const CHP = [[[8.4, 26.6], [6, 23], [2.4, 19.6]], [[2.4, 19.6], [2.8, 13], [3.9, 9], [4, 5.4]], [[4, 1], [3.4, -3.6], [1.4, -8.6], [.6, -13.6]], [[2.8, 12.6], [-1.6, 12.8], [-5, 13.6]],
  [[-5, 13.6], [-9, 16.8], [-16, 17.6], [-22.6, 14.8], [-26, 9.6], [-26.8, 3], [-25, -3.6], [-23, -9.6], [-21, -14]], [[.6, -13.6], [-5.6, -13.4], [-11.6, -12.8], [-16.6, -13.6], [-19.6, -15.4]], [[3.4, -4], [6.4, -6], [9, -6.4]],
  [[.6, -13.6], [6.6, -14.4], [11, -15.4], [16, -17.6], [20.6, -20.4]], [[2.4, 19.6], [8.4, 18], [14, 16.6], [20, 16.8]], [[20, 16.8], [24.4, 13], [28, 6.6], [28.6, -1], [27.6, -9], [25, -15], [21.4, -19.4]], [[-4.4, -.2], [-1.6, 0], [3.5, -1.4]]];
const BO = CHP.map(P => [Math.min(...P.map(q => q[0])) - 4, Math.max(...P.map(q => q[0])) + 4, Math.min(...P.map(q => q[1])) - 4, Math.max(...P.map(q => q[1])) + 4]);
export const cheminP = (x, z) => { let d = Math.min(h2_(x - PISTE[0], z - PISTE[1]) - PISTE[2], h2_(x - PLACE[0], z - PLACE[1]) - PLACE[2], h2_((x - PAPI_[0]) / 1.2, z - PAPI_[1] - 1.8) - 2.2); CHP.forEach((P, i) => { const b = BO[i]; if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) d = Math.min(d, fil(P, x, z) - .66 - .08 * Math.sin(x * 1.7 + z * 1.5)); }); return Math.min(d, 3); };
export const sableP = (x, z) => .85 + 2.4 * lisse(20, 25.5, z) * lisse(-6, 1, x) * lisse(20, 14, x);
export const mondeP = (x, z) => Math.min(terreP(x, z) - .45, eauP(x, z) - .4);
// ---------- la hauteur : des collines rondes comme des bosses de chameau, et la butte de Papi ----------
const bosse = (x, z, a, b, r, h) => { const q = h2_(x - a, z - b); return q < r ? h * lisse(r, r * .32, q) : 0; };
export const hautP = (x, z) => { const e = eauP(x, z); if (e < 0) return .1 * Math.max(e, -1) - 1.3 * lisse(-.3, -4.5, e);
  const s = sableP(x, z), c = lisse(.2, -.25, cheminP(x, z)); let h = .1 * lisse(0, 1, e) + .22 * lisse(s - .2, s + .24, e) * (1 - c * .5) + lisse(1.4, 5, e) * (.24 + .2 * Math.sin(x * .42 + 1) * Math.sin(z * .38 + .6));
  h += lisse(1, 3.4, e) * (bosse(x, z, PAPI_[0], PAPI_[1], 10.4, 2.7) + bosse(x, z, BOIS_[0] + 4, BOIS_[1] - 1, 8, 1.1) + bosse(x, z, -30, -5.6, 5, 1.2) + bosse(x, z, 27, 20.6, 5, .9) + bosse(x, z, -11, -26, 6, 1) + bosse(x, z, -16, 24.4, 6, .9) + bosse(x, z, 12, 11, 4.6, .8)); return h; };
{ const p = PONTP, f = s => [p.x + p.ax * s, p.z + p.az * s], a = hautP(...f(0)), b = hautP(...f(p.l)); p.y = s => { const t = clamp(s / p.l, 0, 1); return a + (b - a) * t + 1.05 * Math.sin(Math.PI * t) ** .85; }; }
for (const q of [QUAI_R, QUAI_E, QUAI_S]) q.y = (s, h) => h + (.5 - h) * lisse(-.1, .7, s);
export const PLANCHES_P = [PONTP, QUAI_R, QUAI_E, QUAI_S].map(p => ({ ...p, x: p.x + KP }));
// la carte des distances, et celle des pays : R lac rose, G lac doré, B lichen de lumière, A pente
export function* cartesP() {
  const N = 384, D = new Uint16Array(N * N * 4), h = THREE.DataUtils.toHalfFloat, t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat, THREE.HalfFloatType), M = 200, B = new Uint8Array(M * M * 4), b = new THREE.DataTexture(B, M, M, THREE.RGBAFormat);
  for (let j = 0, k = 0; j < N; j++) { if (j % 8 === 7) yield; for (let i = 0; i < N; i++, k += 4) { const x = ZP[0] - KP + (i + .5) / N * ZP[2], z = ZP[1] + (j + .5) / N * ZP[2], e = eauP(x, z); D[k] = h(e); D[k + 1] = h(e > -1 ? cheminP(x, z) : 3); D[k + 2] = h(sableP(x, z)); D[k + 3] = h(0); } }
  for (let j = 0, k = 0; j < M; j++) { if (j % 12 === 11) yield; for (let i = 0; i < M; i++, k += 4) { const x = ZP[0] - KP + (i + .5) / M * ZP[2], z = ZP[1] + (j + .5) / M * ZP[2], T = terreP(x, z), E = envP(x, z), O = Math.min(roseP(x, z), ruisP(x, z)), or = lisse(3, 10.5, x) * lisse(3.2, 1.6, Math.min(E, ruisP(x, z)));
    B[k] = 255 * lisse(1.6, -.2, O - T) * (1 - or); B[k + 1] = 255 * lisse(1.6, -.2, Math.min(E, O) - T) * or;
    B[k + 2] = 255 * clamp(lisse(8.5, 3.5, h2_(x - BOIS_[0], z - BOIS_[1])) + .75 * lisse(7, 3, h2_(x - CHANT[0], z - CHANT[1])), 0, 1); B[k + 3] = 0; } }
  for (const q of [t, b]) { q.minFilter = q.magFilter = THREE.LinearFilter; q.needsUpdate = true; } return [t, b]; }
