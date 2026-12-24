// ============================================================================
// Cyber;Alpha 3D — 描画エンジン（1/3）：座標・レイヤー・シェーダー・街
// ゲームの中身（当たり判定・敵AI・ステージ・武器・BGM）は index.html の元コードのまま。
// ここは「見た目」だけを three.js の3D空間に置きかえる。
//
// 座標：元のゲーム画面の (xc, yc) → 3D の X = xc - W/2, Y = GY - yc（地面が 0）, Z = 手前が＋。
//       カメラを正面に置くと z=0 の面が元の画面とぴったり重なる（D3 の距離）。
// レイヤー（どれも元の2D描画をそのまま受けるキャンバス）：
//   hud   … 画面に貼りつくUI（#c のまま、透明で最前面）
//   fx    … 斬撃・弾・光などの演出。z=0 の面＋地面より下は床に折り曲げて表示
//   act   … プレイヤーの武器。厚み6の立体として押し出す
//   boss  … ボス。厚みのある立体として押し出す（RELIEF_FS）
//   nx    … 追加の敵。同上
//   back  … 専用背景を持つボス戦（THEATRE）の背景
// ============================================================================
(function(){'use strict';
if(!window.THREE)return;
const V=window.V3D={on:0,err:0};
THREE.ColorManagement.enabled=false;
const FOV=35,D3=H/2/Math.tan(FOV*Math.PI/360),CY=GY-H/2;
const hudCv=cv,hudG=g;
const TWO=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,h1=n=>hs(n);
V.D=D3;V.CY=CY;V.cl=cl;V.mix=mix;
const wrapE=document.getElementById('wrap');
const glc=document.createElement('canvas');glc.id='gl3';glc.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
wrapE.insertBefore(glc,hudCv);hudCv.style.position='relative';hudCv.style.background='transparent';
let R;try{R=new THREE.WebGLRenderer({canvas:glc,antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false})}catch(e){glc.remove();return}
if(!R.capabilities.isWebGL2){R.dispose();glc.remove();return}
R.outputColorSpace=THREE.LinearSRGBColorSpace;R.toneMapping=THREE.NoToneMapping;R.autoClear=false;R.setPixelRatio(1);
glc.addEventListener('webglcontextlost',e=>{e.preventDefault();V.on=0});
glc.addEventListener('webglcontextrestored',()=>{V.on=1});
const S3=V.scene=new THREE.Scene(),cam3=V.cam=new THREE.PerspectiveCamera(FOV,W/H,8,9000),vcam=new THREE.PerspectiveCamera(FOV,W/H,8,9000);
S3.matrixWorldAutoUpdate=true;

// ---------- 2Dレイヤー ----------
function layer(name,opaque,pad){pad=pad||0;const c=document.createElement('canvas');c.width=W+pad*2;c.height=H;const x=c.getContext('2d',{alpha:!opaque});
 const t=new THREE.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;t.premultiplyAlpha=!opaque;t.wrapS=opaque?THREE.MirroredRepeatWrapping:THREE.ClampToEdgeWrapping;
 return{name,c,x,t,pad,used:0,begin(){x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.shadowBlur=0;x.filter='none';if(!opaque)x.clearRect(0,0,c.width,H);this.used=1;t.needsUpdate=true}}}
const LY=V.LY={fx:layer('fx'),act:layer('act'),boss:layer('boss',0,170),nx:layer('nx',0,170),back:layer('back',1)};
// 以後の2D描画の行き先を切り替える（元コードは g / cv をそのまま使う）
V.to=l=>{if(l){g=l.x;cv=l.c}else{g=hudG;cv=hudCv}};

// ---------- 共有uniform ----------
const U=V.U={uT:{value:0},uL:{value:[0,1,2,3].map(()=>new THREE.Vector4(0,0,0,1))},uLC:{value:[0,1,2,3].map(()=>new THREE.Vector3())},
 uFog:{value:new THREE.Color()},uSky:{value:new THREE.Color()},uGnd:{value:new THREE.Color()},uRim:{value:new THREE.Color()},uFogD:{value:.00042},uClip:{value:-1e5}};
const LIGHT=`uniform vec4 uL[4];uniform vec3 uLC[4];uniform vec3 uFog,uSky,uGnd,uRim;uniform float uFogD,uT,uClip;
vec3 pl(vec3 p,vec3 n){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec3 d=uL[i].xyz-p;float r=length(d)/uL[i].w;float k=max(0.,1.-r);s+=uLC[i]*k*k*(.35+.65*max(0.,dot(n,d/max(1.,length(d)))));}return s;}
float hsh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`;
V.LIGHT=LIGHT;

// ---------- キャラクター・小物のマテリアル（頂点色＋発光。em: 0=面 1=発光(固有色) 2=アクセント色 3=目の色） ----------
const CH_VS=`attribute vec3 color;attribute float em;varying vec3 vC,vN,vP;varying float vE;
#ifdef USE_INSTANCING
attribute vec3 iCol;
#endif
void main(){vC=color;vE=em;vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
 p=instanceMatrix*p;n=mat3(instanceMatrix)*n;vC*=iCol;
#endif
 vN=normalize(mat3(modelMatrix)*n);vec4 w=modelMatrix*p;vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const CH_FS=`precision highp float;varying vec3 vC,vN,vP;varying float vE;uniform vec3 uAcc,uEye;uniform float uFlash,uDim,uA;${LIGHT}
void main(){if(vP.y<uClip)discard;vec3 n=normalize(vN),v=normalize(cameraPosition-vP);if(dot(n,v)<0.)n=-n;vec3 c;
 if(vE>.5){c=vE>2.5?uEye:vE>1.5?uAcc:vC;c=c*1.25+.18*pow(max(0.,dot(n,v)),3.);}
 else{float k=max(0.,dot(n,normalize(vec3(-.35,.8,.55))));vec3 hemi=mix(uGnd,uSky,n.y*.5+.5);
  c=vC*(.55+hemi*1.5+k*1.15)+vC*pl(vP,n)*1.7;float rim=pow(1.-max(0.,dot(n,v)),2.6);c+=(uRim*.55+uAcc*.25)*rim*(.4+.6*max(0.,n.y+.4));
  vec3 h=normalize(v+normalize(vec3(-.35,.8,.55)));c+=vec3(.55,.65,.8)*pow(max(0.,dot(n,h)),38.)*.7;}
 c=mix(c,vec3(1.),uFlash);float f=1.-exp(-pow(max(0.,length(vP-cameraPosition)-700.)*uFogD,1.4));c=mix(c,uFog,f*(vE>.5?.6:1.));gl_FragColor=vec4(c*uDim,uA);}`;
V.chMat=(o)=>{o=o||{};return new THREE.ShaderMaterial({vertexShader:CH_VS,fragmentShader:CH_FS,side:o.ds?THREE.DoubleSide:THREE.FrontSide,transparent:!!o.tr,uniforms:Object.assign({uAcc:{value:new THREE.Color(o.acc||'#19e0ff')},uEye:{value:new THREE.Color(o.eye||'#19e0ff')},uFlash:{value:0},uDim:{value:1},uA:{value:1}},U)})};

// ---------- 演出の面（z=0。地面より下は床へ折り曲げる） ----------
const zOf=yc=>yc<=GY?0:D3*(1-CY/(CY+(yc-GY)));
(function(){const rows=[0,GY];for(let i=1;i<=12;i++)rows.push(GY+(H-GY)*i/12);const p=[],uv=[],ix=[],cols=9;
 rows.forEach((yc,r)=>{const z=zOf(yc),k=(D3-z)/D3;for(let c=0;c<cols;c++){const xc=W*c/(cols-1);p.push((xc-W/2)*k,yc<=GY?GY-yc:.6,z);uv.push(xc/W,1-yc/H)}});
 for(let r=0;r<rows.length-1;r++)for(let c=0;c<cols-1;c++){const a=r*cols+c;ix.push(a,a+cols,a+1,a+1,a+cols,a+cols+1)}
 const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));q.setIndex(ix);
 const m=new THREE.ShaderMaterial({uniforms:{t:{value:LY.fx.t},uE:{value:1},uA:{value:1}},vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`precision highp float;varying vec2 vU;uniform sampler2D t;uniform float uE,uA;void main(){float e=uA*mix(1.,smoothstep(0.,.05,vU.x)*smoothstep(0.,.05,1.-vU.x)*smoothstep(0.,.03,1.-vU.y),uE);gl_FragColor=texture2D(t,vU)*e;}`,
  transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor});
 const o=V.fxM=new THREE.Mesh(q,m);o.frustumCulled=false;o.renderOrder=60;S3.add(o)})();

// ---------- 押し出し（2Dの絵に厚み・側面・陰影をつける） ----------
const RELIEF_FS=N=>`precision highp float;varying vec3 vP;uniform sampler2D t;uniform float uDp,uW,uH,uGY;uniform mat4 uMi;uniform vec2 uRg;${LIGHT}
vec2 uvO(vec2 p){return vec2(p.x/uW+.5,1.-(uGY-p.y)/uH);}
float in1(vec2 u){return step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);}
float lm(vec4 c){return dot(c.rgb,vec3(.3,.55,.15))+c.a*.9;}
void main(){if(vP.y<max(uClip,-2.)||vP.x<uRg.x||vP.x>uRg.y)discard;vec2 u=uvO(vP.xy),px=vec2(1./uW,1./uH);vec4 c0=texture2D(t,u)*in1(u);vec3 rd=normalize(vP-(uMi*vec4(cameraPosition,1.)).xyz);vec4 o;
 if(c0.a>.62){float a=lm(texture2D(t,u+vec2(px.x*1.5,0.))),b=lm(texture2D(t,u-vec2(px.x*1.5,0.))),c=lm(texture2D(t,u+vec2(0.,px.y*1.5))),d=lm(texture2D(t,u-vec2(0.,px.y*1.5)));
  vec3 n=normalize(vec3((b-a)*.9,(d-c)*.9,1.));float k=dot(n,normalize(vec3(-.4,.75,.6)))-.6;vec3 col=c0.rgb*(1.+k*.6);
  col+=c0.a*(.16*pow(max(0.,dot(reflect(rd,n),normalize(vec3(-.4,.75,.6)))),12.)*vec3(.7,.8,1.)+pl(vP,n)*(.10+c0.rgb*.35))*(1.-.75*max(c0.r,max(c0.g,c0.b)));o=vec4(col,c0.a);}
 else{o=c0;vec2 s=rd.xy/max(.15,-rd.z)*uDp/float(${N});vec2 p=vP.xy;
  for(int i=1;i<=${N};i++){p+=s;vec2 q=uvO(p);vec4 c=texture2D(t,q)*in1(q);if(c.a>.62){vec2 lo=p-s,hi=p;for(int j=0;j<4;j++){vec2 md=(lo+hi)*.5;if(texture2D(t,uvO(md)).a>.62)hi=md;else lo=md;}p=hi;q=uvO(p);c=texture2D(t,q);float f=clamp((float(i)-1.+length(hi-(p-0.*s))*0.+.5)/float(${N}),0.,1.);f=clamp(length(p-vP.xy)/max(.001,length(s)*float(${N})),0.,1.);
   vec2 gr=vec2(texture2D(t,q+vec2(px.x*2.,0.)).a-texture2D(t,q-vec2(px.x*2.,0.)).a,texture2D(t,q+vec2(0.,px.y*2.)).a-texture2D(t,q-vec2(0.,px.y*2.)).a);vec3 n=normalize(vec3(-gr,.12));
   vec3 b=texture2D(t,q-normalize(gr+1e-4)*-3.*px).rgb;vec3 sc=mix(c.rgb,b,.6)*mix(.62,.16,f)*(.65+.7*max(0.,dot(n,normalize(vec3(-.4,.8,.3)))));
   sc+=uRim*.10*(1.-f)+pl(vec3(p,vP.z-uDp*f),n)*.22;float ed=smoothstep(.10,.0,abs(f-.5));sc+=c.rgb*ed*.35;o=c0+(1.-c0.a)*vec4(sc,1.);break;}}}
 gl_FragColor=o;}`;
function relief(l,z,dp,N,ro){const m=new THREE.ShaderMaterial({uniforms:Object.assign({t:{value:l.t},uDp:{value:dp},uW:{value:W+l.pad*2},uH:{value:H},uGY:{value:GY},uM:{value:new THREE.Matrix4()},uMi:{value:new THREE.Matrix4()},uRg:{value:new THREE.Vector2(-1e5,1e5)}},U),
 vertexShader:`varying vec3 vP;uniform mat4 uM;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*uM*w;}` /* uM：一人称のとき、絵をカメラの方へ向ける回転 */,fragmentShader:RELIEF_FS(N),transparent:true,depthWrite:false,side:THREE.DoubleSide,
 blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor});
 const o=new THREE.Mesh(new THREE.PlaneGeometry((W+l.pad*2)*1.1,H),m);o.position.set(0,CY,z);o.renderOrder=ro;o.frustumCulled=false;o.visible=false;S3.add(o);(l.ms=l.ms||[]).push(o);l.dp=m.uniforms.uDp;return o}
relief(LY.boss,-10,64,24,20);relief(LY.nx,-2,22,10,22);relief(LY.act,11,6,6,30);for(let i=0;i<5;i++)relief(LY.nx,-2,22,10,22);   // 追加分は一人称で敵1体ごとに使う

// ---------- 空 ----------
const skyM=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},c:{value:new THREE.Color()},m:{value:new THREE.Color()},uT:U.uT,uYaw:{value:0},uPit:{value:0},uAs:{value:W/H},tF:{value:null},uF:{value:0},uSt:{value:1}},
 vertexShader:`varying vec2 vU;void main(){vU=position.xy;gl_Position=vec4(position.xy,1.,1.);}`,
 fragmentShader:`precision highp float;varying vec2 vU;uniform vec3 a,b,c,m;uniform float uT,uYaw,uPit,uAs,uF,uSt;uniform sampler2D tF;
 float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){float y=(vU.y*.5+.5)-.15+uPit*1.6;float x=vU.x*uAs*.5+uYaw*1.55;vec3 col;
  if(uF>.5){vec2 q=vec2(x/uAs+.5,clamp(vU.y*.5+.5+uPit*1.1,.005,.995));q.x=1.-abs(mod(q.x,2.)-1.);col=texture2D(tF,mix(vec2(.045,.082),vec2(.955,.918),q)).rgb;}
  else{col=y<.4?mix(c,b,smoothstep(0.,.4,y)):mix(b,a,smoothstep(.4,.95,y));
   float n=ns(vec2(x*2.2-uT*.012,y*5.))*.6+ns(vec2(x*5.-uT*.02,y*11.))*.4;col+=c*.55*smoothstep(.45,.9,n)*smoothstep(1.,.2,y);
   vec2 d=vec2(x-.42,y-.66);float r=length(d);col+=m*(.9*smoothstep(.088,.082,r)*(.55+.45*ns(d*28.+7.))+.35*exp(-r*7.));
   vec2 s=floor(vec2(x,y)*220.);float st=step(.9975,h(s));col+=uSt*st*smoothstep(.35,.8,y)*(.4+.5*sin(uT*2.+h(s+3.)*40.))*vec3(.7,.8,1.);}
  gl_FragColor=vec4(col,1.);}`});
const skyO=new THREE.Mesh(new THREE.PlaneGeometry(2,2),skyM);skyO.frustumCulled=false;skyO.renderOrder=-100;S3.add(skyO);

// ---------- THEATRE（専用背景のボス戦）：背景の絵を奥の湾曲した面と床に映す ----------
const BZ=-430;
const theM=new THREE.ShaderMaterial({uniforms:{t:{value:LY.back.t},uOf:{value:0}},vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`precision highp float;varying vec2 vU;uniform sampler2D t;uniform float uOf;void main(){vec3 c=texture2D(t,vec2(vU.x+uOf,clamp(vU.y,.002,.998))).rgb;float o=max(0.,abs(vU.x-.5)-.5);float v=max(0.,vU.y-1.);gl_FragColor=vec4(c*exp(-o*1.3-v*3.),1.);}`,depthWrite:false,side:THREE.DoubleSide});
(function(){const k=(D3-BZ)/D3,q=new THREE.PlaneGeometry(W*k*4,H*k*1.8,48,1),p=q.attributes.position,uv=q.attributes.uv;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)+H*k*.2;uv.setXY(i,x/(W*k)+.5,y/(H*k)+.5);p.setY(i,y);const o=Math.max(0,Math.abs(x)-W*k*.5);p.setZ(i,o*o*.0004)}
 const o=V.the=new THREE.Mesh(q,theM);o.position.set(0,CY,BZ);o.frustumCulled=false;o.renderOrder=-90;o.visible=false;S3.add(o)})();

// ---------- 床（濡れた路面。反射つき） ----------
const refl=new THREE.WebGLRenderTarget(400,226,{depthBuffer:true});refl.texture.generateMipmaps=false;
const flM=new THREE.ShaderMaterial({uniforms:Object.assign({tR:{value:refl.texture},uRM:{value:new THREE.Matrix4()},uR:{value:1},tB:{value:LY.back.t},uTh:{value:0},uCam:{value:0},uBase:{value:new THREE.Color()},uLine:{value:new THREE.Color()},uPal:{value:[0,1,2].map(()=>new THREE.Color())},uW:{value:W},uD:{value:D3},uCY:{value:CY},uStr:{value:(H-GY)/H},uFd:{value:0},uFp:{value:new THREE.Vector4(0,0,1,0)}},U),
 vertexShader:`varying vec3 vP;varying vec4 vR;uniform mat4 uRM;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vR=uRM*w;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`precision highp float;varying vec3 vP;varying vec4 vR;uniform sampler2D tR,tB;uniform float uR,uTh,uCam,uW,uD,uCY,uStr,uFd;uniform vec4 uFp;uniform vec3 uBase,uLine,uPal[3];${LIGHT}
 float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+vec2(1,1)),f.x),f.y);}
 float ln(float v,float w,float px){return 1.-smoothstep(w,w+px,abs(v));}
 void main(){vec2 q=uFd>.5?uFp.xy+vec2(vP.x*uFp.z-vP.z*uFp.w,vP.x*uFp.w+vP.z*uFp.z):vec2(vP.x+uCam,vP.z);float dist=length(vP-cameraPosition);vec3 c;float al=1.;
  float w=ns(q*.011)*.65+ns(q*.043)*.35;float wet=smoothstep(.3,.62,w);
  if(uTh>.5){float s=uD/max(60.,uD-vP.z);float dr=uCY*s-uCY;vec2 u=vec2(vP.x*s/uW+.5,uStr-clamp(abs(dr)/${H}.,0.,uStr));c=texture2D(tB,u).rgb*(1.02);al=smoothstep(-190.,-8.,vP.z);wet=.45;}
  else{float px=dist*.0016;vec2 t=vec2(mod(q.x,140.)-70.,mod(q.y+35.,70.)-35.);
   float n=ns(q*.35);c=uBase*(.62+.5*n)*(1.-.35*wet);
   float seam=max(ln(abs(t.x)-70.,.6,px),ln(abs(t.y)-35.,.6,px));c*=1.-.55*seam*exp(-dist*.0006);
   float cr=step(.82,hsh(floor((q+vec2(0.,35.))/vec2(140.,70.))));c+=uBase*cr*.5*step(.5,fract((q.x+q.y)*.06))*exp(-dist*.0008);
   if(uFd>.5){float r=length(q),e=1.4,an=atan(q.y,q.x);c+=uLine*(ln(r-640.,2.,px)*1.1+.30*exp(-abs(r-640.)*.05)+.45*ln(r-320.,1.1,px)+.6*ln(r-90.,1.1,px)+.3*ln(r-96.,.6,px));c+=uLine*.35*ln(sin(an*4.)*r*.25,1.,px)*step(96.,r)*step(r,640.)*step(.4,fract(r/44.));vec2 gd=abs(fract(q/80.)-.5)*80.;c+=uLine*.10*max(ln(gd.x-40.,.8,px),ln(gd.y-40.,.8,px))*step(r,640.)*exp(-dist*.0011);c+=uPal[2]*.07*exp(-r*.006)+uPal[0]*.05*exp(-abs(r-480.)*.01);}else{
   float road=ln(vP.z-150.,2.2,px)*step(.45,fract(q.x/160.));c+=vec3(.55,.5,.32)*road*.35;
   c+=uLine*(ln(vP.z+2.,1.1,px)+.35*exp(-abs(vP.z+2.)*.12));c+=uLine*.35*ln(vP.z+150.,1.,px);
   float id=floor(q.x/310.);vec2 pc=vec2((id+.5)*310.+hsh(vec2(id,1.))*120.-60.,-40.+hsh(vec2(id,2.))*170.);vec2 dd=(q-pc)/vec2(150.,70.);c+=uPal[int(mod(id,3.))]*.10*exp(-dot(dd,dd)*2.2);}}
  c+=pl(vP,vec3(0.,1.,0.))*(.10+c*1.6);
  if(uR>.01){vec2 u=vR.xy/vR.w;vec2 rp=vec2(ns(q*.09+uT*.7)-.5,ns(q*.09-uT*.9+9.)-.5)*(.010+.010*(1.-wet));float b=.006+.016*(1.-wet);
   vec3 r=texture2D(tR,u+rp).rgb*.4+texture2D(tR,u+rp+vec2(0.,b)).rgb*.2+texture2D(tR,u+rp-vec2(0.,b)).rgb*.2+texture2D(tR,u+rp+vec2(0.,b*2.)).rgb*.1+texture2D(tR,u+rp-vec2(0.,b*2.)).rgb*.1;
   vec3 v=normalize(cameraPosition-vP);float fr=.28+.72*pow(1.-max(0.,v.y),3.);c+=r*uR*fr*mix(.35,1.,wet);}
  float f=1.-exp(-pow(max(0.,dist-700.)*uFogD,1.4));if(uTh<.5)c=mix(c,uFog,f);gl_FragColor=vec4(c,al);}`,transparent:true});
const flO=new THREE.Mesh(new THREE.PlaneGeometry(9000,5200),flM);flO.rotation.x=-Math.PI/2;flO.position.set(0,0,-1900);flO.renderOrder=-50;flO.frustumCulled=false;S3.add(flO);

// ---------- テーマ ----------
const T0={sky:['#010208','#0a1230','#2a1240'],moon:'#8fa8d0',fog:'#33206a',body:'#0b1020',win:['#5fd6ff','#ffb35a','#ff5fae'],neon:['#ff2a4a','#19e0ff','#c040ff'],base:'#0b0f1a',line:'#19e0ff',rim:'#4a7cff',amb:'#26304e',gnd:'#1a0f26',rain:1,st:'city',lit:.24,R:.95,stars:1};
const TH=V.TH={
 c0:T0,
 c1:{...T0,sky:['#120805','#4a200e','#a04a16'],moon:'#ff9a50',fog:'#8a4218',body:'#1a0f0a',win:['#ffb35a','#ff7a2a','#ffd890'],neon:['#ff6a20','#ffb020','#ff3020'],base:'#160d08',line:'#ff9a40',rim:'#ff8a3a',amb:'#4a2c1c',gnd:'#24100a',rain:.25,st:'factory',lit:.2,ember:1,stars:0},
 c2:{...T0,sky:['#05021a','#1a0c4a','#4a1c90'],moon:'#c090ff',fog:'#4c2498',body:'#0e0a26',win:['#8fe8ff','#d090ff','#ff70d0'],neon:['#19e0ff','#ff2ad0','#8a5cff'],base:'#0d0a20',line:'#a060ff',rim:'#9a6cff',amb:'#30265e',gnd:'#1c0c38',rain:0,st:'corp',lit:.34},
 c3:{...T0,sky:['#080204','#460818','#90182e'],moon:'#ff4050',fog:'#7c1830',body:'#14060c',win:['#ff6a70','#ffb0a0','#ff3050'],neon:['#ff2a3a','#ffd0c0','#ff2a90'],base:'#12060a',line:'#ff3a50',rim:'#ff4a60',amb:'#48202c',gnd:'#260810',rain:0,st:'ruin',lit:.18,ember:1},
 neon:{...T0,sky:['#020109','#160a3c','#5a1468'],fog:'#5c1c84',moon:'#ff80d0',neon:['#ff2a8a','#19e0ff','#b84cff'],line:'#19e0ff',lit:.38},
 factory:{...T0,sky:['#060504','#2c160a','#6a300c'],fog:'#66340f',moon:'#ffb060',body:'#17110c',win:['#ffb35a','#ff7a2a','#ffe0a0'],neon:['#ff8a20','#ffd24a','#ff4020'],base:'#15100b',line:'#ff8a30',rim:'#ff9a4a',amb:'#40301e',gnd:'#20120a',rain:0,st:'factory',lit:.12,ember:1,stars:0},
 subway:{...T0,sky:['#020404','#071414','#0c2624'],fog:'#081a1a',moon:'#000000',body:'#0f1616',win:['#a0fff0','#e8fff8','#50e0c0'],neon:['#30ffb0','#e8fff8','#ffd24a'],base:'#0c1212',line:'#30ffc0',rim:'#60ffd8',amb:'#28403c',gnd:'#0a1614',rain:0,st:'hall',lit:.2,stars:0},
 skyline:{...T0,sky:['#02030e','#10163e','#3e2a6c'],fog:'#3c3486',moon:'#b0c0ff',body:'#0a0d20',win:['#ffc878','#78dcff','#ff5ab4'],neon:['#19e0ff','#ff5ab4','#ffd24a'],base:'#0d1020',line:'#96aaff',rim:'#90a8ff',rain:0,st:'corp',lit:.42},
 lab:{...T0,sky:['#05080c','#0e1c26','#204050'],fog:'#122a34',moon:'#000000',body:'#16222a',win:['#c0f4ff','#80e8ff','#ffffff'],neon:['#80f0ff','#ffffff','#ff4050'],base:'#101a20',line:'#80f0ff',rim:'#a0f0ff',amb:'#3c5460',gnd:'#142228',rain:0,st:'hall',lit:.45,stars:0},
 ruin:{...T0,sky:['#06070a','#1c2430','#5a4a48'],fog:'#565460',moon:'#e8d8c0',body:'#14151a',win:['#ff8050','#ffc080','#90a0b0'],neon:['#ff5030','#c8d8e8','#ff9050'],base:'#111216',line:'#c8a890',rim:'#d0b8a0',amb:'#3a3c46',gnd:'#1a1614',rain:.5,st:'ruin',lit:.05,ember:1}};
function godTheme(id){const G=GODS.find(o=>o.id==id)||GODS[0],c=new THREE.Color(G.col),m=k=>'#'+c.clone().multiplyScalar(k).getHexString();
 return{...T0,sky:[m(.02),m(.12),m(.3)],fog:m(.14),moon:'#000000',body:m(.1),win:[G.col,G.col2,G.col],neon:[G.col,G.col2,G.col],base:m(.07),line:G.col,rim:G.col,amb:m(.26),gnd:m(.1),rain:0,st:'temple',lit:0,ember:1,stars:0,god:id}}

// ---------- 街：建物（窓・縁のネオンはシェーダーで描く） ----------
const bdM=new THREE.ShaderMaterial({uniforms:Object.assign({uBody:{value:new THREE.Color()},uWin:{value:[0,1,2].map(()=>new THREE.Color())},uNe:{value:[0,1,2].map(()=>new THREE.Color())},uLit:{value:.2},uSty:{value:0}},U),
 vertexShader:`attribute vec4 iD;varying vec3 vP,vN,vD,vO;varying float vS;void main(){vD=iD.xyz;vS=iD.w;vO=position*iD.xyz;vN=normal;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`precision highp float;varying vec3 vP,vN,vD,vO;varying float vS;uniform vec3 uBody,uWin[3],uNe[3];uniform float uLit,uSty;${LIGHT}
 void main(){vec3 n=normalize(vN);vec2 p=abs(n.x)>.5?vec2(vO.z,vO.y):vec2(vO.x,vO.y);float hw=abs(n.x)>.5?vD.z*.5:vD.x*.5;vec3 hemi=mix(uGnd,uSky,n.y*.5+.5);
  float dist=length(vP-cameraPosition);vec3 c=uBody*(.7+hemi*1.6+max(0.,dot(n,normalize(vec3(.5,.6,.5))))*1.3);
  if(n.y<.5){vec2 cs=uSty>1.5?vec2(17.,11.):vec2(15.,22.);cs*=vS>.6?1.35:1.;vec2 id=floor(p/cs+500.),f=fract(p/cs+500.);float r=hsh(id+floor(vS*97.)*vec2(3.1,7.7)+n.x*13.);
   float aa=min(.2,dist*.0014/cs.x);float wn=smoothstep(.16,.16+aa+.05,f.x)*smoothstep(.16,.16+aa+.05,1.-f.x)*smoothstep(.28,.33+aa,f.y)*smoothstep(.22,.27+aa,1.-f.y)*step(9.,vO.y)*step(vO.y,vD.y-12.)*step(abs(p.x),hw-5.);
   float on=step(1.-uLit,r)*(.55+.45*sin(uT*(.3+r*2.)+r*90.)*step(.97,fract(r*37.)));c+=wn*(uBody*.7+uWin[int(mod(r*300.,3.))]*on*(.35+.9*fract(r*17.)));
   float fl=step(.96,fract(vO.y/110.));c+=uBody*fl*.9;c*=1.-.25*step(.93,fract(p.x/38.+.5));}
  float ey=smoothstep(3.2,.4,vD.y-vO.y)*step(n.y,.5),ex=smoothstep(2.4,.3,hw-abs(p.x))*step(n.y,.5);vec3 ne=uNe[int(mod(vS*31.,3.))];
  float gl=step(.42,vS);c+=ne*(ey*.8*gl+ex*.4*step(.7,vS));
  if(uSty>.5&&uSty<1.5&&n.y<.5)c+=ne*.5*smoothstep(2.,.5,abs(fract(vO.y/90.)*90.-45.))*step(.5,vS);
  c+=pl(vP,n)*(.12+c*1.2);float fg=1.-exp(-pow(max(0.,dist-700.)*uFogD,1.4)-.35*exp(-vP.y*.012)*step(900.,dist));c=mix(c,uFog,clamp(fg,0.,.97));gl_FragColor=vec4(c,1.);}`});
const city=V.city=new THREE.Group();S3.add(city);
const box1=(()=>{const q=new THREE.BoxGeometry(1,1,1);q.translate(0,.5,0);return q})(),mm=new THREE.Matrix4();
function instMesh(geo,mat,n,attr,sz){const q=geo.clone(),a=new THREE.InstancedBufferAttribute(new Float32Array(n*sz),sz);a.setUsage(THREE.DynamicDrawUsage);q.setAttribute(attr,a);const o=new THREE.InstancedMesh(q,mat,n);o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);o.frustumCulled=false;o.count=0;o.A=a;return o}
const ROWS=[{z:-250,d:150,bw:230,h0:70,h1:270,n:20,s:11},{z:-540,d:220,bw:280,h0:130,h1:430,n:24,s:37},{z:-1000,d:300,bw:360,h0:190,h1:700,n:26,s:71},{z:-1800,d:420,bw:500,h0:260,h1:1050,n:26,s:113}];
for(const r of ROWS){r.b=instMesh(box1,bdM,r.n*2,'iD',4);city.add(r.b)}
// 一人称のときだけ見える、手前側（Z＋）の街並み。奥の街を鏡写しにして使う
const city2=V.city2=new THREE.Group();city2.scale.z=-1;city2.position.z=-20;city2.visible=false;S3.add(city2);function mirror(m){const o=new THREE.InstancedMesh(m.geometry,m.material,1);o.instanceMatrix=m.instanceMatrix;o.frustumCulled=false;o.src=m;city2.add(o)}for(const r of ROWS)mirror(r.b);
const neM=V.chMat({acc:'#19e0ff'});
function colorGeo(q,em){const n=q.attributes.position.count;q.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(n*3).fill(1),3));q.setAttribute('em',new THREE.Float32BufferAttribute(new Float32Array(n).fill(em),1));return q}
V.colorGeo=colorGeo;
const props=instMesh(colorGeo(box1.clone(),0),neM,420,'iCol',3),glows=instMesh(colorGeo(box1.clone(),1),neM,520,'iCol',3),cyls=instMesh(colorGeo((()=>{const q=new THREE.CylinderGeometry(.5,.5,1,14);q.translate(0,.5,0);return q})(),0),neM,160,'iCol',3);
city.add(props,glows,cyls);[props,glows,cyls].forEach(mirror);
let th=T0,thK='',cN=[],cW=[],cB,curI=null;
const col3=(a,i,c,k)=>{a.array[i*3]=c.r*(k||1);a.array[i*3+1]=c.g*(k||1);a.array[i*3+2]=c.b*(k||1)};
function put(m,x,y,z,w,h,d,c,k,ry,rz){if(m.count>=m.instanceMatrix.count)return;if(ry||rz){mm.makeRotationFromEuler(new THREE.Euler(0,ry||0,rz||0));const e=mm.elements;for(let i=0;i<3;i++){e[i]*=w;e[4+i]*=h;e[8+i]*=d}e[12]=x;e[13]=y;e[14]=z}else mm.set(w,0,0,x,0,h,0,y,0,0,d,z,0,0,0,1);m.setMatrixAt(m.count,mm);col3(m.A,m.count,c,k);m.count++}
const K1=new THREE.Color();
// カメラ位置（ゲームのcam）に合わせて街を組み直す。1区画動いたときだけ呼ばれる
function rebuild(ci){const st=th.st;for(const m of [props,glows,cyls])m.count=0;const B0=cB,dk=K1.copy(cB).multiplyScalar(1.6).clone(),dd=cB.clone().multiplyScalar(.8);
 ROWS.forEach((r,li)=>{const m=r.b;m.count=0;if(st=='temple'||st=='hall'&&li<4){m.visible=false;return}m.visible=true;const p0=Math.floor(ci/r.bw)-(r.n>>1);
  for(let j=0;j<r.n;j++){const i=p0+j,a=h1(i*7+li*91+r.s),b=h1(i*13+li*17+r.s),e=h1(i*5+li*31+r.s);if(st=='ruin'&&a<.22)continue;const w=r.bw*(.62+.3*b),h=(r.h0+(r.h1-r.h0)*Math.pow(a,1.4))*(st=='temple'?.55:1),x=(i+.5)*r.bw+(e-.5)*r.bw*.18,z=r.z-r.d*.5-e*r.d*.4;
   const add=(x2,y2,z2,w2,h2,d2,s)=>{const n=m.count;if(n>=m.instanceMatrix.count)return;mm.set(w2,0,0,x2,0,h2,0,y2,0,0,d2,z2,0,0,0,1);if(st=='ruin'&&e>.55){const q=new THREE.Matrix4().makeRotationZ((b-.5)*.24);mm.copy(new THREE.Matrix4().makeTranslation(x2,y2-20,z2).multiply(q).multiply(new THREE.Matrix4().makeScale(w2,h2,d2)))}m.setMatrixAt(n,mm);m.A.setXYZW(n,w2,h2,d2,s);m.count++};
   add(x,0,z,w,h,r.d*(.7+.3*e),e);if(b>.42&&st!='factory')add(x+(e-.5)*w*.2,h,z,w*.56,h*(.18+.3*e),r.d*.5,b);
   if(li<3){const c=cN[i*i%3],nz=z+r.d*(.35+.15*e)+3;
    if(e>.42&&st!='ruin'){const sh=h*(.25+.4*b);put(glows,x-w*.32,h*.92-sh,nz,li?7:5,sh,3,c,.85);if(b>.5)put(glows,x-w*.32+16,h*.92-sh,nz,2,sh*.8,2,c,.5)}
    if(a>.5&&st!='temple'){put(props,x+w*.2,h,z,3,60+b*70,3,dk);put(glows,x+w*.2,h+60+b*70,z,6,6,6,cN[0],.9)}
    if(st=='factory'&&b>.35){put(cyls,x+w*.15,h,z,38+a*30,120+a*220,38+a*30,B0,1.3);put(glows,x+w*.15,h+112+a*200,z+20,42+a*30,5,8,cN[0],.7);if(li<2)put(cyls,x-w*.5,h*.45,z+r.d*.55,w*1.2,14,14,B0,1.7)}}}
  m.instanceMatrix.needsUpdate=true;m.A.needsUpdate=true});
 const q0=Math.floor(ci/170)-9;
 for(let i=q0;i<q0+20;i++){const x=i*170,a=h1(i*3.3),b=h1(i*8.1),c=cN[Math.floor(a*2.99)];
  if(st=='hall'||st=='temple'){// 柱の並ぶ空間
   const tm=st=='temple';if(tm&&i%2)continue;const m=tm?cyls:props,w=tm?52:40,hh=tm?520:330;
   for(const[z,s]of[[-215,1],[-560,1.25]]){put(m,x,0,z,w*s,hh*s,w*s,B0,tm?1.1:1.9);put(props,x,0,z,w*1.5*s,16,w*1.5*s,B0,tm?1.4:2.4);put(props,x,hh*s-26,z,w*1.5*s,26,w*1.5*s,B0,tm?1.4:2.4);
    put(glows,x,30,z+w*s*.5+1,2.5,hh*s*.62,2,c,tm?.55:.8);if(tm)for(let k=0;k<3;k++)put(glows,x,70+k*120,z,w*1.08*s,2.5,w*1.08*s,c,.6)}
   if(!tm){put(props,x,330,-300,170,26,760,dk);if(i%2==0){put(glows,x+85,326,-120,120,3,10,cW[1],1);put(glows,x+85,326,-420,120,3,10,cW[1],.7)}put(props,x+85,0,-700,150,330,30,B0,1.5);put(glows,x+85,190,-684,110*b+20,46,2,c,.3+.4*a);if(b>.5){put(cyls,x+85,0,-330,50,90+a*70,50,B0,2.4);put(glows,x+85,20,-304,26,50+a*50,2,c,.55)}}
   else if(b>.45){put(glows,x+85,210+a*160,-420-a*300,8,90+b*120,8,c,.7,0,a-.5)}}
  else{// 街路
   if(i%2==0){put(props,x,0,-92,5,128,5,dk);put(props,x,126,-74,4,4,40,dk);put(glows,x,122,-56,9,3,18,cW[1],1.1)}
   if(b>.6&&st!='ruin'){put(props,x+60,0,-118,30,54,22,B0,2.2);put(glows,x+60,20,-106,22,27,1.5,c,.8)}
   if(a>.55){put(props,x+100,0,-130,46,24+b*20,26,B0,1.8);put(props,x+118,0,-122,20,16,20,B0,2.4)}
   put(props,x+85,0,-158,170,18,5,B0,2.1);put(glows,x+85,18,-158,170,1.6,2,cN[1],.35);
   if(st=='ruin'){for(let k=0;k<4;k++)put(props,x+h1(i*9+k)*170,-4,-105-h1(i+k*5)*70,20+h1(i*2+k)*34,12+h1(i*4+k)*30,24,B0,1.9,h1(i+k)*3,(h1(i*6+k)-.5)*.8)}
   if((st=='city'||st=='corp')&&i%3==0){put(props,x,210,-440,24,16,60,dk);put(props,x,0,-440,22,210,22,B0,1.7)}
   if(st=='city'||st=='corp'){put(props,x,222,-440,171,12,54,B0,1.8);put(glows,x,224,-412,171,2,2,cN[2],.6)}}}
 for(const m of [props,glows,cyls]){m.instanceMatrix.needsUpdate=true;m.A.needsUpdate=true}}

// ホログラム広告・飛行車両・列車
const holoW=['ALPHA//NET','電脳','SYNTH.LIFE','新世界','NO SIGNAL','Σ-CORE'],holos=[];
holoW.forEach((s,i)=>{const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='rgba(255,255,255,.16)';x.fillRect(0,0,256,128);x.strokeStyle='#fff';x.lineWidth=4;x.strokeRect(6,6,244,116);x.fillStyle='#fff';x.font='900 '+(s.length>4?34:64)+'px "Arial Black","Hiragino Sans",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(s,128,66);x.fillStyle='rgba(0,0,0,.35)';for(let y=0;y<128;y+=5)x.fillRect(0,y,256,2);
 const t=new THREE.CanvasTexture(c),m=new THREE.MeshBasicMaterial({map:t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),o=new THREE.Mesh(new THREE.PlaneGeometry(150,75),m);o.i=i;o.renderOrder=5;city.add(o);holos.push(o)});
const cars=instMesh(colorGeo(box1.clone(),0),neM,40,'iCol',3),carL=instMesh(colorGeo(box1.clone(),1),neM,120,'iCol',3);S3.add(cars,carL);
const WHITE=new THREE.Color('#e8f2ff'),RED=new THREE.Color('#ff3040'),CARB=new THREE.Color('#1c2436');
function traffic(t){cars.count=0;carL.count=0;const st=th.st;if(st=='hall'||st=='temple')return;const n=st=='ruin'?4:st=='factory'?6:14;
 for(let i=0;i<n;i++){const d=i%2?1:-1,z=-330-h1(i*3)*900,sp=(90+h1(i)*170)*d,L=3200,x=((h1(i*5)*L+t*sp-cam)%L+L)%L-L/2,y=170+h1(i*7)*330+Math.sin(t*.7+i)*6;put(cars,x,y,z,46,9,20,CARB,1);put(cars,x-d*4,y+9,z,24,7,16,CARB,1.6);put(carL,x+d*23,y+3,z,2,4,16,WHITE,1);put(carL,x-d*23,y+3,z,2,4,18,RED,1);put(carL,x-d*62,y+4,z,76,1.6,8,RED,.35)}
 if(st=='city'||st=='corp'){const L=5200,x0=((t*620-cam)%L+L)%L-L/2;for(let k=0;k<6;k++){put(cars,x0-k*150,234,-440,144,40,34,CARB,1.3);put(carL,x0-k*150,250,-422,128,13,1,cW[1],.75)}}
 for(const m of [cars,carL]){m.instanceMatrix.needsUpdate=true;m.A.needsUpdate=true}}

// 神域：v73 の背景の帯を、視差の値から逆算した奥行きに置く
const strips=[];
function buildStrips(){for(const s of strips){city.parent.remove(s);s.material.map.dispose();s.material.dispose();s.geometry.dispose()}strips.length=0;skyM.uniforms.uF.value=0;if(skyM.uniforms.tF.value){skyM.uniforms.tF.value.dispose();skyM.uniforms.tF.value=null}
 const id=thK.startsWith('g_')?thK:null;if(!id||!window.BGX||!BGX.defs[id])return;const L=BGX.get(id);
 const f=new THREE.CanvasTexture(L.far);f.generateMipmaps=false;f.minFilter=THREE.LinearFilter;skyM.uniforms.tF.value=f;skyM.uniforms.uF.value=1;
 L.strips.forEach((s,i)=>{if(s.p>=.97||s.y0>=GY-20)return;const z=D3*(1-1/s.p),k=1/s.p,t=new THREE.CanvasTexture(s.c);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.wrapS=THREE.RepeatWrapping;t.repeat.set(5,1);t.premultiplyAlpha=true;
  const o=new THREE.Mesh(new THREE.PlaneGeometry(1024*k*5,s.c.height*k),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,premultipliedAlpha:true}));o.position.set(0,CY+(H/2-s.y0-s.c.height/2)*k,z);o.renderOrder=-80+i;o.p=s.p;o.frustumCulled=false;S3.add(o);strips.push(o)})}

function setTheme(k){thK=k;th=k.startsWith('g_')?godTheme(k.slice(2)):TH[k]||T0;const C=(u,c)=>u.value.set(c),s=skyM.uniforms;C(s.a,th.sky[0]);C(s.b,th.sky[1]);C(s.c,th.sky[2]);C(s.m,th.moon);s.uSt.value=th.stars;
 C(U.uFog,th.fog);C(U.uSky,th.amb);C(U.uGnd,th.gnd);C(U.uRim,th.rim);cB=new THREE.Color(th.body);cN=th.neon.map(c=>new THREE.Color(c));cW=th.win.map(c=>new THREE.Color(c));
 C(bdM.uniforms.uBody,th.body);th.win.forEach((c,i)=>bdM.uniforms.uWin.value[i].set(c));th.neon.forEach((c,i)=>{bdM.uniforms.uNe.value[i].set(c);flM.uniforms.uPal.value[i].set(c)});bdM.uniforms.uLit.value=th.lit;bdM.uniforms.uSty.value=th.st=='corp'?2:th.st=='factory'?0:th.st=='ruin'?0:1;
 C(flM.uniforms.uBase,th.base);C(flM.uniforms.uLine,th.line);U.uFogD.value=th.st=='hall'?.0008:.00042;neM.uniforms.uAcc.value.set(th.neon[1]);curI=null;V.th=th;try{buildStrips()}catch(e){console.error('v3d strips',e)}}
// 毎フレーム：背景キー選択と街のスクロール
const GODK={ra:1,susanoo:1,zeus:1,odin:1,shiva:1,anubis:1};
V.bgKey=()=>{if(state=='title'||!P)return'c0';let id=null;const b=BOSS;if(b&&b.bk=='god'&&GODS[b.gi]&&!b.dead)id=GODS[b.gi].id;else if(MYTH&&GODS[MI])id=GODS[MI].id;
 if(id)return GODK[id]?'g_'+id:'#'+id;let k=null;try{k=window.BGX&&BGX.pick()}catch(e){}return k&&TH[k]?k:'c'+(BGI&3)};
V.bgFrame=function(key,ty,tz){const the=key[0]=='#';V.the.visible=the;flM.uniforms.uTh.value=the?1:0;city.visible=!the;for(const s of strips)s.visible=!the;if(the)city2.visible=false;skyO.visible=!the;cars.visible=carL.visible=!the;
 if(the){if(thK!=key){thK=key;const G=godTheme(key.slice(1));th=V.th=G;U.uFog.value.set(G.fog);U.uSky.value.set('#3a4058').lerp(new THREE.Color(G.col||G.rim),.15);U.uGnd.value.set(G.gnd);U.uRim.value.set(G.rim)}}
 else{if(thK!=key)setTheme(key);const i=Math.floor(cam/170);if(i!==curI){curI=i;rebuild(cam)}city.position.x=city2.position.x=-cam;city2.visible=V.view.fp>.02;if(city2.visible)for(const o of city2.children){o.count=o.src.count;o.visible=o.src.visible}for(const s of strips){const w=1024/s.p;s.position.x=-(((cam)%w+w)%w)+w*.5-W/2+0}
  traffic(T);holos.forEach(o=>{const show=th.st=='city'||th.st=='corp';o.visible=show;if(!show)return;const sp=460,n=holos.length,i0=Math.round((cam/sp-o.i)/n)*n+o.i;o.position.set(i0*sp+120,190+h1(i0*3)*150+Math.sin(T+o.i)*5,-205-h1(i0)*40);o.rotation.y=.35*Math.sin(T*.4+o.i*2);o.material.color.copy(cN[((o.i%3)+3)%3]);o.material.opacity=(.5+.12*Math.sin(T*3+o.i))*(h1(Math.floor(T*9)+o.i*7)>.94?.35:1)})}
 flM.uniforms.uCam.value=cam;skyM.uniforms.uYaw.value=ty;skyM.uniforms.uPit.value=tz};

// ---------- 描画（反射 → 本体 → 光のにじみ） ----------
let rt,b1,b2,sw=0,sh=0,Q=2,ema=1/60,cap=2,slowT=0;V.q=()=>Q;
const fsq=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),fsS=new THREE.Scene(),fsC=new THREE.Camera();fsq.frustumCulled=false;fsS.add(fsq);
const pv='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',PM=(f,u)=>new THREE.ShaderMaterial({vertexShader:pv,fragmentShader:'precision highp float;varying vec2 u;'+f,uniforms:u,depthTest:false,depthWrite:false});
const brM=PM(`uniform sampler2D t;uniform vec2 p;void main(){vec3 c=(texture2D(t,u+p*vec2(-1.,-1.)).rgb+texture2D(t,u+p*vec2(1.,-1.)).rgb+texture2D(t,u+p*vec2(-1.,1.)).rgb+texture2D(t,u+p).rgb)*.25;float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.55,1.05,m),1.);}`,{t:{value:null},p:{value:new THREE.Vector2()}});
const blM=PM(`uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+p*1.38).rgb+texture2D(t,u-p*1.38).rgb)*.316;c+=(texture2D(t,u+p*3.23).rgb+texture2D(t,u-p*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}`,{t:{value:null},p:{value:new THREE.Vector2()}});
const fiM=PM(`uniform sampler2D t,b;uniform float k,ca;void main(){vec2 d=(u-.5);vec3 c=texture2D(t,u).rgb;if(ca>.0005){c.r=texture2D(t,u+d*ca).r;c.b=texture2D(t,u-d*ca).b;}c+=texture2D(b,u).rgb*k;c*=1.-.55*pow(length(d*vec2(1.05,1.15))*1.25,3.2);gl_FragColor=vec4(c,1.);}`,{t:{value:null},b:{value:null},k:{value:.75},ca:{value:0}});
function pass(m,to){fsq.material=m;R.setRenderTarget(to);R.render(fsS,fsC)}
function size(){const w=wrapE.clientWidth||W,h=wrapE.clientHeight||H,dpr=Math.min(devicePixelRatio||1,[1,1.25,2][Q]*(cap/2)),nw=Math.max(320,Math.round(w*dpr)),nh=Math.max(180,Math.round(h*dpr));if(nw==sw&&nh==sh)return;sw=nw;sh=nh;V.R_h=nh;R.setSize(sw,sh,false);
 for(const r of [rt,b1,b2])if(r)r.dispose();rt=new THREE.WebGLRenderTarget(sw,sh,{samples:Q>0?4:0});rt.texture.generateMipmaps=false;const bw=Math.max(64,sw>>2),bh=Math.max(36,sh>>2);b1=new THREE.WebGLRenderTarget(bw,bh,{depthBuffer:false});b2=new THREE.WebGLRenderTarget(bw,bh,{depthBuffer:false})}
const up=new THREE.Vector3(),tg=new THREE.Vector3();
V.view={fp:0,fov:74,eye:new THREE.Vector3(),look:new THREE.Vector3(),tx:0,ty:CY,yaw:0,pit:0,dist:D3,roll:0,ox:0,oy:0};
V.place=function(){const v=V.view,cp=Math.cos(v.pit);cam3.position.set(v.tx+v.ox-v.dist*Math.sin(v.yaw)*cp,Math.max(14,v.ty+v.oy+v.dist*Math.sin(v.pit)),v.dist*Math.cos(v.yaw)*cp);up.set(Math.sin(v.roll),Math.cos(v.roll),0);cam3.up.copy(up);tg.set(v.tx+v.ox,v.ty+v.oy,0);
 const k=Math.max(v.fp||0,v.fd||0);if(k>0){v.eye.x+=v.ox*.12;v.eye.y+=v.oy*.12;cam3.position.lerp(v.eye,k);tg.lerp(v.look,k)}const fv=FOV+((v.fd>v.fp?v.fov2||56:v.fov)-FOV)*k;if(Math.abs(cam3.fov-fv)>.01){cam3.fov=fv;cam3.near=k>.5?2:8;cam3.updateProjectionMatrix()}
 cam3.lookAt(tg);cam3.updateMatrixWorld()};
V.render=function(){const c=(window.BGX&&BGX.cfg().q)||'high',q=c=='high'?2:c=='low'?1:0;if(q!=Q){Q=q;sw=0}
 ema+=(cl(dtG||.016,.005,.05)-ema)*.03;slowT=ema>1/36?slowT+dtG:0;if(slowT>4&&cap>1){cap-=.25;slowT=0;ema=1/50}else if(slowT>5)V.noR=1;
 size();U.uT.value=T%1000;
 for(const k in LY){const l=LY[k];if(l.ms)l.ms.forEach((m,i)=>{m.visible=!!l.used&&(i==0||!!m.fpOn)})}
 const rf=Q>0&&!V.noR?(th.R||.9):0;flM.uniforms.uR.value=rf*(V.the.visible?.45:1);
 if(rf){const v=V.view,cp=cam3.position;vcam.position.set(cp.x,-cp.y,cp.z);vcam.up.set(-up.x,up.y,0);vcam.lookAt(tg.x,-tg.y,tg.z);vcam.updateMatrixWorld();vcam.projectionMatrix.copy(cam3.projectionMatrix);
  flM.uniforms.uRM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);
  flO.visible=false;U.uClip.value=0;const y=skyM.uniforms.uPit.value;skyM.uniforms.uPit.value=-y-.12;R.setRenderTarget(refl);R.clear();R.render(S3,vcam);skyM.uniforms.uPit.value=y;flO.visible=true;U.uClip.value=-1e5}
 R.setRenderTarget(rt);R.clear();R.render(S3,cam3);
 if(Q>0){brM.uniforms.t.value=rt.texture;brM.uniforms.p.value.set(1/sw,1/sh);pass(brM,b1);for(let i=0;i<2;i++){blM.uniforms.t.value=b1.texture;blM.uniforms.p.value.set((1+i*1.4)/b1.width,0);pass(blM,b2);blM.uniforms.t.value=b2.texture;blM.uniforms.p.value.set(0,(1+i*1.4)/b1.height);pass(blM,b1)}}
 fiM.uniforms.t.value=rt.texture;fiM.uniforms.b.value=b1.texture;fiM.uniforms.k.value=Q>0?.7:0;fiM.uniforms.ca.value=Math.min(.03,shake*.0005);pass(fiM,null);for(const k in LY)LY[k].used=0};
V.setTheme=setTheme;V.bdM=bdM;V.neM=neM;V.flM=flM;V.flO=flO;V.theM=theM;V.hideTraffic=()=>{cars.visible=carL.visible=false};V.put=put;V.instMesh=instMesh;V.plAdd=(...o)=>{for(const q of o){(V.plG||S3).add(q);V.plL.push(q)}};V.plL=[];V.box1=box1;V.ready=1;
})();
