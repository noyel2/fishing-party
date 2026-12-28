// Le pont entre le monde et la pêche : matières, ondes, gouttes, seau, nénuphars, canards
import { THREE, clamp, lerp, Lot } from './formes.js';
import { lac } from './terrain.js';
import { elague } from './paquets.js';
import { U } from './rendu.js';
const V = THREE.Vector3;
export const FEUILLES = [/* au bout des pontons de l'étang et du marais */ [1.4, 49.2, .36, 1], [2.3, 50.1, .3, 0], [1.9, 51.9, .33, 0], [3.4, 48.7, .28, 0], [-51.8, 56.6, .36, 1], [-52.6, 57.4, .3, 0], [-51.9, 60.4, .34, 1], [-53.1, 60.9, .28, 0], [-61.4, 9.7, .34, 1], [-61.9, 10.5, .28, 0], [-1.95, -.65, .34, 1], [-2.6, -.95, .27, 0], [-2.15, -1.4, .3, 0], [-3.3, -.75, .3, 1], [4.6, -1.4, .33, 1], [5.2, -1.9, .27, 0], [4.7, -2.3, .24, 0], [-3.4, -5.6, .4, 0], [-4.1, -6, .34, 1]];
{ let g = 77; const a = () => (g = g * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 900 && FEUILLES.length < 50; i++) { const w = a() * 6.283, d = Math.sqrt(a()) * 7, x = 21 + Math.cos(w) * d, z = -15 + Math.sin(w) * d, r = .3 + a() * .32, l = lac(x, z); if (l > -.7 || l < -5 || FEUILLES.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + r + .06)) continue; FEUILLES.push([x, z, r, a() < .32 ? 1 : 0]); }
  // et la mare du bois
  for (let i = 0; i < 400 && FEUILLES.length < 66; i++) { const w = 1.9 + a() * 2.6, d = 3 + a() * 2.6, x = -27.5 + Math.cos(w) * d * 1.32, z = 12 + Math.sin(w) * d, r = .3 + a() * .3, l = lac(x, z); if (l > -.65 || FEUILLES.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + r + .06)) continue; FEUILLES.push([x, z, r, a() < .4 ? 1 : 0]); } }

// matière jouet, avec de quoi faire nager : v ajoute un mouvement, uH l'éclat holographique
export function matieres(W) {
  const air = (m, a) => {
    if (!a) return m; const holo = !!(a.u && a.u.uH), vh = a.vh || '', v = a.v || '';
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, a.u || {}, { uT: U.uT }); if (vh || v) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + vh).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + v);
      if (a.f) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + (a.fh || '')).replace('#include <color_fragment>', '#include <color_fragment>\n' + a.f);
      if (holo) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uH,uT;').replace('#include <opaque_fragment>', `#include <opaque_fragment>
        if(uH>0.){vec3 vn=normalize(vViewPosition);float hq=dot(normal,vec3(.7,.9,.2))*.9+dot(vn,vec3(1.3,.6,0.))+uT*.22;vec3 hc=.5+.5*cos(6.283*(vec3(0.,.33,.67)+hq));float hl=dot(gl_FragColor.rgb,vec3(.3,.59,.11));gl_FragColor.rgb=mix(gl_FragColor.rgb,hc*hc*(.25+hl*1.25)+.03,uH*.72);float hb=fract(hq*1.4);gl_FragColor.rgb+=vec3(.6)*smoothstep(.44,.5,hb)*smoothstep(.58,.52,hb)*uH;}`);
    }; const k = vh + v + (a.f || '') + (holo ? 'h' : ''); m.customProgramCacheKey = () => k; return m;
  };
  W.air = air; W.lam = (o, a) => air(new THREE.MeshStandardMaterial({ roughness: .42, ...o }), a); W.ink = o => o; W.encre = m => { m.visible = false; return m; };
}

// ce qui pend au bout du fil : la grenouille de canne.js, et ses collègues
export function leurres(G, W) {
  const f = new THREE.Group(), H = { grenouille: f }, l = G.lure; while (l.children.length) f.add(l.children[0]); l.add(f);
  const T = [1.57, 0, 0], un = (k, fait) => { const g = new THREE.Group(), m = {}; const P = (q, c, p = [0, 0, 0], s, r) => { const o = new THREE.Mesh(q, m[c] ||= W.lam({ color: c, roughness: .28 })); o.position.set(...p); if (s) o.scale.set(...s); if (r) o.rotation.set(...r); o.frustumCulled = false; g.add(o); }; fait(P); g.visible = false; l.add(g); H[k] = g; };
  const b = new THREE.SphereGeometry(1, 22, 16), h = new THREE.SphereGeometry(1, 24, 10, 0, 6.2832, 0, 1.5708), c = new THREE.CylinderGeometry(1, 1, 1, 14), S = (r, x = 1, y = 1, z = 1) => [r * x, r * y, r * z];
  un('bouchon', P => { P(h, '#e8412f', [0, .012, 0], [.053, .056, .053]); P(h, '#fff6e2', [0, .012, 0], [.0525, .048, .0525], T.map(x => x * 2)); P(c, '#fff6e2', [0, .1, 0], [.0065, .11, .0065]); P(b, '#ffc83a', [0, .158, 0], S(.015)); P(c, '#8a5a34', [0, -.055, 0], [.006, .05, .006]); });
  un('aimant', P => { P(new THREE.TorusGeometry(.04, .0185, 14, 26, Math.PI), '#e0402e', [0, -.02, 0]); for (const s of [1, -1]) { P(c, '#e0402e', [s * .04, -.043, 0], [.0185, .048, .0185]); P(c, '#f1f4f7', [s * .04, -.08, 0], [.019, .03, .019]); } P(new THREE.TorusGeometry(.013, .004, 8, 16), '#8b94a6', [0, .049, 0]); });
  const plume = (corps, poil, L) => P => { P(b, corps, [0, 0, 0], [.013, .012, .029 * L]); P(b, '#43302a', [0, .003, -.034 * L], S(.0125)); for (let i = 0; i < 9; i++) P(c, poil, [Math.cos(i * .7) * .02, Math.sin(i * .7) * .02, -.016], [.0021, .042, .0021], [0, 0, i * .7 - 1.57]); for (const s of [1, -1]) P(b, '#fff8ea', [s * .022, .024, .012], [.014, .004, .034], [.2, s * .35, s * .5]); for (const s of [1, 0, -1]) P(c, poil, [s * .008, .002, .055 * L], [.0016, .06, .0016], [1.57, 0, s * .25]); };
  un('seche', plume('#c98a4e', '#ff8a4a', 1)); un('sauterelle', plume('#79bd3a', '#2f8a34', 1.6)); un('luciole', plume('#ffe36a', '#8ff0ff', 1.1));
  un('cuillere', P => { P(b, '#ffd257', [0, 0, 0], [.03, .012, .062]); P(b, '#e8412f', [0, .01, .02], S(.018, 1, .5, 1)); P(b, '#49b6de', [0, 0, -.07], S(.012)); });
  un('dodu', P => { P(b, '#ffcf3a', [0, .01, 0], [.05, .042, .066]); P(b, '#ffcf3a', [0, .065, -.04], S(.035)); P(b, '#ff8a2a', [0, .058, -.08], [.017, .007, .017]); for (const s of [1, -1]) P(b, '#43302a', [s * .021, .076, -.064], S(.007)); });
  un('soucoupette', P => { P(b, '#b9c9dc', [0, 0, 0], [.07, .021, .07]); P(b, '#7fe6f5', [0, .015, 0], S(.036)); for (let i = 0; i < 6; i++) P(b, ['#ff7fc0', '#ffe14a', '#7dffb0'][i % 3], [Math.cos(i * 1.047) * .054, .012, Math.sin(i * 1.047) * .054], S(.0105)); });
  for (const o of f.children) if (o.isMesh) o.castShadow = false; G.tenue = k => { for (const n in H) H[n].visible = n === (H[k] ? k : 'grenouille'); }; G.tenue('grenouille');
  W.appat = k => { const o = H[k].clone(); o.visible = true; o.position.set(0, 0, 0); return o; };
}

export function vivre(W, R, S) {
  // ---------- ondes : une petite simulation autour du leurre ou du poisson ----------
  const N = 256, SZ = 20, mk = () => new THREE.WebGLRenderTarget(N, N, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }), sim = [mk(), mk()], D = Array.from({ length: 10 }, () => new THREE.Vector4()), dq = []; let si = 0;
  const qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sm = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { p: { value: null }, sh: { value: new THREE.Vector2() }, dr: { value: D } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;uniform sampler2D p;uniform vec2 sh;uniform vec4 dr[10];const float e=1./${N}.;
    void main(){vec2 q=u+sh;vec4 c=texture2D(p,q);float a=texture2D(p,q+vec2(e,0.)).r+texture2D(p,q-vec2(e,0.)).r+texture2D(p,q+vec2(0.,e)).r+texture2D(p,q-vec2(0.,e)).r;float v=c.g+(a*.25-c.r)*.5;v*=.987;float h=mix(c.r+v,a*.25,.07)*.998;v=mix(v,0.,.004);float f=c.b*.978;
    for(int i=0;i<10;i++){vec2 d=(u-dr[i].xy);float g=exp(-dot(d,d)/(dr[i].z*dr[i].z));v+=g*dr[i].w;if(dr[i].w>0.)f+=g*dr[i].w*1.5;}
    vec2 b=smoothstep(vec2(0.),vec2(.22),u)*smoothstep(vec2(0.),vec2(.22),1.-u);float k=b.x*b.y;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.){h=0.;v=0.;f=0.;}f*=mix(.965,1.,k);gl_FragColor=vec4(clamp(h,-3.,3.)*mix(.965,1.,k),clamp(v,-2.,2.)*mix(.965,1.,k),min(f,1.6),1.);}` });
  const ss = new THREE.Scene(), sq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), sm); sq.frustumCulled = false; ss.add(sq);
  W.drop = (x, z, r, w) => { if (W.pret) dq.push([x, z, r, w]); };
  W.stepSim = (cx, cz) => {
    const g = SZ / N, nx = Math.round(cx / g) * g, nz = Math.round(cz / g) * g, c = U.uSc.value; sm.uniforms.sh.value.set((nx - c.x) / SZ, (nz - c.y) / SZ); c.set(nx, nz);
    for (let i = 0; i < 10; i++) { const d = dq.shift(); d ? D[i].set((d[0] - nx) / SZ + .5, (d[1] - nz) / SZ + .5, Math.max(d[2], .1) / SZ, d[3]) : D[i].set(0, 0, 1, 0); } if (dq.length > 40) dq.length = 40;
    sm.uniforms.p.value = sim[si].texture; si ^= 1; R.setRenderTarget(sim[si]); R.render(ss, qc); R.setRenderTarget(null); U.uSi.value = sim[si].texture;
  };
  U.uSi.value = sim[0].texture;
  // ---------- gouttes, fumée, étoiles : des petites billes douces ----------
  const DN = 300, dp = new Float32Array(DN * 3), ds = new Float32Array(DN), dk = new Float32Array(DN), da = new Float32Array(DN), dv = [], dl = new Float32Array(DN), dn = new Uint8Array(DN); let di = 0, vivants = 0; for (let i = 0; i < DN; i++) { dv.push(new V()); dp[i * 3 + 1] = -99; }
  const dg = new THREE.BufferGeometry(); for (const [n, b, k] of [['position', dp, 3], ['s', ds, 1], ['kd', dk, 1], ['al', da, 1]]) dg.setAttribute(n, new THREE.BufferAttribute(b, k));
  const dm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 600 }, n: U.uN }, vertexShader: 'attribute float s,kd,al;uniform float k;varying float K,A;void main(){K=kd;A=al;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(s*k/-p.z,0.,150.);}', fragmentShader: `varying float K,A;uniform float n;void main(){vec2 p=gl_PointCoord-.5;float r=length(p),e=.48;if(K>1.5){float a=mod(atan(p.y,p.x)+A*4.,1.2566)-.6283;e=mix(.48,.23,pow(abs(a)/.6283,.72));}float w=fwidth(r)*1.2;float al=smoothstep(e,e-w,r);if(al<.02)discard;float l=clamp(.62-p.y*.95-p.x*.35,0.,1.);
    vec3 c=K<.5?mix(vec3(.55,.83,.88),vec3(1.),smoothstep(.35,.8,l)):K<1.5?mix(vec3(.86,.85,.86),vec3(1.),l):mix(vec3(.98,.68,.18),vec3(1.,.9,.42),l);c*=mix(vec3(1.),vec3(.8,.72,.88),n);gl_FragColor=vec4(c,al*(K<.5?.94:K<1.5?min(1.,A*1.6)*.85:1.));}` });
  const pts = new THREE.Points(dg, dm); pts.frustumCulled = false; pts.renderOrder = 7; pts.visible = false; S.add(pts);
  const one = (x, y, z, vx, vy, vz, s, k, l) => { if (!W.pret) return; const i = di = (di + 1) % DN; dp.set([x, y, z], i * 3); dv[i].set(vx, vy, vz); ds[i] = s; dk[i] = k; dl[i] = l; dn[i] = 0; da[i] = 1; vivants = 1; };
  W.spray = (x, y, z, n, up, out, size = .07) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, o = Math.random() * out; one(x + Math.cos(a) * .05, y, z + Math.sin(a) * .05, Math.cos(a) * o, up * (.3 + Math.random() * .8), Math.sin(a) * o, size * (.55 + Math.random() * 1.15), 0, 9); } /* la tête en bas, une partie des gouttes se décroche et tombe en pluie sur la ville */ if (W.flip && n > 5) for (let i = 0; i < n * .7; i++) { const a = Math.random() * 6.283, o = (.2 + Math.random()) * out * .8; one(x + Math.cos(a) * .1, y + .05, z + Math.sin(a) * .1, Math.cos(a) * o, .4 + Math.random() * up * .5, Math.sin(a) * o, size * (.5 + Math.random() * .9), 0, 1.1 + Math.random() * .7); dn[di] = 1; } };
  W.smoke = (p, n = 1, s = .1) => { for (let i = 0; i < n; i++) one(p.x + (Math.random() - .5) * .05, p.y, p.z, (Math.random() - .5) * .4, .5 + Math.random() * .5, (Math.random() - .5) * .3, s * (.6 + Math.random() * .8), 1, .7); };
  W.stars = (p, n = 6, s = .22) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; one(p.x, p.y, p.z, Math.cos(a) * 2.1, 1.6 + Math.random() * 1.6, Math.sin(a) * 2.1, s, 2, .8); } };
  // couronnes d'éclaboussure
  const cg = (() => { const n = 60, m = 5, P = [], I = []; for (let i = 0; i < n; i++) { const a = i / n * 6.28318, k = Math.pow(.5 + .5 * Math.cos(a * 10), 1.4) * (.7 + .3 * Math.sin(a * 3 + 1)), h = .3 + .7 * k; for (let j = 0; j <= m; j++) { const t = j / m, r = .7 + .42 * Math.pow(t, 1.5) * (.6 + .4 * k); P.push(Math.cos(a) * r, t * h - .04, Math.sin(a) * r); if (j < m) { const b = i * (m + 1) + j, c = (i + 1) % n * (m + 1) + j; I.push(b, b + 1, c, c, b + 1, c + 1); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; })();
  const cm = W.air(new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: .92, toneMapped: false }), { vh: 'varying float vT;', v: 'vT=position.y;', fh: 'varying float vT;', f: 'diffuseColor.rgb=mix(vec3(.42,.72,.8),vec3(1.),smoothstep(0.,.5,vT));' }), crowns = [];
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(cg, cm); m.renderOrder = 6; m.visible = false; m.frustumCulled = false; S.add(m); crowns.push({ m, t: 1, d: .5, r: 1, h: 1 }); } let ci = 0;
  W.crown = (x, z, r, h, d = .55) => { if (!W.pret) return; const c = crowns[ci = (ci + 1) % 6]; c.m.position.set(x, 0, z); c.m.rotation.y = Math.random() * 6; Object.assign(c, { t: 0, r, h, d }); };
  W.drip = dt => {
    pts.visible = !!vivants; if (vivants) { vivants = 0; for (let i = 0; i < DN; i++) if (dl[i] > 0) { vivants = 1; const v = dv[i]; dl[i] -= dt; if (dk[i] === 1) { ds[i] += dt * .16; da[i] = dl[i] / .7; } else { v.y -= (dn[i] ? -7 : dk[i] ? 5 : 9.8) * dt; if (dn[i]) da[i] = 1; else if (dk[i]) da[i] = dl[i]; if (dn[i] && dl[i] < .4) ds[i] *= 1 - dt * 5; } dp[i * 3] += v.x * dt; dp[i * 3 + 1] += v.y * dt; dp[i * 3 + 2] += v.z * dt; if (dl[i] <= 0 || dk[i] === 0 && dp[i * 3 + 1] < 0 && v.y < 0) { if (!dk[i] && Math.random() < .14) W.drop(dp[i * 3], dp[i * 3 + 2], .12, .14); dl[i] = ds[i] = 0; dp[i * 3 + 1] = -99; } } for (const k in dg.attributes) dg.attributes[k].needsUpdate = true; }
    for (const c of crowns) if (c.t < 1) { c.t += dt / c.d; const q = Math.min(1, c.t), y = Math.sin(Math.min(1, q * 1.08) * 3.1416); c.m.visible = q < 1 && y > .02; c.m.scale.set(c.r * (.45 + q * .75), c.h * Math.max(.02, y), c.r * (.45 + q * .75)); }
  };
  // ---------- la silhouette du poisson sous la surface ----------
  const oc = document.createElement('canvas'); oc.width = 128; oc.height = 64; { const g = oc.getContext('2d'); g.fillStyle = '#fff'; g.filter = 'blur(2.5px)'; g.beginPath(); g.moveTo(118, 32); g.bezierCurveTo(96, 8, 56, 10, 28, 29); g.lineTo(8, 14); g.quadraticCurveTo(15, 32, 8, 50); g.lineTo(28, 35); g.bezierCurveTo(56, 54, 96, 56, 118, 32); g.fill(); }
  const ot = new THREE.CanvasTexture(oc), om = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(-.46, 0, 0), new THREE.MeshBasicMaterial({ alphaMap: ot, color: '#123a52', transparent: true, depthWrite: false, opacity: 0 })); om.renderOrder = 4; om.visible = false; S.add(om); let oa = 0;
  W.ombre = (p, h, l, e, dt) => { oa = clamp(oa + (p ? dt * 3 : -dt * 4), 0, .5); om.visible = oa > .01; om.material.opacity = oa; if (p) { om.position.set(p.x, .022, p.z); om.rotation.y = Math.atan2(-h.z, h.x); om.scale.set(l * 1.18, 1, l * clamp(e, .3, 1)); } };
  // ---------- le seau ----------
  const g = new THREE.Group(), pose = (q, o, f) => { const m = new THREE.Mesh(q, W.lam(o)); m.receiveShadow = true; f && f(m); g.add(m); return m; };
  pose(new THREE.LatheGeometry([[.001, 0], [.125, 0], [.14, .012], [.182, .295], [.198, .3], [.202, .315], [.196, .328], [.18, .322], [.158, .24]].map(a => new THREE.Vector2(...a)), 34), { color: '#f7bd2c', side: THREE.DoubleSide, roughness: .3 }, m => m.castShadow = true); pose(new THREE.CircleGeometry(.168, 26), { color: '#3fa9b8', roughness: .12 }, m => { m.rotation.x = -Math.PI / 2; m.position.y = .25; }); pose(new THREE.TorusGeometry(.198, .009, 8, 24, Math.PI), { color: '#fff4dc' }, m => { m.position.y = .31; m.rotation.x = 1.25; }); g.visible = false; S.add(g); W.bucket = g;
  // ---------- nénuphars et canards ----------
  { const L = new Lot(), q = new THREE.LatheGeometry([[0, 0], [.8, 0], [.97, .05], [1, .13], [.95, .145], [.8, .08], [0, .06]].map(q => new THREE.Vector2(...q)), 20, .28, 6.2832 - .56); q.computeVertexNormals(); const vert = new THREE.MeshStandardMaterial({ color: '#58a548', roughness: .5, side: THREE.DoubleSide }), m = new THREE.InstancedMesh(q, vert, FEUILLES.length), F = FEUILLES.filter(f => f[3]);
    for (const [k, h, c] of [[7, .1, '#f59bb8'], [5, .15, '#ffd3de']]) for (let i = 0; i < k; i++) { const a = i / k * 6.2832 + h; L.add(new THREE.SphereGeometry(.075, 10, 8), c, { p: [Math.cos(a) * (.2 - h) * .8, h, Math.sin(a) * (.2 - h) * .8], s: [.6, 1.25, .6] }); } L.sph(.05, '#ffcf4a', [0, .15, 0]);
    const fl = new THREE.InstancedMesh(L.geo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 }), F.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), s = new V(), p = new V(), list = FEUILLES.map(([x, z, r], i) => [x, 0, z, { x: r }, i * 2.4]); FEUILLES.forEach(([x, z, r], i) => { Q.setFromEuler(new THREE.Euler(0, i * 2.4, 0)); m.setMatrixAt(i, M.compose(p.set(x, .012, z), Q, s.setScalar(r))); const j = F.indexOf(FEUILLES[i]); if (j >= 0) fl.setMatrixAt(j, M.compose(p.set(x, .03, z), Q, s.setScalar(r * 2.6))); });
    for (const o of [m, fl]) { o.receiveShadow = true; o.renderOrder = 3; elague(o); S.add(o); } W.pads = { list, bl: F.map(([x, z]) => [x, 0, z]), m, fl }; }
  { const b = new THREE.SphereGeometry(1, 20, 14), M = {}, P = (g, c, p, s, rx = 0) => { const o = new THREE.Mesh(b, M[c] ||= W.lam({ color: c, roughness: .5 })); o.position.set(...p); o.scale.set(...s); o.rotation.x = rx; o.castShadow = true; g.add(o); return o; }; W.ducks = [];
    for (let i = 0; i < 4; i++) { const g = new THREE.Group(), ailes = [], yeux = [], c = i ? '#ffd65a' : '#fff6e6'; P(g, c, [0, .1, 0], [.2, .16, .32]); P(g, c, [0, .19, .27], [.1, .1, .11], -.7); P(g, c, [0, .26, -.22], [.085, .16, .095]); P(g, i ? c : '#2f8f63', [0, .4, -.26], [.125, .125, .135]); P(g, '#ff9a3a', [0, .37, -.41], [.06, .024, .08]); for (const s of [1, -1]) { yeux.push(P(g, '#43302a', [s * .09, .43, -.34], [.02, .024, .02])); const a = P(g, i ? '#ffc545' : '#e6d9c3', [s * .17, .14, .04], [.05, .1, .21]); a.s = s; ailes.push(a); } g.scale.setScalar((i ? .42 : 1) * 1.45); S.add(g); W.ducks.push({ g, ailes, yeux }); } }
  W.deco = () => { }; W.eteint = () => { dq.length = 0; vivants = 0; dl.fill(0); for (let i = 0; i < DN; i++) dp[i * 3 + 1] = -99; pts.visible = om.visible = false; oa = 0; for (const c of crowns) { c.t = 1; c.m.visible = false; } }; W.points = (h, fov) => { dm.uniforms.k.value = h / (2 * Math.tan(fov * Math.PI / 360)); }; W.caches = [pts, om, ...crowns.map(c => c.m)];
}

// les fichiers de la pêche se lisent dans l'ordre, une fois la 3D prête
const FICHIERS = ['outils', 'fish', 'betes', 'especes', 'nouveaux', 'fers', 'marins', 'engloutis', 'celestes', 'volcaniques', 'spectraux', 'extras', 'materiel', 'sound', 'vivant', 'coins', 'bestiaire', 'partie', 'boutique'];
export const charge = () => { window.THREE = THREE; return Promise.all(FICHIERS.map(f => new Promise((ok, non) => { const s = document.createElement('script'); s.src = 'peche/' + f + '.js'; s.async = false; s.onload = ok; s.onerror = () => non(new Error('peche/' + f)); document.head.append(s); }))); };
