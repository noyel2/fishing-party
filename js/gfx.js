'use strict';
// Rendu : textures dessinées par le code, eau, ciel, lumière du jour, reflets.
const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const INK = '#16233f', V3 = THREE.Vector3;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, '0')).join(''); };

const Gfx = (() => {
  const C = h => new THREE.Color(h), gl = h => { const c = C(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };

  /* ----- Bruit qui se répète sans raccord : R et G = nuages, B et A = pente des vagues ----- */
  const noiseT = (() => {
    const N = 256, d = new Uint8Array(N * N * 4), lat = (x, y, p, s) => hash(((x % p + p) % p) * 57.3 + ((y % p + p) % p) * 113.7 + s * 19.1);
    const vn = (x, y, p, s) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, U = u * u * (3 - 2 * u), V = v * v * (3 - 2 * v); return lerp(lerp(lat(a, b, p, s), lat(a + 1, b, p, s), U), lerp(lat(a, b + 1, p, s), lat(a + 1, b + 1, p, s), U), V); };
    const fbm = (x, y, p, s, o) => { let r = 0, a = .5, q = p; for (let i = 0; i < o; i++) { r += a * vn(x * q, y * q, q, s + i); a *= .5; q *= 2; } return r; }, h = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N, y = j / N, k = (j * N + i) * 4; d[k] = clamp((fbm(x, y, 6, 1, 5) - .22) * 1.8, 0, 1) * 255; d[k + 1] = clamp((fbm(x, y, 10, 9, 4) - .2) * 1.8, 0, 1) * 255; h[j * N + i] = 1 - Math.abs(fbm(x, y, 5, 21, 4) * 2.1 - 1); }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = h[j * N + (i + 1) % N] - h[j * N + (i + N - 1) % N], b = h[((j + 1) % N) * N + i] - h[((j + N - 1) % N) * N + i], k = (j * N + i) * 4; d[k + 2] = clamp(.5 + a * 4, 0, 1) * 255; d[k + 3] = clamp(.5 + b * 4, 0, 1) * 255; }
    const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  })();
  const draw = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const speck = (x, w, h, n, a) => { for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a})`; x.fillRect(hash(i) * w, hash(i + 5e3) * h, 1 + hash(i + 9) * 3, 1 + hash(i + 3) * 3); } };
  const lazy = {}, TX = {
    tiles: () => draw(256, 256, (x, w, h) => { x.fillStyle = '#9a9a9a'; x.fillRect(0, 0, w, h); for (let j = 8; j >= 0; j--) for (let i = -1; i < 8; i++) { const X = (i + (j % 2) / 2) * 32 + 16, Y = j * 32, v = 195 + hash(i * 7 + j * 31) * 60 | 0; const g = x.createLinearGradient(0, Y, 0, Y + 38); g.addColorStop(0, `rgb(${v * .62},${v * .62},${v * .62})`); g.addColorStop(.75, `rgb(${v},${v},${v})`); g.addColorStop(1, `rgb(${v * .85},${v * .85},${v * .85})`); x.fillStyle = g; x.beginPath(); x.roundRect(X - 15, Y - 6, 30, 42, [0, 0, 15, 15]); x.fill(); } }),
    wood: () => draw(256, 256, (x, w, h) => { for (let i = 0; i < 4; i++) { const v = 205 + hash(i + 2) * 50 | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, i * 64, w, 64); for (let k = 0; k < 15; k++) { x.strokeStyle = `rgba(40,20,5,${.06 + hash(k + i * 20) * .16})`; x.lineWidth = 1 + hash(k) * 2; const y = i * 64 + hash(k * 3 + i) * 64; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(80, y + hash(k) * 9 - 4, 160, y - hash(k + 5) * 9 + 4, w, y); x.stroke(); } x.fillStyle = 'rgba(30,14,4,.55)'; x.fillRect(0, i * 64, w, 3); } }),
    plaster: () => draw(128, 128, (x, w, h) => { x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, w, h); speck(x, w, h, 500, .05); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(.6, 'rgba(90,60,30,0)'); g.addColorStop(1, 'rgba(90,60,30,.3)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }),
    stone: () => draw(256, 256, (x, w, h) => { x.fillStyle = '#7f7a75'; x.fillRect(0, 0, w, h); for (let j = 0; j < 6; j++) for (let i = -1; i < 5; i++) { const v = 175 + hash(i * 5 + j * 17) * 75 | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.roundRect((i + j % 2 * .5) * 56 + 3, j * 43 + 3, 50, 37, 13); x.fill(); } speck(x, w, h, 700, .06); }),
    leaf: () => draw(128, 128, x => { x.translate(64, 64); for (let i = 0; i < 34; i++) { const a = hash(i) * TAU, r = Math.sqrt(hash(i + 50)) * 42, v = 190 + hash(i + 8) * 65 | 0; x.save(); x.rotate(a); x.translate(r, 0); x.rotate(hash(i + 3) * 2 - 1); x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.moveTo(-10, 0); x.quadraticCurveTo(2, -12, 17, 0); x.quadraticCurveTo(2, 12, -10, 0); x.fill(); x.restore(); } }),
    needle: () => draw(128, 128, x => { x.lineCap = 'round'; for (let i = 0; i < 46; i++) { const k = i / 46, v = 175 + hash(i) * 80 | 0; x.strokeStyle = `rgb(${v},${v},${v})`; x.lineWidth = 5; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(64, 8 + k * 100); x.lineTo(64 + s * (10 + k * 48), 26 + k * 98); x.stroke(); } } }),
    frond: () => draw(256, 128, x => { x.lineCap = 'round'; x.strokeStyle = '#d8d8b0'; x.lineWidth = 7; x.beginPath(); x.moveTo(0, 64); x.lineTo(250, 64); x.stroke(); for (let i = 0; i < 38; i++) { const k = i / 38, l = 58 * Math.sin(Math.PI * (.12 + k * .86)) ** .6, v = 180 + hash(i) * 70 | 0; x.strokeStyle = `rgb(${v},${v},${v})`; x.lineWidth = 6.5; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(k * 236, 64); x.lineTo(k * 236 + 20, 64 + s * l); x.stroke(); } } }),
    plaid: () => { const t = draw(128, 128, (x, w) => { x.fillStyle = '#e8e8e8'; x.fillRect(0, 0, w, w); x.fillStyle = 'rgba(20,18,24,.5)'; for (const k of [0, 64]) { x.fillRect(k, 0, 26, w); x.fillRect(0, k, w, 26); } x.fillStyle = 'rgba(255,240,210,.55)'; for (const k of [42, 106]) { x.fillRect(k, 0, 4, w); x.fillRect(0, k, w, 4); } speck(x, w, w, 500, .06); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); return t; },
    glow: () => draw(64, 64, x => { const q = x.createRadialGradient(32, 32, 1, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.35, 'rgba(255,255,255,.4)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); })
  }, tex = k => lazy[k] ||= TX[k]();

  /* ----- Valeurs partagées par tous les matériaux ----- */
  const U = { t: { value: 0 }, nT: { value: noiseT }, sun: { value: new V3(.4, .7, .5) }, sunC: { value: C('#fff') }, top: { value: C('#38a') }, hor: { value: C('#cef') }, cl: { value: C('#fff') }, cs: { value: C('#abc') }, lit: { value: C('#fff') }, night: { value: 0 }, fogC: { value: C('#cef') }, fogN: { value: 60 }, fogF: { value: 420 }, hT: { value: null }, tT: { value: null }, WS: { value: 380 }, rT: { value: null }, rM: { value: new THREE.Matrix4() }, rk: { value: 0 }, party: { value: 0 }, rip: { value: Array.from({ length: 10 }, () => new THREE.Vector4(0, 0, 99, 0)) } };
  let ri = 0; const ripple = (x, z, s = 1) => { U.rip.value[ri = (ri + 1) % 10].set(x, z, 0, s); }, stepRip = dt => { for (const r of U.rip.value) r.z += dt; };

  /* ----- Ciel ----- */
  const skyM = new THREE.ShaderMaterial({ uniforms: U, side: 1, depthWrite: false, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 vD;uniform sampler2D nT;uniform vec3 sun,sunC,top,hor,cl,cs;uniform float t,night;
      void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.8,y),.62));float s=max(dot(d,sun),0.);
      vec3 g=floor(d*150.);float st=fract(sin(dot(g,vec3(12.98,78.23,37.7)))*43758.5);vec3 f=fract(d*150.)-.5;c+=night*step(.988,st)*smoothstep(.4,.0,length(f))*(.6+.4*sin(t*2.+st*900.));
      c+=sunC*(smoothstep(.9989,.9993,s)*5.+pow(s,90.)*.4+pow(s,7.)*.14);
      vec2 p=d.xz/(y+.16);float n=texture2D(nT,p*.05+t*.0011).r*.64+texture2D(nT,p*.17-t*.0016).g*.36,m=smoothstep(.47,.66,n)*smoothstep(.015,.2,d.y);
      float sh=texture2D(nT,(p-sun.xz*.5)*.05+t*.0011).r*.64+texture2D(nT,(p-sun.xz*.5)*.17-t*.0016).g*.36;c=mix(c,mix(cl,cs,smoothstep(.42,.74,sh*.6+n*.4))+sunC*pow(s,8.)*.35,m*.92);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  const skyG = new THREE.SphereGeometry(900, 32, 20), sky = new THREE.Mesh(skyG, skyM); sky.frustumCulled = false; sky.renderOrder = -10;

  /* ----- Eau : profondeur, reflets, ronds, écume ----- */
  const waterM = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'varying vec3 vP;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 vP;uniform sampler2D hT,tT,nT,rT;uniform mat4 rM;uniform vec3 sun,sunC,top,hor,lit,fogC;uniform vec4 rip[10];uniform float t,rk,WS,fogN,fogF,party,night;
      void main(){vec2 P=vP.xz;vec3 V=cameraPosition-vP;float D=length(V);V/=D;vec4 H=texture2D(hT,P/WS+.5);float sea=H.g,d=max(0.,-H.r+.07*sea*sin(t*1.15+P.x*.13+P.y*.11));
      vec2 n=(texture2D(nT,P*.031+vec2(t*.009,t*.006)).ba*2.-1.)*(.5+sea)+(texture2D(nT,P.yx*.083+vec2(-t*.017,t*.011)).ba*2.-1.)*.8+(texture2D(nT,P*.27+vec2(t*.03,-t*.022)).ba*2.-1.)*.45*smoothstep(60.,8.,D);
      n*=.17+.12*sea;float cr=0.;
      for(int i=0;i<10;i++){vec4 r=rip[i];if(r.z<3.2){vec2 q=P-r.xy;float l=length(q)+1e-3,R=r.z*1.7,w=exp(-pow((l-R)*1.9/(1.+r.z*.5),2.))*r.w*exp(-r.z*1.3);float s=sin((l-R)*8.);n+=q/l*s*w*.5;cr+=max(0.,s)*w;}}
      vec3 N=normalize(vec3(n.x,1.,n.y));vec3 deep=pow(texture2D(tT,P/WS+.5).rgb,vec3(2.2)),shal=mix(deep*1.5,vec3(.25,.47,.36),.5);float nv=max(dot(N,V),0.);
      float ab=1.-exp(-d*.34/max(V.y,.34)),wa=texture2D(nT,P*.02+t*.003).r;vec3 c=mix(shal,deep,1.-exp(-d*.42))*lit*(.82+.36*wa);
      c+=shal*lit*max(0.,n.x*sun.x+n.y*sun.z)*1.2;
      float F=(.025+.975*pow(1.-nv,5.))*.9;vec3 R=reflect(-V,N);vec3 sk=mix(hor,top,pow(clamp(R.y,0.,1.),.6));
      if(rk>.5){vec4 q=rM*vec4(vP.x,0.,vP.z,1.);vec2 u=q.xy/q.w+n*vec2(.11,.2)/(1.+D*.012);sk=texture2D(rT,clamp(u,.002,.998)).rgb;}
      c=mix(c,sk,F);float sp=pow(max(dot(normalize(R),sun),0.),260.);c+=sunC*(sp*3.5+smoothstep(.55,.9,pow(max(dot(normalize(vec3(R.x+n.x*2.,R.y,R.z+n.y*2.)),sun),0.),40.))*.6*smoothstep(90.,10.,D));
      float fo=texture2D(nT,P*.16+vec2(t*.008,-t*.006)).r*.6+texture2D(nT,P*.42-t*.012).g*.4,b=smoothstep(.62,.0,d),wv=.5+.5*sin(d*10.-t*1.5+fo*3.);
      float foam=smoothstep(.5,.62,fo*.55+b*(.3+.24*wv)*(.75+sea*.35))*b+smoothstep(.1,.0,d)*.7;foam+=sea*smoothstep(.66,.84,fo)*smoothstep(1.,4.,d)*.15*smoothstep(130.,20.,D);foam=clamp(foam+cr*.55,0.,1.);
      if(party>.5){vec2 g=fract(P*.35+vec2(t*.2,0.))-.5;vec3 h=.5+.5*cos(6.28*(floor(P.x*.35+t*.2)*.37+floor(P.y*.35)*.21)+t*2.+vec3(0.,2.1,4.2));c=mix(c,h,smoothstep(.4,.05,length(g))*.6*smoothstep(50.,10.,D));}
      c=mix(c,(vec3(.93)+sunC*.07)*lit,foam*.9);float a=max(max(mix(.12,1.,ab),F),foam);a*=smoothstep(0.,.05,d+.012);
      c=mix(c,fogC,smoothstep(fogN,fogF,D));gl_FragColor=vec4(c,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), waterM); water.renderOrder = 1; water.frustumCulled = false;

  /* ----- Reflet : la scène vue depuis sous la surface ----- */
  const rt = new THREE.WebGLRenderTarget(256, 256, { type: THREE.HalfFloatType }), vc = new THREE.PerspectiveCamera(), rp = new V3(), look = new V3(), pl = new THREE.Plane(), cp = new THREE.Vector4(), q4 = new THREE.Vector4(); U.rT.value = rt.texture;
  function reflect(R, sc, cam, hide) {
    rp.setFromMatrixPosition(cam.matrixWorld); const f = new V3(0, 0, -1).transformDirection(cam.matrixWorld), up = new V3(0, 1, 0).transformDirection(cam.matrixWorld); vc.position.set(rp.x, -rp.y, rp.z); vc.up.set(up.x, -up.y, up.z).negate(); look.set(rp.x + f.x, -rp.y - f.y, rp.z + f.z); vc.up.set(up.x, -up.y, up.z); vc.lookAt(look); vc.near = cam.near; vc.far = cam.far; vc.updateMatrixWorld(); vc.projectionMatrix.copy(cam.projectionMatrix);
    U.rM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    pl.setFromNormalAndCoplanarPoint(new V3(0, 1, 0), new V3(0, -.02, 0)).applyMatrix4(vc.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const e = vc.projectionMatrix.elements; q4.set((Math.sign(cp.x) + e[8]) / e[0], (Math.sign(cp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); cp.multiplyScalar(2 / cp.dot(q4)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1; e[14] = cp.w;
    const v = hide.map(o => o.visible); hide.forEach(o => { o.visible = false; }); const tm = R.toneMapping, au = R.shadowMap.autoUpdate; R.toneMapping = THREE.NoToneMapping; R.shadowMap.autoUpdate = false; R.setRenderTarget(rt); R.clear(); R.render(sc, vc); R.setRenderTarget(null); R.toneMapping = tm; R.shadowMap.autoUpdate = au; hide.forEach((o, i) => { o.visible = v[i]; });
  }

  /* ----- Le jour qui passe : 0 = aube, .3 = midi, .6 = soir, .8 = nuit ----- */
  const KEY = [ // t, ciel, horizon, soleil, force, ambiance, sol, force, nuages, ombre des nuages, eau
    [0, '#6c8cb4', '#f0cba4', '#ffb67c', 2.8, '#aebbd6', '#6a5a40', 1.15, '#ffe6d0', '#a59cb0', '#d6c8ba', .22],
    [.1, '#3f8ed0', '#d3e4e4', '#ffdba6', 3.7, '#a9c8e4', '#746c42', 1.25, '#fff9ee', '#b2bcc6', '#f3efe2', 0],
    [.42, '#3a88ce', '#cfe2e6', '#ffdca8', 3.9, '#a8c6e2', '#776e44', 1.25, '#fffaf0', '#b0b8c0', '#f4f0e4', 0],
    [.56, '#5a88b6', '#f0d3a2', '#ffbf74', 3.8, '#a6b4d0', '#766440', 1.15, '#ffedd0', '#b8a69c', '#f0dcc0', 0],
    [.66, '#56689a', '#f0a266', '#ff9148', 3.2, '#8f96bc', '#66503c', 1.1, '#ffc79a', '#8a7488', '#cfa890', .2],
    [.74, '#26304e', '#77707e', '#b4bcdc', 1.1, '#5c6a92', '#30323c', 1.25, '#6c6c80', '#363c54', '#6c7690', .8],
    [.8, '#121a30', '#3b4a62', '#a6bcdc', 1.4, '#4c6188', '#242c38', 1.35, '#4a5870', '#222c40', '#566a86', 1],
    [.94, '#1a2440', '#56627a', '#a6bcdc', 1.2, '#56688c', '#2c323e', 1.3, '#5a667e', '#2c3650', '#647690', .9], [1, '#6c8cb4', '#f0cba4', '#ffb67c', 2.8, '#aebbd6', '#6a5a40', 1.15, '#ffe6d0', '#a59cb0', '#d6c8ba', .22]
  ].map(k => k.map((v, i) => typeof v === 'string' ? C(v) : v));
  const T1 = C('#000'), ABY = { top: C('#23243a'), hor: C('#66607a'), l: C('#8f8ca8') }; let sun, hemi, fog;
  function lights(sc) { hemi = new THREE.HemisphereLight('#fff', '#888', 1); sun = new THREE.DirectionalLight('#fff', 1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 130 }); sun.shadow.bias = -.0008; sun.shadow.normalBias = .06; sun.shadow.radius = 3; fog = sc.fog = new THREE.Fog('#fff', 60, 420); sc.add(hemi, sun, sun.target, sky, water); }
  function time(t, ab, px, pz) {
    let i = 0; while (i < KEY.length - 2 && KEY[i + 1][0] <= t) i++; const a = KEY[i], b = KEY[i + 1], k = sstep(0, 1, (t - a[0]) / (b[0] - a[0])), m = (o, j) => o.copy(a[j]).lerp(b[j], k), n = j => lerp(a[j], b[j], k);
    m(U.top.value, 1).lerp(ABY.top, ab * .85); m(U.hor.value, 2).lerp(ABY.hor, ab * .8); m(U.sunC.value, 3); m(U.cl.value, 7 + 1).lerp(ABY.hor, ab * .6); m(U.cs.value, 9).lerp(ABY.top, ab * .6); m(U.lit.value, 10).lerp(ABY.l, ab * .6); U.night.value = Math.max(n(11), ab * .8); U.fogC.value.copy(U.hor.value).lerp(U.top.value, .12);
    const nt = t > .71 && t < .97, q = nt ? .25 + (t - .71) / .26 * .5 : clamp((t + .04) / .76, 0, 1), an = q * Math.PI, el = nt ? .8 : 0.2 + Math.sin(an) * .62; U.sun.value.set(Math.cos(an) * .9, el, .42 - Math.sin(an) * .1).normalize();
    sun.color.copy(U.sunC.value); sun.intensity = n(4) * (1 - ab * .35); hemi.color.copy(m(T1, 5)).lerp(ABY.l, ab * .6); hemi.groundColor.copy(m(T1, 6)); hemi.intensity = n(7) * 1.75; fog.color.copy(U.fogC.value); fog.near = U.fogN.value = lerp(40, 14, ab); fog.far = U.fogF.value = lerp(560, 200, ab);
    sun.target.position.set(px, 0, pz); sun.position.copy(U.sun.value).multiplyScalar(60).add(sun.target.position);
  }
  const envs = {}; let pm; function envFor(R, t) { const k = t < .06 ? 0 : t < .52 ? 1 : t < .71 ? 2 : 3; if (!envs[k]) { pm ||= new THREE.PMREMGenerator(R); const s = new THREE.Scene(); s.add(new THREE.Mesh(skyG, skyM)); envs[k] = pm.fromScene(s, 0, .1, 2000).texture; } return envs[k]; }

  /* ----- Matériaux ----- */
  const wind = (m, amp, key) => { m.onBeforeCompile = s => { s.uniforms.uTi = U.t; s.vertexShader = 'uniform float uTi;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      vec3 ip=instanceMatrix[3].xyz;
      #else
      vec3 ip=modelMatrix[3].xyz;
      #endif
      float wq=sin(uTi*1.6+ip.x*.25+ip.z*.31)+.5*sin(uTi*3.7+ip.x*1.1+position.x*2.+position.z*2.);transformed.x+=wq*${amp.toFixed(3)}*max(position.y,0.);transformed.z+=wq*${(amp * .5).toFixed(3)}*max(position.y,0.);`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); }; m.customProgramCacheKey = () => 'wind' + key + amp; return m; };
  const leafM = k => wind(new THREE.MeshLambertMaterial({ map: tex(k), alphaTest: .45, side: 2, vertexColors: true, emissive: '#2a3418', emissiveIntensity: .5 }), k === 'frond' ? .02 : .018, k);
  const terrainM = () => { const m = new THREE.MeshLambertMaterial({}); m.onBeforeCompile = s => { Object.assign(s.uniforms, { nT: U.nT, tT: U.tT, WS: U.WS, uTi: U.t, sunC: U.sunC }); s.vertexShader = 'varying vec3 vW;varying vec3 vNo;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vNo=normal;');
    s.fragmentShader = 'varying vec3 vW;varying vec3 vNo;uniform sampler2D nT,tT;uniform float WS,uTi;uniform vec3 sunC;\n' + s.fragmentShader.replace('#include <color_fragment>', `
      vec2 P=vW.xz;float n1=texture2D(nT,P*.017).r,n2=texture2D(nT,P*.11).g,n3=texture2D(nT,P*.53).r,n4=texture2D(nT,mat2(.8,.6,-.6,.8)*P*.9).g,h=vW.y,hn=h+(n2-.5)*.5;
      vec3 g=mix(${gl('#4c6a2e')},${gl('#8a9a46')},clamp(n1*.75+n2*.45,0.,1.));g=mix(g,${gl('#b8a75c')},smoothstep(.62,.85,n3*.5+n1*.5)*.6);g*=.72+.5*n4*.6+.25*n3;
      vec3 sa=mix(${gl('#c4a878')},${gl('#e2cda2')},n3)*(.86+.24*n4);vec3 pa=mix(${gl('#85705a')},${gl('#ad9678')},n1*.6+n3*.4)*(.86+.2*n4);
      vec3 ro=mix(${gl('#7c6c5e')},${gl('#bda78c')},n2)*(.65+.6*n3);
      float il=smoothstep(58.,48.,length(P));vec3 c=mix(sa,g,smoothstep(.62-.46*il,.95-.56*il,hn));float path=texture2D(tT,P/WS+.5).a;c=mix(c,pa,smoothstep(.35,.62,path+(n3-.5)*.5)*step(.3,h));
      float sl=normalize(vNo).y;c=mix(c,ro,smoothstep(.86,.74,sl+(n3-.5)*.12)*step(1.2,h));c=mix(c,vec3(.95,.97,1.),smoothstep(9.5,10.6,hn+n3)*smoothstep(.5,.7,sl));
      float ab=smoothstep(-74.,-84.,P.x);c=mix(c,mix(${gl('#3f3a48')},${gl('#7b7382')},n2)*(.6+.7*n3),ab);
      c*=mix(1.,.68,smoothstep(.3,.02,h));
      if(h<.0){vec3 w=mix(sa*.8,${gl('#5c6646')},smoothstep(.4,.75,n2)*.6);w=mix(w,ro*.7,smoothstep(.75,.9,n1));w=mix(w,vec3(.09,.09,.13),ab);float a=texture2D(nT,P*.12+vec2(uTi*.013,uTi*.009)).b,b=texture2D(nT,P*.12+vec2(-uTi*.011,uTi*.014)+.4).a;float ca=pow(1.-clamp(abs(a-b)*5.,0.,1.),5.);c=w+sunC*ca*.42*exp(h*.32)*(1.-ab);}
      diffuseColor.rgb=c;`); }; return m; };
  const rockM = () => { const m = new THREE.MeshStandardMaterial({ roughness: .95 }); m.onBeforeCompile = s => { s.uniforms.nT = U.nT; s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wq=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wq=instanceMatrix*wq;
      #endif
      vW=(modelMatrix*wq).xyz;`); s.fragmentShader = 'varying vec3 vW;uniform sampler2D nT;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float ra=texture2D(nT,vec2(vW.x+vW.z*.6,vW.y*2.2)*.16).r,rb=texture2D(nT,(vW.xz+vW.y)*.6).g;diffuseColor.rgb*=.55+.6*ra+.35*rb;diffuseColor.rgb=mix(diffuseColor.rgb,${gl('#66743c')},smoothstep(.55,.75,ra)*.5);`); }; return m; };
  /* ----- Finition façon pellicule : lumière qui bave un peu, courbe douce, vignette, grain ----- */
  const mk = n => new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, samples: n, depthBuffer: n > 0 }), sR = mk(4), bA = mk(0), bB = mk(0), pC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), pS = new THREE.Scene(), vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const blurM = new THREE.ShaderMaterial({ uniforms: { a: { value: null }, d: { value: new THREE.Vector2() }, k: { value: 0 } }, depthTest: false, depthWrite: false, vertexShader: vs, fragmentShader: 'varying vec2 u;uniform sampler2D a;uniform vec2 d;uniform float k;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-5;i<=5;i++){float g=exp(-float(i*i)*.09);vec3 q=min(texture2D(a,u+d*float(i)).rgb,vec3(6.));if(k>.5)q*=smoothstep(.75,1.7,max(q.r,max(q.g,q.b)));c+=q*g;w+=g;}gl_FragColor=vec4(c/w,1.);}' });
  const gradeM = new THREE.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null }, t: U.t, n: U.night, bk: { value: 1 } }, depthTest: false, depthWrite: false, vertexShader: vs, fragmentShader: `varying vec2 u;uniform sampler2D a,b;uniform float t,n,bk;
      void main(){vec3 c=texture2D(a,u).rgb+texture2D(b,u).rgb*.42*bk;c*=.98+.25*n;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=clamp(c,0.,1.);
      float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.02);c*=mix(vec3(.95,.995,1.04),vec3(1.035,1.,.94),smoothstep(.08,.65,l));
      vec2 q=u-.5;c*=1.-dot(q,q)*.62;c=pow(c,vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy+fract(t)*61.,vec2(12.9898,78.233)))*43758.5)-.5)*.028;gl_FragColor=vec4(c,1.);}` });
  const pQ = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blurM); pQ.frustumCulled = false; pS.add(pQ);
  const sizePost = (w, h) => { sR.setSize(w, h); bA.setSize(w >> 2, h >> 2); bB.setSize(w >> 2, h >> 2); };
  function post(R, sc, cam, bloom) { const p = (m, t) => { pQ.material = m; R.setRenderTarget(t); R.render(pS, pC); }; R.setRenderTarget(sR); R.render(sc, cam); const au = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; if (bloom) { blurM.uniforms.a.value = sR.texture; blurM.uniforms.k.value = 1; blurM.uniforms.d.value.set(1.6 / bA.width, 0); p(blurM, bA); blurM.uniforms.a.value = bA.texture; blurM.uniforms.k.value = 0; blurM.uniforms.d.value.set(0, 1.6 / bA.height); p(blurM, bB); } gradeM.uniforms.a.value = sR.texture; gradeM.uniforms.b.value = bB.texture; gradeM.uniforms.bk.value = bloom ? 1 : 0; p(gradeM, null); R.shadowMap.autoUpdate = au; }
  /* ----- Le hublot : ce qui se passe sous le bouchon ----- */
  const oR = new THREE.WebGLRenderTarget(320, 320, { samples: 4, type: THREE.HalfFloatType }), oF = new THREE.Fog('#246', .6, 9), oC = C('#000'), oM = new THREE.ShaderMaterial({ uniforms: { a: { value: oR.texture }, t: U.t, p: { value: new THREE.Vector4() }, w: { value: oC } }, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;uniform vec4 p;void main(){u=position.xy;gl_Position=vec4(p.xy+position.xy*p.zw,0.,1.);}',
    fragmentShader: `varying vec2 u;uniform sampler2D a;uniform float t;uniform vec3 w;void main(){float d=length(u);if(d>1.)discard;float e=fwidth(d)*1.5,g=atan(u.y,u.x);vec2 q=u/.86*.5+.5;q+=vec2(sin(q.y*11.+t*1.7),cos(q.x*9.+t*1.3))*.004;vec3 c=texture2D(a,q).rgb;
      float ry=pow(max(0.,sin(u.x*7.+u.y*2.6+t*.35)*sin(u.x*4.3-t*.22+1.)),2.)*smoothstep(-.5,1.,u.y);c+=w*ry*.7+vec3(.5,.6,.5)*ry*.12;c*=1.12-dot(u,u)*.55;c=pow(clamp(c,0.,1.),vec3(1./2.2));
      vec3 b=mix(vec3(.40,.27,.13),vec3(.93,.74,.42),.5+.5*sin(g-.8+d*2.));float bo=smoothstep(.062,.045,length(vec2((fract(g/6.28318*8.+.5)-.5)*.73,d-.93)));b=mix(b,vec3(.33,.22,.11),bo*.75);b*=.75+.35*smoothstep(.86,.9,d)*smoothstep(1.,.96,d);
      c=mix(c,b,smoothstep(.86-e,.86+e,d));gl_FragColor=vec4(c,1.-smoothstep(1.-e*2.,1.,d));}` });
  function port(R, sc, c2, hide, col, x, y, r, W, H, fresh) { oC.set(col).multiplyScalar(1.25).lerp(U.top.value, .12).multiplyScalar(1.15 - U.night.value * .55); const au = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; if (fresh) { const v = hide.map(o => o.visible), f0 = sc.fog, bg = sc.background; hide.forEach(o => { o.visible = false; }); oF.color.copy(oC); sc.fog = oF; sc.background = oC; R.setRenderTarget(oR); R.render(sc, c2); sc.fog = f0; sc.background = bg; hide.forEach((o, i) => { o.visible = v[i]; }); }
    oM.uniforms.p.value.set(x / W * 2 - 1, 1 - y / H * 2, r / W * 2, r / H * 2); pQ.material = oM; const ac = R.autoClear; R.autoClear = false; R.setRenderTarget(null); R.render(pS, pC); R.autoClear = ac; R.shadowMap.autoUpdate = au; }
  return { port, rockM, post, sizePost, C, gl, tex, U, sky, water, ripple, stepRip, reflect, rt, lights, time, envFor, wind, leafM, terrainM, noiseT, get sunL() { return sun; } };
})();
