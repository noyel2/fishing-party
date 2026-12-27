// Le moteur du dessin : ciel, matières, ponton, camping-car, eau et éclaboussures
const rocks = [];
const W = (() => {
  const canvas = document.getElementById('c');
  // ombre portée : quatre lectures au lieu de vingt-cinq, le bord net va bien au dessin
  { const c = T3.ShaderChunk, k = 'shadowmap_pars_fragment', i = c[k].indexOf('SHADOWMAP_TYPE_PCF_SOFT'), a = c[k].indexOf('shadow = (', i), b = c[k].indexOf('( 1.0 / 9.0 );', a); // ombres très douces : quatre lectures, neuf seulement au bord de l'ombre
    c[k] = c[k].slice(0, a) + '{ vec2 g=fract(shadowCoord.xy*shadowMapSize),b0=(floor(shadowCoord.xy*shadowMapSize)+.5)*texelSize; vec3 X=vec3(.5*(1.-g.x)*(1.-g.x),.75-(g.x-.5)*(g.x-.5),.5*g.x*g.x),Y=vec3(.5*(1.-g.y)*(1.-g.y),.75-(g.y-.5)*(g.y-.5),.5*g.y*g.y); vec2 q=texelSize*1.35; float z=shadowCoord.z; vec4 c4=vec4(texture2DCompare(shadowMap,b0-q,z),texture2DCompare(shadowMap,b0+vec2(q.x,-q.y),z),texture2DCompare(shadowMap,b0+vec2(-q.x,q.y),z),texture2DCompare(shadowMap,b0+q,z)); float sm=dot(c4,vec4(1.)); if(sm<.5||sm>3.5)shadow=sm*.25; else shadow=Y.x*(X.x*c4.x+X.y*texture2DCompare(shadowMap,b0-vec2(0.,q.y),z)+X.z*c4.y)+Y.y*(X.x*texture2DCompare(shadowMap,b0-vec2(q.x,0.),z)+X.y*texture2DCompare(shadowMap,b0,z)+X.z*texture2DCompare(shadowMap,b0+vec2(q.x,0.),z))+Y.z*(X.x*c4.z+X.y*texture2DCompare(shadowMap,b0+vec2(0.,q.y),z)+X.z*c4.w); }' + c[k].slice(b + 14); }
  // une pente à l'ombre d'elle-même ne reçoit pas l'ombre d'un arbre planté derrière la colline
  { const c = T3.ShaderChunk, k = 'lights_fragment_begin'; c[k] = c[k].replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (getShadow\( directionalShadowMap[^;]*) : 1\.0;/, (m, g) => `\n#ifdef CUIT\ndirectLight.color *= cOK>.5 ? cS : (( directLight.visible && receiveShadow ) ? ${g} : 1.0);\n#else\ndirectLight.color *= ( directLight.visible && receiveShadow ) ? mix( 1.0, ${g}, smoothstep( -.02, .22, dot( geometryNormal, directLight.direction ) ) ) : 1.0;\n#endif\n`); if (window.TEST) window.OMB = c[k].includes('smoothstep( -.02'); }
  const R = new T3.WebGLRenderer({ canvas, antialias: !LEGER, powerPreference: 'high-performance' }); R.debug.checkShaderErrors = !!window.TEST;
  R.toneMapping = T3.NoToneMapping; R.autoClear = false; R.shadowMap.enabled = true; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; R.shadowMap.type = T3.PCFSoftShadowMap; 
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
  const ramp = new T3.DataTexture(new Uint8Array(64), 64, 1, T3.RedFormat), encres = [];
  // deux rendus : « doux » (lumière enveloppante, lueurs) et « bd » (deux tons, traits d'encre)
  let style = 'doux'; function rendu(s) { style = s; const d = s !== 'bd'; for (let i = 0; i < 64; i++) ramp.image.data[i] = d ? 255 * Math.pow(smooth(.3, 1, i / 63), .85) : i < 32 ? 0 : i < 40 ? 120 : 255; ramp.minFilter = ramp.magFilter = d ? T3.LinearFilter : T3.NearestFilter; ramp.needsUpdate = true; LK.lkC.value = d ? 1 : 0; for (const m of encres) m.visible = !d; document.body.dataset.rendu = s; } rendu('doux');
  // étalonnage : ombres plus profondes, couleurs plus franches (moins fort la nuit et à la pêche)
  const ETAL = 'vec3 etal(vec3 q,float k){ vec3 s=sqrt(clamp(q,0.,1.)); s=mix(s,s*s*(3.-2.*s),.66)*.95; float l=dot(s,vec3(.3,.55,.15)); s=max(vec3(0.),mix(vec3(l),s,1.1)); return mix(q,s*s,k); }', FORCE = 'lkC*(.55+.45*lkN)*(1.-lkE*.72)';
  const ZERO = { value: 0 };
  // la trame du monde, comme en impression : motifs réguliers, alignés. rouge : points, vert : lignes en biais, bleu : vaguelettes, alpha : petites croix
  // FIN et MARQUE : le réglage choisi dans l'essai de style. uPj : (vue, force, finesse)
  const FIN = 1.2, MARQUE = .9; LK.uMo.value = (() => {
    const N = 256, M = 8, c = N / M, D = new Uint8Array(N * N * 4), b = (d, r) => 255 * clamp((r - d) / 1.6 + .5, 0, 1), mod = (a, n) => ((a % n) + n) % n;
    for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k += 4) { const x = i + .5, y = j + .5, u = mod(x, c) - c / 2, v = mod(y, c) - c / 2, u2 = mod(x + c / 2, c) - c / 2, v2 = mod(y + c / 2, c) - c / 2;
      D[k] = b(Math.min(Math.hypot(u, v), Math.hypot(u2, v2)), 5.4); D[k + 1] = b(Math.abs(mod(x + y, c) - c / 2) * .7071, 3); D[k + 2] = b(Math.abs(mod(y + Math.sin(x / (c * 2) * Math.PI * 2) * 5, c) - c / 2) * .85, 3);
      D[k + 3] = b(Math.floor(x / c) + Math.floor(y / c) & 1 ? 99 : Math.min(Math.max(Math.abs(u) - 8, Math.abs(v)), Math.max(Math.abs(v) - 8, Math.abs(u))), 2.6); }
    const t = new T3.DataTexture(D, N, N, T3.RGBAFormat); t.wrapS = t.wrapT = T3.RepeatWrapping; t.magFilter = T3.LinearFilter; t.minFilter = T3.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();
  const TRM = 'uniform sampler2D uMo;uniform vec3 uPj;vec2 trm(vec3 p,float s){return (uPj.x<.5?vec2(p.x,p.y*.697-p.z*.717):vec2(p.x+p.z*.35*(1.-s),mix(p.y,p.z,s)))*uPj.z;}';
  // la taille du motif suit le zoom par paliers de deux ; il s'efface un instant au changement de palier
  let recul = 40; function trame() { const p = LK.uPj.value; if (style === 'bd') { p.y = 0; return; } if (document.body.dataset.mode === 'peche') { p.set(1, MARQUE, 1.5 * FIN); return; }
    const o = Math.log2(Math.max(1, recul) / 50), n = Math.max(0, Math.round(o)), h = Math.abs(o - n); p.set(0, MARQUE * (o < .4 ? 1 : 1 - smooth(.42, .5, h) * .7) * smooth(6, 30, LK.lkD.value) * (1 - smooth(500, 1000, recul)), .385 * FIN * 2 ** -n); }
  function air(m, o = {}) {
    m.onBeforeCompile = s => {
      s.uniforms.uT = time; s.uniforms.uH = o.u && o.u.uH || ZERO; s.uniforms.uInk = { value: o.ink || 0 }; s.uniforms.uFog = { value: o.fog ?? .0019 }; s.uniforms.uW = { value: waves }; s.uniforms.uPx = px; Object.assign(s.uniforms, o.u || {}, LK, o.u && o.u.uP ? { lkG: { value: 0 }, lkSn: { value: 0 } } : {});
      s.vertexShader = 'varying vec3 vWP,vMP;varying float vUp;uniform float uT,lkI,uInk,lkD;uniform vec2 uPx;uniform vec3 lkJ;' + (o.vh || '') + '\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvUp=normal.y;\n' + (o.v || ''))
        .replace('#include <project_vertex>', `vec4 wP=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        wP=instanceMatrix*wP;
        #endif
        vWP=(modelMatrix*wP).xyz; vMP=position; // la trame tient à l'objet : elle ne glisse pas quand il bouge
        #ifdef USE_INSTANCING
        vMP=(instanceMatrix*vec4(position,1.)).xyz;
        #endif
        vMP*=length(modelMatrix[1].xyz);
        #include <project_vertex>
        ${o.ink ? `vec3 iN=normal;
        #ifdef USE_SKINNING
        iN=objectNormal;
        #endif
        #ifdef USE_INSTANCING
        iN=mat3(instanceMatrix)*iN;
        #endif
        iN=normalize(normalMatrix*iN); gl_Position.xy+=iN.xy*uPx*gl_Position.w*lkI*uInk*clamp(9./max(1.,gl_Position.w-lkD),.16,1.);` : ''}`);
      s.fragmentShader = TRM + 'varying vec3 vWP,vMP;varying float vUp;uniform float uH,uT,uFog,lkD,lkN,lkF,lkG,lkSn,lkC,lkE,lkDot,lkSat,lkPx;uniform vec3 lkA,lkB,lkW,lkG0,lkG1,kWarm,kSd;uniform vec4 lkP[4];uniform vec3 lkQ[4];uniform sampler2D uW;' + ETAL + (o.fh || '') + '\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat sN=1.,cOK=0.,cS=1.;\n' + (o.f || ''))
        .replace('#include <color_fragment>', `#include <color_fragment>
if(cOK<.5){vec3 q=diffuseColor.rgb;float gr=smoothstep(.02,.07,q.g-max(q.r,q.b)*.98)*step(.12,vWP.y)*step(5.,distance(vWP,cameraPosition));diffuseColor.rgb=mix(q,mix(lkG0,lkG1,smoothstep(.03,.42,dot(q,vec3(.3,.6,.1)))),gr*lkG);if(lkSn>0.){float s0=.36+.3*(texture2D(uW,vWP.xz*.09).z-.5),sn=smoothstep(s0-.09*lkC-.001,s0+.09*lkC,vUp)*step(.1,vWP.y)*max(step(6.,distance(vWP,cameraPosition)),step(vWP.y,1.4));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.),sn*sN*lkSn*smoothstep(150.,90.,distance(vWP.xz,vec2(-75.,-215.))));}}`)
        
        .replace('#include <colorspace_fragment>', `#include <colorspace_fragment>
        ${o.ink ? '' : `if(uH>0.){ vec2 hp=gl_FragCoord.xy/lkPx; float hq=hp.x*.011+hp.y*.017+vUp*.55+uT*.3; vec3 hc=.5+.5*cos(6.283*(vec3(0.,.33,.67)+hq)); float hl=dot(gl_FragColor.rgb,vec3(.3,.59,.11)); gl_FragColor.rgb=mix(gl_FragColor.rgb,hc*(.45+hl*.85)+.06,uH*.62); float hb=fract(hq*.9); gl_FragColor.rgb+=vec3(.5)*smoothstep(.47,.5,hb)*smoothstep(.56,.53,hb)*uH; vec2 hg=floor(hp/7.); float hs=fract(sin(dot(hg,vec2(12.9,78.2)))*43758.5); gl_FragColor.rgb+=step(.955,hs)*step(length(fract(hp/7.)-.5),.32)*(.5+.5*sin(uT*5.+hs*400.))*uH*.8; }`}
        ${o.ink ? '' : `{ vec3 q=gl_FragColor.rgb; float l=dot(q,vec3(.3,.59,.11)),D=distance(vWP,cameraPosition); q=max(vec3(0.),mix(vec3(l),q,lkSat)); if(lkC<1.){vec2 p=mat2(.707,-.707,.707,.707)*gl_FragCoord.xy/(lkPx*4.4); float k=clamp((lkDot-l)*1.3,0.,.5)*(1.-lkC)*(1.-smoothstep(7.,22.,D)); q=mix(q,q*vec3(.56,.47,.66),smoothstep(k+.07,k-.07,length(fract(p)-.5))*step(.04,k)); } gl_FragColor.rgb=q; }`}`)
        .replace('#include <tonemapping_fragment>', `#ifdef TOON
        if(lkC>0.){ vec3 al=diffuseColor.rgb;float eclat=dot(gl_FragColor.rgb,vec3(.3,.6,.1))/max(.004,dot(al,vec3(.3,.6,.1)));vec3 gV=normalize(vViewPosition); float lm=dot(gl_FragColor.rgb,vec3(.3,.6,.1)),fr=pow(1.-clamp(dot(normal,gV),0.,1.),3.);
          vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz; float ny=dot(normal,up);
          gl_FragColor.rgb+=al*mix(lkG1*vec3(1.1,1.,.7),vec3(.9,.75,.5),.35)*(.5-.5*ny)*.34*(1.-lkE*.7)*(1.-lkSn*.6); // la lumière rebondit du sol
          gl_FragColor.rgb+=lkB*fr*(.35+.65*max(ny,0.))*.2; // liseré de ciel
          #ifndef CUIT
          { vec3 sd=normalize((viewMatrix*vec4(normalize(kSd*vec3(1.,1.,1.)+vec3(0.,.5,0.)),0.)).xyz); float sp=pow(max(dot(normal,normalize(sd+gV)),0.),26.); gl_FragColor.rgb+=mix(vec3(1.),lkB,.3)*sp*.2*lm*2.2*(1.-lkSn*.5); } // vernis de jouet
          #endif
          for(int i=0;i<4;i++){ if(lkP[i].w<=.02)break; vec3 ld=lkP[i].xyz-vWP; float d2=dot(ld,ld); if(d2>196.)continue; ld=(viewMatrix*vec4(normalize(ld),0.)).xyz; gl_FragColor.rgb+=(al*.9+.02)*lkQ[i]*lkP[i].w*(.35+.65*clamp(dot(normal,ld)*.6+.4,0.,1.))/(1.+d2*.16)*smoothstep(196.,60.,d2); }
          ${o.mo === 0 ? '' : `if(uPj.y>.01){ vec4 mg=texture2D(uMo,trm(vMP,smoothstep(.5,.8,vUp)),-.6); vec3 r=sqrt(max(al,0.)); float mx=max(r.r,max(r.g,r.b)),st=(mx-min(r.r,min(r.g,r.b)))/max(mx,.01);
            float mt=st<.2?(mx>.72?mg.a*.7:mg.g*.7)${o.cuit ? '' : ':r.b>r.r*1.05&&r.b>r.g*.62?mg.b'}:r.g>r.r*.97?mg.r:st<.5&&mx>.8?mg.b*.8:mg.g*.75; gl_FragColor.rgb*=1.-(.2+.24*smoothstep(1.,.35,eclat))*mt*uPj.y; } // ton sur ton, plus marqué dans l'ombre`}
        }
        #endif
        ${o.e || ''}
        { float lu=dot(gl_FragColor.rgb,vec3(.3,.6,.1)); gl_FragColor.rgb=max(vec3(0.),mix(vec3(lu),gl_FragColor.rgb,mix(1.13,1.02,lkC)))*1.04; if(lkC>0.){ vec3 q=gl_FragColor.rgb; q=mix(q,q*vec3(1.05,1.,.93),smoothstep(.05,.5,lu)); q+=vec3(.012,.012,.026)*(1.-smoothstep(0.,.16,lu)); q*=mix(vec3(1.),vec3(.8,.88,.98)*(.86+.14*smoothstep(.45,.95,lu)),lkSn*smoothstep(.25,.6,lu)); gl_FragColor.rgb=q/(1.+max(vec3(0.),q-.62)*.55); } vec3 vd=vWP-cameraPosition; float D=length(vd); vd/=D;
        if(vWP.y<0.&&cameraPosition.y>0.){ float a=texture2D(uW,vWP.xz*.1+uT*.012).z,b=texture2D(uW,vWP.xz*.083-uT*.014+.4).z; float ca=smoothstep(.045,.025,abs(a+b-1.)); float pth=-vWP.y/max(-vd.y,.16)-vWP.y;
          gl_FragColor.rgb+=ca*.13*exp(vWP.y*.8); vec3 ab=exp(-pth*vec3(.52,.2,.16)); gl_FragColor.rgb=gl_FragColor.rgb*ab+lkW*(1.-ab); }
        if(lkN>0.&&vWP.y>-1.){ float cn=texture2D(uW,vWP.xz*.0042+vec2(uT*.0016,uT*.0007)).z; gl_FragColor.rgb*=mix(vec3(1.),vec3(.7,.76,.9),smoothstep(.6-lkC*.07,.615+lkC*.05,cn)*lkN); }
        float fg=1.-exp(-max(0.,D-14.-lkD)*lkF*uFog); gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(lkA,lkB,smoothstep(-.02,.2,-vd.y+.12)),fg); gl_FragColor.rgb=etal(gl_FragColor.rgb,${FORCE}); }
        #include <tonemapping_fragment>`);
      if (o.z) s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + o.z); if (o.cuit) s.fragmentShader = '#define CUIT\n' + s.fragmentShader;
    };
    m.customProgramCacheKey = () => (o.v || '') + (o.f || '') + (o.e || '') + (o.z || '') + (o.cuit ? 'cuit' : '') + (o.mo === 0 ? 'uni' : '') + (o.ink ? 'encre' : ''); return m;
  }
  const lam = (o, a) => air(new T3.MeshToonMaterial({ gradientMap: ramp, ...o }), a);
  // contour à l'encre : la même forme, retournée et gonflée
  const INK = '#16213f', inkC = C(INK); const inkM = {}; const inkMat = (w = 2.4, v = '', o = {}) => { const k = w + v; if (!o.u && inkM[k]) return inkM[k]; const m = air(new T3.MeshBasicMaterial({ side: T3.BackSide }), { ink: w, v, ...o }); m.color = inkC; encres.push(m); m.visible = style === 'bd'; if (!o.u) inkM[k] = m; return m; };
  const softs = new WeakMap(); function soft(g) { let G = softs.get(g); if (!G) softs.set(g, G = soft_(g)); return G; }
  function soft_(g) { const p = g.attributes.position, n = g.attributes.normal, map = {}, N = new Float32Array(p.count * 3), key = i => Math.round(p.getX(i) * 2e3) + ',' + Math.round(p.getY(i) * 2e3) + ',' + Math.round(p.getZ(i) * 2e3); for (let i = 0; i < p.count; i++) { const k = map[key(i)] ||= new V3(); k.x += n.getX(i); k.y += n.getY(i); k.z += n.getZ(i); } for (let i = 0; i < p.count; i++) { const k = map[key(i)], l = k.length() || 1; N[i * 3] = k.x / l; N[i * 3 + 1] = k.y / l; N[i * 3 + 2] = k.z / l; } const G = new T3.BufferGeometry(); G.setAttribute('position', p); G.setAttribute('normal', new T3.BufferAttribute(N, 3)); if (g.index) G.setIndex(g.index); return G; }
  const ink = (o, w, v, u) => { const g = o.isSkinnedMesh || o.userData.live ? o.geometry : soft(o.geometry); let k; if (o.isSkinnedMesh) { k = new T3.SkinnedMesh(g, inkMat(w, v, u)); k.bind(o.skeleton, o.bindMatrix); } else k = new T3.Mesh(g, inkMat(w, v, u)); k.frustumCulled = o.frustumCulled; o.add(k); return o; };
  const add = (g, m, sh = 3, w = 0) => { const o = new T3.Mesh(g, m); o.castShadow = !!(sh & 1); o.receiveShadow = !!(sh & 2); if (w) ink(o, w); scene.add(o); return o; };
  const creux = (g, f) => { const p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) { const k = f(p.getX(i), p.getY(i), p.getZ(i)); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); } return g; };

  // ---------- lumière ----------
  const sun = new T3.DirectionalLight('#fff0c9', 2.15); sun.position.copy(SUN).multiplyScalar(90).add(new V3(-6, 0, -18)); sun.target.position.set(-6, 0, -18);
  const sunD = SUN.clone(); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -42, right: 42, top: 38, bottom: -38, near: 10, far: 190 }); sun.shadow.mapSize.setScalar(LEGER ? 1024 : 2048); sun.shadow.bias = -.0015; sun.shadow.normalBias = .07;
  scene.add(sun, sun.target, new T3.HemisphereLight('#cfe6ff', '#8f93d2', 1.8));
  const s2 = new T3.DirectionalLight('#fff0c9', 1.9); hands.add(s2, s2.target, new T3.HemisphereLight('#d9ecff', '#9a8fd0', 1.8));

  // ---------- ciel : dégradé et gros nuages ronds ----------
  const sky = new T3.Mesh(new T3.SphereGeometry(900, 40, 24), new T3.ShaderMaterial({ side: T3.BackSide, depthWrite: false, uniforms: { t: time, ...LK }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform float t,kWa,kCl,kSz,kSt,lkC;uniform vec3 kTop,kHor,kWarm,kLit,kSh,kSc,kSd;float h(float n){return fract(sin(n*127.1)*43758.5453);}
    vec2 cloud(vec2 p,float w,float s,float yb,float sp){p.x+=t*sp;float id=floor(p.x/w);vec2 r=vec2(0.);for(int k=-1;k<=1;k++){float i=id+float(k),z=mod(i,floor(6.2832/w+.5))*7.3+s;if(h(z)<.3)continue;vec2 c=vec2((i+.5+(h(z+1.)-.5)*.5)*w,yb+(h(z+2.)-.4)*w*.42);float sc=w*(.1+.11*h(z+3.));if(abs(p.x-c.x)>sc*2.42||p.y<c.y-sc*.16||p.y>c.y+sc*1.3)continue;for(int j=0;j<6;j++){float q=float(j),x=(q-2.5)*.62;vec2 o=c+vec2(x,(1.-x*x*.32)*.42*h(z+q*3.1+5.))*sc;float R=sc*(.52+.34*h(z+q+9.)-abs(x)*.12);vec2 e=p-o;float f=length(e);if(f<R&&p.y>c.y-sc*.16){r.x=max(r.x,mix(1.,smoothstep(0.,.34,1.-f/R)*smoothstep(-.16,.12,(p.y-c.y)/sc),lkC));r.y=max(r.y,mix(step(length(e-vec2(-.13,.2)*R),R*.9)*.55+step(length(e-vec2(-.24,.36)*R),R*.74)*.45,smoothstep(1.25,.15,length(e-vec2(-.25,.45)*R)/R),lkC));}}}return r;}
    void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(kHor,kTop,smoothstep(0.,.75,y));c=mix(c,kWarm,smoothstep(.2,-.02,y)*kWa);
 if(kSt>0.){vec2 g=vec2(atan(v.x,-v.z),y)*34.;vec2 i=floor(g),f=fract(g)-.5;float r=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5);vec2 o=vec2(fract(r*17.),fract(r*31.))-.5;float d=length(f-o*.7);c+=vec3(1.,.96,.85)*step(.72,r)*step(d,.045+.06*fract(r*53.))*kSt;}
 float s=dot(v,kSd);float w=(1.-s)/kSz;c=mix(c,kSc,smoothstep(.022,.02,w)*.35);c=mix(c,kSc,smoothstep(.0105,.0095,w));
    vec2 p=vec2(atan(v.x,-v.z),asin(clamp(y,-1.,1.)));vec2 a=cloud(p,.418879,31.,.2,.0008);c=mix(c,mix(kSh,kLit,a.y*.8),a.x*.8*kCl);a=cloud(p,.897598,4.,.46,.0016);c=mix(c,mix(kSh,kLit,a.y),a.x*kCl);gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` })); sky.renderOrder = 10; sky.frustumCulled = false; scene.add(sky);

  function merge(l) { let n = 0, m = 0; l = l.map(g => g.index ? g : (g.setIndex([...Array(g.attributes.position.count).keys()]), g)); l.forEach(g => { n += g.attributes.position.count; m += g.index.count; }); const G = new T3.BufferGeometry(), I = new Uint32Array(m); for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(n * s); let o = 0; l.forEach(g => { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; }); G.setAttribute(k, new T3.BufferAttribute(a, s)); } let o = 0, b = 0; l.forEach(g => { for (let i = 0; i < g.index.count; i++) I[o++] = g.index.array[i] + b; b += g.attributes.position.count; }); G.setIndex(new T3.BufferAttribute(I, 1)); return G; }


  // ---------- forêt en choux ----------
  const M4 = new T3.Matrix4(), Q = new T3.Quaternion(), Eu = new T3.Euler();
  const inst = (g, m, list, sh = 3, w = 0, v) => { const mk = (g, m) => { const o = new T3.InstancedMesh(g, m, list.length); list.forEach((a, i) => { M4.compose(new V3(a[0], a[1], a[2]), Q.setFromEuler(Eu.set(a[5] || 0, a[4] || 0, a[6] || 0)), a[3].isVector3 ? a[3] : new V3(a[3], a[3], a[3])); o.setMatrixAt(i, M4); if (a[7] && m.type !== 'MeshBasicMaterial') o.setColorAt(i, a[7]); }); o.frustumCulled = false; scene.add(o); return o; }; const o = mk(g, m); o.castShadow = !!(sh & 1); o.receiveShadow = !!(sh & 2); if (w) o.userData.ink = mk(soft(g), inkMat(w, v)); return o; };
  const vcol = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = f(p.getX(i), p.getY(i), p.getZ(i)); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new T3.BufferAttribute(c, 3)); return g; };
  function mergeC(l) { const g = merge(l), n = g.attributes.position.count, c = new Float32Array(n * 3); let o = 0; l.forEach(q => { c.set(q.attributes.color.array, o); o += q.attributes.color.array.length; }); g.setAttribute('color', new T3.BufferAttribute(c, 3)); return g; }
  const TR = C('#a5602f'), white = C('#fff');
  function pine(n, fat, S = 14) { // jupes festonnées empilées
    const l = [], t = new T3.CylinderGeometry(.035, .055, .3, 7); t.translate(0, .12, 0); l.push(vcol(t, () => TR));
    for (let i = 0; i < n; i++) { const q = i / (n - 1), r = fat * (1 - q * .62), y = .17 + q * .56, h = .3 * (1 - q * .1), P = [], I = [], U = []; P.push(0, y + h, 0); U.push(0, 0); for (const [k, yy] of [[.36, .52], [1, 0], [.78, -.012], [.3, .03]]) for (let j = 0; j < S; j++) { const a = (j + i * .5) / S * 6.28318, w = k * r * (j % 2 ? .8 : 1.06); P.push(Math.cos(a) * w, y + yy * h - (k > .7 && j % 2 == 0 ? .022 : 0), Math.sin(a) * w); U.push(0, 0); } for (let j = 0; j < S; j++) { const j2 = (j + 1) % S; I.push(0, 1 + j2, 1 + j); for (let k = 0; k < 3; k++) { const a = 1 + k * S + j, b = 1 + k * S + j2, c = a + S, d = b + S; I.push(a, b, c, b, d, c); } } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(U, 2)); g.setIndex(I); g.rotateX((sr() - .5) * .08); g.computeVertexNormals(); vcol(g, (x, yy, z) => Math.hypot(x, z) > r * .74 ? white : C('#d6e6d8')); l.push(g); }
    return creux(mergeC(l), (x, y, z) => { const q = clamp(Math.hypot(x, z) / (fat * (1.02 - clamp((y - .17) / .56, 0, 1) * .55)), 0, 1); return y < .16 ? .8 : .5 + .5 * q * q + .16 * y; });
  }
  function puff(det = 2, nb = 7) { const l = [], t = new T3.CylinderGeometry(.04, .065, .5, 7); t.translate(0, .22, 0); l.push(vcol(t, () => TR)); for (const [x, y, z, r] of [[0, .7, 0, .27], [-.2, .56, .05, .2], [.21, .58, -.02, .21], [.05, .53, .2, .19], [-.05, .55, -.2, .19], [.12, .82, .06, .17], [-.13, .82, -.02, .16]].slice(0, nb)) { const g = new T3.IcosahedronGeometry(r, det); g.scale(1, .88, 1); g.translate(x, y, z); l.push(vcol(g, () => white)); } return creux(mergeC(l), (x, y, z) => y < .34 ? .8 : .56 + .52 * smooth(.32, .95, y)); }
  // formes de la nature, semées par ile.js
  const tuft = (n, w, h) => { const P = [], I = [], N = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283, x = Math.cos(a) * .16, z = Math.sin(a) * .16, k = h * (.7 + (i * 37 % 10) * .05), dx = -Math.sin(a) * w, dz = Math.cos(a) * w, b = P.length / 3; P.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x * 2.2 - dx * .7, k * .6, z * 2.2 - dz * .7, x * 2.2 + dx * .7, k * .6, z * 2.2 + dz * .7, x * 4, k, z * 4); I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4); for (let j = 0; j < 5; j++) N.push(0, 1, 0); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; }
  const pet = n => { const l = []; for (let i = 0; i < n; i++) { const p = new T3.SphereGeometry(.5, 5, 3); p.scale(.5, .16, .9); p.translate(0, 0, .5); p.rotateX(-.35); p.rotateY(i / n * 6.283); l.push(p); } return merge(l); }
  const rocher = i => { seed = 31 + i * 17;  const g = new T3.IcosahedronGeometry(1, 2), p = g.attributes.position, o = sr() * 50; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .8 + noise(x * 1.5 + o, y * 1.5 + z * 1.5 + o) * .42; p.setXYZ(i, x * k, Math.max(-.6, y * k), z * k); } const q = soft(g); q.setAttribute('uv', g.attributes.uv); return q; };
  {
    // nénuphars dodus du lac du départ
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
  let CAMPING;
  {
    const g = new T3.Group(), put = (q, c, w = 2.6, o) => { const x = new T3.Mesh(q, lam({ color: c, ...o })); x.castShadow = x.receiveShadow = true; if (w) ink(x, w); g.add(x); return x; };
    const sh = new T3.Shape(); sh.moveTo(-2.6, .45); sh.lineTo(3, .45); sh.quadraticCurveTo(3.45, .5, 3.42, .95); sh.quadraticCurveTo(3.4, 1.4, 2.7, 1.46); sh.lineTo(2.25, 2.1); sh.quadraticCurveTo(3, 2.05, 3, 2.6); sh.quadraticCurveTo(2.95, 3.2, 2.2, 3.18); sh.lineTo(-2.2, 3.18); sh.quadraticCurveTo(-3, 3.18, -3, 2.5); sh.lineTo(-3, 1); sh.quadraticCurveTo(-3, .45, -2.6, .45);
    const e = new T3.ExtrudeGeometry(sh, { depth: 1.9, bevelSize: .12, bevelThickness: .12, bevelSegments: 3, curveSegments: 7 }); e.translate(0, 0, -.95); put(e, '#fff4d8'); put(box(6.18, .34, 2.17, .1, 1.1, 0), '#ff7a3c', 0); put(box(6.2, .1, 2.18, .1, .84, 0), '#28b7a8', 0);
    put(merge([box(1.2, .66, 2.2, -1.75, 2.05, 0), box(.95, .66, 2.2, .8, 2.05, 0), box(.7, .42, 2.2, 2.25, 2.68, 0)]), '#8fe3f5', 2); put(box(.72, 1.62, .08, -.45, 1.42, 1.08), '#28b7a8', 2); put(box(.4, .42, .1, -.45, 1.92, 1.09), '#ffe27a', 1.6);
    put(merge([-1.75, 2.05].flatMap(x => [1, -1].map(s => cyl(.48, .48, .3, x, .46, s * .96, 20, Math.PI / 2)))), '#2b3050'); put(merge([-1.75, 2.05].map(x => cyl(.24, .24, .32, x, .46, .98, 14, Math.PI / 2))), '#fff4d8', 1.6); put(new T3.SphereGeometry(.17, 12, 8).translate(3.3, .98, .75), '#ffe27a', 2);
    const aw = paint(128, 16, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff' : '#ff5a4a'; c.fillRect(i * 16, 0, 16, h); } }); const a = put(new T3.BoxGeometry(3.2, .07, 1.8), '#fff', 2.4, { map: aw }); a.rotation.x = .24; a.position.set(-.6, 2.62, 1.95); put(merge([cyl(.04, .04, 2.4, -2.1, 1.2, 2.75), cyl(.04, .04, 2.4, .9, 1.2, 2.75)]), '#fff4d8', 2); put(merge([box(1.5, .34, .9, -1.2, 3.42, 0), box(.9, .24, .7, .8, 3.36, 0)]), '#28b7a8', 2.4);
    for (const [x, c] of [[-1.5, '#ff5a9a'], [.2, '#ffc42e']]) put(merge([box(.6, .08, .55, x, .44, 2.5), box(.6, .66, .08, x, .78, 2.22, 0, -.2), box(.06, .44, .06, x - .24, .21, 2.7), box(.06, .44, .06, x + .24, .21, 2.7), box(.06, .44, .06, x - .24, .21, 2.3), box(.06, .44, .06, x + .24, .21, 2.3)]), c, 2);
    ['#ff5a4a', '#ffd23f', '#3fd0c0', '#ff8ad0'].forEach((c, k) => { const lp = []; for (let i = k; i < 11; i += 4) { const s = new T3.SphereGeometry(.08, 8, 6), t = i / 10; s.translate(-2.1 + t * 3, 2.36 - Math.sin(t * Math.PI) * .26, 2.78); lp.push(s); } g.add(ink(new T3.Mesh(merge(lp), new T3.MeshBasicMaterial({ color: c })), 1.6)); });
    g.position.set(-27.5, ground(-27.5, -30.5) - .06, -30.5); g.rotation.y = .5; g.scale.setScalar(1.12); scene.add(g); CAMPING = g.clone(); CAMPING.position.set(8.2, ground(8.2, 13.6) - .06, 13.6); CAMPING.rotation.y = -1.42; scene.add(CAMPING);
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

  // distance aux rives, aux rochers et aux poteaux, pour l'écume : une fenêtre autour du joueur, refaite ligne à ligne quand il s'éloigne
  const BN = 200, BS = 150, bt = [0, 1].map(() => { const t = new T3.DataTexture(new Uint8Array(BN * BN), BN, BN, T3.RedFormat); t.minFilter = t.magFilter = T3.LinearFilter; return t; }), bc = { value: new V3(1e6, 1e6, BS) }, rv = { x: 1e6, z: 1e6, j: BN, k: 0 }, POTEAUX = [[-1.16, DZ + .2, .1], [1.16, DZ + .2, .1]];
  function rive(n) { const d = bt[rv.k].image.data; while (n-- > 0 && rv.j < BN) { const j = rv.j++, z = rv.z + ((j + .5) / BN - .5) * BS; for (let i = 0; i < BN; i++) { const x = rv.x + ((i + .5) / BN - .5) * BS; d[j * BN + i] = clamp(lake(x, z) / 5 * 255, 0, 255); } if (rv.j === BN) { for (const r of rocks) { const u = (r[0] - rv.x) / BS + .5, v = (r[1] - rv.z) / BS + .5; if (u < 0 || v < 0 || u > 1 || v > 1) continue; const q = Math.ceil((r[2] + 5) / BS * BN), a = u * BN | 0, b = v * BN | 0; for (let y = Math.max(0, b - q); y < Math.min(BN, b + q); y++) for (let i = Math.max(0, a - q); i < Math.min(BN, a + q); i++) { const e = Math.hypot(rv.x + ((i + .5) / BN - .5) * BS - r[0], rv.z + ((y + .5) / BN - .5) * BS - r[1]) - r[2] * 1.05, k = y * BN + i; d[k] = Math.min(d[k], clamp(e / 5 * 255, 0, 255)); } } bt[rv.k].needsUpdate = true; wm.uniforms.B.value = bt[rv.k]; bc.value.set(rv.x, rv.z, BS); } } }
  function suivre(x, z) { // eau, soleil et rive accompagnent le joueur
    water.position.x = x; water.position.z = z; const g = 84 / sun.shadow.mapSize.x * 4, sx = Math.round(x / g) * g, sz = Math.round(z / g) * g; sun.target.position.set(sx, 0, sz); sun.position.copy(sunD).multiplyScalar(90).add(sun.target.position); sun.target.updateMatrixWorld();
    if (rv.j < BN) rive(7); else if (Math.hypot(x - bc.value.x, z - bc.value.y) > 26) { rv.k ^= 1; rv.x = x; rv.z = z; rv.j = 0; if (bc.value.x > 1e5) rive(BN); }
  }
  const wm = new T3.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor, uniforms: { t: time, N: { value: waves }, E: { value: refl.texture }, S: { value: null }, sc: simC, B: { value: bt[0] }, bc: bc, ...LK },
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;uniform float t;uniform sampler2D N,S,B;uniform samplerCube E;uniform vec2 sc;uniform vec3 bc;uniform vec3 lkFo,lkLi,lkRt,lkW,lkA,lkB;uniform float lkD,lkN,lkC,lkE;uniform vec3 kSd,kSc;${ETAL}
    #include <common>
    ${TRM.replace('uniform sampler2D uMo;', 'uniform sampler2D uMo;')}
    void main(){vec3 V=cameraPosition-w;float D=length(V);V/=D;D=max(2.,D-lkD);vec2 q=w.xz;
    float fl=(1.-.88*smoothstep(9.,34.,D))/(1.+D*.045);vec2 a=texture2D(N,q*.011+t*vec2(.004,.003)).rg+texture2D(N,q*.027-t*vec2(.005,-.006)).rg*.6-.8;a*=fl;vec2 n=a*.1;
    vec2 u=(q-sc)/${SZ}.+.5;float foam=0.,crest=0.,dk=0.;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float e=1./${SN}.;vec4 s=texture2D(S,u);vec2 g=vec2(texture2D(S,u+vec2(e,0.)).r-texture2D(S,u-vec2(e,0.)).r,texture2D(S,u+vec2(0.,e)).r-texture2D(S,u-vec2(0.,e)).r);n-=clamp(g*1.2,-1.,1.);foam=s.b;float av=.25*(texture2D(S,u+vec2(e*5.,0.)).r+texture2D(S,u-vec2(e*5.,0.)).r+texture2D(S,u+vec2(0.,e*5.)).r+texture2D(S,u-vec2(0.,e*5.)).r);vec2 bd=smoothstep(vec2(0.),vec2(.26),u)*smoothstep(vec2(0.),vec2(.26),1.-u);float bk=bd.x*bd.y;n=mix(a*.09,n,bk);foam*=bk;float hp=(s.r-av)*bk;crest=smoothstep(.018,.03,hp);dk=smoothstep(-.018,-.035,hp);}
    vec3 M=normalize(vec3(n.x,1.,n.y));float c=max(dot(V,M),0.02);float F=.05+.95*pow(1.-c,3.4);F=min(F,.86);
    vec3 r=reflect(-V,M);r.y=abs(r.y)+.004;vec3 col=textureCube(E,r,4.6).rgb;col=mix(col/12.92,pow((col+.055)/1.055,vec3(2.4)),step(.04045,col))*lkRt;col=mix(col,mix(lkB,lkA,.45),smoothstep(45.,170.,D)*.9);
    vec2 bu=(q-bc.xy)/bc.z+.5;vec2 be=smoothstep(vec2(0.),vec2(.04),bu)*smoothstep(vec2(0.),vec2(.04),1.-bu);float d=mix(5.,texture2D(B,bu).r*5.,be.x*be.y),k=texture2D(N,q*.12+t*.012).z,k2=texture2D(N,q*.21-t*.016).z;
    float sq=d+(k-.5)*.7*smoothstep(1.,12.,D)-(.34+.1*sin(t*1.3))*smoothstep(-4.,14.,D);float sh=mix(step(sq,0.),smoothstep(.1,-.02,sq+(k2-.5)*.25)*.85,lkC);float l2=d-.85-(k-.5)*.9-.18*sin(t*1.1+q.x*.3);float ec=step(abs(l2),.075*smoothstep(.34,.62,k2))*.5;
    float fo=step(1.,foam*1.5+k2*.62+k*.22);vec2 g1=vec2(q.x*.045+.02*sin(q.y*.9+t*.5),q.y*.16+t*.012);float ln=texture2D(N,g1).z,ms=texture2D(N,q*.021+t*.004).z;float wd=.03*smoothstep(.52,.72,ms);float gl=step(abs(ln-.5),wd)*step(.004,wd)*step(4.5,D)*(1.-smoothstep(15.,27.,D))*(1.-lkC*.86);ec*=1.-lkC*.6;fo=mix(fo,smoothstep(.75,1.35,foam*1.5+k2*.62+k*.22)*.85,lkC);crest*=1.-lkC*.55;
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
    vec3 rc=gl_FragColor.rgb;float rl=dot(rc,vec3(.3,.59,.11))+.001,rq=rl*8.+(k-.5)*.25,rf=fract(rq);rc*=mix(1.,(floor(rq)+smoothstep(.5-.04-fwidth(rq),.5+.04+fwidth(rq),rf))/8./rl,.85*(1.-lkC));float al=F;{float aq=F*7.;al=mix(F,(floor(aq)+smoothstep(.46-fwidth(aq),.54+fwidth(aq),fract(aq)))/7.,.7*(1.-lkC));}vec3 o=rc*al;vec3 li=lkLi;o=mix(o,lkW*.9+.03,dk*.4);al=mix(al,1.,dk*.4);if(lkC>0.){vec3 rs=reflect(-V,normalize(vec3(n.x*1.6+(k-.5)*.5,1.,n.y*1.6+(k2-.5)*.5)));float sp=smoothstep(.0,1.,pow(max(dot(rs,normalize(kSd)),0.),150.))*mix(.75,.42,lkE)*smoothstep(2.5,16.,D)*smoothstep(.42,.62,texture2D(N,vec2(q.x*.5,q.y*1.3)+t*.02).z);sp*=lkC;o+=kSc*sp;al=min(1.,al+sp*.6);}float mv=texture2D(uMo,trm(vec3(w.x,0.,w.z),1.),-.6).b*uPj.y*mix(.1,.26,smoothstep(4.,.4,d))*(1.-lkE*.5);{float bo=smoothstep(2.6,.1,d)*.42*lkN*(1.-lkE*.75);o=mix(o,mix(lkW*2.2+vec3(.05,.12,.1),li,.25),bo);al=mix(al,1.,bo*.9);}o=mix(o,li,mv);al=mix(al,1.,mv*.8);float w1=max(max(crest*.8,ec),gl*.7);o=mix(o,li,w1);al=mix(al,1.,w1);float wh=max(sh,fo);gl_FragColor=vec4(mix(o,lkFo,wh),mix(al,1.,wh));if(lkN>0.){float cn=texture2D(N,q*.0042+vec2(t*.0016,t*.0007)).z+.12*(texture2D(N,q*.021+t*.002).z-.5);float cs=smoothstep(.6-lkC*.07,.615+lkC*.05,cn)*lkN*.28*(1.-smoothstep(500.,1500.,lkD));gl_FragColor=vec4(gl_FragColor.rgb*(1.-cs),1.-(1.-gl_FragColor.a)*(1.-cs));}gl_FragColor.rgb=etal(gl_FragColor.rgb/max(gl_FragColor.a,.02),${FORCE})*gl_FragColor.a;}` });
  const water = new T3.Mesh(new T3.CircleGeometry(760, 48), wm); water.rotation.x = -Math.PI / 2; water.frustumCulled = false; water.renderOrder = 5; scene.add(water);

  function bake(hide = []) {
    hide = hide.concat(PADS.poteaux, PADS.m, PADS.ink);
    const was = hide.map(o => o.visible); hide.forEach(o => { o.visible = false; }); water.visible = false; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; px.value.set(0, 0);
    const cc = new T3.CubeCamera(.1, 1500, refl); cc.position.set(EYE.x, lake(EYE.x, EYE.z) > -2 ? -EYE.y : EYE.y, EYE.z); scene.add(cc); cc.update(R, scene); scene.remove(cc); water.visible = true; hide.forEach((o, i) => { o.visible = was[i]; }); R.shadowMap.needsUpdate = true; size();
  }
  // reflets refaits en marchant : une seule face par image, sans à-coup
  let bk = null; const bakeFaire = (x, z, hide) => { if (!bk) bk = { x, z, i: 0, hide: hide.concat(PADS.poteaux, PADS.m, PADS.ink, PADS.fl, water) }; };
  function bakePas() {
    if (!bk) return 0; const c = bk.c ||= new T3.CubeCamera(.3, 1500, refl), was = bk.hide.map(o => o.visible); if (!bk.i) { c.position.set(bk.x, lake(bk.x, bk.z) > 0 ? -2.2 : ground(bk.x, bk.z) + 30, bk.z); c.coordinateSystem = R.coordinateSystem; c.updateCoordinateSystem(); c.updateMatrixWorld(true); }
    bk.hide.forEach(o => { o.visible = false; }); px.value.set(0, 0); const mm = refl.texture.generateMipmaps, au = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; refl.texture.generateMipmaps = bk.i === 5; const lod = c.children[bk.i], D = LK.lkD.value, cv = sky.visible; LK.lkD.value = Math.min(D, 40); sky.visible = true; sky.position.copy(c.position); R.setRenderTarget(refl, bk.i); R.clear(); R.render(scene, lod); R.setRenderTarget(null); LK.lkD.value = D; sky.visible = cv; refl.texture.generateMipmaps = mm; R.shadowMap.autoUpdate = au; bk.hide.forEach((o, i) => { o.visible = was[i]; }); px.value.set(2 / Wd, 2 / Hg); if (++bk.i > 5) bk = null; return 1;
  }
  // programmes graphiques : lancés tous ensemble, attendus sans figer la page
  async function prepare(dit) {
    // en rendu doux, les encres cachées ne sont pas préparées : c'est presque la moitié du travail
    const E = new Set(style === 'bd' ? [] : encres), mis = []; for (const s of [scene, hands]) s.traverse(o => { if (E.has(o.material)) { mis.push([o, o.material]); o.material = dm; } });
    R.compile(scene, cam); R.compile(hands, vcam); for (const [o, m] of mis) o.material = m;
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
    for (const f of flies) { const q = t * .5 + f.s; f.g.position.set(EYE.x + f.x + Math.sin(q) * .8 + Math.sin(q * 2.7) * .3, 1.5 + Math.sin(q * 1.9) * .35 + Math.sin(t * 7 + f.s) * .05 + Math.max(0, EYE.y - 2.55), EYE.z + f.z + Math.cos(q * .8) * 1.2); f.g.rotation.y = q + 1.6; f.a.rotation.z = -.15 + Math.abs(Math.sin(t * 11 + f.s)) * 1; f.b.rotation.z = -f.a.rotation.z; }
    pd.forEach((p, i) => { p[1] -= dt * .32; p[0] += dt * (.35 + Math.sin(t + p[3]) * .3); if (p[1] < .02) { p[1] = 6; p[0] = Math.random() * 24 - 14; } M4.compose(dqv.set(EYE.x + p[0], EYE.y - 2.55 + p[1], EYE.z + p[2]), Q.setFromEuler(Eu.set(t * 1.3 + p[3], t + p[3], t * .8)), one1); pm.setMatrixAt(i, M4); }); pm.instanceMatrix.needsUpdate = true;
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
    if (pas > 1 && m > was * .9) { dpr = best; post = !LEGER; stuck = 1; return size(); }
    if (m > 1 / 52 && post && style !== 'bd') { post = false; wait = 12; return; } if (m > 1 / 52 && dpr > low + .01) { if (!pas || m < was * .9) { was = m; pas = 0; } pas++; dpr = Math.max(low, dpr * .85); wait = 12; size(); }
  }
  function sync() { cam.updateProjectionMatrix(); cam.updateMatrixWorld(); vcam.position.copy(cam.position); vcam.quaternion.copy(cam.quaternion); vcam.updateMatrixWorld(); }
  // lueurs : l'image est recopiée en petit, floutée, puis rajoutée par-dessus en lumière
  let post = !LEGER; const PB_ = {}; function lueur() {
    if (!post || style === 'bd' || LK.lkD.value > 8 && LK.lkE.value < .3) return; // de jour vu de dessus : image nette, rien à ajouter
    const w = Math.floor(Wd * dpr), h = Math.floor(Hg * dpr); if (PB_.w !== w || PB_.h !== h) { PB_.w = w; PB_.h = h; PB_.t && PB_.t.dispose(); PB_.t = new T3.FramebufferTexture(w, h); PB_.t.minFilter = PB_.t.magFilter = T3.LinearFilter; const bw = Math.max(8, w >> 3), bh = Math.max(8, h >> 3); const tw = w / 3 | 0, th = h / 3 | 0; PB_.f ? PB_.f.forEach(r => r.setSize(tw, th)) : PB_.f = [0, 1].map(() => new T3.WebGLRenderTarget(tw, th, { depthBuffer: false })); PB_.r ? PB_.r.forEach(r => r.setSize(bw, bh)) : PB_.r = [0, 1].map(() => new T3.WebGLRenderTarget(bw, bh, { depthBuffer: false })); }
    if (!PB_.m) { const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', mk = (f, o) => new T3.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { m: { value: null }, d: { value: new T3.Vector2() }, k: { value: 0 } }, vertexShader: vs, fragmentShader: 'varying vec2 u;uniform sampler2D m;uniform vec2 d;uniform float k;' + f, ...o }); PB_.m = [mk('void main(){vec3 c=vec3(0.);for(int j=0;j<2;j++)for(int i=0;i<2;i++)c+=texture2D(m,u+(vec2(float(i),float(j))-.5)*d).rgb;c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*(smoothstep(.76,1.,l)+.04),1.);}'), mk('void main(){vec3 c=texture2D(m,u).rgb*.2;c+=(texture2D(m,u+d*1.4).rgb+texture2D(m,u-d*1.4).rgb)*.24;c+=(texture2D(m,u+d*3.3).rgb+texture2D(m,u-d*3.3).rgb)*.12;c+=(texture2D(m,u+d*5.4).rgb+texture2D(m,u-d*5.4).rgb)*.04;gl_FragColor=vec4(c,1.);}'), mk('void main(){gl_FragColor=vec4(texture2D(m,u).rgb*k,1.);}', { transparent: true, blending: T3.CustomBlending, blendSrc: T3.OneMinusDstColorFactor, blendDst: T3.OneFactor }), mk('void main(){gl_FragColor=vec4(texture2D(m,u).rgb,1.);}'), mk('void main(){float y=u.y-.47;gl_FragColor=vec4(texture2D(m,u).rgb,smoothstep(.17,.42,abs(y))*k);}', { transparent: true })]; PB_.q = new T3.Mesh(new T3.PlaneGeometry(2, 2), PB_.m[0]); PB_.q.frustumCulled = false; PB_.s = new T3.Scene(); PB_.s.add(PB_.q); }
    const [A, B] = PB_.r, [m0, m1, m2, m3, m4] = PB_.m, go = (m, t, dx, dy, to) => { m.uniforms.m.value = t; m.uniforms.d.value.set(dx, dy); PB_.q.material = m; R.setRenderTarget(to); R.render(PB_.s, quadCam); }, au = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.copyFramebufferToTexture(new T3.Vector2(0, 0), PB_.t);
    // vue de dessus : haut et bas flous, comme une photo de maquette
    if (false) { const [E, G] = PB_.f; go(m3, PB_.t, 0, 0, E); go(m1, E.texture, .62 / E.width, 0, G); go(m1, G.texture, 0, .62 / E.height, E); m4.uniforms.k.value = smooth(8, 22, LK.lkD.value); go(m4, E.texture, 0, 0, null); }
    go(m0, PB_.t, 4 / w, 4 / h, A); go(m1, A.texture, 1 / A.width, 0, B); go(m1, B.texture, 0, 1 / A.height, A); m2.uniforms.k.value = .55 + LK.lkE.value * .55; go(m2, A.texture, 0, 0, null); R.shadowMap.autoUpdate = au;
  }
  // ombres : vues de dessus elles ne bougent pas, on ne les refait que si l'on a avancé ; à la pêche, une image sur deux
  let om = 0; const omP = new V3(1e6, 0, 0), omS = new V3(); function ombres() { om++; const t = sun.target.position; if (LK.lkD.value > 8 ? omP.distanceToSquared(t) > 14 || omS.distanceToSquared(sunD) > 1e-5 : om % 2 === 0) { R.shadowMap.needsUpdate = true; omP.copy(t); omS.copy(sunD); } }
  function draw() { ombres(); trame(); LK.lkPx.value = dpr; dm.uniforms.k.value = Hg * dpr / (2 * Math.tan(cam.fov * Math.PI / 360)); sync(); sky.visible = cam.position.y < 420; sky.position.copy(cam.position); s2.position.set(-.7, .8, .75).applyQuaternion(cam.quaternion).add(cam.position); s2.target.position.copy(cam.position); R.clear();
    // les mains d'abord, tout devant : le décor caché derrière elles n'est jamais calculé ; leurs parties transparentes à la fin
    const gl = R.getContext(); if (!hands.visible) { R.render(scene, cam); return lueur(); } hands.traverse(o => { if (o.isLight) o.layers.enableAll(); else o.layers.set(o.material && o.material.transparent ? 1 : 0); });
    gl.depthRange(0, .05); const tr = LK.uPj.value.y; LK.uPj.value.y = 0; /* pas de trame sur la peau */ vcam.layers.set(0); R.render(hands, vcam); gl.depthRange(.05, 1); LK.uPj.value.y = tr; R.render(scene, cam); LK.uPj.value.y = 0; gl.depthRange(0, .05); vcam.layers.set(1); R.render(hands, vcam); gl.depthRange(0, 1); vcam.layers.enableAll(); lueur(); }
  return { set recul(d) { recul = d; }, formes: { vcol, mergeC, pine, puff, tuft, pet, rocher }, soft, suivre, rive, bakeFaire, bakePas, sunD, water, POTEAUX, wood, R, scene, hands, deco, cam, vcam, time, pads: PADS, ducks, paint, air, lam, ink, inkMat, encre: m => { encres.push(m); m.visible = style === 'bd'; return m; }, get CAMPING() { return CAMPING; }, creux, rendu, get style() { return style; }, ramp, merge, box, cyl, bucket, drop, spray, smoke, stars, crown, drip, stepSim, bake, prepare, reprise, size, lens, pace, sync, draw, loads, waves, DY, DZ, INK, fov: 66, sun, inkC, get dpr() { return dpr; }, get h() { return Hg; }, get w() { return Wd; } };
})();
