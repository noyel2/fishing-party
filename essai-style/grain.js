// La patte : une seule petite image peinte au chargement, quatre matières dedans.
// rouge : touches de pinceau, vert : veines du bois, bleu : mailles du tricot, alpha : écailles
import { THREE } from './formes.js';
export function grain() {
  const N = 512; let g = 77; const r = () => (g = g * 16807 % 2147483647) / 2147483647;
  const toile = f => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#808080'; x.fillRect(0, 0, N, N); f(x); return x.getImageData(0, 0, N, N).data; };
  const partout = (x, y, m, f) => { for (const a of [-N, 0, N]) for (const b of [-N, 0, N]) if (x + a > -m && x + a < N + m && y + b > -m && y + b < N + m) f(x + a, y + b); };
  const pin = toile(x => { for (const [n, l, e, o] of [[70, 90, 60, .16], [260, 34, 17, .2], [620, 17, 7, .26]]) for (let i = 0; i < n; i++) { const X = r() * N, Y = r() * N, a = -.9 + (r() - .5) * 1.1, v = r() < .5 ? 0 : 255, L = l * (.6 + r() * .8), E = e * (.6 + r() * .8), q = o * (.5 + r() * .5); partout(X, Y, l * 1.5, (u, w) => { x.fillStyle = `rgba(${v},${v},${v},${q})`; x.beginPath(); x.ellipse(u, w, L, E, a, 0, 7); x.fill(); }); } });
  const bois = toile(x => { x.lineCap = 'round'; for (let i = 0; i < 150; i++) { const Y = r() * N, X = r() * N, L = 120 + r() * 330, v = r() < .62 ? 0 : 255, o = .1 + r() * .24, w = 1.5 + r() * 7, k = (r() - .5) * 26; partout(X, Y, 480, (u, t) => { x.strokeStyle = `rgba(${v},${v},${v},${o})`; x.lineWidth = w; x.beginPath(); x.moveTo(u, t); x.bezierCurveTo(u + L * .3, t + k, u + L * .7, t - k, u + L, t); x.stroke(); }); } for (let i = 0; i < 5; i++) { const X = r() * N, Y = r() * N; partout(X, Y, 60, (u, t) => { for (const [a, o] of [[26, .12], [17, .2], [8, .4]]) { x.fillStyle = `rgba(0,0,0,${o})`; x.beginPath(); x.ellipse(u, t, a * 1.7, a * .62, 0, 0, 7); x.fill(); } }); } });
  const D = new Uint8Array(N * N * 4), P = 8; for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k += 4) {
    D[k] = pin[k]; D[k + 1] = bois[k];
    { const c = N / P, u = (i % c) / c, a = Math.abs(u - .5) * 2, y = ((j / c - (1 - a) * .55) % 1 + 1) % 1, m = Math.sin(Math.PI * y) ** .7 * Math.sin(Math.PI * Math.min(1, a * .92 + .06)) ** .55; D[k + 2] = 60 + 135 * m; }
    { const c = N / P, q = j / (c * .5), l = Math.floor(q); let best = 9; for (const e of [0, 1]) { const n = l - e, y = q - n, u = ((i / c + (n & 1) * .5) % 1 + 1) % 1 - .5, d = Math.hypot(u * 1.72, y * .52); if (d < .93 && best === 9) best = d; } const d = best === 9 ? 0 : best; D[k + 3] = 118 + 80 * Math.max(0, (d - .25)) - 190 * Math.max(0, d - .74); } }
  const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 1; t.needsUpdate = true; return t;
}
