// Ce que la pêche demande au monde : quelques fonctions courtes, communes à tous ses fichiers
const V3 = THREE.Vector3, C = c => new THREE.Color(c), clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const EYE = new V3(), lake = (x, z) => -W.lac(x, z), sol = (x, z) => W.sol(x, z); // lake : largeur d'eau jusqu'à la rive, négatif sur la terre
const NOMS = { jour: 'Plein jour', couchant: 'Coucher de soleil', nuit: 'Nuit', hiver: 'Hiver', brume: 'Brume', automne: 'Automne', orage: 'Orage', lagon: 'Lagon', neon: 'Néon' };
const Look = { get id() { return ({ soir: 'couchant', nuit: 'nuit' })[W.heure()] || 'jour'; }, name: k => NOMS[k] || k };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
