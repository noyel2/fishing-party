// Le sol « cuit » : la peinture du terrain, ses ombres douces et le noir sous les objets sont calculés une seule fois,
// case par case, dans une grande image qui suit le joueur. À l'écran, il ne reste qu'à la lire.
const Cuisson = (() => {
  const C0 = 15, K = 4, N = LEGER ? 512 : 768, T = N * K, { R, scene, sun } = W, U = { uB: { value: null }, uI: { value: Array.from({ length: K * K }, () => new T3.Vector2(1e6, 1e6)) }, uBon: { value: 0 } };
  const rt = new T3.WebGLRenderTarget(T, T, { minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, wrapS: T3.RepeatWrapping, wrapT: T3.RepeatWrapping, depthBuffer: true, anisotropy: 4 }); U.uB.value = rt.texture; rt.scissorTest = true;
  const cam = new T3.OrthographicCamera(-C0 / 2, C0 / 2, C0 / 2, -C0 / 2, 1, 260); cam.up.set(0, 0, -1); cam.layers.set(3); const tous = new T3.Camera(); tous.layers.enableAll();
  // le rendu des ombres ne regarde que les calques de la caméra : ici tout le décor doit projeter la sienne
  const sm = R.shadowMap, r0 = sm.render.bind(sm); sm.render = (l, s, c) => r0(l, s, c === cam ? tous : c);
  const cases = Array.from({ length: K * K }, () => ({ i: 1e6, j: 1e6, s: '' })), md = v => ((v % K) + K) % K; let sig = '', actif = 1;
  // lecture dans la matière du sol : cOK vaut 1 si la case est prête
  const lire = 'uniform sampler2D uB;uniform vec2 uI[16];uniform float uBon;', code = `vec2 cq=vec2(vWP.x,-vWP.z)/${C0}.;vec4 cb=texture2D(uB,cq/${K}.);if(uBon>0.){vec2 ci=floor(cq),cm=mod(ci,${K}.);vec2 id=uI[int(cm.y)*${K}+int(cm.x)];if(id==ci&&vUp>.66){cOK=1.;cS=cb.a;sN=0.;float dt=texture2D(uG,vWP.xz*.47).r;diffuseColor.rgb=cb.rgb*cb.rgb*(.72+.56*dt);}}`;
  const ecrire = `{ vec4 sc=vDirectionalShadowCoord[0]; float o=0.; for(int i=0;i<8;i++){ float a=float(i)*2.4,r=sqrt((float(i)+.5)/8.)*.0085; vec4 s2=sc; s2.xy+=vec2(cos(a),sin(a))*r; o+=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,s2); } gl_FragColor=vec4(sqrt(clamp(diffuseColor.rgb,0.,1.)),smoothstep(.0,1.,o/8.)); }`;
  // la carte d'ombre de la cuisson est à part : celle de la vue n'est pas à refaire après
  let omB = null; const omM = new T3.Matrix4(), omV = new T3.Matrix4();
  // en marchant, une case est peinte en quatre bandes, une par passage
  let bande = null; function cuire(i, j, p = 0, n = 1) {
    const c = sun.shadow.camera, b = [c.left, c.right, c.top, c.bottom], cx = (i + .5) * C0, cz = (j + .5) * C0, tp = sun.target.position.clone(), sp = sun.position.clone(), au = sm.autoUpdate, D = LK.lkD.value, Nn = LK.lkN.value, col = md(i), row = md(-j - 1), on = U.uBon.value;
    Ile.autour(cx, cz, 23); const y = ground(cx, cz); sun.target.position.set(cx, y, cz); sun.position.copy(W.sunD).multiplyScalar(90).add(sun.target.position); sun.target.updateMatrixWorld(); sun.updateMatrixWorld(); c.left = c.bottom = -17; c.right = c.top = 17; c.updateProjectionMatrix();
    cam.position.set(cx, 200, cz); cam.lookAt(cx, 0, cz); cam.updateMatrixWorld(); LK.lkD.value = 400; LK.lkN.value = 1; U.uBon.value = 0; const nu = sm.needsUpdate, sh = sun.shadow, mA = sh.map; sm.autoUpdate = false; omV.copy(sh.matrix); sh.map = omB; sm.needsUpdate = !p || !omB; if (p) sh.matrix.copy(omM);
    rt.viewport.set(col * N, row * N, N, N); rt.scissor.set(col * N, row * N + p * N / n, N, N / n); R.setRenderTarget(rt); R.clear(); R.render(scene, cam); R.setRenderTarget(null); omB = sh.map; omM.copy(sh.matrix); sh.map = mA; sh.matrix.copy(omV);
    [c.left, c.right, c.top, c.bottom] = b; c.updateProjectionMatrix(); sun.target.position.copy(tp); sun.position.copy(sp); sun.target.updateMatrixWorld(); LK.lkD.value = D; LK.lkN.value = Nn; U.uBon.value = on; sm.autoUpdate = au; sm.needsUpdate = nu || !mA;
    const q = cases[row * K + col], v = U.uI.value[row * K + col]; if (p + 1 < n) { if (q.i !== i || q.j !== j) { q.i = 1e6; v.set(1e6, 1e6); } bande = [i, j, p + 1, n, sig]; } else { bande = null; q.i = i; q.j = j; q.s = sig; v.set(i, -j - 1); } Ile.retrier();
  }
  // une case au plus par appel, la plus proche d'abord ; les lointaines attendent leur tour pour ne jamais faire d'à-coup
  let repos = 0;
  function pas(x, z, s, tout) {
    if (!actif || W.style === 'bd') { U.uBon.value = 0; return; } U.uBon.value = 1; sig = s; if (bande) { const b = bande; bande = null; if (!tout && b[4] === sig && Ile.pret((b[0] + .5) * C0, (b[1] + .5) * C0)) { cuire(b[0], b[1], b[2], b[3]); return 1; } } const i0 = Math.round(x / C0) - 2, j0 = Math.round((z - 5) / C0) - 2; let m = 1e9, b = null, n = 0;
    do { m = 1e9; b = null; for (let i = i0; i < i0 + K; i++) for (let j = j0; j < j0 + K; j++) { const q = cases[md(-j - 1) * K + md(i)], bon = q.i === i && q.j === j; if (bon && q.s === sig || !Ile.pret((i + .5) * C0, (j + .5) * C0)) continue; const d = Math.hypot((i + .5) * C0 - x, (j + .5) * C0 - z + 5) + (bon ? 40 : 0); if (d < m) { m = d; b = [i, j]; } } if (b && !tout && m > 17 && ++repos < 3) return 0; if (b) { repos = 0; cuire(...b, 0, tout ? 1 : 4); n++; } } while (tout && b && n < 4); return n;
  }
  const vide = () => { for (const q of cases) q.s = 'x'; };
  return { U, lire, code, ecrire, pas, vide, rt, set actif(v) { actif = v; } };
})();
