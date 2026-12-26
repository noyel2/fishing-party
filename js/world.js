'use strict';
// L'île vue de dessus et les décors de pêche à la première personne.
const World = (() => {
  const { add, box, sph, cy, cone, G, mat } = Model, H2 = Math.PI / 2;
  const LAKES = [[-22, -4, 8.5], [16, -32, 14]], SEG = [[1, 13, -11, -2], [1, 13, 7, -12], [1, 13, 8, 50], [1, 13, 20, 8], [1, 13, -10, 17], [1, 13, 11, 21], [1, 13, -3, 27]];
  // Lieux de pêche : a → b est le ponton ; `sea` : on y va en bateau.
  const SPOTS = [
    { z: 0, x: -17.5, y: -3, a: [-10.5, -2], b: [-18.5, -3.2] }, { z: 1, x: 11, y: -22, a: [8, -13], b: [11.5, -23.5] },
    { z: 2, x: 6.5, y: 65, a: [8, 48], b: [8, 67] }, { z: 3, x: 98, y: 26, sea: 1 }, { z: 4, x: -98, y: -22, sea: 1 }
  ];
  const PLACES = [
    { id: 'market', n: 'Marché aux poissons', x: 8, y: 6, act: 'Vendre ma pêche' }, { id: 'shop', n: 'Magasin de pêche', x: -10, y: 17, act: 'Entrer' },
    { id: 'atelier', n: 'Atelier de réparation', x: 12, y: 21, act: 'Entrer' }, { id: 'auction', n: 'Salle des ventes', x: -3, y: 28, act: 'Vendre aux enchères' },
    { id: 'boats', n: 'Capitainerie', x: 15, y: 47, act: 'Voir les bateaux' }, { id: 'quests', n: 'Tournoi et défis', x: 21, y: 7, act: 'Participer' }
  ];
  const noise = (x, z) => Math.sin(x * .13 + 1.7) * Math.cos(z * .11) + .5 * Math.sin(x * .29 + z * .23);
  const seg = (x, z, [a, b, c, d]) => { const u = c - a, v = d - b, t = clamp(((x - a) * u + (z - b) * v) / (u * u + v * v), 0, 1); return Math.hypot(x - a - u * t, z - b - v * t); };
  function height(x, z) {
    const r = Math.hypot(x, z), a = Math.atan2(z, x), edge = 56 + 4 * Math.sin(a * 3 + 1) + 2.5 * Math.sin(a * 5); let h = clamp((edge - r) / 5, -2.2, 1) * 1.15;
    if (h > .9) h += .25 * noise(x, z); const m = Math.hypot(x + 24, z + 37); if (m < 15) h += (1 - m / 15) ** 1.4 * 13;
    for (const [lx, lz, lr] of LAKES) h = Math.min(h, (Math.hypot(x - lx, z - lz) - lr - .7 * Math.sin(Math.atan2(z - lz, x - lx) * 3)) * .42 + .1);
    const q = Math.hypot(x - 98, z - 26), at = Math.atan2(z - 26, x - 98); if (Math.abs(at + 2.6) > .5) h = Math.max(h, 1.1 - Math.abs(q - 17) * .5); // atoll ouvert
    for (const [ix, iz, ir, ih] of [[-112, -30, 7, 7], [-90, -38, 6, 8], [-108, -8, 5, 6], [-86, -8, 3, 4], [50, 78, 5, 1.1], [-60, 66, 6, 1.1]]) { const d = Math.hypot(x - ix, z - iz) / ir; if (d < 1.6) h = Math.max(h, (1 - d) * ih); }
    return Math.max(h, -2.6);
  }
  const dock = (x, z) => SPOTS.some(s => s.a && seg(x, z, [...s.a, ...s.b]) < 1.15);
  const ground = (x, z) => dock(x, z) ? Math.max(.85, height(x, z)) : height(x, z);

  /* ----- Eau partagée ----- */
  function water(o) {
    return new THREE.ShaderMaterial({ transparent: true, uniforms: { t: { value: 0 }, party: { value: 0 }, a: { value: new THREE.Color(o.a) }, b: { value: new THREE.Color(o.b) }, hz: { value: new THREE.Color(o.hz) }, far: { value: o.far }, eye: { value: new THREE.Vector3() }, al: { value: o.al } },
      vertexShader: `attribute float foam;varying float vF;varying vec3 vP;uniform float t;void main(){vec4 p=modelMatrix*vec4(position,1.);p.y+=sin(p.x*.5+t*1.4)*.045+cos(p.z*.6+t*1.1)*.045;vP=p.xyz;vF=foam;gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader: `vec2 hh(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
        float cell(vec2 p,float t){vec2 n=floor(p),f=fract(p);float m=1.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 g=vec2(float(i),float(j)),o=.5+.42*sin(t+6.28*hh(n+g));m=min(m,length(g+o-f));}return m;}
        varying float vF;varying vec3 vP;uniform float t,far,al,party;uniform vec3 a,b,hz,eye;
        void main(){vec2 q=vP.xz*.62+vec2(sin(vP.z*.35+t*.5),cos(vP.x*.3-t*.4))*.25;
        float d=distance(vP.xz,eye.xz),f=clamp(d/far,0.,1.),l=smoothstep(.7,.8,cell(q,t*.8))*(1.-smoothstep(.1,.5,f)),s=.5+.5*sin(q.x*.5-q.y*.7);
        vec3 c=mix(b,a,s*.45+.3);c=mix(c,vec3(1.),l*.4);
        if(party>.5){vec2 g=fract(vP.xz*.3+vec2(t*.15,0.))-.5;vec3 h=.5+.5*cos(6.28*(floor(vP.x*.3+t*.15)*.37+floor(vP.z*.3)*.21)+t*2.+vec3(0.,2.1,4.2));c=mix(c,h,smoothstep(.36,.1,length(g))*.6*(1.-f));}
        float w=smoothstep(.35,.75,vF+.16*sin(t*1.6+vF*9.+q.x));c=mix(c,vec3(1.),w*.85);c=mix(c,hz,smoothstep(.35,1.,f));gl_FragColor=vec4(c,mix(al,1.,max(f,w)));
        #include <colorspace_fragment>
        }` });
  }
  function lights(s, sky, gnd, sun, k = 1) { s.add(new THREE.HemisphereLight(sky, gnd, 2.1 * k)); const d = new THREE.DirectionalLight(sun, 2.3 * k); d.position.set(14, 24, 12); s.add(d, d.target); return d; }
  // Étiquette flottante dessinée dans un petit canvas
  function label(t, bg = INK, fg = '#ffffff') { const c = document.createElement('canvas'), x = c.getContext('2d'); x.font = '54px "Lilita One"'; const w = Math.ceil(x.measureText(t).width) + 56; c.width = w; c.height = 92; x.font = '54px "Lilita One"'; x.fillStyle = bg; x.beginPath(); x.roundRect(4, 4, w - 8, 76, 38); x.fill(); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, w / 2, 44); const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, depthTest: false, transparent: true })); s.scale.set(w / 92 * 1.5, 1.5, 1); s.renderOrder = 9; return s; }
  function inst(s, ge, m, list, sh = true) { const q = new THREE.InstancedMesh(ge, typeof m === 'string' ? mat(m) : m, list.length), o = new THREE.Object3D(), c = new THREE.Color(); list.forEach((l, i) => { o.position.set(l[0], l[1], l[2]); o.scale.set(l[3], l[4] ?? l[3], l[5] ?? l[3]); o.rotation.set(0, l[7] || 0, 0); o.updateMatrix(); q.setMatrixAt(i, o.matrix); if (l[6]) q.setColorAt(i, c.set(l[6])); }); q.castShadow = sh; q.frustumCulled = false; s.add(q); return q; }

  /* ----- Île ----- */
  const blocks = []; let sc, sun, wat, boats = [], birds = [], anim = [];
  function island() {
    sc = new THREE.Scene(); sc.background = new THREE.Color('#38b9cf'); sc.fog = new THREE.Fog('#7fdcea', 46, 120); sun = lights(sc, '#dff6ff', '#8fbf6a', '#fff1cf'); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, far: 80 }); sun.shadow.bias = -.002; sun.shadow.normalBias = .05;
    const N = 200, S = 270, ge = new THREE.PlaneGeometry(S, S, N, N); ge.rotateX(-H2); const p = ge.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + (hash(i) - .5) * .5, z = p.getZ(i) + (hash(i + 7e4) - .5) * .5, h = height(x, z), g = hash(i + 3e4); p.setXYZ(i, x, h, z); let k;
      if (h < -.1) k = '#e0c78a'; else if (h < .55) k = g > .5 ? '#ffe7a6' : '#f9dc93'; else if (h > 7.5) k = '#ffffff'; else if (h > 3) k = g > .5 ? '#a4aab8' : '#8e95a8'; else k = ['#7fd35b', '#74ca55', '#8adb62', '#6fc453'][g * 4 | 0];
      if (x < -76) k = h > -.1 ? (g > .5 ? '#6d5a9c' : '#5b4a88') : '#3b3166'; if (h > .45 && h < 3 && x > -76 && SEG.some(s => seg(x, z, s) < 1.5)) k = g > .5 ? '#f3d59a' : '#e9c885'; if (Math.hypot(x - 1, z - 14) < 6 && h > .5) k = g > .5 ? '#f5dcae' : '#eacb94';
      c.set(k); col.set([c.r, c.g, c.b], i * 3);
    }
    ge.setAttribute('color', new THREE.BufferAttribute(col, 3)); const land = new THREE.Mesh(ge, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); land.receiveShadow = true; sc.add(land);
    const wg = new THREE.PlaneGeometry(S, S, 180, 180); wg.rotateX(-H2); const f = new Float32Array(wg.attributes.position.count); for (let i = 0; i < f.length; i++) { const h = height(wg.attributes.position.getX(i), wg.attributes.position.getZ(i)); f[i] = clamp(1 + h * 1.15, 0, 1); } wg.setAttribute('foam', new THREE.BufferAttribute(f, 1));
    wat = water({ a: '#35d6d2', b: '#159bc0', hz: '#38b9cf', far: 130, al: .8 }); sc.add(new THREE.Mesh(wg, wat));
    // Végétation, en évitant chemins, bâtiments et rives
    const tr = [], l1 = [], l2 = [], ro = [], fl = [], gr = []; const clear = (x, z, d) => SEG.every(s => seg(x, z, s) > d) && PLACES.every(q => Math.hypot(x - q.x, z - q.y) > 4.6 + d * .4) && SPOTS.every(s => !s.a || seg(x, z, [...s.a, ...s.b]) > d) && Math.hypot(x - 1, z - 14) > 7;
    for (let i = 0; i < 1500; i++) { const x = (hash(i) - .5) * 112, z = (hash(i + 5000) - .5) * 112, h = height(x, z), k = hash(i + 900), s = .75 + k * .75; if (h < .75 || h > 3) continue;
      if (i < 420 && clear(x, z, 2.6)) { if (tr.some(t => Math.hypot(t[0] - x, t[2] - z) < 2.4)) continue; const q = ['#3fae5a', '#54bf5f', '#2f9a5b', '#ff9a5a', '#ffb3d1'][k > .93 ? 4 : k > .86 ? 3 : i % 3]; tr.push([x, h + .7 * s, z, .17 * s, 1.5 * s, .17 * s]); l1.push([x, h + 2 * s, z, 1.15 * s, 1.05 * s, 1.15 * s, q, i]); l2.push([x + .15, h + 3 * s, z, .78 * s, .8 * s, .78 * s, mix(q, '#ffffff', .16), i * 2]); blocks.push([x, z, .55]); }
      else if (i < 520 && clear(x, z, 2)) { ro.push([x, h + .1, z, .5 * s, .4 * s, .55 * s, k > .5 ? '#a9b0bd' : '#949cab', i]); blocks.push([x, z, .6]); }
      else if (clear(x, z, 1.3)) { if (i % 3) gr.push([x, h + .16, z, .09, .34 + k * .2, .09, k > .5 ? '#57b549' : '#4aa845']); else { fl.push([x, h + .32, z, .13, .1, .13, ['#ff5ba0', '#ffe45c', '#ffffff', '#ff7a45', '#a978ff'][i % 5]]); gr.push([x, h + .14, z, .03, .3, .03, '#4aa845']); } } }
    const wm = new THREE.MeshLambertMaterial({ color: '#fff', flatShading: true }); inst(sc, Model.CYL, '#8a5a34', tr); inst(sc, Model.ICO, wm, l1); inst(sc, Model.ICO, wm, l2); inst(sc, Model.ICO, wm, ro); inst(sc, Model.CONE, wm, gr, false); inst(sc, Model.ICO, wm, fl, false);
    const put = (g, x, z, r = 0, s = 1) => { g.position.set(x, Math.max(0, height(x, z)) - .05, z); g.rotation.y = r; g.scale.setScalar(s); sc.add(g); return g; };
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + hash(i) * .2; if (i < 9) { const b = -.7 + i * .17 + hash(i) * .08; let r = 49; while (height(Math.cos(b) * r, Math.sin(b) * r) > .6 && r < 62) r += .5; put(Model.palm(.85 + hash(i) * .3), Math.cos(b) * r, Math.sin(b) * r, i * 2); } if (Math.abs(((a + TAU) % TAU) - 3.68) > .7) put(Model.palm(.8 + hash(i) * .4), 98 + Math.cos(a) * 17, 26 + Math.sin(a) * 17, i); } put(Model.palm(1.1), 50, 78); put(Model.palm(1), -60, 66, 2); put(Model.palm(.8), -61.5, 67, 4);
    for (let i = 0; i < 9; i++) { const c = G(); cone(c, i % 2 ? '#7d67b0' : '#5a4790', [0, 2.5, 0], .8 + hash(i), 5 + hash(i + 3) * 4); sph(c, '#7fffd0', [0, .5, 1.2], .25, 'se'); const q = [[-112, -30], [-90, -38], [-108, -8]][i % 3]; put(c, q[0] + (hash(i + 5) - .5) * 7, q[1] + (hash(i + 8) - .5) * 7); }
    // Bâtiments, façade vers la caméra (+z)
    for (const q of PLACES) { const g = G(); let R = 2.3;
      if (q.id === 'market') { for (const x of [-2, 2]) for (const z of [-1, 1]) cy(g, '#a8713f', [x, 1.3, z], .1, 2.6); for (let i = 0; i < 6; i++) box(g, i % 2 ? '#ffffff' : '#ff5a4a', [-1.9 + i * .76, 2.75, 0], [.76, .12, 3], [.22, 0, 0]); box(g, '#c98f55', [0, .55, .9], [4, 1.1, .9]); box(g, '#dff6ff', [0, 1.13, .9], [3.7, .1, .75]); for (let i = 0; i < 5; i++) { const f = Model.fish(FISH[[1, 4, 14, 19, 21][i]]); f.scale.setScalar(.75); f.position.set(-1.45 + i * .72, 1.28, .9); f.rotation.set(H2, 0, .9); g.add(f); } const v = Model.person({ shirt: '#ff7ab8', pants: '#ffffff', hair: '#e9edf5' }); v.position.set(0, .15, -.1); g.add(v); anim.push(v); }
      if (q.id === 'shop') { g.add(Model.house('#ffd166', '#ef476f')); const r = cy(g, '#38b6ff', [1.5, 3.4, 1.5], .07, 3, [.5, 0, -.5]); const f = Model.fish(FISH[5]); f.scale.setScalar(2); f.position.set(0, 3.7, 1.5); g.add(f); anim.push(f); add(g, Model.CYL, '#b98049', [-2.2, .4, 1.4], undefined, [.4, .8, .4]); }
      if (q.id === 'atelier') { g.add(Model.house('#9fd8cb', '#3d6b8f', { w: 3.8 })); const c = Model.thing('moteur'); c.scale.setScalar(1.6); c.position.set(2.5, .6, 1.4); g.add(c); const w = Model.thing('pneu'); w.scale.setScalar(1.5); w.position.set(-2.3, .6, 1.5); w.rotation.x = -.3; g.add(w); cy(g, '#8794a6', [1.2, 4, -.4], .2, 1.8); }
      if (q.id === 'auction') { g.add(Model.house('#c9a7ff', '#6a3fb5', { w: 4.6, d: 3 })); for (const x of [-1.9, -.75, .75, 1.9]) cy(g, '#ffffff', [x, 1.25, 1.85], .16, 2.5); box(g, '#ffffff', [0, 2.6, 1.85], [4.6, .3, .6]); const h = G(); cy(h, '#8a5a34', [0, 0, 0], .07, 1.3, [0, 0, 1]); box(h, '#c98f55', [.5, .32, 0], [.45, .8, .45], [0, 0, 1]); h.position.set(0, 3.7, 1.8); g.add(h); R = 2.9; }
      if (q.id === 'boats') { g.add(Model.house('#ffffff', '#2b6cb0')); add(g, Model.tor(.28), '#ff5a4a', [0, 3.1, 1.6], undefined, .55); cy(g, '#ffffff', [2.4, 2.4, 0], .08, 4.8); box(g, '#ff5a4a', [3, 4.4, 0], [1.2, .7, .05]); }
      if (q.id === 'quests') { for (let i = 0; i < 3; i++) box(g, ['#ffd23c', '#d5dde8', '#d98b4a'][i], [[0, -1.3, 1.3][i], [.6, .42, .28][i], 0], [1.3, [1.2, .84, .56][i], 1.4]); const t = Model.thing('coupe'); t.scale.setScalar(1.6); t.position.set(0, 2.1, 0); g.add(t); anim.push(t); for (const x of [-2.6, 2.6]) cy(g, '#ffffff', [x, 1.9, -.6], .07, 3.8); for (let i = 0; i < 9; i++) cone(g, ['#ff5ba0', '#ffe45c', '#38d6ff'][i % 3], [-2.4 + i * .6, 3.35 - Math.sin(i / 8 * Math.PI) * .45, -.6], .18, .4, [Math.PI, 0, 0]); }
      put(g, q.x, q.y); const l = label(q.n); l.position.set(q.x, height(q.x, q.y) + 5.6, q.y); sc.add(l); blocks.push([q.x, q.y, R]); }
    // Pontons, bateaux à quai, bouées
    for (const s of SPOTS) { const l = label(ZONES[s.z].n, '#ffffff', INK); sc.add(l); l.position.set(s.x, 5.6, s.y);
      if (s.a) { const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1], L = Math.hypot(dx, dz), n = Math.round(L / .62), r = Math.atan2(dx, dz); for (let i = 0; i <= n; i++) { const x = s.a[0] + dx * i / n, z = s.a[1] + dz * i / n; const m = box(sc, i % 2 ? '#c98f55' : '#b98049', [x, .8, z], [2.2, .12, .56], [0, r, 0]); m.receiveShadow = true; if (i % 5 === 2) for (const k of [-1, 1]) cy(sc, '#7c5330', [x + Math.cos(r) * k, .2, z - Math.sin(r) * k], .13, 2.4); } }
      else { const b = G(); sph(b, '#ff5a4a', [0, .3, 0], [.9, .7, .9]); cy(b, '#ffffff', [0, 1.3, 0], .12, 1.8); sph(b, s.z === 4 ? '#7fffd0' : '#ffe45c', [0, 2.3, 0], .28, 'se'); b.position.set(s.x, 0, s.y); sc.add(b); anim.push(b); } }
    boats = [null, Model.boat(1), Model.boat(2), Model.boat(3), Model.boat(4)]; [[], [14.6, -23.4, .4, .62], [11.6, 60, .15, .62], [4.2, 58, 0, .62], [12.2, 68, .1, .62]].forEach((b, i) => { if (!i) return; boats[i].position.set(b[0], -.1, b[1]); boats[i].rotation.y = b[2]; boats[i].scale.setScalar(b[3]); boats[i].userData.home = b; sc.add(boats[i]); });
    const papi = Model.person({ shirt: '#7aa2ff', pants: '#8a6a4a', mous: '#f4f4f4', hat: 'paille' }); put(papi, -10, 2.6, .8); anim.push(papi); blocks.push([-10, 2.6, .6]);
    const fo = G(); cy(fo, '#b9c4d6', [0, .3, 0], 1.5, .6); cy(fo, '#45d3e0', [0, .58, 0], 1.3, .1); cy(fo, '#b9c4d6', [0, .9, 0], .25, 1.1); const ff = Model.fish(FISH[1]); ff.scale.setScalar(1.3); ff.rotation.z = 1; ff.position.y = 1.9; fo.add(ff); put(fo, 1, 14.5); blocks.push([1, 14.5, 1.8]);
    for (let i = 0; i < 7; i++) { const b = Model.bird(); b.scale.setScalar(1.6); sc.add(b); birds.push([b, hash(i) * TAU, 18 + hash(i + 3) * 34, 7 + hash(i + 6) * 4]); }
    const cl = [], cm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .92 }); return { sc, sun };
  }
  function stepIsland(t, dt, px, pz) { wat.uniforms.t.value = t; wat.uniforms.eye.value.set(px, 0, pz); sun.position.set(px + 12, 26, pz + 9); sun.target.position.set(px, 0, pz); for (const [b, a, r, h] of birds) { const k = a + t * .13; b.position.set(Math.cos(k) * r, h + Math.sin(t + a) * .5, Math.sin(k) * r + 8); b.rotation.y = -k; b.userData.wings.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * Math.sin(t * 7 + a) * .55); } anim.forEach((g, i) => { if (g.userData.head) { g.scale.y = 1 + Math.sin(t * 2.4 + i) * .02; g.userData.head.rotation.y = Math.sin(t * .8 + i) * .4; } else if (g.userData.tail) Model.swim(g, t, .6); else { g.rotation.y = t * .8; } }); boats.forEach((b, i) => { if (b && !b.userData.sail) b.rotation.z = Math.sin(t * 1.3 + i) * .05; }); }

  /* ----- Décors de pêche : caméra à l'origine, eau devant (-z) ----- */
  const envs = [];
  function env(i) {
    if (envs[i]) return envs[i]; const z = ZONES[i], s = new THREE.Scene(), night = i === 4, hz = mix(z.sky[1], z.water[0], .3); s.fog = new THREE.Fog(z.sky[1], 95, 300); const L = lights(s, night ? '#cfc4ff' : z.sky[1], night ? '#5a5fb0' : z.water[0], night ? '#e3dcff' : '#fff1cf', night ? 1.1 : 1);
    const sky = new THREE.SphereGeometry(220, 24, 16), p = sky.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(); for (let k = 0; k < p.count; k++) { c.set(mix(z.sky[1], z.sky[0], clamp(p.getY(k) / 95, 0, 1))); col.set([c.r, c.g, c.b], k * 3); } sky.setAttribute('color', new THREE.BufferAttribute(col, 3)); s.add(new THREE.Mesh(sky, new THREE.MeshBasicMaterial({ vertexColors: true, side: 1, fog: false })));
    const wg = new THREE.PlaneGeometry(420, 420, 90, 90); wg.rotateX(-H2); wg.setAttribute('foam', new THREE.BufferAttribute(new Float32Array(wg.attributes.position.count), 1)); const w = water({ a: mix(z.water[0], '#ffffff', night ? .12 : .1), b: mix(z.water[0], z.water[1], .5), hz, far: 120, al: 1 }); s.add(new THREE.Mesh(wg, w));
    const base = (c, k = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...k }); const sunm = new THREE.Mesh(Model.SPH, base(night ? '#efe9ff' : '#fff6c4')); sunm.position.set(48, 60, -170); sunm.scale.setScalar(12); s.add(sunm); const halo = new THREE.Mesh(Model.SPH, base(night ? '#efe9ff' : '#fff6c4', { transparent: true, opacity: .22 })); halo.position.copy(sunm.position); halo.scale.setScalar(18); s.add(halo);
    if (night) { const st = []; for (let k = 0; k < 160; k++) { const a = hash(k) * TAU, e = .12 + hash(k + 200) * 1.1; st.push([Math.cos(a) * Math.cos(e) * 200, Math.sin(e) * 200, Math.sin(a) * Math.cos(e) * 200, .35 + hash(k + 9) * .5]); } inst(s, Model.ICO, base('#ffffff'), st, false); }
    const cl = G(); for (let k = 0; k < 11; k++) { const g = G(), a = -2.6 + k * .5; for (let j = 0; j < 4; j++) add(g, Model.SPH, base(night ? '#4b3a78' : mix('#ffffff', z.sky[1], .15)), [(j - 1.5) * 6, hash(k * 4 + j) * 3, 0], undefined, [6 + hash(j + k) * 4, 3.4 + hash(j * 3 + k) * 2.4, 4]); g.position.set(Math.cos(a) * 165, 40 + hash(k) * 38, Math.sin(a) * 165); g.lookAt(0, g.position.y, 0); cl.add(g); } s.add(cl);
    // Rives et arrière-plan en arc
    const wm = new THREE.MeshLambertMaterial({ color: '#fff', flatShading: true }), hills = [], sh = [], t1 = [], t2 = [], t3 = [], far = [70, 95, 120, 125, 110][i];
    for (let k = 0; k < 46; k++) { const a = -Math.PI + (k + hash(k) * .7) / 46 * Math.PI * 1.02, r = far + 34 + hash(k + 3) * 28, q = 13 + hash(k + 60) * 19; if (i !== 3 || k % 3) hills.push([Math.cos(a) * r, -4, Math.sin(a) * r, q * 1.25, q * [.62, 1, .5, .4, 1.25][i], q, mix(z.hill[k % 2], z.sky[1], .22), k]); }
    inst(s, i === 1 || i === 4 ? Model.CONE : Model.SPH, i === 1 || i === 4 ? wm : new THREE.MeshLambertMaterial({ color: '#fff' }), hills, false);
    for (let k = 0; k < 90; k++) { const a = -Math.PI + (k + hash(k)) / 90 * Math.PI, r = far + hash(k + 8) * 14, x = Math.cos(a) * r, y = Math.sin(a) * r, q = .8 + hash(k + 40) * .8; if (k % 2 === 0) sh.push([x, -1.6, y, 9, 2.6, 7, i === 3 ? '#ffe7a6' : i === 4 ? '#3a2d66' : i === 2 ? '#8d6a72' : '#7cc75f']);
      if (i < 2) { t1.push([x, 2 * q, y, .5 * q, 4 * q, .5 * q, '#8a5a34']); const g = i ? ['#2f7d6d', '#3b8f78', '#27685f'][k % 3] : ['#3fae5a', '#54bf5f', '#8fce4a'][k % 3]; (i ? t3 : t2).push([x, (i ? 6.4 : 6) * q, y, 2.8 * q, (i ? 8 : 3.2) * q, 2.8 * q, g, k]); }
      if (i === 2 && k % 3 === 0) { const h = Model.house(['#ffd9a0', '#ff9f7a', '#ffe9c9', '#8fd3d1', '#f7b1a1'][k % 5], ['#b3412e', '#7d3b5c', '#3d5a80'][k % 3]); h.position.set(x, 0, y); h.scale.setScalar(2.6 + hash(k)); h.lookAt(0, 0, 0); s.add(h); } if (i === 3 && k % 6 === 0) { const h = Model.palm(2.6 + hash(k)); h.position.set(x, .6, y); h.rotation.y = k; s.add(h); } if (i === 4 && k % 4 === 0) t3.push([x, 7, y, 2.5 + hash(k) * 2, 14 + hash(k + 5) * 20, 3, k % 8 ? '#4d3c84' : '#37296a', k]); }
    inst(s, Model.ICO, wm, sh, false); if (t1.length) inst(s, Model.CYL, wm, t1, false); if (t2.length) inst(s, Model.ICO, wm, t2, false); if (t3.length) inst(s, Model.CONE, wm, t3, false);
    const pads = G(); if (i === 0) for (let k = 0; k < 16; k++) { const a = -.5 - hash(k) * 2.2, r = 9 + hash(k + 5) * 26, side = k % 2 ? 1 : -1, x = side * (7 + hash(k + 8) * 14); cy(pads, k % 3 ? '#4fb35a' : '#66c766', [x, .1, -r], .8 + hash(k) * .5, .06); if (k % 3 === 0) { sph(pads, '#ff8fc0', [x, .3, -r], [.35, .28, .35]); sph(pads, '#ffe45c', [x, .5, -r], .14); } } if (i === 0) for (let k = 0; k < 40; k++) { const sd = k % 2 ? 1 : -1, x = sd * (5 + hash(k) * 5), y = -3 - hash(k + 9) * 13; cy(pads, '#4d9a4a', [x, 1, y], .05, 2.4 + hash(k + 2)); if (k % 3 === 0) cy(pads, '#8a5a34', [x, 2.3, y], .13, .6); } if (i === 2) for (const x of [-9, 11]) { const b = Model.boat(x < 0 ? 1 : 2); b.position.set(x * 2.4, -.1, -38 - x); b.rotation.y = x * .15; pads.add(b); } if (i === 4) for (let k = 0; k < 8; k++) { const x = (k % 2 ? 1 : -1) * (8 + hash(k) * 16); cone(pads, '#4d3c84', [x, 1, -9 - k * 4], 1.2, 5); sph(pads, '#7fffd0', [x + 1.3, .3, -8 - k * 4], .3, 'se'); } s.add(pads);
    const boat = Model.boat(i), k = [1, 1.25, 1.2, 1.2, 1.2][i]; boat.scale.setScalar(k); boat.position.set(0, i ? 0 : .1, [-4, -1.9, -.9, -.4, -.4][i]); s.add(boat);
    return envs[i] = { s, w, cl, boat, L, step(t, party) { w.uniforms.t.value = t; w.uniforms.party.value = party ? 1 : 0; cl.rotation.y = t * .004; if (i) { boat.rotation.z = Math.sin(t * 1.1) * .025; boat.rotation.x = Math.sin(t * .9) * .015; } } };
  }
  return { island, stepIsland, env, height, ground, dock, SPOTS, PLACES, blocks, get boats() { return boats; }, label };
})();
