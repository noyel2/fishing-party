// La canne, le moulinet et les mains du jeu, repris avec la nouvelle matière.
import * as THREE from './lib/three.module.min.js';
const V3 = THREE.Vector3, C = c => new THREE.Color(c), clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// Les mains : chaque prise est sculptée d'un seul bloc autour de ce qu'elle tient, doigts compris.
// Une main = des os épais fondus ensemble (champ de distance), transformés en maillage lisse au chargement.
// Repère de la prise : la barre suit Z, l'index est du côté +Z. C'est une main droite ; la gauche est son reflet.
const creeMains = ((W) => {
  const v = (x, y, z) => [x, y, z], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), nor = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
  // os : cylindre à bouts ronds dont l'épaisseur varie ; g creuse un peu le milieu, pour que les articulations se dessinent
  const os = (a, b, r1, r2, g = 0) => { const d = sub(b, a), L = dot(d, d); return p => { const x = p[0] - a[0], y = p[1] - a[1], z = p[2] - a[2], t = clamp((x * d[0] + y * d[1] + z * d[2]) / L, 0, 1); return Math.hypot(x - d[0] * t, y - d[1] * t, z - d[2] * t) - (r1 + (r2 - r1) * t - g * 4 * t * (1 - t)); }; };
  // trois doigts courts et dodus, d'une seule courbe, sans phalanges marquées
  const RF = [.0205, .0212, .0198], LA = [.033, .034, .032], LD = [.05, .052, .046], RP = .0226;
  // tour : la main entière pivote autour de l'objet (lacet, roulis, tangage), puis chaque bout de doigt se recolle dessus
  const rot = (p, i, j, a) => { const q = [...p], c = Math.cos(a), s = Math.sin(a); q[i] = p[i] * c - p[j] * s; q[j] = p[i] * s + p[j] * c; return q; };
  function tourne(o) {
    const [l, r, t] = o.tour, D = p => rot(rot(rot(p, 2, 0, -l), 0, 1, r), 1, 2, -t), T = p => add(D(p), v(0, 0, o.dz)), pince = (J, e) => { const n = J.length - 1, p = J[n], z = clamp(p[2], -o.dem, o.dem), u = nor(sub(p, v(0, 0, z))), d = sub(add(v(0, 0, z), u, o.R + e), p); return J.map((q, i) => add(q, d, i === n ? 1 : i === n - 1 ? .8 : i === n - 2 ? .4 : 0)); };
    return { ...o, dos: D(o.dos), pouce: pince(o.pouce.map(T), .0198), doigts: o.doigts.map((J, i) => i < 2 ? pince(J.map(T), .0186) : J.map(T)) };
  }
  // courbe douce passant par des points, découpée en n morceaux
  const courbe = (J, n) => { const c = new THREE.CatmullRomCurve3(J.map(p => new THREE.Vector3(...p)), false, 'centripetal'); return c.getSpacedPoints(n).map(p => [p.x, p.y, p.z]); };
  // boudin : une courbe épaisse, r(t) = rayon le long du doigt ; une boule englobante évite les calculs inutiles
  const boudin = (J, n, r) => { const Q = courbe(J, n), B = Q.slice(1).map((q, i) => os(Q[i], q, r(i / n), r((i + 1) / n))), c = Q[n >> 1], R = Math.max(...Q.map(q => len(sub(q, c)))) + r(0) * 1.2; const f = p => { const e = len(sub(p, c)) - R; if (e > .05) return e; let d = 9; for (const b of B) d = Math.min(d, b(p)); return d; }; f.Q = Q; return f; };
  function pose(o) {
    if (o.tour) o = tourne(o);
    const R = o.R, zs = o.zs, F = [], pol = (r, q, z) => v(Math.cos(q) * r, Math.sin(q) * r, z), M = [], ongles = [], JJ = [], N = 3;
    for (let i = 0; i < N; i++) {
      const rf = RF[i], r = R + rf * .95, q0 = o.q0 + (o.dq ? o.dq[i] : 0), z = zs[i], m = o.doigts ? o.doigts[i][0] : pol(R + .023, q0, z + (o.sl || 0)); M.push(m); let J;
      if (o.doigts) J = o.doigts[i]; else if (o.libre && i === 0) { J = [m]; for (const s of o.libre) J.push(add(J[J.length - 1], nor(s), .026)); }
      else { let q = q0 + .3; while (len(sub(pol(r, q, z), m)) < LA[i] && q < q0 + 3) q += .01; const a = LD[i] / r; J = [m, pol(r + .002, q, z), pol(r, q + a * .34, z), pol(r, q + a * .67, z), pol(r, q + a, z)]; }
      const b = boudin(J, 7, t => rf * (1.02 - .05 * Math.sin(t * 3.1) + .02 * t)), n = b.Q.length - 1; JJ.push(b.Q); F.push(b);
      const e = b.Q[n], ax = nor(sub(e, b.Q[n - 1])), c = o.doigts ? sub(b.Q[n - 2], add(b.Q[n - 4], sub(e, b.Q[n - 4]), .5)) : o.libre && i === 0 ? v(-1, .3, 0) : v(e[0], e[1], 0), nn = nor(add(c, ax, -dot(c, ax))); ongles.push({ p: add(e, ax, .002), n: nn, ax, s: rf * .43 });
    }
    // paume : une seule masse ronde, comme un petit coussin
    const mid = nor(o.dos), W0 = add(M[1], mid, .057), tr = nor(sub(M[0], M[2])), P = M.map((m, i) => os(m, add(W0, tr, .012 - i * .012), .0205, .0262)), po = os(add(W0, mid, -.026), add(W0, mid, .004), .0335, .0325);
    // pouce : une base charnue qui sort de la paume, un seul coude, un bout bien rond
    const T = boudin(o.pouce, 8, t => RP * (1.12 - .2 * Math.sin(Math.min(1, t * 1.25) * 3.1416) * .55 - .04 * t)), n = T.Q.length - 1, te = T.Q[n], ta = nor(sub(te, T.Q[n - 1])), tc = o.on || v(te[0], te[1], 0), tn = nor(add(tc, ta, -dot(tc, ta))); ongles.push({ p: add(te, ta, .001), n: tn, ax: ta, s: RP * .47 });
    const eminence = os(add(W0, mid, -.012), add(o.pouce[0], sub(o.pouce[1], o.pouce[0]), .25), .0275, .0245);
    const f0 = p => { let d = P[0](p); for (let i = 1; i < N; i++) d = smin(d, P[i](p), .027); d = smin(d, po(p), .034); d = smin(d, eminence(p), .03); let g = F[0](p); for (let i = 1; i < N; i++) g = smin(g, F[i](p), .0065); d = smin(d, g, .02); return smin(d, T(p), .014); };
    // fossettes : un petit creux tout doux à la base de chaque doigt, comme sur une main d'enfant
    let nb = nor(cro(tr, mid)); if (M.reduce((s, m, i) => s + dot(nb, sub(m, JJ[i][JJ[i].length - 1])), 0) < 0) nb = nb.map(x => -x);
    const FO = M.map(m => { let p = add(add(m, mid, .02), nb, .05); for (let i = 0; i < 24; i++) p = add(p, nb, -Math.max(-.01, f0(p)) * .8); return p; });
    const f = p => { let d = f0(p); if (d < .02 && d > -.02) for (const c of FO) { const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2], q = x * x + y * y + z * z; if (q < 4e-4) d += .0036 * Math.exp(-q / 4.6e-5); } return d; };
    const pts = [W0, add(W0, mid, .01), ...M, ...T.Q, ...JJ.flat()];
    const rose = [...JJ.map(Q => [Q[Q.length - 1], .02]), [te, .022]];
    return { f, pts, ongles, rose, W: W0, mid };
  }
  // champ -> maillage : un sommet par case traversée, puis recollé exactement sur la surface
  function mesh({ f, pts, rose }) {
    const h = .0037, lo = [0, 1, 2].map(k => Math.min(...pts.map(p => p[k])) - .056), n = [0, 1, 2].map(k => Math.ceil((Math.max(...pts.map(p => p[k])) + .056 - lo[k]) / h / 4) * 4 + 1), [nx, ny, nz] = n, D = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k), P = (i, j, k) => [lo[0] + i * h, lo[1] + j * h, lo[2] + k * h];
    for (let k = 0; k < nz; k += 4) for (let j = 0; j < ny; j += 4) for (let i = 0; i < nx; i += 4) { const c = f(P(i + 1.5, j + 1.5, k + 1.5)), loin = Math.abs(c) > h * 10; for (let c3 = k; c3 < Math.min(nz, k + 4); c3++) for (let b = j; b < Math.min(ny, j + 4); b++) for (let a = i; a < Math.min(nx, i + 4); a++) D[at(a, b, c3)] = loin ? c : f(P(a, b, c3)); }
    const id = new Int32Array(D.length).fill(-1), pos = [], I = [];
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { let s = 0; const c = []; for (let q = 0; q < 8; q++) { const d = D[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; c.push(d); if (d < 0) s++; } if (!s || s === 8) continue; let x = 0, y = 0, z = 0, m = 0; for (let q = 0; q < 8; q++) for (const e of [1, 2, 4]) if (!(q & e)) { const a = c[q], b = c[q | e]; if (a < 0 !== b < 0) { const t = a / (a - b); x += (q & 1) + (e === 1 ? t : 0); y += (q >> 1 & 1) + (e === 2 ? t : 0); z += (q >> 2) + (e === 4 ? t : 0); m++; } } id[at(i, j, k)] = pos.length; pos.push(P(i + x / m, j + y / m, k + z / m)); }
    const quad = (a, b, c, d, s) => { if (Math.min(a, b, c, d) < 0) return; s ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = D[at(i, j, k)] < 0; if (a !== D[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], a); if (a !== D[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], a); if (a !== D[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], a); }
    const N = new Float32Array(pos.length * 3), Q = new Float32Array(pos.length * 3), Cr = new Float32Array(pos.length), Ro = new Float32Array(pos.length), e = .0006, gr = p => { const d = f(p); return [nor([f([p[0] + e, p[1], p[2]]) - d, f([p[0], p[1] + e, p[2]]) - d, f([p[0], p[1], p[2] + e]) - d]), d]; };
    pos.forEach((p, i) => { const [g, d] = gr(p); p = add(p, g, -d); Q.set(p, i * 3); N.set(g, i * 3); Cr[i] = 1 - f(add(p, g, .0045)) / .0045; let r = 0; for (const [c, R] of rose) r = Math.max(r, 1 - len(sub(p, c)) / R / 1.25); Ro[i] = r; });
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(Q, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); G.setAttribute('aC', new THREE.BufferAttribute(Cr, 1)); G.setAttribute('aR', new THREE.BufferAttribute(Ro, 1)); G.setIndex(I); return G;
  }
  // les plis entre les doigts sont tracés à l'encre, comme un dessin
  let sk, nl, trait; const build = o => {
    sk ||= W.peau(); nl ||= W.std({ color: '#ffc7ae', rug: .3 });
    const s = pose(o), g = new THREE.Group(), m = new THREE.Mesh(mesh(s), sk); m.userData.live = 1; m.frustumCulled = false; W.ink(m, 2.2); g.add(m);
    for (const q of s.ongles) { let p = q.p; for (let i = 0; i < 12; i++) p = add(p, q.n, -s.f(p)); const n = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), nl), M = new THREE.Matrix4().makeBasis(new THREE.Vector3(...cro(q.n, q.ax)), new THREE.Vector3(...q.n), new THREE.Vector3(...q.ax)); n.quaternion.setFromRotationMatrix(M); n.scale.set(q.s, .0022, q.s * 1.05); n.position.set(...add(p, q.n, -.0004)); n.frustumCulled = false; g.add(n); }
    g.userData = { W: new THREE.Vector3(...s.W), mid: new THREE.Vector3(...s.mid), tri: m.geometry.index.count / 3 }; return g;
  };
  return { build, teinte(p, o) { sk ||= W.peau(); nl ||= W.std({ color: '#ffc7ae', rug: .3 }); sk.color.set(p); nl.color.set(o); nl.visible = p !== o; } };
});
// La canne qui plie, le moulinet, les mains et le fil
const creeGear = ((W, Mains) => {
  const g = new THREE.Group(); W.hands.add(g);
  const LEN = 2.15, NS = 18, NR = 7, std = W.std;
  const S = { base: new V3(), dir: new V3(0, 0, -1), q: new V3(), qv: new V3(), tip: new V3(), tip0: new V3(), crank: 0, rotor: 0, pts: Array.from({ length: NS + 1 }, () => new V3()) };
  // blank : un tube recalculé à chaque image
  const P = new Float32Array((NS + 1) * (NR + 1) * 3), Nn = new Float32Array(P.length), I = [], col = []; for (let i = 0; i <= NS; i++) for (let j = 0; j <= NR; j++) { const t = i / NS, r = Math.abs(t - .2) < .03 || Math.abs(t - .49) < .02 || Math.abs(t - .97) < .02; const c = C(r ? '#fff4d8' : t < .12 ? '#2b3050' : (t * 22 | 0) % 2 ? '#ff4f3d' : '#ff7a3c'); col.push(c.r, c.g, c.b); if (i < NS && j < NR) { const k = i * (NR + 1) + j; I.push(k, k + NR + 1, k + 1, k + 1, k + NR + 1, k + NR + 2); } }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(P, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); bg.setIndex(I); bg.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((NS + 1) * (NR + 1) * 2), 2)); const blank = new THREE.Mesh(bg, std({ vertexColors: true, shininess: 90, specular: '#999' })); blank.frustumCulled = false; blank.userData.live = 1; W.ink(blank, 1.9); g.add(blank);
  // manche : +X = gauche, +Y = dessus, +Z = vers la pointe
  const grip = new THREE.Group(); g.add(grip); const zc = (a, b, h, z, m, n = 20) => { const q = new THREE.CylinderGeometry(a, b, h, n); q.rotateX(Math.PI / 2); q.translate(0, 0, z); const o = new THREE.Mesh(q, m); W.ink(o, 2.2); grip.add(o); return o; };
  const cork = std({ rug:.7, map: W.paint(256, 128, (c, w, h) => { c.fillStyle = '#f2bb76'; c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#e8a95f' : '#f7c988'; c.fillRect(0, i * h / 6, w, h / 6); } }) }), dark = std({ color: '#2b3050' }), gold = std({ color: '#ffc42e' }), teal = std({ color: '#22bfae' }), deep = std({ color: '#15938f' }), steel = std({ color: '#eef4fb' }), red = std({ color: '#ff4f3d' });
  const GR = .0165; zc(.0175, .0185, .16, -.2, cork); zc(.0215, .0195, .03, -.295, dark); zc(.0195, .0195, .008, -.276, gold); zc(GR, GR, .13, -.055, dark); zc(.0185, .0185, .014, -.122, gold); zc(.0185, .0185, .018, .02, gold); zc(.0125, .0185, .12, .09, cork); zc(.0135, .0135, .008, .152, gold);
  // moulinet, sous la canne
  const RY = -.118, RZ = -.034, reel = new THREE.Group(); reel.position.set(0, RY, RZ); grip.add(reel); const rm = (q, m, p, w = 2) => { const o = new THREE.Mesh(q, m); if (p) o.position.set(...p); if (w) W.ink(o, w); reel.add(o); return o; };
  { const sh = new THREE.Shape(); sh.moveTo(-.034, .1); sh.lineTo(.034, .1); sh.quadraticCurveTo(.03, .09, .007, .086); sh.quadraticCurveTo(.003, .055, .012, .02); sh.lineTo(-.022, .02); sh.quadraticCurveTo(-.005, .055, -.007, .086); sh.quadraticCurveTo(-.03, .09, -.034, .1); const q = new THREE.ExtrudeGeometry(sh, { depth: .011, bevelSize: .002, bevelThickness: .002, bevelSegments: 2, curveSegments: 6 }); q.translate(0, 0, -.0055); q.rotateY(-Math.PI / 2); rm(q, teal); } // pied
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
  cm(new THREE.CylinderGeometry(.0045, .0045, .026, 10).rotateZ(Math.PI / 2), gold, [.024, CR, 0], 0); const KX = .056; cm(new THREE.LatheGeometry([[.0001, -.029], [.008, -.0275], [.0132, -.022], [.0148, -.013], [.0142, 0], [.0148, .013], [.0132, .022], [.008, .0275], [.0001, .029]].map(p => new THREE.Vector2(...p)), 24).rotateZ(-Math.PI / 2), red, [KX, CR, 0]); cm(new THREE.CylinderGeometry(.0092, .0092, .005, 18).rotateZ(Math.PI / 2), gold, [KX - .029, CR, 0], 1.4);
  const rings = [.17, .33, .48, .62, .75, .87, 1].map((t, i) => { const r = .019 - i * .0019, m = new THREE.Mesh(new THREE.TorusGeometry(r, .0021, 6, 18), steel); m.userData = { t, r }; g.add(m); return m; });

  // ---------- mains : une forme par prise, voir mains.js ----------
  
  const mR = new THREE.Matrix4();
  const mRev = std({ color: '#fff4dc', rug: .8, side: THREE.DoubleSide }), mMan = std({ color: '#3fa3a8', rug: .8, laine: [4, 5] });
  // peau, ongles, manche et revers du personnage choisi
  const maille0 = mMan.map, gants = ([p, o, m, r, nu]) => { Mains.teinte(p, o); mMan.color.set(m); mRev.color.set(r); const T = nu ? null : maille0; if (mMan.map !== T) { mMan.map = T; mMan.needsUpdate = true; } };
  function hand(formes) {
    const holder = new THREE.Group(); holder.matrixAutoUpdate = false; g.add(holder); const F = {}, fait = k => { if (!F[k]) { F[k] = Mains.build(formes[k]); F[k].visible = false; holder.add(F[k]); } return F[k]; };
    // avant-bras : revers retourné au ras du poignet, chemise à carreaux
    const arm = new THREE.Group(); g.add(arm); const lt = (p, m, w) => { const q = new THREE.LatheGeometry(p.map(a => new THREE.Vector2(...a)), 28), o = new THREE.Mesh(q, m); o.frustumCulled = false; if (w) W.ink(o, w); arm.add(o); return o; };
    lt([[.0345, .012], [.0385, .004], [.0435, .003], [.0475, .01], [.0495, .03], [.0485, .05], [.0445, .058], [.038, .059]], mRev, 2.2); lt([[.03, .03], [.0345, .012]], std({ color: '#b98f86', side: THREE.DoubleSide }), 0); lt([[.04, .054], [.0455, .07], [.049, .13], [.0525, .17], [.0535, .24], [.058, .28], [.063, .5], [.069, .9]], mMan, 2.4);
    const w = new V3(), nf = new V3(), UP = new V3(0, 1, 0); let cur = null;
    const pose = k => { if (cur) cur.visible = false; cur = fait(k); cur.visible = true; };
    // le poignet ne se casse jamais : l'avant-bras reste proche de l'axe de la main
    const at = (M, elbow, bend = .6) => { holder.matrix.copy(M); holder.matrixWorldNeedsUpdate = true; nf.copy(cur.userData.mid).transformDirection(M); arm.position.copy(cur.userData.W).applyMatrix4(M); w.copy(elbow).sub(arm.position).normalize(); const an = Math.acos(clamp(w.dot(nf), -1, 1)); if (an > bend) w.addScaledVector(nf, -w.dot(nf)).normalize().multiplyScalar(Math.sin(bend)).addScaledVector(nf, Math.cos(bend)); arm.quaternion.setFromUnitVectors(UP, w); };
    return { holder, pose, at, F, fait };
  }
  // canne : l'index et le majeur devant le pied du moulinet, les deux autres derrière, le pouce couché dessus vers la pointe
  const PR = { R: GR, q0: 2.55, sl: 0, zs: [-.002, -.0605, -.0945], dq: [0, 0, -.04], dos: [.02, .45, -.86], pouce: [[-.032, .036, -.08], [-.019, .049, -.056], [-.002, .0465, -.033], [.006, .0385, -.006]] };
  const rhM = new THREE.Matrix4();
  // manivelle : pincée du bout des doigts, pouce d'un côté, index et majeur de l'autre, les deux derniers repliés sans toucher
  // (x : vers nous, y : vers le haut, z : vers le moulinet, en mm)
  const mm = l => l.map(p => p.map(x => x / 1000)), KN = { R: .0148, dem: .0135, dz: -.013, tour: [.38, .7, .55], q0: 0, zs: [0, 0, 0], dos: [.88, -.2, -.4], pouce: mm([[62, 8, -50], [55, 6, -26], [42, 6, -6], [24, 6, 8]]), doigts: [
    [[18, 46, -40], [-16, 54, -20], [-34, 36, -2], [-22, 14, 6]], [[18, 32, -68], [-24, 40, -54], [-44, 20, -36], [-26, 0, -20]], [[22, 14, -92], [-10, 16, -90], [-26, -6, -82], [-8, -20, -74]]].map(mm) }, kRel = new THREE.Matrix4().makeBasis(new V3(0, 0, -1), new V3(0, 1, 0), new V3(-1, 0, 0));
  // talon : l'autre main, en miroir, derrière la première
  const BT = { ...PR, R: .018, zs: [.03, -.003, -.035], pouce: PR.pouce.map(([x, y, z]) => [x, y + .0015, z + .03]) }, btM = new THREE.Matrix4().makeScale(-1, 1, 1).setPosition(0, 0, -.2);
  const RH = hand({ tient: PR, lache: { ...PR, libre: [[.05, -.55, .8], [.25, -.5, .8], [.5, -.3, .8]] } }), LH = hand({ tourne: KN, talon: BT });
  S.KN = KN; RH.pose('tient'); LH.pose('tourne');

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
  function draw(cam, dt = 1 / 60) { const E = r => 1 - Math.exp(-dt * r);
    for (let i = 0; i <= NS; i++) { const p = S.pts[i], t = i / NS; d.copy(S.pts[Math.min(NS, i + 1)]).sub(S.pts[Math.max(0, i - 1)]).normalize(); n1.crossVectors(d, Math.abs(d.y) > .97 ? n2.set(1, 0, 0) : up).normalize(); n2.crossVectors(n1, d); const r = lerp(.0125, .0032, Math.pow(t, .8)) + (Math.abs(t - .2) < .03 ? .001 : 0); for (let j = 0; j <= NR; j++) { const q = j / NR * 6.28318, c = Math.cos(q), s = Math.sin(q), k = (i * (NR + 1) + j) * 3; Nn[k] = n1.x * c + n2.x * s; Nn[k + 1] = n1.y * c + n2.y * s; Nn[k + 2] = n1.z * c + n2.z * s; P[k] = p.x + Nn[k] * r; P[k + 1] = p.y + Nn[k + 1] * r; P[k + 2] = p.z + Nn[k + 2] * r; } } bg.attributes.position.needsUpdate = bg.attributes.normal.needsUpdate = true;
    // repère du manche
    F3.copy(S.dir); R3.set(1, 0, 0).applyQuaternion(cam.quaternion); U3.crossVectors(R3, F3); if (U3.lengthSq() < .02) U3.set(0, 1, 0); U3.normalize().applyAxisAngle(F3, CANT); a.crossVectors(U3, F3).normalize(); M.makeBasis(a, U3, F3); grip.quaternion.setFromRotationMatrix(M); grip.position.copy(S.base); const L = a.clone(); // L = gauche
    for (const m of rings) { const x = m.userData.t * NS, i = Math.min(NS - 1, x | 0); m.position.copy(S.pts[i]).lerp(S.pts[i + 1], x - i); d.copy(S.pts[i + 1]).sub(S.pts[i]).normalize(); m.quaternion.setFromUnitVectors(n1.set(0, 0, 1), d); n2.copy(U3).addScaledVector(d, -U3.dot(d)).normalize(); m.position.addScaledVector(n2, -(m.userData.r + .003)); }
    crank.rotation.x = S.crank; rotor.rotation.z = S.rotor; spool.rotation.z = S.spool || 0; S.bail = lerp(S.bail || 0, S.open ? 1 : 0, E(26)); bail.rotation.y = -.35 - S.bail * 2.1; const cs = lerp(.0285, .018, clamp((S.out || 0) / 60, 0, 1)); coil.scale.set(cs, cs, 1); hot.emissive.setRGB((S.heat || 0) * .9, (S.heat || 0) * .4, 0); grip.updateMatrixWorld(true);
    const GM = grip.matrixWorld; el.set(.2, -.62, -.12).applyQuaternion(cam.quaternion).add(cam.position); RH.at(M.multiplyMatrices(GM, rhM), el); const fi = S.finger || 0; if (fi !== fi0) { fi0 = fi; RH.pose(fi > .5 ? 'lache' : 'tient'); }
    butt += ((S.two ? 1 : 0) - butt) * E(13); if (butt < .004) butt = 0; if (butt > .996) butt = 1; if (butt !== bt0) { bt0 = butt; LH.pose(butt > .5 ? 'talon' : 'tourne'); }
    // la main suit la poignée en gardant son angle, avec un léger roulis du poignet
    const cr = S.crank; n1.set(reel.position.x + crank.position.x + KX, RY + Math.cos(cr) * CR, RZ + crank.position.z + Math.sin(cr) * CR); M2.copy(kRel); M2.premultiply(mR.makeRotationX(Math.sin(cr) * .2)); M2.elements[12] += n1.x; M2.elements[13] += n1.y; M2.elements[14] += n1.z;
    if (butt) { M2.decompose(d, qa, sc); btM.decompose(n2, qb, sc); const k = butt * butt * (3 - 2 * butt); d.lerp(n2, k); d.x += Math.sin(k * 3.1416) * .05; qa.slerp(qb, k); M2.compose(d, qa, sc.set(-1, 1, 1)); }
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
    mapTip(); const D = S.tip.distanceTo(to), sl = Math.max(0, L - D), mou = Math.min(D * .5, Math.sqrt(sl * Math.max(D, .2) * .22) / (1 + D * .09)), haut = Math.max(.03, (tipW.y - Math.max(0, to.y, W.cam.position.y - .25)) * .25), want = Math.min(mou, haut), onde = clamp((mou - haut) * .2, 0, .1); sv += ((want - sag) * 90 - sv * 11) * dt; sag = Math.max(0, sag + sv * dt); lm.color.set(col || '#fdfdf4');
    const px = 2 * Math.tan(W.cam.fov * Math.PI / 360) / W.h; let prev = null; for (let i = 0; i <= LN; i++) { const t = i / LN, u = t * t * (3 - 2 * t) * .3 + t * .7; a.copy(tipW).lerp(to, u); a.y -= sag * 4 * u * (1 - u); if (S.arc > .01) a.y += S.arc * Math.sin(u * 3.1416) * (1 - u * .4); if (onde && to.y > -.5) { const k = smooth(.45, .75, u) * smooth(1, .92, u) * onde * Math.sin(u * 13 + W.time.value * 1.3); a.x += k * Math.cos(W.cam.rotation.y); a.z -= k * Math.sin(W.cam.rotation.y); } if (a.y < .012 && to.y > -.05) a.y = .012; if (hum) { const k = Math.sin(u * 3.1416) * hum * .02 * Math.sin(performance.now() * .09 + u * 40); a.x += k; a.y += k; } if (i === LN) d.copy(a).sub(b); else { b.copy(tipW).lerp(to, Math.min(1, u + .03)); d.copy(b).sub(a); } n1.copy(a).sub(W.cam.position); const w = n1.length() * px * 1.05 * (S.gras || 1); n2.crossVectors(d, n1).normalize().multiplyScalar(w); lp.set([a.x + n2.x, a.y + n2.y, a.z + n2.z, a.x - n2.x, a.y - n2.y, a.z - n2.z], i * 6); } lg.attributes.position.needsUpdate = true;
    rotor.getWorldPosition(a); a.addScaledVector(S.dir, .04); rl.set([a.x, a.y, a.z], 0); rings.forEach((m, i) => rl.set([m.position.x, m.position.y, m.position.z], (i + 1) * 3)); rl.set([S.tip.x, S.tip.y, S.tip.z], 24); rl.set([S.tip.x, S.tip.y, S.tip.z], 27); rg.attributes.position.needsUpdate = true;
  }
  // ---------- leurre : une grosse grenouille de surface ----------
  const lure = new THREE.Group(), eyes = []; {
    const ad = (q, c, p, sc, w = 1.8) => { const o = new THREE.Mesh(q, W.lam({ color: c })); o.position.set(...p); if (sc) o.scale.set(...sc); o.castShadow = true; if (w) W.ink(o, w); lure.add(o); return o; }, sp = new THREE.SphereGeometry(1, 20, 14);
    ad(sp, '#8ee03a', [0, .01, 0], [.066, .05, .082]); ad(sp, '#fff6c9', [0, -.012, -.004], [.058, .038, .078], 0); ad(sp, '#ff6f91', [0, -.004, -.07], [.034, .009, .018], 0);
    for (const s of [1, -1]) { ad(sp, '#fff', [s * .036, .056, -.034], [.028, .03, .028]); eyes.push(ad(sp, '#16213f', [s * .039, .06, -.055], [.013, .016, .011], 0)); const l = ad(new THREE.CapsuleGeometry(.012, .07, 3, 8), '#6cc52a', [s * .062, -.01, .07]); l.rotation.set(1.25, 0, s * .5); const f = ad(sp, '#6cc52a', [s * .088, -.016, .115], [.028, .007, .034]); f.rotation.y = -s * .4; const b = ad(new THREE.CapsuleGeometry(.009, .03, 3, 6), '#6cc52a', [s * .062, -.02, -.035]); b.rotation.z = s * 1; } ad(new THREE.TorusGeometry(.011, .003, 6, 12), '#e9f0fa', [0, .012, -.088], null, 1.2);
    W.scene.add(lure); }
  const hub = v => { v.set(crank.position.x + KX * .6, 0, crank.position.z); return reel.localToWorld(v); };
  // la tenue : couleurs de la canne et du moulinet, et ce qui pend au bout du fil
  const cc = [C('#ff4f3d'), C('#ff7a3c')], habit = {};
  function habille(rod, mou) { const A = bg.attributes.color, k = rod.map(q => C(q)); for (let i = 0; i <= NS; i++) { const t = i / NS; if (t < .12 || Math.abs(t - .2) < .03 || Math.abs(t - .49) < .02 || Math.abs(t - .97) < .02) continue; const c = k[(t * 22 | 0) % 2 ? 0 : 1]; for (let j = 0; j <= NR; j++) A.setXYZ(i * (NR + 1) + j, c.r, c.g, c.b); } A.needsUpdate = true; teal.color.set(mou[0]); deep.color.set(mou[1]); }
  const tenue = k => { for (const h in habit) habit[h].visible = h === k; };
  return { gants, habille, tenue, S, LEN, hub, eyes, reel, rotor, spool, crank, step, draw, thread, lure, line, LH, RH, mapTip, tipW, grip, g };
});
export { creeGear, creeMains };
