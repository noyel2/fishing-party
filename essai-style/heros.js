// Le petit pêcheur et sa prise : des figurines lisses.
import { THREE, Lot, TAU, lisse, lerp } from './formes.js';
import { matiere } from './rendu.js';
import { PERSOS as JOUEURS, VISAGES } from './persos.js';
const V = THREE.Vector2, axe = new THREE.Vector3(), pv = new THREE.Vector3(), qs = new THREE.Quaternion();
export function heros(n0 = 0, PERSOS = JOUEURS, fin = 1) {
  const m = matiere({ perso: 1 }), G = new THREE.Group(), pc = (f, par = G, p = [0, 0, 0]) => { const L = new Lot(); f(L); const o = new THREE.Mesh(L.geo(), m); o.receiveShadow = true; o.position.set(...p); par.add(o); return o; };
  const ombre = o => { const s = o.geometry.attributes.aS, n = o.geometry.attributes.normal; for (let i = 0; i < s.count; i++) s.setW(i, .62 + .38 * lisse(-1, .5, n.getY(i))); return o; };
  // les morceaux articulés ; habille() change les formes, jamais le mouvement
  const vide = () => {}, corps = pc(vide), tete = pc(vide, G, [0, .75, 0]), bras = [1, -1].map(s => pc(vide, G, [s * .215, .7, 0])), jambes = [1, -1].map(s => pc(vide, G, [s * .11, .37, 0])), yeux = pc(vide, tete), visage = pc(vide, tete), clins = [pc(vide, tete), pc(vide, tete)], mou = pc(vide, tete); let os = PERSOS[n0];
  const PI2 = Math.PI / 2, deja = new Map(), met = (o, f, i = '') => { const c = H.n + ':' + noms.get(o) + i; if (!deja.has(c)) { const L = new Lot(); L.k = 3; L.fin = fin; f(L); o.geometry = L.geo(); ombre(o); deja.set(c, o.geometry); } o.geometry = deja.get(c); }, noms = new Map([[corps, 'c'], [tete, 't'], ...bras.map(b => [b, 'b']), ...jambes.map(j => [j, 'j']), [yeux, 'y'], [visage, 'v'], [clins[0], 'k'], [clins[1], 'l'], [mou, 'm']]);
  const tetes = (v = os.vis) => { H.v = v; const f = os.face, V = VISAGES[v]; met(yeux, L => L.dans([0, -f.y, 0], [0, 0, 0], 1, L => V.yeux(L, f)), v); clins.forEach((o, i) => { o.visible = !!V.clin && !i; if (V.clin) met(o, L => L.dans([0, -f.y, 0], [0, 0, 0], 1, L => V.clin[i](L, f)), v); }); met(visage, L => { V.reste(L, f); if (!L.nb) L.sph(.001, '#000', [0, .3, 0], { n: 4 }); }, v); };
  const habille = n => { const p = PERSOS[H.n = n]; met(corps, p.corps); met(tete, p.tete); bras.forEach((o, i) => met(o, L => p.bras(L, i ? -1 : 1), i)); jambes.forEach(o => met(o, p.jambe)); os = p; tetes();  mou.visible = !!p.mou; if (p.mou) { met(mou, p.mou.f); (p.mou.ou === 'c' ? corps : tete).add(mou); mou.position.set(...p.mou.p); } };
  // le gros manteau : gonflé d'après la silhouette de chacun, il se met tout seul dans la neige
  const COL = '#3f66bd', COL2 = '#33549f', FOU = '#fff3da', man = [pc(vide, corps), pc(vide, bras[0]), pc(vide, bras[1])], coupe = (o, y0, y1, n, q = .72) => { const p = o.geometry.attributes.position, R = Array.from({ length: n }, () => []), l = (y1 - y0) / (n - 1); for (let i = 0; i < p.count; i++) { const j = Math.round((p.getY(i) - y0) / l); if (j >= 0 && j < n) R[j].push(Math.hypot(p.getX(i), p.getZ(i) / .9)); } return R.map(a => a.length ? a.sort((x, y) => x - y)[a.length * q | 0] : .1); };
  const coud = () => { const y0 = os.ha - .03, y1 = os.te - .035, R = coupe(corps, y0, y1, 5), l = (y1 - y0) / 4; met(man[0], L => { for (let i = 0; i < 4; i++) { const r = Math.max(R[i], R[i + 1]) + .034 - i * .006; L.sph(r, i % 2 ? COL2 : COL, [0, y0 + l * (i + .5), 0], { s: [1, l * .86 / r, .92], n: 36, q: .55 }); } L.tore(Math.max(.13, R[4] * .92), .058, FOU, [0, y1 + .012, .006], { r: [PI2, 0, 0], q: .95, n: 34 }); for (let i = 0; i < 3; i++) L.sph(.021, '#ffc83a', [0, y0 + l * (i + .75), (Math.max(R[i], R[i + 1]) + .036 - i * .006) * .92], { s: [1, 1, .6], q: .3, n: 12 }); }, 'man');
    man.slice(1).forEach((o, i) => { const b = bras[i], g = b.geometry; g.computeBoundingBox(); const y = g.boundingBox.min.y * .62, Q = coupe(b, y, 0, 4, .6), l = -y / 3, cx = (g.boundingBox.min.x + g.boundingBox.max.x) * .25; met(o, L => { for (let j = 0; j < 3; j++) { const r = Math.min(.13, Math.max(Q[j], Q[j + 1]) + .03); L.sph(r, j % 2 ? COL2 : COL, [0, y + l * (j + .5), 0], { s: [1, l * .95 / r, 1], n: 22, q: .55 }); } L.tore(Math.min(.105, Q[0] + .022), .03, FOU, [0, y + .01, 0], { r: [PI2, 0, 0], q: .95, n: 22 }); }, 'man' + i); }); };
  let mv = 0, mq = 0, cousu = -1;
  // le petit carnet qu'il ouvre devant lui
  const cahier = pc(L => { for (const s of [1, -1]) { L.bte(.16, .018, .23, '#2f8088', [s * .078, 0, 0], { r: [0, 0, s * .22], rr: .008 }); L.bte(.145, .02, .21, '#fdf4de', [s * .074, .012, 0], { r: [0, 0, s * .22], rr: .008 }); } }); cahier.rotation.x = .75; cahier.visible = false;
  // la course : petits pas très vifs, buste penché, bras qui pompent, tête souple, freinage en glissade
  let ba = 0, ph = 0, al = 0, pen = 0, vp = 0, tw = 0, frein = 0, va = 0, rou = 0; const H = { g: G, bras, tete, corps, n: 0, v: 0, tetes, habille, x: 0, y: 0, z: 0, cap: 0, pied: 0, volant: 0, vire: 0, saut: null, tasse: 0, lit: 0, manteau: 0,
    maj(dt, v, t, vir = 0) {
      if (H.manteau && cousu !== H.n) { cousu = H.n; coud(); } mv += ((H.manteau - mq) * 260 - mv * 17) * Math.min(dt, .033); mq += mv * Math.min(dt, .033); { const q = Math.max(.001, mq); for (const o of man) { o.visible = mq > .03; o.scale.setScalar(q); } man[0].position.y = (os.ha + os.te) / 2 * (1 - q); }
      const E = r => 1 - Math.exp(-dt * r); al += (v - al) * E(v > al ? 16 : 11); if (al < .004) al = 0; const p0 = Math.floor(ph / Math.PI); const cad = 19 - 4 * Math.max(0, Math.min(1, (dt - .018) / .012)); ph += dt * (al > .02 ? 7 + (cad - 7) * al : 0); // pas moins serrés quand il y a peu d'images : chaque pas reste lisible
      H.pied = al > .35 && Math.floor(ph / Math.PI) !== p0 ? (p0 % 2 ? 1 : -1) : 0;
      const acc = (v - va) / Math.max(dt, .001); va = v; frein += (Math.max(0, Math.min(1, -acc * .06)) - frein) * E(v < .1 ? 9 : 14); // élan de la tête et du buste : un ressort
      const but = al * .4 - frein * .45; vp += ((but - pen) * 190 - vp * 15) * dt; pen += vp * dt; rou += (Math.max(-.32, Math.min(.32, -vir * .045 * al)) - rou) * E(12); tw = Math.sin(ph) * al;
      const r = Math.sin(t * 1.9) * (1 - al), haut = (.5 - .5 * Math.cos(ph * 2)) * .07 * al, ecr = Math.cos(ph * 2) * .028 * al;
      // clins d'œil, et ce qui pend ou remue : pompon, tresses, queue
      const V = VISAGES[H.v], bat = c => c > 0 && c < .16 ? Math.sin(c / .16 * Math.PI) : 0; let fe;
      if (V.clin) { // une mimique de temps en temps ; les battements de paupières n'arrivent jamais pendant
        const [P, d] = V.tempo, c = (t + P * .6) % P, w = lisse(0, .1, c) * (1 - lisse(d, d + .12, c)); fe = bat(c - d - (P - d) * .4) + bat(c - d - (P - d) * .8);
        if (H.dort) fe = 1; clins.forEach(o => { o.position.y = os.face.y; }); clins[0].scale.y = Math.max(.08, 1 - Math.max(w, fe * .92)); clins[0].visible = w < .7; clins[1].visible = w >= .7; }
      else fe = bat((t + Math.sin(t * .31) * 1.3) % 3.7);
      if (H.dort) fe = 1; yeux.position.y = os.face.y; yeux.scale.y = 1 - fe * .92;
      if (os.mou) { const q = os.mou.ou === 'c'; ba += ((-vp * .05 - al * (q ? .28 : .34) + Math.cos(ph * 2) * .1 * al) - ba) * E(9); mou.rotation.set(q ? -ba * .6 : ba * .8, q ? Math.sin(t * 2.3) * .22 * (1 - al) + tw * .3 : 0, q ? 0 : -rou * .6 + tw * .06 + Math.sin(t * 1.3) * .02); }
      jambes.forEach((j, i) => { const f = ph + (i ? Math.PI : 0), s = Math.sin(f), c = Math.cos(f); j.rotation.set(-s * 1.05 * al - pen * .55, 0, 0); j.position.set((i ? -1 : 1) * .1, os.ha + (.5 + .5 * c) ** 2 * .11 * al + haut * .35, -s * .03 * al); });
      bras.forEach((b, i) => { const k = i ? 1 : -1, s = Math.sin(ph) * k; b.rotation.set(-s * 1.15 * al - al * .35 - frein * .5, 0, (i ? -1 : 1) * (.24 + al * .16 + frein * .5 + r * .025)); b.position.set((i ? -1 : 1) * os.ep[0], os.ep[1] + haut, 0); });
      if (H.assis) { jambes.forEach((j, i) => { j.rotation.x = -1.3 + Math.sin(t * 1.6 + i * 2.4) * .22; j.position.z = .06; }); bras.forEach((b, i) => { b.rotation.x = .28; b.rotation.z = (i ? -1 : 1) * .34; }); }
      if (H.volant) bras.forEach((b, i) => { b.rotation.x = -1.15 + (i ? 1 : -1) * H.vire * .3; b.rotation.z = (i ? -1 : 1) * -.2; });
      if (H.saut) { const q = H.saut; jambes.forEach((j, i) => { j.rotation.x = -1.3 * q.j + (i ? .35 : -.35) * q.e; j.position.z = .06 * q.j; }); bras.forEach((b, i) => { b.rotation.x = q.b; b.rotation.z = (i ? -1 : 1) * q.o; }); } // il bondit dans la voiture, ou en sort
      if (H.lit > .01) { const q = H.lit; bras.forEach((b, i) => { b.rotation.x = lerp(b.rotation.x, -1.2, q); b.rotation.z = lerp(b.rotation.z, (i ? -1 : 1) * -.22, q); }); } if (cahier.visible = H.lit > .01) { cahier.scale.setScalar(H.lit); cahier.position.set(0, os.ep[1] - .06 + haut, .1 + .3 * H.lit); }
      G.scale.set(1 + H.tasse * .55, 1 - H.tasse, 1 + H.tasse * .55);
      corps.position.y = haut; corps.rotation.set(0, tw * .16, 0); corps.scale.set(1 + ecr * .6 - r * .008, 1 - ecr + r * .012, 1 + ecr * .6 - r * .008);
      tete.position.set(0, os.te - .05 + haut * 1.25 - ecr * .5 + r * .008, 0); tete.rotation.set(H.lit * .3 - pen * .55 + Math.cos(ph * 2) * .015 * al, Math.sin(t * .7) * .1 * (1 - al) - tw * .06, -rou * .5 + tw * .05);
      G.rotation.set(0, H.cap, 0); G.rotateX(pen); G.rotateZ(rou); G.position.set(H.x, H.y, H.z); if (H.saut && H.saut.a) { const q = H.saut; axe.set(q.dz, 0, -q.dx); qs.setFromAxisAngle(axe, q.a); G.quaternion.premultiply(qs); pv.set(0, .5, 0); G.position.add(pv).sub(pv.applyQuaternion(qs)); } } }; habille(n0); return H;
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
