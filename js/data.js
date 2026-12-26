'use strict';
// Tout l'équilibrage et le contenu du jeu sont ici.

const RAR = [
  { n: 'Commun', c: '#8fb8c9' }, { n: 'Peu commun', c: '#4cc26a' }, { n: 'Rare', c: '#2f9bff' },
  { n: 'Épique', c: '#c05bff' }, { n: 'Légendaire', c: '#ffb01f' }, { n: 'Mythique', c: '#ff4f6d' }
];

// Chaque lieu se débloque en achetant l'embarcation qui permet d'y aller.
const ZONES = [
  { id: 'mare', n: 'La mare à Gégé', boat: 'Ponton vermoulu', cost: 0, depth: 340, avg: 16,
    sky: ['#58c4ee', '#d9f5e4'], hill: ['#8fd3b0', '#4fa873'], water: ['#3fc0b4', '#0d4f5c'], floor: '#6d5a3a', d: 'De la vase, des bricoles et trois poissons.' },
  { id: 'lac', n: 'Le lac des Brumes', boat: 'Barque qui fuit', cost: 400, depth: 600, avg: 65,
    sky: ['#7fa8d8', '#ffe1c4'], hill: ['#a9b7d6', '#5f7ba6'], water: ['#4f9fc9', '#122f5c'], floor: '#4c5468', d: 'On écope d’une main, on pêche de l’autre.' },
  { id: 'port', n: 'Le port de Plouf', boat: 'Chalutier fumant', cost: 2400, depth: 950, avg: 290,
    sky: ['#ff8f6b', '#ffe08a'], hill: ['#e58a76', '#a2506a'], water: ['#3a8fb0', '#10264d'], floor: '#40405a', d: 'Ça sent le gasoil et la grosse prise.' },
  { id: 'coco', n: 'Le lagon Coco', boat: 'Yacht trop cher', cost: 14000, depth: 1350, avg: 1300,
    sky: ['#19b5ee', '#c4fbf4'], hill: ['#6fdcc0', '#2fa58d'], water: ['#22dccb', '#07406f'], floor: '#e2c58b', d: 'Eau turquoise, poissons musclés.' },
  { id: 'abysses', n: 'Les Abysses', boat: 'Vaisseau fantôme', cost: 75000, depth: 2050, avg: 6200,
    sky: ['#14123a', '#5b3b86'], hill: ['#3a2d66', '#231a48'], water: ['#2c4a96', '#0c0c2c'], floor: '#1c1730', d: 'Rien de normal ne vit ici.' }
];

// z lieu, r rareté, L longueur à l'écran, kg, p prix, s force, y profondeur (0-1), h demi-hauteur
const F = (id, n, z, r, L, kg, p, s, y, look, q) => ({ id, n, z, r, L, kg, p, s, y, q, ...look });
const FISH = [
  F('goujon', 'Goujon mou', 0, 0, 34, [.05, .3], 8, .4, [.03, .6], { c: '#a9b86b', c2: '#e9edbb', h: .17 }, 'Il s’est rendu avant que tu tires.'),
  F('perchette', 'Perchette vexée', 0, 0, 40, [.1, .6], 13, .6, [.1, .75], { c: '#5fae58', c2: '#f3e08a', h: .24, pat: 'stripe', pc: '#2f6b3c' }, 'Elle ne te parlera plus.'),
  F('carpette', 'Carpette', 0, 1, 56, [1, 5], 24, .95, [.35, .95], { c: '#c98a3c', c2: '#ffdf9a', h: .27, pat: 'scale', acc: 'moustache' }, 'Une carpe. Mais plate de caractère.'),
  F('tetardeau', 'Têtard en costard', 0, 2, 44, [.2, .9], 48, 1.1, [.2, .9], { c: '#44506e', c2: '#9fb0d6', h: .33, acc: 'tie' }, 'Il avait rendez-vous à la banque.'),
  F('silurien', 'Silure à Papi', 0, 3, 96, [8, 30], 110, 1.6, [.7, 1], { c: '#5d5348', c2: '#c9b79a', h: .19, acc: 'moustache' }, 'Papi le cherche depuis 1974.'),
  F('gege', 'Gégé Premier', 0, 4, 120, [30, 60], 320, 2.1, [.75, 1], { c: '#ffbf2e', c2: '#fff1b8', h: .3, pat: 'scale', acc: 'crown' }, 'Le roi de la mare. Et du quartier.'),

  F('truite', 'Truite en fuite', 1, 0, 50, [.4, 2], 38, 1, [.03, .55], { c: '#7fa3a8', c2: '#ffd3cc', h: .19, pat: 'dot', pc: '#d2543f' }, 'Recherchée dans trois départements.'),
  F('gardon', 'Gardon à vous', 1, 0, 46, [.3, 1.5], 45, 1.15, [.1, .7], { c: '#8c9fc0', c2: '#eef3ff', h: .24, acc: 'cap' }, 'Repos, soldat.'),
  F('brochette', 'Brochet brochette', 1, 1, 92, [3, 11], 95, 1.8, [.25, .85], { c: '#4f8a5b', c2: '#e6efb0', h: .13, pat: 'dot', pc: '#d9e78f', acc: 'teeth' }, 'À point ou bien cuit ?'),
  F('myope', 'Sandre myope', 1, 2, 74, [2, 9], 190, 2.2, [.4, .95], { c: '#a08f62', c2: '#f4eac4', h: .2, pat: 'stripe', pc: '#655732', acc: 'glasses' }, 'Il pensait que c’était une chips.'),
  F('brume', 'Anguille des brumes', 1, 3, 120, [4, 12], 430, 3, [.55, 1], { k: 'eel', c: '#8f8fd0', c2: '#dcdcff', h: .07 }, 'On la voit surtout quand elle part.'),
  F('nessie', 'Nessie (la petite)', 1, 4, 170, [180, 400], 1300, 3.7, [.7, 1], { k: 'eel', c: '#2f9e86', c2: '#b8f2cf', h: .11, acc: 'beret' }, 'Sa mère est au courant.'),

  F('sardine', 'Sardine à l’huile', 2, 0, 42, [.1, .4], 60, 1.3, [.02, .5], { c: '#5c8fc4', c2: '#eef7ff', h: .15, pat: 'line', pc: '#ffd84a' }, 'Déjà assaisonnée.'),
  F('maquereau', 'Maquereau louche', 2, 0, 58, [.5, 2], 110, 1.8, [.1, .7], { c: '#2b8a8a', c2: '#e6fff4', h: .17, pat: 'stripe', pc: '#0f4c57', acc: 'glasses' }, 'Il connaît un gars qui connaît un gars.'),
  F('dorade', 'Dorade dorée', 2, 1, 66, [1, 5], 420, 3, [.2, .8], { c: '#f08a4b', c2: '#ffe3b0', h: .31, pat: 'scale' }, 'Elle a son propre coiffeur.'),
  F('pirate', 'Bar à tribord', 2, 2, 86, [3, 12], 850, 3.8, [.3, .9], { c: '#6b7688', c2: '#e2e7ef', h: .22, acc: 'patch' }, 'Il a une jambe de bois. Ne demande pas.'),
  F('espadon', 'Espadon bretteur', 2, 3, 150, [60, 200], 1900, 5, [.35, .95], { c: '#3f5fb5', c2: '#d8e6ff', h: .15, acc: 'sword' }, 'En garde !'),
  F('poulpe', 'Poulpe de comptoir', 2, 4, 130, [30, 90], 5200, 6.2, [.7, 1], { k: 'octo', c: '#e0526e', c2: '#ffc2c2', acc: 'cap' }, 'Huit bras, huit verres.'),

  F('clown', 'Poisson clown triste', 3, 0, 46, [.2, .8], 780, 3.6, [.02, .5], { c: '#ff7a2e', c2: '#ffd2a0', h: .27, pat: 'band', pc: '#ffffff', acc: 'nose' }, 'Le spectacle est annulé.'),
  F('perroquet', 'Poisson-perroquet', 3, 0, 66, [1, 6], 950, 4.2, [.1, .7], { c: '#1cc6a8', c2: '#ffe45c', h: .28, pat: 'scale', pc: '#ff5ba0' }, 'Il répète tout ce que tu dis.'),
  F('ballon', 'Fugu gonflé', 3, 1, 70, [1, 6], 1800, 5.2, [.2, .8], { c: '#f2c84b', c2: '#fffbe0', h: .4, pat: 'dot', pc: '#a9772a', acc: 'spikes' }, 'Il prend tout très à cœur.'),
  F('licorne', 'Thon licorne', 3, 2, 110, [40, 150], 3900, 6.8, [.3, .9], { c: '#f58fd0', c2: '#ffe9fb', h: .23, acc: 'horn' }, 'Non, il n’exauce rien.'),
  F('marteau', 'Requin bricoleur', 3, 3, 170, [150, 400], 8800, 8.8, [.4, .95], { c: '#6f8ba3', c2: '#eaf2f7', h: .18, acc: 'hammer', shark: 1 }, 'Il monte ses meubles sans la notice.'),
  F('elvis', 'Mérou Elvis', 3, 4, 150, [100, 300], 24000, 11, [.7, 1], { c: '#7b4fd0', c2: '#ffd75e', h: .33, pat: 'scale', acc: 'banana' }, 'Il n’est pas mort. Il était là.'),

  F('lampion', 'Baudroie lampion', 4, 0, 74, [3, 12], 3700, 6.5, [.05, .7], { c: '#5a3f78', c2: '#b48fd0', h: .34, acc: 'lantern' }, 'Elle a payé sa facture, elle.'),
  F('fantome', 'Poisson fantôme', 4, 0, 70, [0, .1], 4500, 7.5, [.15, .8], { c: '#bfe8ff', c2: '#ffffff', h: .25, ghost: 1 }, 'Il pèse le poids de ses regrets.'),
  F('meduse', 'Méduse néon', 4, 1, 80, [5, 20], 8600, 9, [.2, .85], { k: 'octo', c: '#29e0d0', c2: '#d6fffa', ghost: 1 }, 'Interdite de piscine municipale.'),
  F('dent', 'Vipère à dentier', 4, 2, 150, [10, 40], 18500, 11.5, [.4, .95], { k: 'eel', c: '#c23a5c', c2: '#ffb3b3', h: .09, acc: 'teeth' }, 'Le dentier n’est pas à elle.'),
  F('robot', 'Requin 3000', 4, 3, 190, [500, 900], 42000, 15, [.5, 1], { c: '#9aa8b8', c2: '#ff5252', h: .2, shark: 1, pat: 'rivet', pc: '#4a5668' }, 'Mise à jour requise.'),
  F('kraken', 'Kraken câlin', 4, 4, 230, [900, 3000], 115000, 19, [.75, 1], { k: 'octo', c: '#7a34c9', c2: '#ff9be8', acc: 'crown' }, 'Il voulait juste un câlin.'),
  // Secret : n'apparaît qu'une fois les huit messages trouvés.
  F('plouf', 'Le Grand Plouf', -1, 5, 200, [9999, 9999], 0, 0, [.5, 1], { c: '#ff5c8a', c2: '#fff06b', h: .38, pat: 'scale', acc: 'crown', rainbow: 1 }, 'Il t’attendait. Il a apporté les chips.')
];

const JUNK = [
  { id: 'botte', n: 'Botte gauche', q: 'La droite court toujours.', s: 2 },
  { id: 'canette', n: 'Canette vintage', q: 'Périmée depuis le minitel.', s: 1 },
  { id: 'chaussette', n: 'Chaussette seule', q: 'Voilà où elles vont toutes.', s: 1 },
  { id: 'slip', n: 'Slip kangourou', q: 'Encore tiède. Bizarre.', s: 1 },
  { id: 'pneu', n: 'Pneu lisse', q: 'Il a crevé, le pauvre.', s: 3 },
  { id: 'telephone', n: 'Téléphone noyé', q: '47 appels manqués de Maman.', s: 3 },
  { id: 'canard', n: 'Canard de bain', q: 'Il en a trop vu.', s: 1 },
  { id: 'ventouse', n: 'Ventouse usagée', q: 'Ne la porte pas à ton visage.', s: 2 },
  { id: 'nain', n: 'Nain de jardin', q: 'En cavale depuis 2003.', s: 2 },
  { id: 'parapluie', n: 'Parapluie mouillé', q: 'L’ironie est totale.', s: 2 },
  { id: 'dentier', n: 'Dentier souriant', q: 'Il te sourit. Toujours.', s: 2 },
  { id: 'poele', n: 'Poêle sans manche', q: 'Pas encore de poisson, mais c’est un début.', s: 3 }
];

// Objets cassés : on les pêche, on les répare à l'atelier avec de la ferraille.
const ARTS = [
  { id: 'montre', z: 0, n: 'Montre à gousset', b: 'Plus de temps pour ferrer', sc: 6, q: 'Elle retarde de 112 ans.' },
  { id: 'aimant', z: 0, n: 'Aimant de cartoon', b: 'Les poissons te repèrent de plus loin', sc: 10, q: 'Fer à cheval, version luxe.' },
  { id: 'radio', z: 1, n: 'Radio de Papi', b: 'La jauge Party monte 40 % plus vite', sc: 14, q: 'Bloquée sur une valse.' },
  { id: 'moteur', z: 1, n: 'Moteur de mobylette', b: 'Moulinet 20 % plus rapide', sc: 20, q: 'Débridé, évidemment.' },
  { id: 'longuevue', z: 2, n: 'Longue-vue', b: 'Plus de poissons rares', sc: 26, q: 'On y voit surtout son œil.' },
  { id: 'tirelire', z: 2, n: 'Cochon tirelire', b: 'Tout se vend 20 % plus cher', sc: 32, q: 'Il refuse de rendre la monnaie.' },
  { id: 'scaphandre', z: 3, n: 'Casque de scaphandre', b: 'Les poissons arrivent deux fois plus vite', sc: 38, q: 'Il y a encore l’écho de quelqu’un.' },
  { id: 'boule', z: 3, n: 'Boule à facettes', b: 'La Fishing Party dure 12 s de plus', sc: 45, q: 'Le dancefloor a coulé en 1979.' },
  { id: 'boussole', z: 4, n: 'Boussole maudite', b: 'Deux fois plus de trucs bizarres', sc: 55, q: 'Elle indique le frigo.' },
  { id: 'trident', z: 4, n: 'Trident de Poséidon', b: 'Ta ligne casse beaucoup moins', sc: 70, q: 'Il le cherche partout, chut.' }
];

const WEIRD = [
  { id: 'bouteille', n: 'Bouteille à la mer', q: 'Il y a un message dedans !', w: 4 },
  { id: 'coffre', n: 'Trois coffres collés', q: 'Un seul s’ouvrira. Choisis bien.', w: 3 },
  { id: 'lampe', n: 'Lampe de génie', q: '« Un vœu. Pas trois, un. C’est la crise. »', w: 2 },
  { id: 'bouchon', n: 'Le bouchon du lac', q: 'Glou glou glou… Remets-le. Vite.', w: 1.5 },
  { id: 'ovni', n: 'OVNI de poche', q: 'Le conducteur demande un constat.', w: 1.2 },
  { id: 'mini', n: 'Mini-pêcheur', q: 'Il était en train de te pêcher, toi.', w: 1.2 },
  { id: 'grille', n: 'Grille-pain d’Atlantide', q: 'Les tartines sont encore chaudes.', w: 1.2 }
];

const MESSAGES = [
  '« À celui qui lira ceci : range ton slip, on l’a retrouvé dans la mare. »',
  '« Jour 3. J’ai suivi le gros poisson rose. Il m’a fait un clin d’œil. »',
  '« Jour 9. Il s’appelle Plouf. Le GRAND Plouf. Il aime les chips. »',
  '« Jour 15. Papi dit qu’il l’a vu danser sous l’eau. Papi dit beaucoup de choses. »',
  '« Jour 22. Les légendaires ont peur de lui. Le Kraken m’a demandé un câlin. »',
  '« Jour 40. Il ne vient que pour ceux qui savent faire la fête. »',
  '« Jour 41. J’ai plus de chips. Je répète : PLUS DE CHIPS. »',
  '« Dernier message. Tu as tout lu. Il sait qui tu es. Cherche en profondeur. — Papi »'
];

const GEAR = {
  rod: { n: 'Canne', up: 'Dompte des poissons plus costauds', cost: [0, 60, 300, 1500, 8000, 35000, 150000],
    v: [1, 1.7, 2.8, 4.6, 7.4, 11.5, 18], names: ['Bout de bois', 'Bambou du jardin', 'Canne de Papi', 'Carbone qui frime', 'Canne à muscles', 'Canne laser', 'Sceptre du Plouf'],
    col: ['#8a5a34', '#b9b04a', '#b3452e', '#2d3444', '#ff6a3c', '#38e8ff', '#ffc933'] },
  reel: { n: 'Moulinet', up: 'Ramène plus vite', cost: [0, 45, 220, 1100, 6000, 26000, 110000],
    v: [95, 130, 170, 220, 280, 350, 440], names: ['Bobine de couture', 'Moulin à café', 'Moulinet correct', 'Turbo-moulinet', 'Treuil de camion', 'Réacteur', 'Trou noir de poche'] },
  line: { n: 'Fil', up: 'Lance plus loin, là où sont les gros', cost: [0, 35, 250, 1800, 9000, 45000],
    v: [210, 340, 600, 950, 1350, 2050], names: ['Ficelle à rôti', 'Fil dentaire', 'Nylon honnête', 'Câble électrique', 'Tresse de sirène', 'Fil du destin'] },
  bag: { n: 'Glacière', up: 'Transporte plus de prises', cost: [0, 50, 350, 2500, 16000], v: [8, 12, 18, 26, 40], names: ['Seau percé', 'Glacière de pique-nique', 'Glacière à roulettes', 'Congélateur portable', 'Camion frigo de poche'] },
  bait: { n: 'Appât', up: 'Plus de poissons, moins de bricoles', cost: [0, 30, 200, 1200, 7000, 30000, 120000],
    v: [0, .25, .55, .9, 1.4, 2, 3], junk: [.58, .4, .28, .2, .14, .09, .04], rad: [95, 115, 135, 155, 175, 200, 230],
    names: ['Mie de pain mouillée', 'Asticot dodu', 'Rondelle de saucisson', 'Camembert coulant', 'Leurre disco', 'Mini-pizza', 'Burger doré'] }
};

const HATS = [
  { id: 'bob', n: 'Bob', cost: 0, b: 0 }, { id: 'paille', n: 'Chapeau de paille', cost: 120, b: 5 },
  { id: 'marin', n: 'Casquette de capitaine', cost: 700, b: 10 }, { id: 'sombrero', n: 'Sombrero', cost: 4000, b: 15 },
  { id: 'pirate', n: 'Tricorne', cost: 16000, b: 22 }, { id: 'coin', n: 'Canard vivant', cost: 60000, b: 32 },
  { id: 'couronne', n: 'Couronne', cost: 250000, b: 50 }
];

const RIVALS = ['Mamie Turbo', 'Jean-Plouf', 'Kévin 12 ans', 'La Baronne', 'Un héron'];

const QUESTS = [
  { k: 'fish', n: [3, 5, 8], t: n => `Attrape ${n} poissons`, m: 1.6 },
  { k: 'junk', n: [3, 5], t: n => `Repêche ${n} bricoles`, m: 1.4 },
  { k: 'perfect', n: [2, 4], t: n => `Réussis ${n} ferrages parfaits`, m: 2 },
  { k: 'rare', n: [1, 2], t: n => n > 1 ? `Attrape ${n} poissons rares ou mieux` : 'Attrape un poisson rare ou mieux', m: 5 },
  { k: 'streak', n: [4, 6], t: n => `Enchaîne ${n} prises sans rien perdre`, m: 1.7, max: 1 },
  { k: 'sell', n: [6, 12], t: n => `Vends ${n} prises au marché`, m: 1.2 },
  { k: 'party', n: [1], t: () => 'Lance une Fishing Party', m: 5 }
];

const BIDDERS = ['La Baronne', 'Un monsieur louche', 'Mamie Turbo', 'Le musée du slip', 'Un cousin de Nessie', 'Jean-Plouf', 'Une mouette riche'];
const PAPI = ['Touche l’eau où tu veux, petit. On pêche partout ici.', 'Des bulles, des mouettes qui tournent ? Y a du monde dessous.', 'Les gros dorment dans les trous profonds. Près du bord, c’est la friture.', 'Quand il tire, tu moulines pas. Tu bloques la manivelle, ou tu laisses filer.', 'Plus il est gros, plus il repart. Une meilleure canne, et il se calme.', 'Les roseaux, les rochers, les nénuphars : ils adorent s’y planquer.', 'La nuit, c’est autre chose qui mord.', 'Les bons coins bougent chaque matin. Regarde ta carte, elle se souvient.'];
const FAILS = {
  snap: ['CRAC ! Il est parti avec ton fil.', 'Ta ligne a démissionné.', 'Trop fort, champion.'],
  slack: ['Il s’est décroché en sifflotant.', 'Trop mou ! Il est rentré chez lui.'],
  miss: ['Raté ! Il a gardé l’appât.', 'Trop tard, il a déjà digéré.'],
  empty: ['Rien. Même pas une chaussette.', 'L’eau est mouillée, c’est déjà ça.']
};

// Ce que disent les poissons
const BLA = {
  look: ['Ça sent le piège…', 'Juste une bouchée', 'C’est bio ?', 'Mmh, du ver premier prix', 'Y a un fil, là, non ?', 'Je suis au régime…', 'Personne regarde ?'],
  aie: ['AÏE !', 'Ma lèvre !', 'Je le savais !', 'C’était un piège !', 'Pas encore toi !'],
  run: ['Lâche-moi !', 'J’ai piscine !', 'J’ai une famille !', 'Au secours !', 'Jamais !', 'Je connais le maire !', 'À l’aide, police !'],
  tired: ['Bon… d’accord', 'Pause ?', 'J’ai un point de côté', 'Je suis trop vieux', 'On peut discuter ?'],
  hunt: ['Mouline ! MOULINE !', 'Derrière moi !!', 'Plus vite !!', 'Il me regarde bizarre', 'Remonte-moi, pitié !'],
  chomp: ['Miam.', 'Il était bon', 'Burp.', 'Merci pour l’entrée', 'Oups… un hameçon ?'],
  fly: ['Je voooole !', 'Ouiiii !', 'Mamaaaan !', 'C’est haut !'],
  hit: ['Ouille !', 'Encore !', 'Hé !', 'Mon dos !', 'Wouhou !', 'Ça tourne…', 'Arrête !', 'Je vais vomir'],
  ski: ['Accroche-toi, mon gars !', 'C’est MOI qui te pêche !', 'Yiiiha !', 'T’as ton permis ?'],
  end: ['Il fait frais, ici', 'Y a quelqu’un ?', 'C’est un hôtel ?', 'Je porterai plainte']
};
