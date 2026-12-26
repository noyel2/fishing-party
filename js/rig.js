'use strict';
// La canne en main : tige souple calculée comme une poutre, fil simulé point par point, moulinet et mains.
const Rig = (() => {
  const N = 16, M = 30, RAD = 9, g = Model.G(), grip = Model.G(), P = [], dir = [], w = [], wv = [], A = new V3(), B = new V3(), F = new V3(), D0 = new V3(0, 1, 0), Dv = new V3(), Q = new THREE.Quaternion(), X = new V3(), Y = new V3();
  for (let i = 0; i <= N; i++) { P.push(new V3()); dir.push(new V3(0, 1, 0)); w.push(new V3()); wv.push(new V3()); }
  const ge = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * RAD * 3), nor = new Float32Array(pos.length), col = new Float32Array(pos.length), ix = []; for (let i = 0; i < N; i++) for (let j = 0; j < RAD; j++) { const a = i * RAD + j, b = i * RAD + (j + 1) % RAD; ix.push(a, a + RAD, b, b, a + RAD, b + RAD); }
  ge.setIndex(ix); ge.setAttribute('position', new THREE.BufferAttribute(pos, 3)); ge.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); ge.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const rodM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .32, metalness: .1 }), rod = new THREE.Mesh(ge, rodM); rod.frustumCulled = false; g.add(rod, grip); const guides = [];
  let len = 2.5, flex = 1, rad = .03, crank, spool, tier = 0, spin = 0;
  function build(rt, reelT) {
    tier = rt; flex = [1.25, 1.15, 1.05, .98, .92, .88, .85][rt]; len = 2.3 + rt * .09; rad = rt ? .023 : .03; const c = new THREE.Color(GEAR.rod.col[rt]), c2 = new THREE.Color(rt === 0 ? '#5a3a20' : rt === 1 ? '#7d7a2c' : '#ffffff'); rodM.roughness = rt < 2 ? .8 : .22; rodM.emissive.set(rt > 4 ? GEAR.rod.col[rt] : '#000'); rodM.emissiveIntensity = .35;
    for (let i = 0; i <= N; i++) for (let j = 0; j < RAD; j++) { const q = i === 0 || (i % 3 === 0) ? c2 : c, k = (i * RAD + j) * 3; col[k] = q.r; col[k + 1] = q.g; col[k + 2] = q.b; } ge.attributes.color.needsUpdate = true;
    guides.forEach(q => g.remove(q)); guides.length = 0; for (let i = 4; i <= N; i += 3) { const q = new THREE.Mesh(Model.tor(.16), Model.mat(rt ? '#e6edf6' : '#8d9aa8')); q.scale.setScalar(.042 * (1 - i / N * .55)); q.userData.i = i; g.add(q); guides.push(q); }
    grip.clear(); const cork = rt < 2 ? '#7c5230' : '#d9a066', metal = GEAR.rod.col[reelT], h = Model.G(); Model.cy(h, cork, [0, -.13, 0], .034, .5); Model.cy(h, '#22283a', [0, -.39, 0], .04, .05); Model.cy(h, '#22283a', [0, .13, 0], .036, .05); Model.cy(h, '#c9d3e0', [0, .02, 0], .037, .12);
    // Moulinet
    const r = Model.G(); r.position.set(0, .02, .13); Model.box(r, '#22283a', [0, 0, -.05], [.03, .05, .1]); Model.cy(r, metal, [0, 0, .02], .052, .1); spool = Model.G(); spool.position.set(0, .1, .02); Model.cy(spool, '#f4f7fb', [0, 0, 0], .058, .075); Model.cy(spool, metal, [0, .042, 0], .066, .015); Model.cy(spool, metal, [0, -.042, 0], .066, .015); Model.add(spool, Model.tor(.09, Math.PI), '#dfe6ef', [0, .02, 0], [0, 0, 0], .085); r.add(spool);
    crank = Model.G(); crank.position.set(-.055, 0, .02); Model.cy(crank, '#dfe6ef', [-.03, 0, 0], .012, .07, [0, 0, Math.PI / 2]); Model.box(crank, '#dfe6ef', [-.07, .05, 0], [.016, .13, .022]); Model.sph(crank, '#e5484d', [-.1, .11, 0], [.035, .024, .024]); r.add(crank); h.add(r); grip.add(h);
    // Main droite serrée autour du manche, manche de chemise
    const cap = (r0, l) => new THREE.CapsuleGeometry(r0, l, 5, 12), skin = '#d2906c', sk2 = '#c27f5d'; Model.add(grip, cap(.05, .06), skin, [.045, -.12, .012], [0, 0, .15], [1, 1, 1.25]); for (let i = 0; i < 4; i++) { Model.add(grip, cap(.0165, .05), i % 2 ? skin : sk2, [.004, -.062 - i * .036, -.044], [0, 0, 1.45]); Model.add(grip, cap(.0155, .03), skin, [-.034, -.064 - i * .036, -.018], [1.2, 0, 0]); } Model.add(grip, cap(.02, .055), skin, [-.012, -.035, .042], [.1, 0, .9]);
    Model.add(grip, cap(.042, .1), skin, [.1, -.19, .075], [.7, 0, .75]); Model.add(grip, new THREE.CylinderGeometry(.062, .1, .5, 18), Model.tm('plaid', '#b5412f'), [.265, -.36, .24], [.72, 0, .78]); Model.add(grip, Model.tor(.28), Model.tm('plaid', '#8f3526'), [.155, -.245, .125], [.72 + Math.PI / 2, 0, 0], .058);
    grip.traverse(o => { o.castShadow = false; });
    for (const q of w) q.set(0, 0, 0); for (const q of wv) q.set(0, 0, 0); // tige au repos
  }
  // base : poignet, d : direction du manche, f : force exercée au bout (vecteur, 1 = rupture)
  function step(dt, base, d, f, side) {
    const n = 3, h = dt / n; Dv.lerp(A.subVectors(d, D0).divideScalar(Math.max(dt, .004)), .5); D0.copy(d); const sl = len / N;
    for (let s = 0; s < n; s++) { P[0].copy(base); dir[0].copy(d); for (let i = 0; i < N; i++) { if (i) { const a = w[i].length(); dir[i].copy(dir[i - 1]); if (a > 1e-5) dir[i].applyAxisAngle(X.copy(w[i]).divideScalar(a), a).normalize(); } P[i + 1].copy(P[i]).addScaledVector(dir[i], sl); }
      for (let i = 1; i < N; i++) { const k = i / N, c = flex * (.018 + .13 * k ** 1.7); A.subVectors(P[N], P[i]).cross(f).multiplyScalar(c * 1.5); B.copy(dir[i]).cross(Dv).multiplyScalar(-.012 * k); A.add(B); const m = A.length(); if (m > .3) A.multiplyScalar(.3 / m); const st = 420 + 500 * k, da = 15; F.subVectors(A, w[i]).multiplyScalar(st).addScaledVector(wv[i], -da); wv[i].addScaledVector(F, h); w[i].addScaledVector(wv[i], h); } }
    // Tube
    for (let i = 0; i <= N; i++) { const t = dir[Math.min(i, N - 1)]; X.crossVectors(t, side).normalize(); Y.crossVectors(t, X).normalize(); const r = rad * (1 - i / N * .82) * (tier ? 1 : 1 + hash(i) * .35); for (let j = 0; j < RAD; j++) { const a = j / RAD * TAU, c = Math.cos(a), s2 = Math.sin(a), k = (i * RAD + j) * 3, nx = X.x * c + Y.x * s2, ny = X.y * c + Y.y * s2, nz = X.z * c + Y.z * s2; nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz; pos[k] = P[i].x + nx * r; pos[k + 1] = P[i].y + ny * r; pos[k + 2] = P[i].z + nz * r; } } ge.attributes.position.needsUpdate = ge.attributes.normal.needsUpdate = true;
    for (const q of guides) { const i = Math.min(q.userData.i, N); X.crossVectors(dir[Math.min(i, N - 1)], side).normalize(); q.position.copy(P[i]).addScaledVector(X, -.045 * (1 - i / N * .5)); q.quaternion.setFromUnitVectors(Y.set(0, 0, 1), dir[Math.min(i, N - 1)]); }
    A.copy(d); B.copy(side).addScaledVector(A, -side.dot(A)).normalize(); X.crossVectors(B, A).normalize(); grip.matrix.makeBasis(B, A, X); grip.quaternion.setFromRotationMatrix(grip.matrix); grip.position.copy(base);
  }
  const wind = a => { spin += a; crank.rotation.x = -spin; spool.rotation.y = spin * 2; };

  /* ----- Le fil ----- */
  const R = Array.from({ length: M }, () => new V3()), O = R.map(() => new V3()), lp = new Float32Array(M * 6), lg = new THREE.BufferGeometry(), li = []; for (let i = 0; i < M - 1; i++) { const a = i * 2; li.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } lg.setIndex(li); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); const lm = new THREE.MeshBasicMaterial({ color: '#fff', side: 2, transparent: true, opacity: .92, fog: false }), line = new THREE.Mesh(lg, lm); line.frustumCulled = false; line.renderOrder = 5;
  function reset(end) { for (let i = 0; i < M; i++) { R[i].lerpVectors(P[N], end, i / (M - 1)); O[i].copy(R[i]); } }
  function lineStep(dt, end, L, cam, heat) {
    const tip = P[N], n = 3, h = Math.min(dt, .03) / n, rest = Math.max(L, .05) / (M - 1);
    for (let s = 0; s < n; s++) { for (let i = 1; i < M - 1; i++) { const p = R[i], o = O[i], wet = p.y < .04, k = wet ? .8 : .985; const vx = (p.x - o.x) * k, vy = (p.y - o.y) * k, vz = (p.z - o.z) * k; o.copy(p); p.x += vx; p.y += vy - 7 * h * h; p.z += vz; if (p.y < .03) p.y = .03; } R[0].copy(tip); R[M - 1].copy(end); for (let it = 0; it < 9; it++) for (let i = 0; i < M - 1; i++) { const a = R[i], b = R[i + 1]; A.subVectors(b, a); const l = A.length(); if (l <= rest) continue; A.multiplyScalar((l - rest) / l * .5); if (i) a.add(A); else b.sub(A); if (i < M - 2) b.sub(A); else a.add(A); } R[0].copy(tip); R[M - 1].copy(end); }
    for (let i = 0; i < M; i++) { A.subVectors(R[Math.min(i + 1, M - 1)], R[Math.max(i - 1, 0)]); B.subVectors(R[i], cam); const l = B.length(); A.cross(B).normalize().multiplyScalar(.0011 * l + .0012); const k = i * 6; lp[k] = R[i].x + A.x; lp[k + 1] = R[i].y + A.y; lp[k + 2] = R[i].z + A.z; lp[k + 3] = R[i].x - A.x; lp[k + 4] = R[i].y - A.y; lp[k + 5] = R[i].z - A.z; } lg.attributes.position.needsUpdate = true; lm.color.setRGB(1, 1 - heat * .75, 1 - heat * .85);
  }
  return { g, line, build, step, wind, lineStep, reset, tip: P[N], get len() { return len; } };
})();
