// transforme world.js à la volée : couleurs du monde pilotées par LK
module.exports=s=>{const r=(a,b,n=1)=>{const k=s.split(a).length-1;if(k<1||n&&k!=n)throw Error(k+' × '+a.slice(0,70));s=s.split(a).join(b)};
s=`const LK=window.LK={};{const c=h=>({value:new THREE.Color(h)}),v=x=>({value:x});Object.assign(LK,{lkA:c('#000'),lkB:c('#000'),lkF:v(1),lkW:c('#000'),lkI:v(1),lkG0:c('#000'),lkG1:c('#000'),lkG:v(0),lkSn:v(0),lkFo:c('#fff'),lkLi:c('#fff'),lkRt:c('#fff'),kTop:c('#000'),kHor:c('#000'),kWarm:c('#000'),kWa:v(.55),kLit:c('#fff'),kSh:c('#fff'),kCl:v(1),kSc:c('#fff'),kSz:v(1),kSd:v(new THREE.Vector3(-.55,.62,.5).normalize()),kSt:v(0),kAu:v(0)})}\n`+s;
r("Object.assign(s.uniforms, o.u || {});","Object.assign(s.uniforms, o.u || {}, LK, o.u && o.u.uP ? { lkG: { value: 0 }, lkSn: { value: 0 } } : {});");
r("uniform float uT;uniform vec2 uPx;'","uniform float uT,lkI;uniform vec2 uPx;'");
r("*${o.ink.toFixed(2)}*clamp","*lkI*${o.ink.toFixed(2)}*clamp");
r("uniform float uT;uniform sampler2D uW;' + (o.fh","uniform float uT,lkF,lkG,lkSn;uniform vec3 lkA,lkB,lkW,lkG0,lkG1;uniform sampler2D uW;' + (o.fh");
r("        .replace('#include <tonemapping_fragment>',","        .replace('#include <color_fragment>', `#include <color_fragment>\n{vec3 q=diffuseColor.rgb;float gr=smoothstep(.02,.07,q.g-max(q.r,q.b)*.98)*step(.12,vWP.y)*step(5.,distance(vWP,cameraPosition));diffuseColor.rgb=mix(q,mix(lkG0,lkG1,smoothstep(.03,.42,dot(q,vec3(.3,.6,.1)))),gr*lkG);float sn=step(.34+.3*(texture2D(uW,vWP.xz*.09).z-.5),vUp)*step(.1,vWP.y)*max(step(6.,distance(vWP,cameraPosition)),step(vWP.y,1.4));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.),sn*lkSn);}`)\n        .replace('#include <tonemapping_fragment>',");
r("vec3(.004,.2,.3)","lkW");r(")*${(o.fog ?? .0019).toFixed(5)})",")*lkF*${(o.fog ?? .0019).toFixed(5)})");r("mix(vec3(.3,.66,.87),vec3(.62,.86,.93),","mix(lkA,lkB,");
r("uniforms: { t: time, S: { value: SUN } }","uniforms: { t: time, ...LK }");r("uniform float t;uniform vec3 S;float h(","uniform float t,kWa,kCl,kSz,kSt,kAu;uniform vec3 kTop,kHor,kWarm,kLit,kSh,kSc,kSd;float h(");
r("vec3 c=mix(vec3(.52,.85,.95),vec3(.05,.37,.82),smoothstep(0.,.75,y));c=mix(c,vec3(1.,.93,.72),smoothstep(.16,-.02,y)*.55);float s=dot(v,S);c=mix(c,vec3(1.,.95,.66),smoothstep(.978,.98,s)*.35);c=mix(c,vec3(1.,.97,.75),smoothstep(.9895,.9905,s));",
`vec3 c=mix(kHor,kTop,smoothstep(0.,.75,y));c=mix(c,kWarm,smoothstep(.2,-.02,y)*kWa);
 if(kSt>0.){vec2 g=vec2(atan(v.x,-v.z),y)*34.;vec2 i=floor(g),f=fract(g)-.5;float r=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5);vec2 o=vec2(fract(r*17.),fract(r*31.))-.5;float d=length(f-o*.7);c+=vec3(1.,.96,.85)*step(.72,r)*step(d,.045+.06*fract(r*53.))*kSt;}
 if(kAu>0.){float x=atan(v.x,-v.z);for(int k=0;k<3;k++){float q=float(k),b=.34+q*.13+.07*sin(x*3.+q*2.+t*.1)+.03*sin(x*9.+q);float e=y-b;c+=mix(vec3(.05,.9,.5),vec3(.5,.2,.9),clamp(e*4.,0.,1.))*smoothstep(-.012,.01,e)*exp(-max(e,0.)*8.)*(.55+.45*sin(x*46.+q*5.+sin(x*11.)*2.))*kAu;}}
 float s=dot(v,kSd);float w=(1.-s)/kSz;c=mix(c,kSc,smoothstep(.022,.02,w)*.35);c=mix(c,kSc,smoothstep(.0105,.0095,w));`);
r("mix(vec3(.55,.79,.93),vec3(.86,.95,.98),a.y),a.x*.8)","mix(kSh,kLit,a.y*.8),a.x*.8*kCl)");r("mix(vec3(.6,.77,.95),vec3(1.),a.y),a.x)","mix(kSh,kLit,a.y),a.x*kCl)");
r("B: { value: shore } },","B: { value: shore }, ...LK },");r("uniform samplerCube E;uniform vec2 sc;","uniform samplerCube E;uniform vec2 sc;uniform vec3 lkFo,lkLi,lkRt;");r("rgb*vec3(.8,.96,1.02);","rgb*lkRt;");r("vec3 li=vec3(.78,.97,1.);","vec3 li=lkLi;");r("mix(o,vec3(1.),wh)","mix(o,lkFo,wh)");
return s};
