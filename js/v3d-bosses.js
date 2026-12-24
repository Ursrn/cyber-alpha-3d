// ============================================================================
// Cyber;Alpha 3D — 機械神8体・追加の敵5種・追加ボス3種の3Dモデル
// 元の drawGod / nxDraw / xbDraw の「体を描く部分」の代わりに呼ばれる。
// モデルは +X が前。骨組みは毎フレーム計算し、元コードの姿勢の値（e.sz / e.tz / e.ai など）で動かす。
// ============================================================================
(function(){'use strict';const V=window.V3D;if(!V||!V.ready||!V.act)return;
const {rig,spec,bone,joint,place,set,take}=V.act,cl=V.cl,PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,L=(a,b,t)=>a+(b-a)*t,sm=t=>{t=cl(t,0,1);return t*t*(3-2*t)};
// 左右対称の部品：z を反転した写しを足す
const mir=a=>{const b=a.slice(),i=typeof b[0]=='string'?1:0;b[i+5]=-b[i+5];b[i+8]=-(b[i+8]||0);b[i+9]=-(b[i+9]||0);if(b[i+10]==null)b[i+10]=0;return b},S2=(...l)=>l.concat(l.map(mir));
const F=(p,t,x,y,z,c,em,b)=>['p',p,t,b==null?1.4:b,x,y,z||0,c,em||0,0,PI/2,0]; // 正面を向いた板（点は [左右, 上下]）
const ring=(n,f)=>{const r=[];for(let i=0;i<n;i++)r.push(f(i,i/n*PI*2));return r};
// 棘・炎：円の外を向く円錐（YZ 面）
const ray=(a,r,len,w,x,y,c,em)=>['k',w,len,4,x,y+cos(a)*(r+len/2),sin(a)*(r+len/2),c,em,a,0,0];
const HY=132,TL=62,SY=238;

// ---------- 人型の機械神：共通の手足 ----------
const limb=(w,d,c,c2)=>()=>[[w,1,d,0,-.5,0,c,0,0,0,0,.05],[w*1.16,.5,d*1.12,1.5,-.38,0,c2,0,0,0,0,.05],[1.6,.62,d*.5,w*.6,-.42,0,'#fff',2,0,0,0,0]];
const foot=(c,c2)=>()=>[[46,12,28,8,6,0,c,0],[18,9,24,28,6,0,c2,0],[47,1.8,29,8,1.4,0,'#fff',2,0,0,0,0]];
const chest=(c,c2,w)=>[F([[-w*.42,52],[-w,34],[-w*.84,10],[-w*.5,-36],[-w*.36,-56],[w*.36,-56],[w*.5,-36],[w*.84,10],[w,34],[w*.42,52]],46,-2,208,0,c,0,5),F([[-w*.5,40],[-w*.76,26],[-w*.6,-4],[-w*.16,-22],[w*.16,-22],[w*.6,-4],[w*.76,26],[w*.5,40]],16,22,208,0,c2,0,4),[34,34,50,-4,146,0,c,0],[40,9,58,-2,158,0,c2,0],...S2([20,56,26,-26,214,24,c2,0,0,0,.12])];
const G={};
// RA：太陽の円盤と隼
G.ra={acc:'#ffd060',eye:'#fff6c8',m:{th:limb(26,26,'#5e3a12','#d79a2c'),sh:limb(23,24,'#7a4d16','#e8b030'),ft:foot('#b87f22','#ffd060'),ua:limb(19,19,'#7a4d16','#d79a2c'),fa:limb(20,20,'#d79a2c','#ffd060'),
 torso:()=>[...chest('#8a5a1a','#d79a2c',60),['s',12,40,40,28,196,0,'#fff2b0',1],['t',52,4,0,30,196,0,'#fff',2,0,PI/2],['t',66,2.4,0,28,196,0,'#fff',2,0,PI/2],...ring(12,(i,a)=>ray(a,36,11,5,28,196,'#ffb040',1)),
  ...[-2,-1,0,1,2].map(i=>F([[-8,0],[8,0],[10,-70],[-10,-70]],5,18-abs(i)*3,140,i*17,i%2?'#7a4d16':'#e8b030',0)),
  ...S2(...[0,1,2,3].map(i=>['p',[[0,0],[-34-i*9,18-i*5],[-52-i*9,10-i*9],[-30,-12-i*6]],7,1.6,2,250-i*13,60+i*5,i%2?'#ffd060':'#c8871f',0,-.35,-PI*.62,0]),['s',26,26,26,2,240,62,'#c8871f',0],['s',9,9,9,15,244,64,'#fff2b0',1])],
 head:()=>[[34,34,30,0,16,0,'#d79a2c',0,0,0,0,8],['k',20,34,4,28,14,0,'#ffe9a0',0,0,PI/4,-PI/2-.25],[10,3,31,14,22,0,'#fff',3,0,0,0,0],F([[-25,-16],[-22,22],[-12,36],[12,36],[22,22],[25,-16]],12,-10,8,0,'#8a5a1a',0,3),...S2([22,46,5,-6,0,20,'#ffd060',0,.12,0,0]),['s',42,42,14,-4,58,0,'#fff2b0',1,0,PI/2],['t',46,5,0,-4,58,0,'#fff',2,0,PI/2]],
 halo:()=>[['t',150,5,0,0,0,0,'#fff',2,0,PI/2],['t',124,2.4,0,0,0,0,'#ffb040',1,0,PI/2],...ring(24,(i,a)=>ray(a,76,i%2?20:42,i%2?6:9,0,0,i%2?'#ff9a30':'#ffd878',1))],
 wp:()=>[['c',6,250,6,0,20,0,'#c8871f',0],['s',26,26,26,0,152,0,'#fff2b0',1],['t',44,4,0,0,152,0,'#fff',2,0,PI/2],...ring(8,(i,a)=>ray(a,22,14,6,0,152,'#ffb040',1))]},halo:[-34,262,.25]};
// 須佐之男：紺の大鎧と大太刀
G.susanoo={acc:'#40e0d0',eye:'#8ffff2',m:{th:limb(27,28,'#141c3a','#27356a'),sh:limb(24,26,'#1c2750','#304180'),ft:foot('#1c2750','#304180'),ua:limb(18,18,'#141c3a','#27356a'),fa:limb(20,21,'#1c2750','#304180'),
 torso:()=>[...chest('#1a2550','#2b3a78',54),...[0,1,2,3].map(i=>[4,1.8,84-i*12,31,238-i*15,0,'#fff',2,0,0,0,0]),['k',22,26,4,32,176,0,'#fff',2,0,PI/4,PI],
  ...[0,1,2,3,4,5].flatMap(i=>{const a=(i-2.5)*.62;return[0,1,2].map(k=>[8,21,30,cos(a)*(26+k*7),140-k*21,sin(a)*(36+k*9),k%2?'#27356a':'#1c2750',0,0,-a,.16]).concat([[9,1.8,31,cos(a)*(46),87,sin(a)*(60),'#fff',2,0,-a,0,0]])}),
  ...S2(...[0,1,2,3].flatMap(i=>[[40,14,9,0,252-i*16,66+i*6,i%2?'#1c2750':'#2b3a78',0,-.35],[41,1.6,9.4,0,245-i*16,69+i*6,'#fff',2,-.35,0,0,0]])),
  ['c',9,96,9,-30,214,-20,'#0c1226',0,.5,0,0]],
 head:()=>[[30,30,28,0,14,0,'#141c3a',0,0,0,0,7],[8,14,26,14,8,0,'#c9d4e4',0,0,0,0,3],[4,3.4,24,18,20,0,'#fff',3,0,0,0,0],['s',44,30,44,-2,30,0,'#27356a',0],...[0,1,2].map(i=>['c',46+i*10,7,52+i*10,-6,22-i*8,0,i%2?'#1c2750':'#2b3a78',0]),['t',46,2.4,0,-2,27,0,'#fff',2,PI/2],
  ...S2(...[0,1,2,3].map(i=>[5-i*.7,20,7-i*1.2,16-i*2,40+i*13,8+i*9-i*i*1.2,'#eafff8',0,.55-i*.22])),['s',8,12,12,20,38,0,'#fff',2]],
 wp:()=>[['p',[[0,-4],[180,-2],[236,8],[246,18],[180,8],[0,6]],5,1.8,14,0,0,'#e8fff8',0],['p',[[4,-4.6],[180,-2.8],[236,7],[180,.4],[4,-2]],5.6,.4,14,0,0,'#fff',2],['c',22,5,22,12,1,0,'#c9a24a',0,0,0,PI/2],['c',7,52,7,-16,1,0,'#0c1226',0,0,0,PI/2],...[0,1,2,3].map(i=>[4,8,8,-34+i*11,1,0,'#fff',2,0,0,.7,0])]},blade:1,scarf:'#40e0d0'};
// ZEUS：白銀の鎧と雷
G.zeus={acc:'#ffe27a',eye:'#bff2ff',m:{th:limb(27,27,'#6d7690','#cfd6e6'),sh:limb(24,25,'#8b94ae','#e6ebf6'),ft:foot('#aab3c8','#e0b840'),ua:limb(20,20,'#8b94ae','#cfd6e6'),fa:limb(21,21,'#aab3c8','#e0b840'),
 torso:()=>[...chest('#a9b2c8','#dfe5f0',62),['p',[[6,32],[-16,0],[-3,0],[-10,-34],[16,4],[3,4]],7,1.2,34,206,0,'#ffe27a',1,0,PI/2],...[-2,-1,0,1,2].map(i=>F([[-8,0],[8,0],[9,-58],[-9,-58]],5,18-abs(i)*3,140,i*17,i%2?'#e0b840':'#cfd6e6',0)),[44,5,62,-2,142,0,'#e0b840',0],
  ...S2(['s',46,34,42,0,246,66,'#dfe5f0',0],['t',44,4,0,0,240,66,'#e0b840',0,PI/2],...[0,1,2].map(i=>['k',9,30,4,-10+i*11,270,64+i*3,'#ffd860',0,.35]))],
 head:()=>[[30,32,28,0,15,0,'#dfe5f0',0,0,0,0,7],[5,10,25,15,20,0,'#141a30',0],[4,3.6,20,17,21,0,'#fff',3,0,0,0,0],...[-1,0,1].map(i=>['k',12,30-abs(i)*8,4,13,-8,i*8,'#f2f5fb',0,0,0,PI]),['t',38,4,0,0,32,0,'#e0b840',0,PI/2],...ring(9,(i,a)=>['k',8,26+(i%3?0:12),4,cos(a)*18,46+(i%3?0:5),sin(a)*18,'#ffe27a',1])],
 wp:()=>[['p',[[-120,-7],[-30,6],[-38,18],[40,2],[30,14],[150,0],[34,-14],[44,-4],[-34,-2],[-26,-14]],6,1.4,0,0,0,'#fff3b8',1],['p',[[-126,-9],[-30,9],[-41,22],[44,5],[32,18],[160,0],[32,-18],[42,-7],[-31,-5],[-22,-18]],3,.4,0,0,0,'#fff',2]]},cape:'#eef2ff',blade:1};
// ODIN：黒い外套の隻眼、槍と二羽の鴉
G.odin={acc:'#a060ff',eye:'#e8d8ff',robe:1,m:{ua:limb(17,17,'#2a1a48','#3a2662'),fa:limb(18,18,'#3a2662','#54388c'),
 torso:()=>[...chest('#2a1a48','#3f2a6c',50),['c',56,60,92,-2,122,0,'#1e1236',0],['c',92,60,136,-2,64,0,'#180e2c',0],['c',136,34,158,-2,18,0,'#120a22',0],...ring(10,(i,a)=>['c',2.4,146,2.4,cos(a)*52-2,78,sin(a)*52,'#fff',2,-sin(a)*.27,0,cos(a)*.27]),
  ['t',150,3,0,-2,8,0,'#fff',2,PI/2],[4,70,3,31,206,0,'#fff',2,0,0,0,0],[4,3,62,30,208,0,'#fff',2,0,0,0,0],...S2(['s',40,30,36,-2,244,58,'#3f2a6c',0],['k',12,30,4,-4,266,64,'#54388c',0,.5]),...ring(6,(i)=>[3,10,3,34,186-i*9,(i%3-1)*18,'#d8c0ff',1,.6])],
 head:()=>[['k',74,84,7,-6,40,0,'#1e1236',0],['s',44,44,40,2,18,0,'#0b0618',0],['s',16,18,26,20,20,0,'#e8d8ff',1],['s',8,9,9,28,20,0,'#2a0a50',0],['t',32,2.6,0,22,20,0,'#fff',3,0,PI/2],['t',44,1.6,0,18,20,0,'#fff',2,0,PI/2],...[-1,0,1].map(i=>['k',11,34-abs(i)*8,4,12,-14,i*8,'#cfc4e4',0,0,0,PI])],
 wp:()=>[['c',6,300,6,0,10,0,'#8f9ac0',0],['p',[[0,196],[-13,160],[0,146],[13,160]],7,2.4,0,0,0,'#eaf6ff',0],['p',[[0,204],[-17,160],[0,140],[17,160]],3,.4,0,0,0,'#fff',2],[10,20,10,0,138,0,'#3f2a6c',0],['t',26,2.4,0,0,150,0,'#fff',2,PI/2]],
 bird:()=>[['s',34,13,11,0,0,0,'#141022',0],['s',14,12,11,17,5,0,'#1c1630',0],['k',6,14,4,28,4,0,'#3c3460',0,0,0,-PI/2],['s',3,3,12,20,7,0,'#fff',3],[16,2,10,-20,0,0,'#141022',0]],wing:()=>[['p',[[-9,0],[10,0],[2,34],[-14,30]],2,.4,0,0,0,'#1c1630',0,PI/2],['p',[[10,0],[11,1],[3,35],[1,34]],2.4,.2,0,0,0,'#fff',2,PI/2]]},cape:'#1a1030'};
// SHIVA：六本の腕、三叉の槍、炎の輪
G.shiva={acc:'#ff5090',eye:'#ff80b0',arms:6,m:{th:limb(24,24,'#24406e','#4a80c0'),sh:limb(21,22,'#2f548c','#6aa8e8'),ft:foot('#2f548c','#8fc4f2'),ua:limb(15,15,'#24406e','#4a80c0'),fa:limb(15,15,'#3a68a8','#8fc4f2'),
 torso:()=>[...chest('#2a4a80','#5c98d8',48),['s',14,34,34,28,204,0,'#dff2ff',1],['t',44,4,0,28,204,0,'#fff',2,0,PI/2],...[-2,-1,0,1,2].map(i=>F([[-8,0],[8,0],[11,-74+abs(i)*9],[-11,-74+abs(i)*9]],5,16-abs(i)*3,140,i*17,i%2?'#24406e':'#4a80c0',0)),[42,4,60,-2,142,0,'#fff',2,0,0,0,0],...S2(['s',34,30,30,0,244,54,'#8fc4f2',0],['t',34,3,0,0,240,56,'#fff',2,PI/2])],
 head:()=>[[27,31,26,0,15,0,'#dff2ff',0,0,0,0,8],[4,3,21,14,16,0,'#16284a',0,0,0,0,0],['s',5,13,6,14.5,25,0,'#fff',3],['s',30,22,28,-4,36,0,'#24406e',0],['s',17,20,17,-4,54,0,'#3a68a8',0],['t',20,3,0,-4,46,0,'#fff',2,PI/2],...ring(9,(i)=>{const a=(i-4)*.3;return[4,7,4,10,48+cos(a)*15,sin(a)*15+0,'#eef8ff',1,a]}),...S2([4,16,3,2,8,15,'#fff',2,0,0,0,0])],
 halo:()=>[['t',300,5,0,0,0,0,'#fff',2,0,PI/2],['t',282,2.4,0,0,0,0,'#8ad0ff',1,0,PI/2],...ring(26,(i,a)=>ray(a,150,i%2?20:34,12,0,0,i%2?'#ff8a50':'#ff5090',1))],
 wp:()=>[['c',5,260,5,0,0,0,'#dff2ff',0],['k',9,56,4,0,158,0,'#f4fbff',0],...S2(['k',8,42,4,0,154,22,'#dff2ff',0],[5,5,26,0,134,12,'#dff2ff',0]),['t',22,3,0,0,126,0,'#fff',2,PI/2]]},halo:[-26,196,-.4]};
// ANUBIS：黒と金、山犬の頭と天秤の杖
G.anubis={acc:'#40ffa0',eye:'#8fffc8',m:{th:limb(25,25,'#1c1a22','#33303c'),sh:limb(22,23,'#26232e','#d8b450'),ft:foot('#26232e','#d8b450'),ua:limb(18,18,'#1c1a22','#33303c'),fa:limb(19,19,'#26232e','#d8b450'),
 torso:()=>[...chest('#24222c','#35323f',54),...[0,1,2].map(i=>F([[-46+i*6,22-i*12],[0,-6-i*13],[46-i*6,22-i*12],[40-i*6,32-i*10],[-40+i*6,32-i*10]],6,33-i,226,0,i%2?'#157a58':'#e0c060',0,1)),...[-3,-2,-1,0,1,2,3].map(i=>['s',7,7,7,38,226-(3-abs(i))*6,i*12,i%2?'#fff':'#ffe9a0',i%2?2:1]),
  F([[-32,0],[32,0],[42,-70],[-42,-70]],44,-2,142,0,'#24222c',0,3),...[-2,-1,0,1,2].map(i=>[46,68,3,-1,106,i*15,'#d8b450',0,i*.06]),F([[-9,0],[9,0],[13,-78],[-13,-78]],5,24,142,0,'#e0c060',0),['t',16,3,0,36,176,0,'#fff',2,0,PI/2],[3,26,4,36,158,0,'#fff',2,0,0,0,0],[3,4,22,36,162,0,'#fff',2,0,0,0,0],...S2(['s',38,28,36,0,246,62,'#35323f',0],[40,4,38,0,238,64,'#e0c060',0,-.2])],
 head:()=>[[36,28,28,-2,16,0,'#1c1a22',0,0,0,0,8],['p',[[0,24],[24,18],[52,8],[54,1],[46,-3],[0,-2]],19,5,6,0,0,'#24222c',0],['s',9,8,11,59,5,0,'#0c0b10',0],[34,1.6,20,34,3,0,'#fff',2,0,0,-.05,0],...S2(['p',[[-10,0],[8,0],[-2,62],[-7,60]],7,2.4,-4,26,10,'#1c1a22',0,.14],['p',[[-6,4],[5,4],[-2,50]],7.8,.4,-3.4,27,10.4,'#e0c060',0,.14],['s',8,5,6,15,18,13,'#fff',3],[16,3,4,8,21,14,'#e0c060',0]),...S2([12,58,9,-12,-4,22,'#e0c060',0,.16],...[0,1,2,3].map(i=>[13,4,10,-12,14-i*13,20+i*2.2,'#157a58',0,.16]))],
 wp:()=>[['c',6,270,6,0,10,0,'#d8b450',0],['t',34,5,0,0,164,0,'#e0c060',0,0,PI/2],['s',12,12,12,0,164,0,'#fff',2],[5,5,90,0,138,0,'#e0c060',0],...S2(['c',1.4,34,1.4,0,120,42,'#e0c060',0],['c',30,6,14,0,100,42,'#d8b450',0],['s',14,9,14,0,106,42,'#fff',2])]}};

// 明るい色は光で白く飛ぶので、面の色だけ落とす（光る部分はそのまま）
const _c=new THREE.Color(),dim=(M,k)=>{for(const n in M){const f=M[n];M[n]=()=>f().map(a=>{const b=a.slice(),i=typeof b[0]=='string'?7:6;if(!b[i+1]){_c.set(b[i]).multiplyScalar(k);b[i]='#'+_c.getHexString()}return b})}};
dim(G.ra.m,.5);dim(G.zeus.m,.3);dim(G.shiva.m,.6);dim(G.susanoo.m,.85);dim(G.anubis.m,.62);G.zeus.cape='#6c7288';
function alpha(o,a){const m=o.mt;a=cl(a,0,1);const t=a<.985;if(m.transparent!=t){m.transparent=t;m.needsUpdate=true}m.uniforms.uA.value=a;o.r.visible=o.r.visible&&a>.02}
const RGB=new THREE.Color();
function tint(o,acc,eye,hot){o.mt.uniforms.uAcc.value.set(acc);o.mt.uniforms.uEye.value.set(hot?'#ff3050':eye)}
// 布：点列の帯（マント・襟巻き）
function cloth(par,nu,nv,mt,col,edge){const n=(nu+1)*(nv+1),gm=new THREE.BufferGeometry(),p=new Float32Array(n*3),c=new Float32Array(n*3),em=new Float32Array(n),ix=[],C=new THREE.Color(col);for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const k=j*(nu+1)+i;c.set([C.r,C.g,C.b],k*3);em[k]=0;if(i<nu&&j<nv)ix.push(k,k+1,k+nu+1,k+1,k+nu+2,k+nu+1)}
 gm.setAttribute('position',new THREE.BufferAttribute(p,3).setUsage(THREE.DynamicDrawUsage));gm.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage));gm.setAttribute('color',new THREE.BufferAttribute(c,3));gm.setAttribute('em',new THREE.BufferAttribute(em,1));gm.setIndex(ix);
 const m=new THREE.Mesh(gm,mt);m.frustumCulled=false;par.add(m);if(edge)for(let i=0;i<=nu;i++)em[nv*(nu+1)+i]=2;return{m,set(f){for(let j=0,k=0;j<=nv;j++)for(let i=0;i<=nu;i++,k++){const q=f(i/nu,j/nv);p[k*3]=q[0];p[k*3+1]=q[1];p[k*3+2]=q[2]}gm.attributes.position.needsUpdate=true;gm.computeVertexNormals()}}}
// 横から見るときの向き。フィールドでは set() が主人公の方へ向ける
function face(o,e,dr,tilt){e._y3=e._y3??(dr>0?0:PI);e._y3+=((dr>0?0:PI)-e._y3)*Math.min(1,dtG*4);o.b.rotation.set(0,e._y3-(dr>0?tilt:-tilt),0)}
const finish=(o,e,fl,acc,eye,hot)=>{set(o,e,fl);tint(o,acc,eye,hot)};
// 攻撃の合図：次の攻撃までの待ち時間が巻き戻った瞬間に、武器を振る
function swing(e){const b=e.bt||0;if(e._bt!=null&&b>e._bt+.25)e._sw=1;e._bt=b;if(e._sw>0)e._sw=Math.max(0,e._sw-dtG/1.05);const u=e._sw>0?1-e._sw:0;return u<=0?[0,0]:u<.4?[sm(u/.4),0]:[1-sm((u-.4)/.16),sm((u-.4)/.16)*(1-sm((u-.7)/.3))]}

function god(e,id){const D=G[id],k0=e.h/300,x=e.x-cam,dr=Math.sign((P?P.x:-9e9)-e.x)||-1,k=e.it>0?1-e.it/3.6:1,ez=1-Math.pow(1-Math.min(1,k*1.15),3);let oy=0,al=1,sc=1;
 if(e.it>0){if(id=='zeus')oy=-(1-ez)*760;else if(id=='ra')oy=(1-ez)*360;else if(id=='anubis'){oy=(1-ez)*220;al=Math.min(1,k*2)}else if(id=='odin'){al=Math.min(1,k*1.6);sc=.88+.12*ez}else if(id=='susanoo')al=k>.3?1:0;else{al=Math.min(1,k*2);sc=.9+.1*ez}}if(e.vis===0)al*=.12;al*=g.globalAlpha;
 const n=D.arms||2,o=take('g'+id,()=>{const s=spec(D.m,'g'+id),q={torso:s.torso,head:s.head,wp:s.wp};if(!D.robe)for(const i of[1,2]){q['t'+i]=s.th;q['s'+i]=s.sh;q['f'+i]=s.ft}for(let i=1;i<=n;i++){q['a'+i]=s.ua;q['b'+i]=s.fa}if(s.halo)q.halo=s.halo;if(s.bird){q.d1=q.d2=s.bird;q.w1=q.w2=q.w3=q.w4=s.wing}const r=rig(q,D.acc,D.eye);if(s.bird)for(let i=1;i<5;i++)r.m['d'+(i<3?1:2)].add(r.m['w'+i]);
  if(D.cape||D.scarf){const cm=V.chMat({acc:D.acc,eye:D.eye,ds:1});r.cm=cm;if(D.cape)r.cape=cloth(r.b,8,7,cm,D.cape,1);if(D.scarf)r.scarf=[-1,1].map(()=>cloth(r.b,1,9,cm,D.scarf,1))}return r}),m=o.m;
 place(o,x,e.y+oy,-46);o.b.scale.setScalar(k0*sc);face(o,e,dr,.5);
 const [up,hit]=swing(e),dash=e.dashT>0?1:0,p2=e.dfc==2,w=T*2+(e.t0||0)*.1,bob=sin(w)*3-hit*9,ln=.03+dash*.34+hit*.2-up*.1,st=e.st>0||e.brkT>0;let dv=abs(e.x-(e._px??e.x));e._px=e.x;e._wk=(e._wk||0)+Math.min(dv,8)*.022;const mv=e._mv=(e._mv||0)+((dv>.2?1:0)-(e._mv||0))*Math.min(1,dtG*5);
 const hy=HY+bob-(st?16:0),lean=ln+(st?.3:0),tx=sin(lean),ty=cos(lean),tp=(a,b)=>[a*ty+(b-HY)*tx,hy-a*tx+(b-HY)*ty];
 m.torso.position.set(-HY*tx,hy-HY*ty,0);m.torso.rotation.z=-lean;const H=tp(2,262);m.head.position.set(H[0],H[1],0);m.head.rotation.set(0,sin(T*.7)*.12,-lean*.4-(st?.4:0));
 if(!D.robe)for(let i=0;i<2;i++){const s=i?1:-1,p=e._wk*3+(i?PI:0),fx=L(s*12+4,sin(p)*34,mv)+hit*s*26,fy=Math.max(0,cos(p))*16*mv,j=joint(0,hy,fx-4,fy+14,TL,TL,1),kx=j[0],ky=j[1],z=s*25,zf=s*(31+hit*6);bone(m['t'+(i+1)],0,hy,z,kx,ky,zf);bone(m['s'+(i+1)],kx,ky,zf,fx-4,fy+12,zf);m['f'+(i+1)].position.set(fx-4,fy,zf);m['f'+(i+1)].rotation.y=-s*.18}
 else m.torso.position.y+=6+sin(T*1.6)*4;
 const am=sin(T*(p2?7:3))*(p2?9:4);let gx=0,gy=0,gz=0;
 for(let i=0;i<n;i++){const s=i%2?-1:1,r=i>>1,S=tp(-2-r*8,238-r*17),sz=s*(64-r*5);let hx,hy2,hz;
  if(i==0){hx=L(L(44,8,up),96,hit)+dash*20;hy2=L(L(176+am,300,up),150,hit);hz=sz*L(1.28,.7,hit);gx=hx;gy=hy2;gz=hz}else if(r==0){hx=L(30,58,up)+dash*16-hit*40;hy2=L(166-am,214,up)-hit*18;hz=sz*1.25}else{const a=T*1.1+r*1.6+(s>0?0:.7);hx=26+cos(a)*12+hit*34;hy2=(r==1?262:150)+sin(a)*12+up*26;hz=sz*(r==1?1.95:1.7)}
  const l=arms3(m['a'+(i+1)],m['b'+(i+1)],S[0],S[1],sz,hx,hy2,hz,n>2?52:54);if(i==0){gx=l[0];gy=l[1];gz=l[2]}}
 m.wp.position.set(gx+6,gy,gz);if(D.blade)m.wp.rotation.set(0,L(.1,.5,hit),L(L(id=='zeus'?.5:.75,2.1,up),-.45,hit));else m.wp.rotation.set(L(.06,-.1,up),0,L(L(-.06,.35,up),-1.25,hit));
 if(m.halo){m.halo.position.set(D.halo[0],D.halo[1]+bob,0);m.halo.rotation.x=T*D.halo[2]*(p2?2.6:1);m.halo.scale.setScalar(1+up*.12)}
 if(m.d1)for(let i=0;i<2;i++){const a=T*1.5+i*PI,d=m['d'+(i+1)];d.position.set(cos(a)*92,282+sin(a*1.3)*22,sin(a)*110);d.rotation.set(.3,-a-PI/2,sin(a*2)*.15);const f=sin(T*13+i)*.8;m['w'+(i*2+1)].rotation.x=f;m['w'+(i*2+2)].rotation.x=PI-f}
 if(o.cape){const S=tp(-28,246);o.cape.set((u,v)=>{const a=(u-.5),wv=sin(T*2.4+v*3.4+u*5)*9*v,b=v*v*(34+dash*120+mv*26);return[S[0]-6-b-v*18+wv-abs(a)*-14*(1-v),S[1]-v*(222-dash*50),a*(92+v*96)+wv*.4]})}
 if(o.scarf){const S=tp(-20,256);o.scarf.forEach((c,i)=>c.set((u,v)=>{const s=i?1:-1;return[S[0]-v*(150+i*26),S[1]-v*46+sin(T*4-v*6+i)*15*v,s*(14+v*34)+cos(T*3-v*5+i*2)*12*v+(u-.5)*(5+v*15)]}))}
 finish(o,e,e.fl>0?.4:0,D.acc,D.eye,e.hp<e.mhp*.33);if(o.cm){const u=o.cm.uniforms;u.uFlash.value=e.fl>0?.4:0;u.uAcc.value.set(D.acc);u.uA.value=al;const t=al<.985;if(o.cm.transparent!=t){o.cm.transparent=t;o.cm.needsUpdate=true}}
 alpha(o,al);return true}
// 立体の腕：肩から手まで。ひじは下・外へ曲げる
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_p=new THREE.Vector3(),HR=[0,0,0];
function arms3(A,B,sx,sy,sz,hx,hy,hz,l,up){_a.set(hx-sx,hy-sy,hz-sz);let d=_a.length()||.01;const mx=l*1.98;if(d>mx){_a.multiplyScalar(mx/d);d=mx}hx=sx+_a.x;hy=sy+_a.y;hz=sz+_a.z;_b.copy(_a).multiplyScalar(1/d);_p.set(-.7,up?.8:-.9,Math.sign(sz)*.7);_p.addScaledVector(_b,-_p.dot(_b)).normalize();const h=Math.sqrt(Math.max(0,l*l-d*d/4)),ex=(sx+hx)/2+_p.x*h,ey=(sy+hy)/2+_p.y*h,ez=(sz+hz)/2+_p.z*h;bone(A,sx,sy,sz,ex,ey,ez);bone(B,ex,ey,ez,hx,hy,hz);HR[0]=hx;HR[1]=hy;HR[2]=hz;return HR}

// ---------- SERAPHIM：六翼の機械天使（姿勢の値は元コードの szSkel と同じ） ----------
const PW='#eef1f7',PS='#c5ccda',PK='#2a2d3a',PG='#e7c46a';
const SR={body:()=>[F([[-44,-236],[-29,-244],[0,-248],[29,-244],[44,-236],[36,-205],[22,-178],[0,-167],[-22,-178],[-36,-205]].map(p=>[p[0],-p[1]-206]),30,0,206,0,PW,0,5),F([[-30,28],[30,28],[22,-6],[0,-20],[-22,-6]],10,16,206,0,PS,0,3),['c',30,26,24,0,160,0,PK,0],['t',52,7,0,0,158,0,PG,0,PI/2],['c',12,16,14,0,254,0,PK,0],
  ['s',14,32,32,18,206,0,'#dff8ff',1],['t',36,5,0,19,206,0,PG,0,0,PI/2],...ring(6,(i,a)=>ray(a,19,10,6,19,206,PG,0)),...S2(['p',[[0,0],[34,-2],[42,-16],[34,-34],[12,-26]],30,5,0,246,34,PW,0,0,-PI/2],['k',14,44,4,-6,262,62,PS,0,.95],[31,3,3,0,232,66,PG,0,0,0,0,0],['k',8,56,4,-8,276,18,PK,0,.26],[2,26,2,14,190,26,'#fff',2,.5,0,0,0])],
 head:()=>[['s',30,42,28,0,20,0,PW,0],['s',16,34,22,8,18,0,PS,0],[4,3,20,14.6,20,0,'#fff',3,0,0,0,0],[3,14,3,14,34,0,PG,0],...S2(['k',9,40,4,-6,54,12,PW,0,.42],['p',[[0,0],[26,12],[20,4],[1,-8]],4,1,-4,24,12,PS,0,0,-PI/2]),['k',9,46,4,-4,60,0,PG,0]],
 ring0:()=>[['t',54,3.4,0,0,0,0,'#ffeaa0',1,PI/2],['t',66,1.6,0,0,0,0,'#fff',2,PI/2],...ring(12,(i,a)=>[2,2,8,cos(a)*30,0,sin(a)*30,'#fff',2,0,PI/2-a,0,0])],
 ua:()=>[[12,1,12,0,-.5,0,PK,0,0,0,0,.05],[15,.6,16,0,-.4,0,PW,0,0,0,0,.05]],fa:()=>[[12,1,13,0,-.5,0,PW,0,0,0,0,.05],[13,.12,14,0,-.14,0,PG,0,0,0,0,.05],[2,.6,3,6.4,-.5,0,'#fff',2,0,0,0,0]],hand:()=>[[9,14,9,0,-5,0,PK,0],['k',5,14,4,2,-16,3,PG,0,0,0,PI],['k',5,14,4,2,-16,-3,PG,0,0,0,PI]],
 th:()=>[[15,1,15,0,-.5,0,PK,0,0,0,0,.05]],sn:()=>[['p',[[-9,0],[9,0],[6,-.7],[1,-1],[-5,-.7]],16,.01,0,0,0,PW,0],[4,.7,4,7,-.36,0,PG,0,0,0,0,.02]],
 skirt:()=>[['p',[[-10,0],[10,0],[4,-74],[0,-84],[-4,-74]],5,1.6,0,0,0,PW,0,0,PI/2],[6,3,13,0,-58,0,PG,0]],bone:()=>[[11,1,9,0,-.5,0,PK,0,0,0,0,.05],[4,.94,11,0,-.5,0,PG,0,0,0,0,.02]],
 plate:()=>[['p',[[-.02,-.5],[.3,-.56],[1,0],[.55,.42],[0,.5]].map(p=>[p[0]*100,p[1]*17]),4,1.3,0,0,0,PW,0],['p',[[.06,-.3],[.34,-.34],[.86,-.02],[.5,.22],[.06,.24]].map(p=>[p[0]*100,p[1]*17]),6,1,0,0,0,PS,0],['p',[[.08,.44],[.55,.38],[1,-.02],[1.02,.03],[.56,.5],[.08,.54]].map(p=>[p[0]*100,p[1]*17]),4.6,.2,0,0,0,'#fff',2]]};
[92,120,150,182,214,248,284].forEach((R,i)=>{SR['h'+i]=()=>[['t',R*2,i?2.6:3.8,0,0,0,0,i%2?'#aaeeff':'#ffe8a0',1,0,PI/2],...ring(i%3==1?6:i%3==0?24:18,(q,a)=>i%3==1?['k',9,14,4,0,cos(a)*R,sin(a)*R,'#c8f4ff',1,a]:[2,q%3==0?16:7,2,0,cos(a)*(R-(q%3==0?8:4)),sin(a)*(R-(q%3==0?8:4)),i%2?'#aaeeff':'#ffe8a0',1,a,0,0,0])]});
dim(SR,.3);const WN3=[7,6,5];
function sera(e){const Z=e.sz;if(!Z)return false;const z=Z.z,al=cl(z.alpha,0,1)*g.globalAlpha,x=e.x-cam,dr=Math.sign(P.x-e.x)||-1,gl=1-z.dim;
 const o=take('sera',()=>{const s=spec(SR,'sr'),q={body:s.body,head:s.head,ring0:s.ring0};for(const i of[1,2]){q['a'+i]=s.ua;q['b'+i]=s.fa;q['g'+i]=s.hand;q['t'+i]=s.th;q['s'+i]=s.sn}for(let i=0;i<7;i++){q['h'+i]=s['h'+i];q['k'+i]=s.skirt}for(let i=0;i<6;i++){q['u'+i]=q['v'+i]=s.bone;for(let j=0;j<WN3[i>>1]+3;j++)q['p'+i+'_'+j]=s.plate}return rig(q,'#8ae8ff','#c8f8ff')}),m=o.m;
 place(o,x,e.y,-46);if(al<=.02){o.r.visible=false;return true}o.b.scale.setScalar(1.06);face(o,e,dr,.42);
 // z.lean は体の傾き。中心（高さ206）まわりに回す
 const ln=z.lean*(dr>0?1:-1),R=(X,Y,Zz)=>{const c=cos(ln),s=sin(ln),d=Y-206;return[X*c+d*s,206+d*c-X*s,Zz]};let q=R(0,0,0);m.body.position.set(q[0],q[1],0);m.body.rotation.z=-ln;q=R(0,258,0);m.head.position.set(q[0],q[1],0);m.head.rotation.set(0,z.head*.5,-ln-.05);
 m.ring0.visible=z.hh>.02&&gl>.05;q=R(-2,334,0);m.ring0.position.set(q[0],q[1],0);m.ring0.rotation.y=T*.8;m.ring0.scale.setScalar(.4+.6*z.hh);
 for(let i=0;i<2;i++){const s=i?1:-1,A=s<0?z.aL:z.aR,B=s<0?z.bL:z.bR,sx=R(2,230,s*46),ez=s*(46+sin(A)*50),ey=230-cos(A)*50,a2=A-B,f=.5+sin(A)*.4,hz=ez+s*sin(a2)*40,hy=ey-cos(a2)*42,el=R(6,ey,ez),h=R(6+f*24,hy,hz);bone(m['a'+(i+1)],...sx,...el);bone(m['b'+(i+1)],...el,...h);m['g'+(i+1)].position.set(...h);
  const sw=sin(T*1.6+i)*2,k=R(8+sw,i?92:84,s*15),a=R(-6,i?14:4,s*9),t=R(0,150,s*13);bone(m['t'+(i+1)],...t,...k);bone(m['s'+(i+1)],...k,...a)}
 for(let i=0;i<7;i++){const a=(i-3)*.72,c=m['k'+i];q=R(cos(a)*13,158,sin(a)*19);c.position.set(...q);c.rotation.set(0,-a,.24+sin(T*1.3+i)*.05,'YXZ')}
 for(let i=0;i<7;i++){const h=m['h'+i],a=cl(z.hc-i,0,1)*gl;h.visible=a>.03;if(!h.visible)continue;q=R(-26-i*3,224,0);h.position.set(...q);h.rotation.x=T*(.1+.045*i)*(i%2?-1:1)*z.hsp;h.scale.setScalar(z.hsc*(.6+.4*a))}
 // 翼：元の角度（外向き・下が正）を YZ 面へ。外ほど後ろへ引く
 for(let i=0;i<6;i++){const k=szWing(z,i),d=k.d,w=k.w,s=k.s,X=(zz,b)=>-14-abs(zz)*.2-d.j*7-(b||0),pt=(p,b)=>R(X(p[0],b),-p[1],p[0]),r=pt(k.R),E=pt(k.E),Tp=pt(k.Tp);bone(m['u'+i],...r,...E);bone(m['v'+i],...E,...Tp);
  const fan=d.fan*w.f*(.12+.88*k.o),n=d.n;const put=(M,ax,ay,a,len,bw,b)=>{const p=pt([ax,ay],b);M.position.set(...p);M.rotation.set(0,s>0?-PI/2-.2:PI/2+.2,-a,'YXZ');M.scale.set(len/100,bw/17*1.35,1)};
  for(let j=0;j<n;j++){const u=j/(n-1);put(m['p'+i+'_'+j],L(k.Tp[0],k.E[0],u*.92),L(k.Tp[1],k.E[1],u*.92),k.th2-.22+u*fan,d.pl*(1-.48*u)*w.ps,d.bw*(1-.3*u),j*1.6)}
  for(let j=0;j<3;j++){const u=.22+j*.27;put(m['p'+i+'_'+(n+j)],L(k.R[0],k.E[0],u),L(k.R[1],k.E[1],u),k.th1+.8+j*.12*k.o,(48-j*5)*w.ps,9,-3)}}
 const g0=Math.min(1.6,.5+z.bl*.5+z.cg*.12)*(.3+.7*gl);finish(o,e,e.fl>0?.35:0,'#8ae8ff','#e0fcff',0);o.mt.uniforms.uAcc.value.multiplyScalar(g0);alpha(o,al);return true}

// ---------- TIAMAT：四足の竜（骨組みは元コードの tiaSkel / tLeg / tWing と同じ計算） ----------
const TC='#3a1c24',TK='#241015',TB='#d9ccbe',TM='#5a1420';
const spine=(x,y,h,w,a,z)=>['k',w,h,4,x,y+h*.36,z||0,'#1a0c10',0,0,PI/4,a];
const TI={body:()=>{const o=(x,y)=>[x+330,y-250],E=(w,h,d,x,y,c,rz)=>['s',w,h,d,...o(x,y),0,c,0,0,0,rz||0],r=[E(250,190,190,-268,232,TC,.12),E(360,176,200,-110,226,TC),E(270,214,214,70,240,TC,-.12),E(300,120,150,-90,180,TM),E(170,150,170,150,262,TC,-.4)];
  for(let i=0;i<10;i++){const u=i/9,q=o(L(-372,150,u),L(272,330,u)-(i==1?0:0)+sin(u*PI)*4);r.push(spine(q[0],q[1],[44,64,58,80,70,92,76,88,66,54][i],20,.62))}
  for(let i=0;i<8;i++){const q=o(-236+i*50,146+abs(i-3.5)*3);r.push([44,12,96-abs(i-3.5)*8,q[0],q[1],0,TM,0,0,0,0,4])}
  for(const s of[-1,1]){r.push(['s',150,170,74,...o(-262,232),s*76,TC,0],['s',130,170,70,...o(74,250),s*84,TC,0]);for(let i=0;i<6;i++){const q=o(-190+i*42,238+(i%2)*14);r.push([5,70-i%3*14,3,q[0],q[1],s*(97-(i==0?4:0)),'#fff',2,s*.22,0,.5-(i%3)*.4,0]);r.push([34,4,3,q[0]+14,q[1]-22,s*(93),'#fff',2,s*.4,0,-.5,0])}for(let i=0;i<5;i++){const q=o(-300+i*96,286+i*8);r.push(['k',16,34,4,q[0],q[1],s*(66+i*4),'#1a0c10',0,s*.9,0,.5])}}return r},
 seg:()=>[['c',1,1.1,1,0,-.5,0,TC,0],['c',1.08,.3,1,0,-.3,0,TK,0],[.5,1,.86,-.24,-.5,0,TM,0,0,0,0,.05]],tail:()=>[['c',1,1.1,1,0,-.5,0,TC,0],['c',1.1,.34,1,0,-.3,0,TK,0]],
 spk:()=>[['k',24,1,4,0,.5,0,'#1a0c10',0,0,PI/4],['k',5,1.03,4,2,.5,0,'#fff',2,0,PI/4]],tip:()=>[['p',[[-10,-22],[58,0],[-10,22],[-22,0]],14,5,0,0,0,'#1a0c10',0],['p',[[-10,-24],[62,0],[-10,24],[58,0]],4,.4,0,0,0,'#fff',2]],
 leg:()=>[['c',1,1.04,.92,0,-.5,0,TC,0],['s',1.1,.5,1.05,0,-.1,0,TC,0]],paw:()=>[['s',56,30,54,6,14,0,TC,0],...[-1,0,1].flatMap(i=>[['k',15,40,5,44,9,i*18,TB,0,0,0,-PI/2-.25],['s',26,20,17,24,13,i*18,TK,0]]),['k',12,26,5,-24,14,0,TB,0,0,0,PI/2+.3]],
 head:()=>[['p',[[-42,22],[-18,46],[30,52],[72,43],[104,26],[60,-14],[0,-20],[-38,-10]],74,16,0,0,0,TC,0],['p',[[50,42],[110,30],[160,17],[190,3],[184,-9],[150,-14],[60,-18]],46,11,0,0,0,TC,0],[70,7,50,60,46,0,TK,0,0,0,-.16],[78,4,30,134,24,0,TK,0,0,0,-.24],['k',14,38,4,150,30,0,'#1a0c10',0,0,PI/4,.2],
  ...S2(['s',26,13,10,60,26,34,'#fff',3],['s',5,12,11.5,63,26,35,'#120208',0],[42,8,10,58,37,33,TK,0,0,0,-.2],['s',10,6,6,178,6,16,'#ff3048',1],...[0,1,2,3,4,5,6].map(i=>['k',7,i%4==1?28:16,4,62+i*18,-20-(i%4==1?5:0),(i<2?28:20)-i*1.1,TB,0,0,0,PI]),
   ...[[0,36,34,-30,26],[-46,72,48,-52,24],[-104,104,60,-64,20],[-166,118,66,-60,14]].map((a,i)=>['k',a[4]+8,82-i*6,7,a[0]-24,a[1]+12,a[2]-6,i%2?'#1a0c10':'#241318',0,.12,0,1.05+i*.1]),
   ...[[30,56,22],[-6,98,30],[-46,136,36]].map((a,i)=>['k',22-i*5,64,6,a[0]-8,a[1]+14,a[2],'#1a0c10',0,.16,0,.55+i*.12]),['k',12,54,5,-46,-4,36,'#1a0c10',0,.4,0,1.5],['k',10,44,5,-38,-26,32,'#1a0c10',0,.5,0,1.8]),['s',30,20,46,-30,4,0,TC,0]],
 jaw:()=>[['p',[[0,4],[60,-6],[130,-9],[164,-10],[156,-26],[110,-35],[40,-39],[-10,-30]],44,9,0,0,0,TK,0],[128,3,30,82,-9,0,'#c02038',1,0,0,-.05,0],...S2(...[0,1,2,3,4,5,6].map(i=>['k',6,i%3==2?20:13,4,44+i*17,1-i*.8,18-i*1.2,TB,0]),['k',9,26,5,20,-42,16,'#1a0c10',0,.5,0,2.6])],
 orb:()=>[['s',1,1,1,0,0,0,'#ffd8d8',1]]};
dim(TI,.62);
function tia(e){const Z=e.tz;if(!Z||typeof tiaSkel!='function')return false;const z=Z.z,ph=Z.ph,S=tiaSkel(z),x=e.x-cam,al=(z.alpha==null?1:cl(z.alpha,0,1))*g.globalAlpha*(e.vis===0?.12:1);
 const o=take('tia',()=>{const s=spec(TI,'ti'),q={body:s.body,head:s.head,jaw:s.jaw,tip:s.tip,orb:s.orb};for(let i=0;i<7;i++){q['n'+i]=s.seg;q['q'+i]=s.spk}for(let i=0;i<16;i++)q['t'+i]=s.tail;for(let i=0;i<7;i++)q['r'+i]=s.spk;for(let i=0;i<4;i++){for(let j=0;j<3;j++)q['l'+i+j]=s.leg;q['f'+i]=s.paw}for(let i=0;i<14;i++)q['w'+i]=s.leg;const r=rig(q,'#ff2a40','#ff3a4a');r.cm=V.chMat({acc:'#ff2a40',eye:'#f33',ds:1});r.wings=[0,1].map(()=>wing(r.b,r.cm));return r}),m=o.m;
 const tn=cl((z.turn==null?1:z.turn),-1,1),k=.86;place(o,x,e.y,-70);o.b.scale.setScalar(k);const yaw=Math.acos(tn);o.b.rotation.set(0,yaw+(tn>0?-.36:.36)*(1-Math.sin(yaw)),0);
 const y=p=>-p[1],hip=S.hip;m.body.position.set(hip[0],-hip[1],0);m.body.rotation.z=-S.ra;const g0=z.glow*(.75+.25*sin(T*3.1));
 // 首
 const nb=S.nb,hb=S.hb,cp=[(nb[0]+hb[0])/2-20,(nb[1]+hb[1])/2-46],N=[];for(let i=0;i<=7;i++){const u=i/7,v=1-u;N.push([v*v*nb[0]+2*v*u*cp[0]+u*u*hb[0],-(v*v*nb[1]+2*v*u*cp[1]+u*u*hb[1])])}
 const tube=(M,a,b,w,d,za,zb)=>{bone(M,a[0],a[1],za||0,b[0],b[1],zb||0);M.scale.x=w;M.scale.z=d||w};
 const hz=sin(T*.8)*14;for(let i=0;i<7;i++){const a=N[i],b=N[i+1],w=L(136,78,i/6.5),za=hz*(i/7)*(i/7),zb=hz*((i+1)/7)*((i+1)/7);tube(m['n'+i],a,b,w,w*.92,za,zb);spk(m['q'+i],a,b,w*.42,L(60,34,i/6),za)}
 m.head.position.set(hb[0],-hb[1],hz);m.head.rotation.set(0,-hz*.004,-S.ha);const H=(X,Y)=>{const c=cos(S.ha),s=sin(S.ha);return[hb[0]+X*c+Y*s,-hb[1]-X*s+Y*c]};let q=H(-4,-16);m.jaw.position.set(q[0],q[1],hz);m.jaw.rotation.set(0,-hz*.004,-S.ha-z.jaw*.62);
 q=H(136,-20-z.jaw*18);m.orb.position.set(q[0],q[1],hz);m.orb.visible=z.mouth>.05;m.orb.scale.setScalar(20+z.mouth*46);
 // 尾
 const tp=[[S.tr[0],-S.tr[1]]],tz=[0];let a=PI-.16+z.tailA+S.ra,px=S.tr[0],py=S.tr[1];for(let i=1;i<=16;i++){a+=-.038+sin(T*1.3-i*.45)*.045*(i/16)+sin(z.whip-i*.55)*z.tailW*.075;px+=cos(a)*46;py+=sin(a)*46;if(py>-8){py=-8;a=L(a,PI,.5)}tp.push([px,-py]);tz.push(sin(T*.9-i*.32)*i*i*.75)}
 for(let i=0;i<16;i++){const w=Math.max(8,L(118,84,Math.min(1,i/3))*Math.pow(1-i/17,.85));tube(m['t'+i],tp[i],tp[i+1],w,w,tz[i],tz[i+1]);if(i>0&&i<15&&i%2)spk(m['r'+(i>>1)],tp[i+1],tp[i],w*.42,L(58,18,i/15),tz[i])}
 {const A=tp[16],B=tp[15];m.tip.position.set(A[0],A[1],tz[16]);m.tip.rotation.set(0,PI,-Math.atan2(A[1]-B[1],B[0]-A[0]),'YXZ')}
 // 脚
 [[0,1,PI],[1,1,PI*1.5],[0,0,0],[1,0,PI*.5]].forEach((c,i)=>{const G=tLeg(S,z,c[0],c[1],c[2]),s=c[1]?-1:1,p=G.pts,zs=[72,92,88,86];for(let j=0;j<3;j++){const w=(G.ws[j]+G.ws[j+1])*.56;tube(m['l'+i+j],[p[j][0],-p[j][1]],[p[j+1][0],-p[j+1][1]],w,w,s*zs[j],s*zs[j+1])}m['f'+i].position.set(G.foot[0],Math.max(0,-G.foot[1]),s*zs[3])});
 for(let i=0;i<2;i++)o.wings[i](S,z,i?-1:1,m,i*7);
 set(o,e,e.fl>0?.3:0);if(V.F&&V.F.on)o.b.rotation.y+=z.spin*6.283;tint(o,ph==3&&sin(T*3)>.4?'#c050ff':'#ff2a40',ph==3?'#d070ff':'#ff3a4a',0);const u=o.mt.uniforms,c2=o.cm.uniforms;u.uAcc.value.multiplyScalar(.35+g0*1.2+z.spine*.6);u.uEye.value.multiplyScalar(cl(z.eye,.1,2));c2.uAcc.value.copy(u.uAcc.value);c2.uFlash.value=u.uFlash.value;c2.uA.value=al;const t=al<.985;if(o.cm.transparent!=t){o.cm.transparent=t;o.cm.needsUpdate=true}alpha(o,al);return true}
function spk(M,a,b,off,h,z){const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;let nx=-dy/d,ny=dx/d;if(ny<0){nx=-nx;ny=-ny}M.position.set(a[0]+nx*off,a[1]+ny*off,z||0);M.rotation.z=-Math.atan2(nx,ny)+.5;M.scale.set(1,h,1)}
function wing(par,mt){const NV=3*(7*4),gm=new THREE.BufferGeometry(),p=new Float32Array(NV*3),c=new Float32Array(NV*3),em=new Float32Array(NV);gm.setAttribute('position',new THREE.BufferAttribute(p,3).setUsage(THREE.DynamicDrawUsage));gm.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(NV*3),3).setUsage(THREE.DynamicDrawUsage));gm.setAttribute('color',new THREE.BufferAttribute(c,3));gm.setAttribute('em',new THREE.BufferAttribute(em,1));const M=new THREE.Mesh(gm,mt);M.frustumCulled=false;par.add(M);let first=1;const ca=new THREE.Color('#2a0a12'),cb=new THREE.Color('#5c1020');
 return(S,z,sd,m,b0)=>{const w=cl(z.wing,0,1.2),R0=S.wr,fa=sin(z.flap)*(.05+.16*Math.min(1,w*1.4));
  const K=(a,b,k,h)=>{const q=w<.5?[L(a[0],h[0],w/.5),L(a[1],h[1],w/.5)]:[L(h[0],b[0],(w-.5)/.5),L(h[1],b[1],(w-.5)/.5)],an=(fa+S.ra)*k,c=cos(an),s=sin(an),X=q[0]*c-q[1]*s,Y=q[0]*s+q[1]*c,d=Math.hypot(X,Y),sp=Math.min(1,w*1.5);return[R0[0]+X*.62-20,-(R0[1]+Y*(.8+fa*.4)),sd*(46+d*(.2+.5*sp)+fa*k*90)]};
  const O=[R0[0],-R0[1]-10,sd*46],E=K(TWF.e,TWS.e,.5,TWH.e),Wr=K(TWF.w,TWS.w,1,TWH.w),Fg=TWF.f.map((q,i)=>K(q,TWS.f[i],1.15,TWH.f[i])),Rt=K(TWF.r,TWS.r,.2,TWH.r);Rt[2]=sd*70;
  const bn=(i,A,B,t)=>{const M=m['w'+(b0+i)];bone(M,...A,...B);M.scale.x=M.scale.z=t};bn(0,O,E,34);bn(1,E,Wr,24);for(let i=0;i<5;i++)bn(2+i,Wr,Fg[i],11-i);
  let n=0;const v=(q,cc)=>{p.set(q,n*3);if(first)c.set([cc.r,cc.g,cc.b],n*3);n++},tri=(A,B,C)=>{v(A,ca);v(B,cb);v(C,cb)},mid=(A,B,t)=>[L((A[0]+B[0])/2,Wr[0],t),L((A[1]+B[1])/2,Wr[1],t)-4,L((A[2]+B[2])/2,Wr[2],t)];
  const pts=[...Fg,Rt];for(let i=0;i<5;i++){const M=mid(pts[i],pts[i+1],.26);tri(Wr,pts[i],M);tri(Wr,M,pts[i+1])}tri(Wr,Rt,E);tri(E,Rt,O);const Mz=mid(Fg[0],E,.4);tri(Wr,Fg[0],Mz);while(n<NV)v(O,ca);first=0;gm.attributes.position.needsUpdate=true;gm.computeVertexNormals()}}

// ---------- 追加の敵（BASTION / DEADLINE / PHANTOM / MEDIC / SIEGE）と追加ボス（CITADEL / BATTERY / WRAITH） ----------
const A0='#1c2434',A1='#2c3a54',A2='#435676',DKK='#0f131d',lb=(w,d,c)=>()=>[[w,1,d,0,-.5,0,c,0,0,0,0,.05],[w*.2,.6,d*.3,w*.5,-.5,0,'#fff',2,0,0,0,0]];
const tk=(k,x)=>x.map(a=>{const b=a.slice(),i=typeof b[0]=='string'?1:0;for(const j of b[0]=='p'?[4,5,6]:[0,1,2,3,4,5])if(typeof b[i+j]=='number')b[i+j]*=k;if(b[0]=='p'){b[1]=b[1].map(q=>[q[0]*k,q[1]*k]);b[2]*=k;b[3]*=k}if(b[0]=='k'||(i==0&&false))b[3]=a[3];return b});
const NB={
bastion:{h:62,hip:25,sh:46,z:7,l:14,run:7,m:{torso:()=>[[26,24,28,-1,38,0,A1,0,0,0,0,5],[20,10,32,-2,48,0,A2,0],['s',9,12,12,-15,40,0,'#ff8a20',1],['t',15,2,0,-14,40,0,DKK,0,0,PI/2],[1.6,14,2,12.4,38,8,'#fff',2,0,0,0,0],[1.6,14,2,12.4,38,-8,'#fff',2,0,0,0,0],...S2([14,11,11,0,48,19,A2,0],[14.4,1.4,11.4,0,53,19,'#fff',2,0,0,0,0]),[15,11,14,1,57,0,A1,0],[2,2.8,11,9,58,0,'#fff',3,0,0,0,0]],th:lb(10,10,DKK),sh:lb(11,12,A1),ft:()=>[[18,5,12,2,2.5,0,A2,0]],ua:lb(7,7,DKK),fa:lb(8,8,A1),wp:()=>[[5,64,40,0,0,0,'#27405c',0,0,0,0,3],[3,54,30,3,0,0,'#355a80',0,0,0,0,2],[1.4,60,1.8,4.4,0,17,'#fff',2,0,0,0,0],[1.4,60,1.8,4.4,0,-17,'#fff',2,0,0,0,0],...[-2,-1,0,1,2].map(i=>[1.4,1.4,26,5,i*11,0,'#fff',2,0,0,0,0]),['s',4,12,12,5,0,0,'#bff0ff',1]]}},
deadline:{h:52,hip:23,sh:41,z:4,l:12.6,run:9,m:{torso:()=>[[12,18,14,0,33,0,'#241a26',0],[14,6,17,0,41,0,'#3c2834',0],['c',13,22,22,-2,19,0,'#1c141e',0],[1.4,20,2,5.6,21,5,'#fff',2,0,0,.16,0],[1.4,20,2,5.6,21,-5,'#fff',2,0,0,.16,0],[6,15,8,-8,35,0,'#1c141e',0],[11,10,10,1,48,0,'#3c2834',0],['c',4,6,4,7,48.5,2.6,DKK,0,0,0,PI/2],['s',3,3.6,3.6,10.4,48.5,2.6,'#fff',3],[1.4,1.6,8,6.8,48.4,-1,'#fff',3,0,0,0,0]],th:lb(5.4,5.4,DKK),sh:lb(5,5.4,'#2c2030'),ft:()=>[[10,3,5.4,1.6,1.5,0,'#3c2834',0]],ua:lb(4.4,4.4,DKK),fa:lb(4.6,4.6,'#2c2030'),wp:()=>[[24,5,4,2,0,0,'#1a1420',0],[42,2.4,2.4,34,.8,0,'#3a3046',0],[8,3.6,3.6,55,.8,0,DKK,0],[2.4,2,2,59.6,.8,0,'#fff',3,0,0,0,0],['c',4,15,4,6,5,0,DKK,0,0,0,PI/2],[10,6,3,-13,-1.4,0,'#1a1420',0],[30,1,4.3,8,-2,0,'#fff',2,0,0,0,0],[3,8,2.4,1,-5,0,DKK,0]]}},
phantom:{h:46,hip:20,sh:35,z:3.2,l:11,run:13,m:{torso:()=>[[9,17,11,0,28,0,'#241a38',0],[11,6,14,.4,34,0,'#3a2a58',0],[1,12,2,5,29,0,'#fff',2,0,0,0,0],[9.6,10,8.6,1,41,0,'#1c1430',0,0,0,0,3],[1.6,2,8,6.2,41.6,0,'#fff',3,0,0,0,0],['k',4,10,4,-3,48,0,'#3a2a58',0,0,0,.6]],th:lb(4.4,4.4,'#140e22'),sh:lb(3.8,4,'#241a38'),ft:()=>[[8,2.2,4,2,1.1,0,'#3a2a58',0]],ua:lb(3.4,3.4,'#140e22'),fa:lb(3.6,3.6,'#241a38'),wp:()=>[['p',[[0,-1.4],[24,-1],[33,2.6],[24,1.8],[0,1.6]],1.4,.5,0,0,0,'#efe4ff',0],['p',[[0,-2],[24,-1.6],[34,2.4],[24,-.6],[0,-.8]],1.6,.1,0,0,0,'#fff',2],['c',2.6,8,2.6,-4,0,0,'#140e22',0,0,0,PI/2]]},scarf:1},
medic:{h:44,hip:18,sh:32,z:5,l:9.6,run:7,m:{torso:()=>[['s',24,25,23,0,28,0,'#264a40',0],['s',19,16,24,2,30,0,'#34685a',0],[2,12,3.4,12.6,28,0,'#fff',2,0,0,0,0],[2,3.4,12,12.6,28,0,'#fff',2,0,0,0,0],...S2(['c',7,22,7,-13,31,6,'#14241e',0],['c',7.6,3,7.6,-13,26,6,'#fff',2],['c',7.6,3,7.6,-13,34,6,'#fff',2]),[11,8,12,3,42,0,'#264a40',0],[1.6,2.4,9,9,42.4,0,'#fff',3,0,0,0,0],['c',1.2,12,1.2,0,50,4,DKK,0],['s',4,4,4,0,56,4,'#fff',2]],th:lb(5.6,5.6,'#101c18'),sh:lb(5.4,5.8,'#264a40'),ft:()=>[[11,3.4,7,2,1.7,0,'#34685a',0]],ua:lb(4,4,'#101c18'),fa:lb(4.4,4.4,'#264a40'),wp:()=>[['c',7,8,5,4,0,0,'#14241e',0,0,0,PI/2],['s',6,6,6,9,0,0,'#c8ffe6',1],['t',11,1.4,0,9,0,0,'#fff',2,0,PI/2]]}},
wraith:{h:150,hip:60,sh:108,z:8,l:34,run:0,float:1,m:{torso:()=>[['c',34,52,46,0,96,0,'#2c2048',0],['c',46,50,72,-2,48,0,'#1e1434',0],...ring(10,(i,a)=>['k',20,46+(i%3)*14,4,cos(a)*30-3,14-(i%3)*6,sin(a)*30,'#1e1434',0,-sin(a)*.2,a,PI+cos(a)*.2]),...ring(8,(i,a)=>[2,60,2,cos(a)*28-2,56,sin(a)*28,'#fff',2,-sin(a)*.22,0,cos(a)*.22,0]),[30,10,60,0,118,0,'#3c2c64',0],...S2(['k',22,40,5,-4,128,32,'#3c2c64',0,.75],['s',22,18,20,0,116,28,'#2c2048',0]),
  ['s',24,31,24,6,140,0,'#e8e0f0',0],['k',44,46,6,-6,150,0,'#1e1434',0],[3,3.6,18,17,143,0,'#fff',3,0,0,0,0],[2,16,1.6,17.4,134,4,'#2c2048',0,0,0,0,0],['s',10,10,10,18,104,0,'#d8b0ff',1]],ua:lb(9,9,'#1e1434'),fa:lb(10,10,'#3c2c64'),wp:()=>[['p',[[0,-4],[74,-3],[104,9],[76,6],[0,5]],4,1.6,0,0,0,'#efe4ff',0],['p',[[0,-5],[74,-4.4],[108,9],[74,-.6],[0,-2]],4.6,.2,0,0,0,'#fff',2],[14,10,10,-2,0,0,'#2c2048',0]]},scarf:1,cape:'#1c1230'}};
NB.citadel={h:200,hip:80,sh:150,z:32,l:42,run:16,m:{torso:()=>tk(3.1,[[34,30,34,-1,38,0,A1,0,0,0,0,6],[26,11,40,-3,50,0,A2,0],['s',12,17,17,-18,40,0,'#ff8a20',1],['t',21,2.6,0,-17,40,0,DKK,0,0,PI/2],...S2([1.6,18,1.6,16.4,38,10,'#fff',2,0,0,0,0],[18,14,14,0,49,24,A2,0],[18.4,1.2,14.4,0,55,24,'#fff',2,0,0,0,0],['c',6,20,7,2,60,16,DKK,0,0,0,-.5],['c',4.4,1,4.4,7,68.6,16,'#ffb050',1,0,0,-.5]),['c',6,20,7,4,62,0,DKK,0,0,0,-.5],[15,10,15,8,55,0,A1,0],[2,2.4,12,15.8,56,0,'#fff',3,0,0,0,0]]),th:lb(34,34,DKK),sh:lb(38,40,A1),ft:()=>[[62,16,46,6,8,0,A2,0],[63,2.4,47,6,3,0,'#fff',2,0,0,0,0]],ua:lb(24,24,DKK),fa:lb(28,28,A1),wp:()=>tk(3.1,[[7,68,46,0,0,0,'#27405c',0,0,0,0,3.4],[4,56,34,4,0,0,'#355a80',0,0,0,0,2.4],...S2([1.4,64,1.8,5.6,0,20,'#fff',2,0,0,0,0],['k',8,16,4,3,26,16,A2,0,0,0,-PI/2],['k',8,16,4,3,-26,16,A2,0,0,0,-PI/2]),...[-2,-1,0,1,2].map(i=>[1.4,1.2,30,6.4,i*11,0,'#fff',2,0,0,0,0]),['s',5,17,17,6,0,0,'#bff0ff',1],['t',24,1.6,0,7,0,0,'#fff',2,0,PI/2]])}};
const Q4={siege:{h:74,k:1,m:{body:()=>[[62,24,44,0,42,0,'#4a3a24',0,0,0,0,6],[48,9,50,-2,53,0,'#6a5432',0],...[-1.5,-.5,.5,1.5].flatMap(i=>S2([9,3,1.6,i*14,38,22.4,'#fff',2,0,0,0,0])),[14,14,26,30,44,0,'#2c2214',0],[2,4,18,37.4,46,0,'#fff',3,0,0,0,0],['c',10,20,12,-26,54,12,DKK,0,0,0,.3],['c',10,20,12,-26,54,-12,DKK,0,0,0,.3]],gun:()=>[['c',24,18,28,0,0,0,'#2c2214',0,0,0,-PI/2],['c',18,46,22,26,0,0,'#3c2e1a',0,0,0,-PI/2],['c',22,8,22,48,0,0,'#6a5432',0,0,0,-PI/2],['c',13,1,13,52.4,0,0,'#ff8a30',1,0,0,-PI/2],['t',24,2,0,30,0,0,'#fff',2,0,PI/2]],up:lb(9,9,DKK),lo:lb(11,11,'#4a3a24'),ft:()=>[[16,5,14,2,2.5,0,'#6a5432',0]]},gun:[2,60,0,1]},
 battery:{h:160,k:1,m:{body:()=>[[190,62,110,0,92,0,'#4a3a24',0,0,0,0,14],[140,24,124,-10,122,0,'#6a5432',0,0,0,0,8],...[-2.5,-1.5,-.5,.5,1.5,2.5].flatMap(i=>S2([20,5,2,i*28,78,56,'#fff',2,0,0,0,0])),['s',26,34,34,92,94,0,'#ff5a20',1],['t',44,6,0,92,94,0,DKK,0,0,PI/2],[34,34,72,80,120,0,'#2c2214',0],[4,6,54,98,124,0,'#fff',3,0,0,0,0],...S2([64,32,34,-54,146,34,'#2c2214',0,0,0,.22],...[0,1].flatMap(i=>[0,1].map(j=>['c',13,4,13,-48+i*22,164+i*5,26+j*17,'#ff9a40',1,0,0,.22])))],gun:()=>[[52,34,40,-8,0,0,'#3c2e1a',0],...S2([140,9,8,76,0,10,'#8a94a8',0],[132,2,2,78,0,5,'#ff3a2a',1,0,0,0,0]),[16,22,34,70,0,0,'#6a5432',0],[16,22,34,122,0,0,'#6a5432',0]],up:lb(24,24,DKK),lo:lb(28,28,'#4a3a24'),ft:()=>[[44,12,38,4,6,0,'#6a5432',0],[45,2,39,4,2,0,'#fff',2,0,0,0,0]]},gun:[24,150,0,0]}};
const TELL=/W$|snipe|mark|wind|barrage|carpet|mortar|aim|plant|chan/;
function nx(e){const k=e.boss?e.bk:e.k;if(Q4[k])return quad4(e,k);const D=NB[k];if(!D)return false;const x=e.x-cam,f=e.fd||(P.x>e.x?1:-1),ai=e.ai||'',K=e.h/D.h,
 o=take('x'+k,()=>{const s=spec(D.m,'x'+k),q={torso:s.torso,wp:s.wp};if(!D.float)for(const i of[1,2]){q['t'+i]=s.th;q['s'+i]=s.sh;q['f'+i]=s.ft}for(const i of[1,2]){q['a'+i]=s.ua;q['b'+i]=s.fa}if(k=='phantom'||k=='wraith')q.wq=s.wp;const r=rig(q,e.c,e.ey);if(D.scarf||D.cape){r.cm=V.chMat({acc:e.c,eye:e.ey,ds:1});if(D.scarf)r.scarf=[cloth(r.b,1,8,r.cm,e.c,1)];if(D.cape)r.cape=cloth(r.b,6,6,r.cm,D.cape,1)}return r}),m=o.m;
 place(o,x,e.y,e.boss?-46:-12-((e._z3=e._z3??Math.random())*26));o.b.scale.setScalar(K);face(o,e,f,.34);const dv=abs(e.x-(e._px??e.x));e._px=e.x;const mv=e._mv=(e._mv||0)+((dv>.15?1:0)-(e._mv||0))*Math.min(1,dtG*7),R=D.sh/46,ph=(e.anT||0)*(e.boss?4:9),run=D.run*mv*(ai=='chg'?1.7:1);
 const low=e.gb>0||ai=='rec',up=ai=='wind'||ai=='slamW'||ai=='dashW',sl=ai=='slash'||ai=='dash',fl=D.float?6+sin((e.anT||0)*2)*5:0,ln=sl?.5:up?.12:low?.3:ai=='chg'?.34:k=='phantom'?.24:.06,hy=D.hip*(low?.9:1)+fl+abs(sin(ph))*1.2*R*mv,tx=sin(ln),ty=cos(ln),S=[tx*(D.sh-D.hip),hy+ty*(D.sh-D.hip)];
 m.torso.position.set(-tx*D.hip,hy-D.hip*ty,0);m.torso.rotation.z=-ln;
 if(!D.float)for(let i=0;i<2;i++){const s=i?1:-1,p=ph+(i?PI:0),fx=L(s*D.z*.5,sin(p)*run,mv),fy=Math.max(0,cos(p))*run*.5,j=joint(0,hy,fx,fy+D.h*.07,D.l,D.l,1),kx=j[0],ky=j[1],z=s*D.z;bone(m['t'+(i+1)],0,hy,z,kx,ky,z);bone(m['s'+(i+1)],kx,ky,z,fx,fy+D.h*.06,z);m['f'+(i+1)].position.set(fx,fy,z)}
 const sz=(k=='citadel'?70:k=='bastion'?18:k=='wraith'?28:k=='deadline'?8.5:k=='phantom'?7:10),arm=(i,X,Y,Zz)=>arms3(m['a'+i],m['b'+i],S[0],S[1],i==1?sz:-sz,X,Y,Zz,D.l*.86*(k=='citadel'?1.05:1));let h;
 if(k=='bastion'||k=='citadel'){const q=k=='citadel'?3.1:1,b=(ai=='bash'||ai=='chg'?12:0)*q,sy=D.h*(low?.4:.52)+(up?D.h*.14:0);m.wp.position.set((21+(low?-2:0))*q+b,sy,q*3);m.wp.rotation.set(0,0,low?-.55:up?.2:-.05);if(ai=='bashW')m.wp.position.x+=sin(T*40)*.8;arm(1,(17)*q+b,sy,q*9);arm(2,(17)*q+b,sy-3*q,-q*6)}
 else if(k=='deadline'){let a=.45;if(ai=='aim')a=-Math.atan2(sin(e.ang),cos(e.ang)*f);else if(ai=='rec')a=-.6;const gx=S[0]+9,gy=S[1]-3;m.wp.position.set(gx,gy,3);m.wp.rotation.z=a;arm(1,gx+1,gy-3,4);arm(2,gx+13*cos(a),gy+13*sin(a)-2,1)}
 else if(k=='medic'){const c=ai=='chan';h=arm(1,S[0]+(c?17:12),S[1]-(c?1:8),9);m.wp.position.set(h[0],h[1],h[2]);m.wp.rotation.z=c?0:-.4;m.wp.scale.setScalar(c?1.25+sin(T*20)*.15:1);arm(2,S[0]+6+sin(ph)*4,S[1]-15,-11)}
 else{const q=k=='wraith'?2.9:1,n=e.n%2,a1=up?2.2:sl?(n?-.5:.7):-.9,a2=up?1.9:sl?(n?.5:-.8):-1.2;h=arm(1,S[0]+(up?-2:12)*q,S[1]+(up?14:-7)*q,(sl?4:11)*q);m.wp.position.set(h[0],h[1],h[2]);m.wp.rotation.set(0,sl?.5:-.15,a1);h=arm(2,S[0]+(up?0:9)*q,S[1]+(up?12:-10)*q,-(sl?4:11)*q);m.wq.position.set(h[0],h[1],h[2]);m.wq.rotation.set(0,sl?-.5:.15,a2)}
 if(o.scarf){const q=D.h/46;o.scarf[0].set((u,v)=>[S[0]-(2+v*30)*q,S[1]+(2-v*4+sin(T*8-v*5+(e.ph||0))*5*v)*q,(cos(T*5-v*4)*4*v+(u-.5)*(3+v*3))*q])}
 if(o.cape)o.cape.set((u,v)=>[S[0]-16-v*(26+mv*20)+sin(T*3+u*5+v*3)*7*v,S[1]+8-v*102,(u-.5)*(50+v*66)]);
 let a=1;if(k=='phantom'||k=='wraith')a=ai=='mark'?Math.max(.08,e.t/.42*.55):ai=='rec'?.62+.32*sin(T*30):1;if(e.boss&&e.ent>0)a=1;const tel=e.boss&&TELL.test(ai)&&Math.floor(T*14)%2;finish(o,e,e.fl>0?.6:tel?.22:0,e.c,e.ey||'#ffb030',0);if(!e.boss)o.mt.uniforms.uEye.value.set(e.ey);else o.mt.uniforms.uEye.value.set('#ffd080');alpha(o,a);if(o.cm){const u=o.cm.uniforms;u.uA.value=a;u.uAcc.value.set(e.c);u.uFlash.value=e.fl>0?.6:0;const t=a<.985;if(o.cm.transparent!=t){o.cm.transparent=t;o.cm.needsUpdate=true}}return true}
function quad4(e,k){const D=Q4[k],K=e.h/D.h,x=e.x-cam,f=e.fd||(P.x>e.x?1:-1),ai=e.ai||'',b=k=='battery',o=take('x'+k,()=>{const s=spec(D.m,'x'+k),q={body:s.body,gun:s.gun};for(let i=1;i<5;i++){q['u'+i]=s.up;q['l'+i]=s.lo;q['f'+i]=s.ft}return rig(q,e.c,e.ey)}),m=o.m;
 place(o,x,e.y,b?-46:-20);o.b.scale.setScalar(K);face(o,e,f,.34);const pl=/plant|fire|rec/.test(ai),lw=ai=='hopW'?14:pl?(b?6:7):0,q=b?2.7:1,by=-lw+sin(T*2)*.6*q,dv=abs(e.x-(e._px??e.x));e._px=e.x;const mv=e._mv=(e._mv||0)+((dv>.15?1:0)-(e._mv||0))*Math.min(1,dtG*7),ph=(e.anT||0)*(b?5:6),hop=ai=='hop';
 m.body.position.y=by;for(let i=0;i<4;i++){const sx=i<2?1:-1,sz=i%2?1:-1,p=ph+i*1.6+(i==1||i==2?PI:0),X=sx*22*q,Z=sz*19*q,H=38*q+by,fx=sx*(34+(pl?7:0))*q+sin(p)*6*q*mv,fz=sz*(33+(pl?5:0))*q,fy=Math.max(0,cos(p))*5*q*mv+(hop?14*q:0),kx=sx*36*q,kz=sz*35*q,ky=(34*q+by*.7)*(hop?.9:1);bone(m['u'+(i+1)],X,H,Z,kx,ky,kz);bone(m['l'+(i+1)],kx,ky,kz,fx,fy+4*q,fz);m['f'+(i+1)].position.set(fx,fy,fz)}
 let a=.95,r=0;if(b){a=.12;if(ai=='snipe')a=-Math.atan2(sin(e.ang),cos(e.ang)*f)}else if(ai=='fire')r=sin((.35-e.t)/.35*PI)*8;m.gun.position.set(D.gun[0]-cos(a)*r,D.gun[1]+by-sin(a)*r,0);m.gun.rotation.z=a;
 const tel=e.boss&&TELL.test(ai)&&Math.floor(T*14)%2;finish(o,e,e.fl>0?.6:tel?.22:0,e.c,e.ey||'#ff5a20',0);if(e.boss)o.mt.uniforms.uEye.value.set('#ffd080');alpha(o,1);return true}
V.bk={alpha,S2,ring};
V.nx=e=>{try{return V.live&&nx(e)}catch(x){if(errs++<5)console.error('v3d nx',x);return false}};let errs=0;

// ---------- 元の描画へつなぐ ----------
const id=e=>e.bk=='god'||e.gi!=null?(GODS[e.gi]||{}).id:null;
V.model=e=>{const i=id(e);return i=='seraphim'?!!e.sz:i=='tiamat'?!!e.tz:G[i]?true:e.boss?!!(NB[e.bk]||Q4[e.bk]):!!(NB[e.k]||Q4[e.k])};
const wrap=(old,f)=>function(e){if(V.live&&e&&!e.pv){const st=!P;let r=false;try{r=f(e)}catch(x){if(errs++<5)console.error('v3d boss',x)}if(r)return}return old.apply(this,arguments)};
drawGod=wrap(drawGod,e=>{const i=id(e);return G[i]?god(e,i):false});drawSera=wrap(drawSera,sera);drawTia=wrap(drawTia,tia);
})();
