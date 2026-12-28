// Les bons coins : des ronds d'eau où ça grouille. Lancer dedans fait mordre vite, et mieux quand c'est doré
const Coins = (() => {
  const g = new THREE.Group(), L = [], ring = new THREE.RingGeometry(.85, 1, 48), disc = new THREE.CircleGeometry(1, 24); W.scene.add(g);
  const sh = new THREE.Shape(); sh.moveTo(.5, 0); sh.quadraticCurveTo(.2, .24, -.3, .05); sh.lineTo(-.55, .2); sh.lineTo(-.47, 0); sh.lineTo(-.55, -.2); sh.lineTo(-.3, -.05); sh.quadraticCurveTo(.2, -.24, .5, 0); const fish = new THREE.ShapeGeometry(sh, 8);
  const mat = (color, opacity) => new THREE.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true });
  const plat = (q, m, p) => { const o = new THREE.Mesh(q, m); o.rotation.x = -Math.PI / 2; o.renderOrder = 6; p.add(o); return o; };
  // ombre du leurre en vol : on voit où il va tomber
  const ombre = plat(disc, mat('#0d2a4a', .5), g); ombre.position.y = .03; ombre.visible = false;
  function mk() { const o = new THREE.Group(), s = { o, r: 1, t: 0, life: 0, k: 0, or: 0, off: 0, x: 0, z: 0 }; g.add(o); s.rings = [0, 1, 2].map(() => plat(ring, mat('#fff', 0), o)); s.fs = [0, 1, 2].map(i => { const p = new THREE.Group(); o.add(p); const m = plat(fish, mat('#0d2a4a', .5), p); m.position.set(.5 + i * .12, .02, 0); m.rotation.z = Math.PI / 2; m.scale.setScalar(.62 - i * .1); p.rotation.y = i * 2.2; return p; });
    // petits poissons qui sautent : le coin se repère de loin
    s.sauts = [0, 1].map(i => { const p = new THREE.Group(), ink = new THREE.Mesh(fish, W.encre(mat('#16213f', 1))), c = new THREE.Mesh(fish, mat('#ffae2e', 1)), oe = new THREE.Mesh(disc, mat('#16213f', 1)); ink.scale.set(1.24, 1.5, 1); ink.position.x = .01; c.position.z = .01; oe.position.set(.26, .035, .02); oe.scale.setScalar(.035); p.add(ink, c, oe); [ink, c, oe].forEach((m, j) => m.renderOrder = 7 + j); p.visible = false; g.add(p); return { p, c, t: -rnd(.5, 2) - i, a: 0, d: 1 }; }); L.push(s); place(s, 0, i0++ === 0 ? .2 : .75); return s; }
  let i0 = 0;
  // toujours dans l'eau, et toujours sur une ligne qu'on peut lancer
  let H0 = 0, RM = 50, LM = 5; const spot = (h, r, l) => { H0 = h; RM = r; LM = Math.min(5, l * .6); g.visible = true; L.forEach((s, i) => { for (const j of s.sauts) { j.t = -rnd(.5, 2); j.p.visible = false; } place(s, h, i ? .75 : .2); }); };
  function place(s, yaw, w = .8) {
    let ok_ = 0;
    for (let i = 0; i < 60; i++) { const an = H0 + clamp(yaw - H0 + rnd(-w, w), -.85, .85), R = rnd(Math.min(9, RM * .5), Math.min(50, RM)), dx = -Math.sin(an), dz = -Math.cos(an); let ok = 1; for (let q = 8; q < R + 2; q += 2) if (lake(EYE.x + dx * q, EYE.z + dz * q) < LM) { ok = 0; break; } if (!ok || L.some(o => o !== s && o.k >= 0 && Math.hypot(o.x - EYE.x - dx * R, o.z - EYE.z - dz * R) < Math.min(12, RM * .4))) continue; Object.assign(s, { x: EYE.x + dx * R, z: EYE.z + dz * R, r: 1.3 + R * .075, an, R }); ok_ = 1; break; }
    if (!ok_) { s.k = 0; s.off = 1; s.o.visible = false; for (const j of s.sauts) j.p.visible = false; return; }
    s.or = Math.random() < .22 ? 1 : 0; s.t = 0; s.off = 0; s.life = rnd(45, 80); s.o.position.set(s.x, 0, s.z); s.o.scale.setScalar(.001); s.k = 0; for (const m of s.rings) m.material.color.set(s.or ? '#ffd62e' : '#ffffff'); for (const j of s.sauts) j.c.material.color.set(s.or ? '#ffd62e' : ['#ff8a4a', '#7fd6ff', '#ff9ac0', '#a8e05f'][Math.random() * 4 | 0]);
  }
  mk(); mk();
  function step(dt, libre, yaw, vus) {
    for (const s of L) {
      s.t += dt; if (libre && s.t > s.life) s.off = 1; s.k = clamp(s.k + dt * (s.off ? -2.2 : 1.4), 0, 1); if (s.off && !s.k) { if (libre && !((s.pa = (s.pa || 0) - dt) > 0)) { place(s, yaw); s.pa = s.off ? .25 : 0; } else { s.o.visible = false; for (const j of s.sauts) j.p.visible = false; continue; } } s.o.visible = true;
      s.o.scale.setScalar(Math.max(.001, s.r * (1 - Math.pow(1 - s.k, 3)))); s.rings.forEach((m, i) => { const q = (s.t * .28 + i / 3) % 1; m.scale.setScalar(.3 + q * .7); m.position.y = .03; m.material.opacity = Math.sin(q * 3.1416) * .85; });
      s.fs.forEach((p, i) => { p.rotation.y += dt * (.9 + i * .25) * (i % 2 ? 1 : 1.2); });
      for (const j of s.sauts) {
        const z = 1 + s.R * .07, T = .85; if (j.t < 0) { j.t += dt; j.p.visible = false; if (j.t >= 0 && vus && !s.off && s.k > .9) { j.t = .0001; j.d = Math.random() < .5 ? 1 : -1; j.a = rnd(-.5, .5); W.spray(s.x + j.a * s.r - j.d * .4 * z, .03, s.z, 5, 1.6 * Math.sqrt(z), .7, .035 * z); } else if (j.t >= 0) j.t = -.5; continue; }
        j.t += dt; const q = j.t / T; if (q >= 1) { j.t = -rnd(.5, 2.2); j.p.visible = false; W.spray(s.x + j.a * s.r + j.d * .4 * z, .03, s.z, 6, 1.7 * Math.sqrt(z), .8, .035 * z); continue; }
        j.p.visible = true; j.p.position.set(s.x + j.a * s.r + j.d * (q - .5) * .8 * z, Math.sin(q * 3.1416) * .75 * z - .08 * z, s.z); j.p.quaternion.copy(W.cam.quaternion); j.p.rotateZ(j.d * (.5 - q) * 2.2); j.p.scale.set(j.d * .5 * z, .5 * z, .5 * z);
      }
      if (!s.off && Math.random() < dt * (s.or ? 5 : 3)) { const a = Math.random() * 6.28, r = Math.random() * s.r * .7, z = 1 + s.R * .07; if (s.or && Math.random() < .5) W.stars({ x: s.x + Math.cos(a) * r, y: .1, z: s.z + Math.sin(a) * r }, 1, .07 * z); else W.spray(s.x + Math.cos(a) * r, .03, s.z + Math.sin(a) * r, 3, 1.6 * Math.sqrt(z), .4, .03 * z); }
    }
  }
  const dans = p => L.find(s => !s.off && s.k > .3 && Math.hypot(p.x - s.x, p.z - s.z) < s.r * 1.12);
  // petit coup de pouce : un lancer presque dans l'axe d'un coin s'aligne dessus
  const vise = an => { for (const s of L) if (!s.off && Math.abs(an - s.an) < Math.min(.09, s.r / s.R * .9)) return lerp(an, s.an, .7); return an; };
  const vol = p => { ombre.visible = !!p; if (p) { ombre.position.x = p.x; ombre.position.z = p.z; const z = 1 + Math.hypot(p.x - EYE.x, p.z - EYE.z) * .07; ombre.scale.setScalar(.14 * z * (1 + p.y * .03)); } };
  // une bagarre qui traverse un coin fait fuir tout le monde
  const peur = a => { if (a) for (const s of L) if (!s.off && s.k > .5 && Math.hypot(a.x - s.x, a.z - s.z) < s.r * .8 + a.r) { s.off = 1; for (const j of s.sauts) if (j.t < 0) j.t = .0001; W.spray(s.x, .05, s.z, 14, 2.6, 1.8, .06 * (1 + s.R * .04)); } };
  return { g, L, spot, peur, step, dans, vise, vol, vide: s => { if (s) s.off = 1; } };
})();
