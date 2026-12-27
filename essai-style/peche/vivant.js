// Ce qui vit sur l'eau et réagit : nénuphars poussés et secoués, canards qui paniquent
const Vivant = (() => {
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), p = new V3(), s = new V3();
  // ---------- nénuphars : tenus par leur tige, ils s'écartent, se cognent et basculent ----------
  const pads = W.pads.list.map((a, i) => ({ hx: a[0], hz: a[2], x: a[0], z: a[2], vx: 0, vz: 0, q: a[3].x, ry: a[4], vr: 0, y: 0, vy: 0, tx: 0, tz: 0, i, f: W.pads.bl.findIndex(b => b[0] === a[0] && b[2] === a[2]) })), par = [];
  for (const a of pads) for (const b of pads) if (a.i < b.i && Math.hypot(a.hx - b.hx, a.hz - b.hz) < 2.6) par.push([a, b]);
  let agite = 0;
  function nenuphars(dt, A) {
    if (A.length || agite > 0) {
      agite -= dt; const am = Math.exp(-dt * 1.5);
      for (const n of pads) {
        n.vx += (n.hx - n.x) * dt * 1.6; n.vz += (n.hz - n.z) * dt * 1.6; n.vx *= am; n.vz *= am;
        for (const g of A) { const dx = n.x - g.x, dz = n.z - g.z, d = Math.hypot(dx, dz) || .01, R = g.r + n.q; if (d < R) { const k = (R - d) / R, f = Math.min(1, dt * 14), v = 1.2 + g.v * .8; n.vx += (dx / d * v - n.vx) * f; n.vz += (dz / d * v - n.vz) * f; n.x += dx / d * k * R * Math.min(1, dt * 7); n.z += dz / d * k * R * Math.min(1, dt * 7); n.vy += k * dt * (6 + g.v * 7); n.vr += (dx * g.vz - dz * g.vx) * dt * 1.5; if (agite < 4) agite = 4; if (Math.random() < dt * 5) W.drop(n.x, n.z, n.q, .22); } }
        n.x += n.vx * dt; n.z += n.vz * dt; n.vr *= am; n.ry += n.vr * dt; n.vy += (-n.y * 60 - n.vy * 4) * dt; n.y = clamp(n.y + n.vy * dt, -.05, .5); const k = Math.min(1, dt * 7); n.tx += (clamp(n.vz * .22 + n.vy * .12, -.6, .6) - n.tx) * k; n.tz += (clamp(-n.vx * .22, -.6, .6) - n.tz) * k;
      }
      for (const [a, b] of par) { const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || .01, d0 = Math.min((a.q + b.q) * .96, Math.hypot(b.hx - a.hx, b.hz - a.hz)); if (d < d0) { const k = (d0 - d) * .5 / d; a.x -= dx * k; a.z -= dz * k; b.x += dx * k; b.z += dz * k; const vx = (b.vx - a.vx) * .3, vz = (b.vz - a.vz) * .3; a.vx += vx; a.vz += vz; b.vx -= vx; b.vz -= vz; } }
      const { m, fl } = W.pads; for (const n of pads) { M.compose(p.set(n.x, .012 + n.y, n.z), Q.setFromEuler(E.set(n.tx, n.ry, n.tz)), s.setScalar(n.q)); m.setMatrixAt(n.i, M); if (n.f >= 0) { M.compose(p.set(n.x, .03 + n.y, n.z), Q, s.setScalar(n.q * 2.6)); fl.setMatrixAt(n.f, M); } } m.instanceMatrix.needsUpdate = fl.instanceMatrix.needsUpdate = true;
    }
  }
  // ---------- canards : la mère suit sa ronde, les petits suivent ; au moindre danger, tout le monde détale ----------
  const D = W.ducks.map((d, i) => Object.assign(d, { i, x: -5.5 + i * .8, z: -22, vx: 0, vz: 0, y: 0, vy: 0, ry: 0, peur: 0, air: 0, tour: 0, fx: 0, fz: 0, c: 0 })); let T = 0, cri = 0, quand = null;
  function effraie(d, x, z, k, vx = 0, vz = 0) { // k : force de la frousse, 0 à 1
    const dx = d.x - x, dz = d.z - z, l = Math.hypot(dx, dz) || .01; d.fx = dx / l; d.fz = dz / l; const vg = Math.hypot(vx, vz); if (vg > .5) { const c = (dx * vz - dz * vx) > 0 ? 1 : -1; d.fx += vz / vg * c * 1.1; d.fz -= vx / vg * c * 1.1; const n = Math.hypot(d.fx, d.fz); d.fx /= n; d.fz /= n; } if (d.peur <= 0) { d.vy = 1.6 + k * 1.6; d.air = 1; W.spray(d.x, .05, d.z, 5, 1.6, .8, .05); if (cri <= 0) { cri = 1.3; Snd.cri('coin'); quand && quand(p.set(d.x, 1, d.z)); } } d.peur = Math.max(d.peur, 1.3 + k * 1.6 + Math.random() * .5);
  }
  function canards(dt, A) {
    T += dt; cri -= dt; const q = T * .085, cx = -5.5 + Math.sin(q) * 5.2, cz = -22 + Math.sin(q * 2) * 3;
    for (const d of D) {
      const chef = !d.i, k = chef ? 1 : .42; d.peur -= dt; let wx, wz, acc = 2.2;
      for (const g of A) { const l = Math.hypot(d.x - g.x, d.z - g.z), R = g.r + g.peur; if (l < R) effraie(d, g.x, g.z, 1 - l / R, g.vx, g.vz); if (l < g.r * .75 + .3 && d.y < .15 && g.v > .8 && d.c <= 0) { d.c = 1.5; d.vy = 4.6; d.air = 1; d.vx += g.vx * .8 + d.fx * 2; d.vz += g.vz * .8 + d.fz * 2; d.tour = 12 * (Math.random() < .5 ? 1 : -1); W.stars(p.set(d.x, .4, d.z), 6, .16); W.spray(d.x, .05, d.z, 12, 3, 1.6, .07); } } d.c -= dt;
      if (d.peur > 0) { const v = chef ? 5 : 4.3; wx = d.fx * v; wz = d.fz * v; const b = lake(d.x + d.fx * 2, d.z + d.fz * 2); if (b < 3) { const l = Math.hypot(d.x, d.z + 28) || 1; d.fx = lerp(d.fx, -d.x / l, Math.min(1, dt * 6)); d.fz = lerp(d.fz, -(d.z + 28) / l, Math.min(1, dt * 6)); } acc = 6; }
      else { const o = D[d.i - 1], a = chef ? 0 : o.ry, tx = chef ? cx : o.x + Math.sin(a) * (d.i === 1 ? .75 : .42), tz = chef ? cz : o.z + Math.cos(a) * (d.i === 1 ? .75 : .42), l = Math.hypot(tx - d.x, tz - d.z) || .01, v = Math.min(chef ? 1.3 : 2.6, l * (chef ? .8 : 2.4)); wx = (tx - d.x) / l * v; wz = (tz - d.z) / l * v; }
      const e = Math.min(1, dt * (d.air ? .6 : acc)); d.vx += (wx - d.vx) * e; d.vz += (wz - d.vz) * e; d.x += d.vx * dt; d.z += d.vz * dt; const v = Math.hypot(d.vx, d.vz);
      if (v > .08) { let da = Math.atan2(-d.vx, -d.vz) - d.ry; da = Math.atan2(Math.sin(da), Math.cos(da)); d.ry += da * Math.min(1, dt * 7); }
      if (d.air) { d.vy -= 9 * dt; d.y += d.vy * dt; if (d.y <= 0 && d.vy < 0) { d.y = 0; d.air = 0; d.tour = 0; d.g.rotation.x = 0; W.drop(d.x, d.z, .2 * k + .1, .9); W.spray(d.x, .03, d.z, 6, 1.8, .9, .05); Snd.splash(.15); if (d.peur > .5) { d.vy = 1.1; d.air = 1; } } }
      // il court sur l'eau en battant des ailes
      const pq = d.peur > 0, bat = pq || d.air ? Math.sin(T * 38 + d.i) * .9 : 0; d.g.position.set(d.x, d.y + (pq && !d.air ? .06 : 0) + Math.sin(T * 2 + d.i) * .015 - .08, d.z); d.g.rotation.set(d.tour ? d.g.rotation.x + d.tour * dt : pq ? -.22 : 0, d.ry, Math.sin(T * (pq ? 22 : 5) + d.i) * (pq ? .16 : .06)); for (const a of d.ailes) { a.rotation.z = a.s * (bat ? .35 + bat : 0); a.scale.x = bat ? .2 : .05; a.position.x = a.s * (bat ? .32 : .17); a.position.y = bat ? .24 + bat * .12 : .16; } for (const y of d.yeux) y.scale.setScalar(pq ? .036 : .024);
      if (!d.air && Math.random() < dt * (pq ? 22 : 5)) { W.drop(d.x, d.z, .16, pq ? .4 : .1); if (pq) W.spray(d.x, .03, d.z, 2, 1.3, .7, .045); }
      A.canard?.push({ x: d.x, z: d.z, r: .3 * k + .1, v, vx: d.vx, vz: d.vz, peur: 0 });
    }
  }
  // un gros choc sur l'eau : tout ce qui flotte autour le sent
  const chocs = []; const choc = (x, z, k) => { chocs.push([x, z, k]); };
  const autres = []; // le monde y ajoute ses glaçons et ses pingouins
  function step(dt, A) {
    for (const f of autres) f(dt, A, chocs);
    while (chocs.length) { const [x, z, k] = chocs.pop(), R = 1.5 + k * 4; for (const n of pads) { const dx = n.x - x, dz = n.z - z, d = Math.hypot(dx, dz) || .01; if (d < R) { const f = (1 - d / R) * (1 + k * 2.4); n.vx += dx / d * f; n.vz += dz / d * f; n.vy += f * 1.1; agite = 5; } } for (const d of D) { const l = Math.hypot(d.x - x, d.z - z); if (l < R * 1.5) effraie(d, x, z, 1 - l / R / 1.5); } }
    const B = A.slice(); B.canard = []; canards(dt, B); nenuphars(dt, A.concat(B.canard.filter(c => pads.some(n => Math.abs(n.x - c.x) < 1.2 && Math.abs(n.z - c.z) < 1.2))));
  }
  return { step, choc, autres, pads, D, coin: f => { quand = f; } };
})();
