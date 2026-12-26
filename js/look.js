// Ambiances : même dessin BD, autre lumière, autre saison, autre météo
const Look = (() => {
  const T = THREE, CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const JOUR = { n: 'Plein jour', top: '#1d74dd', hor: '#a8e4f2', warm: '#fff3cf', wa: .6, lit: '#ffffff', sh: '#bcdcf4', cl: 1, sc: '#fff6c8', sz: 1, sd: [-.55, .62, .5], st: 0, fa: '#7fc4e0', fb: '#c4ebf2', fog: 1.3, deep: '#0f7fa0', rt: [.86, .98, 1], foam: '#ffffff', li: '#d3f6ff', g0: '#0d6b3c', g1: '#86d23c', g: .55, snow: 0, ink: '#0b1026', sun: ['#fff0c9', 2.1], hemi: ['#dfeaff', '#9a90dc', 1.75], sl: [-.55, .62, .5], dot: .5, sat: 1.1 };
  const A = {
    jour: {},
    couchant: { n: 'Coucher de soleil', top: '#5b4fb0', hor: '#ff9c62', warm: '#ffd072', wa: .9, lit: '#ffdcA4', sh: '#e0708c', sc: '#fff3b0', sz: .75, sd: [-.28, .17, -1], fa: '#e07a68', fb: '#ffb27a', fog: 1.6, deep: '#4b3f86', rt: [1.02, .92, .92], foam: '#fff0d6', li: '#ffd9a4', g0: '#5a3a5c', g1: '#d99a3c', g: .7, ink: '#2a1036', sun: ['#ffb873', 2.3], hemi: ['#ffc4ac', '#7a58b4', 1.5], hs: ['#ffd0a0', 1.7], hh: ['#ffd0c0', '#8a66bc', 1.5], sl: [-.9, .4, -.3], dot: .42 },
    nuit: { n: 'Nuit aux lucioles', top: '#070f3c', hor: '#1f4a92', warm: '#3767ad', wa: .5, lit: '#6d8bd0', sh: '#2a4684', cl: .8, sc: '#fdf6d0', sz: .3, sd: [-.2, .36, -1], st: 1, fa: '#1a3a7c', fb: '#2a5298', fog: 2.2, deep: '#0d2a66', rt: [.95, 1, 1.1], foam: '#d6ebff', li: '#8fc0ff', g0: '#0c2a52', g1: '#2f8a72', g: .6, ink: '#050820', sun: ['#9dbcff', 1.25], hemi: ['#5876d0', '#2a2f74', 1.5], hs: ['#ffd9a0', 1.6], hh: ['#7f9ae6', '#6a4a60', 1.4], dot: .27, w: 'lucioles' },
    hiver: { n: 'Hiver', top: '#4a92d8', hor: '#d9eefa', warm: '#ffe9dc', wa: .7, sh: '#bdd2ec', fa: '#b4d2ea', fb: '#e0eff8', fog: 2, deep: '#2a7396', rt: [.95, 1, 1.05], li: '#eafaff', g0: '#2f6b6e', g1: '#6fa9a0', g: .85, snow: 1, ink: '#15224a', sun: ['#fff2dc', 1.8], hemi: ['#dcecff', '#93a8e0', 1.75], w: 'neige' },
    brume: { n: 'Brume du matin', top: '#9fc3dc', hor: '#f7e2d6', warm: '#ffedd2', wa: .9, lit: '#fffaf4', sh: '#ecd6d8', cl: .5, sc: '#fffbe8', sz: .5, sd: [.2, .24, -1], fa: '#e4d3dc', fb: '#f9e8dc', fog: 3.2, deep: '#7fb0bc', rt: [1, 1, 1.02], li: '#ffffff', ink: '#33405e', sun: ['#ffe9cc', 1.7], hemi: ['#f3ecf8', '#b4acd8', 1.95], dot: .42, sat: 1 },
    automne: { n: 'Automne', top: '#2f8fe0', hor: '#bfe6ee', warm: '#ffd88a', wa: .8, lit: '#fffaf0', sh: '#efc8a4', fa: '#e0a878', fb: '#ffdcaa', fog: 1.6, deep: '#1f7a86', rt: [1, .96, .9], li: '#fff0d0', g0: '#b02c14', g1: '#ffb62e', g: .86, ink: '#2c1020', sun: ['#ffe2a8', 2.2], hemi: ['#ffeacc', '#a67ab8', 1.7] },
    orage: { n: 'Orage', top: '#27364a', hor: '#93a8a8', warm: '#dcd8a8', wa: .5, lit: '#93a5b4', sh: '#48596a', sc: '#93a8a8', sz: .01, fa: '#5c7480', fb: '#8fa4a4', fog: 3, deep: '#24545f', rt: [.8, .9, .93], foam: '#eef8f8', li: '#b9d6da', g0: '#183a3a', g1: '#5f8f58', g: .6, ink: '#080d18', sun: ['#e8eed4', 1.35], hemi: ['#b4cad8', '#5a688c', 1.65], dot: .34, sat: 1, w: 'pluie' },
    lagon: { n: 'Lagon', top: '#0f78e8', hor: '#9df4f0', warm: '#efffe0', wa: .6, sh: '#a8e6f4', fa: '#6fd8e0', fb: '#b4f5ee', fog: 1.1, deep: '#06bdb4', rt: [.7, 1.1, 1.08], li: '#e8fff8', g0: '#0a8648', g1: '#96da3e', g: .85, ink: '#07243e', sun: ['#fff4c4', 2.35], hemi: ['#d2fbff', '#86bcea', 1.9] },
    neon: { n: 'Néon', top: '#1a0850', hor: '#ff4aa2', warm: '#ffb840', wa: .55, lit: '#ff92d6', sh: '#7a34c0', cl: .85, sc: '#ffe65a', sz: 1.7, sd: [-.22, .2, -1], st: .8, fa: '#8f2aa8', fb: '#ff5cab', fog: 2.6, deep: '#33168a', rt: [1, .84, 1.18], foam: '#9ffcff', li: '#4fe6ff', g0: '#1c1470', g1: '#1fc0cc', g: .92, ink: '#100330', sun: ['#ff8ad6', 1.9], hemi: ['#80aeff', '#9a30c0', 1.7], hs: ['#ffc4e2', 1.55], hh: ['#a4c0ff', '#ac48cc', 1.5], dot: .36, sat: 1.2 }
  };
  // météo : tout se calcule sur la carte graphique, autour du joueur
  const N = 520, P = new Float32Array(N * 3).map(() => Math.random()), wg = new T.BufferGeometry(); wg.setAttribute('position', new T.BufferAttribute(P, 3));
  const wm = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: W.time, c: { value: new V3() }, k: { value: 900 }, m: { value: 0 } },
    vertexShader: `uniform float t,k,m;uniform vec3 c;varying float A;varying float K;void main(){vec3 s=position,B=vec3(26.,11.,26.),p;K=fract(s.x*91.7);
      if(m<1.5)p=s*B+vec3(sin(t*.7+s.y*40.)*.5,-t*(1.1+K*.7),0.);else if(m<2.5)p=s*B+vec3(t*1.6,-t*17.,0.);
      else{p=vec3((s.x-.5)*30.+sin(t*.5+s.y*50.)*1.1,.5+s.y*2.4+sin(t*.8+s.x*60.)*.35,-6.-s.z*20.+cos(t*.4+s.x*30.)*.9);}
      if(m<2.5){p=mod(p-c,B)-B*.5;p.z-=1.;p+=c;}vec4 e=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*e;float z=max(.1,-e.z);
      A=m<2.5?smoothstep(1.2,3.,z):(.35+.65*smoothstep(-.2,.6,sin(t*(1.+K*1.5)+s.x*80.)));if(m>2.5&&K>.24||m<2.5&&(p.y<.02||z<1.2))gl_Position=vec4(9.,9.,9.,1.);
      gl_PointSize=m<1.5?clamp(k*(.035+K*.045)/z,3.,k*.02):m<2.5?clamp(k*.95/z,k*.03,k*.14):k*(.028+.02*K);}`,
    fragmentShader: `uniform float m;varying float A,K;void main(){vec2 p=gl_PointCoord-.5;float l=length(p);if(m<1.5){if(l>.5)discard;gl_FragColor=vec4(1.,1.,1.,.95*A);}
      else if(m<2.5){if(abs(p.x-p.y*.09)>.022)discard;gl_FragColor=vec4(.86,.96,1.,.6*A);}
      else{float g=smoothstep(.5,0.,l);gl_FragColor=vec4(mix(vec3(.75,.95,.25),vec3(1.,1.,.75),step(l,.13)),(g*g*.5+step(l,.13))*A);}}` });
  const wp = new T.Points(wg, wm); wp.frustumCulled = false; wp.renderOrder = 8; wp.visible = false; W.scene.add(wp);
  const d0 = W.draw; W.draw = () => { if (wp.visible) { wm.uniforms.c.value.copy(W.cam.position); wm.uniforms.k.value = W.h * W.dpr; } d0(); };
  const hx = (u, v) => Array.isArray(v) ? u.value.setRGB(...v) : u.value.set(v), raw = (u, h) => { const n = parseInt(h.slice(1), 16); u.value.setRGB((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
  let cur = '';
  function set(id, hide, bake = true, force) {
    if (!A[id]) id = 'jour'; if (id === cur && !force) return; cur = id; const o = { ...JOUR, ...A[id] };
    for (const [u, k] of Object.entries({ lkA: 'fa', lkB: 'fb', lkW: 'deep', lkG0: 'g0', lkG1: 'g1', lkRt: 'rt', kTop: 'top', kHor: 'hor', kWarm: 'warm', kLit: 'lit', kSh: 'sh', kSc: 'sc' })) hx(LK[u], o[k]);
    raw(LK.lkFo, o.foam); raw(LK.lkLi, o.li);
    for (const [u, k] of Object.entries({ lkF: 'fog', lkG: 'g', lkSn: 'snow', lkDot: 'dot', lkSat: 'sat', kWa: 'wa', kCl: 'cl', kSz: 'sz', kSt: 'st' })) LK[u].value = o[k]; LK.lkI.value = 1.65; LK.kSd.value.set(...o.sd).normalize();
    W.sun.position.set(...o.sl).normalize().multiplyScalar(90).add(new V3(-6, 0, -18));
    for (const s of [W.scene, W.hands]) { const H = s === W.hands; s.traverse(m => { if (m.isDirectionalLight) { const l = H && o.hs || o.sun; m.color.set(l[0]); m.intensity = H && !o.hs ? l[1] * .88 : l[1]; } if (m.isHemisphereLight) { const l = H && o.hh || o.hemi; m.color.set(l[0]); m.groundColor.set(l[1]); m.intensity = l[2]; } }); }
    W.inkC.set(o.ink);
    wm.uniforms.m.value = { neige: 1, pluie: 2, lucioles: 3 }[o.w] || 0; wp.visible = false; if (bake) W.bake(hide); wp.visible = !!o.w && !(CALM && o.w === 'pluie'); Snd.ambiance(id);
  }
  return { A, set, list: Object.keys(A), name: id => ({ ...JOUR, ...A[id] }).n, get id() { return cur; } };
})();
