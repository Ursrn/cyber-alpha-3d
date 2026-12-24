// ============================================================================
// Cyber;Alpha 3D — エフェクトの立体化
// 元コードの演出（斬撃・ビーム・衝撃波・稲妻・爆発など数百種）は、すべて2Dキャンバスの
// 線・円・四角・面の命令でできている。その命令をここで受け取り、絵にせず立体に置きかえる。
//   線   → 光る管　　円の線 → 輪（つぶれた楕円は奥行きのある傾いた輪）
//   塗った円 → 球　　円形グラデーション → 光の玉
//   細長い四角 → 円柱（ビーム・光の柱）　　面 → 厚みのある板
// 1本の頂点列に描いた順で並べるので、重なりの順番は元の絵と同じになる。
// 文字・画像・切り抜き・画面全体の光は、これまでどおり絵のまま（fx レイヤー）。
// ============================================================================
(function(){'use strict';const V=window.V3D;if(!V||!V.ready)return;
const {cl,LY,LIGHT,U,D:D3,CY}=V,MAXV=48000,MAXI=108000,ST=13;
const buf=new Float32Array(MAXV*ST),idx=new Uint16Array(MAXI);let nv=0,ni=0;
const ib=new THREE.InterleavedBuffer(buf,ST).setUsage(THREE.DynamicDrawUsage),geo=new THREE.BufferGeometry(),A=(n,s,o)=>geo.setAttribute(n,new THREE.InterleavedBufferAttribute(ib,s,o));
A('position',3,0);A('tn',3,3);A('fuv',2,6);A('rk',2,8);A('col',3,10);
const ia=new THREE.BufferAttribute(idx,1).setUsage(THREE.DynamicDrawUsage);geo.setIndex(ia);
// col は RGB を 0..4 の範囲で、alpha は fuv/rk に入りきらないので rk.y（種類）の小数部に入れる
const mat=new THREE.ShaderMaterial({uniforms:Object.assign({uZ:{value:4}},U),vertexShader:`attribute vec3 tn,col;attribute vec2 fuv,rk;varying vec2 u;varying vec3 c,vP;varying float k,a;uniform float uZ;
void main(){vec3 p=position;p.z+=uZ;c=col;k=floor(rk.y);a=fract(rk.y)*1.0101;u=fuv;vec3 w=normalize(cameraPosition-p);
 if(k<.5){}else if(k<2.5){vec3 s=cross(tn,w);float l=length(s);s=l>.12?s/l:normalize(cross(tn+vec3(.02,.2,.03),w));p+=s*fuv.x*rk.x;}
 else{vec3 r=normalize(cross(vec3(0.,1.,0.),w)),q=cross(w,r);p+=(r*fuv.x*rk.x*tn.x+q*fuv.y*rk.x*tn.y);}
 vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(k>4.5){vP.y=9e3;gl_Position=vec4(fuv,-.999,1.);}}`,
fragmentShader:`precision highp float;varying vec2 u;varying vec3 c,vP;varying float k,a;uniform float uClip;
void main(){if(vP.y<uClip||(k>4.5&&uClip>-90.))discard;vec3 o=c;float al=a,m=1.;
 if(k<.5){}
 else if(k<1.5){float s=abs(u.x),z=sqrt(max(0.,1.-s*s));m=smoothstep(1.,.78,s);o=c*(.62+.5*z)+c*.35*pow(z,8.);}
 else if(k<2.5){float s=max(0.,1.-abs(u.x));m=s*s;}
 else if(k<3.5){float r=length(u);if(r>1.)discard;float z=sqrt(1.-r*r);vec3 n=vec3(u,z);m=smoothstep(1.,.92,r);o=c*(.42+.5*z+.35*max(0.,dot(n,normalize(vec3(-.4,.7,.6)))))+c*.45*pow(1.-z,3.)+vec3(max(max(c.r,c.g),c.b))*.55*pow(max(0.,dot(n,normalize(vec3(-.35,.6,.75)))),22.);}
 else if(k<4.5){float r=length(u);if(r>1.)discard;m=pow(1.-r,1.7);}
 gl_FragColor=vec4(o*m,al*m);}`,
transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor});
const mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=45;V.scene.add(mesh);V.fxMesh=mesh;
const vx=(x,y,z,tx,ty,tz,u,v,r,k,c,m)=>{const i=nv*ST;buf[i]=x;buf[i+1]=y;buf[i+2]=z;buf[i+3]=tx;buf[i+4]=ty;buf[i+5]=tz;buf[i+6]=u;buf[i+7]=v;buf[i+8]=r;buf[i+9]=k+c[3]*.99*(m||1);const q=m||1;buf[i+10]=c[0]*q;buf[i+11]=c[1]*q;buf[i+12]=c[2]*q;return nv++};
const quad=(a,b,c,d)=>{idx[ni++]=a;idx[ni++]=b;idx[ni++]=c;idx[ni++]=b;idx[ni++]=d;idx[ni++]=c};
const room=(v,i)=>nv+v<MAXV&&ni+i<MAXI;

// ---------- 色 ----------
const CC=new Map();function parse(s){let r=CC.get(s);if(r)return r;if(s[0]=='#')r=[parseInt(s.slice(1,3),16)/255,parseInt(s.slice(3,5),16)/255,parseInt(s.slice(5,7),16)/255,1];else{const m=s.slice(s.indexOf('(')+1).split(',');r=[+m[0]/255,+m[1]/255,parseFloat(m[2])/255,m.length>3?parseFloat(m[3]):1]}if(CC.size>4000)CC.clear();CC.set(s,r);return r}
const cv1=document.createElement('canvas').getContext('2d');const norm=s=>{cv1.fillStyle='#000';cv1.fillStyle=s;return parse(cv1.fillStyle)};
const NC=new Map();const named=s=>{let r=NC.get(s);if(!r){r=norm(s);if(NC.size>3000)NC.clear();NC.set(s,r)}return r};
const stopAt=(G,t)=>{const S=G.stops;if(!S.length)return[0,0,0,0];t=cl(t,0,1);let a=S[0],b=S[S.length-1];if(t<=a[0])return a[1];if(t>=b[0])return b[1];for(let i=1;i<S.length;i++)if(S[i][0]>=t){a=S[i-1];b=S[i];break}const k=(t-a[0])/Math.max(1e-5,b[0]-a[0]),x=a[1],y=b[1];return[x[0]+(y[0]-x[0])*k,x[1]+(y[1]-x[1])*k,x[2]+(y[2]-x[2])*k,x[3]+(y[3]-x[3])*k]};

// ---------- 画面上の点 → 空間の点 ----------
let zj=0,tk=0,tx0=0,ty0=0; // zj=稲妻の前後の揺れ、tk=斬撃面の傾き
const zF=yc=>D3*(1-CY/(CY+(yc-GY)));
const O=[0,0,0];let sof=null,stl=0,sty=0,stx=0; // フィールド：形ごとのずれと、振りの面を寝かせる角度
const p3f=(x,y,z)=>{let q=(z||0)*.6,X=x-W/2,Yq=GY-Math.min(y,GY-.5);const T=V.fxT;
 if(T){const dx=x-T[2];X=T[3]-W/2+T[0]*dx-T[1]*q;q=T[4]+T[1]*dx+T[0]*q}
 else if(sof){X+=sof[0];q+=sof[1]}
 else if(stl){ // 近接の振り：縦の面を、主人公を中心に一体のまま寝かせて正面へ回す（形ごとに変えると、ばらばらに裂けて見える）
  const dx=X-stx,dy=Yq-sty,w=slw;if(w>0){const b=.5*w,a=.3*w,f=P.f,z1=q+dy*Math.sin(b)*f,sa=Math.sin(a),ca=Math.cos(a);Yq=sty+dy*Math.cos(b);X=stx+dx*ca+z1*sa;q=z1*ca-dx*sa}}
 O[0]=X;O[1]=Math.max(.9,Yq);O[2]=q;return O};
let slw=0; // 形ごとに一度だけ決める重み（点ごとに変えると弧が折れ曲がる）
const SWEEP='mxzknw';let swT=-9;
V.fxShape=b=>{sof=null;if(!FD||V.fxT)return;if(Math.max(b[1]-b[0],b[3]-b[2])<(stl?90:260))sof=V.F.shapeOff((b[0]+b[1])/2);else if(stl){const px=stx+W/2,py=GY-sty,dx=Math.max(b[0]-px,px-b[1],0),dy=Math.max(b[2]-py,py-b[3],0),r=Math.hypot(dx,dy);slw=r<300?1:r>560?0:1-(r-300)/260}};
let FD=0;function P3(x,y,z){if(FD)return p3f(x,y,tk?(z||0)*.5:z);let q=z||0;if(tk){const dx=x-tx0,dy=ty0-y,f=Math.max(0,1-Math.hypot(dx,dy)/520);q+=tk*dy*f}if(y>GY){const f=zF(Math.min(y,H+60));O[0]=(x-W/2)*(D3-f)/D3;O[1]=.9;O[2]=f+q*.3}else{O[0]=x-W/2;O[1]=GY-y;O[2]=q}return O}
V.fxTilt=(k,x,y)=>{tk=k;tx0=x||0;ty0=y||0};V.fxJit=a=>{zj=a};

// ---------- 部品 ----------
function ribbon(p,r,kind,colOf,m,closed){const n=p.length/3;if(n<2||!room(n*2+2,n*6))return false;const w=[];let lx=null;for(let i=0;i<n;i++){const o=P3(p[i*3],p[i*3+1],p[i*3+2]);w.push(o[0],o[1],o[2])}
 let pa=-1,pb=-1;for(let i=0;i<n;i++){let a=i-1,b=i+1;if(closed){a=(i-1+n-1)%(n-1);b=i%(n-1)+1}a=cl(a,0,n-1);b=cl(b,0,n-1);let x=w[b*3]-w[a*3],y=w[b*3+1]-w[a*3+1],z=w[b*3+2]-w[a*3+2],l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;const c=colOf(p[i*3],p[i*3+1]);
  const v0=vx(w[i*3],w[i*3+1],w[i*3+2],x,y,z,-1,0,r,kind,c,m),v1=vx(w[i*3],w[i*3+1],w[i*3+2],x,y,z,1,0,r,kind,c,m);if(pa>=0)quad(pa,pb,v0,v1);pa=v0;pb=v1}return true}
function ball(x,y,z,rx,ry,kind,c,m){if(!room(4,6))return false;const o=P3(x,y,z),X=o[0],Y=o[1],Z=o[2],r=Math.max(rx,ry,.01),a=rx/r,b=ry/r,q=[];for(const[u,v]of[[-1,-1],[1,-1],[-1,1],[1,1]])q.push(vx(X,Y,Z,a,b,0,u,v,r,kind,c,m));quad(q[0],q[1],q[2],q[3]);return true}
const v2=[];function slab(p,colOf,add){const n=p.length/3;if(n<3||n>420)return false;let ar=0,cv=true,sg=0;for(let i=0;i<n;i++){const j=(i+1)%n,k=(i+2)%n;ar+=p[i*3]*p[j*3+1]-p[j*3]*p[i*3+1];const c=(p[j*3]-p[i*3])*(p[k*3+1]-p[j*3+1])-(p[j*3+1]-p[i*3+1])*(p[k*3]-p[j*3]);if(Math.abs(c)>1e-3){if(sg&&Math.sign(c)!=sg)cv=false;sg=Math.sign(c)}}ar=Math.abs(ar)/2;if(ar<.4)return true;
 if(stl&&!V.fxT&&ar>5000){const c=colOf(p[0],p[1]),c2=colOf(p[(n>>1)*3],p[(n>>1)*3+1]);if(Math.max(c[0]+c[1]+c[2],c[3]*1.5,c2[0]+c2[1]+c2[2],c2[3]*1.5)<.62)return true} // 広くて薄い塗りは、後ろから見ると灰色の板に見えるので出さない（輪郭と刃先の光は残る）
 let F;if(cv){F=null}else{v2.length=0;for(let i=0;i<n;i++)v2.push({x:p[i*3],y:p[i*3+1]});try{F=THREE.ShapeUtils.triangulateShape(v2,[])}catch(e){return false}if(!F.length)return false}
 const t=cl(Math.sqrt(ar)*.07,.8,FD?26:11);if(!room(n*4,n*18))return false;const cap=(z,m)=>{const s=nv;for(let i=0;i<n;i++){const o=P3(p[i*3],p[i*3+1],p[i*3+2]+z);vx(o[0],o[1],o[2],0,0,1,0,0,0,0,colOf(p[i*3],p[i*3+1]),m)}if(F)for(const f of F){idx[ni++]=s+f[0];idx[ni++]=s+f[1];idx[ni++]=s+f[2]}else for(let i=2;i<n;i++){idx[ni++]=s;idx[ni++]=s+i-1;idx[ni++]=s+i}return s};
 const wall=(m)=>{let a0=-1,b0=-1,s0=nv;for(let i=0;i<n;i++){const c=colOf(p[i*3],p[i*3+1]);for(const z of[t,-t]){const o=P3(p[i*3],p[i*3+1],p[i*3+2]+z);vx(o[0],o[1],o[2],0,0,1,0,0,0,0,c,m)}}for(let i=0;i<n;i++){const a=s0+i*2,b=s0+((i+1)%n)*2;quad(a,a+1,b,b+1)}};
 if(add){cap(-t,.3);wall(.4);cap(t,.72)}else{wall(1);cap(t,1)}return true}

// ---------- 2Dの命令を受け取る ----------
let on=0;V.fx3=1;V.fxLive=v=>{on=v};
class RP extends Path2D{constructor(a){super(a);this.o=[];if(a!=null)this.bad=1}}
for(const n of['moveTo','lineTo','closePath','arc','ellipse','quadraticCurveTo','bezierCurveTo','rect','arcTo','roundRect','addPath']){const f=Path2D.prototype[n];if(f)RP.prototype[n]=function(...a){if(n=='roundRect'||n=='addPath')this.bad=1;else this.o.push(n,a);return f.apply(this,a)}}
window.Path2D=RP;
function hook(x){const N={};for(const n of['save','restore','translate','rotate','scale','transform','setTransform','resetTransform','beginPath','moveTo','lineTo','closePath','arc','ellipse','quadraticCurveTo','bezierCurveTo','rect','arcTo','roundRect','fill','stroke','clip','fillRect','strokeRect','setLineDash','createLinearGradient','createRadialGradient'])if(x[n])N[n]=x[n].bind(x);
 let m=[1,0,0,1,0,0],stk=[],clip=0,S=[],cur=null,dash=null;const tag=(G,o)=>{const f=G.addColorStop.bind(G);G.stops=[];Object.assign(G,o);G.addColorStop=(t,c)=>{f(t,c);let i=G.stops.length;const e=[t,named(c)];while(i>0&&G.stops[i-1][0]>t)i--;G.stops.splice(i,0,e)};return G};
 x.createLinearGradient=(a,b,c,d)=>tag(N.createLinearGradient(a,b,c,d),{lin:[a,b,c,d]});x.createRadialGradient=(a,b,r,c,d,R)=>tag(N.createRadialGradient(a,b,r,c,d,R),{rad:[a,b,r,c,d,R]});
 x.save=()=>{N.save();stk.push([m.slice(),clip,dash])};x.restore=()=>{N.restore();const q=stk.pop();if(q){m=q[0];clip=q[1];dash=q[2]}};
 const mul=(a,b,c,d,e,f)=>{const q=m;m=[q[0]*a+q[2]*b,q[1]*a+q[3]*b,q[0]*c+q[2]*d,q[1]*c+q[3]*d,q[0]*e+q[2]*f+q[4],q[1]*e+q[3]*f+q[5]]};
 x.translate=(a,b)=>{N.translate(a,b);m[4]+=m[0]*a+m[2]*b;m[5]+=m[1]*a+m[3]*b};x.rotate=a=>{N.rotate(a);const c=Math.cos(a),s=Math.sin(a);mul(c,s,-s,c,0,0)};x.scale=(a,b)=>{N.scale(a,b);mul(a,0,0,b,0,0)};x.transform=(...q)=>{N.transform(...q);mul(...q)};
 x.setTransform=(a,b,c,d,e,f)=>{if(typeof a=='object'){N.setTransform(a);m=[a.a,a.b,a.c,a.d,a.e,a.f]}else{N.setTransform(a,b,c,d,e,f);m=[a,b,c,d,e,f]}};x.resetTransform=()=>{N.resetTransform();m=[1,0,0,1,0,0]};
 x.setLineDash=a=>{N.setLineDash(a);dash=a&&a.length&&a.some(v=>v>0)?a:null};
 // 道のり（画面座標に直して持つ）
 const X=(a,b)=>m[0]*a+m[2]*b+m[4],Y=(a,b)=>m[1]*a+m[3]*b+m[5],ns=()=>{cur={p:[],c:0,e:null,lx:0,ly:0};S.push(cur)},push=(a,b,z)=>{cur.p.push(X(a,b),Y(a,b),z||0);cur.lx=a;cur.ly=b};
 const op={moveTo(a,b){ns();push(a,b)},lineTo(a,b){if(!cur)ns();cur.e=null;push(a,b,zj&&cur.p.length?(Math.random()-.5)*zj:0)},closePath(){if(cur&&cur.p.length&&!cur.c){const l=cur,p=l.p,n=p.length;if(Math.hypot(p[0]-p[n-3],p[1]-p[n-2])>.01)p.push(p[0],p[1],p[2]);l.c=1;cur=null}},
  ellipse(cx,cy,rx,ry,ro,a0,a1,cc){if(!(rx>=0&&ry>=0))return;let d=a1-a0;if(cc){if(d>0)d=d%6.28319-6.28319;if(d<-6.28319)d=-6.28319}else{if(d<0)d=d%6.28319+6.28319;if(d>6.28319)d=6.28319}const full=Math.abs(d)>6.2,c=Math.cos(ro),s=Math.sin(ro),k0=Math.hypot(m[0],m[1]),k1=Math.hypot(m[2],m[3]),A=rx*k0,B=ry*k1,R=Math.max(A,B),n=Math.max(4,Math.ceil(Math.min(40,6+R*.35)*Math.abs(d)/6.283));let q=Math.min(A,B)/(R||1),zz=q<.8&&q>.02?Math.min(260,Math.sqrt(R*R-Math.min(A,B)**2)):0;
   if(!cur||full)ns();const st=cur.p.length;for(let i=0;i<=n;i++){const t=a0+d*i/n,u=Math.cos(t),v=Math.sin(t),ex=rx*u,ey=ry*v;push(cx+ex*c-ey*s,cy+ex*s+ey*c,zz*(A>B?v:u))}if(full&&!st)cur.e=[X(cx,cy),Y(cx,cy),A,B,Math.atan2(m[1]*c+m[3]*s,m[0]*c+m[2]*s)];if(full){cur.c=1}},
  arc(cx,cy,r,a0,a1,cc){op.ellipse(cx,cy,r,r,0,a0,a1,cc)},quadraticCurveTo(a,b,c,d){if(!cur){ns();push(a,b)}cur.e=null;const x0=cur.lx,y0=cur.ly,n=9;for(let i=1;i<=n;i++){const t=i/n,s=1-t;push(s*s*x0+2*s*t*a+t*t*c,s*s*y0+2*s*t*b+t*t*d)}},
  bezierCurveTo(a,b,c,d,e,f){if(!cur){ns();push(a,b)}cur.e=null;const x0=cur.lx,y0=cur.ly,n=12;for(let i=1;i<=n;i++){const t=i/n,s=1-t;push(s*s*s*x0+3*s*s*t*a+3*s*t*t*c+t*t*t*e,s*s*s*y0+3*s*s*t*b+3*s*t*t*d+t*t*t*f)}},
  rect(a,b,w,h){ns();push(a,b);push(a+w,b);push(a+w,b+h);push(a,b+h);push(a,b);cur.c=1;cur=null},
  arcTo(a,b,c,d,r){if(!cur){ns();push(a,b);return}const x0=cur.lx,y0=cur.ly,l0=Math.hypot(x0-a,y0-b)||1,l1=Math.hypot(c-a,d-b)||1,ux=(x0-a)/l0,uy=(y0-b)/l0,wx=(c-a)/l1,wy=(d-b)/l1,co=cl(ux*wx+uy*wy,-1,1),t=Math.min(l0,l1,r/Math.max(.05,Math.tan(Math.acos(co)/2)));op.lineTo(a+ux*t,b+uy*t);op.quadraticCurveTo(a,b,a+wx*t,b+wy*t)},
  roundRect(a,b,w,h,r){r=Math.min(typeof r=='number'?r:r&&r[0]||0,Math.abs(w)/2,Math.abs(h)/2);op.moveTo(a+r,b);op.arcTo(a+w,b,a+w,b+h,r);op.arcTo(a+w,b+h,a,b+h,r);op.arcTo(a,b+h,a,b,r);op.arcTo(a,b,a+w,b,r);op.closePath()}};
 for(const n in op)x[n]=op[n];x.beginPath=()=>{S=[];cur=null};
 // 絵に戻す（文字の縁どり・切り抜きなど、立体にしないもの）
 const replay=()=>{N.save();N.setTransform(1,0,0,1,0,0);N.beginPath();for(const s of S){const p=s.p;for(let i=0;i<p.length;i+=3)i?N.lineTo(p[i],p[i+1]):N.moveTo(p[i],p[i+1]);if(s.c)N.closePath()}N.restore()};
 const load=p=>{const s0=S,c0=cur;S=[];cur=null;for(let i=0;i<p.o.length;i+=2)op[p.o[i]](...p.o[i+1]);return()=>{S=s0;cur=c0}};
 const mode=()=>{if(!on||!V.fx3||clip)return 0;const o=x.globalCompositeOperation;if(o=='lighter'||o=='screen')return 2;return o=='source-over'&&(x.filter=='none'||!x.filter)?1:0};
 const premul=(c,a,add)=>{const k=c[3]*a;return[c[0]*k,c[1]*k,c[2]*k,add?0:k]};
 // 塗りの色：点ごとに返す関数
 const inv=()=>{const d=m[0]*m[3]-m[1]*m[2]||1e-6;return[m[3]/d,-m[1]/d,-m[2]/d,m[0]/d]};
 const paint=(st,ga,add)=>{if(typeof st=='string'){const c=premul(parse(st),ga,add);return{f:()=>c,c,z:c[0]+c[1]+c[2]+c[3]<.004}}if(!st.stops)return null;const v=inv(),e=m[4],f=m[5];let T;if(st.lin){const[a,b,c,d]=st.lin,dx=c-a,dy=d-b,l=dx*dx+dy*dy||1;T=(X,Y)=>{const px=X-e,py=Y-f,x=v[0]*px+v[2]*py,y=v[1]*px+v[3]*py;return((x-a)*dx+(y-b)*dy)/l}}else{const[,,r,a,b,R]=st.rad;T=(X,Y)=>{const px=X-e,py=Y-f,x=v[0]*px+v[2]*py,y=v[1]*px+v[3]*py;return(Math.hypot(x-a,y-b)-r)/Math.max(.01,R-r)}}return{G:st,f:(X,Y)=>premul(stopAt(st,T(X,Y)),ga,add)}};
 const halo=(p,r,closed,ga)=>{const b=x.shadowBlur;if(!(b>1)||V.q&&V.q()==0)return;const c=parse(x.shadowColor);if(c[3]*ga<.05||c[0]+c[1]+c[2]<.15)return;const h=premul(c,ga*.34,1);ribbon(p,r+b*.55,2,()=>h,1,closed)};
 const radGlow=(G,ga,add)=>{const[,,,a,b,R]=G.rad,k=(Math.hypot(m[0],m[1])),k1=Math.hypot(m[2],m[3]),cx=X(a,b),cy=Y(a,b),c0=premul(stopAt(G,0),ga,1),c1=premul(stopAt(G,.38),ga,1);ball(cx,cy,0,R*k,R*k1,4,c1,1.25);ball(cx,cy,3,R*k*.5,R*k1*.5,4,c0,.8);return true};
 const S2=()=>Math.sqrt(Math.abs(m[0]*m[3]-m[1]*m[2]));
 const big=(p)=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<p.length;i+=3){a=Math.min(a,p[i]);b=Math.max(b,p[i]);c=Math.min(c,p[i+1]);d=Math.max(d,p[i+1])}return[a,b,c,d]};
 function doFill(){const md=mode();if(!md)return false;const ga=x.globalAlpha,q=paint(x.fillStyle,ga,md==2),fp=(V.fpk||0)>.5;if(!q)return false;if(q.z)return true;if(!S.length)return true;const v0=nv,i0=ni;
  if(S.length>1){let big1=0;for(const s of S){const b=big(s.p);big1=Math.max(big1,(b[1]-b[0])*(b[3]-b[2]))}if(S.length<6&&big1>2500){const b=S.map(s=>big(s.p));for(let i=0;i<b.length;i++)for(let j=0;j<b.length;j++)if(i!=j&&b[i][0]>=b[j][0]&&b[i][1]<=b[j][1]&&b[i][2]>=b[j][2]&&b[i][3]<=b[j][3])return false}} // 穴あきの面
  for(const s of S){let ok;const b=big(s.p);if(!FD&&(b[1]<-250||b[0]>W+250||b[3]<-300))continue;if(FD)V.fxShape(b);if((b[1]-b[0])>W*.85&&(b[3]-b[2])>H*.6){ok=false}
   else if(s.e){const e=s.e;if(q.G&&q.G.rad)ok=radGlow(q.G,ga);else{const c=q.f(e[0],e[1]);ok=ball(e[0],e[1],0,e[2],e[3],3,c,1);if(ok&&x.shadowBlur>1){const h=parse(x.shadowColor);if(h[0]+h[1]+h[2]>.15)ball(e[0],e[1],0,e[2]+x.shadowBlur*1.1,e[3]+x.shadowBlur*1.1,4,premul(h,ga*.5,1),1)}}}
   else if(fp)ok=false;else{const p=s.p,n=p.length;if(n>=12&&Math.hypot(p[0]-p[n-3],p[1]-p[n-2])<.01)p.length=n-3;ok=slab(p,q.f,md==2);p.push(p[0],p[1],p[2])}
   if(!ok){nv=v0;ni=i0;return false}}return true}
 function doStroke(){const md=mode();if(!md)return false;const ga=x.globalAlpha,q=paint(x.strokeStyle,ga,md==2);if(!q)return false;if(q.z)return true;if((V.fpk||0)>.5)return false;const r=Math.max(.45,x.lineWidth*S2()*.5),v0=nv,i0=ni;
  for(const s of S){let p=s.p;if(p.length<6)continue;const b=big(p);if(!FD&&(b[1]<-300||b[0]>W+300))continue;if(FD)V.fxShape(b);if(dash){const k=S2(),D=dash.map(v=>Math.max(.5,v*k));let di=0,left=D[0],draw=1,seg=[p[0],p[1],p[2]];let off=(x.lineDashOffset||0)*k,sum=D.reduce((a,b)=>a+b,0)*(D.length%2?2:1);off=((off%sum)+sum)%sum;while(off>0){const u=Math.min(off,left);off-=u;left-=u;if(left<=1e-6){di=(di+1)%D.length;left=D[di];draw^=1}}let cnt=0;
     for(let i=3;i<p.length;i+=3){let ax=p[i-3],ay=p[i-2],az=p[i-1];const bx=p[i],by=p[i+1],bz=p[i+2];let l=Math.hypot(bx-ax,by-ay);while(l>left&&cnt++<260){const t=left/l;ax+=(bx-ax)*t;ay+=(by-ay)*t;az+=(bz-az)*t;l-=left;if(draw){seg.push(ax,ay,az);if(!ribbon(seg,r,1,q.f,1,0)){nv=v0;ni=i0;return false}}seg=[ax,ay,az];di=(di+1)%D.length;left=D[di];draw^=1}left-=l;seg.push(bx,by,bz)}if(draw&&seg.length>5)ribbon(seg,r,1,q.f,1,0);continue}
   halo(p,r,s.c,ga);if(!ribbon(p,r,1,q.f,1,s.c)){nv=v0;ni=i0;return false}}return true}
 x.fill=(a,b)=>{if(a instanceof RP){if(mode()&&!a.bad){const back=load(a),ok=doFill();back();if(ok)return}return b?N.fill(a,b):N.fill(a)}if(a!='evenodd'&&doFill())return;replay();a?N.fill(a):N.fill()};
 x.stroke=a=>{if(a instanceof RP){if(mode()&&!a.bad){const back=load(a),ok=doStroke();back();if(ok)return}return N.stroke(a)}if(doStroke())return;replay();N.stroke()};
 x.clip=(a,b)=>{clip=1;if(a instanceof RP)return b?N.clip(a,b):N.clip(a);replay();a?N.clip(a):N.clip()};
 x.fillRect=(a,b,w,h)=>{const md=mode();if(md&&w&&h){const ga=x.globalAlpha,st=x.fillStyle,q=paint(st,ga,md==2);if(q){if(q.z)return;if(FD){const c=[X(a,b),X(a+w,b),X(a,b+h),X(a+w,b+h)],d=[Y(a,b),Y(a+w,b),Y(a,b+h),Y(a+w,b+h)];V.fxShape([Math.min(...c),Math.max(...c),Math.min(...d),Math.max(...d)])}const kx=Math.hypot(m[0],m[1]),ky=Math.hypot(m[2],m[3]),sw=Math.abs(w)*kx,sh=Math.abs(h)*ky;
   if(q.G&&q.G.rad){const R=q.G.rad[5];if(Math.max(R*kx,R*ky)<W*.75&&radGlow(q.G,ga))return}
   else if(!(sw>W*.8&&sh>H*.5)&&Math.min(sw,sh)<230){const along=sw>=sh,lo=Math.max(sw,sh),x0=a,x1=a+w,y0=b,y1=b+h,cx=(x0+x1)/2,cy=(y0+y1)/2,G=q.G;let across=G&&G.lin&&(Math.abs(G.lin[2]-G.lin[0])<Math.abs(G.lin[3]-G.lin[1]))==along; // 幅方向のグラデーション＝ビームの断面
     if(!((V.fpk||0)>.5&&lo<150)){const seg=across?2:G?6:lo>900?6:2,p=[];for(let i=0;i<=seg;i++){const t=i/seg;along?p.push(X(x0+w*t,cy),Y(x0+w*t,cy),0):p.push(X(cx,y0+h*t),Y(cx,y0+h*t),0)}
      const r=Math.min(sw,sh)/2;let ok;if(across){const e=G.stops,mid=premul(stopAt(G,.5),ga,md==2),qr=premul(stopAt(G,.27),ga,1);ok=ribbon(p,r,2,()=>qr,1.6,0)&&ribbon(p,r*.62,2,()=>mid,1.1,0)}else{halo(p,r,0,ga);ok=ribbon(p,Math.max(.5,r),1,q.f,1,0)}if(ok)return}}}}
  // 画面全体を染める光は、傾いた板に描くと端が見えるので、描いた順のまま画面へ直接重ねる
  if(on&&V.fx3&&!clip&&typeof x.fillStyle=='string'&&Math.abs(m[1])+Math.abs(m[2])<.01&&X(a,b)<=2&&X(a+w,b)>=W-2&&Y(a,b)<=2&&Y(a,b+h)>=H-2){const o=x.globalCompositeOperation;if(o=='lighter'||o=='screen'||o=='source-over'){if(room(4,6)){const c=premul(parse(x.fillStyle),x.globalAlpha,o!='source-over'),q=[];for(const[u,v]of[[-1,-1],[1,-1],[-1,1],[1,1]])q.push(vx(0,0,0,0,0,0,u,v,0,5,c,1));quad(q[0],q[1],q[2],q[3])}return}}
  return N.fillRect(a,b,w,h)};
 x.strokeRect=(a,b,w,h)=>{const s0=S,c0=cur;S=[];cur=null;op.rect(a,b,w,h);const ok=doStroke();S=s0;cur=c0;if(!ok)N.strokeRect(a,b,w,h)}}
hook(LY.fx.x);hook(LY.act.x);
V.fxBegin=()=>{FD=V.F&&V.F.on&&V.view.fd>.5?1:0;sof=null;if(P&&(K.a||P.wa||P.at>0||P.hold>0||P.vq))swT=T;stl=FD&&P&&!P.um&&SWEEP.includes(WP[P.w].t)&&T-swT<1&&T>=swT?1:0;if(P){stx=P.x-cam-W/2;sty=GY-P.y+34}V.fxT=null;nv=ni=0;tk=0;zj=0;on=1};
V.fxEnd=()=>{on=0;V.fxMax[0]=Math.max(V.fxMax[0],nv);V.fxMax[1]=Math.max(V.fxMax[1],ni);geo.setDrawRange(0,ni);if(ib.updateRange){ib.updateRange.offset=0;ib.updateRange.count=Math.max(ST,nv*ST);ia.updateRange.offset=0;ia.updateRange.count=Math.max(3,ni)}ib.needsUpdate=true;ia.needsUpdate=true;mesh.visible=ni>0};
V.fxStat=()=>[nv,ni];V.fxMax=[0,0];
// 稲妻は前後にもジグザグさせる
for(const n of['bolt2','zig'])try{const f=eval(n);const w=function(){zj=26;try{return f.apply(this,arguments)}finally{zj=0}};eval(n+'=w')}catch(e){}
// 斬撃：一太刀ごとに面を傾け、手前・奥へ振り抜く
const _sl=drawSLc;drawSLc=function(){if(!on)return _sl.apply(this,arguments);const all=SL;try{for(const s of all){SL=[s];V.fxTilt((s.a1>s.a0?.62:-.5)*(s.rt?.7:1),s.x-cam+s.f*20,s.y);_sl()}}finally{SL=all;V.fxTilt(0)}};

// 残像：四角の寄せ集めではなく、前かがみの人型に
const GP=[[-3,-60,4,-61,9,-56,9,-48,3,-44,-4,-45,-7,-52],[-9,-44,8,-44,10,-30,6,-14,-8,-14,-18,-6,-13,-26],[-9,-15,-1,-15,-6,-1,-13,0,-15,-3],[0,-15,7,-15,12,-7,11,0,5,0,5,-6]];
const _gh=drawGH;drawGH=function(){if(!on)return _gh();g.save();g.globalCompositeOperation='lighter';for(const h of GH){const a=h.l/h.m;g.globalAlpha=a*.42;g.fillStyle=h.k?'#ffb020':'#2a7bff';for(const q of GP){g.beginPath();for(let i=0;i<q.length;i+=2)g.lineTo(h.x-cam+q[i]*(h.f||P.f||1),h.y+q[i+1]);g.closePath();g.fill()}}g.restore();g.globalAlpha=1};

// ---------- 爆発：ゆらぐ火の玉 ----------
const FB=[],fg=new THREE.IcosahedronGeometry(1,12);const NS='float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}float fb(vec3 p,float s,float t){return ns(p*2.6+s+vec3(0.,-t*2.,0.))*.65+ns(p*6.+s*2.-t*3.)*.35;}';for(let i=0;i<7;i++){const mt=new THREE.ShaderMaterial({uniforms:{t:{value:0},s:{value:0},c:{value:new THREE.Color()}},vertexShader:`varying vec3 n,w,p0;uniform float t,s;`+NS+`void main(){float d=fb(position,s,t);vec4 q=modelMatrix*vec4(position*(.66+.62*d),1.);w=q.xyz;p0=position;n=normalize(position);gl_Position=projectionMatrix*viewMatrix*q;}`,
 fragmentShader:`precision highp float;varying vec3 n,w,p0;uniform float t,s;uniform vec3 c;`+NS+`void main(){vec3 v=normalize(cameraPosition-w);float d=fb(normalize(p0),s,t)*.72+ns(normalize(p0)*13.+s-t*4.)*.28,f=max(0.,dot(n,v));float e=(d-.5)*1.7+.5+.22*f-t*.85;if(e<.1)discard;vec3 o=mix(c*.16+vec3(.03),c*.8+vec3(.18,.02,0.),smoothstep(.12,.42,e));o=mix(o,vec3(1.,.58,.16),smoothstep(.42,.68,e));o=mix(o,vec3(1.,.93,.7),smoothstep(.72,1.05,e));float a=smoothstep(.1,.24,e)*smoothstep(1.,.7,t);gl_FragColor=vec4(o*a,a*.92);}`,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});const o=new THREE.Mesh(fg,mt);o.visible=false;o.renderOrder=44;o.frustumCulled=false;V.scene.add(o);FB.push({o,u:mt.uniforms,l:0,m:1})}
V.fire=(x,y,z,r,c,l)=>{const q=FB.reduce((a,b)=>a.l<b.l?a:b);q.x=x;q.y=y;q.z=z;q.r=r;q.S=null;q.l=q.m=l||.55;q.u.c.value.set(c||'#ff5020');q.u.s.value=Math.random()*50};
V.fireFrame=(M,dt)=>{for(const q of FB){q.l-=dt;const v=q.o.visible=q.l>0;if(!v)continue;const t=1-q.l/q.m;q.u.t.value=t;const s=q.r*(.35+.75*(1-Math.pow(1-t,3)))*M.a;q.o.scale.setScalar(s);const w=V.at(q,q.x,q.z,M);q.o.position.set(w[0],q.y+t*q.r*.25,w[1]);q.o.rotation.y=t*1.5}};
})();
