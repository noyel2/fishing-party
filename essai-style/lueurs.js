// Les matières de Mirabou : la mousse turquoise et son lichen, la mer d'étoiles, le lac rose, le lac doré, et le ciel aux deux lunes.
import { THREE, TAU, alea } from './formes.js';
import { U, OMBRE_, decorLeger, eau } from './rendu.js';
import { grainFeu } from './lave.js';
import { KP, ZP, ENV, ROSE, CHANT, BOIS_ } from './planete.js';
const PI = Math.PI, FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export function solMira(carte) {
  const m = decorLeger({ sol: 1 }); m.uniforms = { ...U, uD: { value: carte[0] }, uB: { value: carte[1] }, uZo: { value: new THREE.Vector3(...ZP) }, uNo: { value: grainFeu() } }; let F = m.fragmentShader; const rem = (a, b) => { if (!F.includes(a)) console.error('sol de Mirabou : ' + a.slice(0, 50)); F = F.replace(a, b); };
  rem('#include <packing>', OMBRE_ + '\nuniform sampler2D uNo;'); rem('vec4 M=texture2D(uMo', 'LM.r=ombP(vW);vec4 M=texture2D(uMo');
  // la mousse : turquoise et menthe, avec de grandes plaques de lichen pêche aux bords ronds
  rem('vec3 herbe=mix(vec3(.075,.25,.045),vec3(.135,.35,.055),ton);', `vec3 herbe=mix(vec3(.028,.235,.215),vec3(.075,.39,.285),ton);vec4 bm=carB(q);vec2 kp=q-vec2(${KP}.,0.);float li=0.;{vec4 na=texture2D(uNo,kp*.0235),nb=texture2D(uNo,kp*.11+na.rg*.12);float v=na.r*.66+nb.g*.3;li=smoothstep(.592-px*.05,.592+px*.05+.004,v);float lb=smoothstep(.552,.588,v)*(1.-li);
    vec3 pe=mix(vec3(.62,.245,.155),vec3(.80,.40,.20),smoothstep(.57,.70,v));herbe=mix(herbe,pe,li);herbe*=1.-.22*lb;{vec2 u=kp*1.7+na.rg*2.,i=floor(u),f=fract(u)-.5,hh=fract(sin(vec2(dot(i,vec2(12.7,31.1)),dot(i,vec2(26.9,18.3))))*437.5);float r=length(f-(hh-.5)*.55),R=.05+.13*hh.x;float s=smoothstep(R+px*1.5,R-px*1.5,r)-.7*smoothstep(R*.6+px,R*.6-px,r);herbe*=1.-li*.26*s;}}`);
  rem('vec3 sable=mix(vec3(.50,.30,.135),vec3(.80,.57,.31),smoothstep(-.05,.55,d));sable=mix(sable,mix(vec3(.60,.38,.19),vec3(.93,.69,.40),smoothstep(-.05,.9,d))', 'vec3 sable=mix(vec3(.34,.19,.46),vec3(.62,.42,.72),smoothstep(-.05,.55,d));sable=mix(sable,mix(vec3(.40,.24,.52),vec3(.76,.54,.78),smoothstep(-.05,.9,d))');
  rem('mix(vec3(.036,.15,.045),vec3(.082,.225,.05),ton)', 'mix(vec3(.020,.150,.175),vec3(.045,.245,.225),ton)');
  rem('vec4 bi=carB(q);if(q.x>98.)bi=vec4(0.);', 'vec4 bi=vec4(0.);');
  // les chemins : des coquilles pâles, posées une à une
  rem('vec3 terre=mix(vec3(.55,.34,.17)', `vec2 tu=kp*2.1+vec2(.3*sin(kp.y*1.3),.3*sin(kp.x*1.1)),tf=floor(tu);float tb=9.,tc=0.;vec2 tv=fract(tu);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),hh=fract(sin(vec2(dot(tf+o,vec2(127.1,311.7)),dot(tf+o,vec2(269.5,183.3))))*437.5);float l=length(o+.5+.30*(hh-.5)-tv);if(l<tb){tb=l;tc=hh.x;}}
    float ro=smoothstep(.50+px*2.,.42-px*2.,tb);vec3 coq=mix(mix(vec3(.90,.56,.27),vec3(.92,.42,.27),smoothstep(.35,.7,tc)),vec3(.62,.40,.72),smoothstep(.80,.84,tc));coq*=.92+.14*smoothstep(.42,.0,tb);coq=mix(vec3(.50,.25,.26),coq,ro);vec3 terre=mix(coq`);
  rem('vec3(.06,.21,.19)', 'mix(vec3(.10,.05,.22),mix(vec3(.62,.13,.22),vec3(.66,.34,.05),bm.g),max(bm.r,bm.g))');
  // le lichen de lumière : des ronds qui respirent, au bois des Lampions et chez les Chantefleurs
  rem('if(uBr>.001)', `{float g2=bm.b*smoothstep(.25,.9,d);if(g2>.01){vec2 u=kp*1.15+vec2(.35*sin(kp.y*.9),.35*sin(kp.x*.8)),i=floor(u),f=fract(u)-.5;vec2 hh=fract(sin(vec2(dot(i,vec2(12.7,31.1)),dot(i,vec2(26.9,18.3))))*437.5);float r=length(f-(hh-.5)*.5),R=.08+.13*hh.x,z=smoothstep(R+px,R-px,r)-.75*smoothstep(R*.62+px,R*.62-px,r)*step(.4,hh.y);
      float ho=length(vW.xz-uH.xz);c3+=mix(vec3(.10,.75,.62),vec3(.95,.62,.16),step(.55,hh.y))*z*g2*smoothstep(-.1,.2,c)*(.24+.12*sin(uT*1.2+hh.x*20.)+1.1*smoothstep(1.9,.3,ho))*(.6+.6*uN);}
    // chaque pas laisse un rond de lumière dans la mousse
    float hp=length(vW.xz-uH.xz);c3+=vec3(.12,.75,.60)*smoothstep(1.15,.25,hp)*smoothstep(-.05,.1,min(c,d-1.))*.16;}if(uBr>.001)`);
  if (!/uniform float[^;]*\buT\b/.test(F)) F = 'uniform float uT;' + F; m.fragmentShader = F; return m; }
// ---------- les eaux ----------
export function eauxMira(C, carte, cache) {
  const m = eau(); m.uniforms = { ...U, uD: { value: carte[0] }, uB: { value: carte[1] }, uZo: { value: new THREE.Vector3(...ZP) }, uNo: { value: grainFeu() } }; let F = m.fragmentShader; const rem = (a, b) => { if (!F.includes(a)) console.error('eau de Mirabou : ' + a.slice(0, 50)); F = F.replace(a, b); };
  rem('varying vec3 vW;varying vec4 vR;', `uniform sampler2D uNo;varying vec3 vW;varying vec4 vR;
    vec2 hh2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.55);}
    // une couche d'étoiles, plus ou moins profonde
    vec3 etl(vec2 p,float n,float px){vec2 u=p*n,i=floor(u),f=fract(u);vec3 s=vec3(0.);vec2 h=hh2(i+n);vec2 o=f-.5-(h-.5)*.7;float r=length(o),e=px*n*.9,R=.035+.075*h.x*h.x;float k=smoothstep(R+e+.01,R*.3,r)*step(.42,h.y)/(1.+e*7.);float sc=.6+.4*sin(uT*(.7+h.x*1.6)+h.y*40.);
      float cr=(smoothstep(.022+e,.0,abs(o.x))*smoothstep(.34,.02,abs(o.y))+smoothstep(.022+e,.0,abs(o.y))*smoothstep(.34,.02,abs(o.x)))*step(.9,h.y);s+=mix(vec3(1.,.78,.95),vec3(1.,.93,.62),step(.5,h.x))*(k+cr*.7*sc)*sc;return s;}`);
  rem('vec4 bi=carB(q),b2=vec4(0.);', 'vec4 bi=vec4(0.),b2=vec4(1.,0.,0.,0.);');
  rem('col*=mix(.42,1.,o);', `vec2 r=q-vec2(${KP}.,0.);vec4 bm=carB(q);{vec2 zq=abs((q-uZo.xy)/uZo.z-.5)*2.;bm.rg*=smoothstep(.99,.9,max(zq.x,zq.y));}
    float f=smoothstep(-.1,-3.4,d),lk=clamp(bm.r+bm.g,0.,1.),pe2=px;
    // la mer d'étoiles : on regarde dedans comme dans un ciel
    vec3 me;{vec2 pa=V.xz/max(V.y,.22);vec4 n1=texture2D(uNo,r*.011+uT*vec2(.0011,-.0007)),n2=texture2D(uNo,(r-pa*2.)*.030+n1.rg*.22-uT*vec2(.0009,.0013));float nu=smoothstep(.42,.86,n1.r*.6+n2.g*.5);
      float f2=smoothstep(-.1,-6.,d);me=mix(vec3(.46,.20,.62),vec3(.135,.055,.36),smoothstep(0.,.5,f2));me=mix(me,vec3(.036,.020,.150),smoothstep(.35,1.,f2));me+=nu*mix(vec3(.34,.055,.30),vec3(.055,.13,.40),n2.r)*.55;
      float dp=smoothstep(-.3,-2.6,d);me+=(etl(r-pa*2.2+g*.02,.62,px)*1.15+etl(r-pa*4.6+g*.015+7.,.95,px)*.75+etl(r-pa*8.+3.,1.5,px)*.45)*dp*smoothstep(260.,60.,D);}
    // les deux lacs : grenadine rose, et miel doré
    vec3 a1=mix(vec3(1.,.42,.50),vec3(1.,.66,.16),bm.g/max(lk,.01)),b1=mix(vec3(.90,.17,.36),vec3(1.,.50,.045),bm.g/max(lk,.01)),c1=mix(vec3(.46,.040,.25),vec3(.72,.24,.02),bm.g/max(lk,.01));
    vec3 la_=mix(mix(a1,b1,smoothstep(0.,.45,f)),c1,smoothstep(.4,1.,f));{vec2 w=texture2D(uNo,r*.05+uT*.004).rg-.5;float k1=texture2D(uNo,r*.105+w*.5+vec2(.010,.004)*uT).r,k2=texture2D(uNo,r*.105-w*.5-vec2(.006,.011)*uT).g,cc=pow(max(1.-abs(k1-k2)*4.6,0.),3.);la_+=(a1*.8+.05)*cc*(.12+.36*smoothstep(-3.,-.3,d));
      // sur le lac doré, chaque goutte qui part vers le haut laisse un rond
      vec2 u=r*.55,i=floor(u);for(int y=0;y<=1;y++)for(int x=0;x<=1;x++){vec2 j=i+vec2(float(x),float(y))-step(fract(u),vec2(.5)),h=hh2(j);float t=fract(uT*.42+h.x*7.),l=length(u-j-.25-h*.5);la_+=vec3(1.,.86,.5)*smoothstep(.05+px,.0,abs(l-(1.-t)*.42))*t*.40*bm.g*step(.3,h.y)*smoothstep(-.5,-1.4,d);}}
    col=mix(me,la_,smoothstep(.25,.75,lk));o=max(o,.72);col*=mix(.42,1.,o);`);
  rem('float F=.05+.95*', 'float F=mix(.02,.04,lk)+mix(.42,.70,lk)*'); rem('col+=uSC*s*1.3*o;', 'col+=uSC*s*mix(.25,1.1,lk)*o;');
  rem('vec3(.93,.97,.95)*(uSC*.22', 'mix(vec3(.98,.86,1.),mix(vec3(1.,.92,.94),vec3(1.,.96,.82),bm.g),lk)*(uSC*.22');
  if (F.includes('col=mix(mix(vec3(.62,.46,.26),vec3(.42,.80,.92),gl)*(.4+uHautC),col')) F = F.replace('col=mix(mix(vec3(.62,.46,.26),vec3(.42,.80,.92),gl)*(.4+uHautC),col', 'col=mix(vec3(.7,.5,.8)*(.4+uHautC),col');
  m.fragmentShader = F; const o = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-PI / 2), m); o.position.set(KP, 0, 0); o.renderOrder = 2; o.frustumCulled = false; C.add(o); cache(o); return o; }
// ---------- la pluie qui remonte, du lac doré jusqu'aux nuages ----------
export function pluieHaut(C) {
  const n = 210, g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1), P = new Float32Array(n * 4); g.index = b.index; g.setAttribute('position', b.attributes.position);
  for (let i = 0; i < n; i++) { const a = i * 2.39996, r = Math.sqrt((i + .5) / n) * .86; P.set([KP + ENV[0] + Math.cos(a) * r * ENV[2], ENV[1] + Math.sin(a) * r * ENV[3], (i * .618) % 1, .7 + (i * .37) % .6], i * 4); } g.setAttribute('i', new THREE.InstancedBufferAttribute(P, 4)); g.instanceCount = n;
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: U.uT }, vertexShader: 'attribute vec4 i;varying vec2 u;varying float a;uniform float uT;void main(){float q=fract(i.z+uT*.16*i.w),y=q*q*7.5;u=position.xy;a=smoothstep(0.,.05,q)*smoothstep(1.,.65,q);vec4 v=viewMatrix*vec4(i.x+.2*sin(uT*.7+i.z*30.)*q,y+.04,i.y,1.);float s=.10+.05*i.w;vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;v.xy+=normalize(up.xy+vec2(0.,1e-4))*position.y*s*(1.7+q*3.)+vec2(position.x*s,0.);gl_Position=projectionMatrix*v;}', fragmentShader: `varying vec2 u;varying float a;void main(){float y=u.y+.5,l=.46*sqrt(max(y,0.))*sqrt(max(1.-y,0.))*mix(1.35,.7,1.-y);float m=smoothstep(l,l-.12,abs(u.x));if(m*a<.02)discard;vec3 c=mix(vec3(1.,.62,.16),vec3(1.,.93,.66),smoothstep(.25,.9,y));c+=vec3(.5)*smoothstep(.1,.0,length(u-vec2(-.10,.2)));gl_FragColor=vec4(c,m*a*.92);${FIN}}` })); o.frustumCulled = false; o.renderOrder = 7; C.add(o); return o; }
// des grains de lumière qui flottent partout, comme du pollen
export function pollen(C, terre) {
  const n = 190, P = new Float32Array(n * 3), K = new Float32Array(n); let k = 0; for (let a = 0; k < n && a < 3000; a++) { const x = -34 + 68 * ((a * .618034) % 1), z = -32 + 62 * ((a * .754878) % 1); if (terre(x, z) < 1) continue; P.set([KP + x, (a * .37) % 1, z], k * 3); K[k++] = a % 3; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('k', new THREE.BufferAttribute(K, 1));
  const o = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: 'attribute float k;uniform float uT;varying float a,c;void main(){vec3 p=position;float s=p.x*7.+p.z*3.,q=fract(p.y+uT*(.018+.02*fract(s)));p.y=.4+q*3.4;p.x+=.9*sin(uT*.35+s)+q;p.z+=.8*cos(uT*.31+s*1.3);c=k;a=smoothstep(0.,.15,q)*smoothstep(1.,.7,q)*(.6+.4*sin(uT*1.7+s));vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(projectionMatrix[1][1]*70./-m.z,3.,17.);}', fragmentShader: 'varying float a,c;void main(){float r=length(gl_PointCoord*2.-1.);vec3 k=c<.5?vec3(1.,.80,.36):c<1.5?vec3(1.,.46,.66):vec3(.52,1.,.84);gl_FragColor=vec4(k*(pow(max(1.-r,0.),2.2)*.85+smoothstep(.30,.12,r)*.9)*a,1.);}' })); o.frustumCulled = false; o.renderOrder = 7; C.add(o); return o; }
// ---------- le ciel : une grosse voisine à anneaux, une petite lune, et là-bas, toute petite, la Terre ----------
export function voisines(C) {
  const V = 'varying vec3 n,p;void main(){n=normalize(mat3(modelMatrix)*normal);p=position;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}', S = new THREE.SphereGeometry(1, 40, 28), L = 'normalize(vec3(-.62,.55,.56))';
  const met = (r, x, y, z, f) => { const o = new THREE.Mesh(S, new THREE.ShaderMaterial({ depthWrite: false, transparent: true, uniforms: { uT: U.uT, uNo: { value: grainFeu() } }, vertexShader: V, fragmentShader: `varying vec3 n,p;uniform float uT;uniform sampler2D uNo;void main(){vec3 N=normalize(n);float l=smoothstep(-.35,.75,dot(N,${L}));vec3 c;${f}gl_FragColor=vec4(c,1.);${FIN}}` })); o.scale.setScalar(r); o.position.set(KP + x, y, z); o.renderOrder = 4; o.frustumCulled = false; C.add(o); return o; };
  const A = met(46, 92, 96, -330, 'float b=p.y*7.+.6*sin(p.x*3.+p.y*5.)+texture2D(uNo,p.xy*.3).r*1.1;c=mix(vec3(1.,.62,.42),vec3(.96,.36,.46),.5+.5*sin(b*1.9));c=mix(c,vec3(1.,.86,.62),smoothstep(.7,.95,sin(b*3.1)));c=mix(vec3(.46,.20,.56),c,l);'); A.rotation.set(.35, 0, -.38);
  const an = new THREE.Mesh(new THREE.RingGeometry(1.32, 2.15, 90, 1), new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 p;void main(){float r=length(p.xy);float a=smoothstep(1.32,1.40,r)*smoothstep(2.15,2.02,r)*(1.-.75*smoothstep(.03,.0,abs(r-1.74)))*(.72+.28*sin(r*46.));if(p.y>0.&&abs(p.x)<1.)a*=1.-smoothstep(1.02,.98,length(vec2(p.x,p.y*.30)));gl_FragColor=vec4(mix(vec3(1.,.82,.62),vec3(.98,.62,.78),smoothstep(1.4,2.1,r)),a*.9);${FIN}}` })); an.rotation.x = -PI / 2 + .02; an.renderOrder = 5; an.frustumCulled = false; A.add(an);
  met(13, -120, 120, -300, 'float k=texture2D(uNo,p.xy*.42+.2).g;c=mix(vec3(.60,.94,.86),vec3(.36,.76,.78),smoothstep(.45,.62,k));c=mix(vec3(.30,.30,.62),c,l);');
  // la Terre : une bille bleue et verte
  const T = met(4.6, -42, 74, -320, 'float k=texture2D(uNo,p.xy*.36+vec2(uT*.0025,0.)+.35).r;c=mix(vec3(.10,.42,.95),vec3(.22,.70,.30),smoothstep(.52,.57,k));c=mix(c,vec3(1.),smoothstep(.60,.68,texture2D(uNo,p.xy*.6+uT*.003).g)*.85);c=mix(vec3(.06,.10,.40),c,l);'); return { A, T }; }
