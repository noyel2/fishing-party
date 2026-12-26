// La canne qui plie, le moulinet, les mains et le fil
const Gear = (() => {
  const g = new THREE.Group(); W.hands.add(g);
  const LEN = 2.15, NS = 18, NR = 7, std = o => new THREE.MeshPhongMaterial({ shininess: 30, specular: '#444', ...o });
  const S = { base: new V3(), dir: new V3(0, 0, -1), q: new V3(), qv: new V3(), tip: new V3(), tip0: new V3(), crank: 0, rotor: 0, pts: Array.from({ length: NS + 1 }, () => new V3()) };
  // blank : un tube recalculé à chaque image
  const P = new Float32Array((NS + 1) * (NR + 1) * 3), Nn = new Float32Array(P.length), I = [], col = []; for (let i = 0; i <= NS; i++) for (let j = 0; j <= NR; j++) { const t = i / NS, r = Math.abs(t - .2) < .03 || Math.abs(t - .49) < .02 || Math.abs(t - .97) < .02; const c = C(r ? '#f4c04a' : t < .12 ? '#1d1b1a' : '#b0361f'); col.push(c.r, c.g, c.b); if (i < NS && j < NR) { const k = i * (NR + 1) + j; I.push(k, k + NR + 1, k + 1, k + 1, k + NR + 1, k + NR + 2); } }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(P, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); bg.setIndex(I); const blank = new THREE.Mesh(bg, std({ vertexColors: true, shininess: 90, specular: '#999' })); blank.frustumCulled = false; g.add(blank);
  // manche : +Z = vers la pointe
  const grip = new THREE.Group(); g.add(grip); const zc = (a, b, h, z, m, n = 18) => { const q = new THREE.CylinderGeometry(a, b, h, n); q.rotateX(Math.PI / 2); q.translate(0, 0, z); const o = new THREE.Mesh(q, m); grip.add(o); return o; };
  const cork = std({ map: W.paint(128, 128, (c, w, h) => { c.fillStyle = '#d3a673'; c.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { c.fillStyle = `rgba(${Math.random() < .6 ? '96,60,30' : '244,214,170'},${Math.random() * .5})`; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 1 + Math.random() * 4, .8 + Math.random() * 1.6, 0, 0, 7); c.fill(); } }), shininess: 5 }), dark = std({ color: '#232325', shininess: 80 }), gold = std({ color: '#e0a93a', shininess: 120, specular: '#ffe9b0' }), teal = std({ color: '#217a74', shininess: 110, specular: '#9fe' }), steel = std({ color: '#c9ced1', shininess: 160, specular: '#fff' });
  zc(.0165, .0185, .2, -.17, cork); zc(.0195, .0175, .03, -.285, dark); zc(.0135, .0135, .13, 0, dark); zc(.0165, .0165, .02, -.065, gold); zc(.0165, .0165, .02, .065, gold); zc(.0115, .017, .11, .13, cork);
  // moulinet, sous la canne (-Y)
  const reel = new THREE.Group(); reel.position.set(0, -.088, .012); grip.add(reel); const rm = (q, m, p) => { const o = new THREE.Mesh(q, m); if (p) o.position.set(...p); reel.add(o); return o; };
  rm(new THREE.BoxGeometry(.014, .074, .024), teal, [0, .046, -.005]); rm(new THREE.SphereGeometry(.031, 18, 14), teal, [0, 0, -.02]).scale.set(.8, 1, 1.1); rm(new THREE.CylinderGeometry(.018, .018, .046, 16), gold, [-.012, 0, -.02]).rotation.z = Math.PI / 2;
  const rotor = new THREE.Group(); rotor.position.z = .012; reel.add(rotor); const rz = (a, b, h, z, m) => { const q = new THREE.CylinderGeometry(a, b, h, 22); q.rotateX(Math.PI / 2); q.translate(0, 0, z); const o = new THREE.Mesh(q, m); rotor.add(o); return o; };
  rz(.033, .029, .024, .004, teal); rz(.024, .024, .034, .032, std({ color: '#e9efe6', shininess: 60 })); rz(.0305, .0305, .005, .05, gold); rz(.029, .02, .012, .058, dark); for (const s of [1, -1]) { const a = new THREE.Mesh(new THREE.BoxGeometry(.008, .012, .046), teal); a.position.set(0, .034 * s, .022); rotor.add(a); } const bail = new THREE.Mesh(new THREE.TorusGeometry(.036, .0021, 6, 20, Math.PI), steel); bail.rotation.set(Math.PI / 2 - .5, 0, Math.PI / 2, 'XYZ'); bail.position.z = .044; rotor.add(bail);
  const crank = new THREE.Group(); crank.position.set(.034, 0, -.02); crank.scale.x = -1; reel.add(crank); const cm = (q, m, p) => { const o = new THREE.Mesh(q, m); o.position.set(...p); crank.add(o); }; cm(new THREE.BoxGeometry(.007, .066, .011), steel, [-.006, .028, 0]); const kn = new THREE.CapsuleGeometry(.0105, .017, 4, 12); kn.rotateZ(Math.PI / 2); cm(kn, std({ color: '#d2512b' }), [-.026, .06, 0]); const knob = new THREE.Object3D(); knob.position.set(-.028, .06, 0); crank.add(knob);
  const rings = [.17, .33, .48, .62, .75, .87, 1].map((t, i) => { const r = .017 - i * .0018, m = new THREE.Mesh(new THREE.TorusGeometry(r, .0017, 6, 16), steel); m.userData = { t, r }; g.add(m); return m; });

  // ---------- mains ----------
  const H = ASSETS.hand, skinM = std({ color: '#e9b48e', shininess: 14, specular: '#3a2a22' }), chains = {}; H.bones.forEach(b => { const f = b.n.split('-')[0]; if (f !== 'wrist') (chains[f] ||= []).push(b.n); });
  const plaid = W.paint(128, 128, (c, w) => { c.fillStyle = '#b5352a'; c.fillRect(0, 0, w, w); c.fillStyle = 'rgba(28,20,22,.62)'; c.fillRect(0, 0, 40, w); c.fillRect(0, 0, w, 40); c.fillStyle = 'rgba(240,214,170,.5)'; c.fillRect(82, 0, 5, w); c.fillRect(0, 82, w, 5); c.globalAlpha = .1; for (let i = 0; i < w; i += 2) { c.fillStyle = '#fff'; c.fillRect(0, i, w, 1); } }, 1); plaid.repeat.set(2, 3);
  function hand(left) {
    const rest = {}, inv = {}, bones = H.bones.map(b => { const o = new THREE.Bone(); o.name = b.n; o.matrixAutoUpdate = false; rest[b.n] = new THREE.Matrix4().fromArray(b.m); return o; }); const wi = rest.wrist.clone().invert(); for (const k in rest) { rest[k] = wi.clone().multiply(rest[k]); inv[k] = rest[k].clone().invert(); }
    const root = new THREE.Group(), m = new THREE.SkinnedMesh(W.geo(H.geo), skinM); bones.forEach(b => root.add(b)); m.frustumCulled = false; root.add(m); m.bind(new THREE.Skeleton(bones, H.inv.map(a => new THREE.Matrix4().fromArray(a))), new THREE.Matrix4().fromArray(H.bind));
    const holder = new THREE.Group(); holder.matrixAutoUpdate = false; holder.add(root); if (left) root.scale.x = -1; g.add(holder);
    const r = new THREE.Matrix4();
    const pose = (curl, thumb = [0, 0, 0], spread = 0) => { const by = {}; bones.forEach(b => by[b.name] = b); by.wrist.matrix.copy(rest.wrist); for (const f in chains) { let par = null, pm = null, i = 0; for (const n of chains[f]) { const c = f === 'thumb' ? thumb[i] || 0 : i ? (curl[f] ?? curl.all)[i - 1] || 0 : 0; const M = par ? pm.clone().multiply(inv[par]).multiply(rest[n]) : rest[n].clone(); r.makeRotationX(-c); M.multiply(r); if (i === 1 && f !== 'thumb' && spread) { r.makeRotationY(spread * ({ index: 1, middle: .2, ring: -.5, pinky: -1.2 })[f]); M.multiply(r); } by[n].matrix.copy(M); by[n].matrixWorldNeedsUpdate = true; par = n; pm = M; i++; } } };
    // manche de chemise
    const sg = new THREE.CylinderGeometry(.062, .039, 1, 18, 6, true); sg.translate(0, .5, 0); const sl = new THREE.Mesh(sg, std({ map: plaid, shininess: 3, side: THREE.DoubleSide })), cf = new THREE.Mesh(new THREE.TorusGeometry(.04, .0075, 8, 22), std({ map: plaid, shininess: 3 })); g.add(sl, cf);
    const X = new V3(), Y = new V3(), Z = new V3(), w = new V3();
    // place le poignet : f = sens des doigts, u = dos de la main
    const place = (pos, f, u, elbow) => { Z.copy(f).negate().normalize(); X.crossVectors(u, Z).normalize(); Y.crossVectors(Z, X); holder.matrix.makeBasis(X, Y, Z).setPosition(pos); holder.matrixWorldNeedsUpdate = true; w.copy(elbow).sub(pos); const L = w.length(); w.divideScalar(L); sl.position.copy(pos).addScaledVector(w, .012); sl.quaternion.setFromUnitVectors(new V3(0, 1, 0), w); sl.scale.set(1, L, 1); cf.position.copy(sl.position); cf.quaternion.setFromUnitVectors(new V3(0, 0, 1), w); };
    return { holder, pose, place, show: v => { holder.visible = sl.visible = cf.visible = v; } };
  }
  const RH = hand(0), LH = hand(1);
  RH.pose({ index: [.75, .95, .55], middle: [1.15, 1.25, .7], ring: [1.2, 1.3, .75], pinky: [1.2, 1.25, .75] }, [.25, .3, .45]);
  const PINCH = () => LH.pose({ index: [.95, .95, .5], middle: [1.25, 1.2, .6], ring: [1.4, 1.35, .7], pinky: [1.45, 1.4, .7] }, [.3, .35, .4]);
  const LIP = () => LH.pose({ index: [.9, 1.2, .8], middle: [1.1, 1.3, .8], ring: [1.25, 1.35, .8], pinky: [1.3, 1.35, .8] }, [.1, .2, .5]);
  PINCH();

  const a = new V3(), b = new V3(), n1 = new V3(), n2 = new V3(), d = new V3(), up = new V3(0, 1, 0), last = new V3(), lv = new V3(), M = new THREE.Matrix4(), qh = new V3();
  // plie la canne : q = déplacement visé de la pointe
  function curve() {
    const m = S.q.length(), th = Math.min(2.1, m / LEN * 2.3), st = LEN / NS; qh.copy(S.q).addScaledVector(S.dir, -S.q.dot(S.dir)); if (qh.lengthSq() < 1e-8) qh.set(0, -1, 0); qh.normalize(); a.copy(S.base).addScaledVector(S.dir, .1); S.pts[0].copy(a);
    for (let i = 1; i <= NS; i++) { const k = th * Math.pow((i - .5) / NS, 1.25); d.copy(S.dir).multiplyScalar(Math.cos(k)).addScaledVector(qh, Math.sin(k)); a.addScaledVector(d, st); S.pts[i].copy(a); } S.tip.copy(a);
  }
  function step(dt, base, dir, pull) { // pull = force de traction ramenée à un déplacement
    S.base.copy(base); S.dir.copy(dir); S.tip0.copy(base).addScaledVector(dir, LEN + .1);
    lv.copy(S.tip0).sub(last); if (lv.length() > 3) lv.set(0, 0, 0); last.copy(S.tip0); const v = lv.divideScalar(Math.max(dt, .001)); S.tv ||= new V3(); S.ta ||= new V3(); S.ta.copy(v).sub(S.tv).divideScalar(Math.max(dt, .001)); S.tv.copy(v); if (S.ta.length() > 260) S.ta.setLength(260);
    const n = Math.max(1, Math.ceil(dt / .006)), h = dt / n; for (let i = 0; i < n; i++) { a.copy(pull).sub(S.q).multiplyScalar(330).addScaledVector(S.qv, -9.5).addScaledVector(S.ta, -.55); a.y -= 9; S.qv.addScaledVector(a, h); S.q.addScaledVector(S.qv, h); } if (S.q.length() > 1.75) S.q.setLength(1.75); curve();
  }
  const R3 = new V3(), U3 = new V3(), F3 = new V3(), kp = new V3(), el = new V3(), wp = new V3(), fv = new V3(), uv = new V3();
  function draw(cam, held) {
    for (let i = 0; i <= NS; i++) { const p = S.pts[i], t = i / NS; d.copy(S.pts[Math.min(NS, i + 1)]).sub(S.pts[Math.max(0, i - 1)]).normalize(); n1.crossVectors(d, Math.abs(d.y) > .97 ? n2.set(1, 0, 0) : up).normalize(); n2.crossVectors(n1, d); const r = lerp(.0092, .0019, Math.pow(t, .8)) + (Math.abs(t - .2) < .03 ? .001 : 0); for (let j = 0; j <= NR; j++) { const q = j / NR * 6.28318, c = Math.cos(q), s = Math.sin(q), k = (i * (NR + 1) + j) * 3; Nn[k] = n1.x * c + n2.x * s; Nn[k + 1] = n1.y * c + n2.y * s; Nn[k + 2] = n1.z * c + n2.z * s; P[k] = p.x + Nn[k] * r; P[k + 1] = p.y + Nn[k + 1] * r; P[k + 2] = p.z + Nn[k + 2] * r; } } bg.attributes.position.needsUpdate = bg.attributes.normal.needsUpdate = true;
    // repère du manche
    F3.copy(S.dir); R3.set(1, 0, 0).applyQuaternion(cam.quaternion); U3.crossVectors(R3, F3); if (U3.lengthSq() < .02) U3.set(0, 1, 0); U3.normalize(); a.crossVectors(U3, F3).normalize(); M.makeBasis(a, U3, F3); grip.quaternion.setFromRotationMatrix(M); grip.position.copy(S.base); const L = a.clone(); // L = gauche
    for (const m of rings) { const x = m.userData.t * NS, i = Math.min(NS - 1, x | 0); m.position.copy(S.pts[i]).lerp(S.pts[i + 1], x - i); d.copy(S.pts[i + 1]).sub(S.pts[i]).normalize(); m.quaternion.setFromUnitVectors(n1.set(0, 0, 1), d); n2.copy(U3).addScaledVector(d, -U3.dot(d)).normalize(); m.position.addScaledVector(n2, -(m.userData.r + .003)); }
    crank.rotation.x = -S.crank; rotor.rotation.z = S.rotor; grip.updateMatrixWorld(true);
    // main droite sur le siège du moulinet
    fv.copy(F3).multiplyScalar(.5).addScaledVector(L, .62).addScaledVector(U3, -.35).normalize(); uv.copy(U3).multiplyScalar(.9).addScaledVector(L, -.55).addScaledVector(F3, .2).normalize(); wp.copy(S.base).addScaledVector(F3, -.012).addScaledVector(fv, -.088).addScaledVector(uv, .03); el.set(.3, -.75, -.1).applyQuaternion(cam.quaternion).add(cam.position); RH.place(wp, fv, uv, el);
    if (held) return; knob.getWorldPosition(kp); fv.copy(L).multiplyScalar(-.75).addScaledVector(F3, .35).addScaledVector(U3, .45).normalize(); uv.copy(U3).multiplyScalar(.6).addScaledVector(L, .55).addScaledVector(F3, .45).normalize(); wp.copy(kp).addScaledVector(fv, -.105).addScaledVector(uv, .042); el.set(-.3, -.8, -.2).applyQuaternion(cam.quaternion).add(cam.position); LH.place(wp, fv, uv, el);
  }

  // ---------- fil ----------
  const LN = 34, lp = new Float32Array((LN + 1) * 6), li = [], lg = new THREE.BufferGeometry(); for (let i = 0; i < LN; i++) li.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lg.setIndex(li);
  const lm = new THREE.MeshBasicMaterial({ color: '#fdfdf4', side: THREE.DoubleSide, transparent: true, opacity: .85 }), line = new THREE.Mesh(lg, lm); line.frustumCulled = false; line.renderOrder = 6; W.scene.add(line);
  // petit bout de fil le long de la canne
  const rl = new Float32Array(10 * 3), rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rl, 3)); const rline = new THREE.Line(rg, new THREE.LineBasicMaterial({ color: '#f7f7ee', transparent: true, opacity: .7 })); rline.frustumCulled = false; g.add(rline);
  let sag = 0, sv = 0; const tipW = new V3(), pr = new V3();
  const mapTip = () => { pr.copy(S.tip).project(W.vcam); const D = S.tip.distanceTo(W.cam.position); tipW.set(pr.x, pr.y, .5).unproject(W.cam).sub(W.cam.position).normalize().multiplyScalar(D).add(W.cam.position); return tipW; };
  function thread(to, L, dt, hum, col) {
    mapTip(); const D = S.tip.distanceTo(to), sl = Math.max(0, L - D), want = Math.min(D * .5, Math.sqrt(sl * Math.max(D, .2) * .22)); sv += ((want - sag) * 90 - sv * 11) * dt; sag = Math.max(0, sag + sv * dt); lm.color.set(col || '#fdfdf4');
    const px = 2 * Math.tan(W.cam.fov * Math.PI / 360) / W.h; let prev = null; for (let i = 0; i <= LN; i++) { const t = i / LN, u = t * t * (3 - 2 * t) * .3 + t * .7; a.copy(tipW).lerp(to, u); a.y -= sag * 4 * u * (1 - u); if (a.y < .012 && to.y > -.05) a.y = .012; if (hum) { const k = Math.sin(u * 3.1416) * hum * .02 * Math.sin(performance.now() * .09 + u * 40); a.x += k; a.y += k; } if (i === LN) d.copy(a).sub(b); else { b.copy(tipW).lerp(to, Math.min(1, u + .03)); d.copy(b).sub(a); } n1.copy(a).sub(W.cam.position); const w = n1.length() * px * .75; n2.crossVectors(d, n1).normalize().multiplyScalar(w); lp.set([a.x + n2.x, a.y + n2.y, a.z + n2.z, a.x - n2.x, a.y - n2.y, a.z - n2.z], i * 6); } lg.attributes.position.needsUpdate = true;
    rotor.getWorldPosition(a); a.addScaledVector(S.dir, .05); rl.set([a.x, a.y, a.z], 0); rings.forEach((m, i) => rl.set([m.position.x, m.position.y, m.position.z], (i + 1) * 3)); rl.set([S.tip.x, S.tip.y, S.tip.z], 24); rl.set([S.tip.x, S.tip.y, S.tip.z], 27); rg.attributes.position.needsUpdate = true;
  }
  // ---------- leurre : une grosse grenouille de surface ----------
  const lure = new THREE.Group(); { const m = o => W.air(new THREE.MeshPhongMaterial({ shininess: 90, specular: '#aaa', ...o })), ad = (q, c, p, s) => { const o = new THREE.Mesh(q, m({ color: c })); o.position.set(...p); if (s) o.scale.set(...s); o.castShadow = true; lure.add(o); return o; }, sp = new THREE.SphereGeometry(1, 18, 14); ad(sp, '#e9432b', [0, .01, .0], [.052, .042, .085]); ad(sp, '#fff3dc', [0, -.006, .01], [.047, .036, .078]); const cup = new THREE.CylinderGeometry(.04, .026, .03, 18, 1, true); cup.rotateX(-Math.PI / 2); ad(cup, '#ffd24a', [0, .004, -.082]).material.side = THREE.DoubleSide; for (const s of [1, -1]) { ad(sp, '#fff', [s * .031, .038, -.036], [.019, .019, .019]); ad(sp, '#111', [s * .036, .043, -.049], [.01, .01, .01]); for (let i = 0; i < 3; i++) { const t = new THREE.CylinderGeometry(.0028, .0045, .13, 5); t.rotateX(Math.PI / 2 - .12 * i); const l = ad(t, i % 2 ? '#ffd24a' : '#f06a2a', [s * (.018 + i * .009), -.006, .135]); l.rotation.y = s * (.12 + i * .16); } } lure.scale.setScalar(1.35); W.scene.add(lure); }
  return { S, LEN, step, draw, thread, lure, line, LH, RH, PINCH, LIP, mapTip, tipW, grip, g };
})();
