// La carte : eaux, relief, chemins et zones de l'île. Tout est calculé, rien n'est chargé
const T3 = THREE, V3 = T3.Vector3, C = s => new T3.Color(s);
// tout ce qu'une ambiance peut changer, partagé par toutes les matières (voir look.js)
const LK = (() => { const c = () => ({ value: C('#fff') }), v = x => ({ value: x }); return { lkA: c(), lkB: c(), lkF: v(1), lkW: c(), lkI: v(1), lkG0: c(), lkG1: c(), lkG: v(0), lkSn: v(0), lkFo: c(), lkLi: c(), lkRt: c(), lkDot: v(.5), lkSat: v(1), lkPx: v(3), lkD: v(0), lkN: v(0), lkC: v(1), lkE: v(0), uMo: v(null), uPj: v(new V3(0, 0, 1)), lkP: v([0, 1, 2, 3].map(() => new T3.Vector4(0, -99, 0, 0))), lkQ: v([0, 1, 2, 3].map(() => C('#ffb060'))), lkJ: v(new V3(1e5, 1e5, 0)), kTop: c(), kHor: c(), kWarm: c(), kWa: v(.55), kLit: c(), kSh: c(), kCl: v(1), kSc: c(), kSz: v(1), kSd: v(new V3(-.55, .62, .5).normalize()), kSt: v(0) }; })();
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const rnd = (a = 1, b = 0) => a + Math.random() * (b - a);
let seed = 7; const sr = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const EYE = new V3(0, 2.55, 0), SUN = new V3(-.55, .62, .5).normalize();

const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}
const fbm = (x, y, n = 4) => { let a = .5, s = 0; while (n--) { s += a * noise(x, y); x = x * 2.03 + 7; y = y * 2.03 + 3; a *= .5; } return s; };


// ---------- zones : couleur du sol, relief, lumière, profondeur ----------
// x, z, r : où et jusqu'où · c : herbe · s : rive · rel : relief · prof : fond en mètres (pour la pêche au bouchon)
const ZONES = {
  lac: { n: 'Lac du Réveil', x: 0, z: -45, r: 95, amb: 'jour', c: [.42, .74, .13], s: [.93, .72, .38], rel: .4, prof: 12, d: 'Calme, profond, parfait pour débuter' },
  village: { n: 'Trifouilly-les-Flots', x: 8, z: 62, r: 46, amb: 'jour', c: [.46, .76, .16], s: [.93, .72, .38], rel: 0, prof: 6, eau: 'riviere', d: 'Boutiques, garage et ragots' },
  riviere: { n: 'La Zigzague', x: 104, z: 45, r: 62, amb: 'jour', c: [.36, .7, .14], s: [.8, .66, .42], rel: .45, prof: 4, d: 'Du courant et des poissons nerveux' },
  marais: { n: 'Marais Glouglou', x: -205, z: 60, r: 82, amb: 'brume', c: [.2, .36, .06], s: [.3, .24, .11], rel: .12, prof: 5, d: 'Ça fait des bulles, et pas que l’eau' },
  glace: { n: 'Lac Glagla', x: -75, z: -215, r: 92, amb: 'hiver', c: [.86, .92, 1], s: [.62, .74, .9], rel: 1.5, prof: 30, d: 'Très froid, très profond' },
  canyon: { n: 'Canyon Rouille', x: 190, z: -60, r: 84, amb: 'automne', c: [.78, .27, .09], s: [.9, .5, .2], rel: .9, prof: 9, d: 'Eau tiède, carapaces et gros costauds' },
  lagon: { n: 'Lagon Paréo', x: 205, z: 150, r: 84, amb: 'lagon', c: [.4, .7, .17], s: [1, .86, .56], rel: .1, prof: 8, d: 'Des couleurs partout et des dents aussi' },
  grotte: { n: 'Grotte Chuchote', x: 95, z: -235, r: 40, amb: 'nuit', c: [.2, .22, .42], s: [.3, .32, .55], rel: .3, prof: 45, d: 'Personne n’a jamais vu le fond' },
  port: { n: 'Port Bigorneau', x: 14, z: 222, r: 58, amb: 'jour', c: [.5, .74, .2], s: [.96, .8, .5], rel: .1, prof: 18, d: 'La mer, les mouettes, le capitaine' },
  phare: { n: 'Île du Phare', x: 150, z: 370, r: 74, amb: 'couchant', c: [.5, .7, .2], s: [.95, .8, .55], rel: .5, prof: 80, d: 'Le grand large commence ici' },
  bizarre: { n: 'Île Pas Normale', x: -395, z: 130, r: 82, amb: 'neon', c: [.25, .13, .42], s: [.9, .4, .62], rel: .5, prof: 66, d: 'Les poissons y ont de drôles d’idées' },
  mer: { n: 'La Grande Bleue', x: 9999, z: 9999, r: 1, amb: 'jour', c: [.46, .74, .18], s: [.98, .82, .52], rel: .55, prof: 40, d: 'Plein d’eau, plein de monde dessous' },
};
const ZL = Object.keys(ZONES); for (const k of ZL) ZONES[k].id = k;
// zone où l'on se trouve : la plus serrée autour du point, sinon la mer ou le lac
function zone(x, z) { let b = null, m = 1; for (const k of ZL) { const q = ZONES[k], d = Math.hypot(x - q.x, z - q.z) / q.r; if (d < m) { m = d; b = k; } } return b || (cote(x, z) < 12 ? 'mer' : 'campagne'); }
const CAMP = { n: 'La campagne', amb: 'jour', c: [.4, .72, .13], s: [.93, .75, .42], rel: .24, prof: 6, id: 'campagne' };
const zinfo = k => ZONES[k] || CAMP;

// ---------- lignes : rivières et chemins, en courbes découpées ----------
const courbe = (P, n) => { const c = new T3.CatmullRomCurve3(P.map(p => new V3(p[0], 0, p[1]))), o = new Float32Array((n + 1) * 2); for (let i = 0; i <= n; i++) { const q = c.getPoint(i / n); o[i * 2] = q.x; o[i * 2 + 1] = q.z; } let a = 1e9, b = -1e9, e = 1e9, f = -1e9; for (let i = 0; i <= n; i++) { a = Math.min(a, o[i * 2]); b = Math.max(b, o[i * 2]); e = Math.min(e, o[i * 2 + 1]); f = Math.max(f, o[i * 2 + 1]); } return { o, n, a, b, e, f }; };
function dl(L, x, z, max) { // distance à une courbe, sans racine tant que possible
  if (x < L.a - max || x > L.b + max || z < L.e - max || z > L.f + max) return max; const o = L.o; let m = max * max;
  for (let i = 0; i < L.n; i++) { const ax = o[i * 2], az = o[i * 2 + 1], bx = o[i * 2 + 2] - ax, bz = o[i * 2 + 3] - az, px = x - ax, pz = z - az, l = bx * bx + bz * bz; let t = (px * bx + pz * bz) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = px - bx * t, dz = pz - bz * t, d = dx * dx + dz * dz; if (d < m) m = d; }
  return Math.sqrt(m);
}
const RIV = [[courbe([[48, -35], [88, -14], [99, 22], [90, 60], [112, 95], [150, 120], [178, 145]], 26), 8.5], [courbe([[-52, -192], [-32, -152], [-14, -98]], 9), 6.5], [courbe([[215, 158], [262, 176], [330, 196]], 8), 9]];
// petits étangs perdus dans la nature
const MARES = [[-62, 128, 17, 12], [112, 158, 15, 12], [205, -178, 19, 14], [10, -262, 17, 13], [-178, -72, 20, 14], [-160, 165, 16, 13], [262, 60, 14, 12]];
const CHEMINS = [
  [[0, 6], [3, 30], [8, 62]], [[8, 62], [22, 112], [8, 165], [16, 262]], [[8, 62], [50, 55], [80, 38], [112, 33], [134, 14], [158, -20]],
  [[112, 33], [142, 62], [178, 84], [204, 104]], [[8, 62], [-50, 64], [-110, 48], [-150, 58]], [[-50, 64], [-88, 10], [-96, -60], [-84, -125], [-78, -174]], [[-84, -125], [-28, -144], [22, -150], [72, -172], [95, -206], [95, -222]],
].map(p => courbe(p, p.length * 5));
const chemin = (x, z) => { let m = 9; for (const c of CHEMINS) m = Math.min(m, dl(c, x, z, 9)); return m; };

// ---------- distance à la rive : positive dans l'eau ----------
const EMAX = 70; // au-delà, la distance ne compte plus
function cote(x, z) { // positif sur la terre
  const r = Math.hypot(x, z + 60); let t = -99;
  if (r < 440) t = 292 + (fbm(x * .007 + 3.1, z * .007 + 8.2, 2) - .37) * 150 - r + 62 * smooth(125, 45, Math.hypot(x - 215, z - 170)) + 60 * smooth(130, 50, Math.hypot(x + 225, z - 60));
  let q = Math.hypot(x - 150, z - 370); if (q < 150) t = Math.max(t, 44 - q + (noise(x * .03, z * .03) - .5) * 26);
  q = Math.hypot(x + 395, z - 130); if (q < 160) t = Math.max(t, 50 - q + (noise(x * .03 + 7, z * .03) - .5) * 34);
  return t + (noise(x * .06, z * .06) - .5) * 6;
}
function lake(x, z) {
  let d = Math.max(-EMAX, -cote(x, z)); if (d > 40) return d; let q;
  if (Math.abs(x) < 165 && z > -205 && z < 105) { // le lac du départ
    let h = (1 - Math.hypot(x / 62, (z + 50) / 56)) * 52 + (fbm(x * .06 + 9, z * .06) - .47) * 9;
    h = Math.min(h, Math.hypot((x + 34) / 1.5, z + 33) - 8.5 + (noise(x * .2, z * .2) - .5) * 3); q = Math.hypot(x - 4, z + 57) - 5.2 + (noise(x * .3, z * .3) - .5) * 1.6; h = Math.min(h, q); d = Math.max(d, h);
  }
  for (const [L, w] of RIV) d = Math.max(d, w - dl(L, x, z, EMAX + w) + (noise(x * .11, z * .11) - .5) * 3);
  q = Math.hypot(x + 205, z - 60); if (q < 62 + EMAX) d = Math.max(d, Math.min(64 - q, (fbm(x * .05 + 5, z * .05 + 2, 2) - .31) * 30));
  q = Math.hypot((x + 75) / 46, (z + 215) / 32); if (q < 4) d = Math.max(d, (1 - q) * 36 + (noise(x * .08, z * .08) - .5) * 7);
  q = Math.hypot((x - 192) / 38, (z + 62) / 27); if (q < 4) d = Math.max(d, (1 - q) * 30 + (noise(x * .09 + 4, z * .09) - .5) * 8);
  q = Math.hypot((x - 205) / 54, (z - 152) / 40); if (q < 3.2) d = Math.max(d, (1 - q) * 44 + (noise(x * .07, z * .07) - .5) * 9);
  q = Math.hypot((x - 95) / 17, (z + 240) / 13); if (q < 6) d = Math.max(d, (1 - q) * 14.5 + (noise(x * .2, z * .2) - .5) * 2);
  for (const m of MARES) { q = Math.hypot((x - m[0]) / m[2], (z - m[1]) / m[3]); if (q < 7.5) d = Math.max(d, (1 - q) * m[3] * .95 + (noise(x * .16, z * .16) - .5) * 4); }
  return d;
}
// anneaux de falaises : une seule entrée, là où passe le chemin
const MURS = [[190, -60, 78, 15], [95, -235, 33, 15]];
const plat = (x, z) => Math.max(smooth(50, 34, Math.hypot(x - 8, z - 62)), smooth(38, 28, Math.hypot(x - 95, z + 235)), smooth(40, 24, Math.hypot(x - 14, z - 215)));
function relief(x, z) { let s = .001, r = .95 * .001; let reste = 1; for (const k of ZL) { const q = ZONES[k], d = Math.hypot(x - q.x, z - q.z) / q.r; if (d < 1.35) { const w = smooth(1.35, .7, d); s += w; r += w * q.rel; reste = Math.min(reste, 1 - w); } } return lerp(r / s, .24, reste); }
function ground(x, z, d = lake(x, z)) {
  if (d > 0) return -Math.min(3.6, .1 + d * .3) + (noise(x * .5, z * .5) - .5) * .12 * Math.min(1, d);
  const e = -d, ch = smooth(7.5, 2.2, chemin(x, z)), p = plat(x, z), m = (1 - ch * .75) * (1 - p);
  let h = Math.min(e * .28, .75 + e * .03) + fbm(x * .12, z * .12, 3) * Math.min(1.2, e * .12) * (1 - Math.max(ch * .8, p * .85));
  let g = Math.max(0, e - 14); if (g) { g *= .42 * (.55 + fbm(x * .02, z * .02, 3)) * relief(x, z); const c = smooth(105, 80, Math.hypot(x - 190, z + 60)); if (c) { const t = g / 5, i = Math.floor(t); g = lerp(g, (i + smooth(.35, .75, t - i)) * 5, c); } h += g * m; }
  for (const [mx, mz, r, H] of MURS) { const q = Math.hypot(x - mx, z - mz), k = smooth(r - 4, r, q) * smooth(r + 16, r + 6, q); if (k) h += k * H * (.75 + noise(x * .09, z * .09) * .6) * (1 - ch) * Math.min(1, e * .25); }
  return h;
}
// mélange des couleurs de sol
function teinte(x, z, o) {
  let s = 0; o[0] = o[1] = o[2] = o[3] = o[4] = o[5] = 0; const j = (noise(x * .05 + 3, z * .05) - .5) * .25; for (const k of ZL) { const q = ZONES[k], d = Math.hypot(x - q.x, z - q.z) / q.r + j; if (d < 1.2) { const w = smooth(1.2, .92, d) + 1e-4; s += w; for (let i = 0; i < 3; i++) { o[i] += q.c[i] * w; o[i + 3] += q.s[i] * w; } } }
  const r = Math.max(0, 1 - s); s += r; for (let i = 0; i < 3; i++) { o[i] = (o[i] + CAMP.c[i] * r) / s; o[i + 3] = (o[i + 3] + CAMP.s[i] * r) / s; } return o;
}
// ---------- sols posés : pontons, ponts, planchers ----------
const PLATS = []; // x, z, ry (l'axe long suit -Z tourné de ry), w, l, y ou f(0..1)
const surPlat = (x, z) => { let b = null; for (const p of PLATS) { const dx = x - p.x, dz = z - p.z; if (Math.abs(dx) > 30 || Math.abs(dz) > 30) continue; const c = Math.cos(p.ry), s = Math.sin(p.ry), u = dx * c - dz * s, v = dx * s + dz * c; if (Math.abs(u) < p.w / 2 && Math.abs(v) < p.l / 2) { const y = p.f ? p.f(v / p.l + .5) : p.y; if (!b || y > b.y) b = { p, y }; } } return b; };
const sol = (x, z) => { const p = surPlat(x, z), g = ground(x, z); return p && p.y > g - .3 ? Math.max(p.y, g) : g; };
