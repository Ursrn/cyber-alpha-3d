// ============================================================================
// Cyber;Alpha 3D — 描画エンジン（3/3）：毎フレームの描画・カメラ・破片・雨・設定
// 元の draw() の順番どおりに2D描画関数を呼び、行き先のレイヤーだけを切り替える。
// ============================================================================
(function(){'use strict';const V=window.V3D;if(!V||!V.ready)return;
const {cl,mix,LY,U,D:D3,CY}=V,LS='cyberalpha3d_cam';
// ---------- カメラ ----------
const VIEWS=[{n:'シネマ',yaw:.32,pit:.12,z:.9,fw:.16},{n:'追跡',yaw:.74,pit:.17,z:.80,fw:.62},{n:'横',yaw:0,pit:.03,z:1.0,fw:0},{n:'一人称',yaw:.74,pit:.17,z:.80,fw:.62,fp:1}];
let vi=0;try{vi=+localStorage.getItem(LS)||0}catch(e){}if(!VIEWS[vi])vi=0;
const C={yaw:0,pit:.1,z:1,fw:0,f:1,flat:1,vx:0,idle:0};
function camera(){const dt=cl(dtG||.016,0,.05),v=V.view,play=state=='play'&&P,vw=VIEWS[vi];
 if(play){C.f+=(P.f-C.f)*(1-Math.exp(-dt*1.7));C.vx+=(P.vx/290-C.vx)*(1-Math.exp(-dt*3))}
 const big=BOSS&&!BOSS.dead&&BOSS.w>=300,ov=play&&(P.um||P.ucin>0||P.iai||ifr>0);C.flat+=((ov?.3:big?.62:1)-C.flat)*(1-Math.exp(-dt*5));C.idle+=((play?0:1)-C.idle)*(1-Math.exp(-dt*2));
 const k=1-Math.exp(-dt*3.2);C.yaw+=(vw.yaw-C.yaw)*k;C.pit+=(vw.pit-C.pit)*k;C.z+=(vw.z-C.z)*k;C.fw+=(vw.fw-C.fw)*k;
 const yaw=(C.yaw*C.f+C.vx*.035)*C.flat,i=C.idle;v.yaw=mix(yaw,.42*Math.sin(T*.11),i);v.pit=mix(C.pit*(.45+.55*C.flat),.05+.04*Math.sin(T*.17),i);
 const px=P?P.x-cam-W/2:0,py=P?GY-P.y+40:CY,z=zm||1;let tx=px*(1-1/z),ty=py+(CY-py)/z,d=D3/z*mix(1,C.z,C.flat);
 const fw=C.fw*C.flat;tx=mix(tx,px+C.f*130,fw);ty=mix(ty,Math.max(100,py+52),fw);v.tx=tx;v.ty=ty;v.dist=d*(1+.05*i);
 const s=Math.min(60,shake);v.ox=(Math.random()-.5)*s*.8;v.oy=(Math.random()-.5)*(s*.8+(SHY||0)*.8);v.roll=(Math.random()-.5)*s*.0011-C.vx*.006*C.flat;
 // 一人称：目の位置から向いている方向を見る。必殺技・居合のあいだは外からの視点に戻す
 const want=vw.fp&&play&&!(V.F&&V.F.on)&&!(P.um||P.ucin>0||P.iai||ifr>0||P.js)?1:0;C.fp=cl((C.fp||0)+(want?1:-1)*dt*3.2,0,1);const e=C.fp*C.fp*(3-2*C.fp);v.fp=e;V.fpk=e;
 if(e>0&&P){C.ff=C.ff==null?P.f:C.ff+(P.f-C.ff)*(1-Math.exp(-dt*11));const a=C.ff*Math.PI/2,sn=Math.sin(a),cs=Math.cos(a),bob=P.y>=GY-1?Math.sin(P.ph*2)*1.1*Math.min(1,Math.abs(P.vx)/290):0,ex=px-sn*13,ey=GY-P.y+54+bob;V.fpf=sn;
  const b=BOSS&&!BOSS.dead&&E.includes(BOSS)&&(BOSS.x-P.x)*P.f>0?BOSS:null,up=b?cl((GY-b.y+b.h*.5-ey)/Math.max(140,Math.abs(b.x-P.x)),-.1,.55):-.05;C.up=(C.up||0)+(up-(C.up||0))*(1-Math.exp(-dt*4));
  v.eye.set(ex,ey,2*cs);v.look.set(ex+sn*300,ey+C.up*300,-cs*300)}else{C.ff=P?P.f:1;V.fpf=C.ff}
 if(V.fdCam)V.fdCam(dt,play);V.place()}
// 元コードの「画面上の位置」計算を3Dカメラに合わせる
const pv=new THREE.Vector3(),zs0=zs;zs=function(x,y){if(!V.live)return zs0(x,y);pv.set(x-W/2,GY-y,0).project(V.cam);return[(pv.x*.5+.5)*W,(.5-pv.y*.5)*H]};

// ---------- 粒子：元のPTを奥行きつきで描く ----------
const NP=1400,pp=new Float32Array(NP*3),pc=new Float32Array(NP*4),pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3).setUsage(THREE.DynamicDrawUsage));pg.setAttribute('c',new THREE.BufferAttribute(pc,4).setUsage(THREE.DynamicDrawUsage));
const pm=new THREE.ShaderMaterial({uniforms:{uK:{value:1},uMx:{value:64}},vertexShader:`attribute vec4 c;varying vec4 v;uniform float uK,uMx;void main(){v=c;vec4 q=viewMatrix*modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(uK*fract(c.a)*40./-q.z,1.,uMx);}`,
 fragmentShader:`precision mediump float;varying vec4 v;void main(){vec2 d=abs(gl_PointCoord-.5);float r=max(d.x,d.y);float a=floor(v.a)/100.;gl_FragColor=vec4((v.rgb*1.1+.15)*a*smoothstep(.5,.3,r),0.);}`,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor});
const pts=new THREE.Points(pg,pm);pts.frustumCulled=false;pts.renderOrder=55;V.scene.add(pts);
const cc=new Map(),kc=new THREE.Color();function rgb(s){let r=cc.get(s);if(!r){let a=null;const m=/^rgba?\(([^)]+)/.exec(s);if(m)a=m[1].split(',').slice(0,3).map(v=>+v/255);else{try{kc.set(s);a=[kc.r,kc.g,kc.b]}catch(e){a=[1,1,1]}}if(cc.size>400)cc.clear();cc.set(s,r=a)}return r}
function particles(M){let n=0;const dt=dtG||.016;if(P&&PT)for(const p of PT){if(p.sm)continue;if(n>=NP)break;if(p.z3==null){p.z3=(Math.random()-.5)*14;p.w3=(Math.random()-.5)*Math.min(520,60+Math.hypot(p.vx||0,p.vy||0)*.9)}if(!PAUSE)p.z3+=p.w3*dt;const x=p.x-cam,a=cl(p.l/p.m,0,1),c=rgb(p.c),i=n*3,j=n*4;
  const q=V.at?V.at(p,p.x,p.z3,M):[M.a*x+M.e-W/2,p.z3];pp[i]=q[0];pp[i+1]=Math.max(1,GY-(M.d*p.y+M.f));pp[i+2]=q[1];pc[j]=c[0];pc[j+1]=c[1];pc[j+2]=c[2];pc[j+3]=Math.floor(a*100)+cl((p.s||3)*M.a/40,.02,.98);n++}
 pg.setDrawRange(0,n);pg.attributes.position.needsUpdate=true;pg.attributes.c.needsUpdate=true;pm.uniforms.uK.value=(V.pxK||1)*(1-.6*(V.view.fp||0));pm.uniforms.uMx.value=mix(64,16,V.view.fp||0)}

// ---------- 破片：倒した敵が3Dで砕け散る ----------
const chM=V.chMat({}),chunks=V.instMesh(V.colorGeo(new THREE.BoxGeometry(1,1,1),0),chM,260,'iCol',3),hot=V.instMesh(V.colorGeo(new THREE.BoxGeometry(1,1,1),1),chM,260,'iCol',3);V.scene.add(chunks,hot);const DB=[],m4=new THREE.Matrix4(),eu=new THREE.Euler(),q4=new THREE.Quaternion(),pA=new THREE.Vector3(),sA=new THREE.Vector3();
const RG=[];(function(){for(let i=0;i<8;i++){const m=new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),o=new THREE.Mesh(new THREE.RingGeometry(.93,1,64),m);o.rotation.x=-Math.PI/2;o.visible=false;o.renderOrder=8;V.scene.add(o);RG.push({o,l:0})}})();
V.ring=function(x,y,col,r,z){const q=RG.reduce((a,b)=>a.l<b.l?a:b);q.x=x;q.y=Math.max(2,GY-y);q.r=r;q.S=null;q.l=q.m=.5;q.z=z||0;q.o.material.color.set(col)};
V.boom=function(e,dir){const fd=V.F&&V.F.on&&e.fx!=null,ex0=e.x;if(fd)e={...e,x:P.x+V.F.dx(e),z:V.F.dz(e)};const ez=e.z||0,boss=e.boss,n=boss?90:e.k=='tank'?26:14,w=e.w,h=e.h,cy=GY-e.y+h/2;for(let i=0;i<n;i++){if(DB.length>=250)DB.shift();const s=(boss?9:3)+Math.random()*(boss?26:6);
  DB.push({x:e.x+(Math.random()-.5)*w*.8,y:cy+(Math.random()-.5)*h*.8,z:ez-14+(Math.random()-.5)*w*.6,vx:(dir||0)*(90+Math.random()*260)+(Math.random()-.5)*320,vy:90+Math.random()*(boss?620:380),vz:(Math.random()-.4)*(boss?620:380),a:Math.random()*6,b:Math.random()*6,wa:(Math.random()-.5)*16,wb:(Math.random()-.5)*16,s:[s,s*(.4+Math.random()),s*(.4+Math.random())],l:boss?2.6:1.3,m:boss?2.6:1.3,h:Math.random()<.35,c:e.c||'#ff2a8a'})}
 V.ring(e.x,GY-4,e.c||'#ff2a8a',boss?420:120,ez-14);if(boss)for(let i=0;i<5;i++)V.fire(e.x+(Math.random()-.5)*w*.8,cy+(Math.random()-.5)*h*.7,ez-10+Math.random()*50,90+Math.random()*110,e.c,.7+i*.22);else V.fire(e.x,cy,ez-8,Math.max(w,h)*.85,e.c,.5);flash(e.x,cy,ez+30,e.c||'#ff8040',boss?900:420,boss?2.2:1.2)};
const _hit=hit;hit=function(e,d,dir){const was=e.dead;const r=_hit.apply(this,arguments);if(!was&&e.dead&&V.on&&!e.v3b){e.v3b=1;try{V.boom(e,dir)}catch(x){}}return r};
const CH=new THREE.Color('#241c38'),cT=new THREE.Color();
function debris(M){const dt=PAUSE||hst>0?0:dtG||.016;chunks.count=hot.count=0;for(let i=DB.length-1;i>=0;i--){const d=DB[i];d.l-=dt;if(d.l<=0){DB.splice(i,1);continue}d.vy-=1250*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.a+=d.wa*dt;d.b+=d.wb*dt;if(d.y<d.s[1]*.5){d.y=d.s[1]*.5;d.vy*=-.38;d.vx*=.62;d.vz*=.62;d.wa*=.5;d.wb*=.5}
  const k=Math.min(1,d.l*2.5)*M.a,m=d.h?hot:chunks;q4.setFromEuler(eu.set(d.a,d.b,0));const w=V.at(d,d.x,d.z,M);m4.compose(pA.set(w[0],d.y*M.a,w[1]),q4,sA.set(d.s[0]*k,d.s[1]*k,d.s[2]*k));const n=m.count++;m.setMatrixAt(n,m4);const c=d.h?cT.set(d.c):CH;m.A.setXYZ(n,c.r,c.g,c.b)}
 for(const m of [chunks,hot]){m.instanceMatrix.needsUpdate=true;m.A.needsUpdate=true}
 for(const r of RG){r.l-=dt;r.o.visible=r.l>0;if(r.l>0){const u=1-r.l/r.m,s=r.r*(1-Math.pow(1-u,3))+4;r.o.scale.set(s,s,1);const w=V.at(r,r.x,r.z,M);r.o.position.set(w[0],r.y,w[1]);r.o.material.opacity=(1-u)*.8}}}

// ---------- 動く光（床・建物・キャラを照らす） ----------
const FLs={x:0,y:0,z:0,c:new THREE.Color(),r:1,k:0,l:0};function flash(x,y,z,c,r,k){FLs.x=x;FLs.y=y;FLs.z=z;FLs.c.set(c);FLs.r=r;FLs.k=k;FLs.l=1}V.flash=flash;
const lc=new THREE.Color();function lights(M){const L=U.uL.value,Q=U.uLC.value,off=i=>{L[i].set(0,-9999,0,1);Q[i].set(0,0,0)},X=x=>M.a*(x-cam)+M.e-W/2;if(!P||state!='play'){for(let i=0;i<4;i++)off(i);if(V.heroOn()){const x=W*(scrN=='start'?.3:-.03);L[0].set(x-40,210,190,430);Q[0].set(.75,.8,1.1);L[1].set(x+130,60,-90,300);Q[1].set(.9,.2,.8)}return}
 const pc3=(V.plPos&&V.plPos.c)||'#19e0ff';lc.set(pc3);const at=P.at>0?1:0,ch=cl(P.hold||0,0,1);L[0].set(X(P.x)+P.f*(at?60:10),GY-P.y+34,34,170+at*170+ch*140);Q[0].set(lc.r,lc.g,lc.b).multiplyScalar(.5+at*.9+ch*.7);
 if(P.mf>0||P.bm||P.bq){lc.set(WP[P.w].t=='s'?'#ffb060':'#a0f0ff');L[1].set(X(P.x)+P.f*90,GY-P.y+32,30,P.bm||P.bq?800:360);Q[1].set(lc.r,lc.g,lc.b).multiplyScalar(1.5)}else off(1);
 const b=BOSS&&!BOSS.dead&&E.includes(BOSS)?BOSS:null;if(b){let c=b.c||'#ff3040';if(b.bk=='god'&&GODS[b.gi])c=GODS[b.gi].col;lc.set(c);const w=V.eAt(b,M,0);L[2].set(w[0],GY-b.y+b.h*.5,w[1]+90,Math.max(420,b.w*2.2));Q[2].set(lc.r,lc.g,lc.b).multiplyScalar(.55+(b.fl>0?.5:0)+.1*Math.sin(T*5))}
 else if(EB.length){const q=EB[EB.length-1];lc.set(q.c&&/^#/.test(q.c)?q.c:'#ff4060');const w=V.eAt(q,M,20);L[2].set(w[0],GY-q.y,w[1],220);Q[2].set(lc.r,lc.g,lc.b).multiplyScalar(.7)}else off(2);
 if(FLs.l>0){FLs.l-=(dtG||.016)*3.2;const k=Math.max(0,FLs.l);L[3].set(X(FLs.x),FLs.y,FLs.z,FLs.r);Q[3].set(FLs.c.r,FLs.c.g,FLs.c.b).multiplyScalar(FLs.k*k*k)}
 else if(shake>14&&fa+fb>.1){L[3].set(X(P.x)+P.f*140,120,60,900);Q[3].set(.9,.8,1).multiplyScalar(Math.min(1.4,shake*.04))}else off(3)}

// ---------- 雨・火の粉 ----------
const NR=520,rg=new THREE.BufferGeometry(),ra=new Float32Array(NR*6),rs=new Float32Array(NR*8);for(let i=0;i<NR;i++){const a=Math.random(),b=Math.random(),c=Math.random(),s=.6+Math.random()*.7;for(let k=0;k<2;k++){const j=i*2+k;ra[j*3]=a;ra[j*3+1]=b;ra[j*3+2]=c;rs[j*4]=k;rs[j*4+1]=s;rs[j*4+2]=Math.random();rs[j*4+3]=i/NR}}
rg.setAttribute('position',new THREE.BufferAttribute(ra,3));rg.setAttribute('s',new THREE.BufferAttribute(rs,4));
const rm=new THREE.ShaderMaterial({uniforms:{uT:U.uT,uX:{value:0},uA:{value:1},uC:{value:new THREE.Color('#a8c8f0')},uE:{value:0}},vertexShader:`attribute vec4 s;uniform float uT,uX,uA,uE;varying float v;void main(){vec3 p;float t=uE>.5?-uT*(.05+.05*s.y):uT*(1.5+s.y*.7);p.x=(fract(position.x-uX/1900.-(uE>.5?-uT*.012:uT*.06))-.5)*1900.;p.y=fract(position.y-t)*620.;p.z=mix(-760.,300.,position.z);
 if(uE>.5){p.x+=sin(uT*1.3+position.y*40.)*16.+s.x*2.4;p.y+=s.x*2.4;}else{p.y+=s.x*(17.+9.*s.y);p.x+=s.x*2.5;}v=step(s.w,uA)*(uE>.5?.9*(.5+.5*sin(uT*5.+position.x*90.)):.30)*(s.x>.5?.25:1.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:`precision mediump float;varying float v;uniform vec3 uC;void main(){gl_FragColor=vec4(uC*v,0.);}`,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor});
const rain=new THREE.LineSegments(rg,rm);rain.frustumCulled=false;rain.renderOrder=40;V.scene.add(rain);
function weather(){const th=V.th;if(!th||V.the.visible){rain.visible=false;return}const e=th.ember&&!(th.rain>.4);rain.visible=e||th.rain>0;rm.uniforms.uE.value=e?1:0;rm.uniforms.uA.value=e?.22:th.rain;rm.uniforms.uX.value=cam%190000;rm.uniforms.uC.value.set(e?th.neon[0]:'#a8c8f0')}

// ---------- 影 ----------
const shG=new THREE.CircleGeometry(1,28),shM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'precision mediump float;varying vec2 v;void main(){gl_FragColor=vec4(0.,0.,0.,.62*smoothstep(1.,.25,length(v)));}'}),shI=new THREE.InstancedMesh(shG,shM,40);shI.frustumCulled=false;shI.renderOrder=-40;V.scene.add(shI);
function shadows(M){let n=0;const add=(x,y,w,z)=>{if(n>=40)return;const hgt=Math.max(0,GY-y),k=1/(1+hgt*.006);m4.makeRotationX(-Math.PI/2);const s=w*M.a*(.8+.2*k);m4.scale(sA.set(s,s*.55,1));m4.setPosition(M.a*(x-cam)+M.e-W/2,1.2,z);shI.setMatrixAt(n++,m4)};if(P&&state=='play'){add(P.x,P.y,21,0);for(const e of E)if(!e.dead){const f=V.F&&V.F.on&&e.fx!=null;add(f?P.x+V.F.dx(e):e.x,e.y,e.w*(e.boss?.62:.75),f?V.F.dz(e)*M.a:e.boss?-40:-22)}}shI.count=n;shI.instanceMatrix.needsUpdate=true}

// ---------- ホーム画面：主人公が武器を持って立つ（武器は数秒ごとに持ちかえる） ----------
const HERO=[['m',0,-.95,{c:'#2a7bff',ch:1,two:1}],['s',0,-.12,{}],['r',0,-.1,{}],['q',0,-.08,{rpm:.35,heat:0,od:0,spin:0}],['v',0,-.1,{}],['x',0,-1.15,{c1:'#b060ff'}],['z',0,-.5,{}],['k',0,-1.9,{look:{edge:.8,gears:4,spin:3,open:0,white:0}}],['l',0,-.62,{dep:0,gl:.4}]];
let hP=null;V.heroOn=()=>state!='play'&&typeof scrN!='undefined'&&(scrN=='title'||scrN=='start');
function hero(){const i=Math.floor(T/6)%HERO.length,h=HERO[i],u=(T%6)/6,p0=P;if(!hP)hP={x:0,y:GY,vx:0,vy:0,f:1,w:0,ph:0,hold:0,at:0,mf:0,rl:0,cd:0,inv:0,dk:0,awk:0,ult:0,aur:0,vb:0};
 try{P=hP;const st=scrN=='start',S=2.6,f=st?-1:1;LY.act.begin();V.to(LY.act);V.padX=0;g.translate(W*(st?.80:.47),GY-GY*S);g.scale(S,S);P.x=cam;P.f=f;P.w=WP.findIndex(w=>w.t==h[0]);V.pl();if(h[0]=='q')h[3].spin=T*3;const e=Math.min(1,u*9);
  if(h[0]=='z'){V.wp('z',f*3,GY-27,-.9,f,{far:1,sc:.95});V.wp('z',f*10,GY-29,h[2],f,{sc:1})}else V.wp(h[0],f*8,GY-30-(1-e)*4,h[2]-(1-e)*.7,f,h[3]);V.arms()}finally{P=p0;reset();LY.act.used=0}}

// ---------- 1フレーム ----------
const reset=()=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.shadowBlur=0;g.filter='none'};
const same=(l,M)=>{if(!l.used){l.begin();l.x.setTransform(M.a,M.b,M.c,M.d,M.e+l.pad,M.f)}V.padX=l.pad;V.to(l)};
let errs=0;const tr=(f,n)=>{try{return f()}catch(e){if(errs++<8)console.error('v3d '+n,e)}};
V.draw=function(){V.live=1;V.hidePl();V.enBegin();V.wpBegin();camera();
 const key=V.bgKey();if(key[0]=='#'){LY.back.begin();V.to(LY.back);glow('#000',0);tr(bg,'bg');reset()}
 V.bgFrame(key,V.view.yaw,V.view.pit);
 LY.fx.begin();V.fxBegin();V.to(LY.fx);glow('#000',0);if(!(V.F&&V.F.on))tr(tcamApply,'cam'); // フィールドでは絵の拡大をせず、カメラ自体を動かす
  const M=g.getTransform();V.fxX0=P?M.a*(P.x-cam)+M.e-W/2:0;
 if(V.heroOn())tr(hero,'hero');else if(P){
  const fd=V.F&&V.F.on&&V.view.fd>.5;let sl=0;for(const e of E){const rel=V.model&&V.model(e)?0:e.boss?!(e.bk=='walker'||e.bk=='charger'||e.bk=='ship'):TY[e.k]&&TY[e.k].nx;same(rel?(e.boss?LY.boss:LY.nx):LY.fx,M);if(rel&&e.boss)LY.boss.dp.value=cl(e.w*.34,30,84)*M.a;V.fxLive(0);if(fd){V.fdDraw(e,rel,sl,()=>tr(()=>dE(e),'dE'));if(rel&&!e.boss)sl++}else tr(()=>dE(e),'dE')}
  V.padX=0;V.to(LY.fx);V.fxLive(1); // 敵の体力バーなどは絵のまま
  for(const b of B){g.strokeStyle=b.c;g.lineWidth=b.w;glow(b.c,10);g.globalAlpha=.9;g.beginPath();g.moveTo(b.x-cam-b.vx*.035,b.y-b.vy*.035);g.lineTo(b.x-cam,b.y);g.stroke();g.globalAlpha=1}glow('#000',0);
  aura();gcharge();
  if(1){same(LY.act,M);tr(dPR,'dPR');tr(V.arms,'arms');V.to(LY.fx)}
  armDraw();drawSL();drawGH();drawFR();drawBM();drawIT();drawEB();drawUX();glow('#000',0);
  for(const p of PT)if(p.sm){g.globalAlpha=Math.max(0,p.l/p.m)*.35;g.fillStyle=p.c;g.beginPath();g.arc(p.x-cam,p.y,p.s,0,6.3);g.fill()}g.globalAlpha=1;
  V.fxLive(0);if(!(V.F&&V.F.on))drawDN()}
 V.fxEnd();
 V.enEnd();V.wpEnd();V.fdBody&&V.fdBody(M);tr(()=>V.fpFrame(M),'fp');tr(V.fpThe,'fpThe');particles(M);debris(M);V.fireFrame(M,PAUSE||hst>0?0:dtG||.016);lights(M);shadows(M);weather();V.pxK=(V.R_h||H)/2/Math.tan(35*Math.PI/360);tr(()=>V.render(),'render');
 // ここからUI（透明なキャンバス。3Dの上に重なる）
 V.to(null);reset();g.clearRect(0,0,W,H);
 if(fa>.01){g.fillStyle='rgba(255,200,120,'+Math.min(.5,fa*.8)+')';g.fillRect(0,0,W,H)}
 if(fb>.01){g.fillStyle='rgba(120,180,255,'+Math.min(.6,fb*.8)+')';g.fillRect(0,0,W,H)}
 tr(()=>V.fpHud(M),'fpHud');if(V.fdHud)tr(()=>V.fdHud(M),'fdHud');iaiOverlay();V.ui();V.live=0};
V.on=1;

// ---------- カメラ切り替えボタン（Cキーでも） ----------
const bt=document.createElement('button');bt.id='v3cam';bt.type='button';const lab=()=>{bt.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/></svg><span>'+VIEWS[vi].n+'</span>';bt.setAttribute('aria-label','視点：'+VIEWS[vi].n)};lab();
document.getElementById('wrap').appendChild(bt);const next=()=>{vi=(vi+1)%VIEWS.length;try{localStorage.setItem(LS,vi)}catch(e){}lab()};V.next=next;V.setView=i=>{vi=i;lab()};
bt.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();next()});addEventListener('keydown',e=>{if((e.key=='v'||e.key=='V')&&!e.repeat&&state=='play')next()});
const st=document.createElement('style');st.textContent='#v3cam{position:absolute;z-index:3;right:calc(150px + var(--sr,0px));top:62px;height:40px;padding:0 10px;display:none;align-items:center;gap:6px;background:rgba(4,8,16,.72);border:1px solid rgba(190,230,255,.55);color:#d8f2ff;font:700 13px "Hiragino Sans",system-ui,sans-serif;touch-action:none;cursor:pointer}#c{position:relative;background:transparent!important}#gl3{pointer-events:none}#menu.ST{background:radial-gradient(ellipse at 50% 42%,rgba(10,4,30,.10),rgba(2,1,8,.5) 96%)!important}#menu.ST #tbg{opacity:.16}#menu[data-s=title]{background:linear-gradient(90deg,rgba(2,1,8,.35),rgba(2,1,8,.05) 60%)!important}#menu[data-s=title] #tbg{background:none}#menu[data-s=title] #tbg .cl,#menu[data-s=title] #tbg .sky,#menu[data-s=title] #tbg .fog{display:none}#menu[data-s=title] #tbg .vig{opacity:.5}';document.head.appendChild(st);
V.ui=()=>{const s=state=='play'&&P&&!document.body.classList.contains('inMenu')?'flex':'none';if(bt.style.display!=s)bt.style.display=s};
})();
