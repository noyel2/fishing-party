// La patte : une seule petite image peinte au chargement, quatre matières dedans.
// rouge : libre, vert : veines du bois, bleu : mailles du tricot, alpha : écailles
import { THREE } from './formes.js';
export function grain() {
  const N = 512; let g = 77; const r = () => (g = g * 16807 % 2147483647) / 2147483647;
  const toile = f => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#808080'; x.fillRect(0, 0, N, N); f(x); return x.getImageData(0, 0, N, N).data; };
  const partout = (x, y, m, f) => { for (const a of [-N, 0, N]) for (const b of [-N, 0, N]) if (x + a > -m && x + a < N + m && y + b > -m && y + b < N + m) f(x + a, y + b); };
  const bois = toile(x => { x.lineCap = 'round'; for (let i = 0; i < 170; i++) { const Y = r() * N, X = r() * N, L = 40 + r() * 190, v = r() < .75 ? 0 : 255, o = .3 + r() * .35, w = 1.6 + r() * 2.2, k = (r() - .5) * 12; partout(X, Y, 260, (u, t) => { x.strokeStyle = `rgba(${v},${v},${v},${o})`; x.lineWidth = w; x.beginPath(); x.moveTo(u, t); x.bezierCurveTo(u + L * .3, t + k, u + L * .7, t - k, u + L, t); x.stroke(); }); } for (let i = 0; i < 4; i++) { const X = r() * N, Y = r() * N; partout(X, Y, 60, (u, t) => { x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 2.4; for (const a of [5, 12, 20]) { x.beginPath(); x.ellipse(u, t, a * 1.7, a * .62, 0, 0, 7); x.stroke(); } }); } });
  const D = new Uint8Array(N * N * 4), P = 8; for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k += 4) {
    D[k] = 128; D[k + 1] = bois[k];
    { const c = N / P, u = (i % c) / c, a = Math.abs(u - .5) * 2, y = ((j / c - (1 - a) * .55) % 1 + 1) % 1, m = Math.sin(Math.PI * y) ** .7 * Math.sin(Math.PI * Math.min(1, a * .92 + .06)) ** .55; D[k + 2] = 60 + 135 * m; }
    { const c = N / P, q = j / (c * .5), l = Math.floor(q); let best = 9; for (const e of [0, 1]) { const n = l - e, y = q - n, u = ((i / c + (n & 1) * .5) % 1 + 1) % 1 - .5, d = Math.hypot(u * 1.72, y * .52); if (d < .93 && best === 9) best = d; } const d = best === 9 ? 0 : best; D[k + 3] = 118 + 80 * Math.max(0, (d - .25)) - 190 * Math.max(0, d - .74); } }
  const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 1; t.needsUpdate = true; return t;
}

// La trame du monde, comme en impression : motifs réguliers, tous pareils, tous alignés.
// rouge : points, vert : lignes en biais, bleu : vaguelettes, alpha : petites croix. choix 1 : tout en points, 2 : tout en lignes
export function trame(choix = 0) {
  const N = 256, M = 8, c = N / M, D = new Uint8Array(N * N * 4), b = (d, r) => 255 * Math.max(0, Math.min(1, (r - d) / 1.6 + .5)), mod = (a, n) => ((a % n) + n) % n;
  for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k += 4) { const x = i + .5, y = j + .5, u = mod(x, c) - c / 2, v = mod(y, c) - c / 2, u2 = mod(x + c / 2, c) - c / 2, v2 = mod(y + c / 2, c) - c / 2;
    const pt = b(Math.min(Math.hypot(u, v), Math.hypot(u2, v2)), 5.4), li = b(Math.abs(mod(x + y, c) - c / 2) * .7071, 3), va = b(Math.abs(mod(y + Math.sin(x / (c * 2) * Math.PI * 2) * 5, c) - c / 2) * .85, 3);
    const w = Math.floor(x / c) + Math.floor(y / c) & 1 ? 99 : Math.min(Math.max(Math.abs(u) - 8, Math.abs(v)), Math.max(Math.abs(v) - 8, Math.abs(u))), cr = b(w, 2.6);
    const q = choix === 1 ? [pt, pt, pt, pt] : choix === 2 ? [li, li, va, va] : [pt, li, va, cr]; for (let e = 0; e < 4; e++) D[k + e] = q[e]; }
  const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
