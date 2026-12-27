// Les boutiques : bavarder, acheter, vendre, et choisir ce qu'on emporte
const Boutique = (() => {
  const $ = i => document.getElementById(i), { S, save } = FP, el = (t, c = '', x = '') => { const e = document.createElement(t); if (c) e.className = c; if (x !== '') e.textContent = x; return e; }, tire = L => L[Math.random() * L.length | 0];
  const nb = n => Math.round(n).toLocaleString('fr-FR').replace(/\s/g, '\u00a0'), fin = t => t.replace(/ ([:!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'), PIECE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffc52e" stroke="#c98412" stroke-width="2"/><path d="M8 12.300c1.600-2.600 4.500-3 6.600-.7l2.400-1.600v4.600l-2.400-1.600C12.500 15.300 9.600 14.900 8 12.300z" fill="#c98412"/></svg>';
  const bou = (t, f, c = '') => { const b = el('button', c, t); b.onclick = () => { Snd.start(); f(b); }; return b; }, prix = (n, f, c = '') => { const b = bou('', f, 'px ' + c); b.innerHTML = PIECE; b.append(el('span', '', nb(n))); return b; };
  const RAYONS = {
    mado: [['Cannes', { cannes: ['bambou', 'fleche', 'trappeur', 'pimente', 'large', 'excali'] }], ['Moulinets', { moulinets: ['tictac', 'turbine', 'tambour', 'bigorneau', 'astral'] }], ['Leurres', { leurres: ['grenouille', 'cuillere', 'dodu', 'soucoupette'], mouches: ['seche', 'sauterelle', 'luciole'] }], ['Hameçons', { hamecons: ['simple', 'triple', 'patient', 'costaud', 'dore', 'prisme'] }], ['Sacs', { divers: ['sac2', 'sac3'] }]],
    zelie: [['Appâts', { appats: ['pain', 'ver', 'asticot', 'mais', 'fromage', 'vif', 'larve', 'paillettes'] }]], barnabe: [['Vendre', null]] };
  const TITRE = { leurres: 'Leurres', mouches: 'Mouches' }, BAR = { cannes: ['Lancer', 'Solidité', 'Punch'], moulinets: ['Vitesse', 'Frein'] };
  const DIT = {
    mado: { salut: ['Tiens, te voilà ! Entre, enfin, reste dehors.', 'Touche à tout. C’est fait pour.', 'Tu cherches du solide ou du joli ?', 'Une bonne canne, ça se choisit comme un ami.'], achat: ['Excellent choix. Je te l’ai monté.', 'Prends-en soin, elle mord un peu.', 'Voilà ! Tu as déjà l’air plus fort.'], prend: ['C’est monté !', 'Hop, dans tes mains.'] },
    zelie: { salut: ['Salut ! Les vers te disent bonjour.', 'Bienvenue ! Ne nourris pas le fromage.', 'À chaque poisson son petit plat.', 'Attention, le grand du pot est timide.'], achat: ['Cinq de plus ! Ils sont ravis de sortir.', 'Et voilà, tout frais du jardin.', 'C’est au bout de ton fil !'], prend: ['Je te le mets au bout du fil.'] },
    barnabe: { salut: ['Ohé ! Montre-moi ce sac.', 'Du frais ? J’achète. Du bizarre ? J’achète aussi.', 'Ma balance ne ment jamais. Moi, parfois.'], achat: ['Affaire conclue !', 'Magnifique bête. Elle sent le lac.', 'Tope là !'], vide: ['Ton sac est vide ! Le lac est par là.', 'Rien à vendre ? Reviens les mains pleines.'] } };
  const AVEC = { p: 'de la mie de pain', a: 'des asticots', v: 'des vers', m: 'du maïs', f: 'un petit poisson', c: 'des crevettes', x: 'du fromage qui pue', l: 'des larves lumineuses', b: 'des paillettes bizarres' }, VEND = 'pvamxflb';
  let qui = null, tab = 0, monde = {}, file = [], ph = {}, compte = S.or, tape = 0;
  // ---------- images : une photo à la fois, juste avant de dessiner l'image du jeu ----------
  const photo = (cv, cle, fait) => { cv.width = cv.height = 150; if (ph[cle]) cv.getContext('2d').drawImage(ph[cle], 0, 0, 150, 150); else file.push([cv, cle, fait]); return cv; };
  const icone = (t, k) => photo(el('canvas'), t + k, () => Bestiaire.cliche(monde.objet(t, k), '#f8e3b4', 150, 1.2)), poisson = (k, su = 1) => photo(el('canvas'), 'p' + k + su, () => Bestiaire.photo(k, su));
  function pas(dt) { if (Math.abs(compte - S.or) > .5) compte += (S.or - compte) * Math.min(1, dt * 7); else compte = S.or; const t = Mat.riche() ? 'Illimité' : nb(compte); if ($('brs').textContent !== t) $('brs').textContent = t; const s = S.sac.length + ' / ' + Mat.places(); if ($('bss').textContent !== s) { $('bss').textContent = s; $('bourse').classList.toggle('plein', S.sac.length >= Mat.places()); }
    if (file.length) { const [cv, cle, fait] = file.shift(); if (cv.isConnected) { ph[cle] ||= fait(); cv.getContext('2d').drawImage(ph[cle], 0, 0, 150, 150); } else if (file.length) pas(0); } }
  Mat.change(() => { const b = $('bourse'); b.classList.remove('gain'); void b.offsetWidth; b.classList.add('gain'); Snd.piece(); });
  // ---------- parler ----------
  function dit(t) { const p = $('mtxt'); p.textContent = fin(t); p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; monde.parle && monde.parle(qui, Math.min(2.4, .5 + t.length * .028)); clearInterval(tape); let c = 0; tape = setInterval(() => { if (++c > 5 || !qui) return clearInterval(tape); Snd.voix(qui.length); }, 90); }
  const ouEst = k => { const s = SP[k], z = s.zo.filter(z => ICI[z]).map(z => ICI[z]), a = [...s.ap].filter(q => VEND.includes(q)); return 'Cherche ' + z.slice(0, 2).join(' ou ') + ', ' + ['en surface', 'entre deux eaux', 'au fond'][s.et[0]] + (a.length ? ', avec ' + AVEC[a[0]] : '') + '.'; };
  function conseil() {
    if (qui === 'barnabe') return dit(ouEst(commande().k));
    if (qui === 'zelie') { const T = Object.keys(SP).filter(k => { const s = SP[k]; return !s.fe && !s.unique && s.r < 4 && s.zo.some(z => ICI[z]) && [...s.ap].some(q => VEND.includes(q)); }), N = T.filter(k => !S.rec[k]), k = tire(N.length && Math.random() < .8 ? N : T); return dit('« ' + SP[k].n + ' » ? ' + ouEst(k)); }
    const T = []; for (const [, R] of RAYONS.mado) for (const t in R) for (const k of R[t]) if (!Mat.a(t, k)) T.push([Mat.TOUT[t][k].p, Mat.TOUT[t][k].n]); T.sort((a, b) => a[0] - b[0]); if (!T.length) return dit('Tu as tout ! Il ne me reste que la caisse.'); const P = T.filter(q => q[0] <= Mat.bourse()); if (P.length) return dit('Avec ta bourse, regarde : « ' + P[P.length - 1][1] + ' ».'); dit('Encore ' + nb(T[0][0] - S.or) + ' pièces et « ' + T[0][1] + ' » est à toi. Barnabé achète tes prises.');
  }
  // ---------- acheter ----------
  const RIG = { leurres: 'leurre', mouches: 'mouche', appats: 'bouchon' };
  function monte(t, k) { S.eq[t] = k; if (RIG[t]) S.rig = RIG[t]; FP.equipe(); save(); }
  function ligne(t, k, re) {
    const o = Mat.TOUT[t][k], app = t === 'appats', p = app ? o.p * 5 : o.p, eu = app ? k === 'pain' : Mat.a(t, k), n = app ? S.app[k] || 0 : 0, mis = S.eq[t] === k && (!RIG[t] || S.rig === RIG[t]), d = el('div', 'ob' + (mis ? ' mis' : '')), c = el('div', 'ob1'), v = el('div', 'ob2'); c.append(el('b', '', o.n), el('p', '', o.d)); if (BAR[t]) { const g = el('div', 'bs'); BAR[t].forEach((q, i) => { const b = el('i'); b.style.setProperty('--v', o.b[i]); b.setAttribute('role', 'img'); b.setAttribute('aria-label', q + ' : ' + o.b[i] + ' sur 5'); g.append(el('span', '', q), b); }); c.append(g); } if (app && k !== 'pain') c.append(el('small', '', n ? 'Tu en as ' + n : 'Vendus par 5'));
    const prend = () => { monte(t, k); Snd.hook(); dit(tire(DIT[qui].prend)); re(); };
    if (t !== 'divers' && (eu || n)) { if (mis) v.append(el('em', '', app ? 'Au bout du fil' : t === 'cannes' ? 'En main' : 'Monté')); else v.append(bou('Prendre', prend, 'gris')); } else if (eu) v.append(el('em', '', 'À toi'));
    if (!eu) { const b = prix(p, () => { if (k === 'sac3' && !Mat.a('divers', 'sac2')) return dit('Prends d’abord le grand sac. On ne saute pas les étapes !'); if (Mat.bourse() < p) { Snd.boing(); return dit('Il te manque ' + nb(p - S.or) + ' pièces. ' + (qui === 'mado' || S.sac.length ? 'Barnabé achète tes prises, juste là.' : 'Une petite pêche ?')); } Mat.paie(p); if (app) S.app[k] = n + 5; else S.a[t].push(k); if (t !== 'divers') monte(t, k); save(); Snd.win(app ? 0 : 1); if (!app) FP.confetti(18); monde.joie(qui); dit(t === 'divers' ? 'Voilà ! ' + Mat.places() + ' places, tu as de quoi voir venir.' : tire(DIT[qui].achat)); re(); }, Mat.bourse() < p ? 'cher' : ''); b.setAttribute('aria-label', 'Acheter ' + o.n + ' : ' + p + ' pièces'); v.append(b); }
    d.append(icone(t, k), c, v); return d;
  }
  const liste = R => (B, re) => { const plus = Object.keys(R).length > 1; for (const t in R) { if (plus) B.append(el('h3', '', TITRE[t])); for (const k of R[t]) B.append(ligne(t, k, re)); } };
  // ---------- vendre ----------
  // Barnabé a toujours une envie précise : il la paie bien mieux
  function commande() { if (S.cmd && SP[S.cmd.k]) return S.cmd; const T = Object.keys(SP).filter(k => { const s = SP[k]; return !s.fe && !s.unique && s.r < 2 && s.fa !== 't' && s.zo.some(z => ICI[z]) && k !== S.cmd0; }), k = tire(T); S.cmd = { k, or: Math.round((Mat.prix({ k, q: .5 }) * 2.4 + 25) / 5) * 5 }; save(); return S.cmd; }
  function vend(L) { let t = 0, c = 0; for (const f of L) { if (!c && S.cmd && f.k === S.cmd.k) { c = 1; t += Math.max(S.cmd.or, Mat.prix(f)); } else t += Mat.prix(f); } return [t, c]; }
  function vendre(B, re) {
    const c = commande(), a = S.sac.some(f => f.k === c.k), d = el('div', 'cmd' + (a ? ' ok' : '')), t = el('div', 'ob1'), e = el('span', 'or'); t.append(el('small', '', a ? 'Tu as ma commande !' : 'Ma commande du moment'), el('b', '', SP[c.k].n)); e.innerHTML = PIECE; e.append(nb(c.or)); d.append(poisson(c.k, 1), t, e); B.append(d);
    const fait = L => { const [t, c] = vend(L); if (c) { S.cmd0 = S.cmd.k; S.cmd = null; } S.sac = S.sac.filter(f => !L.includes(f)); S.vendu += L.length; Mat.gagne(t); save(); monde.joie(qui); if (c) { Snd.win(1); FP.confetti(24); } dit(c ? 'Ma commande ! Tu es un génie. ' + nb(t) + ' pièces.' : tire(DIT.barnabe.achat) + ' ' + nb(t) + ' pièces.'); re(); };
    if (!S.sac.length) { B.append(el('p', 'vide', fin('Ton sac est vide. Tout ce que tu gardes à la pêche arrive ici.'))); return; }
    if (S.sac.length > 1) { const b = prix(vend(S.sac)[0], () => fait([...S.sac]), 'gros'); b.prepend(el('span', '', 'Tout vendre')); B.append(b); }
    const g = el('div', 'prs'); let vu = 0; for (const f of S.sac) { const s = SP[f.k], cm = !vu && f.k === c.k, q = el('div', 'pr' + (f.ho ? ' ho' : '')); if (cm) vu = 1; q.dataset.r = s.r; const b = prix(vend([f])[0], () => fait([f])); b.setAttribute('aria-label', 'Vendre ' + s.n + ' : ' + vend([f])[0] + ' pièces'); q.append(poisson(f.k), el('b', '', s.n), el('small', '', Bestiaire.fmt(f.kg) + (f.ho ? ', holo' : '')), b); g.append(q); } B.append(g);
  }
  // ---------- ouvrir, fermer ----------
  function peint(j, garde) { tab = j; const B = $('mlis'), R = RAYONS[qui], y = B.scrollTop; file = []; [...$('mong').children].forEach((b, i) => { b.setAttribute('aria-pressed', i === j); if (i === j && !garde) $('mong').scrollLeft = b.offsetLeft - ($('mong').clientWidth - b.offsetWidth) / 2; }); B.replaceChildren(); (R[j][1] ? liste(R[j][1]) : vendre)(B, () => peint(j, 1)); B.scrollTop = garde ? y : 0; }
  function ouvre(id, nom) { qui = id; FP.calm(); FP.fermer(); $('mag').hidden = false; $('mfer').hidden = false; $('mag').dataset.q = id; $('mnom').textContent = nom; const R = RAYONS[id]; $('mong').hidden = R.length < 2; $('mong').replaceChildren(...R.map(([n], j) => bou(n, () => { Snd.notch(j * 2); peint(j); }))); $('mcon').textContent = id === 'barnabe' ? 'Où ça ?' : 'Un conseil ?'; peint(0); Snd.start(); dit(id === 'barnabe' && !S.sac.length ? tire(DIT.barnabe.vide) : tire(DIT[id].salut)); }
  function ferme() { if (!qui) return; qui = null; clearInterval(tape); $('mag').hidden = true; $('mfer').hidden = true; $('mlis').replaceChildren(); file = []; save(); monde.fini(); }
  $('mfer').onclick = ferme; $('mcon').onclick = () => { Snd.start(); conseil(); }; addEventListener('keydown', e => { if (e.key === 'Escape') ferme(); });
  // ---------- au bord de l'eau : changer de matériel sans repasser au village ----------
  function materiel() {
    const B = $('eqp'); B.replaceChildren(); const L = [['cannes', 'Canne'], ['moulinets', 'Moulinet'], ...(S.rig === 'aimant' ? [] : [['hamecons', 'Hameçon']]), ...({ leurre: [['leurres', 'Leurre']], mouche: [['mouches', 'Mouche']], bouchon: [['appats', 'Appât']] }[S.rig] || [])].reverse();
    for (const [t, n] of L) { const K = Object.keys(Mat.TOUT[t]).filter(k => Mat.a(t, k)); if (K.length < 2) continue; B.append(el('p', '', n)); const g = el('div'); for (const k of K) { const b = bou(Mat.TOUT[t][k].n + (t === 'appats' && k !== 'pain' ? ' ×' + S.app[k] : ''), () => { S.eq[t] = k; FP.equipe(); save(); Snd.hook(); materiel(); }); b.setAttribute('aria-pressed', S.eq[t] === k); g.append(b); } B.append(g); }
  }
  return { ouvre, ferme, pas, materiel, ouEst, get qui() { return qui; }, lie(m) { monde = m; } };
})();
window.Boutique = Boutique;
