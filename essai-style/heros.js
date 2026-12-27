// Le petit pêcheur et sa prise : des figurines lisses.
import { THREE, Lot, TAU, lisse, lerp } from './formes.js';
import { matiere } from './rendu.js';
const PEAU = '#f0b48a', V = THREE.Vector2;
export function heros() {
  const m = matiere({ perso: 1 }), G = new THREE.Group(), pc = (f, par = G, p = [0, 0, 0]) => { const L = new Lot(); f(L); const o = new THREE.Mesh(L.geo(), m); o.receiveShadow = true; o.position.set(...p); par.add(o); return o; };
  const ombre = o => { const s = o.geometry.attributes.aS, n = o.geometry.attributes.normal; for (let i = 0; i < s.count; i++) s.setW(i, .62 + .38 * lisse(-1, .5, n.getY(i))); return o; };
  const corps = ombre(pc(L => {
    L.tour([[0, .3], [.17, .3], [.225, .36], [.235, .48], [.215, .62], [.17, .74], [.09, .8], [0, .81]], (x, y) => y > .575 ? (Math.floor(y * 22) % 2 ? '#fff4dc' : '#2f8a8f') : '#ef7f2e', { q: .72, n: 40, t: [3, [3, 2], .16] });
    for (const s of [1, -1]) { L.bte(.075, .34, .03, '#ef7f2e', [s * .1, .62, .165], { rr: .015, r: [-.33, 0, s * -.04], q: .7 }); L.sph(.026, '#ffd45c', [s * .1, .56, .215], { m: 1, q: .28, s: [1, 1, .5] }); L.bte(.07, .36, .03, '#ef7f2e', [s * .09, .63, -.17], { rr: .015, r: [.32, 0, s * .1], q: .7 }); }
    L.bte(.2, .14, .04, '#e2701f', [0, .45, .225], { rr: .02, q: .72 });
  }));
  const tete = ombre(pc(L => {
    L.sph(.345, PEAU, [0, .3, 0], { s: [1.03, .95, .97], n: 44, q: .5 }); for (const s of [1, -1]) { L.sph(.075, PEAU, [s * .345, .27, 0], { s: [.6, 1, .9], q: .5 }); L.sph(.047, '#201a1e', [s * .125, .285, .3], { s: [.86, 1.25, .5], r: [0, s * .36, 0], q: .08, n: 20 }); L.sph(.014, '#ffffff', [s * .125 + .014, .312, .325], { e: 0, q: .2, n: 10 }); L.sph(.06, '#ee8262', [s * .205, .19, .262], { s: [1, .62, .25], r: [.1, s * .66, 0], q: .6 }); L.cap(.013, .055, '#5b2f1c', [s * .13, .388, .298], { r: [-.25, 0, Math.PI / 2 - s * .14], q: .7, n: 8 }); }
    L.sph(.05, '#ea9c74', [0, .225, .335], { s: [1.1, .9, .9], q: .42 }); L.tube([[-.075, .15, .303], [-.035, .127, .317], [.035, .127, .317], [.075, .15, .303]], .0105, '#8e3f2c', { q: .5, k: 14, n: 8 });
    // cheveux et bonnet
    const h = []; for (let i = 0; i < 9; i++) { const a = Math.PI * (.93 + i / 8 * 1.14); h.push([Math.cos(a) * .3, .3 + (i % 2) * .025, Math.sin(a) * .29 + .0, .105]); } L.boules([[0, .33, -.06, .33], ...h], .07, '#6b3a22', { q: .6, n: 48, o: [0, .32, -.05] }); for (const s of [1, -1]) L.sph(.085, '#6b3a22', [s * .285, .385, .15], { s: [.7, 1.1, .9], q: .6 });
    L.tour([[.352, .4], [.366, .43], [.355, .52], [.29, .63], [.16, .7], [0, .72]], '#d8412f', { q: .74, n: 44, r: [-.1, 0, 0], t: [3, [4, 1.1], .42] }); L.tore(.35, .055, '#f5e6c8', [0, .425, .012], { r: [Math.PI / 2 - .1, 0, 0], q: .82, n: 44, s: [1, 1, 1.15], t: [3, [.6, 5], .22] }); L.sph(.09, '#f5e6c8', [0, .73, -.075], { q: .85, n: 24 });
  }, G, [0, .75, 0]));
  const bras = [1, -1].map(s => ombre(pc(L => { L.cap(.068, .19, '#2f8a8f', [0, -.12, 0], { q: .72 }); L.cyl(.073, .073, .05, '#fff4dc', [0, -.235, 0], { q: .72 }); L.sph(.078, PEAU, [0, -.31, .01], { s: [.92, 1.05, 1], q: .5 }); L.cap(.026, .035, PEAU, [-s * .055, -.295, .045], { r: [.5, 0, -s * .5], q: .5, n: 10 }); }, G, [s * .215, .7, 0])));
  const jambes = [1, -1].map(s => ombre(pc(L => { L.cap(.092, .1, '#ef7f2e', [0, -.08, 0], { q: .72 }); L.cyl(.1, .1, .07, '#f5e6c8', [0, -.175, 0], { q: .7 }); L.boules([[0, -.27, -.01, .095], [0, -.29, .085, .085]], .08, '#4b3a7c', { q: .35, n: 22 }); L.bte(.19, .04, .29, '#2e2450', [0, -.345, .035], { rr: .02, q: .5 }); }, G, [s * .11, .37, 0])));
  // la course : petits pas très vifs, buste penché, bras qui pompent, tête souple, freinage en glissade
  let ph = 0, al = 0, pen = 0, vp = 0, tw = 0, frein = 0, va = 0, rou = 0; const H = { g: G, x: 0, y: 0, z: 0, cap: 0, pied: 0,
    maj(dt, v, t, vir = 0) {
      const E = r => 1 - Math.exp(-dt * r); al += (v - al) * E(v > al ? 16 : 11); if (al < .004) al = 0; const p0 = Math.floor(ph / Math.PI); const cad = 19 - 4 * Math.max(0, Math.min(1, (dt - .018) / .012)); ph += dt * (al > .02 ? 7 + (cad - 7) * al : 0); // pas moins serrés quand il y a peu d'images : chaque pas reste lisible
      H.pied = al > .35 && Math.floor(ph / Math.PI) !== p0 ? (p0 % 2 ? 1 : -1) : 0;
      const acc = (v - va) / Math.max(dt, .001); va = v; frein += (Math.max(0, Math.min(1, -acc * .06)) - frein) * E(v < .1 ? 9 : 14); // élan de la tête et du buste : un ressort
      const but = al * .4 - frein * .45; vp += ((but - pen) * 190 - vp * 15) * dt; pen += vp * dt; rou += (Math.max(-.32, Math.min(.32, -vir * .045 * al)) - rou) * E(12); tw = Math.sin(ph) * al;
      const r = Math.sin(t * 1.9) * (1 - al), haut = (.5 - .5 * Math.cos(ph * 2)) * .07 * al, ecr = Math.cos(ph * 2) * .028 * al;
      jambes.forEach((j, i) => { const f = ph + (i ? Math.PI : 0), s = Math.sin(f), c = Math.cos(f); j.rotation.set(-s * 1.05 * al - pen * .55, 0, 0); j.position.set((i ? -1 : 1) * .1, .37 + (.5 + .5 * c) ** 2 * .11 * al + haut * .35, -s * .03 * al); });
      bras.forEach((b, i) => { const k = i ? 1 : -1, s = Math.sin(ph) * k; b.rotation.set(-s * 1.15 * al - al * .35 - frein * .5, 0, (i ? -1 : 1) * (.24 + al * .16 + frein * .5 + r * .025)); b.position.y = .7 + haut; });
      corps.position.y = haut; corps.rotation.set(0, tw * .16, 0); corps.scale.set(1 + ecr * .6 - r * .008, 1 - ecr + r * .012, 1 + ecr * .6 - r * .008);
      tete.position.set(0, .75 + haut * 1.25 - ecr * .5 + r * .008, 0); tete.rotation.set(-pen * .55 + Math.cos(ph * 2) * .015 * al, Math.sin(t * .7) * .1 * (1 - al) - tw * .06, -rou * .5 + tw * .05);
      G.rotation.set(0, H.cap, 0); G.rotateX(pen); G.rotateZ(rou); G.position.set(H.x, H.y, H.z); } }; return H;
}
// une perche : tout en douceur, gros yeux, rayures franches
export function poisson() {
  const m = matiere({ perso: 1 }), G = new THREE.Group(), L = new Lot(), pr = t => .118 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, .72))), .8) * (1 - t * .12) + .018 * t, N = 56, R = 32, g = new THREE.SphereGeometry(1, R, N), p = g.attributes.position;
  for (let j = 0, k = 0; j <= N; j++) for (let i = 0; i <= R; i++, k++) { const t = j / N, a = i / R * TAU, r = j === 0 || j === N ? .0001 : pr(t); p.setXYZ(k, Math.cos(a) * r * .66, .33 - t * .66, Math.sin(a) * r * (Math.sin(a) > 0 ? 1.12 : 1)); } { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const x = a[i]; a[i] = a[i + 1]; a[i + 1] = x; } } g.computeVertexNormals(); { const n = g.attributes.normal; for (let j = 0; j <= N; j++) { const a = j * (R + 1), b = a + R, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } }
  const c1 = new THREE.Color('#4f8a35'), c2 = new THREE.Color('#e9d98a'), c3 = new THREE.Color('#24492c'), c = new THREE.Color();
  L.add(g, (x, y, z) => { const v = lisse(.05, -.055, z); c.copy(c1).lerp(c2, v); const b = Math.sin(y * 52 + 1.2); c.lerp(c3, lisse(.13, .1, y) * lisse(-.27, -.24, y) * lisse(.35, .6, b) * (1 - lisse(-.03, -.07, z))); return c; }, { q: .26, t: [4, [2.5, 3.2], .5] });
  // nageoires : des galets tout plats
  L.boules([[0, .15, .1, .05], [0, .09, .115, .05], [0, .02, .105, .045], [0, -.05, .078, .032]], .05, '#8fb640', { s: [.2, 1, 1], q: .3, n: 30 });
  L.sph(.05, '#e8543c', [0, -.14, .062], { s: [.18, 1, .85], r: [.5, 0, 0], q: .3, n: 30 }); L.sph(.052, '#e8543c', [0, -.12, -.075], { s: [.18, 1.05, .8], r: [-.55, 0, 0], q: .3, n: 30 }); for (const s of [1, -1]) L.sph(.036, '#e8543c', [s * .03, .05, -.108], { s: [.22, 1.25, .7], r: [-.7, 0, s * .35], q: .3, n: 26 });
  for (const s of [1, -1]) L.sph(.075, '#e8543c', [0, -.385, s * .05], { s: [.17, 1.15, .52], r: [-s * .62, 0, 0], q: .3, n: 36 }); L.sph(.032, '#c8cf6a', [0, -.325, 0], { s: [.5, 1.2, .9], q: .3 });
  for (const s of [1, -1]) { L.sph(.04, '#fffdf4', [s * .052, .225, .022], { s: [.62, 1, 1], q: .12, n: 24 }); L.sph(.024, '#17151c', [s * .071, .224, .023], { s: [.45, 1, 1], q: .06, n: 20 }); L.sph(.008, '#fff', [s * .081, .234, .03], { q: .1, n: 8 }); L.sph(.03, '#ef9a68', [s * .066, .172, -.012], { s: [.2, .8, 1], q: .3 }); }
  const mk = s => { const A = new Lot(); A.sph(.05, '#f0a63c', [s * .035, -.02, 0], { s: [1.1, .72, .2], r: [0, 0, -s * .6], q: .3, n: 24 }); const o = new THREE.Mesh(A.geo(), m); o.position.set(s * .06, .1, -.02); G.add(o); return o; }, N2 = [mk(1), mk(-1)];
  L.tore(.02, .0035, '#dfe4ea', [0, .345, 0], { m: 1, q: .2, r: [0, .6, 0], n: 16 });
  const o = new THREE.Mesh(L.geo(), m); G.add(o); G.userData.maj = t => { N2.forEach((n, i) => n.rotation.z = (i ? 1 : -1) * (.15 + Math.sin(t * 9) * .25)); }; return G;
}
