// Les poissons : modèles, nage et caractère
const SP = {
  perche: { n: 'Perche', w: [.15, 1.4], l: .33, h: .3, t: .52, f: 1.05, jump: .35, c: ['#4c5f26', '#a8a03c', '#f1ecd2'], fin: '#e2592a', stripe: 1, say: 'Petite teigne à rayures' },
  truite: { n: 'Truite', w: [.3, 3.2], l: .43, h: .225, t: .5, f: 1.35, jump: .85, c: ['#4c5a35', '#b9a45a', '#f3e6c8'], fin: '#b57a3a', dots: 1, pink: 1, say: 'Elle saute comme une furie' },
  chevesne: { n: 'Chevesne', w: [.4, 3], l: .42, h: .23, t: .56, f: 1, jump: .2, c: ['#56614c', '#b8b79a', '#f4f0e2'], fin: '#c86a48', big: 1, say: 'Il gobe tout ce qui flotte' },
  bass: { n: 'Black-bass', w: [.5, 4.6], l: .44, h: .31, t: .6, f: 1.25, jump: .7, c: ['#33481f', '#8f9a4d', '#efeccf'], fin: '#5a6733', band: 1, say: 'La grande gueule du lac' },
  brochet: { n: 'Brochet', w: [1.5, 14], l: .78, h: .165, t: .5, f: 1.4, jump: .4, c: ['#3c4f22', '#8c9443', '#f0eacb'], fin: '#a4552c', bars: 1, snout: 1, say: 'Que des dents et de la rancune' },
  silure: { n: 'Silure', w: [9, 62], l: 1.15, h: .19, t: .78, f: 1.15, jump: 0, c: ['#23261f', '#565746', '#cfc7ae'], fin: '#33352b', cat: 1, say: 'Le sous-marin du coin' },
};
const PICK = [['perche', 24], ['truite', 24], ['chevesne', 17], ['bass', 20], ['brochet', 12], ['silure', 3]];
const Fish = (() => {
  const texs = {};
  function skin(k) {
    if (texs[k]) return texs[k]; const s = SP[k];
    return texs[k] = W.paint(512, 256, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, s.c[0]); g.addColorStop(.3, s.c[0]); g.addColorStop(.55, s.c[1]); g.addColorStop(.8, s.c[2]); g.addColorStop(1, s.c[2]); c.fillStyle = g; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${Math.random() < .5 ? '255,250,210' : '20,28,10'},${Math.random() * .1})`; const y = Math.random() * h * .8; c.beginPath(); c.ellipse(Math.random() * w, y, 5 + Math.random() * 12, 2 + Math.random() * 5, 0, 0, 7); c.fill(); }
      if (s.pink) { const q = c.createLinearGradient(0, h * .4, 0, h * .66); q.addColorStop(0, 'rgba(232,96,110,0)'); q.addColorStop(.5, 'rgba(236,92,104,.62)'); q.addColorStop(1, 'rgba(232,96,110,0)'); c.fillStyle = q; c.fillRect(0, h * .4, w, h * .26); }
      if (s.stripe) for (let i = 0; i < 7; i++) { const x = 130 + i * 48; c.fillStyle = 'rgba(28,38,14,.72)'; c.beginPath(); c.moveTo(x - 11, 0); c.lineTo(x + 13, 0); c.quadraticCurveTo(x + 9, h * .4, x + 2, h * .7); c.quadraticCurveTo(x - 9, h * .4, x - 11, 0); c.fill(); }
      if (s.bars) for (let i = 0; i < 90; i++) { c.fillStyle = 'rgba(234,228,150,.6)'; c.beginPath(); c.ellipse(120 + Math.random() * 380, 40 + Math.random() * 130, 7 + Math.random() * 9, 3.4, .2, 0, 7); c.fill(); }
      if (s.band) { c.fillStyle = 'rgba(22,32,12,.75)'; c.beginPath(); c.moveTo(60, h * .47); for (let x = 60; x <= w; x += 14) c.lineTo(x, h * .46 + Math.sin(x * .35) * 7 + Math.random() * 6 - 8); for (let x = w; x >= 60; x -= 14) c.lineTo(x, h * .54 + Math.sin(x * .3) * 7 + Math.random() * 6); c.fill(); }
      if (s.dots) for (let i = 0; i < 130; i++) { const y = Math.random() * h * .62; c.fillStyle = 'rgba(24,22,14,.78)'; c.beginPath(); c.arc(80 + Math.random() * 430, y, 2 + Math.random() * 3.2, 0, 7); c.fill(); }
      if (s.cat) for (let i = 0; i < 130; i++) { c.fillStyle = `rgba(${Math.random() < .5 ? '120,116,84' : '12,14,10'},.35)`; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h * .75, 9 + Math.random() * 22, 5 + Math.random() * 10, Math.random(), 0, 7); c.fill(); }
      else { c.lineWidth = 1; for (let y = 18; y < h * .84; y += 9) for (let x = 104 + (y / 9 % 2) * 5; x < w; x += 10) { c.strokeStyle = 'rgba(18,24,8,.2)'; c.beginPath(); c.arc(x, y, 5.4, -1.35, 1.35); c.stroke(); c.strokeStyle = 'rgba(255,255,235,.13)'; c.beginPath(); c.arc(x - 1.5, y, 5, -1.1, 1.1); c.stroke(); } }
      c.strokeStyle = 'rgba(15,20,8,.5)'; c.lineWidth = 3; c.beginPath(); c.arc(66, h * .5, 50, -1.15, 1.15); c.stroke(); c.strokeStyle = 'rgba(15,20,8,.28)'; c.beginPath(); c.arc(52, h * .5, 46, -1, 1); c.stroke();
    });
  }
  const finTex = {}; const ft = c => finTex[c] || (finTex[c] = W.paint(64, 64, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 11; i++) { g.strokeStyle = i % 2 ? 'rgba(20,10,0,.35)' : 'rgba(255,235,200,.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(i * 6.2, 0); g.lineTo(i * 6.2 - 6, h); g.stroke(); } }, 1));
  const eyeG = new THREE.SphereGeometry(1, 14, 10);
  // la bouche est à l'origine, le corps part vers -X, longueur 1
  function make(k) {
    const s = SP[k], g = new THREE.Group(), U = { uA: { value: .03 }, uP: { value: 0 }, uC: { value: 0 } };
    const bend = { u: U, vh: 'uniform float uA,uP,uC;', v: '{ float q=-position.x; float a=uA*(.12+q*q*1.25); transformed.z+=sin(uP-q*5.2)*a+uC*(q-.3)*(q-.3); }' };
    const mat = (o) => W.air(new THREE.MeshPhongMaterial({ shininess: 46, specular: '#8d8d80', ...o }), bend);
    const NX = 30, NA = 18, P = [], Uv = [], I = [], hh = q => { let y = Math.pow(Math.sin(Math.PI * Math.pow(clamp(q * 1.05 + .012, 0, 1), s.snout ? .84 : s.cat ? .5 : .62)), s.snout ? .72 : .78); if (s.snout) y *= q < .22 ? .42 + q * 2.6 : 1; if (s.cat) y = q < .2 ? .5 + .5 * Math.sin(q / .2 * 1.571) : .16 + .84 * Math.pow(Math.cos((q - .2) / .8 * 1.571), 1.15); return Math.max(y, q > .8 ? .2 : .05) * s.h * .5; };
    for (let i = 0; i <= NX; i++) for (let j = 0; j <= NA; j++) { const q = i / NX * .87, a = j / NA * 6.28318, H = hh(q) * (i ? 1 : .5), T = H * s.t * (q > .6 ? lerp(1, .55, (q - .6) / .27) : 1), sy = Math.cos(a), sz = Math.sin(a), flat = s.cat ? lerp(.7, 1, smooth(.05, .4, q)) : 1; P.push(-q, sy * H * flat * (sy < 0 ? 1.08 : 1), Math.sign(sz) * Math.pow(Math.abs(sz), .85) * T); Uv.push(q / .87, 1 - Math.abs(a > Math.PI ? 6.28318 - a : a) / Math.PI); if (i < NX && j < NA) { const n = i * (NA + 1) + j; I.push(n, n + 1, n + NA + 1, n + 1, n + NA + 2, n + NA + 1); } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(Uv, 2)); G.setIndex(I); G.computeVertexNormals();
    const body = new THREE.Mesh(G, mat({ map: skin(k) })); g.add(body);
    const fin = (pts, z = 0, rx = 0) => { const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); const f = new THREE.ShapeGeometry(sh), uv = f.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6, uv.getY(i) * 6); if (rx) f.rotateX(rx); f.translate(0, 0, z); const m = new THREE.Mesh(f, mat({ map: ft(s.fin), side: THREE.DoubleSide, transparent: true, opacity: .94 })); g.add(m); return m; };
    const h = s.h; const T = s.cat ? .1 : h * .62; fin(s.cat ? [[-.8, .03], [-.9, .07], [-1, .05], [-1.02, 0], [-1, -.05], [-.9, -.07], [-.8, -.03]] : [[-.82, h * .1], [-.9, T * .55], [-1.02, T], [-.955, 0], [-1.02, -T], [-.9, -T * .55], [-.82, -h * .1]]);
    if (s.cat) { fin([[-.42, -hh(.42) * .6], [-.5, -.13], [-.8, -.085], [-.86, -.01]]); fin([[-.3, hh(.3) * .6], [-.33, .15], [-.37, hh(.37) * .6]]); }
    else if (s.snout) { fin([[-.68, hh(.68) * .6], [-.72, h * .65], [-.8, h * .5], [-.84, hh(.84) * .5]]); fin([[-.68, -hh(.68) * .6], [-.73, -h * .65], [-.8, -h * .5], [-.84, -hh(.84) * .5]]); }
    else { const big = s.stripe || s.band; fin(big ? [[-.28, hh(.28) * .6], [-.32, h * .84], [-.4, h * .87], [-.52, h * .56], [-.56, hh(.56) * .6]] : [[-.4, hh(.4) * .6], [-.44, h * .86], [-.55, h * .55], [-.57, hh(.57) * .6]]); fin([[-.58, hh(.58) * .6], [-.62, h * (big ? .74 : .5)], [-.72, h * .42], [-.74, hh(.74) * .5]]); fin([[-.6, -hh(.6) * .6], [-.65, -h * .74], [-.73, -h * .4], [-.74, -hh(.74) * .5]]); }
    for (const z of [1, -1]) { const f = fin([[-.25, 0], [-.33, -h * .42], [-.42, -h * .4], [-.36, -h * .05]], hh(.25) * s.t * .92 * z, -z * .5); f.position.y = -h * .1; const b = fin([[-.44, 0], [-.5, -h * .4], [-.56, -h * .3], [-.52, 0]], hh(.45) * s.t * .4 * z, -z * .3); b.position.y = -hh(.45) * .82;
      const ex = s.snout ? .13 : s.cat ? .07 : .085, r = s.cat ? .013 : s.big ? .024 : s.snout ? .018 : .027, ey = hh(ex) * .34, ez = hh(ex) * s.t * .86 * z; const e = new THREE.Mesh(eyeG, mat({ color: s.cat ? '#d8cf9c' : '#f3d35e', shininess: 120 })), p = new THREE.Mesh(eyeG, mat({ color: '#0b0b0a', shininess: 160, specular: '#fff' })); e.scale.setScalar(r); p.scale.set(r * .62, r * .62, r * .4); e.position.set(-ex, ey, ez); p.position.set(-ex + r * .12, ey, ez + z * r * .78); e.material.customProgramCacheKey = p.material.customProgramCacheKey = () => 'eye'; e.material.onBeforeCompile = p.material.onBeforeCompile = () => { }; g.add(e, p);
      if (s.cat) for (const [y, L, a] of [[.012, .24, .3], [-.03, .11, -.5], [-.035, .08, -.9]]) { const c = new THREE.CatmullRomCurve3([new V3(-.02, y, z * .05), new V3(-.03 - L * .3, y + a * .03, z * (.07 + L * .32)), new V3(-.02 - L * .95, y + a * .05 - .02, z * (.075 + L * .36))]); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 10, .0024, 5), mat({ color: '#4a4a3b' }))); } }
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: '#4d1c1c' })); m.scale.set(.014, hh(.03) * .55, hh(.03) * s.t * .8); m.position.set(-.004, -hh(.02) * .1, 0); g.add(m); g.userData.mouth = m;
    g.userData.u = U; g.userData.k = k; return g;
  }
  function roll(luck = 0) {
    let t = PICK.reduce((a, b) => a + b[1], 0), r = Math.random() * t, k; for (const p of PICK) if ((r -= p[1]) <= 0) { k = p[0]; break; }
    const s = SP[k], q = Math.pow(Math.random(), 2.3 - luck), kg = s.w[0] * Math.pow(s.w[1] / s.w[0], q); return { k, kg, len: s.l * Math.pow(kg / (s.w[0] * Math.pow(s.w[1] / s.w[0], .42)), 1 / 3), q };
  }
  return { make, roll };
})();
