'use strict';
// Tous les modèles 3D, construits à partir de formes simples. Aucun fichier 3D à charger.
const Model = (() => {
  const mats = {}, geos = {};
  const mat = (c, o = '') => mats[c + o] ||= Object.assign(new THREE.MeshStandardMaterial({ color: c, roughness: .62, metalness: 0, flatShading: o.includes('f'), side: o.includes('d') ? 2 : 0, emissive: o.includes('e') ? c : '#000', emissiveIntensity: o.includes('e') ? .55 : 0, transparent: o.includes('t'), opacity: o.includes('t') ? .5 : 1 }), { userData: { c, o: o.replace('s', '') } });
  const geo = (k, f) => geos[k] ||= f();
  // add(parent, géométrie, couleur, [position], [rotation], [échelle], options)
  const add = (g, ge, c, p = [0, 0, 0], r, s, o) => { const m = new THREE.Mesh(ge, typeof c === 'string' ? mat(c, o) : c); m.position.set(...p); if (r) m.rotation.set(...r); if (s) typeof s === 'number' ? m.scale.setScalar(s) : m.scale.set(...s); m.castShadow = true; g.add(m); return m; };
  const BOX = geo('b', () => new THREE.BoxGeometry(1, 1, 1)), SPH = geo('s', () => new THREE.SphereGeometry(1, 20, 14)), ICO = geo('i', () => new THREE.IcosahedronGeometry(1, 1)), CYL = geo('c', () => new THREE.CylinderGeometry(1, 1, 1, 18)), CONE = geo('k', () => new THREE.ConeGeometry(1, 1, 16));
  const cyl = (a, b, n = 20) => geo(`c${a}|${b}|${n}`, () => new THREE.CylinderGeometry(a, b, 1, n)), tor = (t, arc = TAU) => geo(`t${t}|${arc}`, () => new THREE.TorusGeometry(1, t, 8, 24, arc));
  const box = (g, c, p, s, r, o) => add(g, BOX, c, p, r, s, o), sph = (g, c, p, s, o = 's', r) => add(g, SPH, c, p, r, s, o), cy = (g, c, p, r, h, rot, o) => add(g, CYL, c, p, rot, [r, h, r], o), cone = (g, c, p, r, h, rot, o) => add(g, CONE, c, p, rot, [r, h, r], o);
  const tube = (g, c, pts, r, o = 's') => add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), 20, r, 8), c, undefined, undefined, undefined, o);
  const flat = pts => { const s = new THREE.Shape(); s.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) s.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); return new THREE.ShapeGeometry(s, 8); };
  const G = () => new THREE.Group(), H2 = Math.PI / 2;

  /* ----- Fusion : un objet composé de 30 pièces devient 1 ou 2 maillages ----- */
  function gather(root, skip) {
    root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), out = {}, live = [], v = new V3(), c = new THREE.Color(), nm = new THREE.Matrix3(), mw = new THREE.Matrix4();
    (function go(o) { if (skip && o !== root && o.userData.live) { live.push(o); return; } o.children.forEach(go); if (!o.isMesh) return;
      const M0 = o.material, u = M0.userData, vcol = M0.vertexColors && !M0.map, k = u.c || vcol ? '#' + (u.o || '') : M0.uuid, b = out[k] ||= { M: M0, own: !(u.c || vcol), o: u.o || '', p: [], n: [], c: [], uv: [], x: [] }, ge = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, P = ge.attributes.position, N = ge.attributes.normal, K = ge.attributes.color, T = ge.attributes.uv;
      mw.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(mw); if (u.c) c.set(u.c); const flip = mw.determinant() < 0;
      for (let i = 0; i < P.count; i++) { const j = flip ? i - i % 3 + (2 - i % 3) : i; v.fromBufferAttribute(P, j).applyMatrix4(mw); b.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, j).applyMatrix3(nm).normalize(); b.n.push(v.x, v.y, v.z); if (vcol || M0.vertexColors) b.c.push(K.getX(j), K.getY(j), K.getZ(j)); else b.c.push(c.r, c.g, c.b); if (b.own) b.uv.push(T ? T.getX(j) : 0, T ? T.getY(j) : 0); b.x.push(vcol ? 1 : 0, (u.o || '').includes('e') ? 1 : 0); } })(root);
    return { out, live };
  }
  const toGeo = b => { const q = new THREE.BufferGeometry(), f = (n, a, k) => q.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), k)); f('position', b.p, 3); f('normal', b.n, 3); f('color', b.c, 3); if (b.own) f('uv', b.uv, 2); return q; };
  const vms = {}, vm = o => vms[o] ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, side: o.includes('d') ? 2 : 0, flatShading: o.includes('f'), transparent: o.includes('t'), opacity: o.includes('t') ? .5 : 1, }); const vm0 = vm; const glowM = o => { const m = vm0(o); if (o.includes('e') && !m.userData.g) { m.userData.g = 1; m.onBeforeCompile = s => { s.uniforms.uN = Gfx.U.night; s.fragmentShader = 'uniform float uN;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*(.25+1.3*uN);'); }; m.customProgramCacheKey = () => 'glow'; } return m; };
  function bake(root) { const { out, live } = gather(root, true), g = G(); for (const k in out) { const b = out[k], m = new THREE.Mesh(toGeo(b), b.own ? b.M : glowM(b.o)); m.castShadow = m.receiveShadow = true; g.add(m); } live.forEach(o => g.add(o)); g.userData = root.userData; return g; }

  /* ----- Poissons : longueur 1, tête vers +x ----- */
  const eye = (g, x, y, z, r) => { sph(g, '#ffffff', [x, y, z], r); const k = Math.sign(z) || 1; sph(g, INK, [x + r * .32, y + r * .05, z + k * r * .52], r * .62); sph(g, '#ffffff', [x + r * .55, y + r * .35, z + k * r * .98], r * .2, 'se'); };
  const ACC = {
    moustache(g, h, w) { for (const s of [-1, 1]) tube(g, '#5a3520', [[.42, 0, s * .02], [.42, -.04, s * (w * .8 + .06)], [.34, 0, s * (w + .15)]], .022); },
    tie(g, h) { cone(g, '#e23c4b', [.16, -h * .95, 0], .06, .16, [0, 0, 0]); sph(g, '#ffffff', [.16, -h * .86, 0], .035); },
    crown(g, h) { const c = G(); c.position.set(.14, h * .98, 0); add(c, geo('cr', () => new THREE.CylinderGeometry(.12, .1, .08, 12, 1, true)), '#ffd23c', [0, 0, 0], undefined, undefined, 'de'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; cone(c, '#ffd23c', [Math.cos(a) * .11, .08, Math.sin(a) * .11], .035, .1, undefined, 'e'); sph(c, i % 2 ? '#ff4f6d' : '#38b6ff', [Math.cos(a) * .115, 0, Math.sin(a) * .115], .02); } c.rotation.z = -.15; g.add(c); },
    cap(g, h) { sph(g, '#2b5fd0', [.2, h * .82, 0], [.13, .09, .12]); box(g, '#1c3f91', [.34, h * .82, 0], [.16, .02, .17], [0, 0, -.15]); },
    beret(g, h) { sph(g, '#c4283c', [.2, h * .95, .02], [.15, .05, .14]); cy(g, INK, [.2, h * .95 + .06, .02], .012, .05); },
    glasses(g, h, w) { for (const s of [-1, 1]) { box(g, '#14182a', [.29, h * .32, s * (w * .84 + .02)], [.13, .09, .03], [0, s * .3, 0]); box(g, '#14182a', [.17, h * .35, s * w], [.16, .02, .02]); } box(g, '#14182a', [.37, h * .36, 0], [.03, .025, w * 1.5]); },
    teeth(g, h, w) { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) cone(g, '#ffffff', [.3 + i * .04, -.05, s * (w * .7 - i * .012)], .018, .07, [Math.PI, 0, 0]); },
    patch(g, h, w) { sph(g, INK, [.29, h * .3, w * .82], [.07, .07, .035]); add(g, tor(.05), INK, [.24, h * .1, 0], [0, H2, .3], [w * 1.02, h * .98, .2]); },
    sword(g) { cone(g, '#dfe8f5', [.66, .02, 0], .035, .5, [0, 0, -H2]); cy(g, '#ffc933', [.42, .02, 0], .06, .03, [0, 0, H2]); },
    nose(g) { sph(g, '#ff2f45', [.47, .02, 0], .065); },
    spikes(g, h, w) { for (let i = 0; i < 34; i++) { const y = 1 - 2 * (i + .5) / 34, a = i * 2.4, q = Math.sqrt(1 - y * y), v = new V3(Math.cos(a) * q, y, Math.sin(a) * q), m = cone(g, '#c98f2c', [v.x * .42, v.y * h, v.z * w], .022, .11); m.quaternion.setFromUnitVectors(new V3(0, 1, 0), v); } },
    horn(g, h) { cone(g, '#ffe06b', [.32, h * .85 + .1, 0], .04, .3, [0, 0, -.5], 'e'); },
    hammer(g, h) { cy(g, '#8a5a34', [.53, .1, 0], .02, .3, [0, 0, -.6]); box(g, '#8794a6', [.62, .23, 0], [.2, .1, .1], [0, 0, -.6]); },
    banana(g, h) { sph(g, '#17162a', [.12, h * .92, 0], [.2, .1, .13]); sph(g, '#17162a', [.32, h * .96, 0], [.11, .1, .1]); },
    lantern(g, h) { tube(g, '#3c2a50', [[.1, h * .85, 0], [.24, h + .22, 0], [.46, h + .16, 0], [.52, h, 0]], .014); sph(g, '#fff38a', [.52, h - .03, 0], .06, 'se'); sph(g, '#fff38a', [.52, h - .03, 0], .11, 'set'); }
  };
  function partyHat(g, h) { cone(g, '#ff4f9a', [.14, h + .1, 0], .08, .24); sph(g, '#ffe45c', [.14, h + .23, 0], .035); add(g, tor(.2), '#7bf0ff', [.14, h + .04, 0], [H2, 0, 0], .066); }
  function body(f, w) {
    const ge = new THREE.SphereGeometry(1, 40, 34); ge.rotateZ(-H2); const p = ge.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), dark = f.pc || mix(f.c, INK, .35);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = x < 0 ? 1 + x * .62 : 1 - x * x * .12, X = x * .46, Y = y * k; const bl = sstep(-.45, .12, Y); let q = mix(mix(f.c2, f.c, bl), mix(f.c, INK, .42), sstep(.35, 1, Y) * .8); const up = Y > -.05;
      if (f.pat === 'stripe' && up && Math.sin(X * 48) > .35 && X < .2) q = dark; if (f.pat === 'band' && [-.24, 0, .18].some(b => Math.abs(X - b) < .035)) q = dark;
      if (f.pat === 'dot' && up && hash(Math.floor(X * 22) * 7 + Math.floor(Y * 6) * 3 + (z > 0 ? 50 : 0)) > .7) q = dark; if (f.pat === 'line' && Math.abs(Y - .25) < .14 && X < .24) q = dark;
      if (f.pat === 'scale' && Y > -.5 && X < .16 && (Math.floor(X * 30) + Math.floor(Y * 7)) & 1) q = mix(q, dark, .38); if (f.pat === 'rivet' && Math.abs(Math.sin(X * 20)) < .1) q = dark;
      c.set(q); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; p.setXYZ(i, X, Y * f.h, z * k * w);
    }
    ge.setAttribute('color', new THREE.BufferAttribute(col, 3)); ge.computeVertexNormals(); return ge;
  }
  const vmat = {}; const vc = (g, gh) => vmat[g + '' + gh] ||= new THREE.MeshLambertMaterial({ vertexColors: true, transparent: gh, opacity: gh ? .72 : 1, emissive: g ? '#7a4a00' : gh ? '#2a5a70' : '#000' });
  function fishRaw(f0, o = {}) {
    let f = f0; if (o.gold) f = { ...f, c: '#ffc62e', c2: '#fff6bf', pc: '#e08a00' };
    const g = G(), fin = mix(f.c, INK, .2), h = f.h, w = f.acc === 'spikes' ? h * .95 : Math.max(.075, h * .52), so = f.ghost ? 'dt' : 'd'; g.userData.tail = [];
    if (f.k === 'octo') {
      sph(g, f.c, [.2, .06, 0], [.27, .25, .24]); for (let i = 0; i < 6; i++) sph(g, f.c2, [.06 + hash(i) * .2, .14 + hash(i + 9) * .14, (i % 2 ? 1 : -1) * (.13 + hash(i + 4) * .06)], .03);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, y = Math.cos(a) * .12, z = Math.sin(a) * .13, t = G(); tube(t, i % 2 ? f.c : fin, [[.06, y, z], [-.12, y * 1.8, z * 1.8], [-.3, y * 2.3 - .04, z * 2.2], [-.45, y * 1.9 + .06, z * 2.5]], .036); g.add(t); g.userData.tail.push([t, .16, i]); }
      for (const s of [-1, 1]) eye(g, .36, .1, s * .12, .065); add(g, tor(.18, Math.PI), INK, [.44, .02, 0], [Math.PI, H2, 0], [.05, .04, .05]); if (f.acc) { const a = G(); a.position.x = .02; ACC[f.acc](a, .3, .2); g.add(a); } else if (o.party) partyHat(g, .3);
    } else if (f.k === 'eel') {
      for (let i = 0; i < 9; i++) { const s = G(), r = h * .8 * (1 - i * .085); s.position.x = .32 - i * .092; sph(s, i % 2 ? f.c : mix(f.c, f.c2, .18), [0, 0, 0], [.07, r, r * .85]); sph(s, f.c2, [0, -r * .3, 0], [.066, r * .75, r * .7]); if (i && i < 8) cone(s, fin, [0, r + .015, 0], .025, .07); g.add(s); g.userData.tail.push([s, 0, i, 1]); }
      sph(g, f.c, [.4, .01, 0], [.1, h * .95, h * .85]); for (const s of [-1, 1]) eye(g, .43, h * .5, s * h * .6, .038); if (f.acc) { const a = G(); a.position.x = .15; ACC[f.acc](a, h, h * .7); g.add(a); } else if (o.party) { const a = G(); a.position.x = .25; partyHat(a, h); g.add(a); }
    } else {
      const m = add(g, body(f, w), vc(!!o.gold, !!f.ghost)); g.userData.body = m; const t = G(); t.position.x = -.4;
      add(t, f.shark ? flat([.04, 0, -.06, .1, -.2, h + .14, -.13, .04, -.17, -h - .02, -.05, -.05, .04, 0]) : flat([.05, 0, -.08, .04, -.22, h * .8 + .06, -.24, h * .3, -.13, 0, -.24, -h * .3, -.22, -h * .8 - .06, -.08, -.04, .05, 0]), fin, undefined, undefined, undefined, so); g.add(t); g.userData.tail.push([t, .5, 0]);
      add(g, f.shark ? flat([-.08, h * .8, 0, h + .1, -.02, h + .22, .1, h + .1, .14, h * .8]) : flat([-.22, h * .5, -.16, h + .16, -.02, h + .1, .14, h + .08, .16, h * .7]), fin, undefined, undefined, undefined, so); add(g, flat([-.12, -h * .6, -.18, -h - .1, -.06, -h - .08, 0, -h, .02, -h * .8]), fin, undefined, undefined, undefined, so);
      for (const s of [-1, 1]) { const a = G(); a.position.set(.08, -h * .25, s * w * .92); a.rotation.set(s * .9, s * .5, 0); add(a, flat([0, .04, -.12, .06, -.19, -.03, -.1, -.09, 0, -.04]), fin, undefined, undefined, undefined, so); g.add(a); g.userData.tail.push([a, .3, s]); if (!(f.acc === 'patch' && s > 0)) eye(g, .29, h * .3, s * w * .74, clamp(h * .24, .038, .068)); }
      sph(g, '#5b1f33', [.445, -h * .12, 0], [.025, .03, w * .28]); if (f.acc) ACC[f.acc](g, h, w); if (o.party && !['crown', 'cap', 'banana', 'horn', 'beret'].includes(f.acc)) partyHat(g, h * .9);
    }
    return g;
  }
  // Un poisson = un seul maillage, courbé par la carte graphique : il ondule de la tête à la queue.
  const fgeo = {};
  function fish(f, o = {}) {
    const key = f.id + (o.gold ? 'g' : '') + (o.party ? 'p' : ''); if (!fgeo[key]) { const { out } = gather(fishRaw(f, o)), all = { p: [], n: [], c: [], x: [] }; for (const k in out) for (const a in all) all[a] = all[a].concat(out[k][a]); fgeo[key] = toGeo(all); fgeo[key].setAttribute('aX', new THREE.BufferAttribute(new Float32Array(all.x), 2)); }
    const u = { uT: { value: 0 }, uA: { value: .5 }, uB: { value: 0 }, uW: { value: 0 }, uG: { value: new THREE.Color('#000') }, uD: { value: new THREE.Color('#0a4a6a') }, uO: { value: 1 }, ti: Gfx.U.t }, gh = !!f.ghost;
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: o.gold ? .22 : .3, metalness: o.gold ? .55 : .08, envMapIntensity: 1.1, side: 2, transparent: true, opacity: gh ? .78 : 1 }); if (f.rainbow) u.rb = { value: 1 }; else u.rb = { value: 0 };
    m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = 'attribute vec2 aX;varying vec2 vX;varying vec3 vL;varying float vY;uniform float uT,uA,uB;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vX=aX;vL=position;float k=.5-position.x;transformed.z+=sin(position.x*5.5+uT)*uA*(.018+k*k*.17)+uB*(k-.3)*(k-.3);`).replace('#include <project_vertex>', '#include <project_vertex>\nvY=(modelMatrix*vec4(transformed,1.)).y;');
      s.fragmentShader = 'varying vec2 vX;varying vec3 vL;varying float vY;uniform float uW,uO,ti,rb;uniform vec3 uG,uD;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if(vX.x>.5){vec2 p=vL.xy*vec2(38.,46.);p.x+=mod(floor(p.y),2.)*.5;vec2 f=fract(p)-vec2(.5,.5);float e=length(vec2(f.x+.22,f.y));float ma=smoothstep(.27,.12,vL.x)*smoothstep(-.4,-.3,vL.x);diffuseColor.rgb*=1.+ma*(.16-.42*smoothstep(.3,.62,e));}
      if(rb>.5&&vX.x>.5)diffuseColor.rgb=mix(diffuseColor.rgb,.5+.5*cos(6.28*(vL.x*1.5+ti*.3)+vec3(0.,2.1,4.2)),.75);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vX.y*.8;')
      .replace('#include <opaque_fragment>', `if(vX.x>.5){float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=fr*(.5+.5*cos(vec3(0.,2.,4.)+vL.x*9.+vL.y*14.))*.22;}
      if(uW>.5&&vY<0.){float v=exp(vY*.75);outgoingLight=mix(uD*.35,outgoingLight*.75,v*.42)+uG*(.5+.25*sin(ti*3.));diffuseColor.a*=clamp(v*1.05,.0,.88);}diffuseColor.a*=uO;
      #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'fish';
    const q = new THREE.Mesh(fgeo[key], m), g = G(); q.castShadow = false; g.add(q); g.userData = { u, body: q, ph: Math.random() * 9 }; return g;
  }
  function swim(g, t, k = 1) { const u = g.userData.u; if (u) { u.uT.value = t * 9 * k + g.userData.ph; u.uA.value = .35 + k * .45; } }
  function swimOld(g, t, k = 1) { const u = g.userData; if (!u.tail) return; for (const [m, a, i, e] of u.tail) e ? m.position.z = Math.sin(i * .8 - t * 7 * k) * .035 * (.3 + i * .16) : m.rotation.y = (a === .3 ? i * .5 : 0) + Math.sin(t * 9 * k + i) * a; }

  /* ----- Objets : environ 1 unité de large ----- */
  const R = '#e5484d', Y = '#ffc933', B = '#8a5a34', W = '#ffffff', M = '#a9b6c8', D = '#3a4356';
  const THINGS = {
    botte(g) { cy(g, '#5e8a3a', [-.1, .12, 0], .17, .6); cy(g, '#7eb04f', [-.1, .42, 0], .2, .08); sph(g, '#5e8a3a', [.08, -.24, 0], [.33, .16, .17]); box(g, D, [.05, -.38, 0], [.64, .08, .34]); },
    canette(g) { cy(g, R, [0, 0, 0], .24, .75); cy(g, W, [0, 0, 0], .245, .2); cy(g, M, [0, .39, 0], .2, .05); cy(g, M, [0, -.39, 0], .2, .05); },
    chaussette(g) { cy(g, '#f3efe2', [-.1, .15, 0], .14, .55); cy(g, R, [-.1, .33, 0], .15, .07); cy(g, '#2f7fd6', [-.1, .2, 0], .15, .07); sph(g, '#f3efe2', [.08, -.2, 0], [.32, .14, .14]); sph(g, '#e9b49a', [.33, -.16, .04], .07); },
    slip(g) { add(g, new THREE.ExtrudeGeometry(new THREE.Shape([[-.45, .25], [.45, .25], [.42, .02], [.14, -.1], [.1, -.32], [-.1, -.32], [-.14, -.1], [-.42, .02]].map(p => new THREE.Vector2(...p))), { depth: .14, bevelEnabled: false }), W, [0, 0, -.07]); box(g, '#3b82d6', [0, .22, 0], [.92, .07, .17]); for (const p of [[-.2, .05], [.2, .06], [0, -.12]]) sph(g, R, [...p, .07], .04); },
    pneu(g) { add(g, geo('pn', () => new THREE.TorusGeometry(.32, .15, 9, 18)), '#2b303d'); add(g, tor(.1), '#596276', undefined, undefined, .2); },
    telephone(g) { box(g, '#20263a', [0, 0, 0], [.48, .9, .09]); box(g, '#6fd3ff', [0, .03, .05], [.4, .68, .01], undefined, 'e'); box(g, W, [-.05, .1, .057], [.02, .35, .005], [0, 0, .6]); box(g, W, [.05, -.08, .057], [.02, .3, .005], [0, 0, -.4]); },
    canard(g) { sph(g, '#ffd43c', [-.05, -.12, 0], [.38, .25, .27]); sph(g, '#ffd43c', [.2, .2, 0], .2); cone(g, '#ff8a2b', [.43, .17, 0], .08, .16, [0, 0, -H2]); cone(g, '#ffd43c', [-.42, .02, 0], .1, .2, [0, 0, .9]); for (const s of [-1, 1]) { eye(g, .28, .27, s * .13, .045); sph(g, '#f2b722', [-.08, -.08, s * .23], [.2, .12, .07]); } },
    ventouse(g) { cy(g, '#e2a764', [0, .2, 0], .05, .7); add(g, geo('vt', () => new THREE.SphereGeometry(.3, 16, 8, 0, TAU, 0, H2)), R, [0, -.38, 0], undefined, [1, 1.1, 1], 'ds'); },
    nain(g) { cy(g, '#2f7fd6', [0, -.24, 0], .19, .36); sph(g, '#ffcfae', [0, .04, 0], .16); cone(g, R, [0, .33, 0], .18, .44); sph(g, W, [.07, -.08, 0], [.13, .17, .15]); sph(g, '#ff9d8a', [.17, .04, 0], .045); for (const s of [-1, 1]) { eye(g, .13, .09, s * .07, .03); sph(g, B, [.05, -.42, s * .1], [.13, .06, .08]); } },
    parapluie(g) { cy(g, D, [0, -.05, 0], .025, .75); tube(g, D, [[0, -.4, 0], [.04, -.49, 0], [.12, -.47, 0], [.14, -.4, 0]], .025); add(g, geo('pp', () => new THREE.ConeGeometry(.48, .3, 8, 1, true)), '#8c4fd6', [0, .27, 0], undefined, undefined, 'd'); cone(g, '#ff7ab8', [0, .4, 0], .2, .13); },
    dentier(g) { for (const s of [-1, 1]) { const q = G(); q.rotation.z = s * .2; q.position.y = s * .06; add(q, tor(.24, Math.PI), '#ff6f86', [-.12, s * .1, 0], [H2, 0, -H2], .32); for (let i = 0; i < 8; i++) { const a = -1.35 + i * .386; box(q, W, [-.12 + Math.cos(a) * .32, 0, Math.sin(a) * .32], [.08, .14, .1], [0, -a, 0]); } g.add(q); } },
    poele(g) { cy(g, D, [-.1, 0, 0], .34, .1, [H2, 0, 0]); cy(g, '#59647a', [-.1, 0, .04], .28, .05, [H2, 0, 0]); box(g, B, [.36, 0, 0], [.3, .08, .06]); },
    montre(g) { cy(g, Y, [0, -.05, 0], .38, .14, [H2, 0, 0], 'e'); cy(g, '#fffbe8', [0, -.05, .06], .3, .05, [H2, 0, 0]); add(g, tor(.25), '#c78a18', [0, .41, 0], undefined, .08); box(g, INK, [0, .04, .1], [.03, .2, .02]); box(g, INK, [.07, -.05, .1], [.15, .03, .02]); },
    aimant(g) { add(g, geo('am', () => new THREE.TorusGeometry(.27, .1, 10, 20, Math.PI)), R, [0, -.05, 0], [0, 0, Math.PI]); for (const s of [-1, 1]) { cy(g, R, [s * .27, .05, 0], .1, .2); cy(g, '#eef3f8', [s * .27, .24, 0], .1, .18); } },
    radio(g) { box(g, '#c9713a', [0, -.05, 0], [.9, .54, .3]); cy(g, '#4b2f26', [-.2, -.05, .15], .19, .04, [H2, 0, 0]); cy(g, '#8f6a55', [-.2, -.05, .17], .09, .04, [H2, 0, 0]); box(g, '#ffe9a8', [.2, .06, .15], [.32, .12, .03], undefined, 'e'); for (const x of [.12, .3]) cy(g, Y, [x, -.17, .16], .055, .05, [H2, 0, 0]); cy(g, D, [.3, .4, 0], .015, .5, [0, 0, -.4]); },
    moteur(g) { box(g, M, [-.12, -.1, 0], [.5, .4, .4]); for (let i = 0; i < 4; i++) box(g, '#c3ccd8', [-.12, .14 + i * .08, 0], [.38, .04, .36]); cy(g, '#59647a', [.15, -.1, .22], .22, .1, [H2, 0, 0]); cy(g, Y, [.15, -.1, .28], .1, .05, [H2, 0, 0]); cy(g, D, [-.42, -.25, 0], .06, .3, [0, 0, .9]); },
    longuevue(g) { g.rotation.z = .4; cy(g, B, [-.32, 0, 0], .08, .32, [0, 0, H2]); cy(g, '#a86c3c', [-.05, 0, 0], .12, .3, [0, 0, H2]); cy(g, Y, [.26, 0, 0], .17, .34, [0, 0, H2], 'e'); cy(g, '#9fe3ff', [.44, 0, 0], .14, .02, [0, 0, H2], 'e'); },
    tirelire(g) { sph(g, '#ff9ab8', [0, 0, 0], [.38, .29, .28]); cy(g, '#f27f9f', [.38, 0, 0], .11, .08, [0, 0, H2]); for (const x of [-.18, .18]) for (const s of [-1, 1]) cy(g, '#f27f9f', [x, -.28, s * .13], .06, .16); for (const s of [-1, 1]) { eye(g, .29, .1, s * .15, .045); cone(g, '#f27f9f', [.17, .27, s * .13], .08, .14); } cy(g, Y, [-.04, .33, 0], .12, .03, [H2, 0, 0], 'e'); },
    scaphandre(g) { sph(g, '#e0a044', [0, .06, 0], .36); cy(g, '#b8772c', [0, -.3, 0], .36, .16); add(g, tor(.2), '#8f5a20', [.26, .08, 0], [0, H2, 0], .18); sph(g, '#a5ecff', [.24, .08, 0], [.11, .17, .17], 'se'); },
    boule(g) { const m = add(g, geo('bl', () => { const q = new THREE.IcosahedronGeometry(.42, 3), n = q.attributes.position.count, a = new Float32Array(n * 3), c = new THREE.Color(); for (let i = 0; i < n; i++) { c.set(['#ff7ac8', '#7be6ff', '#fff2a0', '#e8efff', '#8f9fe0'][Math.floor(hash(Math.floor(i / 3)) * 5)]); a.set([c.r, c.g, c.b], i * 3); } q.setAttribute('color', new THREE.BufferAttribute(a, 3)); return q; }), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: '#334', emissiveIntensity: 1 })); cy(g, D, [0, .47, 0], .05, .12); },
    boussole(g) { cy(g, '#7a4bd0', [0, 0, 0], .42, .13, [H2, 0, 0]); cy(g, '#f5ecff', [0, 0, .05], .34, .06, [H2, 0, 0]); cone(g, R, [.07, .1, .1], .05, .26, [0, 0, -.6]); cone(g, D, [-.07, -.1, .1], .05, .26, [0, 0, Math.PI - .6]); },
    trident(g) { g.rotation.z = -.4; cy(g, Y, [0, -.12, 0], .035, .8, undefined, 'e'); box(g, Y, [0, .24, 0], [.46, .06, .06], undefined, 'e'); for (const x of [-.2, 0, .2]) cone(g, Y, [x, .4, 0], .05, .3, undefined, 'e'); },
    bouteille(g) { g.rotation.z = -.4; cy(g, '#7fd6a2', [0, -.12, 0], .17, .55, undefined, 't'); cy(g, '#fff2cf', [0, -.12, 0], .08, .38); cy(g, '#7fd6a2', [0, .24, 0], .07, .22, undefined, 't'); cy(g, '#c98f55', [0, .38, 0], .075, .1); },
    coffre(g) { for (let i = -1; i < 2; i++) { const c = G(); c.position.set(i * .34, i ? -.12 : .1, i ? 0 : .02); c.scale.setScalar(.62); box(c, '#93522a', [0, -.12, 0], [.8, .4, .55]); add(c, geo('cf', () => new THREE.CylinderGeometry(.275, .275, .8, 14, 1, false, 0, Math.PI)), '#b26a33', [0, .08, 0], [0, 0, H2]); for (const x of [-.25, .25]) box(c, Y, [x, -.1, 0], [.07, .44, .58], undefined, 'e'); box(c, Y, [0, .02, .29], [.14, .16, .05], undefined, 'e'); g.add(c); } },
    lampe(g) { sph(g, Y, [0, 0, 0], [.32, .18, .22], 'se'); cone(g, Y, [.36, .06, 0], .08, .34, [0, 0, -1.2], 'e'); add(g, tor(.2), '#d9951e', [-.36, .04, 0], undefined, .13); add(g, cyl(.09, .2), '#e5a525', [0, -.2, 0], undefined, [1, .12, 1]); sph(g, '#ff5a8a', [0, .2, 0], .06, 'se'); },
    bouchon(g) { add(g, cyl(.24, .34), '#4a5468', [0, -.1, 0], undefined, [1, .5, 1]); for (let i = 0; i < 4; i++) add(g, tor(.3), M, [0, .2 + i * .09, 0], [0, i % 2 * H2, 0], .06); },
    ovni(g) { sph(g, M, [0, 0, 0], [.48, .12, .48]); sph(g, '#a8f5ff', [0, .1, 0], .22, 'st'); sph(g, '#7be05a', [0, .1, 0], .1); for (const s of [-1, 1]) eye(g, .07, .13, s * .05, .035); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; sph(g, ['#ff5a8a', Y, '#5ee0a0'][i % 3], [Math.cos(a) * .4, -.03, Math.sin(a) * .4], .045, 'se'); } },
    mini(g) { sph(g, B, [0, -.24, 0], [.42, .16, .2]); cy(g, Y, [-.04, -.03, 0], .11, .28); sph(g, '#ffcfae', [-.04, .19, 0], .12); cone(g, R, [-.04, .33, 0], .13, .16); eye(g, .04, .21, .05, .03); eye(g, .04, .21, -.05, .03); cy(g, B, [.22, .14, 0], .015, .5, [0, 0, -.8]); },
    grille(g) { box(g, '#4fc7c2', [0, -.08, 0], [.8, .5, .42]); for (const s of [-1, 1]) box(g, '#d99a4e', [0, .2, s * .1], [.5, .3, .07]); box(g, Y, [0, -.2, 0], [.82, .06, .44], undefined, 'e'); box(g, D, [.43, 0, 0], [.07, .07, .12]); },
    coupe(g) { add(g, cyl(.3, .12), Y, [0, .16, 0], undefined, [1, .45, 1], 'e'); cy(g, Y, [0, -.14, 0], .05, .2, undefined, 'e'); cy(g, B, [0, -.32, 0], .22, .16); for (const s of [-1, 1]) add(g, tor(.2), Y, [s * .3, .2, 0], undefined, .12, 'e'); }
  };
  function thing(id, o = {}) { const g = G(), i = G(); THINGS[id](i); g.add(i); if (o.broken) { i.rotation.z += .15; box(g, '#fffbe8', [.1, .05, .2], [.5, .1, .03], [0, 0, .7]); box(g, '#fffbe8', [.1, .05, .2], [.5, .1, .03], [0, 0, -.7]); } return g; }

  /* ----- Pêcheur (hauteur environ 1,8, face vers +z) ----- */
  const HAT = {
    bob(g) { cy(g, '#f4c542', [0, .1, 0], .25, .2); add(g, cyl(.27, .42), '#ffd75e', [0, .01, 0], undefined, [1, .08, 1]); },
    paille(g) { cy(g, '#e8c877', [0, .1, 0], .24, .2); cy(g, R, [0, .05, 0], .25, .07); cy(g, '#f2d88e', [0, 0, 0], .52, .04); },
    marin(g) { add(g, cyl(.36, .26), W, [0, .15, 0], undefined, [1, .16, 1]); cy(g, '#1e3f86', [0, .04, 0], .27, .1); box(g, INK, [0, 0, .3], [.34, .03, .2], [.2, 0, 0]); sph(g, Y, [0, .08, .27], .05, 'se'); },
    sombrero(g) { cone(g, '#ff7a45', [0, .22, 0], .25, .46); add(g, cyl(.62, .4, 18), '#ff9a55', [0, .03, 0], undefined, [1, .09, 1]); cy(g, '#39d0b0', [0, .08, 0], .24, .07); },
    pirate(g) { sph(g, '#22263c', [0, .08, 0], [.27, .19, .27]); for (let i = 0; i < 3; i++) box(g, '#2d3352', [Math.sin(i * 2.09 + 1.05) * .2, .1, Math.cos(i * 2.09 + 1.05) * .2], [.52, .2, .04], [0, i * 2.09 + 1.05, 0]); sph(g, W, [0, .13, -.02 + .27], .07); },
    coin(g) { const d = thing('canard'); d.scale.setScalar(.75); d.rotation.y = -H2; d.position.y = .24; g.add(d); },
    couronne(g) { const c = G(); ACC.crown(c, 0, 0); c.scale.setScalar(2.4); c.position.set(-.33, .1, 0); g.add(c); }
  };
  const hat = id => { const g = G(); HAT[id](g); return g; };
  // Campeur trapu : gros nez, petits yeux fatigués, chemise à carreaux
  function person(o = {}) {
    const g = G(), u = g.userData, sh = tm('plaid', o.shirt || '#b5412f'), ov = o.pants || '#43566e', skin = '#d99a76', sk2 = '#c47d5c', boot = '#5a4030';
    u.legs = [-1, 1].map(s => { const l = G(); l.position.set(s * .15, .58, 0); add(l, new THREE.CapsuleGeometry(.115, .24, 6, 14), ov, [0, -.17, 0]); add(l, new THREE.CapsuleGeometry(.085, .14, 6, 12), boot, [0, -.49, .06], [H2, 0, 0], [1.05, 1, .9]); box(l, '#2c221c', [0, -.565, .06], [.18, .04, .34]); g.add(l); return l; });
    sph(g, ov, [0, .66, 0], [.29, .17, .23]); sph(g, sh, [0, .84, .04], [.31, .26, .29]); sph(g, sh, [0, 1.06, -.01], [.3, .23, .22]); cy(g, '#3a2a20', [0, .7, .005], .285, .06).scale.z *= .82; box(g, '#c9a45a', [0, .7, .245], [.09, .07, .03]); cy(g, skin, [0, 1.26, .01], .095, .16);
    if (o.vest !== 0) for (const s of [-1, 1]) sph(g, o.vest || '#7a7348', [s * .16, .95, -.005], [.185, .33, .285]);
    u.arms = [-1, 1].map(s => { const a = G(); a.position.set(s * .31, 1.13, 0); a.rotation.z = s * .28; add(a, new THREE.CapsuleGeometry(.09, .2, 6, 12), sh, [0, -.13, 0]); add(a, new THREE.CapsuleGeometry(.066, .14, 6, 12), skin, [0, -.34, .02]); sph(a, skin, [0, -.47, .03], [.075, .085, .06]); for (let i = 0; i < 4; i++) add(a, new THREE.CapsuleGeometry(.02, .045, 4, 8), i % 2 ? skin : sk2, [-.048 + i * .032, -.55, .045], [.35, 0, 0]); add(a, new THREE.CapsuleGeometry(.022, .035, 4, 8), skin, [-s * .075, -.49, .06], [0, 0, -s * .7]); g.add(a); return a; });
    const h = u.head = G(); h.position.y = 1.5; sph(h, skin, [0, .05, -.01], [.215, .25, .235]); sph(h, skin, [0, -.12, .03], [.2, .15, .19]); sph(h, sk2, [0, -.015, .26], [.062, .06, .075]); sph(h, skin, [0, .05, .225], [.036, .09, .05]);
    for (const s of [-1, 1]) { sph(h, '#f2ece0', [s * .085, .065, .185], .045, 's'); sph(h, '#2a211c', [s * .08, .06, .222], .02, 's'); sph(h, sk2, [s * .086, .088, .19], [.054, .032, .046]); sph(h, sk2, [s * .087, .03, .185], [.05, .018, .044]); box(h, o.hair || o.mous || '#5a3a26', [s * .09, .135, .2], [.1, .028, .04], [0, s * .3, s * -.14]); sph(h, sk2, [s * .218, .02, -.01], [.03, .065, .045]); }
    if (o.hair) { sph(h, o.hair, [0, .11, -.05], [.245, .235, .235]); sph(h, o.hair, [0, .33, -.12], .11); box(h, '#8a4038', [0, -.12, .205], [.1, .02, .03]); } else { for (const s of [-1, 1]) sph(h, o.mous || '#5a3a26', [s * .06, -.085, .22], [.085, .036, .045], undefined, [0, 0, s * -.3]); sph(h, '#b98468', [0, -.17, .03], [.203, .1, .188]); }
    if (o.hat) { u.hat = hat(o.hat); u.hat.position.y = .17; u.hat.scale.setScalar(.82); h.add(u.hat); } g.add(h); return g;
  }
  // Le camping-car de Papi : crème et rouille, auvent, vélo de fortune et bosses
  function camper() {
    const g = G(), cr = '#e6dcc2', ru = '#a94e2c', dk = '#2c2a28', rb = (w, h, d, r = .16) => { const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); const q = new THREE.ExtrudeGeometry(s, { depth: d - .16, bevelSize: .08, bevelThickness: .08, bevelSegments: 3, curveSegments: 5 }); q.translate(0, 0, -d / 2 + .08); return q; };
    add(g, rb(4.4, 2.1, 2.1, .25), cr, [-.35, 1.75, 0]); add(g, rb(1.9, .8, 2.06, .3), cr, [2.05, 2.35, 0]); add(g, rb(1.5, 1.15, 1.9, .2), cr, [2.35, 1.2, 0]); add(g, rb(.9, .62, 1.84, .16), ru, [3.05, .95, 0]);
    for (const s of [-1, 1]) { box(g, ru, [-.35, 1.32, s * 1.14], [4.36, .2, .03]); box(g, '#d89a4a', [-.35, 1.14, s * 1.14], [4.36, .08, .03]); for (const x of [-1.9, 2.3]) { cy(g, dk, [x, .42, s * .86], .42, .3, [H2, 0, 0]); cy(g, '#bdb6a8', [x, .42, s * 1.02], .2, .02, [H2, 0, 0]); } sph(g, '#fff0c0', [3.52, 1, s * .66], [.05, .13, .13], 'e'); box(g, '#5d7f88', [2.5, 1.55, s * .97], [.7, .45, .04], undefined, 's'); }
    box(g, '#5d7f88', [3.02, 1.6, 0], [.06, .5, 1.5], [0, 0, .35], 's'); box(g, '#8f8a7e', [3.55, .62, 0], [.12, .16, 1.9]); box(g, '#cfc6b0', [-.9, 2.92, 0], [.9, .22, .7]); box(g, '#a9a08c', [.6, 2.88, .3], [.5, .12, .5]);
    for (const x of [-1.75, .75]) { box(g, '#f4ecd8', [x, 2.05, 1.14], [1, .68, .05]); box(g, '#ffd58a', [x, 2.05, 1.16], [.86, .54, .05], undefined, 'e').userData.win = 1; for (const k of [-.33, .33]) box(g, '#c0523a', [x + k, 2.05, 1.19], [.2, .54, .02]); }
    box(g, '#d4c8ac', [-.5, 1.5, 1.15], [.78, 1.7, .05]); box(g, '#5d7f88', [-.5, 1.95, 1.18], [.44, .42, .03], undefined, 's'); sph(g, '#8f8a7e', [-.22, 1.42, 1.2], .04); box(g, '#8f8a7e', [-.5, .42, 1.4], [.8, .07, .4]);
    for (let i = 0; i < 8; i++) box(g, i % 2 ? '#efe6d0' : '#a94e2c', [-2 + i * .4, 2.62, 1.95], [.4, .04, 1.7], [.16, 0, 0]); for (const x of [-2.1, .9]) cy(g, '#8f8a7e', [x, 1.25, 2.75], .03, 2.5);
    for (const s of [-1, 1]) cy(g, '#8f8a7e', [-2.68, 1.8, s * .3], .03, 2); for (let i = 0; i < 5; i++) cy(g, '#8f8a7e', [-2.68, 1 + i * .4, 0], .025, .6, [H2, 0, 0]); return g;
  }
  function chair(c) { const g = G(); box(g, c, [0, .46, 0], [.56, .05, .5], [-.12, 0, 0]); box(g, c, [0, .82, -.28], [.56, .66, .05], [-.25, 0, 0]); for (const s of [-1, 1]) { cy(g, '#a8a396', [s * .29, .3, 0], .02, .72, [.75, 0, 0]); cy(g, '#a8a396', [s * .29, .3, 0], .02, .72, [-.75, 0, 0]); box(g, '#4a3a2c', [s * .3, .66, .02], [.06, .04, .46]); } return g; }

  const tmw = () => tm('wood', '#c98a55');
  /* ----- Bateaux : proue vers -z, pont à y = 1 ----- */
  function hull(g, c, l, w, y0, y1, trim) {
    if (c === '#b56e3f') c = tmw();
    const s = new THREE.Shape(); s.moveTo(-w, l * .5); s.lineTo(w, l * .5); s.quadraticCurveTo(w * 1.15, -l * .1, 0, -l * .55); s.quadraticCurveTo(-w * 1.15, -l * .1, -w, l * .5);
    const ge = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 10 }); ge.rotateX(H2); const p = ge.attributes.position; for (let i = 0; i < p.count; i++) { const t = -p.getY(i) / (y1 - y0); p.setX(i, p.getX(i) * (1 - t * .3)); p.setZ(i, p.getZ(i) * (1 - t * .16)); } ge.computeVertexNormals(); add(g, ge, c, [0, y1, 0]);
    const pts = s.getPoints(12).map(q => new V3(q.x, y1 + .04, q.y)); add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, 'catmullrom', .1), 60, .09, 6), trim || c, undefined, undefined, undefined, 's');
  }
  function boat(z) {
    const g = G();
    if (z === 0) { for (let i = 0; i < 12; i++) box(g, i % 2 ? '#c98f55' : '#b98049', [hash(i) * .1 - .05, .93, 5 - i * .62], [2.5, .14, .57], [0, hash(i + 3) * .05 - .025, 0]); for (const x of [-1.2, 1.2]) for (const q of [-1.7, 1.5, 4.5]) cy(g, '#7c5330', [x, .2, q], .15, 2.6); box(g, '#4aa3d8', [-.8, 1.2, .1], [.6, .42, .45]); box(g, W, [-.8, 1.44, .1], [.66, .1, .5]); add(g, cyl(.22, .16), '#e9a53c', [.95, 1.14, -.5], undefined, [1, .3, 1]); }
    if (z === 1) { hull(g, '#b56e3f', 6, 1.35, -.2, 1, '#e0a66a'); box(g, '#d29b62', [0, 1.06, .8], [2.4, .1, .5]); box(g, '#e6d9b8', [.5, 1.02, -.9], [.5, .06, .4], [0, .4, 0]); box(g, INK, [.5, 1.06, -.9], [.4, .02, .03], [0, .9, 0]); add(g, cyl(.2, .15), '#5b8fd0', [-.75, 1.15, -.5], undefined, [1, .3, 1]); }
    if (z === 2) { hull(g, '#3a6478', 8, 1.8, -.4, 1, '#ffffff'); box(g, '#fff4dc', [0, 2.1, 2.2], [2.2, 2.2, 1.9]); box(g, R, [0, 3.28, 2.2], [2.6, .2, 2.3]); for (const x of [-.6, .6]) box(g, '#8fe0ff', [x, 2.4, 1.23], [.8, .7, .05], undefined, 'e'); cy(g, D, [.6, 3.9, 2.6], .22, 1.2); cy(g, Y, [.6, 4.1, 2.6], .24, .2); add(g, tor(.28), '#ff7a45', [-1.05, 1.12, -.7], [H2, 0, 0], .32); for (const s of [-1, 1]) cy(g, D, [s * .8, 1.2, -1.8], .08, .4); }
    if (z === 3) { hull(g, W, 9, 1.9, -.4, 1, '#8f6a44'); add(g, new THREE.BoxGeometry(2.6, 1.3, 3), W, [0, 1.65, 2.4]); box(g, '#22355c', [0, 1.9, .88], [2.3, .6, .06]); box(g, W, [0, 2.4, 2.6], [2.9, .14, 3]); cy(g, D, [0, 3.2, 3], .05, 1.6); box(g, '#ff5ba0', [.45, 3.7, 3], [.8, .45, .04]); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) cy(g, M, [s * (1.55 - i * .27), 1.25, -.4 - i * .85], .03, .5); box(g, '#ffd75e', [.9, 1.08, -.2], [.6, .1, 1.2]); }
    if (z === 4) { hull(g, '#4a4038', 9, 1.9, -.4, 1, '#8a9a88'); cy(g, '#3a3028', [0, 4, 1.8], .16, 7); const s = new THREE.PlaneGeometry(4.2, 3.6, 8, 8), p = s.attributes.position; for (let i = 0; i < p.count; i++) { p.setZ(i, Math.cos(p.getX(i) * .7) * -.7); if (p.getY(i) < -1.7) p.setY(i, p.getY(i) + hash(i) * .8); } s.computeVertexNormals(); add(g, s, '#b3ab92', [0, 4.9, 1.7], undefined, undefined, 'de'); for (const x of [-1.1, 1.1]) { sph(g, '#ffe0a0', [x, 1.5, -1.3], .16, 'se'); cy(g, INK, [x, 1.2, -1.3], .05, .5); } sph(g, '#efe9ff', [0, 1.25, -3.7], .26); for (const x of [-.1, .1]) sph(g, INK, [x, 1.28, -3.93], .06); }
    return g;
  }

  /* ----- Décor ----- */
  // Maison : pierre, colombages, toit de tuiles, volets et jardinières
  const TM = {}, tm = (k, c) => TM[k + c] ||= new THREE.MeshStandardMaterial({ map: Gfx.tex(k), color: c, roughness: .85 });
  const prism = (w, h, d) => geo(`pr${w}|${h}|${d}`, () => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2); });
  function cottage(o = {}) {
    const g = G(), w = o.w || 3.8, d = o.d || 3, h = o.h || 2.3, rh = o.rh || 1.7, F = d / 2, tb = o.beam || '#6b4528', pl = tm('wood', o.wall || '#b08a60'), ti = tm('tiles', o.roof || '#d8553c'), st = tm('stone', '#c9c2b8');
    add(g, BOX, st, [0, .2, 0], undefined, [w + .16, .6, d + .16]); add(g, BOX, pl, [0, .4 + h / 2, 0], undefined, [w, h, d]); add(g, prism(w, rh, d), pl, [0, .4 + h, 0]);
    const sl = Math.hypot(w / 2 + .35, rh * (1 + .7 / w)), an = Math.atan2(rh, w / 2); for (const s of [-1, 1]) { add(g, BOX, ti, [s * (w / 4 + .1), .4 + h + rh / 2 - .02, 0], [0, s > 0 ? 0 : Math.PI, 0], undefined).rotation.set(0, 0, -s * an); const m = g.children[g.children.length - 1]; m.scale.set(sl, .16, d + .8); } cy(g, mix(o.roof || '#d8553c', INK, .25), [0, .42 + h + rh, 0], .11, d + .86, [H2, 0, 0]);
    for (const x of [-1, 1]) for (const z of [-1, 1]) box(g, tb, [x * w / 2, .4 + h / 2, z * F], [.17, h, .17]); box(g, tb, [0, .4 + h, F], [w + .1, .16, .17]); box(g, tb, [0, .4 + h + rh * .45, F + .02], [.13, rh * .85, .1]); for (const s of [-1, 1]) { box(g, tb, [s * w * .27, .4 + h + rh * .24, F + .02], [.11, rh * .6, .08], [0, 0, s * .6]); const m = box(g, tb, [s * (w / 4 + .1), .36 + h + rh / 2, F + .4], [sl, .14, .1], [0, 0, -s * an]); m.castShadow = false; }
    const dr = o.door || '#3f7f8f'; box(g, tb, [0, 1.12, F + .03], [1.06, 1.75, .1]); add(g, BOX, tm('wood', dr), [0, 1.05, F + .07], undefined, [.84, 1.6, .1]); sph(g, '#ffd05a', [.28, 1.05, F + .15], .05); add(g, BOX, st, [0, .12, F + .4], undefined, [1.3, .24, .7]);
    if (!o.nowin) for (const s of [-1, 1]) { const x = s * w * .335; box(g, tb, [x, 1.65, F + .03], [.78, .78, .1]); box(g, '#ffdf8e', [x, 1.65, F + .06], [.62, .62, .08], undefined, 'e').userData.win = 1; box(g, tb, [x, 1.65, F + .1], [.05, .62, .05]); box(g, tb, [x, 1.65, F + .1], [.62, .05, .05]); box(g, tb, [x, 1.2, F + .2], [.8, .16, .26]); for (let i = 0; i < 5; i++) sph(g, ['#c9604a', '#dcb44a', '#c9804a', '#efe6d2', '#9a7aa8'][(i + (s > 0 ? 2 : 0)) % 5], [x - .3 + i * .15, 1.33 + hash(i) * .06, F + .22], .085); for (let i = 0; i < 4; i++) sph(g, '#4fae4a', [x - .25 + i * .17, 1.27, F + .2], .09); }
    if (o.chim !== 0) { add(g, BOX, st, [w * .26, .4 + h + rh * .95, -d * .15], undefined, [.5, 1.3, .5]); box(g, tb, [w * .26, .4 + h + rh * .95 + .68, -d * .15], [.62, .12, .62]); }
    if (o.awn) for (let i = 0; i < 7; i++) box(g, i % 2 ? '#ffffff' : o.awn, [-w / 2 + (i + .5) * w / 7, .25 + h, F + .5], [w / 7, .07, 1.1], [.45, 0, 0]); return g;
  }
  // Feuillage : des touffes de feuilles posées sur des boules, éclairées comme un seul volume doux
  function foliage(kind, n, seed = 0) {
    const p = [], nn = [], uv = [], c = [], q = new THREE.Quaternion(), e = new THREE.Euler(), a = new V3(), o = new V3(), nv = new V3(), blobs = kind === 'pine' ? [] : kind === 'bush' ? [[0, .45, 0, .62], [.45, .35, .1, .45], [-.4, .36, -.15, .48]] : [[0, 2.9, 0, 1.15], [.75, 2.45, .25, .85], [-.72, 2.5, -.2, .88], [.05, 2.35, -.75, .8], [.0, 2.3, .72, .82], [.2, 3.6, .05, .72]];
    for (let i = 0; i < n; i++) { let s; if (kind === 'pine') { const k = (i + .5) / n, an = i * 2.4 + seed, y = 1 + k * 4.2, r = (1 - k) ** .85 * 1.45 * (.8 + .2 * hash(i)); o.set(Math.cos(an) * r * .6, y, Math.sin(an) * r * .6); nv.set(Math.cos(an), .55, Math.sin(an)).normalize(); s = .5 + (1 - k) * .85; e.set(-1.05, 0, 0); q.setFromEuler(new THREE.Euler(0, -an + H2, 0)).multiply(new THREE.Quaternion().setFromEuler(e)); }
      else { const b = blobs[i % blobs.length], y = 1 - 2 * hash(i + seed), an = i * 2.4 + hash(i + 7) * 1.5, r = Math.sqrt(1 - y * y); nv.set(Math.cos(an) * r, y, Math.sin(an) * r); o.set(b[0], b[1], b[2]).addScaledVector(nv, b[3] * .82); s = kind === 'bush' ? .62 : 1.15; q.setFromUnitVectors(a.set(0, 0, 1), nv).multiply(new THREE.Quaternion().setFromEuler(e.set(hash(i + 2) * .9 - .45, hash(i + 4) * .9 - .45, hash(i + 6) * 6))); }
      const cen = kind === 'pine' ? 0 : kind === 'bush' ? .35 : 2.6, ao = kind === 'pine' ? .55 + o.y * .1 : clamp(.62 + (o.y - cen) * (kind === 'bush' ? .7 : .28), .42, 1.08); if (kind !== 'pine') nv.set(o.x, (o.y - cen) * .9 + .35, o.z).normalize();
      for (const [x, y] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, -.5], [.5, .5], [-.5, .5]]) { a.set(x * s, y * s, 0).applyQuaternion(q).add(o); p.push(a.x, a.y, a.z); nn.push(nv.x, nv.y, nv.z); uv.push(x + .5, y + .5); const v = ao * (.9 + hash(i) * .2); c.push(v, v, v * .96); } }
    const g = new THREE.BufferGeometry(), f = (k, v, m) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(v), m)); f('position', p, 3); f('normal', nn, 3); f('uv', uv, 2); f('color', c, 3); return g;
  }
  let fr; function frond() { if (fr) return fr; const g = new THREE.PlaneGeometry(2.5, 1.05, 9, 2), p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 1.25, y = p.getY(i); p.setXYZ(i, x * (1 - x * .06), .75 * x - .42 * x * x - Math.abs(y) * .45, y); n.setXYZ(i, .1, 1, y * .5); const v = .75 + x * .13; c.set([v, v, v * .85], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return fr = g; }
  function rock(seed, dt = 2) { const g = new THREE.IcosahedronGeometry(1, dt), p = g.attributes.position, v = new V3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .16 * Math.sin(v.x * 3.1 + seed) * Math.cos(v.y * 2.7 + seed * 2) + .1 * Math.sin(v.z * 6 + seed + v.x * 4); v.multiplyScalar(k); v.y = Math.max(-.6, Math.round(v.y * 3.2) / 3.2 * .45 + v.y * .55); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
  function house(wall, roof, o = {}) { const g = G(); box(g, wall, [0, 1.3, 0], [o.w || 3.4, 2.6, o.d || 2.8]); const r = add(g, geo('rf', () => { const q = new THREE.CylinderGeometry(.001, 1, 1, 4, 1); q.rotateY(Math.PI / 4); return q; }), roof, [0, 3.4, 0], undefined, [(o.w || 3.4) * .88, 1.7, (o.d || 2.8) * .95]); r.castShadow = true; box(g, B, [0, .85, (o.d || 2.8) / 2 + .02], [.85, 1.7, .08]); for (const x of [-1, 1]) box(g, '#ffe9a8', [x * 1.15, 1.6, (o.d || 2.8) / 2 + .02], [.6, .6, .06], undefined, 'e'); return g; }
  let fm; function palm(s = 1) { const g = G(), pts = []; for (let i = 0; i <= 6; i++) pts.push([i * i * .035, i * .64, 0]); const tk = add(g, geo('ptk', () => { const q = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), 22, .17, 9), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const k = 1 + .1 * Math.sin(P.getY(i) * 15), y = P.getY(i), cx = (y / .64) ** 2 * .035, f = (1.25 - y * .11) * k; P.setX(i, cx + (P.getX(i) - cx) * f); P.setZ(i, P.getZ(i) * f); } q.computeVertexNormals(); return q; }), '#a47a4e'); if (!fm) { fm = Gfx.leafM('frond'); fm.color.set('#7f9a48'); } for (let i = 0; i < 11; i++) { const m = new THREE.Mesh(frond(), fm); m.position.set(1.24, 3.8, 0); m.rotation.set(0, i / 11 * TAU, i % 2 ? .22 : -.12, 'YXZ'); m.scale.setScalar(i % 2 ? .85 : 1); m.castShadow = true; g.add(m); } for (const q of [[1.05, .17], [1.35, -.15], [1.4, .16]]) sph(g, '#7a4a2a', [q[0], 3.66, q[1]], .15); g.scale.setScalar(s); return g; }
  function bird() { const g = G(); sph(g, W, [0, 0, 0], [.14, .13, .32]); sph(g, W, [0, .1, .3], .11); cone(g, '#ffab2e', [0, .08, .45], .04, .14, [H2, 0, 0]); g.userData.wings = [-1, 1].map(s => { const w = G(); w.position.x = s * .1; box(w, '#dfe7f2', [s * .34, 0, 0], [.68, .03, .22]); g.add(w); return w; }); return g; }
  return { camper, chair, mat, add, box, sph, cy, cone, tube, tor, G, fish, swim, thing, hat, person, boat, house, cottage, foliage, frond, rock, palm, bird, bake, tm, SPH, BOX, ICO, CYL, CONE };
})();
