// Les mains : chaque prise est sculptée d'un seul bloc autour de ce qu'elle tient, doigts compris.
// Une main = des os épais fondus ensemble (champ de distance), transformés en maillage lisse au chargement.
// Repère de la prise : la barre suit Z, l'index est du côté +Z. C'est une main droite ; la gauche est son reflet.
const Mains = (() => {
  const v = (x, y, z) => [x, y, z], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), nor = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
  // os : cylindre à bouts ronds dont l'épaisseur varie ; g creuse un peu le milieu, pour que les articulations se dessinent
  const os = (a, b, r1, r2, g = 0) => { const d = sub(b, a), L = dot(d, d); return p => { const x = p[0] - a[0], y = p[1] - a[1], z = p[2] - a[2], t = clamp((x * d[0] + y * d[1] + z * d[2]) / L, 0, 1); return Math.hypot(x - d[0] * t, y - d[1] * t, z - d[2] * t) - (r1 + (r2 - r1) * t - g * 4 * t * (1 - t)); }; };
  const RF = [.0118, .0122, .0118, .0106], LA = [.043, .046, .043, .037], L2 = [.027, .03, .028, .022], L3 = [.021, .022, .021, .019];
  // tour : la main entière pivote autour de l'objet (lacet, roulis, tangage), puis chaque bout de doigt se recolle dessus
  const rot = (p, i, j, a) => { const q = [...p], c = Math.cos(a), s = Math.sin(a); q[i] = p[i] * c - p[j] * s; q[j] = p[i] * s + p[j] * c; return q; };
  function tourne(o) {
    const [l, r, t] = o.tour, D = p => rot(rot(rot(p, 2, 0, -l), 0, 1, r), 1, 2, -t), T = p => add(D(p), v(0, 0, o.dz)), pince = (J, e) => { const n = J.length - 1, p = J[n], z = clamp(p[2], -o.dem, o.dem), u = nor(sub(p, v(0, 0, z))), d = sub(add(v(0, 0, z), u, o.R + e), p); return J.map((q, i) => add(q, d, i === n ? 1 : i === n - 1 ? .7 : i === n - 2 ? .25 : 0)); };
    return { ...o, dos: D(o.dos), pouce: pince(o.pouce.map(T), .0104), doigts: o.doigts.map((J, i) => i < 2 ? pince(J.map(T), .0098) : J.map(T)) };
  }
  function pose(o) {
    if (o.tour) o = tourne(o);
    const R = o.R, zs = o.zs, L1 = o.l1 || LA, F = [], pol = (r, q, z) => v(Math.cos(q) * r, Math.sin(q) * r, z), M = [], ongles = [], JJ = [];
    for (let i = 0; i < 4; i++) {
      const rf = RF[i], r = R + rf * .93, q0 = o.q0 + (o.dq ? o.dq[i] : 0), z = zs[i], m = o.doigts ? o.doigts[i][0] : pol(R + .0165 + (i === 1 ? .002 : i === 3 ? -.003 : 0), q0, z + (o.sl || 0)); M.push(m); let J;
      if (o.doigts) J = o.doigts[i]; else if (o.libre && i === 0) { J = [m]; for (const s of o.libre) J.push(add(J[J.length - 1], nor(s), [L1, L2, L3][J.length - 1][0])); }
      else { let q = q0 + .3; while (len(sub(pol(r, q, z), m)) < L1[i] && q < q0 + 3) q += .01; const qa = q + 2 * Math.asin(Math.min(.95, L2[i] / 2 / r)), qb = qa + 2 * Math.asin(Math.min(.95, L3[i] / 2 / r)); J = [m, pol(r + .002, q, z), pol(r, qa, z), pol(r, qb, z - (o.sl || 0) * .5)]; }
      JJ.push(J); F.push([os(J[0], J[1], rf * 1.12, rf * 1.06, rf * .07), os(J[1], J[2], rf * 1.06, rf * .98, rf * .08), os(J[2], J[3], rf * .98, rf * .9, rf * .03)]);
      const ax = nor(sub(J[3], J[2])), c = o.doigts ? sub(J[2], add(J[1], sub(J[3], J[1]), .5)) : o.libre && i === 0 ? cro(ax, v(0, 0, 1)) : v(J[3][0], J[3][1], 0), nn = nor(add(c, ax, -dot(c, ax))); ongles.push({ p: add(J[3], ax, -.0025), n: nn, ax, s: rf * .62 });
    }
    // paume : quatre rayons de la main, du poignet aux jointures
    const mid = nor(o.dos), W0 = add([0, 1, 2].map(k => (M[1][k] + M[2][k]) / 2), mid, .072), tr = nor(sub(M[0], M[3])), P = M.map((m, i) => os(m, add(W0, tr, .012 - i * .008), .0128 - i * .0004, .0185)), po = os(W0, add(W0, mid, .03), .0235, .0245);
    const th = o.pouce, T = [os(th[0], th[1], .0165, .0145), os(th[1], th[2], .0138, .0131, .0009), os(th[2], th[3], .0131, .0114, -.0004)], ta = nor(sub(th[3], th[2])), tc = v(th[3][0], th[3][1], 0), tn = nor(add(o.on || tc, ta, -dot(o.on || tc, ta))); ongles.push({ p: add(th[3], ta, -.004), n: tn, ax: ta, s: .0082 });
    const eminence = os(add(W0, mid, -.008), th[0], .019, .0168);
    const f = p => { let d = P[0](p); for (let i = 1; i < 4; i++) d = smin(d, P[i](p), .012); d = smin(d, po(p), .016); d = smin(d, eminence(p), .016); let g = 9; for (const q of F) { let e = smin(q[0](p), q[1](p), .004); e = smin(e, q[2](p), .003); g = g === 9 ? e : smin(g, e, .0014); } d = smin(d, g, .0075); let t = smin(T[0](p), T[1](p), .006); t = smin(t, T[2](p), .004); return smin(d, t, .0062); };
    const pts = [W0, add(W0, mid, .03), ...M, ...th, ...JJ.flat()]; if (!o.doigts) for (const q of zs) for (const s of [0, 1.57, 3.14, 4.71]) pts.push(pol(R + .013, s, q)); if (o.libre) { let j = M[0]; o.libre.forEach((s, i) => { j = add(j, nor(s), [L1, L2, L3][i][0]); pts.push(j); }); }
    const rose = [...JJ.flatMap(J => [[J[0], .017], [J[1], .0135], [J[3], .0125]]), [th[1], .015], [th[3], .014]];
    const plis = [...JJ.map((J, i) => ({ p: J[1], n: sub(J[1], add(J[0], sub(J[2], J[0]), .5)), ax: sub(J[2], J[0]), l: RF[i] * .55 })), { p: th[2], n: tn, ax: sub(th[3], th[1]), l: .0072 }];
    return { f, pts, ongles, rose, plis, W: W0, mid };
  }
  // champ -> maillage : un sommet par case traversée, puis recollé exactement sur la surface
  function mesh({ f, pts, rose }) {
    const h = .0033, lo = [0, 1, 2].map(k => Math.min(...pts.map(p => p[k])) - .03), n = [0, 1, 2].map(k => Math.ceil((Math.max(...pts.map(p => p[k])) + .03 - lo[k]) / h / 4) * 4 + 1), [nx, ny, nz] = n, D = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k), P = (i, j, k) => [lo[0] + i * h, lo[1] + j * h, lo[2] + k * h];
    for (let k = 0; k < nz; k += 4) for (let j = 0; j < ny; j += 4) for (let i = 0; i < nx; i += 4) { const c = f(P(i + 1.5, j + 1.5, k + 1.5)), loin = Math.abs(c) > h * 4.2; for (let c3 = k; c3 < Math.min(nz, k + 4); c3++) for (let b = j; b < Math.min(ny, j + 4); b++) for (let a = i; a < Math.min(nx, i + 4); a++) D[at(a, b, c3)] = loin ? c : f(P(a, b, c3)); }
    const id = new Int32Array(D.length).fill(-1), pos = [], I = [];
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { let s = 0; const c = []; for (let q = 0; q < 8; q++) { const d = D[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; c.push(d); if (d < 0) s++; } if (!s || s === 8) continue; let x = 0, y = 0, z = 0, m = 0; for (let q = 0; q < 8; q++) for (const e of [1, 2, 4]) if (!(q & e)) { const a = c[q], b = c[q | e]; if (a < 0 !== b < 0) { const t = a / (a - b); x += (q & 1) + (e === 1 ? t : 0); y += (q >> 1 & 1) + (e === 2 ? t : 0); z += (q >> 2) + (e === 4 ? t : 0); m++; } } id[at(i, j, k)] = pos.length; pos.push(P(i + x / m, j + y / m, k + z / m)); }
    const quad = (a, b, c, d, s) => { if (Math.min(a, b, c, d) < 0) return; s ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = D[at(i, j, k)] < 0; if (a !== D[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], a); if (a !== D[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], a); if (a !== D[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], a); }
    const N = new Float32Array(pos.length * 3), Q = new Float32Array(pos.length * 3), Cr = new Float32Array(pos.length), Ro = new Float32Array(pos.length), e = .0006, gr = p => { const d = f(p); return [nor([f([p[0] + e, p[1], p[2]]) - d, f([p[0], p[1] + e, p[2]]) - d, f([p[0], p[1], p[2] + e]) - d]), d]; };
    pos.forEach((p, i) => { let [g, d] = gr(p); p = add(p, g, -d); [g] = gr(p); Q.set(p, i * 3); N.set(g, i * 3); Cr[i] = 1 - f(add(p, g, .0045)) / .0045; let r = 0; for (const [c, R] of rose) r = Math.max(r, 1 - len(sub(p, c)) / R / 1.25); Ro[i] = r; });
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(Q, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); G.setAttribute('aC', new THREE.BufferAttribute(Cr, 1)); G.setAttribute('aR', new THREE.BufferAttribute(Ro, 1)); G.setIndex(I); return G;
  }
  // les plis entre les doigts sont tracés à l'encre, comme un dessin
  let sk, nl, trait; const build = o => {
    sk ||= W.air(new THREE.MeshToonMaterial({ gradientMap: W.ramp, color: '#ffbd92' }), { vh: 'attribute float aC,aR;varying float vC,vR;', v: 'vC=aC;vR=aR;', fh: 'varying float vC,vR;', f: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.36,.27),smoothstep(.0,.35,vR)*.3);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.2,.12),smoothstep(.42,.42+fwidth(vC)*1.5+.02,vC));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.02,.05),smoothstep(.62,.62+fwidth(vC)*1.5+.02,vC));' }); nl ||= new THREE.MeshToonMaterial({ gradientMap: W.ramp, color: '#ffd3c2' });
    const s = pose(o), g = new THREE.Group(), m = new THREE.Mesh(mesh(s), sk); m.userData.live = 1; m.frustumCulled = false; W.ink(m, 2.2); g.add(m);
    for (const q of s.ongles) { let p = q.p; for (let i = 0; i < 12; i++) p = add(p, q.n, -s.f(p)); const n = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), nl), M = new THREE.Matrix4().makeBasis(new THREE.Vector3(...cro(q.n, q.ax)), new THREE.Vector3(...q.n), new THREE.Vector3(...q.ax)); n.quaternion.setFromRotationMatrix(M); n.scale.set(q.s, .0019, q.s * 1.15); n.position.set(...add(p, q.n, -.0004)); n.frustumCulled = false; g.add(n); }
    // deux petits traits de plume sur chaque articulation
    const P = [], I = []; for (const { p, n, ax, l } of s.plis) { const a = nor(ax), u = nor(add(n, a, -dot(n, a))), c = cro(u, a); for (const k of [-.0017, .0019]) { const L = l * (k > 0 ? 1 : .72), b = P.length / 3; for (let i = 0; i <= 8; i++) { const t = i / 4 - 1; let q = add(add(add(p, c, t * L), a, k * (1 + t * t * .7)), u, .012); for (let j = 0; j < 10; j++) q = add(q, u, -clamp(s.f(q), -.003, .003) * .9); const e = .00052 * (1 - t * t * .92); q = add(q, u, .00035); P.push(...add(q, a, e), ...add(q, a, -e)); if (i) { const m = b + i * 2; I.push(m - 2, m - 1, m, m, m - 1, m + 1); } } } }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); pg.setIndex(I); trait ||= new THREE.MeshBasicMaterial({ color: '#8a3f2c', side: THREE.DoubleSide }); const pm = new THREE.Mesh(pg, trait); pm.frustumCulled = false; g.add(pm);
    g.userData = { W: new THREE.Vector3(...s.W), mid: new THREE.Vector3(...s.mid), tri: m.geometry.index.count / 3 }; return g;
  };
  return { build };
})();
