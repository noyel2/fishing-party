// Les poissons : des caractères de dessin animé
const SP = {
  perche: { n: 'Perche', w: [.15, 1.4], l: .36, h: .42, t: .62, f: 1.05, jump: .45, c: ['#5f9e1f', '#c9dc3a', '#fff3b8'], fin: '#ff5a2e', stripe: 1, brow: .5, say: 'Petite, mais vexée pour la vie' },
  truite: { n: 'Truite', w: [.3, 3.2], l: .46, h: .32, t: .62, f: 1.35, jump: .9, c: ['#3f9c8c', '#8fd9c0', '#fff1df'], fin: '#ff8fa0', dots: 1, pink: 1, lash: 1, say: 'Danseuse étoile, option évasion' },
  chevesne: { n: 'Chevesne', w: [.4, 3], l: .45, h: .36, t: .72, f: 1, jump: .3, c: ['#6d7fd0', '#aebcf0', '#fdf6e4'], fin: '#ffb12e', derp: 1, say: 'Aucune pensée. Zéro. Jamais.' },
  bass: { n: 'Black-bass', w: [.5, 4.6], l: .47, h: .43, t: .68, f: 1.25, jump: .75, c: ['#2f8f3f', '#9bd64a', '#f7f6c4'], fin: '#1f7a4a', band: 1, lip: 1, brow: .3, say: 'Une bouche avec un poisson autour' },
  brochet: { n: 'Brochet', w: [1.5, 14], l: .82, h: .215, t: .62, f: 1.4, jump: .45, c: ['#2f8a4c', '#8ac943', '#fbf3b0'], fin: '#ff9a2e', bars: 1, snout: 1, teeth: 1, brow: .75, say: 'Que des dents et de la rancune' },
  silure: { n: 'Silure', w: [9, 62], l: 1.2, h: .27, t: .92, f: 1.15, jump: .12, c: ['#4a4f8f', '#7d83c4', '#f0dcd2'], fin: '#6a3f8f', cat: 1, lip: 1, lid: .45, say: 'Tu l’as réveillé de sa sieste' },
};
const PICK = [['perche', 24], ['truite', 24], ['chevesne', 19], ['bass', 20], ['brochet', 12], ['silure', 4]];
const Fish = (() => {
  const texs = {};
  function skin(k) {
    if (texs[k]) return texs[k]; const s = SP[k];
    return texs[k] = W.paint(512, 256, (c, w, h) => {
      const band = (y, col, amp = 5) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 8) c.lineTo(x, y + Math.sin(x * .045) * amp); c.lineTo(w, h); c.lineTo(0, h); c.fill(); };
      c.fillStyle = s.c[0]; c.fillRect(0, 0, w, h); band(h * .38, s.c[1]); band(h * .68, s.c[2]);
      if (s.pink) { c.fillStyle = '#ff7d9c'; c.beginPath(); c.moveTo(110, h * .5); c.quadraticCurveTo(300, h * .4, 512, h * .5); c.quadraticCurveTo(300, h * .6, 110, h * .5); c.fill(); }
      if (s.stripe) for (let i = 0; i < 5; i++) { const x = 190 + i * 66; c.fillStyle = '#2f6a1c'; c.beginPath(); c.moveTo(x - 20, 0); c.lineTo(x + 20, 0); c.quadraticCurveTo(x + 10, h * .4, x, h * .66); c.quadraticCurveTo(x - 12, h * .4, x - 20, 0); c.fill(); }
      if (s.bars) for (let i = 0; i < 26; i++) { c.fillStyle = '#e9f07a'; c.beginPath(); c.ellipse(190 + (i % 9) * 37 + (i / 9 | 0) * 16, 44 + (i / 9 | 0) * 44, 11, 7, .2, 0, 7); c.fill(); }
      if (s.band) { c.fillStyle = '#1f6a34'; c.beginPath(); c.moveTo(170, h * .5); for (let x = 170; x <= w; x += 34) c.quadraticCurveTo(x + 17, h * .32, x + 34, h * .46); for (let x = w; x >= 170; x -= 34) c.quadraticCurveTo(x - 17, h * .66, x - 34, h * .53); c.fill(); }
      if (s.dots) for (let i = 0; i < 34; i++) { c.fillStyle = i % 4 ? '#1f5f63' : '#ff5a7a'; c.beginPath(); c.arc(175 + (i * 71 % 330), 14 + (i * 47 % 104), 5 + i % 3 * 2, 0, 7); c.fill(); }
      if (s.cat) for (let i = 0; i < 16; i++) { c.fillStyle = '#5b61a6'; c.beginPath(); c.ellipse(150 + (i * 89 % 350), 14 + (i * 31 % 80), 20, 11, i, 0, 7); c.fill(); }
      else { c.lineWidth = 4; c.lineCap = 'round'; c.strokeStyle = 'rgba(22,33,63,.24)'; for (const [x, y] of [[230, 128], [286, 108], [286, 150], [342, 128], [398, 112], [398, 146]]) { c.beginPath(); c.arc(x, y, 13, -1.2, 1.2); c.stroke(); } }
      c.strokeStyle = 'rgba(22,33,63,.75)'; c.lineWidth = 6; c.beginPath(); c.arc(112, h * .54, 44, -1, 1); c.stroke(); c.fillStyle = 'rgba(255,110,130,.55)'; c.beginPath(); c.ellipse(98, h * .6, 22, 14, 0, 0, 7); c.fill();
    });
  }
  const finTex = {}; const ft = c => finTex[c] || (finTex[c] = W.paint(64, 64, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(22,33,63,.28)'; g.lineWidth = 5; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16 - 8, h); g.stroke(); } }, 1));
  const ball = new THREE.SphereGeometry(1, 18, 14), half = new THREE.SphereGeometry(1, 18, 8, 0, 6.2832, 0, 1.6);
  // la bouche est à l'origine, le corps part vers -X, longueur 1
  function make(k) {
    const s = SP[k], g = new THREE.Group(), U = { uA: { value: .03 }, uP: { value: 0 }, uC: { value: 0 } }, h = s.h;
    const V = '{ float q=-position.x; float a=uA*q*q*1.5; transformed.z+=sin(uP-q*4.6)*a+uC*max(0.,q-.3)*(q-.3); }', bend = { u: U, vh: 'uniform float uA,uP,uC;', v: V };
    const mat = o => W.lam(o, bend), inkB = (o, w = 2.2) => W.ink(o, w, V, bend);
    const prof = q => { let y = s.cat ? (q < .22 ? .62 + .38 * Math.sin(q / .22 * 1.571) : .14 + .86 * Math.pow(Math.cos((q - .22) / .78 * 1.571), 1.1)) : s.snout ? (q < .3 ? .5 + .5 * smooth(0, .3, q) : .2 + .8 * Math.pow(Math.cos((q - .3) / .7 * 1.571), .85)) : q < .32 ? .56 + .44 * Math.sin(q / .32 * 1.571) : .2 + .8 * Math.pow(Math.cos((q - .32) / .68 * 1.571), .95); return y * h * .5; };
    const NX = 28, NA = 22, P = [], Uv = [], I = []; for (let i = 0; i <= NX + 2; i++) { const cap = i < 3 ? Math.sin(i / 3 * 1.571) : 1, q = i < 3 ? .035 * (1 - Math.cos(i / 3 * 1.571)) : .035 + (i - 2) / NX * .84, H = prof(q) * cap; for (let j = 0; j <= NA; j++) { const a = j / NA * 6.28318, sy = Math.cos(a), sz = Math.sin(a), T = H * s.t * (q > .55 ? lerp(1, .45, (q - .55) / .33) : 1); P.push(-q, sy * H * (sy < 0 ? 1.12 : 1), sz * T); Uv.push(q / .88, 1 - (a > Math.PI ? 6.28318 - a : a) / Math.PI); if (i < NX + 2 && j < NA) { const n = i * (NA + 1) + j; I.push(n, n + NA + 1, n + 1, n + 1, n + NA + 1, n + NA + 2); } } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(Uv, 2)); G.setIndex(I); G.computeVertexNormals(); const body = new THREE.Mesh(G, mat({ map: skin(k) })); inkB(body, 2.5); g.add(body);
    // nageoires dodues
    const fin = (pts, z = 0, rx = 0, dy = 0) => { const v = pts.map(p => new THREE.Vector2(...p)), sh = new THREE.Shape(); sh.moveTo(v[0].x, v[0].y); for (let i = 1; i < v.length - 1; i++) { const m = i < v.length - 2 ? v[i].clone().add(v[i + 1]).multiplyScalar(.5) : v[i + 1]; sh.quadraticCurveTo(v[i].x, v[i].y, m.x, m.y); } const f = new THREE.ExtrudeGeometry(sh, { depth: .016, bevelEnabled: false, curveSegments: 6 }); f.translate(0, 0, -.008); const uv = f.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 5, uv.getY(i) * 5); if (rx) f.rotateX(rx); f.translate(0, dy, z); const m = new THREE.Mesh(f, mat({ map: ft(s.fin) })); inkB(m, 2.2); g.add(m); return m; };
    const T = s.cat ? .15 : Math.max(.19, h * .62), pr = prof; if (s.cat) { fin([[-.8, .03], [-.92, .15], [-1.08, .1], [-1.08, -.1], [-.92, -.15], [-.8, -.03]]); fin([[-.42, -pr(.42) * .5], [-.5, -.2], [-.8, -.15], [-.86, 0]]); fin([[-.32, pr(.32) * .5], [-.34, .25], [-.46, .24], [-.42, pr(.42) * .5]]); }
    else { fin([[-.8, .02], [-.9, T * .9], [-1.12, T * 1.2], [-1.04, .02], [-.93, 0], [-.93, 0]]); fin([[-.93, 0], [-.93, 0], [-1.04, -.02], [-1.12, -T * 1.2], [-.9, -T * .9], [-.8, -.02]]); const a = s.snout ? .6 : .3; fin([[-a, pr(a) * .5], [-a - .06, h * (s.snout ? 1.15 : .95)], [-a - .24, h * .95], [-a - .3, pr(a + .28) * .4]]); fin([[-.58, -pr(.58) * .5], [-.63, -h * .8], [-.78, -h * .62], [-.78, -pr(.78) * .4]]); }
    for (const z of [1, -1]) fin([[-.32, 0], [-.4, -h * .55], [-.58, -h * .5], [-.45, .02]], pr(.32) * s.t * .8 * z, -z * .75, -h * .12);
    // tête : bouche, yeux, sourcils
    const still = o => W.lam(o, { u: { uP: { value: 0 } } }), part = (q, c, p, sc, w = 2, par = g) => { const o = new THREE.Mesh(q, still({ color: c })); o.position.set(...p); o.scale.set(...sc); if (w) W.ink(o, w); par.add(o); return o; };
    const H0 = pr(.03), mw = H0 * s.t; part(ball, '#8e1f3f', [-.03, -H0 * .3, 0], [.045, H0 * .62, mw * .8], 0); part(ball, '#ff7d9c', [-.035, -H0 * .55, 0], [.046, H0 * .26, mw * .5], 0);
    const jaw = new THREE.Group(); jaw.position.set(-.13, -H0 * .5, 0); g.add(jaw); part(ball, s.lip ? '#ffb3a0' : s.c[2], [.066, -H0 * .24, 0], [.085, H0 * .3, mw * .95], 2.2, jaw); const up = part(ball, s.lip ? '#ffb3a0' : s.c[1], [-.03, H0 * .08, 0], [.05, H0 * .17, mw * .98], s.lip ? 2 : 0); if (s.teeth) for (let i = 0; i < 7; i++) { const c = new THREE.ConeGeometry(.0085, .03, 5), a = (i - 3) * .42, x = -.035 + Math.cos(a) * .05, z = Math.sin(a) * mw * .92; const t = part(c, '#fff', [x, -H0 * .06, z], [1, -1, 1], 1.4); if (i % 2) part(c, '#fff', [x + .125, -H0 * .02, z], [1, 1, 1], 1.4, jaw); }
    const eyes = [], er = clamp(h * .2, .05, .076) * (s.cat ? .8 : 1), ex = s.snout ? .2 : s.cat ? .13 : .165;
    for (const z of [1, -1]) { const e = new THREE.Group(), r = s.derp && z < 0 ? er * 1.22 : er; e.position.set(-ex, pr(ex) * .62, pr(ex) * s.t * .66 * z); g.add(e); part(ball, '#fff', [0, 0, 0], [r, r, r], 2.2, e); const p = part(ball, '#16213f', [0, 0, 0], [r * .5, r * .5, r * .5], 0, e); part(ball, '#fff', [.25, .5, .7], [.32, .32, .32], 0, p); const lid = part(half, s.c[0], [0, 0, 0], [r * 1.09, r * 1.09, r * 1.09], 1.6, e); if (s.brow) { const b = part(new THREE.TorusGeometry(r * 1.06, r * .17, 6, 12, 1.5), '#16213f', [0, 0, z * r * .42], [1, 1, 1], 0, e); b.rotation.z = .82 + s.brow * .55; } if (s.lash) for (let i = 0; i < 3; i++) { const b = part(new THREE.CapsuleGeometry(.004, r * .6, 2, 5), '#16213f', [-r * (.75 - i * .1), r * (.75 + i * .16), z * r * .5], [1, 1, 1], 0, e); b.rotation.z = .9 - i * .25; } eyes.push({ p, lid, z, r }); }
    if (s.cat) for (const [y, L, a, z] of [[.1, .36, .2, 1], [.1, .36, .2, -1], [-.45, .16, -.5, 1], [-.45, .16, -.5, -1]]) { const c = new THREE.CatmullRomCurve3([new V3(-.03, y * H0, z * mw * .8), new V3(-.04 - L * .2, y * H0 + a * .1, z * (mw + L * .3)), new V3(-.04 - L * .7, y * H0 + a * .1, z * (mw + L * .45)), new V3(-.02 - L, y * H0 + a * .3, z * (mw + L * .42))]); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 14, .008, 6), mat({ color: '#6a3f8f' })); inkB(m, 1.6); g.add(m); }
    g.traverse(o => { o.frustumCulled = false; }); Object.assign(g.userData, { u: U, k, jaw, eyes, lid: s.lid || 0, open: 0, blink: 1 + Math.random() * 3, look: new V3(.4, 0, .9), wide: 0 }); return g;
  }
  // expression : m.userData.open (bouche), wide (yeux ronds), look (regard, dans le repère du poisson)
  function face(m, dt, o) { const d = m.userData; d.open += ((o.open || 0) - d.open) * Math.min(1, dt * 18); d.wide += ((o.wide || 0) - d.wide) * Math.min(1, dt * 12); d.jaw.rotation.z = -d.open * .75; d.blink -= dt; if (d.blink < 0) d.blink = 1.4 + Math.random() * 2.6; const bl = d.blink < .13 && d.wide < .5 ? 1 : 0; if (o.look) d.look.lerp(o.look, Math.min(1, dt * 9)); for (const e of d.eyes) { const x = clamp(d.look.x, -.7, .8), y = clamp(d.look.y, -.6, .7), z = e.z * Math.max(.55, Math.sqrt(Math.max(.1, 1 - x * x - y * y))); const c = lerp(.55, .34, d.wide) * e.r * (SP[d.k].derp && e.z < 0 ? .75 : 1), L = Math.hypot(x, y, z), r = (e.r * 1.14 - c) / L; e.p.position.set(x * r, y * r, z * r); e.p.scale.setScalar(c); e.lid.rotation.x = e.z * (o.dizzy ? 0 : lerp(-1.3 + d.lid * 1.2 + (o.shut || 0), -1.75, d.wide) + bl * 1.5); if (o.dizzy) e.p.position.set(Math.cos(d.u.uP.value * .4) * r, Math.sin(d.u.uP.value * .4) * r, z * r); } }
  function roll(luck = 0, only = '', size = -1) {
    let t = PICK.reduce((a, b) => a + b[1], 0), r = Math.random() * t, k; for (const p of PICK) if ((r -= p[1]) <= 0) { k = p[0]; break; }
    if (SP[only]) k = only; const s = SP[k], q = size < 0 ? Math.pow(Math.random(), 2.3 - luck) : [.06, .45, .82, 1.12][size] + Math.random() * .1, kg = s.w[0] * Math.pow(s.w[1] / s.w[0], q); return { k, kg, len: s.l * Math.pow(kg / (s.w[0] * Math.pow(s.w[1] / s.w[0], .42)), 1 / 3), q };
  }
  return { make, roll, face };
})();
