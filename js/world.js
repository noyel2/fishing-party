// Le lac : ciel, montagnes, terrain, forêt, ponton, camping-car et eau
const T3 = THREE, V3 = T3.Vector3, C = s => new T3.Color(s);
// tout ce qu'une ambiance peut changer, partagé par toutes les matières (voir look.js)
const LK = (() => { const c = () => ({ value: C('#fff') }), v = x => ({ value: x }); return { lkA: c(), lkB: c(), lkF: v(1), lkW: c(), lkI: v(1), lkG0: c(), lkG1: c(), lkG: v(0), lkSn: v(0), lkFo: c(), lkLi: c(), lkRt: c(), lkDot: v(.5), lkSat: v(1), lkPx: v(3), kTop: c(), kHor: c(), kWarm: c(), kWa: v(.55), kLit: c(), kSh: c(), kCl: v(1), kSc: c(), kSz: v(1), kSd: v(new V3(-.55, .62, .5).normalize()), kSt: v(0) }; })();
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const rnd = (a = 1, b = 0) => a + Math.random() * (b - a);
let seed = 7; const sr = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const EYE = new V3(0, 2.55, 0), SUN = new V3(-.55, .62, .5).normalize();

const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}
const fbm = (x, y, n = 4) => { let a = .5, s = 0; while (n--) { s += a * noise(x, y); x = x * 2.03 + 7; y = y * 2.03 + 3; a *= .5; } return s; };

// distance à la rive : positive dans l'eau
function lake(x, z) {
  let d = (1 - Math.hypot(x / 62, (z + 50) / 56)) * 52 + (fbm(x * .06 + 9, z * .06) - .47) * 9;
  d = Math.min(d, Math.hypot((x + 34) / 1.5, z + 33) - 8.5 + (noise(x * .2, z * .2) - .5) * 3);
  return d;
}
function ground(x, z) {
  const d = lake(x, z);
  if (d > 0) return -Math.min(3.6, .1 + d * .3) + (noise(x * .5, z * .5) - .5) * .12 * Math.min(1, d);
  const e = -d; return Math.min(e * .28, .75 + e * .03) + fbm(x * .12, z * .12, 3) * Math.min(1.2, e * .12) + Math.max(0, e - 14) * .42 * (.55 + fbm(x * .02, z * .02, 3));
}

const rocks = [];
const W = (() => {
  const canvas = document.getElementById('c');
  // ombre portée : quatre lectures au lieu de vingt-cinq, le bord net va bien au dessin
  { const c = T3.ShaderChunk, k = 'shadowmap_pars_fragment', i = c[k].indexOf('SHADOWMAP_TYPE_PCF_SOFT'), a = c[k].indexOf('shadow = (', i), b = c[k].indexOf('( 1.0 / 9.0 );', a); c[k] = c[k].slice(0, a) + 'shadow = mix( mix( texture2DCompare( shadowMap, uv, shadowCoord.z ), texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ), f.x ), mix( texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ), texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ), f.x ), f.y );' + c[k].slice(b + 14); }
  const R = new T3.WebGLRenderer({ canvas, antialias: !LEGER, powerPreference: 'high-performance' }); R.debug.checkShaderErrors = !!window.TEST;
  R.toneMapping = T3.NoToneMapping; R.autoClear = false; R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; 
  const scene = new T3.Scene(), hands = new T3.Scene(), cam = new T3.PerspectiveCamera(66, 1, .08, 1600), vcam = new T3.PerspectiveCamera(66, 1, .05, 30);
  cam.position.copy(EYE); vcam.position.copy(EYE);
  const time = { value: 0 }, px = { value: new T3.Vector2(400, 800) }, loads = [], PADS = {};
  const paint = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = T3.RepeatWrapping; return t; };
  // vagues : normales répétables
  const waves = (() => {
    const n = 256, d = new Uint8Array(n * n * 4), w = []; for (let i = 0; i < 46; i++) { const a = sr() * 6.283, f = 2 + sr() * sr() * 26, x = Math.round(Math.cos(a) * f), y = Math.round(Math.sin(a) * f); if (x || y) w.push([x, y, sr() * 6.283, 1 / Math.pow(Math.hypot(x, y), 1.05)]); }
    let m = 0; const X = new Float32Array(n * n), Y = new Float32Array(n * n), H = new Float32Array(n * n);
    for (const q of w) { const dc = Math.cos(q[0] / n * 6.283185), ds = Math.sin(q[0] / n * 6.283185); for (let j = 0, k = 0; j < n; j++) { const s0 = q[1] * j / n * 6.283185 + q[2]; let c = Math.cos(s0) * q[3], s = Math.sin(s0) * q[3]; for (let i = 0; i < n; i++, k++) { X[k] += c * q[0]; Y[k] += c * q[1]; H[k] += s; const t = c * dc - s * ds; s = s * dc + c * ds; c = t; } } } for (let i = 0; i < n * n; i++) m = Math.max(m, Math.abs(X[i]), Math.abs(Y[i]));
    for (let i = 0; i < n * n; i++) { d[i * 4] = 127 + X[i] / m * 127; d[i * 4 + 1] = 127 + Y[i] / m * 127; d[i * 4 + 2] = clamp(127 + H[i] * 60, 0, 255); d[i * 4 + 3] = 255; }
    const t = new T3.DataTexture(d, n, n); t.wrapS = t.wrapT = T3.RepeatWrapping; t.magFilter = T3.LinearFilter; t.minFilter = T3.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
  })();


  // ---------- matière dessin animé : ombre en deux tons, brume pastel, teinte sous l'eau ----------
  const ramp = new T3.DataTexture(new Uint8Array([0, 0, 0, 0, 120, 255, 255, 255]), 8, 1, T3.RedFormat); ramp.minFilter = ramp.magFilter = T3.NearestFilter; ramp.needsUpdate = true;
  function air(m, o = {}) {
    m.onBeforeCompile = s => {
      s.uniforms.uT = time; s.uniforms.uInk = { value: o.ink || 0 }; s.uniforms.uFog = { value: o.fog ?? .0019 }; s.uniforms.uW = { value: waves }; s.uniforms.uPx = px; Object.assign(s.uniforms, o.u || {}, LK, o.u && o.u.uP ? { lkG: { value: 0 }, lkSn: { value: 0 } } : {});
      s.vertexShader = 'varying vec3 vWP;varying float vUp;uniform float uT,lkI,uInk;uniform vec2 uPx;' + (o.vh || '') + '\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvUp=normal.y;\n' + (o.v || ''))
        .replace('#include <project_vertex>', `vec4 wP=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        wP=instanceMatrix*wP;
        #endif
        vWP=(modelMatrix*wP).xyz;
        #include <project_vertex>
        ${o.ink ? `vec3 iN=normal;
        #ifdef USE_SKINNING
        iN=objectNormal;
        #endif
        #ifdef USE_INSTANCING
        iN=mat3(instanceMatrix)*iN;
        #endif
        iN=normalize(normalMatrix*iN); gl_Position.xy+=iN.xy*uPx*gl_Position.w*lkI*uInk*clamp(9./gl_Position.w,.16,1.);` : ''}`);
      s.fragmentShader = 'varying vec3 vWP;varying float vUp;uniform float uT,uFog,lkF,lkG,lkSn,lkDot,lkSat,lkPx;uniform vec3 lkA,lkB,lkW,lkG0,lkG1;uniform sampler2D uW;' + (o.fh || '') + '\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + (o.f || ''))
        .replace('#include <color_fragment>', `#include <color_fragment>
{vec3 q=diffuseColor.rgb;float gr=smoothstep(.02,.07,q.g-max(q.r,q.b)*.98)*step(.12,vWP.y)*step(5.,distance(vWP,cameraPosition));diffuseColor.rgb=mix(q,mix(lkG0,lkG1,smoothstep(.03,.42,dot(q,vec3(.3,.6,.1)))),gr*lkG);float sn=step(.34+.3*(texture2D(uW,vWP.xz*.09).z-.5),vUp)*step(.1,vWP.y)*max(step(6.,distance(vWP,cameraPosition)),step(vWP.y,1.4));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.),sn*lkSn);}`)
        .replace('#include <colorspace_fragment>', `#include <colorspace_fragment>
        ${o.ink ? '' : `{ vec3 q=gl_FragColor.rgb; float l=dot(q,vec3(.3,.59,.11)),D=distance(vWP,cameraPosition); q=max(vec3(0.),mix(vec3(l),q,lkSat)); vec2 p=mat2(.707,-.707,.707,.707)*gl_FragCoord.xy/(lkPx*4.4); float k=clamp((lkDot-l)*1.3,0.,.5)*(1.-smoothstep(7.,22.,D)); q=mix(q,q*vec3(.56,.47,.66),smoothstep(k+.07,k-.07,length(fract(p)-.5))*step(.04,k)); gl_FragColor.rgb=q; }`}`)
        .replace('#include <tonemapping_fragment>', `${o.e || ''}
        { float lu=dot(gl_FragColor.rgb,vec3(.3,.6,.1)); gl_FragColor.rgb=max(vec3(0.),mix(vec3(lu),gl_FragColor.rgb,1.13))*1.04; vec3 vd=vWP-cameraPosition; float D=length(vd); vd/=D;
        if(vWP.y<0.&&cameraPosition.y>0.){ float a=texture2D(uW,vWP.xz*.1+uT*.012).z,b=texture2D(uW,vWP.xz*.083-uT*.014+.4).z; float ca=smoothstep(.045,.025,abs(a+b-1.)); float pth=-vWP.y/max(-vd.y,.16)-vWP.y;
          gl_FragColor.rgb+=ca*.13*exp(vWP.y*.8); vec3 ab=exp(-pth*vec3(.52,.2,.16)); gl_FragColor.rgb=gl_FragColor.rgb*ab+lkW*(1.-ab); }
        float fg=1.-exp(-max(0.,D-14.)*lkF*uFog); gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(lkA,lkB,smoothstep(-.02,.2,-vd.y+.12)),fg); }
        #include <tonemapping_fragment>`);
    };
    m.customProgramCacheKey = () => (o.v || '') + (o.f || '') + (o.e || '') + (o.ink ? 'encre' : ''); return m;
  }
  const lam = (o, a) => air(new T3.MeshToonMaterial({ gradientMap: ramp, ...o }), a);
  // contour à l'encre : la même forme, retournée et gonflée
  const INK = '#16213f', inkC = C(INK); const inkM = {}; const inkMat = (w = 2.4, v = '', o = {}) => { const k = w + v; if (!o.u && inkM[k]) return inkM[k]; const m = air(new T3.MeshBasicMaterial({ side: T3.BackSide }), { ink: w, v, ...o }); m.color = inkC; if (!o.u) inkM[k] = m; return m; };
  const softs = new WeakMap(); function soft(g) { let G = softs.get(g); if (!G) softs.set(g, G = soft_(g)); return G; }
  function soft_(g) { const p = g.attributes.position, n = g.attributes.normal, map = {}, N = new Float32Array(p.count * 3), key = i => Math.round(p.getX(i) * 2e3) + ',' + Math.round(p.getY(i) * 2e3) + ',' + Math.round(p.getZ(i) * 2e3); for (let i = 0; i < p.count; i++) { const k = map[key(i)] ||= new V3(); k.x += n.getX(i); k.y += n.getY(i); k.z += n.getZ(i); } for (let i = 0; i < p.count; i++) { const k = map[key(i)], l = k.length() || 1; N[i * 3] = k.x / l; N[i * 3 + 1] = k.y / l; N[i * 3 + 2] = k.z / l; } const G = new T3.BufferGeometry(); G.setAttribute('position', p); G.setAttribute('normal', new T3.BufferAttribute(N, 3)); if (g.index) G.setIndex(g.index); return G; }
  const ink = (o, w, v, u) => { const g = o.isSkinnedMesh || o.userData.live ? o.geometry : soft(o.geometry); let k; if (o.isSkinnedMesh) { k = new T3.SkinnedMesh(g, inkMat(w, v, u)); k.bind(o.skeleton, o.bindMatrix); } else k = new T3.Mesh(g, inkMat(w, v, u)); k.frustumCulled = o.frustumCulled; o.add(k); return o; };
  const add = (g, m, sh = 3, w = 0) => { const o = new T3.Mesh(g, m); o.castShadow = !!(sh & 1); o.receiveShadow = !!(sh & 2); if (w) ink(o, w); scene.add(o); return o; };

  // ---------- lumière ----------
  const sun = new T3.DirectionalLight('#fff0c9', 2.15); sun.position.copy(SUN).multiplyScalar(90).add(new V3(-6, 0, -18)); sun.target.position.set(-6, 0, -18);
  sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -42, right: 42, top: 38, bottom: -38, near: 10, far: 190 }); sun.shadow.mapSize.setScalar(LEGER ? 1024 : 2048); sun.shadow.bias = -.0015; sun.shadow.normalBias = .07;
  scene.add(sun, sun.target, new T3.HemisphereLight('#cfe6ff', '#8f93d2', 1.8));
  const s2 = new T3.DirectionalLight('#fff0c9', 1.9); hands.add(s2, s2.target, new T3.HemisphereLight('#d9ecff', '#9a8fd0', 1.8));

  // ---------- ciel : dégradé et gros nuages ronds ----------
  const sky = new T3.Mesh(new T3.SphereGeometry(900, 40, 24), new T3.ShaderMaterial({ side: T3.BackSide, depthWrite: false, uniforms: { t: time, ...LK }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform float t,kWa,kCl,kSz,kSt;uniform vec3 kTop,kHor,kWarm,kLit,kSh,kSc,kSd;float h(float n){return fract(sin(n*127.1)*43758.5453);}
    vec2 cloud(vec2 p,float w,float s,float yb,float sp){p.x+=t*sp;float id=floor(p.x/w);vec2 r=vec2(0.);for(int k=-1;k<=1;k++){float i=id+float(k),z=i*7.3+s;if(h(z)<.3)continue;vec2 c=vec2((i+.5+(h(z+1.)-.5)*.5)*w,yb+(h(z+2.)-.4)*w*.42);float sc=w*(.1+.11*h(z+3.));if(abs(p.x-c.x)>sc*2.42||p.y<c.y-sc*.16||p.y>c.y+sc*1.3)continue;for(int j=0;j<6;j++){float q=float(j),x=(q-2.5)*.62;vec2 o=c+vec2(x,(1.-x*x*.32)*.42*h(z+q*3.1+5.))*sc;float R=sc*(.52+.34*h(z+q+9.)-abs(x)*.12);vec2 e=p-o;float f=length(e);if(f<R&&p.y>c.y-sc*.16){r.x=1.;r.y=max(r.y,step(length(e-vec2(-.13,.2)*R),R*.9)*.55+step(length(e-vec2(-.24,.36)*R),R*.74)*.45);}}}return r;}
    void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(kHor,kTop,smoothstep(0.,.75,y));c=mix(c,kWarm,smoothstep(.2,-.02,y)*kWa);
 if(kSt>0.){vec2 g=vec2(atan(v.x,-v.z),y)*34.;vec2 i=floor(g),f=fract(g)-.5;float r=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5);vec2 o=vec2(fract(r*17.),fract(r*31.))-.5;float d=length(f-o*.7);c+=vec3(1.,.96,.85)*step(.72,r)*step(d,.045+.06*fract(r*53.))*kSt;}
 float s=dot(v,kSd);float w=(1.-s)/kSz;c=mix(c,kSc,smoothstep(.022,.02,w)*.35);c=mix(c,kSc,smoothstep(.0105,.0095,w));
    vec2 p=vec2(atan(v.x,-v.z),asin(clamp(y,-1.,1.)));vec2 a=cloud(p,.42,31.,.2,.0008);c=mix(c,mix(kSh,kLit,a.y*.8),a.x*.8*kCl);a=cloud(p,.95,4.,.46,.0016);c=mix(c,mix(kSh,kLit,a.y),a.x*kCl);gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` })); sky.renderOrder = 10; sky.frustumCulled = false; scene.add(sky);

  // ---------- terrain peint ----------
  const disc = (NR, NA, rs, f) => { const P = [], I = []; for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { const a = j / NA * 6.28318, [x, y, z] = f(a, rs(i / NR), i / NR); P.push(x, y, z); if (i < NR && j < NA) { const k = i * (NA + 1) + j; I.push(k, k + NA + 1, k + 1, k + 1, k + NA + 1, k + NA + 2); } } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  add(disc(92, 150, t => 1.2 * Math.pow(140, t), (a, r) => { const x = Math.sin(a) * r, z = Math.cos(a) * r; return [x, ground(x, z), z]; }), lam({ color: '#fff' }, { f: `{ vec2 q=vWP.xz; float n=texture2D(uW,q*.013).z,m=texture2D(uW,q*.05+.3).z,k=texture2D(uW,q*.19).z;
    vec3 g=mix(vec3(.27,.62,.09),vec3(.42,.74,.13),smoothstep(.48,.5,n+(m-.5)*.4)); g=mix(g,vec3(.19,.5,.09),smoothstep(.69,.7,m)*(1.-smoothstep(12.,30.,distance(vWP,cameraPosition)))); vec3 s=mix(vec3(.93,.72,.38),vec3(.84,.58,.27),smoothstep(.6,.61,k)); float e=vWP.y+(m-.5)*.3; vec3 c=mix(s,g,smoothstep(.27,.29,e)); c=mix(c,vec3(.16,.42,.09),smoothstep(.27,.29,e)*smoothstep(.36,.34,e)); if(vWP.y<.05)c*=.8; if(vWP.y<0.)c=mix(vec3(.78,.62,.34),vec3(.36,.56,.24),smoothstep(.6,.62,m)); diffuseColor.rgb=c; }` }), 2);
  // montagnes : découpes pastel
  for (const [r0, h, c1, c2, sn, sd] of [[330, 120, '#7f8fd6', '#6a78c4', .42, 3], [215, 52, '#4f9f8e', '#3f8a80', 9, 11]]) add(disc(12, 200, t => t, (a, r, t) => { const n = fbm(Math.sin(a) * 3.4 + sd, Math.cos(a) * 3.4 + 7, 3), pk = Math.pow(Math.abs(Math.sin(a * (sn < 1 ? 7 : 11) + n * 9)), .8), H = h * (.3 + n * .75 + pk * .42), q = Math.pow(t, 1.15); return [Math.sin(a) * (r0 + t * 120), q * H + (noise(a * 40, t * 6) - .5) * H * .09 * t, Math.cos(a) * (r0 + t * 120) - 40]; }), lam({ color: '#fff' }, { fog: .0011, u: { cA: { value: C(c1) }, cB: { value: C(c2) } }, fh: 'uniform vec3 cA,cB;', f: `{ float n=texture2D(uW,vWP.xz*.006).z; vec3 c=mix(cB,cA,step(.5,n)); c=mix(c,vec3(.97,.98,1.),step(${(h * sn * 1.85).toFixed(1)},vWP.y+(texture2D(uW,vWP.xz*.0035).z-.5)*34.)); diffuseColor.rgb=c; }` }), 0);

  function merge(l) { let n = 0, m = 0; l = l.map(g => g.index ? g : (g.setIndex([...Array(g.attributes.position.count).keys()]), g)); l.forEach(g => { n += g.attributes.position.count; m += g.index.count; }); const G = new T3.BufferGeometry(), I = new Uint32Array(m); for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(n * s); let o = 0; l.forEach(g => { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; }); G.setAttribute(k, new T3.BufferAttribute(a, s)); } let o = 0, b = 0; l.forEach(g => { for (let i = 0; i < g.index.count; i++) I[o++] = g.index.array[i] + b; b += g.attributes.position.count; }); G.setIndex(new T3.BufferAttribute(I, 1)); return G; }


  // ---------- forêt en choux ----------
  const M4 = new T3.Matrix4(), Q = new T3.Quaternion(), Eu = new T3.Euler();
  const seen = (x, z) => Math.abs(Math.atan2(x, -z)) < 1.95; // hors de ce secteur, jamais visible depuis le ponton
  const inst = (g, m, list, sh = 3, w = 0, v, part) => { const mk = (g, m) => { const o = new T3.InstancedMesh(g, m, list.length); list.forEach((a, i) => { M4.compose(new V3(a[0], a[1], a[2]), Q.setFromEuler(Eu.set(a[5] || 0, a[4] || 0, a[6] || 0)), a[3].isVector3 ? a[3] : new V3(a[3], a[3], a[3])); o.setMatrixAt(i, M4); if (a[7] && m.type !== 'MeshBasicMaterial') o.setColorAt(i, a[7]); }); o.frustumCulled = false; scene.add(o); return o; }; if (!part && list.length > 120) { const parts = {}; for (const a of list) (parts[Math.floor(Math.atan2(a[0], -a[2]) / .4)] ||= []).push(a); for (const k in parts) { const q = inst(g, m, parts[k], sh, w, v, 1); for (const o of [q, q.userData.ink]) if (o) { o.computeBoundingSphere(); o.boundingSphere.radius += 1.5; o.frustumCulled = true; } } return null; } const o = mk(g, m); o.castShadow = !!(sh & 1); o.receiveShadow = !!(sh & 2); if (w) o.userData.ink = mk(soft(g), inkMat(w, v)); return o; };
  const vcol = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = f(p.getX(i), p.getY(i), p.getZ(i)); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new T3.BufferAttribute(c, 3)); return g; };
  function mergeC(l) { const g = merge(l), n = g.attributes.position.count, c = new Float32Array(n * 3); let o = 0; l.forEach(q => { c.set(q.attributes.color.array, o); o += q.attributes.color.array.length; }); g.setAttribute('color', new T3.BufferAttribute(c, 3)); return g; }
  const TR = C('#a5602f'), white = C('#fff');
  function pine(n, fat, S = 14) { // jupes festonnées empilées
    const l = [], t = new T3.CylinderGeometry(.035, .055, .3, 7); t.translate(0, .12, 0); l.push(vcol(t, () => TR));
    for (let i = 0; i < n; i++) { const q = i / (n - 1), r = fat * (1 - q * .62), y = .17 + q * .56, h = .3 * (1 - q * .1), P = [], I = [], U = []; P.push(0, y + h, 0); U.push(0, 0); for (const [k, yy] of [[.36, .52], [1, 0], [.78, -.012], [.3, .03]]) for (let j = 0; j < S; j++) { const a = (j + i * .5) / S * 6.28318, w = k * r * (j % 2 ? .8 : 1.06); P.push(Math.cos(a) * w, y + yy * h - (k > .7 && j % 2 == 0 ? .022 : 0), Math.sin(a) * w); U.push(0, 0); } for (let j = 0; j < S; j++) { const j2 = (j + 1) % S; I.push(0, 1 + j2, 1 + j); for (let k = 0; k < 3; k++) { const a = 1 + k * S + j, b = 1 + k * S + j2, c = a + S, d = b + S; I.push(a, b, c, b, d, c); } } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(U, 2)); g.setIndex(I); g.rotateX((sr() - .5) * .08); g.computeVertexNormals(); vcol(g, (x, yy, z) => Math.hypot(x, z) > r * .74 ? white : C('#d6e6d8')); l.push(g); }
    return mergeC(l);
  }
  function puff(det = 2, nb = 7) { const l = [], t = new T3.CylinderGeometry(.04, .065, .5, 7); t.translate(0, .22, 0); l.push(vcol(t, () => TR)); for (const [x, y, z, r] of [[0, .7, 0, .27], [-.2, .56, .05, .2], [.21, .58, -.02, .21], [.05, .53, .2, .19], [-.05, .55, -.2, .19], [.12, .82, .06, .17], [-.13, .82, -.02, .16]].slice(0, nb)) { const g = new T3.IcosahedronGeometry(r, det); g.scale(1, .88, 1); g.translate(x, y, z); l.push(vcol(g, () => white)); } return mergeC(l); }
  {
    const sway = '{vec3 ip=instanceMatrix[3].xyz;float k=max(position.y,0.);transformed.x+=sin(uT*1.3+ip.x*.7+ip.z*.4)*.022*k*k;transformed.y*=1.+sin(uT*2.6+ip.x)*.006;}', far = [[], [], []], nr = [[], [], []], hue = c => c < 2 ? new T3.Color().setHSL(.31 + sr() * .1, .58 + sr() * .14, .27 + sr() * .11) : sr() < .32 ? C(['#ff9a2e', '#ffc23a', '#f2673a'][sr() * 3 | 0]) : new T3.Color().setHSL(.24 + sr() * .06, .62, .4 + sr() * .08);
    let n = 0; for (let k = 0; k < 6000 && n < 560; k++) { const a = sr() * 6.283, r = 14 + Math.pow(sr(), .7) * 150, x = Math.sin(a) * r, z = Math.cos(a) * r - 26, d = -lake(x, z); if (d < 5 || d > 80 || Math.hypot(x, z) < 20 || !seen(x, z) || Math.hypot(x + 27, z + 31) < 13) continue; const c = sr() < .74 ? sr() * 2 | 0 : 2, s = c < 2 ? 8 + sr() * 7 : 6 + sr() * 3; far[c].push([x, ground(x, z) - .2, z, new V3(s * (.85 + sr() * .3), s, s * (.85 + sr() * .3)), sr() * 6, 0, 0, hue(c)]); n++; }
    for (const [x0, z, s, c] of [[-22, -36.5, 11, 0], [-13.4, -36.8, 9, 1], [-26.5, -31.5, 12, 1], [-11, -33.6, 6.5, 0], [-24.8, -40, 13, 0], [-17.5, -40, 11.5, 1], [-30, -35.5, 12, 0], [-12.4, -30.2, 5.4, 2], [-23.2, -28.6, 4.6, 2], [-19.5, -37, 7, 2], [34.5, -.5, 12, 0], [41, -4, 13, 1], [35.5, 1.5, 7.5, 2], [47, -7, 13, 0], [53, -10.5, 8, 2], [-34.5, 0, 12, 0], [-41, -3, 13, 1], [-45.5, -6, 8, 2]]) { const x = z < -20 ? x0 - 10 : x0; nr[c].push([x, ground(x, z) - .15, z, s, sr() * 6, 0, 0, hue(c)]); }
    const lo = [pine(4, .3, 7), pine(4, .25, 7), puff(1, 4)]; [pine(4, .3), pine(5, .25), puff()].forEach((g, i) => { const m = lam({ color: '#fff', vertexColors: true }, { v: sway }); inst(g, m, nr[i], 3, 2.6, sway); inst(lo[i], m, far[i], 0); });
    // rochers ronds à casquette de mousse
    const rg = [0, 1, 2].map(() => { const g = new T3.IcosahedronGeometry(1, 2), p = g.attributes.position, o = sr() * 50; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .8 + noise(x * 1.5 + o, y * 1.5 + z * 1.5 + o) * .42; p.setXYZ(i, x * k, Math.max(-.6, y * k), z * k); } const q = soft(g); q.setAttribute('uv', g.attributes.uv); return q; });
    const rk = [[], [], []]; rocks.push([5.7, -.9, 1.1], [-5.8, -.7, 1.2], [7.4, -.6, 1.35], [-21.2, -26.2, 1.4]); for (let k = 0; k < 900 && rocks.length < 44; k++) { const a = sr() * 6.283, r = 6 + sr() * 48, x = Math.sin(a) * r, z = Math.cos(a) * r - 8, d = lake(x, z); if (!seen(x, z) || d > 1.2 || d < -2 || Math.abs(x) < 3 && z > -7) continue; rocks.push([x, z, .22 + sr() * sr() * 1.1]); } rocks.forEach(([x, z, s], i) => rk[i % 3].push([x, Math.max(ground(x, z), -.45) + s * .22, z, new V3(s * (1 + sr() * .4), s * (.75 + sr() * .3), s), sr() * 6]));
    rk.forEach((l, i) => inst(rg[i], lam({ color: '#fff' }, { f: 'diffuseColor.rgb=mix(mix(vec3(.4,.44,.62),vec3(.52,.56,.74),step(.52,texture2D(uW,vWP.xz*.2+vWP.y*.3).z)),vec3(.4,.7,.14),step(.62,vUp+(texture2D(uW,vWP.xz*.31).z-.5)*.35));if(vWP.y<.07)diffuseColor.rgb*=.62;' }), l, 3, 2.6));
    // herbe : trois brins dessinés
    const tuft = (n, w, h) => { const P = [], I = [], N = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283, x = Math.cos(a) * .16, z = Math.sin(a) * .16, k = h * (.7 + (i * 37 % 10) * .05), dx = -Math.sin(a) * w, dz = Math.cos(a) * w, b = P.length / 3; P.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x * 2.2 - dx * .7, k * .6, z * 2.2 - dz * .7, x * 2.2 + dx * .7, k * .6, z * 2.2 + dz * .7, x * 4, k, z * 4); I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4); for (let j = 0; j < 5; j++) N.push(0, 1, 0); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; };
    const gr = [], rd = [], fl = [[], [], []]; for (let k = 0; k < 40000 && gr.length < 1500; k++) { let x, z; if (sr() < .6) { x = -28 + (sr() - .5) * 30; z = -33 + (sr() - .5) * 18; } else { x = (sr() - .5) * 46; z = 4 - sr() * 22; } const d = lake(x, z); if (!seen(x, z) || d > -.9 || d < -13 || Math.abs(x) < 1.4 && z > -3 || Math.hypot(x + 27.5, z + 30.5) < 3) continue; const s = .34 + sr() * .34; gr.push([x, ground(x, z) - .03, z, s, sr() * 6, 0, 0, new T3.Color().setHSL(.25 + sr() * .05, .72, .36 + sr() * .12)]); if (sr() < .07 && Math.hypot(x, z) < 38) fl[sr() * 3 | 0].push([x + .3, ground(x + .3, z) + .2, z, .16 + sr() * .1, sr() * 6]); }
    for (let k = 0; k < 9000 && rd.length < 84; k++) { const a = sr() * 6.283, r = 6 + sr() * 48, x = Math.sin(a) * r, z = Math.cos(a) * r - 14, d = lake(x, z); if (!seen(x, z) || d < .1 || d > 1.8 || noise(x * .22 + 5, z * .22) < .5 || Math.abs(x) < 3 && z > -6) continue; const s = .9 + sr() * .5; rd.push([x, Math.max(-.5, ground(x, z)), z, new V3(s, s * (1.5 + sr() * .7), s), sr() * 6]); }
    const wd = '{vec3 ip=instanceMatrix[3].xyz;transformed.x+=sin(uT*2.+ip.x*.6+ip.z*.4)*.13*position.y*position.y;}', wm = o => lam({ side: T3.DoubleSide, ...o }, { v: wd }); inst(tuft(6, .05, .8), wm({ color: '#fff' }), gr, 2); inst(tuft(6, .032, 1), wm({ color: '#4fa53a' }), rd, 2, 1.6, wd);
    const ct = []; for (let i = 0; i < 3; i++) { const c = new T3.CapsuleGeometry(.045, .16, 1, 5); c.translate((i - 1) * .16, .92 - (i % 2) * .14, (i % 2) * .1); ct.push(c); } inst(merge(ct), wm({ color: '#8a4a22' }), rd, 0, 1.6, wd);
    const pet = n => { const l = []; for (let i = 0; i < n; i++) { const p = new T3.SphereGeometry(.5, 5, 3); p.scale(.5, .16, .9); p.translate(0, 0, .5); p.rotateX(-.35); p.rotateY(i / n * 6.283); l.push(p); } return merge(l); }; ['#ffffff', '#ffd23f', '#ff6fae'].forEach((c, i) => { inst(pet(6), wm({ color: c }), fl[i], 0, 1.6, wd); const e = new T3.SphereGeometry(.28, 6, 4); e.translate(0, .12, 0); inst(e, wm({ color: '#ff9d1f' }), fl[i], 0); });
    // nénuphars dodus
    const s = new T3.CylinderGeometry(1, .92, .14, 26, 1, false, .25, 5.8), pads = [], bl = []; for (const [cx, cz, n, sp] of [[7.4, -11.5, 15, 2.2], [-7.6, -13.5, 13, 2.1], [3.4, -24, 10, 1.8], [-4.5, -25.8, 8, 1.6]]) for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt(i / n) * sp, x = cx + Math.cos(a) * r * 1.35, z = cz + Math.sin(a) * r, q = .26 + sr() * .2; pads.push([x, .02, z, new V3(q, .3, q), sr() * 6, 0, 0, new T3.Color().setHSL(.29 + sr() * .05, .62, .42 + sr() * .1)]); if (i % 5 === 1) bl.push([x, .12, z, .22]); }
    const bob = '{vec3 ip=instanceMatrix[3].xyz;transformed.y+=sin(uT*1.6+ip.x*1.7+ip.z)*.08;}'; PADS.m = inst(s, lam({ color: '#fff' }, { v: bob }), pads, 2, 2, bob); PADS.ink = PADS.m.userData.ink; PADS.fl = inst(pet(9), lam({ color: '#ff9ccb' }), bl, 0); PADS.list = pads; PADS.bl = bl;
  }

  // ---------- ponton ----------
  const wood = paint(256, 64, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(150,84,40,.42)'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const x = sr() * w * .7, y = 8 + sr() * (h - 16); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 30, y + (sr() - .5) * 10, x + 40 + sr() * 60, y); c.stroke(); } c.beginPath(); c.ellipse(170, 34, 12, 7, 0, 0, 7); c.stroke(); }, 1);
  const box = (w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) => { const g = new T3.BoxGeometry(w, h, d); g.applyMatrix4(M4.makeRotationFromEuler(Eu.set(rx, ry, rz))); g.translate(x, y, z); return g; };
  const cyl = (a, b, h, x, y, z, n = 14, rx = 0, rz = 0) => { const g = new T3.CylinderGeometry(a, b, h, n); g.applyMatrix4(M4.makeRotationFromEuler(Eu.set(rx, 0, rz))); g.translate(x, y, z); return g; };
  const DY = .92, DZ = -2.75;
  {
    const l = [[], [], []]; for (let i = 0; i < 24; i++) l[i % 3].push(box(2.3 + (sr() - .5) * .34, .085, .28, (sr() - .5) * .1, DY - .045 + (sr() - .5) * .03, DZ + .15 + i * .32, (sr() - .5) * .07, 0, (sr() - .5) * .03));
    ['#e9a45c', '#d98d45', '#f2b56e'].forEach((c, i) => add(merge(l[i]), lam({ map: wood, color: c }), 3, 2.4));
    const p = []; for (const z of [DZ + .2, -.3, 2.4]) for (const x of [-1.16, 1.16]) p.push(cyl(.11, .125, 4.4, x, DY - 1.95 + (z < -1 ? .1 : .1), z)); PADS.poteaux = add(merge(p), lam({ map: wood, color: '#b8703a' }), 3, 2.4);
    const rp = []; for (const x of [-1.16, 1.16]) for (let i = 0; i < 3; i++) { const t = new T3.TorusGeometry(.125, .026, 7, 16); t.rotateX(Math.PI / 2); t.translate(x, DY + .1 + i * .05, DZ + .2); rp.push(t); } add(merge(rp), lam({ color: '#fff1cf' }), 3, 2);
    add(merge([box(.46, .18, .26, .74, DY + .09, DZ + .52, -.35)]), lam({ color: '#ff4f3d' }), 3, 2.4); add(merge([box(.49, .06, .29, .74, DY + .21, DZ + .52, -.35), box(.17, .04, .04, .74, DY + .265, DZ + .52, -.35)]), lam({ color: '#fff3d6' }), 3, 2.4);
  }
  const bucket = new T3.Group(); {
    const g = new T3.LatheGeometry([[.001, 0], [.14, 0], [.185, .3], [.2, .3], [.2, .325], [.178, .325], [.16, .24]].map(a => new T3.Vector2(...a)), 26), b = new T3.Mesh(g, lam({ color: '#ffb520', side: T3.DoubleSide })); b.castShadow = b.receiveShadow = true; ink(b, 2.4); const w = new T3.Mesh(new T3.CircleGeometry(.17, 22), lam({ color: '#35c6e0' })); w.rotation.x = -Math.PI / 2; w.position.y = .24; const h = new T3.Mesh(new T3.TorusGeometry(.195, .01, 6, 20, Math.PI), lam({ color: '#e9eef5' })); h.position.y = .31; h.rotation.x = 1.25; ink(h, 1.8); bucket.add(b, w, h); bucket.position.set(-.62, DY, DZ + .42); scene.add(bucket);
  }
  // ---------- camping-car ----------
  {
    const g = new T3.Group(), put = (q, c, w = 2.6, o) => { const x = new T3.Mesh(q, lam({ color: c, ...o })); x.castShadow = x.receiveShadow = true; if (w) ink(x, w); g.add(x); return x; };
    const sh = new T3.Shape(); sh.moveTo(-2.6, .45); sh.lineTo(3, .45); sh.quadraticCurveTo(3.45, .5, 3.42, .95); sh.quadraticCurveTo(3.4, 1.4, 2.7, 1.46); sh.lineTo(2.25, 2.1); sh.quadraticCurveTo(3, 2.05, 3, 2.6); sh.quadraticCurveTo(2.95, 3.2, 2.2, 3.18); sh.lineTo(-2.2, 3.18); sh.quadraticCurveTo(-3, 3.18, -3, 2.5); sh.lineTo(-3, 1); sh.quadraticCurveTo(-3, .45, -2.6, .45);
    const e = new T3.ExtrudeGeometry(sh, { depth: 1.9, bevelSize: .12, bevelThickness: .12, bevelSegments: 3, curveSegments: 7 }); e.translate(0, 0, -.95); put(e, '#fff4d8'); put(box(6.18, .34, 2.17, .1, 1.1, 0), '#ff7a3c', 0); put(box(6.2, .1, 2.18, .1, .84, 0), '#28b7a8', 0);
    put(merge([box(1.2, .66, 2.2, -1.75, 2.05, 0), box(.95, .66, 2.2, .8, 2.05, 0), box(.7, .42, 2.2, 2.25, 2.68, 0)]), '#8fe3f5', 2); put(box(.72, 1.62, .08, -.45, 1.42, 1.08), '#28b7a8', 2); put(box(.4, .42, .1, -.45, 1.92, 1.09), '#ffe27a', 1.6);
    put(merge([-1.75, 2.05].flatMap(x => [1, -1].map(s => cyl(.48, .48, .3, x, .46, s * .96, 20, Math.PI / 2)))), '#2b3050'); put(merge([-1.75, 2.05].map(x => cyl(.24, .24, .32, x, .46, .98, 14, Math.PI / 2))), '#fff4d8', 1.6); put(new T3.SphereGeometry(.17, 12, 8).translate(3.3, .98, .75), '#ffe27a', 2);
    const aw = paint(128, 16, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff' : '#ff5a4a'; c.fillRect(i * 16, 0, 16, h); } }); const a = put(new T3.BoxGeometry(3.2, .07, 1.8), '#fff', 2.4, { map: aw }); a.rotation.x = .24; a.position.set(-.6, 2.62, 1.95); put(merge([cyl(.04, .04, 2.4, -2.1, 1.2, 2.75), cyl(.04, .04, 2.4, .9, 1.2, 2.75)]), '#fff4d8', 2); put(merge([box(1.5, .34, .9, -1.2, 3.42, 0), box(.9, .24, .7, .8, 3.36, 0)]), '#28b7a8', 2.4);
    for (const [x, c] of [[-1.5, '#ff5a9a'], [.2, '#ffc42e']]) put(merge([box(.6, .08, .55, x, .44, 2.5), box(.6, .66, .08, x, .78, 2.22, 0, -.2), box(.06, .44, .06, x - .24, .21, 2.7), box(.06, .44, .06, x + .24, .21, 2.7), box(.06, .44, .06, x - .24, .21, 2.3), box(.06, .44, .06, x + .24, .21, 2.3)]), c, 2);
    ['#ff5a4a', '#ffd23f', '#3fd0c0', '#ff8ad0'].forEach((c, k) => { const lp = []; for (let i = k; i < 11; i += 4) { const s = new T3.SphereGeometry(.08, 8, 6), t = i / 10; s.translate(-2.1 + t * 3, 2.36 - Math.sin(t * Math.PI) * .26, 2.78); lp.push(s); } g.add(ink(new T3.Mesh(merge(lp), new T3.MeshBasicMaterial({ color: c })), 1.6)); });
    g.position.set(-27.5, ground(-27.5, -30.5) - .06, -30.5); g.rotation.y = .5; g.scale.setScalar(1.12); scene.add(g);
  }

  // ---------- eau ----------
  const refl = new T3.WebGLCubeRenderTarget(256, { type: T3.HalfFloatType, generateMipmaps: true, minFilter: T3.LinearMipmapLinearFilter, colorSpace: T3.SRGBColorSpace }); refl.isXRRenderTarget = true;
  const SN = 320, SZ = 20, sim = [0, 1].map(() => new T3.WebGLRenderTarget(SN, SN, { type: T3.HalfFloatType, minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, depthBuffer: false })); let si = 0;
  const simC = { value: new T3.Vector2(0, -8) }, drops = Array.from({ length: 10 }, () => new T3.Vector4()), dq = [];
  const quadCam = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1), simM = new T3.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { p: { value: null }, sh: { value: new T3.Vector2() }, dr: { value: drops }, dt: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;uniform sampler2D p;uniform vec2 sh;uniform vec4 dr[10];const float e=1./${SN}.;
    void main(){vec2 q=u+sh;vec4 c=texture2D(p,q);float a=texture2D(p,q+vec2(e,0.)).r+texture2D(p,q-vec2(e,0.)).r+texture2D(p,q+vec2(0.,e)).r+texture2D(p,q-vec2(0.,e)).r;float v=c.g+(a*.25-c.r)*.62;v*=.989;float h=(c.r+v)*.9985;float f=c.b*.982;
    for(int i=0;i<10;i++){vec2 d=(u-dr[i].xy);float g=exp(-dot(d,d)/(dr[i].z*dr[i].z));v+=g*dr[i].w;if(dr[i].w>0.)f+=g*dr[i].w*1.5;}
    vec2 b=smoothstep(vec2(0.),vec2(.22),u)*smoothstep(vec2(0.),vec2(.22),1.-u);float k=b.x*b.y;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)k=0.;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.){h=0.;v=0.;f=0.;}f*=mix(.965,1.,k);gl_FragColor=vec4(clamp(h,-3.,3.)*mix(.965,1.,k),clamp(v,-2.,2.)*mix(.965,1.,k),min(f,1.6),1.);}` });
  const simS = new T3.Scene(); simS.add(new T3.Mesh(new T3.PlaneGeometry(2, 2), simM)); simS.children[0].frustumCulled = false;
  const drop = (x, z, r, w) => dq.push([x, z, r, w]);
  function stepSim(cx, cz) {
    const g = SZ / SN, nx = Math.round(cx / g) * g, nz = Math.round(cz / g) * g; simM.uniforms.sh.value.set((nx - simC.value.x) / SZ, (nz - simC.value.y) / SZ); simC.value.set(nx, nz);
    for (let i = 0; i < 10; i++) { const d = dq.shift(); d ? drops[i].set((d[0] - nx) / SZ + .5, (d[1] - nz) / SZ + .5, d[2] / SZ, d[3]) : drops[i].set(0, 0, 1, 0); }
    if (dq.length > 40) dq.length = 40; simM.uniforms.p.value = sim[si].texture; si ^= 1; R.setRenderTarget(sim[si]); R.render(simS, quadCam); R.setRenderTarget(null); wm.uniforms.S.value = sim[si].texture;
  }

  // distance aux rives, aux rochers et aux poteaux : pour l'écume
  const shore = (() => { const n = 256, d = new Uint8Array(n * n), posts = [[-1.16, DZ + .2, .1], [1.16, DZ + .2, .1]]; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + .5) / n * 140 - 70, z = (j + .5) / n * 140 - 110; let q = lake(x, z); for (const r of rocks) q = Math.min(q, Math.hypot(x - r[0], z - r[1]) - r[2] * 1.05); d[j * n + i] = clamp(q / 5 * 255, 0, 255); } const t = new T3.DataTexture(d, n, n, T3.RedFormat); t.minFilter = t.magFilter = T3.LinearFilter; t.needsUpdate = true; return t; })();
  const wm = new T3.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor, uniforms: { t: time, N: { value: waves }, E: { value: refl.texture }, S: { value: null }, sc: simC, B: { value: shore }, ...LK },
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;uniform float t;uniform sampler2D N,S,B;uniform samplerCube E;uniform vec2 sc;uniform vec3 lkFo,lkLi,lkRt,lkW;
    #include <common>
    void main(){vec3 V=cameraPosition-w;float D=length(V);V/=D;vec2 q=w.xz;
    float fl=(1.-.88*smoothstep(9.,34.,D))/(1.+D*.045);vec2 a=texture2D(N,q*.011+t*vec2(.004,.003)).rg+texture2D(N,q*.027-t*vec2(.005,-.006)).rg*.6-.8;a*=fl;vec2 n=a*.1;
    vec2 u=(q-sc)/${SZ}.+.5;float foam=0.,crest=0.,dk=0.;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float e=1./${SN}.;vec4 s=texture2D(S,u);vec2 g=vec2(texture2D(S,u+vec2(e,0.)).r-texture2D(S,u-vec2(e,0.)).r,texture2D(S,u+vec2(0.,e)).r-texture2D(S,u-vec2(0.,e)).r);n-=clamp(g*1.2,-1.,1.);foam=s.b;float av=.25*(texture2D(S,u+vec2(e*5.,0.)).r+texture2D(S,u-vec2(e*5.,0.)).r+texture2D(S,u+vec2(0.,e*5.)).r+texture2D(S,u-vec2(0.,e*5.)).r);vec2 bd=smoothstep(vec2(0.),vec2(.26),u)*smoothstep(vec2(0.),vec2(.26),1.-u);float bk=bd.x*bd.y;n=mix(a*.09,n,bk);foam*=bk;float hp=(s.r-av)*bk;crest=smoothstep(.018,.03,hp);dk=smoothstep(-.018,-.035,hp);}
    vec3 M=normalize(vec3(n.x,1.,n.y));float c=max(dot(V,M),0.02);float F=.05+.95*pow(1.-c,3.4);F=min(F,.86);
    vec3 r=reflect(-V,M);r.y=abs(r.y)+.004;vec3 col=textureCube(E,r,4.6).rgb;col=mix(col/12.92,pow((col+.055)/1.055,vec3(2.4)),step(.04045,col))*lkRt;
    float d=texture2D(B,vec2((q.x+70.)/140.,(q.y+110.)/140.)).r*5.,k=texture2D(N,q*.12+t*.012).z,k2=texture2D(N,q*.21-t*.016).z;
    float sh=step(d+(k-.5)*.7*smoothstep(1.,12.,D),(.34+.1*sin(t*1.3))*smoothstep(-4.,14.,D));float l2=d-.85-(k-.5)*.9-.18*sin(t*1.1+q.x*.3);float ec=step(abs(l2),.075*smoothstep(.34,.62,k2))*.5;
    float fo=step(1.,foam*1.5+k2*.62+k*.22);vec2 g1=vec2(q.x*.045+.02*sin(q.y*.9+t*.5),q.y*.16+t*.012);float ln=texture2D(N,g1).z,ms=texture2D(N,q*.021+t*.004).z;float wd=.03*smoothstep(.52,.72,ms);float gl=step(abs(ln-.5),wd)*step(.004,wd)*step(4.5,D)*(1.-smoothstep(15.,27.,D));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
    vec3 rc=gl_FragColor.rgb;float rl=dot(rc,vec3(.3,.59,.11))+.001,rq=rl*8.+(k-.5)*.25,rf=fract(rq);rc*=mix(1.,(floor(rq)+smoothstep(.5-.04-fwidth(rq),.5+.04+fwidth(rq),rf))/8./rl,.85);float al=F;{float aq=F*7.;al=mix(F,(floor(aq)+smoothstep(.46-fwidth(aq),.54+fwidth(aq),fract(aq)))/7.,.7);}vec3 o=rc*al;vec3 li=lkLi;o=mix(o,lkW*.9+.03,dk*.4);al=mix(al,1.,dk*.4);float w1=max(max(crest*.8,ec),gl*.7);o=mix(o,li,w1);al=mix(al,1.,w1);float wh=max(sh,fo);gl_FragColor=vec4(mix(o,lkFo,wh),mix(al,1.,wh));}` });
  const water = new T3.Mesh(new T3.CircleGeometry(130, 64), wm); water.rotation.x = -Math.PI / 2; water.position.set(0, 0, -40); water.renderOrder = 5; scene.add(water);

  function bake(hide = []) {
    hide = hide.concat(PADS.poteaux, PADS.m, PADS.ink);
    const was = hide.map(o => o.visible); hide.forEach(o => { o.visible = false; }); water.visible = false; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; px.value.set(0, 0);
    const cc = new T3.CubeCamera(.1, 1500, refl); cc.position.set(0, -EYE.y, 0); scene.add(cc); cc.update(R, scene); scene.remove(cc); water.visible = true; hide.forEach((o, i) => { o.visible = was[i]; }); R.shadowMap.needsUpdate = true; size();
  }
  // programmes graphiques : lancés tous ensemble, attendus sans figer la page
  async function prepare(dit) {
    R.compile(scene, cam); R.compile(hands, vcam);
    const ps = R.info.programs.slice(), n = ps.length, t0 = performance.now(); let k = 0; dit(0);
    while (k < n && performance.now() - t0 < 15000) { k = ps.filter(p => !p.isReady || p.isReady()).length; dit(k / n); if (k < n) await new Promise(r => setTimeout(r, 16)); }
  }
  // après une coupure : la carte est vide, on redessine ce qui n'est fait qu'une fois
  function reprise() { R.autoClear = false; si = 0; R.shadowMap.needsUpdate = true; }
  // ---------- gouttes, fumée, étoiles ----------
  const DN = 420, dp = new Float32Array(DN * 3), ds = new Float32Array(DN), dk = new Float32Array(DN), da = new Float32Array(DN), dv = [], dl = new Float32Array(DN); let di = 0; for (let i = 0; i < DN; i++) { dv.push(new V3()); dp[i * 3 + 1] = -99; }
  const dg = new T3.BufferGeometry(); for (const [n, b, k] of [['position', dp, 3], ['s', ds, 1], ['kd', dk, 1], ['al', da, 1]]) dg.setAttribute(n, new T3.BufferAttribute(b, k));
  const dm = new T3.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 600 } }, vertexShader: 'attribute float s,kd,al;uniform float k;varying float K,A;void main(){K=kd;A=al;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(s*k/-p.z,0.,150.);}', fragmentShader: `varying float K,A;void main(){vec2 p=gl_PointCoord-.5;float r=length(p),e=.5;if(K>1.5){float a=atan(p.y,p.x)+A*4.;e=.3+.17*cos(a*5.);}if(r>e)discard;vec3 c=K<.5?mix(vec3(.45,.86,.97),vec3(1.),step(length(p-vec2(-.09,-.11)),.2)):K<1.5?mix(vec3(.78,.82,.9),vec3(1.),step(length(p-vec2(-.08,-.1)),.3)):vec3(1.,.86,.2);if(r>e-.075)c=vec3(.086,.13,.25);gl_FragColor=vec4(c,K>.5&&K<1.5?min(1.,A*1.6):1.);}` });
  const dpts = new T3.Points(dg, dm); dpts.frustumCulled = false; dpts.renderOrder = 7; scene.add(dpts);
  const one = (x, y, z, vx, vy, vz, s, k, l) => { const i = di = (di + 1) % DN; dp.set([x, y, z], i * 3); dv[i].set(vx, vy, vz); ds[i] = s; dk[i] = k; dl[i] = l; da[i] = 1; };
  const spray = (x, y, z, n, up, out, size = .07) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, o = Math.random() * out; one(x + Math.cos(a) * .05, y, z + Math.sin(a) * .05, Math.cos(a) * o, up * (.3 + Math.random() * .8), Math.sin(a) * o, size * (.6 + Math.random() * 1.3), 0, 9); } };
  const smoke = (p, n = 1, s = .1) => { for (let i = 0; i < n; i++) one(p.x + (Math.random() - .5) * .05, p.y, p.z, (Math.random() - .5) * .4, .5 + Math.random() * .5, (Math.random() - .5) * .3, s * (.6 + Math.random() * .8), 1, .7); };
  const stars = (p, n = 6, s = .22) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; one(p.x, p.y, p.z, Math.cos(a) * 2.1, 1.6 + Math.random() * 1.6, Math.sin(a) * 2.1, s, 2, .8); } };
  function drip(dt) { for (let i = 0; i < DN; i++) if (dl[i] > 0) { const v = dv[i]; dl[i] -= dt; if (dk[i] === 1) { ds[i] += dt * .16; da[i] = dl[i] / .7; } else { v.y -= (dk[i] ? 5 : 9.8) * dt; if (dk[i]) da[i] = dl[i]; } dp[i * 3] += v.x * dt; dp[i * 3 + 1] += v.y * dt; dp[i * 3 + 2] += v.z * dt; if (dl[i] <= 0 || dk[i] === 0 && dp[i * 3 + 1] < 0 && v.y < 0) { if (!dk[i] && Math.random() < .14) drop(dp[i * 3], dp[i * 3 + 2], .12, .14); dl[i] = ds[i] = 0; dp[i * 3 + 1] = -99; } } for (const k in dg.attributes) dg.attributes[k].needsUpdate = true; for (const c of crowns) if (c.t < 1) { c.t += dt / c.d; const q = Math.min(1, c.t), y = Math.sin(Math.min(1, q * 1.08) * 3.1416); c.m.visible = q < 1 && y > .02; c.m.scale.set(c.r * (.45 + q * .75), c.h * Math.max(.02, y), c.r * (.45 + q * .75)); } }
  // couronnes d'éclaboussure
const crowns = [], cg = (() => { const n = 80, m = 5, P = [], I = []; for (let i = 0; i < n; i++) { const a = i / n * 6.28318, k = Math.pow(.5 + .5 * Math.cos(a * 10), 1.4) * (.7 + .3 * Math.sin(a * 3 + 1)), h = .3 + .7 * k; for (let j = 0; j <= m; j++) { const t = j / m, r = .7 + .42 * Math.pow(t, 1.5) * (.6 + .4 * k); P.push(Math.cos(a) * r, t * h - .04, Math.sin(a) * r); if (j < m) { const b = i * (m + 1) + j, c = (i + 1) % n * (m + 1) + j; I.push(b, b + 1, c, c, b + 1, c + 1); } } } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; })();
  for (let i = 0; i < 6; i++) { const m = new T3.Mesh(cg, air(new T3.MeshBasicMaterial({ color: '#fff', side: T3.DoubleSide, transparent: true, opacity: .9 }), { vh: 'varying float vT;', v: 'vT=position.y;', fh: 'varying float vT;', f: 'diffuseColor.rgb=vT<.2?vec3(.42,.82,.95):vT<.42?vec3(.72,.94,1.):vec3(1.);' })); m.renderOrder = 6; m.visible = false; m.frustumCulled = false; scene.add(m); crowns.push({ m, t: 1, d: .5, r: 1, h: 1 }); } let ci = 0;
  const crown = (x, z, r, h, d = .55) => { const c = crowns[ci = (ci + 1) % 6]; c.m.position.set(x, 0, z); c.m.rotation.y = Math.random() * 6; Object.assign(c, { t: 0, r, h, d }); };

  // ---------- petite vie : canards, papillons, pétales, libellule ----------
  const keep = { u: { uP: { value: 0 } } }, ducks = [], flies = []; let dfly;
  {
    const sp = new T3.SphereGeometry(1, 14, 10), P = (g, c, p, sc, w = 1.6, q = sp) => { const o = new T3.Mesh(q, lam({ color: c }, keep)); o.position.set(...p); o.scale.set(...sc); if (w) ink(o, w); g.add(o); return o; };
    for (let i = 0; i < 4; i++) { const g = new T3.Group(), ailes = [], yeux = [], k = i ? .42 : 1, b = i ? '#ffd84a' : '#fff'; P(g, b, [0, .1, 0], [.2, .16, .32], 2); P(g, b, [0, .19, .27], [.1, .1, .11], 1.8).rotation.x = -.7; P(g, i ? b : '#fff', [0, .26, -.22], [.075, .16, .085], 1.8); P(g, i ? b : '#1f9d62', [0, .4, -.26], [.12, .12, .13], 2); P(g, '#ff9a2e', [0, .37, -.42], [.06, .022, .08], 1.4); for (const s of [1, -1]) { yeux.push(P(g, '#16213f', [s * .085, .43, -.33], [.022, .028, .022], 0)); const a = P(g, i ? '#ffc42e' : '#d9e4f2', [s * .17, .14, .04], [.05, .1, .21], 1.4); a.s = s; ailes.push(a); } g.scale.setScalar(k * 1.25); scene.add(g); ducks.push({ g, ailes, yeux }); }
    const w1 = new T3.CircleGeometry(.06, 10), w2 = new T3.CircleGeometry(.042, 10); w1.scale(1.15, .8, 1); w1.rotateZ(.5); w1.translate(.06, .035, 0); w2.translate(.045, -.04, 0); const wg = merge([w1, w2]); wg.rotateX(-Math.PI / 2); for (let i = 0; i < 4; i++) { const g = new T3.Group(), m = lam({ color: ['#ff8ad0', '#ffd23f', '#8fe3ff'][i % 3], side: T3.DoubleSide }), a = new T3.Mesh(wg, m), b = new T3.Mesh(wg, m); b.scale.x = -1; g.add(a, b); P(g, '#16213f', [0, 0, 0], [.012, .012, .05], 0); scene.add(g); flies.push({ g, a, b, s: i * 7.3, x: (i % 2 ? 1 : -1) * (4.2 + i * .5), z: -4.2 - i * .6 }); }
    dfly = new T3.Group(); { const m = new T3.MeshToonMaterial({ gradientMap: ramp, color: '#24b7e8' }), b = new T3.Mesh(new T3.CapsuleGeometry(.0045, .06, 3, 8).rotateX(Math.PI / 2), m); b.position.z = .025; ink(b, 1.4); const h = new T3.Mesh(new T3.SphereGeometry(.0095, 10, 8), new T3.MeshToonMaterial({ gradientMap: ramp, color: '#ff4f3d' })); h.position.z = -.018; ink(h, 1.4); dfly.add(b, h); const q = new T3.SphereGeometry(1, 10, 6); dfly.w = []; for (const s of [1, -1]) for (const z of [-.006, .012]) { const w = new T3.Mesh(q, new T3.MeshBasicMaterial({ color: '#e8fbff', transparent: true, opacity: .8 })), pv = new T3.Group(); w.scale.set(.03, .0012, .0075); w.position.x = s * .031; pv.add(w); pv.position.set(0, .006, z); pv.s = s; dfly.add(pv); dfly.w.push(pv); } dfly.p = new V3(.6, .9, -2); dfly.scale.setScalar(1.5); hands.add(dfly); dfly.visible = false; }
  }
  const PN = 34, pm = new T3.InstancedMesh(new T3.CircleGeometry(.055, 6).scale(1, .6, 1), lam({ color: '#fff', side: T3.DoubleSide }), PN), pd = []; for (let i = 0; i < PN; i++) { pd.push([sr() * 24 - 12, sr() * 6, -2 - sr() * 20, sr() * 6]); pm.setColorAt(i, C(['#ffc4de', '#fff1c4', '#ffb04a'][i % 3])); } pm.frustumCulled = false; scene.add(pm); const dqv = new V3(), one1 = new V3(1, 1, 1);
  function deco(dt, S) {
    const t = time.value;
    for (const f of flies) { const q = t * .5 + f.s; f.g.position.set(f.x + Math.sin(q) * .8 + Math.sin(q * 2.7) * .3, 1.5 + Math.sin(q * 1.9) * .35 + Math.sin(t * 7 + f.s) * .05, f.z + Math.cos(q * .8) * 1.2); f.g.rotation.y = q + 1.6; f.a.rotation.z = -.15 + Math.abs(Math.sin(t * 11 + f.s)) * 1; f.b.rotation.z = -f.a.rotation.z; }
    pd.forEach((p, i) => { p[1] -= dt * .32; p[0] += dt * (.35 + Math.sin(t + p[3]) * .3); if (p[1] < .02) { p[1] = 6; p[0] = Math.random() * 24 - 14; } M4.compose(dqv.set(p[0], p[1], p[2]), Q.setFromEuler(Eu.set(t * 1.3 + p[3], t + p[3], t * .8)), one1); pm.setMatrixAt(i, M4); }); pm.instanceMatrix.needsUpdate = true;
    // la libellule vient se poser au bout de la canne quand on ne bouge plus
    if (S) { if (!dfly.visible) { dfly.visible = true; dfly.p.copy(S.tip).add(dqv.set(-.9, .5, -.6)); } dqv.copy(S.tip); dqv.y += .014; } else dqv.copy(S ? S.tip : dfly.p).add(cg0.set(.9, 1.2, -.5)); if (dfly.visible) { const D = dfly.p.distanceTo(dqv); if (S) { dfly.p.lerp(dqv, Math.min(1, dt * (D < .05 ? 14 : 2.2))); } else { dfly.p.addScaledVector(cg0, dt * 1.6); if (dfly.p.distanceTo(cam.position) > 5) dfly.visible = false; } const sit = S && D < .03; dfly.position.copy(dfly.p); if (!sit) dfly.position.y += Math.sin(t * 9) * .012; dfly.rotation.y = cam.rotation.y + .7; for (const w of dfly.w) w.rotation.z = w.s * (sit ? .12 + Math.max(0, Math.sin(t * 2.2)) * .1 : Math.sin(t * 70) * .7); }
  }
  const cg0 = new V3();

  let Hg = 1, Wd = 1, dpr = Math.min(devicePixelRatio || 1, LEGER ? 1.8 : 2.25);
  function size() { Wd = innerWidth; Hg = innerHeight; R.setPixelRatio(dpr); R.setSize(Wd, Hg, false); px.value.set(2 / Wd, 2 / Hg); cam.aspect = vcam.aspect = Wd / Hg; const f = Wd < Hg ? 66 : 54; W.fov = f; vcam.fov = f; vcam.updateProjectionMatrix(); }
  // netteté : on ne baisse la définition que si ça rame vraiment, jamais sous 1,6, et on la remonte si ça n'a rien changé
  const best = dpr, low = Math.min(best, 1.5), ts = []; let was = 0, pas = 0, stuck = 0, wait = 45;
  const lens = (w, h) => px.value.set(2 / w, 2 / h);
  function pace(dt) {
    if (stuck || wait-- > 0) return; ts.push(dt); if (ts.length < 45) return; const m = ts.sort((a, b) => a - b)[22]; ts.length = 0;
    // deux crans pour rien : ce n'est pas la définition qui freine (économie d'énergie par exemple), on la rend
    if (pas > 1 && m > was * .9) { dpr = best; stuck = 1; return size(); }
    if (m > 1 / 52 && dpr > low + .01) { if (!pas || m < was * .9) { was = m; pas = 0; } pas++; dpr = Math.max(low, dpr * .85); wait = 12; size(); }
  }
  function sync() { cam.updateProjectionMatrix(); cam.updateMatrixWorld(); vcam.position.copy(cam.position); vcam.quaternion.copy(cam.quaternion); vcam.updateMatrixWorld(); }
  function draw() { LK.lkPx.value = dpr; dm.uniforms.k.value = Hg * dpr / (2 * Math.tan(cam.fov * Math.PI / 360)); sync(); s2.position.set(-.7, .8, .75).applyQuaternion(cam.quaternion).add(cam.position); s2.target.position.copy(cam.position); R.clear();
    // les mains d'abord, tout devant : le décor caché derrière elles n'est jamais calculé ; leurs parties transparentes à la fin
    const gl = R.getContext(); hands.traverse(o => { if (o.isLight) o.layers.enableAll(); else o.layers.set(o.material && o.material.transparent ? 1 : 0); });
    gl.depthRange(0, .05); vcam.layers.set(0); R.render(hands, vcam); gl.depthRange(.05, 1); R.render(scene, cam); gl.depthRange(0, .05); vcam.layers.set(1); R.render(hands, vcam); gl.depthRange(0, 1); vcam.layers.enableAll(); }
  return { R, scene, hands, deco, cam, vcam, time, pads: PADS, ducks, paint, air, lam, ink, inkMat, ramp, merge, box, cyl, bucket, drop, spray, smoke, stars, crown, drip, stepSim, bake, prepare, reprise, size, lens, pace, sync, draw, loads, waves, DY, DZ, INK, fov: 66, sun, inkC, get dpr() { return dpr; }, get h() { return Hg; }, get w() { return Wd; } };
})();
