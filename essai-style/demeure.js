// Le Manoir Noyé, assemblé : les sols, l'eau, les murs, les meubles, et ceux qui y vivent encore.
import { THREE, Lot, clamp, lerp, lisse, TAU, graine, etat } from './formes.js';
import { HEURTE, heurte } from './decor.js';
import { KM, ZM, cartesM, hautM, solPlat, eauM, chaleur, P_, piece, ESC, DESC } from './noye.js';
import { solV } from './braise.js';
import { solNoye, eauNoyee, flammes } from './carreaux.js';
import { manoir } from './manoir.js';
import { fantomes } from './fantomes.js';
import { OR } from './murs.js';
const PI = Math.PI;
export function manoirZone(S, moi) {
  let R = null, gen = null, prom = null;
  function* monte() {
    const g0 = etat(); let g1 = 9241; const pause = function* () { g1 = etat(); graine(g0); yield; graine(g1); }; graine(g1);
    const C = new THREE.Group(), anim = []; C.visible = false; S.add(C); const carte = yield* cartesM(); yield* pause();
    const mS = solNoye(carte), sol = (g, omb = 1) => { const o = new THREE.Mesh(g.translate(KM, 0, 0), mS); g.computeBoundingSphere(); C.add(o); if (omb) moi.ombre(o); moi.cache(o); return o; };
    // le rez-de-chaussée d'abord, puis l'étage : un sol plat, creusé par l'escalier
    sol(yield* solV(hautM, -35.4, -9.2, 68.8, 37, .3, (x, z) => eauM(x, z) > -1.7 && !(z > ESC[1] && z < ESC[3] && Math.abs(x) < 3) && !(z < -8.7 && x < 8.8))); yield* pause();
    sol(yield* solV(hautM, 9, -29.4, 24.4, 21.8, .3, (x, z) => eauM(x, z) > -1.7 && z < -7.8)); yield* pause();
    { const E = (x0, z0, x1, z1) => { const w = x1 - x0, d = z1 - z0, g = new THREE.PlaneGeometry(w, d, Math.ceil(w), Math.ceil(d)).rotateX(-PI / 2).translate((x0 + x1) / 2, HB, (z0 + z1) / 2); return g; }, HB = 2.4; for (const r of [[-32, -27, -16.6, -8.2], [-16.6, -27.4, 7.65, ESC[1]], [-16.6, ESC[1], -3, -8.2], [3, ESC[1], 7.65, -8.2], [7.65, -27.4, 9, -17.4], [7.65, -15, 9, -8.2]]) sol(E(...r)); } yield* pause();
    const eau_ = eauNoyee(C, carte, moi.cache);
    const pose = (L, cast = 1) => { const g = L.geo(), s = g.attributes.aS, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), h = y - Math.max(hautM(x, z), 0); s.setW(i, (.58 + .42 * lisse(-.02, .7, h)) * (.72 + .28 * lisse(-1, .4, n.getY(i)))); s.setZ(i, s.getZ(i) + .5 * chaleur(x + n.getX(i) * .25, y + n.getY(i) * .2, z + n.getZ(i) * .25)); } g.translate(KM, 0, 0); const G = moi.carres(moi.tasse(g), moi.mat, 10, 1, cast); G.parent !== C && C.add(G); return G; };
    const ctx = { FL: [] }, it = manoir(ctx); let r; for (;;) { r = it.next(); if (r.done) break; yield* pause(); } for (const L of r.value.lots) { if (L.p.length) { pose(L); L.vide(); } yield* pause(); }
    const FL = flammes(C, ctx.FL);
    { const d = carte[0].image.data, N = 400, h = THREE.DataUtils.toHalfFloat, f = THREE.DataUtils.fromHalfFloat; for (const q of HEURTE) { if (q[0] > -1900 || q[0] < -2200) continue; const x = q[0] - ZM[0], z = q[1] - ZM[1], r = q[2] + (q[2] > .3 ? .8 : .5), p = N / ZM[2]; if (q[2] < .16) continue; for (let j = Math.max(0, Math.floor((z - r) * p)); j <= Math.min(N - 1, (z + r) * p); j++) for (let i = Math.max(0, Math.floor((x - r) * p)); i <= Math.min(N - 1, (x + r) * p); i++) { const e = Math.hypot((i + .5) / p - x, (j + .5) / p - z), k = (j * N + i) * 4 + 3; d[k] = h(Math.max(f(d[k]), .8 * lisse(r, q[2] * .6, e))); } } carte[0].needsUpdate = true; } yield* pause();
    const FA = yield* fantomes(C, moi, FL); for (const f of FA.anim) anim.push(f); { const s = FA.st; FA.bal(s && (s.bal || s.h.length > 4) ? 1 : 0); } yield* pause(); graine(g0); R = { C, anim, carte, FL, FA, portes: portes(C, anim) }; return R; }
  // la grande porte du hall : deux battants bordeaux, qui s'écartent quand on s'approche
  function portes(C, anim) {
    const Z = 25.2, R0 = 1.42, H0 = 1.55, pt = { pd: 0, v: 0 }, sh = new THREE.Shape(); sh.moveTo(0, .02); sh.lineTo(R0, .02); sh.lineTo(R0, H0); sh.absarc(0, H0, R0, 0, PI / 2, false); sh.lineTo(0, .02);
    const F = [1, -1].map(k => { const L = new Lot(), g = new THREE.ExtrudeGeometry(sh, { depth: .1, bevelSize: .02, bevelThickness: .02, bevelSegments: 2, curveSegments: 18 }); g.translate(-R0, 0, -.05); if (k < 0) g.rotateY(PI);
      L.add(g, '#8a3040', { p: [0, 0, 0], q: .5, c2: '#b8505c' }); for (const e of [1, -1]) { for (const [Y, h] of [[.42, .52], [1.18, .7]]) { L.bte(.98, h, .03, '#a4424e', [-k * R0 / 2, Y, e * .08], { rr: .05, q: .5 }); L.bte(.78, h - .2, .03, '#c05c62', [-k * R0 / 2, Y, e * .098], { rr: .05, q: .5 }); } L.tore(.34, .025, OR, [-k * R0 * .48, 2.02, e * .085], { n: 26, q: .3 }); L.sph(.06, OR, [-k * R0 * .48, 2.02, e * .09], { n: 12, q: .3 }); for (let i = 0; i < 8; i++) { const a = i * PI / 4; L.sph(.035, OR, [-k * R0 * .48 + Math.cos(a) * .2, 2.02 + Math.sin(a) * .2, e * .085], { n: 8, q: .3 }); } L.tore(.1, .022, OR, [-k * (R0 - .17), .98, e * .13], { n: 18, q: .3 }); L.sph(.045, OR, [-k * (R0 - .17), 1.08, e * .11], { n: 10, q: .3 }); for (const Y of [.24, 1.6]) L.bte(.34, .07, .02, OR, [-k * .2, Y, e * .09], { rr: .02, q: .3 }); }
      const m = new THREE.Mesh(moi.tasse(L.geo()), moi.mat), q = new THREE.Group(); q.position.set(KM + k * (R0 + .02), hautM(0, Z), Z); q.add(m); C.add(q); return q; });
    anim.push((t, dt, P) => { const d = P ? Math.hypot(P.x - KM, P.z - Z) : 9, b = Math.max(pt.pd, .82 * lisse(3.1, 1.7, d)); pt.v += (b - pt.v) * (1 - Math.exp(-(pt.pd ? 20 : 7) * Math.min(dt, .1))); F.forEach((q, i) => { q.rotation.y = (i ? 1 : -1) * 1.75 * pt.v; }); }); return pt; }
  const prepare = () => prom ||= (async () => { gen = monte(); for (;;) { const t = performance.now(); let r; do r = gen.next(); while (!r.done && performance.now() - t < 12); if (r.done) { gen = null; return R; } await new Promise(q => setTimeout(q, 0)); } })();
  return { prepare, act: P => R ? R.FA.act(P.x - KM, P.z) : null, voir(v) { if (R) R.C.visible = !!v; }, maj(dt, P, t, loin) { if (R) for (const f of R.anim) f(t, dt, P); }, get R() { return R; }, get pret() { return !!R; } };
}
