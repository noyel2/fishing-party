'use strict';
// Tous les dessins : poissons, objets, pêcheur, bateaux et décors. Aucune image externe.
const INK = '#16233f', TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, '0')).join(''); };
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

const Draw = (() => {
  let c, lw = .025, flat = null;
  // Primitives remplies puis cernées ; `flat` force une couleur unie (silhouettes).
  const paint = (f, st = 1) => { if (f) { c.fillStyle = flat || f; c.fill(); } if (st) { c.strokeStyle = flat || INK; c.lineWidth = lw * st; c.stroke(); } };
  const el = (x, y, a, b, f, st = 1, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, TAU); paint(f, st); };
  const rr = (x, y, w, h, r, f, st = 1) => { c.beginPath(); c.roundRect(x, y, w, h, r); paint(f, st); };
  const po = (p, f, st = 1) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); paint(f, st); };
  const pa = (d, f, st = 1) => { c.beginPath(); c.moveTo(d[0], d[1]); for (let i = 2; i < d.length; i += 4) c.quadraticCurveTo(d[i], d[i + 1], d[i + 2], d[i + 3]); c.closePath(); paint(f, st); };
  const li = (p, col, w) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.strokeStyle = flat || col; c.lineWidth = w; c.stroke(); };
  const arc = (x, y, r, a, b, col, w) => { c.beginPath(); c.arc(x, y, r, a, b); c.strokeStyle = flat || col; c.lineWidth = w; c.stroke(); };
  const eye = (x, y, r, mood) => {
    if (flat) return; el(x, y, r, r, '#fff'); el(x + r * .25, y + r * .05, r * .55, r * .6, INK, 0); el(x + r * .42, y - r * .22, r * .2, r * .2, '#fff', 0);
    if (mood === 'mad') li([x - r * 1.1, y - r * 1.3, x + r, y - r * .6], INK, lw * 2);
  };

  const ACC = {
    moustache(h) { pa([.4, .03, .3, .16, .16, .1, .3, .08, .4, .03], '#5a3520'); pa([.4, .03, .5, .14, .56, .05, .48, .06, .4, .03], '#5a3520'); },
    tie(h) { po([.1, h * .7, .16, h * .7, .15, h + .04, .11, h + .04], '#fff', .6); po([.13, h * .75, .19, h + .12, .13, h + .24, .07, h + .12], '#e23c4b'); },
    crown(h) { const y = -h * .72; po([.1, y, .08, y - .17, .16, y - .09, .22, y - .2, .28, y - .08, .37, y - .13, .33, y + .05], '#ffd23c'); el(.22, y - .04, .02, .025, '#ff4f6d', .5); },
    cap(h) { const y = -h * .7; pa([.08, y, .1, y - .17, .24, y - .15, .36, y - .1, .36, y + .02], '#2b5fd0'); pa([.3, y - .02, .46, y - .04, .5, y + .05, .4, y + .04, .3, y + .03], '#1c3f91'); },
    beret(h) { const y = -h * .8; el(.24, y - .03, .15, .05, '#c4283c', 1, .15); li([.24, y - .08, .26, y - .13], INK, .02); },
    glasses(h) { rr(.18, -h * .45, .13, .1, .03, '#14182a'); rr(.34, -h * .42, .09, .09, .03, '#14182a'); li([.05, -h * .35, .2, -h * .32], INK, .02); li([.21, -h * .37, .26, -h * .3], '#7fd8ff', .015); },
    teeth(h) { for (let i = 0; i < 4; i++) po([.28 + i * .045, .03, .32 + i * .045, .03, .3 + i * .045, .09], '#fff', .5); },
    patch(h) { el(.27, -h * .28, .06, .065, INK, 0); li([.12, -h * .85, .4, h * .02], INK, .018); },
    sword(h) { po([.42, -.03, .86, -.005, .42, .025], '#dfe8f5'); rr(.41, -.06, .03, .11, .01, '#ffc933'); },
    nose(h) { el(.46, -.01, .055, .055, '#ff2f45'); },
    spikes(h) { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, x = Math.cos(a) * .36 + .05, y = Math.sin(a) * h * .92; po([x - .02, y, x + Math.cos(a) * .1, y + Math.sin(a) * .1, x + .02, y + .01], '#a9772a', .5); } },
    horn(h) { po([.22, -h * .75, .42, -h - .22, .31, -h * .6], '#ffe06b'); li([.27, -h * .82, .33, -h * .75], '#ff8bd0', .015); },
    hammer(h) { li([.38, .05, .55, -.12], '#8a5a34', .035); c.save(); c.translate(.56, -.14); c.rotate(.8); rr(-.09, -.045, .18, .09, .02, '#8794a6'); c.restore(); },
    banana(h) { pa([.02, -h * .75, -.02, -h - .16, .18, -h - .16, .42, -h - .2, .42, -h * .55, .3, -h * .95, .02, -h * .75], '#17162a'); li([.1, -h - .08, .26, -h - .1], '#5866a8', .02); },
    lantern(h, t) { c.beginPath(); c.moveTo(.14, -h * .85); c.quadraticCurveTo(.3, -h - .3, .5, -h - .05); c.strokeStyle = flat || INK; c.lineWidth = .025; c.stroke(); if (!flat) { c.globalAlpha *= .35; el(.51, -h, .13 + .02 * Math.sin(t * 4), .13, '#fff38a', 0); c.globalAlpha /= .35; } el(.51, -h, .055, .055, '#fff38a'); }
  };
  function partyHat(h) { po([.08, -h * .75, .2, -h - .24, .3, -h * .68], '#ff4f9a'); if (!flat) { el(.2, -h - .24, .035, .035, '#ffe45c', .5); li([.13, -h * .95, .26, -h * .85], '#7bf0ff', .025); } }

  function pattern(f, h) {
    const p = f.pc || mix(f.c, INK, .35); c.globalAlpha *= .75;
    if (f.pat === 'stripe') for (let i = 0; i < 5; i++) el(-.22 + i * .1, -h * .65, .022, h * .55, p, 0, .12);
    if (f.pat === 'band') for (const x of [-.2, .02, .19]) el(x, 0, .035, h * 1.1, p, .6);
    if (f.pat === 'dot') for (let i = 0; i < 12; i++) el(-.27 + hash(i) * .46, -h * .75 + hash(i + 40) * h * 1.1, .014 + hash(i + 9) * .014, .02, p, 0);
    if (f.pat === 'line') { li([-.3, 0, .2, 0], p, .035); li([-.24, -h * .5, .12, -h * .5], p, .025); }
    if (f.pat === 'scale') for (let j = -2; j < 3; j++) for (let i = 0; i < 5; i++) arc(-.24 + i * .085 + (j & 1) * .042, j * h * .3, .045, -1.2, 1.2, p, .014);
    if (f.pat === 'rivet') { li([.06, -h, .06, h], p, .018); li([-.16, -h, -.16, h], p, .018); for (let i = 0; i < 6; i++) el(-.22 + i * .08, -h * .4, .011, .011, p, 0); }
    c.globalAlpha /= .75;
  }

  function fishBody(f, t, o) {
    const h = f.h, wag = Math.sin(t * (o.mad ? 26 : 9)), col = f.c, fin = mix(f.c, INK, .22);
    c.save(); c.translate(-.31, 0); c.scale(1 - .28 * Math.abs(wag), 1); c.rotate(wag * .13);
    if (f.shark) pa([.04, 0, -.1, -.08, -.24, -h - .12, -.15, -.02, -.2, h + .04, -.06, .05, .04, 0], fin);
    else pa([.05, 0, -.08, -.02, -.2, -h * .8 - .04, -.26, -h * .3, -.13, 0, -.26, h * .3, -.2, h * .8 + .04, -.08, .02, .05, 0], fin);
    c.restore();
    if (f.shark) po([-.06, -h * .8, -.02, -h - .2, .14, -h * .8], fin);
    else pa([-.2, -h * .55, -.12, -h - .13, .02, -h - .08, .14, -h - .06, .16, -h * .75], fin);
    pa([-.14, h * .5, -.16, h + .1, -.04, h + .07, 0, h * .9, .02, h * .8], fin);
    const body = () => { c.beginPath(); c.moveTo(.46, .01); c.bezierCurveTo(.38, -h * .95, 0, -h * 1.25, -.34, -.035); c.lineTo(-.34, .035); c.bezierCurveTo(0, h * 1.25, .38, h * .95, .46, .01); c.closePath(); };
    body(); paint(col, 0);
    if (!flat) {
      c.save(); body(); c.clip(); el(.06, h * .8, .5, h * .75, f.c2, 0); pattern(f, h);
      c.globalAlpha *= .3; el(.08, -h * .72, .26, h * .16, '#fff', 0, -.06); c.restore();
    }
    body(); paint(null, 1.2);
    if (flat) { if (f.acc && f.acc !== 'glasses' && f.acc !== 'patch') ACC[f.acc](h, t); return; }
    arc(.13, 0, h * .6, -.9, .9, mix(col, INK, .4), .016);
    c.save(); c.translate(.06, h * .25); c.rotate(.5 + wag * .25); pa([0, -.03, -.1, -.05, -.15, .03, -.08, .07, 0, .04], fin, .8); c.restore();
    eye(.29, -h * .28, clamp(h * .25, .034, .07), o.mad ? 'mad' : '');
    if (o.mad || o.gasp) el(.415, .035, .022, .032, INK, 0); else arc(.4, -.005, .05, .5, 1.9, INK, .016);
    if (f.acc) ACC[f.acc](h, t); if (o.party && !['crown', 'cap', 'banana', 'horn', 'beret'].includes(f.acc)) partyHat(h);
  }

  function eelBody(f, t, o) {
    const pt = i => { const u = i / 18; return [.42 - u * .9, Math.sin(u * 7.5 - t * (o.mad ? 15 : 5)) * .085 * (u + .15)]; };
    const w = f.h * 1.7, path = (k, col) => { for (let i = 0; i < 18; i++) { const a = pt(i), b = pt(i + 1), u = i / 18; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineWidth = w * (1 - u * u * .85) + k; c.strokeStyle = flat || col; c.stroke(); } };
    path(.03, INK); path(0, f.c); if (!flat) { c.save(); c.translate(0, w * .2); path(-w * .62 > 0 ? 0 : -w * .6, f.c2); c.restore(); }
    for (let i = 3; i < 14; i += 2) { const p = pt(i); po([p[0] + .025, p[1] - w * .42, p[0] - .01, p[1] - w * .8, p[0] - .035, p[1] - w * .4], mix(f.c, INK, .25), .7); }
    const p = pt(0); c.save(); c.translate(p[0] - .39, p[1]); el(.4, 0, .1, w * .62, f.c);
    eye(.42, -w * .2, .034, o.mad ? 'mad' : ''); if (!flat) arc(.44, .01, .04, .4, 1.9, INK, .014);
    if (f.acc) { c.translate(.18, 0); ACC[f.acc](f.h, t); } if (o.party && f.acc !== 'beret') { c.translate(.2, 0); partyHat(f.h); } c.restore();
  }

  function octoBody(f, t, o) {
    c.save(); c.rotate(-.25);
    for (let i = 0; i < 6; i++) {
      const y = -.14 + i * .056, k = Math.sin(t * (o.mad ? 12 : 4) + i * 1.1) * .09;
      for (const [w, col] of [[.075, INK], [.05, i % 2 ? f.c : mix(f.c, INK, .15)]]) { c.beginPath(); c.moveTo(-.02, y * .8); c.bezierCurveTo(-.18, y * 1.5 + k, -.3, y * 1.9 - k, -.47 + Math.abs(y) * .4, y * 2.1 + k * 1.5); c.strokeStyle = flat || col; c.lineWidth = w; c.stroke(); }
    }
    el(.17, 0, .27, .22, f.c); if (!flat) { c.globalAlpha *= .4; el(.2, -.12, .14, .05, '#fff', 0, .1); c.globalAlpha /= .4; for (let i = 0; i < 5; i++) el(.0 + hash(i + 3) * .16, -.1 + hash(i) * .22, .018, .018, f.c2, 0); }
    eye(.27, -.05, .055, o.mad ? 'mad' : ''); eye(.37, -.03, .042); if (!flat) { arc(.31, .04, .05, .2, 2.7, INK, .017); el(.21, .06, .03, .018, f.c2, 0); }
    if (f.acc) ACC[f.acc](.27, t); if (o.party && !f.acc) partyHat(.27); c.restore();
  }

  function fish(ctx, f, x, y, L, t, o = {}) {
    c = ctx; c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(L * (o.flip ? -1 : 1), L); c.lineCap = c.lineJoin = 'round'; lw = clamp(1.6 / L, .012, .035);
    flat = o.sil || null; let g = f;
    if (o.gold) g = { ...f, c: '#ffc62e', c2: '#fff6bf', pc: '#e08a00' };
    else if (f.rainbow && !flat) { const h = (t * 70) % 360, q = (a, l) => { const k = n => { const z = (n + a / 30) % 12; return Math.round(255 * (l - .32 * Math.max(-1, Math.min(z - 3, 9 - z, 1)))).toString(16).padStart(2, '0'); }; return '#' + k(0) + k(8) + k(4); }; g = { ...f, c: q(h, .62), c2: q(h + 90, .68) }; }
    if (f.ghost && !flat) c.globalAlpha *= .78;
    (f.k === 'eel' ? eelBody : f.k === 'octo' ? octoBody : fishBody)(g, t, o); flat = null; c.restore();
  }

  const W = '#fff', M = '#93a1b5', D = '#3a4356', R = '#e5484d', Y = '#ffc933', B = '#8a5a34';
  const THINGS = {
    botte() { pa([-.2, -.45, .02, -.5, .14, -.44, .12, -.1, .14, .08, .42, .1, .42, .34, .1, .4, -.22, .36, -.14, 0, -.2, -.45], '#5e8a3a'); rr(-.24, .31, .68, .1, .04, D); rr(-.22, -.48, .38, .1, .04, '#7eb04f'); },
    canette() { rr(-.22, -.42, .44, .84, .08, R); rr(-.22, -.12, .44, .24, 0, W, .6); el(0, -.4, .21, .06, M); li([-.12, 0, -.03, .06, .12, -.06], R, .05); },
    chaussette() { pa([-.16, -.45, 0, -.48, .14, -.45, .12, -.1, .16, .06, .44, .12, .38, .34, .1, .46, -.18, .3, -.12, 0, -.16, -.45], '#f3efe2'); li([-.15, -.32, .14, -.32], R, .07); li([-.15, -.2, .13, -.2], '#2f7fd6', .07); el(.3, .25, .05, .04, '#e9b49a', .6); },
    slip() { pa([-.44, -.25, 0, -.18, .44, -.25, .44, -.05, .4, -.02, .16, .06, .12, .3, 0, .34, -.12, .3, -.16, .06, -.4, -.02, -.44, -.05, -.44, -.25], W); li([-.42, -.14, 0, -.08, .42, -.14], '#3b82d6', .05); for (const [x, y] of [[-.2, 0], [.18, -.02], [0, .14]]) el(x, y, .035, .03, R, 0); },
    pneu() { el(0, 0, .42, .42, '#2b303d'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; li([Math.cos(a) * .34, Math.sin(a) * .34, Math.cos(a) * .4, Math.sin(a) * .4], '#596276', .04); } el(0, 0, .21, .21, '#8fa9b5'); },
    telephone() { rr(-.23, -.44, .46, .88, .09, '#20263a'); rr(-.18, -.34, .36, .62, .03, '#6fd3ff', .6); li([-.16, -.2, .02, -.06, -.06, .06, .14, .22], W, .025); el(0, .36, .035, .035, M, 0); },
    canard() { pa([-.42, .02, -.3, .02, -.12, .06, .06, -.02, .1, .02, .46, .16, .24, .36, -.04, .44, -.32, .34, -.42, .24, -.42, .02], '#ffd43c'); el(.16, -.18, .2, .2, '#ffd43c'); pa([.33, -.2, .5, -.2, .5, -.1, .4, -.06, .32, -.09], '#ff8a2b'); eye(.2, -.23, .05); pa([-.22, .14, -.05, .1, .08, .16, -.02, .32, -.22, .14], '#f2b722', .7); },
    ventouse() { li([0, -.48, 0, .1], INK, .13); li([0, -.47, 0, .1], '#e2a764', .08); pa([-.08, .02, 0, -.02, .08, .02, .32, .12, .32, .4, 0, .46, -.32, .4, -.32, .12, -.08, .02], R); },
    nain() { po([-.18, -.12, 0, -.52, .18, -.12], R); el(0, -.05, .16, .13, '#ffcfae'); pa([-.18, 0, -.1, .3, 0, .3, .1, .3, .18, 0, 0, .1, -.18, 0], W); rr(-.18, .2, .36, .2, .05, '#2f7fd6'); el(0, 0, .04, .035, '#ff9d8a', .6); eye(-.07, -.07, .03); eye(.07, -.07, .03); rr(-.2, .38, .17, .08, .03, B); rr(.03, .38, .17, .08, .03, B); },
    parapluie() { li([0, -.2, 0, .34], INK, .06); arc(.07, .34, .07, 0, 3.14, INK, .05); pa([-.46, -.02, -.4, -.44, 0, -.46, .4, -.44, .46, -.02, .3, -.12, .15, -.02, 0, -.12, -.15, -.02, -.3, -.12, -.46, -.02], '#8c4fd6'); pa([-.15, -.02, -.12, -.36, 0, -.46, .12, -.36, .15, -.02, 0, -.12, -.15, -.02], '#ff7ab8', .8); },
    dentier() { for (const s of [-1, 1]) { pa([-.36, s * .04, -.4, s * .36, 0, s * .36, .4, s * .36, .36, s * .04, 0, s * .16, -.36, s * .04], '#ff6f86'); for (let i = 0; i < 6; i++) rr(-.3 + i * .1, s > 0 ? .06 : -.2, .095, .14, .03, W, .6); } },
    poele() { rr(.2, -.05, .28, .1, .04, B); el(-.1, 0, .34, .34, D); el(-.1, 0, .25, .25, '#59647a', .7); arc(-.1, 0, .18, 3.4, 4.6, '#aab6c8', .03); },
    montre() { arc(0, -.38, .08, 0, TAU, '#c78a18', .05); el(0, .05, .36, .36, Y); el(0, .05, .27, .27, '#fffbe8', .7); li([0, -.12, 0, .05, .13, .12], INK, .035); },
    aimant() { arc(0, .02, .27, 0, Math.PI, INK, .24); arc(0, .02, .27, 0, Math.PI, R, .19); for (const s of [-1, 1]) { rr(s * .27 - .095, -.2, .19, .23, 0, R); rr(s * .27 - .095, -.36, .19, .17, .02, '#e9eef5'); } },
    radio() { li([.2, -.22, .4, -.5], INK, .03); rr(-.44, -.24, .88, .56, .08, '#c9713a'); el(-.2, .06, .17, .17, '#4b2f26'); el(-.2, .06, .08, .08, '#8f6a55', .5); rr(.06, -.14, .3, .12, .02, '#ffe9a8', .7); el(.13, .15, .06, .06, Y, .7); el(.29, .15, .06, .06, Y, .7); },
    moteur() { rr(-.4, -.1, .5, .4, .06, M); for (let i = 0; i < 4; i++) rr(-.34, -.4 + i * .08, .36, .06, .02, '#c3ccd8', .7); el(.18, .12, .24, .24, '#59647a'); el(.18, .12, .1, .1, Y, .8); li([-.4, .2, -.5, .34], INK, .07); },
    longuevue() { c.rotate(-.45); rr(-.48, -.08, .3, .16, .02, B); rr(-.2, -.12, .34, .24, .02, '#a86c3c'); rr(.12, -.17, .32, .34, .03, Y); el(.45, 0, .05, .16, '#9fe3ff'); },
    tirelire() { el(-.02, .04, .4, .3, '#ff9ab8'); rr(-.26, .24, .12, .18, .03, '#f27f9f'); rr(.1, .24, .12, .18, .03, '#f27f9f'); po([.12, -.22, .16, -.42, .3, -.2], '#f27f9f'); el(.38, .04, .09, .11, '#f27f9f'); eye(.22, -.05, .045); rr(-.16, -.24, .2, .04, .01, INK, 0); el(-.06, -.36, .1, .1, Y); },
    scaphandre() { rr(-.36, .22, .72, .2, .06, '#b8772c'); el(0, -.06, .36, .36, '#e0a044'); el(.05, -.06, .21, .21, '#a4672a'); el(.05, -.06, .15, .15, '#a5ecff', .7); li([-.02, -.12, .05, -.17], W, .03); for (const x of [-.24, 0, .24]) el(x, .32, .03, .03, '#ffe2a0', .5); },
    boule() { li([0, -.5, 0, -.36], INK, .03); el(0, .04, .4, .4, '#b9c8e8'); c.save(); c.beginPath(); c.arc(0, .04, .39, 0, TAU); c.clip(); const q = ['#ff7ac8', '#7be6ff', '#fff2a0', '#dfe8ff', '#8f9fe0']; for (let i = -4; i < 4; i++) for (let j = -4; j < 5; j++) rr(i * .1, j * .1, .092, .092, .01, q[(hash(i * 9 + j * 5 + 70) * 5) | 0], 0); c.restore(); el(0, .04, .4, .4, null); },
    boussole() { el(0, 0, .42, .42, '#7a4bd0'); el(0, 0, .32, .32, '#f5ecff', .8); c.rotate(.7); po([0, -.27, .07, 0, -.07, 0], R, .7); po([0, .27, .07, 0, -.07, 0], D, .7); el(0, 0, .04, .04, Y, .7); },
    trident() { c.rotate(.5); li([0, -.1, 0, .5], INK, .1); li([0, -.1, 0, .49], Y, .06); for (const x of [-.2, 0, .2]) po([x - .04, -.12, x - .05, -.36, x, -.52, x + .05, -.36, x + .04, -.12], Y); rr(-.25, -.16, .5, .09, .04, '#ffdc6b'); },
    bouteille() { c.rotate(.5); rr(-.17, -.12, .34, .58, .1, '#7fd6a2'); rr(-.07, -.36, .14, .28, .03, '#7fd6a2'); rr(-.08, -.48, .16, .14, .03, '#c98f55'); rr(-.1, -.02, .2, .36, .03, '#fff2cf', .7); li([-.05, .08, .05, .08], INK, .02); li([-.05, .16, .05, .16], INK, .02); li([-.05, .24, .02, .24], INK, .02); },
    coffre() { pa([-.42, -.05, -.42, -.38, 0, -.38, .42, -.38, .42, -.05], '#b26a33'); rr(-.42, -.06, .84, .42, .04, '#93522a'); for (const x of [-.32, .22]) rr(x, -.3, .1, .65, .02, Y, .8); rr(-.09, -.12, .18, .2, .03, Y); el(0, -.03, .03, .03, INK, 0); },
    lampe() { pa([-.4, .05, -.2, -.15, 0, -.15, .2, -.15, .5, -.22, .32, .14, .12, .22, 0, .28, -.14, .22, -.38, .2, -.4, .05], Y); arc(-.38, .02, .1, 1.2, 5.2, '#d9951e', .05); rr(-.14, .22, .28, .1, .03, '#e5a525'); el(0, -.19, .06, .05, '#ff5a8a', .8); },
    bouchon() { for (let i = 0; i < 4; i++) arc(0, -.46 + i * .08, .04, 0, TAU, M, .025); pa([-.22, -.14, 0, -.2, .22, -.14, .34, .2, .3, .34, 0, .42, -.3, .34, -.34, .2, -.22, -.14], '#4a5468'); el(0, -.14, .22, .06, '#6d7a92'); },
    ovni() { el(0, -.1, .22, .22, '#a8f5ff'); el(0, -.12, .1, .11, '#7be05a', .7); eye(-.04, -.13, .035); eye(.05, -.13, .035); el(0, .06, .46, .15, '#a9b4d0'); for (let i = -2; i < 3; i++) el(i * .16, .09, .035, .035, ['#ff5a8a', Y, '#5ee0a0'][(i + 2) % 3], .6); },
    mini() { pa([-.4, .18, 0, .24, .4, .18, .3, .42, 0, .42, -.3, .42, -.4, .18], B); rr(-.16, -.08, .26, .3, .08, Y); el(-.02, -.2, .13, .13, '#ffcfae'); eye(.03, -.21, .035); pa([-.18, -.26, -.1, -.46, .1, -.4, .16, -.26, 0, -.24, -.18, -.26], R); li([.08, .05, .42, -.36], B, .04); li([.42, -.36, .44, .08], INK, .012); },
    grille() { rr(-.4, -.18, .8, .52, .12, '#4fc7c2'); for (const x of [-.24, .04]) rr(x, -.4, .2, .28, .05, '#d99a4e'); li([-.4, .16, .4, .16], Y, .05); rr(.38, -.02, .09, .08, .02, D); el(0, .04, .07, .07, Y, .7); }
  };
  function thing(ctx, id, x, y, L, o = {}) {
    c = ctx; c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(L, L); c.lineCap = c.lineJoin = 'round'; lw = clamp(1.6 / L, .014, .04); flat = o.sil || null; THINGS[id](); 
    if (o.broken && !flat) { li([-.2, -.4, -.05, -.15, -.18, .05, .05, .3], INK, .035); li([-.2, -.4, -.05, -.15, -.18, .05, .05, .3], '#fff', .012); } flat = null; c.restore();
  }

  const HAT = {
    bob() { pa([-17, -2, -16, -20, 0, -20, 15, -20, 16, -2], '#f4c542'); pa([-25, 1, 0, -9, 25, 1, 24, 6, 0, 2, -24, 6, -25, 1], '#ffd75e'); },
    paille() { pa([-14, -2, -13, -18, 0, -18, 13, -18, 14, -2], '#e8c877'); el(0, 0, 32, 6, '#f2d88e'); li([-14, -5, 14, -5], '#d8433f', 5); },
    marin() { pa([-18, -4, -26, -20, 0, -20, 26, -20, 18, -4], '#fff'); rr(-17, -7, 34, 8, 2, '#1e3f86'); pa([2, 0, 16, -2, 27, 5, 14, 5, 2, 3], '#16233f'); el(3, -4, 3, 3, '#ffc933', .5); },
    sombrero() { pa([-13, -2, -10, -30, 0, -30, 10, -30, 13, -2], '#ff7a45'); pa([-44, -7, -30, 6, 0, 6, 30, 6, 44, -7, 30, -1, 0, -1, -30, -1, -44, -7], '#ff9a55'); li([-12, -8, 12, -8], '#39d0b0', 4); },
    pirate() { pa([-30, -5, -20, -10, -12, -22, 0, -30, 12, -22, 20, -10, 30, -5, 0, 6, -30, -5], '#22263c'); el(0, -12, 5, 5, '#fff', 0); rr(-3, -9, 6, 5, 1, '#fff', 0); el(-2, -12, 1.4, 1.6, '#22263c', 0); el(2, -12, 1.4, 1.6, '#22263c', 0); },
    coin() { c.save(); c.translate(0, -15); c.scale(40, 40); const o = lw; lw = .04; THINGS.canard(); lw = o; c.restore(); },
    couronne() { po([-16, 0, -19, -21, -9, -11, 0, -25, 9, -11, 19, -21, 16, 0], '#ffd23c'); for (const x of [-9, 0, 9]) el(x, -5, 2.4, 2.4, x ? '#38b6ff' : '#ff4f6d', .4); }
  };
  function hat(ctx, id, x, y, s = 1, sil) { c = ctx; c.save(); c.translate(x, y); c.scale(s, s); lw = 2.2; c.lineJoin = c.lineCap = 'round'; flat = sil || null; HAT[id](); flat = null; c.restore(); }

  // Pêcheur : origine aux pieds. `hand` est la position de la main en repère local.
  function angler(ctx, o) {
    c = ctx; c.save(); c.translate(o.x, o.y); c.lineJoin = c.lineCap = 'round'; lw = 2.4; flat = null;
    const lean = o.lean || 0, b = Math.sin(o.t * 2) * .8, dance = o.party ? Math.sin(o.t * 13) * 5 : 0;
    li([-7 + dance * .3, -26, -9, -5], INK, 15); li([7 + dance * .3, -26, 9, -5], INK, 15); li([-7 + dance * .3, -26, -9, -5], '#2e6a4f', 10.5); li([7 + dance * .3, -26, 9, -5], '#2e6a4f', 10.5);
    pa([-18, 0, -18, -9, -8, -9, -2, -8, 0, 0], '#23513c'); pa([1, 0, 1, -9, 10, -9, 18, -8, 20, 0], '#23513c');
    c.translate(dance * .4, b - Math.abs(dance) * .3); c.rotate(lean);
    li([-13, -52, -20, -36, -8, -28], INK, 12); li([-13, -52, -20, -36, -8, -28], '#d9432f', 7.5);
    pa([-15, -22, -22, -44, -15, -62, 0, -69, 14, -62, 20, -44, 16, -22, 0, -17, -15, -22], '#f0563c');
    pa([-14, -23, -16, -42, -8, -46, 0, -42, 9, -46, 17, -42, 16, -23, 0, -18, -14, -23], '#2f7f5d'); li([-9, -46, -11, -61], '#2f7f5d', 5); li([9, -46, 10, -61], '#2f7f5d', 5); el(-8, -44, 2, 2, '#ffc933', .4); el(9, -44, 2, 2, '#ffc933', .4);
    c.save(); c.translate(1, -70); c.rotate(-lean * .5 + (o.look || 0) * .25);
    el(-14, -11, 4, 5, '#f6b48f'); el(0, -13, 17, 17.5, '#ffc9a5'); el(9, -6, 4, 2.6, '#ff9c86', 0);
    const e = o.mood; for (const x of [3, 12]) { if (e === 'happy') arc(x, -15, 3.2, 3.4, 6, INK, 2.2); else { el(x, -16, 4.2, e === 'wow' ? 6 : 4.8, '#fff', .8); el(x + 1.3, -16 + (o.look || 0) * 2, 1.9, 2.2, INK, 0); } }
    if (e === 'strain') { li([-1, -23, 6, -20], INK, 2.6); li([16, -23, 10, -20], INK, 2.6); }
    el(9, -9, 6, 4.8, '#f7a583');
    pa([8, -6, -2, -8, -9, 1, 0, 2, 8, -1, 15, 2, 21, 0, 16, -8, 8, -6], '#7a4a2a'); if (e === 'happy' || e === 'wow') el(8, 2, 4, 3, '#7c1f2f', .6);
    c.translate(0, -23); HAT[o.hat](); c.restore();
    li([10, -54, o.hand[0] - 8, o.hand[1] + 9, o.hand[0], o.hand[1]], INK, 13); li([10, -54, o.hand[0] - 8, o.hand[1] + 9, o.hand[0], o.hand[1]], '#f0563c', 8.5); el(o.hand[0], o.hand[1], 5.5, 5.5, '#ffc9a5'); c.restore();
  }

  // Embarcations : pont à y = -34, eau à y = 0.
  function boat(ctx, z, t) {
    c = ctx; c.save(); c.lineJoin = c.lineCap = 'round'; lw = 2.6; flat = null;
    if (z === 0) {
      for (const x of [-200, -110, -20, 62]) { rr(x, -44, 13, 190, 3, '#7c5330'); c.globalAlpha = .3; rr(x + 7, -44, 6, 190, 3, INK, 0); c.globalAlpha = 1; }
      for (let i = 0; i < 9; i++) rr(-230 + i * 36, -36 + (i % 3) * 1.2, 34, 12, 3, i % 2 ? '#b98049' : '#c98f55');
      rr(-88, -62, 34, 27, 4, '#4aa3d8'); rr(-90, -66, 38, 8, 3, '#eef7ff'); el(-32, -45, 11, 4, '#e9a53c'); pa([-43, -45, -41, -34, -32, -34, -23, -34, -21, -45], '#d98b2b');
    } else if (z === 1) {
      pa([-120, -46, 0, -28, 108, -50, 96, 14, 40, 20, -20, 24, -90, 18, -116, 0, -120, -46], '#a8653a'); li([-114, -26, 0, -10, 102, -30], '#7d4526', 4); li([-110, -8, 0, 7, 98, -12], '#7d4526', 3);
      rr(-60, -38, 118, 8, 3, '#d29b62'); rr(-80, -19, 26, 18, 2, '#e6d9b8'); li([-78, -12, -58, -5], INK, 1.6); c.globalAlpha = .8; for (let i = 0; i < 3; i++) { const k = (t * 1.2 + i / 3) % 1; el(-62 - k * 24, -14 + k * k * 30, 2.4, 3, '#9fe3ff', 0); } c.globalAlpha = 1;
    } else if (z === 2) {
      rr(-128, -112, 78, 82, 5, '#fff4dc'); rr(-134, -122, 92, 14, 4, '#e5484d'); rr(-116, -98, 22, 24, 4, '#8fe0ff'); rr(-86, -98, 22, 24, 4, '#8fe0ff'); rr(-106, -152, 18, 32, 3, '#39435c'); li([-106, -143, -88, -143], '#ffc933', 6);
      for (let i = 0; i < 4; i++) { const k = (t * .35 + i / 4) % 1; c.globalAlpha = .55 * (1 - k); el(-98 - k * 46, -156 - k * 60, 7 + k * 17, 6 + k * 14, '#5b5f76', 0); } c.globalAlpha = 1;
      pa([-150, -46, 0, -26, 120, -58, 104, 22, 40, 30, -60, 30, -136, 26, -146, 0, -150, -46], '#2b6cb0'); li([-140, 6, 0, 13, 106, 2], '#e5484d', 9); el(76, -22, 9, 9, '#ffe7b0'); el(76, -22, 4, 4, '#2b6cb0', .7);
    } else if (z === 3) {
      pa([-150, -78, -130, -112, -70, -112, -20, -108, -6, -36, -80, -34, -160, -36], '#ffffff'); pa([-122, -82, -110, -101, -74, -101, -50, -100, -40, -82, -80, -80, -122, -82], '#22355c'); li([-112, -112, -112, -146], INK, 3); po([-111, -146, -78, -136, -111, -127], '#ff5ba0');
      pa([-168, -42, 0, -30, 134, -58, 112, 18, 40, 24, -60, 24, -154, 22, -166, 0, -168, -42], '#ffffff'); pa([-160, -8, 0, 0, 121, -14, 112, 18, 40, 24, -60, 24, -154, 22, -160, 6, -160, -8], '#1fc8b8', .6);
    } else {
      li([-84, -34, -84, -218], INK, 11); li([-84, -34, -84, -218], '#4b3a63', 6); const s = Math.sin(t * 1.4) * 6;
      c.globalAlpha = .88; pa([-132, -196, -84, -186, -34, -196, -18 + s, -130, -38, -74, -54, -90, -66, -72, -84, -88, -98, -70, -114, -88, -128, -74, -112 + s, -130, -132, -196], '#7fe8c6'); c.globalAlpha = 1; el(-80, -142, 15, 14, '#1d3a4a', 0); rr(-88, -133, 17, 10, 2, '#1d3a4a', 0); el(-86, -142, 4, 4.5, '#7fe8c6', 0); el(-74, -142, 4, 4.5, '#7fe8c6', 0);
      pa([-170, -86, -110, -30, 0, -30, 80, -30, 142, -74, 116, 14, 60, 28, -60, 30, -146, 26, -160, -10, -170, -86], '#3d2d55'); li([-150, -28, 0, -8, 118, -26], '#7fe8c6', 2.5); for (const x of [-100, -50, 0, 50]) el(x, 5, 6, 6, '#7fe8c6', .8); el(126, -84, 8, 10, '#ffe88a'); 
    }
    c.restore();
  }
  return { fish, thing, hat, angler, boat };
})();
