// Le lac : ciel, montagnes, terrain, forêt, ponton, camping-car et eau
const T3 = THREE, V3 = T3.Vector3, C = s => new T3.Color(s);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const rnd = (a = 1, b = 0) => a + Math.random() * (b - a);
let seed = 7; const sr = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const EYE = new V3(0, 2.55, 0), SUN = new V3(-.62, .5, .42).normalize();

const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}
const fbm = (x, y, n = 4) => { let a = .5, s = 0; while (n--) { s += a * noise(x, y); x = x * 2.03 + 7; y = y * 2.03 + 3; a *= .5; } return s; };

// distance à la rive : positive dans l'eau
function lake(x, z) {
  let d = (1 - Math.hypot(x / 62, (z + 50) / 56)) * 52 + (fbm(x * .06 + 9, z * .06) - .47) * 9;
  d = Math.min(d, Math.hypot((x + 24) / 1.5, z + 33) - 8.5 + (noise(x * .2, z * .2) - .5) * 3);
  return d;
}
function ground(x, z) {
  const d = lake(x, z);
  if (d > 0) return -Math.min(3.6, .1 + d * .3) + (noise(x * .7, z * .7) - .5) * .16 * Math.min(1, d);
  const e = -d; return Math.min(e * .28, .75 + e * .03) + fbm(x * .12, z * .12, 3) * Math.min(1.2, e * .12) + Math.max(0, e - 14) * .42 * (.55 + fbm(x * .02, z * .02, 3));
}

const W = (() => {
  const canvas = document.getElementById('c');
  const R = new T3.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.toneMapping = T3.ACESFilmicToneMapping; R.toneMappingExposure = 1.02; R.autoClear = false;
  R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.localClippingEnabled = true;
  const scene = new T3.Scene(), hands = new T3.Scene(), cam = new T3.PerspectiveCamera(66, 1, .08, 1600), vcam = new T3.PerspectiveCamera(66, 1, .05, 30);
  cam.position.copy(EYE); vcam.position.copy(EYE);
  const time = { value: 0 }, FOG = '#bcd0d8';

  // ---------- textures ----------
  const A = window.ASSETS;
  const tex = (k, rep) => { const t = new T3.Texture(), i = new Image(); i.onload = () => { t.image = i; t.needsUpdate = true; }; i.src = A.tex[k]; t.colorSpace = T3.SRGBColorSpace; t.flipY = /L$/.test(k); t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; } loads.push(i.decode().catch(() => { })); return t; };
  const loads = [];
  function geo(k) {
    const g = typeof k === 'string' ? A.geo[k] : k, b = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer, G = new T3.BufferGeometry();
    const p = new Int16Array(b(g.p)), P = new Float32Array(p.length); for (let i = 0; i < p.length; i++) P[i] = p[i] / 32767 * g.s;
    const u = new Int16Array(b(g.t)), U = new Float32Array(u.length); for (let i = 0; i < u.length; i++) U[i] = u[i] / 32767 * g.u;
    G.setAttribute('position', new T3.BufferAttribute(P, 3)); G.setAttribute('normal', new T3.BufferAttribute(new Int8Array(b(g.n)), 3, true)); G.setAttribute('uv', new T3.BufferAttribute(U, 2));
    if (g.i) G.setIndex(new T3.BufferAttribute(new Uint16Array(b(g.i)), 1));
    if (g.si) { G.setAttribute('skinIndex', new T3.BufferAttribute(new Uint8Array(b(g.si)), 4)); G.setAttribute('skinWeight', new T3.BufferAttribute(new Uint8Array(b(g.sw)), 4, true)); }
    return G;
  }
  const paint = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = T3.RepeatWrapping; return t; };
  // vagues : normales répétables
  const waves = (() => {
    const n = 256, d = new Uint8Array(n * n * 4), w = []; for (let i = 0; i < 46; i++) { const a = sr() * 6.283, f = 2 + sr() * sr() * 26, x = Math.round(Math.cos(a) * f), y = Math.round(Math.sin(a) * f); if (x || y) w.push([x, y, sr() * 6.283, 1 / Math.pow(Math.hypot(x, y), 1.05)]); }
    let m = 0; const X = [], Y = [], H = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let a = 0, b = 0, h = 0; for (const q of w) { const s = (q[0] * i + q[1] * j) / n * 6.283 + q[2], c = Math.cos(s) * q[3]; a += c * q[0]; b += c * q[1]; h += Math.sin(s) * q[3]; } X.push(a); Y.push(b); H.push(h); m = Math.max(m, Math.abs(a), Math.abs(b)); }
    for (let i = 0; i < n * n; i++) { d[i * 4] = 127 + X[i] / m * 127; d[i * 4 + 1] = 127 + Y[i] / m * 127; d[i * 4 + 2] = clamp(127 + H[i] * 60, 0, 255); d[i * 4 + 3] = 255; }
    const t = new T3.DataTexture(d, n, n); t.wrapS = t.wrapT = T3.RepeatWrapping; t.magFilter = T3.LinearFilter; t.minFilter = T3.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  })();

  // ---------- brume de distance + teinte sous l'eau, pour tous les matériaux ----------
  function air(m, o = {}) {
    m.onBeforeCompile = s => {
      s.uniforms.uT = time; s.uniforms.uW = { value: waves }; Object.assign(s.uniforms, o.u || {});
      s.vertexShader = 'varying vec3 vWP;uniform float uT;' + (o.vh || '') + '\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.v || ''))
        .replace('#include <project_vertex>', `vec4 wP=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        wP=instanceMatrix*wP;
        #endif
        vWP=(modelMatrix*wP).xyz;
        #include <project_vertex>`);
      s.fragmentShader = 'varying vec3 vWP;uniform float uT;uniform sampler2D uW;' + (o.fh || '') + '\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + (o.f || ''))
        .replace('#include <tonemapping_fragment>', `{ vec3 vd=vWP-cameraPosition; float D=length(vd); vd/=D;
        if(vWP.y<0.&&cameraPosition.y>0.){ float a=texture2D(uW,vWP.xz*.16+uT*.011).z,b=texture2D(uW,vWP.xz*.13-uT*.013+.4).z; float ca=pow(1.-abs(a+b-1.),9.);
          gl_FragColor.rgb*=1.+ca*1.5*exp(vWP.y*.7); float pth=-vWP.y/max(-vd.y,.12)-vWP.y; vec3 ab=exp(-pth*vec3(.62,.27,.3)); gl_FragColor.rgb=gl_FragColor.rgb*ab+vec3(.012,.085,.082)*(1.-ab); }
        float fg=1.-exp(-max(0.,D-18.)*${(o.fog ?? .0024).toFixed(5)}); vec3 fc=mix(vec3(.36,.5,.6),vec3(.8,.62,.42),pow(max(0.,dot(vd,vec3(${SUN.x.toFixed(3)},${SUN.y.toFixed(3)},${SUN.z.toFixed(3)}))),3.)); gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,fg*.92); }
        #include <tonemapping_fragment>`);
    };
    m.customProgramCacheKey = () => (o.v || '') + (o.f || '') + (o.fog || ''); return m;
  }
  const lam = (o, a) => air(new T3.MeshLambertMaterial(o), a);
  const add = (g, m, sh = 3) => { const o = new T3.Mesh(g, m); o.castShadow = !!(sh & 1); o.receiveShadow = !!(sh & 2); scene.add(o); return o; };

  // ---------- lumière ----------
  const sun = new T3.DirectionalLight('#ffd69a', 4.6); sun.position.copy(SUN).multiplyScalar(90).add(new V3(-8, 0, -18)); sun.target.position.set(-8, 0, -18);
  sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -44, right: 44, top: 40, bottom: -40, near: 10, far: 190 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0012; sun.shadow.normalBias = .06;
  scene.add(sun, sun.target, new T3.HemisphereLight('#c3dcf5', '#6d7440', 1.75));
  const s2 = new T3.DirectionalLight('#ffdfae', 3.3); s2.position.copy(SUN).multiplyScalar(9); hands.add(s2, new T3.HemisphereLight('#d4e6f7', '#77704e', 2)); const fill = new T3.DirectionalLight('#fff1dc', 1.1); hands.add(fill, fill.target);

  // ---------- ciel, cuit une fois ----------
  const skyRT = new T3.WebGLCubeRenderTarget(1024, { type: T3.HalfFloatType, generateMipmaps: true, minFilter: T3.LinearMipmapLinearFilter });
  {
    const s = new T3.Scene(); s.add(new T3.Mesh(new T3.SphereGeometry(50, 48, 32), new T3.ShaderMaterial({ side: T3.BackSide, uniforms: { S: { value: SUN } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform vec3 S;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.07+vec2(3.1,7.7);a*=.5;}return s;}
      void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(vec3(.36,.55,.7),vec3(.05,.17,.46),pow(smoothstep(0.,.7,y),.6));float s=max(dot(v,S),0.);c+=vec3(1.,.72,.4)*(pow(s,5.)*.28+pow(s,60.)*.7)+vec3(12.,9.,6.)*smoothstep(.9993,.9997,s);
      c=mix(c,vec3(.85,.68,.48),exp(-y*9.)*.5);
      vec2 p=v.xz/(y+.13)*.95+vec2(4.2,1.3);float q=fb(p),q2=fb(p+S.xz*.28);float a=smoothstep(.47,.72,q)*smoothstep(.02,.2,y);vec3 k=mix(vec3(.36,.43,.55),vec3(1.25,1.1,.9),clamp(.55+(q-q2)*3.2,0.,1.));c=mix(c,k,a*.93);gl_FragColor=vec4(c,1.);}` })));
    new T3.CubeCamera(.1, 100, skyRT).update(R, s); scene.background = skyRT.texture;
  }

  // ---------- terrain ----------
  {
    const NR = 104, NA = 168, P = [], I = []; let r = 1.2; const rs = []; for (let i = 0; i <= NR; i++) { rs.push(r); r *= 1.049; }
    for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { const a = j / NA * 6.28318, x = Math.sin(a) * rs[i], z = Math.cos(a) * rs[i]; P.push(x, ground(x, z), z); if (i < NR && j < NA) { const k = i * (NA + 1) + j; I.push(k, k + NA + 1, k + 1, k + 1, k + NA + 1, k + NA + 2); } }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals();
    add(g, lam({ map: tex('ground', 1) }, { u: { uD: { value: tex('dirt', 1) } }, fh: 'uniform sampler2D uD;', f: `{ vec2 q=vWP.xz; float n=texture2D(uW,q*.021).z, n2=texture2D(uW,q*.11).z; vec3 g=texture2D(map,q*.42).rgb*texture2D(map,q*.071).rgb*22.; g=mix(vec3(.13,.19,.035),vec3(.24,.27,.055),n)*(.45+g*.75);
      vec3 d=texture2D(uD,q*.3).rgb; vec3 sand=d*vec3(3.5,3.,2.35)+.03; float k=smoothstep(.12,.5,vWP.y+(n2-.5)*.5); diffuseColor.rgb=mix(sand*(vWP.y<.12?mix(.62,1.,smoothstep(.0,.12,vWP.y)):1.),g,k); if(vWP.y<0.)diffuseColor.rgb=mix(d*vec3(3.4,3.3,2.4),vec3(.16,.2,.07),smoothstep(.35,.7,n2)*.7); }` }), 2);
  }
  // montagnes
  {
    const NA = 220, NR = 22, P = [], I = [], Cc = []; for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) {
      const a = j / NA * 6.28318, r = 150 + i / NR * 330, x = Math.sin(a) * r, z = Math.cos(a) * r - 40, t = i / NR; let q = 0, amp = 1, f = .0085; for (let o = 0; o < 6; o++) { q += amp * (1 - Math.abs(2 * noise(x * f + o * 9.7, z * f + 4) - 1)); amp *= .5; f *= 2.05; }
      const big = .55 + .75 * noise(a * 2.2 + 3, 1.5); const y = 6 + Math.pow(smooth(0, .8, t), 1.3) * Math.pow(q / 1.9, 1.7) * 128 * big; P.push(x, y, z);
      if (i < NR && j < NA) { const k = i * (NA + 1) + j; I.push(k, k + NA + 1, k + 1, k + 1, k + NA + 1, k + NA + 2); }
    }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.setAttribute('uv', new T3.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2));
    add(g, lam({ color: '#fff' }, { fog: .0011, vh: 'varying float vNy;', v: 'vNy=normal.y;', fh: 'varying float vNy;', f: `{ float n=texture2D(uW,vWP.xz*.011).z,m=texture2D(uW,vWP.zy*.03).z; float h=vWP.y+(n-.5)*46.; vec3 f=mix(vec3(.05,.1,.035),vec3(.11,.16,.05),m); vec3 r=mix(vec3(.2,.17,.15),vec3(.4,.34,.29),m); vec3 c=mix(f,r,smoothstep(26.,60.,h+(1.-vNy)*46.)); c=mix(c,vec3(.93,.95,1.),smoothstep(78.,104.,h)*smoothstep(.42,.66,vNy+(m-.5)*.3)); diffuseColor.rgb=c; }` }), 0);
  }

  // ---------- forêt ----------
  const seen = (x, z) => Math.abs(Math.atan2(x, -z)) < 1.95; // hors de ce secteur, jamais visible depuis le ponton
  const free = (x, z, m = .8) => lake(x, z) < -m && !(Math.abs(x) < 2.4 && z > -3) && Math.hypot(x + 17.5, z + 30.5) > 4.6;
  {
    const P = [], U = [], I = [], K = []; let n = 0; const imp = A.imp, list = [];
    for (let k = 0; k < 5200 && n < 950; k++) {
      const a = sr() * 6.283, r = 14 + Math.pow(sr(), .7) * 165, x = Math.sin(a) * r, z = Math.cos(a) * r - 26, d = -lake(x, z); if (d < 5.5 || d > 90 || Math.hypot(x, z) < 20 || !free(x, z, 5) || !seen(x, z)) continue; if (Math.hypot(x + 17, z + 31) < 9 && z > -38) continue;
      const edge = d < 12, q = sr(), c = q < .78 ? sr() * 4 | 0 : q < .84 ? 5 : q < .94 && edge ? 7 : edge ? 4 + (sr() * 3 | 0) : sr() * 4 | 0, b = imp[c], big = c == 7 ? 2.4 : c < 4 ? 11 + sr() * 7 : 8 + sr() * 3, H = big * b.vh / b.h, w = H / 4, y = ground(x, z) - .15; list.push([x, y, z, c, H, w]); n++;
    }
    list.sort((a, b) => Math.hypot(a[0], a[2]) - Math.hypot(b[0], b[2])); let v = 0;
    for (const [x, y, z, c, H, w] of list) {
      const l = Math.hypot(x, z), rx = -z / l, rz = x / l, u0 = c / 8, row = sr() < .5 ? 0 : .5, e = .002, fl = sr() < .5, s = .72 + sr() * .5, t = sr() * .16;
      P.push(x - rx * w, y, z - rz * w, x + rx * w, y, z + rz * w, x + rx * w, y + H, z + rz * w, x - rx * w, y + H, z - rz * w);
      const L = u0 + e, Rr = u0 + .125 - e; U.push(fl ? Rr : L, row + .5 - e, fl ? L : Rr, row + .5 - e, fl ? L : Rr, row + e, fl ? Rr : L, row + e); for (let i = 0; i < 4; i++) K.push(s * (1 + t), s, s * (1 - t)); I.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4;
    }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T3.Float32BufferAttribute(K, 3)); g.setIndex(I);
    const t = tex('imp'); add(g, air(new T3.MeshBasicMaterial({ map: t, vertexColors: true, alphaTest: .42, side: T3.DoubleSide, color: '#e8f0c8' }), { fog: .0027 }), 0);
  }
  const M4 = new T3.Matrix4(), Q = new T3.Quaternion(), Eu = new T3.Euler();
  const inst = (g, m, list, sh = 3) => { const o = new T3.InstancedMesh(g, m, list.length); list.forEach((a, i) => { M4.compose(new V3(a[0], a[1], a[2]), Q.setFromEuler(Eu.set(a[5] || 0, a[4] || 0, a[6] || 0)), a[3].isVector3 ? a[3] : new V3(a[3], a[3], a[3])); o.setMatrixAt(i, M4); if (a[7]) o.setColorAt(i, a[7]); }); o.castShadow = !!(sh & 1); o.receiveShadow = !!(sh & 2); o.frustumCulled = false; scene.add(o); return o; };
  {
    const at = (x, z, s) => [x, ground(x, z) - .1, z, s, sr() * 6];
    const near = { pine: [[-22, -36, 12], [-13.5, -36.5, 10], [-26, -31, 13], [-11, -33.5, 7.5], [15, -4, 13], [-13, 0, 12]], pine2: [[-24.5, -39, 14], [-17, -39.5, 12.5], [-30, -35, 14], [18, -9.5, 14], [-17, -4, 13], [-31, -29, 13]], oak: [[-12.2, -30.4, 6.5], [13, -.5, 7]], bush: [[-22, -28.6, 1.9], [-13.5, -34, 1.6], [10.5, 1.5, 1.9]] };
    const cut = { side: T3.DoubleSide, alphaTest: .35 };
    for (const k in near) {
      const l = near[k].map(a => at(...a)), t = k === 'pine2' ? 'pine' : k; inst(geo(k + 'B'), lam({ map: tex(t === 'bush' ? 'oakB' : t + 'B', 1) }), l);
      const lt = tex(t + 'L'); inst(geo(k + 'L'), lam({ map: lt, ...cut, color: t === 'pine' ? '#cfe07c' : '#d9e68a', emissive: '#26340c', emissiveIntensity: .55 }, { v: 'transformed.x+=sin(uT*1.1+position.y*7.+position.z*5.)*.004;' }), l);
    }
    // rochers
    const rk = [[], [], []]; for (let k = 0; k < 900 && rk[0].length + rk[1].length + rk[2].length < 46; k++) { const a = sr() * 6.283, r = 5 + sr() * 48, x = Math.sin(a) * r, z = Math.cos(a) * r - 8, d = lake(x, z); if (!seen(x, z) || d > 1.1 || d < -2.2 || Math.abs(x) < 2.6 && z > -6) continue; const s = .18 + sr() * sr() * 1.15; rk[k % 3].push([x, ground(x, z) + s * .15, z, new V3(s * (1 + sr() * .5), s * (.7 + sr() * .3), s), sr() * 6, sr() * .5]); }
    rk[0].push([4.6, -.35, -4.4, new V3(1.15, .9, 1), 1.2], [-5.4, -.2, -3.4, new V3(1.3, 1, 1.1), 2.2]); rk[1].push([5.9, -.1, -3.2, new V3(1.4, 1.1, 1.2), .4], [-11.2, -.2, -26.4, new V3(1.5, 1.1, 1.2), .4]);
    rk.forEach((l, i) => inst(geo('rock' + (i + 1)), lam({ map: tex('rock' + (i + 1)), color: '#ffeedd' }, { f: 'diffuseColor.rgb=diffuseColor.rgb*2.1+.015;diffuseColor.rgb*=mix(.45,1.,smoothstep(.02,.16,vWP.y+(texture2D(uW,vWP.xz*.4).z-.5)*.08));' }), l));
    // herbe et fleurs
    const gr = [], rd = [], fl = []; const gcol = () => new T3.Color().setHSL(.185 + sr() * .055, .62 + sr() * .15, .46 + sr() * .16);
    for (let k = 0; k < 40000 && gr.length < 5200; k++) { const p = sr(); let x, z; if (p < .52) { x = -17 + (sr() - .5) * 32; z = -33 + (sr() - .5) * 20; } else if (p < .85) { x = (sr() - .5) * 44; z = 4 - sr() * 18; } else { const a = sr() * 6.283, r = 20 + sr() * 45; x = Math.sin(a) * r; z = -40 + Math.cos(a) * r; } const d = lake(x, z); if (!seen(x, z) || d > -.75 || d < -13 || Math.abs(x) < 1.3 && z > -3 || Math.hypot(x + 17.5, z + 30.5) < 2.9) continue; const s = .27 + sr() * .3; gr.push([x, ground(x, z) - .04, z, new V3(s * 1.25, s * (.8 + sr() * .7), s * 1.25), sr() * 6, 0, 0, gcol()]); if (sr() < .02 && fl.length < 54 && Math.hypot(x, z) < 34) fl.push([x + .2, ground(x + .2, z), z, .13 + sr() * .08, sr() * 6]); }
    for (let k = 0; k < 9000 && rd.length < 620; k++) { const a = sr() * 6.283, r = 6 + sr() * 50, x = Math.sin(a) * r, z = Math.cos(a) * r - 14, d = lake(x, z); if (!seen(x, z) || d < .1 || d > 1.7 || noise(x * .22 + 5, z * .22) < .5 || Math.abs(x) < 2.5 && z > -5) continue; const s = .42 + sr() * .3; rd.push([x, ground(x, z), z, new V3(s * .7, s * (1.3 + sr() * .7), s * .7), sr() * 6, 0, 0, new T3.Color().setHSL(.17 + sr() * .05, .42, .4 + sr() * .15)]); }
    const gg = geo('grass0'), N = gg.attributes.normal; gg.setAttribute('normal', new T3.Float32BufferAttribute(Array.from({ length: N.count * 3 }, (_, i) => i % 3 === 1 ? 1 : 0), 3));
    const wind = { v: '{ vec3 ip=instanceMatrix[3].xyz; float w=max(position.y,0.); transformed.x+=(sin(uT*1.7+ip.x*.6+ip.z*.4)*.14+sin(uT*3.9+ip.x*2.)*.04)*w; }', f: 'diffuseColor.rgb*=mix(.35,1.35,smoothstep(1.,.25,vMapUv.y));' };
    const gm = lam({ map: tex('grass0'), alphaTest: .3, side: T3.DoubleSide }, wind); inst(gg, gm, gr, 2); inst(gg, gm, rd, 2);
    for (const [p, l] of [['fw', fl.filter((_, i) => i % 2)], ['fy', fl.filter((_, i) => i % 2 == 0)]]) for (let j = 0; j < 7; j++) { const k = p + j; if (!A.geo[k]) continue; inst(geo(k), lam({ map: A.tex[k] ? tex(k) : null, color: A.tex[k] ? '#fff' : '#' + A.geo[k].c, side: T3.DoubleSide }), l, 0); }
    // nénuphars
    const s = new T3.CircleGeometry(1, 22, .22, 5.85); s.rotateX(-Math.PI / 2); const pads = [], bl = []; for (const [cx, cz, n, sp] of [[7.4, -11.5, 34, 2.4], [-7.6, -13.5, 30, 2.3], [3.4, -24, 20, 1.8], [-4.5, -25.8, 16, 1.6]]) for (let i = 0; i < n; i++) { const a = sr() * 6.283, r = Math.sqrt(sr()) * sp, x = cx + Math.cos(a) * r * 1.3, z = cz + Math.sin(a) * r, q = .16 + sr() * .2; pads.push([x, .012 + i * .0006, z, q, sr() * 6, 0, 0, new T3.Color().setHSL(.24 + sr() * .05, .55, .3 + sr() * .13)]); if (sr() < .17) bl.push([x + .1, .05, z, .11]); }
    inst(s, lam({ side: T3.DoubleSide }, { v: '{vec3 ip=instanceMatrix[3].xyz;transformed.y+=sin(uT*1.4+ip.x*1.7+ip.z)*.03;}' }), pads, 2);
    const pet = []; for (let i = 0; i < 14; i++) { const p = new T3.SphereGeometry(.5, 6, 4); p.scale(.38, .13, 1); p.translate(0, 0, .5); p.rotateX(i < 8 ? -.45 : -1); p.rotateY(i * .8 + (i > 7 ? .3 : 0)); pet.push(p); } inst(merge(pet), lam({ color: '#fbe9f1', emissive: '#5a3a48', emissiveIntensity: .3 }), bl, 0);
  }
  function merge(l) { let n = 0, m = 0; l = l.map(g => g.index ? g : (g.setIndex([...Array(g.attributes.position.count).keys()]), g)); l.forEach(g => { n += g.attributes.position.count; m += g.index.count; }); const G = new T3.BufferGeometry(), I = new Uint32Array(m); for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(n * s); let o = 0; l.forEach(g => { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; }); G.setAttribute(k, new T3.BufferAttribute(a, s)); } let o = 0, b = 0; l.forEach(g => { for (let i = 0; i < g.index.count; i++) I[o++] = g.index.array[i] + b; b += g.attributes.position.count; }); G.setIndex(new T3.BufferAttribute(I, 1)); return G; }

  // ---------- ponton ----------
  const wood = paint(256, 256, (c, w, h) => { c.fillStyle = '#a8917a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { c.strokeStyle = `rgba(${sr() < .5 ? '70,48,30' : '222,196,158'},${.05 + sr() * .2})`; c.lineWidth = .5 + sr() * 2; const y = sr() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * .3, y + (sr() - .5) * 10, w * .6, y + (sr() - .5) * 10, w, y); c.stroke(); } for (let i = 0; i < 4; i++) { const x = sr() * w, y = sr() * h; for (let r = 9; r > 0; r -= 2) { c.strokeStyle = 'rgba(60,38,22,.4)'; c.beginPath(); c.ellipse(x, y, r * 1.7, r, 0, 0, 7); c.stroke(); } } c.fillStyle = 'rgba(40,26,16,.55)'; c.fillRect(0, 0, w, 5); c.fillRect(0, h - 5, w, 5); }, 1);
  const box = (w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) => { const g = new T3.BoxGeometry(w, h, d); g.applyMatrix4(M4.makeRotationFromEuler(Eu.set(rx, ry, rz))); g.translate(x, y, z); return g; };
  const cyl = (a, b, h, x, y, z, n = 14, rx = 0, rz = 0) => { const g = new T3.CylinderGeometry(a, b, h, n); g.applyMatrix4(M4.makeRotationFromEuler(Eu.set(rx, 0, rz))); g.translate(x, y, z); return g; };
  const DY = .92, DZ = -2.75;
  {
    const l = [[], [], []]; for (let i = 0; i < 32; i++) l[i % 3].push(box(2.3 + (sr() - .5) * .16, .055, .215, (sr() - .5) * .05, DY - .03 + (sr() - .5) * .014, DZ + .12 + i * .237, (sr() - .5) * .025, 0, (sr() - .5) * .012));
    ['#d8d0c4', '#b9b0a2', '#cbbfae'].forEach((c, i) => add(merge(l[i]), lam({ map: wood, color: c })));
    const p = [box(.1, .16, 7.6, -.85, DY - .14, 1), box(.1, .16, 7.6, .85, DY - .14, 1)]; for (const z of [DZ + .2, -.3, 2.4]) for (const x of [-1.12, 1.12]) { p.push(cyl(.085, .1, 4.4, x, DY - 1.95 + (z < -1 ? .06 : .1), z)); } add(merge(p), lam({ map: wood, color: '#a39686' }));
    const rp = []; for (const x of [-1.12, 1.12]) for (let i = 0; i < 4; i++) { const t = new T3.TorusGeometry(.1, .018, 6, 14); t.rotateX(Math.PI / 2); t.translate(x, DY + .1 + i * .034, DZ + .2); rp.push(t); } add(merge(rp), lam({ color: '#e8dcc0' }));
    add(merge([-1.12, 1.12].map(x => cyl(.088, .088, .05, x, DY + .33, DZ + .2))), lam({ color: '#f2efe6' }));
    // boîte à pêche, thermos
    add(merge([box(.44, .16, .24, .72, DY + .08, DZ + .5, -.35)]), lam({ color: '#c0392b' })); add(merge([box(.46, .05, .26, .72, DY + .185, DZ + .5, -.35), box(.16, .03, .03, .72, DY + .23, DZ + .5, -.35)]), lam({ color: '#e9e2d0' }));
    add(cyl(.045, .045, .2, .98, DY + .1, DZ + .78), lam({ color: '#2f6f62' })); add(cyl(.038, .046, .07, .98, DY + .235, DZ + .78), lam({ color: '#d9d4c7' }));
  }
  // seau
  const bucket = new T3.Group(); {
    const m = lam({ color: '#e8a13c', side: T3.DoubleSide }), g = new T3.LatheGeometry([[.001, 0], [.125, 0], [.165, .3], [.175, .3], [.175, .315], [.16, .315]].map(a => new T3.Vector2(...a)), 26), b = new T3.Mesh(g, m); b.castShadow = b.receiveShadow = true; const w = new T3.Mesh(new T3.CircleGeometry(.155, 22), lam({ color: '#2c5d62' })); w.rotation.x = -Math.PI / 2; w.position.y = .235; const h = new T3.Mesh(new T3.TorusGeometry(.17, .006, 6, 20, Math.PI), lam({ color: '#888' })); h.position.y = .3; h.rotation.x = 1.25; bucket.add(b, w, h); bucket.position.set(-.62, DY, DZ + .42); scene.add(bucket);
  }
  // ---------- camping-car ----------
  {
    const g = new T3.Group(), m = (c, o) => lam({ color: c, ...o }), put = (q, c, o) => { const x = new T3.Mesh(q, m(c, o)); x.castShadow = x.receiveShadow = true; g.add(x); return x; };
    const sh = new T3.Shape(); sh.moveTo(-2.7, .45); sh.lineTo(3.1, .45); sh.quadraticCurveTo(3.3, .5, 3.3, .8); sh.lineTo(3.22, 1.25); sh.lineTo(2.5, 1.42); sh.lineTo(2.1, 2.05); sh.lineTo(2.75, 2.15); sh.quadraticCurveTo(2.95, 2.9, 2.4, 2.95); sh.lineTo(-2.5, 2.95); sh.quadraticCurveTo(-2.85, 2.95, -2.85, 2.6); sh.lineTo(-2.85, .7); sh.quadraticCurveTo(-2.85, .45, -2.7, .45);
    const e = new T3.ExtrudeGeometry(sh, { depth: 2, bevelSize: .07, bevelThickness: .07, bevelSegments: 2, curveSegments: 6 }); e.translate(0, 0, -1); put(e, '#efe6d2');
    put(box(5.8, .2, 2.17, -.0, 1.12, 0), '#d2622e'); put(box(5.8, .07, 2.18, -.0, .93, 0), '#7a3b22'); put(merge([box(1.1, .6, 2.18, -1.7, 1.95, 0), box(.9, .6, 2.18, .75, 1.95, 0), box(.7, .4, 2.18, 2.05, 2.62, 0)]), '#24323a', { emissive: '#ffb45a', emissiveIntensity: .22 }); put(box(.5, .52, 2.16, 2.28, 1.62, 0, 0, 0, 0), '#2b3b44');
    put(box(.68, 1.55, .06, -.45, 1.4, 1.08), '#e0d3b8'); put(box(.36, .4, .07, -.45, 1.85, 1.09), '#24323a', { emissive: '#ffb45a', emissiveIntensity: .5 });
    put(merge([-1.7, 2].flatMap(x => [1, -1].map(s => cyl(.42, .42, .26, x, .42, s * .95, 18, Math.PI / 2)))), '#1d1c1c'); put(merge([-1.7, 2].map(x => cyl(.2, .2, .28, x, .42, .96, 12, Math.PI / 2))), '#cfcfca');
    const aw = paint(128, 16, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4ecd9' : '#cf5a2c'; c.fillRect(i * 16, 0, 16, h); } }); const a = put(new T3.PlaneGeometry(3.1, 1.7), '#fff', { map: aw, side: T3.DoubleSide }); a.rotation.x = -Math.PI / 2 + .24; a.position.set(-.6, 2.5, 1.9); put(merge([cyl(.025, .025, 2.3, -2.1, 1.15, 2.7), cyl(.025, .025, 2.3, .9, 1.15, 2.7), box(1.5, .3, .9, -1.2, 3.1, 0), box(.9, .22, .7, .8, 3.08, 0)]), '#d8d2c4');
    for (const [x, c] of [[-1.5, '#2f7f78'], [.2, '#d99a2b']]) put(merge([box(.55, .05, .5, x, .42, 2.5), box(.55, .6, .05, x, .72, 2.24, 0, -.2), box(.04, .42, .04, x - .24, .21, 2.7), box(.04, .42, .04, x + .24, .21, 2.7), box(.04, .42, .04, x - .24, .21, 2.3), box(.04, .42, .04, x + .24, .21, 2.3)]), c);
    const lamp = []; for (let i = 0; i < 11; i++) { const s = new T3.SphereGeometry(.05, 6, 5); const t = i / 10; s.translate(-2.1 + t * 3, 2.28 - Math.sin(t * Math.PI) * .22, 2.72); lamp.push(s); } g.add(new T3.Mesh(merge(lamp), new T3.MeshBasicMaterial({ color: '#ffd98a' })));
    g.position.set(-17.5, ground(-17.5, -30.5) - .06, -30.5); g.rotation.y = .5; g.scale.setScalar(1.06); scene.add(g);
  }

  // ---------- eau : reflet figé + ondes simulées ----------
  const refl = new T3.WebGLCubeRenderTarget(1024, { type: T3.HalfFloatType, generateMipmaps: true, minFilter: T3.LinearMipmapLinearFilter });
  const SN = 320, SZ = 20, sim = [0, 1].map(() => new T3.WebGLRenderTarget(SN, SN, { type: T3.HalfFloatType, minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, depthBuffer: false })); let si = 0;
  const simC = { value: new T3.Vector2(0, -8) }, drops = Array.from({ length: 10 }, () => new T3.Vector4()), dq = [];
  const quadCam = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1), simM = new T3.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { p: { value: null }, sh: { value: new T3.Vector2() }, dr: { value: drops }, dt: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;uniform sampler2D p;uniform vec2 sh;uniform vec4 dr[10];const float e=1./${SN}.;
    void main(){vec2 q=u+sh;vec4 c=texture2D(p,q);float a=texture2D(p,q+vec2(e,0.)).r+texture2D(p,q-vec2(e,0.)).r+texture2D(p,q+vec2(0.,e)).r+texture2D(p,q-vec2(0.,e)).r;float v=c.g+(a*.25-c.r)*.62;v*=.989;float h=(c.r+v)*.9985;float f=c.b*.982;
    for(int i=0;i<10;i++){vec2 d=(u-dr[i].xy);float g=exp(-dot(d,d)/(dr[i].z*dr[i].z));v+=g*dr[i].w;if(dr[i].w>0.)f+=g*dr[i].w*1.5;}
    vec2 b=smoothstep(vec2(0.),vec2(.09),u)*smoothstep(vec2(0.),vec2(.09),1.-u);float k=b.x*b.y;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)k=0.;gl_FragColor=vec4(clamp(h,-3.,3.)*mix(.9,1.,k),clamp(v,-2.,2.)*mix(.9,1.,k),min(f,1.6),1.);}` });
  const simS = new T3.Scene(); simS.add(new T3.Mesh(new T3.PlaneGeometry(2, 2), simM)); simS.children[0].frustumCulled = false;
  const drop = (x, z, r, w) => dq.push([x, z, r, w]);
  function stepSim(cx, cz) {
    const g = SZ / SN, nx = Math.round(cx / g) * g, nz = Math.round(cz / g) * g; simM.uniforms.sh.value.set((nx - simC.value.x) / SZ, (nz - simC.value.y) / SZ); simC.value.set(nx, nz);
    for (let i = 0; i < 10; i++) { const d = dq.shift(); d ? drops[i].set((d[0] - nx) / SZ + .5, (d[1] - nz) / SZ + .5, d[2] / SZ, d[3]) : drops[i].set(0, 0, 1, 0); }
    if (dq.length > 40) dq.length = 40; simM.uniforms.p.value = sim[si].texture; si ^= 1; R.setRenderTarget(sim[si]); R.render(simS, quadCam); R.setRenderTarget(null); wm.uniforms.S.value = sim[si].texture;
  }
  const wm = new T3.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor, uniforms: { t: time, N: { value: waves }, E: { value: refl.texture }, S: { value: null }, sc: simC, L: { value: SUN } },
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;uniform float t;uniform sampler2D N,S;uniform samplerCube E;uniform vec2 sc;uniform vec3 L;
    #include <common>
    void main(){vec3 V=cameraPosition-w;float D=length(V);V/=D;vec2 q=w.xz;
    vec2 a=texture2D(N,q*.052+t*vec2(.011,.007)).rg+texture2D(N,q*.171-t*vec2(.013,-.019)).rg*.8+texture2D(N,q*.61+t*vec2(.03,.041)).rg*.45-1.125;
    float gust=.35+.9*smoothstep(.35,.75,texture2D(N,q*.0085+t*.0035).z);vec2 n=a*.115*gust*mix(1.,.42,smoothstep(5.,70.,D));
    vec2 u=(q-sc)/${SZ}.+.5;float foam=0.;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float e=1./${SN}.;vec4 s=texture2D(S,u);vec2 g=vec2(texture2D(S,u+vec2(e,0.)).r-texture2D(S,u-vec2(e,0.)).r,texture2D(S,u+vec2(0.,e)).r-texture2D(S,u-vec2(0.,e)).r);n-=clamp(g*1.5,-1.1,1.1);foam=s.b;}
    vec3 M=normalize(vec3(n.x,1.,n.y));float c=max(dot(V,M),0.02);float F=.03+.97*pow(1.-c,4.6);F=min(F*1.08,.97);
    vec3 r=reflect(-V,M);r.y=abs(r.y)+.004;vec3 col=textureCube(E,r).rgb;float sp=pow(max(dot(normalize(vec3(r.x,r.y,r.z)),L),0.),420.)*10.;
    float ft=texture2D(N,q*.9+t*.02).z*.6+texture2D(N,q*2.3-t*.03).z*.4;float fo=smoothstep(.7-foam*.42,.82-foam*.36,ft)*clamp(foam*1.2,0.,1.)*.8;
    vec4 o=vec4(col+vec3(1.,.86,.62)*sp/max(F,.1),1.);o.rgb=mix(o.rgb,vec3(.62,.75,.82),smoothstep(60.,260.,D)*.25);gl_FragColor=o;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    float al=clamp(F+sp*.3,0.,1.);gl_FragColor=vec4(mix(gl_FragColor.rgb*al,vec3(.95,.97,.95),fo),mix(al,1.,fo));}` });
  const water = new T3.Mesh(new T3.CircleGeometry(130, 64), wm); water.rotation.x = -Math.PI / 2; water.position.set(0, 0, -40); water.renderOrder = 5; scene.add(water);

  function bake() {
    water.visible = false; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; const p = new T3.Plane(new V3(0, 1, 0), -.005); R.clippingPlanes = [p];
    const cc = new T3.CubeCamera(.1, 1500, refl); cc.position.set(0, -EYE.y, 0); scene.add(cc); cc.update(R, scene); scene.remove(cc); R.clippingPlanes = []; water.visible = true; R.shadowMap.needsUpdate = true;
  }
  // gouttes
  const DN = 420, dp = new Float32Array(DN * 3), ds = new Float32Array(DN), dv = [], dl = new Float32Array(DN); let di = 0; for (let i = 0; i < DN; i++) { dv.push(new V3()); dp[i * 3 + 1] = -99; }
  const dg = new T3.BufferGeometry(); dg.setAttribute('position', new T3.BufferAttribute(dp, 3)); dg.setAttribute('s', new T3.BufferAttribute(ds, 1));
  const dm = new T3.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 600 } }, vertexShader: 'attribute float s;uniform float k;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(s*k/-p.z,0.,90.);}', fragmentShader: 'void main(){vec2 p=gl_PointCoord-.5;float r=length(p);if(r>.5)discard;float h=smoothstep(.2,.0,length(p-vec2(-.12,-.14)));gl_FragColor=vec4(mix(vec3(.74,.87,.92),vec3(1.),h+.35),smoothstep(.5,.28,r)*.82);}' });
  const dpts = new T3.Points(dg, dm); dpts.frustumCulled = false; dpts.renderOrder = 7; scene.add(dpts);
  const spray = (x, y, z, n, up, out, size = .05) => { for (let i = 0; i < n; i++) { const k = di = (di + 1) % DN, a = Math.random() * 6.283, o = Math.random() * out; dp.set([x + Math.cos(a) * .05, y, z + Math.sin(a) * .05], k * 3); dv[k].set(Math.cos(a) * o, up * (.3 + Math.random() * .8), Math.sin(a) * o); ds[k] = size * (.35 + Math.random() * Math.random() * 1.6); dl[k] = 1; } };
  function drip(dt) { for (let i = 0; i < DN; i++) if (dl[i]) { const v = dv[i]; v.y -= 9.8 * dt; dp[i * 3] += v.x * dt; dp[i * 3 + 1] += v.y * dt; dp[i * 3 + 2] += v.z * dt; if (dp[i * 3 + 1] < 0 && v.y < 0) { if (Math.random() < .12) drop(dp[i * 3], dp[i * 3 + 2], .1, .12); dl[i] = 0; ds[i] = 0; dp[i * 3 + 1] = -99; } } dg.attributes.position.needsUpdate = dg.attributes.s.needsUpdate = true; }

  let Wd = 1, Hg = 1, dpr = Math.min(devicePixelRatio || 1, 2);
  function size() { Wd = innerWidth; Hg = innerHeight; R.setPixelRatio(dpr); R.setSize(Wd, Hg, false); cam.aspect = vcam.aspect = Wd / Hg; const f = Wd < Hg ? 66 : 54; W.fov = f; vcam.fov = f; vcam.updateProjectionMatrix(); }
  // qualité automatique
  let acc = 0, cnt = 0; function pace(dt) { acc += dt; if (++cnt < 70) return; const f = acc / cnt; acc = cnt = 0; if (f > 1 / 38 && dpr > .85) { dpr = Math.max(.85, dpr * .85); size(); } }
  function sync() { cam.updateProjectionMatrix(); cam.updateMatrixWorld(); vcam.position.copy(cam.position); vcam.quaternion.copy(cam.quaternion); vcam.updateMatrixWorld(); }
  function draw() { cam.updateProjectionMatrix(); dm.uniforms.k.value = Hg * dpr / (2 * Math.tan(cam.fov * Math.PI / 360)); sync(); fill.position.copy(cam.position); fill.target.position.set(.15, -.2, -1).applyQuaternion(cam.quaternion).add(cam.position); cam.updateMatrixWorld(); R.clear(); R.render(scene, cam); R.clearDepth(); const b = hands.background; hands.background = null; R.render(hands, vcam); }
  return { R, scene, hands, cam, vcam, time, geo, tex, paint, air, lam, merge, box, cyl, bucket, drop, spray, drip, stepSim, bake, size, pace, sync, draw, loads, waves, DY, DZ, fov: 66, get h() { return Hg; }, get w() { return Wd; } };
})();
