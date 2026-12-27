// Le matériel, l'argent et le sac : tout ce qui s'achète et ce que ça change
const Mat = (() => {
  // barres affichées sur 5 ; les vrais effets sont dans e
  const CANNES = {
    bambou: { n: 'Bambou de Papi', p: 0, b: [1, 1, 2], e: { lancer: 1, solide: 1, pousse: 1 }, c: ['#ff4f3d', '#ff7a3c'], d: 'Elle a tout vu, elle a tout raté.' },
    fleche: { n: 'Flèche Verte', p: 250, b: [3, 2, 2], e: { lancer: 1.1, solide: 1.15, pousse: 1.08 }, c: ['#2faf5a', '#9be04a'], d: 'Légère, et elle lance loin.' },
    trappeur: { n: 'Trappeuse', p: 900, b: [2, 4, 3], e: { lancer: 1.08, solide: 1.5, pousse: 1.22 }, c: ['#8a5a34', '#f4e2c0'], d: 'Taillée pour les gros têtus.' },
    pimente: { n: 'La Pimentée', p: 2000, b: [3, 3, 5], e: { lancer: 1.12, solide: 1.35, pousse: 1.5 }, c: ['#e0301e', '#ffc42e'], d: 'Elle épuise le poisson, et toi aussi.' },
    large: { n: 'Grand Large', p: 6500, b: [5, 5, 4], e: { lancer: 1.22, solide: 1.9, pousse: 1.45 }, c: ['#1f4fb0', '#ffffff'], d: 'Conçue pour les monstres du large.' },
    excali: { n: 'Excalicanne', p: 15000, b: [5, 5, 5], e: { lancer: 1.25, solide: 2.4, pousse: 1.8, rare: 1.2 }, c: ['#8f5cff', '#5cf0ff'], d: 'Quelqu’un l’a sortie d’un rocher.' },
    comete: { n: 'La Queue de Comète', p: 0, b: [5, 5, 5], e: { lancer: 1.4, solide: 3.2, pousse: 2.3, rare: 1.6, holo: 1.5 }, c: ['#ff5f9a', '#ffe27a'], d: 'Papi l’a taillée dans une vraie. Elle est encore tiède.' },
  };
  const MOULINETS = {
    tictac: { n: 'Tic-Tac', p: 0, b: [1, 1], e: { vite: 1, frein: 0 }, c: ['#22bfae', '#15938f'], d: 'Il fait tic. Parfois tac.' },
    turbine: { n: 'Turbine', p: 150, b: [3, 2], e: { vite: 1.16, frein: .06 }, c: ['#ff9a2e', '#d86a1a'], d: 'Ramène plus vite que son ombre.' },
    tambour: { n: 'Gros Tambour', p: 1500, b: [2, 4], e: { vite: 1.1, frein: .2 }, c: ['#e0405a', '#a82440'], d: 'Un frein à arrêter un tracteur.' },
    bigorneau: { n: 'Bigorneau XL', p: 3400, b: [4, 4], e: { vite: 1.28, frein: .2 }, c: ['#3f7be0', '#24519c'], d: 'Il enroule plus vite que tu ne penses.' },
    astral: { n: 'Astral 9000', p: 11000, b: [5, 5], e: { vite: 1.42, frein: .3 }, c: ['#b060ff', '#6a2fb8'], d: 'La notice est en martien.' },
  };
  const HAMECONS = {
    simple: { n: 'Hameçon simple', p: 0, e: {}, d: 'Il pique. C’est son métier.' },
    triple: { n: 'Hameçon triple', p: 60, e: { rate: .4 }, d: 'Presque plus de ratés à l’attaque.' },
    patient: { n: 'Hameçon patient', p: 210, e: { fenetre: 1.6 }, d: 'Plus de temps pour ferrer.' },
    costaud: { n: 'Hameçon costaud', p: 420, e: { gros: .45 }, d: 'Les petits l’évitent, les gros l’adorent.' },
    dore: { n: 'Hameçon doré', p: 2600, e: { rare: 1.6, rate: .6 }, d: 'Les raretés viennent voir de plus près.' },
    prisme: { n: 'Hameçon prisme', p: 8000, e: { holo: 3, fenetre: 1.3 }, d: 'Trois fois plus d’holographiques.' },
  };
  const LEURRES = {
    grenouille: { n: 'Grenouille Titi', p: 0, e: {}, d: 'Le classique qui fait plop.' }, cuillere: { n: 'Cuillère clinquante', p: 130, e: { rare: 1.3 }, d: 'Elle brille, les curieux arrivent.' },
    dodu: { n: 'Canard dodu', p: 400, e: { gros: .5 }, d: 'Un repas complet pour gros gabarits.' }, soucoupette: { n: 'Soucoupette', p: 2200, e: { rare: 1.7, holo: 2 }, d: 'Personne ne sait pourquoi ça marche.' },
  };
  const APPATS = {
    pain: { n: 'Mie de pain', p: 0, k: 'p', d: 'Gratuite et sans fin. Chevesnes, ablettes, canards.' }, asticot: { n: 'Asticots', p: 2, k: 'a', d: 'Petits blancs, truites et ombles.' }, ver: { n: 'Vers de terre', p: 3, k: 'v', d: 'Presque tout ce qui vit au fond.' }, mais: { n: 'Maïs doux', p: 3, k: 'm', d: 'Carpes, tanches, brèmes.' },
    vif: { n: 'Petit poisson', p: 8, k: 'f', d: 'Pour tout ce qui a des dents.' }, crevette: { n: 'Crevettes', p: 6, k: 'c', d: 'La mer entière en raffole.' }, fromage: { n: 'Fromage qui pue', p: 5, k: 'x', d: 'Silures, barbeaux et vieilles bottes.' }, larve: { n: 'Larves lumineuses', p: 15, k: 'l', d: 'Pour les habitants du noir.' }, paillettes: { n: 'Paillettes bizarres', p: 25, k: 'b', rare: 1.5, d: 'Attire ce qui ne devrait pas exister.' },
  };
  const MOUCHES = {
    seche: { n: 'Mouche sèche', p: 0, e: {}, d: 'Une plume, un fil, et beaucoup de légèreté.' }, sauterelle: { n: 'Sauterelle', p: 240, e: { gros: .45 }, d: 'Un gros insecte pour de grosses bouches.' }, luciole: { n: 'Luciole', p: 900, e: { rare: 1.6, holo: 1.6 }, d: 'Elle luit doucement. Les raretés montent la voir.' },
  };
  const DETECTEURS = {
    grille: { n: 'Le Grille-Pain', p: 0, b: [1, 1], d: 'Bricolé avec trois fois rien. Il trouve ce qui traîne.' },
    renard: { n: 'Le Renard', p: 700, b: [3, 3], d: 'Il va plus profond, et il reconnaît le fer, l’argent et l’or.' },
    taupe: { n: 'La Taupe', p: 5000, b: [4, 4], d: 'Son petit écran montre ce qui est enterré, avant de creuser.' },
    flair: { n: 'Le Flair d’Or', p: 20000, b: [5, 5], d: 'Le seul qui sente les trésors légendaires.' },
  };
  const DIVERS = {
    aimant: { n: 'Aimant de pêche', p: 60, d: 'Il remonte tout ce qui est en fer au fond de l’eau.' }, mouche: { n: 'Soie et mouches', p: 180, d: 'La pêche à la mouche : du rythme et de la douceur.' }, velo: { n: 'Bicyclette', p: 520, d: 'Ou fais-la réparer avec des pièces trouvées à l’aimant.' }, aimant2: { n: 'Gros aimant', p: 0, d: '' }, ballon: { n: 'Montgolfière', p: 0, d: '' }, phare: { n: 'Lampe du phare', p: 0, d: '' },
    turbo: { n: 'Le turbo', p: 4000, d: 'Pour ta voiture. De quoi sauter par-dessus un ravin.' },
    manteau: { n: 'Le gros manteau', p: 1500, d: 'Bien rembourré. Avec lui, le Lac Gelé est à toi.' },
    sac2: { n: 'Grand sac', p: 110, d: '24 places au lieu de 12.' }, sac3: { n: 'Sac sans fond', p: 1200, d: '60 places. On a perdu un stagiaire dedans.' },
    tube: { n: 'Float tube canard', p: 240, d: 'Pour flotter sur les lacs, étangs et rivières.' }, bateau: { n: 'La Coquille', p: 14000, d: 'Un bateau à moteur. Le lac est à toi, et 10 places de plus.' }, voiture: { n: 'La Citronnette', p: 12000, d: 'Plus rapide qu’à pied, et 20 places dans le coffre.' }, coffre: { n: 'Remorque', p: 900, d: '60 places dans le coffre de la voiture.' },
  };
  const TOUT = { cannes: CANNES, moulinets: MOULINETS, hamecons: HAMECONS, leurres: LEURRES, mouches: MOUCHES, appats: APPATS, divers: DIVERS, detecteurs: DETECTEURS };
  const D0 = { or: 0, sac: [], malle: [], a: { cannes: ['bambou'], moulinets: ['tictac'], hamecons: ['simple'], leurres: ['grenouille'], mouches: ['seche'], divers: [], detecteurs: [] }, eq: { cannes: 'bambou', moulinets: 'tictac', hamecons: 'simple', leurres: 'grenouille', mouches: 'seche', appats: 'pain', detecteurs: '' }, app: {}, tre: {}, tv: {}, tn: [], papi: [], fouil: 0, lave: 0, tr: {}, ch: 0, pages: [], myst: {}, rig: 'leurre', etg: 2, vues: [], cof: [], port: [], q: {}, obj: 0, pos: null, bat: null, auto: null, vendu: 0, gagne: 0, cle: 0, pontC: 0, sautC: 0, boisC: 0, radio: 0, cite: 0 };
  let S = null; const dit = [];
  function init(s) { S = s; for (const k in D0) if (S[k] === undefined) S[k] = JSON.parse(JSON.stringify(D0[k])); for (const n of ['a', 'eq']) for (const k in D0[n]) S[n][k] ??= JSON.parse(JSON.stringify(D0[n][k])); }
  const a = (t, k) => t === 'appats' ? k === 'pain' || (S.app[k] || 0) > 0 : S.a[t].includes(k), eq = t => TOUT[t][S.eq[t]] || Object.values(TOUT[t])[0];
  function stats() { const o = { lancer: 1, solide: 1, pousse: 1, vite: 1, frein: 0, rate: 1, fenetre: 1, gros: 0, rare: 1, holo: 1 }; for (const t of ['cannes', 'moulinets', 'hamecons', ...(S.rig === 'leurre' ? ['leurres'] : S.rig === 'mouche' ? ['mouches'] : [])]) for (const [k, v] of Object.entries(eq(t).e)) o[k] = k === 'frein' || k === 'gros' ? o[k] + v : o[k] * v; return o; }
  const places = () => (a('divers', 'sac3') ? 60 : a('divers', 'sac2') ? 24 : 12) + (a('divers', 'voiture') ? 20 : 0) + (a('divers', 'bateau') ? 10 : 0), riche = () => !!(window.OPT && OPT.or), bourse = () => riche() ? Infinity : S.or, malle = () => a('divers', 'coffre') ? 60 : a('divers', 'voiture') ? 20 : 0;
  const PR = [9, 24, 70, 210, 1000], prix = f => SP[f.k].fe ? SP[f.k].or : Math.max(1, Math.round(PR[SP[f.k].r] * SP[f.k].prix * (.55 + 1.5 * Math.min(1.2, f.q)) * (SP[f.k].fa === 't' ? .6 : 1) * (f.ho ? 5 : 1)));
  const gagne = n => { S.or += n; S.gagne += n; for (const f of dit) f(); }, paie = n => { if (bourse() < n) return false; if (!riche()) S.or -= n; for (const f of dit) f(); return true; };
  // les pièces trouvées à l'aimant et ce que l'atelier en fait
  const manque = k => Object.entries(ATELIER[k].il).filter(([p, n]) => (S.tr[p] || 0) < n), fini = k => k === 'excali' ? a('cannes', k) : a('divers', k);
  function repare(k) { if (fini(k) || manque(k).length || !paie(ATELIER[k].p)) return false; for (const [p, n] of Object.entries(ATELIER[k].il)) S.tr[p] -= n; if (k === 'excali') { S.a.cannes.push(k); S.eq.cannes = k; } else S.a.divers.push(k); return true; }
  return { riche, bourse, manque, fini, repare, CANNES, MOULINETS, HAMECONS, LEURRES, MOUCHES, APPATS, DIVERS, TOUT, init, a, eq, stats, places, malle, prix, gagne, paie, change: f => dit.push(f), get S() { return S; } };
})();
