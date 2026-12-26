// La balade : marcher, parler, ouvrir des coffres, conduire, flotter, et s'arrêter pêcher où l'on veut
const Monde = (() => {
  const $ = i => document.getElementById(i), { S, save, say, buzz } = FP, { cam, scene } = W, CALM = matchMedia('(prefers-reduced-motion:reduce)').matches, wr = v => Math.atan2(Math.sin(v), Math.cos(v)), V = () => new V3(), a = V(), b = V();
  const heros = Perso.faire({ sac: '#ff7a3c', gilet: '#e8c25a', haut: '#ff5140', chapeau: '#28b7a8' }); scene.add(heros); const ombre = new T3.Mesh(new T3.CircleGeometry(.42, 18).rotateX(-Math.PI / 2), new T3.MeshBasicMaterial({ color: '#0d2a4a', transparent: true, opacity: .28, depthWrite: false })); scene.add(ombre);
  const P = { x: 1.4, y: 1, z: 13, ry: 0, v: 0, sol: 1 }, C_ = { y: 0, p: 1.06, d: 40, z: 1, v: 1, ax: 0, az: 0 }; if (S.pos) [P.x, P.z, P.ry] = S.pos;
  let mode = 'marche', veh = null, gl = null, ici = '', T = 0, simA = 0, bakeP = { x: 1e6, z: 0, id: '' }, cib = null, eauDev = null, parle = null, pasT = 0, sauve = 5, dernier = null;

  // ---------- les gens ----------
  const vers = (x, z, tx, tz) => Math.atan2(x - tx, z - tz), rive = (x, z, tx, tz, m = -1.1) => { const l = Math.hypot(tx - x, tz - z); for (let i = 0; i < l * 2; i++) { if (lake(x, z) > m) break; x += (tx - x) / l * .5; z += (tz - z) / l * .5; } return [x, z]; };
  const rod = () => Perso.Atelier().c(.012, .03, 2.7, '#c98f52', [0, 1.3, 0], 0, 6).c(.036, .036, .3, '#2b3050', [0, .05, 0], 0, 8).c(.05, .05, .07, '#ffc42e', [.05, .2, 0], [0, 0, 1.57], 8).fin(1.6);
  const L = []; function gens(id, n, x, z, ry, look, o) { const g = Perso.faire(look); g.scale.setScalar(.92); const y = sol(x, z); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); if (o.peche) { const r = rod(); r.position.set(0, -.42, 0); r.rotation.x = -2.2; g.userData.bd.add(r); const f = Perso.Atelier().s(.07, '#ff4f3d', [0, .03, 0]).s(.071, '#fff', [0, 0, 0], [1, .7, 1]).fin(1.6); const fx = x - Math.sin(ry) * 5, fz = z - Math.cos(ry) * 5; f.position.set(fx, 0, fz); scene.add(f); o.flot = f; } Ile.heurte(x, z, .35); L.push({ id, n, x, z, y, ry, g, ...o }); }
  { const au = (x, z, tx, tz) => { const [u, v] = rive(x, z, tx, tz); return [u, v, vers(u, v, tx, tz)]; }, dvt = (x, z, ry, u, v) => [...Lieux.loc(x, z, ry, u, v), ry + Math.PI]; let q;
    // les marchands, derrière leur comptoir
    gens('mado', 'Mado', .75, 52.25, 3.64, { coiffe: 'rien', long: 1, cheveux: '#d8502c', haut: '#28b7a8', tablier: '#fff1cf', gros: 1.1 }, { shop: 'mado', bla: ['Bienvenue chez Mado ! Je vends tout ce qui pique, tout ce qui mouline, et je rachète ta pêche.', 'Au fond du lac ça grouille. Mets un bouchon, un ver, et attends que ça plonge.', 'Un float tube et tu passes de l’autre côté du lac. Il paraît qu’il y a un coffre sur le petit îlot.'] });
    gens('pistache', 'Pistache', 19.75, 56, 2.54, { coiffe: 'cap', chapeau: '#4fae6a', poil: 'moustache', cheveux: '#2b2020', haut: '#4fae6a', bas: '#2f7a4a' }, { shop: 'pistache', bla: ['Une voiture, ça se mérite. La mienne démarre une fois sur une.', 'Prends la route du Canyon avec une bonne batterie de casseroles. Je plaisante. Prends des freins.'] });
    gens('bigorneau', 'Capitaine Bigorneau', 22.7, 208.25, 1.94, { coiffe: 'marin', poil: 'barbe', cheveux: '#f4f4f8', haut: '#3f7be0', gros: 1.18 }, { shop: 'bigorneau', bla: ['Ohé ! La mer fait tout le tour, et elle est pleine. Il te faut un bateau.', 'Au sud, l’Île du Phare et le grand large. Thons, espadons, et des choses à tentacules.', 'À l’ouest, l’Île Pas Normale. J’y suis allé une fois. J’en suis revenu deux.'] });
    gens('vase', 'Mémé Vase', ...dvt(-139, 66, 2.3, 1.2, 3), { coiffe: 'bonnet', chapeau: '#6a3f8f', long: 1, cheveux: '#d9d9e4', haut: '#6d8a3a', lunettes: 1 }, { shop: 'vase', bla: ['Mes appâts sentent fort ? C’est le but, mon petit.', 'Les silures adorent mon fromage. Moi aussi, d’ailleurs.', 'La Grotte Chuchote est fermée à clé. La clé dort dans un coffre, sur l’îlot du Lac du Réveil.'] });
    gens('yeti', 'Yéti', ...dvt(-66, -168, -2.5, 1.4, 3.3), { coiffe: 'bonnet', chapeau: '#3f7be0', poil: 'barbe', cheveux: '#eef4ff', peau: '#bcd6f2', haut: '#eaf4ff', bas: '#cfe0f4', gros: 1.3 }, { shop: 'yeti', bla: ['Froid ? Quel froid ?', 'Les ombles se tiennent au milieu, les lottes tout au fond. Trente mètres. J’ai compté.'] });
    gens('asticot', 'El Asticot', ...dvt(170, -8, -2.3, 1.2, 3), { coiffe: 'paille', chapeau: '#e8502c', poil: 'moustache', cheveux: '#20140c', haut: '#ffb52e' }, { shop: 'asticot', bla: ['Bienvenido ! Ici tout pique : les cactus, les hameçons et la sauce.', 'L’arapaïma monte respirer à la surface. Vise les ronds, et accroche-toi.'] });
    // les pêcheurs du coin
    q = au(-9, 8, -9, -30); gens('gilou', 'Papi Gilou', ...q, { coiffe: 'paille', chapeau: '#28b7a8', poil: 'moustache', cheveux: '#e8e8ee', haut: '#d8502c', gros: 1.1 }, { peche: 1, ou: 'lac', q: { k: 'breme', n: 1, or: 90, txt: 'Je rêve d’une brème depuis 1974. Elles vivent au fond. Tu m’en attrapes une ?', fin: 'Une brème ! Je vais l’appeler Josette.' }, bla: ['Avance sur le ponton et touche « Pêcher ». Le lac fait le reste.'] });
    q = au(74, 66, 90, 60); gens('zaza', 'Zaza', ...q, { coiffe: 'cap', chapeau: '#ff6fae', long: 1, cheveux: '#3a2418', haut: '#49c3f2' }, { peche: 1, ou: 'riviere', q: { k: 'barbeau', n: 1, or: 130, txt: 'Paraît qu’il y a des barbeaux au fond de la Zigzague. Prouve-le-moi.', fin: 'Quelle moustache ! Je te dois un barbeau et des excuses.' }, bla: ['Dans le courant, garde la canne penchée contre le poisson. Il déteste ça.'] });
    q = au(-136, 98, -190, 72); gens('momo', 'Momo la Grenouille', ...q, { coiffe: 'bonnet', chapeau: '#7fe05a', haut: '#3f7a3a', bas: '#5a4a2c' }, { peche: 1, ou: 'marais', q: { k: 'tanche', n: 1, or: 160, app: ['fromage', 5], txt: 'Il me faut une tanche. Elle soigne les autres, et j’ai mal au dos.', fin: 'Je me sens déjà mieux !' }, bla: ['Ici, plus ça sent, plus ça mord.'] });
    q = au(-112, -178, -80, -212); gens('bjorn', 'Björn', ...q, { coiffe: 'bonnet', chapeau: '#ff5140', poil: 'barbe', cheveux: '#e8a040', haut: '#3f5fb8', gros: 1.15 }, { peche: 1, ou: 'glace', q: { k: 'omble', n: 2, or: 260, txt: 'Deux ombles chevaliers, et je te raconte comment j’ai perdu mon orteil.', fin: 'C’était un glaçon. Merci pour le poisson !' }, bla: ['Si ta ligne gèle, chante. Ça ne sert à rien mais ça réchauffe.'] });
    gens('rosalie', 'Rosalie, la garde', 137, 11.5, -2.3, { coiffe: 'cap', chapeau: '#8a5a34', long: 1, cheveux: '#c8662c', haut: '#b98a5a', bas: '#6d5a3a' }, { q: { k: 'sandre', n: 1, or: 0, porte: 'canyon', txt: 'Le Canyon est fermé aux promeneurs. Rapporte-moi un sandre de la Zigzague, au fond, à l’appât, et je t’ouvre.', fin: 'Un vrai de vrai. Allez, je t’ouvre le portail !' }, bla: ['Bonne route ! Et ne nourris pas les cactus.'] });
    q = au(190, -20, 192, -60); gens('pepe', 'Pépé Cactus', ...q, { coiffe: 'paille', chapeau: '#ff7a3c', peau: '#e0a070', poil: 'moustache', cheveux: '#cfcfd8', haut: '#4fae6a' }, { peche: 1, ou: 'canyon', q: { k: 'tilapia', n: 3, or: 320, txt: 'Trois tilapias pour ma soupe. Le maïs les rend fous.', fin: 'Reste dîner. Non ? Tant pis pour toi.' }, bla: ['Je suis assis sur un cactus depuis midi. On s’habitue.'] });
    q = au(190, 100, 200, 140); gens('coralie', 'Coralie', ...q, { coiffe: 'rien', long: 1, cheveux: '#ff8a4a', peau: '#a86a44', haut: '#ff5fa8', bas: '#49c3f2', bottes: '#a86a44' }, { peche: 1, ou: 'lagon', q: { k: 'perroquet', n: 2, or: 300, txt: 'Deux poissons-perroquets, un pour chaque oreille. Ne pose pas de question.', fin: 'Ils me vont trop bien.' }, bla: ['Quand la carangue attaque, ne discute pas. Laisse filer.'] });
    { const k = Lieux.quais.port, [x, z] = Lieux.loc(k.x, k.z, k.ry, .7, -k.l + 7); gens('loic', 'Loïc', x, z, k.ry - 1.57, { coiffe: 'bonnet', chapeau: '#ffc928', poil: 'barbe', cheveux: '#5a3420', haut: '#ffc928', bas: '#ffc928' }, { peche: 1, ou: 'mer', q: { k: 'maquereau', n: 3, or: 210, txt: 'Trois maquereaux. C’est pour un ami. L’ami, c’est moi.', fin: 'Mon ami te remercie beaucoup.' }, bla: ['Crevette pour la dorade, petit poisson pour le bar. Et du fromage pour les mouettes, jamais.'] }); }
    { const [x, z] = Lieux.loc(156, 366, 2.6, 2.4, 2.8); gens('fanal', 'Fanal, le gardien', x, z, 2.9, { coiffe: 'marin', poil: 'moustache', cheveux: '#9a9aa8', haut: '#2b3050' }, { ou: 'large', q: { k: 'thon', n: 1, or: 900, txt: 'Trente ans que je regarde passer les thons rouges. Attrape-m’en un. Un seul.', fin: 'Il est plus gros que ma cuisine. Merveilleux.' }, bla: ['La nuit, les poissons-lunes montent voir ma lampe.'] }); }
    q = au(-372, 140, -340, 160); gens('nebula', 'Nébula', ...q, { coiffe: 'rien', peau: '#8fe0c0', long: 1, cheveux: '#ff5fc8', haut: '#8f5cff', bas: '#2b3050', lunettes: 1 }, { peche: 1, ou: 'bizarre', q: { k: 'disco', n: 1, or: 1200, txt: 'Mon vaisseau n’a plus de musique. Il me faudrait un poisson-disco.', fin: 'Tss tss tss boum. Parfait. On décolle bientôt. Ou jamais.' }, bla: ['Je suis d’ici. Enfin, d’un autre ici.'] });
    q = au(-64, 112, -62, 128); gens('oscar', 'Oscar', ...q, { coiffe: 'cap', chapeau: '#2b3050', haut: '#6d8a3a', lunettes: 1 }, { peche: 1, ou: 'etang', q: { k: 'carpe', n: 1, or: 200, txt: 'Chut. Cet étang n’existe pas. Mais s’il existait, j’y voudrais une carpe koï.', fin: 'Quelle carpe ? Merci. Je n’ai rien dit.' }, bla: ['Il y a sept étangs secrets sur l’île. J’en ai trouvé un. C’est déjà bien.', 'On raconte que Sa Majesté Carpe d’Or passe d’un étang à l’autre. Du maïs, et de la patience.'] });
    q = au(91, -222, 94, -238); gens('luce', 'Luce', ...q, { coiffe: 'cap', chapeau: '#ffe94a', haut: '#8f5cff', cheveux: '#20243c', long: 1 }, { peche: 1, ou: 'grotte', q: { k: 'protee', n: 1, or: 1500, txt: 'Un protée. Tout au fond, tout blanc, tout vieux. Montre-le-moi, juste une fois.', fin: 'Il a peut-être cent ans. On va le remettre à l’eau, d’accord ?' }, bla: ['Parle doucement. L’écho répète tout, et il exagère.'] });
  }
  const nq = () => Object.keys(S.q).length;

  // ---------- véhicules ----------
  const tube = Lieux.tube(); tube.visible = false; scene.add(tube); let bat = null, auto = null;
  const QM = ['port', 'phare', 'bizarre'], amarre = k => { const q = Lieux.quais[k], [x, z] = Lieux.loc(q.x, q.z, q.ry, 2.7, -q.l + 3); return [x, z, q.ry]; };
  function garages() { if (Mat.a('divers', 'bateau') && !bat) { bat = Lieux.barque(); scene.add(bat); if (!S.bat) S.bat = amarre('port'); bat.position.set(S.bat[0], 0, S.bat[1]); bat.rotation.y = S.bat[2]; } if (Mat.a('divers', 'voiture') && !auto) { auto = Lieux.voiture(); scene.add(auto); if (!S.auto) S.auto = [14.5, 58, 1.2]; gare(...S.auto); } }
  const gare = (x, z, ry) => { S.auto = [x, z, ry]; auto.position.set(x, sol(x, z), z); auto.rotation.y = ry; };
  function appelle() { if (!auto) return; let m = null; for (const c of CHEMINS) for (let i = 0; i <= c.n; i++) { const x = c.o[i * 2], z = c.o[i * 2 + 1], d = Math.hypot(x - P.x, z - P.z); if (d > 4 && (!m || d < m[0])) m = [d, x, z]; } if (m && Math.abs(cote(P.x, P.z)) < 9999) { gare(m[1], m[2], vers(m[1], m[2], P.x, P.z)); say('Pouet pouet !', 1500, 'Elle t’attend sur le chemin, à ' + Math.round(m[0]) + ' m'); } }

  // ---------- commandes ----------
  let pince = 0; const pts = new Map(), stick = { id: null, x: 0, y: 0, dx: 0, dy: 0 }, keys = {}, cv = $('c'), joy = $('joy'), libre = () => mode === 'marche' && !Menu.ouvert();
  cv.addEventListener('pointerdown', e => { if (FP.actif || mode !== 'marche') return; if (Menu.ferme()) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (stick.id === null && !pince) { Object.assign(stick, { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }); joy.hidden = false; joy.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; joy.firstElementChild.style.transform = ''; } else if (pts.size === 2) { const [u, v] = [...pts.values()]; pince = Math.hypot(u.x - v.x, u.y - v.y) || 1; pz = C_.z; stick.id = null; stick.dx = stick.dy = 0; joy.hidden = true; } }); let pz = 1;
  cv.addEventListener('wheel', e => { if (mode === 'marche' && !FP.actif) { e.preventDefault(); C_.z = clamp(C_.z * (1 + e.deltaY * .001), .6, 1.7); } }, { passive: false });
  cv.addEventListener('pointermove', e => { const q = pts.get(e.pointerId); if (!q || FP.actif) return; q.x = e.clientX; q.y = e.clientY; if (pince && pts.size > 1) { const [u, v] = [...pts.values()]; C_.z = clamp(pz * pince / Math.max(20, Math.hypot(u.x - v.x, u.y - v.y)), .6, 1.7); } else if (e.pointerId === stick.id) { let x = e.clientX - stick.x, y = e.clientY - stick.y; const l = Math.hypot(x, y), R = 54; if (l > R) { x *= R / l; y *= R / l; } stick.dx = x / R; stick.dy = y / R; joy.firstElementChild.style.transform = `translate(${x}px,${y}px)`; } });
  const lache = e => { pts.delete(e.pointerId); if (!pts.size) pince = 0; if (e.pointerId === stick.id) { stick.id = null; stick.dx = stick.dy = 0; joy.hidden = true; } }; for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, lache);
  const rien = () => { pts.clear(); pince = 0; stick.id = null; stick.dx = stick.dy = 0; joy.hidden = true; for (const k in keys) keys[k] = 0; }; addEventListener('blur', rien); document.addEventListener('visibilitychange', () => { rien(); garde(); });
  const TK = { KeyW: 'h', KeyZ: 'h', ArrowUp: 'h', KeyS: 'b', ArrowDown: 'b', KeyA: 'g', KeyQ: 'g', ArrowLeft: 'g', KeyD: 'd', ArrowRight: 'd' };
  addEventListener('keydown', e => { if (FP.actif || !libre() || e.target.tagName === 'INPUT') return; const k = TK[e.code]; if (k) { keys[k] = 1; e.preventDefault(); } if (e.code === 'KeyE') agir(); if (e.code === 'KeyF') pecher(); if (e.code === 'Space' && e.target.tagName !== 'BUTTON') { e.preventDefault(); agir() || pecher(); } }); addEventListener('keyup', e => { const k = TK[e.code]; if (k) keys[k] = 0; });
  $('act').onclick = () => { Snd.start(); agir(); }; $('pec').onclick = () => { Snd.start(); pecher(); }; $('flo').onclick = () => { Snd.start(); flotter(); }; $('mar').onclick = () => { Snd.start(); quitter(); };

  // ---------- se déplacer ----------
  const enMer = (x, z) => cote(x, z) < -1;
  function bloque(x, z) { // vrai si on ne peut pas y mettre les pieds
    if (veh === 'tube') return lake(x, z) < .4 || enMer(x, z) || !!surPlat(x, z) && surPlat(x, z).y < 1.6; if (veh === 'bateau') { if (Math.hypot(x, z) > 640) return true; for (let i = 0; i < 6; i++) { const an = i * 1.047, u = x + Math.cos(an) * 1.5, v = z + Math.sin(an) * 1.5; if (lake(u, v) < .5) return true; const p = surPlat(u, v); if (p && p.y < 1.7) return true; } return false; }
    const p = surPlat(x, z), g = ground(x, z); if (!p && g < -.42) return true; const h = p ? Math.max(p.y, g) : g; if (h - P.sol > (veh ? .62 : .55) && !(p && h - P.sol < .95)) return true; if (veh === 'auto' && !p && g < -.15) return true; return false;
  }
  function pousse(q, r) { for (const c of Ile.pres(q.x, q.z)) { const dx = q.x - c.x, dz = q.z - c.z, d = Math.hypot(dx, dz) || .01, R = c.r + r; if (d < R) { q.x += dx / d * (R - d); q.z += dz / d * (R - d); } } for (const k in Lieux.portails) { const p = Lieux.portails[k]; if (p.k > .5) continue; for (const [x, z, c] of p.cl) { const dx = q.x - x, dz = q.z - z, d = Math.hypot(dx, dz) || .01, R = c + r; if (d < R) { q.x += dx / d * (R - d); q.z += dz / d * (R - d); } } } }
  function bouge(dt) {
    let x = stick.dx + (keys.d ? 1 : 0) - (keys.g ? 1 : 0), y = -stick.dy + (keys.h ? 1 : 0) - (keys.b ? 1 : 0), m = Math.min(1, Math.hypot(x, y)); if (m < .14 || !libre()) m = 0;
    const vmax = veh === 'auto' ? 15 : veh === 'bateau' ? 14 : veh === 'tube' ? 3.6 : 6.2, cap = C_.y - Math.atan2(x, y); let dir = P.ry;
    if (m) { const d = wr(cap - P.ry), tour = veh === 'auto' ? 2.4 : veh === 'bateau' ? 1.7 : veh ? 3 : 11; P.ry += clamp(d, -tour * dt, tour * dt) * (veh === 'auto' ? Math.min(1, .35 + Math.abs(P.v) / 5) : 1); m *= veh ? Math.max(.25, Math.cos(d * .6)) : 1; } dir = P.ry;
    P.v += (m * vmax - P.v) * Math.min(1, dt * (veh === 'auto' ? 1.5 : veh === 'bateau' ? 1.1 : veh ? 2 : 10)); if (P.v < .02) P.v = 0;
    if (P.v) { const n = Math.ceil(P.v * dt / .25), s = P.v * dt / n; for (let i = 0; i < n; i++) { const dx = -Math.sin(dir) * s, dz = -Math.cos(dir) * s, q = { x: P.x + dx, z: P.z + dz }; if (veh !== 'bateau') pousse(q, veh === 'auto' ? 1 : .3); if (!bloque(q.x, q.z)) { P.x = q.x; P.z = q.z; } else if (!bloque(q.x, P.z)) { P.x = q.x; P.v *= .985; } else if (!bloque(P.x, q.z)) { P.z = q.z; P.v *= .985; } else { P.v *= .6; break; } if (!veh || veh === 'auto') P.sol = sol(P.x, P.z); } }
    const but = veh === 'tube' || veh === 'bateau' ? 0 : P.sol; P.y += (but - P.y) * Math.min(1, dt * 14);
    if (veh === 'auto') { auto.position.set(P.x, P.y, P.z); const f = sol(P.x - Math.sin(P.ry) * 1.3, P.z - Math.cos(P.ry) * 1.3), r = sol(P.x + Math.sin(P.ry) * 1.3, P.z + Math.cos(P.ry) * 1.3); auto.rotation.set(lerp(auto.rotation.x, clamp((f - r) / 2.6, -.5, .5), Math.min(1, dt * 8)), P.ry, Math.sin(T * 23) * .006 * Math.min(1, P.v), 'YXZ'); for (const w of auto.roues) w.rotation.x -= P.v * dt / .4; if (P.v > 5 && Math.random() < dt * 12) W.smoke(new V3(P.x + Math.sin(P.ry) * 1.7, P.y + .25, P.z + Math.cos(P.ry) * 1.7), 1, .12); }
    if (veh === 'tube' || veh === 'bateau') { const o = veh === 'tube' ? tube : bat, h = Math.sin(T * 1.7) * .03; o.position.set(P.x, h, P.z); o.rotation.set((veh === 'bateau' ? Math.min(.13, P.v * .01) : 0) + Math.sin(T * 1.3) * .02, P.ry, Math.sin(T * 1.1) * .025, 'YXZ'); if (P.v > .6) { const q = veh === 'bateau' ? 2.3 : .7, w = P.v / vmax, sx = P.x + Math.sin(P.ry) * q, sz = P.z + Math.cos(P.ry) * q; W.drop(sx, sz, .3 + w * .3, .5 * w); if (veh === 'bateau' && Math.random() < dt * 40 * w) W.spray(sx + rnd(-.3, .3), .05, sz + rnd(-.3, .3), 2, 1.2 + w * 1.4, .9, .08); } }
    else if (!veh && P.v > 1) { if ((pasT -= dt * P.v) < 0) { pasT = 1.9; const p = surPlat(P.x, P.z); Snd.pas(p ? 1 : 0); if (!p && P.v > 4 && !CALM) W.smoke(new V3(P.x, P.y + .06, P.z), 1, .07); } }
  }

  // ---------- ce qu'on peut faire ici ----------
  function autour() {
    cib = null; let m = 9; const vu = (d, r, o) => { if (d < r && d / r < m) { m = d / r; cib = o; } }; const D = (x, z) => Math.hypot(P.x - x, P.z - z);
    if (!veh) { for (const n of L) vu(D(n.x, n.z) * .8, n.shop ? 3.2 : 2.4, { t: 'npc', n, txt: n.shop ? 'Boutique' : 'Parler' }); for (const c of Lieux.coffres) if (!c.pris) vu(D(c.x, c.z), 2.1, { t: 'cof', c, txt: 'Ouvrir' }); const g = Lieux.portails.grotte; if (!g.ouvert) vu(D(g.x, g.z), 3.4, { t: 'por', txt: S.cle ? 'Ouvrir' : 'Regarder' }); if (auto) vu(D(S.auto[0], S.auto[1]), 3.6, { t: 'auto', txt: 'Conduire' }); if (bat) vu(D(S.bat[0], S.bat[1]), 5.2, { t: 'bat', txt: 'Embarquer' }); }
    else if (veh === 'auto') cib = P.v < 4 ? { t: 'sort', txt: 'Descendre' } : null; else { const t = P.v < 5 && terre(veh === 'bateau' ? 7 : 4.6); if (t) cib = { t: 'sort', txt: 'Accoster', p: t }; }
    eauDev = null; if (veh !== 'auto' && P.v < (veh ? 4 : 9)) eauDev = devant();
    const fl = !veh && eauDev && Mat.a('divers', 'tube') && !enMer(eauDev.ex, eauDev.ez);
    put('act', cib ? cib.txt : '', v => { $('act').hidden = !v; $('act').textContent = v; }); put('pec', !!eauDev, v => { $('pec').hidden = !v; }); put('flo', !!fl, v => { $('flo').hidden = !v; });
  }
  let hud = {}; const put = (k, v, f) => { if (hud[k] !== v) { hud[k] = v; f(v); } };
  // y a-t-il de l'eau là où l'on regarde ? On cherche aussi un peu sur les côtés
  function devant() {
    let B = null; for (const s of [0, .35, -.35, .7, -.7, 1.1, -1.1]) { const h = P.ry + s, dx = -Math.sin(h), dz = -Math.cos(h); let q = 0; for (; q < 8; q += .4) { const x = P.x + dx * q, z = P.z + dz * q; if (lake(x, z) > .5 && !surPlat(x, z)) break; } if (q >= 8) continue; let l = 0; for (let r = q + 1; r < q + 16; r += 1.5) { if (lake(P.x + dx * r, P.z + dz * r) < .8) break; l = r - q; } if (l < 6) continue; const n = l - Math.abs(s) * 7 - q * .5; if (!B || n > B.n) B = { n, h, q, ex: P.x + dx * (q + 3), ez: P.z + dz * (q + 3) }; } return B;
  }
  function terre(R) { let B = null; for (let r = 1; r <= R; r += .6) for (let i = 0; i < 16; i++) { const an = i * .3927, x = P.x + Math.cos(an) * r, z = P.z + Math.sin(an) * r, p = surPlat(x, z), g = ground(x, z); if (p ? p.y < 1.7 : g > .12 && g < 2.2) { if (Ile.pres(x, z).some(c => Math.hypot(c.x - x, c.z - z) < c.r + .35)) continue; return [x, z]; } } return B; }

  function agir() {
    if (!cib || !libre()) return false; const c = cib; buzz(12); rien();
    if (c.t === 'npc') { parle = c.n; P.v = 0; P.ry = vers(P.x, P.z, c.n.x, c.n.z); if (!c.n.peche) c.n.g.rotation.y = vers(c.n.x, c.n.z, P.x, P.z); Snd.notch(3); Menu.dialogue(c.n); }
    else if (c.t === 'cof') coffre(c.c);
    else if (c.t === 'por') { if (S.cle) { ouvre('grotte'); say('CLAC !', 1500, 'La Grotte Chuchote est ouverte'); Snd.win(1); } else { say('Fermé à clé', 1700, 'Quelqu’un doit bien savoir où est la clé'); Snd.boing(); } }
    else if (c.t === 'auto') { veh = 'auto'; P.x = S.auto[0]; P.z = S.auto[1]; P.ry = S.auto[2]; P.sol = sol(P.x, P.z); P.v = 0; heros.visible = false; Snd.thud(); }
    else if (c.t === 'bat') { veh = 'bateau'; P.x = S.bat[0]; P.z = S.bat[1]; P.ry = S.bat[2]; P.v = 0; P.y = 0; Snd.splash(.4); }
    else if (c.t === 'sort') { const v = veh; if (v === 'auto') { S.auto = [P.x, P.z, P.ry]; veh = null; let q = null; for (const [u, w] of [[-1.9, 0], [1.9, 0], [0, 2.8], [0, -2.8]]) { const [x, z] = Lieux.loc(P.x, P.z, P.ry, u, w); if (!bloque(x, z)) { q = [x, z]; break; } } if (q) [P.x, P.z] = q; } else { if (v === 'bateau') S.bat = [P.x, P.z, P.ry]; else tube.visible = false; veh = null;[P.x, P.z] = c.p; Snd.splash(.3); } P.sol = P.y = sol(P.x, P.z); P.v = 0; heros.visible = true; Snd.thud(); garde(); }
    autour(); return true;
  }
  function flotter() { if (!libre() || !eauDev || veh) return; const q = eauDev; rien(); veh = 'tube'; P.x = q.ex; P.z = q.ez; P.ry = q.h; P.y = 0; P.v = 0; tube.visible = true; Snd.splash(.8); W.spray(P.x, .05, P.z, 16, 2.6, 1.4, .09); autour(); }
  function ouvre(k) { const p = Lieux.portails[k]; p.ouvert = 1; if (!S.port.includes(k)) S.port.push(k); FP.confetti(24); save(); }
  const TRESOR = [['cle'], [90, 'ver', 10], [260, 'larve', 6], [140, 'fromage', 8], [240, 'mais', 15], [120, 'asticot', 15], [200, 'crevette', 12], [220, 'vif', 8], [280, 'vif', 10], [420, 'larve', 6], [600, 'paillettes', 6], [500, 'larve', 10], [110, 'mais', 12], [260, 'crevette', 12]];
  function coffre(c) { c.pris = 1; S.cof.push(c.i); const t = TRESOR[c.i]; W.stars({ x: c.x, y: sol(c.x, c.z) + 1, z: c.z }, 16, .2); Snd.win(1); buzz([20, 30, 40]); if (t[0] === 'cle') { S.cle = 1; Mat.gagne(60); say('Une vieille clé !', 2600, 'Et 60 pièces. Elle sent la grotte.'); } else { Mat.gagne(t[0]); S.app[t[1]] = (S.app[t[1]] || 0) + t[2]; say('+' + t[0] + ' pièces', 2400, t[2] + ' × ' + Mat.APPATS[t[1]].n.toLowerCase()); } FP.confetti(20); save(); }

  // ---------- passer de la balade à la pêche : la caméra glisse, rien ne coupe ----------
  function pecher() {
    if (!libre() || !eauDev || FP.actif) return; rien(); const q = eauDev; let x = P.x, z = P.z, h = q.h, y; Menu.ferme(); buzz(15);
    if (veh === 'tube') y = 1.25; else if (veh === 'bateau') y = 2.05; else {
      const p = surPlat(P.x, P.z); if (p && p.p.x === 0 && p.p.z === 1.05 && Math.abs(wr(h)) < 1.2) { x = 0; z = 0; h = 0; } else { const r = Math.max(0, q.q - (p ? 2 : .9)); x += -Math.sin(h) * r; z += -Math.cos(h) * r; if (p && q.q < 1.7) { const u = P.x + Math.sin(h) * (1.7 - q.q), v = P.z + Math.cos(h) * (1.7 - q.q); if (surPlat(u, v)) { x = u; z = v; } } }
      y = Math.max(.45, sol(x, z)) + 1.63;
    }
    Lieux.pontY = veh === 'bateau' ? .1 : undefined; if (!veh) { P.x = x; P.z = z; P.sol = P.y = sol(x, z); } P.ry = h; P.v = 0; mode = 'glisse'; document.body.dataset.mode = 'glisse'; W.bakeFaire(x, z, cache());
    gl = { t: 0, d: CALM ? .05 : 1.55, a: vise.clone(), b: new V3(x, y, z), y: wr(h + .06), pf: .17, p: C_.p, D: C_.d, vers: 1, x, z, h, oy: y }; Snd.whoosh(.35);
  }
  function quitter() { if (!FP.sort()) return; const [q, yw, pt] = FP.cam0, b_ = q.clone(); mode = 'glisse'; document.body.dataset.mode = 'glisse'; P.ry = wr(yw); P.v = 0; C_.ax = C_.az = 0; const vis = heros.visible; vue(0, 1); heros.visible = vis; gl = { t: 0, d: CALM ? .05 : 1.25, a: vise.clone(), b: b_, y: wr(yw), pf: -pt, p: C_.p, D: C_.d, vers: 0 }; glisse(1); Snd.whoosh(.25); garde(); }
  // le zoom : la caméra descend en tournant autour du personnage jusque dans ses yeux (k de 0, en haut, à 1)
  const zv = V(); function glisse(k) { const u = 1 - k, d = gl.D * Math.pow(u, 2.3), w = smooth(0, 1, k); zv.lerpVectors(gl.a, gl.b, smooth(0, .75, k)); const p = lerp(gl.p, gl.pf, smooth(.12, .95, k)), y = gl.y * smooth(.05, .8, k), sy = sol(zv.x + Math.sin(y) * d * Math.cos(p), zv.z + Math.cos(y) * d * Math.cos(p)); pose(zv.x, zv.y, zv.z, y, p, d, lerp(FD, W.fov, w)); if (cam.position.y < sy + .4 && d > .5) { cam.position.y = sy + .4; W.sync(); } montre(d > 1.7); }
  const cache = () => [heros, ombre, tube, Coins.g, Gear.lure, Gear.line, ...(bat ? [bat] : []), ...L.map(n => n.g), ...L.filter(n => n.flot).map(n => n.flot), ...Lieux.poses];
  // silhouette claire quand un toit ou un mur cache le personnage
  { const m = new T3.MeshBasicMaterial({ color: '#fff', depthFunc: T3.GreaterDepth, depthWrite: false }), l = []; heros.traverse(o => { if (o.isMesh) { o.renderOrder = 3; if (o.material.side !== T3.BackSide) l.push(o); } }); for (const o of l) { const k = new T3.Mesh(o.geometry, m); k.renderOrder = 2; o.add(k); } }
  // pastilles au-dessus des gens : boutique ou service à rendre
  const pastille = (c, f) => { const v = document.createElement('canvas'); v.width = v.height = 96; const g = v.getContext('2d'); g.beginPath(); g.arc(48, 42, 34, 0, 7); g.moveTo(36, 70); g.lineTo(48, 93); g.lineTo(60, 70); g.fillStyle = c; g.strokeStyle = '#16213f'; g.lineWidth = 7; g.lineJoin = 'round'; g.fill(); g.stroke(); g.beginPath(); g.arc(48, 42, 31, 0, 7); g.fill(); f(g); const t = new T3.CanvasTexture(v); t.colorSpace = T3.SRGBColorSpace; return new T3.SpriteMaterial({ map: t, depthTest: false }); };
  const PA = { shop: pastille('#ffc928', g => { g.fillStyle = '#16213f'; g.beginPath(); g.moveTo(30, 34); g.lineTo(66, 34); g.lineTo(62, 62); g.lineTo(34, 62); g.fill(); g.lineWidth = 5; g.beginPath(); g.arc(48, 34, 10, 3.14, 0); g.stroke(); }), q: pastille('#ff5140', g => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect ? g.roundRect(42, 19, 12, 28, 5) : g.rect(42, 19, 12, 28); g.fill(); g.beginPath(); g.arc(48, 58, 7, 0, 7); g.fill(); }) };
  for (const n of L) { const k = n.shop ? 'shop' : n.q ? 'q' : 0; if (k) { n.pa = new T3.Sprite(PA[k]); n.pa.renderOrder = 12; n.pa.visible = false; scene.add(n.pa); } }
  function reperes(non) { for (const n of L) if (n.pa) { const v = !non && n.g.visible && !(n.q && S.q[n.q.k + n.id]); n.pa.visible = v; if (v) { n.pa.position.set(n.x, n.y + 3.9 + Math.sin(T * 3 + n.x) * .12, n.z); n.pa.scale.setScalar(1.7); } } }
  function montre(v) { heros.visible = v && veh !== 'auto'; ombre.visible = v && !veh; }
  function marche() { mode = 'marche'; document.body.dataset.mode = 'marche'; hud = {}; montre(1); P.sol = P.y = sol(P.x, P.z); garages(); vue(0, 1); Menu.or(); }

  // vue de dessus : le nord reste en haut, comme sur la carte ; les arbres se baissent devant le personnage
  const vise = V(), FD = 34, PB = 1.06, TAN = Math.tan(FD * Math.PI / 360), cote_ = () => { const r = W.w / W.h, v = C_.v * C_.z; return Math.max(12.5 / r, 18) * v / 2 / TAN; };
  function pose(x, y, z, yaw, p, d, fov) { // caméra en orbite autour d'un point
    const c = Math.cos(p); cam.position.set(x + Math.sin(yaw) * c * d, y + Math.sin(p) * d, z + Math.cos(yaw) * c * d); cam.rotation.set(-p, yaw, 0, 'YXZ'); cam.fov = fov; EYE.copy(cam.position); LK.lkD.value = Math.max(0, d - 14); const k = grand = smooth(4, 26, d); LK.lkN.value = k * (Look.id === 'nuit' ? .4 : 1); LK.lkJ.value.set(x, z, veh === 'bateau' || veh === 'tube' ? 0 : k); W.sync(); for (const o of Lieux.dome) o.visible = d < 6 || Math.hypot(P.x - 95, P.z + 238) > 33;
    // ce que la caméra voit au sol, pour n'envoyer que ça
    const f = fov * Math.PI / 360; if (p - f > .3) { const h = Math.sin(p) * d + 3, r = W.w / W.h; H_.x = Math.tan(f) * d * r * 1.35 + 5; H_.n = h / Math.tan(p - f) - c * d + 5; H_.s = Math.max(4, c * d - h / Math.tan(Math.min(1.55, p + f))) + 11; vuH = H_; } else vuH = null;
  }
  let grand = 1; const H_ = { x: 0, n: 0, s: 0 }; let vuH = null, pTir = PB;
  function vue(dt, net) {
    const k = net ? 1 : 1 - Math.exp(-dt * 3.2), vv = veh === 'bateau' ? 1.55 : veh === 'auto' ? 1.4 : veh ? 1.15 : 1, av = Math.min(4.5, P.v * .42); C_.v += (vv - C_.v) * k; C_.ax += (-Math.sin(P.ry) * av - C_.ax) * k; C_.az += (-Math.cos(P.ry) * av - C_.az) * k; C_.d = net ? cote_() : C_.d + (cote_() - C_.d) * Math.min(1, dt * 8);
    const y = Math.max(P.y, 0) + 1; vise.x = P.x + C_.ax; vise.z = P.z + C_.az; vise.y = net ? y : vise.y + (y - vise.y) * Math.min(1, dt * 7);
    // une falaise ou un toit devant ? la caméra se redresse
    let p = PB; for (; p < 1.5; p += .11) { let ok = 1; const c = Math.cos(p), s = Math.sin(p); for (let q = 2; q < 26; q += 2) if (sol(P.x, P.z + c * q) > P.y + 1 + s * q) { ok = 0; break; } if (ok) break; } pTir = p; C_.p += (Math.min(p, 1.5) - C_.p) * (net ? 1 : Math.min(1, dt * 2.5)); pose(vise.x, vise.y, vise.z, 0, C_.p, C_.d, FD);
  }

  // ---------- lieux et climat ----------
  // le temps passe sur les eaux ordinaires ; les coins à fort caractère gardent leur lumière
  const JOURNEE = [['jour', 250], ['couchant', 110], ['nuit', 130], ['brume', 80], ['jour', 220], ['orage', 90]], TOTAL = JOURNEE.reduce((s, q) => s + q[1], 0); let heure = S.heure ?? 20;
  const temps = () => { let h = heure % TOTAL; for (const [k, d] of JOURNEE) { if (h < d) return k; h -= d; } return 'jour'; };
  const ambiance = () => { const p = FP.actif ? EYE : P, k = zone(p.x, p.z), i = zinfo(k === 'mer' ? 'mer' : k); return i.amb === 'jour' ? temps() : i.amb; };
  function climat(net) { if (S.amb !== 'auto') return; const id = ambiance(); if (id !== Look.id) { Look.vers(id, net ? 1.5 : 5); S.ai = id; } }
  function lieu() {
    const k = zone(P.x, P.z); if (k === ici) return; ici = k; if (k === 'campagne' || k === 'mer' && cote(P.x, P.z) > -30) { climat(); return; } const z = zinfo(k), neuf = !S.vues.includes(k); if (neuf) { S.vues.push(k); Mat.gagne(25); Snd.win(0); save(); } Menu.lieu(z.n, neuf ? 'Nouveau coin ! +25 pièces' : z.d); climat();
  }

  function etapes(dt) { // travaux de fond, étalés d'une image à l'autre
    const c = cam.position, x = FP.actif ? EYE.x : P.x, z = FP.actif ? EYE.z : P.z; a.set(0, 0, -1).applyQuaternion(cam.quaternion); Ile.maj(x, z, vuH ? 9 : Math.atan2(-a.x, -a.z), FP.actif, 0, FP.actif ? null : vuH); reperes(FP.actif || mode !== 'marche'); Lieux.step(dt, x, z);
    if (Look.pas(dt) && !FP.actif) bakeP.id = ''; W.bakePas(); if (!FP.actif && mode === 'marche' && ((x - bakeP.x) ** 2 + (z - bakeP.z) ** 2 > 3600 || bakeP.id !== Look.id && !Look.enCours)) { bakeP = { x, z, id: Look.id }; let q = null; for (let r = 0; r < 60 && !q; r += 12) for (let i = 0; i < 8; i++) { const u = x + Math.cos(i * .785) * r, v = z + Math.sin(i * .785) * r; if (lake(u, v) > 4) { q = [u, v]; break; } } W.bakeFaire(q ? q[0] : x, q ? q[1] : z, cache()); }
    for (const n of L) { const d = (n.x - x) ** 2 + (n.z - z) ** 2, v = d < 3600; n.g.visible = v; n.g.scale.setScalar(.92 + .5 * (FP.actif ? 0 : grand)); if (n.flot) { n.flot.visible = v; n.flot.position.y = Math.sin(T * 2 + n.x) * .03 - .01; n.flot.rotation.z = Math.sin(T * 1.6 + n.z) * .12; } if (v && d < 1600) Perso.anime(n.g, dt, 0, n.peche ? 'peche' : d < 60 && parle !== n && !n.shop ? 'coucou' : 'marche'); }
  }
  // la boucle : appelée à chaque image, avant la pêche
  function avant(dt, peche) {
    T += dt; heure += dt; if ((sauve -= dt) < 0) { sauve = 3; climat(); if (!peche) garde(); } Menu.pas(dt);
    if (peche) { if (veh) { const o = veh === 'bateau' ? bat : tube; o.position.y = Math.sin(T * 1.7) * .03; } etapes(dt); return; }
    if (mode === 'glisse' && gl) {
      gl.t += dt; const q = Math.min(1, gl.t / gl.d), k = q * q * (3 - 2 * q); glisse(gl.vers ? k : 1 - k); etapes(dt); decor(dt);
      if (gl.t >= gl.d) { const g = gl; gl = null; if (g.vers) { mode = 'peche'; document.body.dataset.mode = 'peche'; LK.lkD.value = LK.lkN.value = 0; LK.lkJ.value.z = 0; vuH = null; montre(0); FP.entre(g.x, g.oy, g.z, g.h); if (veh) (veh === 'bateau' ? bat : tube).rotation.set(0, g.h, 0); } else marche(); } return;
    }
    bouge(dt); if (heros.visible) { heros.position.set(P.x, P.y - (veh === 'tube' ? .72 : veh === 'bateau' ? .42 : 0) + (veh ? Math.sin(T * 1.7) * .03 : 0), P.z); if (veh === 'bateau') { heros.position.x += Math.sin(P.ry) * .9; heros.position.z += Math.cos(P.ry) * .9; } heros.rotation.y = P.ry; heros.scale.setScalar(1.05 + .5 * grand); ombre.scale.setScalar(1 + .5 * grand); Perso.anime(heros, dt, veh ? 0 : P.v / 6.2, veh === 'bateau' ? 'barre' : veh ? 'assis' : 'marche'); ombre.position.set(P.x, P.y + .03, P.z); }
    vue(dt); lieu(); if ((hudT -= dt) < 0) { hudT = .12; autour(); } etapes(dt); decor(dt);
  }
  let hudT = 0;
  function decor(dt) { W.deco(dt, null); W.drip(dt); if (P.x * P.x + (P.z + 30) ** 2 < 1e4) Vivant.step(dt, veh ? [{ x: P.x, z: P.z, r: 1, vx: 0, vz: 0, v: P.v, peur: 2 }] : []); if (veh === 'bateau' || veh === 'tube') { simA = Math.min(.05, simA + dt); while (simA > 1 / 60) { simA -= 1 / 60; W.stepSim(P.x - Math.sin(P.ry) * 2, P.z - Math.cos(P.ry) * 2); } } Snd.run(dt, 0, 0, 0, veh === 'bateau' ? P.v * .25 : 0, 0); Snd.moteur(veh === 'bateau' ? .35 + P.v / 14 : veh === 'auto' ? .25 + P.v / 15 : 0); }
  function garde() { if (veh !== 'tube' && veh !== 'bateau') S.pos = [+P.x.toFixed(1), +P.z.toFixed(1), +P.ry.toFixed(2)]; if (veh === 'auto') S.auto = [P.x, P.z, P.ry]; S.heure = Math.round(heure % TOTAL); save(); }
  function debut() { for (const i of S.cof) { const c = Lieux.coffres[i]; if (c) { c.pris = 1; } } for (const k of S.port) Lieux.portails[k].ouvert = 1; if (S.pos && bloque(P.x, P.z) && ground(P.x, P.z) < -.4 && !surPlat(P.x, P.z)) { P.x = 1.4; P.z = 13; } P.sol = P.y = sol(P.x, P.z); const x = window.TEST && !window.BALADE ? 0 : P.x, z = window.TEST && !window.BALADE ? 0 : P.z; vue(0, 1); if (!x && !z) EYE.set(0, 2.55, 0); Ile.maj(x, z, P.ry, 0, 1); Lieux.voir(x, z); W.rive(999); }
  function prise(f, garde_) { Menu.objectif(); }
  // retrouver le bateau si on l'a laissé ailleurs
  function rappelle() { if (!bat) return; let m = null; for (const k of QM) { const q = amarre(k), d = Math.hypot(q[0] - P.x, q[1] - P.z); if (!m || d < m[0]) m = [d, q]; } S.bat = m[1]; bat.position.set(S.bat[0], 0, S.bat[1]); bat.rotation.y = S.bat[2]; }
  return { _v: v => { veh = v; if (v === 'tube') tube.visible = true; if (v === 'bateau') S.bat = [P.x, P.z, P.ry]; }, avant, marche, debut, prise, climat, ambiance, P, C: C_, L, ouvre, garages, appelle, rappelle, quitter, pecher, agir, rien, stick, heros, get cache() { return cache(); }, get veh() { return veh; }, get mode() { return mode; }, get cib() { return cib; }, get eauDev() { return eauDev; }, fini: () => { parle = null; }, temps, get bat() { return bat; }, get auto() { return auto; }, set heure(h) { heure = h; } };
})();
window.Monde = Monde;
