// Le terrain : le lac et son village, la forêt à l'ouest, le lac gelé au nord-ouest, la rivière qui descend jusqu'à la mer, la plage et le lagon à l'est.
import { THREE, lisse, clamp } from './formes.js';
export const LAC = [.4, -7], PONT = { x: 0, w: .82, z0: 2.6, z1: -3.1, y: .4 };
const mini = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
// la petite anse du ponton s'ouvre sur un grand lac, pour lancer loin
const anse = (x, z) => { const X = (x - LAC[0]) / 1.22, Z = z - LAC[1], a = Math.atan2(Z, X); return Math.hypot(X, Z) - (8 + .55 * Math.sin(2 * a + .6) + .4 * Math.sin(3 * a + 2) + .18 * Math.sin(5 * a)); };
const large = (x, z) => { const X = (x - 3) / 1.22, Z = z + 28, a = Math.atan2(Z, X); return Math.hypot(X, Z) - (19 + 1.1 * Math.sin(2 * a + 2.2) + .8 * Math.sin(3 * a + .7) + .45 * Math.sin(5 * a + 1)); };
// la mare du bois
export const MARE = [-27.5, 12]; const mare = (x, z) => { const X = (x - MARE[0]) / 1.32, Z = z - MARE[1], a = Math.atan2(Z, X); return Math.hypot(X, Z) - (5.7 + .55 * Math.sin(2 * a + 1.1) + .4 * Math.sin(3 * a + .4)); };
// le lac Glagla : un cœur d'eau libre, une couronne de glace où l'on marche, puis la neige
export const GLACE = [-39.5, -26]; const glagla = (x, z) => { const X = (x - GLACE[0]) / 1.18, Z = z - GLACE[1], a = Math.atan2(Z, X); return Math.hypot(X, Z) - (7.5 + .5 * Math.sin(2 * a + .5) + .45 * Math.sin(3 * a + 2.4) + .2 * Math.sin(7 * a)); };
// la Zigzague : du lac à la mer
const RIV = [[21, -27], [30.5, -23], [32, -14.5], [29.5, -8.5], [33, -2.5], [42, 1]], seg = (x, z, a, b, c, e) => { const u = c - a, w = e - b, t = clamp(((x - a) * u + (z - b) * w) / (u * u + w * w), 0, 1); return Math.hypot(x - a - u * t, z - b - w * t); };
const riviere = (x, z) => { let d = 99; for (let i = 1; i < RIV.length; i++) d = mini(d, seg(x, z, ...RIV[i - 1], ...RIV[i]), 1.2); return d - 2.75 - .3 * Math.sin(x * .9 + z * .7); };
// la côte : une longue plage, un cap au nord pour le phare, un lagon rond au sud
const cote = z => { z = clamp(z, -46, 41); return 31 + 1.2 * Math.sin(z * .27 + 1) + .5 * Math.sin(z * .61) + 17 * lisse(0, -12, z); };
export const LAGON = [25.2, 33]; const mer = (x, z) => { const s = (cote(z + .5) - cote(z - .5)), d = (cote(z) - x) / Math.sqrt(1 + s * s), X = (x - LAGON[0]) / 1.1, Z = z - LAGON[1], a = Math.atan2(Z, X); return mini(d, Math.hypot(X, Z) - (6.4 + .4 * Math.sin(3 * a + 1)), 4); };
// l'îlot au trésor, et deux autres au large
export const ILES = [[46.5, 14.5, 3.5], [72, -4, 2.6], [80, 30, 3]];
const douce = (x, z) => { const a = anse(x, z), b = large(x, z), h = Math.max(5 - Math.abs(a - b), 0) / 5; let d = Math.min(a, b) - h * h * 1.25; if (x > 12 && z < 14) d = mini(d, riviere(x, z), 3); return d; };
export const lac = (x, z) => { let d = douce(x, z); if (x < -8) d = Math.min(d, mare(x, z), glagla(x, z)); if (x > 8) { d = mini(d, mer(x, z), 3); if (x > 35) for (const [a, b, r] of ILES) { const q = Math.atan2(z - b, x - a); d = Math.max(d, r + .35 * Math.sin(2 * q + a) + .25 * Math.sin(3 * q) - Math.hypot(x - a, z - b)); } } return d; };
// ce qu'on peut parcourir à pied ou en voiture : positif dedans, négatif dans les bois du bord
const boite = (x, z, x0, z0, x1, z1, r) => { const a = Math.max(x0 + r - x, x - x1 + r), b = Math.max(z0 + r - z, z - z1 + r); return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(0, Math.max(a, b)) - r; };
export const neige = (x, z) => x > -18 || z > 0 ? 0 : lisse(2.4, -2.4, boite(x, z, -300, -300, -23.4 + .9 * Math.sin(z * .5), -4.6 + .8 * Math.sin(x * .6), 11));
export const monde = (x, z) => { const w = .7 * Math.sin(x * .5 + 1) + .6 * Math.sin(z * .43); let d = boite(x, z, -11, 1, 11, 27, .5); d = Math.min(d, boite(x, z, -42 + w, 2.2, -8, 35.5 + w, 7), boite(x, z, 8, 1, 130, 40, 1), boite(x, z, 13, -12, 30, 4, 3), Math.hypot(x - 38.5, z + 10.5) - 9); if (x < -16 && z < 9) d = Math.min(d, boite(x, z, -56 + w, -42 + w, -23, -10.5, 9), boite(x, z, -42, -17, -35, 8, 2.5)); if (x > 60) d = Math.min(d, -1); if (z < 1.5) d = Math.min(d, douce(x, z) - 6.1); return -d; };
export const PLACE = [0, 20.6, 2.75]; // la place du village : x, z, rayon
// ---------- pontons et pont : début, direction, longueur, demi-largeur, hauteur ----------
const plat = y => (s, h) => h + (y - h) * lisse(-.1, .5, s), DP = 5.7;
export const PLANCHES = [
  { id: 'jetee', x: 29.7, z: 11.6, ax: 1, az: 0, l: 10.3, w: .95, y: plat(.46) },
  { id: 'mare', x: -18.5, z: 11.6, ax: -1, az: 0, l: 5.3, w: .74, y: plat(.4) },
  { id: 'lagon', x: 18.1, z: 32.4, ax: 1, az: 0, l: 4.4, w: .74, y: plat(.4) },
  { id: 'pont', x: 30.7 - DP * .923, z: -11.4 - DP * .385, ax: .923, az: .385, l: DP * 2, w: 1.12, y: s => .3 + 1.62 * (.5 - .5 * Math.cos(clamp(s / DP / 2, 0, 1) * Math.PI * 2)) }];
// hauteur du tablier là où on se tient, ou null ; m : marge au bord
export const planche = (x, z, m = 0) => { for (const p of PLANCHES) { const X = x - p.x, Z = z - p.z, s = X * p.ax + Z * p.az, u = Z * p.ax - X * p.az; if (Math.abs(u) < p.w - m && s > -.1 && s < p.l - (p.id === 'pont' ? -.1 : m)) return p; } return null; };
export const hautP = (p, x, z) => p.y((x - p.x) * p.ax + (z - p.z) * p.az, haut(x, z));
export const CH = [[0, 20, .4, 9], [0, 20.6, -4.6, 18.9], [0, 20.6, 4.7, 18.8], [-1, 21.4, -6.6, 23.9], [1, 21.4, 6.8, 23.6], [-.3, 21.6, -.3, 25.1], [.4, 9, -.1, 5.6], [-.1, 5.6, 0, 1.9], [-.1, 5.5, -2.5, 5.6],
  // vers la forêt, autour de la mare, jusqu'à l'arbre creux
  [.25, 12.6, -5.5, 11.6], [-5.5, 11.6, -12.5, 12.6], [-12.5, 12.6, -18.6, 11.7], [-17.6, 12.2, -18.6, 17.4], [-18.6, 17.4, -24, 20.4], [-24, 20.4, -31, 20.6], [-31, 20.6, -37, 17], [-37, 17, -37.8, 10.5], [-27.6, 20.8, -27.4, 26.6], [-27.4, 26.6, -30.4, 30.2],
  // le col enneigé, jusqu'au lac gelé et à l'igloo ; au bout, la rive du grand lac
  [-37.8, 10.5, -38.8, 4], [-38.8, 4, -37.6, -4], [-37.6, -4, -38.8, -10.8], [-38.8, -10.8, -31, -12.8], [-31, -12.8, -25.8, -17.2], [-25.8, -17.2, -23.6, -23.6], [-38.8, -10.8, -46.8, -13], [-46.8, -13, -52.4, -19.6], [-52.4, -19.6, -53, -29.6],
  // vers la mer : la jetée, le lagon, le pont et le phare
  [.3, 12, 6.5, 11.3], [6.5, 11.3, 13, 12.4], [13, 12.4, 20, 10.6], [20, 10.6, 30.4, 11.6], [20, 10.6, 19.6, 19], [19.6, 19, 16.4, 27], [16.4, 27, 17.6, 32], [20, 10.6, 20.6, 2], [20.6, 2, 21.4, -8], [21.4, -8, 25.6, -13.5], [36, -9.2, 40.4, -8.6], [13.4, 12.4, 14.2, 9.4]];
const BO = CH.map(([a, b, c, e]) => [Math.min(a, c) - 2.3, Math.max(a, c) + 2.3, Math.min(b, e) - 2.3, Math.max(b, e) + 2.3]);
export const chemin = (x, z) => { let d = 2.9; for (let i = 0; i < CH.length; i++) { const b = BO[i]; if (x < b[0] || x > b[1] || z < b[2] || z > b[3]) continue; const c = CH[i]; d = Math.min(d, seg(x, z, c[0], c[1], c[2], c[3])); } d = Math.min(d, Math.hypot(x - PLACE[0], z - PLACE[1]) - PLACE[2] + .62); return d - .62 - .1 * Math.sin(x * 2.1 + z * 1.3); };
// largeur du sable (ou de la glace), et pénombre du sous-bois ; en négatif : la neige
export const sableux = (x, z) => 1.25 + 2.3 * neige(x, z) + 3.3 * lisse(17, 24, x) * lisse(-1, 5, z), bois = (x, z) => lisse(-11, -17, x) * lisse(-1, 5, z) - neige(x, z);
export const CASCADE = [-28.2, 5.1]; // d'où tombe l'eau de la mare
export function haut(x, z) {
  const d = lac(x, z); if (d < 0) return .1 * Math.max(d, -1) - 1.3 * lisse(-.3, -4.5, d);
  const c = lisse(.2, -.25, chemin(x, z)), la = sableux(x, z), bord = la + .16 * Math.sin(x * 1.3 + z * .9); let h = .1 * lisse(0, 1, d) + .2 * lisse(bord - .2, bord + .24, d) * (1 - c * .55);
  const ne = neige(x, z); if (ne > 0) h += ne * (.1 * lisse(-.12, .06, d) + .16 * lisse(bord - .25, bord + .5, d)); else if (la > 1.3) h += .12 * lisse(.4, la, d) * (la - 1.25) / 3.3;
  const mo = ne > 0 || x < -18 && z < -4 ? monde(x, z) : -1; h += lisse(5, 15, d) * lisse(3, -7, z) * (1 - .82 * lisse(-1.5, 2.5, mo)) * (2.3 + .8 * Math.sin(x * .33 + 1) + .5 * Math.sin(x * .7 + z * .3)); h += .1 * lisse(2, 5, d) * Math.sin(x * .55 + 1) * Math.sin(z * .5);
  // les bords du monde montent en collines ; une butte porte la cascade
  if (z > -6) { const m = monde(x, z); if (m < 0) h += lisse(.8, 12, -m) * lisse(-6, 3, z) * lisse(1.5, 7, d) * (2 + .6 * Math.sin(x * .4) + .5 * Math.sin(z * .37)); }
  if (ne > 0 && mo < 0) h += ne * lisse(.6, 10, -mo) * (3.4 + 1.5 * Math.sin(x * .31 + 2) + 1.2 * Math.sin(z * .27 + x * .12));
  if (x < -18 && z < 9 && z > -8) { const q = Math.hypot((x - CASCADE[0]) / 1.5, z - CASCADE[1] + 2.6); h += 2.5 * lisse(4.2, 2, q) * lisse(.1, .9, d); }
  return h;
}
export const ZONE = [-60, -57, 114]; // zone où les ombres sont préparées : x0, z0, taille
// distances au bord de l'eau et au chemin, largeur du sable, sous-bois, rangés dans une petite image : une seule lecture par point
export function distances() { const N = 512, D = new Uint16Array(N * N * 4), h = THREE.DataUtils.toHalfFloat; for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = ZONE[0] + (i + .5) / N * ZONE[2], z = ZONE[1] + (j + .5) / N * ZONE[2]; D[k++] = h(lac(x, z)); D[k++] = h(chemin(x, z)); D[k++] = h(sableux(x, z)); D[k++] = h(bois(x, z)); } const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
export const glsl = `uniform sampler2D uD;vec2 zuv(vec2 p){return (p-vec2(${ZONE[0].toFixed(2)},${ZONE[1].toFixed(2)}))/${ZONE[2].toFixed(2)};}float iles(vec2 q,float d){if(q.x>53.5){${ILES.slice(1).map(([a, b, r]) => `{vec2 o=q-vec2(${a.toFixed(1)},${b.toFixed(1)});float t=atan(o.y,o.x);d=max(d,${r.toFixed(2)}+.35*sin(2.*t+${a.toFixed(1)})+.25*sin(3.*t)-length(o));}`).join('')}}return d;}`;
// des pas serrés là où l'œil va, plus larges au loin : [jusqu'où, pas]
const pas = (a, L) => { const o = [a]; for (const [b, p] of L) { const n = Math.max(1, Math.round((b - a) / p)); for (let i = 1; i <= n; i++) o.push(a + (b - a) * i / n); a = b; } return o; };
export function maille(plein) {
  const X = pas(-230, [[-94, 26], [-70, 4], [-57, 1], [-12, .38], [12, .21], [52, .38], [84, 1.1]]), Z = pas(-180, [[-92, 22], [-62, 3], [-46, 1], [-18, .42], [-4, .34], [28, .25], [42, .38], [56, 1], [84, 4], [170, 28]]), nx = X.length - 1, nz = Z.length - 1, W = nx + 1;
  const P = new Float32Array(W * (nz + 1) * 3), N = new Float32Array(P.length), B = new Float32Array(W * (nz + 1)), I = [], v = new THREE.Vector3(); for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) { P[k * 3] = X[i]; P[k * 3 + 1] = haut(X[i], Z[j]); P[k * 3 + 2] = Z[j]; B[k] = lac(X[i], Z[j]); }
  for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) { const a = i ? k - 1 : k, b = i < nx ? k + 1 : k, c = j ? k - W : k, e = j < nz ? k + W : k; v.set((P[a * 3 + 1] - P[b * 3 + 1]) / (P[b * 3] - P[a * 3]), 1, (P[c * 3 + 1] - P[e * 3 + 1]) / (P[e * 3 + 2] - P[c * 3 + 2])).normalize(); N.set([v.x, v.y, v.z], k * 3); if (i < nx && j < nz && (plein || Math.max(B[k], B[k + 1], B[k + W], B[k + W + 1]) > -5.2)) I.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(I); return g;
}
