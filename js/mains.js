// Les mains : chaque prise est sculptée d'un seul bloc autour de ce qu'elle tient, doigts compris.
// Une main = des os épais fondus ensemble (champ de distance), transformés en maillage lisse au chargement.
// Repère de la prise : la barre suit Z, l'index est du côté +Z. C'est une main droite ; la gauche est son reflet.
const Mains = (() => {
  const v = (x, y, z) => [x, y, z], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), nor = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
  // os : cylindre à bouts ronds dont l'épaisseur varie ; g creuse un peu le milieu, pour que les articulations se dessinent
  const os = (a, b, r1, r2, g = 0) => { const d = sub(b, a), L = dot(d, d); return p => { const x = p[0] - a[0], y = p[1] - a[1], z = p[2] - a[2], t = clamp((x * d[0] + y * d[1] + z * d[2]) / L, 0, 1); return Math.hypot(x - d[0] * t, y - d[1] * t, z - d[2] * t) - (r1 + (r2 - r1) * t - g * 4 * t * (1 - t)); }; };
  // trois doigts courts et dodus, d'une seule courbe, sans phalanges marquées
  const RF = [.0166, .0172, .016], LA = [.036, .038, .034], LD = [.056, .058, .05], RP = .0186;
  // tour : la main entière pivote autour de l'objet (lacet, roulis, tangage), puis chaque bout de doigt se recolle dessus
  const rot = (p, i, j, a) => { const q = [...p], c = Math.cos(a), s = Math.sin(a); q[i] = p[i] * c - p[j] * s; q[j] = p[i] * s + p[j] * c; return q; };
  function tourne(o) {
    const [l, r, t] = o.tour, D = p => rot(rot(rot(p, 2, 0, -l), 0, 1, r), 1, 2, -t), T = p => add(D(p), v(0, 0, o.dz)), pince = (J, e) => { const n = J.length - 1, p = J[n], z = clamp(p[2], -o.dem, o.dem), u = nor(sub(p, v(0, 0, z))), d = sub(add(v(0, 0, z), u, o.R + e), p); return J.map((q, i) => add(q, d, i === n ? 1 : i === n - 1 ? .7 : i === n - 2 ? .25 : 0)); };
    return { ...o, dos: D(o.dos), pouce: pince(o.pouce.map(T), .0166), doigts: o.doigts.map((J, i) => i < 2 ? pince(J.map(T), .0158) : J.map(T)) };
  }
  // courbe douce passant par des points, découpée en n morceaux
  const courbe = (J, n) => { const c = new THREE.CatmullRomCurve3(J.map(p => new THREE.Vector3(...p)), false, 'centripetal'); return c.getSpacedPoints(n).map(p => [p.x, p.y, p.z]); };
  // boudin : une courbe épaisse, r(t) = rayon le long du doigt ; une boule englobante évite les calculs inutiles
  const boudin = (J, n, r) => { const Q = courbe(J, n), B = Q.slice(1).map((q, i) => os(Q[i], q, r(i / n), r((i + 1) / n))), c = Q[n >> 1], R = Math.max(...Q.map(q => len(sub(q, c)))) + r(0) * 1.2; const f = p => { const e = len(sub(p, c)) - R; if (e > .012) return e; let d = 9; for (const b of B) d = Math.min(d, b(p)); return d; }; f.Q = Q; return f; };
  function pose(o) {
    if (o.tour) o = tourne(o);
    const R = o.R, zs = o.zs, F = [], pol = (r, q, z) => v(Math.cos(q) * r, Math.sin(q) * r, z), M = [], ongles = [], JJ = [], N = 3;
    for (let i = 0; i < N; i++) {
      const rf = RF[i], r = R + rf * .95, q0 = o.q0 + (o.dq ? o.dq[i] : 0), z = zs[i], m = o.doigts ? o.doigts[i][0] : pol(R + .023, q0, z + (o.sl || 0)); M.push(m); let J;
      if (o.doigts) J = o.doigts[i]; else if (o.libre && i === 0) { J = [m]; for (const s of o.libre) J.push(add(J[J.length - 1], nor(s), .026)); }
      else { let q = q0 + .3; while (len(sub(pol(r, q, z), m)) < LA[i] && q < q0 + 3) q += .01; const a = LD[i] / r; J = [m, pol(r + .002, q, z), pol(r, q + a * .34, z), pol(r, q + a * .67, z), pol(r, q + a, z)]; }
      const b = boudin(J, 7, t => rf * (1.06 - .1 * Math.sin(t * 3.1) + .02 * t)), n = b.Q.length - 1; JJ.push(b.Q); F.push(b);
      const e = b.Q[n], ax = nor(sub(e, b.Q[n - 1])), c = o.doigts ? sub(b.Q[n - 2], add(b.Q[n - 4], sub(e, b.Q[n - 4]), .5)) : o.libre && i === 0 ? v(-1, .3, 0) : v(e[0], e[1], 0), nn = nor(add(c, ax, -dot(c, ax))); ongles.push({ p: add(e, ax, .002), n: nn, ax, s: rf * .5 });
    }
    // paume : une seule masse ronde, comme un petit coussin
    const mid = nor(o.dos), W0 = add(M[1], mid, .064), tr = nor(sub(M[0], M[2])), P = M.map((m, i) => os(m, add(W0, tr, .012 - i * .012), .0182, .0235)), po = os(add(W0, mid, -.022), add(W0, mid, .004), .029, .0315);
    // pouce : une base charnue qui sort de la paume, un seul coude, un bout bien rond
    const T = boudin(o.pouce, 8, t => RP * (1.12 - .2 * Math.sin(Math.min(1, t * 1.25) * 3.1416) * .55 - .04 * t)), n = T.Q.length - 1, te = T.Q[n], ta = nor(sub(te, T.Q[n - 1])), tc = o.on || v(te[0], te[1], 0), tn = nor(add(tc, ta, -dot(tc, ta))); ongles.push({ p: add(te, ta, .001), n: tn, ax: ta, s: RP * .56 });
    const eminence = os(add(W0, mid, -.012), add(o.pouce[0], sub(o.pouce[1], o.pouce[0]), .25), .024, .0205);
    const f = p => { let d = P[0](p); for (let i = 1; i < N; i++) d = smin(d, P[i](p), .02); d = smin(d, po(p), .02); d = smin(d, eminence(p), .022); let g = F[0](p); for (let i = 1; i < N; i++) g = smin(g, F[i](p), .0055); d = smin(d, g, .011); return smin(d, T(p), .009); };
    const pts = [W0, add(W0, mid, .01), ...M, ...T.Q, ...JJ.flat()];
    const rose = [...JJ.map(Q => [Q[Q.length - 1], .02]), [te, .022]];
    return { f, pts, ongles, rose, W: W0, mid };
  }
  // champ -> maillage : un sommet par case traversée, puis recollé exactement sur la surface
  function mesh({ f, pts, rose }) {
    const h = .0037, lo = [0, 1, 2].map(k => Math.min(...pts.map(p => p[k])) - .038), n = [0, 1, 2].map(k => Math.ceil((Math.max(...pts.map(p => p[k])) + .038 - lo[k]) / h / 4) * 4 + 1), [nx, ny, nz] = n, D = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k), P = (i, j, k) => [lo[0] + i * h, lo[1] + j * h, lo[2] + k * h];
    for (let k = 0; k < nz; k += 4) for (let j = 0; j < ny; j += 4) for (let i = 0; i < nx; i += 4) { const c = f(P(i + 1.5, j + 1.5, k + 1.5)), loin = Math.abs(c) > h * 4.2; for (let c3 = k; c3 < Math.min(nz, k + 4); c3++) for (let b = j; b < Math.min(ny, j + 4); b++) for (let a = i; a < Math.min(nx, i + 4); a++) D[at(a, b, c3)] = loin ? c : f(P(a, b, c3)); }
    const id = new Int32Array(D.length).fill(-1), pos = [], I = [];
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { let s = 0; const c = []; for (let q = 0; q < 8; q++) { const d = D[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; c.push(d); if (d < 0) s++; } if (!s || s === 8) continue; let x = 0, y = 0, z = 0, m = 0; for (let q = 0; q < 8; q++) for (const e of [1, 2, 4]) if (!(q & e)) { const a = c[q], b = c[q | e]; if (a < 0 !== b < 0) { const t = a / (a - b); x += (q & 1) + (e === 1 ? t : 0); y += (q >> 1 & 1) + (e === 2 ? t : 0); z += (q >> 2) + (e === 4 ? t : 0); m++; } } id[at(i, j, k)] = pos.length; pos.push(P(i + x / m, j + y / m, k + z / m)); }
    const quad = (a, b, c, d, s) => { if (Math.min(a, b, c, d) < 0) return; s ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = D[at(i, j, k)] < 0; if (a !== D[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], a); if (a !== D[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], a); if (a !== D[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], a); }
    const N = new Float32Array(pos.length * 3), Q = new Float32Array(pos.length * 3), Cr = new Float32Array(pos.length), Ro = new Float32Array(pos.length), e = .0006, gr = p => { const d = f(p); return [nor([f([p[0] + e, p[1], p[2]]) - d, f([p[0], p[1] + e, p[2]]) - d, f([p[0], p[1], p[2] + e]) - d]), d]; };
    pos.forEach((p, i) => { const [g, d] = gr(p); p = add(p, g, -d); Q.set(p, i * 3); N.set(g, i * 3); Cr[i] = 1 - f(add(p, g, .0045)) / .0045; let r = 0; for (const [c, R] of rose) r = Math.max(r, 1 - len(sub(p, c)) / R / 1.25); Ro[i] = r; });
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(Q, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); G.setAttribute('aC', new THREE.BufferAttribute(Cr, 1)); G.setAttribute('aR', new THREE.BufferAttribute(Ro, 1)); G.setIndex(I); return G;
  }
  let sk, nl; const mats = () => {
    sk ||= W.air(new THREE.MeshToonMaterial({ gradientMap: W.ramp, color: '#ffbd92' }), { vh: 'attribute float aC,aR;varying float vC,vR;', v: 'vC=aC;vR=aR;', fh: 'varying float vC,vR;', f: 'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.02,.74,.68),smoothstep(.0,.6,vR)*.45);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.6,.44,.42),smoothstep(.3,.95,vC)*.7);' }); nl ||= new THREE.MeshToonMaterial({ gradientMap: W.ramp, color: '#ffd3c2' });
  }, build = o => {
    mats();
    const s = pose(o), g = new THREE.Group(), m = new THREE.Mesh(mesh(s), sk); m.userData.live = 1; m.frustumCulled = false; W.ink(m, 2.2); g.add(m);
    for (const q of s.ongles) { let p = q.p; for (let i = 0; i < 12; i++) p = add(p, q.n, -s.f(p)); const n = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), nl), M = new THREE.Matrix4().makeBasis(new THREE.Vector3(...cro(q.n, q.ax)), new THREE.Vector3(...q.n), new THREE.Vector3(...q.ax)); n.quaternion.setFromRotationMatrix(M); n.scale.set(q.s, .0022, q.s * 1.05); n.position.set(...add(p, q.n, -.0004)); n.frustumCulled = false; g.add(n); }
    g.userData = { W: new THREE.Vector3(...s.W), mid: new THREE.Vector3(...s.mid), tri: m.geometry.index.count / 3 }; return g;
  };
  return { build, teinte(p, o) { mats(); sk.color.set(p); nl.color.set(o); nl.visible = p !== o; } };
})();
