// Le bestiaire : tout ce qu'on peut attraper, ce qu'on a déjà vu et ce qu'il reste à trouver
const Bestiaire = (() => {
  const $ = i => document.getElementById(i), el = (t, c = '', x = '') => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  let S, onTry, pics = {}, queue = [], busy = 0; const open = () => !$('bes').hidden, ici = s => s.zo.filter(z => ICI[z]), L = Object.keys(SP).filter(k => !SP[k].unique), nb = () => L.filter(k => S.rec[k]).length;
  // portraits : le vrai modèle, photographié dans un coin du canevas puis recopié
  const sc = new THREE.Scene(), l = new THREE.DirectionalLight('#fff0c9', 1.9), cam = new THREE.PerspectiveCamera(24, 1, .05, 60), sil = new THREE.MeshBasicMaterial({ color: '#16213f', side: THREE.DoubleSide }); l.position.set(-1, 51.2, 1.6); l.target.position.set(0, 50, 0); sc.add(l, l.target, new THREE.HemisphereLight('#d9ecff', '#9a8fd0', 1.8));
  const BG = ['#bfe3f2', '#9fe3a4', '#8fc0ff', '#d9a4ff', '#ffd23a'];
  // une photo de n'importe quel modèle ; cadre : [x, y, z, taille] pour viser un morceau précis
  function cliche(G, fond, taille, marge = 1.14, cadre = null, noir = 0) {
    sc.environment = W.scene.environment; sc.environmentIntensity = .6; const R = W.R, px = Math.min(taille, W.w, W.h), e = R.domElement; G.position.y += 50; sc.add(G); G.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(G), q = b.getCenter(new V3()), z = b.getSize(new V3()); if (cadre) { q.set(cadre[0], 50 + cadre[1], cadre[2]); z.set(cadre[3], cadre[3], .6); }
    cam.position.set(q.x, q.y + (cadre ? .1 : .2), q.z + Math.max(z.x, z.y) * .5 / Math.tan(.2094) * marge + z.z / 2); cam.lookAt(q); const ov = sc.overrideMaterial, col = R.getClearColor(new THREE.Color()), al = R.getClearAlpha(), dpr = W.dpr; if (noir) sc.overrideMaterial = sil; W.lens(px, px); R.setRenderTarget(null); R.setViewport(0, 0, px, px); R.setScissor(0, 0, px, px); R.setScissorTest(true); R.setClearColor(fond, 1); R.clear(); R.render(sc, cam);
    const c = document.createElement('canvas'), n = Math.round(px * dpr); c.width = c.height = taille; c.getContext('2d').drawImage(e, 0, e.height - n, n, n, 0, 0, taille, taille);
    R.setScissorTest(false); R.setClearColor(col, al); sc.overrideMaterial = ov; sc.remove(G); R.setViewport(0, 0, W.w, W.h); W.lens(W.w, W.h); G.traverse(o => { if (o.isMesh && o.geometry.type === 'BufferGeometry') o.geometry.dispose(); }); return c;
  }
  function photo(k, known) {
    const id = k + (known ? 1 : 0); if (pics[id]) return pics[id]; const s = SP[k], G = new THREE.Group(), m = Fish.make(k); G.add(m); if (s.up) m.rotation.z = Math.PI / 2; if (s.t > 3) m.rotation.x = 1.05; Fish.face(m, .3, { open: .5, wide: .3, look: new V3(.2, .1, .8) }); G.rotation.y = s.up ? .3 : -.5; return pics[id] = cliche(G, BG[s.r], 300, 1.14, null, !known);
  }
  const put = (cv, k) => { const p = photo(k, !!S.rec[k]); cv.width = cv.height = 300; cv.getContext('2d').drawImage(p, 0, 0); };
  function work() { if (!queue.length || !open()) { busy = 0; return; } busy = 1; const t = performance.now(); do { const [cv, k] = queue.shift(); put(cv, k); } while (queue.length && performance.now() - t < 14 && !window.TEST); requestAnimationFrame(work); }
  const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); queue.push([e.target, e.target.dataset.k]); } if (!busy) work(); }, { rootMargin: '200px' });
  function list() {
    queue = []; $('bn').textContent = nb() + ' / ' + L.length; const box = $('bl'); box.replaceChildren();
    for (const f in FAM) { const ks = L.filter(k => SP[k].fa === f).sort((a, b) => SP[a].r - SP[b].r), h = el('h3', '', FAM[f]), g = el('div', 'gr'); h.append(el('span', '', ks.filter(k => S.rec[k]).length + ' / ' + ks.length)); for (const k of ks) { const b = el('button', (S.neuf || []).includes(k) ? 'nv' : ''), c = el('canvas'); b.dataset.r = SP[k].r; c.dataset.k = k; c.width = c.height = 8; b.append(c, el('span', S.rec[k] && S.rec[k].ho ? 'hl' : '', S.rec[k] ? SP[k].n : '???')); b.onclick = () => fiche(k); g.append(b); io.observe(c); } box.append(h, g); }
  }
  const nivF = s => clamp(Math.round(clamp(.74 + Math.sqrt(Math.sqrt(s.w[0] * s.w[1])) * .24 * s.f, .75, 1.62) * 5 - 3), 1, 5);
  function ou(s) { const Z = ici(s); if (!Z.length) return 'dans une eau que tu n’as pas encore trouvée.'; if (s.fe) return Z.map(z => ICI[z]).join(', ') + '. Au fond, avec l’aimant.'; const E = ['à la surface', 'entre deux eaux', 'au fond']; const A = { p: 'mie de pain', a: 'asticots', v: 'vers', m: 'maïs', f: 'petit poisson', c: 'crevettes', x: 'fromage qui pue', l: 'larves lumineuses', b: 'paillettes bizarres' }; return Z.map(z => ICI[z]).join(', ') + '. Il se tient ' + s.et.map(i => E[i]).join(' ou ') + '. Il raffole de : ' + [...s.ap].map(q => A[q]).join(', ') + '.' + (s.loin ? ' Il faut lancer à plus de ' + s.loin + ' m.' : '') + (s.am && s.zo.some(z => !FIXE[z]) ? ' Préfère : ' + s.am.map(i => Look.name(i).toLowerCase()).join(', ') + '.' : ''); }
  function fiche(k) {
    const s = SP[k], r = S.rec[k], box = $('bf'), back = el('button', 'rt'), cv = el('canvas'), fi = el('div', 'fi'); box.dataset.r = s.r; back.innerHTML = '<svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8"/></svg>'; back.append('Retour'); back.onclick = () => { box.hidden = true; }; put(cv, k);
    fi.append(el('h2', '', r ? s.n : '???'), el('b', 'ra', RAR[s.r])); if (r) fi.append(el('p', 'q', s.say));
    const br = el('div', 'br'); for (const [n, v, c] of [['Force', s.cp === 'lourd' ? 1 : nivF(s), '#ff5140'], ['Vitesse', s.v, '#49c3f2'], ['Sauts', Math.min(5, Math.round(s.jump * 5)), '#4fd06a']]) { const i = el('i'); i.style.setProperty('--v', v); i.style.setProperty('--c', c); i.setAttribute('role', 'img'); i.setAttribute('aria-label', v + ' sur 5'); br.append(el('span', '', n), i); } if (r) fi.append(br);
    if (r && s.cp) { const c = el('p', 'cp'); c.append(el('b', '', CAP[s.cp][0]), CAP[s.cp][1]); fi.append(c); }
    fi.append(el('p', '', (r ? 'Où : ' : 'Indice : ') + ou(s))); if (r) fi.append(el('p', '', 'Attrapé ' + r.n + ' fois. Ton record : ' + fmt(r.kg) + '.' + (r.ho ? ' Version holographique : ' + r.ho + '.' : '')));
    const go = el('button', 'go', r ? 'Le pêcher (triche)' : 'Tricher pour le voir'); go.onclick = () => { close(); onTry(k); }; fi.append(go); box.replaceChildren(back, cv, fi); box.hidden = false; box.scrollTop = 0;
  }
  const fmt = k => k < .01 ? Math.max(1, Math.round(k * 1000)) + ' g' : k < 1 ? Math.round(k * 1000) + ' g' : k >= 1000 ? (k / 1000).toFixed(2).replace('.', ',') + ' t' : k.toFixed(k < 10 ? 2 : 1).replace('.', ',') + ' kg';
  const badge = () => { const n = (S.neuf || []).length; $('nv').hidden = !n; $('nv').textContent = n; };
  function show() { $('bf').hidden = true; $('bes').hidden = false; list(); S.neuf = []; badge(); }
  function close() { $('bes').hidden = true; queue = []; io.disconnect(); }
  $('bx').onclick = close; addEventListener('keydown', e => { if (e.key === 'Escape' && open()) $('bf').hidden ? close() : $('bf').hidden = true; });
  return { init(s, t) { S = s; onTry = t; badge(); }, show, close, open, nb, total: L.length, fmt, badge, photo, cliche };
})();
