// Zampe Turbo: motore, partita, rete e menu. Gli animali 3D stanno in beast.js, i modelli in m/
import{setup,load,drop,Rig,MOSSE,COLORS,HATS,WEARS}from'./beast.js?v=12270616';
const $=i=>document.getElementById(i);
const fail=t=>{$('lt').textContent=t};
let T;
try{T=await import('./lib/three.module.min.js')}catch(e){fail('Connessione assente, ricarica');throw e}
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{min,max,abs,sin,cos,PI,hypot,random,exp,floor}=Math;
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const pause=()=>new Promise(r=>setTimeout(r));
const prog=async p=>{$('lb').style.width=p+'%';await pause()};

/* ---------- preferenze ---------- */
const pref={an:'squalo',fmt:1,diff:0,rule:'norm',qual:'auto',snd:true,ori:'o',ctl:'d',name:'',coins:200,cups:0,gk:'panda',cam:'f',own:[],oc:[0],oh:[0],ow:[0],os:[0],look:{},win:0,play:0,tour:null};
try{Object.assign(pref,JSON.parse(localStorage.getItem('zt2')||'{}'))}catch{}
if(!pref.name)pref.name='Bestia'+Math.floor(10+Math.random()*90);
/* ---------- orientamento: su telefono verticale il gioco si mette in orizzontale da solo ---------- */
let W=innerWidth,H=innerHeight,rot=false;const touch=matchMedia('(pointer:coarse)').matches;
function layout(){const w=innerWidth,h=innerHeight;rot=touch&&h>w&&pref.ori==='o';W=rot?h:w;H=rot?w:h;const a=$('app');a.style.cssText=`width:${W}px;height:${H}px;transform:${rot?`translate(${w}px,0) rotate(90deg)`:'none'}`;a.classList.toggle('rot',rot);a.classList.toggle('port',H>W);const z=max(1,min(H>W?W/400:W/800,H>W?H/700:H/400,1.7));for(const i of['menu','end','pause','opts','inst'])$(i).style.zoom=z;setTimeout(()=>{KS=min(pref.ks||1,keyMax());a.style.setProperty('--k',KS)})}
const loc=e=>rot?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY};
const save=()=>{try{localStorage.setItem('zt2',JSON.stringify(pref))}catch{}};

/* ---------- renderer ---------- */
let R;
try{R=new T.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'})}catch(e){fail('Il telefono non supporta WebGL');throw e}
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.info.autoReset=true;
const S=new T.Scene(),C=new T.PerspectiveCamera(62,1,.2,900);
const U={t:{value:0},ball:{value:V(0,3,0)},act:{value:Array.from({length:9},()=>new T.Vector4(0,-99,0,0))},me:{value:V()},hit:{value:0},hype:{value:0},cA:{value:new T.Color(1,.13,.05)},cB:{value:new T.Color(.01,.62,.56)}};
const SUN=V(.62,.42,.66).normalize();
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;

/* ---------- cielo cotto in cubemap + luce ambientale ---------- */
layout();setup(T);await document.fonts?.load('800 50px BC').catch(()=>{});await prog(5);
{
 const sc=new T.Scene(),m=new T.ShaderMaterial({side:T.BackSide,uniforms:{s:{value:SUN}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 s;${NOISE}
 void main(){vec3 v=normalize(d);float y=v.y,sd=max(dot(v,s),0.);
 vec3 c=mix(vec3(1.25,.52,.24),vec3(.62,.27,.42),smoothstep(0.,.22,y));c=mix(c,vec3(.13,.17,.46),smoothstep(.12,.75,y));
 c+=vec3(1.5,.62,.2)*pow(sd,6.)*.5+vec3(2.2,1.2,.5)*pow(sd,60.);
 if(y>.01){vec2 q=v.xz/(y+.16)*1.5;float n=fbm(q+fbm(q*1.7)*.7),k=smoothstep(.47,.8,n),e=fbm(q+s.xz*.18+fbm(q*1.7)*.7);
  vec3 cl=mix(vec3(.42,.2,.36),vec3(1.9,.92,.55),clamp((n-e)*3.+.45,0.,1.));cl+=vec3(2.,1.,.4)*pow(sd,10.)*(1.-k*.6);c=mix(c,cl,k*smoothstep(.01,.16,y)*.88);}
 c+=vec3(38.,24.,11.)*smoothstep(.9988,.9994,sd);
 float a=atan(v.z,v.x),r=fbm(vec2(a*5.+9.,2.))*.17-.015,r2=fbm(vec2(a*11.,7.))*.1-.01;
 if(y<r)c=mix(vec3(.4,.17,.27),vec3(1.05,.45,.27),smoothstep(r,-.03,y));if(y<r2)c=mix(vec3(.2,.085,.14),vec3(.7,.3,.18),smoothstep(r2,-.03,y));
 if(y<-.01)c=vec3(.2,.12,.05);
 gl_FragColor=vec4(c,1.);}`});
 sc.add(new T.Mesh(new T.SphereGeometry(10,48,32),m));
 const rt=new T.WebGLCubeRenderTarget(1024,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),cc=new T.CubeCamera(.1,50,rt);cc.update(R,sc);S.background=rt.texture;
 S.environment=new T.PMREMGenerator(R).fromScene(sc,.02,.1,50).texture;
}
const sun=new T.DirectionalLight(0xffd0a0,5.2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;
Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:10,far:180});S.add(sun,sun.target,new T.HemisphereLight(0xffb9a0,0x4d6b22,.9));

/* ---------- arena: fisica come campo di distanza ---------- */
/* tre campi: piu giocatori, piu spazio */
const DIM={1:[33,48,21,15,7.2,5.3],2:[39,56,24,18,7.8,5.6],3:[46,66,27,21,8.4,5.9]};
let HW,HL,HH,RC,GW,GH,BR=2.1,FMT=0;const RF=5,GD=7.5,GT=3.2,HOV=1.25;
const world=new T.Group(),NETS=[];let AR=null,per=[],TURF,grass,discMat,bgDirty=true,bgNew=false;S.add(world);
const rr=(x,z)=>{const a=abs(x)-HW+RC,b=abs(z)-HL+RC;return min(max(a,b),0)+hypot(max(a,0),max(b,0))-RC};
/* vicino alla porta la rampa si stringe, cosi il palo sta su erba piatta */
const rbAt=x=>lerp(.7,RF,sstep(GW+.6,GW+9,abs(x)));
function dist(x,y,z){const ax=abs(x),q=HL-abs(z);
 if(ax<GW&&y<GH&&q<14)return min(y,hypot(GW-ax,q),hypot(GH-y,q));
 const R=y<HH/2?rbAt(x):RF,a=rr(x,z)+R,b=abs(y-HH/2)-HH/2+R;return -(min(max(a,b),0)+hypot(max(a,0),max(b,0))-R)}
const E=.04,norm=(p,o)=>o.set(dist(p.x+E,p.y,p.z)-dist(p.x-E,p.y,p.z),dist(p.x,p.y+E,p.z)-dist(p.x,p.y-E,p.z),dist(p.x,p.y,p.z+E)-dist(p.x,p.y,p.z-E)).normalize();

/* ---------- arena: geometria, ricostruita per ogni formato ---------- */
const goalLights=[];
function sweep(pr0,smooth){const F=typeof pr0==='function'?per.map(p=>pr0(rbAt(p[0]))):null,pr=F?F[0]:pr0;const P=[],I=[],UV=[];const segs=smooth?[pr]:pr.slice(1).map((p,i)=>[pr[i],p]);
 for(const sg of segs){const b=P.length/3,n=per.length;let L=0;sg.forEach((q0,j)=>{const q1=q0;let l=0;per.forEach((p,i)=>{const q=F?F[i][j]:q0,x=p[0]+p[2]*q[0],z=p[1]+p[3]*q[0];if(i)l+=hypot(p[0]-per[i-1][0],p[1]-per[i-1][1]);P.push(x,q[1],z);UV.push(l,j?L+hypot(q1[0]-sg[j-1][0],q1[1]-sg[j-1][1]):0)});if(j)L+=hypot(q1[0]-sg[j-1][0],q1[1]-sg[j-1][1]);
  if(j)for(let i=0;i<n-1;i++){const a=b+(j-1)*n+i,c=b+j*n+i;I.push(a,a+1,c,c,a+1,c+1)}})}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();return g}
/* ---------- porte: pali, rete di stoffa simulata ---------- */
class Net{
 constructor(s,col){this.s=s;const P=[],pin=[],key=new Map(),id=(x,y,q,pn)=>{const k=[x,y,q].map(v=>Math.round(v*50)).join();let i=key.get(k);if(i===undefined){i=P.length/3;P.push(x,y,s*(HL+q));pin.push(pn?1:0);key.set(k,i)}else if(pn)pin[i]=1;return i};
  const ref=[],uv=[],ix=[],L=[],add=(R,C,f)=>{const g=[];for(let r=0;r<=R;r++){g.push([]);for(let c=0;c<=C;c++){const[x,y,q,u,v,pn]=f(r/R,c/C,r,c);g[r].push(ref.length);ref.push(id(x,y,q,pn));uv.push(u,v)}}for(let r=0;r<=R;r++)for(let c=0;c<=C;c++){const a=g[r][c];if(c<C)L.push(ref[a],ref[g[r][c+1]]);if(r<R)L.push(ref[a],ref[g[r+1][c]]);if(r<R&&c<C)ix.push(a,g[r][c+1],g[r+1][c],g[r+1][c],g[r][c+1],g[r+1][c+1])}};
  const NC=26,RT=5,RS=13,sl=hypot(GH,GD-GT);add(RT+RS,NC,(a,b,r,c)=>{const x=lerp(-GW,GW,b);if(r<=RT){const q=GT*r/RT;return[x,GH,q,x,q,r===0]}const k=(r-RT)/RS;return[x,GH*(1-k),lerp(GT,GD,k),x,GT+sl*k,r===RT+RS]});
  for(const d of[-1,1])add(RS,RT,(a,b,r,c)=>{const y=GH*(1-a),q=lerp(GT,GD,a)*b;return[d*GW,y,q,q,y,c===0||r===RS]});
  this.p=Float32Array.from(P);this.o=this.p.slice();this.r=this.p.slice();this.pin=pin;this.L=L;this.len=L.length/2;this.d=new Float32Array(this.len);for(let i=0;i<this.len;i++){const a=L[i*2]*3,b=L[i*2+1]*3;this.d[i]=hypot(P[a]-P[b],P[a+1]-P[b+1],P[a+2]-P[b+2])}this.ref=ref;this.wake=0;
  const g=this.g=new T.BufferGeometry();g.setAttribute('position',this.a=new T.BufferAttribute(new Float32Array(ref.length*3),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);this.fl={value:0};
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{c:{value:col},f:this.fl,op:this.op={value:1},sun:{value:SUN}},vertexShader:'varying vec2 u;varying vec3 n,w;void main(){u=uv;n=normal;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 u;varying vec3 n,w;uniform vec3 c,sun;uniform float f,op;void main(){vec2 q=vec2(u.x+u.y,u.x-u.y)*1.55,e=fwidth(q),a=abs(fract(q)-.5);vec2 l=1.-smoothstep(vec2(.055),vec2(.055)+e*1.2,a);float k=max(l.x,l.y);k=mix(k,.24,smoothstep(.35,1.1,max(e.x,e.y)));
   float d=abs(dot(normalize(n+1e-5),sun)),s=.45+.75*d;vec3 o=mix(vec3(1.,.93,.84),c,.22)*s*1.15+c*f*2.2;gl_FragColor=vec4(o,k*.92*op);}`});
  const M=new T.Mesh(g,m);M.frustumCulled=false;M.renderOrder=2;AR.add(M);this.copy()}
 copy(){const a=this.a.array,p=this.p;this.ref.forEach((r,i)=>{a[i*3]=p[r*3];a[i*3+1]=p[r*3+1];a[i*3+2]=p[r*3+2]});this.a.needsUpdate=true;this.g.computeVertexNormals()}
 step(dt,B){this.fl.value*=exp(-dt*1.6);const near=B.filter(b=>b.p.z*this.s>HL-b.r-.5&&abs(b.p.x)<GW+4);if(near.length)this.wake=2.2;else this.wake-=dt;if(this.wake<=0)return;const p=this.p,o=this.o,r=this.r,n=p.length,k=min(1,dt*60);
  for(let i=0;i<n;i++){if(this.pin[i/3|0])continue;const v=(p[i]-o[i])*.955;o[i]=p[i];p[i]+=v+(r[i]-p[i])*.05*k-(i%3===1?.0012:0)}
  for(let it=0;it<3;it++){for(let i=0;i<this.len;i++){const a=this.L[i*2],b=this.L[i*2+1],A=a*3,Bb=b*3,x=p[Bb]-p[A],y=p[Bb+1]-p[A+1],z=p[Bb+2]-p[A+2],l=hypot(x,y,z)||1e-4,e=(l-this.d[i])/l*.36;if(e<0)continue;const wa=this.pin[a]?0:this.pin[b]?1:.5,wb=this.pin[b]?0:this.pin[a]?1:.5;p[A]+=x*e*wa*2*.7;p[A+1]+=y*e*wa*2*.7;p[A+2]+=z*e*wa*2*.7;p[Bb]-=x*e*wb*2*.7;p[Bb+1]-=y*e*wb*2*.7;p[Bb+2]-=z*e*wb*2*.7}
   for(const b of near){const R=b.r+.14,cx=b.p.x,cy=b.p.y,cz=b.p.z;for(let i=0;i<n;i+=3){if(this.pin[i/3])continue;const x=p[i]-cx,y=p[i+1]-cy,z=p[i+2]-cz,d2=x*x+y*y+z*z;if(d2<R*R&&d2>1e-6){const d=Math.sqrt(d2),q=(R-d)/d;p[i]+=x*q;p[i+1]+=y*q;p[i+2]+=z*q;if(p[i+1]<.05)p[i+1]=.05}}}}
  this.copy()}
}
let SLN,SQ,SY;
/* la rete spinge indietro in modo elastico: il corpo la gonfia e poi si ferma */
function netPush(p,v,r,h,soft,real){const az=abs(p.z);if(az<=HL)return;const s=Math.sign(p.z),q=az-HL,w=clamp(q/1.2),K=soft?62:260,cD=soft?6:16,mP=soft?3.3:.7;let hit=0;
 const pl=(d,nx,ny,nz,m)=>{const e=(r-d)*m;if(e<=0)return;const vn=v.x*nx+v.y*ny+v.z*nz;let a=e*K*h;if(vn<0)a+=-vn*min(1,cD*h);v.x+=nx*a;v.y+=ny*a;v.z+=nz*a;const f=1-min(1,2.2*h);v.x*=f;v.z*=f;if(vn<hit)hit=vn;if(e>mP){const c=e-mP;p.x+=nx*c;p.y+=ny*c;p.z+=nz*c;const t=v.x*nx+v.y*ny+v.z*nz;if(t<0){v.x-=nx*t;v.y-=ny*t;v.z-=nz*t}}};
 pl(GW-abs(p.x),-Math.sign(p.x)||1,0,0,w);if(q<GT+1)pl(GH-p.y,0,-1,0,w);pl((q-GD)*SQ+p.y*SY,0,SY,SQ*s,1);if(real&&hit<-9){snd('net',clamp(-hit/40))}}
function buildArena(f){if(FMT===f)return;FMT=f;[HW,HL,HH,RC,GW,GH]=DIM[f];SLN=hypot(GH,GD-GT);SQ=-GH/SLN;SY=-(GD-GT)/SLN;const scene=S,fm=f;if(AR){world.remove(AR);AR.traverse(o=>{o.geometry?.dispose();const m=o.material;if(m){m.uniforms?.m?.value?.dispose?.();m.dispose()}if(o.isInstancedMesh)o.dispose()});NETS.length=0}
AR=new T.Group();world.add(AR);{const S=AR;
per=[];{const cs=[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]];for(const[x,z,k]of cs)for(let i=0;i<=12;i++){const a=(k+i/12)*PI/2;per.push([x*(HW-RC)+cos(a)*RC,z*(HL-RC)+sin(a)*RC,cos(a),sin(a)]);if((k===0||k===2)&&i===12){const X=[GW+9,GW+7,GW+5.5,GW+4,GW+2.6,GW+1.2,GW,0,-GW,-GW-1.2,-GW-2.6,-GW-4,-GW-5.5,-GW-7,-GW-9];for(const u of X)per.push([u*z,z*HL,0,z])}}per.push(per[0])}
TURF=NOISE+`uniform vec4 act[9];uniform vec3 ball,cA,cB;uniform float t;
float ln(float d,float w){return 1.-smoothstep(w,w+.07,abs(d));}
float lines(vec2 p){float r=length(p);float m=max(ln(r-${(HL*.175).toFixed(1)},.14),ln(p.y,.14));m=max(m,1.-smoothstep(.5,.6,r));
 vec2 q=vec2(abs(p.x),abs(p.y));float bx=max(q.x-${(HW*.42).toFixed(1)},${(HL-17).toFixed(1)}-q.y);m=max(m,ln(bx,.14)*step(q.y,${(HL-.4).toFixed(2)}));m=max(m,ln(q.y-${(HL-.15).toFixed(2)},.18));return m;}
vec3 turf(vec2 p){float s=smoothstep(.47,.53,abs(fract(p.y/12.)*2.-1.));float n=fbm(p*.35),f=vn(p*9.);
 vec3 c=mix(vec3(.036,.125,.014),vec3(.075,.215,.026),s);c*=.72+n*.6;c*=.75+f*.5;
 c=mix(c,vec3(.17,.16,.04),smoothstep(.58,.85,n)*.35);
 vec3 tc=p.y>0.?cB:cA;c=mix(c,tc*.3,smoothstep(${(HL*.57).toFixed(1)},${HL.toFixed(1)},abs(p.y))*.22);
 return mix(c,vec3(.8,.79,.72)*(.75+f*.3),lines(p)*.9);}
float cao(vec3 w){float a=1.;for(int i=0;i<9;i++){vec3 d=w-act[i].xyz;a*=1.-.62*exp(-dot(d.xz,d.xz)*.42)*exp(-abs(d.y)*.45);}vec3 b=w-ball;a*=1.-.7*exp(-dot(b.xz,b.xz)*.6)*exp(-max(-b.y-1.2,0.)*.4);return a;}
vec3 rings(vec3 w){vec3 e=vec3(0);for(int i=0;i<9;i++){vec4 a=act[i];if(a.w==0.)continue;float r=length(w.xz-a.xz);vec3 c=a.w>0.?cA:cB;float me=abs(a.w)>1.5?1.:0.;float k=exp(-abs(r-1.9)*9.);e+=(c+me*vec3(.55,.5,.4))*k*.9*exp(-max(a.y-1.3,0.)*.25);}
 float r=length(w.xz-ball.xz),h=clamp((ball.y-3.)*.2,0.,1.);e+=vec3(1.3,.95,.35)*(exp(-abs(r-1.4-.15*sin(t*6.))*9.)+.6*exp(-r*r*8.))*h;return e;}
`;
const turfU=s=>Object.assign(s.uniforms,{act:U.act,ball:U.ball,cA:U.cA,cB:U.cB,t:U.t});
const HOLE=`if(abs(vW.x)<${GW.toFixed(1)}&&vW.y<${GH.toFixed(1)}&&abs(vW.z)>${(HL-1.5).toFixed(2)})discard;`;
const turfMat=hole=>{const m=new T.MeshStandardMaterial({roughness:.82,side:T.DoubleSide,envMapIntensity:.55});m.customProgramCacheKey=()=>'turf'+hole+'-'+fm;
 m.onBeforeCompile=s=>{turfU(s);s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader='varying vec3 vW;\n'+TURF+s.fragmentShader.replace('#include <color_fragment>',(hole===1?`if(vW.y>1.75)discard;${HOLE}`:hole===2?'diffuseColor.a*=1.-smoothstep(5.,10.5,length(vW.xz));':'')+`diffuseColor.rgb=turf(vW.xz)*cao(vW);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9),step(1.55,vW.y));`)
 .replace('#include <normal_fragment_maps>','{vec2 q=vW.xz*7.;float d=length(vW-cameraPosition);vec3 b=vec3(vn(q)-.5,0.,vn(q+31.)-.5)*.9*exp(-d*.03);normal=normalize(normal+(viewMatrix*vec4(b,0.)).xyz);}')
 .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=rings(vW);')};return m};
discMat=turfMat(2);discMat.transparent=true;
const filF=R=>{const o=[];for(let i=0;i<=8;i++){const a=i/8*PI/2;o.push([-R+sin(a)*R,R-cos(a)*R])}o.push([0,RF+.01]);return o};
{const sh=new T.Shape();per.forEach((p,i)=>sh[i?'lineTo':'moveTo'](p[0]-p[2]*rbAt(p[0]),-(p[1]-p[3]*rbAt(p[0]))));const g=new T.ShapeGeometry(sh);g.rotateX(-PI/2);
 const a=new T.Mesh(g,turfMat(0)),b=new T.Mesh(sweep(filF,1),turfMat(1));a.receiveShadow=b.receiveShadow=true;S.add(a,b);
 for(const s of[-1,1]){const q=new T.Mesh(new T.PlaneGeometry(GW*2+1,GD+4.5).rotateX(-PI/2).translate(0,.006,s*(HL+(GD+4.5)/2-1.4)),a.material);q.receiveShadow=true;S.add(q)}
 const og=new T.Mesh(sweep([[-.8,-.03],[13,-.03]]),new T.MeshStandardMaterial({color:0x8c4a33,roughness:.95,side:T.DoubleSide}));og.receiveShadow=true;S.add(og)}
/* vetro esagonale che si accende vicino alla palla */
const glass=(col,k,hole)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{ball:U.ball,me:U.me,t:U.t,hit:U.hit,c:{value:col},k:{value:k}},
 vertexShader:'varying vec3 vW,vN;varying vec2 vU;void main(){vU=uv;vN=normal;vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',
 fragmentShader:`varying vec3 vW,vN;varying vec2 vU;uniform vec3 ball,me,c;uniform float t,k,hit;
 float hex(vec2 p){p*=.62;vec2 r=vec2(1.,1.732),h=r*.5,a=mod(p,r)-h,b=mod(p-h,r)-h;vec2 g=dot(a,a)<dot(b,b)?a:b;g=abs(g);return .5-max(dot(g,normalize(r)),g.x);}
 void main(){${hole?`if(vW.y<1.75)discard;${HOLE}`:''}
 float e=hex(vU),w=fwidth(e),l=1.-smoothstep(.02,.03+w,e);float d=length(vW-ball),g=exp(-d*.3)*(1.+hit*2.5),m=exp(-length(vW-me)*.4);
 vec3 v=normalize(cameraPosition-vW);float f=pow(clamp(1.-abs(dot(v,normalize(vN+1e-5))),0.,1.),4.);
 float y=vW.y,band=exp(-abs(y-1.75)*7.);
 vec3 o=c*(l*(k+g*3.+m*.8)+g*.22+band*2.4)+vec3(1.,.6,.4)*f*.1;gl_FragColor=vec4(o,clamp(f*.12+l*.05,0.,1.));}`});
{const w=R=>{const o=[...filF(R),[0,HH-RF]];for(let i=1;i<=6;i++){const a=i/6*PI/2;o.push([-RF+cos(a)*RF,HH-RF+sin(a)*RF])}return o};
 const m=new T.Mesh(sweep(w,1),glass(new T.Color(1,.72,.5),.05,1));m.renderOrder=3;S.add(m)}
for(const s of[-1,1]){const col=s<0?U.cA.value:U.cB.value;NETS.push(new Net(s,col));
 const pm=new T.MeshStandardMaterial({color:0xffffff,emissive:col,emissiveIntensity:.55,roughness:.28,metalness:.1}),dk=new T.MeshStandardMaterial({color:0xe8dccb,roughness:.4,metalness:.3});NETS[NETS.length-1].ms=[pm,dk];
 const tb=(a,b,r=.3,m=pm)=>{const q=new T.Mesh(new T.CapsuleGeometry(r,a.distanceTo(b),6,16),m);q.position.copy(a).lerp(b,.5);q.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());q.castShadow=q.receiveShadow=true;S.add(q)};
 const z=s*HL,zb=s*(HL+GD),zt=s*(HL+GT);for(const x of[-GW,GW]){tb(V(x,0,z),V(x,GH,z));tb(V(x,.08,z),V(x,.08,zb),.1,dk);tb(V(x,GH,z),V(x,GH,zt),.09,dk);tb(V(x*1.06,0,s*(HL+GD+2.8)),V(x*1.06,GH+1,s*(HL+GD+2.8)),.13,dk);tb(V(x*1.06,GH+.9,s*(HL+GD+2.8)),V(x,GH,zt),.03,dk)}
 tb(V(-GW,GH,z),V(GW,GH,z));tb(V(-GW,.08,zb),V(GW,.08,zb),.1,dk);
 const gi=s<0?0:1;if(!goalLights[gi]){goalLights[gi]=new T.PointLight(col,160,24);scene.add(goalLights[gi])}goalLights[gi].position.set(0,4.8,s*(HL+2))}

/* ---------- stadio ---------- */
{const st=[[12.6,-.1]];st.push([12.6,2.4],[13.4,2.4]);let o=13.4,y=2.4;const seats=[];for(let i=0;i<11;i++){y+=1.15;st.push([o,y]);o+=1.75;st.push([o,y]);seats.push([o-.8,y])}st.push([o,y+3],[o+3,y+3],[o+3,-2]);
 S.add(new T.Mesh(sweep(st),new T.MeshStandardMaterial({color:0x6b4653,roughness:.85,side:T.DoubleSide})));
 const rf=new T.Mesh(sweep([[o+2.5,y+14],[o-10,y+11.4],[o-10,y+11],[o+2.5,y+13]]),new T.MeshStandardMaterial({color:0xf2dccb,roughness:.5,metalness:.1,side:T.DoubleSide}));S.add(rf);
 S.add(new T.Mesh(sweep([[o-10.05,y+10.7],[o-10.05,y+11.3]]),new T.MeshBasicMaterial({color:new T.Color(5,3.2,1.8),side:T.DoubleSide})));
 const pil=new T.InstancedMesh(new T.CylinderGeometry(.35,.55,16,8),new T.MeshStandardMaterial({color:0xe9c9b4,roughness:.5}),28),M=new T.Matrix4();let pi=0,acc=99;for(let i=0;i<per.length-1&&pi<28;i++){const p=per[i],n=per[i+1];acc+=hypot(p[0]-(per[i-1]||p)[0],p[1]-(per[i-1]||p)[1]);if(acc<13)continue;acc=0;M.setPosition(p[0]+p[2]*(o+1.5),y+6,p[1]+p[3]*(o+1.5));pil.setMatrixAt(pi++,M)}pil.count=pi;S.add(pil);
 /* cartelloni LED */
 const cv=document.createElement('canvas');cv.width=2048;cv.height=64;const x=cv.getContext('2d');x.fillStyle='#160a24';x.fillRect(0,0,2048,64);x.font='800 50px BC,sans-serif';x.textBaseline='middle';
 [['ZAMPE TURBO','#ffc94a'],['FORZA BESTIE','#ff5a3c'],['VOLA ALTO','#19d3c5'],['TIRA FORTE','#fff8ec'],['ZAMPE TURBO','#ffc94a']].forEach(([s,c],i)=>{x.fillStyle=c;x.fillText(s,20+i*410,34,380)});
 const tx=new T.CanvasTexture(cv);tx.wrapS=T.RepeatWrapping;tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
 const led=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{m:{value:tx},t:U.t},vertexShader:'varying vec2 u;varying vec3 vW;void main(){u=uv;vW=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;varying vec3 vW;uniform sampler2D m;uniform float t;void main(){if(abs(vW.x)<${(GW+3).toFixed(1)}&&abs(vW.z)>${(HL-6).toFixed(1)})discard;vec3 c=texture2D(m,vec2(u.x/58.+t*.02,u.y/2.)).rgb;gl_FragColor=vec4(c*c*2.6+.01,1.);}`});
 S.add(new T.Mesh(sweep([[1.5,1.85],[1.5,3.85]]),led));
 /* pubblico: animaletti istanziati */
 const parts=[new T.IcosahedronGeometry(.62,1).scale(1,1.15,.9),new T.IcosahedronGeometry(.5,1).translate(0,.95,0)];for(const s of[-1,1])parts.push(new T.ConeGeometry(.17,.42,5).translate(s*.27,1.5,0));
 const P=[],N=[];for(let g of parts){g=g.index?g.toNonIndexed():g;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));
 const L=[];for(const[so,sy]of seats){for(let i=0;i<per.length-1;i++){const a=per[i],b=per[i+1],l=hypot(b[0]-a[0]+(b[2]-a[2])*so,b[1]-a[1]+(b[3]-a[3])*so),n=max(1,floor(l/1.85));for(let j=0;j<n;j++){if(random()<.14)continue;const k=(j+.5)/n,nx=lerp(a[2],b[2],k),nz=lerp(a[3],b[3],k);L.push([lerp(a[0],b[0],k)+nx*so,sy+.5,lerp(a[1],b[1],k)+nz*so,Math.atan2(-nx,-nz)])}}}
 const m=new T.MeshStandardMaterial({roughness:.95});m.onBeforeCompile=s=>{s.uniforms.t=U.t;s.uniforms.hy=U.hype;s.vertexShader='uniform float t,hy;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ph=fract(sin(dot(instanceMatrix[3].xz,vec2(12.98,78.2)))*43758.5);transformed.y+=abs(sin(t*(3.+ph*2.+hy*5.)+ph*6.28))*(.1+hy*1.1*ph);')};
 const im=new T.InstancedMesh(g,m,L.length),c=new T.Color(),pal=[0xd9773a,0x8d8f9c,0xf0e2cf,0x5a3d33,0xe8b04a,0x33303a,0xc9a27e];
 L.forEach((q,i)=>{M.makeRotationY(q[3]);M.setPosition(q[0],q[1],q[2]);im.setMatrixAt(i,M);const f=random();c.set(f<.24?(q[2]<0?0xff4a2c:0x10b8ac):pal[floor(random()*7)]).multiplyScalar(.6+random()*.4);im.setColorAt(i,c)});im.frustumCulled=false;S.add(im);
 /* acacie oltre gli spalti */
 const tr=new T.InstancedMesh(new T.CylinderGeometry(.5,1.1,30,6),new T.MeshStandardMaterial({color:0x3d2320}),26),cg=new T.IcosahedronGeometry(1,2),cp=cg.attributes.position;for(let i=0;i<cp.count;i++){const f=.85+.3*sin(cp.getX(i)*9+cp.getZ(i)*7);cp.setXYZ(i,cp.getX(i)*f,cp.getY(i)*f,cp.getZ(i)*f)}cg.computeVertexNormals();
 const cn=new T.InstancedMesh(cg,new T.MeshStandardMaterial({color:0x4a4a1c,roughness:1}),78);let k=0;for(let i=0;i<26;i++){const a=i/26*PI*2+random()*.2,r=HL+74+random()*50,X=cos(a)*r,Z=sin(a)*r;M.makeTranslation(X,14,Z);tr.setMatrixAt(i,M);for(let j=0;j<3;j++){M.makeScale(9+random()*5,1.8+random(),9+random()*5);M.setPosition(X+random()*10-5,28+j*2.4,Z+random()*10-5);cn.setMatrixAt(k++,M)}}S.add(tr,cn);
 /* fasci dei riflettori */
 const bm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:'varying float y;varying vec3 n,v;void main(){y=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'varying float y;varying vec3 n,v;void main(){float f=pow(clamp(abs(dot(normalize(n+1e-5),normalize(v))),0.,1.),2.5);gl_FragColor=vec4(vec3(1.,.72,.48)*f*pow(clamp(y,0.,1.),2.2)*.18,1.);}'});
 for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const cone=new T.Mesh(new T.CylinderGeometry(.8,13,82,24,1,true).translate(0,-41,0),bm);cone.position.set(a*(HW+16),34,b*(HL+18));cone.quaternion.setFromUnitVectors(V(0,-1,0),V(-a*(HW+10),-31,-b*(HL+4)).normalize());cone.renderOrder=4;S.add(cone);
  const h=new T.Mesh(new T.SphereGeometry(1.3,16,12),new T.MeshBasicMaterial({color:new T.Color(12,8.5,5.5)}));h.position.copy(cone.position);S.add(h)}
}

/* ---------- erba 3D attorno alla telecamera ---------- */
if(grass){scene.remove(grass);grass.geometry.dispose();grass.material.dispose()}
grass=(()=>{const N=46000,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.33,.55,0,.33,.55,0,0,1,0],3));g.setIndex([0,1,2,2,1,3,2,3,4]);
 const o=new Float32Array(N*4);for(let i=0;i<N*4;i++)o[i]=random();g.setAttribute('o',new T.InstancedBufferAttribute(o,4));g.instanceCount=N;
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.lights),act:U.act,ball:U.ball,cA:U.cA,cB:U.cB,t:U.t,ctr:{value:new T.Vector2()},sun:{value:SUN},sz:{value:34},gh:{value:1}},lights:true,
 vertexShader:`attribute vec4 o;uniform vec2 ctr;uniform float sz,gh;varying vec3 vC,vW;varying float vy;${TURF}
 #include <common>
 #include <shadowmap_pars_vertex>
 void main(){vec2 p=mod(o.xy*sz-ctr,sz)-sz*.5+ctr;float e=length(p-ctr)/(sz*.5);vec2 q=max(abs(p)-vec2(${(HW-RC).toFixed(1)},${(HL-RC).toFixed(1)}),0.);float inside=step(length(q),${RC-RF}.);
 float h=gh*(.16+.2*o.z)*(1.-smoothstep(.65,1.,e))*inside,a=o.w*6.283;vec3 b=vec3(position.x*.05*cos(a),position.y*h,position.x*.05*sin(a));
 vec2 bend=vec2(sin(t*1.7+p.x*.35+p.y*.2),cos(t*1.3+p.y*.3))*.07+vec2(cos(a),sin(a))*.09;
 for(int i=0;i<9;i++){vec2 d=p-act[i].xz;bend+=normalize(d+.001)*exp(-dot(d,d)*.7)*.18*step(act[i].y,1.8);}vec2 d=p-ball.xz;bend+=normalize(d+.001)*exp(-dot(d,d)*1.1)*.3*step(ball.y,1.7);
 b.xz+=bend*position.y*position.y;vec4 worldPosition=vec4(vec3(p.x,0.,p.y)+b,1.);vW=worldPosition.xyz;vy=position.y;vC=turf(p)*cao(vec3(p.x,0.,p.y));
 vec3 transformedNormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
 #include <shadowmap_vertex>
 gl_Position=projectionMatrix*viewMatrix*worldPosition;}`,
 fragmentShader:`varying vec3 vC,vW;varying float vy;uniform vec3 sun;
 #include <common>
 #include <packing>
 #include <lights_pars_begin>
 #include <shadowmap_pars_fragment>
 #include <shadowmask_pars_fragment>
 void main(){float s=getShadowMask();vec3 v=normalize(vW-cameraPosition);float tr=pow(max(dot(v,sun),0.),3.);
 vec3 c=vC*(.55+vy*1.15);gl_FragColor=vec4(c*(vec3(.62,.5,.55)+s*vec3(2.,1.45,.95)*(.62+tr*2.2*vy)),1.);}`});
 const M=new T.Mesh(g,m);M.frustumCulled=false;M.receiveShadow=true;scene.add(M);return M})();

}
layPads();bgDirty=bgNew=true}

/* ---------- animali ---------- */
/* ---------- animali: dati, statistiche, talenti ----------
   st = velocità, tiro, controllo, contrasto, salto, parata (0-100). su = mossa finale, el = il suo elemento.
   hb = hitbox [mezza larghezza, alto, basso, dietro, davanti], misurata dal corpo senza orecchie, coda e corna */
const KIND=[
{id:"squalo",n:"Squalo",ro:"Rompighiaccio",col:"#2c86b5",t:"naso",tn:"Naso fino",td:"Scatta forte sulla palla libera.",su:"Abisso Bianco",el:"acqua",fa:"In natura ha più file di denti di ricambio.",st:[82, 84, 66, 78, 66, 60],glow:[0.2, 0.9, 2.6],hb:[0.43, 0.51, -0.79, -0.97, 1.91],pr:0,gira:'vite',pv:-.28},
{id:"tigre",n:"Tigre",ro:"Bomber",col:"#f29a1f",t:"agguato",tn:"Agguato",td:"Il suo tiro è il più forte del gioco.",su:"Doppio Artiglio Solare",el:"fuoco",fa:"Ogni tigre ha strisce uniche, come le impronte.",st:[80, 90, 74, 72, 70, 58],glow:[2.8, 1.3, 0.1],hb:[0.39, 0.74, -1.12, -1.24, 1.83],pr:0},
{id:"volpe",n:"Volpe",ro:"Fantasista",col:"#3aa58c",t:"riflessi",tn:"Riflessi",td:"Gira e accelera più in fretta di chiunque.",su:"Nove Code di Fiamma",el:"fuoco",fa:"Sente un topolino muoversi sotto la neve.",st:[84, 62, 94, 58, 78, 56],glow:[2.6, 0.7, 0.1],hb:[0.29, 0.88, -1.1, -0.91, 1.62],pr:0},
{id:"lupo",n:"Lupo",ro:"Mediano",col:"#7383a8",t:"caccia",tn:"Caccia",td:"Lontano dalla palla corre più forte.",su:"Luna Spezzata",el:"ombra",fa:"Può fare decine di chilometri in un giorno.",st:[84, 72, 78, 80, 74, 60],glow:[0.7, 1.1, 2.6],hb:[0.32, 0.93, -1.14, -1.05, 1.79],pr:0,ty:'ulula'},
{id:"panda",n:"Panda",ro:"Muro",col:"#5d9b43",t:"peso",tn:"Peso massimo",td:"Con la palla quasi nessuno riesce a contrastarlo.",su:"Valanga di Bambù",el:"natura",fa:"Passa metà della giornata a mangiare bambù.",st:[64, 80, 62, 92, 60, 94],glow:[0.5, 2.4, 0.5],hb:[0.49, 0.73, -1.17, -1.17, 1.59],pr:0},
{id:"coniglio",n:"Coniglio",ro:"Aereo",col:"#d8719a",t:"molla",tn:"Molla",td:"Fa tre salti invece di due.",su:"Calcio Lunare",el:"cosmo",fa:"Vede quasi tutto intorno a sé, anche dietro.",st:[80, 60, 86, 52, 100, 74],glow:[2.4, 0.6, 1.5],hb:[0.5, 0.65, -1.17, -1.05, 1.42],pr:0,hop:1,gira:'avvita'},
{id:"cinghiale",n:"Cinghiale",ro:"Incursore",col:"#b5653a",t:"fiuto",tn:"Gran fiuto",td:"Le bacche gli caricano il doppio la mossa finale.",su:"Zanna Sismica",el:"terra",fa:"Scava col grugno cercando cibo a naso.",st:[84, 74, 66, 84, 62, 56],glow:[2.8, 1.1, 0.3],hb:[0.36, 0.63, -1.05, -1.05, 1.93],pr:0},
{id:"husky",n:"Husky",ro:"Trascinatore",col:"#4b7fd1",t:"slitta",tn:"Partenza lanciata",td:"Comincia ogni partita con la mossa finale a metà.",su:"Aurora Boreale",el:"ghiaccio",fa:"È nato per tirare slitte per ore senza fermarsi.",st:[86, 70, 80, 70, 74, 62],glow:[0.4, 1.4, 2.8],hb:[0.32, 0.9, -1.13, -0.98, 1.6],pr:0,ty:'ulula'},
{id:"toro",n:"Toro",ro:"Ariete d’area",col:"#a63d2f",t:"rosso",tn:"Vede rosso",td:"Quando la squadra perde, corre di più.",su:"Corna d’Inferno",el:"fuoco",fa:"Non vede bene il rosso, lo irrita il movimento.",st:[80, 92, 54, 88, 56, 60],glow:[3, 0.4, 0.1],hb:[0.45, 0.75, -1.07, -1.14, 1.93],pr:0,ty:'pesante'},
{id:"zebra",n:"Zebra",ro:"Ala",col:"#4a4a55",t:"zigzag",tn:"Zig zag",td:"Cambia direzione senza perdere velocità.",su:"Tempesta Bicolore",el:"fulmine",fa:"Ogni zebra ha il suo disegno di strisce.",st:[92, 66, 84, 56, 74, 54],glow:[2.4, 2.4, 2.4],hb:[0.35, 1.08, -1.03, -1.08, 1.82],pr:300},
{id:"ariete",n:"Ariete",ro:"Testatore",col:"#c2a36b",t:"testata",tn:"Testata",td:"Chi subisce il suo contrasto resta stordito di più.",su:"Martello del Monte",el:"terra",fa:"Le corna crescono per tutta la vita.",st:[76, 82, 68, 84, 78, 62],glow:[2.4, 1.8, 0.9],hb:[0.42, 0.78, -1.08, -0.95, 1.57],pr:350},
{id:"leone",n:"Leone",ro:"Capitano",col:"#c8452f",t:"ruggito",tn:"Ruggito",td:"La sua mossa finale si carica prima delle altre.",su:"Ruggito del Re",el:"luce",fa:"Il ruggito si sente fino a otto chilometri.",st:[78, 86, 76, 78, 70, 66],glow:[3, 0.8, 0.2],hb:[0.44, 0.87, -1.12, -1.2, 1.93],pr:400},
{id:"cervo",n:"Cervo",ro:"Colpitore",col:"#7a8a3c",t:"cornata",tn:"Cornata",td:"Le palle alte le colpisce più forte.",su:"Foresta Infinita",el:"natura",fa:"Perde i palchi ogni anno e li rifà nuovi.",st:[88, 70, 82, 56, 90, 64],glow:[1.3, 2.2, 0.4],hb:[0.31, 1.08, -1.08, -0.99, 1.55],pr:450},
{id:"ghepardo",n:"Ghepardo",ro:"Freccia",col:"#e6bd2e",t:"sprint",tn:"Motore puro",td:"Senza palla nessuno gli sta dietro.",su:"Lampo Dorato",el:"fulmine",fa:"Corre a circa cento chilometri orari.",st:[98, 62, 80, 50, 72, 52],glow:[2.8, 2, 0.2],hb:[0.27, 0.88, -1.14, -1.04, 1.56],pr:500},
{id:"orso",n:"Orso bruno",ro:"Difensore",col:"#8a5a35",t:"zampata",tn:"Zampata",td:"Da quasi fermo tira fortissimo.",su:"Furia del Bosco",el:"natura",fa:"Prima del letargo mangia quasi senza sosta.",st:[70, 84, 62, 88, 64, 88],glow:[2.4, 1.1, 0.3],hb:[0.47, 0.76, -1.17, -1.18, 1.77],pr:650},
{id:"coccodrillo",n:"Coccodrillo",ro:"Rubapalloni",col:"#6f9a2f",t:"morso",tn:"Morso",td:"Ruba palla anche da più lontano.",su:"Vortice della Palude",el:"acqua",fa:"Cambia i denti per tutta la vita.",st:[70, 74, 72, 94, 50, 76],glow:[1.2, 2.6, 0.3],hb:[0.55, -0.43, -1.19, -0.79, 2.17],pr:700,gira:'vite',pv:-.6},
{id:"elefante",n:"Elefante",ro:"Torre",col:"#8d6fb0",t:"zanne",tn:"Colpo di zanne",td:"I suoi colpi al volo sono cannonate.",su:"Proboscide Tifone",el:"vento",fa:"La proboscide ha decine di migliaia di fasci muscolari.",st:[64, 92, 66, 84, 50, 88],glow:[1.6, 0.9, 2.8],hb:[0.57, 1.03, -1.22, -1.26, 1.58],pr:700,ty:'pesante'},
{id:"ippopotamo",n:"Ippopotamo",ro:"Portiere",col:"#a5677d",t:"muro",tn:"Tappo",td:"In porta copre più spazio di tutti.",su:"Cratere Reale",el:"terra",fa:"Sott’acqua cammina sul fondo invece di nuotare.",st:[66, 80, 56, 88, 50, 98],glow:[2.2, 0.8, 1.4],hb:[0.58, 0.55, -1.19, -1.28, 2.13],pr:750,ty:'pesante'},
{id:"rinoceronte",n:"Rinoceronte",ro:"Sfondatore",col:"#4f8f93",t:"carica",tn:"Carica",td:"In corsa è difficilissimo togliergli la palla.",su:"Corno Meteora",el:"cosmo",fa:"Il corno è di cheratina, come le tue unghie.",st:[78, 88, 54, 92, 52, 66],glow:[0.6, 2.2, 2.2],hb:[0.53, 0.6, -1.18, -1.29, 2.1],pr:800,ty:'pesante'},
{id:"polare",n:"Orso polare",ro:"Gelatore",col:"#5fb3cf",t:"gelo",tn:"Gelo",td:"Chi subisce il suo contrasto resta congelato.",su:"Zero Assoluto",el:"ghiaccio",fa:"Sotto il pelo bianco ha la pelle nera.",st:[70, 82, 64, 86, 68, 92],glow:[0.6, 2, 2.8],hb:[0.48, 0.8, -1.17, -1.19, 1.89],pr:800},
{id:"pantera",n:"Pantera",ro:"Ombra",col:"#5b4b8a",t:"felpato",tn:"Passo felpato",td:"Con la palla corre veloce come senza.",su:"Notte Senza Fine",el:"ombra",fa:"È un leopardo o un giaguaro col mantello nero.",st:[88, 72, 90, 66, 82, 64],glow:[1.4, 0.4, 2.8],hb:[0.34, 0.72, -1.14, -1.19, 1.74],pr:900},
{id:"nevi",n:"Leopardo delle nevi",ro:"Acrobata",col:"#8fa3b5",t:"coda",tn:"Timone",td:"In aria si controlla meglio di tutti.",su:"Forbici di Cristallo",el:"ghiaccio",fa:"Usa la lunga coda per restare in equilibrio.",st:[80, 70, 88, 60, 92, 78],glow:[1.4, 2, 2.8],hb:[0.37, 0.74, -1.14, -1.1, 1.6],pr:900},
{id:"orca",n:"Orca",ro:"Regina",col:"#1f5f8b",t:"onda",tn:"Onda",td:"Ogni passaggio riuscito gli carica di più la finale.",su:"Onda Imperiale",el:"acqua",fa:"È il delfino più grande che esista.",st:[80, 82, 80, 68, 72, 84],glow:[0.3, 1.3, 3],hb:[0.49, 0.71, -0.85, -0.98, 1.85],pr:1500,gira:'vite',pv:-.28,vert:1},
{id:"triceratopo",n:"Triceratopo",ro:"Leggenda",col:"#b5532f",t:"scudo",tn:"Scudo",td:"Da davanti è quasi impossibile togliergli la palla.",su:"Estinzione",el:"cosmo",fa:"È vissuto circa 66 milioni di anni fa.",st:[68, 90, 58, 92, 50, 82],glow:[2.6, 1.6, 0.2],hb:[0.57, 1.08, -1.14, -1.34, 1.95],pr:2500,ty:'pesante'},
];
for(const K of KIND){const[v,p,c,,j]=K.st,u=(x,a,b)=>lerp(a,b,clamp((x-54)/46,0,1)),[hx,y1,y0,z0,z1]=K.hb,vol=2*hx*(y1-y0)*(z1-z0);K.sp=u(v,.92,1.12);K.ac=u(c,.85,1.25);K.tu=u(c,.88,1.22)*(K.t==='riflessi'?1.12:1);K.jp=u(j,.94,1.14);K.vol=vol;K.mass=clamp(vol/3.6,.6,2.6)*(K.t==='peso'?1.8:K.t==='scudo'?2.2:1);K.ta=vol<4?'Piccola':vol<6?'Media':'Grande'}
const need=async(k,l='lo')=>{const K=KIND[k];K[l]=K[l]||await load(K.id,l);K[l].shell.instanceCount=l==='hi'?(tier?28:14):(tier?14:7);return K[l]};
class Beast{
 constructor(sl,team,me){const Q=this.K=KIND[sl.k],lk=sl.l||[0,0,0,0];this.name=sl.n||Q.n;this.tr=lk[3];this.team=team;this.me=me;this.g=new T.Group();this.in=new T.Group();this.g.add(this.in);this.rig=new Rig(Q.lo,{id:Q.id,dn:78,hop:Q.hop,type:Q.ty,vert:Q.vert,skin:lk[0],team:(team>0?U.cA:U.cB).value.clone().multiplyScalar(1.1)});this.rig.dress(lk[1],lk[2],team>0?0xe8432a:0x12a99c);this.in.add(this.rig.g);this.fo=V(0,0,1);
  S.add(this.g);this.p=V();this.v=V();this.up=V(0,1,0);this.f=V(0,0,1);this.q=new T.Quaternion();this.boost=0;this.fx=V(0,1,0);this.i={d:V(),m:0,b:false,j:false};this.ai={t:0,off:V(),j:0};this.goals=this.par=this.tac=this.pas=this.tir=0;this.kv=V();this.kf=V(0,0,1);this.sk=lk;this.reset(0,0)}
 reset(x,z){this.p.set(x,HOV,z);this.v.set(0,0,0);this.up.set(0,1,0);this.f.set(0,0,z>0?-1:1);this.flip=0;this.rf=-1;this.skid=0;this.lean=0;this.jumps=0;this.airT=0;this.ns=0;this.on=true;this.hc=0;this.bo=false;this.sq=0;this.mv=this.mc=this.stun=this.nc=this.im=this.hold=this.re=this.mk=0;this.ms=true;this.pose(0)}
 pose(dt){X1.crossVectors(this.up,this.f).normalize();X2.crossVectors(X1,this.up).normalize();M4.makeBasis(X1,this.up,X2);Q1.setFromRotationMatrix(M4);this.q.slerp(Q1,dt?1-exp(-dt*34):1)}
 draw(dt){const sp=this.v.length(),rp=G.st==='replay';this.g.position.copy(this.p);this.g.quaternion.copy(this.q);const ft=rp?this.rf:this.flip>0?1-this.flip/(this.fk==='su'?FT*.8:FT):-1;
  if(!rp&&ft>=0&&this.fk!=='su'){const e=sstep(.03,.94,ft)*PI*2,ro=this.fk==='vite'||this.fk==='ruota';Q1.setFromAxisAngle(ro?X1.copy(this.f).normalize():this.fx,(ro?(this.fx.dot(this.f)>0?1:-1)*(this.fk==='ruota'?Math.sign(X2.crossVectors(this.f,this.fx).y||1):1):1)*e);
   if(this.fk==='avvita'){Q2.setFromAxisAngle(this.up,sin(ft*PI)*.9);Q1.multiply(Q2)}X0.copy(this.up).multiplyScalar(this.K.pv||0);this.g.position.add(X0);X0.applyQuaternion(Q1);this.g.position.sub(X0);this.g.quaternion.premultiply(Q1)}
  X1.crossVectors(this.fo,this.f);const tn=dt>0?clamp(X1.dot(this.up)/dt*.17,-1,1):0;this.fo.copy(this.f);Q1.copy(this.q).invert();X2.copy(ball.p).sub(this.p).applyQuaternion(Q1);const l=hypot(X2.x,X2.z),w=G.lt===this.team&&(G.st==='goal'||G.st==='end');
  this.rig.pose(dt,{speed:sp,on:this.on,vy:this.v.y,turn:tn,skid:this.skid||0,boost:this.bo,back:this.i.bk&&this.on,flip:ft,leap:hypot(this.v.x,this.v.z),mid:[0,'tuffo','scivola'][rp?this.rk:this.mk],mv:rp?this.rm:this.mv>0?1-this.mv/MD:-1,cele:w&&sp<14,look:{y:X2.z>-2?Math.atan2(X2.x,max(X2.z,.5)):0,p:Math.atan2(X2.y,l+1)}});
  this.lean=lerp(this.lean||0,this.on?-tn*.2*clamp(sp/20):0,1-exp(-dt*9));this.in.rotation.z=this.lean;this.in.rotation.x=lerp(this.in.rotation.x,this.on||this.mv>0?0:clamp(-Math.atan2(this.v.y,max(9,hypot(this.v.x,this.v.z)))*.8,-.5,.42),1-exp(-dt*14));
  X1.copy(this.v).multiplyScalar(-.02).applyQuaternion(Q1).clampLength(0,.7);this.rig.u.wd.value.lerp(X1,1-exp(-dt*8))}
 kill(){S.remove(this.g);this.rig.dispose()}
}
const X0=V(),X1=V(),X2=V(),X3=V(),X4=V(),X5=V(),NN=V(),Q1=new T.Quaternion(),Q2=new T.Quaternion(),M4=new T.Matrix4(),UP=V(0,1,0);

/* ---------- palla ---------- */
const ball={p:V(0,2.1,0),v:V(),w:V(),q:new T.Quaternion(),last:null};
{const cs=[],f=(1+5**.5)/2;for(const a of[-1,1])for(const b of[-1,1]){cs.push([0,a,b*f,1],[a,b*f,0,1],[b*f,0,a,1],[0,a/f,b*f,0],[a/f,b*f,0,0],[b*f,0,a/f,0]);for(const c of[-1,1])cs.push([a,b,c,0])}
 const m=new T.MeshPhysicalMaterial({roughness:.34,clearcoat:.7,clearcoatRoughness:.22});const uc={value:cs.map(c=>{const v=V(c[0],c[1],c[2]).normalize();return new T.Vector4(v.x,v.y,v.z,c[3])})};ball.col={value:new T.Color(1.4,1,.5)};
 m.onBeforeCompile=s=>{s.uniforms.cs=uc;s.uniforms.bc=ball.col;s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
 s.fragmentShader=`varying vec3 vO;uniform vec4 cs[${cs.length}];uniform vec3 bc;\n`+s.fragmentShader.replace('#include <color_fragment>',`vec3 o=normalize(vO);float a=9.,b=9.,pn=0.;for(int i=0;i<${cs.length};i++){float d=acos(clamp(dot(o,cs[i].xyz),-1.,1.))+cs[i].w*.045;if(d<a){b=a;a=d;pn=cs[i].w;}else if(d<b)b=d;}
 float e=b-a,seam=1.-smoothstep(.012,.03,e);diffuseColor.rgb=mix(vec3(.88,.85,.8),vec3(.06,.03,.1),pn)*(.72+.28*smoothstep(0.,.16,e));`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=bc*seam*3.2;')};
 ball.m=new T.Mesh(new T.SphereGeometry(2.1,64,48),m);ball.m.castShadow=true;world.add(ball.m)}

/* ---------- bacche turbo ---------- */
const pads=[];for(const[x,z]of[[.8,0],[-.8,0],[.72,.76],[-.72,.76],[.72,-.76],[-.72,-.76]])pads.push({fx:x,fz:z,big:1,t:0});for(const[x,z]of[[0,.27],[0,.58],[.39,.41],[-.39,.41],[.37,0],[.76,.36],[-.76,.36],[.3,.67],[-.3,.67]]){pads.push({fx:x,fz:z,t:0});if(z)pads.push({fx:x,fz:-z,t:0});else pads.push({fx:-x,fz:z,t:0})}
const padM=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xffb03a,emissive:0xff8a10,emissiveIntensity:2.6,roughness:.25}),pads.length),padD=new T.InstancedMesh(new T.CylinderGeometry(1,1.1,.05,28),new T.MeshStandardMaterial({color:0x7a4a18,emissive:0xff9a20,emissiveIntensity:.35,roughness:.5}),pads.length);padM.frustumCulled=padD.frustumCulled=false;padM.castShadow=true;world.add(padM,padD);
function layPads(){pads.forEach((p,i)=>{p.x=p.fx*HW;p.z=p.fz*HL;const s=p.big?1.6:.85;M4.makeScale(s,1,s);M4.setPosition(p.x,.05,p.z);padD.setMatrixAt(i,M4)});padD.instanceMatrix.needsUpdate=true}

/* ---------- particelle ---------- */
const PN=1400,pt={p:new Float32Array(PN*3),c:new Float32Array(PN*3),s:new Float32Array(PN),v:new Float32Array(PN*3),l:new Float32Array(PN),L:new Float32Array(PN),g:new Float32Array(PN),k:new Float32Array(PN),i:0};
{const g=new T.BufferGeometry();g.setAttribute('position',pt.pa=new T.BufferAttribute(pt.p,3));g.setAttribute('color',pt.ca=new T.BufferAttribute(pt.c,3));g.setAttribute('s',pt.sa=new T.BufferAttribute(pt.s,1));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{h:pt.h={value:800}},vertexShader:'attribute float s;attribute vec3 color;uniform float h;varying vec3 c;void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(s*h/-p.z,h*.4);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);gl_FragColor=vec4(c*a*a,1.);}'});
 const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=5;S.add(o);pt.o=o}
function puff(x,y,z,vx,vy,vz,c,s,l,g=0){const i=pt.i=(pt.i+1)%PN;pt.p.set([x,y,z],i*3);pt.v.set([vx,vy,vz],i*3);pt.c.set(c,i*3);pt.l[i]=pt.L[i]=l;pt.k[i]=s;pt.g[i]=g}
const burst=(p,n,sp,c,s,l,g)=>{for(let i=0;i<n;i++){const a=random()*6.28,y=random()*2-1,r=Math.sqrt(1-y*y),q=sp*(.3+random());puff(p.x,p.y,p.z,cos(a)*r*q,y*q,sin(a)*r*q,typeof c==='function'?c():c,s*(.5+random()),l*(.5+random()*.7),g)}};
function parts(dt){for(let i=0;i<PN;i++){if(pt.l[i]<=0){pt.s[i]=0;continue}pt.l[i]-=dt;const j=i*3,d=exp(-dt*1.6);pt.v[j]*=d;pt.v[j+1]=pt.v[j+1]*d-pt.g[i]*dt;pt.v[j+2]*=d;pt.p[j]+=pt.v[j]*dt;pt.p[j+1]+=pt.v[j+1]*dt;pt.p[j+2]+=pt.v[j+2]*dt;if(pt.p[j+1]<.1)pt.p[j+1]=.1;const k=max(0,pt.l[i]/pt.L[i]);pt.s[i]=pt.k[i]*k}pt.pa.needsUpdate=pt.ca.needsUpdate=pt.sa.needsUpdate=true}

/* ---------- audio sintetizzato ---------- */
const au={};
function audio(){if(au.x){au.x.resume?.();return}try{const x=au.x=new(self.AudioContext||self.webkitAudioContext)();au.o=x.createGain();au.o.gain.value=pref.snd?.8:0;au.o.connect(x.destination);
 const b=x.createBuffer(1,x.sampleRate*2,x.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1;au.n=b;
 const loop=(f,q)=>{const s=x.createBufferSource(),fl=x.createBiquadFilter(),g=x.createGain();s.buffer=b;s.loop=true;fl.type='bandpass';fl.frequency.value=f;fl.Q.value=q;g.gain.value=0;s.connect(fl).connect(g).connect(au.o);s.start();return{g:g.gain,f:fl.frequency}};au.cr=loop(620,.7);au.tb=loop(300,.9);au.cr.g.value=.05}catch{au.x=null}}
function snd(t,k=1){const x=au.x;if(!x)return;const n=x.currentTime,g=x.createGain();g.connect(au.o);const tone=(ty,f,e,d,v)=>{const o=x.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(e,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);o.start();o.stop(n+d)};
 if(t==='kick')tone('sine',190+k*60,48,.24,.25+.6*k);if(t==='rise'){tone('sawtooth',90,1400,.9,.12)}if(t==='boom'){const o=x.createOscillator(),q=x.createGain();o.type='sine';o.frequency.setValueAtTime(150,n);o.frequency.exponentialRampToValueAtTime(32,n+.7);q.gain.setValueAtTime(.95,n);q.gain.exponentialRampToValueAtTime(.001,n+.9);o.connect(q).connect(au.o);o.start();o.stop(n+.9)}if(t==='dash'||t==='whoosh'||t==='boom'){const s=x.createBufferSource(),f=x.createBiquadFilter();s.buffer=au.n;f.type='bandpass';f.Q.value=1.4;f.frequency.setValueAtTime(500,n);f.frequency.exponentialRampToValueAtTime(2200,n+.22);g.gain.setValueAtTime(.3,n);g.gain.exponentialRampToValueAtTime(.001,n+.3);s.connect(f).connect(g);s.start();s.stop(n+.3)}if(t==='jump')tone('triangle',240,620,.16,.22);if(t==='pad')tone('sine',620,1500,.17,.2);if(t==='beep')tone('square',k>1?1040:520,k>1?1040:520,k>1?.5:.16,.09);if(t==='net'){const s=x.createBufferSource(),f=x.createBiquadFilter();s.buffer=au.n;f.type='bandpass';f.frequency.setValueAtTime(2600,n);f.frequency.exponentialRampToValueAtTime(700,n+.35);g.gain.setValueAtTime(.35*k+.1,n);g.gain.exponentialRampToValueAtTime(.001,n+.4);s.connect(f).connect(g);s.start();s.stop(n+.4)}if(t==='wall')tone('sine',120,60,.14,.18*k);
 if(t==='goal'){tone('sawtooth',130,34,1.2,.5);au.cr.g.cancelScheduledValues(n);au.cr.g.setValueAtTime(.42,n);au.cr.g.exponentialRampToValueAtTime(.05,n+5)}}

/* ---------- post-produzione HDR ---------- */
const W0=()=>rw||1280,W_=()=>W;let rw=0,rh=0;
const PP=(()=>{const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),sc=new T.Scene(),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));const q=new T.Mesh(g);q.frustumCulled=false;sc.add(q);
 const vs='varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',mat=(f,u)=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 u;'+f,uniforms:u,depthTest:false,depthWrite:false});
 const dn=mat(`uniform sampler2D m;uniform vec2 p;uniform float th;vec3 s(vec2 o){vec3 c=texture2D(m,u+o*p).rgb;if(isnan(c.r)||isnan(c.g)||isnan(c.b))c=vec3(0.);c=clamp(c,0.,20.);float l=max(c.r,max(c.g,c.b));return th>0.?c*max(l-th,0.)/(l+.001):c;}void main(){vec3 c=s(vec2(0))*4.+s(vec2(1))+s(vec2(-1))+s(vec2(1,-1))+s(vec2(-1,1));gl_FragColor=vec4(c/8.,1.);}`,{m:{value:null},p:{value:new T.Vector2()},th:{value:0}});
 const up=mat(`uniform sampler2D m;uniform vec2 p;void main(){vec3 c=vec3(0);c+=texture2D(m,u+p*vec2(-1,0)).rgb+texture2D(m,u+p*vec2(1,0)).rgb+texture2D(m,u+p*vec2(0,1)).rgb+texture2D(m,u+p*vec2(0,-1)).rgb;c+=2.*(texture2D(m,u+p*.5).rgb+texture2D(m,u-p*.5).rgb+texture2D(m,u+p*vec2(.5,-.5)).rgb+texture2D(m,u+p*vec2(-.5,.5)).rgb);gl_FragColor=vec4(c/12.,1.);}`,{m:{value:null},p:{value:new T.Vector2()}});up.blending=T.AdditiveBlending;up.transparent=true;
 const fin=mat(`uniform sampler2D m,b,b1;uniform float sp,t,fl,as,ln,iv,lb;uniform vec3 su,lc;
 vec3 aces(vec3 c){mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),o=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=a*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(o*c,0.,1.);}
 void main(){vec2 d=u-.5;float r=dot(d,d);vec3 c;
 if(sp>.02){c=vec3(0);float w=0.;for(int i=0;i<7;i++){float k=float(i)/6.;vec2 q=u-d*r*sp*.16*k;vec3 s=texture2D(m,q).rgb;c+=min(s,vec3(9.));w+=1.;}c/=w;c.r=mix(c.r,texture2D(m,u-d*r*.018*sp).r,.5);c.b=mix(c.b,texture2D(m,u+d*r*.018*sp).b,.5);}else c=texture2D(m,u).rgb;if(isnan(c.r)||isnan(c.g)||isnan(c.b))c=vec3(0.);c=max(c,vec3(0.));
 c+=texture2D(b,u).rgb*.16;
 if(su.z>0.){vec2 e=(su.xy-u)/12.,q=u;float w=1.;vec3 g=vec3(0);for(int i=0;i<12;i++){q+=e;g+=texture2D(b1,q).rgb*w;w*=.9;}c+=min(g,vec3(6.))*.012*su.z;}
 c*=1.-r*.75;if(ln>.01){float an=atan(d.y,d.x)*46.,tk=floor(t*17.),q=floor(an),f=fract(an),h=fract(sin(q*91.7+tk*37.1)*43758.5),h2=fract(sin(q*17.3+tk*11.9)*24634.6);float rr=length(d*vec2(1.25,1.));float st=smoothstep(.5,.0,abs(f-.5)/(.2+.8*h2))*step(.52,h)*smoothstep(.62-.34*ln*h2-.12*ln,.8,rr);c+=(lc*.8+.7)*st*ln*1.5;}c+=fl;c=aces(c*1.08);c=pow(c,vec3(1./2.2));c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.1);if(abs(iv)>.5){float l=dot(c,vec3(.35,.55,.1));l=smoothstep(.2,.42,l);if(iv<0.)l=1.-l;c=mix(vec3(.03,.01,.04),min(lc*.55+.55,vec3(1.)),l);}if(abs(u.y-.5)>.5-lb)c=vec3(0.);c+=(fract(sin(dot(u+fract(t),vec2(12.9,78.2)))*43758.5)-.5)*.012;gl_FragColor=vec4(c,1.);}`,{m:{value:null},b:{value:null},b1:{value:null},sp:{value:0},t:U.t,fl:{value:0},as:{value:1},su:{value:V()},ln:{value:0},iv:{value:0},lb:{value:0},lc:{value:V(1,1,1)}});
 const opt={type:T.HalfFloatType,depthBuffer:false};let main,mip=[];
 let bgr=[];const um=up.clone();um.blending=T.NoBlending;um.transparent=false;um.uniforms={m:{value:null},p:{value:new T.Vector2()}};
 return{fin,main:()=>main,bake(){const w=min(1280,W0()),h=Math.round(w*H/W_());bgr.forEach(r=>r.dispose());bgr=[1,2,4,8].map(k=>new T.WebGLRenderTarget(max(4,w/k|0),max(4,h/k|0),k===1?{type:T.HalfFloatType,samples:4}:opt));const ac=R.autoClear;R.setRenderTarget(bgr[0]);R.render(S,C);R.autoClear=false;
  const go=(m,a,b)=>{m.uniforms.m.value=a.texture;m.uniforms.p.value.set(1/a.width,1/a.height);if(m.uniforms.th)m.uniforms.th.value=0;q.material=m;R.setRenderTarget(b);R.render(sc,cam)};go(dn,bgr[0],bgr[1]);go(dn,bgr[1],bgr[2]);go(um,bgr[2],bgr[1]);R.setRenderTarget(null);R.autoClear=ac;return bgr[1].texture},size(w,h,s){main?.dispose();mip.forEach(r=>r.dispose());main=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:s});mip=[];let a=w>>1,b=h>>1;while(a*b>9e5){a>>=1;b>>=1}for(let i=0;i<6&&min(a,b)>3;i++){mip.push(new T.WebGLRenderTarget(a,b,opt));a>>=1;b>>=1}},
 render(){R.setRenderTarget(main);R.render(VS||S,C);const au=R.autoClear;R.autoClear=false;const run=(m,t)=>{q.material=m;R.setRenderTarget(t);R.render(sc,cam)};let pr=main;
  mip.forEach((r,i)=>{dn.uniforms.m.value=pr.texture;dn.uniforms.p.value.set(1/pr.width,1/pr.height);dn.uniforms.th.value=i?0:1.5;run(dn,r);pr=r});
  for(let i=mip.length-1;i>0;i--){up.uniforms.m.value=mip[i].texture;up.uniforms.p.value.set(1/mip[i].width,1/mip[i].height);run(up,mip[i-1])}
  X1.copy(SUN).multiplyScalar(500).add(C.position).project(C);C.getWorldDirection(X2);const v=X2.dot(SUN);fin.uniforms.su.value.set(X1.x*.5+.5,X1.y*.5+.5,v>0?clamp(1.6-max(abs(X1.x),abs(X1.y)))*tier*(VS?0:1):0);
  fin.uniforms.m.value=main.texture;fin.uniforms.b.value=mip[0].texture;fin.uniforms.b1.value=mip[min(1,mip.length-1)].texture;run(fin,null);R.autoClear=au}}})();

/* ---------- risoluzione adattiva ---------- */
let res=1,tier=1,ft=[],calm=0,cap=99;
function setTier(t){tier=t;grass.geometry.instanceCount=t?46000:14000;for(const k of KIND){if(k.lo)k.lo.shell.instanceCount=t?14:7;if(k.hi)k.hi.shell.instanceCount=t?28:14}}
function resize(){layout();const w=W,h=H,q=pref.qual,mx=min(R.capabilities.maxTextureSize,4096);let k=q==='4k'?min(3840/max(w,h),touch?devicePixelRatio*1.4:99):q==='lite'?min(devicePixelRatio,1.1)*res:min(devicePixelRatio,3)*res;k=min(k,mx/max(w,h));
 rw=max(2,Math.round(w*k));rh=max(2,Math.round(h*k));R.setPixelRatio(1);R.setSize(rw,rh,false);PP.size(rw,rh,pref.safe?0:q==='4k'?(touch?0:2):q==='auto'?(rw*rh>2.2e6?2:4):2);C.aspect=w/h;C.updateProjectionMatrix();pt.h.value=rh*1.1;bgDirty=true}
function adapt(ms){ft.push(ms);if(ft.length<45)return;const s=[...ft].sort((a,b)=>a-b),m=s[22];ft=[];$('fps').textContent=`${Math.round(1000/(ft0(s)))} fps\n${rw} × ${rh}`;$('fps').style.whiteSpace='pre';
 if(pref.qual==='4k'){if(m>30&&++calm>3){pref.qual='auto';save();applyQ();document.querySelectorAll('#qual button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==='auto'));UI.toast('Il 4K scattava, sono tornato ad Auto')}else if(m<=30)calm=0;return}const lo=pref.safe>1?.32:.42;
 if(m>18.6){calm=0;cap=res;if(res<=.62&&tier&&pref.qual!=='4k')setTier(0);else if(res>lo){res=max(lo,res*clamp(16.7/m,.72,.93));resize()}}
 else if(++calm>7&&res<(pref.safe?.62:1)&&res*1.08<cap){calm=0;res=min(1,res*1.08);resize()}}
const ft0=s=>s.reduce((a,b)=>a+b)/s.length;
function applyQ(){res=pref.safe>1?.42:pref.safe?.55:pref.qual==='lite'?1:.8;cap=99;calm=0;setTier(pref.safe||pref.qual==='lite'?0:1);resize()}
addEventListener('resize',()=>{resize();if(G.st==='menu')setTimeout(()=>{resize();UI.fit()},250)});

/* ---------- comandi: KS e la grandezza scelta per i tasti ---------- */
function keyMax(){return Math.max(1,Math.floor(Math.min(1.5,(W-10)/358,(H-52)/206)*10)/10)}var KS;
const inp={x:0,y:0,b:false,j:false},keys={};
{const st=$('stick'),ring=$('ring'),nub=ring.firstElementChild;let id=null,ox=0,oy=0;
 st.addEventListener('pointerdown',e=>{if(id!==null)return;id=e.pointerId;try{st.setPointerCapture(id)}catch{}const q=loc(e);ox=max(q.x,66*KS);oy=min(q.y,H-66*KS);ring.className='';ring.style.cssText=`left:${ox-st.offsetLeft}px;top:${oy-st.offsetTop}px;bottom:auto`;mv(e)});
 const mv=e=>{if(e.pointerId!==id)return;const q=loc(e);let x=(q.x-ox)/(52*KS),y=(q.y-oy)/(52*KS),l=hypot(x,y);if(l>1){x/=l;y/=l}inp.x=x;inp.y=-y;nub.style.transform=`translate(${x*46*KS}px,${y*46*KS}px)`};st.addEventListener('pointermove',mv);
 const up=e=>{if(e.pointerId!==id)return;id=null;inp.x=inp.y=0;nub.style.transform='';ring.className='idle';ring.style.cssText=''};st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
 const hold=(b,dn,u)=>{b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}b.classList.add('dn');dn()});for(const k of['pointerup','pointercancel'])b.addEventListener(k,()=>{b.classList.remove('dn');u&&u()})};
 hold($('bj'),()=>inp.j=inp.h=true,()=>inp.h=false);hold($('bk'),()=>inp.k=true);hold($('bt'),()=>inp.p=true);
 addEventListener('keydown',e=>{if(e.repeat)return;keys[e.code]=1;if(G.st==='menu'||e.target.tagName==='INPUT')return;if(e.code==='Space'){inp.j=true;e.preventDefault()}if(e.code==='KeyC')nextCam();if(e.code==='KeyF'||e.code==='KeyE'||e.code==='Enter')inp.k=true;if(e.code==='ShiftLeft'||e.code==='ShiftRight'||e.code==='KeyQ')inp.p=true;if(e.code==='Escape'||e.code==='KeyP')togglePause()});addEventListener('keyup',e=>keys[e.code]=0);
 addEventListener('blur',()=>{for(const k in keys)keys[k]=0;inp.b=inp.h=false});addEventListener('contextmenu',e=>e.preventDefault());$('hud').addEventListener('pointerdown',()=>{});document.addEventListener('pointerdown',e=>{if(G.st==='replay'&&G.t>.3&&!online()&&!e.target.closest('#top'))endReplay()})}

/* ---------- partita ---------- */
const G={st:'menu',b:[],s:[0,0],time:120,t:0,ot:false,paused:false,shake:0,slow:1,cd:0,rec:[],recT:0};let me=null,show=null;
const pred=Array.from({length:36},()=>V());
const TEAM=['Corallo','Turchese'];
const msg=(t,s='',ms=900)=>{const m=$('msg');m.textContent=t;if(s){const e=document.createElement('small');e.textContent=s;m.append(e)}m.classList.add('on');clearTimeout(msg.t);if(ms)msg.t=setTimeout(()=>m.classList.remove('on'),ms)};
function hud(){$('sa').textContent=G.s[0];$('sb').textContent=G.s[1];const t=Math.ceil(max(0,G.time));$('tm').textContent=G.cfg?.ctx==='allena'?'Libero':`${G.ot?'+':''}${floor(t/60)}:${String(t%60).padStart(2,'0')}`}
const online=()=>net.role!=='off',auth=()=>net.role!=='cli',ki=id=>max(0,KIND.findIndex(K=>K.id===id));
let busy=false;
function setRules(id){RU=(RULES[id]||RULES.norm)[2];BR=RU.b||1.2;ball.m.scale.setScalar(BR/2.1)}
/* cfg: fmt (1-3), diff, rule, ctx (amico, torneo, online, allena), teams [[slot],[slot]], names. slot: k animale, l stile, n nome, who (me, bot, id giocatore) */
/* un portiere per squadra: quello scelto da chi gioca, altrimenti uno bravo in porta */
function fillGK(cfg){if(cfg.gk)return cfg;const used=cfg.teams.flat().map(s=>s.k),good=KIND.map((K,i)=>i).filter(i=>KIND[i].st[5]>=74&&!used.includes(i)).sort(()=>random()-.5);cfg.gk=cfg.teams.map((t,q)=>{const h=t.find(s=>s.gk>=0);if(cfg.ctx==='allena'&&q===0)return null;const k=h?h.gk:good.filter(i=>!cfg.teams.flat().some(s=>s.gk===i))[q]??good.pop()??4;return{k,l:h&&h.k===k?h.l:[0,0,0,0],n:KIND[k].n,who:'gk'}});return cfg}
async function startMatch(cfg){fillGK(cfg);if(busy)return false;busy=true;audio();if(touch&&pref.ori==='o'&&document.documentElement.requestFullscreen&&!document.fullscreenElement)fs();
 UI.wait('Si entra in campo');try{await Promise.all([...new Set([...cfg.teams.flat(),...cfg.gk.filter(Boolean)].map(s=>s.k))].map(i=>need(i)))}catch(e){busy=false;UI.wait('');UI.toast('Connessione persa, riprova');return false}
 await pause();buildArena(cfg.fmt);if(touch)for(const K of KIND)if(K.hi&&K.id!==pref.an){drop(K.id,'hi');K.hi=null}leaveMenu();setRules(cfg.rule);G.b.forEach(b=>b.kill());G.b=[];G.cfg=cfg;for(let i=0;i<cfg.fmt;i++)for(const t of[0,1]){const s=cfg.teams[t][i];if(!s)continue;const b=new Beast(s,t?-1:1,s.who==='me');b.idx=G.b.length;b.who=s.who;b.hum=cfg.teams[t].some(q=>q.who!=='bot');b.jc=b.jl=0;G.b.push(b)}for(const t of[0,1]){const s=cfg.gk[t];if(!s)continue;const b=new Beast(s,t?-1:1,false);b.idx=G.b.length;b.who='gk';b.gk=true;b.hum=cfg.teams[t].some(q=>q.who!=='bot');b.jc=b.jl=0;G.b.push(b)}for(const b of G.b)if(b.K.t==='slitta'&&!b.gk)b.boost=50;G.ko=random()<.5?1:-1;G.sup=null;superKill();
 setTier(tier);me=G.b.find(b=>b.me)||null;G.spec=!me;me??=G.b[0];cdr.set(0,0,me.team);G.s=[0,0];G.sh=[0,0];G.sp=null;G.time=cfg.ctx==='allena'?1e9:cfg.dur||[0,120,150,150][cfg.fmt];G.ot=false;G.paused=false;G.st='wait';G.lt=0;G.id=(G.id||0)+1;UI.hide();$('hud').hidden=false;$('train').hidden=cfg.ctx!=='allena';$('ctl').hidden=G.spec;TEAM[0]=cfg.names?.[0]||'Corallo';TEAM[1]=cfg.names?.[1]||'Turchese';ball.p.set(0,BR,0);ball.v.set(0,0,0);ball.m.visible=true;for(const b of G.b)b.reset(0,0);place();await warm();showHB(G.hb&&cfg.ctx==='allena');hud();busy=false;UI.wait('');
 if(online()){net.loaded();if(auth()){UI.wait('Aspetto gli altri');await net.allReady();UI.wait('')}}if(auth())kickoff();return true}
function place(){const c=[0,0],k=G.ko;for(const b of G.b){if(b.gk){b.reset(0,-b.team*(HL-2.4));b.f.set(0,0,b.team);continue}const i=c[b.team>0?0:1]++,w=HW*.4;if(b.team===k&&i===0&&G.cfg.ctx!=='allena')b.reset(0,-b.team*3.2);else b.reset([0,-w,w][i]*b.team,-b.team*HL*(i?.38:.3));b.f.set(0,0,b.team);b.bp=true}for(const b of G.b){b.mv=b.mc=b.stun=0;b.ms=true;b.nc=0;b.im=0;b.req=null;b.pose(0)}}
function kickoff(){free0();ball.ps=ball.sup=ball.fx=null;ball.shot=0;G.sm=0;ball.m.visible=true;place();ball.p.set(0,BR,0);ball.v.set(0,0,0);ball.w.set(0,0,0);ball.last=null;ball.col.value.setRGB(1.4,1,.5);pads.forEach(p=>p.t=0);const tr=G.cfg.ctx==='allena';G.st=tr?'play':'count';G.cd=3.2;G.n=4;G.rec=[];camSnap=true;$('ctl').hidden=G.spec;$('rep').hidden=true;hud();if(net.role==='host')net.all({t:'kick',ko:G.ko,s:G.s,ot:G.ot,time:G.time})}
function goal(side,who){const t=side>0?1:-1;G.s[t>0?0:1]++;hud();G.st='goal';G.t=0;G.slow=.45;G.shake=1.6;PP.fin.uniforms.fl.value=.18;U.hype.value=1;snd('goal');G.lt=t;side0=side;const N=NETS[side>0?1:0];N.fl.value=1;const c=t>0?[4,.9,.3]:[.2,3,2.7];burst(ball.p,70,16,c,1.1,.9,8);for(const x of[-GW-2,GW+2])for(let i=0;i<110;i++)puff(x,1,side*(HL-1.5),(random()-.5)*12-x*.5,16+random()*18,-side*(4+random()*16),random()<.5?c:[random()*3,random()*2.4,random()*3],.55,2+random()*1.6,17);
 const w=who===undefined?ball.last:G.b[who];G.ko=-t;free0();ball.sup=null;ball.shot=0;if(w&&w.team===t){charge(w,8);if(auth()&&ball.ps0)charge(ball.ps0,5)}if(w&&w.team===t)w.goals++;msg('GOOOL!',w?(w.team===t?`${w.me?'Tu':w.name} · ${TEAM[t>0?0:1]}`:`Autogol: ${w.me?'tuo':w.name}`):'',2300);if(net.role==='host')net.all({t:'goal',side,who:w?w.idx:-1,s:G.s})}
function startReplay(){if(G.cfg.ctx==='allena')return kickoff();if(G.rec.length<20)return endReplay();G.st='replay';G.t=0;G.sv=side0;$('ctl').hidden=true;$('rep').hidden=false;$('rep').textContent=online()?'Replay':'Replay · tocca per saltare';ball.m.visible=true;camSnap=true}
let side0=1;
function endReplay(){$('rep').hidden=true;ball.m.visible=true;if(!auth()){G.st='wait';return}if(G.ot||(G.time<=0&&G.s[0]!==G.s[1]))finish();else{if(G.time<=0)extra();kickoff()}}
const OTT=60;function extra(){G.ot=true;G.time=OTT}
/* supplementari finiti in parita: passa chi ha tirato di piu in porta, a pari tiri chi ha toccato per ultimo */
function decide(){const[a,b]=G.sh,w=a!==b?(a>b?0:1):ball.last?(ball.last.team>0?0:1):0;G.sp=[a,b];G.s[w]++;hud();msg('FINE!',a!==b?`Decidono i tiri in porta: ${max(a,b)} a ${min(a,b)}`:'Decide l’ultimo tocco',2200);finish()}
function finish(){G.st='end';$('ctl').hidden=true;$('rep').hidden=true;G.lt=G.s[0]>G.s[1]?1:-1;U.hype.value=1;if(net.role==='host')net.all({t:'end',s:G.s,sp:G.sp,g:G.b.map(b=>b.goals)});const won=!G.spec&&me.team===G.lt;if(won)snd('goal');setTimeout(()=>UI.end(won),900)}
/* scatola gialla: mostra la hitbox vera in allenamento */
function showHB(v){for(const b of G.b){if(b.bx){b.g.remove(b.bx);b.bx.geometry.dispose();b.bx=null}if(v){const[x,y1,y0,z0,z1]=b.K.hb,g=new T.EdgesGeometry(new T.BoxGeometry(x*2,y1-y0,z1-z0));b.bx=new T.LineSegments(g,new T.LineBasicMaterial({color:new T.Color(4,3,.4)}));b.bx.position.set(0,(y1+y0)/2,(z0+z1)/2);b.g.add(b.bx)}}}
function record(){const a=[ball.p.x,ball.p.y,ball.p.z,ball.q.x,ball.q.y,ball.q.z,ball.q.w];for(const b of G.b)a.push(b.p.x,b.p.y,b.p.z,b.g.quaternion.x,b.g.quaternion.y,b.g.quaternion.z,b.g.quaternion.w,b.bo?1:0,b.on?1:0,b.v.x,b.v.y,b.v.z,b.flip>0?1-b.flip/FT:-1,b.mv>0?(b.mk||0)*2+1-b.mv/MD:-1);G.rec.push(a);if(G.rec.length>200)G.rec.shift()}
function playRec(t,dt){const f=min(t*30,G.rec.length-1.001),i=floor(f),k=f-i,a=G.rec[i],b=G.rec[i+1];ball.p.set(lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k));ball.q.fromArray(a,3).slerp(Q1.fromArray(b,3),k);
 G.b.forEach((q,j)=>{const o=7+j*14;q.p.set(lerp(a[o],b[o],k),lerp(a[o+1],b[o+1],k),lerp(a[o+2],b[o+2],k));Q2.fromArray(a,o+3).slerp(Q1.fromArray(b,o+3),k);q.bo=!!a[o+7];q.on=!!a[o+8];q.v.fromArray(a,o+9);q.rf=a[o+12];{const e=a[o+13];q.rk=e<0?0:floor(e/2);q.rm=e<0?-1:e-q.rk*2}q.flip=0;q.skid=0;q.q.copy(Q2);q.f.set(0,0,1).applyQuaternion(Q2);q.up.set(0,1,0).applyQuaternion(Q2)});return f>=G.rec.length-1.01}

/* ---------- fisica ---------- */
const RULES={norm:['Classica','Le regole di sempre.',{}],luna:['Luna','Gravità ridotta, salti enormi.',{g:.45}],gig:['Palla gigante','Una palla molto più grossa del normale.',{b:2}],turbo:['Turbo','Tutti corrono un terzo più forte.',{v:1.33}],rimba:['Super rimbalzo','La palla libera non si ferma più.',{r:1.93}],caos:['Caos','Tutto insieme. Buona fortuna.',{g:.55,b:1.8,v:1.25,r:1.88}]};
let RU={};const TRAILS=[['Del tuo animale',0,'#e9d9bd'],['Fuoco',200,'#ff6a1f'],['Ghiaccio',250,'#8fdcf5'],['Veleno',300,'#8be02a'],['Stelle',400,'#ffd23f'],['Arcobaleno',500,'#c46cf0']];
function trail(a){const k=a.tr;if(k===1)return random()<.5?[4,1.1,.1]:[4,2.2,.3];if(k===2)return random()<.5?[.5,1.8,3]:[2,2.6,3];if(k===3)return[.8,3,.2];if(k===4)return random()<.4?[4,3.4,1.4]:[2.4,1.5,.2];if(k===5){const h=U.t.value*6.4;return[1.5+1.5*sin(h),1.5+1.5*sin(h+2.1),1.5+1.5*sin(h+4.2)]}return a.K.glow}
const GRAV=33;
const FT=.66;
/* ---------- movimento ----------
   Regola unica: l'animale va sempre dove punta il muso. Niente deriva laterale, niente corsa sui muri. */
const VM=18,MD=.5,WL=2.6;
/* muri dritti: fermano e fanno scorrere di lato. Dentro la porta si passa. Restituisce l'altezza del prato in quel punto */
function bound(a,h){const p=a.p,v=a.v,wd=-rr(p.x,p.z),ax=abs(p.x),az=abs(p.z),e1=WL-wd,mouth=az>HL-WL&&(az>HL||p.y<GH-.8),e2=mouth?ax-(GW-1):9;
 if(e1>0){if(e2<=0){if(az>HL&&p.y>GH-1.2){p.y=GH-1.2;v.y=min(v.y,0)}}
  else if(e2<e1){const s=Math.sign(p.x);p.x-=s*e2;if(v.x*s>0)v.x=0}
  else{const gx=rr(p.x-.05,p.z)-rr(p.x+.05,p.z),gz=rr(p.x,p.z-.05)-rr(p.x,p.z+.05),l=hypot(gx,gz)||1,nx=gx/l,nz=gz/l,c=min(e1,40*h);p.x+=nx*c;p.z+=nz*c;const vn=v.x*nx+v.z*nz;if(vn<0){v.x-=nx*vn;v.z-=nz*vn}}}
 if(p.y>HH-1.3){p.y=HH-1.3;v.y=min(v.y,0)}
 if(e2<=0)return HOV;const R=rbAt(p.x),t=clamp(R+rr(p.x,p.z),0,R*.6);return HOV+R-Math.sqrt(R*R-t*t)}
const yawTo=(a,d)=>Math.atan2(a.f.z*d.x-a.f.x*d.z,a.f.x*d.x+a.f.z*d.z);
function yawBy(v,q){const c=cos(q),s=sin(q),x=v.x;v.x=x*c+v.z*s;v.z=v.z*c-x*s}
function stepBeast(a,h){const I=a.i,K=a.K,sp0=a.spd??1;a.ns-=h;a.hc-=h;a.flip=max(0,a.flip-h*(a.on?2.4:1));a.stun=max(0,a.stun-h);a.nc-=h;a.im-=h;const gy=bound(a,h),was=a.on,ow=ball.own===a,sv=RU.v||1;a.on=a.p.y<gy+.28&&a.ns<=0;
 a.bo=false;if(!a.gk&&a.stun<=0){if(I.k)act(a);if(I.p)call(a)}I.k=I.p=false;a.skid=a.stun>0?.5:0;
 if(a.on){if(!was){const im=-a.v.y;if(im>4){a.rig.land(clamp(im/24));if(im>9)for(let i=0;i<7;i++){const g=random()*6.28;puff(a.p.x,a.p.y-1,a.p.z,cos(g)*5,1.5,sin(g)*5,[.35,.3,.14],.8,.5)}}}
  a.jumps=0;a.airT=0;a.up.lerp(UP,1-exp(-h*20)).normalize();a.v.y=0;a.p.y=a.p.y<gy?gy:a.p.y+(gy-a.p.y)*min(1,h*20);a.f.setY(0).normalize();
  if(a.gk){gkMove(a,h);if(I.j)I.j=false}else{const go=I.m>.1&&a.stun<=0,ac=K.ac||1,mx=VM*K.sp*sp0*sv*(ow?K.t==='felpato'?1:.88+.1*K01(K.st[2]):K.t==='sprint'?1.07:K.t==='naso'&&!ball.own&&a.p.distanceToSquared(ball.p)<250?1.1:1)*(K.t==='caccia'&&a.p.distanceToSquared(ball.p)>324?1.07:K.t==='rosso'&&G.s[a.team>0?0:1]<G.s[a.team>0?1:0]?1.07:1);
  let fs=a.v.x*a.f.x+a.v.z*a.f.z;let lx=a.v.x-a.f.x*fs,lz=a.v.z-a.f.z*fs,tg=0;const lunge=a.mv>MD*.5&&!a.ms&&!ow&&a.stun<=0;
  if(lunge)tg=14;if(go||a.bo){const D=X5.copy(go?I.d:a.f).setY(0).normalize();if(I.bk)D.negate();const an=yawTo(a,D),aa=abs(an),piv=aa>1.75&&fs>6&&!a.bo;
   /* gira il muso, la velocita gira con lui: mai di traverso */
   const rt=(a.bo?5:piv?15:lerp(17,10,clamp(fs/VM)))*K.tu*h;yawBy(a.f,clamp(an,-rt,rt));tg=I.bk?-min(9,mx*.5*I.m):a.bo?mx:mx*I.m*(piv?0:max(.45,cos(min(aa,1.5))));if(lunge&&!I.bk)tg=max(tg,14);if(piv&&fs>11)a.skid=.8;
   if(piv)fs=max(0,fs-(K.t==='zigzag'?110:170)*h)}
  const up=fs<tg;fs+=clamp(tg-fs,-(a.bo?60:go?95:125)*h,(a.bo?(RU.t?70:400):78)*ac*h);if(!up&&!go&&fs>12)a.skid=.45;
  const lk=exp(-h*20);lx*=lk;lz*=lk;a.v.set(a.f.x*fs+lx,0,a.f.z*fs+lz);
  if(a.skid>.4&&random()<h*60)puff(a.p.x+a.f.x,a.p.y-1.05,a.p.z+a.f.z,a.v.x*.3+(random()-.5)*3,1.8+random()*2,a.v.z*.3+(random()-.5)*3,[.16,.2,.05],.7,.45,9);
  if(I.j&&a.stun<=0){const jp=K.jp||1;if(I.m>.2){/* balzo: basso e lungo, nella direzione della levetta */const an=yawTo(a,I.d);yawBy(a.f,clamp(an,-1.2,1.2));const s=min(ow?21:25,max(fs,11)+(ow?3:6)*jp);a.v.x=I.d.x*s;a.v.z=I.d.z*s;a.v.y=10.2*jp}else a.v.y=13.2*jp;a.ns=.16;a.on=false;a.jumps=1;if(a.me)snd('jump')}}
 }else{a.airT+=h;a.v.y-=GRAV*(RU.g||1)*(a.bo&&!RU.t?.12:a.v.y>0&&I.h?.68:1.15)*h;a.up.lerp(UP,1-exp(-h*8)).normalize();a.f.setY(0).normalize();
  if(a.gk){}else if(I.m>.12){const an=yawTo(a,I.d),rt=8*h;yawBy(a.f,clamp(an,-rt,rt));const s=a.v.x*I.d.x+a.v.z*I.d.z;if(s<15)a.v.addScaledVector(I.d,min(15-s,(K.t==='coda'?58:36)*I.m*h));const k=min(1,3.2*h);a.v.x-=(a.v.x-I.d.x*s)*k;a.v.z-=(a.v.z-I.d.z*s)*k}else{const k=1-min(1,1.8*h);a.v.x*=k;a.v.z*=k}
  if(I.j&&!ow&&!a.gk&&a.stun<=0&&a.jumps<(K.t==='molla'?3:2)&&(a.jumps===0||a.airT<2)){a.jumps=max(2,a.jumps+1);const nr=a.p.distanceTo(ball.p)<8;const jp=K.jp||1,fw=I.m>.2;a.v.y=fw?max(a.v.y*.3,0)+8.2*jp:max(a.v.y,0)+(nr?8:10.5)*jp;if(fw){yawBy(a.f,clamp(yawTo(a,I.d),-1.6,1.6));const s=min(28,max(14,a.v.x*I.d.x+a.v.z*I.d.z)+6*jp);a.v.x=I.d.x*s;a.v.z=I.d.z*s}
   /* secondo salto vicino alla palla: la mossa, in volo. Lontano: secondo balzo, piu lungo */
   if(nr&&!ball.own)mossa(a,0);if(a.me)snd('jump');burst(a.p,10,7,a.K.glow.map(x=>x*.8),.7,.35)}}
 I.j=false;doMossa(a,h);a.p.addScaledVector(a.v,h);if(abs(a.p.z)>HL)netPush(a.p,a.v,1.15,h,false);if(a.p.y<HOV){a.p.y=HOV;a.v.y=max(0,a.v.y)}a.pose(h);
 if(!a.gk)for(const p of pads)if(p.t<=0&&a.p.y<3.2&&(p.x-a.p.x)**2+(p.z-a.p.z)**2<(p.big?7:4.2)){p.t=p.big?14:8;charge(a,(p.big?6:2)*(K.t==='fiuto'?2:1));if(a.me)snd('pad');burst(X1.set(p.x,1.2,p.z),p.big?26:9,9,[3,1.7,.4],.7,.5)}
 if(a.stun>0&&random()<h*22)puff(a.p.x+rnd(-1,1),a.p.y+1.5,a.p.z+rnd(-1,1),0,2,0,[3,2.6,.8],.5,.5);
 if(a.on&&a.v.length()>11&&random()<h*14)puff(a.p.x,a.p.y-1.1,a.p.z,-a.v.x*.1,2+random()*2,-a.v.z*.1,[.1,.16,.03],.45,.5,8)}
function stepBall(p,v,w,h,real){v.y-=20*(RU.g||1)*h;v.multiplyScalar(1-.035*h*3);const s=v.length();if(s>64)v.multiplyScalar(64/s);p.addScaledVector(v,h);netPush(p,v,BR,h,true,real);const d=dist(p.x,p.y,p.z);
 if(d<BR){norm(p,NN);p.addScaledVector(NN,BR-d);const vn=v.dot(NN);if(vn<0){v.addScaledVector(NN,-vn*(vn<-2?RU.r||1.62:1));X1.copy(v).addScaledVector(NN,-v.dot(NN));v.addScaledVector(X1,-min(1,.008+h*.42));if(real){w.crossVectors(NN,v).divideScalar(BR);if(vn<-7){snd('wall',clamp(-vn/40));U.hit.value=max(U.hit.value,clamp(-vn/45))}}}}}
/* ---------- calcio: possesso, passaggi, tiri, contrasti, portieri ----------
   Tutte le decisioni (chi prende palla, contrasti, parate) le prende solo chi ospita la partita: auth() */
const BX=V(),Qi=new T.Quaternion(),PA=V(),PB=V(),AN=V(),GV=V(),DV=V();
const field=t=>G.b.filter(b=>b.team===t&&!b.gk),keeper=t=>G.b.find(b=>b.team===t&&b.gk),rnd=(a,b)=>a+random()*(b-a);
/* carica della mossa finale */
function charge(a,n){if(!a||a.gk)return;const t=a.K.t,w=a.boost;a.boost=min(100,w+n*(t==='ruggito'?1.35:1));if(a.boost>=50&&!a.K.hi&&!a.ph&&tier&&(a.me||!touch)){a.ph=1;need(ki(a.K.id),'hi').catch(()=>{})}if(w<100&&a.boost>=100){if(a.me){msg('FINALE PRONTA!','Con la palla, tocca Finale',1500);snd('rise')}burst(a.p,26,9,a.K.glow,1.1,.7)}}
/* punto in cui la palla sta attaccata */
function anchor(a,o){const g=a.gk&&a.hold>0,r=g?a.K.hb[4]*.55+BR*.8:a.K.hb[4]*.8+BR+.2+(a.on?.16*sin(a.rig.ph*2):0);o.copy(a.p).addScaledVector(a.f,r);o.y=g?1.7:a.on?BR+.02:max(BR,a.p.y-HOV+BR+.2);return o}
function free0(){ball.own=null;ball.to=null}
function take(a){const p=ball.ps;if(p&&p!==a&&p.team===a.team){p.pas++;charge(p,p.K.t==='onda'?14:9);charge(a,4)}ball.own=a;a.req=null;ball.to=ball.ps=null;ball.shot=0;ball.last=a;a.im=.45;a.kt=0;a.hold=a.gk?.01:0;a.ai.t=min(a.ai.t,.25);a.touch=(a.touch||0)+1;ball.col.value.copy(a.team>0?U.cA.value:U.cB.value).multiplyScalar(1.5);if(!(a.mv>0))a.rig.kick(.3);if(a.me)snd('kick',.15)}
function carry(h){const a=ball.own;if(!G.b.includes(a)||a.stun>0){free0();return}anchor(a,AN);
 /* la propria porta e chiusa per chi porta palla */if(!a.gk)AN.z=a.team*max(-(HL-BR-.3),AN.z*a.team);
 const e=AN.distanceTo(ball.p);if(e>6){ball.own=null;return}ball.p.lerp(AN,1-exp(-h*(15+20*K01(a.K.st[2]))));const d=dist(ball.p.x,ball.p.y,ball.p.z);if(d<BR){norm(ball.p,NN);ball.p.addScaledVector(NN,BR-d)}ball.v.copy(a.v);ball.w.crossVectors(UP,a.v).divideScalar(BR)}
const K01=v=>clamp((v-50)/50);
/* ---------- tiro ---------- */
function fxShot(a,pw,D){const k=clamp(pw/46);snd('kick',.5+k*.5);snd('whoosh');if(a.me||!a.gk)G.shake=max(G.shake,(a.me?.5:.2)+k*.35);const c=a.team>0?[3,.9,.4]:[.3,2.6,2.4];X1.copy(ball.p).addScaledVector(D,-BR);burst(X1,38,20,c,.8,.45);burst(X1,16,9,a.K.glow,1.3,.35);ring(ball.p,D,a.K.glow,7);ring(ball.p,D,c,4.2);ball.fx=a;ball.shot=1.6;if(a.me&&!online())G.sm=.42}
/* mira: dentro lo specchio, lontano dal portiere. L'errore cresce con la distanza e cala col controllo */
function shoot(a){a.ms=true;if(!auth())return;const K=a.K,t=K.t,I=a.i;if(ball.own&&ball.own!==a)return;
 const gz=a.team*(HL+.5);GV.set(0,0,gz).sub(ball.p).setY(0);const gd=GV.length();GV.divideScalar(gd);const D=DV.copy(I.m>.2&&!I.bk?I.d:GV).setY(0).normalize(),al=D.dot(GV),on=al>.45&&gd<HL*1.15;
 let pw=(31+13*K01(K.st[1])+(t==='agguato'?4:0)+(t==='zampata'&&a.v.length()<9?5:0)+(t==='zanne'&&!a.on?6:0)+(t==='cornata'&&ball.p.y>2.6?6:0))*(a.kp??1),vy=4;
 if(on){const kp=keeper(-a.team),bot=a.who==='bot',er=(bot?[2.4,1.5,.95][a.hum?1:G.cfg.diff]:.95)*(1.35-.6*K01(K.st[2]))*(.35+gd/38);
  /* con la levetta di lato scegli l'angolo, dritta va dove il portiere non c'e */
  const sx=I.m>.2?I.d.x-GV.x:0;let x=abs(sx)>.16?Math.sign(sx)*GW*.72:-Math.sign(kp?kp.p.x-ball.p.x*.12:random()-.5||1)*GW*.68;x+=(random()+random()-1)*er*2.2;const y=clamp(rnd(BR+.2,GH*.78)+(random()-.5)*er,BR,GH*1.15);
  X1.set(x,0,gz).sub(ball.p).setY(0);const d=X1.length(),tm=d/pw;D.copy(X1).divideScalar(d);vy=(y-ball.p.y)/tm+10*tm*(RU.g||1);if(abs(x)<GW&&y<GH){G.sh[a.team>0?0:1]++;a.tir++;charge(a,6)}}
 free0();ball.ps=null;a.nc=.4;ball.last=a;ball.v.set(D.x*pw,clamp(vy,-10,13),D.z*pw);ball.w.crossVectors(UP,ball.v).divideScalar(BR);if(!on&&D.z*a.team<0)ball.v.multiplyScalar(.7);fxShot(a,pw,D)}
/* ---------- passaggio ---------- */
function passTo(a){const I=a.i;DV.copy(I.m>.2?I.d:a.f).setY(0).normalize();let best=null,bs=-9;for(const m of G.b){if(m===a||m.team!==a.team||m.stun>0)continue;X1.copy(m.p).sub(a.p).setY(0);const d=X1.length();if(d<3)continue;let s=X1.dot(DV)/d*(a.who==='bot'||a.gk?.5:2.4)-abs(d-20)*.018;if(a.who==='bot'||a.gk)s+=(m.p.z-a.p.z)*a.team*.025;if(m.gk)s-=a.who==='bot'?9:1.6;for(const o of G.b)if(o.team!==a.team&&!o.gk){X2.copy(o.p).sub(a.p).setY(0);const k=clamp(X2.dot(X1)/(d*d),0,1.1);const q=X2.addScaledVector(X1,-k).length();if(q<4)s-=(4-q)*.16*(a.who==='bot'||a.gk?1.6:.5)}if(m===a.req)s+=4;if(s>bs){bs=s;best=m}}return best}
function pass(a){if(!auth()||ball.own!==a)return;let m=passTo(a);const solo=!m||(m.gk&&field(a.team).length<2&&!a.gk);a.req=null;a.rig.kick(.8);free0();a.nc=.38;a.hold=0;
 if(solo){/* da soli: allungo della palla per saltare l'uomo */DV.copy(a.i.m>.2?a.i.d:a.f).setY(0).normalize();ball.v.copy(DV).multiplyScalar(30);ball.v.y=2;ball.to=a;ball.ps=null;ball.last=a;a.nc=.3;snd('kick',.3);return}
 X1.copy(m.p).sub(ball.p).setY(0);let d=X1.length();const sp=clamp(17+d*.75,22,46),tm=d/sp;X1.addScaledVector(X2.copy(m.v).setY(0),tm*.85);d=X1.length()||1;X1.divideScalar(d);const lob=d>30||a.gk&&d>18;ball.v.copy(X1).multiplyScalar(lob?sp*.92:sp);ball.v.y=lob?clamp(10*d/(sp*.92),4,14):1.5;ball.to=m;ball.ps=a;ball.last=a;m.nc=0;snd('kick',.35);burst(ball.p,8,6,a.team>0?[3,.9,.4]:[.3,2.6,2.4],.5,.3)}
/* ---------- contrasto ---------- */
function tackle(a,c){a.ms=true;if(!auth())return;const A=a.K,B=c.K,t=B.t;if(c.im>0||(!c.on&&c.p.y>HOV+.8)||c.gk){a.stun=.35;return}
 X1.copy(c.p).sub(a.p).setY(0).normalize();const fr=-X1.dot(c.f);let p=.66+(K01(A.st[3])-K01(B.st[2]))*.5+(fr<-.6?-.12:0);if(a.gk)p=.55+.4*K01(A.st[5]);if(t==='peso')p-=.28;if(t==='carica'&&c.v.length()>12)p-=.25;if(t==='scudo'&&fr>.5)p-=.4;if(a.who==='bot'&&!a.hum)p-=[.28,.1,0][G.cfg.diff];
 if(random()<clamp(p,.12,.94)){free0();c.stun=A.t==='testata'||A.t==='gelo'?1.1:.6;c.nc=c.stun+.15;c.v.addScaledVector(X1,9);a.tac++;charge(a,18);take(a);a.im=.7;snd('kick',.7);G.shake=max(G.shake,a.me||c.me?.7:.2);burst(ball.p,26,13,[3,2.4,1],.8,.4);if(a.me)msg('','Palla rubata!',700)}
 else{a.stun=.6;a.nc=.5;charge(c,6);snd('kick',.4);burst(a.p,10,8,[2,2,2],.6,.3)}}
/* ---------- gesti: 0 tiro, 1 tuffo del portiere, 2 contrasto ---------- */
function mossa(a,mk=0){if(a.mv>0||a.mc>0||a.stun>0)return false;a.mv=MD;a.mk=mk;a.ms=false;a.mc=mk===2?.85:.62;a.rig.hs=-a.rig.hs;if(a.me)snd('dash');return true}
/* il tasto grande cambia da solo: tiri se la palla e vostra o libera, contrasti se ce l'hanno loro */
const defending=a=>!!ball.own&&ball.own.team!==a.team;
function act(a){if(ball.own===a&&a.boost>=100&&G.st==='play'&&!G.sup){if(auth())superGo(a);return}mossa(a,defending(a)?2:0)}
function call(a){if(ball.own===a)pass(a);else if(ball.own&&ball.own.team===a.team){ball.own.req=a;ball.own.ai.t=0}}
function doMossa(a,h){a.mc-=h;if(!(a.mv>0))return;a.mv=max(0,a.mv-h);if(a.ms||a.mk===1)return;const q=1-a.mv/MD;
 if(a.mk===2){const c=ball.own&&ball.own.team!==a.team?ball.own:null,P=c||ball;X1.copy(c?ball.p:P.p).sub(a.p);const hz=hypot(X1.x,X1.z)||1,gap=hz-a.K.hb[4]-BR*.6;if(q<.62&&gap<7){X1.divideScalar(hz);const y=yawTo(a,X1);if(abs(y)<1.9||gap<1)yawBy(a.f,clamp(y,-11*h,11*h));if(a.on){const s=clamp(gap/.1+(c?a.f.dot(c.v):0),10,27),k=min(1,h*16);a.v.x+=(a.f.x*s-a.v.x)*k;a.v.z+=(a.f.z*s-a.v.z)*k}}
  if(q>.12&&q<.72&&c&&(gap<.75+(a.K.t==='morso'?.9:0)||a.p.distanceTo(c.p)<2.4))tackle(a,c);return}
 if(ball.own===a){if(q>.24)shoot(a);return}if(ball.own)return;
 X1.copy(ball.p).sub(a.p);const D=X1.length(),gap=D-BR-a.K.hb[4]*.85,hz=hypot(X1.x,X1.z)||1;if(gap>4.5||q>.72)return;X1.set(X1.x/hz,(ball.p.y-a.p.y)/hz,X1.z/hz);const y=yawTo(a,X1);if(abs(y)>2.2&&gap>1)return;
 yawBy(a.f,clamp(y,-15*h,15*h));if(gap>.3){const s=max(min(26,gap/.09),a.v.x*X1.x+a.v.z*X1.z),k=min(1,h*22);a.v.x+=(X1.x*s-a.v.x)*k;a.v.z+=(X1.z*s-a.v.z)*k;if(!a.on)a.v.y+=(clamp((ball.p.y-a.p.y)*7,-16,16)-a.v.y)*k}
 if(q>.24&&gap<1.2)shoot(a)}
/* distanza della palla dalla scatola dell'animale; X1 = direzione animale-palla */
function boxD(a){const[hx,y1,y0,z0,z1]=a.K.hb;Qi.copy(a.q).invert();X1.copy(ball.p).sub(a.p).applyQuaternion(Qi);BX.set(clamp(X1.x,-hx,hx),clamp(X1.y,y0,y1),clamp(X1.z,z0,z1));X1.sub(BX);const d=X1.length();if(d<.001)X1.set(0,1,0);else X1.divideScalar(d);X1.applyQuaternion(a.q);return d}
/* chi arriva sulla palla libera la controlla; le cannonate rimbalzano addosso */
function contact(h){if(ball.shot>0)ball.shot-=h;if(ball.sup)return supFly(h);if(ball.own)return;
 if(ball.to){const m=ball.to;X1.copy(m.p).sub(ball.p).setY(0);const l=X1.length();if(l>1&&l<16){const s=hypot(ball.v.x,ball.v.z);X1.multiplyScalar(s/l);const k=min(1,3.4*h);ball.v.x+=(X1.x-ball.v.x)*k;ball.v.z+=(X1.z-ball.v.z)*k}if(ball.v.length()<5)ball.to=null}
 if(!auth())return;
 for(const a of G.b){if(a.nc>0||a.stun>0)continue;if(a.gk){if(parry(a,h))return;continue}if(ball.p.distanceToSquared(a.p)>64||ball.shot>0&&ball.last.team===a.team)continue;if(a.mv>0&&a.mk===0&&!a.ms)continue;const d=boxD(a),mine=ball.to===a;if(d>BR+.4+.5*K01(a.K.st[2])+(mine?1.1:0))continue;
  const rel=X2.copy(ball.v).sub(a.v).length();if(rel<27+13*K01(a.K.st[2])+(mine?26:0)||ball.shot<=0&&rel<40){take(a);return}
  /* muro col corpo: devia, mai verso la propria porta */const vn=ball.v.dot(X1);if(vn<0)ball.v.addScaledVector(X1,-1.5*vn);ball.v.multiplyScalar(.5);ball.v.y=abs(ball.v.y)*.5+5;if(ball.v.z*a.team<0)ball.v.z*=-.4;a.nc=.3;ball.shot=0;ball.to=null;snd('kick',.5);burst(ball.p,16,10,[3,2.4,1],.7,.35);return}
 /* palla persa dai compagni che rotola in porta: la prende il portiere, niente autogol */
 const l=ball.last;if(l&&!l.gk&&ball.p.z*l.team<-(HL-3.4)&&abs(ball.p.x)<GW+.5&&ball.v.z*l.team<0){const k=keeper(l.team);if(k){k.nc=0;k.p.x=lerp(k.p.x,ball.p.x,.6);take(k)}}}
/* ---------- portiere ---------- */
function parry(a,h){if(ball.v.z*a.team>=0&&ball.shot>0)return false;const g=K01(a.K.st[5]),dv=a.mv>0&&a.mk===1,dx=ball.p.x-a.p.x,dz=ball.p.z-a.p.z,sp=ball.v.length();if(abs(dz)>1.5+sp*.012||ball.p.y>a.p.y+1.3+(dv?1.1+g:.5))return false;const r=(dv&&dx*a.dd>0?2.1+1.35*g:1.45+.35*g)+(a.K.t==='muro'?.45:0);if(abs(dx)>r)return false;
 const hard=ball.shot>0;if(hard){a.par++;const c=ball.last;if(sp>24)msg('',a.team===me.team?`Parata di ${a.K.n}!`:`${a.K.n} para!`,900);snd('kick',.8);burst(ball.p,30,14,[3,3,3],.9,.4);U.hype.value=1}
 if(!hard||sp<27+16*g&&random()<.35+.55*g){take(a);return true}ball.v.set((dx>=0?1:-1)*rnd(9,17),rnd(5,9),a.team*rnd(5,13));ball.shot=0;ball.to=ball.ps=null;a.nc=.5;return true}
function gkThink(a,dt){const I=a.i,g=K01(a.K.st[5]),gz=-a.team*HL,foe=!a.hum,q=foe?[1.5,1.05,.72][G.cfg.diff]:.95;I.j=I.k=I.p=false;I.h=false;a.kv.set(0,0,0);
 if(ball.own===a){a.hold+=dt;a.kf=V0.set(0,0,a.team);if(a.hold>.85){a.i.m=0;pass(a)}return}a.hold=0;const go=(x,z,s=1)=>{a.kv.set(x-a.p.x,0,z-a.p.z);const l=a.kv.length();a.kv.multiplyScalar(min(1,l/1.2)*s/(l||1))};a.kf=X3.copy(ball.p).sub(a.p).setY(0).normalize();
 if(ball.sup){if(ball.sup.team!==a.team)go(ball.sup.x*.8,gz+a.team*2.2,1.6);return}
 const vz=ball.v.z*a.team;if(!ball.own&&vz<-9){const t=(a.p.z-ball.p.z)/ball.v.z,ix=ball.p.x+ball.v.x*t,iy=ball.p.y+ball.v.y*t-10*t*t*(RU.g||1);if(t>0&&t<1.5&&abs(ix)<GW+1.6){a.re+=dt;if(a.re<(.27-.17*g)*q)return;const dx=ix-a.p.x,w=(.42+.1*g)/(foe?[1.25,1.08,1][G.cfg.diff]:1.05);if((abs(dx)>1.2||iy>2.4)&&t<w&&a.on&&a.mc<=0&&iy<GH+1){mossa(a,1);a.dd=Math.sign(dx)||1;a.rig.hs=a.dd*a.team;const tt=max(t,.13);a.v.x=clamp(dx*.82/tt,-(13+15*g),13+15*g);a.v.z*=.2;a.v.y=clamp((iy-1.5)/tt+17*tt,2.5,13);a.ns=.2;a.on=false;if(!foe||G.st==='play')snd('dash');return}go(ix,a.p.z,1.1);return}}
 a.re=0;const c=ball.own,bz=(ball.p.z-gz)*a.team,bd=hypot(ball.p.x,bz);
 /* esce sulla palla vagante o sull'attaccante solo davanti a lui */
 if(!c&&bd<13&&ball.v.length()<16){go(ball.p.x,ball.p.z,1.15);return}if(c&&c.team!==a.team&&bd<12&&abs(ball.p.x)<GW+3){go(ball.p.x*.8,gz+a.team*min(7,bz*.55),1);if(a.p.distanceTo(c.p)<4.4&&random()<dt*(foe?[1,2.5,4.5][G.cfg.diff]:3))mossa(a,2);return}
 const r=min(5.2,1.7+bd*.07);X1.set(ball.p.x,0,bz*a.team).normalize();go(clamp(X1.x*r*1.25,-GW*.62,GW*.62),gz+a.team*max(1.6,abs(X1.z)*r),.75)}
const V0=V();
/* il portiere si muove di lato guardando la palla */
function gkMove(a,h){const g=K01(a.K.st[5]),mx=11+6*g,k=min(1,h*11);a.v.x+=(a.kv.x*mx-a.v.x)*k;a.v.z+=(a.kv.z*mx-a.v.z)*k;a.v.y=0;const y=yawTo(a,a.kf);yawBy(a.f,clamp(y,-9*h,9*h))}
/* ---------- urti fra animali ---------- */
function bumps(){for(let i=0;i<G.b.length;i++)for(let j=i+1;j<G.b.length;j++){const a=G.b[i],b=G.b[j];if(a.p.distanceToSquared(b.p)>36)continue;const A=a.K.hb,B=b.K.hb,ra=A[0]+.12,rb=B[0]+.12,la=max(0,(A[4]-A[3])/2-ra),lb=max(0,(B[4]-B[3])/2-rb),ca=(A[4]+A[3])/2,cb=(B[4]+B[3])/2;let s=0,t=0;for(let k=0;k<3;k++){PB.copy(b.p).addScaledVector(b.f,cb+t);s=clamp(X1.copy(PB).sub(a.p).dot(a.f)-ca,-la,la);PA.copy(a.p).addScaledVector(a.f,ca+s);t=clamp(X1.copy(PA).sub(b.p).dot(b.f)-cb,-lb,lb)}PB.copy(b.p).addScaledVector(b.f,cb+t);X1.copy(PB).sub(PA);const d=X1.length(),r=ra+rb;if(d>=r||d<.001)continue;X1.divideScalar(d);
  const m=a.K.mass/(a.K.mass+b.K.mass);a.p.addScaledVector(X1,-(r-d)*(1-m));b.p.addScaledVector(X1,(r-d)*m);const rel=X2.copy(a.v).sub(b.v).dot(X1);if(rel<=0)continue;a.v.addScaledVector(X1,-rel*1.1*(1-m));b.v.addScaledVector(X1,rel*1.1*m)}}
/* ---------- bot di movimento ---------- */
const pB={p:V(),v:V(),w:V()};
function predict(){pB.p.copy(ball.p);pB.v.copy(ball.v);for(let i=0;i<36;i++){for(let k=0;k<2;k++)stepBall(pB.p,pB.v,pB.w,1/24,false);pred[i].copy(pB.p)}}
const near=(L,p,no)=>{let b=null,d=1e9;for(const q of L){if(q===no)continue;const e=hypot(q.p.x-p.x,q.p.z-p.z);if(e<d){d=e;b=q}}return[b,d]};
function think(a,dt){const D=G.cfg.diff,I=a.i,A=a.ai,foe=!a.hum,t=a.team,own=ball.own,mates=field(t),opp=field(-t);a.spd=foe?[.84,.95,1.01][D]:.97;a.kp=foe?[.88,1,1.05][D]:1;I.bk=0;I.h=false;A.t-=dt;const dec=A.t<=0;if(dec)A.t=[.5,.3,.17][foe?D:1]*rnd(.7,1.3);const tx=X4;let m=1;
 if(own===a){const gx=clamp(a.p.x*.35,-5,5);X1.set(gx-a.p.x,0,t*HL-a.p.z);const gd=X1.length();X1.normalize();const[o,od]=near(opp,a.p);
  if(o&&od<9){X2.copy(o.p).sub(a.p).setY(0);const ah=X2.dot(X1)/od;if(ah>.1){const s=Math.sign(X2.x*X1.z-X2.z*X1.x)||1;const k=(1-od/9)*1.5*ah;X1.x+=-X1.z*s*k;X1.z+=X1.x*s*k*.2}}
  if(abs(a.p.x)>HW-7)X1.x-=Math.sign(a.p.x)*.7;X1.normalize();I.d.copy(X1);I.m=1;
  if(o&&od<4.6&&o.mv>0&&o.mk===2&&a.on&&random()<dt*[2,6,12][foe?D:1])I.j=true;
  a.kt+=dt;if(dec&&(a.kt>.55||a.req)){if(a.boost>=100&&gd<HL*.95&&gd>9&&random()<.5){I.k=true;return}const cl=abs(a.p.x)<GW+gd*.75,rg=[24,28,31][foe?D:1];if(gd<rg&&cl&&random()<(gd<14?.95:[.25,.35,.42][foe?D:1])){I.k=true;I.d.set(-a.p.x,0,t*HL-a.p.z).normalize();return}
   if(mates.length>1&&(a.req||(od<6.5?random()<[.22,.3,.36][foe?D:1]:random()<.04)))I.p=true}return}
 if(own&&own.team===t){const L=mates.filter(b=>b!==own),i=L.indexOf(a),s=own.gk?(i%2?1:-1):own.p.x>0?-1:1;if(i===0)tx.set(s*HW*.42,0,(own.p.z*t+13)*t);else tx.set(-s*HW*.4,0,(own.p.z*t-9)*t);if(own.gk)tx.z=t*(-HL*.35+i*10);tx.z=t*min(tx.z*t,HL-9);const[o,od]=near(opp,a.p);if(od<5)tx.x+=Math.sign(a.p.x-o.p.x)*5;m=.95}
 else if(own){const L=mates.filter(b=>b.who==='bot'||b===a),[p]=near(L,ball.p);if(p===a&&!own.gk){tx.copy(own.p).addScaledVector(own.v,.22);tx.z-=t*1.2;const d=a.p.distanceTo(own.p);if(d<5&&own.on&&random()<dt*[1,2.8,5.5][foe?D:1])I.k=true}else{const i=max(0,L.indexOf(a)),o=opp[i%max(1,opp.length)]||own;tx.set(lerp(o.p.x,0,.28),0,lerp(o.p.z,-t*HL,.3));m=.95}}
 else if(ball.to&&ball.to.team===t){if(ball.to===a)tx.copy(pred[4]);else tx.set((a.p.x>0?1:-1)*HW*.4,0,ball.p.z+t*10)}
 else{const[p]=near(mates.filter(b=>b.who==='bot'),ball.p);if(p===a){let k=30;for(let i=0;i<36;i++)if(hypot(pred[i].x-a.p.x,pred[i].z-a.p.z)-1.5<(i+1)/12*VM*a.spd&&pred[i].y<3){k=i;break}tx.copy(pred[k])}else{const i=mates.indexOf(a);tx.set((i%2?1:-1)*HW*.35,0,lerp(ball.p.z,-t*HL,.35))}}
 tx.x=clamp(tx.x,-HW+4,HW-4);tx.z=clamp(tx.z,-HL+4,HL-4);I.d.set(tx.x-a.p.x,0,tx.z-a.p.z);const l=I.d.length();I.m=l<.8?0:clamp(l/3)*m;if(l>.01)I.d.normalize();else I.d.copy(a.f)}
/* ---------- anelli d'urto e scia del pallone ---------- */
const RG=Array.from({length:6},()=>{const m=new T.Mesh(new T.RingGeometry(.72,1,48),new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));m.visible=false;m.l=0;world.add(m);return m});let rgi=0;
function ring(p,d,c,s){const m=RG[rgi=(rgi+1)%6];m.position.copy(p);m.quaternion.setFromUnitVectors(X5.set(0,0,1),d);m.material.color.setRGB(...c);m.l=1;m.s=s;m.visible=true}
function rings(dt){for(const m of RG)if(m.visible){m.l-=dt*2.6;if(m.l<=0){m.visible=false;continue}m.scale.setScalar(m.s*(1.1-m.l*m.l));m.material.opacity=m.l*.9}
 const a=ball.fx;if(a&&(ball.shot>0||ball.sup)&&ball.v.length()>18){const c=trail(a),t=U.t.value*26,s=ball.sup?2.2:1,n=ball.sup?5:3;for(let i=0;i<n;i++){const k=i/n;X5.copy(ball.p).addScaledVector(ball.v,-dt*k);puff(X5.x,X5.y,X5.z,0,0,0,c.map(v=>v*.55),(2.1-k*.3)*s,.32)}for(const w of[0,PI])puff(ball.p.x+cos(t+w)*BR*1.3*s,ball.p.y+sin(t+w)*BR*1.3*s,ball.p.z,0,0,0,a.team>0?[3,1.1,.4]:[.3,2.6,2.4],.7*s,.4)}else if(!(ball.shot>0))ball.fx=null}

/* ---------- telecamera ---------- */
const CAMS={f:'Telecamera fissa',p:'Telecamera sulla palla',l:'Telecamera dietro l’animale'},cam=()=>CAMS[pref.cam]?pref.cam:'f';
function nextCam(){const k=Object.keys(CAMS);pref.cam=k[(k.indexOf(cam())+1)%3];save();msg('',CAMS[pref.cam],900)}
let camSnap=true,bkf=0;const cp=V(),cl=V(),cdr=V(0,0,1),ib=V(0,0,1);
function camera(dt){const port=C.aspect<1;let fov=port?76:60,fix=false;
 if(G.st==='menu'){menuCam(dt);return}if(G.st==='super')return;
 if(G.st==='replay'){const s=G.sv;X1.set(ball.p.x>0?-17:17,6.5,s*(HL-16));X1.lerp(ball.p,.12);X1.y=max(3,X1.y);X2.copy(ball.p);fov=port?66:46;const bh=ball.p.z*s>HL-9;if(bh!==G.bh){G.bh=bh;camSnap=true}if(bh){X1.set((G.bx??=ball.p.x>0?-1:1)*(GW+5.5),4.6,s*(HL+11.2));X2.y+=.3;fov=port?72:54}else G.bx=null}
 else if(G.spec){X1.set(HW*.75,15,clamp(ball.p.z,-HL*.7,HL*.7)*.75);X2.copy(ball.p);fov=port?70:52}
 else if(ball.sup&&G.st==='play'){/* insegue la cometa */const F=ball.sup.team;X1.set(ball.p.x*.8,3.6,ball.p.z-F*11);X2.set(ball.p.x,2.4,ball.p.z+F*12);fov=port?84:72;fix=true}
 else if(cam()==='f'&&G.st!=='end'){/* fissa verso la porta avversaria: la levetta punta sempre nello stesso verso */
  const w=me,F=me.team,bz=(ball.p.z-w.p.z)*F,bh=clamp(-bz-1,0,24),dx=ball.p.x-w.p.x,wd=max(0,abs(dx)-9);cdr.set(0,0,F);X3.set(w.p.x-F*clamp(-dx*F*.35,-4.5,9),0,w.p.z);const D=(port?17:13.5)+bh*.72+min(9,wd*.3);
  const y=lerp(1.25,w.p.y,.45);X1.set(X3.x,y+(port?10.5:7.6)+bh*.42+min(5,wd*.18),w.p.z-F*D);X2.set(X3.x,y+.4+min(3,ball.p.y*.16),w.p.z+F*(port?5:4.2-bh*.36));fov=port?66:52;fix=true;if(G.sm>0&&ball.shot>0&&ball.last===w){X1.lerp(X3.set(ball.p.x,y+3,ball.p.z-F*13),.55);X2.lerp(X3.set(ball.p.x,2.5,ball.p.z+F*16),.5);fov-=9}}
 else{const w=me,free=cam()!=='p'||G.st==='end';X3.copy(ball.p).sub(w.p);if(!free){X3.y=0;const bl=X3.length();if(bl>2.6)cdr.lerp(X3.normalize(),camSnap?1:1-exp(-dt*(1.3+5.2*clamp((bl-4)/12)))).normalize()}else{X3.copy(w.v);X3.y=0;if(X3.length()<3||w.i.bk)X3.copy(w.f).setY(0);if(X3.length()>.1)cdr.lerp(X3.normalize(),camSnap?1:1-exp(-dt*4)).normalize()}
  /* se corri verso la telecamera lei arretra e si alza, cosi vedi dove vai */
  bkf=lerp(bkf,free?0:clamp(-(w.v.x*cdr.x+w.v.z*cdr.z)/20),1-exp(-dt*4));
  const D=(port?11.5:9.2)+bkf*7;X1.copy(w.p).addScaledVector(cdr,-D);X1.y+=(port?5.2:3.9)+bkf*4.2;const hi=max(0,ball.p.y-w.p.y-3);if(!free)X1.y=max(1.1,X1.y-hi*.28*(1-bkf));
  X2.copy(w.p).addScaledVector(cdr,7-bkf*8);X2.y+=1.6-bkf*.8;if(!free){X4.copy(ball.p);const l=X4.distanceTo(w.p);X4.sub(w.p).multiplyScalar(min(1,16/l)).add(w.p);X2.lerp(X4,.62*(1-bkf*.6))}fov+=clamp((w.v.length()-20)/18)*10}
 if(!fix&&!(G.st==='replay'&&G.bh))for(let i=0;i<3;i++){const d=dist(X1.x,X1.y,X1.z);if(d<.7){norm(X1,NN);X1.addScaledVector(NN,.7-d)}}
 const k=camSnap?1:1-exp(-dt*(G.spec?4:fix?11:22));cp.lerp(X1,k);cl.lerp(X2,camSnap?1:1-exp(-dt*(G.spec?6:fix?11:16)));camSnap=false;C.position.copy(cp);for(const n of NETS){const o=G.st!=='replay'&&G.st!=='menu'&&cp.z*n.s>HL-2?.12:1;if(n.al!==o){n.al=o;n.op.value=o;for(const m of n.ms){m.transparent=o<1;m.opacity=o;m.depthWrite=o===1;m.needsUpdate=true}}}const s=G.shake;G.shake=max(0,s-dt*2.4);if(s>0){const q=s*s*.5;C.position.x+=(random()-.5)*q;C.position.y+=(random()-.5)*q}C.fov=lerp(C.fov,fov,1-exp(-dt*6));C.lookAt(cl);C.updateProjectionMatrix()}

/* ---------- ciclo ---------- */
function readPlayer(dt){let x=inp.x,y=inp.y;const kx=(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0),ky=(keys.KeyW||keys.ArrowUp||0)-(keys.KeyS||keys.ArrowDown||0);if(kx||ky){const l=hypot(kx,ky);x=kx/l;y=ky/l}
 const I=me.i,m=hypot(x,y);I.bk=0;
 if(pref.ctl==='s'){/* sterzo: su accelera, giu retromarcia, lati girano */X1.copy(me.f).setY(0).normalize();const a=-x*1.25,c=cos(a),s=sin(a);I.d.set(X1.x*c+X1.z*s,0,X1.z*c-X1.x*s).normalize();if(y<-.25){I.m=min(1,-y);I.bk=2;const c2=cos(-a),s2=sin(-a);I.d.set(-(X1.x*c2+X1.z*s2),0,-(X1.z*c2-X1.x*s2)).normalize()}else I.m=y>.12?min(1,y*1.15):abs(x)>.25?.3:0}
 else{I.m=m<.16?0:m>.8?1:lerp(.3,1,(m-.16)/.64);if(cam()==='f')ib.copy(cdr);if(I.m){/* mentre tieni la levetta la direzione non scappa se la telecamera gira */if(cam()!=='f')ib.lerp(cdr,1-exp(-dt*1.6)).normalize();I.d.set(ib.x*y-ib.z*x,0,ib.z*y+ib.x*x).normalize();}else{ib.copy(cdr);I.d.copy(me.f).setY(0).normalize()}}
 I.b=false;I.h=inp.h||!!keys.Space;if(inp.j){I.j=true;me.jc++}inp.j=false;if(inp.k){I.k=true;me.kc=(me.kc||0)+1}if(inp.p){I.p=true;me.pc=(me.pc||0)+1}inp.k=inp.p=false}
/* tasti che cambiano con l'azione */
let hbs='';function hudBtn(){if(G.spec)return;const own=ball.own,mine=own===me,ours=own&&own.team===me.team,df=defending(me),fin=mine&&me.boost>=100,solo=field(me.team).length<2,s=(fin?'f':df?'d':'t')+(mine?solo?'a':'p':ours?'c':'p')+Math.round(me.boost)+(ours||!df?1:0);if(s===hbs)return;hbs=s;$('bkl').textContent=fin?'Finale':df?'Contrasta':'Tira';$('btl').textContent=mine?solo?'Allunga':'Passa':ours?'Chiama':'Passa';const k=$('bk');k.classList.toggle('fin',fin);k.classList.toggle('df',df);k.classList.toggle('rdy',me.boost>=100);k.style.setProperty('--v',me.boost);$('bt').classList.toggle('lo',!ours)}
let predT=0,seqN=0;
function tick(dt){U.t.value+=dt;U.hit.value*=exp(-dt*4);U.hype.value*=exp(-dt*.5);const fl=PP.fin.uniforms.fl;fl.value*=exp(-dt*7);
 if(G.st==='menu')menuTick(dt);
 else if(!G.paused){let gd=dt;const au0=auth(),tr=G.cfg.ctx==='allena';
  if(G.st==='count'){G.cd-=dt;const n=Math.ceil(G.cd-.2);if(n!==G.n&&n>=0){G.n=n;if(n){msg(String(n),'',600);snd('beep')}else{msg('VIA!','',600);snd('beep',2);G.st='play'}}inp.j=inp.k=inp.p=false;gd=0}
  if(G.st==='goal'){G.t+=dt;G.slow=lerp(G.slow,1,dt*.8);gd=dt*G.slow;if(G.t>(tr?1.7:3)){startReplay();gd=0}}
  if(G.st==='super'){superTick(dt);gd=0}
  if(G.st==='replay'){G.t+=dt;if(playRec(G.t*.85,dt))endReplay();gd=0;if(ball.fx){puff(ball.p.x,ball.p.y,ball.p.z,0,0,0,trail(ball.fx),2,.35)}}
  if(G.st==='end'||G.st==='wait')gd=0;
  if(gd>0){if(G.st==='play'&&!tr){const was=G.time;if(!ball.sup)G.time-=dt;if(Math.ceil(was)!==Math.ceil(G.time)){hud();if(G.time<10&&G.time>0)snd('beep')}
    if(au0&&!G.ot&&G.time<=0&&!ball.sup){if(G.s[0]!==G.s[1]){msg('FINE!','',1200);finish();return}if(1){extra();kickoff();msg('EXTRA','Un minuto, chi segna vince',1500);return}}if(au0&&G.ot&&G.time<=0&&!ball.sup){decide();return}}
   if(au0){predT-=dt;if(predT<=0){predict();predT=.05}}if(!G.spec)readPlayer(dt);if(tr)me.boost=100;if(G.sm>0){G.sm-=dt;gd*=G.sm>.34?.1:.42}if(au0)for(const b of G.b)b.gk?gkThink(b,gd):b.who==='bot'&&think(b,gd);
   const n=Math.ceil(gd*120),h=gd/n;for(let i=0;i<n;i++){for(const b of G.b)stepBeast(b,h);if(G.st==='play'||G.st==='goal'){if(ball.own)carry(h);else if(!ball.sup)stepBall(ball.p,ball.v,ball.w,h,true);if(G.st==='play')contact(h);bumps();if(G.st==='super')break;const a=ball.w.length();if(a>.01){Q1.setFromAxisAngle(X1.copy(ball.w).divideScalar(a),a*h);ball.q.premultiply(Q1)}if(au0&&G.st==='play'&&abs(ball.p.z)>HL+BR*.95){side0=Math.sign(ball.p.z);record();const l=ball.last,ow=l&&l.team!==(side0>0?1:-1);if(ow){/* niente autogol: conta per chi attacca */const o=near(field(side0>0?1:-1),ball.p)[0];if(o)ball.last=o}goal(side0);break}}}
   for(const p of pads)p.t-=gd;if(G.st==='play'||(G.st==='goal'&&G.t<2.2)){G.recT+=gd;if(G.recT>=1/30){G.recT%=1/30;record()}}
   if(net.role==='cli')net.input(dt);
   }
  if(net.role==='host')net.snap(dt);
  const nb=[{p:ball.p,r:BR},...G.b.map(b=>({p:b.p,r:1.15}))];for(const n of NETS)n.step(dt,nb);
  rings(gd);cometTick(gd);const rp=G.st==='replay';for(const b of G.b)b.draw(dt*(G.st==='goal'?G.slow:1));
  ball.m.position.copy(ball.p);ball.m.quaternion.copy(ball.q);U.ball.value.copy(ball.p);if(!ball.m.visible)U.ball.value.y=-50;U.me.value.copy(me.p);
  for(let i=0;i<9;i++){const b=G.b[i],v=U.act.value[i];b?v.set(b.p.x,b.p.y,b.p.z,b.team*(b.me&&!rp?2:1)):v.set(0,-99,0,0)}
  hudBtn();minimap(dt);
  if(au.x)au.tb.g.value=lerp(au.tb.g.value,0,.2);
  if(G.st!=='super')PP.fin.uniforms.sp.value=lerp(PP.fin.uniforms.sp.value,ball.sup?.8:G.sm>0&&ball.shot>0?.6:0,1-exp(-dt*9)),PP.fin.uniforms.ln.value=lerp(PP.fin.uniforms.ln.value,ball.sup?.5:G.sm>0&&ball.shot>0?.38:0,1-exp(-dt*12))}
 pads.forEach((p,i)=>{const s=(p.big?.7:.3)*(p.t>0?0.0001:1);M4.makeRotationY(U.t.value*1.5+i);M4.scale(X1.set(s,s,s));M4.setPosition(p.x,(p.big?1.5:.75)+sin(U.t.value*2.4+i)*.14,p.z);padM.setMatrixAt(i,M4)});padM.instanceMatrix.needsUpdate=true;
 parts(G.paused?0:dt);if(G.st==='menu')bgCheck();camera(dt);if(G.st!=='menu')tags();
 const f=G.st==='menu'?X1.set(0,0,0):X1.copy(G.spec?ball.p:me.p).lerp(ball.p,.45).setY(0);f.x=Math.round(f.x*4)/4;f.z=Math.round(f.z*4)/4;sun.target.position.copy(f);if(G.st==='menu')sun.target.position.y=1;sun.position.copy(sun.target.position).addScaledVector(SUN,90);
 C.getWorldDirection(X2);if(G.st!=='menu')grass.material.uniforms.ctr.value.set(C.position.x+X2.x*15,C.position.z+X2.z*15);
 const ar=$('arr');if(G.st==='play'&&!G.spec){X1.copy(ball.p).project(C);const bk=X1.z>1;if(bk||abs(X1.x)>1||abs(X1.y)>1){let x=bk?-X1.x:X1.x,y=bk?-X1.y:X1.y;const m=max(abs(x),abs(y))/.8;x/=m;y/=m;ar.hidden=false;ar.style.transform=`translate(${(x*.5+.5)*W}px,${(-y*.5+.5)*H}px) rotate(${Math.atan2(-y*H,x*W)}rad)`}else ar.hidden=true}else ar.hidden=true}
/* nomi sopra gli altri giocatori */
function tags(){C.updateMatrixWorld();const on=G.st==='play'||G.st==='count'||G.st==='goal';for(let i=0;i<6;i++){const e=$('tags').children[i],b=G.b[i];if(!on||!b||b.me||b.gk||(b.team!==me.team&&b.who==='bot'&&!G.spec&&!online())){e.hidden=true;continue}X1.copy(b.p);X1.y+=b.K.hb[1]+1;X1.project(C);if(X1.z>1||abs(X1.x)>1.05||abs(X1.y)>1.05){e.hidden=true;continue}e.hidden=false;if(e.textContent!==b.name)e.textContent=b.name;e.className=(b.team>0?'ta':'tb')+(ball.own===b?' ow':'');e.style.transform=`translate(${(X1.x*.5+.5)*W}px,${(-X1.y*.5+.5)*H}px) translate(-50%,-100%)`}}

let last=0,manual=false,warming=false;
function loop(t){requestAnimationFrame(loop);if(manual||warming){last=t;return}const ms=t-last;last=t;if(ms>400)return;guard(()=>tick(clamp(ms/1000,.001,1/20)));if(manual)return;PP.render();if(!G.paused&&!document.hidden&&G.st!=='menu'&&!busy)adapt(ms)}

/* ---------- online: stanza tra amici, collegamento diretto (WebRTC via PeerJS) ----------
   Chi crea la stanza simula la partita. Gli altri inviano i comandi, simulano in locale per non sentire ritardo e si correggono con le istantanee. */
const NF=31;
const net={role:'off',id:'h',code:'',pl:[],opt:null,rd:new Set(),st:0,sq:0,hist:[],ping:0,
 async lib(){if(self.Peer)return;await new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/peerjs.min.js';s.onload=ok;s.onerror=()=>no(Error('libreria'));document.head.append(s)})},
 me(){return{name:pref.name,k:ki(pref.an),l:look(),gk:ki(pref.gk)}},
 open(id){return new Promise((ok,no)=>{const p=new Peer(id,self.ZT_PEER||{}),t=setTimeout(()=>{p.destroy();no(Error('tempo'))},9000);p.on('open',()=>{clearTimeout(t);ok(p)});p.on('error',e=>{clearTimeout(t);no(e)})})},
 async host(){await this.lib();for(let i=0;;i++){this.code=String(floor(10000+random()*90000));try{this.peer=await this.open('zampeturbo-'+this.code);break}catch(e){if(e.type!=='unavailable-id'||i>4)throw e}}
  this.role='host';this.id='h';this.opt={tour:false,fmt:2,diff:1,rule:'norm'};this.pl=[{id:'h',...this.me(),sq:0}];
  this.peer.on('connection',c=>{if(c.label==='s'){c.on('data',d=>this.onIn(c.peer,d));c.on('open',()=>{const p=this.pl.find(p=>p.id===c.peer);if(p)p.s=c;else c.late=true;this['s_'+c.peer]=c});return}
   c.on('data',m=>this.onHost(c,m));c.on('close',()=>this.gone(c.peer));c.on('error',()=>this.gone(c.peer))});this.peer.on('disconnected',()=>{try{this.peer?.reconnect()}catch{}});let lt=performance.now();this.tm=setInterval(()=>{const n=performance.now(),sl=n-lt>6000;lt=n;for(const p of[...this.pl])if(p.c){if(sl)p.last=n;else if(n-p.last>12000){try{p.c.close()}catch{}this.gone(p.id)}}},2000)},
 async join(code){await this.lib();this.peer=await this.open();const c=this.peer.connect('zampeturbo-'+code,{label:'c',reliable:true,serialization:'json'});await new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('tempo')),12000);c.on('open',()=>{clearTimeout(t);ok()});this.peer.on('error',e=>{clearTimeout(t);no(e)})});
  this.role='cli';this.code=code;this.id=this.peer.id;this.c=c;this.opt=this.opt||{fmt:2,diff:1,rule:'norm'};this.s=this.peer.connect('zampeturbo-'+code,{label:'s',reliable:false,serialization:'raw'});this.s.on('data',d=>this.onSnap(d));c.on('data',m=>this.onCli(m));c.on('close',()=>{if(this.role==='cli'){this.close();UI.kicked('La stanza è stata chiusa')}});c.send({t:'hi',...this.me()});this.tm=setInterval(()=>{if(c.open)c.send({t:'pi',x:performance.now()})},2000)},
 close(){clearInterval(this.tm);const p=this.peer;this.role='off';this.peer=null;this.pl=[];this.tour=null;this.rd.clear();try{p?.destroy()}catch{}},
 all(m){for(const p of this.pl)if(p.c?.open)p.c.send(m)},
 lobby(){const L=this.pl.map(({id,name,k,l,sq})=>({id,name,k,l,sq}));this.all({t:'lob',pl:L,opt:this.opt});UI.lobby()},
 cap(){return this.opt.tour?8:this.opt.fmt*2},
 /* mette ognuno in una squadra con posto libero */
 fix(){const n=this.opt.fmt,mx=this.opt.tour?8:2,c=Array(mx).fill(0);for(const p of this.pl){if(p.sq<0||p.sq>=mx||c[p.sq]>=n)p.sq=c.findIndex(v=>v<n);if(p.sq>=0)c[p.sq]++}},
 move(id){const p=this.pl.find(p=>p.id===id);if(!p)return;const n=this.opt.fmt,mx=this.opt.tour?8:2;for(let i=1;i<=mx;i++){const q=(p.sq+i+mx)%mx;if(this.pl.filter(x=>x!==p&&x.sq===q).length<n){p.sq=q;break}}this.lobby()},
 onHost(c,m){const p=this.pl.find(p=>p.id===c.peer);if(p)p.last=performance.now();if(m.t==='hi'){if(p)return;if(this.pl.length>=8){c.send({t:'full'});return setTimeout(()=>c.close(),300)}const q={id:c.peer,name:String(m.name||'Ospite').slice(0,14),k:clamp(m.k|0,0,KIND.length-1),l:(m.l||[0,0,0,0]).map(v=>v|0),gk:clamp(m.gk|0,0,KIND.length-1),sq:-1,last:performance.now(),c,s:this['s_'+c.peer]};this.pl.push(q);this.fix();this.lobby();UI.toast(q.name+' è entrato');snd('pad')}
  if(!p)return;if(m.t==='me'){p.name=String(m.name||p.name).slice(0,14);p.k=clamp(m.k|0,0,KIND.length-1);p.l=(m.l||[0,0,0,0]).map(v=>v|0);p.gk=clamp(m.gk|0,0,KIND.length-1);this.lobby()}if(m.t==='mv'&&G.st==='menu')this.move(p.id);if(m.t==='rdy')this.rd.add(p.id);if(m.t==='pi')c.send({t:'po',x:m.x})},
 gone(id){const p=this.pl.find(p=>p.id===id);if(!p||this.role!=='host')return;this.pl=this.pl.filter(q=>q!==p);UI.toast(p.name+' è uscito');for(const b of G.b)if(b.who===id)b.who='bot';if(this.tour)for(const t of this.tour.teams)for(const s of t.m)if(s.who===id)s.who='bot';this.fix();this.lobby()},
 onCli(m){if(m.t==='full'){this.close();return UI.kicked('La stanza è piena')}if(m.t==='po'){this.ping=performance.now()-m.x}if(m.t==='lob'){this.pl=m.pl;this.opt=m.opt;UI.lobby()}if(m.t==='br'){this.tour=m.T;UI.bracket(m.T)}if(m.t==='start'){const g=m.cfg;for(const t of g.teams)for(const s of t)if(s.who===this.id)s.who='me';else if(s.who==='me')s.who='h';this.hist=[];startMatch(g)}
  if(G.st==='menu')return;if(m.t==='sup'){const b=G.b[m.i];if(b){superKill();superStart(b,m.ok)}return}if(m.t==='supno'){const u=ball.sup,k=u&&keeper(-u.team);ball.sup=null;ball.shot=0;if(k)msg('PARATA!',k.K.n+' ferma la mossa finale',1700);snd('boom');PP.fin.uniforms.fl.value=.4;burst(ball.p,80,24,[3,3,3],1.3,.7)}if(['kick','end','back','goal'].includes(m.t)&&G.st==='super'){superKill();G.sup=null;G.st='play'}if(m.t==='kick'){G.ko=m.ko||1;G.s=m.s;const o=!G.ot&&m.ot;G.ot=m.ot;G.time=m.time;kickoff();this.st=0;if(o)msg('EXTRA','Un minuto, chi segna vince',1500)}if(m.t==='goal'){G.s=[...m.s];G.s[m.side>0?0:1]--;goal(m.side,m.who<0?null:m.who)}if(m.t==='end'){G.s=m.s;G.sp=m.sp||null;hud();G.b.forEach((b,i)=>b.goals=m.g[i]||0);finish()}if(m.t==='back'){UI.back2()}},
 loaded(){if(this.role==='cli')this.c.send({t:'rdy'})},
 allReady(){return new Promise(ok=>{const t0=performance.now(),f=()=>{if(this.pl.every(p=>p.id==='h'||this.rd.has(p.id))||performance.now()-t0>20000)ok();else setTimeout(f,100)};f()})},
 start(cfg){fillGK(cfg);this.rd.clear();this.all({t:'start',cfg});startMatch(cfg)},
 /* comandi: 30 volte al secondo */
 input(dt){const I=me.i;this.sq++;this.bl=this.bl||I.b;this.hist[this.sq%256]=[this.sq,me.p.x,me.p.y,me.p.z,me.v.x,me.v.y,me.v.z];this.it=(this.it||0)+dt;if(this.it<1/32||G.spec||!this.s?.open)return;this.it=0;this.s.send(new Float32Array([this.sq,I.d.x,I.d.z,I.m,(I.h?2:0),me.jc,I.bk,me.kc||0,me.pc||0]).buffer);this.bl=false;this.pc=(this.pc||0)+1;if(this.pc%60===0)this.c.send({t:'pi',x:performance.now()})},
 onIn(id,d){const b=G.b.find(b=>b.who===id);if(!b||G.st==='menu')return;const a=new Float32Array(d instanceof ArrayBuffer?d:d.buffer?.slice(d.byteOffset,d.byteOffset+d.byteLength));if(a.length<7||a[0]<(b.sq0||0)&&b.sq0-a[0]<600)return;b.sq0=a[0];const I=b.i;I.d.set(a[1],0,a[2]);if(!(I.d.length()>.1))I.d.set(0,0,1);I.d.normalize();I.m=clamp(a[3]);I.b=!!(a[4]&1);I.h=!!(a[4]&2);I.bk=a[6]|0;if(a[5]>b.jl){b.jl=a[5];I.j=true}if(a[7]>(b.kl||0)){b.kl=a[7];I.k=true}if(a[8]>(b.pl||0)){b.pl=a[8];I.p=true}},
 snap(dt){this.nt=(this.nt||0)+dt;if(this.nt<1/30||!['play','goal','count'].includes(G.st))return;this.nt%=1/30;this.sn=(this.sn||0)+1;const n=G.b.length,f=new Float32Array(16+n*NF);f.set([this.sn,G.st==='play'?1:G.st==='goal'?2:0,G.time,n,ball.p.x,ball.p.y,ball.p.z,ball.v.x,ball.v.y,ball.v.z,ball.w.x,ball.w.y,ball.w.z,G.id%1000,ball.own?ball.own.idx:-1,(ball.shot>0?1:0)+2*(ball.to?ball.to.idx+1:0)]);
  G.b.forEach((b,i)=>f.set([b.p.x,b.p.y,b.p.z,b.v.x,b.v.y,b.v.z,b.f.x,b.f.y,b.f.z,b.up.x,b.up.y,b.up.z,b.boost,b.on?1:0,b.mk||0,['salto','su','ruota','vite','avvita'].indexOf(b.fk),b.fx.x,b.fx.y,b.fx.z,b.jumps,b.airT,max(0,b.ns),b.i.d.x,b.i.d.z,b.i.m,(b.i.b?1:0)+(b.i.h?2:0),b.i.bk||0,(b.sq0||0)%65536,b.sq0>65535?1:0,b.stun||0,max(0,b.mv||0)],16+i*NF));for(const p of this.pl)if(p.s?.open)try{p.s.send(f.buffer)}catch{}},
 onSnap(d){if(G.st!=='play'&&G.st!=='goal'&&G.st!=='count')return;const f=new Float32Array(d instanceof ArrayBuffer?d:d.buffer?.slice(d.byteOffset,d.byteOffset+d.byteLength));if(f.length<16||f[0]<=(this.st||0)&&this.st-f[0]<900)return;this.st=f[0];{const o=G.b[f[14]]||null,w=ball.own;if(o!==w){if(w&&!o&&(f[15]&1)&&hypot(f[7],f[9])>24){X3.set(f[7],0,f[9]).normalize();ball.last=w;fxShot(w,hypot(f[7],f[9]),X3)}ball.own=o;if(o)o.req=null;if(o){ball.last=o;ball.shot=0;ball.sup=null}}ball.to=o?null:G.b[(f[15]>>1)-1]||null}const cd=f[1]===0;if(cd!==(G.st==='count'))return;if(f[3]!==G.b.length)return;G.time=f[2];const lat=min(.12,this.ping/2000);
  X1.set(f[4]+f[7]*lat,max(BR,f[5]+f[8]*lat),f[6]+f[9]*lat);const e=X1.distanceTo(ball.p);if(ball.sup)return;ball.p.lerp(X1,e>7?1:ball.own?.12:e>2.5?.45:.25);ball.v.lerp(X2.set(f[7],f[8],f[9]),e>7?1:.55);ball.w.set(f[10],f[11],f[12]);
  G.b.forEach((b,i)=>{const o=16+i*NF,g=k=>f[o+k];b.boost=g(12);if(g(29)>b.stun+.1||!b.me)b.stun=g(29);if(b.me){const sq=g(27)+(g(28)?65536:0),h=this.hist[sq%256];if(h&&h[0]===sq){X1.set(g(0)-h[1],g(1)-h[2],g(2)-h[3]);const l=X1.length();if(l>5)b.p.set(g(0),g(1),g(2)),b.v.set(g(3),g(4),g(5));else if(l>.06){X1.multiplyScalar(.14);b.p.add(X1);for(const q of this.hist)if(q){q[1]+=X1.x;q[2]+=X1.y;q[3]+=X1.z}X2.set(g(3)-h[4],g(4)-h[5],g(5)-h[6]);if(X2.length()>6)b.v.addScaledVector(X2,.2)}}return}
   X1.set(g(0)+g(3)*lat,g(1)+(g(13)?0:g(4)*lat),g(2)+g(5)*lat);const l=X1.distanceTo(b.p);b.p.lerp(X1,l>5?1:.3);b.v.set(g(3),g(4),g(5));b.f.lerp(X2.set(g(6),g(7),g(8)),.5).normalize();b.up.lerp(X2.set(g(9),g(10),g(11)),.5).normalize();b.jumps=g(19);b.airT=g(20);b.ns=g(21);b.i.d.set(g(22),0,g(23));b.i.m=g(24);b.i.h=!!(g(25)&2);b.i.bk=g(26)|0;b.i.j=false;if(g(30)>.1&&!(b.mv>0)){b.mv=g(30);b.mk=g(14);b.ms=true;b.rig.hs=b.mk===1?(b.v.x>=0?1:-1)*b.team:-b.rig.hs}})}
};

/* ---------- mossa finale: un piccolo film girato nel motore ----------
   Scena a parte (VS) con cupola animata per elemento, l'animale, il suo spirito gigante e il pallone. Dura ST secondi uguali per tutti, anche online */
const EL={fuoco:[0,[3.2,.7,.08],[3.4,2.2,.5],'Fuoco'],luce:[0,[2.8,1.9,.5],[3.4,3.2,2.2],'Luce'],fulmine:[1,[2.6,2.1,.2],[1.2,1.9,3.6],'Fulmine'],ghiaccio:[2,[.35,1.5,3],[2,2.9,3.4],'Ghiaccio'],acqua:[2,[.08,.8,2.8],[.5,2.4,3.2],'Acqua'],vento:[2,[.5,2.2,1.7],[2.4,3,2.8],'Vento'],cosmo:[3,[1.5,.4,3.2],[3,1.6,3.4],'Cosmo'],ombra:[3,[.8,.12,2],[2.6,.5,1.7],'Ombra'],terra:[4,[2.5,1,.25],[3,2,.9],'Terra'],natura:[4,[.5,2.2,.3],[2.2,3.2,.7],'Natura']};
const ST=3.85;let VS=null,sc=null;
const vs=(()=>{let o=null;return()=>{if(o)return o;const s=new T.Scene();s.environment=S.environment;s.environmentIntensity=.5;
 const uni={t:{value:0},c1:{value:new T.Vector3()},c2:{value:new T.Vector3()},m:{value:0},k:{value:0}};
 const N=`float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*n2(p);p=p*2.03+7.1;a*=.5;}return r;}`;
 const dome=new T.Mesh(new T.SphereGeometry(60,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:uni,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform float t,m,k;uniform vec3 c1,c2;${N}
 void main(){vec3 v=normalize(d);float a=atan(v.x,v.z)/6.2832+.5,y=v.y;vec2 w=vec2(abs(fract(a*2.)-.5)*9.,y*4.);vec3 c=c1*.018;
 if(m<.5){float f=fb(w*vec2(1.6,1.)+vec2(0.,-t*2.6)),q=fb(w*3.+vec2(f*2.,-t*4.));float e=smoothstep(.0,.9,f*1.25+q*.35-.25-y*.75);c+=c1*e*e*.75+c2*pow(e,5.)*.9;}
 else if(m<1.5){for(int i=0;i<4;i++){float fi=float(i),s=floor(t*9.+fi*3.7),x=w.x-1.-fi*1.1+(fb(vec2(y*5.+s*3.,fi+s))-.5)*2.4;float l=.012/(abs(x)+.006);c+=mix(c1,c2,h2(vec2(fi,s)))*l*step(.45,h2(vec2(s,fi)))*1.4;}c+=c2*.12*fb(w*1.4+t*.4)*(1.-y);}
 else if(m<2.5){float r=length(w-vec2(2.2,.6)),g=atan(w.y-.6,w.x-2.2);float f=fb(vec2(g*2.4+r*1.6-t*2.2,r*1.4-t*1.5));c+=c1*pow(f,2.)*1.35+c2*pow(smoothstep(.55,.85,f),2.)*.9;float p=n2(w*vec2(26.,26.)+vec2(t*2.,-t*5.));c+=c2*pow(p,30.)*2.4;}
 else if(m<3.5){float f=fb(w*1.1+vec2(t*.2,-t*.12)),q=fb(w*2.4+f*3.);c+=mix(c1,c2,q)*pow(f*1.5*q,2.2)*1.7;float p=h2(floor(w*42.));c+=vec3(3.)*step(.988,p)*(.4+.6*sin(t*6.+p*900.));}
 else{float g=atan(v.x,y+.35);float ray=pow(n2(vec2(g*9.,t*.7)),3.);float f=fb(w*2.+vec2(0.,-t*.8));c+=c1*(ray*1.1+f*f*.7)+c2*pow(f,6.)*3.*k;}
 c*=smoothstep(-.35,.25,y+.25)*(.5+.28*k)*(1.05-.35*y);gl_FragColor=vec4(c,1.);}`}));s.add(dome);
 const fl=new T.Mesh(new T.CircleGeometry(26,64).rotateX(-PI/2),new T.ShaderMaterial({transparent:true,uniforms:uni,vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 w;uniform float t,m,k;uniform vec3 c1,c2;${N}
 void main(){vec2 p=w.xz;float r=length(p),f=fb(p*.9),cr=smoothstep(.055,.0,abs(fb(p*.42+3.)-.5))*exp(-r*.13);float rg=exp(-abs(r-mod(t*9.,24.))*1.6)*exp(-r*.1),r2=exp(-abs(r-3.4-.12*sin(t*9.))*7.);vec3 c=vec3(.018)*(.5+f)+c1*cr*(.5+k)*.9+c2*(rg*.6+r2*.8*k)+c1*exp(-r*.42)*.16;gl_FragColor=vec4(c,1.-smoothstep(14.,26.,r));}`}));s.add(fl);
 const key=new T.DirectionalLight(0xfff0e0,2.6);key.position.set(4,7,6);const rim=new T.DirectionalLight(0xffffff,6);rim.position.set(-5,4,-7);const rm2=new T.PointLight(0xffffff,120,30);s.add(key,rim,rm2,new T.HemisphereLight(0x8890b0,0x201018,.5));
 const st=new T.Group();s.add(st);const B=new T.Mesh(ball.m.geometry,ball.m.material);s.add(B);
 const glow=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:uni,vertexShader:'varying vec2 u;void main(){u=uv-.5;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*p;}',fragmentShader:`varying vec2 u;uniform vec3 c1,c2;uniform float t;${N}void main(){float r=length(u)*2.,a=atan(u.y,u.x);float s=pow(n2(vec2(a*5.,t*5.)),2.);float g=exp(-r*4.2)*1.5+max(0.,1.-r)*s*.55;gl_FragColor=vec4((c1*g+c2*exp(-r*7.))*step(r,1.),1.);}`}));s.add(glow);
 return o={s,uni,dome,key,rim,rm2,st,B,glow}}})();
const ghostM=c=>{const m=new T.MeshStandardMaterial({color:0,roughness:1,envMapIntensity:0,transparent:true,blending:T.AdditiveBlending,opacity:1});m.gk={value:0};m.onBeforeCompile=s=>{s.uniforms.gc={value:new T.Vector3(...c)};s.uniforms.gk=m.gk;s.uniforms.gt=U.t;s.fragmentShader='uniform vec3 gc;uniform float gk,gt;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),1.8);totalEmissiveRadiance+=gc*(fr*1.5+.07)*(.8+.2*sin(vViewPosition.y*5.+gt*14.))*gk;').replace('#include <opaque_fragment>','gl_FragColor=vec4(outgoingLight,1.);')};return m};
function superGo(a){if(G.sup||G.st!=='play'||a.boost<100)return;const kp=keeper(-a.team),g=kp?K01(kp.K.st[5]):0,ok=random()>(kp?[.08,.16,.24][G.cfg.diff]+.2*g:0);if(net.role==='host')net.all({t:'sup',i:a.idx,ok});superStart(a,ok)}
function superStart(a,ok){a.boost=0;a.ph=0;a.sup=(a.sup||0)+1;G.sup={a,ok};G.st='super';G.t=0;$('ctl').hidden=true;$('hud').classList.add('cine');
 const v=vs(),K=a.K,L=K.hi||K.lo,e=EL[K.el],o={id:K.id,hop:K.hop,type:K.ty,vert:K.vert};sc={a,e,imp:0,hr:new Rig(L,{...o,dn:K.hi?125:80,skin:a.sk[0]}),gr:new Rig(K.lo,{...o,dn:20}),fin:false};sc.hr.dress(a.sk[1],a.sk[2],a.team>0?0xe8432a:0x12a99c);sc.gm=ghostM(e[2]);sc.gr.g.traverse(q=>{if(q.isMesh||q.isSkinnedMesh)q.material=sc.gm});if(sc.gr.fur)sc.gr.fur.visible=false;for(const l of sc.gr.lids||[])l.visible=false;
 v.st.add(sc.hr.g);v.s.add(sc.gr.g);v.uni.m.value=e[0];v.uni.c1.value.set(...e[1]);v.uni.c2.value.set(...e[2]);v.rim.color.setRGB(...e[2].map(x=>x/3.4));v.rm2.color.setRGB(...e[1].map(x=>x/3.2));v.s.environment=S.environment;v.B.scale.setScalar(BR/2.1*.8);
 VS=v.s;VS.add(pt.o);pt.l.fill(0);PP.fin.uniforms.lc.value.set(...e[2]).multiplyScalar(.33);$('sup').innerHTML=`<small>${esc(a.name)}${a.name!==K.n?', '+K.n:''}</small><b>${K.su}</b>`;$('sup').style.setProperty('--c',`rgb(${e[2].map(x=>Math.round(min(1,x/3)*255))})`);$('sup').hidden=false;$('sup').className='';snd('rise')}
const SQ1=new T.Quaternion();
/* tre inquadrature: primo piano, spirito che si alza, colpo. Poi si torna in campo col pallone gia lanciato */
function superTick(dt){const v=vs(),f=PP.fin.uniforms,e=sc.e;let d=dt;if(sc.imp>0){sc.imp-=dt;d=dt*.06}G.t+=d;const t=G.t,u=v.uni;u.t.value+=d;const h=sc.hr,g=sc.gr,ss=(a,b)=>sstep(a,b,t),R3=()=>random()-.5;
 let mv=-1,y=0,z=0,cele=0;h.hs=g.hs=1;
 if(t>=1.15&&t<2.35)cele=1;if(t>=2.35){const q=clamp((t-2.35)/.62);mv=.02+q*.44;if(t>2.97)mv=min(.98,.46+(t-2.97)*.5);y=sin(clamp((t-2.35)/1.1)*PI*.62)*2.6;z=(t-2.35)*1.6}
 const base={speed:t<1.1?0:3,on:t<2.35,vy:t<2.35?0:3,turn:0,look:{y:0,p:.05},cele:!!cele,mv,leap:0};h.pose(d,base);v.st.position.set(0,HOV+y,z);v.st.rotation.y=0;
 const gs=1+2*ss(1.15,1.9);g.pose(d,base);g.g.scale.setScalar(gs);g.g.position.set(0,HOV*gs*.9+y*.6-.6,-5.4+z*.6);sc.gm.gk.value=ss(1.1,1.7)*(1.1+.5*sin(t*21)*.3)*(1-ss(3.3,3.6));
 /* pallone: si alza e si carica, poi parte verso di noi */
 const len=h.j?1.9:1.9;let bp=X3.set(0,lerp(BR+.1,4.2,ss(1.2,2.2)),2.9);if(t>2.35)bp.set(0,lerp(4.2,HOV+y+.5,ss(2.35,2.9)),lerp(2.9,z+len+.75,ss(2.35,2.9)));if(t>=2.97)bp.set(0,HOV+3.0,z+len+.75+(t-2.97)**1.5*46);
 v.B.visible=v.glow.visible=t>=1.1;v.B.position.copy(bp);SQ1.setFromAxisAngle(X1.set(1,.3,0).normalize(),d*(4+18*ss(1.2,2.9)));v.B.quaternion.premultiply(SQ1);v.glow.position.copy(bp);v.glow.scale.setScalar(.01+5.4*ss(1.3,2.7)+(t>2.97?4:0));v.rm2.position.copy(bp).add(X1.set(0,.6,.6));v.rm2.intensity=20+110*ss(1.2,2.6);v.key.intensity=2.6+1.8*ss(1.1,1.6);u.k.value=ss(.2,2);
 for(let i=0;i<(t>1.1?5:2);i++){const an=random()*6.28,r=1.6+random()*4;puff(cos(an)*r,.1,sin(an)*r-1,R3()*2,5+random()*9,R3()*2,random()<.5?e[1]:e[2],.35+random()*.5,.8)}
 if(t>1.3&&t<2.9)for(let i=0;i<3;i++){const an=random()*6.28,r=3+random()*2;puff(bp.x+cos(an)*r,bp.y+sin(an)*r,bp.z+R3(),-cos(an)*r*2.4,-sin(an)*r*2.4,0,e[2],.45,.42)}
 /* cinepresa */
 let ln=.12,sp=0;const port=H>W;if(t<1.1){const k=t/1.1;C.fov=port?46:30;const hd=L0(h);C.position.set(1.7-.5*k,hd.y+.15-.25*k,hd.z+4.6-1.5*k);C.lookAt(hd.x-.1,hd.y+.05,hd.z-.2);ln=.1+.2*k}
 else if(t<2.35){const k=(t-1.1)/1.25,a=lerp(-.95,.35,k*k*(3-2*k)),r=(port?17:12.5)-1.2*k;C.fov=port?66:56;C.position.set(sin(a)*r,1+.5*k,cos(a)*r);C.lookAt(0,3.2+1.3*k,-1.4);ln=.25}
 else if(t<2.97){const k=(t-2.35)/.62;C.fov=port?74:58;C.position.set(5.4-1.4*k,.7,z+8.4-1.4*k);C.lookAt(-.3,HOV+y+1.5,z);ln=.45+.4*k;sp=.5*k}
 else{const k=t-2.97;C.fov=port?80:66;C.position.set(1.1,HOV+2.6,z+len+10.5+k*5);C.lookAt(0,HOV+3.6,z);ln=.9;sp=.9}
 if(t>1.1&&!sc.c1){sc.c1=1;f.fl.value=.6;snd('boom');G.shake=1.2;$('sup').className='on'}if(t>2.35&&!sc.c2){sc.c2=1;f.fl.value=.35;snd('whoosh');$('sup').className='off'}
 if(t>2.95&&!sc.c3){sc.c3=1;sc.imp=.3;f.fl.value=.5;G.shake=2;snd('boom');snd('kick');burst(bp,70,26,e[2],1.2,.6);burst(bp,50,16,e[1],1.6,.7)}
 f.iv.value=sc.imp>.1?(sc.imp>.2?1:-1):0;const s=G.shake;G.shake=max(0,s-dt*2.4);const q=s*s*.12;C.position.x+=R3()*q;C.position.y+=R3()*q;C.updateProjectionMatrix();f.ln.value=lerp(f.ln.value,ln,.3);f.sp.value=sp;f.lb.value=lerp(f.lb.value,port?.07:.1,.2);
 if(t>ST-.45)f.fl.value=max(f.fl.value,(t-ST+.45)*2.6);if(t>=ST)superEnd()}
const L0v=V();function L0(h){h.g.updateMatrixWorld(true);h.b.hd.getWorldPosition(L0v);return L0v}
/* cometa: alone attorno al pallone e spirito che lo accompagna in porta */
let sg=null;const comet=(()=>{let m=null;return()=>{if(m)return m;const u={c1:{value:new T.Vector3()},c2:{value:new T.Vector3()},k:{value:0},t:U.t};m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:u,vertexShader:'varying vec2 u;void main(){u=uv-.5;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.z+=1.3;p.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;uniform vec3 c1,c2;uniform float t,k;float h(float x){return fract(sin(x*91.7)*43758.5);}float n(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.),f*f*(3.-2.*f));}void main(){float r=length(u)*2.,a=atan(u.y,u.x)/6.2832+.5;float s=mix(n(a*22.+t*7.),n((a-1.)*22.+t*7.),smoothstep(.92,1.,a));float g=exp(-r*3.4)*.9+max(0.,.95-r)*s*s*.9;float ring=exp(-abs(r-.42-.05*sin(t*30.))*14.);gl_FragColor=vec4((c1*g*.62+c2*(ring*.16+exp(-r*7.)*.12))*k*step(r,1.),1.);}'}));m.frustumCulled=false;m.renderOrder=6;m.visible=false;world.add(m);return m}})();
function cometTick(dt){const m=comet(),u=ball.sup,on=u||ball.shot>0&&ball.fx&&ball.v.length()>20,q=m.material.uniforms;m.visible=!!on;if(on){const c=u?EL[u.a.K.el][1]:ball.fx?ball.fx.K.glow:[3,2,1];q.c1.value.set(...c);if(u)q.c2.value.set(...EL[u.a.K.el][2]);else q.c2.value.set(2,2,2);q.k.value=u?1.25:.6;m.position.copy(ball.p);m.scale.setScalar(BR*(u?7.5:4.4))}
 if(sg){sg.t+=dt;const g=sg.r.g;if(!u)sg.k-=dt*2.2;else{g.position.copy(ball.p).addScaledVector(X5.set(0,0,u.team),-1.2);g.position.y=ball.p.y+.9;g.rotation.y=u.team>0?0:PI}sg.r.pose(dt,{speed:20,on:true,vy:0,look:{y:0,p:0},mv:-1});sg.m.gk.value=max(0,sg.k)*.42;if(sg.k<=0||G.st==='menu')ghostOff()}}
function ghostOff(){if(!sg)return;sg.r.g.parent?.remove(sg.r.g);sg.r.skel.dispose();sg.r.mats.forEach(m=>m.dispose());sg.m.dispose();sg=null}
function superKill(){if(!sc)return;const f=PP.fin.uniforms;sc.hr.g.parent?.remove(sc.hr.g);sc.gr.g.parent?.remove(sc.gr.g);sc.hr.dispose();ghostOff();sg={r:sc.gr,m:sc.gm,k:0,t:0};sc=null;VS=null;S.add(pt.o);pt.l.fill(0);f.ln.value=f.iv.value=f.lb.value=0;$('sup').hidden=true;$('hud').classList.remove('cine')}
/* di nuovo in campo: il pallone parte come una cometa. La direzione e uguale per tutti */
function superEnd(){const{a,ok}=G.sup;superKill();if(sg){sg.k=1;sg.r.g.scale.setScalar(2.1);world.add(sg.r.g)}G.sup=null;G.st='play';G.t=0;camSnap=true;PP.fin.uniforms.fl.value=.7;$('ctl').hidden=G.spec;free0();ball.last=a;ball.ps=null;ball.fx=a;a.nc=.6;a.stun=0;a.v.set(0,0,0);const x=(a.idx%2?1:-1)*(ok?GW*.45:1.2);ball.sup={team:a.team,ok,x,a,d:0};
 ball.p.copy(a.p).setY(2.2);ball.p.z+=a.team*2.5;a.f.set(0,0,a.team);a.mv=MD*.5;a.ms=true;a.mk=0;if(auth()){G.sh[a.team>0?0:1]++;a.tir++}ring(ball.p,X1.set(0,0,a.team),a.K.glow,12);snd('whoosh')}
function supFly(h){const u=ball.sup,gz=u.team*(HL+3);X1.set(u.x,min(3.2,GH*.55),gz).sub(ball.p);X1.normalize();u.d+=h;const sp=26+min(1,u.d*1.6)*26;ball.v.copy(X1).multiplyScalar(sp);ball.p.addScaledVector(ball.v,h);ball.w.set(0,0,40);
 for(const b of G.b){if(b===u.a||b.p.distanceToSquared(ball.p)>(b.gk?14:12))continue;if(b.gk&&b.team!==u.team){if(!auth()&&!u.ok)continue;if(u.ok){if(!(b.stun>0)){b.stun=1.4;b.v.set((random()-.5)*8,7,u.team*22);b.on=false;b.ns=.3;b.mv=MD;b.mk=1;b.ms=true;snd('kick');G.shake=1.3}}else{b.par+=2;ball.sup=null;ball.shot=0;ball.v.set((b.p.x>=0?1:-1)*14,13,-u.team*16);b.nc=.8;b.v.z=u.team*9;msg('PARATA!',b.K.n+' ferma la mossa finale',1700);snd('boom');G.shake=1.8;PP.fin.uniforms.fl.value=.4;burst(ball.p,80,24,[3,3,3],1.3,.7);ring(ball.p,X1.set(0,0,1),[3,3,3],13);U.hype.value=1;if(net.role==='host')net.all({t:'supno'});return}}
  else if(!b.gk&&!(b.stun>0)){b.stun=1;X2.copy(b.p).sub(ball.p).setY(0).normalize();b.v.addScaledVector(X2,16);b.v.y=9;b.on=false;b.ns=.3;snd('kick',.6);burst(b.p,20,12,[3,2,1],.8,.4)}}
 if(u.d>4)ball.sup=null}
/* ---------- minimappa: stesso verso della telecamera, porta avversaria in alto ---------- */
const incoming=()=>ball.to===me&&!ball.own&&ball.last!==me;let mpT=0,mpI=false;
function minimap(dt){const e=$('map'),on=!G.spec&&['play','count','goal'].includes(G.st);if(e.hidden===on)e.hidden=!on;if(!on){mpI=false;return}
 const inc=incoming();if(inc&&!mpI&&G.st==='play'){msg('','Arriva a te!',800);snd('pad')}mpI=inc;$('msg').classList.toggle('in',inc);$('arr').classList.toggle('in',inc);$('bk').classList.toggle('inc',inc);
 mpT-=dt;if(mpT>0)return;mpT=1/30;const h=H>W?106:min(132,H*.36),w=h*HW/HL,s=2.5;if(e.width!==Math.round(w*s)||e.height!==Math.round(h*s)){e.width=Math.round(w*s);e.height=Math.round(h*s);e.style.width=w+'px';e.style.height=h+'px'}
 const c=e.getContext('2d'),F=me.team,k=h*s/(2*HL),X=x=>(w*s)/2-x*F*k,Y=z=>(h*s)/2-z*F*k,dot=(x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,6.3);c.fillStyle=f;c.fill()},A='#ff5236',B='#17c9bb',t=U.t.value;
 c.clearRect(0,0,e.width,e.height);c.fillStyle='#142a12d0';c.fillRect(0,0,e.width,e.height);c.strokeStyle='#ffffff55';c.lineWidth=2;c.strokeRect(1,1,e.width-2,e.height-2);c.beginPath();c.moveTo(0,Y(0));c.lineTo(e.width,Y(0));c.moveTo(X(0)+HL*.17*k,Y(0));c.arc(X(0),Y(0),HL*.17*k,0,6.3);c.stroke();
 const gw=GW*k;c.fillStyle=F>0?B:A;c.fillRect(X(0)-gw,0,gw*2,6);c.fillStyle=F>0?A:B;c.fillRect(X(0)-gw,e.height-6,gw*2,6);
 const bx=clamp(X(ball.p.x),6,e.width-6),by=clamp(Y(ball.p.z),6,e.height-6),mx=X(me.p.x),my=Y(me.p.z),o=ball.own;
 /* linea del passaggio: piena se arriva, tratteggiata se l'hai chiamata */
 const to=ball.to&&!o&&ball.last!==ball.to?ball.to:null,call=o&&o!==me&&o.req===me;if(to||call){const q=to||me;c.strokeStyle=q===me?'#ffc247':'#ffffffb0';c.lineWidth=q===me?5:3;c.setLineDash(call?[8,8]:[]);c.lineDashOffset=-t*50;c.beginPath();c.moveTo(bx,by);c.lineTo(X(q.p.x),Y(q.p.z));c.stroke();c.setLineDash([])}
 for(const b of G.b){if(b===me)continue;const x=X(b.p.x),y=Y(b.p.z),f=b.team>0?A:B,m=b.team===F;if(b===o){c.beginPath();c.arc(x,y,18,0,6.3);c.strokeStyle='#ffc247';c.lineWidth=4;c.stroke()}if(b.gk){c.fillStyle=f;c.fillRect(x-9,y-9,18,18)}else dot(x,y,m?12:11,f);if(m&&!b.gk){c.beginPath();c.arc(x,y,12,0,6.3);c.strokeStyle='#fff';c.lineWidth=2.5;c.stroke()}}
 /* tu: freccia bianca nella direzione in cui guardi */
 if(inc||o===me){c.beginPath();c.arc(mx,my,21+(inc?4*sin(t*16):0),0,6.3);c.strokeStyle='#ffc247';c.lineWidth=4;c.stroke()}c.save();c.translate(mx,my);c.rotate(Math.atan2(-me.f.x*F,me.f.z*F));c.beginPath();c.moveTo(0,-19);c.lineTo(14,14);c.lineTo(0,7);c.lineTo(-14,14);c.closePath();c.fillStyle='#fff';c.strokeStyle='#1b1114';c.lineWidth=3;c.stroke();c.fill();c.restore();
 dot(bx,by,10,'#1b1114');dot(bx,by,7.5,'#ffe9a8')}
/* ---------- tutela: se la grafica cede il gioco si riprende da solo ---------- */
const BUILD='12270616';let lostN=0;
function note(e){const t=String(e?.message||e).slice(0,140),w=String(e?.stack||'').match(/(\w+)\.js[^:]*:(\d+):(\d+)/);pref.err=`${BUILD} ${t}${w?' ('+w[1]+' '+w[2]+':'+w[3]+')':''}`;save();return t}
/* scheda grafica persa: si riparte piu leggeri, dalla stessa partita se si gioca offline */
$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();if(lostN++)return;manual=true;note('scheda grafica esaurita con grafica '+pref.qual+' '+rw+'x'+rh);pref.safe=min(2,(pref.safe||0)+1);if(pref.qual==='4k')pref.qual='auto';save();try{if(G.st!=='menu'&&!online()&&G.cfg&&G.cfg.ctx!=='allena')sessionStorage.setItem('zt-re',JSON.stringify(G.cfg.ctx==='torneo'?{torneo:1}:{...G.cfg,teams:G.cfg.teams.map(t=>t.map(s=>({...s})))}))}catch{}UI.wait('Il telefono era al limite, riparto con la grafica più leggera');setTimeout(()=>location.reload(),1300)},false);
let errN=0;function guard(f){try{f();errN=0}catch(e){console.error(e);if(++errN===3){note(e);UI.toast('Errore: '+pref.err)}if(errN===90&&G.st!=='menu'){UI.quit('home');UI.toast('Partita interrotta da un errore')}}}
/* pagina vecchia con gioco nuovo (succede nei minuti dopo un aggiornamento): si aspetta quella giusta e si ricarica */
async function checkBuild(){const h=()=>document.querySelector('meta[name=build]')?.content;if(h()===BUILD)return true;$('load').hidden=false;$('lt').textContent='Aggiorno il gioco, un attimo';try{for(const k of await caches.keys())await caches.delete(k)}catch{}
 for(let i=0;i<24;i++){try{const t=await(await fetch(location.pathname+'?u='+BUILD+i,{cache:'reload'})).text(),b=t.match(/name="build" content="(\d+)"/)?.[1];if(b===BUILD||b&&+b>+BUILD){let n=0;try{n=+sessionStorage.getItem('zt-n')||0;sessionStorage.setItem('zt-n',n+1)}catch{}if(n<3){location.replace(location.pathname+'?u='+BUILD+i+location.hash);return false}}}catch{break}await new Promise(r=>setTimeout(r,5000))}
 /* ultima risorsa: aggiunge i pezzi che mancano e si gioca lo stesso */for(const[id,t]of[['map','canvas'],['sup','div'],['bkl','span'],['btl','span']])if(!$(id)){const e=document.createElement(t);e.id=id;e.hidden=true;$('hud').append(e)}return true}
function resume(){try{const c=JSON.parse(sessionStorage.getItem('zt-re')||'null');sessionStorage.removeItem('zt-re');if(!c)return;if(c.torneo){flow='tour';if(pref.tour)UI.go('bracket');return}lastCfg=c;startMatch(c)}catch{}}
/* prepara i materiali prima del fischio, cosi il primo fotogramma non pesa tutto insieme */
async function warm(){warming=true;try{world.visible=true;await Promise.race([R.compileAsync(S,C),new Promise(r=>setTimeout(r,6000))])}catch{}warming=false}

/* ---------- palco del menu ---------- */
const disc=new T.Mesh(new T.CircleGeometry(11,64).rotateX(-PI/2));disc.receiveShadow=true;disc.renderOrder=-1;disc.visible=false;S.add(disc);
const stage=new T.Group();stage.visible=false;S.add(stage);let hero=null,th=.95,thv=0,run=0,pickN=0,sel=pref.an,offT=-1.5,off=-1.5,lyT=.7,ly=.7,dT=8.4,dD=8.4,lyP=-1.2;const cube=S.background;
const AZ=1.3;function menuCam(dt=0){const p=H>W,k=dt?1-exp(-dt*7):1;dD=lerp(dD,p?12.5:dT,k);const D=dD;off=lerp(off,p?0:offT,k);dmZ=lerp(dmZ,hero&&hero.dm>=0&&hero.dm<.8?1:0,dt?1-exp(-dt*9):1);ly=lerp(ly,(p?lyP:lyT)+dmZ*.55,k);C.fov=(p?34:30)*(1+.3*dmZ);const dx=sin(AZ),dz=cos(AZ);C.position.set(dx*D+dz*off,p?.95:.8,dz*D-dx*off);X1.set(dz*off,ly,-dx*off);C.lookAt(X1);C.updateProjectionMatrix();camSnap=true}
function bgCheck(){if(!bgDirty||!H)return;bgDirty=false;if(bgNew){bgNew=false;disc.material=discMat;menuGrass()}const o0=off,l0=ly,d0=dD;menuCam();C.updateMatrixWorld();const L=[stage,disc,grass],v=L.map(o=>o.visible);L.forEach(o=>o.visible=false);world.visible=true;S.background=cube;C.position.y+=1.6;C.updateMatrixWorld();S.background=PP.bake();C.position.y-=1.6;world.visible=false;L.forEach((o,i)=>o.visible=v[i]);off=o0;ly=l0;dD=d0}
function menuGrass(){const u=grass.material.uniforms;u.sz.value=17;u.gh.value=.62;u.ctr.value.set(sin(AZ)*1.5,cos(AZ)*1.5)}
function enterMenu(){G.st='menu';ball.m.visible=false;world.visible=false;stage.visible=disc.visible=true;bgDirty=true;Object.assign(sun.shadow.camera,{left:-4.5,right:4.5,top:4.5,bottom:-4.5});sun.shadow.camera.updateProjectionMatrix();menuGrass();disc.material=discMat;U.ball.value.set(0,-50,0);PP.fin.uniforms.sp.value=0}
function leaveMenu(){world.visible=true;stage.visible=disc.visible=false;S.background=cube;Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38});sun.shadow.camera.updateProjectionMatrix();const u=grass.material.uniforms;u.sz.value=34;u.gh.value=1}
let tryL=null;const look=(id=pref.an)=>pref.look[id]||[0,0,0,0];
function setHero(K,l){const o=hero,k=tryL||look(K.id);hero=new Rig(K[l],{id:K.id,dn:l==='hi'?125:78,hop:K.hop,type:K.ty,vert:K.vert,skin:k[0]});hero.dress(k[1],k[2],0xe8432a);dmT=l==='hi'?1:3;if(o){hero.k=o.k;hero.ph=o.ph;hero.t=o.t;stage.remove(o.g);o.dispose()}stage.add(hero.g)}
let dmT=2,dmZ=0;function menuTick(dt){if(hero&&(scr==='home'||scr==='select')&&(dmT-=dt)<0){dmT=5;hero.demo()}run=max(0,run-dt*1.1);if(!drag){thv*=exp(-dt*3);th+=thv*dt;th+=((.95+sin(U.t.value*.25)*.12)-th)*dt*(abs(thv)<.3?.9:0)}
 stage.rotation.y=th+AZ;stage.position.y=HOV;const y=Math.atan2(sin(-th),cos(-th));hero?.pose(dt,{speed:run>0?22*min(1,run*1.6):0,on:true,vy:0,look:{y:abs(y)<1.9?clamp(y,-.85,.85):0,p:.05}});
 if(tryT&&run<=0&&random()<dt*40){const s=sin(stage.rotation.y),c=cos(stage.rotation.y),q={tr:tryL[3],K:KIND[ki(sel)]};puff(-s*1.5,1.1,-c*1.5,-s*7+(random()-.5)*2,(random()-.3)*2,-c*7+(random()-.5)*2,trail(q),1.3,.5)}
 const a=U.act.value,s=sin(stage.rotation.y),c=cos(stage.rotation.y);a[0].set(s*.6,HOV,c*.6,0);a[1].set(-s*.7,HOV,-c*.7,0);for(let i=2;i<9;i++)a[i].set(0,-99,0,0)}
let drag=null,tryT=false;const cv=$('c');cv.addEventListener('pointerdown',e=>{if(G.st!=='menu')return;drag={x:loc(e).x,t:performance.now()};try{cv.setPointerCapture(e.pointerId)}catch{}});cv.addEventListener('pointermove',e=>{if(!drag)return;const x=loc(e).x,d=(x-drag.x)*.011;th+=d;thv=d/max(.008,(performance.now()-drag.t)/1000)*.5;drag={x,t:performance.now()}});for(const k of['pointerup','pointercancel'])cv.addEventListener(k,()=>drag=null);
async function showHero(){const me=++pickN,K=KIND[ki(sel)];try{if(!K.hi){await need(ki(sel),'lo');if(me!==pickN)return;setHero(K,'lo');run=1.5;ready();await need(ki(sel),'hi');if(me!==pickN)return}setHero(K,'hi');if(run<=0)run=1.5;ready();for(const q of KIND)if(q!==K&&q.hi){drop(q.id,'hi');q.hi=null}}catch(e){if(me===pickN)UI.toast('Non riesco a caricare '+K.n+', controlla la rete')}}
let booted=false;function ready(){if(booted)return;booted=true;$('load').hidden=true;tick(.016);PP.render()}

/* ---------- interfaccia ---------- */
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),coin='<i class="co"></i>';
const free=i=>KIND[i].pr===0||pref.own.includes(KIND[i].id);
const rl=()=>random()<.4?[0,0,0,0]:[floor(random()*COLORS.length),random()<.5?floor(random()*HATS.length):0,random()<.35?floor(random()*WEARS.length):0,floor(random()*TRAILS.length)];
const bots=(n,no=[])=>{const o=KIND.map((_,i)=>i).filter(i=>!no.includes(i)).sort(()=>random()-.5);return Array.from({length:n},(_,i)=>({k:o[i%o.length],l:rl(),n:KIND[o[i%o.length]].n,who:'bot'}))};
const mine=()=>({k:ki(pref.an),l:look(),n:pref.name,who:'me',gk:ki(pref.gk)});
const seg=(id,list,val,g)=>`<div class="seg${g?' g3':''}" data-s="${id}">${list.map(([v,l])=>`<button data-v="${v}" aria-pressed="${String(v)===String(val)}">${l}</button>`).join('')}</div>`;
const DIFF=[[0,'Facile'],[1,'Medio'],[2,'Bestiale']],FM=[[1,'1 vs 1'],[2,'2 vs 2'],[3,'3 vs 3']],FD=['','Campo piccolo','Campo medio','Campo grande'];
let scr='home',flow='home',prev='home',tab=0,shop=null;
const TITLE={setup:'Partita veloce',select:'Animali',style:'Stile',online:'Online',lobby:'Stanza',bracket:'Torneo'};
const UI={
 go(n){scr=n;for(const s of document.querySelectorAll('.scr'))s.hidden=s.id!=='s-'+n;$('menu').hidden=false;$('back').hidden=n==='home';$('ti').className=n==='home'?'logo':'';$('ti').innerHTML=n==='home'?'Zampe <em>Turbo</em>':n==='setup'&&flow==='tour'?'Nuovo torneo':TITLE[n]||'';offT={home:-1.45,select:-1.5,style:-1.9,setup:-2.4}[n]??-6;lyT=n==='select'?.5:.7;dT=n==='select'?10.6:8.4;lyP=n==='home'?-1.2:-.75;$('fc').hidden=true;$('fl').innerHTML='';tryL=null;tryT=false;if(sel!==pref.an&&n!=='select'){sel=pref.an;showHero()}this[n]?.();this.top();$('menu').dataset.s=n},
 foot(l,id,h,cls,dis){$('fl').innerHTML=l;const c=$('fc');c.hidden=!id;if(id){c.dataset.id=id;c.innerHTML=h;c.className='cta '+(cls||'');c.disabled=!!dis}},
 top(){$('coins').textContent=pref.coins;$('cups').textContent=pref.cups;$('cupw').hidden=!pref.cups},
 hide(){for(const i of['menu','end','pause','opts'])$(i).hidden=true},
 wait(t){$('wt').textContent=t;$('wait').hidden=!t},
 toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(this.tt);this.tt=setTimeout(()=>e.classList.remove('on'),2600)},
 fit(){if(scr==='select')reveal()},
 home(){flow='home';this.foot(`<button id="hAn"><svg class="ic" viewBox="0 0 24 24"><path d="M8 13c-3 2-3 7 1 6 2-.6 4-.6 6 0 4 1 4-4 1-6-2.500-3.500-5.500-3.500-8 0z"/><path d="M5 9v.1M9.500 5v.1M14.500 5v.1M19 9v.1" stroke-width="4" stroke-linecap="round"/></svg><span>Animali</span></button><button id="hSt"><svg class="ic" viewBox="0 0 24 24"><path d="M3 17c5 3 13 3 18 0M7 17l1-10h8l1 10M7.500 13h9"/></svg><span>Stile</span></button><button id="gear"><svg class="ic" viewBox="0 0 24 24"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/></svg><span>Impostazioni</span></button>${standalone?'':`<button id="insB"><svg class="ic" viewBox="0 0 24 24"><path d="M12 4v11M7 11l5 5 5-5M4 20h16"/></svg><span>Installa</span></button>`}`);const K=KIND[ki(pref.an)],t=pref.tour;$('hl').innerHTML=`<b>${K.n}</b><small>${K.ro}</small>`;$('nTour').querySelector('small').textContent=t&&t.champ===undefined?'Riprendi da: '+RN[t.ri]:'Otto squadre, una coppa'},
 setup(){const t=flow==='tour';$('s-setup').innerHTML=`<div class="pan"><div class="fmt" data-s="fmt">${FM.map(([v,l])=>`<button data-v="${v}" aria-pressed="${v===pref.fmt}"><span class="pf"><i class="pitch p${v}">${'<u></u>'.repeat(v*2)}</i></span><b>${l}</b><small>${FD[v]}</small></button>`).join('')}</div>
  <div class="lr"><span class="lb">Bot</span>${seg('diff',DIFF,pref.diff)}</div>${t?`<p class="hint">Quarti, semifinale e finale. Chi vince porta a casa ${PRIZE[pref.diff]} bacche e una coppa. In finale i bot danno di più.</p>`:`<div class="lr"><span class="lb">Regole</span>${seg('rule',Object.entries(RULES).map(([k,v])=>[k,v[0]]),pref.rule,1)}</div>`}</div>`;this.foot(t?'':`<p>${RULES[pref.rule][1]}</p>`,'toSel','Scegli animale')},
 select(){sel=sel||pref.an;$('strip').innerHTML=KIND.map((K,i)=>`<button class="fig" data-i="${i}" aria-label="${K.n}"><img src="c/${K.id}.webp" alt="" draggable="false"><b>${free(i)?K.n.replace(' delle nevi',''):coin+K.pr}</b></button>`).join('');this.card()},
 card(){const i=ki(sel),K=KIND[i],[hx,y1,y0,z0,z1]=K.hb,f=v=>v.toFixed(1).replace('.',',');for(const b of document.querySelectorAll('.fig'))b.setAttribute('aria-pressed',+b.dataset.i===i),b.classList.toggle('lk',!free(+b.dataset.i));$('nm').textContent=K.n;$('ro').textContent=K.ro;$('tn').textContent=K.tn;$('td').textContent=K.td;$('hbx').textContent='Finale: '+K.su;$('bars').innerHTML=['Velocità','Tiro','Controllo','Contrasto','Salto','Parata'].map((l,q)=>`<div><span>${l}</span><i><u style="width:${K.st[q]}%"></u></i><b>${K.st[q]}</b></div>`).join('');
  const fr=free(i),mn=K.pr-pref.coins;this.foot(fr?`<button id="pickSt"><svg class="ic" viewBox="0 0 24 24"><path d="M3 17c5 3 13 3 18 0M7 17l1-10h8l1 10M7.500 13h9"/></svg><span>Stile</span></button><button id="pickGk"><svg class="ic" viewBox="0 0 24 24"><path d="M4 20V6h16v14M4 11h16M9 6v14M15 6v14"/></svg><span>${K.id===pref.gk?'È il tuo portiere':'Mettilo in porta'}</span></button>`:`<p>${mn>0?'Ti mancano '+mn+' bacche':'Puoi sbloccarlo'}</p>`,'pickGo',fr?{quick:'Scendi in campo',allena:'Inizia',tour:'Inizia torneo',online:'Conferma'}[flow]||'Usa questo':`Sblocca ${coin}${K.pr}`,fr?'':'buy',!fr&&mn>0);reveal()},
 style(){sel=pref.an;const L=[COLORS,HATS,WEARS,TRAILS][tab],ow=[pref.oc,pref.oh,pref.ow,pref.os][tab],cur=tryL||(tryL=[...look()]);tryT=tab===3;$('s-style').innerHTML=`<div class="pan"><div class="tabs">${['Colore','Testa','Corpo','Scia'].map((t,i)=>`<button data-t="${i}" aria-pressed="${i===tab}">${t}</button>`).join('')}</div><div class="grid">${L.map((o,i)=>`<button data-o="${i}" aria-pressed="${cur[tab]===i}" class="${ow.includes(i)?'':'lk'}">${o[2]?`<i class="sw" style="background:${i===9&&tab===0||i===5&&tab===3?'conic-gradient(#f55,#fd3,#3d7,#3bf,#b5f,#f55)':o[2]}"></i>`:''}<b>${o[0]}</b>${ow.includes(i)?'':`<small>${coin}${o[1]}</small>`}</button>`).join('')}</div></div>`;this.stBtn()},
 stBtn(){const i=tryL[tab],ow=[pref.oc,pref.oh,pref.ow,pref.os][tab],o=[COLORS,HATS,WEARS,TRAILS][tab][i],h=ow.includes(i);this.foot('<p>Solo estetica, la hitbox non cambia</p>','stGo',h?'Fatto':`Compra ${coin}${o[1]}`,h?'':'buy',!h&&pref.coins<o[1])},
 online(){flow='online';$('s-online').innerHTML=`<div class="pan"><label class="lb" for="nmI">Il tuo nome</label><input id="nmI" maxlength="14" value="${esc(pref.name)}" autocomplete="off"><button class="bt1" id="mkR">Crea una stanza</button><p class="hint">Ricevi un codice di cinque cifre da mandare agli amici. Fino a otto giocatori.</p></div><div class="pan"><div class="room"><span class="lb sp">Hai un codice?</span><output id="cod">${codeH()}</output></div><div class="keys">${[1,2,3,4,5,6,7,8,9,'C',0,'‹'].map(k=>`<button data-k="${k}">${k}</button>`).join('')}</div><button class="bt1" id="jnR" ${cod.length<5?'disabled':''}>Entra</button></div>`},
 lobby(){if(!online())return;if(G.st!=='menu')return;if(scr!=='lobby'&&scr!=='select'&&scr!=='style'&&scr!=='bracket')return this.go('lobby');if(scr!=='lobby')return;const h=net.role==='host',o=net.opt,n=o.fmt,sq=o.tour?[...new Set(net.pl.map(p=>p.sq))].sort((a,b)=>a-b):[0,1],col=q=>o.tour?'#ffc247':q?'var(--b)':'var(--a)',pl=p=>`<li class="${p.id===net.id?'me':''}"><img src="c/${KIND[p.k].id}.webp" alt=""><b>${esc(p.name)}</b></li>`;
  $('s-lobby').innerHTML=`<div class="pan"><div class="room"><span class="lb">Codice</span><output>${net.code}</output></div><div class="sqs">${sq.map(q=>{const P=net.pl.filter(p=>p.sq===q);return`<ul style="--c:${col(q)}"><h3>${o.tour?'Squadra '+(q+1):q?'Turchese':'Corallo'}</h3>${P.map(pl).join('')}${'<li class="bt">Bot</li>'.repeat(max(0,n-P.length))}</ul>`}).join('')}</div></div>
  <div class="pan opt">${h?`${seg('ltour',[[0,'Partita'],[1,'Torneo']],o.tour?1:0)}${seg('lfmt',FM,o.fmt)}${seg('ldiff',DIFF,o.diff)}${o.tour?'<p class="hint">Otto squadre, i posti vuoti li prendono i bot.</p>':seg('lrule',Object.entries(RULES).map(([k,v])=>[k,v[0]]),o.rule,1)}`:`<p class="big">${o.tour?'Torneo':'Partita'} ${n} vs ${n}</p><p class="hint">${o.tour?'':'Regole: '+RULES[o.rule][0]+'. '}Bot: ${DIFF[o.diff][1].toLowerCase()}.</p><p class="hint">In attesa che ${esc(net.pl[0]?.name||'chi ospita')} faccia partire.</p>`}</div>`;this.foot('<button id="cpL">Invita</button><button id="mvT">Cambia squadra</button><button id="lAn">Cambia animale</button>',h?'lGo':'','Inizia')},
 bracket(T){T=T||curT();if(!T)return this.go('home');if(scr!=='bracket'){scr='bracket';this.go('bracket');return}const my=i=>T.teams[i]?.m.some(s=>s.who===(net.role==='cli'?net.id:'me')),cell=(m,ri,mi)=>{const A=(i,s,o)=>`<div class="${i===undefined?'q':''} ${my(i)?'me':''} ${s!==undefined&&s<o?'out':''}">${i===undefined?'<b>Da decidere</b>':`<img src="c/${KIND[T.teams[i].m[0].k].id}.webp" alt=""><b>${esc(T.teams[i].n)}</b>`}<s>${s??''}</s></div>`;return`<li class="${T.champ===undefined&&T.ri===ri&&nextM(T)===mi?'now':''}">${A(m[0],m[2],m[3])}${A(m[1],m[3],m[2])}</li>`};
  const R=[0,1,2].map(r=>{const L=T.r[r]||Array.from({length:[4,2,1][r]},()=>[]);return`<ol><h3>${RN[r]}</h3>${L.map((m,i)=>cell(m,r,i)).join('')}</ol>`}).join(''),ch=T.champ!==undefined,h=net.role!=='cli',nm=ch?-1:nextM(T),vs=nm>=0?T.r[T.ri][nm]:null;
  $('s-bracket').innerHTML=`<div class="pan br">${R}</div>`;this.foot(ch?`<p>${esc(T.teams[T.champ].n)} vince il torneo</p>`:vs?`<p>${esc(T.teams[vs[0]].n)} contro ${esc(T.teams[vs[1]].n)}</p>`:'',h?'bGo':'',ch?(online()?'Torna alla stanza':'Chiudi'):'Gioca')},
 end(won){if(G.st!=='end')return;const c=G.cfg,[a,b]=G.s,sp=G.spec,mt=sp?0:me.team>0?0:1;let gain=0;const x=c.ctx;if(!sp){gain=Math.round(((won?110:45)+me.goals*20+me.tac*4+me.pas*3)*[1,1.3,1.7][c.diff]);pref.coins+=gain;pref.play++;if(won)pref.win++;save()}
  let extra='';if(x==='torneo'&&auth()){const T=curT();result(T,c.tm,c.sw?[b,a]:[a,b]);if(T.champ!==undefined&&T.teams[T.champ].m.some(s=>s.who==='me')){const p=PRIZE[T.diff];pref.coins+=p;pref.cups++;extra=`<p>Hai vinto la coppa! ${coin}+${p}</p>`}if(!online()){pref.tour=T}save();if(online())net.all({t:'br',T})}
  $('et').textContent=sp?`Vince ${TEAM[G.lt>0?0:1]}`:won?'Vittoria!':'Sconfitta';$('esc').innerHTML=`<b style="background:var(--a)">${a}</b><b style="background:var(--b);color:#04302d">${b}</b>`;$('es').innerHTML=[...G.b].sort((a,b)=>(a.gk?1:0)-(b.gk?1:0)).map(q=>`<li class="${q.me?'me':''}" style="--c:${q.team>0?'var(--a)':'var(--b)'}"><img src="c/${q.K.id}.webp" alt=""><b>${esc(q.name)}</b><span>${q.gk?q.par+(q.par===1?' parata':' parate'):q.goals+' gol'}</span></li>`).join('');$('eg').innerHTML=(G.sp?`<p>${G.sp[0]!==G.sp[1]?`Parità. Decidono i tiri in porta, ${max(...G.sp)} a ${min(...G.sp)}`:'Parità anche nei tiri. Decide l’ultimo tocco'}</p>`:'')+(gain?`<span>${coin}+${gain} bacche</span>`:'')+extra;
  const B=[];if(x==='torneo')B.push(['Vai al tabellone','br']);else if(online())B.push(['Torna alla stanza','lob']);else B.push(['Rivincita','again'],['Cambia animale','sel'],['Cambia modalità','mode']);B.push([online()?'Esci dalla stanza':'Menu principale','home']);
  $('eb').innerHTML=B.map(([l,k],i)=>`<button class="${i?'':'m full'}" data-e="${k}">${l}</button>`).join('');$('end').hidden=false;this.top()},
 quit(n='home'){superKill();G.sup=null;free0();G.paused=false;G.b.forEach(b=>b.kill());G.b=[];for(const i of['hud','pause','end','train'])$(i).hidden=true;if(au.x)au.tb.g.value=0;setRules('norm');enterMenu();run=1.2;this.go(n)},
 back2(){if(G.st!=='menu')this.quit(net.tour?'bracket':'lobby')},
 kicked(t){if(G.st!=='menu')this.quit('home');else this.go('home');this.toast(t)}
};
/* ---------- torneo ---------- */
const RN=['Quarti','Semifinali','Finale'],PRIZE=[300,500,900],TN=['Zanne Rosse','Branco Artico','Furie di Fango','Re della Savana','Code Storte','Musi Duri','Ombre Veloci','Unghie Lunghe','Notti Selvagge','Tuoni di Pelo'];
const curT=()=>online()?net.tour:pref.tour;
function newTour(fmt,diff,hum){/* hum: squadre con persone vere */const tn=[...TN].sort(()=>random()-.5),teams=hum.map((m,i)=>({n:m.length>1?m.map(s=>s.n).slice(0,2).join(' e '):m[0].n,m:[...m,...bots(fmt-m.length,m.map(s=>s.k))]}));while(teams.length<8)teams.push({n:tn.pop(),m:bots(fmt)});const o=[0,4,2,6,1,5,3,7],r=[];for(let i=0;i<4;i++)r.push([o[i*2],o[i*2+1]]);if(hum.length===1)r.sort(()=>random()-.5);return{fmt,diff,teams,r:[r],ri:0}}
const isH=(T,i)=>T.teams[i].m.some(s=>s.who!=='bot');
function nextM(T){const R=T.r[T.ri];let k=R.findIndex(m=>m[2]===undefined&&(isH(T,m[0])||isH(T,m[1])));if(k<0)k=R.findIndex(m=>m[2]===undefined);return k}
function adv(T){for(;;){const R=T.r[T.ri];for(const m of R)if(m[2]===undefined&&!isH(T,m[0])&&!isH(T,m[1])){m[2]=floor(random()*5);m[3]=floor(random()*5);if(m[2]===m[3])m[random()<.5?2:3]++}if(R.some(m=>m[2]===undefined))return;const w=R.map(m=>m[2]>m[3]?m[0]:m[1]);if(w.length===1){T.champ=w[0];return}T.r.push(Array.from({length:w.length/2},(_,i)=>[w[i*2],w[i*2+1]]));T.ri++}}
function result(T,mi,s){const m=T.r[T.ri][mi];m[2]=s[0];m[3]=s[1];adv(T)}
function playTour(){const T=curT(),mi=nextM(T),m=T.r[T.ri][mi];let A=T.teams[m[0]],B=T.teams[m[1]],sw=false;if(!online()&&B.m.some(s=>s.who==='me')){[A,B]=[B,A];sw=true}if(!online())for(const t of[A,B])for(const s of t.m)if(s.who==='me')Object.assign(s,mine());const cfg={ctx:'torneo',fmt:T.fmt,diff:min(2,T.diff+(T.ri===2?1:0)),rule:'norm',teams:[A.m,B.m],names:[A.n,B.n],tm:mi,sw};online()?net.start(cfg):startMatch(cfg)}
/* ---------- avvii ---------- */
let lastCfg=null;
function quick(){const f=pref.fmt,b=bots(f*2-1,[ki(pref.an)]);startMatch(lastCfg={ctx:'amico',fmt:f,diff:pref.diff,rule:pref.rule,teams:[[mine(),...b.slice(0,f-1)],b.slice(f-1)]})}
function train(){startMatch({ctx:'allena',fmt:1,diff:0,rule:'norm',teams:[[mine()],[]]})}
function hostGo(){const o=net.opt;for(const p of net.pl)if(p.id==='h')Object.assign(p,net.me());const sl=p=>({k:p.k,l:p.l,n:p.name,gk:p.gk,who:p.id==='h'?'me':p.id});net.fix();if(o.tour){const g={};for(const p of net.pl)(g[p.sq]??=[]).push(sl(p));net.tour=newTour(o.fmt,o.diff,Object.values(g));adv(net.tour);net.all({t:'br',T:net.tour});UI.go('bracket')}else{net.tour=null;const t=[0,1].map(q=>net.pl.filter(p=>p.sq===q).map(sl));for(const x of t)x.push(...bots(o.fmt-x.length,x.map(s=>s.k)));net.start({ctx:'online',fmt:o.fmt,diff:o.diff,rule:o.rule,teams:t})}}
let cod='';const codeH=()=>(cod+'·····').slice(0,5);
const netErr=e=>{net.close();UI.wait('');UI.toast(e?.type==='peer-unavailable'?'Nessuna stanza con questo codice':inFrame?'Qui l’online è bloccato: funziona dalla versione su GitHub':'Collegamento non riuscito, riprova')};
/* installazione come app */
const standalone=matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches||navigator.standalone===true;let insE=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();insE=e});addEventListener('appinstalled',()=>UI.toast('Installato, lo trovi tra le app'));
async function install(){if(insE){insE.prompt();const c=await insE.userChoice;if(c.outcome==='accepted')insE=null;return}$('insT').textContent=/iphone|ipad/i.test(navigator.userAgent)?'Apri questa pagina in Safari, tocca Condividi e poi Aggiungi alla schermata Home.':'Questa finestra non permette di installare. Dal menu con i tre puntini scegli Apri in Chrome, poi tocca di nuovo Installa.';$('inst').hidden=false}
$('insX').onclick=()=>$('inst').hidden=true;$('insC').onclick=async()=>{try{await navigator.clipboard.writeText(location.href.split('#')[0]);UI.toast('Link copiato')}catch{UI.toast(location.host+location.pathname)}};
if('serviceWorker'in navigator&&location.protocol==='https:'&&!/claude/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{});
const inFrame=/claude/.test(location.hostname+document.referrer);
/* figurine trascinabili */
let sx=0,sd=null,lastS=null;const strip=$('strip'),lim=()=>min(0,$('album').clientWidth-strip.scrollWidth),slide=(x,an)=>{sx=clamp(x,lim(),0);strip.style.transition=an?'transform .3s ease-out':'none';strip.style.transform=`translateX(${sx}px)`},reveal=()=>{const b=strip.children[ki(sel)];if(b)slide(-(b.offsetLeft-$('album').clientWidth/2+b.offsetWidth/2),true)};
$('album').addEventListener('pointerdown',e=>{sd={x:loc(e).x,s:sx,m:0,v:0,l:loc(e).x}});addEventListener('pointermove',e=>{if(!sd)return;const x=loc(e).x;sd.v=x-sd.l;sd.l=x;sd.m=max(sd.m,abs(x-sd.x));if(sd.m>7)slide(sd.s+x-sd.x)});for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{if(sd){if(sd.m>7){slide(sx+sd.v*7,true);const q=lastS={};setTimeout(()=>{if(lastS===q)lastS=null},50)}sd=null}});$('album').addEventListener('wheel',e=>slide(sx-(e.deltaY||e.deltaX),true),{passive:true});
/* pannelli lunghi: scorrimento a trascinamento, funziona anche a schermo ruotato */
{let p=null;$('menu').addEventListener('pointerdown',e=>{const b=e.target.closest('.pan');if(b&&b.scrollHeight>b.clientHeight+2)p={b,y:loc(e).y,s:b.scrollTop,m:0}});addEventListener('pointermove',e=>{if(!p)return;const d=loc(e).y-p.y;p.m=max(p.m,abs(d));if(p.m>7)p.b.scrollTop=p.s-d});for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{if(p?.m>7){const q=lastS={};setTimeout(()=>{if(lastS===q)lastS=null},50)}p=null})}
$('menu').addEventListener('click',async e=>{if(lastS)return;const b=e.target.closest('button');if(!b||b.disabled)return;audio();snd('kick',.25);const v=b.dataset.v,s=b.parentElement.dataset.s,id=b.dataset.id||b.id;if(id==='insB')return install();
 if(id==='back'){if(scr==='lobby'){net.close();return UI.go('online')}if(scr==='bracket'&&online()){net.role==='host'&&net.all({t:'back'});net.tour=null;return UI.go('lobby')}if(scr==='select'||scr==='style'){if(flow==='online'&&online())return UI.go('lobby');if(scr==='style'&&prev==='select')return prev='home',UI.go('select');return UI.go(flow==='quick'||flow==='tour'?'setup':'home')}return UI.go('home')}
 if(id==='gear')return void($('opts').hidden=false);
 if(id==='nQ'){flow='quick';return UI.go('setup')}if(id==='nTour'){flow='tour';return UI.go(pref.tour&&pref.tour.champ===undefined?'bracket':'setup')}if(id==='nOn')return UI.go('online');if(id==='nTr'){flow='allena';return UI.go('select')}if(id==='hAn'){flow='home';return UI.go('select')}if(id==='hSt'){prev='home';return UI.go('style')}
 if(s==='fmt'){pref.fmt=+v;save();return UI.setup()}if(s==='diff'){pref.diff=+v;save();return UI.setup()}if(s==='rule'){pref.rule=v;save();return UI.setup()}
 if(s==='ltour'||s==='lfmt'||s==='ldiff'||s==='lrule'){const o=net.opt;if(s==='ltour')o.tour=v==='1';if(s==='lfmt')o.fmt=+v;if(s==='ldiff')o.diff=+v;if(s==='lrule')o.rule=v;const c=o.tour?8*o.fmt:o.fmt*2;if(net.pl.length>c){o.fmt=3;UI.toast('Siete in '+net.pl.length+', serve il campo più grande')}net.fix();return net.lobby()}
 if(id==='toSel'||id==='lAn')return UI.go('select');
 if(b.classList.contains('fig')){const kd=KIND[+b.dataset.i].id;if(kd!==sel){sel=kd;if(free(+b.dataset.i)){pref.an=kd;save()}tryL=null;UI.card();showHero()}return}
 if(id==='pickGk'){pref.gk=sel;save();UI.card();UI.toast(KIND[ki(sel)].n+' va in porta, parata '+KIND[ki(sel)].st[5]);return}if(id==='pickSt'){prev='select';return UI.go('style')}
 if(id==='pickGo'){const i=ki(sel),K=KIND[i];if(!free(i)){if(pref.coins<K.pr)return;pref.coins-=K.pr;pref.own.push(K.id);pref.an=sel;save();snd('goal');run=1.5;UI.toast(K.n+' è tuo!');UI.select();return UI.top()}pref.an=sel;save();if(flow==='quick')return quick();if(flow==='allena')return train();if(flow==='tour'){pref.tour=newTour(pref.fmt,pref.diff,[[mine()]]);adv(pref.tour);save();return UI.go('bracket')}if(flow==='online'&&online()){net.role==='host'?(Object.assign(net.pl[0],net.me()),net.lobby()):net.c.send({t:'me',...net.me()});return UI.go('lobby')}return UI.go('home')}
 if(b.dataset.t!==undefined){tab=+b.dataset.t;tryL=[...look()];hero&&setHero(KIND[ki(sel)],KIND[ki(sel)].hi?'hi':'lo');return UI.style()}
 if(b.dataset.o!==undefined){const i=+b.dataset.o,ow=[pref.oc,pref.oh,pref.ow,pref.os][tab];tryL[tab]=i;if(ow.includes(i)){pref.look[pref.an]=[...tryL];save()}const K=KIND[ki(sel)];setHero(K,K.hi?'hi':'lo');const st=b.closest('.pan').scrollTop;UI.style();$('s-style').querySelector('.pan').scrollTop=st;return}
 if(id==='stGo'){const i=tryL[tab],ow=[pref.oc,pref.oh,pref.ow,pref.os][tab],o=[COLORS,HATS,WEARS,TRAILS][tab][i];if(!ow.includes(i)){if(pref.coins<o[1])return;pref.coins-=o[1];ow.push(i);pref.look[pref.an]=[...tryL];save();snd('goal');UI.style();return UI.top()}if(flow==='online'&&online()){net.role==='host'?(Object.assign(net.pl[0],net.me()),net.lobby()):net.c.send({t:'me',...net.me()})}return UI.go(prev==='select'?'select':'home')}
 if(b.dataset.k!==undefined){const k=b.dataset.k;cod=k==='C'?'':k==='‹'?cod.slice(0,-1):(cod+k).slice(0,5);$('cod').textContent=codeH();$('jnR').disabled=cod.length<5;return}
 if(id==='mkR'){UI.wait('Creo la stanza');try{await net.host();UI.wait('');UI.go('lobby')}catch(x){netErr(x)}return}if(id==='jnR'){UI.wait('Entro nella stanza');try{await net.join(cod);UI.wait('')}catch(x){netErr(x)}return}
 if(id==='cpL'){const u=location.href.split('#')[0]+'#s'+net.code;try{await navigator.clipboard.writeText(`Vieni a giocare a Zampe Turbo, codice ${net.code}\n${u}`);UI.toast('Invito copiato')}catch{UI.toast('Codice: '+net.code)}return}
 if(id==='mvT'){net.role==='host'?net.move('h'):net.c.send({t:'mv'});return}if(id==='lGo')return hostGo();
 if(id==='bGo'){const T=curT();if(T.champ!==undefined){if(online()){net.tour=null;net.all({t:'back'});return UI.go('lobby')}pref.tour=null;save();return UI.go('home')}return playTour()}});
$('menu').addEventListener('input',e=>{if(e.target.id==='nmI'){pref.name=e.target.value.trim().slice(0,14)||'Bestia';save()}});
$('eb').onclick=e=>{const k=e.target.dataset.e;if(!k)return;$('end').hidden=true;if(k==='again'){const c=lastCfg;const b=bots(c.fmt*2-1,[ki(pref.an)]);startMatch(lastCfg={...c,teams:[[mine(),...b.slice(0,c.fmt-1)],b.slice(c.fmt-1)]})}if(k==='sel'){flow='quick';UI.quit('select')}if(k==='mode'){flow='quick';UI.quit('setup')}if(k==='br')UI.quit('bracket');if(k==='lob')UI.quit('lobby');if(k==='home'){if(online())net.close();UI.quit('home')}};
for(const[g,gi]of[['qual','qual'],['ori','ori'],['ctl','ctm']]){const f=()=>document.querySelectorAll(`#${gi} button`).forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===pref[g]));f();$(gi).onclick=e=>{const v=e.target.closest('button')?.dataset.v;if(!v)return;pref[g]=v;if(g==='qual')pref.safe=0;f();save();if(g==='qual')applyQ();if(g==='ori')resize()}}
$('szB').onclick=()=>{const c=$('ctl').cloneNode(true);c.hidden=false;c.querySelector('#bk').style.setProperty('--v',60);c.querySelector('#bt').classList.remove('lo');c.querySelector('#ring').style.cssText='';$('szC').replaceChildren(c);$('size').hidden=false;keySize(0)};
function keySize(d){pref.ks=clamp(Math.round((pref.ks||1)*10+d)/10,.7,keyMax());$('app').style.setProperty('--k',KS=pref.ks);$('szV').textContent=Math.round(KS*100)+'%';$('szM').disabled=KS<=.7;$('szG').disabled=KS>=keyMax()-.001;save()}
$('szM').onclick=()=>keySize(-1);$('szG').onclick=()=>keySize(1);$('szO').onclick=()=>{$('size').hidden=true;$('szC').replaceChildren()};
$('oc').onclick=()=>$('opts').hidden=true;if(!touch)$('orow').hidden=true;$('po').onclick=()=>$('opts').hidden=false;addEventListener('error',e=>note(e.error||e.message));addEventListener('unhandledrejection',e=>note(e.reason));
function fs(){const d=document.documentElement;try{const p=d.requestFullscreen?.();p?.then(()=>pref.ori==='o'&&screen.orientation?.lock?.('landscape')).catch(()=>{})}catch{}}
function togglePause(){if(!['play','count','goal','replay','wait'].includes(G.st))return;const o=$('pause').hidden;$('pause').hidden=!o;if(!online())G.paused=o;inp.b=false;$('quit').textContent=online()?'Esci dalla stanza':'Menu principale';if(au.x)au.tb.g.value=0}
$('pau').onclick=$('res').onclick=togglePause;$('cam').onclick=nextCam;
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():fs();if(!document.documentElement.requestFullscreen)$('full').hidden=true;
const sl=()=>$('snd').textContent='Audio: '+(pref.snd?'sì':'no');sl();$('snd').onclick=()=>{pref.snd=!pref.snd;if(au.o)au.o.gain.value=pref.snd?.8:0;sl();save()};
$('quit').onclick=()=>{if(online())net.close();UI.quit('home')};
$('tR').onclick=()=>{G.st='play';ball.p.set((random()-.5)*20,random()<.5?BR:8,me.p.z>HL*.4?0:me.p.z+16);ball.v.set(0,0,0)};$('tH').onclick=()=>{G.hb=!G.hb;showHB(G.hb);$('tH').setAttribute('aria-pressed',G.hb)};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!G.paused&&G.st!=='menu'&&!online())togglePause();document.hidden?au.x?.suspend?.():au.x?.resume?.()});

buildArena(2);disc.material=discMat;await prog(70);enterMenu();applyQ();
{const m=/^#s(\d{5})$/.exec(location.hash);if(m){cod=m[1];UI.go('online')}else UI.go('home')}
if(!await checkBuild())await new Promise(()=>{});await showHero();if(!booted){$('lt').textContent='Connessione assente, ricarica la pagina'}
self.__zt={hero:()=>hero,cam:C,superGo,take,need,field,keeper,ED:()=>VS,G,ball,tick,PP,pref,inp,setTier,KIND,net,UI,startMatch,quick,stop:()=>manual=true,me:()=>me,R,C,resize,curT,dim:()=>[HW,HL]};
requestAnimationFrame(t=>{last=t;loop(t)});
resume();
