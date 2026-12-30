// Le décor immobile, envoyé à la carte graphique par paquets. Il est découpé en petites cases : à chaque image, seules celles
// qui sont dans le champ partent, toutes ensemble. Plus les cases sont petites, moins on calcule de formes hors de l'écran.
import { THREE } from './formes.js';
import { plie } from './grenier.js';
const M = new THREE.Matrix4(), F = new THREE.Frustum();
// une fois les sommets chez la carte graphique, notre copie ne sert plus à rien : elle est rendue au téléphone
let garde = 0; export const garder = () => { garde = 1; }; // l'atelier des ombres (?cuit) relit les sommets
// (les autres mondes, loin à l'ouest, sont d'abord confiés au grenier : il saura les ressortir)
const rendre = function () { if (this.monde) plie(this); this.array = new this.array.constructor(0); };
export const libere = g => { if (garde) return g; const w = g.boundingBox && g.boundingBox.max.x < -200 ? 1 : 0; for (const a of [...Object.values(g.attributes), g.index]) if (a) { a.monde = w; a.onUpload(rendre); } return g; };

export class Paquets extends THREE.Mesh {
  // cases : { visible, i0, n } ; chacune est faite de petites cases qui se suivent dans l'index
  constructor(g, m, cases, deb, nb, bo, de) {
    super(g, m); const n = nb.length; this.cases = cases; this.deb = deb; this.nb = nb; this.bo = bo; this.de = de;
    this.D = new Int32Array(n); this.N = new Int32Array(n); this.k = 0; this.cle = new Float32Array(cases.length); this.ord = new Uint32Array(cases.length); this.matrixAutoUpdate = false;
  }
  onBeforeRender(R, S, cam, g) {
    M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(this.matrixWorld); F.setFromProjectionMatrix(M);
    const P = F.planes, B = this.bo, { cases, cle, ord, D, N, de, deb, nb } = this, e = M.elements; let v = 0, k = 0, fin = -1;
    const dans = q => { for (let j = 0; j < 6; j++) { const p = P[j], n = p.normal; if (n.x * (n.x > 0 ? B[q + 3] : B[q]) + n.y * (n.y > 0 ? B[q + 4] : B[q + 1]) + n.z * (n.z > 0 ? B[q + 5] : B[q + 2]) + p.constant < 0) return 0; } return 1; };
    // du plus proche au plus lointain : ce qui est caché derrière n'est pas colorié
    for (let i = 0; i < cases.length; i++) if (cases[i].visible) { const b = cases[i].boundingSphere, r = b.radius; let ok = 1; for (let j = 0; j < 6; j++) if (P[j].distanceToPoint(b.center) < -r) { ok = 0; break; } if (!ok) continue; const c = b.center; cle[i] = (e[2] * c.x + e[6] * c.y + e[10] * c.z + e[14]) / (e[3] * c.x + e[7] * c.y + e[11] * c.z + e[15] || 1); if (cam.isPerspectiveCamera) cle[i] = e[3] * c.x + e[7] * c.y + e[11] * c.z + e[15]; let j = v++; while (j && cle[ord[j - 1]] > cle[i]) { ord[j] = ord[j - 1]; j--; } ord[j] = i; }
    for (let a = 0; a < v; a++) { const i = ord[a]; for (let q = de[i]; q < de[i + 1]; q++) if (dans(q * 6)) { if (deb[q] === fin) N[k - 1] += nb[q]; else { D[k] = deb[q] * 4; N[k++] = nb[q]; } fin = deb[q] + nb[q]; } }
    this.k = k; g.setDrawRange(k ? D[0] / 4 : 0, k ? N[0] : 0);
  }
  // le programme et les sommets sont déjà en place : le reste suit sans rien changer
  onAfterRender(R) {
    const k = this.k - 1; if (k < 1) return; const gl = R.getContext(), { D, N } = this; if (this.mx === undefined) this.mx = R.extensions.get('WEBGL_multi_draw');
    if (this.mx) this.mx.multiDrawElementsWEBGL(gl.TRIANGLES, N, 1, gl.UNSIGNED_INT, D, 1, k); else for (let i = 1; i <= k; i++) gl.drawElements(gl.TRIANGLES, N[i], gl.UNSIGNED_INT, D[i]);
    let t = 0; for (let i = 1; i <= k; i++) t += N[i]; R.info.render.triangles += t / 3;
  }
}
// range les triangles par cases de t pas de côté, puis par petites cases. Rend le groupe à poser dans la scène ;
// ses cases (G.cases) se montrent ou se cachent une à une, et chacune a sa forme pour la carte des ombres
export function paquets(g, m, t, omb) {
  const R = g.userData.r, X = g.attributes.position.array, I = g.index.array, n = I.length, f = t > 24 ? 6 : t > 7 ? 3 : 2, u = t / f, B = new Map(), C = [], T = new Int32Array(n / 3);
  let r = 0; for (let i = 0; i < n; i += 3) {
    if (R) while (R[r + 2] <= i) r += 2; const fin = R && R[r + 1] < .3 ? 1 : 0, a = I[i] * 3, x = Math.floor((X[a] + 3) / t), z = Math.floor((X[a + 2] + 3) / t), k = ((x + 4096) * 8192 + z + 4096) * 2 + fin; let c = B.get(k);
    if (!c) { B.set(k, c = { visible: true, fin, j: C.length, nb: new Int32Array(f * f) }); C.push(c); }
    const q = Math.min(f - 1, Math.floor((X[a] + 3 - x * t) / u)) + f * Math.min(f - 1, Math.floor((X[a + 2] + 3 - z * t) / u)), p = q < 0 ? 0 : q; c.nb[p]++; T[i / 3] = c.j * f * f + p;
  }
  const ff = f * f, pos = new Int32Array(C.length * ff), deb = [], nb = [], bo = [], de = [0], ou = new Int32Array(C.length * ff).fill(-1); let s = 0;
  for (const c of C) { c.i0 = s; for (let q = 0; q < ff; q++) if (c.nb[q]) { ou[c.j * ff + q] = deb.length; pos[c.j * ff + q] = s; deb.push(s); nb.push(c.nb[q] * 3); bo.push(1e9, 1e9, 1e9, -1e9, -1e9, -1e9); s += c.nb[q] * 3; } c.n = s - c.i0; de.push(deb.length); }
  const J = new Uint32Array(n), O = new Float64Array(bo); for (let i = 0; i < n; i += 3) { const q = T[i / 3], o = ou[q] * 6; let p = pos[q]; pos[q] += 3; for (let k = 0; k < 3; k++) { const v = I[i + k], a = v * 3, x = X[a], y = X[a + 1], z = X[a + 2]; J[p++] = v; if (x < O[o]) O[o] = x; if (x > O[o + 3]) O[o + 3] = x; if (y < O[o + 1]) O[o + 1] = y; if (y > O[o + 4]) O[o + 4] = y; if (z < O[o + 2]) O[o + 2] = z; if (z > O[o + 5]) O[o + 5] = z; } }
  for (let i = 0; i < O.length; i++) O[i] += i % 6 < 3 ? -1e-3 : 1e-3;
  const idx = new THREE.BufferAttribute(J, 1), forme = () => { const q = new THREE.BufferGeometry(); for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); q.setIndex(idx); return q; }, tout = forme(), bT = new THREE.Box3(), G = new THREE.Group();
  for (const c of C) { const b = new THREE.Box3(); for (let q = de[c.j]; q < de[c.j + 1]; q++) { b.min.min(v.set(O[q * 6], O[q * 6 + 1], O[q * 6 + 2])); b.max.max(v.set(O[q * 6 + 3], O[q * 6 + 4], O[q * 6 + 5])); } bT.union(b); c.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); c.castShadow = !!omb; delete c.nb; c.forme = () => { const q = forme(); q.setDrawRange(c.i0, c.n); q.boundingSphere = c.boundingSphere; (tout.userData.formes ||= []).push(q); return q; }; }
  tout.boundingBox = bT; tout.boundingSphere = bT.getBoundingSphere(new THREE.Sphere()); libere(tout); if (!garde) g.setIndex(null);
  const o = new Paquets(tout, m, C, Int32Array.from(deb), Int32Array.from(nb), Float32Array.from(O), Int32Array.from(de)); o.castShadow = o.receiveShadow = !!omb; G.add(o); G.cases = C; return G;
}
const v = new THREE.Vector3();
// Les copies d'une même forme (nuages, nénuphars, bouffées…) : seules celles qui sont dans le champ partent à la carte graphique.
// Les places se donnent toujours par setMatrixAt, comme avant. m : de combien la forme peut déborder dans l'image (fixe, puis selon la taille)
const ELA = [];
export function elague(o, m = .1, mk = .05) {
  const N = o.instanceMatrix.count, A = o.instanceMatrix.array.slice(), S = new Float32Array(N * 4); o.geometry.boundingSphere || o.geometry.computeBoundingSphere(); const g = o.geometry.boundingSphere, M_ = new THREE.Matrix4();
  o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.nb = o.count; o.count = 0; o.frustumCulled = false; let sale = 1, n = 0; const der = new Int32Array(N).fill(-1);
  const boule = i => { const e = M_.fromArray(A, i * 16).elements, c = g.center, k = M_.getMaxScaleOnAxis(); S[i * 4] = e[0] * c.x + e[4] * c.y + e[8] * c.z + e[12]; S[i * 4 + 1] = e[1] * c.x + e[5] * c.y + e[9] * c.z + e[13]; S[i * 4 + 2] = e[2] * c.x + e[6] * c.y + e[10] * c.z + e[14]; S[i * 4 + 3] = k * (g.radius + mk) + m; };
  for (let i = 0; i < N; i++) boule(i);
  o.setMatrixAt = (i, q) => { q.toArray(A, i * 16); boule(i); sale = 1; };
  ELA.push({ o, tri(P) { const a = o.instanceMatrix.array, w = o.matrixWorld.elements; let k = 0, neuf = sale; for (let i = 0; i < o.nb; i++) { const q = i * 4, x = S[q] + w[12], y = S[q + 1] + w[13], z = S[q + 2] + w[14], r = S[q + 3]; let j = 0; for (; j < 6; j++) { const p = P[j], v = p.normal; if (v.x * x + v.y * y + v.z * z + p.constant < -r) break; } if (j < 6) continue; if (der[k] !== i) { der[k] = i; neuf = 1; } k++; }
    if (k !== n) { n = k; neuf = 1; } o.count = k; if (!neuf) return; sale = 0; for (let i = 0; i < k; i++) { const d = i * 16, s = der[i] * 16; for (let j = 0; j < 16; j++) a[d + j] = A[s + j]; } o.instanceMatrix.clearUpdateRanges(); if (k) o.instanceMatrix.addUpdateRange(0, k * 16); o.instanceMatrix.needsUpdate = true; } });
  return o;
}
const vu = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
// à brancher sur scene.onBeforeRender : la vue est connue, rien n'est encore parti
export const elaguer = (R, S, cam) => { M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); F.setFromProjectionMatrix(M); for (const e of ELA) if (vu(e.o)) e.tri(F.planes); };
