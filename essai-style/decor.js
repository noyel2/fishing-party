// Le décor : peu de choses, bien rondes, bien posées.
import { THREE, Lot, alea, graine, TAU, lisse } from './formes.js';
import { haut, lac, chemin, monde, PONT, neige } from './terrain.js';
export const BOIS = ['#c98b4f', '#c08045', '#d29a5e'], TRONC = '#7d4f30', VERT = ['#4f9a3a', '#3f8a3c', '#66a83c', '#2f7d45'];
export const HEURTE = []; // [x, z, rayon]
export const heurte = (x, z, r, m = 0, haut = 0) => HEURTE.push(Object.assign([x, z, r], { m, haut })); // m, pour la voiture : 0 dur, 1 feuillage qu'on traverse, 2 petit objet qu'on saute
export function feuillu(L, x, z, s, c, t = 0, n = 32) {
  if (neige(x, z) > .4) return sapin(L, x, z, s, '#2f6f62');
  if (chemin(x, z) < .5 * s || lac(x, z) < .5) return;
  heurte(x, z, .34 * s); L.dans([x, haut(x, z) - .05, z], [0, t, 0], s, L => {
    L.tour([[.34, 0], [.22, .12], [.17, .5], [.16, 1.1], [.2, 1.5], [0, 1.6]], TRONC, { q: .7, n: 12, k: 2, c2: '#95613a' });
    L.boules([[0, 2.2, 0, .95], [.72, 1.95, .2, .62], [-.68, 2.0, .25, .66], [.1, 1.9, .75, .6], [.05, 2.0, -.7, .62], [.25, 2.85, -.05, .66], [-.3, 2.7, .1, .55]], .3, c, { q: .78, n, c2: '#' + new THREE.Color(c).lerp(new THREE.Color('#c9d94a'), .3).getHexString() });
  });
}
export function sapin(L, x, z, s, c = '#2c7a4c', n = 22) {
  if (chemin(x, z) < s || lac(x, z) < .8) return;
  heurte(x, z, .96 * s); const ne = neige(x, z) > .4; if (ne) { c = ['#2f6f62', '#28635f', '#3a7a68'][Math.abs(Math.round(x * 7 + z * 3)) % 3]; n = Math.max(n, 20); } else n = Math.max(n, 18); L.dans([x, haut(x, z) - .05, z], [0, alea() * 6, 0], s, L => {
    L.cyl(.13, .2, .6, TRONC, [0, .28, 0], { q: .7, n: 14 }); const c2 = '#' + new THREE.Color(c).lerp(new THREE.Color('#9fce5a'), .28).getHexString();
    // chaque étage a un bord festonné ; l'hiver, un manteau de neige qui retombe en lobes
    [[.45, .95, 1.05], [1.12, .76, .95], [1.72, .55, .9]].forEach(([y, r, h], e) => { const w = 6 - e, d = e * 1.3 + x, lobe = a => Math.cos(a * w + d); L.tour([[0, .1], [r * .75, .04], [r, .06], [r * .97, .17], [r * .62, h * .52], [r * .24, h * .88], [0, h]].map(q => [q[0], q[1] + y]), c, { q: .78, n, k: n > 20 ? 2 : 1, c2: ne ? '#5f9a8c' : c2, def: (a, R, Y) => { const b = lisse(.45, 1, R / r); return [R * (1 + .055 * lobe(a) * b), Y - .05 * lobe(a) * b]; } });
      if (ne) L.tour([[r * .8, .17], [r * .93, .2], [r * .86, .34], [r * .58, h * .62], [r * .26, h * .94], [0, h + .06]].map(q => [q[0], q[1] + y]), '#e4effa', { q: .78, n, k: 1, c2: '#ffffff', def: (a, R, Y) => { const b = lisse(.5, .95, R / r); return [R * (1 + .075 * lobe(a) * b), Y - (.075 * lobe(a) - .03) * b]; } }); });
  });
}
export function rocher(L, x, z, s, c = '#8f8a86') { if (lac(x, z) > 0) heurte(x, z, .5 * s, s < 1.05 ? 2 : 0, .5 * s); L.dans([x, haut(x, z), z], [0, alea() * 6, 0], s, L => { const ne = neige(x, z) > .4, A = new THREE.Color(c), B = new THREE.Color('#ffffff'); L.boules([[0, .16, 0, .42, .8], [.34, .1, .12, .28, .8], [-.26, .08, .2, .26, .8]], .16, ne ? (x, y, z) => A.clone().lerp(B, lisse(.2, .27, y + .05 * Math.sin(x * 9 + z * 5))) : c, { q: .62, n: ne ? 30 : 26, c2: '#b9b2a6' }); }); }
// la place exacte d'un objet posé de travers : des ronds, donnés dans son repère à lui
export const ronds = (x, z, a, s, L, m = 0) => { for (const [u, v, q] of L) heurte(x + (Math.cos(a) * u + Math.sin(a) * v) * s, z + (Math.cos(a) * v - Math.sin(a) * u) * s, q * s, m); }, buisson = (x, z, s) => ronds(x, z, x, s, [[0, 0, .52], [.45, .1, .4], [-.42, .05, .42], [.05, .38, .4]], 1);
export const DOUX = []; // herbes, fleurs et roseaux : on marche dedans
export function touffe(L, x, z, s = 1, c = '#5fa53a') { if (neige(x, z) > .4) return; DOUX.push([x, z]); L.dans([x, haut(x, z) - .02, z], [0, alea() * 6, 0], s, L => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + alea() * .5, r = i ? .07 : 0; L.tour([[.035, 0], [.05, .08], [.034, .2], [0, .3]].map(q => [q[0], q[1] * (i ? .85 : 1.15)]), c, { p: [Math.cos(a) * r, 0, Math.sin(a) * r], r: [Math.sin(a) * .5 * !!i, 0, -Math.cos(a) * .5 * !!i], q: .78, n: 6, k: 2, c2: '#a5cf57' }); } }); }
export function fleur(L, x, z, c, s = 1) { if (neige(x, z) > .4) return; DOUX.push([x, z]); L.dans([x, haut(x, z), z], [.12, alea() * 6, 0], s, L => { L.cyl(.014, .018, .22, '#4c9138', [0, .1, 0], { n: 7 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; L.sph(.055, c, [Math.cos(a) * .062, .225, Math.sin(a) * .062], { s: [1, .5, 1], n: 10, q: .6 }); } L.sph(.045, '#ffc83a', [0, .24, 0], { s: [1, .7, 1], n: 10 }); }); }
export function roseau(L, x, z, s = 1) { if (neige(x, z) > .4) return; DOUX.push([x, z]); L.dans([x, Math.min(haut(x, z), 0) - .05, z], [0, alea() * 6, 0], s, L => { for (const [a, b, h, t] of [[0, 0, 1.25, .05], [.14, .06, 1, -.1], [-.1, .1, .85, .14]]) { L.dans([a, 0, b], [t, 0, t * .7], 1, L => { L.cyl(.014, .02, h, '#6f9d3f', [0, h / 2, 0], { n: 8 }); L.cap(.045, .17, '#8a5230', [0, h, 0], { q: .75, n: 10 }); }); } for (const [a, r] of [[.08, .3], [-.12, -.35]]) L.tour([[.03, 0], [.04, .3], [.02, .7], [0, .85]], '#5c9a3c', { p: [a, 0, 0], r: [0, 0, -r], s: [1, 1, .4], n: 8, q: .7, c2: '#9cc656' }); }); }

// une maison ronde : la cabane du pêcheur a donné le modèle, chaque maison change de toit, de murs et d'enseigne
export const TOIT = { rouge: ['#cf4430', '#d94f36', '#b93a29'], bleu: ['#3f7fa6', '#4a8cb2', '#2f6688'], jaune: ['#dca23a', '#e6b04a', '#bf8428'], vert: ['#4e8f6a', '#5a9d76', '#3d7655'], rose: ['#d97f8c', '#e28d98', '#bb6472'] };
export function maison(L, hx, hz, ha, { s = 1, toit = TOIT.rouge, mur = '#f1dfbd', porte: porte_ = '#2f8088', enseigne = 'poisson', auvent } = {}) {
  heurte(hx, hz, 1.45 * s); for (const e of [1, -1]) heurte(hx + e * Math.cos(ha) * .6 * s, hz - e * Math.sin(ha) * .6 * s, 1.2 * s);
  ronds(hx, hz, ha, s, [[1, .8, .42], [-1, .8, .42], [1, -.8, .42], [-1, -.8, .42], ...auvent ? [[1.1, 1.76, .07], [-1.1, 1.76, .07]] : []]);
  L.dans([hx, haut(hx, hz) - .02, hz], [0, ha, 0], s, L => {
    L.bte(2.65, .22, 2.25, '#a8a098', [0, .08, 0], { rr: .08, q: .7 }); L.bte(2.4, 1.55, 1.95, mur, [0, .92, 0], { rr: .12, seg: 3, q: .62 });
    const g = new THREE.Shape(); g.moveTo(-1.1, 0); g.lineTo(1.1, 0); g.lineTo(0, .92); g.closePath(); L.add(new THREE.ExtrudeGeometry(g, { depth: 1.75, bevelSize: .06, bevelThickness: .06, bevelSegments: 3, curveSegments: 4 }).translate(0, 0, -.875), mur, { p: [0, 1.62, 0], q: .62 });
    for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const t = (i + .5) / 4; L.bte(.5, .13, 2.5 + (i % 2) * .04, toit[i % 2], [s * (.06 + t * 1.42), 2.68 - t * 1.2, 0], { rr: .06, r: [0, 0, -s * (.69 - .1)], q: .5, seg: 3 }); }
    L.cap(.1, 2.42, toit[2], [0, 2.7, 0], { r: [Math.PI / 2, 0, 0], q: .45, n: 16 });
    L.bte(.36, .95, .36, '#b7a698', [.62, 2.65, -.5], { rr: .07, q: .7 }); L.bte(.46, .13, .46, '#8c7c72', [.62, 3.12, -.5], { rr: .05, q: .7 });
    // porte ronde, fenêtre allumée, auvent
    const porte = (w, h, d, c, z, o) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, h - w); s.absarc(0, h - w, w, 0, Math.PI, false); L.add(new THREE.ExtrudeGeometry(s, { depth: d, bevelSize: .025, bevelThickness: .025, bevelSegments: 3, curveSegments: 20 }), c, { p: [.5, .2, z], ...o }); };
    porte(.4, 1.22, .06, '#fff3da', .96, { q: .5 }); porte(.31, 1.12, .06, porte_, 1.0, { q: .4 }); L.sph(.045, '#e9b54a', [.71, .72, 1.11], { m: 1, q: .25 }); L.sph(.1, '#bfe6ea', [.5, 1.02, 1.07], { s: [1, 1, .35], e: .8, q: .15 }); L.tore(.1, .022, '#e9b54a', [.5, 1.02, 1.085], { m: 1, q: .3 });
    L.bte(.84, .72, .08, '#fff3da', [-.52, 1.02, .98], { rr: .04 }); L.bte(.66, .54, .06, '#ffdc92', [-.52, 1.02, 1.0], { rr: .03, e: 1, q: .2 }); L.bte(.045, .56, .05, '#fff3da', [-.52, 1.02, 1.03], { rr: .02 }); L.bte(.68, .045, .05, '#fff3da', [-.52, 1.02, 1.03], { rr: .02 });
    L.bte(.86, .18, .22, porte_, [-.52, .57, 1.08], { rr: .05, q: .45 }); for (let i = 0; i < 4; i++) L.boules([[0, .05, 0, .085], [.05, .1, .03, .06], [-.05, .09, -.02, .06]], .04, ['#e8543c', '#ffc83a', '#f59bb8', '#ffffff'][i], { p: [-.8 + i * .187, .66, 1.1], n: 16, q: .6 });
    // l'enseigne : un poisson en bois
    if (enseigne === 'poisson') L.dans([0, 2.12, 1.02], [0, 0, 0], 1, L => { L.boules([[0, 0, 0, .15], [.13, 0, 0, .13], [-.13, 0, 0, .11]], .1, porte_, { s: [1.35, 1, .45], q: .4, n: 26 }); for (const s of [1, -1]) L.sph(.1, porte_, [-.36, s * .075, 0], { s: [1, .75, .4], r: [0, 0, -s * .7], q: .4 }); L.sph(.042, '#fff', [.18, .045, .06], { q: .2 }); L.sph(.024, '#1c1a22', [.195, .047, .092], { q: .15 }); });
    if (enseigne === 'coeur') L.boules([[-.09, .05, 0, .12], [.09, .05, 0, .12], [0, -.08, 0, .1]], .06, porte_, { p: [0, 2.12, 1.02], s: [1, 1, .45], q: .4, n: 24 });
    if (enseigne === 'ver') { L.boules([[-.07, .02, 0, .14], [.07, .02, 0, .14], [0, -.05, 0, .12]], .08, '#e2492f', { p: [.02, 2.08, 1.02], s: [1, 1, .5], q: .3, n: 26 }); L.cyl(.014, .014, .1, '#7d4f30', [.02, 2.25, 1.03], { n: 8, r: [0, 0, -.2] }); L.sph(.05, '#6fae3c', [.09, 2.27, 1.03], { s: [1.2, .5, .4], r: [0, 0, .4] }); L.tube([[.1, 2.1, 1.08], [.2, 2.13, 1.12], [.27, 2.21, 1.1], [.25, 2.3, 1.09]], .035, '#f29aa8', { q: .4, n: 12 }); L.sph(.043, '#f29aa8', [.25, 2.31, 1.09], { q: .4 }); for (const s of [1, -1]) L.sph(.011, '#1c1a22', [.25 + s * .017, 2.325, 1.127], { q: .2 }); }
    if (enseigne === 'pain') L.dans([0, 2.12, 1.02], [0, 0, .25], 1, L => { L.cap(.13, .34, '#d79a4e', [0, 0, 0], { r: [0, 0, Math.PI / 2], q: .55, n: 20 }); for (const x of [-.15, 0, .15]) L.cap(.022, .12, '#f3d9a4', [x, .03, .115], { r: [0, 0, -.5], q: .6, n: 8 }); });
    if (enseigne === 'fleur') { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3; L.sph(.085, '#fff3da', [Math.cos(a) * .1, 2.12 + Math.sin(a) * .1, 1.04], { s: [1, 1, .45], q: .5 }); } L.sph(.065, '#ffc83a', [0, 2.12, 1.07], { s: [1, 1, .6] }); }
    if (auvent) { for (let i = 0; i < 7; i++) L.bte(.345, .07, .95, i % 2 ? '#fff3da' : auvent, [-1.035 + i * .345, 1.62, 1.36], { rr: .03, r: [.36, 0, 0], q: .6 }); for (const e of [1, -1]) L.cyl(.03, .035, 1.45, '#fff3da', [e * 1.1, .74, 1.76], { n: 10 }); }
  });
}
// ---------- mobilier du village ----------
export const LAMPES = [[-2.2, 18.1], [5.9, 21.3], [-2.75, 22.7]];
// les trois comptoirs : où ils sont, vers où ils regardent. Le marchand se tient derrière, le client devant
export const ECHOPPES = [{ id: 'mado', x: -4.68, z: 20.17, a: .3 }, { id: 'zelie', x: 4.11, z: 19.77, a: -.3 }, { id: 'barnabe', x: -.3, z: 24.7, a: 0 }];
export const BANC = [4.6, 24.7, -.3]; // la place de Léon
export const lieu = (e, lx, lz) => [e.x + Math.cos(e.a) * lx + Math.sin(e.a) * lz, e.z - Math.sin(e.a) * lx + Math.cos(e.a) * lz];
export function lampadaire(L, x, z) { heurte(x, z, .14); L.dans([x, haut(x, z), z], [0, 0, 0], 1, L => { L.tour([[0, 0], [.13, 0], [.13, .06], [.07, .14], [.045, .3], [.04, 1.7], [0, 1.72]], '#2d6d73', { q: .45, n: 16 }); L.sph(.15, '#ffe2a0', [0, 1.88, 0], { e: 1, q: .3, n: 18 }); L.tour([[0, .2], [.05, .17], [.19, .04], [.18, 0], [0, .02]].map(q => [q[0], q[1] + 1.96]), '#2d6d73', { q: .4, n: 18 }); }); }
export function banc(L, x, z, a) { ronds(x, z, a, 1, [[0, 0, .42], [.42, -.02, .34], [-.42, -.02, .34]]); L.dans([x, haut(x, z), z], [0, a, 0], 1, L => { for (let i = 0; i < 3; i++) L.bte(1.25, .06, .13, BOIS[i], [0, .36, -.15 + i * .15], { rr: .025 }); for (const y of [.56, .72]) L.bte(1.25, .12, .05, BOIS[1], [0, y, -.27], { rr: .025, r: [-.12, 0, 0] }); for (const e of [1, -1]) L.bte(.08, .36, .42, '#2d6d73', [e * .48, .17, 0], { rr: .03 }); }); }
function fontaine(L, x, z) { heurte(x, z, 1.15); L.dans([x, haut(x, z) - .02, z], [0, 0, 0], 1, L => {
  L.tour([[0, 0], [1.12, 0], [1.16, .06], [1.08, .12], [1.04, .38], [1.12, .44], [1.1, .52], [.96, .52], [.94, .3], [0, .3]], '#cfc6b6', { q: .65, n: 44 }); L.cyl(.95, .95, .03, '#69c3c0', [0, .4, 0], { q: .15, n: 40 });
  L.tour([[.2, .3], [.17, .5], [.12, .8], [.16, .92], [.5, 1.02], [.54, 1.1], [.48, 1.1], [.1, 1.04], [0, 1.04]], '#cfc6b6', { q: .65, n: 32 }); L.cyl(.46, .46, .02, '#7fd0c8', [0, 1.075, 0], { q: .15, n: 30 });
  L.dans([0, 1.42, 0], [0, .5, -.9], 1, L => { L.boules([[0, 0, 0, .17], [.15, 0, 0, .15], [-.15, 0, 0, .12]], .1, '#e0913c', { s: [1.3, 1, .6], q: .3, n: 26 }); for (const e of [1, -1]) L.sph(.12, '#e8a24a', [-.42, e * .09, 0], { s: [1, .75, .35], r: [0, 0, -e * .7], q: .3 }); for (const e of [1, -1]) { L.sph(.045, '#fff', [.22, .06, e * .1], { q: .2 }); L.sph(.026, '#1c1a22', [.24, .062, e * .135], { q: .15 }); } }); }); }
export function pot(L, x, z, c) { heurte(x, z, .28, 1); L.dans([x, haut(x, z), z], [0, x, 0], 1, L => { L.tour([[0, 0], [.18, 0], [.24, .3], [.28, .32], [.27, .4], [.21, .4], [0, .34]], '#c9683f', { q: .7, n: 20 }); L.boules([[0, .46, 0, .2], [.13, .42, .06, .14], [-.12, .43, .05, .14]], .08, '#66a83c', { q: .8, n: 18 }); for (let i = 0; i < 5; i++) { const a = i * 1.3; L.sph(.065, i % 2 ? c : '#fff', [Math.cos(a) * .15, .6 - (i % 3) * .04, Math.sin(a) * .15], { q: .5, n: 10 }); } }); }
export function cloture(L, x0, z0, x1, z1) { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / .36)), a = -Math.atan2(z1 - z0, x1 - x0); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; heurte(x, z, .1, 2, .5); L.dans([x, haut(x, z), z], [0, a, 0], 1, L => { L.bte(.15, .52, .06, '#fff3da', [0, .28, 0], { rr: .025, q: .6 }); L.sph(.075, '#fff3da', [0, .54, 0], { s: [1, .7, .4], q: .6, n: 10 }); }); } const x = (x0 + x1) / 2, z = (z0 + z1) / 2, l = Math.hypot(x1 - x0, z1 - z0); L.dans([x, haut(x, z), z], [0, a, 0], 1, L => { for (const y of [.18, .4]) L.bte(l, .06, .04, '#efe0c2', [0, y, -.04], { rr: .015 }); }); }
// un comptoir en bois, ses marchandises, et une guirlande de fanions derrière le marchand
const petitPoisson = (L, c, c2, p, r = 0, s = 1) => L.dans(p, [0, r, 0], s, L => { L.boules([[0, 0, 0, .085], [.085, 0, 0, .072], [-.09, 0, 0, .055]], .06, c, { s: [1.15, .62, .8], q: .28, n: 20 }); for (const e of [1, -1]) { L.sph(.055, c2, [-.21, .005, e * .038], { s: [1, .3, .62], r: [0, e * .65, 0], q: .3, n: 12 }); L.sph(.019, '#fffdf4', [.125, .035, e * .04], { q: .2, n: 10 }); L.sph(.011, '#1c1a22', [.134, .045, e * .046], { q: .15, n: 8 }); } L.sph(.045, c2, [0, .05, 0], { s: [1, .5, .25], q: .3, n: 10 }); });
const pancarte = (L, p, r, c) => L.dans(p, r, 1, L => { L.bte(.3, .2, .03, '#fff3da', [0, 0, 0], { rr: .025, q: .6 }); L.sph(.045, '#ffc83a', [0, 0, .02], { s: [1, 1, .3], q: .3, n: 18 }); L.tore(.045, .008, '#d99524', [0, 0, .022], { q: .3, n: 18 }); L.cyl(.012, .012, .2, c, [0, -.17, 0], { n: 8 }); });
function comptoir(L, e) {
  for (const q of [-.55, 0, .55]) { const [x, z] = lieu(e, q, 0); heurte(x, z, .4); } { const [x, z] = lieu(e, 0, -.62); heurte(x, z, .3); } ronds(e.x, e.z, e.a, 1, [[.92, -.98, .07], [-.92, -.98, .07], [.62, 0, .36], [-.62, 0, .36]]);
  const C = { mado: ['#2f8088', '#d94f36'], zelie: ['#4e8f6a', '#e6b04a'], barnabe: ['#3f7fa6', '#e8543c'] }[e.id];
  L.dans([e.x, haut(e.x, e.z), e.z], [0, e.a, 0], 1, L => {
    L.bte(1.5, .5, .5, C[0], [0, .27, 0], { rr: .07, q: .55, seg: 3 }); for (let i = 0; i < 5; i++) L.bte(.235, .36, .03, '#fff3da', [-.56 + i * .28, .27, .25], { rr: .02, q: .6 }); L.bte(1.66, .075, .64, '#d29a5e', [0, .55, 0], { rr: .035, seg: 3 });
    for (const s of [1, -1]) { L.cyl(.032, .04, 1.85, '#fff3da', [s * .92, .92, -.98], { n: 12 }); L.sph(.06, C[1], [s * .92, 1.88, -.98], { q: .35 }); }
    for (let i = 0; i < 7; i++) { const t = (i + .5) / 7 * 2 - 1, y = 1.8 - .2 * (1 - t * t); L.dans([t * .9, y, -.97], [0, 0, t * .2], 1, L => { const g = new THREE.Shape(); g.moveTo(-.09, 0); g.lineTo(.09, 0); g.lineTo(0, -.2); g.closePath(); L.add(new THREE.ExtrudeGeometry(g, { depth: .012, bevelSize: .008, bevelThickness: .008, bevelSegments: 2 }), [C[1], '#fff3da', C[0]][i % 3], { q: .6 }); }); }
    L.tube([[-.92, 1.83, -.98], [-.5, 1.67, -.98], [0, 1.61, -.98], [.5, 1.67, -.98], [.92, 1.83, -.98]], .012, '#f0dcb4', { q: .7, n: 6 });
    if (e.id === 'mado') { heurte(...lieu(e, 1.12, -.2), .24);
      // trois moulinets, un pot de bouchons, un tonneau de cannes
      [['#ff9a2e', '#fff3da'], ['#e0405a', '#ffd45c'], ['#3f7be0', '#fff3da']].forEach(([c, d], i) => L.dans([-.58 + i * .3, .67, .04], [0, .5 - i * .25, 0], 1, L => { L.sph(.075, c, [0, .01, -.02], { s: [1, 1, 1.1], q: .3 }); L.cyl(.06, .06, .1, d, [0, .03, .08], { r: [Math.PI / 2, 0, 0], q: .4, n: 18 }); for (const z of [.035, .13]) L.cyl(.082, .082, .022, c, [0, .03, z], { r: [Math.PI / 2, 0, 0], q: .3, n: 20 }); L.tube([[.07, .01, -.02], [.13, .01, -.02], [.14, -.04, -.02]], .012, '#dfe4ea', { m: 1, q: .3, n: 8 }); L.sph(.026, '#2b3050', [.145, -.05, -.02], { q: .3 }); }));
      L.tour([[0, 0], [.1, 0], [.12, .06], [.115, .16], [.125, .18], [.1, .18], [0, .14]], '#fff3da', { p: [.42, .59, .02], q: .4, n: 22 }); for (let i = 0; i < 6; i++) { const a = i * 1.047; L.dans([.42 + Math.cos(a) * .06, .79 + (i % 2) * .02, .02 + Math.sin(a) * .06], [Math.sin(a) * .5, 0, -Math.cos(a) * .5], 1, L => { L.sph(.04, i % 2 ? '#e8412f' : '#ffc83a', [0, 0, 0], { q: .25 }); L.cyl(.006, .006, .09, '#fff6e2', [0, .06, 0], { n: 6 }); }); }
      L.dans([1.12, 0, -.2], [0, 0, 0], 1, L => { L.tour([[0, 0], [.18, 0], [.2, .03], [.235, .26], [.2, .5], [.18, .52], [0, .5]], '#b87a42', { q: .55, n: 26 }); for (const y of [.11, .4]) L.tore(.217, .018, '#5b5a62', [0, y, 0], { r: [Math.PI / 2, 0, 0], m: .8, q: .35 }); [['#2faf5a', .1, .04, 1.2], ['#e0301e', -.09, .06, 1.1], ['#ffc42e', .02, -.09, 1.3], ['#5a6fd8', -.02, .1, 1]].forEach(([c, a, b, h]) => L.dans([a, .42, b], [b * 1.6, 0, -a * 1.9], 1, L => { L.cap(.024, .18, '#d9a566', [0, .16, 0], { q: .7 }); L.cyl(.006, .014, h, c, [0, .25 + h / 2, 0], { n: 8, q: .3 }); })); });
      pancarte(L, [.68, .8, .12], [0, -.2, 0], C[1]);
    } else if (e.id === 'zelie') {
      // un pot de vers curieux, du maïs, du fromage, du pain
      L.dans([-.56, .59, .04], [0, 0, 0], 1, L => { L.tour([[0, 0], [.13, 0], [.15, .06], [.14, .15], [.155, .165], [.13, .17], [0, .14]], '#c9683f', { q: .6, n: 24 }); L.cyl(.125, .125, .03, '#6b3a22', [0, .15, 0], { n: 22, q: .8 }); for (const [x, z, h, r] of [[-.05, .02, .17, .5], [.05, -.02, .22, -.4], [0, .07, .12, .1]]) { L.tube([[x, .14, z], [x + r * .06, .14 + h * .5, z + .02], [x + r * .02, .14 + h * .85, z + .01], [x + r * .13, .15 + h, z + .03]], .022, '#f29aa8', { q: .4, k: 14, n: 10 }); L.sph(.027, '#f29aa8', [x + r * .14, .15 + h, z + .032], { q: .4 }); for (const s of [1, -1]) L.sph(.0075, '#1c1a22', [x + r * .14 + s * .011, .158 + h, z + .055], { q: .2, n: 8 }); } });
      L.dans([-.17, .59, .05], [0, 0, 0], 1, L => { L.tour([[0, 0], [.07, 0], [.13, .07], [.14, .09], [.12, .09], [0, .05]], '#5a9fc0', { q: .3, n: 24 }); L.boules([[0, .07, 0, .07], [.05, .07, .02, .05], [-.05, .07, .02, .05]], .03, '#ffc93a', { q: .5, n: 18 }); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .1 * Math.sqrt(i / 16); L.sph(.019, i % 3 ? '#ffd045' : '#f5b52a', [Math.cos(a) * r, .135 - r * .5, Math.sin(a) * r], { q: .3, n: 8 }); } });
      L.dans([.18, .59, .05], [0, .5, 0], 1, L => { const g = new THREE.Shape(); g.moveTo(0, -.11); g.lineTo(.26, 0); g.lineTo(0, .11); g.closePath(); L.add(new THREE.ExtrudeGeometry(g, { depth: .11, bevelSize: .015, bevelThickness: .015, bevelSegments: 3 }).rotateX(-Math.PI / 2), '#ffcf52', { p: [-.12, .015, 0], q: .5 }); for (const [x, y, z, r] of [[.0, .06, .085, .022], [.07, .09, .055, .016], [-.06, .085, .108, .017]]) L.sph(r, '#e8a828', [x, y, z], { s: [1, 1, .5], r: [0, -.4, 0], q: .6, n: 10 }); });
      L.dans([.56, .59, .02], [0, -.3, 0], 1, L => { L.tour([[0, 0], [.13, 0], [.17, .1], [.18, .11], [.155, .12], [0, .06]], '#c98b4f', { q: .8, n: 24 }); for (const [x, y, z, r] of [[-.05, .13, .03, .3], [.06, .14, -.03, -.4], [.01, .19, .02, 1.1]]) L.dans([x, y, z], [0, r, 0], 1, L => { L.cap(.045, .13, '#d79a4e', [0, 0, 0], { r: [0, 0, Math.PI / 2], q: .55, n: 14 }); for (const q of [-.045, 0, .045]) L.cap(.008, .04, '#f3d9a4', [q, .037, .012], { r: [.6, 0, -.5], q: .6, n: 6 }); }); });
      pancarte(L, [.88, .5, .1], [0, -.2, 0], C[1]);
    } else {
      // un lit de glace et ses poissons, une balance, une caisse
      L.bte(1.02, .09, .5, '#fff3da', [-.22, .62, .02], { rr: .035 }); for (let i = 0; i < 26; i++) L.sph(.05 + (i % 3) * .009, i % 2 ? '#e6f6fa' : '#cfeaf2', [-.67 + (i % 9) * .112, .665, -.14 + (i / 9 | 0) * .15 + (i % 2) * .03], { s: [1, .7, 1], q: .2, n: 8 });
      petitPoisson(L, '#e23d24', '#ff8f6a', [-.52, .74, -.04], .5); petitPoisson(L, '#2f86b8', '#7cc4e0', [-.24, .745, .06], .25); petitPoisson(L, '#f0a01c', '#ffd35c', [.04, .74, -.05], .6); petitPoisson(L, '#5f9a2c', '#b9cf4e', [-.42, .74, .17], -.1, .85); petitPoisson(L, '#7a5fd0', '#b8a0f0', [.08, .74, .16], .1, .85);
      L.dans([.55, .59, 0], [0, -.15, 0], 1, L => { L.bte(.26, .12, .2, '#e8543c', [0, .06, 0], { rr: .045, q: .35, seg: 3 }); L.cyl(.075, .075, .02, '#fffaf0', [0, .14, .085], { r: [Math.PI / 2 - .35, 0, 0], n: 22, q: .3 }); L.cap(.006, .045, '#2b3050', [.012, .15, .1], { r: [-.35, 0, -.5], n: 6 }); L.cyl(.02, .025, .1, '#dfe4ea', [0, .19, -.02], { m: .8, q: .3, n: 10 }); L.tour([[0, 0], [.06, 0], [.17, .035], [.18, .05], [.16, .05], [0, .02]], '#dfe4ea', { p: [0, .235, -.02], m: .8, q: .3, n: 26 }); });
      L.dans([-1.12, 0, .05], [0, .35, 0], 1, L => { for (let i = 0; i < 2; i++) for (const s of [1, -1]) { L.bte(.5, .11, .045, BOIS[i], [0, .08 + i * .135, s * .18], { rr: .02 }); L.bte(.045, .11, .38, BOIS[i], [s * .24, .08 + i * .135, 0], { rr: .02 }); } L.bte(.46, .04, .34, '#96602f', [0, .1, 0]); petitPoisson(L, '#5a9fc0', '#cfeaf2', [-.03, .24, .05], .3, .95); petitPoisson(L, '#e8543c', '#ffb09a', [.04, .27, -.07], -.4, .9); });
      pancarte(L, [.8, .74, .18], [0, -.2, 0], C[1]);
    }
  });
}

// un buisson tout prêt
export function touffu(L, x, z, s, c, n = 26, c2 = '#8fbd4a') { if (chemin(x, z) < .6 * s) return; n = Math.max(n, 26); buisson(x, z, s); L.dans([x, haut(x, z) - .06, z], [0, x, 0], s, L => L.boules([[0, .4, 0, .5], [.45, .3, .1, .36], [-.42, .32, .05, .38], [.05, .32, .38, .36]], .2, c, { q: .78, n, c2 })); }
export const VERTS = VERT;
export function decor() {
  graine(11); HEURTE.length = 0; const L = new Lot(), { x: px, w, z0, z1, y } = PONT;
  // ponton
  for (let i = 0, z = z0; z > z1; z -= .37, i++) L.bte(w * 2 + (alea() - .5) * .1, .1, .325, BOIS[i * 7 % 3], [px + (alea() - .5) * .05, y - .05, z - .16], { rr: .045, q: .55, r: [0, (alea() - .5) * .025, 0] });
  for (const s of [1, -1]) { L.bte(.12, .13, z0 - z1, '#96602f', [px + s * (w - .16), y - .16, (z0 + z1) / 2], { rr: .03, q: .65 }); for (const z of [1.2, -1, z1 + .12]) { const h = .62; L.cyl(.085, .1, h + 1.6, '#a56b38', [px + s * (w - .02), y - .8 + h / 2 - .05, z], { q: .62, n: 16 }); L.sph(.1, '#f2e3c4', [px + s * (w - .02), y + h - .06, z], { s: [1, .55, 1], q: .5, n: 16 }); heurte(px + s * w, z, .1); } }
  L.tube([[w - .02, .93, z1 + .12], [w - .02, .7, -2.3], [w - .02, .7, -1.7], [w - .02, .93, -1]], .024, '#f0dcb4', { q: .8 }); for (let i = 0; i < 3; i++) L.tore(.115, .026, '#f0dcb4', [w - .02, .86 + i * .045, -1], { r: [Math.PI / 2, 0, 0], q: .8, n: 18 });
  // lanterne à mi-ponton : rien ne gêne le pêcheur
  L.dans([-w + .02, y + .55, 1.2], [0, 0, 0], 1, L => { L.cyl(.1, .115, .05, '#2d6d73', [0, .05, 0]); L.cap(.075, .09, '#ffe2a0', [0, .17, 0], { e: 1, q: .3, n: 16 }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .78; L.cyl(.01, .01, .22, '#2d6d73', [Math.cos(a) * .095, .17, Math.sin(a) * .095], { n: 6 }); } L.tour([[0, .42], [.03, .4], [.05, .36], [.135, .28], [.13, .26], [0, .26]], '#2d6d73', { q: .35 }); L.tore(.035, .009, '#2d6d73', [0, .44, 0], { n: 14 }); });
  maison(L, -3.2, 4.05, .42);
  // tonneau, caisse de pommes, seau, cannes appuyées
  L.dans([-1.42, haut(-1.5, 4.7), 4.5], [0, .4, 0], 1, L => { L.tour([[0, 0], [.24, 0], [.265, .03], [.31, .34], [.265, .66], [.24, .69], [0, .66]], '#b87a42', { q: .55, n: 28 }); for (const [h, r] of [[.14, .296], [.53, .3]]) L.tore(r - .004, .022, '#5b5a62', [0, h, 0], { r: [Math.PI / 2, 0, 0], m: .8, q: .35 }); for (const [a, b, c] of [[.05, .1, '#e8543c'], [-.08, -.05, '#2f8088']]) L.dans([a, .55, b], [-.12, 0, a * 2.2], 1, L => { L.cap(.028, .22, '#d9a566', [0, .18, 0], { q: .7 }); L.cyl(.008, .016, 1.35, c, [0, .95, 0], { n: 8, q: .3 }); }); }); heurte(-1.42, 4.5, .36);
  L.dans([1.42, haut(1.4, 3.6), 3.75], [0, -.35, 0], 1, L => { for (let i = 0; i < 3; i++) for (const s of [1, -1]) { L.bte(.72, .11, .05, BOIS[i], [0, .08 + i * .135, s * .24], { rr: .022 }); L.bte(.05, .11, .5, BOIS[i], [s * .35, .08 + i * .135, 0], { rr: .022 }); } L.bte(.66, .04, .44, '#96602f', [0, .04, 0]); for (let i = 0; i < 9; i++) L.sph(.1, ['#dc4633', '#e8543c', '#c93a2c'][i % 3], [-.22 + (i % 3) * .22, .33 + (i % 2) * .035, -.14 + (i / 3 | 0) * .14], { q: .25, n: 16 }); }); heurte(1.42, 3.75, .45, 2, .42);
  // barque
  L.dans([2.35, .02, -.6], [0, .28, .02], 1, L => {
    const g = new THREE.SphereGeometry(1, 40, 24, 0, TAU, Math.PI * .5, Math.PI * .5), p = g.attributes.position, f = (k, e) => { const h = g.clone(), q = h.attributes.position; for (let i = 0; i < q.count; i++) { let x = p.getX(i), Y = p.getY(i), z = p.getZ(i); const a = 1 - Math.abs(z) ** 2.6 * .25; q.setXYZ(i, Math.sign(x) * Math.abs(x) ** .8 * .62 * k * a, Math.max(-Math.sqrt(Math.max(0, -Y)) * .34 * k, -.27 * k) + .3 + Math.abs(z) ** 3 * .16, z * 1.42 * (1 - e)); } h.computeVertexNormals(); return h; };
    L.add(f(1, 0), (x, Y) => Y > .13 ? '#e8543c' : '#fbeed3', { q: .38 }); const inn = f(.88, .06); inn.index.array.reverse(); inn.computeVertexNormals(); L.add(inn, '#c28748', { q: .6 });
    const b = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, x = Math.cos(a), z = Math.sin(a); b.push([Math.sign(x) * Math.abs(x) ** .8 * .6 * (1 - Math.abs(z) ** 2.6 * .25), .3 + Math.abs(z) ** 3 * .16, z * 1.4]); } L.tube(b, .052, '#fbeed3', { k: 90, q: .42 });
    for (const z of [.45, -.4]) L.bte(1.04, .07, .26, '#d29a5e', [0, .2, z], { rr: .03 }); for (const s of [1, -1]) L.dans([s * .5, .38, .05], [0, s * .16, s * -.12], 1, L => { L.cyl(.026, .026, 1.7, '#e2b67c', [0, 0, .1], { r: [Math.PI / 2, 0, 0], n: 10 }); L.sph(.1, '#2f8088', [0, 0, 1.02], { s: [.85, .25, 2], q: .4 }); });
  }); 
  // arbres : un grand à droite, un bois derrière la cabane, l'autre rive au loin
  feuillu(L, 4.35, 5.1, 1.12, VERT[0], .5); feuillu(L, -6.15, 2.95, 1.05, VERT[2], 2); sapin(L, -7.3, 5.6, 1.25); sapin(L, -5.7, 8, 1.0, '#358a4d'); feuillu(L, 5.9, 2.9, .95, '#e2943a', 1.2);
  for (const [x, z, s, k] of [[-4.2, 9.7, 1.1, 1], [3.6, 9.4, 1, 0], [6.4, 7.4, 1.25, 1], [-8.2, 8.4, 1.2, 0], [8.6, 4.8, 1.2, 0], [9.2, 9.6, 1.2, 1], [-9.6, 4.2, 1.3, 1], [-2.6, 13, 1.2, 0], [3.2, 13.2, 1.15, 1], [-7, 12.6, 1.3, 1], [7, 12.8, 1.2, 0]]) k ? sapin(L, x, z, s) : feuillu(L, x, z, s, VERT[(x * 3 + 60 | 0) % 4], x);
  for (let i = 0, n = 0; i < 2600 && n < 104; i++) { const x = -38 + alea() * 82, z = -55 + alea() * 57, d = lac(x, z); if (neige(x, z) > .3 || d < 3.6 || d > 6 + alea() * 9 || z > 1.5 || monde(x, z) > 2.6 || x > 34 || HEURTE.some(h => Math.hypot(h[0] - x, h[1] - z) < 2)) continue; n++; const s = 1.05 + alea() * .6, k = alea(), l = z < -14; k < .5 ? sapin(L, x, z, s, ['#2c7a4c', '#358a4d', '#27704f'][n % 3], l ? 11 : 14) : feuillu(L, x, z, s, k > .9 ? '#e2943a' : k > .84 ? '#d9583b' : VERT[n % 4], n, l ? 14 : 20); }
  for (const [x, z, s] of [[-19.5, -20, 1.1], [34.5, -29, 1.3], [16, -47.6, 1.2], [-9, -46, 1], [18.2, -13.6, .9]]) for (const [a, b, c] of [[0, 0, 1], [1.1, .7, .6]]) rocher(L, x + a, z + b, s * c);
  // buissons, rochers, fleurs, roseaux
  for (const [x, z, s, c] of [[-1.75, 2.2, .55, VERT[1]], [3.1, 4.1, .6, VERT[2]], [-5.3, 5.6, .8, VERT[1]], [2.6, 7.6, .75, VERT[0]], [-2.5, 8.2, .7, VERT[2]], [5.2, 8.6, .8, VERT[1]]]) { buisson(x, z, s); L.dans([x, haut(x, z) - .06, z], [0, x, 0], s, L => L.boules([[0, .4, 0, .5], [.45, .3, .1, .36], [-.42, .32, .05, .38], [.05, .32, .38, .36]], .2, c, { q: .78, n: 30, c2: '#8fbd4a' })); }
  for (const [x, z, s] of [[1.75, 1.95, .85], [2.2, 2.35, .5], [-1.55, 1.35, .7], [-4.75, .1, .8], [5.1, .7, .9], [-1.2, 6.9, .4], [1.5, 6.6, .32], [6.4, -.9, .6]]) rocher(L, x, z, s);
  for (const [x, z] of [[2.2, 5.3], [-1.9, 7.1], [2.4, 9.1], [3.3, 6.4], [-3.6, 7.2], [.95, 10], [-1.2, 9.2], [4.9, 3.6], [-2.9, 2.35], [2.95, 3.1], [-4.6, 6.4], [1.35, 11.5]]) touffe(L, x, z, .85 + alea() * .4);
  for (const [x, z, c] of [[2.5, 5.75, '#ffffff'], [2.85, 5.45, '#ffffff'], [2.62, 5.2, '#f59bb8'], [-1.35, 6.35, '#ffffff'], [-1.62, 6.6, '#f59bb8'], [-1.25, 8.4, '#e8543c'], [-1.55, 8.7, '#ffffff'], [1.55, 7.25, '#e8543c'], [1.85, 7.5, '#ffffff'], [-2.3, 6.4, '#ffffff']]) fleur(L, x, z, c, .95 + alea() * .25);
  for (const [x, z, s] of [[-2.35, .75, 1], [-2.8, .6, .8], [3.95, .55, 1], [4.35, .35, .85], [-5.6, -1.2, 1.1], [7.1, -2.6, 1.1], [7.4, -3.1, .9], [-7.2, -4, 1]]) roseau(L, x, z, s);
  for (let i = 0, n = 0; i < 900 && n < 26; i++) { const x = -25 + alea() * 14, z = -38 + alea() * 27, d = lac(x, z); if (d < -1.3 || d > -.1) continue; n++; roseau(L, x, z, .85 + alea() * .4); }
  village(L);
  return L;
}
// ---------- le village : une place ronde, quatre maisons, et de l'air entre elles ----------
function village(L) {
  fontaine(L, 0, 20.6);
  maison(L, -5.2, 17.3, .3, { s: 1.12, toit: TOIT.bleu, mur: '#f4e6c8', porte: '#c9553a', auvent: '#d94f36' }); // articles de pêche
  maison(L, 5.3, 17.1, -.3, { s: 1.08, toit: TOIT.jaune, mur: '#f6ead2', porte: '#3f7655', enseigne: 'ver', auvent: '#3f7655' });
  maison(L, -8.1, 22.9, .62, { s: .95, toit: TOIT.rose, mur: '#f3e4cf', porte: '#4a7f9c', enseigne: 'coeur' });
  maison(L, 8.3, 22.5, -.62, { s: .98, toit: TOIT.vert, mur: '#efe2c4', porte: '#b8643a', enseigne: 'fleur' });
  for (const e of ECHOPPES) comptoir(L, e); banc(L, ...BANC); banc(L, 2.3, 17.75, -.25);
  for (const [x, z] of LAMPES) lampadaire(L, x, z);
  pot(L, -3.3, 18.9, '#e8543c'); pot(L, 2.75, 18.7, '#f59bb8'); pot(L, 6.2, 24.2, '#ffc83a'); pot(L, -5.9, 24.6, '#e8543c');
  cloture(L, -10.9, 25.7, -7.4, 26.5); cloture(L, 7.6, 26.3, 10.9, 25.4);
  for (const [x, z, s, k] of [[-9.6, 18.4, 1.2, 0], [-8.4, 15.4, 1.15, 1], [9.7, 18.2, 1.2, 1], [8.7, 15.1, 1.15, 0], [-12.6, 21.4, 1.3, 1], [-11.9, 25.2, 1.15, 0], [-12.9, 16.6, 1.3, 0], [-9.8, 28.9, 1.2, 1], [-5.4, 29.6, 1.15, 0], [-3, 30.8, 1.2, 1], [4.4, 29.5, 1.2, 0], [9.4, 29, 1.3, 1], [-12.4, 12, 1.25, 1], [12.4, 11.8, 1.25, 0]]) k ? sapin(L, x, z, s, '#2c7a4c', 16) : feuillu(L, x, z, s, x === 12.7 ? '#e2943a' : VERT[Math.abs(x * 3 | 0) % 4], x, 22);
  for (const [x, z, s, i] of [[-7.6, 19.2, .8, 0], [7.7, 19, .75, 2], [-10.4, 21, .8, 1], [10.6, 20.6, .8, 0], [-2.6, 15.6, .7, 2], [2.4, 15.2, .7, 1], [-3.4, 27, .8, 0], [6, 27.2, .85, 2], [2.6, 27.9, .7, 1]]) { buisson(x, z, s); L.dans([x, haut(x, z) - .06, z], [0, x, 0], s, L => L.boules([[0, .4, 0, .5], [.45, .3, .1, .36], [-.42, .32, .05, .38], [.05, .32, .38, .36]], .2, VERT[i], { q: .78, n: 24, c2: '#8fbd4a' })); }
  for (const [x, z] of [[-1.6, 14.4], [1.7, 13], [-6.4, 21], [6.1, 20.7], [-1.3, 26], [2, 26.3], [-4.6, 26], [4.9, 26], [9.2, 24.6], [-9.6, 24.9]]) touffe(L, x, z, .9 + alea() * .35);
  for (const [x, z, c] of [[-6.7, 20.6, '#ffffff'], [-7, 20.25, '#f59bb8'], [5.6, 20.3, '#e8543c'], [5.95, 20.65, '#ffffff'], [-1.8, 26.6, '#e8543c'], [-2.1, 26.2, '#ffffff'], [1.4, 25.7, '#f59bb8'], [1.8, 25.4, '#ffffff'], [-1.5, 12.2, '#ffffff'], [2, 14.2, '#f59bb8'], [6.6, 25.6, '#ffffff'], [-6.4, 25.8, '#ffffff']]) fleur(L, x, z, c, 1 + alea() * .25);
  rocher(L, -1.7, 16.9, .4); rocher(L, 8.4, 26.9, .7); rocher(L, -11, 23.4, .7);
}
// le lointain : collines et nuages en pâte à modeler
export function lointain() {
  graine(5); const L = new Lot();
  for (const [x, z, r, h, c, c2] of [[-34, -62, 26, .5, '#4f9a5c', '#86bf62'], [18, -70, 30, .48, '#5aa070', '#92c471'], [58, -58, 26, .5, '#4f9a5c', '#86bf62'], [-70, -40, 26, .5, '#5aa070', '#92c471'], [-6, -100, 44, .62, '#5fa3a4', '#93c7b0'], [62, -100, 46, .6, '#67a8ad', '#9dcdb8'], [-72, -96, 46, .58, '#67a8ad', '#9dcdb8']]) L.sph(r, c, [x, -r * .1, z], { s: [1.25, h, .8], n: 40, q: .95, c2, t: [2, 0, 1] });
  for (const [x, y, z, s] of [[-26, 27, -90, 5], [22, 36, -95, 6.2], [60, 25, -90, 5.5], [-66, 40, -90, 7], [2, 52, -100, 5]]) L.boules([[0, 0, 0, 1], [1.05, -.18, .1, .78], [-1.1, -.2, 0, .74], [1.95, -.4, 0, .48], [-1.95, -.42, .1, .46], [.4, .45, -.1, .7]], .35, '#ffffff', { p: [x, y, z], s, n: 52, q: .95, t: [0, 1, 0], o: [0, -.2, 0] });
  return L;
}
