// La canne qui plie, le moulinet, les mains et le fil
const Gear = (() => {
  const g = new THREE.Group(); W.hands.add(g);
  const LEN = 2.15, NS = 18, NR = 7, std = ({ shininess, specular, ...o }) => new THREE.MeshToonMaterial({ gradientMap: W.ramp, ...o });
  const S = { base: new V3(), dir: new V3(0, 0, -1), q: new V3(), qv: new V3(), tip: new V3(), tip0: new V3(), crank: 0, rotor: 0, pts: Array.from({ length: NS + 1 }, () => new V3()) };
  // blank : un tube recalculé à chaque image
  const P = new Float32Array((NS + 1) * (NR + 1) * 3), Nn = new Float32Array(P.length), I = [], col = []; for (let i = 0; i <= NS; i++) for (let j = 0; j <= NR; j++) { const t = i / NS, r = Math.abs(t - .2) < .03 || Math.abs(t - .49) < .02 || Math.abs(t - .97) < .02; const c = C(r ? '#fff4d8' : t < .12 ? '#2b3050' : (t * 22 | 0) % 2 ? '#ff4f3d' : '#ff7a3c'); col.push(c.r, c.g, c.b); if (i < NS && j < NR) { const k = i * (NR + 1) + j; I.push(k, k + NR + 1, k + 1, k + 1, k + NR + 1, k + NR + 2); } }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(P, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); bg.setIndex(I); bg.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((NS + 1) * (NR + 1) * 2), 2)); const blank = new THREE.Mesh(bg, std({ vertexColors: true, shininess: 90, specular: '#999' })); blank.frustumCulled = false; blank.userData.live = 1; W.ink(blank, 1.9); g.add(blank);
  // manche : +X = gauche, +Y = dessus, +Z = vers la pointe
  const grip = new THREE.Group(); g.add(grip); const zc = (a, b, h, z, m, n = 20) => { const q = new THREE.CylinderGeometry(a, b, h, n); q.rotateX(Math.PI / 2); q.translate(0, 0, z); const o = new THREE.Mesh(q, m); W.ink(o, 2.2); grip.add(o); return o; };
  const cork = std({ map: W.paint(256, 128, (c, w, h) => { c.fillStyle = '#f2bb76'; c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#e8a95f' : '#f7c988'; c.fillRect(0, i * h / 6, w, h / 6); } for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${Math.random() < .6 ? '176,98,44' : '255,232,184'},${.25 + Math.random() * .5})`; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 2 + Math.random() * 5, 1 + Math.random() * 1.6, 0, 0, 7); c.fill(); } }) }), dark = std({ color: '#2b3050' }), gold = std({ color: '#ffc42e' }), teal = std({ color: '#22bfae' }), deep = std({ color: '#15938f' }), steel = std({ color: '#eef4fb' }), red = std({ color: '#ff4f3d' });
  const GR = .0165; zc(.0175, .0185, .16, -.2, cork); zc(.0215, .0195, .03, -.295, dark); zc(.0195, .0195, .008, -.276, gold); zc(GR, GR, .13, -.055, dark); zc(.0185, .0185, .014, -.122, gold); zc(.0185, .0185, .018, .02, gold); zc(.0125, .0185, .12, .09, cork); zc(.0135, .0135, .008, .152, gold);
  // moulinet, sous la canne
  const RY = -.118, RZ = -.034, reel = new THREE.Group(); reel.position.set(0, RY, RZ); grip.add(reel); const rm = (q, m, p, w = 2) => { const o = new THREE.Mesh(q, m); if (p) o.position.set(...p); if (w) W.ink(o, w); reel.add(o); return o; };
  { const sh = new THREE.Shape(); sh.moveTo(-.034, .1); sh.lineTo(.034, .1); sh.quadraticCurveTo(.03, .088, .011, .084); sh.quadraticCurveTo(.004, .05, .012, .02); sh.lineTo(-.022, .02); sh.quadraticCurveTo(-.006, .05, -.009, .084); sh.quadraticCurveTo(-.03, .088, -.034, .1); const q = new THREE.ExtrudeGeometry(sh, { depth: .011, bevelSize: .002, bevelThickness: .002, bevelSegments: 2, curveSegments: 6 }); q.translate(0, 0, -.0055); q.rotateY(-Math.PI / 2); rm(q, teal); } // pied
  rm(new THREE.SphereGeometry(.036, 24, 18), teal, [0, 0, -.012]).scale.set(.72, .98, 1.12); rm(new THREE.CylinderGeometry(.021, .021, .058, 22), deep, [0, 0, -.012]).rotation.z = Math.PI / 2; rm(new THREE.CylinderGeometry(.0125, .0125, .066, 18), gold, [0, 0, -.012], 1.6).rotation.z = Math.PI / 2;
  const cylZ = (par, a, b, h, z, m, w = 1.8, n = 26) => { const q = new THREE.CylinderGeometry(a, b, h, n); q.rotateX(Math.PI / 2); q.translate(0, 0, z); const o = new THREE.Mesh(q, m); if (w) W.ink(o, w); par.add(o); return o; };
  const rotor = new THREE.Group(); rotor.position.z = .026; reel.add(rotor); cylZ(rotor, .037, .03, .022, .006, teal); cylZ(rotor, .0375, .0375, .005, .017, gold, 0);
  for (const s of [1, -1]) { const q = new THREE.CapsuleGeometry(.0075, .036, 4, 10); q.rotateX(Math.PI / 2); const o = new THREE.Mesh(q, teal); o.position.set(0, .0405 * s, .036); W.ink(o, 1.8); rotor.add(o); const c = new THREE.Mesh(new THREE.SphereGeometry(.0085, 12, 10), s > 0 ? red : gold); c.position.set(0, .043 * s, .056); W.ink(c, 1.6); rotor.add(c); }
  // l'anse : elle bascule pour lancer, claque quand on mouline
  const bail = new THREE.Group(); bail.position.z = .056; rotor.add(bail); { const q = new THREE.TorusGeometry(.043, .0026, 8, 24, Math.PI); q.rotateZ(-Math.PI / 2); const o = new THREE.Mesh(q, steel); W.ink(o, 1.4); bail.add(o); }
  // la bobine, à part : elle ne tourne que quand le frein lâche du fil
  const spool = new THREE.Group(); spool.position.z = .044; reel.add(spool); cylZ(spool, .031, .031, .005, .002, gold); const coil = cylZ(spool, 1, 1, .03, .019, std({ map: W.paint(64, 64, (c, w, h) => { c.fillStyle = '#fbfff2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a9d9d0'; c.lineWidth = 4; for (let i = -8; i < 16; i++) { c.beginPath(); c.moveTo(0, i * 9); c.lineTo(w, i * 9 + 9); c.stroke(); } }, 1) }), 0); coil.scale.set(.027, .027, 1); cylZ(spool, .031, .033, .008, .038, gold); cylZ(spool, .018, .021, .012, .048, dark); const hot = std({ color: '#ff4f3d' }); cylZ(spool, .009, .013, .01, .058, hot, 1.6);
  for (let i = 0; i < 6; i++) { const o = new THREE.Mesh(new THREE.SphereGeometry(.0034, 8, 6), dark), q = i / 6 * 6.283; o.position.set(Math.cos(q) * .026, Math.sin(q) * .026, .0425); spool.add(o); }
  // la manivelle, à gauche
  const CR = .068, crank = new THREE.Group(); crank.position.set(.034, 0, -.012); reel.add(crank); const cm = (q, m, p, w = 2) => { const o = new THREE.Mesh(q, m); o.position.set(...p); if (w) W.ink(o, w); crank.add(o); return o; }; cm(new THREE.CylinderGeometry(.011, .011, .012, 16).rotateZ(Math.PI / 2), gold, [.002, 0, 0]);
  { const sh = new THREE.Shape(); sh.absarc(0, 0, .0085, Math.PI, 0, false); sh.absarc(0, CR, .0068, 0, Math.PI, false); const q = new THREE.ExtrudeGeometry(sh, { depth: .005, bevelSize: .0015, bevelThickness: .0015, bevelSegments: 2 }); q.rotateY(Math.PI / 2); cm(q, steel, [.006, 0, 0]); cm(new THREE.CapsuleGeometry(.0062, .012, 4, 10).rotateZ(Math.PI / 2), steel, [.004, -.022, 0], 1.6); }
  cm(new THREE.CylinderGeometry(.0045, .0045, .026, 10).rotateZ(Math.PI / 2), gold, [.024, CR, 0], 0); const KX = .05; cm(new THREE.CapsuleGeometry(.0125, .02, 6, 16).rotateZ(Math.PI / 2), red, [KX, CR, 0]);
  const rings = [.17, .33, .48, .62, .75, .87, 1].map((t, i) => { const r = .019 - i * .0019, m = new THREE.Mesh(new THREE.TorusGeometry(r, .0021, 6, 18), steel); m.userData = { t, r }; g.add(m); return m; });

  // ---------- mains : les doigts se referment jusqu'au contact ----------
  const H = ASSETS.hand, HS = 1.08, FAT = 'transformed+=normal*.0026;', skinM = W.air(std({ color: '#ffbd92' }), { v: FAT }), nailM = std({ color: '#ffe0d2' }), chains = {}; H.bones.forEach(b => { const f = b.n.split('-')[0]; if (f !== 'wrist') (chains[f] ||= []).push(b.n); });
  const FN = ['index', 'middle', 'ring', 'pinky'], plaid = W.paint(256, 256, (c, w) => { c.fillStyle = '#ff5140'; c.fillRect(0, 0, w, w); c.fillStyle = 'rgba(150,20,50,.42)'; for (const o of [0, 128]) { c.fillRect(o, 0, 62, w); c.fillRect(0, o, w, 62); } c.fillStyle = 'rgba(255,226,130,.95)'; for (const o of [92, 220]) { c.fillRect(o, 0, 6, w); c.fillRect(0, o, w, 6); } }, 1); plaid.repeat.set(1, 2);
  const mR = new THREE.Matrix4(), mE = new THREE.Euler();
  const rest = {}, inv = {}; H.bones.forEach(b => { rest[b.n] = new THREE.Matrix4().fromArray(b.m); }); { const wi = rest.wrist.clone().invert(); for (const k in rest) { rest[k] = wi.clone().multiply(rest[k]); inv[k] = rest[k].clone().invert(); } }
  // angles d'un doigt : [écart, base, milieu, bout] ; pouce : [x, y, z, milieu, bout]
  function fk(f, an, out) { let par = null, pm = null; const c = chains[f]; for (let i = 0; i < c.length; i++) { const n = c[i], M = out[n] ||= new THREE.Matrix4(); if (par) M.copy(pm).multiply(inv[par]).multiply(rest[n]); else M.copy(rest[n]); if (f === 'thumb') { if (i === 0) M.multiply(mR.makeRotationFromEuler(mE.set(-an[0], an[1], an[2]))); else if (i < 3) M.multiply(mR.makeRotationX(-an[i + 2])); } else if (i > 0 && i < 4) { M.multiply(mR.makeRotationX(-an[i])); if (i === 1) M.multiply(mR.makeRotationY(an[0])); } par = n; pm = M; } }
  const pt = (o, n, v) => v.setFromMatrixPosition(o[n]);
  // hold : main dans le repère de l'objet ; bar : axe et rayon à saisir
  function grasp(hold, left, bar, o = {}) {
    const S1 = new THREE.Matrix4().makeScale(left ? -HS : HS, HS, HS), I = hold.clone().multiply(S1).invert(), A = bar.a.clone().applyMatrix4(I), B = bar.b.clone().applyMatrix4(I), R = bar.r / HS, T = {}, p = new V3(), q = new V3(), z = new V3(), ab = B.clone().sub(A), l2 = ab.lengthSq(), P = {};
    const gap = (v, r) => { const k = clamp(z.copy(v).sub(A).dot(ab) / l2, 0, 1); return z.copy(A).addScaledVector(ab, k).distanceTo(v) - r; };
    for (const f of FN) { const an = [(o.spread || {})[f] || 0, ...((o.from || {})[f] || [0, 0, 0])], c = chains[f], cap = (o.cap || {})[f] || [1.5, 1.7, 1.15], rf = f === 'pinky' ? .0098 : .0108; if (!(o.free || {})[f]) for (let i = 1; i < 4; i++) for (; an[i] < cap[i - 1]; an[i] += .03) { fk(f, an, T); pt(T, c[i], p); pt(T, c[i + 1], q); let hit = 0; for (const k of [.35, .7, 1]) if (gap(p.clone().lerp(q, k), R + rf) < 0) hit = 1; if (hit) break; } P[f] = an; }
    // pouce : on cherche les angles qui posent sa pulpe sur la cible
    const th = o.thumb.clone().applyMatrix4(I), an = [.2, 0, 0, .3, .3], lim = [[-.5, .9], [-.7, .7], [-.8, .8], [-.1, .9], [-.15, 1]], cost = () => { fk('thumb', an, T); pt(T, 'thumb-tip', p); const d = pt(T, 'thumb-phalanx-distal', q); let e = p.distanceToSquared(th) * 4e3; for (const v of [p, d, p.clone().lerp(d, .5)]) { const w = gap(v, R + .0118); if (w < 0) e += w * w * 9e3; } return e + (an[1] ** 2 + an[2] ** 2) * .03 + (an[3] - .25) ** 2 * .02 + (an[4] - .25) ** 2 * .02; };
    let best = cost(); for (let st = .3; st > .008; st *= .7) for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) for (const s of [1, -1]) { const k = an[i]; an[i] = clamp(k + s * st, ...lim[i]); const e = cost(); if (e < best) best = e; else an[i] = k; } P.thumb = an; P.err = best; return P;
  }
  const mixP = (A, B, k) => { const o = {}; for (const f of [...FN, 'thumb']) o[f] = A[f].map((v, i) => lerp(v, B[f][i], k)); return o; };
  const frameM = (pos, f, u) => { const Z = f.clone().negate().normalize(), X = new V3().crossVectors(u, Z).normalize(), Y = new V3().crossVectors(Z, X); return new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(pos); };
  function hand(left) {
    const T = {}, bones = H.bones.map(b => { const o = new THREE.Bone(); o.name = b.n; o.matrixAutoUpdate = false; T[b.n] = o.matrix; return o; }); T.wrist.copy(rest.wrist);
    const root = new THREE.Group(), m = new THREE.SkinnedMesh(W.geo(H.geo), skinM); bones.forEach(b => root.add(b)); m.frustumCulled = false; root.add(m); m.bind(new THREE.Skeleton(bones, H.inv.map(a => new THREE.Matrix4().fromArray(a))), new THREE.Matrix4().fromArray(H.bind)); W.ink(m, 2.2, FAT);
    for (const b of bones) if (/distal$/.test(b.name)) { const t = b.name.startsWith('thumb'), n = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), nailM); n.scale.set(t ? .0074 : .0058, .0026, t ? .009 : .0074); n.position.set(0, t ? .0088 : .0076, t ? -.011 : -.0095); n.rotation.x = -.16; b.add(n); }
    const holder = new THREE.Group(); holder.matrixAutoUpdate = false; holder.add(root); root.scale.set(left ? -HS : HS, HS, HS); g.add(holder);
    const pose = P => { for (const f of [...FN, 'thumb']) fk(f, P[f], T); bones.forEach(b => { b.matrixWorldNeedsUpdate = true; }); };
    // avant-bras : peau, revers retourné, chemise à carreaux
    const arm = new THREE.Group(); g.add(arm); const lt = (p, m, w) => { const q = new THREE.LatheGeometry(p.map(a => new THREE.Vector2(...a)), 24), o = new THREE.Mesh(q, m); o.frustumCulled = false; if (w) W.ink(o, w); arm.add(o); return o; };
    lt([[.0265, -.012], [.0285, .02], [.033, .06], [.036, .09]], std({ color: '#ffbd92' }), 2.2); lt([[.0385, .046], [.045, .043], [.0485, .05], [.049, .08], [.0465, .087], [.04, .088]], std({ color: '#ffeecb', side: THREE.DoubleSide }), 2.2); lt([[.042, .082], [.0475, .1], [.05, .16], [.0535, .19], [.0545, .26], [.059, .3], [.064, .5], [.07, .9]], std({ map: plaid }), 2.4);
    const w = new V3(), nf = new V3(), q0 = new THREE.Quaternion(), UP = new V3(0, 1, 0), cur = { m: new THREE.Matrix4() };
    // le poignet ne se casse jamais : l'avant-bras reste proche de l'axe de la main
    const at = (M, elbow, bend = .72) => { cur.m.copy(M); holder.matrix.copy(M); holder.matrixWorldNeedsUpdate = true; nf.setFromMatrixColumn(M, 2).normalize(); arm.position.setFromMatrixPosition(M); w.copy(elbow).sub(arm.position).normalize(); const an = Math.acos(clamp(w.dot(nf), -1, 1)); if (an > bend) { w.addScaledVector(nf, -w.dot(nf)).normalize().multiplyScalar(Math.sin(bend)).addScaledVector(nf, Math.cos(bend)); } arm.quaternion.setFromUnitVectors(UP, w); };
    return { holder, pose, at, cur, place: (p, f, u, e) => at(frameM(p, f, u), e, 1), show: v => { holder.visible = arm.visible = v; } };
  }
  const RH = hand(0), LH = hand(1), BAR = (r, z0, z1) => ({ a: new V3(0, 0, z0), b: new V3(0, 0, z1), r });
  // main droite : le pied du moulinet passe entre les doigts, le pouce est posé sur la canne
  const rhM = frameM(new V3(-.063, .055, -.108), new V3(.3, -.62, .72), new V3(-.86, .42, .28)), RP = grasp(rhM, 0, BAR(GR, -.3, .2), { thumb: new V3(.006, GR + .012, .012), spread: { index: .1, middle: .1, ring: -.12, pinky: -.12 } }), RI = { ...RP, index: [.05, .45, .5, .3] };
  // main gauche : pince la poignée de la manivelle, ou empoigne le talon pour lancer
  const kf = new V3(-.56, -.14, .8).normalize(), ku = new V3(.3, .84, .46), kRel = frameM(kf.clone().multiplyScalar(-.092).addScaledVector(ku.clone().addScaledVector(kf, -ku.dot(kf)).normalize(), .036), kf, ku), KB = { a: new V3(-.012, 0, 0), b: new V3(.012, 0, 0), r: .0128 }, KP = grasp(kRel, 1, KB, { thumb: new V3(-.002, .008, -.022) });
  const btM = frameM(new V3(.064, .052, -.262), new V3(-.3, -.66, .68), new V3(.86, .42, .28)), BP = grasp(btM, 1, BAR(.018, -.32, .1), { thumb: new V3(-.004, .03, -.155) });
  const LP = grasp(new THREE.Matrix4(), 1, { a: new V3(-.09, -.034, -.098), b: new V3(.09, -.034, -.098), r: .012 }, { thumb: new V3(.012, -.03, -.078) });
  RH.pose(RP); LH.pose(KP); let held0 = 0; const PINCH = () => { held0 = 0; LH.pose(KP); }, LIP = () => { if (!held0) LH.pose(LP); held0 = 1; };
  if (window.TEST) window.HANDS = { RP, KP, BP, LP };

  const a = new V3(), b = new V3(), n1 = new V3(), n2 = new V3(), d = new V3(), up = new V3(0, 1, 0), last = new V3(), lv = new V3(), M = new THREE.Matrix4(), qh = new V3();
  // plie la canne : q = déplacement visé de la pointe
  function curve() {
    const m = S.q.length(), th0 = Math.min(2.4, m / LEN * 2.55), st = LEN / NS, ex = 1.3 - .55 * smooth(.5, 1.7, m); const lim = m > 1e-4 ? Math.acos(clamp(S.q.dot(S.dir) / m, -1, 1)) + .3 : 0; qh.copy(S.q).addScaledVector(S.dir, -S.q.dot(S.dir)); if (qh.lengthSq() < 1e-8) qh.set(0, -1, 0); qh.normalize(); const th = lim > 0 ? lim * Math.tanh(th0 / lim) : 0; a.copy(S.base).addScaledVector(S.dir, .1); S.pts[0].copy(a);
    for (let i = 1; i <= NS; i++) { const k = th * Math.pow((i - .5) / NS, ex); d.copy(S.dir).multiplyScalar(Math.cos(k)).addScaledVector(qh, Math.sin(k)); a.addScaledVector(d, st); S.pts[i].copy(a); } S.tip.copy(a);
  }
  function step(dt, base, dir, pull) { // pull = force de traction ramenée à un déplacement
    S.base.copy(base); S.dir.copy(dir); S.tip0.copy(base).addScaledVector(dir, LEN + .1);
    lv.copy(S.tip0).sub(last); if (lv.length() > 3) lv.set(0, 0, 0); last.copy(S.tip0); const v = lv.divideScalar(Math.max(dt, .001)); S.tv ||= new V3(); S.ta ||= new V3(); S.ta.copy(v).sub(S.tv).divideScalar(Math.max(dt, .001)); S.tv.copy(v); if (S.ta.length() > 260) S.ta.setLength(260);
    const n = Math.max(1, Math.ceil(dt / .006)), h = dt / n; for (let i = 0; i < n; i++) { a.copy(pull).sub(S.q).multiplyScalar(330).addScaledVector(S.qv, -9.5).addScaledVector(S.ta, -.8); a.y -= 9; S.qv.addScaledVector(a, h); S.q.addScaledVector(S.qv, h); } if (S.q.length() > 1.9) S.q.setLength(1.9); curve();
  }
  const CANT = .62, R3 = new V3(), U3 = new V3(), F3 = new V3(), kp = new V3(), el = new V3(), wp = new V3(), fv = new V3(), uv = new V3();
  function draw(cam, held) {
    for (let i = 0; i <= NS; i++) { const p = S.pts[i], t = i / NS; d.copy(S.pts[Math.min(NS, i + 1)]).sub(S.pts[Math.max(0, i - 1)]).normalize(); n1.crossVectors(d, Math.abs(d.y) > .97 ? n2.set(1, 0, 0) : up).normalize(); n2.crossVectors(n1, d); const r = lerp(.0125, .0032, Math.pow(t, .8)) + (Math.abs(t - .2) < .03 ? .001 : 0); for (let j = 0; j <= NR; j++) { const q = j / NR * 6.28318, c = Math.cos(q), s = Math.sin(q), k = (i * (NR + 1) + j) * 3; Nn[k] = n1.x * c + n2.x * s; Nn[k + 1] = n1.y * c + n2.y * s; Nn[k + 2] = n1.z * c + n2.z * s; P[k] = p.x + Nn[k] * r; P[k + 1] = p.y + Nn[k + 1] * r; P[k + 2] = p.z + Nn[k + 2] * r; } } bg.attributes.position.needsUpdate = bg.attributes.normal.needsUpdate = true;
    // repère du manche
    F3.copy(S.dir); R3.set(1, 0, 0).applyQuaternion(cam.quaternion); U3.crossVectors(R3, F3); if (U3.lengthSq() < .02) U3.set(0, 1, 0); U3.normalize().applyAxisAngle(F3, CANT); a.crossVectors(U3, F3).normalize(); M.makeBasis(a, U3, F3); grip.quaternion.setFromRotationMatrix(M); grip.position.copy(S.base); const L = a.clone(); // L = gauche
    for (const m of rings) { const x = m.userData.t * NS, i = Math.min(NS - 1, x | 0); m.position.copy(S.pts[i]).lerp(S.pts[i + 1], x - i); d.copy(S.pts[i + 1]).sub(S.pts[i]).normalize(); m.quaternion.setFromUnitVectors(n1.set(0, 0, 1), d); n2.copy(U3).addScaledVector(d, -U3.dot(d)).normalize(); m.position.addScaledVector(n2, -(m.userData.r + .003)); }
    crank.rotation.x = S.crank; rotor.rotation.z = S.rotor; spool.rotation.z = S.spool || 0; S.bail = lerp(S.bail || 0, S.open ? 1 : 0, .35); bail.rotation.y = -.35 - S.bail * 2.1; const cs = lerp(.0285, .018, clamp((S.out || 0) / 60, 0, 1)); coil.scale.set(cs, cs, 1); hot.emissive.setRGB((S.heat || 0) * .9, (S.heat || 0) * .4, 0); grip.updateMatrixWorld(true);
    const GM = grip.matrixWorld; el.set(.2, -.62, -.12).applyQuaternion(cam.quaternion).add(cam.position); RH.at(M.multiplyMatrices(GM, rhM), el); const fi = S.finger || 0; if (fi !== fi0) { fi0 = fi; RH.pose(fi ? mixP(RP, RI, fi) : RP); }
    if (held) { butt = 0; return; }
    butt += ((S.two ? 1 : 0) - butt) * .22; if (butt < .004) butt = 0; if (butt > .996) butt = 1; if (butt !== bt0) { bt0 = butt; LH.pose(mixP(KP, BP, butt)); }
    // la main suit la poignée en gardant son angle, avec un léger roulis du poignet
    const cr = S.crank; n1.set(reel.position.x + crank.position.x + KX, RY + Math.cos(cr) * CR, RZ + crank.position.z + Math.sin(cr) * CR); M2.copy(kRel); M2.premultiply(mR.makeRotationX(Math.sin(cr) * .2)); M2.elements[12] += n1.x; M2.elements[13] += n1.y; M2.elements[14] += n1.z;
    if (butt) { M2.decompose(d, qa, sc); btM.decompose(n2, qb, sc); const k = butt * butt * (3 - 2 * butt); d.lerp(n2, k); d.x += Math.sin(k * 3.1416) * .05; qa.slerp(qb, k); M2.compose(d, qa, sc.set(1, 1, 1)); }
    el.set(-.3, -.72, -.2).applyQuaternion(cam.quaternion).add(cam.position); LH.at(M.multiplyMatrices(GM, M2), el);
  }
  let butt = 0, bt0 = 0, fi0 = 0; const M2 = new THREE.Matrix4(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), sc = new V3();

  // ---------- fil ----------
  const LN = 34, lp = new Float32Array((LN + 1) * 6), li = [], lg = new THREE.BufferGeometry(); for (let i = 0; i < LN; i++) li.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lg.setIndex(li);
  const lm = new THREE.MeshBasicMaterial({ color: '#fdfdf4', side: THREE.DoubleSide, transparent: true, opacity: 1 }), line = new THREE.Mesh(lg, lm); line.frustumCulled = false; line.renderOrder = 6; W.scene.add(line);
  // petit bout de fil le long de la canne
  const rl = new Float32Array(10 * 3), rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rl, 3)); const rline = new THREE.Line(rg, new THREE.LineBasicMaterial({ color: '#f7f7ee', transparent: true, opacity: .7 })); rline.frustumCulled = false; g.add(rline);
  let sag = 0, sv = 0; const tipW = new V3(), pr = new V3();
  const mapTip = () => { pr.copy(S.tip).project(W.vcam); const D = S.tip.distanceTo(W.cam.position); tipW.set(pr.x, pr.y, .5).unproject(W.cam).sub(W.cam.position).normalize().multiplyScalar(D).add(W.cam.position); return tipW; };
  function thread(to, L, dt, hum, col) {
    mapTip(); const D = S.tip.distanceTo(to), sl = Math.max(0, L - D), want = Math.min(D * .5, Math.sqrt(sl * Math.max(D, .2) * .22) / (1 + D * .09)); sv += ((want - sag) * 90 - sv * 11) * dt; sag = Math.max(0, sag + sv * dt); lm.color.set(col || '#fdfdf4');
    const px = 2 * Math.tan(W.cam.fov * Math.PI / 360) / W.h; let prev = null; for (let i = 0; i <= LN; i++) { const t = i / LN, u = t * t * (3 - 2 * t) * .3 + t * .7; a.copy(tipW).lerp(to, u); a.y -= sag * 4 * u * (1 - u); if (a.y < .012 && to.y > -.05) a.y = .012; if (hum) { const k = Math.sin(u * 3.1416) * hum * .02 * Math.sin(performance.now() * .09 + u * 40); a.x += k; a.y += k; } if (i === LN) d.copy(a).sub(b); else { b.copy(tipW).lerp(to, Math.min(1, u + .03)); d.copy(b).sub(a); } n1.copy(a).sub(W.cam.position); const w = n1.length() * px * 1.05; n2.crossVectors(d, n1).normalize().multiplyScalar(w); lp.set([a.x + n2.x, a.y + n2.y, a.z + n2.z, a.x - n2.x, a.y - n2.y, a.z - n2.z], i * 6); } lg.attributes.position.needsUpdate = true;
    rotor.getWorldPosition(a); a.addScaledVector(S.dir, .04); rl.set([a.x, a.y, a.z], 0); rings.forEach((m, i) => rl.set([m.position.x, m.position.y, m.position.z], (i + 1) * 3)); rl.set([S.tip.x, S.tip.y, S.tip.z], 24); rl.set([S.tip.x, S.tip.y, S.tip.z], 27); rg.attributes.position.needsUpdate = true;
  }
  // ---------- leurre : une grosse grenouille de surface ----------
  const lure = new THREE.Group(), eyes = []; {
    const ad = (q, c, p, sc, w = 1.8) => { const o = new THREE.Mesh(q, W.lam({ color: c })); o.position.set(...p); if (sc) o.scale.set(...sc); o.castShadow = true; if (w) W.ink(o, w); lure.add(o); return o; }, sp = new THREE.SphereGeometry(1, 20, 14);
    ad(sp, '#8ee03a', [0, .01, 0], [.066, .05, .082]); ad(sp, '#fff6c9', [0, -.012, -.004], [.058, .038, .078], 0); ad(sp, '#ff6f91', [0, -.004, -.07], [.034, .009, .018], 0);
    for (const s of [1, -1]) { ad(sp, '#fff', [s * .036, .056, -.034], [.028, .03, .028]); eyes.push(ad(sp, '#16213f', [s * .039, .06, -.055], [.013, .016, .011], 0)); const l = ad(new THREE.CapsuleGeometry(.012, .07, 3, 8), '#6cc52a', [s * .062, -.01, .07]); l.rotation.set(1.25, 0, s * .5); const f = ad(sp, '#6cc52a', [s * .088, -.016, .115], [.028, .007, .034]); f.rotation.y = -s * .4; const b = ad(new THREE.CapsuleGeometry(.009, .03, 3, 6), '#6cc52a', [s * .062, -.02, -.035]); b.rotation.z = s * 1; } ad(new THREE.TorusGeometry(.011, .003, 6, 12), '#e9f0fa', [0, .012, -.088], null, 1.2);
    W.scene.add(lure); }
  const hub = v => { v.set(crank.position.x + KX * .6, 0, crank.position.z); return reel.localToWorld(v); };
  return { S, LEN, hub, eyes, reel, rotor, spool, crank, step, draw, thread, lure, line, LH, RH, PINCH, LIP, mapTip, tipW, grip, g };
})();
