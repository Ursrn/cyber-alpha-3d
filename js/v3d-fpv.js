// ============================================================================
// Cyber;Alpha 3D — 一人称視点
// ゲームは横一列の面の上で動くので、そのまま前を向くと演出の面が真横になって見えない。
// そこで一人称のあいだだけ、
//   ・絵で描かれた敵・ボス … 1体ずつカメラの方へ向ける（relief の uM）
//   ・敵のまわりの演出     … 敵ごとの板（CARD）に切り出して、カメラへ向ける
//   ・自分の斬撃           … 目の前の板に出す
//   ・弾・ビーム           … 立体の線と球で飛ばす
//   ・前後の位置関係       … 左上の SIDE SCAN（横から見た小窓）で補う
// ============================================================================
(function(){'use strict';const V=window.V3D;if(!V||!V.ready)return;
const {cl,mix,LY}=V,M4=new THREE.Matrix4(),R4=new THREE.Matrix4(),T4=new THREE.Matrix4(),I4=new THREE.Matrix4(),v3=new THREE.Vector3();
const CARDS=[];for(let i=0;i<8;i++){const m=new THREE.ShaderMaterial({uniforms:{t:{value:LY.fx.t},r:{value:new THREE.Vector4()},uA:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'precision highp float;varying vec2 v;uniform sampler2D t;uniform vec4 r;uniform float uA;void main(){vec2 u=mix(r.xy,r.zw,v);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)discard;vec2 e=smoothstep(vec2(0.),vec2(.16,.10),v)*smoothstep(vec2(0.),vec2(.16,.10),1.-v);gl_FragColor=texture2D(t,u)*e.x*e.y*uA;}',
 transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});const o=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);o.frustumCulled=false;o.visible=false;o.renderOrder=58;V.scene.add(o);CARDS.push(o)}
// 弾（立体の線）と敵弾（球）
const bol=V.instMesh(V.colorGeo(new THREE.BoxGeometry(1,1,1),1),V.chMat({}),120,'iCol',3),orb=V.instMesh(V.colorGeo(new THREE.SphereGeometry(.5,12,8),1),V.chMat({}),120,'iCol',3);V.scene.add(bol,orb);const c3=new THREE.Color();
const inst=(I,x,y,z,sx,sy,sz,c,k)=>{if(I.count>=120)return;M4.makeScale(sx,sy,sz);M4.setPosition(x,y,z);I.setMatrixAt(I.count,M4);try{c3.set(/^#|^rgb\(/.test(c)?c:'#ffffff')}catch(e){c3.set('#fff')}I.A.setXYZ(I.count,c3.r*k,c3.g*k,c3.b*k);I.count++};
const EMO='mxzkynwl';let on=0;
V.fpFrame=function(M){const k=V.view.fp,pl=V.plM&&V.plM();const X=x=>M.a*(x-cam)+M.e-W/2,Y=y=>GY-(M.d*y+M.f);
 V.fxM.material.uniforms.uA.value=1-cl(Math.max(k,V.view.fd||0)*1.6-.5,0,1);LY.act.ms[0].material.uniforms.uDp.value=6;
 for(const c of CARDS)c.visible=false;bol.count=orb.count=0;const now=k>.5;
 for(const l of [LY.boss,LY.nx])l.ms.forEach((m,i)=>{m.fpOn=0;const u=m.material.uniforms;u.uM.value.identity();u.uMi.value.identity();u.uRg.value.set(-1e5,1e5)});
 if(pl)for(const n of ['torso','head','t1','t2','s1','s2','f1','f2','c1','c2'])pl.m[n].visible=!now;
 bol.visible=orb.visible=now;if(!now||!P){on=0;return}on=1;
 const eye=V.cam.position,yaw=Math.atan2(eye.x-(eye.x+Math.sin(V.fpf*Math.PI/2)),Math.cos(V.fpf*Math.PI/2)),PW=l=>W+l.pad*2;
 // 絵のボス・敵をカメラへ向ける
 const turn=(m,x,hw)=>{const u=m.material.uniforms;T4.makeTranslation(x,0,-20);R4.makeRotationY(yaw);I4.makeTranslation(-x,0,20);u.uM.value.copy(T4).multiply(R4).multiply(I4);u.uMi.value.copy(u.uM.value).invert();u.uRg.value.set(x-hw,x+hw);m.fpOn=1};
 let ni=0,ci=0;const front=E.filter(e=>!e.dead).sort((a,b)=>Math.abs(a.x-P.x)-Math.abs(b.x-P.x));
 const nxs=[];for(const e of front){const nx=!e.boss&&TY[e.k]&&TY[e.k].nx;if(nx)nxs.push(e);if(e.boss&&!(e.bk=='walker'||e.bk=='charger'||e.bk=='ship'))turn(LY.boss.ms[0],X(e.x),1e4)}
 nxs.slice(0,LY.nx.ms.length).forEach(e=>turn(LY.nx.ms[ni++],X(e.x),Math.max(40,e.w*.9)));if(!nxs.length)LY.nx.ms[0].material.uniforms.uRg.value.set(-1e5,1e5);
 // 演出の板
 const card=(x,y,z,w,h,sx,sy,al,flip,rol,sc,py)=>{ // sc：近い敵の体力バーなどが画面をふさがないよう縮める
  sc=sc||1;if(ci>=CARDS.length)return;const o=CARDS[ci++],u=o.material.uniforms;o.visible=true;o.position.set(x,sc<1?py+(y-py)*sc:y,z);o.rotation.set(0,yaw,rol||0,'YXZ');o.scale.set(w*sc,h*sc,1);const a=(sx-w/2+W/2)/W,b=(sx+w/2+W/2)/W,y0=1-(GY-(sy-h/2))/H,y1=1-(GY-(sy+h/2))/H;u.r.value.set(flip?b:a,y0,flip?a:b,y1);u.uA.value=al};
 const dir=Math.sign(V.fpf)||1;for(const e of front){if((e.x-P.x)*dir<-20)continue;const w=Math.max(150,e.w*(e.boss?2.1:2.6)),h=e.boss?H-4:Math.max(190,e.h*2),x=X(e.x),y=e.boss?GY-H/2:Math.max(h/2-8,Y(e.y-e.h*.55)),d=Math.abs(e.x-P.x);if(d<26&&!e.boss)continue;card(x-dir*Math.min(24,d*.3),y,0,w,h,x,y,.95,0,0,e.boss?1:cl(d/190,.22,1),Y(e.y-e.h*.75))}
 // 自分の斬撃：目の前に斜めに出す
 const t=WP[P.w].t;if(EMO.includes(t)){const px=X(P.x),py=Y(P.y)+36,w=300,h=230;v3.set(eye.x+dir*150,eye.y-8,0);const i0=ci;ci=Math.min(ci,CARDS.length-1);card(v3.x,v3.y,0,w,h,px+dir*105,py,.8,dir<0,-.35)}
 // 弾
 for(const b of B){const dd=Math.abs(b.x-P.x);if(dd<70)continue;const x=X(b.x),L=Math.min(60,dd-60,20+Math.abs(b.vx||0)*.035),d=Math.sign(b.vx)||1,q=cl(Math.abs(b.x-P.x)/260,0,1);inst(bol,x-d*L/2,Y(b.y),mix(dir*10,-6,q),L,Math.max(1,(b.w||3)*.4),Math.max(1,(b.w||3)*.4),b.c||'#fff',1.3)}
 for(const b of EB){if(b.x==null||b.y==null||b.dead||/^(sh|bm|mn|gs|lw|ls|pw|ps)$/.test(b.t))continue; // 丸い弾・ビーム・光の柱は v3d-fx.js が立体で出す
  const s=cl((b.r||b.w||12)*(b.r?1.6:.8),9,46),c=b.c||'#ff3a4c';inst(orb,X(b.x),Math.max(6,Y(b.y)),0,s,s,s,c,1);inst(orb,X(b.x),Math.max(6,Y(b.y)),0,s*.5,s*.5,s*1.05,'#ffffff',1)}
 for(const o of [bol,orb]){o.instanceMatrix.needsUpdate=true;o.A.needsUpdate=true}};
V.fpX=k=>V.the.visible;
// 専用背景のボス戦：背景の面をカメラの正面へ回す
const the=V.the,p0=the.position.clone();V.fpThe=function(){const k=V.view.fp;if(!the.visible)return;if(k<.5){the.position.copy(p0);the.rotation.y=0;return}const f=V.fpf*Math.PI/2,e=V.cam.position,d=V.D+430;the.rotation.y=-f;the.position.set(e.x+Math.sin(f)*d,p0.y,-Math.cos(f)*d)};
// SIDE SCAN：2Dレイヤーをそのまま縮小して重ねる小窓
V.fpHud=function(M){if(!on||!P||state!='play')return;const w=196,h=70,x=16,y=178,sw=620,sh=sw*h/w,px=M.a*(P.x-cam)+M.e,sx=cl(px-sw/2,0,Math.max(0,W-sw)),sy=GY+14-sh;g.save();g.globalAlpha=.9;g.fillStyle='rgba(3,8,16,.72)';g.fillRect(x,y,w,h);g.beginPath();g.rect(x,y,w,h);g.clip();const k=w/sw,Q=(a,b)=>[x+(a-sx)*k,y+(b-sy)*k];
 for(const n of ['boss','nx','fx']){const l=LY[n];if(l.used||n=='fx')try{g.drawImage(l.c,sx+l.pad,sy,sw,sh,x,y,w,h)}catch(e){}}
 const gy=Q(0,GY)[1];g.fillStyle='rgba(120,220,255,.6)';g.fillRect(x,gy,w,1);
 for(const e of E){if(e.dead)continue;const c=Q(M.a*(e.x-cam)+M.e,M.d*e.y+M.f),ew=Math.max(3,e.w*k),eh=Math.max(4,e.h*k),nx=e.boss?!(e.bk=='walker'||e.bk=='charger'||e.bk=='ship'):TY[e.k]&&TY[e.k].nx;if(!nx){g.fillStyle=e.fl>0?'#fff':e.c||'#ff4060';g.fillRect(c[0]-ew/2,c[1]-eh,ew,eh)}}
 const c=Q(px,M.d*P.y+M.f);g.fillStyle='#7ff4ff';g.fillRect(c[0]-3,c[1]-19*M.a*1,6,19*M.a);g.beginPath();g.moveTo(c[0]+P.f*5,c[1]-14);g.lineTo(c[0]+P.f*12,c[1]-10);g.lineTo(c[0]+P.f*5,c[1]-6);g.fill();
 g.restore();g.save();g.strokeStyle='rgba(120,220,255,.55)';g.lineWidth=1;g.strokeRect(x+.5,y+.5,w,h);g.fillStyle='rgba(160,235,255,.9)';g.font='700 8px "Chakra Petch",sans-serif';g.textAlign='left';g.fillText('SIDE SCAN',x+5,y+10);
 // 照準
 const cx=W/2,cy=H/2-6;g.strokeStyle='rgba(200,245,255,.6)';g.beginPath();for(const [a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){g.moveTo(cx+a*6,cy+b*6);g.lineTo(cx+a*12,cy+b*12)}g.stroke();g.restore()};
})();
