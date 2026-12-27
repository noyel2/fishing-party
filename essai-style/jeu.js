import { THREE, clamp, lerp, lisse } from './formes.js';
import { haut, lac, PONT, maille, distances } from './terrain.js';
import { decor, lointain, HEURTE } from './decor.js';
import { matiere, eau, ciel, studio, cuisson, U, SOLEIL } from './rendu.js';
import { heros, poisson } from './heros.js';
import { creeGear, creeMains } from './canne.js';
const $ = i => document.getElementById(i), V = THREE.Vector3, Q = new URLSearchParams(location.search), CALME = matchMedia('(prefers-reduced-motion:reduce)').matches;
const R = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .05, 700);
// ---------- monde ----------
const L = decor(), geo = L.geo(), sol = maille();
const ombres = Q.has('cuit') ? null : (await import('./ombres.js')).default;
if (ombres) { const b = atob(ombres.sommets), a = geo.attributes.aS; if (b.length !== a.count) console.error('ombres à refaire', b.length, a.count); for (let i = 0; i < a.count; i++) a.setW(i, b.charCodeAt(i) / 255); }
const carte = new THREE.Texture(); carte.flipY = false; carte.minFilter = carte.magFilter = THREE.LinearFilter; carte.generateMipmaps = false; U.uL.value = carte; U.uD.value = distances();
if (ombres) { const i = new Image(); i.src = ombres.image; await i.decode(); carte.image = i; carte.needsUpdate = true; }
// découpé en carrés : seul ce qui est à l'écran est dessiné
function carres(g, m, t, omb) { const p = g.attributes.position, I = g.index.array, B = new Map(), G = new THREE.Group(); for (let i = 0; i < I.length; i += 3) { const x = Math.floor((p.getX(I[i]) + 3) / t), z = Math.floor((p.getZ(I[i]) + 3) / t), k = x + ',' + z; let l = B.get(k); if (!l) B.set(k, l = []); l.push(I[i], I[i + 1], I[i + 2]); } for (const l of B.values()) { const q = new THREE.BufferGeometry(); for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); q.setIndex(l); const b = new THREE.Box3(), v = new THREE.Vector3(); for (const i of l) b.expandByPoint(v.fromBufferAttribute(p, i)); q.boundingBox = b; q.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); const o = new THREE.Mesh(q, m); o.castShadow = o.receiveShadow = !!omb; o.matrixAutoUpdate = false; G.add(o); } S.add(G); return G; }
const deco = carres(geo, matiere(), 6, 1), terre = carres(sol, matiere({ sol: 1 }), 9, 0);
const mer = new THREE.Mesh(new THREE.PlaneGeometry(26, 21).rotateX(-Math.PI / 2).translate(.4, 0, -7), eau()); S.add(mer);
const loin = new THREE.Mesh(lointain().geo(), matiere({ loin: 1 })); loin.frustumCulled = false; S.add(loin); const dome = ciel(); S.add(dome);
const jour = new THREE.DirectionalLight('#fff', 3); jour.position.copy(SOLEIL).multiplyScalar(40).add(new V(0, 0, -2)); jour.target.position.set(0, 0, -2); jour.castShadow = true; Object.assign(jour.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 5, far: 80 }); jour.shadow.mapSize.set(2048, 2048); jour.shadow.bias = -.0006; jour.shadow.normalBias = .05; S.add(jour, jour.target);
const lampes = [[-PONT.w + .02, PONT.y + 1.1, PONT.z1 + .12, 5], [-3.2, 1.5, 6.0, 7]].map(([x, y, z, i]) => { const l = new THREE.PointLight('#ffb45c', 0, 7, 1.7); l.position.set(x, y, z); l.userData.i = i; S.add(l); return l; });
const halo = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), d = g.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, .75], [.12, .42], [.35, .13], [.7, .03], [1, 0]].forEach(([a, o]) => d.addColorStop(a, `rgba(255,186,96,${o})`)); g.fillStyle = d; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return [[-PONT.w + .02, PONT.y + 1.05, PONT.z1 + .12, 1.7]].map(([x, y, z, s]) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, blending: THREE.AdditiveBlending, depthWrite: false })); o.position.set(x, y, z); o.scale.setScalar(s); S.add(o); return o; }); })();
// ---------- heures ----------
const C = c => new THREE.Color(c), H = {
  matin: { s: C('#ffe6bf'), i: 3.7, e: .5, x: .98, n: 0, ciel: ['#d9efe6', '#6cc4e0', '#1f7fbd'], b: '#0e6f86', h: '#4fb8ac', l: '#ffffff', lk: 1 },
  soir: { s: C('#ffb06c'), i: 2.3, e: .95, x: .98, n: 1, ciel: ['#ff9a5e', '#d5698a', '#37407f'], b: '#1d3568', h: '#5b6fa0', l: '#c98a9c', lk: 1 } };
const envs = { matin: studio(R, 0), soir: studio(R, 1) }; let heure = Q.get('h') || 'matin';
function regle(k) { heure = k; const h = H[k]; jour.color.copy(h.s); jour.intensity = h.i; S.environment = envs[k]; S.environmentIntensity = h.e; U.uSH.value = envs[k].userData.sh; U.uEk.value = h.e; R.toneMappingExposure = h.x; U.uN.value = h.n; const u = dome.material.uniforms; u.a.value.set(h.ciel[0]); u.b.value.set(h.ciel[1]); u.c.value.set(h.ciel[2]); U.uBas.value.set(h.b); U.uHautC.value.set(h.h); U.uSC.value.copy(h.s).multiplyScalar(h.i); lampes.forEach(l => { l.intensity = l.userData.i; l.visible = !!h.n; }); halo.forEach(o => o.visible = !!h.n); $('heure').textContent = k === 'matin' ? 'Le soir' : 'Le matin'; }
regle(heure);
// ---------- pêcheur, canne, prise ----------
const P = heros(); P.x = .1; P.z = 5.1; P.cap = -.15; S.add(P.g);
const T = U.uT, mains = new THREE.Group(); S.add(mains);
const W = { hands: mains, scene: S, cam, vcam: cam, w: 1, h: 1, time: T, ramp: null, ink() { }, air: x => x, std: ({ rug, shininess, specular, ...o }) => new THREE.MeshStandardMaterial({ roughness: rug ?? .32, ...o }), lam: o => new THREE.MeshStandardMaterial({ roughness: .3, ...o }),
  paint(w, h, f, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; },
  peau() { const m = new THREE.MeshStandardMaterial({ color: '#f0b48a', roughness: .48 }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aC,aR;varying float vC,vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=aC;vR=aR;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vC,vR;').replace('#include <color_fragment>', 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.30,.17),smoothstep(0.,.5,vR)*.2);diffuseColor.rgb*=mix(vec3(1.),vec3(.52,.24,.16),smoothstep(.2,.75,vC)*.8);'); }; return m; } };
const G = creeGear(W, creeMains(W)); G.lure.visible = false; G.g.traverse(o => { o.receiveShadow = o.castShadow = false; });
const bou = new THREE.Group(), bm = (c, r = .25) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), bs = (g, m, y, s) => { const o = new THREE.Mesh(g, m); o.position.y = y; if (s) o.scale.set(...s); bou.add(o); }; { const g = new THREE.SphereGeometry(1, 28, 18); bs(new THREE.SphereGeometry(1, 28, 12, 0, 7, 0, 1.6), bm('#e8412f'), .02, [.1, .115, .1]); bs(g, bm('#fff8e8'), .0, [.098, .085, .098]); bs(new THREE.CylinderGeometry(.012, .012, .2, 10), bm('#fff8e8'), .2); bs(g, bm('#ffc83a'), .31, [.026, .026, .026]); } S.add(bou);
const pris = poisson(); S.add(pris);
// ---------- reflet de l'eau : petite image douce, redessinée en miroir ----------
const RT = new THREE.WebGLRenderTarget(256, 512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), vc = new THREE.PerspectiveCamera(), n = new V(0, 1, 0), v1 = new V(), v2 = new V(), pl = new THREE.Plane(), cp = new THREE.Vector4(), q4 = new THREE.Vector4(); U.uR.value = RT.texture;
function reflet() {
  cam.updateMatrixWorld(); v1.setFromMatrixPosition(cam.matrixWorld); vc.position.set(v1.x, -v1.y, v1.z); cam.getWorldDirection(v2); v2.add(v1); v2.y *= -1; vc.up.set(0, 1, 0).applyQuaternion(cam.quaternion); vc.up.y *= -1; vc.up.negate(); vc.up.set(0, 1, 0).applyQuaternion(cam.quaternion).reflect(n); vc.lookAt(v2); vc.near = cam.near; vc.far = cam.far; vc.updateMatrixWorld(); vc.projectionMatrix.copy(cam.projectionMatrix); vc.matrixWorldInverse.copy(vc.matrixWorld).invert();
  U.uRM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
  pl.setFromNormalAndCoplanarPoint(n, v2.set(0, 0, 0)).applyMatrix4(vc.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const M = vc.projectionMatrix, e = M.elements; q4.set((Math.sign(cp.x) + e[8]) / e[0], (Math.sign(cp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); cp.multiplyScalar(2 / cp.dot(q4)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1; e[14] = cp.w; vc.projectionMatrixInverse.copy(M).invert();
  const a = [mer, terre, mains, G.line, P.g].map(o => [o, o.visible]); mer.visible = mains.visible = terre.visible = G.line.visible = false; R.setRenderTarget(RT); R.render(S, vc); R.setRenderTarget(null); a.forEach(([o, k]) => o.visible = k);
}
// ---------- caméra et gestes ----------
let mode = 'marche', k = 0, but = 0, regardX = 0, regardY = 0, rx = 0, ry = 0, vit = 0, montre = 0, mk = 0, doigt = null, prox = 0, bouge = 0; const cible = new V(.3, .9, 4.2), base = new V(), dir = new V(0, 1, 0), pull = new V(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), pa = new V(), pb = new V(), m4 = new THREE.Matrix4(), e4 = new THREE.Euler(0, 0, 0, 'YXZ'), UP = new V(0, 1, 0), lp = new V(-1.15, 0, -9.6), hp = new V();
const surPont = (x, z) => Math.abs(x - PONT.x) < PONT.w - .2 && z > PONT.z1 + .25 && z < PONT.z0 + .3, libre = (x, z) => surPont(x, z) || lac(x, z) > .3 && Math.abs(x) < 10 && z < 11.5 && z > 1 && !HEURTE.some(h => Math.hypot(h[0] - x, h[1] - z) < h[2] + .2);
const solY = (x, z) => { const h = haut(x, z); return Math.abs(x) < PONT.w && z < PONT.z0 + .1 && z > PONT.z1 ? PONT.y : Math.abs(x) < PONT.w ? lerp(PONT.y, h, lisse(PONT.z0 + .1, PONT.z0 + .5, z)) : h; };
addEventListener('pointerdown', e => { if (e.target.closest('button')) return; doigt = { id: e.pointerId, x: e.clientX, y: e.clientY, X: e.clientX, Y: e.clientY }; });
addEventListener('pointermove', e => { if (!doigt || e.pointerId !== doigt.id) return; if (but) { regardX = clamp(regardX - (e.clientX - doigt.X) * .003, -.6, .6); regardY = clamp(regardY - (e.clientY - doigt.Y) * .002, -.22, .3); } doigt.X = e.clientX; doigt.Y = e.clientY; });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (doigt && e.pointerId === doigt.id) doigt = null; });
const touches = {}; addEventListener('keydown', e => touches[e.key] = 1); addEventListener('keyup', e => delete touches[e.key]); addEventListener('blur', () => { for (const t in touches) delete touches[t]; });
$('peche').onclick = () => { but = 1; montre = 0; regardX = regardY = 0; }; $('retour').onclick = () => { but = 0; montre = 0; }; $('prise').onclick = () => { montre ^= 1; }; $('heure').onclick = () => regle(heure === 'matin' ? 'soir' : 'matin');
let w0 = 0, h0 = 0, dpr = 0, qual = Math.min(devicePixelRatio || 1, 2);
function taille() { const w = innerWidth, h = innerHeight; if (w === w0 && h === h0 && dpr === qual) return; w0 = w; h0 = h; dpr = qual; R.setPixelRatio(qual); R.setSize(w, h, false); cam.aspect = w / h; W.w = w; W.h = h; const m = 560 / Math.max(w, h); RT.setSize(Math.round(w * m), Math.round(h * m)); }
function pas(dt) {
  T.value += dt; const t = T.value, E = r => 1 - Math.exp(-dt * r);
  // marche
  let mx = 0, mz = 0; if (!but && k < .1) { if (doigt) { mx = (doigt.X - doigt.x) / 46; mz = (doigt.Y - doigt.y) / 46; const l = Math.hypot(mx, mz); if (l > 1) { doigt.x += (l - 1) * mx / l * 46; doigt.y += (l - 1) * mz / l * 46; } } mx += (touches.ArrowRight || 0) - (touches.ArrowLeft || 0); mz += (touches.ArrowDown || 0) - (touches.ArrowUp || 0); }
  let l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; l = 1; } if (l < .14) l = 0; vit += (l - vit) * E(12); if (l) { bouge = 1; const c = Math.atan2(mx, mz); let d = c - P.cap; d = Math.atan2(Math.sin(d), Math.cos(d)); P.cap += d * E(14); } else if (!but && !bouge) P.cap = -.12;
  if (vit > .02 && l) { const s = vit * 3.5 * dt, dx = mx / l * s, dz = mz / l * s; if (libre(P.x + dx, P.z + dz)) { P.x += dx; P.z += dz; } else if (libre(P.x + dx, P.z)) P.x += dx; else if (libre(P.x, P.z + dz)) P.z += dz; }
  if (but) { const e = E(5); P.x += (0 - P.x) * e; P.z += (-1.9 - P.z) * e; let d = Math.PI - P.cap; d = Math.atan2(Math.sin(d), Math.cos(d)); P.cap += d * E(9); }
  P.y = solY(P.x, P.z); P.maj(dt, vit, t); prox = !but && P.z < 3.4 && surPont(P.x, P.z);
  // caméra : du dessus vers les yeux, d'un seul mouvement
  k = CALME ? but : clamp(k + (but ? 1 : -1) * dt / 1.25, 0, 1); const z = k * k * (3 - 2 * k), A = cam.aspect, fv = 26, larg = A < .8 ? 8.3 : 12.5, D = Math.max(larg / 2 / Math.tan(Math.atan(Math.tan(fv * Math.PI / 360) * A)), 24), pi = .80;
  cible.x += (clamp(P.x, -5, 5) * .92 - cible.x) * E(5); cible.z += (P.z - (A < .8 ? 1.55 : .8) - cible.z) * E(5); cible.y = .75; pa.set(cible.x, cible.y + Math.sin(pi) * D, cible.z + Math.cos(pi) * D); m4.lookAt(pa, cible, UP); qa.setFromRotationMatrix(m4);
  rx += (regardX - rx) * E(10); ry += (regardY - ry) * E(10); pb.set(0, PONT.y + 1.55 + Math.sin(t * 1.1) * .006, -2.05); e4.set(-.075 + ry + Math.sin(t * .9) * .002, rx, 0); qb.setFromEuler(e4); const zp = lisse(0, .9, k); cam.position.lerpVectors(pa, pb, 1 - (1 - zp) ** 2.4); cam.quaternion.slerpQuaternions(qa, qb, lisse(.25, 1, k)); cam.fov = lerp(fv, A < .8 ? 64 : 52, z); cam.near = lerp(2, .06, lisse(0, .8, k)); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  P.g.visible = k < .8; U.uH.value.set(P.x, P.y, P.z); U.uHk.value = 1;
  // canne
  const f = k > .72; mains.visible = f; G.line.visible = bou.visible = f; pris.visible = f && mk > .01; mk = clamp(mk + (montre && k > .9 ? 1 : -1) * dt * 1.9, 0, 1); const mz2 = mk * mk * (3 - 2 * mk);
  if (f) { const s = lisse(.72, 1, k), wd = A > 1 ? 1 : 0; base.set(wd ? .2 : .1, (wd ? -.2 : -.235) - (1 - s) * .5 + Math.sin(t * 1.3) * .003, -.7).applyQuaternion(cam.quaternion).add(cam.position); const p = lerp(.82, 1.28, mz2), y = rx - .04 + mz2 * .1; dir.set(-Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)); if (!montre) lp.y = Math.sin(t * 2.1) * .012;
    hp.set(-.15, .06 + (1 - mz2) * -.9, -1.22).applyQuaternion(cam.quaternion).add(cam.position); pull.copy(mk > .3 ? hp : lp).sub(G.S.tip0).normalize().multiplyScalar(lerp(.1, .5, mz2)); if (mk > 0 && mk < 1) G.S.crank += dt * 9; else G.S.crank += (Math.ceil(G.S.crank / 6.28319 - .02) * 6.28319 - G.S.crank) * E(6); G.S.rotor += dt * (mk > 0 && mk < 1 ? 26 : 0); G.step(dt, base, dir, pull); G.draw(cam, dt);
    pris.position.copy(hp); pris.rotation.set(Math.sin(t * 1.7) * .04, rx - 1.42 + Math.sin(t * .8) * .16, Math.sin(t * 2.3) * .05); pris.scale.setScalar(1.02); pris.userData.maj(t); v1.copy(hp); v1.y += .355; bou.position.set(lp.x, lp.y + .01, lp.z); bou.rotation.set(Math.sin(t * 1.4) * .07, 0, Math.sin(t * 1.8) * .07); bou.scale.setScalar(1.9); bou.visible = f && mk < .5; if (mk < .5) { v1.copy(lp); v1.y += .55; } G.thread(v1, G.S.tip.distanceTo(v1) * (mk < .5 ? 1.02 : 1), dt, 0); }
  $('peche').hidden = !(prox && k < .05 && !vue); $('retour').hidden = $('prise').hidden = !(but && k > .95 && !vue); $('heure').hidden = !!vue; const tx = montre ? 'Relâcher' : 'Voir une prise'; if ($('prise').textContent !== tx) $('prise').textContent = tx;
}
let vue = Q.has('photo') ? 1 : 0; function image() { taille(); reflet(); R.render(S, cam); }
if (Q.has('cuit')) window.cuit = n => cuisson(R, geo, maille(1), 90 * n | 0, 220 * n | 0);
else {
  // tout est préparé avant de lever le rideau : aucune saccade au premier passage
  R.shadowMap.needsUpdate = true; taille(); for (const z of ['soir', 'matin']) { regle(z); image(); } regle(Q.get('h') || 'matin'); k = 1; but = 1; mk = 1; montre = 1; pas(.016); G.LH.fait('tourne'); image(); k = but = mk = montre = 0; P.x = .1; P.z = 5.1; P.cap = -.12; cible.set(-.05, .75, 3.6); pas(.016); image(); await document.fonts.load('20px Titre'); $('voile').classList.add('fini');
}
let av = 0, lent = 0, nb = 0; const boucle = t => { requestAnimationFrame(boucle); const d = (t - av) / 1000; av = t; if (window.fige) return; pas(Math.min(d, .05)); image(); // s'adapte au téléphone
  if (d < .2 && nb++ > 60) { lent = lent * .97 + d * .03; if (lent > .0215 && qual > 1.25) { qual = Math.max(1.25, qual - .25); lent = .016; nb = 0; } } };
window.ES = { pas, image, R, S, P, U, H, regle, cam, va(o) { if (o.x !== undefined) { P.x = o.x; P.z = o.z; bouge = 1; P.cap = o.cap ?? 0; cible.set(P.x, .75, P.z - 1.5); } if (o.but !== undefined) { but = o.but; k = o.but; montre = mk = o.montre || 0; } if (o.rx !== undefined) { regardX = rx = o.rx; } vue = o.vue ?? vue; } };
if (!Q.has('cuit')) requestAnimationFrame(boucle); window.pret = 1; document.body.dataset.ok = 1;
