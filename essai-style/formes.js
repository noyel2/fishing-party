// Formes simples et rondes. Tout le décor immobile est réuni en un seul objet : un seul dessin par image.
import * as THREE from './lib/three.module.min.js';
import { RoundedBoxGeometry } from './lib/RoundedBoxGeometry.js';
export { THREE };
export const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, lisse = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let g0 = 11; export const alea = () => (g0 = g0 * 16807 % 2147483647) / 2147483647; export const graine = n => { g0 = n; }, etat = () => g0;
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const E = new THREE.Euler(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), M = new THREE.Matrix4(), NM = new THREE.Matrix3(), v = new THREE.Vector3(), C = new THREE.Color();
// o : { p, r, s, q:rugosité, m:métal, e:lueur la nuit, c2 + axe : dégradé du bas vers le haut }
// réunit les sommets identiques
function soude(g) { const p = g.attributes.position, n = g.attributes.normal, m = new Map(), P = [], N = [], I = [], r = x => Math.round(x * 5e3); for (let i = 0; i < p.count; i++) { const k = [r(p.getX(i)), r(p.getY(i)), r(p.getZ(i)), Math.round(n.getX(i) * 40), Math.round(n.getY(i) * 40), Math.round(n.getZ(i) * 40)].join(); let j = m.get(k); if (j === undefined) { j = P.length / 3; m.set(k, j); P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); } I.push(j); } const a = [], G = new THREE.BufferGeometry(); for (let i = 0; i < I.length; i += 3) if (I[i] !== I[i + 1] && I[i + 1] !== I[i + 2] && I[i] !== I[i + 2]) a.push(I[i], I[i + 1], I[i + 2]); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setIndex(a); return G; }
// quelle matière selon la couleur et la rugosité : [genre, taille, force]
const BOIS = new Set(['#c98b4f', '#c08045', '#d29a5e', '#7d4f30', '#96602f', '#a56b38', '#b87a42', '#c28748', '#d9a566', '#e2b67c', '#8a5230', '#6b3a22']), PEINT = new Set(['#cf4430', '#d94f36', '#b93a29', '#2f8088']), MUR = new Set(['#f1dfbd', '#a8a098', '#b7a698', '#8c7c72', '#8f8a86']);
const sombre = c => { const k = new THREE.Color(c).getHSL({}, THREE.SRGBColorSpace); return k.l < .42 && k.h > .36; };
const genre = (c, o) => o.t || (BOIS.has(c) ? [1, .62, .34] : PEINT.has(c) ? [1, .5, .13] : MUR.has(c) ? [2, c === '#f1dfbd' ? 3 : 1, .8] : (o.q || 0) >= .77 && typeof c === 'string' ? [2, sombre(c) ? 2 : 0, 1] : [0, 1, 0]);
// déforme un tour de potier selon l'angle : racines, branches, neige qui retombe (def : angle, rayon, hauteur → rayon, hauteur)
function deforme(g, def, m) {
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(x, z), [r, y] = def(a, Math.hypot(x, z), p.getY(i)); p.setXYZ(i, Math.sin(a) * r, y, Math.cos(a) * r); }
  g.computeVertexNormals(); const N = g.attributes.normal, d = p.count - m; for (let j = 0; j < m; j++) { v.set(N.getX(j) + N.getX(d + j), N.getY(j) + N.getY(d + j), N.getZ(j) + N.getZ(d + j)).normalize(); N.setXYZ(j, v.x, v.y, v.z); N.setXYZ(d + j, v.x, v.y, v.z); } return g;
}
export class Lot {
  constructor() { this.fin = 1; this.p = []; this.n = []; this.c = []; this.s = []; this.t = []; this.r = []; this.nb = 0; this.i = []; this.T = new THREE.Matrix4(); }
  dans(p = [0, 0, 0], r = [0, 0, 0], s = 1, f) { const old = this.T.clone(); this.T.multiply(M.compose(P.set(...p), Q.setFromEuler(E.set(...r)), S.set(s, s, s))); f(this); this.T.copy(old); return this; }
  add(g, col, o = {}) {
    if (!g.index) g = soude(g);
    const b = this.p.length / 3, sc = o.s === undefined ? [1, 1, 1] : typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s, r = o.r || [0, 0, 0];
    M.compose(P.set(...(o.p || [0, 0, 0])), Q.setFromEuler(E.set(...r)), S.set(...sc)); M.premultiply(this.T); NM.getNormalMatrix(M);
    const p = g.attributes.position, n = g.attributes.normal; g.computeBoundingBox(); const bb = g.boundingBox, a = C.set(typeof col === 'function' ? '#fff' : col).clone(), z = o.c2 ? new THREE.Color(o.c2) : null, t = new THREE.Color(), [gk, gs, gf] = genre(col, o), dx = (this.nb++ * .377) % 1, dy = (this.nb * .619) % 1, X = bb.max.x - bb.min.x, Y = bb.max.y - bb.min.y, Z = bb.max.z - bb.min.z, ax = X >= Y && X >= Z ? 0 : Y >= Z ? 1 : 2, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      if (typeof col === 'function') t.set(col(p.getX(i), p.getY(i), p.getZ(i))); else { t.copy(a); if (z) t.lerp(z, lisse(0, 1, (p.getY(i) - bb.min.y) / (bb.max.y - bb.min.y || 1))); }
      // les coordonnées suivent la forme : le bois va dans le sens de la longueur
      { const x = p.getX(i) * sc[0], y = p.getY(i) * sc[1], z = p.getZ(i) * sc[2]; if (gk === 1) { const l = ax === 0 ? x : ax === 1 ? y : z, a = ax === 0 ? y + z : ax === 1 ? x + z * .8 : x + y; this.t.push(l * gs + dx, a * gs * 1.4 + dy, 1, gf); } else if (gk === 2) this.t.push(gs, 0, 2, gf); else if (uv && gk > 2) this.t.push(uv.getX(i) * gs[0], uv.getY(i) * gs[1], gk, gf); else this.t.push(0, 0, 0, 0); }
      // arêtes un peu usées, plus claires
      if (o.use) { const N = Math.max(Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))); if (N < .97) t.lerp(new THREE.Color('#ffe9c4'), o.use); }
      v.fromBufferAttribute(p, i).applyMatrix4(M); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(NM).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(t.r, t.g, t.b); this.s.push(o.q ?? .5, o.m ?? 0, o.e ?? 0, 1);
    }
    { const k = Math.max(X * sc[0], Y * sc[1], Z * sc[2]) * Math.cbrt(Math.abs(this.T.determinant())); this.r.push(this.i.length, k); } // où commence cette pièce, et sa taille
    const f = M.determinant() < 0; if (g.index) for (let k = 0; k < g.index.count; k += 3) { const x = g.index.getX(k) + b, y = g.index.getX(k + 1) + b, w = g.index.getX(k + 2) + b; f ? this.i.push(x, w, y) : this.i.push(x, y, w); } else for (let k = 0; k < p.count; k += 3) f ? this.i.push(b + k, b + k + 2, b + k + 1) : this.i.push(b + k, b + k + 1, b + k + 2);
    return this;
  }
  // recopie un modèle déjà construit : un arbre se calcule une fois, puis se plante partout
  colle(T, x, y, z, a = 0, s = 1, t = null) { const b = this.p.length / 3, c = Math.cos(a), n = Math.sin(a), P = T.p, N = T.n, C = T.c, I = T.i, i0 = this.i.length; for (let i = 0; i < P.length; i += 3) { const X = P[i], Z = P[i + 2]; this.p.push(x + (X * c + Z * n) * s, y + P[i + 1] * s, z + (Z * c - X * n) * s); this.n.push(N[i] * c + N[i + 2] * n, N[i + 1], N[i + 2] * c - N[i] * n); t ? this.c.push(C[i] * t[0], C[i + 1] * t[1], C[i + 2] * t[2]) : this.c.push(C[i], C[i + 1], C[i + 2]); } for (const v of T.s) this.s.push(v); for (const v of T.t) this.t.push(v); for (const v of I) this.i.push(b + v); for (let k = 0; k < T.r.length; k += 2) this.r.push(T.r[k] + i0, T.r[k + 1] * s); return this; }
  bte(w, h, d, c, p, o = {}) { const r = Math.min(o.rr ?? .06, w / 2.01, h / 2.01, d / 2.01); return this.add(new RoundedBoxGeometry(w, h, d, o.seg || (Math.min(w, h, d) < .16 ? 1 : 2), r), c, { use: BOIS.has(c) ? .2 : PEINT.has(c) ? .13 : 0, ...o, p }); }
  // moins de facettes pour ce qu'on voit toujours de loin (fin < 1)
  f(n) { return this.fin === 1 ? n : Math.max(Math.min(n, 7), Math.round(n * this.fin)); }
  sph(r, c, p, o = {}) { const n = this.f(o.n || (r < .08 ? 10 : r < .25 ? 16 : 28)); return this.add(new THREE.SphereGeometry(r, n, Math.ceil(n * .7)), c, { ...o, p }); }
  cap(r, l, c, p, o = {}) { return this.add(new THREE.CapsuleGeometry(r, l, this.fin < 1 ? 3 : 4, this.f(o.n || 12)), c, { ...o, p }); }
  cyl(a, b, h, c, p, o = {}) { return this.tour([[0, 0], [b - .02, 0], [b, .02], [a, h - .02], [a - .02, h], [0, h]].map(q => [q[0], q[1] - h / 2]), c, { doux: 0, n: o.n || 22, ...o, p }); }
  tore(R, r, c, p, o = {}) { return this.add(new THREE.TorusGeometry(R, r, this.f(10), this.f(o.n || 30), o.arc || TAU), c, { ...o, p }); }
  // tour de potier
  tour(pts, c, o = {}) { let q = pts.map(a => new THREE.Vector2(Math.max(a[0], .0001), a[1])); if (o.doux !== 0) q = new THREE.CatmullRomCurve3(q.map(a => new THREE.Vector3(a.x, a.y, 0)), false, 'catmullrom', .35).getPoints(Math.round(pts.length * (o.k || this.k || 4) * (this.fin === 1 ? 1 : Math.min(1, this.fin * 1.15)))).map(a => new THREE.Vector2(Math.max(a.x, .0001), a.y)); const g = new THREE.LatheGeometry(q, this.f(o.n || 30)); return this.add(o.def ? deforme(g, o.def, q.length) : g, c, o); }
  // une surface libre : F(u, v) donne le point, u et v de 0 à 1
  nappe(F, nu, nv, c, o = {}) { const P = [], I = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { P.push(...F(i / nu, j / nv)); if (i < nu && j < nv) { const a = i * (nv + 1) + j; I.push(a, a + nv + 1, a + 1, a + 1, a + nv + 1, a + nv + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); if (o.toile) { /* une toile fine : la lumière du dessus la traverse */ const n = g.attributes.normal; for (let i = 0; i < n.count; i++) if (n.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); } return this.add(g, c, o); }
  tube(pts, r, c, o = {}) { const k = new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a))); return this.add(new THREE.TubeGeometry(k, this.f(o.k || 20), r, this.f(o.n || 10)), c, o); }
  // boules fondues ensemble : feuillages, rochers, nuages
  boules(B, k, c, o = {}) {
    let W = 0; const m = [0, 0, 0]; for (const b of B) { const w = b[3] ** 3; W += w; for (let i = 0; i < 3; i++) m[i] += b[i] * w; } m.forEach((x, i) => m[i] = x / W); if (o.o) m.splice(0, 3, ...o.o);
    const f = (x, y, z) => { let d = 1e9; for (const b of B) d = smin(d, Math.hypot(x - b[0], (y - b[1]) / (b[4] || 1), z - b[2]) - b[3], k); return d; }, R = Math.max(...B.map(b => Math.hypot(b[0] - m[0], b[1] - m[1], b[2] - m[2]) + b[3])) + .1, n = this.f(o.n || 34), g = new THREE.SphereGeometry(1, n, Math.round(n * .66)), p = g.attributes.position, N = g.attributes.normal, e = R * .004;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let t = R; for (let j = 0; j < 60; j++) { const d = f(m[0] + x * t, m[1] + y * t, m[2] + z * t); if (d < .0008 * R) break; t -= d * .8; if (t < 0) { t = 0; break; } } const X = m[0] + x * t, Y = m[1] + y * t, Z = m[2] + z * t, d = f(X, Y, Z); p.setXYZ(i, X, Y, Z); v.set(f(X + e, Y, Z) - d, f(X, Y + e, Z) - d, f(X, Y, Z + e) - d).normalize(); N.setXYZ(i, v.x, v.y, v.z); }
    return this.add(g, c, o);
  }
  // une fois posé, il ne sert plus : sa mémoire est rendue
  vide() { for (const k of ['p', 'n', 'c', 's', 't', 'i', 'r']) this[k] = []; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(this.s, 4)); g.setAttribute('aT', new THREE.Float32BufferAttribute(this.t, 4)); g.setIndex(this.i); g.userData.r = this.r; for (const k of 'pncstri') this[k] = []; /* le brouillon est rendu tout de suite */ return g; }
}
