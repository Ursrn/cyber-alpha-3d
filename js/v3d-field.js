// ============================================================================
// Cyber;Alpha 3D — フィールドバトル（前後左右に動ける三人称後方視点）
// 武器13種・敵AI・ボスは「横一列」の計算で動いている。それを捨てずに四方へ広げるため、
//   ・敵や弾は、それぞれ円形フィールド上の本当の位置（fx, fz）を持つ
//   ・毎フレーム、主人公からの「距離」を元コードの横位置 x に直して update を呼ぶ
//   ・update で動いた分（近づく・吹き飛ぶ・突進する）を、その敵の向きに沿ってフィールドへ戻す
// 主人公と狙っている相手を結ぶ線（軸）が、元コードの横方向になる。
// 描画は軸に合わせた座標（主人公が X=0、+X が軸の向き）のままにして、街と床のほうを回す。
// ============================================================================
(function(){'use strict';const V=window.V3D;if(!V||!V.ready)return;
const {cl,mix,LY,U}=V,LS='cyberalpha3d_field',R=640,PI=Math.PI,TAU=PI*2;
const F=V.F={on:0,px:0,pz:0,a:0,c:1,s:0,cam:0,face:0,sx:0,sy:0,tgt:null,sg:1,ghost:0,drag:0,k:0,R};
let want=0;try{want=localStorage.getItem(LS)=='1'?1:0}catch(e){}
const wrapA=a=>{a=(a+PI)%TAU;if(a<0)a+=TAU;return a-PI},ez=(a,b,k)=>a+wrapA(b-a)*k;
const setA=a=>{F.a=a;F.c=Math.cos(a);F.s=Math.sin(a)};
// ∅-PARTS は足場の消失や画面の回り込みを使うので、横移動で戦う
F.ok=()=>!(MYTH&&MI>=8)&&!(BOSS&&BOSS.bk=='god'&&BOSS.gi>=8)&&!(BOSS&&/cube|rs|pn|vy|dd|dl|of/.test(BOSS.k||'')&&BOSS.k!='boss');
const cine=()=>P&&(P.um||P.ucin>0||P.iai||P.js);

// ---------- 座標 ----------
const snap=()=>({px:F.px,pz:F.pz,c:F.c,s:F.s,X:P?P.x:0});
F.dx=o=>(o.fx-F.px)*F.c+(o.fz-F.pz)*F.s;F.dz=o=>-(o.fx-F.px)*F.s+(o.fz-F.pz)*F.c; // 軸に合わせた座標での位置
// 粒や破片は、出た瞬間の位置をフィールドに固定する（相手を変えても振り回されない）
V.at=(o,x,z,M)=>{const b=M.a*(P.x-cam)+M.e-W/2;if(!F.on||!P)return[M.a*(x-cam)+M.e-W/2,z];const S=o.S||(o.S=snap()),r=x-S.X,wx=S.px+S.c*r-S.s*z+(o.ox||0)-F.px,wz=S.pz+S.s*r+S.c*z+(o.oz||0)-F.pz;return[b+M.a*(wx*F.c+wz*F.s),M.a*(-wx*F.s+wz*F.c)]};
V.eAt=(e,M,z)=>{if(!F.on||e.fx==null)return[M.a*(e.x-cam)+M.e-W/2,z||0];return[M.a*(P.x-cam+F.dx(e))+M.e-W/2,M.a*F.dz(e)]};
// 元コードの x にいる「何か」が、どの敵のそばで起きたかを調べ、ずれを返す
const near=(x,pad)=>{let b=null,bd=1e9;for(const e of E){if(e.fx==null)continue;const d=Math.abs(e.x-x)-e.w*.5;if(d<(pad||26)&&d<bd){bd=d;b=e}}return b};
F.off=e=>{const r=e.x-P.x;return[e.fx-(F.px+F.c*r),e.fz-(F.pz+F.s*r)]};
F.shapeOff=xc=>{if(!F.on||!P)return null;const x=xc+cam;if(Math.abs(x-P.x)<46)return null;const e=near(x,20);if(!e||e==F.tgt)return null;return[F.dx(e)-(e.x-P.x),F.dz(e)]};

// ---------- 始める・やめる ----------
function enter(){F.on=1;F.px=0;F.pz=0;setA(P.f>0?-PI/2:PI/2);F.cam=-PI/2;F.face=-PI/2;F.tgt=null;F.sg=1;F.rx=0;for(const e of E){e.fx=null;place(e,1)}for(const l of [EB,IT])for(const b of l)b.fx=null;F.seen=P}
function leave(){F.on=0;for(const e of E)e.fx=null;for(const l of [EB,IT,PT])for(const b of l){b.fx=null;b.S=null;b.ox=b.oz=0}}
F.set=v=>{want=v?1:0;try{localStorage.setItem(LS,want)}catch(e){}if(!want&&F.on)leave();lab()};F.want=()=>want;
const clampR=(o,r)=>{const d=Math.hypot(o.fx,o.fz);if(d>r){o.fx*=r/d;o.fz*=r/d}};
function place(e,init){const r=Math.min(Math.abs(e.x-P.x),760);if(BOSS&&e!=BOSS&&BOSS.fx!=null&&!init&&Math.abs(e.x-BOSS.x)<200){e.fx=BOSS.fx+(Math.random()-.5)*160;e.fz=BOSS.fz+(Math.random()-.5)*160;return}
 let a=F.cam;for(let i=0;i<14;i++){a=e.boss?F.cam+(Math.random()-.5)*.2:F.cam+(Math.random()<.72?(Math.random()-.5)*2:(Math.random()-.5)*TAU);if(e.boss||Math.hypot(F.px+Math.cos(a)*r,F.pz+Math.sin(a)*r)<R-20)break}
 e.fx=F.px+Math.cos(a)*r;e.fz=F.pz+Math.sin(a)*r;if(!e.boss)clampR(e,R-20);e.w8=(Math.random()<.5?-1:1)*(18+Math.random()*34)}

// ---------- 狙う相手 ----------
function target(att,dt){const b=BOSS&&!BOSS.dead&&E.includes(BOSS)?BOSS:null;if(F.ghost>0)F.ghost-=dt;let t=F.tgt;if(t&&(t.dead||!E.includes(t))){F.ghost=.38;F.tgt=t=null}
 if(F.ghost>0&&!b)return;if(b&&(!att||!t||t==b||P.at<=0)){t=b}
 else if(!t||!att||Math.hypot(t.fx-F.px,t.fz-F.pz)>420){let bs=1e9,q=null;const la=att&&(F.sx||F.sy)?F.mv:F.face;for(const e of E){if(e.dead||e.fx==null||e.inv)continue;const d=Math.hypot(e.fx-F.px,e.fz-F.pz),an=Math.abs(wrapA(Math.atan2(e.fz-F.pz,e.fx-F.px)-la)),s=d*(1+an*.45)*(e==t?.72:1);if(s<bs){bs=s;q=e}}t=q}
 if(t!=F.tgt){F.tgt=t;F.fresh=1;if(t&&t!=b)F.sg=P.f}
 if(t){const x=t.fx-F.px,z=t.fz-F.pz,r=Math.hypot(x,z);if(F.fresh&&t==b)F.sg=Math.sign(b.x-P.x)||1;else if(!F.fresh&&!F.keep)F.sg=(x*F.c+z*F.s)<0?-1:1;F.fresh=F.keep=0;if(r>14)setA(Math.atan2(z*F.sg,x*F.sg))}
 else if(!att)setA(F.face+(F.sg<0?PI:0))
 if(!b&&!att&&!(F.ghost>0))setA(F.face+(F.sg<0?PI:0))}

// ---------- 1ステップ：元の update を挟んで座標を直す ----------
const RNGW={s:1,r:1,q:1,f:1,v:1};
const _up=update;update=function(dt){
 if(F.on&&(!want||!F.ok()||!P))leave();if(!F.on&&want&&P&&state=='play'&&F.ok())enter();if(!F.on||state!='play')return _up(dt);if(F.seen!=P){enter()}
 const ci=cine(),k0={l:K.l,r:K.r,ax:K.ax,u:K.u,dn:K.dn,pu:K.pu,pd:K.pd};
 // 入力（カメラから見た向き → フィールドの向き）
 let ix=(K.r?1:0)-(K.l?1:0),iy=(K.u?1:0)-(K.dn?1:0);if(pid!=null){ix=F.tx||0;iy=F.ty||0}let m=Math.hypot(ix,iy);if(m>1){ix/=m;iy/=m;m=1}if(m<.18)m=0;F.sx=m?ix:0;F.sy=m?iy:0;F.m=m;
 const mv=F.cam+Math.atan2(ix,iy);if(m)F.mv=mv;
 const att=!!(K.a||K.x||P.at>0||P.hold>.05||P.burst>0||P.bq||P.bm||P.fl>0||P.buf>0||ci);
 if(!ci)target(att,dt);
 if(!(BOSS&&!BOSS.dead))F.sg=P.f;const f0=F.sg,ta=F.a+(f0<0?PI:0),fd=Math.cos(mv-F.a);
 let pf=P.f;if(!ci){pf=f0; // 元コードの左右の向きは変えない（振っている途中の武器が裏返るため）。体の向きは F.face で回す
  if(att&&(F.tgt||F.ghost>0)){F.face=ez(F.face,ta,1-Math.exp(-dt*26))}else if(m){F.face=ez(F.face,mv,1-Math.exp(-dt*14))}P.f=pf}
 // 敵：距離を x に直す。正面にいない敵は背中側に置き、正面への攻撃が当たらないようにする
 const Px=P.x,wt=WP[P.w].t,gun=RNGW[wt],aa=P.f>0?F.a:F.a+PI;
 for(const e of E){if(e.fx==null)place(e,1);const x=e.fx-F.px,z=e.fz-F.pz;let r=Math.min(860,Math.hypot(x,z));const al=Math.atan2(z,x);let sg;if(e==F.tgt)sg=F.sg;else{const d=Math.abs(wrapA(al-aa)),inC=gun?Math.abs(Math.sin(d))*r<e.w*.5+34&&d<1.4:d<1.25;sg=inC?P.f:-P.f}
  if(e._lk&&Math.abs(x*e._lk[1]-z*e._lk[0])>30+Math.min(e.w,e.h)*.28)r=Math.max(r,(e.w+20)/2+8+1000*dt); // 突進の横をすり抜けた
  if(e._sg&&e._sg!=sg&&e!=F.tgt)for(const k of ['vx','kvx'])if(typeof e[k]=='number')e[k]=-e[k];e._sg=sg;e._ux=r>1?x/Math.max(1,Math.hypot(x,z))*sg:F.c;e._uz=r>1?z/Math.max(1,Math.hypot(x,z))*sg:F.s;e.x=e._x0=P.x+sg*r}
 for(const b of EB){if(b.fx==null)bindB(b);const x=b.fx-F.px,z=b.fz-F.pz,al=x*b._ux+z*b._uz,la=Math.abs(-x*b._uz+z*b._ux),long=b.w>220,hw=(long?Math.min(b.h||20,60):Math.max(14,b.w||14))/2+13;b._al=al;let X=al;if(la>hw&&Math.abs(al)<(b.w||10)/2+44)X=(al<0?-1:1)*((b.w||10)/2+46);b.x=b._x0=P.x+X}
 for(const it of IT){if(it.fx==null)bindI(it);const x=it.fx-F.px,z=it.fz-F.pz,r=Math.hypot(x,z);it._ux=r>1?x/r*P.f:F.c;it._uz=r>1?z/r*P.f:F.s;it.x=it._x0=P.x+P.f*r}
 // 元の計算（横方向の入力だけを渡す）
 if(!ci){K.l=K.r=0;K.u=K.dn=K.pu=K.pd=0;K.ax=att?P.f*Math.max(.001,m):pf*m;
  if(att&&m&&wt=='m'&&Math.cos(mv-ta)<-.6)K.pu=1; // 相手と反対へ倒しながら攻撃で、上斬り
  if(!m)K.ax=0}else{K.ax=m?Math.cos(mv-F.a)*m:0;K.l=K.r=0}
 const snapE=E.map(e=>[e,e.x,e.w]);F.sn=snapE;
 try{_up(dt)}finally{Object.assign(K,k0)}
 if(!P||!F.on)return;
 // 主人公
 const spd=ci?0:Math.abs(P.vx||0),wk=ci?0:(P.vx||0)*dt;let rest=P.x-Px-wk;if(!isFinite(rest))rest=0;let gx=0,gz=0;if(m&&!ci&&P.hp>0){gx=Math.cos(mv)*spd*dt;gz=Math.sin(mv)*spd*dt}
 if(P.dsh>0&&!att&&m&&Math.abs(rest)>2){gx+=Math.cos(mv)*Math.abs(rest);gz+=Math.sin(mv)*Math.abs(rest)}else{gx+=F.c*rest;gz+=F.s*rest}
 const ox=F.px,oz=F.pz,me={fx:F.px+gx,fz:F.pz+gz};clampR(me,R-14);
 // 敵
 for(const e of E){if(e.fx==null){place(e);continue}const d=e.x-e._x0;let ux=e._ux,uz=e._uz;
  // 突進：走り出した向きのまま直進させる（横へよければ当たらない）
  if(isFinite(d)&&Math.abs(d)>330*dt&&Math.abs(d)<70&&!(e.ent>0)&&!(e.fl>0)&&!ci){const sd=Math.sign(d);if(!e._lk||e._lk[2]!=sd)e._lk=[ux*sd,uz*sd,sd];ux=e._lk[0]*sd;uz=e._lk[1]*sd;e.fx+=d*ux;e.fz+=d*uz;
   if(e==F.tgt){const x=e.fx-me.fx,z=e.fz-me.fz,g=(x*e._lk[0]+z*e._lk[1]>0?1:-1)*sd;if(g!=F.sg){F.sg=g;F.keep=1;setA(Math.atan2(z*g,x*g))}}}
  else{e._lk=null;if(d&&isFinite(d)){e.fx+=d*ux;e.fz+=d*uz}}
  if(!e.boss){const x=me.fx-e.fx,z=me.fz-e.fz,r=Math.hypot(x,z)||1,n0=e.w*.5+9;if(r<n0&&!ci){e.fx-=x/r*(n0-r);e.fz-=z/r*(n0-r)}if(!(e.st>0||e.mk>0)&&r>90&&r<600&&e.w8){e.fx+=-z/r*e.w8*dt;e.fz+=x/r*e.w8*dt}
   for(const q of E){if(q==e||q.boss||q.fx==null||!!q.fly!=!!e.fly)continue;const a=e.fx-q.fx,b=e.fz-q.fz,l=Math.hypot(a,b)||1,n=(e.w+q.w)*.6;if(l<n){e.fx+=a/l*(n-l)*.12;e.fz+=b/l*(n-l)*.12}}clampR(e,R-10)}
  else if(!(e.ent>0))clampR(e,R-e.w*.3)}
 F.px=me.fx;F.pz=me.fz;P.x=Px+(F.px-ox)*F.c+(F.pz-oz)*F.s;
 if(!ci)P.vx=P.f*spd;
 for(const b of EB){if(b.fx==null){bindB(b);continue}const d=b.x-b._x0;if(d&&isFinite(d)){b.fx+=d*b._ux;b.fz+=d*b._uz}}
 fan();
 for(const it of IT){if(it.fx==null){bindI(it);continue}const d=it.x-it._x0;if(d){it.fx+=d*it._ux;it.fz+=d*it._uz}}
 const o=snap();for(const l of [PT,DN])for(const p of l)if(!p.S){p.S=o;const s=who(p.x,l==DN?60:24);if(s){const r=s.x-P.x;p.ox=s.fx-(F.px+F.c*r);p.oz=s.fz-(F.pz+F.s*r)}}
 cam=P.x-W/2};
const who=(x,pad)=>{let b=null,bd=1e9;for(const [e,ex,w] of F.sn){if(e.fx==null)continue;const d=Math.min(Math.abs(ex-x),Math.abs(e.x-x))-w*.5;if(d<pad&&d<bd){bd=d;b=e}}return b==F.tgt?null:b};
// 敵弾：撃った敵から主人公への直線に乗せる。横へ動けば外れる
let nb=[];function bindB(b){const s=near(b.x,150)||(BOSS&&BOSS.fx!=null&&!BOSS.dead?BOSS:null),r=b.x-P.x;let ux=F.c,uz=F.s;if(s&&s._ux!=null){const x=s.fx-F.px,z=s.fz-F.pz,l=Math.hypot(x,z);if(l>8){const g=Math.sign(s.x-P.x)||1;ux=x/l*g;uz=z/l*g}}b._ux=ux;b._uz=uz;b.fx=F.px+ux*r;b.fz=F.pz+uz*r;b._x0=b.x;if(b.t=='sh'&&!b.hm&&Math.abs(b.vx)>60)nb.push(b)}
// 上下に散らす弾は、フィールドでは左右の扇に変える
function fan(){if(nb.length>1){const n=nb.length;nb.forEach((b,i)=>{const a=(i-(n-1)/2)*Math.min(.2,1.1/n),c=Math.cos(a),s=Math.sin(a),x=b._ux,z=b._uz;b._ux=x*c-z*s;b._uz=x*s+z*c;const t=Math.max(.35,Math.abs(b.x-P.x)/Math.max(80,Math.abs(b.vx)));b.vy=(P.y-30-b.y)/t})}nb=[]}
function bindI(it){const s=who(it.x,80)||near(it.x,80);let a=null;if(s){it.fx=s.fx+(it.x-s.x)*.6;it.fz=s.fz+(Math.random()-.5)*20}else{const r=it.x-P.x;it.fx=F.px+F.c*r;it.fz=F.pz+F.s*r}clampR(it,R-20);it._x0=it.x}

// ---------- 弾・ビーム・道具を本当の位置に描く ----------
function wrapDraw(o,isIT){return function(){if(!F.on||!V.live||!P)return o.apply(this,arguments);const all=isIT?IT:EB,hf=HF;let first=1;try{for(const b of all){if(b.fx==null)continue;if(isIT)IT=[b];else EB=[b];const x0=b.x,c=isIT?1:b._ux*F.c+b._uz*F.s,s=isIT?0:-b._ux*F.s+b._uz*F.c;V.fxT=[c,s,b.x-cam,P.x-cam+F.dx(b),F.dz(b)];if(!first)HF=[];o.apply(this,arguments);if(first){first=0}b.x=x0}V.fxT=null;if(isIT)IT=[];else EB=[];HF=first?hf:[];if(first)o.apply(this,arguments)}finally{V.fxT=null;if(isIT)IT=all;else EB=all;HF=hf.filter(h=>h.l>0)}}}
drawEB=wrapDraw(drawEB);drawEB2=wrapDraw(drawEB2);drawEB3=wrapDraw(drawEB3);drawIT=wrapDraw(drawIT,1);

// ---------- カメラ（主人公の後ろから） ----------
const dgS=[0,0];V.fdCam=function(dt,play){const v=V.view,big=BOSS&&!BOSS.dead&&(BOSS.bk=='god'||BOSS.w>=170),on=F.on&&play,side=0,ul=on&&(P.um||P.ucin>0);F.k=cl(F.k+((on&&!side)?1:-1)*dt*(side?4:3),0,1);if(!F.on)F.k=0;const e=v.fd=F.k*F.k*(3-2*F.k);if(!F.on||!P){v.fd=0;return}
 if(F.drag>0)F.drag-=dt;const t=F.tgt,mo=F.m||0;if(!PAUSE&&!(F.drag>0)){let w=null,k=0;if(t&&t.fx!=null){const d=Math.hypot(t.fx-F.px,t.fz-F.pz),a=Math.atan2(t.fz-F.pz,t.fx-F.px),q=wrapA(a-F.cam),att=P.at>0||K.a||K.x;if(d>30&&(t.boss||att)){w=a;k=(Math.abs(q)<(t.boss?.12:.3)?.4:t.boss?2.6:1.9)}}
  if(w==null&&mo){const q=wrapA(F.mv-F.cam);if(Math.abs(q)<2.5){w=F.mv;k=.9*mo*Math.min(1,Math.abs(q))}}if(w!=null)F.cam=ez(F.cam,w,1-Math.exp(-dt*k))}
 F.cu=(F.cu||0)+wrapA(F.cam-(F.cu||0)); // 空の絵のために、回った量を足し続ける
 F.zd=(F.zd||230)+((ul?390:big?365:235)-(F.zd||230))*(1-Math.exp(-dt*2));const jy=(GY-P.y),d=F.zd,a=F.cam-F.a+(F.uo=(F.uo||0)+((ul?.62:0)-(F.uo||0))*(1-Math.exp(-dt*3.2))),x=Math.cos(a),z=Math.sin(a),X=P.x-cam-W/2,wy=WP[P.w].t=='y',h=(big?112:104)+(wy?34:0);F.sd=(F.sd||26)+((wy?-74:26)-(F.sd||26))*(1-Math.exp(-dt*3));F.jy=(F.jy||0)+(jy-(F.jy||0))*(1-Math.exp(-dt*9));
 const sd=F.sd;v.eye.set(X-x*d-z*sd,h+F.jy*.75,-z*d+x*sd);v.look.set(X+x*190,(big?128:58)+F.jy*.55,z*190);v.fov2=big?62:56};
let dg=null;const wr=document.getElementById('wrap');const port=()=>matchMedia('(orientation:portrait) and (pointer:coarse)').matches;
document.addEventListener('pointerdown',e=>{if(!F.on||state!='play'||PAUSE||dg||(e.target.closest&&e.target.closest('button,#pad,.bt,input,textarea,a'))||!(e.target==hud||e.target.id=='ctl'||e.target.id=='wrap'||e.target.id=='gl3'))return;dg=e.pointerId;dgS[0]=e.clientX;dgS[1]=e.clientY});
const hud=document.getElementById('c');
document.addEventListener('pointermove',e=>{if(e.pointerId!==dg)return;const dx=e.clientX-dgS[0],dy=e.clientY-dgS[1];dgS[0]=e.clientX;dgS[1]=e.clientY;F.cam+=(port()?dy:dx)*.0075;F.drag=1.6});
['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,e=>{if(e.pointerId===dg)dg=null}));
// スティック：上下も使う
const _pm=pm;pm=function(e){_pm(e);const r=pad.getBoundingClientRect(),q=r.width/2*.62;let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);if(port()){const t=dx;dx=dy;dy=-t}const d=Math.hypot(dx,dy)||1,k=Math.min(1,d/q)/d;F.tx=dx*k;F.ty=-dy*k};

// ---------- フィールド（円形の広場と、まわりの街） ----------
const G3=V.fg=new THREE.Group();G3.matrixAutoUpdate=false;G3.visible=false;V.scene.add(G3);
const bl=V.instMesh(V.box1,V.bdM,150,'iD',4),pr=V.instMesh(V.colorGeo(V.box1.clone(),0),V.neM,260,'iCol',3),gw=V.instMesh(V.colorGeo(V.box1.clone(),1),V.neM,360,'iCol',3),cy=V.instMesh(V.colorGeo((()=>{const q=new THREE.CylinderGeometry(.5,.5,1,14);q.translate(0,.5,0);return q})(),0),V.neM,60,'iCol',3);G3.add(bl,pr,gw,cy);
const wallM=new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color()},uT:U.uT,p:{value:new THREE.Vector2()},e:{value:new THREE.Vector2()},uClip:U.uClip},vertexShader:'varying vec3 v;varying float y;void main(){v=position;y=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`precision highp float;varying vec3 v;varying float y;uniform vec3 c;uniform float uT,uClip;uniform vec2 p,e;void main(){if(y<uClip)discard;float a=atan(v.z,v.x)*${R}.,h=v.y;vec2 q=vec2(a/26.,h/15.);float o=mod(floor(q.y),2.)*.5;vec2 f=abs(fract(q+vec2(o,0.))-.5);float ln=smoothstep(.42,.49,max(f.x,f.y));float d=length(v.xz-p);float nr=smoothstep(230.,30.,d);float b=smoothstep(3.,0.,h)+.35*smoothstep(1.2,0.,abs(h-44.));float s=.05*smoothstep(150.,0.,h)*(.7+.3*sin(h*.5-uT*3.));float bk=1.-.93*smoothstep(-40.,60.,dot(v.xz-p,normalize(e-p+.001)));gl_FragColor=vec4(bk*c*(b*.9+s+nr*(ln*.55+.10)*smoothstep(150.,60.,h)),0.);}`,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor});
const wall=new THREE.Mesh((()=>{const q=new THREE.CylinderGeometry(R,R,150,96,1,true);q.translate(0,75,0);return q})(),wallM);wall.renderOrder=6;wall.frustumCulled=false;G3.add(wall);
let gk='';const m4=new THREE.Matrix4(),h1=n=>hs(n);
function buildG(key){gk=key;const th=V.th,st=th.st,N=th.neon.map(c=>new THREE.Color(c)),WN=th.win.map(c=>new THREE.Color(c)),B0=new THREE.Color(th.body),the=key[0]=='#';for(const o of [bl,pr,gw,cy])o.count=0;wallM.uniforms.c.value.copy(N[1]);
 const P2=(o,r,a,y,w,h,d,c,k,ty)=>V.put(o,Math.cos(a)*r,y,Math.sin(a)*r,w,h,d,c,k,-a+(ty||0));
 const temple=st=='temple'||the;
 if(!temple)[[1190,26,150,120,330,1],[1620,32,210,200,620,2],[2350,32,330,300,1050,3]].forEach(([r,n,w,h0,h2,li])=>{for(let i=0;i<n;i++){const s=i*7.3+li*91,a=(i+(h1(s)-.5)*.35)/n*TAU,b=h1(s+3),q=h1(s+5);if(st=='ruin'&&q<.2)continue;const ww=w*(.7+.5*b),h=(h0+(h2-h0)*Math.pow(q,1.5))*(st=='hall'?.7:1),rr=r+(h1(s+9)-.5)*w*.6;const add=(y,W2,H2,D2,sd)=>{if(bl.count>=150)return;m4.makeRotationY(-a);m4.scale(new THREE.Vector3(D2,H2,W2));m4.setPosition(Math.cos(a)*rr,y,Math.sin(a)*rr);bl.setMatrixAt(bl.count,m4);bl.A.setXYZW(bl.count,D2,H2,W2,sd);bl.count++};
   add(0,ww,h,w*.8,b);if(b>.45&&st!='factory')add(h,ww*.55,h*.25,w*.4,q);
   if(li<3){const c=N[i%3],f=rr-w*.4-3;if(b>.35&&st!='ruin')P2(gw,f,a+(h1(s+2)-.5)*.1,h*.3,3,h*.55,li>1?7:5,c,.8);if(q>.5){P2(pr,rr,a,h,4,60+b*70,4,B0,2);P2(gw,rr,a,h+60+b*70,6,6,6,N[0],.9)}if(st=='factory'&&b>.3){V.put(cy,Math.cos(a)*(rr-w*.5),0,Math.sin(a)*(rr-w*.5),44,160+q*160,44,B0,1.6);V.put(gw,Math.cos(a)*(rr-w*.5),150+q*150,Math.sin(a)*(rr-w*.5),46,5,46,N[0],.7)}}}});
 else for(let i=0;i<20;i++)for(const [r,s] of [[1080,1.1],[1560,1.7]]){const a=(i+(s>1?.5:0))/20*TAU,x=Math.cos(a)*r,z=Math.sin(a)*r,c=N[i%3];V.put(cy,x,0,z,58*s,460*s,58*s,B0,the?2:1.3);V.put(pr,x,0,z,86*s,18,86*s,B0,1.8);V.put(pr,x,460*s-20,z,86*s,24,86*s,B0,1.8);for(let k=0;k<3;k++)V.put(gw,x,80*s+k*130*s,z,61*s,3,61*s,c,.6)}
 for(let i=0;i<32;i++){const a=(i+.5)/32*TAU,q=h1(i*3.7);P2(pr,R+14,a,0,12,5,112,B0,2.6);P2(gw,R+8,a,5,3,1.5,108,N[1],.8);P2(pr,R+370,a,0,26,46,172,B0,2.2);P2(gw,R+356,a,40,2,2.5,164,N[1],.6);if(i%4==0){P2(pr,R+350,a,0,16,240,16,B0,2);P2(pr,R+320,a,236,66,6,10,B0,2);P2(gw,R+300,a,231,28,4,20,WN[1],1.1)}if(q>.55&&!temple){P2(pr,R+410+q*40,a,0,40,30+q*50,60,B0,2);P2(gw,R+389+q*40,a,12,2,18+q*24,34,N[i%3],.6)}}
 for(const o of [bl,pr,gw,cy]){o.instanceMatrix.needsUpdate=true;o.A.needsUpdate=true;o.visible=o.count>0}}
const _bg=V.bgFrame;let was=0;V.bgFrame=function(key,ty,tz){if(!F.on||!P){_bg(key,ty,tz);if(was){was=0;G3.visible=false;V.flO.position.set(0,0,-1900);V.flO.scale.set(1,1,1);V.flM.uniforms.uFd.value=0;V.theM.uniforms.uOf.value=0}return}was=1;
 _bg(key,F.cu||0,-.03);V.city.visible=V.city2.visible=false;V.hideTraffic();if(gk!=key)buildG(key);const x0=P.x-cam-W/2,c=F.c,s=F.s;
 G3.visible=true;G3.matrix.set(c,0,s,x0-(F.px*c+F.pz*s),0,1,0,0,-s,0,c,F.px*s-F.pz*c,0,0,0,1);G3.matrixWorldNeedsUpdate=true;wallM.uniforms.p.value.set(F.px,F.pz);wallM.uniforms.e.value.set(F.px-Math.cos(F.cam)*100,F.pz-Math.sin(F.cam)*100);
 V.flO.position.set(0,0,0);V.flO.scale.set(1,1.7,1);const u=V.flM.uniforms;u.uFd.value=1;u.uTh.value=0;u.uFp.value.set(F.px-x0*c,F.pz-x0*s,c,s);if(key[0]=='#'){u.uBase.value.set(V.th.base);u.uLine.value.set(V.th.line);V.the.visible=true}};
// 専用背景：いつもカメラの正面に置き、回った分だけ絵をずらす
const _ft=V.fpThe;V.fpThe=function(){_ft();if(!F.on||!V.the.visible||!(V.view.fd>.5))return;const a=F.cam-F.a,d=V.D+900,e=V.cam.position;V.the.position.set(e.x+Math.cos(a)*d,V.CY+60,e.z+Math.sin(a)*d);V.the.rotation.y=-a-PI/2;V.theM.uniforms.uOf.value=(F.cu||0)*.5};
// 主人公の体・武器をまとめて回す
const pg=V.plG=new THREE.Group();pg.matrixAutoUpdate=false;V.scene.add(pg);for(const o of V.plL)pg.add(o);
V.fdBody=function(M){if(!F.on||!P){pg.matrix.identity();pg.matrixWorldNeedsUpdate=true;return}const o=cine()?0:wrapA(F.face-F.a-(P.f<0?PI:0)),x=M.a*(P.x-cam)+M.e-W/2;pg.matrix.makeRotationY(-o);const e=pg.matrix.elements;e[12]=x-(e[0]*x);e[13]=0;e[14]=-(e[2]*x);pg.matrixWorldNeedsUpdate=true};

// 敵を描く：モデルは set() が本当の位置へ動かす。絵の敵・ボスは画面内の空いた場所に描き、板ごと本当の位置へ運んでカメラへ向ける
const T1=new THREE.Matrix4(),T2=new THREE.Matrix4(),T3=new THREE.Matrix4();let bills=[];
const nul={x:document.createElement('canvas').getContext('2d'),c:null};nul.c=nul.x.canvas;nul.c.width=nul.c.height=8;
V.fdDraw=function(e,rel,i,f){const x0=e.x,px=P.x;if(!rel){V.to(nul);try{f()}finally{V.to(LY.fx)}return}const n=6;if(!e.boss&&i>=n)return;const sx=e.boss?cam+W/2+F.sg*Math.min(Math.abs(x0-P.x),180):cam-120+(W+240)*(i+.5)/n;e.x=sx;try{f()}finally{e.x=x0}bills.push([e,e.boss?LY.boss.ms[0]:LY.nx.ms[i],sx,e.boss?1e4:(W+240)/n/2])};
const _fr=V.fpFrame;V.fpFrame=function(M){_fr(M);const L=bills;bills=[];const e=V.cam.position;if(!F.on||!(V.view.fd>.5))return;const bill=(m,X0,X,Z,hw)=>{const u=m.material.uniforms,y=Math.atan2(e.x-X,e.z-Z);T1.makeTranslation(X,0,Z);T2.makeRotationY(y);T3.makeTranslation(-X0,0,10);u.uM.value.copy(T1).multiply(T2).multiply(T3);u.uMi.value.copy(u.uM.value).invert();u.uRg.value.set(X0-hw,X0+hw);m.fpOn=1};
 LY.nx.ms.forEach((m,i)=>{if(!L.some(b=>b[1]==m))m.material.uniforms.uRg.value.set(9e5,9e5+1)});for(const [q,m,sx,hw] of L){const w=V.eAt(q,M);bill(m,M.a*(sx-cam)+M.e-W/2,w[0],w[1],hw*M.a)}
 const x=M.a*(P.x-cam)+M.e-W/2;bill(LY.act.ms[0],x,x,0,130)};

// ---------- HUD：体力・ねらい・レーダー ----------
const pv=new THREE.Vector3();const pj=(X,Y,Z)=>{pv.set(X,Y,Z).project(V.cam);return pv.z<1?[(pv.x*.5+.5)*W,(.5-pv.y*.5)*H]:null};
V.fdHud=function(M){if(!F.on||!P||state!='play')return;g.save();
 if(V.view.fd>.4)for(const e of E){if(e.dead||e.fx==null)continue;const q=V.eAt(e,M),hy=GY-(M.d*e.y+M.f),p=pj(q[0],hy+e.h*M.a+12,q[1]);if(p&&!e.boss&&(e.hp<e.mhp||e==F.tgt)){const w=44;g.fillStyle='rgba(0,0,0,.7)';g.fillRect(p[0]-w/2-1,p[1]-3,w+2,6);g.fillStyle=e==F.tgt?'#ff5070':'#c02840';g.fillRect(p[0]-w/2,p[1]-2,w*cl(e.hp/e.mhp,0,1),4)}
  if(e==F.tgt){const c=pj(q[0],hy+e.h*M.a*.5,q[1]);if(c){const s=e.boss?30:15,r=T*1.6;g.strokeStyle=e.boss?'rgba(255,90,110,.75)':'rgba(255,220,120,.85)';g.lineWidth=2;for(let i=0;i<4;i++){g.beginPath();g.arc(c[0],c[1],s,r+i*PI/2,r+i*PI/2+.8);g.stroke()}}}}
 // 当たった数字
 const all=DN;try{for(const d of all){const x=d.x,y=d.y,q=V.at(d,d.x,0,M),p=pj(q[0],GY-(M.d*d.y+M.f),q[1]);if(!p||V.view.fd<.4&&0)continue;d.x=cam+p[0];d.y=p[1];DN=[d];g.save();drawDN();g.restore();d.x=x;d.y=y}}finally{DN=all}
 // レーダー（上がカメラの向き）
 const cx=60,cyy=206,rr=38,k=rr/R;g.globalAlpha=.92;g.fillStyle='rgba(3,8,16,.7)';g.beginPath();g.arc(cx,cyy,rr+4,0,TAU);g.fill();g.strokeStyle='rgba(120,220,255,.6)';g.lineWidth=1;g.stroke();const a=-F.cam-PI/2,ca=Math.cos(a),sa=Math.sin(a),Q=(x,z)=>[cx+(x*ca-z*sa)*k,cyy+(x*sa+z*ca)*k];
 g.strokeStyle='rgba(120,220,255,.22)';g.beginPath();g.arc(cx,cyy,rr*.5,0,TAU);g.stroke();for(const b of EB)if(b.fx!=null){const q=Q(b.fx,b.fz);if(Math.hypot(q[0]-cx,q[1]-cyy)<rr){g.fillStyle='#ffb050';g.fillRect(q[0]-1,q[1]-1,2,2)}}
 for(const e of E){if(e.dead||e.fx==null)continue;const q=Q(e.fx,e.fz),l=Math.hypot(q[0]-cx,q[1]-cyy),n=l>rr?rr/l:1;g.fillStyle=e==F.tgt?'#ffd860':'#ff4060';g.beginPath();g.arc(cx+(q[0]-cx)*n,cyy+(q[1]-cyy)*n,e.boss?5:2.6,0,TAU);g.fill()}
 const q=Q(F.px,F.pz),fa2=F.face+a;g.fillStyle='#7ff4ff';g.beginPath();g.moveTo(q[0]+Math.cos(fa2)*7,q[1]+Math.sin(fa2)*7);g.lineTo(q[0]+Math.cos(fa2+2.5)*5,q[1]+Math.sin(fa2+2.5)*5);g.lineTo(q[0]+Math.cos(fa2-2.5)*5,q[1]+Math.sin(fa2-2.5)*5);g.fill();g.restore()};

// ---------- 切り替えボタン（Hキーでも） ----------
const bt=document.createElement('button');bt.id='v3fd';bt.type='button';function lab(){const ok=!P||F.ok();bt.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">'+(want?'<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>':'<path d="M3 12h18M3 12l4-4M3 12l4 4M21 12l-4-4M21 12l-4 4"/>')+'</svg><span>'+(want?ok?'フィールド':'横移動（このボスのみ）':'横移動')+'</span>';bt.setAttribute('aria-label','動き方：'+(want?'フィールド':'横移動'))}
document.getElementById('wrap').appendChild(bt);bt.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();F.set(!want)});addEventListener('keydown',e=>{if((e.key=='h'||e.key=='H')&&!e.repeat&&state=='play')F.set(!want)});
const cs=document.createElement('style');cs.textContent='#v3fd{position:absolute;z-index:3;right:calc(150px + var(--sr,0px));top:108px;height:40px;padding:0 10px;display:none;align-items:center;gap:6px;background:rgba(4,8,16,.72);border:1px solid rgba(255,216,96,.6);color:#ffe9a8;font:700 13px "Hiragino Sans",system-ui,sans-serif;touch-action:none;cursor:pointer}';document.head.appendChild(cs);
let lk=null;const _ui=V.ui;V.ui=()=>{_ui();const cb=document.getElementById('v3cam'),s=cb.style.display,bs=F.on&&P&&(P.um||P.ucin>0)?'none':s;if(bt.style.display!=bs)bt.style.display=bs;if(F.on&&s!='none')cb.style.display='none';const k=want+'|'+F.ok();if(k!=lk){lk=k;lab()}};lab();
})();
