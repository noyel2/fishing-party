// Le terrain : une île entière. Au centre le lac et son village ; à l'ouest la forêt, au nord-ouest le lac gelé, au nord la montagne et, derrière sa gorge, le canyon ;
// à l'est la rivière, le phare, la plage et le lagon ; au sud les champs et la longue côte ; au sud-ouest le marais du manoir.
import { THREE, lisse, clamp } from './formes.js';
import { GX, SOUS, eauG, paroi, cheminG, hautG } from './souterrain.js';
import { CITE, KX, solC, hautC, HAUTE } from './abysses.js';
import { PLA, KP, eauP, mondeP, hautP as hautPL, cheminP, sableP, PLANCHES_P } from './planete.js';
import { MANO, KM, eauM, mondeM, hautM, allee, PLANCHES_M } from './noye.js';
import { VOLC, KV, eauV, mondeV, hautV, cheminV, sableV, PLANCHES_V } from './braise.js';
import { CIEL, KN, eauN, mondeN, hautN, cheminN, PLANCHES_N } from './nuees.js';
import { cheminL, LARGE, EST, ZL, eauL, hautL, sableL, mondeL } from './large.js';
const h2_ = (a, b) => Math.sqrt(a * a + b * b); // appelé des millions de fois : bien plus vif que Math.hypot
export const LAC = [.4, -7], PONT = { x: 0, w: .82, z0: 2.6, z1: -3.1, y: .4 };
const mini = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
// la petite anse du ponton s'ouvre sur un grand lac, pour lancer loin
const anse = (x, z) => { const X = (x - LAC[0]) / 1.55, Z = z - LAC[1], a = Math.atan2(Z, X); return h2_(X, Z) - (8 + .55 * Math.sin(2 * a + .6) + .4 * Math.sin(3 * a + 2) + .18 * Math.sin(5 * a)); };
const large = (x, z) => { const X = (x - 4.6) / 1.31, Z = z + 28.4, a = Math.atan2(Z, X); return h2_(X, Z) - (20 + 1.1 * Math.sin(2 * a + 2.2) + .8 * Math.sin(3 * a + .7) + .45 * Math.sin(5 * a + 1)); };
// les baies et les recoins : aucun lac n'est rond
const baie = (x, z, d, L) => { for (const [a, b, r, k] of L) d = mini(d, h2_((x - a) / k, z - b) - r - .3 * Math.sin(x * .55 + z * .4), 3.4); return d; };
// la mare du bois
export const MARE = [-30.5, 13.6]; const mare = (x, z) => { const X = (x - MARE[0]) / 1.36, Z = z - MARE[1], a = Math.atan2(Z, X); return h2_(X, Z) - (7.6 + .55 * Math.sin(2 * a + 1.1) + .4 * Math.sin(3 * a + .4)); };
// le lac Glagla : un cœur d'eau libre, une couronne de glace où l'on marche, puis la neige
export const GLACE = [-37.9, -27.4]; const glagla = (x, z) => { const X = (x - GLACE[0]) / 1.16, Z = z - GLACE[1], a = Math.atan2(Z, X); return h2_(X, Z) - (9.6 + .5 * Math.sin(2 * a + .5) + .45 * Math.sin(3 * a + 2.4) + .2 * Math.sin(7 * a)); };
// la Zigzague : du lac à la mer
const RIV = [[21, -27], [30.5, -23], [32, -14.5], [29.5, -8.5], [33, -2.5], [42, 1]], seg = (x, z, a, b, c, e) => { const u = c - a, w = e - b, t = clamp(((x - a) * u + (z - b) * w) / (u * u + w * w), 0, 1); return h2_(x - a - u * t, z - b - w * t); };
const riviere = (x, z) => { let d = 99; for (let i = 1; i < RIV.length; i++) { const a = RIV[i - 1], b = RIV[i]; d = mini(d, seg(x, z, a[0], a[1], b[0], b[1]), 1.2); } return d - 2.75 - .3 * Math.sin(x * .9 + z * .7); };
// la côte : une longue plage, un cap au nord pour le phare, un lagon rond au sud
const cote = z => { z = clamp(z, -46, 41); return 31 + 1.2 * Math.sin(z * .27 + 1) + .5 * Math.sin(z * .61) + 17 * lisse(0, -12, z); };
export const LAGON = [27.6, 33.6]; const mer = (x, z) => { const s = (cote(z + .5) - cote(z - .5)); let d = (cote(z) - x) / Math.sqrt(1 + s * s);
  // les trois autres côtés de l'île, aux coins bien ronds
  if (z > 20) d = mini(d, 78 + 1.6 * Math.sin(x * .17 + 1) + .7 * Math.sin(x * .39) - z, 36); if (z < -40) d = mini(d, z + 101 + 1.8 * Math.sin(x * .15) + .8 * Math.sin(x * .37 + 2), 36); if (x < -40) d = mini(d, x + 93 + 1.7 * Math.sin(z * .14) + .8 * Math.sin(z * .33 + 1), 36);
  if (Math.abs(x - LAGON[0]) + Math.abs(z - LAGON[1]) > 40) return d; const X = (x - LAGON[0]) / 1.1, Z = z - LAGON[1], a = Math.atan2(Z, X); return mini(d, h2_(X, Z) - (8 + .4 * Math.sin(3 * a + 1)), 4); };
// l'îlot au trésor, et les autres au large
export const ILES = [[46.5, 14.5, 3.5], [72, -4, 2.6], [80, 30, 3], [62, 57, 3.6], [69, -43, 3.2], [84, -72, 2.6]];
// ---------- les eaux des terres neuves ----------
const rondeau = (x, z, [cx, cz, r, k, f]) => { const X = (x - cx) / k, Z = z - cz, a = Math.atan2(Z, X); return h2_(X, Z) - r * (1 + .075 * Math.sin(2 * a + f) + .06 * Math.sin(3 * a + f * 2.3) + .02 * Math.sin(5 * a)); };
export const ETANG = [6.6, 50.2, 8.2, 1.28, 1], FEE = [-66.4, 12, 7.3, 1.28, 2.2], SERAC = [-72, -34, 7, 1.2, .4], MARAIS = [-60.8, 60.4, 12.2, 1.2, 3], MARMITE = [26.6, -78.4, 7.9, 1.22, 1.7], MANOIR = [-60.5, 59, 4.7];
const B_ET = [[13.6, 57.6, 4.4, 1.05]], B_SE = [[-73, -46, 6.4, 1.1], [-70, -57, 6, 1.35]], B_FE = [[-76.4, 22.6, 6.6, 1.05]], B_MA = [[-70, 68.4, 5.6, 1.15], [-53.4, 67, 4.6, 1.15]];
const fil = (R, x, z) => { let d = 99; for (let i = 1; i < R.length; i++) { const a = R[i - 1], b = R[i]; d = mini(d, seg(x, z, a[0], a[1], b[0], b[1]), 1.2); } return d; };
// le ruisseau des champs, et la gorge qui protège le canyon
const RUIS = [[6, 55], [9.5, 62], [7.4, 69], [8.6, 84]], RIO = [[4, -62], [10, -57.4], [21, -57], [31, -56], [40, -57.6], [56, -55]]; export const PORTE_C = [27.5, -56.4]; // le pont cassé
export const gorge = (x, z) => fil(RIO, x, z) - 2.35 - .25 * Math.sin(x * .8 + z * .5);
export const MESAS = [[15.5, -63.4, 2.4, 2.3], [38.5, -63.6, 2.8, 2.5], [8, -73, 4, 6.5], [10, -88, 5, 9], [27.5, -95, 5.4, 8], [41.5, -90, 4.4, 7], [46, -74, 3.8, 5.5], [18, -97, 4.6, 10], [36, -99, 5, 9.5], [47.5, -83, 3, 7.4], [3.5, -80, 4.5, 8.5]];
export const MONT = [-14, -82, 27];
const douce = (x, z) => { const a = anse(x, z), b = large(x, z), h = Math.max(5 - Math.abs(a - b), 0) / 5; let d = Math.min(a, b) - h * h * 1.25; if (x < -2 && z > -22) d = mini(d, h2_((x + 16) / 1.3, z + 8) - 6.5 - .4 * Math.sin(x * .6 + z * .35), 5); if (x > 12 && z < 14) d = mini(d, riviere(x, z), 3); return d; };
export const lac = (x, z) => { if (PLA(x)) return eauP(x - KP, z); if (MANO(x)) return eauM(x - KM, z); if (VOLC(x)) return eauV(x - KV, z); if (CIEL(x)) return eauN(x - KN, z); if (CITE(x)) return HAUTE(x) ? -12 : 5; if (SOUS(x)) return eauG(x - GX, z); if (LARGE(x)) return eauL(x, z); let d = douce(x, z); if (x < -8) d = Math.min(d, mare(x, z), baie(x, z, glagla(x, z), [[-29.9, -38.5, 5.2, 1.15]]));
  if (z > 26 && x > -22) d = Math.min(d, z > 42 ? mini(baie(x, z, rondeau(x, z, ETANG), B_ET), fil(RUIS, x, z) - 1.35, 2) : rondeau(x, z, ETANG)); if (x < -42) d = Math.min(d, z < -6 ? baie(x, z, rondeau(x, z, SERAC), B_SE) : z < 38 ? baie(x, z, rondeau(x, z, FEE), B_FE) : 99); if (x < -28 && z > 32) d = Math.min(d, Math.max(baie(x, z, rondeau(x, z, MARAIS), B_MA), MANOIR[2] - h2_((x - MANOIR[0]) / 1.15, z - MANOIR[1]))); if (z < -36 && x > -14) d = Math.min(d, gorge(x, z), rondeau(x, z, MARMITE));
  if (x > 8 || z > 30 || x < -55 || z < -60) { d = mini(d, mer(x, z), 3); if (x > 35) for (const [a, b, r] of ILES) { const q = Math.atan2(z - b, x - a); d = Math.max(d, r + .35 * Math.sin(2 * q + a) + .25 * Math.sin(3 * q) - h2_(x - a, z - b)); } } return d; };
// ce qu'on peut parcourir à pied ou en voiture : positif dedans, négatif dans les bois du bord
const boite = (x, z, x0, z0, x1, z1, r) => { const a = Math.max(x0 + r - x, x - x1 + r), b = Math.max(z0 + r - z, z - z1 + r); return h2_(Math.max(a, 0), Math.max(b, 0)) + Math.min(0, Math.max(a, b)) - r; };
export const neige = (x, z) => x > 12 || z > 0 || SOUS(x) || x < -450 ? 0 : x > -18 && z > -60 ? 0 : Math.max(z < -58 ? lisse(13, 8.5, h2_(x - MONT[0], z - MONT[1]) + Math.sin(x * .9) + Math.sin(z * .8 + 1)) : 0, x > -18 ? 0 : lisse(2.4, -2.4, boite(x, z, -300, -300, -23.4 + .9 * Math.sin(z * .5), -4.6 + .8 * Math.sin(x * .6), 11)));
export const monde = (x, z) => { if (PLA(x)) return mondeP(x - KP, z); if (MANO(x)) return mondeM(x - KM, z); if (VOLC(x)) return mondeV(x - KV, z); if (CIEL(x)) return mondeN(x - KN, z); if (CITE(x)) return HAUTE(x) ? 5 : -.32 - solC(x - KX, z); if (SOUS(x)) return paroi(x - GX, z) - .8; if (LARGE(x)) return mondeL(x, z); const w = .7 * Math.sin(x * .5 + 1) + .6 * Math.sin(z * .43); let d = boite(x, z, -11, 1, 11, 27, .5); d = Math.min(d, boite(x, z, -42 + w, 2.2, -8, 35.5 + w, 7), boite(x, z, 8, 1, 130, 40, 1), boite(x, z, 13, -12, 30, 4, 3), h2_(x - 38.5, z + 10.5) - 9, z < -36 ? boite(x, z, 6, -53.2 + w * .4, 42, -43.5, 3) : 9); if (x < -16 && z < 9) d = Math.min(d, boite(x, z, -56 + w, -42 + w, -23, -10.5, 9), boite(x, z, -42, -17, -35, 8, 2.5));
  if (z > 24) d = Math.min(d, boite(x, z, -14 + w, 26, 34, 92, 3), boite(x, z, -46, 47, 34, 92, 4)); if (x < 0 && z > 28) d = Math.min(d, boite(x, z, -47, 34 + w, -5, 51 + w, 5), boite(x, z, -74 + w, 29, -57 + w, 50, 4), boite(x, z, -81 + w, 43.5 + w, -38, 77, 7)); if (x < -36 && z > -6) d = Math.min(d, boite(x, z, -87 + w, -1.5 + w, -38, 38 + w, 7));
  if (x < -10 && z < -12) d = Math.min(d, boite(x, z, -87 + w, -68 + w, -54, -16, 9), boite(x, z, -60, -49 + w, -50, -16, 5), boite(x, z, -60, -57.5 + w, -28, -38, 5), boite(x, z, -42, -57 + w, -13, -45, 3)); if (x > 4 && z < -10) { d = Math.min(d, boite(x, z, 34.5, -53.8, 49, -14, 4)); let c = boite(x, z, 7.5, -95 + w, 48, -58, 6); if (c < 6) for (const [a, b, r] of MESAS) c = Math.max(c, r + .9 - h2_(x - a, z - b)); d = Math.min(d, c); }
  if (x > 60) d = Math.min(d, -1); if (z < 1.5) d = Math.min(d, douce(x, z) - 6.1); return -d; };
export const PLACE = [0, 20.6, 2.75]; // la place du village : x, z, rayon
// ---------- pontons et pont : début, direction, longueur, demi-largeur, hauteur ----------
const plat = y => (s, h) => h + (y - h) * lisse(-.1, .5, s), DP = 5.7;
export const PLANCHES = [...PLANCHES_N, ...PLANCHES_V, ...PLANCHES_M, ...PLANCHES_P,
  { id: 'jetee', x: 29.7, z: 11.6, ax: 1, az: 0, l: 10.3, w: .95, y: plat(.46) },
  { id: 'mare', x: -18.5, z: 11.6, ax: -1, az: 0, l: 5.3, w: .74, y: plat(.4) },
  { id: 'lagon', x: 18.1, z: 32.4, ax: 1, az: 0, l: 4.4, w: .74, y: plat(.4) },
  { id: 'etang', x: -4.4, z: 50.4, ax: 1, az: 0, l: 5.2, w: .74, y: plat(.4) },
  { id: 'cote', x: -15, z: 73.6, ax: 0, az: 1, l: 10.4, w: .95, y: plat(.46) },
  { id: 'pirate', x: 158.4, z: 36.6, ax: -1, az: 0, l: 5.4, w: .8, y: plat(.42) },
  { id: 'marais', x: -44.4, z: 58.6, ax: -1, az: 0, l: 5.4, w: .74, y: plat(.4) },
  { id: 'mineurs', x: GX + .1, z: 13.9, ax: 0, az: -1, l: 8, w: .95, y: plat(.44) },
  { id: 'cristaux', x: GX - 25.4, z: 14.4, ax: 0, az: -1, l: 5, w: .74, y: plat(.4) },
  { id: 'passe', pont: 1, x: GX + 24.6, z: -17, ax: 1, az: 0, l: 6.4, w: 1.05, y: s => .28 + .5 * (.5 - .5 * Math.cos(clamp(s / 6.4, 0, 1) * Math.PI * 2)) },
  { id: 'gue', pont: 1, x: 4.4, z: 68.4, ax: 1, az: 0, l: 6.6, w: 1.12, y: s => .28 + .85 * (.5 - .5 * Math.cos(clamp(s / 6.6, 0, 1) * Math.PI * 2)) },
  { id: 'pont', pont: 1, x: 30.7 - DP * .923, z: -11.4 - DP * .385, ax: .923, az: .385, l: DP * 2, w: 1.12, y: s => .3 + 1.62 * (.5 - .5 * Math.cos(clamp(s / DP / 2, 0, 1) * Math.PI * 2)) }];
// hauteur du tablier là où on se tient, ou null ; m : marge au bord
export const planche = (x, z, m = 0) => { for (const p of PLANCHES) { const X = x - p.x, Z = z - p.z, s = X * p.ax + Z * p.az, u = Z * p.ax - X * p.az; if (Math.abs(u) < p.w - m && s > -.1 && s < p.l - (p.pont ? -.1 : m)) return p; } return null; };
export const hautP = (p, x, z) => p.y((x - p.x) * p.ax + (z - p.z) * p.az, haut(x, z));
export const CH = [[0, 20, .4, 9], [0, 20.6, -4.6, 18.9], [0, 20.6, 4.7, 18.8], [-1, 21.4, -6.6, 23.9], [1, 21.4, 6.8, 23.6], [-.3, 21.6, -.3, 25.1], [.4, 9, -.1, 5.6], [-.1, 5.6, 0, 1.9], [-.1, 5.5, -2.5, 5.6],
  // vers la forêt, autour de la mare, jusqu'à l'arbre creux
  [.25, 12.6, -5.5, 11.6], [-5.5, 11.6, -12.5, 12.6], [-12.5, 12.6, -18.6, 11.7], [-17.6, 12.2, -18.6, 17.4], [-18.6, 17.4, -20.6, 20.2], [-20.6, 20.2, -26.4, 23.4], [-26.4, 23.4, -32, 24.2], [-32, 24.2, -39, 22.4], [-39, 22.4, -43.6, 17], [-43.6, 17, -42.6, 9.6], [-26.6, 23.4, -27.4, 26.6], [-27.4, 26.6, -30.4, 30.2],
  // le col enneigé, jusqu'au lac gelé et à l'igloo ; au bout, la rive du grand lac
  [-42.4, 9.6, -38.8, 4], [-38.8, 4, -37.6, -4], [-37.6, -4, -38.8, -10.8], [-38.8, -10.8, -31, -12.8], [-31, -12.8, -25.6, -17.2], [-25.6, -17.2, -24.6, -23.6], [-38.8, -10.8, -46.8, -13], [-46.8, -13, -52.4, -19.6], [-52.4, -19.6, -53, -29.6],
  // vers la mer : la jetée, le lagon, le pont et le phare
  [.3, 12, 6.5, 11.3], [6.5, 11.3, 13, 12.4], [13, 12.4, 20, 10.6], [20, 10.6, 30.4, 11.6], [20, 10.6, 19.6, 19], [19.6, 19, 16.4, 27], [16.4, 27, 17.6, 32], [20, 10.6, 20.6, 2], [20.6, 2, 21.4, -8], [21.4, -8, 25.6, -13.5], [36, -9.2, 40.4, -8.6], [13.4, 12.4, 14.2, 9.4],
  // les champs : de la place à l'étang, puis la côte
  [-.4, 25.1, -.6, 31], [-.6, 31, 1.4, 37.6], [1.4, 37.6, -6.8, 43.4], [-6.8, 43.4, -7.8, 52], [-5, 50.4, -7.8, 50.4], [-7.8, 52, -4.6, 60.5], [-4.6, 60.5, -1.5, 67.6], [-1.5, 67.6, 4.6, 68.4], [10.8, 68.4, 17, 66.6], [17, 66.6, 20.4, 57], [20.4, 57, 20, 47], [20, 47, 16.4, 40], [16.4, 40, 17, 33], [1.4, 37.6, 10, 38.6], [10, 38.6, 16.4, 38],
  // la côte du sud, sa jetée, et le marais du manoir
  [-1.5, 67.6, -14.6, 67.6], [-14.6, 67.6, -15, 74], [-14.6, 67.6, -28, 65], [-28, 65, -38, 60], [-38, 60, -44.6, 58.6], [-44.6, 58.6, -45, 50.6], [-45, 50.6, -56, 45.4], [-56, 45.4, -68, 45.6], [-68, 45.6, -78, 53], [-78, 53, -78.4, 64], [-6.8, 43.4, -18, 41.4], [-18, 41.4, -30, 43.6], [-30, 43.6, -45, 50.6], [-20, 19.4, -19.2, 25], [-19.2, 25, -20.6, 28], [-20.6, 28, -18, 41.4],
  // le bois profond : la mare aux fées, puis le rond de sorcière
  [-42.4, 9.6, -47, 8.6], [-47, 8.6, -54, 12.4], [-54, 12.4, -58.6, 21.6], [-58.6, 21.6, -65.6, 24.6], [-73, 2.2, -80, 6], [-73, 2.2, -59.6, 2], [-59.6, 2, -54, 12.4], [-65.6, 24.6, -66, 30], [-66, 30, -64, 38], [-64, 38, -62, 46],
  // les séracs, et le pied de la montagne
  [-52.4, -19.6, -60, -24], [-60, -24, -62, -34], [-62, -34, -64.4, -42.6], [-64.4, -42.6, -57, -48], [-57, -48, -57.4, -57], [-57.4, -57, -61, -65.6], [-57, -48, -47, -51], [-47, -51, -36.4, -52], [-36.4, -52, -22, -50.6], [-22, -50.6, -4, -50.8], [-4, -50.8, 13, -50.6], [13, -50.6, 27.4, -50.6], [27.4, -50.6, 27.5, -53.2], [27.4, -50.6, 39, -45], [39, -45, 41.6, -33], [41.6, -33, 39.4, -21], [39.4, -21, 40.4, -8.6],
  // de l'autre côté de la gorge
  [27.5, -59.4, 27.2, -67.6], [27.2, -67.6, 16.6, -70.6], [16.6, -70.6, 13.8, -80], [13.8, -80, 20, -88.6], [20, -88.6, 33, -87.6], [33, -87.6, 38.6, -78], [38.6, -78, 34.6, -69.4], [34.6, -69.4, 27.2, -67.6]];
const BO = CH.map(([a, b, c, e]) => [Math.min(a, c) - 2.3, Math.max(a, c) + 2.3, Math.min(b, e) - 2.3, Math.max(b, e) + 2.3]);
const CASE = new Map(), CA = 8; BO.forEach((b, n) => { for (let i = Math.floor(b[0] / CA); i <= Math.floor(b[1] / CA); i++) for (let j = Math.floor(b[2] / CA); j <= Math.floor(b[3] / CA); j++) { const k = i * 1000 + j; CASE.has(k) ? CASE.get(k).push(n) : CASE.set(k, [n]); } });
export const chemin = (x, z) => { if (PLA(x)) return cheminP(x - KP, z); if (MANO(x)) return allee(x - KM, z); if (VOLC(x)) return cheminV(x - KV, z); if (CIEL(x)) return cheminN(x - KN, z); if (CITE(x)) return 3; if (SOUS(x)) return cheminG(x - GX, z); if (LARGE(x)) return cheminL(x, z); let d = 2.9; for (const i of CASE.get(Math.floor(x / CA) * 1000 + Math.floor(z / CA)) || []) { const b = BO[i]; if (x < b[0] || x > b[1] || z < b[2] || z > b[3]) continue; const c = CH[i]; d = Math.min(d, seg(x, z, c[0], c[1], c[2], c[3])); } d = Math.min(d, h2_(x - PLACE[0], z - PLACE[1]) - PLACE[2] + .62); return d - .62 - .1 * Math.sin(x * 2.1 + z * 1.3); };
// largeur du sable (ou de la glace), et pénombre du sous-bois ; en négatif : la neige
export const sableux = (x, z) => PLA(x) ? sableP(x - KP, z) : MANO(x) ? .8 : VOLC(x) ? sableV(x - KV, z) : CIEL(x) ? .85 : CITE(x) ? 0 : SOUS(x) ? 1.25 : LARGE(x) ? sableL(x, z) : 1.25 + 2.3 * neige(x, z) + 3.3 * Math.max(lisse(17, 24, x) * lisse(-1, 5, z) * lisse(0, 9, h2_(x - 12, z - 50) - 8), lisse(63, 70, z) * lisse(-42, -34, x)), bois = (x, z) => lisse(-11, -17, x) * lisse(-1, 5, z) * lisse(52, 40, z + Math.max(0, x + 30) * .7) - neige(x, z);
// la couleur du pays : canyon, marais, mer, roche
export const pays = (x, z) => [z > -50 ? 0 : lisse(-3, 3, x - 5.5 + .8 * Math.sin(z * .3)) * lisse(-1, 1, -57 - z) * lisse(-2, 4, h2_(x - MONT[0], z - MONT[1]) - 23), z < 36 || x > -28 ? 0 : lisse(4, -4, boite(x, z, -86, 41, -40, 84, 12) + 1.2 * Math.sin(x * .3) + Math.sin(z * .4)), x < 24 && z < 50 && x > -70 && z > -80 ? 0 : lisse(4, -2, mer(x, z)), z < -50 && x > -46 && x < 60 ? 1 : 0];
export const CASCADE = [-28.2, 5.1]; // d'où tombe l'eau de la mare
export function haut(x, z) {
  if (PLA(x)) return hautPL(x - KP, z); if (MANO(x)) return hautM(x - KM, z); if (VOLC(x)) return hautV(x - KV, z);
  if (CIEL(x)) return hautN(x - KN, z);
  if (CITE(x)) return HAUTE(x) ? 0 : hautC(x - KX, z);
  if (SOUS(x)) return hautG(x - GX, z); if (LARGE(x)) return hautL(x, z);
  const d = lac(x, z); if (d < 0) return .1 * Math.max(d, -1) - 1.3 * lisse(-.3, -4.5, d);
  const c = lisse(.2, -.25, chemin(x, z)), la = sableux(x, z), bord = la + .16 * Math.sin(x * 1.3 + z * .9); let h = .1 * lisse(0, 1, d) + .2 * lisse(bord - .2, bord + .24, d) * (1 - c * .55);
  const ne = neige(x, z); if (ne > 0) h += ne * (.1 * lisse(0, .8, d) + .16 * lisse(bord - .25, bord + .5, d)); else if (la > 1.3) h += .12 * lisse(.4, la, d) * (la - 1.25) / 3.3;
  const mo = ne > 0 || x < -18 && z < -4 || z < -44 || x > 32 && z < -12 ? monde(x, z) : -1; h += lisse(5, 15, d) * lisse(3, -7, z) * (1 - .82 * lisse(-1.5, 2.5, mo)) * (2.3 + .8 * Math.sin(x * .33 + 1) + .5 * Math.sin(x * .7 + z * .3)); h += .1 * lisse(2, 5, d) * Math.sin(x * .55 + 1) * Math.sin(z * .5);
  // les bords du monde montent en collines ; une butte porte la cascade
  if (z > -6) { const m = monde(x, z); if (m < 0) h += lisse(.8, 12, -m) * lisse(-6, 3, z) * lisse(1.5, 7, d) * (2 + .6 * Math.sin(x * .4) + .5 * Math.sin(z * .37)); }
  if (ne > 0 && mo < 0) h += ne * lisse(.6, 10, -mo) * (3.4 + 1.5 * Math.sin(x * .31 + 2) + 1.2 * Math.sin(z * .27 + x * .12));
  if (z < -40 && z > -53 && x < -32 && x > -47) h += 3.1 * lisse(4, 2.2, h2_((x + 39.6) / 1.5, z + 46)); // la butte de la cascade gelée
  if (z < -48 && x < 24) { const X = x - MONT[0], Z = z - MONT[1], q = h2_(X, Z), a = Math.atan2(Z, X); if (q < 34) h += 27 * Math.pow(lisse(MONT[2] + 2.4 * Math.sin(a * 3 + 1) + 1.5 * Math.sin(a * 7), 0, q), 1.35) * lisse(.6, 9, d) * (1 + .07 * Math.sin(x * .9 + z * .4) + .06 * Math.sin(z * 1.1 - x * .5)); }
  if (z < -58 && x > -4) for (const [a, b, r, k] of MESAS) { const q = h2_(x - a, z - b); if (q < r + 2.4) { const t = Math.atan2(z - b, x - a), w = r + .32 * Math.sin(t * 3 + a) + .2 * Math.sin(t * 7 + b); h = Math.max(h, h + k * (.62 * lisse(w + 1.1, w + .3, q) + .38 * lisse(w - .7, w - 1.4, q)) * lisse(.3, 1.6, d)); } }
  if (x < -18 && z < 9 && z > -8) { const q = h2_((x - CASCADE[0]) / 1.5, z - CASCADE[1] + 2.6); h += 2.5 * lisse(4.2, 2, q) * lisse(.1, .9, d); }
  return h;
}
export const ZONE = [-102, -108, 200]; // zone où les ombres sont préparées : x0, z0, taille
// distances au bord de l'eau et au chemin, largeur du sable, sous-bois, rangés dans une petite image : une seule lecture par point
// loin des bords, une valeur sur quatre suffit : le reste se déduit
export function distances() {
  const N = 640, F = 4, M = N / F + 1, D = new Uint16Array(N * N * 4), h = THREE.DataUtils.toHalfFloat, G = new Float32Array(M * M * 4), au = (i, j) => [ZONE[0] + (i + .5) / N * ZONE[2], ZONE[1] + (j + .5) / N * ZONE[2]], f = [lac, chemin, sableux, bois];
  for (let j = 0, k = 0; j < M; j++) for (let i = 0; i < M; i++) { const [x, z] = au(i * F, j * F); for (const q of f) G[k++] = q(x, z); }
  for (let J = 0; J < M - 1; J++) for (let I = 0; I < M - 1; I++) { const c = [J * M + I, J * M + I + 1, (J + 1) * M + I, (J + 1) * M + I + 1].map(k => k * 4), m = q => Math.min(...c.map(k => G[k + q])), eau = Math.max(...c.map(k => G[k])) < -6, sec = m(0) > 6.5; const lent = [!eau && !sec, m(1) < 2.2 && !eau, !eau && !sec, 0];
    for (let j = 0; j < F; j++) for (let i = 0; i < F; i++) { const o = ((J * F + j) * N + I * F + i) * 4, u = i / F, v = j / F, p = lent[0] || lent[1] ? au(I * F + i, J * F + j) : 0; for (let q = 0; q < 4; q++) D[o + q] = h(lent[q] ? f[q](p[0], p[1]) : (G[c[0] + q] * (1 - u) + G[c[1] + q] * u) * (1 - v) + (G[c[2] + q] * (1 - u) + G[c[3] + q] * u) * v); } }
  const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
export function paysage() { const N = 200, D = new Uint8Array(N * N * 4); for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++) for (const v of pays(ZONE[0] + (i + .5) / N * ZONE[2], ZONE[1] + (j + .5) / N * ZONE[2])) D[k++] = v * 255; const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
// à l'est du monde, une deuxième paire d'images prend le relais : rien ne change à l'écran
const LQ = `(p-vec2(${ZL[0]}.,${ZL[1]}.))/${ZL[2]}.`; export const glsl = `uniform sampler2D uD,uB,uD2,uB2;uniform vec3 uZo;vec2 zuv(vec2 p){return (p-uZo.xy)/uZo.z;}vec4 carD(vec2 p){if(p.x<88.)return texture2D(uD,zuv(p));vec4 b=texture2D(uD2,${LQ});return p.x>98.?b:mix(texture2D(uD,zuv(p)),b,smoothstep(88.,97.5,p.x));}vec4 carB(vec2 p){return p.x>98.?texture2D(uB2,${LQ}):texture2D(uB,zuv(p));}`;
// des pas serrés là où l'œil va, plus larges au loin : [jusqu'où, pas]
const pas = (a, L) => { const o = [a]; for (const [b, p] of L) { const n = Math.max(1, Math.round((b - a) / p)); for (let i = 1; i <= n; i++) o.push(a + (b - a) * i / n); a = b; } return o; };
export function maille(plein) {
  const X = pas(-100, [[-84, 1], [-57, .56], [-12, .38], [12, .21], [50, .38], [90, .9]]), Z = pas(-108, [[-98, 1.2], [-46, .56], [-18, .42], [-4, .34], [28, .25], [42, .38], [80, .5], [86, 1]]), nx = X.length - 1, nz = Z.length - 1, W = nx + 1;
  const P = new Float32Array(W * (nz + 1) * 3), N = new Float32Array(P.length), B = new Float32Array(W * (nz + 1)), I = [], v = new THREE.Vector3(); for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) { P[k * 3] = X[i]; P[k * 3 + 1] = haut(X[i], Z[j]); P[k * 3 + 2] = Z[j]; B[k] = lac(X[i], Z[j]); }
  for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) { const a = i ? k - 1 : k, b = i < nx ? k + 1 : k, c = j ? k - W : k, e = j < nz ? k + W : k; v.set((P[a * 3 + 1] - P[b * 3 + 1]) / (P[b * 3] - P[a * 3]), 1, (P[c * 3 + 1] - P[e * 3 + 1]) / (P[e * 3 + 2] - P[c * 3 + 2])).normalize(); N.set([v.x, v.y, v.z], k * 3); if (i < nx && j < nz && (plein || Math.max(B[k], B[k + 1], B[k + W], B[k + W + 1]) > -5.2)) I.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(I); return g;
}
