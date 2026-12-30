// Le grenier : un seul monde reste déplié à la fois. Ceux qu'on a quittés sont pliés (leurs formes, compressées) et rendus au téléphone,
// puis dépliés tels quels au retour : mêmes sommets, mêmes personnages, mêmes états. Rien n'est refait, rien ne change à l'image.
import { THREE } from './formes.js';
const SAIT = typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';
const passeur = (b, t) => new Response(b.stream().pipeThrough(t)), tasse = u => passeur(new Blob([u]), new CompressionStream('deflate-raw')).blob(), deplie = b => passeur(b, new DecompressionStream('deflate-raw')).arrayBuffer();
const vide = a => { a.array = new a.array.constructor(0); };
// une liste de nombres (attribut) mise en sac, une seule fois et l'une après l'autre, sans retenir le jeu
let file = Promise.resolve();
export const plie = a => { if (!SAIT) return null; if (a.sac || a.rate) return a.att; const u = a.array; return a.att ||= file = file.then(async () => { a.sac = await tasse(u); }).catch(() => { a.rate = 1; }); };

// un dessin envoyé à la carte graphique n'est plus gardé ici ; si elle en redemande un, il est repeint tout pareil
export const rendToile = (t, refait, la = 1) => { const c = t.image; Object.defineProperty(t.source, 'data', { configurable: true, get() { if (!la) { la = 1; refait(c); } return c; }, set() { } }); t.onUpdate = () => { la = 0; c.width = c.height = 0; }; t.garni = () => { la = 1; }; /* on vient de le repeindre soi-même */ return t; };
// un décor de reflets se calcule une fois : son tampon de profondeur ne sert plus après
export const sansFond = (R, cible) => { const p = R.properties.get(cible), gl = R.getContext(), b = p.__webglDepthbuffer; if (b && !Array.isArray(b)) { gl.deleteRenderbuffer(b); p.__webglDepthbuffer = undefined; } };

// revenu : prévenu quand un monde est de nouveau là
export function grenier(revenu = () => { }) {
  const M = new Map(), DELAI = 20000;
  // m : le module du monde ; gr : ses groupes, une fois construit
  const monde = (k, m, gr) => {
    const w = { k, gr, la: 1, veut: 1, t: 0, op: null, ph: null, prep: 0 }; M.set(k, w); if (!SAIT) return m; const p = m.prepare, d = Object.getOwnPropertyDescriptor(m, 'pret');
    if (p) m.prepare = (...q) => { demande(k); const r = p(...q); return w.la ? r : Promise.resolve(r).then(v => deplier(w).then(() => v)); };
    if (d) Object.defineProperty(m, 'pret', { configurable: true, get: () => !!w.la && d.get.call(m) }); return m;
  };
  const demande = k => { const w = M.get(k); if (w) { w.t = performance.now(); w.veut = 1; if (!w.la) deplier(w); } };
  const formes = w => { const g = new Set(), a = new Set(); for (const o of w.gr()) o.traverse(m => { if (!m.geometry) return; g.add(m.geometry); for (const f of m.geometry.userData.formes || []) g.add(f); }); for (const q of g) for (const v of [...Object.values(q.attributes), q.index]) if (v && v.monde) a.add(v); return [g, a]; };
  // une opération à la fois par monde ; elle ne s'applique que si on en a toujours envie
  const plier = w => w.op ||= (async () => {
    const [g, a] = formes(w); for (const v of a) { await plie(v); if (v.rate) { w.rate = 1; return; } if (w.veut) return; }
    w.ph = w.gr().map(o => { const p = o.parent, h = new THREE.Object3D(); h.visible = false; if (p) { p.children[p.children.indexOf(o)] = h; h.parent = p; o.parent = null; } return h; });
    for (const q of g) { q.dispose(); q.absent = 1; } for (const v of a) vide(v); w.la = 0;
  })().finally(() => { w.op = null; if (w.veut && !w.la) deplier(w); });
  const deplier = w => w.la ? Promise.resolve() : w.op ? w.op.then(() => deplier(w)) : (w.op = (async () => {
    const [g, b] = formes(w), a = [...b], T = await Promise.all(a.map(v => deplie(v.sac))); for (const q of g) { q.dispose(); q.absent = 0; } a.forEach((v, i) => { v.array = new v.array.constructor(T[i]); });
    w.gr().forEach((o, i) => { const h = w.ph[i], p = h.parent; if (p) { p.children[p.children.indexOf(h)] = o; o.parent = p; h.parent = null; } }); w.ph = null; w.la = 1; revenu();
  })().finally(() => { w.op = null; }));
  // une fois par seconde : on garde le monde où l'on est, et celui qu'on vient de demander
  const tour = ici => { if (!SAIT) return; const t = performance.now(); let n = 0; for (const w of M.values()) { if (w.k === ici) { w.t = t; w.veut = 1; if (!w.la) deplier(w); continue; } w.veut = t - w.t < DELAI ? 1 : 0; if (n || w.veut || !w.la || w.op || w.rate || !w.gr()) continue; n = 1; plier(w); } };
  return { monde, demande, tour, etat: () => [...M.values()].map(w => [w.k, !!w.gr(), w.la, !!w.op]), async force(ici) { for (const w of M.values()) if (w.k !== ici && w.gr() && w.la) { w.t = -1e9; w.veut = 0; await w.op; await plier(w); } }, attends: k => deplier(M.get(k)) };
}
