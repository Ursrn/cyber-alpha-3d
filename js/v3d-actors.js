// ============================================================================
// Cyber;Alpha 3D — 描画エンジン（2/3）：主人公・敵・標準ボスの3Dモデル
// 元の dP / dE / drawBoss の「体を描く部分」の代わりに呼ばれる（V3D.pl / V3D.en / V3D.bs）。
// 呼ばれた時点の2D変換（傾き・回転・縮み）を読み取り、そのまま3Dモデルに反映する。
// モデルは +X が前。腕と脚は関節の位置を毎フレーム計算して、骨の形を2点の間に置く。
// ============================================================================
(function(){'use strict';const V=window.V3D;if(!V||!V.ready)return;
const cl=V.cl,v3=(x,y,z)=>new THREE.Vector3(x,y,z),GEO={};
// 面取りした箱：[w,h,d, x,y,z, 色, em, rx,ry,rz, 面取り]／ 'c'=円柱 's'=球 'k'=円錐
function cbox(w,h,d,b){b=Math.min(b,w*.45,h*.45,d*.45);const s=new THREE.Shape(),x=w/2,y=h/2;s.moveTo(-x+b,-y);s.lineTo(x-b,-y);s.lineTo(x,-y+b);s.lineTo(x,y-b);s.lineTo(x-b,y);s.lineTo(-x+b,y);s.lineTo(-x,y-b);s.lineTo(-x,-y+b);s.closePath();
 const q=new THREE.ExtrudeGeometry(s,{depth:Math.max(.01,d-2*b*.6),bevelEnabled:true,bevelThickness:b*.6,bevelSize:b*.5,bevelOffset:-b*.5,bevelSegments:1,steps:1});q.translate(0,0,-(d-2*b*.6)/2);return q}
// 点列の押し出し（t=厚み, b=縁を斜めに落とす幅。刃は b を大きくする）
function extr(p,t,b){const s=new THREE.Shape();p.forEach((q,i)=>i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1]));s.closePath();const bt=Math.min(t*.48,b),D=Math.max(.02,t-2*bt),q=new THREE.ExtrudeGeometry(s,{depth:D,bevelEnabled:b>0,bevelThickness:bt,bevelSize:b,bevelOffset:-b,bevelSegments:1,steps:1});q.translate(0,0,-D/2);return q}
function build(L){const P0=[],N0=[],C0=[],E0=[],c=new THREE.Color(),m=new THREE.Matrix4(),e=new THREE.Euler();
 for(const a of L){let k='b',o=a;if(typeof a[0]=='string'){k=a[0];o=a.slice(1)}const[w,h,d,x,y,z,col,em,rx,ry,rz,bv]=o;
  let q=k=='p'?extr(w,h,d):k=='b'?(bv===0?new THREE.BoxGeometry(w,h,d):cbox(w,h,d,bv||Math.min(w,h,d)*.22)):k=='c'?new THREE.CylinderGeometry(w/2,d/2,h,12):k=='k'?new THREE.CylinderGeometry(0,w/2,h,d||4):k=='t'?new THREE.TorusGeometry(w/2,h/2,8,28):new THREE.SphereGeometry(.5,16,12);
  if(k=='s')q.scale(w,h,d);if(q.index)q=q.toNonIndexed();if(k=='p'||k=='b'&&bv!==0)q.computeVertexNormals();
  m.makeRotationFromEuler(e.set(rx||0,ry||0,rz||0));m.setPosition(x,y,z);q.applyMatrix4(m);c.set(col);const p=q.attributes.position,n=q.attributes.normal;
  for(let i=0;i<p.count;i++){P0.push(p.getX(i),p.getY(i),p.getZ(i));N0.push(n.getX(i),n.getY(i),n.getZ(i));C0.push(c.r,c.g,c.b);E0.push(em||0)}q.dispose()}
 const g3=new THREE.BufferGeometry();g3.setAttribute('position',new THREE.Float32BufferAttribute(P0,3));g3.setAttribute('normal',new THREE.Float32BufferAttribute(N0,3));g3.setAttribute('color',new THREE.Float32BufferAttribute(C0,3));g3.setAttribute('em',new THREE.Float32BufferAttribute(E0,1));return g3}
V.build=build;
const geo=(k,f)=>GEO[k]||(GEO[k]=build(f()));
const A=v3(),B=v3(),DN=v3(0,-1,0),q0=new THREE.Quaternion();
function bone(m,ax,ay,az,bx,by,bz){A.set(ax,ay,az);B.set(bx,by,bz).sub(A);const l=B.length()||.01;m.position.copy(A);q0.setFromUnitVectors(DN,B.multiplyScalar(1/l));m.quaternion.copy(q0);m.scale.set(1,l,1)}
// 2関節：根元a→先b、長さl1,l2、曲げ方向s。関節の位置を返す
const J=[0,0];function joint(ax,ay,bx,by,l1,l2,s){let dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||.01;const D=Math.min(d,(l1+l2)*.999),a=Math.acos(cl((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1)),t=Math.atan2(dy,dx)+a*s;J[0]=ax+Math.cos(t)*l1;J[1]=ay+Math.sin(t)*l1;return J}
function rig(spec,acc,eye){const r=new THREE.Group(),b=new THREE.Group(),mt=V.chMat({acc,eye});r.add(b);const M={};for(const k in spec){const o=new THREE.Mesh(spec[k],mt);o.frustumCulled=false;b.add(o);M[k]=o}r.visible=false;V.scene.add(r);return{r,b,m:M,mt,yaw:0}}
// 2D変換 → 3D配置
const MX={};function xf(x,y){const t=g.getTransform();MX.x=t.a*x+t.c*y+t.e-(V.padX||0);MX.y=t.b*x+t.d*y+t.f;MX.r=Math.atan2(t.b,t.a);MX.s=Math.hypot(t.a,t.b);MX.sy=Math.hypot(t.c,t.d);return MX}
function place(o,x,y,z){const m=xf(x,y);o.r.visible=true;o.r.position.set(m.x-W/2,GY-m.y,z);o.r.rotation.z=-m.r;o.r.scale.set(m.s,m.sy,m.s)}

// ---------- 主人公 ----------
const K0='#141b2b',K1='#1f2940',K2='#2d3a58',KD='#090c14',MT='#6f819f';
const PG={
 torso:()=>[[13,13,12,0,36,0,K0,0],[15,9,15,.5,41,0,K1,0],[10,6,10,0,28,0,KD,0],[13,4,13,0,25,0,K2,0],[3,9,9,7.2,39,0,K2,0,0,0,-.12],[.8,9,1.4,9,39,0,'#fff',2,0,0,-.12,0],[1,1,12.4,1,45.8,0,'#fff',2,0,0,0,0],[8,1.2,1,0,34,6.5,'#fff',2,0,0,0,0],[8,1.2,1,0,34,-6.5,'#fff',2,0,0,0,0],
  [7,7,6.5,-.5,43,9,K2,0,.25],[7,7,6.5,-.5,43,-9,K2,0,-.25],[7.4,1,1,-.5,46.2,10,'#fff',2,.25,0,0,0],[5,12,9,-8,39,0,KD,0],[1.2,8,1.6,-10.8,39,2.4,'#fff',2,0,0,0,0],[1.2,8,1.6,-10.8,39,-2.4,'#fff',2,0,0,0,0],[5,3,5,.5,47,0,KD,0]],
 head:()=>[[12,12.5,11.5,.6,5.6,0,K1,0,0,0,0,3],[8,5,9,-2.5,10.6,0,K0,0,0,0,.12],[2.2,3.4,10.6,6.3,6.3,0,'#fff',3,0,0,0,.6],[7,2,.8,3.4,6.6,5.8,'#fff',3,0,0,0,0],[7,2,.8,3.4,6.6,-5.8,'#fff',3,0,0,0,0],[4.5,4,8,4.4,1.2,0,KD,0],[1.6,9,1.6,-4,12,5,MT,0,0,0,.5],['c',4.4,1.4,4.4,0,6,6,K2,0,1.57]],
 thigh:()=>[[6.4,1,6.8,0,-.5,0,K0,0,0,0,0,.05],[6.8,.42,7.2,.2,-.46,0,K1,0,0,0,0,.05]],
 shin:()=>[[5.2,1,5.4,0,-.5,0,K1,0,0,0,0,.05],[2.2,.5,5.8,2.4,-.36,0,K2,0,0,0,0,.05],[.7,.5,1.2,3.6,-.4,0,'#fff',2,0,0,0,0]],
 foot:()=>[[10.5,3.6,6,1.8,1.8,0,K2,0],[10.8,.8,6.4,1.8,.4,0,'#fff',2,0,0,0,0]],
 arm:()=>[[5,1,5,0,-.5,0,K0,0,0,0,0,.05]],fore:()=>[[4.6,1,4.6,0,-.5,0,K2,0,0,0,0,.05],[.8,.6,1.2,0,-.5,2.5,'#fff',2,0,0,0,0]],hand:()=>[[4.4,4.4,4.4,0,0,0,KD,0]],
 coat:()=>[[1.2,1,8,0,-.5,0,KD,0,0,0,0,.02],[1.5,.03,8.2,0,-.985,0,'#fff',2,0,0,0,0],[1.4,1,.6,0,-.5,4,'#fff',2,0,0,0,0]]};
let pl=null;const spec=(o,p)=>{const r={};for(const k in o)r[k]=geo(p+k,o[k]);return r};
function mkPl(){const S=spec(PG,'p');return rig({torso:S.torso,head:S.head,t1:S.thigh,t2:S.thigh,s1:S.shin,s2:S.shin,f1:S.foot,f2:S.foot,a1:S.arm,a2:S.arm,b1:S.fore,b2:S.fore,h1:S.hand,h2:S.hand,c1:S.coat,c2:S.coat},'#19e0ff','#7ff4ff')}
const MELEE='mxzkynwl';let crouch=0,tw=0;
V.pl=function(){if(!V.live)return false;if(!pl)pl=mkPl();const x=P.x-cam,y=P.y,f=P.f,air=y<GY-1,m=pl.m,sp=Math.abs(P.vx)/290,wt=WP[P.w].t,mel=MELEE.includes(wt);
 place(pl,x,y,0);const fd=V.F&&V.F.on;if(pl.r.parent!=V.plG&&V.plG)V.plG.add(pl.r);const want=f>0?0:Math.PI;pl.yaw+=(want-pl.yaw)*(fd?1:Math.min(1,dtG*18));pl.b.rotation.y=pl.yaw-Math.sin(pl.yaw+.0)*0-(f>0?.28:-.28)*(1-.4*sp)*(fd?0:1);
 const ac=P.dk?'#d050ff':P.awk>0?'#ffd830':P.ult>0?'#ff3048':P.aur>0?'#c080ff':'#19e0ff';pl.mt.uniforms.uAcc.value.set(ac);pl.mt.uniforms.uEye.value.set(P.dk?'#ff40a0':P.awk>0?'#fff2b0':P.ult>0?'#ff8090':'#7ff4ff');pl.mt.uniforms.uFlash.value=P.inv>0&&!P.um&&!P.js&&!(P.dsh>0)&&Math.floor(T*14)%2?.5:0; // 無敵中は消さずに光らせる
 crouch+=(((P.hold>.3&&mel?1:0)+(P.at>0&&mel?.5:0))-crouch)*Math.min(1,dtG*14);const at=P.at>0?P.at:0;tw+=((at>0&&mel?.55*(at/.18>.5?1:-.4):0)-tw)*Math.min(1,dtG*22);
 const bob=air?0:Math.abs(Math.sin(P.ph))*1.8*sp+Math.sin(T*2.6)*.5*(1-sp),ln=.20*sp*(air?.4:1)+crouch*.16,hy=24+bob-crouch*4,hx0=-1;
 m.torso.position.set(hx0-Math.sin(ln)*-24+0,hy-24,0);m.torso.rotation.set(0,tw,-ln);m.torso.position.x=hx0-Math.sin(ln)*24;m.torso.position.y=hy-24*Math.cos(ln);
 const sx=hx0+Math.sin(ln)*19,sy=hy+Math.cos(ln)*19;m.head.position.set(hx0+Math.sin(ln)*24+.5,hy+24*Math.cos(ln)-1,0);m.head.rotation.set(0,tw*.4,-ln*.35);
 for(let i=0;i<2;i++){const s=i?1:-1,ph=P.ph+(i?Math.PI:0);let fx,fy;if(air){fx=i?7:-9;fy=i?9:2;if(P.vy>0){fx=i?5:-5;fy=i?5:1}}else{fx=Math.sin(ph)*15*sp+(1-sp)*(i?6:-5)+crouch*(i?5:-6);fy=Math.max(0,Math.cos(ph))*9*sp}
  const z=s*4.2,k=joint(hx0,hy,fx,fy+3,12.6,12.6,1),kx=k[0],ky=k[1];bone(m['t'+(i+1)],hx0,hy,z,kx,ky,z*1.1);bone(m['s'+(i+1)],kx,ky,z*1.1,fx,fy+3,z);const F=m['f'+(i+1)];F.position.set(fx,fy,z);F.rotation.z=air?-.45:-Math.max(0,Math.cos(ph))*.5*sp}
 // 武器を持つ手（元の武器の位置 x+8, y-30 に合わせる）
 for(let i=0;i<2;i++){const near=(f>0)==(i==0),z=(f>0?1:-1)*(near?9:-9);let hx=near?9:mel?5:20,hyy=near?30:mel?27:31;if(near&&mel&&at>0){hx=13;hyy=33-8*(1-at/.18)}if(!near&&mel){hx=-4-6*sp+(crouch*8);hyy=25+Math.sin(P.ph)*3*sp}
  if(!mel&&P.mf>0)hx-=3;const e=joint(sx,sy,hx,hyy,10,10.5,-1),ex=e[0],ey=e[1];bone(m['a'+(i+1)],sx,sy,z,ex,ey,z*1.25);bone(m['b'+(i+1)],ex,ey,z*1.25,hx,hyy,z*(near?1:.55));const Hd=m['h'+(i+1)];Hd.position.set(hx,hyy,z*(near?1:.55))}
 for(let i=0;i<2;i++){const s=i?1:-1,a=.18+sp*.85+(air?cl(-P.vy/900,-.3,.8):0)+Math.sin(T*(5+sp*6)+i*1.3)*.09,L=21;bone(m['c'+(i+1)],-6,hy+7,s*4.4,-6-Math.sin(a)*L,hy+7-Math.cos(a)*L,s*(5.2+sp*1.5))}
 V.sh=[sx,sy];V.plPos={x:pl.r.position.x,y:pl.r.position.y,s:pl.r.scale.x,c:ac};return true};

// ---------- 通常の敵 ----------
const D0='#1c1530',D1='#241b3c',D2='#332852',DK='#0c0a14';
const EN={
grunt:{h:48,leg:19,hip:19,sh:36,z:4.5,g:{torso:()=>[[15,18,14,0,31,0,D1,0],[17,7,17,.5,37,0,D2,0],[1,2,12,8.3,33,0,'#fff',2,0,0,0,0],[1,2,12,8.3,28,0,'#fff',2,0,0,0,0],[6,13,10,-9,34,0,D0,0],[1,9,3,-12.3,34,0,'#fff',2,0,0,0,0],[8,7,6,0,39,10.5,D1,0],[8,7,6,0,39,-10.5,D1,0],[8.4,1,6.2,0,42.7,10.5,'#fff',2,0,0,0,0],[8.4,1,6.2,0,42.7,-10.5,'#fff',2,0,0,0,0],
  [12,9,11,1,44,0,D2,0],[2,2.8,10.4,7,44.6,0,'#fff',3,0,0,0,0]],thigh:()=>[[6.5,1,6.5,0,-.5,0,DK,0,0,0,0,.05]],shin:()=>[[5.6,1,6,0,-.5,0,D1,0,0,0,0,.05],[.8,.7,1.4,3,-.5,0,'#fff',2,0,0,0,0]],foot:()=>[[10,3.4,7,1.5,1.7,0,D2,0]],arm:()=>[[5,1,5,0,-.5,0,DK,0,0,0,0,.05]],
  gun:()=>[[17,5,5,7,0,0,DK,0],[8,2.4,2.4,18,.6,0,'#3a4560',0],[2,2.6,2.6,22,.6,0,'#fff',2,0,0,0,0],[4,6,3,2,-4,0,DK,0]]}},
runner:{h:40,leg:17,hip:17,sh:30,z:3.4,lean:.42,g:{torso:()=>[[11,17,10,0,26,0,'#2a2114',0],[12,6,13,.5,32,0,'#4a3b20',0],[.8,9,3,5.8,27,0,'#fff',2,0,0,0,0],[10,8,8.4,2,37,0,'#3a2e1a',0],[2,2.4,8,7,37.4,0,'#fff',3,0,0,0,0],['k',4,13,4,-4,41,0,'#4a3b20',0,0,0,.9],['k',3,11,4,-7,31,4,'#fff',2,0,0,1.1],['k',3,11,4,-7,31,-4,'#fff',2,0,0,1.1]],
  thigh:()=>[[4.8,1,4.8,0,-.5,0,DK,0,0,0,0,.05]],shin:()=>[[3.8,1,4,0,-.5,0,'#3a2e1a',0,0,0,0,.05],[.8,.8,1,2.1,-.5,0,'#fff',2,0,0,0,0]],foot:()=>[[8,2.2,4,2,1.1,0,'#4a3b20',0]],arm:()=>[[3.6,1,3.6,0,-.5,0,DK,0,0,0,0,.05]],gun:()=>[['k',7,26,4,13,0,0,'#fff',2,0,0,-1.57],[7,5,5,0,0,0,DK,0]]}},
tank:{h:68,leg:25,hip:25,sh:50,z:11,g:{torso:()=>[[36,28,30,0,42,0,D1,0,0,0,0,5],[28,10,34,1,52,0,D2,0],[2,12,20,18.4,41,0,'#ff8a20',1,0,0,0,0],[2.4,2,22,18.5,41,0,DK,0,0,0,0,0],[2.4,14,2,18.5,41,3.4,DK,0,0,0,0,0],[2.4,14,2,18.5,41,-3.4,DK,0,0,0,0,0],[15,13,13,0,54,21,D2,0],[15,13,13,0,54,-21,D2,0],[15.4,1.4,13.4,0,60.6,21,'#fff',2,0,0,0,0],[15.4,1.4,13.4,0,60.6,-21,'#fff',2,0,0,0,0],
  [16,11,15,3,62,0,D1,0],[2,3.4,12,11.4,63,0,'#fff',3,0,0,0,0],['c',7,16,8,-13,64,10,DK,0,0,0,.35],['c',7,16,8,-13,64,-10,DK,0,0,0,.35],['c',5,1,5,-15.6,72,10,'#ff6a20',1,0,0,.35],['c',5,1,5,-15.6,72,-10,'#ff6a20',1,0,0,.35]],
  thigh:()=>[[13,1,12,0,-.5,0,DK,0,0,0,0,.05]],shin:()=>[[14,1,14,0,-.5,0,D1,0,0,0,0,.05],[1.2,.7,3,7.3,-.5,0,'#fff',2,0,0,0,0]],foot:()=>[[21,6,16,2,3,0,D2,0]],arm:()=>[[9,1,9,0,-.5,0,DK,0,0,0,0,.05]],gun:()=>[['c',11,26,13,10,0,0,DK,0,0,0,1.57],['c',12,3,12,20,0,0,'#fff',2,0,0,1.57],['c',7,1,7,24,0,0,'#ffb060',1,0,0,1.57],[14,13,13,-2,0,0,D1,0]]}}};
const DRG={body:()=>[['s',34,16,30,0,0,0,D1,0],['s',18,12,18,-1,5,0,D2,0],['t',35,2.2,0,0,0,0,'#fff',2,1.57],['s',8,8,8,14,0,0,DK,0],['s',5.6,5.6,5.6,16.6,0,0,'#fff',3],[4,2,24,-3,-7.5,0,'#fff',2,0,0,0,0],[22,2,2,0,-1,20,DK,0,0,.5],[22,2,2,0,-1,-20,DK,0,0,-.5]],rot:()=>[[30,.8,3,0,0,0,'#9fb4d8',0,0,0,0,0],[3,.8,30,0,0,0,'#9fb4d8',0,0,0,0,0],['c',3,4,3,0,-1.5,0,DK,0],['t',30,.9,0,0,0,0,'#fff',2,1.57]]};
const pool={},used={};V.enBegin=()=>{for(const k in used)used[k]=0};V.enEnd=()=>{for(const k in pool)for(let i=used[k]||0;i<pool[k].length;i++)pool[k][i].r.visible=false};
function take(k,f){const p=pool[k]||(pool[k]=[]),i=used[k]=used[k]||0;used[k]++;return p[i]||(p[i]=f())}
const ZL=e=>-12-((e._z3=e._z3??Math.random())*26);
V.en=function(e){if(!V.live||!(EN[e.k]||e.k=='drone'))return false;const x=e.x-cam,dr=Math.sign(P.x-e.x)||1,wk=T*9+e.x*.05,z=ZL(e),fl=e.fl>0?.7:0;e._y3=(e._y3??(dr>0?0:Math.PI));e._y3+=((dr>0?.0:Math.PI)-e._y3)*Math.min(1,dtG*9);
 if(e.k=='drone'){const o=take('drone',()=>rig(spec(DRG,'dr'),e.c,e.ey)),k=e.w/38;place(o,x,e.y-e.h/2,z);o.b.scale.setScalar(k);o.b.rotation.set(Math.sin(T*2+e.x*.01)*.12,e._y3-(dr>0?.3:-.3),-.16);o.m.rot.position.y=13;o.m.rot.rotation.y=T*34;set(o,e,fl);return true}
 const D=EN[e.k],o=take(e.k,()=>{const s=spec(D.g,'e'+e.k);return rig({torso:s.torso,t1:s.thigh,t2:s.thigh,s1:s.shin,s2:s.shin,f1:s.foot,f2:s.foot,a1:s.arm,a2:s.arm,b1:s.arm,b2:s.arm,g1:s.gun,...(e.k=='grunt'?{}:{g2:s.gun})},e.c,e.ey)}),m=o.m;
 place(o,x,e.y,z);const k=e.h/D.h;o.b.scale.setScalar(k);o.b.rotation.y=e._y3-(dr>0?.3:-.3);const stop=e.st>0||e.mk>0,run=e.k=='runner'?14:e.k=='tank'?9:9,ln=(D.lean||.06)+(stop?-.25:0),hy=D.hip+(stop?0:Math.abs(Math.sin(wk))*1.4);
 m.torso.position.set(-Math.sin(ln)*D.hip*1.0+0,hy-D.hip*Math.cos(ln),0);m.torso.rotation.z=-ln;
 for(let i=0;i<2;i++){const s=i?1:-1,p=wk+(i?Math.PI:0),fx=stop?s*6:Math.sin(p)*run,fy=stop?0:Math.max(0,Math.cos(p))*run*.55,j=joint(0,hy,fx,fy+3,D.leg*.52,D.leg*.52,1),kx=j[0],ky=j[1],z2=s*D.z;bone(m['t'+(i+1)],0,hy,z2,kx,ky,z2);bone(m['s'+(i+1)],kx,ky,z2,fx,fy+2.5,z2);m['f'+(i+1)].position.set(fx,fy,z2);
  const sx=Math.sin(ln)*(D.sh-D.hip),sy=hy+D.sh-D.hip,zz=s*(D.z*2.1),two=e.k!='grunt';let hx=e.k=='tank'?16:e.k=='runner'?11+Math.sin(p)*7:10,hh=e.k=='tank'?D.sh-15:e.k=='runner'?23+Math.cos(p)*3:27;const L=e.k=='tank'?13:9,q=joint(sx,sy,hx,hh,L,L,-1),ex=q[0],ey=q[1];
  bone(m['a'+(i+1)],sx,sy,zz,ex,ey,zz*1.1);const hz=two?zz:s*3.2;bone(m['b'+(i+1)],ex,ey,zz*1.1,hx,hh,hz);if(two||i){const G=m[two?'g'+(i+1):'g1'];G.position.set(hx,hh,two?hz:3);if(e.k=='runner')G.rotation.z=Math.sin(p)*.5}}
 set(o,e,fl);return true};
function set(o,e,fl){if(V.F&&V.F.on&&e.fx!=null){const s=o.r.scale.x,x=V.F.dx(e),z=V.F.dz(e);o.r.position.x=(V.fxX0||0)+x*s;o.r.position.z=z*s;const y=Math.atan2(z,-x);e._yf=e._yf==null?y:e._yf+Math.atan2(Math.sin(y-e._yf),Math.cos(y-e._yf))*Math.min(1,dtG*(e.boss?4:10));o.b.rotation.y=e._yf}const u=o.mt.uniforms;u.uFlash.value=fl;u.uAcc.value.set(e.c||'#ff2a8a');u.uEye.value.set(e.ey||'#ff2222')}

// ---------- 標準ボス（walker / charger / ship） ----------
const Q0='#100d1a',Q1='#1a1528',Q2='#28213c';
const BG={walker:{w:150,h:210,legs:1,g:{torso:()=>[[128,88,84,0,152,0,Q1,0,0,0,0,16],[96,30,96,6,176,0,Q2,0,0,0,0,8],[54,38,50,16,206,0,Q1,0,0,0,0,9],[4,8,42,44,208,0,'#ff3040',1,0,0,0,0],['s',30,30,30,58,146,0,DK,0],['s',23,23,23,64,146,0,'#ff2030',1],['t',42,4,0,60,146,0,'#fff',2,0,1.57],['t',56,2.4,0,58,146,0,'#fff',2,0,1.57],[4,3,80,65,176,0,'#fff',2,0,0,0,0],[4,3,80,65,120,0,'#fff',2,0,0,0,0],
   [54,34,38,0,178,66,Q2,0,0,0,0,7],[54,34,38,0,178,-66,Q2,0,0,0,0,7],[55,3,39,0,195,66,'#fff',2,0,0,0,0],[55,3,39,0,195,-66,'#fff',2,0,0,0,0],['c',16,54,16,34,174,74,DK,0,0,0,1.57],['c',16,54,16,34,174,-74,DK,0,0,0,1.57],['c',11,3,11,62,174,74,'#ff8a40',1,0,0,1.57],['c',11,3,11,62,174,-74,'#ff8a40',1,0,0,1.57],
   [40,60,60,-66,162,0,Q0,0,0,0,0,8],['c',18,46,22,-70,206,20,DK,0,0,0,.3],['c',18,46,22,-70,206,-20,DK,0,0,0,.3],[70,20,64,0,104,0,DK,0]],
   thigh:()=>[[34,1,30,0,-.5,0,Q0,0,0,0,0,.05],[36,.4,33,0,-.4,0,Q1,0,0,0,0,.05]],shin:()=>[[38,1,34,0,-.5,0,Q1,0,0,0,0,.05],[3,.7,8,19,-.5,0,'#fff',2,0,0,0,0],[30,.3,36,4,-.2,0,Q2,0,0,0,0,.05]],foot:()=>[[62,14,44,8,7,0,Q2,0],[4,5,46,38,6,0,'#fff',2,0,0,0,0]]}},
charger:{w:200,h:120,g:{body:()=>[[190,62,84,0,70,0,Q1,0,0,0,0,16],[130,24,92,-10,92,0,Q2,0,0,0,0,8],[64,56,74,112,64,0,Q2,0,0,0,0,14],[5,8,56,144,74,0,'#ff3040',1,0,0,0,0],['k',34,60,4,158,56,24,'#5c5680',0,0,0,-1.57],['k',34,60,4,158,56,-24,'#5c5680',0,0,0,-1.57],['k',26,54,4,150,34,0,'#5c5680',0,0,0,-1.75],
   ...[0,1,2,3,4].flatMap(i=>[['k',30,42,4,-66+i*34,118,0,Q2,0,0,.78,.12],['k',14,30,4,-66+i*34,124,0,'#fff',2,0,.78,.12]]),[180,3,1.6,0,62,43,'#fff',2,0,0,0,0],[180,3,1.6,0,62,-43,'#fff',2,0,0,0,0],[60,12,86,20,48,0,'#ff8a20',1,0,0,0,0],['c',26,26,34,-104,72,20,DK,0,0,0,1.57],['c',26,26,34,-104,72,-20,DK,0,0,0,1.57],['c',22,3,22,-118,72,20,'#ffb050',1,0,0,1.57],['c',22,3,22,-118,72,-20,'#ffb050',1,0,0,1.57]],
   leg:()=>[[20,1,18,0,-.5,0,Q0,0,0,0,0,.05],[4,.7,6,11,-.5,0,'#fff',2,0,0,0,0]],foot:()=>[[34,10,26,4,5,0,Q2,0]]}},
ship:{w:230,h:90,g:{body:()=>[['s',224,54,150,0,0,0,Q1,0],['s',140,46,100,0,-8,0,Q0,0],['s',86,52,70,22,16,0,Q2,0],['s',44,20,56,48,26,0,'#ff3040',1],['t',206,5,0,0,0,0,'#fff',2,1.57],['t',150,2.5,0,0,-16,0,'#fff',2,1.57],[190,5,60,-24,20,0,Q2,0],[80,4,250,-40,4,0,Q2,0,0,0,0,1],[80,2,1.6,-40,7,125,'#fff',2,0,0,0,0],[80,2,1.6,-40,7,-125,'#fff',2,0,0,0,0],['c',22,70,26,-50,2,118,DK,0,0,0,1.57],['c',22,70,26,-50,2,-118,DK,0,0,0,1.57],['c',18,3,18,-87,2,118,'#7fd0ff',1,0,0,1.57],['c',18,3,18,-87,2,-118,'#7fd0ff',1,0,0,1.57],
   ...[-2,-1,0,1,2].map(i=>['s',13,13,13,i*36,-24,0,'#ff2030',1]),['c',40,12,30,0,-32,0,DK,0],['c',26,2,26,0,-39,0,'#fff',2]]}}};
V.bs=function(e){const D=BG[e.bk];if(!V.live||!D)return false;const x=e.x-cam,dr=Math.sign(P.x-e.x)||-1,k=e.w/D.w,o=take('b'+e.bk,()=>{const s=spec(D.g,'b'+e.bk);if(e.bk=='walker')return rig({torso:s.torso,t1:s.thigh,t2:s.thigh,s1:s.shin,s2:s.shin,f1:s.foot,f2:s.foot},e.c,'#f22');if(e.bk=='charger')return rig({body:s.body,l1:s.leg,l2:s.leg,l3:s.leg,l4:s.leg,f1:s.foot,f2:s.foot,f3:s.foot,f4:s.foot},e.c,'#f22');return rig({body:s.body},e.c,'#f22')}),m=o.m;
 const tel=e.bs==1&&Math.floor(T*14)%2;e._y3=e._y3??(dr>0?0:Math.PI);e._y3+=((dr>0?0:Math.PI)-e._y3)*Math.min(1,dtG*4);place(o,x,e.y,-50*k);o.b.scale.setScalar(k);o.b.rotation.set(0,e._y3-(dr>0?.38:-.38),0);
 if(e.bk=='walker'){const a=T*3+e.t0,b=Math.sin(a*2)*2;m.torso.position.y=b;m.torso.rotation.z=-.03+Math.sin(a)*.015;for(let i=0;i<2;i++){const s=i?1:-1,p=a+(i?Math.PI:0),fx=s*10+Math.sin(p)*15,fy=Math.max(0,Math.cos(p))*9,j=joint(-6,104+b,fx,fy+12,52,52,-1),kx=j[0],ky=j[1];bone(m['t'+(i+1)],-6,104+b,s*36,kx,ky,s*40);bone(m['s'+(i+1)],kx,ky,s*40,fx,fy+12,s*40);m['f'+(i+1)].position.set(fx,fy,s*40)}}
 else if(e.bk=='charger'){const fs=e.bs==2?1:.3;m.body.position.y=Math.abs(Math.sin(T*10))*4*fs;m.body.rotation.z=e.bs==2?-.07:0;for(let i=0;i<4;i++){const bx=i<2?66:-62,s=i%2?1:-1,p=T*(e.bs==2?16:6)+i*1.7,fx=bx+Math.sin(p)*22*fs,fy=Math.max(0,Math.cos(p))*14*fs;bone(m['l'+(i+1)],bx,54,s*40,fx,fy+6,s*46);m['f'+(i+1)].position.set(fx,fy,s*46)}}
 else{m.body.position.y=45+Math.sin(T*2)*3;m.body.rotation.set(Math.sin(T*1.3)*.07,0,-.05+Math.sin(T*.9)*.03)}
 set(o,e,e.fl>0?.3:tel?.24:0);return true};
// 武器を握る手：武器モデルの握りの位置（V.grip）へ、肩から腕を伸ばす
const iq=new THREE.Matrix4(),h3=v3(),s3=v3(),dv=v3(),pv3=v3();
function arm(i,hw,z){const m=pl.m;h3.copy(hw).applyMatrix4(iq);s3.set(V.sh[0],V.sh[1],z);dv.subVectors(h3,s3);let d=dv.length()||.01;const k=cl(d/19.5,1,1.45);if(d>29){h3.copy(s3).addScaledVector(dv,29/d);d=29}dv.normalize();const l=10*k,h=Math.sqrt(Math.max(0,l*l-d*d/4));pv3.set(-.7,-1,Math.sign(z)*.7).addScaledVector(dv,-pv3.set(-.7,-1,Math.sign(z)*.7).dot(dv)).normalize();
 const ex=(s3.x+h3.x)/2+pv3.x*h,ey=(s3.y+h3.y)/2+pv3.y*h,ez=(s3.z+h3.z)/2+pv3.z*h;bone(m['a'+i],s3.x,s3.y,s3.z,ex,ey,ez);bone(m['b'+i],ex,ey,ez,h3.x,h3.y,h3.z);m['h'+i].position.copy(h3);const n=1-.38*(V.fpk||0);for(const q of ['a','b'])m[q+i].scale.x=m[q+i].scale.z=n;m['h'+i].scale.setScalar(n)}
V.arms=()=>{const q=V.grip;if(!q||!pl||!pl.r.visible)return;pl.r.updateMatrixWorld(true);iq.copy(pl.b.matrixWorld).invert();h3.copy(q.a).applyMatrix4(iq);const n=h3.z>=0?1:2;const za=n==1?9:-9;arm(n,q.a,za);if(q.b)arm(3-n,q.b,-za)};
V.plM=()=>pl;V.act={rig,spec,bone,joint,place,set,take};
V.hidePl=()=>{if(pl)pl.r.visible=false};
})();
