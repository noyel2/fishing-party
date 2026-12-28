// Mirabou, assemblée : le sol, les eaux, les plantes, les maisons, les habitants, et ce qui bouge là-haut.
import { THREE, Lot, clamp, lerp, lisse, TAU, graine, etat } from './formes.js';
import { HEURTE } from './decor.js';
import { KP, ZP, cartesP, hautP, terreP, eauP } from './planete.js';
import { solV } from './braise.js';
import { solMira, eauxMira, pluieHaut, pollen, voisines } from './lueurs.js';
import { mirabou } from './mirabou.js';
import { trois } from './trois.js';
export function planeteZone(S, moi) {
  let R = null, gen = null, prom = null;
  function* monte() {
    const g0 = etat(); let g1 = 5077; const pause = function* () { g1 = etat(); graine(g0); yield; graine(g1); }; graine(g1);
    const C = new THREE.Group(), anim = []; C.visible = false; S.add(C); const carte = yield* cartesP(); yield* pause();
    { const g = (yield* solV(hautP, -42, -42, 84, 84, .36, (x, z) => eauP(x, z) > -1.6)).translate(KP, 0, 0), o = new THREE.Mesh(g, solMira(carte)); g.computeBoundingSphere(); C.add(o); moi.ombre(o); moi.cache(o); } yield* pause();
    eauxMira(C, carte, moi.cache); pluieHaut(C); pollen(C, terreP); const CIEL = voisines(C); yield* pause();
    // des couleurs franches : la lumière d'ici est forte, elle pâlit tout ce qu'on lui laisse pâle
    const franc = g => { const c = g.attributes.color; for (let i = 0; i < c.count; i++) { let r = c.getX(i), v = c.getY(i), b = c.getZ(i); const m = .3 * r + .5 * v + .2 * b, k = 1.16 + .22 * lisse(.35, .8, m), f = .60 + .30 * lisse(.75, .2, m); r = m + (r - m) * k; v = m + (v - m) * k; b = m + (b - m) * k; const sa = Math.max(r, v, b) - Math.min(r, v, b), w = lisse(.30, .06, sa) * lisse(.35, .7, m), g = lerp(f, .92, w); c.setXYZ(i, Math.max(r * g, .004), Math.max(v * g * (1 - .07 * w), .004), Math.max(b * g * (1 - .20 * w), .004)); } return g; };
    const ombrer = g => { if (g.attributes.color) franc(g); const s = g.attributes.aS, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const h = p.getY(i) - Math.max(hautP(p.getX(i) - KP, p.getZ(i)), 0); s.setW(i, (.6 + .4 * lisse(-.02, .6, h)) * (.70 + .30 * lisse(-1, .4, n.getY(i)))); } return g; };
    const pose = (L, cast = 1) => { const G = moi.carres(moi.tasse(ombrer(L.geo())), moi.mat, 10, 1, cast); G.parent !== C && C.add(G); return G; };
    const ctx = { pose, ombrer, franc }, it = mirabou(ctx); let r; for (;;) { r = it.next(); if (r.done) break; yield* pause(); } for (const L of r.value.lots) { if (L.p.length) { pose(L); L.vide(); } yield* pause(); }
    // la mousse s'assombrit au pied de tout ce qui est posé
    { const d = carte[0].image.data, N = carte[0].image.width, h = THREE.DataUtils.toHalfFloat, f = THREE.DataUtils.fromHalfFloat; for (const q of HEURTE) { if (q[0] > -2200 || q[2] < .16) continue; const x = q[0] - ZP[0], z = q[1] - ZP[1], r = q[2] + (q[2] > .3 ? 1.1 : .7), p = N / ZP[2]; for (let j = Math.max(0, Math.floor((z - r) * p)); j <= Math.min(N - 1, (z + r) * p); j++) for (let i = Math.max(0, Math.floor((x - r) * p)); i <= Math.min(N - 1, (x + r) * p); i++) { const e = Math.hypot((i + .5) / p - x, (j + .5) / p - z), k = (j * N + i) * 4 + 3; d[k] = h(Math.max(f(d[k]), .85 * lisse(r, q[2] * .6, e))); } } carte[0].needsUpdate = true; } yield* pause();
    let VI; { const o = new THREE.Mesh(moi.tasse(ombrer(ctx.meduse.geo())), moi.mat); o.geometry.computeBoundingSphere(); C.add(o); moi.ombre(o); } yield* pause(); { const it = trois(C, moi, ctx); let r; for (;;) { r = it.next(); if (r.done) break; yield* pause(); } VI = r.value; anim.push(...VI.anim); }
    graine(g0); R = { C, anim, carte, CIEL, ctx, VI }; return R; }
  const prepare = () => prom ||= (async () => { gen = monte(); for (;;) { const t = performance.now(); let r; do r = gen.next(); while (!r.done && performance.now() - t < 12); if (r.done) { gen = null; return R; } await new Promise(q => setTimeout(q, 0)); } })();
  return { prepare, act: P => R && R.VI ? R.VI.act(P) : null, voir(v) { if (R) R.C.visible = !!v; }, maj(dt, P, t, loin) { if (R) for (const f of R.anim) f(t, dt, P); }, saute: (dt, P, t) => R && R.VI ? R.VI.saute(dt, P, t) : false, get R() { return R; }, get pret() { return !!R; } };
}
