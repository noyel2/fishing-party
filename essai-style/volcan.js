// L'Île-Volcan : une île mauve et douce autour d'un lac de lave grenadine. La baleine t'y dépose, et t'en ramène.
// Quelqu'un habitait là ce matin encore : le feu est chaud, et il y a deux tasses.
import { THREE, Lot, clamp, lerp, lisse, TAU, graine, etat } from './formes.js';
import { HEURTE, heurte } from './decor.js';
import { U, OMBRE_, decorLeger } from './rendu.js';
import { KV, KB, ZV, cartesV, solV, hautV, orgue, HAUTO, VENTRE, BOUT } from './braise.js';
import { laves, mers } from './lave.js';
import { mauves } from './mauves.js';
import { vies } from './vies.js';
import { baleine, ATTEND } from './baleine.js';
import { ventre } from './ventre.js';
import { matNuage } from './nuages.js';
const PI = Math.PI;

// le sol du pays : herbe prune et lilas, sable rosé, basalte, et la chaleur de la lave qui rougit les bords
export function solMauve(carte, zone = ZV) {
  const m = decorLeger({ sol: 1 }); m.uniforms = { ...U, uD: { value: carte[0] }, uB: { value: carte[1] }, uZo: { value: new THREE.Vector3(...zone) } }; let F = m.fragmentShader; const rem = (a, b) => { if (!F.includes(a)) console.error('sol mauve : ' + a.slice(0, 50)); F = F.replace(a, b); };
  rem('#include <packing>', OMBRE_); rem('vec4 M=texture2D(uMo', 'LM.r=ombP(vW);vec4 M=texture2D(uMo');
  rem('vec3 herbe=mix(vec3(.075,.25,.045),vec3(.135,.35,.055),ton);', 'vec3 herbe=mix(vec3(.155,.058,.285),vec3(.285,.105,.385),ton);float chaud=0.;');
  rem('vec3 sable=mix(vec3(.50,.30,.135),vec3(.80,.57,.31),smoothstep(-.05,.55,d));sable=mix(sable,mix(vec3(.60,.38,.19),vec3(.93,.69,.40),smoothstep(-.05,.9,d))', 'vec3 sable=mix(vec3(.46,.25,.36),vec3(.80,.50,.50),smoothstep(-.05,.55,d));sable=mix(sable,mix(vec3(.55,.32,.40),vec3(.92,.62,.56),smoothstep(-.05,.9,d))');
  rem('mix(vec3(.036,.15,.045),vec3(.082,.225,.05),ton)', 'mix(vec3(.115,.055,.27),vec3(.19,.09,.33),ton)');
  rem('vec4 bi=carB(q);if(q.x>98.)bi=vec4(0.);', 'vec4 bi=carB(q);chaud=bi.b;bi.rgb=vec3(0.);{float bz=smoothstep(.55,.86,chaud+.06*sin(q.x*3.1+sin(q.y*2.3)*1.4));vec3 ba=mix(vec3(.085,.042,.115),vec3(.135,.065,.16),.5+.5*sin(q.x*1.9+sin(q.y*1.6)*1.7));sable=mix(sable,ba,smoothstep(.25,.7,chaud));herbe=mix(herbe,ba*1.15,bz);}');
  rem('vec3 ro=mix(vec3(.25,.25,.29),vec3(.37,.36,.39),s2);', 'vec3 ro=mix(vec3(.125,.055,.19),vec3(.215,.095,.27),s2);');
  rem('vec3 terre=mix(vec3(.55,.34,.17)', 'vec3 terre=mix(vec3(.64,.35,.36)'); rem('vec3(.06,.21,.19)', 'vec3(.05,.24,.30)');
  rem('if(uBr>.001)', 'c3+=vec3(1.,.20,.12)*(chaud*chaud*.16+pow(chaud,5.)*.42)*(.45+.75*uN)*(.92+.08*sin(uT*1.1+vW.x+vW.z));if(uBr>.001)');
  if (!/uniform float[^;]*\buT\b/.test(F)) F = 'uniform float uT;' + F; m.fragmentShader = F; return m; }

export function volcanZone(S, moi) {
  const st = () => moi.S(); let R = null, gen = null, prom = null; 
  const LUET = { mot: 'Chatouiller la luette', fait: () => moi.eternue() }, DOS = { mot: 'Monter sur la baleine', fait: () => moi.dos() };
  const act = P => { if (!R) return null; if (VENTRE(P.x)) return Math.hypot(P.x - KB - BOUT[0], P.z - BOUT[1]) < 1.9 ? LUET : null; if (Math.hypot(P.x - KV - 4, P.z - 22.4) < 1.5) return DOS; return R.VI.act(P); };
  function* monte() {
    const g0 = etat(); let g1 = 4711; const pause = function* () { g1 = etat(); graine(g0); yield; graine(g1); }; graine(g1);
    const C = new THREE.Group(), anim = []; C.visible = false; S.add(C); const carte = yield* cartesV(); yield* pause();
    const mS = solMauve(carte); { const g = (yield* solV((x, z) => { const h = hautV(x, z); return x > 14 && z < -4 && orgue(x, z) > .02 ? Math.min(h, .16) : h; })).translate(KV, 0, 0), o = new THREE.Mesh(g, mS); g.computeBoundingSphere(); C.add(o); moi.ombre(o); moi.cache(o); } yield* pause();
    const MR = mers(C, carte[0], carte[1], moi.cache); yield* laves(C, moi.cache); yield* pause();
    const pose = (L, cast = 1) => { const g = L.geo(), s = g.attributes.aS, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const h = p.getY(i) - Math.max(hautV(p.getX(i) - KV, p.getZ(i)), 0); s.setW(i, (.6 + .4 * lisse(-.02, .55, h)) * (.72 + .28 * lisse(-1, .4, n.getY(i)))); } const G = moi.carres(moi.tasse(g), moi.mat, 10, 1, cast); G.parent !== C && C.add(G); return G; };
    const ctx = {}, it = mauves(ctx); let r; for (;;) { r = it.next(); if (r.done) break; yield* pause(); } for (const L of r.value.lots) { if (L.p.length) { pose(L); L.vide(); } yield* pause(); }
    { const d = carte[0].image.data, N = 320, h = THREE.DataUtils.toHalfFloat, f = THREE.DataUtils.fromHalfFloat; for (const q of HEURTE) { if (q[0] > -1400 || q[0] < -1700) continue; const x = q[0] - ZV[0], z = q[1] - ZV[1], r = q[2] + (q[2] > .3 ? 1.1 : .7), p = N / ZV[2]; if (q[2] < .16) continue; for (let j = Math.max(0, Math.floor((z - r) * p)); j <= Math.min(N - 1, (z + r) * p); j++) for (let i = Math.max(0, Math.floor((x - r) * p)); i <= Math.min(N - 1, (x + r) * p); i++) { const e = Math.hypot((i + .5) / p - x, (j + .5) / p - z), k = (j * N + i) * 4 + 3; d[k] = h(Math.max(f(d[k]), .85 * lisse(r, q[2] * .6, e))); } } carte[0].needsUpdate = true; } yield* pause();
    const VI = yield* vies(C, { ...moi, get mat() { return moi.mat; }, brasero: n => { if (n === 1) moi.annonce('Le feu a pris !', 'Le petit a sauté dedans. Il adore ça.'); else if (n < 6) moi.annonce(n + ' feux sur 6', n === 5 ? 'Encore un, et l’île sera comme avant.' : 'L’île se réchauffe.'); if (n < 6) Mat.gagne(400); else { Mat.gagne(4000); Snd_.win(1); FP.confetti(80); moi.annonce('Toute l’île brille !', 'Les braisons sont fiers. 4 000 pièces étaient cachées sous le dernier.'); } FP.save(); } }, ctx); for (const f of VI.anim) anim.push(f); yield* pause();
    const BL = baleine(moi); BL.g.position.set(...ATTEND); BL.g.rotation.y = -1.45; C.add(BL.g); yield* pause(); const VT = yield* ventre(C, { ...moi, heurte, get mat() { return moi.mat; } }, solMauve, moi.BA); yield* pause();
    let jet = 6, jt = 9; anim.push((t, dt, P) => { MR.visible = !VENTRE(P.x); BL.g.visible = MR.visible; if (!MR.visible) { VT.maj(t, dt); return; } BL.maj(t); if (!BL.occupe) { BL.g.position.y = ATTEND[1] + .16 * Math.sin(t * .8); BL.g.rotation.x = .02 * Math.sin(t * .6); if ((jet -= dt) < 0) { jet = 9 + (t * 7 % 5); const e = BL.evt.clone().applyMatrix4(BL.g.matrixWorld); moi.gerbe(e.x, e.y, e.z, 26, 6, .9, .09); if (Math.hypot(P.x - e.x, P.z - e.z) < 22) Snd_.whoosh?.(.25); } } });
    graine(g0); R = { C, anim, carte, VI, BL, VT }; return R; }
  const prepare = () => prom ||= (async () => { gen = monte(); for (;;) { const t = performance.now(); let r; do r = gen.next(); while (!r.done && performance.now() - t < 12); if (r.done) { gen = null; return R; } await new Promise(q => setTimeout(q, 0)); } })();
  return { prepare, act, voir(v) { if (R) { R.C.visible = !!v; if (!v) R.VI.oublie(); } }, maj(dt, P, t, loin) { if (R) for (const f of R.anim) f(t, dt, P); }, get R() { return R; }, get pret() { return !!R; }, saute: (dt, P, t) => R && !VENTRE(P.x) ? R.VI.saute(dt, P, t) : false, get vole() { return R && R.VI.vole; } };
}
