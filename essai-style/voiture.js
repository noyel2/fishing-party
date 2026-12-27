// La Citronnette : un petit cabriolet qui dérape, saute, klaxonne, et fait le tour du lac.
import { THREE, Lot, TAU, clamp, lerp, lisse } from './formes.js';
import { matiere, U } from './rendu.js';
import { HEURTE } from './decor.js';
import { haut, lac } from './terrain.js';
export const PRIX = 25000, EXPO = [1.75, 7.7, -.55], RAY = .5;
const tour = d => Math.atan2(Math.sin(d), Math.cos(d)), J = '#ffc21f', K = '#fff1d6', N = '#3b3540', CR = '#e9e4da';
export const roulable = (x, z) => { const l = lac(x, z); return l > .5 && z < 27 && (l < 6 || z > 1 && Math.abs(x) < 11); };
export function voiture(S, muret) {
  const G = new THREE.Group(), C = new THREE.Group(), m = matiere({ perso: 1 }), pc = (f, par, p = [0, 0, 0]) => { const L = new Lot(); f(L); const o = new THREE.Mesh(L.geo(), m); o.receiveShadow = true; o.position.set(...p); par.add(o); return o; }; G.add(C); S.add(G);
  // carrosserie toute ronde, bandes crème, intérieur cuir
  pc(L => {
    L.bte(1.1, .3, 2.02, J, [0, .35, 0], { rr: .14, seg: 5, q: .22 }); L.bte(1.0, .22, .78, J, [0, .53, .6], { rr: .11, seg: 5, q: .22 }); L.bte(1.02, .24, .5, J, [0, .54, -.75], { rr: .11, seg: 5, q: .22 }); for (const s of [1, -1]) { L.bte(.12, .26, .95, J, [s * .49, .55, -.08], { rr: .055, seg: 4, q: .22 }); for (const z of [.62, -.62]) L.sph(.33, J, [s * .47, .33, z], { s: [.42, .92, 1.05], q: .22, n: 24 }); L.cap(.018, .1, CR, [s * .56, .6, -.22], { r: [Math.PI / 2, 0, 0], q: .15, m: .6 }); }
    L.bte(.24, .02, .7, K, [0, .642, .58], { rr: .009, q: .3 }); L.bte(.24, .02, .4, K, [0, .662, -.76], { rr: .009, q: .3 }); L.bte(.88, .05, .98, '#8a5230', [0, .49, -.06], { rr: .02, q: .6 });
    L.bte(.76, .13, .4, K, [0, .53, -.24], { rr: .06, seg: 3, q: .6 }); L.bte(.76, .36, .14, K, [0, .7, -.45], { rr: .065, seg: 4, r: [-.16, 0, 0], q: .6 }); for (const x of [-.19, 0, .19]) L.bte(.016, .3, .02, '#dcc7a0', [x, .7, -.377], { rr: .008, r: [-.16, 0, 0] });
    L.bte(.86, .13, .13, '#8a5230', [0, .62, .27], { rr: .05, q: .5 }); L.tube([[-.44, .62, .3], [-.42, .8, .25], [-.36, .9, .22], [0, .915, .21], [.36, .9, .22], [.42, .8, .25], [.44, .62, .3]], .024, CR, { k: 34, n: 10, q: .15, m: .6 });
    for (const z of [1.03, -1.03]) { L.cap(.055, .86, CR, [0, .27, z], { r: [0, 0, Math.PI / 2], q: .15, m: .6, n: 14 }); for (const s of [1, -1]) L.sph(.05, CR, [s * .22, .29, z + Math.sign(z) * .035], { q: .15, m: .6 }); }
    for (const s of [1, -1]) { L.sph(.115, CR, [s * .35, .5, .94], { s: [1, 1, .6], q: .15, m: .6, n: 22 }); L.sph(.09, '#fff3c4', [s * .35, .5, .975], { s: [1, 1, .55], q: .15, e: 1.6, n: 20 }); L.sph(.055, '#ff8a2e', [s * .5, .4, .95], { s: [.8, .7, .5], q: .2 }); L.bte(.15, .09, .05, '#e0301e', [s * .38, .46, -1.0], { rr: .04, q: .2, e: 1.1 }); }
    L.bte(.34, .1, .05, '#5a3a28', [0, .44, 1.0], { rr: .045, q: .5 }); for (const x of [-.1, 0, .1]) L.bte(.018, .09, .04, CR, [x, .44, 1.02], { rr: .008, q: .2 }); L.bte(.34, .11, .02, '#fffaf0', [0, .4, -1.03], { rr: .01 });
    // porte-bagages : une valise et deux cannes
    L.bte(.5, .17, .3, '#c9683f', [-.1, .77, -.8], { rr: .05, seg: 3, q: .7 }); for (const x of [-.24, .04]) L.bte(.045, .18, .31, '#8a5230', [x, .772, -.8], { rr: .015 }); L.tube([[-.17, .85, -.8], [-.15, .9, -.8], [-.05, .9, -.8], [-.03, .85, -.8]], .014, '#8a5230', { n: 8 });
    for (const [x, c, a] of [[.28, '#2faf5a', .1], [.37, '#e8543c', -.05]]) L.dans([x, .66, -.84], [-.5, 0, a], 1, L => { L.cap(.024, .22, '#d9a566', [0, .1, 0], { n: 10 }); L.cyl(.005, .012, 1.05, c, [0, .74, 0], { n: 8 }); L.sph(.04, '#3f4a66', [0, .24, .045], { n: 12 }); });
  }, C);
  const vol = pc(L => { L.tore(.115, .02, '#5a3a28', [0, 0, 0], { n: 26 }); L.bte(.2, .025, .02, CR, [0, 0, 0], { rr: .01 }); L.sph(.032, CR, [0, 0, .005]); }, C, [0, .73, .17]); vol.rotation.set(-.55, 0, 0);
  const roue = L => { L.cyl(.235, .235, .2, N, [0, 0, 0], { r: [0, 0, Math.PI / 2], n: 26, q: .7 }); L.cyl(.145, .145, .215, K, [0, 0, 0], { r: [0, 0, Math.PI / 2], n: 22, q: .3 }); for (const s of [1, -1]) { L.sph(.055, CR, [s * .11, 0, 0], { s: [.6, 1, 1], q: .15, m: .6 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; L.sph(.021, '#c9a566', [s * .108, Math.sin(a) * .1, Math.cos(a) * .1], { s: [.4, 1, 1] }); } } }, RO = [[1, .62], [-1, .62], [1, -.62], [-1, -.62]].map(([s, z]) => { const g = new THREE.Group(); g.position.set(s * .5, .235, z); G.add(g); const r = pc(roue, g); r.rotation.order = 'YXZ'; return { g, r, av: z > 0 }; });
  // le gros nœud, tant qu'elle n'est pas vendue
  const noeud = pc(L => { L.bte(.13, .02, .8, '#e8412f', [0, .66, .58], { rr: .009 }); L.bte(1.04, .02, .13, '#e8412f', [0, .655, .58], { rr: .009 }); L.boules([[-.2, .1, 0, .12], [.2, .1, 0, .12], [0, .03, 0, .075]], .06, '#e8412f', { p: [0, .67, .58], n: 30, q: .5 }); L.sph(.07, '#c22c1e', [0, .72, .58], { q: .5 }); }, C);
  // ombre douce au sol, phares la nuit
  const plan = (w, h, f, o = {}) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { n: U.uN }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float n;void main(){${f}}`, ...o })); G.add(p); return p; };
  const om = plan(1.9, 2.9, 'vec2 q=abs(u)*vec2(.95,1.45)-vec2(.4,.85);float d=length(max(q,0.));float a=1.-smoothstep(0.,.55,d);gl_FragColor=vec4(.05,.1,.12,a*a*.55);'), ph = plan(3.4, 5.2, 'float v=1.-(u.y*.5+.5);v=u.y*.5+.5;float w=abs(u.x)/(.28+.72*v);float a=smoothstep(1.,.15,w)*smoothstep(0.,.12,v)*smoothstep(1.,.2,v);gl_FragColor=vec4(vec3(1.,.84,.5)*a*n*.5,1.);', { blending: THREE.AdditiveBlending }); ph.position.set(0, .07, 3.45);
  const A = { x: EXPO[0], z: EXPO[1], c: EXPO[2], v: 0, vx: 0, vz: 0, vir: 0, g: G, a: 0, t: 0, ro: 0, sa: 0, ta: 0, rou: 0, der: 0, choc: 0, tr: null };
  A.place = o => { A.x = o.x; A.z = o.z; A.c = o.c; A.v = A.vx = A.vz = 0; }; A.siege = () => G.position.y + .3 + A.sa;
  // mx, mz : direction voulue ; l : force du pouce. Rend 1 si on vient de cogner
  A.maj = (dt, pilote, mx, mz, l, bruit) => {
    const E = r => 1 - Math.exp(-dt * r); A.t += dt; let coup = 0, d = 0; A.rou = pilote;
    if (pilote && l) { d = tour(Math.atan2(mx, mz) - A.c); const w = clamp(d * 5, -1, 1) * lerp(2.4, 3.7, lisse(0, 4, Math.abs(A.v))); A.c += Math.abs(w * dt) > Math.abs(d) ? d : w * dt; A.vir += (clamp(d * 1.6, -1, 1) - A.vir) * E(9); A.v += (l * 11 * (.4 + .6 * Math.max(0, Math.cos(d))) - A.v) * E(l * 11 > A.v ? 1.7 : 3); } else { A.v += -A.v * E(pilote ? 2.6 : 6); A.vir += -A.vir * E(6); if (Math.abs(A.v) < .05) A.v = 0; }
    const s = Math.sin(A.c), c = Math.cos(A.c); A.vx += (s * A.v - A.vx) * E(5.2); A.vz += (c * A.v - A.vz) * E(5.2); if (!A.v && Math.hypot(A.vx, A.vz) < .05) A.vx = A.vz = 0; A.der = Math.abs(A.vx * c - A.vz * s);
    const q = Math.hypot(A.vx, A.vz); if (q > .01) {
      let X = A.x + A.vx * dt, Z = A.z + A.vz * dt, fort = 0; const heurt = (nx, nz) => { const w = A.vx * nx + A.vz * nz; if (w < 0) { fort = Math.max(fort, -w); const r = w < -4 ? 1.35 : 1; A.vx -= nx * w * r; A.vz -= nz * w * r; } };
      // on glisse le long de ce qu'on touche, au lieu de s'y coller
      for (let n = 0; n < 2; n++) for (const h of HEURTE) { if (h.gens) continue; const dx = X - h[0], dz = Z - h[1], R = h[2] + RAY; if (Math.abs(dx) > R || Math.abs(dz) > R) continue; const d = Math.hypot(dx, dz) || .01; if (d < R) { X = h[0] + dx / d * R; Z = h[1] + dz / d * R; heurt(dx / d, dz / d); } }
      const e = .15, L = lac(X, Z); if (L < .55) { const gx = lac(X + e, Z) - lac(X - e, Z), gz = lac(X, Z + e) - lac(X, Z - e), g = Math.hypot(gx, gz) || 1, p = Math.min(.55 - L, .3); X += gx / g * p; Z += gz / g * p; heurt(gx / g, gz / g); }
      if (roulable(X, Z) || lac(X, Z) < .6 && lac(X, Z) > .3 || !roulable(A.x, A.z)) { A.x = X; A.z = Z; } else { if (roulable(X, A.z)) { A.x = X; heurt(0, A.vz > 0 ? -1 : 1); } else if (roulable(A.x, Z)) { A.z = Z; heurt(A.vx > 0 ? -1 : 1, 0); } else { fort = q; A.vx *= -.4; A.vz *= -.4; } }
      if (fort > .05) { const u = Math.sin(A.c) * A.vx + Math.cos(A.c) * A.vz; A.v = Math.max(u, Math.min(A.v, 1.6)); if (l < .1) A.v = u; } if (fort > 3.2 && !A.choc) { coup = 1; A.choc = 1; } }
    // la caisse vit : elle plonge, penche, rebondit
    const h = haut(A.x, A.z), av = haut(A.x + s * .62, A.z + c * .62), ar = haut(A.x - s * .62, A.z - c * .62), ga = haut(A.x + c * .5, A.z - s * .5), dr = haut(A.x - c * .5, A.z + s * .5); G.position.set(A.x, (h + av + ar) / 3 + .012, A.z); G.rotation.order = 'YXZ'; G.rotation.set(Math.atan2(ar - av, 1.24), A.c, Math.atan2(ga - dr, 1));
    A.choc = Math.max(0, A.choc - dt * 2.4); const r = clamp(q / 9, 0, 1); C.rotation.z = -A.vir * r * -.1 + Math.sin(A.t * 34) * A.choc * .05; C.rotation.x = clamp((q - l * 11) * .006, -.05, .05); A.sa = pilote ? Math.abs(Math.sin(A.t * 13)) * (.008 + r * .022) : 0; C.position.y = A.sa; C.scale.set(1 + A.choc * .04, 1 - A.choc * .07, 1 + A.choc * .03); vol.rotation.z = -A.vir * 1.1;
    A.ro += (A.vx * s + A.vz * c) * dt / .235; for (const w of RO) { w.r.rotation.x = A.ro; if (w.av) w.g.rotation.y = A.vir * .5; } om.position.set(c * .22 + s * .16, .02, s * .22 - c * .16); ph.visible = U.uN.value > .02 && !!pilote;
    // un petit moteur qui fait « pout pout », jamais de souffle continu
    if (bruit && pilote && (A.ta -= dt * (4.2 + r * 5)) < 0) { A.ta = 1; bruit.pout(r); }
    // le tour du lac, chronométré : on compte l'angle parcouru autour de l'eau
    const an = Math.atan2(A.x - 3, A.z + 28); if (!pilote) A.tr = null; else { const u = tour(an - A.a), pl = A.z < 8; if (pl && Math.abs(an) < 1 && Math.sign(an) !== Math.sign(A.a) && A.a) { if (A.tr && Math.abs(A.tr.n) > TAU * .97) { A.fini?.(A.tr.t); } A.tr = { t: 0, n: 0 }; } else if (A.tr) { A.tr.t += dt; A.tr.n += u; } } A.a = an; return coup; };
  A.neuve = v => noeud.visible = v; A.maj(.001, 0, 0, 0, 0); return A;
}
// derrière un arbre ou un toit, on reste visible en petits points
export function fantome(...G) {
  const m = new THREE.ShaderMaterial({ depthFunc: THREE.GreaterDepth, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -400, uniforms: { b: { value: 0 }, r: { value: 2 }, uN: U.uN }, vertexShader: 'attribute vec3 color;varying vec3 c,w;void main(){c=color;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: 'varying vec3 c,w;uniform float b,r,uN;void main(){if(w.y<b)discard;vec2 q=gl_FragCoord.xy/(r*3.);q=mat2(.7071,-.7071,.7071,.7071)*q;if(length(fract(q)-.5)>.4)discard;gl_FragColor=vec4(mix(c,vec3(1.,.9,.7),.25)*(1.-uN*.35),1.);\n#include <colorspace_fragment>\n}' }), L = [];
  for (const g of G) g.traverse(o => { if (o.isMesh && o.geometry.attributes.color) L.push(o); }); const F = L.map(o => { const f = new THREE.Mesh(o.geometry, m); f.renderOrder = 1; f.visible = false; f.frustumCulled = false; o.renderOrder = 2; o.add(f); return [o, f]; }); let vu = false;
  return (x, y, z, r, on, voit = () => true) => { on = on && HEURTE.some(h => !h.gens && h[1] > z + .1 && h[1] < z + 5.5 && Math.abs(h[0] - x) < h[2] + 2.2); if (on || vu) for (const [o, f] of F) { f.visible = on && voit(o); f.geometry = o.geometry; } vu = on; m.uniforms.b.value = y + .14; m.uniforms.r.value = r; };
}
