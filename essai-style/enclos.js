// Le début du jeu, à part : sans le mode triche, on reste autour du village et du ponton du Grand Lac.
// Une clôture blanche fait le tour, d'une rive à l'autre, avec un portillon fleuri sur chacun des trois chemins.
import { THREE, Lot, clamp, lisse } from './formes.js';
import { lac, chemin, haut } from './terrain.js';
import { HEURTE, BOIS } from './decor.js';
const O = -14, SU = 30, Ez = z => 18.3 - 3.2 * lisse(17, 27, z) - 1.35 * lisse(5, 1.6, Math.abs(z - 12)), E = Ez(SU), PAS = 1.5, B1 = BOIS[0], BL = '#fff3da';
// la ligne se glisse entre les arbres et les maisons : à chaque pas, le petit écart qui gêne le moins
function ligne(n, P) {
  const D = []; for (let q = -1.8; q <= 1.81; q += .2) D.push(q); let C = D.map(() => 0); const B = [];
  for (let i = 0; i <= n; i++) { const b = [], N = D.map((q, j) => { const [x, z] = P(i, q); let c = q * q * .12; if (i === 0 || i === n) c += q * q * 40; for (const h of HEURTE) { const l = h[2] + .45 - Math.hypot(h[0] - x, h[1] - z); if (l > 0) c += 6 + l * 20; } let m = 1e9; for (let k = 0; k < D.length; k++) { const v = C[k] + (i ? (D[k] - q) ** 2 * 1.6 : 0); if (v < m) { m = v; b[j] = k; } } return m + c; }); C = N; B.push(b); }
  let j = C.indexOf(Math.min(...C)); const R = []; for (let i = n; i >= 0; i--) { R[i] = D[j]; j = B[i][j]; } return R;
}
let L_ = null, posee = 0; // les trois côtés : départ, pas, écarts
const cotes = () => {
  if (L_) return L_; const nz = Math.round((SU + 13.5) / PAS), nx = Math.round((E - O) / PAS), z = i => SU - i * (SU + 13.5) / nz, x = i => O + i * (E - O) / nx;
  if (!posee) return L_ ||= { nz, nx, z, x, o: Array(nz + 1).fill(0), e: Array(nz + 1).fill(0), s: Array(nx + 1).fill(0) }; // le décor n'est pas encore planté
  return L_ = { nz, nx, z, x, o: ligne(nz, (i, q) => [O + q, z(i)]), e: ligne(nz, (i, q) => [Ez(z(i)) + q, z(i)]), s: ligne(nx, (i, q) => [x(i), SU + q]) };
};
const lit = (T, u) => { u = clamp(u, 0, T.length - 1); const i = Math.min(T.length - 2, Math.floor(u)); return T[i] + (T[i + 1] - T[i]) * (u - i); };
// de combien on est dedans, et de quel côté se trouve la clôture la plus proche
export const dedans = (x, z) => { const c = cotes(), v = (SU - z) / (SU + 13.5) * c.nz, a = x - O - lit(c.o, v), b = Ez(z) + lit(c.e, v) - x, d = SU + lit(c.s, (x - O) / (E - O) * c.nx) - z, m = Math.min(a, b, d); return { d: m, k: m === d ? 'champs' : m === a ? 'bois' : 'plage' }; };

export function enclos(S, moi) {
  let g = null, omb = null, la = 0; const L = new Lot();
  const ecrit = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const k = c.getContext('2d'); k.fillStyle = '#e8b468'; k.fillRect(0, 0, 256, 128); k.strokeStyle = '#c98b4f'; k.lineWidth = 3; for (const y of [38, 84]) { k.beginPath(); k.moveTo(0, y); k.bezierCurveTo(80, y - 7, 170, y + 7, 256, y); k.stroke(); } k.font = '66px Titre,sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round'; k.lineWidth = 12; k.strokeStyle = '#5a3420'; k.strokeText('Bientôt', 128, 68); k.fillStyle = '#fff6e0'; k.fillText('Bientôt', 128, 68); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshLambertMaterial({ map: t }); };
  const dresse = () => {
    L_ = null; posee = 1; const c = cotes(), P = [], G = new THREE.Group(), tab = []; for (let i = c.nz; i > 0; i--) P.push([O + c.o[i], c.z(i)]); const co = [O + c.o[0], SU + c.s[0]]; P.push(co); for (let i = 1; i < c.nx; i++) P.push([c.x(i), SU + c.s[i]]); P.push([E + c.e[0], SU + c.s[c.nx]]); for (let i = 1; i <= c.nz; i++) P.push([Ez(c.z(i)) + c.e[i], c.z(i)]);
    const pied = ([x, z]) => lac(x, z) > -1.3, H = (x, z) => Math.max(haut(x, z), -.5), poteau = (x, z, i) => { L.bte(.14, .86, .14, BL, [x, H(x, z) + .34, z], { rr: .045, q: .6 }); L.sph(.105, BL, [x, H(x, z) + .8, z], { s: [1, .75, 1], n: 12, q: .6 }); };
    const libre = (x, z, r) => !HEURTE.some(h => Math.hypot(h[0] - x, h[1] - z) < h[2] + r);
    // les portillons d'abord : au milieu de chaque chemin
    const PO = [[O, 12.4], [-.55, SU], [E, 11.6]].map(([X, Z], n) => { let v = 1e9, o = 0; for (let i = 1; i < P.length; i++) { const x = (P[i - 1][0] + P[i][0]) / 2, z = (P[i - 1][1] + P[i][1]) / 2; if ((n === 1 ? Math.abs(x - X) : Math.abs(z - Z)) > 2.5 || (n === 1) !== (i > c.nz && i <= c.nz + c.nx) || n === 0 && i > c.nz || n === 2 && i <= c.nz) continue; const d = chemin(x, z); if (d < v) { v = d; o = i; } } return { i: o }; });
    for (let i = 0; i < P.length; i++) if (pied(P[i]) && libre(...P[i], .02)) poteau(...P[i], i);
    for (let i = 1; i < P.length; i++) {
      const [a, b] = P[i - 1], [u, w] = P[i]; if (!pied(P[i - 1]) || !pied(P[i])) continue; const x = (a + u) / 2, z = (b + w) / 2, l = Math.hypot(u - a, w - b), r = -Math.atan2(w - b, u - a), ha = H(a, b), hb = H(u, w), p = Math.atan2(hb - ha, l), y0 = (ha + hb) / 2, porte = PO.some(o => o.i === i);
      if (porte) {
        // le portillon : des planches à tête ronde, une écharpe, un arceau de feuilles et de fleurs, et l'écriteau
        L.dans([x, y0, z], [0, r, 0], 1, L => { const m = l / 2 - .1; for (let k = 0; k < 8; k++) { const q = -m + .1 + k * (2 * m - .2) / 7, h = .62 + .14 * Math.sin(k / 7 * Math.PI); L.bte(.135, h, .05, B1, [q, .06 + h / 2, 0], { rr: .022 }); L.sph(.067, B1, [q, .06 + h, 0], { s: [1, .7, .38], n: 10 }); } for (const y of [.22, .56]) L.bte(2 * m, .075, .045, BL, [0, y, -.05], { rr: .02, q: .6 }); L.bte(1.25, .07, .04, BL, [0, .39, -.052], { rr: .02, r: [0, 0, .27], q: .6 });
          for (const e of [1, -1]) L.cyl(.055, .065, 1.95, B1, [e * l / 2, .92, 0], { n: 12 }); const A = q => [Math.cos(q) * l / 2, 1.82 + Math.sin(q) * .62, 0]; L.tube(Array.from({ length: 9 }, (_, k) => A(Math.PI * k / 8)), .05, B1, { k: 22, n: 8 });
          for (let k = 0; k <= 12; k++) { const [X, Y] = A(Math.PI * k / 12), s = .13 + .035 * Math.sin(k * 2.7); L.boules([[X, Y, .02, s], [X + .1, Y + .05, -.05, s * .8], [X - .09, Y - .02, .06, s * .8]], .06, k % 2 ? '#5fa53a' : '#4f9a3a', { n: 14, q: .8, c2: '#93c950' }); if (k % 2 === 0) for (let j = 0; j < 2; j++) L.sph(.062, ['#f59bb8', '#fff6e6', '#ffc83a'][(k + j) % 3], [X + (j - .5) * .17, Y + .06 - j * .12, .15], { s: [1, 1, .6], n: 10, q: .5 }); }
          for (const e of [1, -1]) L.boules([[e * l / 2, .1, .12, .2], [e * (l / 2 + .2), .08, .05, .16]], .08, '#4f9a3a', { n: 14, q: .8, c2: '#93c950' }); });
        // l'écriteau se lit depuis le village
        const face = i > c.nz && i <= c.nz + c.nx, [sx, sz] = face ? [x, z] : b < w ? P[i - 2] : P[i + 1], sy = face ? y0 + 1.3 : H(sx, sz) + 1.32, t = new THREE.Mesh(new THREE.PlaneGeometry(.96, .48), null); t.position.set(sx, sy, sz + (face ? 0 : .1)); t.rotation.set(-.34, 0, 0); tab.push(t); L.dans([sx, sy, sz + (face ? 0 : .1)], [-.34, 0, 0], 1, L => { L.bte(1.06, .57, .05, B1, [0, 0, -.034], { rr: .024, seg: 2 }); }); if (!face) L.cyl(.055, .065, 1.5, B1, [sx, H(sx, sz) + .7, sz - .02], { n: 12 }); else for (const e of [1, -1]) L.cyl(.014, .014, .75, '#8a5a3c', [x + e * .36, y0 + 1.85, z - .04], { n: 6 });
        continue;
      }
      if (!libre(x, z, -.25)) { /* un gros tronc ou un mur tient déjà la place */ if (HEURTE.some(h => h[2] > .7 && Math.hypot(h[0] - x, h[1] - z) < h[2] * .6)) continue; }
      for (const y of [.26, .54]) L.bte(l, .085, .055, BL, [x, y0 + y, z], { rr: .026, r: [0, r, p], q: .62 });
      // des touffes et des fleurs au pied, par bouquets
      const f = Math.sin(i * 1.7) + Math.sin(i * .63 + 1); if (f > .45 && lac(x, z) > .9 && chemin(x, z) > .7) { L.boules([[x, y0 + .12, z + .2, .2], [x + .22, y0 + .1, z + .12, .16], [x - .2, y0 + .09, z + .17, .16]], .1, '#57a03a', { n: 14, q: .8, c2: '#93c950' }); for (let k = 0; k < 5; k++) L.sph(.055, i % 3 ? k % 2 ? '#f59bb8' : '#fff6e6' : k % 2 ? '#ffc83a' : '#fff6e6', [x + Math.cos(k * 1.25) * .2, y0 + .29 + .03 * (k % 2), z + .2 + Math.sin(k * 1.25) * .11], { s: [1, .7, 1], n: 9, q: .5 }); }
    }
    const q = L.geo(); L.vide(); moi.tasse(q); q.computeBoundingSphere(); const m = new THREE.Mesh(q, moi.mat); m.castShadow = m.receiveShadow = true; G.add(m); const mt = ecrit(); for (const t of tab) { t.material = mt; t.receiveShadow = true; G.add(t); } S.add(G); omb = moi.ombre(m); moi.cache(G); g = G; la = 1; return G;
  };
  let sage = 0; const DIT = { bois: 'Le chemin du bois ouvrira plus tard.', champs: 'Le chemin des champs ouvrira plus tard.', plage: 'Le chemin de la plage ouvrira plus tard.' };
  return {
    // on : la clôture est là. pousse : le joueur avance contre elle
    maj(dt, on, x, z, pousse) { if (on && !g) dresse(); if (g && la !== +on) { la = +on; g.visible = on; omb(on); } sage -= dt; if (!on || !pousse || sage > 0) return; const q = dedans(x, z); if (q.d < .62) { sage = 7; moi.annonce('Bientôt !', DIT[q.k]); } },
    get la() { return g; }
  };
}
