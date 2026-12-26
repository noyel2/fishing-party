// Les gens : le joueur, les marchands et les pêcheurs du coin. Six morceaux articulés, tout le reste est peint dedans
const Perso = (() => {
  const { lam, ink } = W, { vcol, mergeC } = W.formes, M = new T3.Matrix4(), E = new T3.Euler(), mat = lam({ color: '#fff', vertexColors: true }), peau = lam({ color: '#fff', vertexColors: true }, { f: 'sN=0.;' });
  // petit atelier : on ajoute des pièces de couleur, on obtient une seule forme
  const Atelier = () => { const L = [], A = { L, g(g, c, p = [0, 0, 0], r, s) { if (!g.attributes.uv) g.setAttribute('uv', new T3.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); if (s) g.scale(...(Array.isArray(s) ? s : [s, s, s])); if (r) g.applyMatrix4(M.makeRotationFromEuler(E.set(...r))); g.translate(...p); const k = c.isColor ? c : C(c); L.push(vcol(g, typeof c === 'function' ? c : () => k)); return A; },
    b: (w, h, d, c, p, r) => A.g(new T3.BoxGeometry(w, h, d), c, p, r), c: (a, b, h, c, p, r, n = 10) => A.g(new T3.CylinderGeometry(a, b, h, n), c, p, r), s: (r, c, p, s, n = 12) => A.g(new T3.SphereGeometry(r, n, Math.round(n * .7)), c, p, 0, s), k: (r, h, c, p, q) => A.g(new T3.CapsuleGeometry(r, h, 3, 9), c, p, q),
    fin(w = 2.4, m = mat) { const o = new T3.Mesh(mergeC(L), m); o.castShadow = o.receiveShadow = true; if (w) ink(o, w); return o; } }; return A; };
  const HA = .5; // hauteur des hanches : jambes courtes, grosse tête, comme une figurine
  // o : peau, haut, bas, bottes, chapeau (couleur), coiffe (cap, paille, bonnet, marin, rien), poil (moustache, barbe, rien), cheveux, sac, gros
  function faire(o) {
    o = { peau: '#ffc48f', haut: '#ff5140', bas: '#3f5fb8', bottes: '#6b4226', chapeau: '#28b7a8', coiffe: 'cap', cheveux: '#5a3420', gros: 1, ...o }; const g = new T3.Group(), q = {}, H = HA, sombre = '#16213f', ombre = c => C(c).multiplyScalar(.72);
    const piv = (n, x, y, z, a, par = g) => { const k = new T3.Group(); k.position.set(x, y, z); k.add(a.fin(2.4, peau)); par.add(k); q[n] = k; return k; };
    const B = o.gros, t = Atelier().k(.21 * B, .26, o.haut, [0, .26, 0]).c(.215 * B, .2 * B, .16, o.bas, [0, .02, 0], 0, 14).c(.222 * B, .222 * B, .05, '#6b4226', [0, .1, 0], 0, 14).b(.07, .06, .03, '#ffc928', [0, .1, -.215 * B]);
    if (o.gilet) t.c(.232 * B, .225 * B, .3, o.gilet, [0, .28, 0], 0, 14).b(.1, .1, .04, ombre(o.gilet), [.1, .26, -.215 * B]).b(.1, .1, .04, ombre(o.gilet), [-.1, .26, -.215 * B]).b(.04, .34, .03, o.haut, [0, .3, -.225 * B]);
    if (o.tablier) t.b(.3, .42, .04, o.tablier, [0, .16, -.21 * B]); if (o.sac) t.g(new T3.SphereGeometry(.2, 12, 9), o.sac, [0, .3, .27], 0, [1, 1.15, .72]).b(.26, .13, .08, ombre(o.sac), [0, .22, .4]).k(.055, .3, '#fff1cf', [0, .54, .28], [0, 0, 1.57]).c(.012, .02, 1.25, '#ff7a3c', [.2, .62, .3], [.12, 0, -.12], 6).c(.022, .024, .28, '#c98f52', [.13, .1, .24], [.12, 0, -.12], 7);
    piv('tronc', 0, H, 0, t);
    const h = Atelier().s(.25, o.peau, [0, .22, 0], [1, 1.02, .95], 16).s(.058, C(o.peau).lerp(C('#ff7a6a'), .45), [0, .18, -.25], [1, .9, 1.1]).s(.055, o.peau, [.245, .2, 0], [.6, 1, .8], 8).s(.055, o.peau, [-.245, .2, 0], [.6, 1, .8], 8);
    for (const s of [1, -1]) h.s(.036, '#1c1410', [s * .088, .235, -.222], [.95, 1.55, .6], 10).s(.012, '#ffffff', [s * .088 + .01, .262, -.243], 0, 6).k(.011, .05, o.cheveux, [s * .092, .335, -.222], [0, 0, 1.57 - s * .2]).s(.03, C(o.peau).lerp(C('#ff6a5a'), .5), [s * .15, .165, -.19], [1, .7, .5], 8);
    if (o.poil === 'moustache') for (const s of [1, -1]) h.k(.034, .1, o.cheveux, [s * .066, .125, -.235], [0, s * -.35, 1.35 * s]); else if (o.poil === 'barbe') h.s(.2, o.cheveux, [0, .07, -.09], [1, .85, .85], 12).k(.03, .1, C(o.cheveux).multiplyScalar(.85), [0, .125, -.245], [0, 0, 1.57]); else h.k(.011, .07, '#9a3a3a', [0, .1, -.232], [0, 0, 1.57]);
    if (o.coiffe !== 'bonnet') h.g(new T3.SphereGeometry(.258, 14, 8, 0, 6.2832, 0, 1.5), o.cheveux, [0, .235, .025], [.35, 0, 0]); if (o.long) h.k(.09, .22, o.cheveux, [.17, .06, .12]).k(.09, .22, o.cheveux, [-.17, .06, .12]).k(.1, .2, o.cheveux, [0, .04, .18]);
    if (o.coiffe === 'cap') h.g(new T3.SphereGeometry(.268, 16, 8, 0, 6.2832, 0, 1.45), o.chapeau, [0, .29, 0]).g(new T3.CylinderGeometry(.2, .2, .026, 16), ombre(o.chapeau), [0, .335, -.21], [-.12, 0, 0], [1, 1, .95]).s(.026, '#fff1cf', [0, .56, 0], 0, 8).b(.13, .09, .02, '#fff1cf', [0, .42, -.232], [-.45, 0, 0]);
    if (o.coiffe === 'paille') h.c(.46, .48, .03, '#f2cf7a', [0, .35, 0], 0, 22).c(.2, .25, .2, '#f7dc92', [0, .44, 0], 0, 18).c(.254, .256, .06, o.chapeau, [0, .385, 0], 0, 18);
    if (o.coiffe === 'bonnet') h.g(new T3.SphereGeometry(.275, 16, 9, 0, 6.2832, 0, 1.6), o.chapeau, [0, .28, 0]).c(.285, .285, .09, '#fff1cf', [0, .3, 0], 0, 18).s(.075, '#fff1cf', [0, .59, 0], 0, 10);
    if (o.coiffe === 'marin') h.c(.27, .25, .1, '#fbfbff', [0, .42, 0], 0, 18).c(.31, .28, .07, '#fbfbff', [0, .5, 0], 0, 18).g(new T3.CylinderGeometry(.2, .2, .025, 16), sombre, [0, .375, -.2], [-.12, 0, 0]).s(.04, '#ffc928', [0, .43, -.262], 0, 8);
    if (o.lunettes) for (const s of [1, -1]) h.g(new T3.TorusGeometry(.075, .012, 5, 14), sombre, [s * .088, .27, -.245]);
    piv('tete', 0, .53, 0, h, q.tronc).scale.setScalar(1.62); q.tronc.scale.set(1.08, .9, 1.08);
    for (const s of [1, -1]) { const a = Atelier().k(.062, .16, o.haut, [0, -.1, 0]).k(.05, .14, o.peau, [0, -.3, 0]).s(.068, o.peau, [0, -.43, 0], 0, 10); if (o.articule) { const n = s > 0 ? 'd' : 'g', e = Atelier().k(.066, .1, o.haut, [0, -.08, 0]); piv('b' + n, s * .27 * B, .46, 0, e, q.tronc).rotation.z = s * .16; piv('c' + n, 0, -.18, 0, Atelier().k(.058, .06, o.haut, [0, -.03, 0]).c(.066, .066, .04, '#fff1cf', [0, -.1, 0], 0, 10).k(.05, .06, o.peau, [0, -.15, 0]).s(.082, o.peau, [0, -.25, 0], 0, 10), q['b' + n]); piv('j' + n, s * .12 * B, H, 0, Atelier().k(.092, .1, o.bas, [0, -.1, 0])).scale.set(1.12, 1, 1.12); piv('g' + n, 0, -.21, 0, Atelier().k(.082, .06, o.bas, [0, -.03, 0]).c(.098, .092, .1, o.bottes, [0, -.12, 0], 0, 12).c(.106, .106, .035, C(o.bottes).multiplyScalar(1.4), [0, -.075, 0], 0, 12).s(.11, o.bottes, [0, -.2, -.055], [.95, .72, 1.5], 12), q['j' + n]); continue; }
      piv(s > 0 ? 'bd' : 'bg', s * .27 * B, .46, 0, a, q.tronc).rotation.z = s * .16; const j = Atelier().k(.082, .3, o.bas, [0, -.22, 0]).k(.088, .1, o.bottes, [0, -.58, 0]).s(.1, o.bottes, [0, -.75, -.06], [.95, .62, 1.5], 10); piv(s > 0 ? 'jd' : 'jg', s * .12 * B, H, 0, j).scale.set(1.16, .62, 1.16); }
    g.userData = q; q.p = Math.random() * 6; return g;
  }
  // allure : 0 debout, 1 en pleine course ; pose : marche, peche, assis, coucou, barre
  function anime(g, dt, v, pose = 'marche') {
    const q = g.userData; q.p += dt * (v > .05 ? 5 + v * 7 : 1.8); const s = Math.sin(q.p), k = Math.min(1, v), e = Math.min(1, dt * 12), r = (o, a, b = 0) => { o.rotation.x += (a - o.rotation.x) * e; o.rotation.y += (b - o.rotation.y) * e; };
    q.tronc.position.y = HA + (k > .05 ? Math.abs(Math.cos(q.p)) * .07 * k : s * .008); q.tronc.rotation.z = Math.cos(q.p) * .06 * k; r(q.tronc, -.2 * k); r(q.tete, .12 * k + (k > .05 ? 0 : Math.sin(q.p * .37) * .05), k > .05 ? 0 : Math.sin(q.p * .23) * .3);
    if (pose === 'assis' || pose === 'barre') { q.tronc.position.y = HA; r(q.jd, 1.45); r(q.jg, 1.45); r(q.bd, pose === 'barre' ? 1.15 : .5); r(q.bg, pose === 'barre' ? 1.15 : .5); return; }
    r(q.jd, s * .95 * k); r(q.jg, -s * .95 * k); if (pose === 'peche') { r(q.bd, 1.15 + s * .05, .25); r(q.bg, 1.05 + s * .05, -.35); } else if (pose === 'coucou') { r(q.bd, 2.7 + Math.sin(q.p * 4) * .3); r(q.bg, 0); } else { r(q.bd, -s * 1.1 * k); r(q.bg, s * 1.1 * k); }
  }
  // le joueur : foulée avec genoux et coudes, corps qui rebondit, se penche dans les virages, s'écrase au départ et à l'arrêt.
  // v : vitesse de 0 à 1, tour : vitesse de rotation. Rend 1 ou -1 à l'instant où un pied touche le sol
  function court(g, dt, v, tour, pose) {
    const q = g.userData, k = Math.min(1, v), e = 1 - Math.exp(-dt * 16); if (q.k === undefined) q.k = q.sq = q.sv = q.pen = q.tan = q.oisif = 0; const avant = q.k; q.k += (k - q.k) * e; const K = q.k;
    if (k > .3 && !q.va) { q.va = 1; q.sv -= 2.6; } if (k < .12 && q.va) { q.va = 0; q.sv -= 3.4; } q.sv += (-q.sq * 260 - q.sv * 17) * dt; q.sq = Math.max(-.25, Math.min(.25, q.sq + q.sv * dt));
    q.pen += (Math.max(-1, Math.min(1, tour * .09)) * K - q.pen) * (1 - Math.exp(-dt * 10)); q.tan += (Math.max(-1, Math.min(1, (K - avant) / Math.max(dt, .001) * .22)) - q.tan) * (1 - Math.exp(-dt * 9));
    const p0 = q.p; q.p += dt * (K > .04 ? 7 + K * 10.5 : 2); const p = q.p, s = Math.sin(p), c = Math.cos(p), air = s * s, T = q.tronc, H = q.tete; q.oisif = K > .04 ? 0 : q.oisif + dt; const R = (o, x, y = 0, z = 0) => { const f = K > .04 ? 1 - Math.exp(-dt * 30) : 1 - Math.exp(-dt * 12); o.rotation.x += (x - o.rotation.x) * f; o.rotation.y += (y - o.rotation.y) * f; o.rotation.z += (z - o.rotation.z) * f; };
    if (pose === 'velo') { const w = v > .02 ? q.ped = (q.ped || 0) + dt * v * 9 : q.ped || 0, a = Math.sin(w), b = Math.cos(w); T.position.y = HA; q.jd.position.y = q.jg.position.y = HA; T.scale.set(1.08, .9 + Math.abs(b) * .02 * K, 1.08); R(T, -.32, 0, a * .05 * K); R(H, .26, 0, -a * .04 * K); R(q.jd, 1.05 + a * .42); R(q.jg, 1.05 - a * .42); R(q.gd, -1.25 + b * .38); R(q.gg, -1.25 - b * .38); R(q.bd, 1.12, 0, .12); R(q.bg, 1.12, 0, -.12); R(q.cd, .25); R(q.cg, .25); return 0; }
    if (pose !== 'marche') { T.position.y = HA; T.scale.set(1.08, .9, 1.08); R(T, 0); R(H, Math.sin(p * .4) * .04, Math.sin(p * .25) * .3); R(q.jd, 1.45); R(q.jg, 1.45); R(q.gd, -1.1); R(q.gg, -1.1); const b = pose === 'barre' ? 1.1 : .45; R(q.bd, b, 0, .16); R(q.bg, b, 0, -.16); R(q.cd, .35); R(q.cg, .35); return 0; }
    const b = q.sq + (air - .45) * .13 * K + (1 - K) * Math.sin(p) * .014; T.scale.set(1.08 * (1 - b * .55), .9 * (1 + b), 1.08 * (1 - b * .55)); const haut = air * .15 * K + Math.min(0, q.sq) * .5; T.position.y = HA + haut - .03 * K; q.jd.position.y = q.jg.position.y = HA + haut - .03 * K;
    const cur = q.oisif > 3 ? Math.sin(q.oisif * .8) : 0; R(T, -.24 * K - q.tan * .3, s * .26 * K, q.pen * .42 + c * .05 * K); R(H, .2 * K + q.tan * .16 + Math.sin(p * 2 + .7) * .06 * K + (1 - K) * Math.sin(p * .5) * .04, -s * .2 * K + q.pen * .5 + (1 - K) * cur * .55, -q.pen * .22 - c * .06 * K);
    // genou plié quand la jambe revient vers l'avant, tendue quand elle pousse
    R(q.jd, (.18 + s * 1.05) * K, 0, 0); R(q.jg, (.18 - s * 1.05) * K, 0, 0); R(q.gd, -(.18 + 1.45 * Math.max(0, Math.cos(p + .35))) * K); R(q.gg, -(.18 + 1.45 * Math.max(0, -Math.cos(p + .35))) * K);
    const tape = q.oisif > 5 && q.oisif % 9 < 2.4 ? Math.max(0, Math.sin(q.oisif * 11)) * .3 : 0; if (tape) q.jd.rotation.x = tape;
    R(q.bd, -s * 1.15 * K + .12 * K, 0, .16 + .2 * K + (1 - K) * Math.sin(p) * .03); R(q.bg, s * 1.15 * K + .12 * K, 0, -.16 - .2 * K - (1 - K) * Math.sin(p) * .03); R(q.cd, .12 + (1.15 - s * .35) * K); R(q.cg, .12 + (1.15 + s * .35) * K);
    if (K < .15) return 0; const n = Math.floor((p - 1.9) / Math.PI), n0 = Math.floor((p0 - 1.9) / Math.PI); return n > n0 ? (n % 2 ? -1 : 1) : 0;
  }
  return { faire, anime, court, Atelier, mat };
})();
