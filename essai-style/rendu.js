// La lumière : un grand soleil chaud, un ciel qui enveloppe tout, des ombres douces calculées d'avance.
import { THREE, clamp } from './formes.js';
import { glsl, ZONE } from './terrain.js';
import { sansFond } from './grenier.js';
// la neige, et la glace bleue parcourue de fines fêlures
const NEI = `herbe=mix(herbe,mix(vec3(.50,.65,.86),vec3(.66,.79,.94),ton),ne);float f1=abs(sin(q.x*.55+1.4*sin(q.y*.42)+.25*sin(q.y*2.9))),f2=abs(sin(q.y*.6-1.3*sin(q.x*.5)+.22*sin(q.x*3.3)));vec3 gla=mix(vec3(.17,.47,.70),vec3(.33,.65,.84),smoothstep(-.1,2.9,d))*(.95+.1*ton);gla=mix(gla,vec3(.74,.90,.98),max(1.-smoothstep(.012,.03+px,f1),1.-smoothstep(.01,.026+px,f2))*.75+.55*smoothstep(.35,.0,d));sable=mix(sable,gla,ne);`;
// coordonnées de la trame : face à la caméra vue du dessus, donc toujours régulière à l'écran, mais collée au monde
const TRM = 'uniform sampler2D uMo;uniform vec3 uPj;vec2 trm(vec3 p,float s){return (uPj.x<.5?vec2(p.x,p.y*.697-p.z*.717):vec2(p.x,mix(p.y,p.z,s)))*uPj.z;}';
const T3 = THREE, f1 = x => x.toFixed(4);
export const SOLEIL = new T3.Vector3(-.52, .80, .46).normalize();
const pxT = (d, type) => { const t = new T3.DataTexture(d, 1, 1, T3.RGBAFormat, type); t.needsUpdate = true; return t; }; // en attendant que le Grand Large soit prêt : de l'eau profonde
export const U = { uD2: { value: pxT(new Uint16Array([-20, 3, 3, 0].map(T3.DataUtils.toHalfFloat)), T3.HalfFloatType) }, uB2: { value: pxT(new Uint8Array([0, 0, 255, 0]), T3.UnsignedByteType) }, uZo: { value: new T3.Vector3(...ZONE) }, uGr: { value: 0 }, uSi: { value: null }, uSc: { value: new T3.Vector2(0, -8) }, uSk: { value: 0 }, uSH: { value: Array.from({ length: 9 }, () => new T3.Vector3()) }, uEk: { value: 1 }, uH: { value: new T3.Vector3(0, -9, 0) }, uHk: { value: 1 }, uN: { value: 0 }, uLt: { value: new T3.Vector3(1.2, 1.2, 1.2) }, uNu: { value: 1.9 }, uT: { value: 0 }, uL: { value: null }, uD: { value: null }, uB: { value: null }, uG: { value: null }, uLg: { value: 0 }, uMo: { value: null }, uPj: { value: new T3.Vector3(0, 1, .89) }, uSM: { value: null }, uSMx: { value: new T3.Matrix4() }, uLp: { value: [new T3.Vector3(), new T3.Vector3()] }, uSun: { value: SOLEIL }, uR: { value: null }, uRM: { value: new T3.Matrix4() }, uBas: { value: new T3.Color() }, uHautC: { value: new T3.Color() }, uSC: { value: new T3.Color() }, uRk: { value: 1 }, uCi: { value: new T3.Color() }, uBr: { value: 0 }, uBz: { value: 1 }, uBc: { value: new T3.Color() }, uPl: { value: 0 } };
// la brume : elle s'épaissit en s'éloignant de lui, et glisse au ras du sol
const BROU = 'uniform float uBr,uBz;uniform vec3 uBc;float brou(vec3 p){float d=length(p.xz-uH.xz)/uBz,w=.5+.25*sin(p.x*.35+uT*.25+sin(p.z*.27))+.25*sin(p.z*.5-uT*.2);return uBr*smoothstep(1.,23.,d+w*6.-2.)*(1.-smoothstep(4.,26.,p.y))*.74;}';

// ombre du personnage : une capsule, calculée directement, toujours douce
const PERSO = `uniform vec3 uH,uSun;uniform vec3 uLt;uniform float uHk,uN,uT,uNu;varying vec3 vW;
float ombreH(vec3 p){vec3 o=p-uH;if(dot(o.xz,o.xz)>9.||uHk<.01)return 1.;vec3 d=uSun;float t=clamp((.62-o.y)/d.y,0.,3.);float m=9.;for(int i=0;i<4;i++){float h=.3+.33*float(i);vec3 c=vec3(0.,h,0.)-o;float s=max(dot(c,d),0.);float r=i==3?.33:.24;m=min(m,length(c-d*s)-r-s*.02+smoothstep(.12,0.,s)*.5);}return 1.-uHk*(1.-smoothstep(-.13,.13,m));}
float solH(vec3 p){vec3 o=p-uH;return 1.-uHk*.5*smoothstep(.55,.05,length(o.xz))*smoothstep(-.06,.0,-abs(o.y)+.12);}`;
const LUM = T3.ShaderChunk.lights_fragment_begin, SH = /directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\([^;]*directionalShadowMap[^;]*: 1\.0;/;
// ombre portée : quatre lectures partout, neuf seulement sur le bord flou
const DOUX = x => x.replace('getShadow(', 'ombre4('), OMB4 = `uniform float uLg;float ombre4(sampler2D m,vec2 sz,float inten,float bias,float rad,vec4 c){c.xyz/=c.w;c.z+=bias;if(c.x<=0.||c.x>=1.||c.y<=0.||c.y>=1.||c.z>1.)return 1.;vec2 t=1./sz,p=c.xy*sz,g=fract(p),b=(floor(p)+.5)*t,q=t*1.5;float z=c.z;
vec4 k=vec4(texture2DCompare(m,b-q,z),texture2DCompare(m,b+vec2(q.x,-q.y),z),texture2DCompare(m,b+vec2(-q.x,q.y),z),texture2DCompare(m,b+q,z));float s=dot(k,vec4(1.));if(uLg>.5||s<.5||s>3.5)return s*.25;
vec3 X=vec3(.5*(1.-g.x)*(1.-g.x),.75-(g.x-.5)*(g.x-.5),.5*g.x*g.x),Y=vec3(.5*(1.-g.y)*(1.-g.y),.75-(g.y-.5)*(g.y-.5),.5*g.y*g.y);
return Y.x*(X.x*k.x+X.y*texture2DCompare(m,b-vec2(0.,q.y),z)+X.z*k.y)+Y.y*(X.x*texture2DCompare(m,b-vec2(q.x,0.),z)+X.y*texture2DCompare(m,b,z)+X.z*texture2DCompare(m,b+vec2(q.x,0.),z))+Y.z*(X.x*k.z+X.y*texture2DCompare(m,b+vec2(0.,q.y),z)+X.z*k.w);}`;
if (!SH.test(LUM)) console.error('ombre : motif introuvable');
const AMB = `vec3 ambSH(vec3 n){return uSH[0]*.886227+uSH[1]*1.023328*n.y+uSH[2]*1.023328*n.z+uSH[3]*1.023328*n.x+uSH[4]*.858086*n.x*n.y+uSH[5]*.858086*n.y*n.z+uSH[6]*(.743125*n.z*n.z-.247708)+uSH[7]*.858086*n.x*n.z+uSH[8]*.429043*(n.x*n.x-n.y*n.y);}`;
// matières mates : pas de calcul de brillance, elles n'en ont pas
const MAT = T3.ShaderChunk.lights_physical_pars_fragment.replace('void RE_Direct_Physical(', 'void RE_Direct_Brillant(') + `
void RE_Direct_Physical(const in IncidentLight L,const in vec3 P,const in vec3 N,const in vec3 V,const in vec3 C,const in PhysicalMaterial m,inout ReflectedLight r){if(vS.x>.6)r.directDiffuse+=saturate(dot(N,L.direction))*L.color*BRDF_Lambert(m.diffuseColor);else RE_Direct_Brillant(L,P,N,V,C,m,r);}
`;
export function matiere(o = {}) {
  const m = o.sol ? new T3.MeshLambertMaterial() : new T3.MeshStandardMaterial({ vertexColors: !o.sol, roughness: 1, metalness: o.sol ? 0 : 1, side: o.dos ? T3.DoubleSide : T3.FrontSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform vec3 uSH[9];uniform float uEk;varying vec3 vI;${AMB}\nvarying vec3 vW;${o.sol ? '' : 'attribute vec4 aS,aT;varying vec4 vS,vT;'}`).replace('#include <project_vertex>', `#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vI=max(ambSH(normalize(mat3(modelMatrix)*objectNormal)),vec3(0.))*uEk;${o.sol ? '' : 'vS=aS;vT=aT;'}`);
    let f = s.fragmentShader.replace('#include <common>', `#include <common>\n${PERSO}\n${BROU}\n${o.sol ? glsl + 'uniform sampler2D uL,uG;vec4 LM;' : 'varying vec4 vS,vT;uniform sampler2D uG;'}\n${TRM}\nfloat AO;`);
    if (!o.sol && !o.loin) f = f.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#ifdef USE_SHADOWMAP\n' + OMB4 + '\n#endif');
    if (o.sol) f = f.replace('#include <color_fragment>', `
      vec2 q=vW.xz;vec4 dc=carD(q);float d=dc.r,c=dc.g,px=length(fwidth(q))*.6+.012;
      LM=texture2D(uL,(q-vec2(${f1(ZONE[0])},${f1(ZONE[1])}))/${f1(ZONE[2])});{vec2 zb=abs((q-vec2(${f1(ZONE[0])},${f1(ZONE[1])}))/${f1(ZONE[2])}-.5)*2.;LM=mix(LM,vec4(1.),smoothstep(.95,.995,max(zb.x,zb.y)));}
      vec4 M=vec4(0.);float pl=smoothstep(1.6,4.2,dc.b),bd=dc.b+.16*sin(q.x*1.3+q.y*.9)+.05*sin(q.x*4.7+sin(q.y*3.9)*1.4);c+=.035*sin(q.y*5.3+sin(q.x*4.1)*1.5);float g=smoothstep(bd-px,bd+px,d);
      float ton=.5+.25*sin(q.x*.42+1.3*sin(q.y*.31))+.25*sin(q.y*.55+q.x*.2);
      float ne=dc.a<-.01?smoothstep(.36,.6,-dc.a+.07*sin(q.x*1.7+sin(q.y*1.3)*1.3)+.05*sin(q.y*2.6-q.x*.9)):0.;dc.a=max(dc.a,0.);
      vec3 herbe=mix(vec3(.075,.25,.045),vec3(.135,.35,.055),ton);
      vec3 sable=mix(vec3(.50,.30,.135),vec3(.80,.57,.31),smoothstep(-.05,.55,d));sable=mix(sable,mix(vec3(.60,.38,.19),vec3(.93,.69,.40),smoothstep(-.05,.9,d))*(.93+.07*sin(q.x*.9+sin(q.y*.8)*1.4)),pl);herbe=mix(herbe,mix(vec3(.036,.15,.045),vec3(.082,.225,.05),ton),dc.a);if(ne>0.){${NEI}}
      float be=min(c,d-bd),som=1.-LM.r;herbe*=1.-(.2+.2*som)*M.r;herbe*=1.+.12*LM.r;sable*=1.-vec3(.11,.16,.2)*M.b;vec3 terre=mix(vec3(.55,.34,.17),vec3(.36,.52,.74),ne)*(1.-vec3(.12,.17,.2)*(1.+som*.6)*M.g);terre*=1.-.2*smoothstep(-.02,-.2,c)*0.+.0;terre=mix(terre*.8,terre,smoothstep(0.,-.16,c));herbe=mix(herbe*vec3(1.22,1.15,.95),herbe,smoothstep(0.,.13,min(c,d-bd)));
      vec3 col=mix(sable,mix(terre,herbe,smoothstep(-px,px,c)),g);
      col=mix(col,vec3(.06,.21,.19),smoothstep(-.2,-2.6,d));
      diffuseColor.rgb=col;AO=LM.g*LM.g;`);
    else f = f.replace('#include <color_fragment>', `#include <color_fragment>
AO=vS.w;if(vT.w>.01){vec4 g=texture2D(uG,vT.xy);float k=vT.z<1.5?g.g:vT.z<3.5?g.b:g.a;k=(k-.5)*2.*vT.w;if(vT.z>1.5&&vT.z<2.5)k=0.;if(vT.z>4.5){vec4 h=texture2D(uMo,vT.xy);k=-(vT.z<5.5?h.r:vT.z<6.5?h.g:vT.z<7.5?h.b:h.a)*vT.w;}diffuseColor.rgb*=max(vec3(0.),1.+k*(vT.z<2.5?vec3(1.25,1.,.7):vec3(1.)));}`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=max(vS.x,.06);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vS.y;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vS.z*uN*1.15;');
    f = f.replace('#include <lights_fragment_begin>', LUM.replace(SH, x => o.sol ? 'directLight.color*=LM.r*LM.r*ombreH(vW);' : o.loin ? '' : o.perso ? DOUX(x) : DOUX(x) + '\ndirectLight.color*=ombreH(vW);'));
    f = f.replace('#include <lights_fragment_maps>', `irradiance+=vI;${o.sol ? '' : 'if(vS.x<.6)radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness);'}`).replace('#include <lights_fragment_end>', `RE_IndirectDiffuse(irradiance,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);${o.sol ? '' : 'if(vS.x<.6)RE_IndirectSpecular(radiance,iblIrradiance,clearcoatRadiance,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);'}`).replace('uniform vec3 uH,uSun;', 'varying vec3 vI;uniform vec3 uH,uSun;');
    if (!o.sol) f = f.replace('#include <lights_physical_pars_fragment>', MAT);
    // l'ombre ambiante garde un peu de la couleur de la matière : jamais grise
    f = f.replace('#include <aomap_fragment>', `${o.perso ? '' : 'AO*=solH(vW);'} vec3 aoc=pow(vec3(max(AO,.02)),1.15-diffuseColor.rgb*.75);reflectedLight.indirectDiffuse*=aoc;reflectedLight.indirectSpecular*=mix(vec3(1.),aoc,.85);`);
    // velours : un liseré très léger sur les matières mates
    f = f.replace('#include <opaque_fragment>', `${o.loin ? 'outgoingLight=mix(outgoingLight,diffuseColor.rgb*(.55+.45*saturate(dot(normal,normalize((viewMatrix*vec4(uSun,0.)).xyz))))*(uLt+uNu*smoothstep(.75,1.,diffuseColor.b)),.72);' : ''}float vel=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.5)*${o.sol ? '1.' : 'smoothstep(.55,.8,roughnessFactor)'};outgoingLight+=diffuseColor.rgb*vel*AO*.35*(1.-uN*.7);if(uBr>.001)outgoingLight=mix(outgoingLight,uBc,brou(vW));\n#include <opaque_fragment>`);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'fp' + JSON.stringify(o); return m;
}
// ---------- décor léger : même lumière, presque tout est calculé par sommet ----------
export const OT = [2560, 2048]; // la carte des ombres portées
const PAR = `uniform vec3 uH,uSun,uSC,uLt;uniform float uHk,uN,uT,uLg,uNu;varying vec3 vW;varying mediump vec3 vN,vA;${TRM}`;
const OMBRE = PERSO.slice(PERSO.indexOf('float ombreH'));
// le sol de la grotte : grève lilas, mousse qui brille, chemin de sable clair, chacun avec son bord net
const GROT = `{vec2 q=vW.xz;vec4 dc=texture2D(uD,(q-uZo.xy)/uZo.z);float d=dc.r,c=dc.g+.05*sin(q.y*4.3+sin(q.x*3.1)*1.5),px=length(fwidth(q))*.6+.012,plat=smoothstep(.72,.9,N.y);
  float bd=.95+.18*sin(q.x*1.3+q.y*.9)+.07*sin(q.x*4.7+sin(q.y*3.9)*1.4),g=smoothstep(bd-px,bd+px,d);vec3 m0=col;float lu_=max(m0.r,max(m0.g,m0.b));
  float t=sin(q.x*2.1+1.3*sin(q.y*1.7))+sin(q.y*2.6+q.x*.7),t2=smoothstep(.55-px*3.,.55+px*3.,t);vec3 mou=m0*mix(1.,1.28,t2)+vec3(.0,.012,.012)*t2;mou*=mix(1.3,1.,smoothstep(0.,.14,min(c,d-bd)));
  vec3 sab=mix(vec3(.30,.24,.52),vec3(.56,.47,.80),smoothstep(-.05,.7,d))*(.5+1.1*lu_)+m0*.28;vec3 ter=mix(vec3(.60,.45,.50),vec3(.70,.55,.56),.5+.5*sin(q.x*.9+sin(q.y*.8)*1.4))*(.55+1.*lu_)+m0*.12;ter*=mix(.78,1.,smoothstep(0.,-.17,c));
  {vec2 u=q*1.15+vec2(.25*sin(q.y*1.3),.25*sin(q.x*1.1)),f=floor(u);u=fract(u)-.5;vec2 h=fract(sin(vec2(dot(f,vec2(12.7,31.1)),dot(f,vec2(26.9,18.3))))*437.5);float pi=length((u-(h-.5)*.4)*vec2(1.,1.3))-.17-.1*h.x;ter=mix(ter,ter*1.22,(1.-smoothstep(-px,px,pi))*step(.35,h.y)*step(c,-.2));}
  vec3 n=mix(sab,mix(ter,mou,smoothstep(-px,px,c)),g);n=mix(n,vec3(.03,.10,.22),smoothstep(-.2,-2.6,d));col=mix(col,n,plat);}`;
export function decorLeger(o = {}) {
  const m = new T3.ShaderMaterial({ uniforms: U, vertexShader: `uniform vec3 uSH[9],uSun,uLp[2];uniform float uEk,uN;uniform mat4 uSMx;varying vec3 vW;varying mediump vec3 vN,vA;${o.sol ? '' : 'attribute vec3 color;attribute vec4 aS,aT;varying mediump vec3 vC;varying vec4 vT;varying mediump vec3 vM;varying highp vec3 vO;'}${AMB}
    void main(){vec3 pI=position,nI=normal;
      #ifdef USE_INSTANCING
      pI=(instanceMatrix*vec4(position,1.)).xyz;nI=normalize(mat3(instanceMatrix)*normal);
      #endif
      vec4 w=modelMatrix*vec4(pI,1.);vW=w.xyz;vN=nI;vA=max(ambSH(nI),vec3(0.))*uEk;
      if(uN>.01)for(int i=0;i<2;i++){vec3 l=uLp[i]-w.xyz;float d=length(l);float f=max(1.-pow(d/7.,4.),0.);vA+=uN*vec3(1.,.456,.107)*(i==0?5.:7.)*3.14159*f*f/pow(max(d,.3),1.7)*max(dot(nI,l/d),0.);}
      ${o.sol ? '' : 'vC=color;vT=aT;vM=aS.xyz;vA*=pow(vec3(max(aS.w,.02)),1.15-color*.75);vO=(uSMx*vec4(w.xyz+nI*.075,1.)).xyz;'}
      gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `#include <packing>
      ${PAR}${BROU}${OMBRE}${o.sol ? glsl + 'uniform sampler2D uL,uG;uniform float uPl;uniform vec3 uCi;' : `uniform sampler2D uG,uSM;${o.grotte ? 'uniform sampler2D uD;uniform vec3 uZo;' : ''}uniform vec3 uSH[9];uniform float uEk;varying mediump vec3 vC;varying vec4 vT;varying mediump vec3 vM;varying highp vec3 vO;${o.loin ? '' : AMB}
      float texture2DCompare(sampler2D t,vec2 u,float z){return step(z,unpackRGBAToDepth(texture2D(t,u)));}
      ${OMB4.replace('uniform float uLg;', '')}`}
      void main(){mediump vec3 N=normalize(vN);mediump float nl=max(dot(N,uSun),0.);
      ${o.sol ? `vec2 q=vW.xz;vec4 LM;
      vec4 dc=carD(q);float d=dc.r,c=dc.g,px=length(fwidth(q))*.6+.012;
      LM=texture2D(uL,(q-vec2(${f1(ZONE[0])},${f1(ZONE[1])}))/${f1(ZONE[2])});{vec2 zb=abs((q-vec2(${f1(ZONE[0])},${f1(ZONE[1])}))/${f1(ZONE[2])}-.5)*2.;LM=mix(LM,vec4(1.),smoothstep(.95,.995,max(zb.x,zb.y)));}
      vec4 M=texture2D(uMo,trm(vW,1.),-.6)*uPj.y;float pl=smoothstep(1.6,4.2,dc.b),bd=dc.b+.16*sin(q.x*1.3+q.y*.9)+.05*sin(q.x*4.7+sin(q.y*3.9)*1.4);c+=.035*sin(q.y*5.3+sin(q.x*4.1)*1.5);float g=smoothstep(bd-px,bd+px,d);
      float ton=.5+.25*sin(q.x*.42+1.3*sin(q.y*.31))+.25*sin(q.y*.55+q.x*.2);
      float ne=dc.a<-.01?smoothstep(.36,.6,-dc.a+.07*sin(q.x*1.7+sin(q.y*1.3)*1.3)+.05*sin(q.y*2.6-q.x*.9)):0.;dc.a=max(dc.a,0.);
      vec3 herbe=mix(vec3(.075,.25,.045),vec3(.135,.35,.055),ton);
      vec3 sable=mix(vec3(.50,.30,.135),vec3(.80,.57,.31),smoothstep(-.05,.55,d));sable=mix(sable,mix(vec3(.60,.38,.19),vec3(.93,.69,.40),smoothstep(-.05,.9,d))*(.93+.07*sin(q.x*.9+sin(q.y*.8)*1.4)),pl);herbe=mix(herbe,mix(vec3(.036,.15,.045),vec3(.082,.225,.05),ton),dc.a);{vec4 bi=carB(q);if(q.x>98.)bi=vec4(0.);float cy=bi.r,ma=bi.g;if(cy>.004){herbe=mix(herbe,mix(vec3(.47,.165,.05),vec3(.64,.27,.085),ton),cy);sable=mix(sable,mix(vec3(.62,.30,.12),vec3(.86,.55,.27),smoothstep(-.05,.9,d)),cy);}if(ma>.004){herbe=mix(herbe,mix(vec3(.05,.115,.05),vec3(.10,.17,.06),ton),ma);sable=mix(sable,mix(vec3(.13,.11,.06),vec3(.24,.20,.10),smoothstep(-.05,.8,d)),ma);}
      if(bi.a>.01){float rk=bi.a*smoothstep(.9,.72,N.y);if(rk>.01){c+=max(rk-.35,0.)*3.*step(.5,1.-ne);float h=vW.y,st=.5+.5*sin(h*3.1+.5*sin(q.x*.6)+.4*sin(q.y*.7)),s2=smoothstep(.3,.7,st);vec3 ro=mix(vec3(.25,.25,.29),vec3(.37,.36,.39),s2);ro=mix(ro,mix(vec3(.56,.17,.05),vec3(.80,.40,.16),s2),cy);herbe=mix(herbe,ro,rk);sable=mix(sable,ro,rk);if(rk>.5)ne*=smoothstep(.55,.75,N.y);}}}if(ne>0.){${NEI}}
      float be=min(c,d-bd),som=1.-LM.r;herbe*=1.-(.2+.2*som)*M.r;herbe*=1.+.12*LM.r;sable*=1.-vec3(.11,.16,.2)*M.b;vec3 terre=mix(vec3(.55,.34,.17),vec3(.36,.52,.74),ne)*(1.-vec3(.12,.17,.2)*(1.+som*.6)*M.g);terre*=1.-.2*smoothstep(-.02,-.2,c)*0.+.0;terre=mix(terre*.8,terre,smoothstep(0.,-.16,c));herbe=mix(herbe*vec3(1.22,1.15,.95),herbe,smoothstep(0.,.13,min(c,d-bd)));
      vec3 col=mix(sable,mix(terre,herbe,smoothstep(-px,px,c)),g);
      col=mix(col,vec3(.06,.21,.19),smoothstep(-.2,-2.6,d));
      
      LM.rg*=LM.rg;mediump vec3 aoc=mix(vec3(LM.g),vec3(sqrt(LM.g)),min(col*1.3,vec3(.8)))*solH(vW);
      float fl=0.;if(uPl>.01){float t2=.5+.27*sin(q.x*1.7+sin(q.y*1.25)*1.6)+.23*sin(q.y*2.1+q.x*.8);t2-=smoothstep(-.95,-.2,c)*.42;fl=smoothstep(.635,.655,t2+uPl*.1-.1)*g*uPl*(1.-ne);col*=1.-.24*uPl*(1.-ne);}
      mediump vec3 c3=col*.3183*(uSC*nl*LM.r*ombreH(vW)+vA*aoc);if(fl>0.)c3=mix(c3,uCi*.8*mix(.6,1.,LM.g),fl*.72);`
      : `mediump vec3 col=vC;if(vT.z>.5&&vT.z<1.5||vT.z>2.5){vec4 g=texture2D(uG,vT.xy);float k=vT.z<1.5?g.g:vT.z<3.5?g.b:g.a;col*=max(vec3(0.),1.+(k-.5)*2.*vT.w);}
      ${o.grotte ? GROT : ''}
      ${o.loin ? '' : `mediump float so=nl;if(nl>0.)so*=ombre4(uSM,vec2(${OT[0]}.,${OT[1]}.),1.,-.0005,1.,vec4(vO,1.))*ombreH(vW);`}
      // la trame : ton sur ton, un peu plus marquée dans l'ombre
      {vec4 g=texture2D(uMo,trm(vW,0.)${o.loin ? '*.17' : ''},-.6)*uPj.y;float mt=vT.z>1.5&&vT.z<2.5?vT.w*(vT.x<.5?g.r:vT.x<1.5?g.g:vT.x<2.5?g.b:g.a):vT.z>.5&&vT.z<1.5?(vT.w<.2?g.g:g.r)*.6:g.a*.6;col*=max(0.,1.-(.17+.2*smoothstep(.75,.1,${o.loin ? 'nl' : 'so'}))*mt);}
      ${o.loin ? `mediump vec3 c3=col*.3183*(uSC*nl+vA);c3=mix(c3,col*(.55+.45*nl)*(uLt+uNu*smoothstep(.75,1.,col.b)),.72);`
      : `
      mediump vec3 E=uSC*so*.3183,A3=vA*.3183*solH(vW);vec3 V=normalize(cameraPosition-vW);mediump float nv=max(dot(N,V),0.);
      mediump vec3 c3=col*(1.-vM.y)*(E+A3);
      if(vM.x<.65){mediump float r=max(vM.x,.12),a=r*r;vec3 F0=mix(vec3(.04),col,vM.y);if(so>0.){vec3 H=normalize(V+uSun);float nh=max(dot(N,H),0.),lh=max(dot(uSun,H),0.),d=nh*nh*(a*a-1.)+1.00001;c3+=F0*min(a*a/(d*d*max(.1,lh*lh)*(a*4.+2.)),30.)*E;}
        vec3 rf=reflect(-V,N);float f=1.-nv;f*=f;f*=f;c3+=max(ambSH(rf),vec3(0.))*uEk*.3183*(F0+(1.-r)*f*.5)*.85*min(1.,dot(vA,vec3(.5)));}
      else c3+=col*pow(1.-nv,2.5)*.3*(1.-uN*.7)*min(1.,dot(vA,vec3(.3)));
      c3+=col*vM.z*uN*1.15;`}`}
      if(uBr>.001)c3=mix(c3,uBc,brou(vW));gl_FragColor=vec4(c3,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  return m;
}
// l'eau : un dégradé, un bord d'écume, le reflet doux de ce qui l'entoure
// la houle du Grand Large : la même formule ici et dans la carte graphique, pour que le bateau suive vraiment l'eau
export const CALMES = [[254, -29.4, 9, 15], [181, -41, 5, 9], [168.6, -47.6, 4, 8], [218, 6, 18, 24]];
const mix_ = (a, b, k) => a + (b - a) * k, sm_ = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function vagueH(x, z, t, d, T) {
  let m = sm_(-2.4, -8, d) * sm_(84, 92, x); if (m < .001) return 0; for (const [a, b, r, R] of CALMES) m *= sm_(r, R, Math.hypot(x - a, z - b)); m *= sm_(17, 27, Math.hypot(x - T[0], z - T[1])); m *= mix_(.62, 1.25, sm_(88, 95, x) * sm_(120, 108, x));
  const s = x + 1.5 * Math.sin(z * .10 + 1) + .7 * Math.sin(z * .23 - .7), p = s * .66 + t * 1.45, c = .5 + .5 * Math.sin(p + .55 * Math.cos(p)), g = .22 + .78 * sm_(.12, .72, .5 + .5 * Math.sin(z * .17 + x * .05 + t * .19) * Math.sin(x * .12 - z * .07 + t * .16 + 2)), q = (x * .8 - z * .62) * 1.15 + t * 1.9, e = .5 + .5 * Math.sin(q);
  return m * (c ** 3 * g + .13 * e * e);
}
const HOU = T => `float mask(vec2 q,float d){float m=smoothstep(-2.4,-8.,d)*smoothstep(84.,92.,q.x);${CALMES.map(([a, b, r, R]) => `m*=smoothstep(${f1(r)},${f1(R)},length(q-vec2(${f1(a)},${f1(b)})));`).join('')}m*=smoothstep(17.,27.,length(q-vec2(${f1(T[0])},${f1(T[1])})));return m*mix(.62,1.25,smoothstep(88.,95.,q.x)*smoothstep(120.,108.,q.x));}
vec2 vag(vec2 q){float s=q.x+1.5*sin(q.y*.10+1.)+.7*sin(q.y*.23-.7),p=s*.66+uT*1.45,c=.5+.5*sin(p+.55*cos(p)),g=.22+.78*smoothstep(.12,.72,.5+.5*sin(q.y*.17+q.x*.05+uT*.19)*sin(q.x*.12-q.y*.07+uT*.16+2.)),w=(q.x*.8-q.y*.62)*1.15+uT*1.9,e=.5+.5*sin(w);return vec2(pow(c,3.)*g+.13*e*e,cos(p+.55*cos(p)));}`;
// la mer qui se soulève : une nappe fine autour du bateau, posée juste au-dessus de la mer plate
export function eauHoule(T) {
  const m = eau(), un = { uAm: { value: 0 } }; m.uniforms = { ...U, ...un }; m.uAm = un.uAm;
  m.vertexShader = `varying vec3 vW,vH;varying vec4 vR;uniform mat4 uRM;uniform float uT,uAm;varying vec2 vS;varying float vX;${HOU(T)}${glsl}
    void main(){vec4 w=modelMatrix*vec4(position,1.);vec2 q=w.xz;float bo=smoothstep(1.,.8,max(abs(uv.x-.5),abs(uv.y-.5))*2.),k=mask(q,carD(q).r)*uAm*bo;vec2 h=vag(q);float a=vag(q+vec2(.3,0.)).x,b=vag(q+vec2(0.,.3)).x;w.y=.012+h.x*k;w.x-=.55*h.x*h.x*k;vS=vec2(h.x*k,h.y);vX=k;vH=normalize(vec3((h.x-a)*k/.3,1.,(h.x-b)*k/.3));vW=w.xyz;vR=uRM*vec4(w.x,0.,w.z,1.);gl_Position=projectionMatrix*viewMatrix*w;}`;
  let F = m.fragmentShader; const rem = (a, b) => { if (!F.includes(a)) console.error('houle : ' + a.slice(0, 40)); F = F.replace(a, b); };
  rem('varying vec3 vW;varying vec4 vR;', 'varying vec3 vW,vH;varying vec4 vR;varying vec2 vS;varying float vX;');
  rem('float F=.05+.95*', `float H_=vS.x,on_=smoothstep(.02,.22,H_);{vec3 Nh=normalize(vH);float av=smoothstep(-.25,.55,-Nh.x),lu=max(dot(Nh,uSun),0.)/max(uSun.y,.2);
    col*=mix(1.,clamp(.50+.52*lu,.45,1.35),smoothstep(0.,.1,vX));col=mix(col,uHautC*vec3(.42,1.02,1.04),smoothstep(.16,.85,H_)*(.38+.34*av));}
    N=normalize(N+vec3(vH.x,0.,vH.z)*.5);float F=.05+.95*`);
  rem('if(uGr>.5)col=mix(col,vec3(', `{float n1=sin(q.y*1.7+sin(q.x*1.1+uT*.4)*1.6)*.5+.5,n2=sin(q.y*4.3-q.x*2.1+uT*.7)*.5+.5,n3=sin(q.y*8.1+q.x*3.7-uT*1.1)*.5+.5,ds=.10*n1+.07*n2+.04*n3;
      float am=max(vX,.28),Hn=H_/am,gr=smoothstep(.25,.75,vX);float ar=smoothstep(.12,-.45,vS.y);
      float L1=abs(sin(q.x*2.1+1.3*sin(q.y*1.3+uT*.3))+sin(q.y*2.6+1.1*sin(q.x*1.7-uT*.25))),L2=abs(sin(q.x*4.4+1.2*sin(q.y*3.1-uT*.4)+1.)+sin(q.y*4.9+1.3*sin(q.x*3.3+uT*.3)));
      float cr2=smoothstep(.80+ds*.9,.84+ds*.9+px*.3,Hn+min(0.,vS.y+.18)*.9-max(0.,vS.y)*(.55+.5*n1+.5*min(L2,1.)))*smoothstep(.3,.42,H_);
      float dos=(1.-ar)*smoothstep(.08,.3,H_);float tr=smoothstep(.36,.16,L1)*dos*.66;float t2=smoothstep(.62,.40,L2+(1.-Hn)*1.1)*dos*gr*.9;
      float bv=smoothstep(.045+px,.0,abs(Hn-.5-.07*n1))*.42*ar*smoothstep(.1,.25,H_);
      vec3 ec2=vec3(.94,.98,.97)*(uSC*.24+uHautC*.66+.13);col*=1.-.30*ar*smoothstep(.10,.45,Hn)*smoothstep(.86,.6,Hn)*smoothstep(.08,.3,H_);col=mix(col,ec2*mix(vec3(.66,.88,.96),vec3(1.),max(cr2,.35)),clamp(max(cr2*.97,max(max(tr,t2),bv)),0.,1.));}
    if(uGr>.5)col=mix(col,vec3(`);
  m.fragmentShader = F; return m;
}
export function eau() {
  const m = new T3.ShaderMaterial({
    uniforms: U, vertexShader: 'varying vec3 vW;varying vec4 vR;uniform mat4 uRM;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vR=uRM*w;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `${PERSO.replace('varying vec3 vW;', '').replace('varying vec3 vI;', '')}${BROU}
      varying vec3 vW;varying vec4 vR;uniform sampler2D uL,uR,uG,uSi;uniform vec2 uSc;uniform float uSk;uniform vec3 uBas,uHautC,uSC;uniform float uRk,uGr;uniform vec3 uCi;${TRM}${glsl}
      vec2 ond(vec2 p,float t){vec2 g=vec2(0.);
        vec2 k=vec2(1.1,.7);g+=k*cos(dot(p,k)+t*.9);k=vec2(-.8,1.5);g+=k*cos(dot(p,k)-t*1.1+1.);k=vec2(2.3,1.1)*1.1;g+=k*.45*cos(dot(p,k)+t*1.5+2.);k=vec2(-1.9,2.9);g+=k*.32*cos(dot(p,k)+t*1.8+4.);k=vec2(4.1,-2.2);g+=k*.16*cos(dot(p,k)-t*2.2);return g;}
      void main(){vec2 q=vW.xz;vec4 dz=carD(q);float d=dz.r;vec3 V=cameraPosition-vW;float D=length(V);V/=D;
        vec2 g=uRk<.01?vec2(1.1,.7)*cos(dot(q,vec2(1.1,.7))+uT*.9)+vec2(-.8,1.5)*cos(dot(q,vec2(-.8,1.5))-uT*1.1+1.):ond(q,uT);g*=smoothstep(210.,45.,D);vec3 N=normalize(vec3(-g.x*.02,1.,-g.y*.02));
        float ec=0.,cr=0.,dk=0.;if(uSk>.01){vec2 u=(q-uSc)/20.+.5;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){const float e=1./256.;vec4 s=texture2D(uSi,u);float a=texture2D(uSi,u+vec2(e,0.)).r,b=texture2D(uSi,u-vec2(e,0.)).r,c=texture2D(uSi,u+vec2(0.,e)).r,w=texture2D(uSi,u-vec2(0.,e)).r;vec2 bd=smoothstep(vec2(0.),vec2(.2),u)*smoothstep(vec2(0.),vec2(.2),1.-u);float bk=bd.x*bd.y*uSk;vec2 gg=clamp(vec2(a-b,c-w)*1.3,-1.,1.)*bk;N=normalize(N-vec3(gg.x,0.,gg.y)*.6);float hp=(s.r-.25*(texture2D(uSi,u+vec2(e*4.,0.)).r+texture2D(uSi,u-vec2(e*4.,0.)).r+texture2D(uSi,u+vec2(0.,e*4.)).r+texture2D(uSi,u-vec2(0.,e*4.)).r))*bk;cr=smoothstep(.02,.07,hp);dk=smoothstep(-.01,-.05,hp);ec=smoothstep(.78,1.5,s.b*bk*1.4+.3*sin(q.x*7.+sin(q.y*5.+uT))*sin(q.y*6.3-uT*.7));}}
        float px=length(fwidth(q))*.6+.01;vec4 LM=texture2D(uL,(q-vec2(${f1(ZONE[0])},${f1(ZONE[1])}))/${f1(ZONE[2])});{vec2 zb=abs((q-vec2(${f1(ZONE[0])},${f1(ZONE[1])}))/${f1(ZONE[2])}-.5)*2.;LM=mix(LM,vec4(1.),smoothstep(.95,.995,max(zb.x,zb.y)));}float o=LM.b*LM.b*ombreH(vW);
        float pr=smoothstep(-.05,-3.6,d);vec3 col=mix(uHautC,uBas,pr);
        // chaque eau a sa couleur : la mare est sombre et verte, la mer bleue, le lagon turquoise
        float gl;{vec4 bi=carB(q),b2=vec4(0.);if(uGr<.5&&q.x<98.){vec2 zq=abs(zuv(q)-.5)*2.;float hz=smoothstep(.93,.99,max(zq.x,zq.y));bi=mix(bi,vec4(0.,0.,1.,0.),hz);dz.a*=1.-hz;}if(q.x>98.){b2=bi;bi=vec4(0.,0.,1.,0.);}float mr=max(1.-smoothstep(9.,12.5,length((q-vec2(-27.5,12.))*vec2(.8,1.))),1.-smoothstep(9.,13.,length((q-vec2(-66.,12.))*vec2(.8,1.)))),me=bi.b,lg=max(b2.r,1.-smoothstep(5.5,13.,length(q-vec2(25.2,33.))));gl=smoothstep(.25,.75,-dz.a);col=mix(col,mix(uHautC*vec3(.55,.92,1.12),uBas*vec3(.5,.72,1.25),pr),gl);col*=mix(vec3(1.),vec3(.62,.80,.52),mr);col=mix(col,mix(uHautC*vec3(.50,.60,.34),uBas*vec3(.62,.55,.42),pr),bi.g);col=mix(col,mix(uHautC*vec3(1.25,1.12,.80),uBas*vec3(.75,1.45,1.05),pr),bi.r*(1.-me));col*=mix(vec3(1.),vec3(.62,.92,1.16),me*(1.-lg));col=mix(col,uHautC*mix(vec3(.92,1.22,1.12),vec3(.42,1.06,1.02),pr),lg);if(q.x>98.){col=mix(col,uBas*vec3(.24,.5,1.02),b2.g);col*=mix(vec3(1.),vec3(.5,.52,.72),b2.a);}if(uGr>.5){col=bi.rgb*bi.rgb*mix(.86,.13,smoothstep(.0,.85,pr));gl=0.;}}if(uGr<.5)col=mix(mix(vec3(.62,.46,.26),vec3(.42,.80,.92),gl)*(.4+uHautC),col,smoothstep(.02,-.75,d)*.92+.08);
        col*=mix(.42,1.,o);col*=1.+(g.x+g.y)*.012;col=mix(col,min(col*1.4+.06,vec3(1.)),min(.9,.5*texture2D(uMo,trm(vec3(vW.x,0.,vW.z),1.),-.6).b*uPj.y*mix(.42,1.,smoothstep(-2.6,-.4,d))));
        float F=.05+.95*pow(1.-max(dot(N,V),0.),4.2);F=mix(.17,1.,F)*.86;
        vec2 uv=vR.xy/vR.w+N.xz*vec2(.55,1.1)*clamp(6./D,.12,1.);if(uRk>.01){vec3 R=textureLod(uR,uv,1.7).rgb;col=mix(col,R,F*uRk);}else col=mix(col,uCi,F*.55);
        col*=1.-dk*.22;vec3 H=normalize(V+uSun);float s=pow(max(dot(normalize(vec3(-g.x*.05,1.,-g.y*.05)),H),0.),260.);col+=uSC*s*1.3*o;
        float vg=sin(uT*.7+q.x*.6+q.y*.35)*.5+.5;float e=smoothstep(-.17-.05*vg-px,-.17-.05*vg+px,d);float l2=-.42-.16*vg;float e2=smoothstep(.028+px,.0,abs(d-l2+.03*sin(q.x*2.+q.y*1.7)))*.38*(1.-vg*.6);
        col=mix(col,vec3(.93,.97,.95)*(uSC*.22+uHautC*.7+.12)*mix(.65,1.,o),max(max(e*.85,e2),max(ec*.7,cr*.42)));
        if(uGr>.5)col=mix(col,vec3(.016,.0091,.08),smoothstep(.9,1.6,d));if(uBr>.001)col=mix(col,uBc,brou(vW));gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  return m;
}
export function ciel() {
  const m = new T3.ShaderMaterial({ side: T3.BackSide, depthWrite: false, uniforms: { a: { value: new T3.Color() }, b: { value: new T3.Color() }, c: { value: new T3.Color() }, o: { value: 0 }, t: U.uT, br: U.uBr, bc: U.uBc }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform vec3 a,b,c;uniform float o,t,br;uniform vec3 bc;void main(){vec3 D=normalize(d);float h=D.y;vec3 k=mix(a,b,smoothstep(-.02,.22,h));k=mix(k,c,smoothstep(.18,.8,h));
    // étoiles rondes et lune
    if(o>.15&&h>.02){vec2 p=vec2(atan(D.x,-D.z)*20.,h*26.),i=floor(p);float r=fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5453),r2=fract(r*91.7);vec2 q=fract(p)-.5-vec2(r-.5,r2-.5)*.6;q.x*=sqrt(1.-h*h);float s=step(.62,r2)*smoothstep(.07+.07*r,.03,length(q))*(.65+.35*sin(t*(1.+r*2.)+r*40.));k+=vec3(1.,.95,.8)*s*(o-.15)*1.1*smoothstep(.02,.2,h);
      float l=length(D-normalize(vec3(-.3,.36,-.86)));k=mix(k,vec3(1.25,1.18,.95),smoothstep(.072,.068,l)*smoothstep(.15,.8,o));k+=vec3(.35,.42,.6)*.35*smoothstep(.35,.06,l)*smoothstep(.15,1.,o);}
    k=mix(k,bc,br*smoothstep(.45,.02,h)*.95);gl_FragColor=vec4(k,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
  const o = new T3.Mesh(new T3.SphereGeometry(300, 32, 20), m); o.frustumCulled = false; return o;
}
// studio : grands panneaux lumineux, comme chez un photographe de jouets
export function studio(R, f) { // f : 0 en plein jour, 1 au soleil couchant
  const s = new T3.Scene(), pan = (w, h, x, y, z, c, i) => { if (i < .02) return; const m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ color: new T3.Color(c).multiplyScalar(i), side: T3.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  const g = new T3.SphereGeometry(20, 32, 20), p = g.attributes.position, c = [], mx = (a, b) => new T3.Color(a).lerp(new T3.Color(b), f), A = mx('#8fb6c8', '#6a5a6e'), B = mx('#cfe4ee', '#2f3566'), Z = mx('#8d8a5c', '#3a2f3a'), k = new T3.Color(); for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 20; k.copy(A).lerp(h > 0 ? B : Z, clamp(Math.abs(h) * 2, 0, 1)); c.push(k.r, k.g, k.b); } g.setAttribute('color', new T3.Float32BufferAttribute(c, 3)); s.add(new T3.Mesh(g, new T3.MeshBasicMaterial({ vertexColors: true, side: T3.BackSide })));
  pan(16, 7, -12, 3.5, 6, '#ff9a52', 5 * f); pan(10, 10, 0, 14, 0, '#7f8fe0', 1.6 * f); pan(5, 9, 12, 5, -4, '#8f7be0', 2.4 * f); const j = 1 - f;
  pan(9, 6, -8, 10, 6, '#fff0d4', 7 * j); pan(9, 9, 2, 14, -2, '#eaf6ff', 3 * j); pan(4, 10, 12, 5, 0, '#cfe8ff', 3.2 * j); pan(8, 3, 0, 5, -12, '#fff4e2', 2.5 * j);
  // lumière moyenne venant de chaque direction, mesurée dans le studio
  const sh = Array.from({ length: 9 }, () => new T3.Vector3()), RC = new T3.Raycaster(), d = new T3.Vector3(), N = 1600, col = new T3.Color(); s.updateMatrixWorld(true);
  if (f === 0 || f === 1) for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963; d.set(Math.cos(a) * r, y, Math.sin(a) * r); RC.set(new T3.Vector3(), d); const h = RC.intersectObjects(s.children)[0]; if (!h) continue; if (h.object.material.vertexColors) col.copy(A).lerp(d.y > 0 ? B : Z, clamp(Math.abs(d.y) * 2, 0, 1)); else col.copy(h.object.material.color); const b = [.282095, .488603 * d.y, .488603 * d.z, .488603 * d.x, 1.092548 * d.x * d.y, 1.092548 * d.y * d.z, .315392 * (3 * d.z * d.z - 1), 1.092548 * d.x * d.z, .546274 * (d.x * d.x - d.y * d.y)]; b.forEach((w, k) => { sh[k].x += col.r * w * 12.566 / N; sh[k].y += col.g * w * 12.566 / N; sh[k].z += col.b * w * 12.566 / N; }); }
  const P = new T3.PMREMGenerator(R), q = P.fromScene(s, .03), t = q.texture; P.dispose(); sansFond(R, q); t.userData = { sh }; return t;
}
// ---------- préparation des ombres (faite une fois, au bureau) ----------
export async function cuisson(R, deco, sol, nS = 90, nC = 220, gens = null) {
  const sc = new T3.Scene(), dm = new T3.ShaderMaterial({ side: T3.DoubleSide, vertexShader: 'void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(gl_FragCoord.z,0.,0.,1.);}' });
  sc.add(new T3.Mesh(deco, dm), new T3.Mesh(sol, dm)); if (gens) sc.add(new T3.Mesh(gens, dm)); sc.background = new T3.Color(1, 1, 1); sc.children.forEach(o => o.frustumCulled = false);
  const NZ = 4096, zt = new T3.WebGLRenderTarget(NZ, NZ, { type: T3.FloatType, format: T3.RedFormat, minFilter: T3.NearestFilter, magFilter: T3.NearestFilter }), cam = new T3.OrthographicCamera(-132, 132, 132, -132, 1, 330), VP = new T3.Matrix4();
  const u = { uD: { value: zt.texture }, uVP: { value: VP }, uW: { value: new T3.Vector4() }, uDir: { value: new T3.Vector3() }, uI: { value: 0 } }, vis = 'uniform sampler2D uD;uniform mat4 uVP;uniform vec4 uW;uniform vec3 uDir;float vis(vec3 p,float b){vec4 q=uVP*vec4(p,1.);vec3 s=q.xyz/q.w*.5+.5;vec2 px=vec2(1./4096.);float v=0.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-.5:.5,(i==0||i==2)?-.5:.5);v+=step(s.z-b/329.,texture2D(uD,s.xy+o*px).r);}return v*.25;}';
  const add = { blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneFactor, blendEquation: T3.AddEquation, depthTest: false, depthWrite: false };
  // carte vue du ciel : sol (soleil, ciel) et surface de l'eau
  const NM = 2560, mt = new T3.WebGLRenderTarget(NM, NM, { type: T3.FloatType }), Z = ZONE, top = new T3.OrthographicCamera(Z[0], Z[0] + Z[2], -Z[1], -(Z[1] + Z[2]), -50, 50);
  const mk = (g, b) => { const s = new T3.Scene(), m = new T3.Mesh(g, new T3.ShaderMaterial({ ...add, uniforms: u, side: T3.DoubleSide, vertexShader: `varying vec3 w;void main(){w=position;vec2 k=(position.xz-vec2(${f1(Z[0])},${f1(Z[1])}))/${f1(Z[2])};gl_Position=vec4(k*2.-1.,0.,1.);}`, fragmentShader: `${vis}varying vec3 w;void main(){float v=vis(w+vec3(0.,.02,0.),.05);${b ? 'gl_FragColor=vec4(0.,0.,v*(uW.x*.62+uW.y*.38),0.);' : 'gl_FragColor=vec4(v*uW.x,v*uW.y,0.,0.);'}}` })); m.frustumCulled = false; s.add(m); return s; };
  const wq = new T3.PlaneGeometry(Z[2], Z[2]).rotateX(-Math.PI / 2).translate(Z[0] + Z[2] / 2, .03, Z[1] + Z[2] / 2), gs = mk(sol), gw = mk(wq, 1);
  // sommets du décor
  const nv = deco.attributes.position.count, NV = Math.ceil(Math.sqrt(nv)), vt = new T3.WebGLRenderTarget(NV, NV, { type: T3.FloatType }), pg = deco.clone(); pg.setIndex(null); pg.setAttribute('id', new T3.Float32BufferAttribute(Float32Array.from({ length: nv }, (_, i) => i), 1));
  const ps = new T3.Scene(), pm = new T3.Points(pg, new T3.ShaderMaterial({ ...add, uniforms: u, vertexShader: `${vis}attribute float id;varying vec2 r;void main(){float w=max(dot(normal,uDir),0.)*uW.z;r=vec2(w*vis(position+normal*.03,.03),w);float y=floor(id/${NV}.),x=id-y*${NV}.;gl_Position=vec4((vec2(x,y)+.5)/${NV}.*2.-1.,0.,1.);gl_PointSize=1.;}`, fragmentShader: 'varying vec2 r;void main(){gl_FragColor=vec4(r,0.,0.);}' })); pm.frustumCulled = false; ps.add(pm);
  R.autoClear = false; const cc = R.getClearColor(new T3.Color()), ca = R.getClearAlpha(); R.setClearColor(0, 0); for (const t of [mt, vt]) { R.setRenderTarget(t); R.clear(); }
  const passe = (d, w) => { cam.position.copy(d).multiplyScalar(150).add(new T3.Vector3(-6, 0, -8)); cam.up.set(0, 1, 0); if (Math.abs(d.y) > .98) cam.up.set(0, 0, 1); cam.lookAt(-6, 0, -8); cam.updateMatrixWorld(); VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); u.uW.value.copy(w); u.uDir.value.copy(d); R.setRenderTarget(zt); R.clear(); R.render(sc, cam); R.setRenderTarget(mt); R.render(gs, top); R.render(gw, top); if (w.z) { R.setRenderTarget(vt); R.render(ps, top); } };
  const a = new T3.Vector3(1, 0, 0).cross(SOLEIL).normalize(), b = SOLEIL.clone().cross(a), d = new T3.Vector3(), ga = 2.399963;
  for (let i = 0; i < nS; i++) { const r = Math.sqrt((i + .5) / nS) * .085, t = i * ga; d.copy(SOLEIL).addScaledVector(a, Math.cos(t) * r).addScaledVector(b, Math.sin(t) * r).normalize(); passe(d, new T3.Vector4(1 / nS, 0, 0, 0)); if (i % 10 === 9) await new Promise(r => setTimeout(r)); }
  for (let i = 0; i < nC; i++) { const y = Math.sqrt((i + .5) / nC), t = i * ga, r = Math.sqrt(1 - y * y); d.set(Math.cos(t) * r, Math.max(y, .06), Math.sin(t) * r).normalize(); passe(d, new T3.Vector4(0, 1 / nC, 1 / Math.max(y, .15), 0)); if (i % 10 === 9) await new Promise(r => setTimeout(r)); }
  const F = new Float32Array(NM * NM * 4); R.readRenderTargetPixels(mt, 0, 0, NM, NM, F); const G = new Float32Array(NV * NV * 4); R.readRenderTargetPixels(vt, 0, 0, NV, NV, G); R.setRenderTarget(null); R.autoClear = true; R.setClearColor(cc, ca);
  const c = document.createElement('canvas'); c.width = c.height = NM; const x = c.getContext('2d'), I = x.createImageData(NM, NM); for (let i = 0; i < NM * NM; i++) { for (let k = 0; k < 3; k++) I.data[i * 4 + k] = 255 * Math.sqrt(clamp(F[i * 4 + k], 0, 1)); I.data[i * 4 + 3] = 255; } x.putImageData(I, 0, 0);
  const V = new Uint8Array(nv); for (let i = 0; i < nv; i++) { const w = G[i * 4 + 1]; V[i] = 255 * clamp(w > nC * .08 ? G[i * 4] / w : .5 * (1 - w / (nC * .08)) + G[i * 4] / (nC * .08), 0, 1); }
  let s = ''; for (let i = 0; i < nv; i += 8192) s += String.fromCharCode(...V.subarray(i, i + 8192)); return { image: c.toDataURL('image/webp', .86), sommets: btoa(s), n: nv };
}
// pour un sol peint à la main (la Cité) : la même ombre portée que partout ailleurs
export const OMBRE_ = `uniform highp sampler2D uSM;uniform mat4 uSMx;
#include <packing>
float ombP(vec3 w){vec3 o=(uSMx*vec4(w+vec3(0.,.05,0.),1.)).xyz;if(o.x<=.002||o.x>=.998||o.y<=.002||o.y>=.998||o.z>1.)return 1.;vec2 z=vec2(${OT[0]}.,${OT[1]}.),p=o.xy*z-.5,g=fract(p),b=(floor(p)+.5)/z,t=1./z;float s=0.;for(int j=-1;j<=2;j++)for(int i=-1;i<=2;i++){vec2 f=vec2(float(i),float(j));vec2 k=max(vec2(0.),1.-abs(f-g)*.5);s+=k.x*k.y*step(o.z-.0008,unpackRGBAToDepth(texture2D(uSM,b+f*t)));}return s*.25;}
`;
