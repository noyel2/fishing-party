// La patte : une seule petite image peinte au chargement, quatre matières dedans.
// rouge : pointillé fin, vert : veines du bois, bleu : mailles du tricot, alpha : écailles
import { THREE } from './formes.js';
export function grain() {
  const N = 512; let g = 77; const r = () => (g = g * 16807 % 2147483647) / 2147483647;
  const toile = f => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#808080'; x.fillRect(0, 0, N, N); f(x); return x.getImageData(0, 0, N, N).data; };
  const partout = (x, y, m, f) => { for (const a of [-N, 0, N]) for (const b of [-N, 0, N]) if (x + a > -m && x + a < N + m && y + b > -m && y + b < N + m) f(x + a, y + b); };
  // pointillé : des points tous de la même taille, chacun avec son rang ; plus c'est dense, plus il en sort
  const pin = new Uint8Array(N * N), M = 36, cs = N / M; for (let b = 0; b < M; b++) for (let a = 0; a < M; a++) { const X = (a + .5 + (b & 1) * .5 + (r() - .5) * .62) * cs, Y = (b + .5 + (r() - .5) * .62) * cs, h = 255 * (1 - r() * .8), q = 3 + r() * .9; for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const u = Math.floor(X) + x, w = Math.floor(Y) + y, d = Math.hypot(u + .5 - X, w + .5 - Y), e = Math.max(0, Math.min(1, (q - d) / 1.5 + .5)), o = ((w % N + N) % N) * N + (u % N + N) % N; pin[o] = Math.max(pin[o], h * e); } }
  const bois = toile(x => { x.lineCap = 'round'; for (let i = 0; i < 170; i++) { const Y = r() * N, X = r() * N, L = 40 + r() * 190, v = r() < .75 ? 0 : 255, o = .3 + r() * .35, w = 1.6 + r() * 2.2, k = (r() - .5) * 12; partout(X, Y, 260, (u, t) => { x.strokeStyle = `rgba(${v},${v},${v},${o})`; x.lineWidth = w; x.beginPath(); x.moveTo(u, t); x.bezierCurveTo(u + L * .3, t + k, u + L * .7, t - k, u + L, t); x.stroke(); }); } for (let i = 0; i < 4; i++) { const X = r() * N, Y = r() * N; partout(X, Y, 60, (u, t) => { x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 2.4; for (const a of [5, 12, 20]) { x.beginPath(); x.ellipse(u, t, a * 1.7, a * .62, 0, 0, 7); x.stroke(); } }); } });
  const D = new Uint8Array(N * N * 4), P = 8; for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k += 4) {
    D[k] = pin[j * N + i]; D[k + 1] = bois[k];
    { const c = N / P, u = (i % c) / c, a = Math.abs(u - .5) * 2, y = ((j / c - (1 - a) * .55) % 1 + 1) % 1, m = Math.sin(Math.PI * y) ** .7 * Math.sin(Math.PI * Math.min(1, a * .92 + .06)) ** .55; D[k + 2] = 60 + 135 * m; }
    { const c = N / P, q = j / (c * .5), l = Math.floor(q); let best = 9; for (const e of [0, 1]) { const n = l - e, y = q - n, u = ((i / c + (n & 1) * .5) % 1 + 1) % 1 - .5, d = Math.hypot(u * 1.72, y * .52); if (d < .93 && best === 9) best = d; } const d = best === 9 ? 0 : best; D[k + 3] = 118 + 80 * Math.max(0, (d - .25)) - 190 * Math.max(0, d - .74); } }
  const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 1; t.needsUpdate = true; return t;
}
