// La forme de la Cité sous la mer : ses places, ses rues, ses puits. Elle est posée très loin à l'ouest (x < -450) ; l'eau du dessus, où trempe le bouchon, encore plus loin (x < -800).
import { clamp, lisse } from './formes.js';
const h2_ = (a, b) => Math.sqrt(a * a + b * b); // appelé des millions de fois : bien plus vif que Math.hypot
export const KX = -600, CITE = x => x < -450 && x > -1050, HAUTE = x => x < -800 && x > -1050; // HAUTE : l'eau du dessus, là où trempe le bouchon
// les places (x, z, rayon), en pas depuis le milieu de la ville, puis les rues qui les relient
export const PLACES = [[0, 0, 9.5], [-21, -3, 8.6], [21.5, -3, 8.6], [-14, 18.5, 7.2], [0, -23.5, 8.6], [11, 18.5, 6.8], [20.5, -24, 6.8]];
export const RUES = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 3], [2, 5], [4, 6], [2, 6], [1, 4]];
export const PUITS = { amphores: [-24, -5.4, 1], theatre: [22.6, -.6, 2], jardin: [-15.6, 20.2, 3], temple: [0, -23.6, 4], abysse: [22, -25.4, 6] };
export const CLO = [11, 15.6], STATUE = [0, -3.4];
const mini = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }, seg = (x, z, a, b) => { const u = b[0] - a[0], w = b[1] - a[1], t = clamp(((x - a[0]) * u + (z - a[1]) * w) / (u * u + w * w), 0, 1); return h2_(x - a[0] - u * t, z - a[1] - w * t); };
export const placeC = (x, z) => { let d = 99; for (const [a, b, r] of PLACES) d = Math.min(d, h2_(x - a, z - b) - r); return d; };
export const solC = (x, z) => { let d = placeC(x, z); for (const [i, j] of RUES) d = mini(d, seg(x, z, PLACES[i], PLACES[j]) - 1.75, 1.4); return d; };
export const hautC = (x, z) => { const d = h2_(x, z + 23.5); return .3 * lisse(5.5, 5.1, d) + .3 * lisse(4.6, 4.2, d); };
export const IDS = Object.keys(PUITS); export const siteC = k => [-900, (IDS.indexOf(k) - 2) * 300], puitsDe = z => IDS[clamp(Math.round(z / 300) + 2, 0, 4)];

