// ============================================================================
// Cyber;Alpha 3D — 武器の3Dモデル（全13種）
// 元の描画関数（katana / gun / drawScythe / vDagger / drawPhGun …）が「どこに・どの角度で」描くかは
// そのまま使い、絵の代わりに同じ場所へ3Dモデルを置く。+X＝切っ先・銃口、Y＝上、原点＝握り。
// 閉じた関数の中にある武器（BERSERK / TERMINUS / VΛNQUISH / LONGINATE / GATLING / ABYSS）は
// build.py が元コードに1行ずつ入れたフックから呼ばれる。
// 残像など半透明の描画は false を返して元の絵にまかせる。
// ============================================================================
(function(){'use strict';const V=window.V3D;if(!V||!V.ready)return;
const {cl,mix,build}=V,HP=Math.PI/2,E0=new THREE.Euler();
const F=p=>p.map(q=>[q[0],-q[1]]);           // 元の絵（Y下向き）の点列を裏返す
const D0='#1a2130',D1='#2a3448',D2='#414e66',D3='#6d7d94',SV='#8b99ae',WH='#b9c6d8',BK='#10141d';
const X=(d,l,x,y,z,c,em,d2)=>['c',d,l,d2||d,x,y,z,c,em||0,0,0,HP];      // X方向の円柱（d=根元側ではなく -X 側の太さ）
const PO=(p,t,b,c,em,z,y)=>['p',p,t,b,0,y||0,z||0,c,em||0];                // 押し出し
const GEO={};const geo=(k,f)=>GEO[k]||(GEO[k]=build(f()));
// 曲線まじりの点列（[x,y] か [cx,cy,x,y]）を折れ線にする
function curve(pts,m,n){const o=[];let c=null;for(const p of pts){if(p.length==2)c=[p[0],p[1]],o.push(m(c[0],c[1]));else{for(let i=1;i<=n;i++){const t=i/n,s=1-t;o.push(m(s*s*c[0]+2*s*t*p[0]+t*t*p[2],s*s*c[1]+2*s*t*p[1]+t*t*p[3]))}c=[p[2],p[3]]}}return o}
function strip(p,w){const a=[],b=[];for(let i=0;i<p.length;i++){const q=p[Math.max(0,i-1)],r=p[Math.min(p.length-1,i+1)],dx=r[0]-q[0],dy=r[1]-q[1],l=Math.hypot(dx,dy)||1,k=w*(i==0||i==p.length-1?.2:1);a.push([p[i][0]-dy/l*k,p[i][1]+dx/l*k]);b.unshift([p[i][0]+dy/l*k,p[i][1]-dx/l*k])}return[...a,...b]}
const wrap=(x0,x1,st,d,c)=>{const o=[];for(let x=x0;x<=x1;x+=st)o.push(['t',d,1.1,0,x,0,0,c,0,0,HP+.5,0]);return o};
const flash=(x,y,r)=>[['s',r*1.5,r*1.1,r*1.1,x+r*.5,y,0,'#fff2c8',1],...[0,1,2,3,4].map(i=>['k',r*.9,r*2.6,4,x+r*1.1,y+Math.cos(i*1.257)*r*.8,Math.sin(i*1.257)*r*.8,'#ffb040',1,-Math.sin(i*1.257)*.9,0,-HP+Math.cos(i*1.257)*.75])];

// ---------- 形 ----------
const S={
// 0 BLADE：反りのある刀。鍔・柄巻き・光る刃文
m:{body:()=>[PO([[3,2.5],[30,2.9],[54,4.5],[69,7.4],[63,2.6],[52,.3],[28,-1.9],[3,-2.3]],2.6,1.3,'#9fb0c8'),PO([[6,2.6],[30,3.0],[54,4.6],[60,5.7],[54,3.7],[30,1.9],[6,1.5]],3.2,.4,'#27324a'),
  ['c',10.5,1.5,10.5,2.6,0,0,D1,0,0,0,HP],['t',10.4,.9,0,2.6,0,0,'#fff',2,0,HP],['c',5.4,2.6,5,4.6,0,0,D3,0,0,0,HP],X(3.9,17,-7,0,0,BK,0),...wrap(-14.5,-1,2.7,3.9,'#5a6c90'),X(4.8,2.2,-16.2,0,0,D3),['s',2,2,2,-17.6,0,0,'#fff',2]],
 edge:()=>[PO([[5,-1.5],[28,-1.0],[51,1.0],[62.5,3.2],[69.5,7.5],[63.2,2.2],[52,-.3],[28,-2.6],[5,-3.0]],1.5,.5,'#fff',2),PO([[10,.8],[30,1.0],[50,2.3],[50,1.7],[30,.4],[10,.2]],3.3,.1,'#fff',2)]},
// 1 SHOTGUN
s:{body:()=>[[23,9,6.4,3,4.6,0,D1,0],[15,2,5,2,9.6,0,D3,0,0,0,0,0],X(4,42,35,6.2,0,D2),X(3.4,36,32,2,0,D0),[3,8.5,5,17,4.2,0,D0,0],PO(F([[-6,-8.6],[-24,-6.4],[-27,3.6],[-22,4.6],[-6,-1]]),5,1,'#232c3c'),[2,10,5.6,-26,1.4,0,BK,0],PO(F([[-1,0],[7,0],[4.6,11.5],[-3,11.5]]),4.6,.8,BK),['t',7,.9,0,10,-1,0,D2,0],
  [2.4,2.4,1.4,55,9,0,'#ff5a6a',1],...[0,1,2].map(i=>['c',2.3,5,2.3,-3+i*4,5.4,4,'#d02a40',0]),...[0,1,2].map(i=>['c',2.4,1.2,2.4,-3+i*4,2.6,4,'#e8c060',0]),[8,1,6.8,8,7.4,0,'#ff2a4a',1,0,0,0,0],X(5.2,5,56,6.2,0,D0),[1,3.4,5.6,55.6,6.2,0,D3,0,0,0,0,0],[1,3.4,5.6,57.6,6.2,0,D3,0,0,0,0,0]],
 pump:()=>[[17,6.6,7.2,30,2,0,'#2c3648',0,0,0,0,1.6],...[0,1,2,3,4].map(i=>[1,7,7.7,24.5+i*2.8,2,0,BK,0,0,0,0,0])],flash:()=>flash(59,6.2,6)},
// 2 ASSAULT RIFLE
r:{body:()=>[[27,9,6,9,5,0,D1,0],[25,7.4,6.6,34,5.4,0,'#354058',0],...[0,1,2,3].map(i=>[3,3,7,26+i*5,5.4,0,BK,0,0,0,0,0]),X(3.4,14,51,5.6,0,D2),X(5,7,59,5.6,0,D0),...[0,1].map(i=>[1,1.4,5.6,57.6+i*2.6,5.6,0,D3,0,0,0,0,0]),[43,1.5,3.4,19,10.6,0,D3,0,0,0,0,0],...[0,1,2,3,4,5,6,7,8].map(i=>[2.2,1.2,3.6,0+i*4.6,11.8,0,D0,0,0,0,0,0]),
  PO(F([[-4,-9],[-22,-7],[-25,-5],[-25,4],[-20,4],[-14,-1],[-4,-2]]),4.6,.9,'#232c3c'),[2,10,5.4,-25,1,0,BK,0],PO(F([[2,0],[9,0],[6,11],[-1,11]]),4.4,.8,BK),['t',6.6,.9,0,12,-1.2,0,D2,0],
  X(7,15,15,15.6,0,D0),['c',8,3,7,23,15.6,0,D1,0,0,0,HP],['c',6,.6,6,24.7,15.6,0,'#19e0ff',2,0,0,HP],['c',5,.6,5,7.3,15.6,0,'#ff5060',1,0,0,HP],[4,3,3,15,12.4,0,D1,0],['c',3,3,3,15,19.8,0,D2,0],[2,5,1.4,48,9.6,0,D0,0],[16,1.2,6.4,8,6.2,0,'#ff2a4a',1,0,0,0,0],[3,8,3,34,-1.4,0,BK,0]],
 mag:()=>[PO(F([[10,0],[17,0],[20.5,14],[13,16]]),4.2,.7,'#3a465c'),PO(F([[11.8,2],[12.6,2],[15.4,14],[14.6,14.2]]),4.6,.1,'#19e0ff',2)],flash:()=>flash(63,5.6,4.6)},
// 3 GATLING（銃身は別に回す）
q:{body:()=>[[42,19,14,13,3,0,D1,0,0,0,0,3],[24,4,7,16,17.6,0,D0,0],[3,4,4,9.5,14,0,D2,0],[3,4,4,23.5,14,0,D2,0],['c',22,14,22,39,3,0,'#2c374c',0,0,0,HP],...[0,1,2].map(i=>['t',22,1.2,0,35+i*4,3,0,BK,0,0,HP]),PO(F([[-6,-6],[-26,-3],[-26,7],[-6,5]]),7,1.2,'#232c3c'),PO(F([[-2,2],[6,2],[3,15],[-4,15]]),5,.8,BK),
  ['c',21,11,21,8,-14,0,'#26304a',0,HP],['t',19,1.4,0,8,-14,5.6,'#ffd24a',1],['t',19,1.4,0,8,-14,-5.6,'#ffd24a',1],['c',6,12,6,8,-14,0,D3,0,HP],...[0,1,2,3,4,5].map(i=>['c',2.6,6,2.2,14+i*2.4,-7+i*1.9,4.5,'#d8a63a',0,HP]),[17,1.2,14.6,4,3.2,0,'#ff2a4a',1,0,0,0,0]],
 led:()=>[0,1,2,3,4].map(i=>[3.2,1.8,14.8,-2+i*5,8.4,0,'#fff',2,0,0,0,0]),
 bar:()=>[...[0,1,2,3,4,5].map(i=>X(3.6,52,72,Math.cos(i*1.0472)*6.6,Math.sin(i*1.0472)*6.6,'#5b6880')),...[0,1,2,3,4,5].map(i=>X(2,.8,98.2,Math.cos(i*1.0472)*6.6,Math.sin(i*1.0472)*6.6,'#05070b')),X(19,4.5,60,0,0,D1),X(19,5,88,0,0,D1),['t',18.4,1.2,0,90.6,0,0,D3,0,0,HP],X(4,50,71,0,0,BK)],
 hot:()=>[0,1,2,3,4,5].map(i=>X(4,8,95,Math.cos(i*1.0472)*6.6,Math.sin(i*1.0472)*6.6,'#fff',2)),flash:()=>flash(100,3,8)},
// 4 GRAVOID：浮いた輪で重力球を束ねる銃
v:{body:()=>[[28,15,11,-16,0,0,D0,0,0,0,0,3],[8,12,12,-22,0,0,D1,0],[8,12,12,-12,0,0,D1,0],[8,20,13,1,0,0,D1,0,0,0,0,2],[20,7,8,-17,-9,0,BK,0],[17,8,9,4,-10,0,BK,0],...[-1,1].flatMap(s=>[PO(F([[5,-9],[20,-9.5],[33,-6],[20,-4.5],[5,-4]]),3,.8,'#34304e',0,s*4.5),PO(F([[5,9],[20,9.5],[33,6],[20,4.5],[5,4]]),3,.8,'#34304e',0,s*4.5),[28,1,.8,-16,3,s*5.8,'#fff',2,0,0,0,0]]),[1.2,14,13.4,1,0,0,'#fff',2,0,0,0,0]],
 core:()=>[['s',9,9,9,12,0,0,'#fff',2],['s',6,6,6,12,0,0,'#f6e8ff',1]],r1:()=>[['t',19,1.3,0,0,0,0,'#fff',2]],r2:()=>[['t',22,1.2,0,0,0,0,'#fff',2,0,HP],['t',14,1,0,5,0,0,'#fff',2,0,HP]],flash:()=>[['s',20,20,20,38,0,0,'#d8a0ff',1]]},
// 6 PHANTOM：二丁拳銃
f:{body:()=>[PO(F([[-3.2,-2.6],[-2.6,-5],[23.8,-5],[26.6,-3.6],[26.6,-.4],[-2.6,-.4]]),4.4,.8,'#4b4266'),[20,2.2,3.8,11,-.4,0,'#2a2240',0],PO(F([[-1.2,0],[6,0],[4.4,8.4],[-3,7.8]]),3.8,.7,'#241c38'),['t',6,.7,0,9,-1.4,0,'#4a4060',0],[7,1,4.8,12,3.6,0,BK,0,0,0,0,0],[18,.8,4.9,13,1.6,0,'#fff',2,0,0,0,0],[1.4,1.4,1.2,24,5.4,0,'#fff',2,0,0,0,0],[2,1.4,3,-1,5.4,0,D2,0],X(2.6,3,27.6,2.7,0,D3),...[0,1,2,3].map(i=>[.7,3,5,-.8+i*1.4,2.8,0,BK,0,0,0,0,0]),[4,1.2,4.2,.6,-7.6,0,'#fff',2,0,0,-.05,0]],flash:()=>[['s',9,5,5,33,2.7,0,'#ffffff',1],['k',5,14,4,38,2.7,0,'#fff',2,0,0,-HP]]},
// 7 VIPER：双短剣
z:{body:()=>[PO(F([[3.6,-3.2],[25,-2.6],[38,0],[26,2.6],[3.6,3.2]]),2.4,1.2,'#565e74'),PO(F([[5,-3.6],[24,-2.9],[24,-1.7],[5,-1.6]]),2.8,.3,'#2b2430'),...[0,1,2,3].map(i=>['k',2,2.4,4,6+i*3.4,3.7,0,'#2b2430',0,0,0,.5]),PO(F([[.2,-3.1],[2.8,-7],[4.2,-3],[4.2,3],[2.8,7],[.2,3.1]]),3.8,.8,'#4a2a36'),X(3.6,10,-4.4,0,0,'#1e1016'),...wrap(-8,-1,2.1,3.6,'#7a3040'),['t',4.6,1,0,-11,0,0,D3,0],['s',2.6,2.6,4.6,2.4,0,0,'#fff',2]],
 edge:()=>[PO(F([[5,3.4],[26,2.8],[38.6,0],[26,2.0],[5,2.5]]),1.6,.3,'#fff',2),PO(F([[7,.3],[22,.2],[22,-.3],[7,-.4]]),2.7,.05,'#fff',2)]},
// 8 BERSERK：歯車の大剣（原点は握り。刀身は+18から）
k:{body:()=>[PO(F([[8,-15],[116,-16],[163,1],[140,9],[112,14.5],[80,17.2],[45,17.6],[8,16]]),9,4,'#39424f'),...[-1,1].flatMap(s=>[...[[40,-14,10,7],[68,-15,10,7],[94,-15,9,6],[116,-14,14,5]].map(([x,y,w,h])=>[w,h,2,x+w/2,-(y+h/2),s*4.8,'#5b687c',0]),[96,1,.6,62,-9.4,s*4.9,BK,0,0,0,0,0]]),
  PO(F([[-7,-12],[2,-21],[12,-17],[13,-6],[13,8],[11,19],[2,22],[-7,12]]),15,3,'#3d4759'),[8,4,16.4,7,16,0,D3,0],[8,4,16.4,7,-17,0,D3,0],[4,1.2,16.8,7,16.4,0,'#fff',2,0,0,0,0],[4,1.2,16.8,7,-17.4,0,'#fff',2,0,0,0,0],X(6.8,31,-21,0,0,D0),...wrap(-33,-8,4.2,6.8,'#5a6880'),['c',9,3,9,-27,0,0,D2,0,0,0,HP],['c',9,3,9,-14,0,0,D2,0,0,0,HP],PO(F([[-50,0],[-41,-7],[-36,-5],[-36,5],[-41,7]]),7,1.6,D2),['s',4,4,8,-40,0,0,'#fff',2]],
 teeth:()=>TE.map(t=>PO(F(t),4.6,1,'#4c5869')),tglow:()=>TE.map(t=>PO(F([[t[1][0]+2,t[1][1]+1],t[2],[t[3][0]-1,t[3][1]]]),5,.1,'#fff',2)),
 edge:()=>[PO(F([...ED,...EI.slice().reverse()]),2.6,.6,'#fff',2),PO(F([...ED.slice(1,-1),...ED.slice(1,-1).map((p,i)=>[p[0]+(EI[i+1][0]-p[0])*1.25,p[1]+(EI[i+1][1]-p[1])*1.25]).reverse()]),1.2,.3,'#dff8ff',1)],
},
// 10 TERMINUS：「;」の鍔をもつ黒い片刃
n:{body:()=>[PO(F([[4,-4.4],[64,-2.8],[78,0],[62,3.4],[36,4.4],[4,3.4]]),2.8,1.3,'#22302b'),PO(F([[6,-4.8],[63,-3.1],[63,-2.2],[6,-3.2]]),3.4,.3,'#4c6158'),PO(F([[-1.2,-10],[4.2,-10],[4.2,10],[-1.2,10]]),7,1,'#0d1512'),X(5,18,-8,0,0,BK),...wrap(-15.5,-2,2.8,5,'#3c5248'),[2.6,4,4,-18,0,0,'#fff',2,0,0,0,0]],
 semi:()=>[['c',3.6,8.2,3.6,1.5,4.8,0,'#fff',2,HP],PO(F([[.1,2.4],[3.2,2.4],[.7,7.4]]),8,.1,'#fff',2)],edge:()=>[PO(F([[6,3.0],[36,4.0],[62,3.0],[78.6,0],[62,4.1],[36,5.1],[6,4.0]]),1.6,.3,'#fff',2)],
 code:()=>[0,1,2,3,4,5,6].map(i=>[4+((i*37)%5),1.1,3.3,12+i*7,.2,0,'#fff',2,0,0,0,0])},
// 11 VΛNQUISH：鞭の柄
wg:{body:()=>[X(6,16,4,0,0,BK),...wrap(-2,11,2.6,6,'#555e6c'),X(8,2.4,-3.6,0,0,SV),['s',5.4,5.4,5.4,13.4,0,0,WH,0],X(7,2,12,0,0,D2)],hot:()=>[X(8.4,1.4,-3.6,0,0,'#ff4820',1)]},
// 9 ABYSS：背中の核
y:{body:()=>[['s',15,20,14,0,0,0,'#1c1724',0],['t',17,2.2,0,0,0,0,'#6b5a34',0],['t',17,2.2,0,0,0,0,'#4a4256',0,HP,0,0],...[0,1,2,3,4].map(i=>['k',4,10,5,Math.cos(i*1.257+1)*9,Math.sin(i*1.257+1)*11,0,'#3a3346',0,0,0,i*1.257+1-HP])],core:()=>[['s',6,13,15.4,0,0,0,'#fff',2]]}
};
// 大剣の歯・刃・歯車の形（元コードと同じ計算）
var TE,ED,EI,GR;
(function(){const sp=s=>{const L=108,L2=Math.hypot(47,17),t=s*(L+L2);if(t<L){const u=t/L;return[8+108*u,-15-u]}const u=(t-L)/L2;return[116+47*u,-16+17*u]};TE=[];for(let i=0;i<9;i++){const s=.08+i*.095,p=sp(s),n=s<.7?[0,-1]:[.34,-.94],t=s<.7?[1,0]:[.94,.34],h=9+((i*5)%4)*1.6,w=6.2;TE.push([[p[0]-t[0]*w,p[1]-t[1]*w+3],[p[0]+n[0]*h*.55-t[0]*(w+3),p[1]+n[1]*h*.55-t[1]*(w+3)],[p[0]+n[0]*h-t[0]*(w+6),p[1]+n[1]*h-t[1]*(w+6)],[p[0]+n[0]*h*.45+t[0],p[1]+n[1]*h*.45+t[1]],[p[0]+t[0]*w,p[1]+t[1]*w+3]])}
 const Q=[[163,1],[112,20],[8,16]],eg=s=>{const m=1-s;return[0,1].map(k=>m*m*Q[0][k]+2*m*s*Q[1][k]+s*s*Q[2][k])};ED=[];EI=[];for(let i=0;i<=18;i++){const s=i/18,p=eg(s),a=eg(Math.max(0,s-.01)),b=eg(Math.min(1,s+.01)),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=.8+5.6*Math.pow(Math.sin(Math.PI*Math.min(1,s*1.02)),.6);ED.push([p[0]-dy/l*-1.4,p[1]+dx/l*-1.4]);EI.push([p[0]-dy/l*w,p[1]+dx/l*w])}
 GR=[{x:30,y:0,r:10,n:10},{x:57,y:-1,r:12,n:12},{x:84,y:-2,r:9,n:10},{x:106,y:-5,r:6,n:8}]})();
function gear(q){const p=[],r=q.r;for(let i=0;i<q.n;i++){const a=i/q.n*6.283,b=a+3.1416/q.n;p.push([Math.cos(a)*r*.8,Math.sin(a)*r*.8],[Math.cos(a+.08)*r,Math.sin(a+.08)*r],[Math.cos(b-.08)*r,Math.sin(b-.08)*r],[Math.cos(b)*r*.8,Math.sin(b)*r*.8])}return[PO(p,11.4,.5,'#66758c'),['t',r*1.15,1.2,0,0,0,5.8,BK,0],['t',r*1.15,1.2,0,0,0,-5.8,BK,0]]}
S.k={...S.k,...Object.fromEntries(GR.map((q,i)=>['g'+i,()=>gear(q)])),...Object.fromEntries(GR.map((q,i)=>['l'+i,()=>[['c',q.r*.75,12.6,q.r*.75,0,0,0,'#fff',2,HP]]]))};
// 5 REAPER：元の原画と同じ輪郭を押し出した大鎌
(function(){const K=1.05,AR=-.00675*K,AI=-.18935*K,m=(x,y)=>{const dx=x-985,dy=y-300;return[143.5+AR*dx+AI*dy,-(3+AI*dx-AR*dy)]},C=p=>curve(p,m,4);
const EDGE=[[1052,512],[1075,452,1138,453],[1190,455,1194,480],[1190,486,1182,492],[1215,478,1255,488],[1296,502,1300,522],[1296,524,1286,526],[1350,545,1385,640],[1404,720,1388,792]];
const BLADE=[...EDGE,[1424,700,1405,632],[1370,520,1300,475],[1230,425,1170,413],[1100,400,1085,412],[1066,424,1060,436],[1046,412,1032,408],[1052,440,1030,492],[1046,484,1052,512]];
const BODY=[[985,300],[1070,300,1112,318],[1160,335,1215,372],[1290,395,1340,455],[1385,500,1403,530],[1424,610,1418,680],[1412,740,1388,792],[1410,700,1385,640],[1350,540,1280,500],[1200,450,1100,440],[1050,440,1034,408],[1015,380,1022,345],[1012,338,990,338],[1020,325,985,300]];
const HORNS=[[[985,300],[1070,298,1112,318],[1170,342,1240,410],[1150,372,1100,332],[1060,314,1020,316],[1010,306,985,300]],[[1010,261],[1052,268,1084,284],[1096,318,1150,320],[1170,328,1188,341],[1156,328,1130,330],[1128,350,1142,366],[1110,344,1078,306],[1066,288,1010,261]],[[1172,346],[1200,364,1212,360],[1228,378,1250,376],[1258,360,1224,322],[1310,366,1372,480],[1336,428,1290,408],[1250,392,1208,376],[1200,366,1172,346]],[[1378,455],[1384,498,1407,530],[1424,600,1419,660],[1408,580,1376,508],[1382,490,1378,455]]];
const MOON=[[969,304],[925,322,918,352],[927,360,922,372],[914,420,918,412],[945,430,966,476],[972,440,1000,425],[1040,385,1016,340],[1004,336,986,338],[1012,370,1004,398],[985,424,960,422],[934,412,934,370],[942,325,969,304]];
const CLAW=[[728,414],[790,378,840,366],[856,360,864,353],[855,378,862,385],[850,400,862,424],[846,404,820,402],[770,398,728,414]];
const CROSS=[[888,254],[891,322,897,336],[904,341,912,342],[896,346,896,362],[912,378,930,376],[960,376,992,379],[960,382,930,384],[904,390,898,404],[896,424,910,431],[898,434,896,440],[890,480,889,527],[884,480,881,440],[878,434,868,431],[880,424,880,404],[872,390,848,384],[872,376,880,362],[880,346,866,342],[874,341,880,336],[886,322,888,254]];
const c0=m(888,380);
S.x={body:()=>[PO(C(BODY),5.4,1.2,'#33264a'),...HORNS.map((h,i)=>PO(C(h),i==0?7.4:6.4,1,'#54407a')),PO(C(MOON),7,1.2,'#5c4a84'),PO(C(CLAW),6,1.2,'#4a3a6c'),X(4.4,136,38,0,0,'#2c2142'),...[-14,4,23,42,61,79].map((x,i)=>['k',4.2,10,5,x+2,(i%2?-1:1)*5.4,0,'#5a4680',0,0,0,(i%2?Math.PI-.5:.5)*-1]),...[-14,4,23,42,61,79].map((x,i)=>['k',3.6,8,5,x+6,0,(i%2?-1:1)*5,'#5a4680',0,(i%2?-1:1)*HP,0,0]),['k',5,16,6,-36,0,0,'#6a56a0',0,0,0,HP],X(6.4,5,-26,0,0,'#6a56a0'),X(7.4,9,104,-1,0,'#5c4a84',0,5),...[0,1,2,3,4,5,6,7].map(i=>['t',4.8,.7,0,-20+i*15,0,0,'#fff',2,0,HP+.5])],
 glass:()=>[PO(C(BLADE),2.8,1.2,'#8f5ae0')],edge:()=>[PO(strip(C(EDGE),1.0),1.5,.3,'#fff',2),PO(C(CROSS),9,.8,'#fff',2),['s',5,5,11,c0[0],c0[1],0,'#ffffff',1]]}})();
// 12 LONGINATE：装甲を4方向に張った槍
const L4={shaft:()=>[X(7.2,118,-4,0,0,'#4b5566'),...[[-54,9],[-34,6],[-12,8],[13,8],[39,8]].map(([x,w])=>X(10.6,w,x+w/2,0,0,'#76849a')),X(14,18,-74,0,0,'#3c4658'),['k',9,20,6,-92,0,0,SV,0,0,0,HP],...[[-44,9],[-27,14],[-3,15],[22,15]].flatMap(([x,w])=>[0,1,2,3].map(i=>[w,1.2,1.2,x+w/2,Math.cos(i*HP+.78)*3.5,Math.sin(i*HP+.78)*3.5,'#fff',2,i*HP+.78,0,0,0])),X(14.6,2,-73,0,0,'#fff',2)],
 neck:()=>[['c',14,27,14,47,0,0,'#56627a',0,0,0,HP],['c',22,15,22,47,0,0,'#3c4658',0,0,0,HP],['t',22.5,1.6,0,40,0,0,SV,0,0,HP],['t',22.5,1.6,0,55,0,0,SV,0,0,HP],['t',23.4,1.6,0,47.5,0,0,'#fff',2,0,HP],['s',11,11,24,47.5,0,0,'#fff',2]],
 core:()=>[PO(F([[50,0],[58,-7.6],[106,-5],[113,-9.5],[150,0],[113,9.5],[106,5],[58,7.6]]),5,2.4,WH),PO([[58,0],[58,-1],[118,-1],[118,1],[58,1]],5.8,.1,'#fff',2)],
 out:()=>[PO([[54,4],[54,12],[63,21],[82,21],[88,14.5],[106,14.5],[111,8.5],[127,3],[98,4],[72,3.4]],5,1.6,SV),PO([[66,14.6],[73,15.8],[75,12.6],[67,11.4]],5.6,.1,'#fff',2)],mid:()=>[PO([[57,2],[63,11.5],[92,11],[119,4],[88,1]],3.6,.8,'#48546a'),PO([[68,6],[90,6],[106,3.6],[88,4]],4.4,.1,'#fff',2)],
 wing:()=>[PO([[4,0],[-10,6],[-26,17],[-13,16.5],[-4,21],[3,14],[14,9],[17,2]],4,1,'#6a788e'),PO([[-7,8.5],[2,6],[9,6.6],[-2,11]],4.6,.1,'#fff',2)],fin:()=>[PO([[100,3],[107,12],[126,8],[141,1.5],[114,1.5]],3,1.2,WH)],
 flo:()=>[PO([[-10,0],[-6,5],[4,4.2],[13,0],[4,-4.2],[-6,-5]],4,1.4,'#8492a8'),[10,2,4.8,0,0,0,'#fff',2,0,0,0,0]],halo:()=>[...[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>[2.6,15,3.6,0,Math.cos(i*.5236)*44,Math.sin(i*.5236)*44,SV,0,i*.5236+HP,0,0,.6]),['t',94,1.4,0,0,0,0,'#fff',2,0,HP]],jet:()=>[['k',13,64,8,176,0,0,'#fff2c0',1,0,0,-HP]]};
const FLO=[{x:44,y:37,l:21,s:1,p:0},{x:42,y:-36,l:19,s:1,p:2.1},{x:80,y:41,l:25,s:2,p:1.1},{x:78,y:-40,l:23,s:2,p:3.3},{x:14,y:29,l:15,s:2,p:4.4},{x:12,y:-29,l:15,s:2,p:5.2},{x:118,y:33,l:23,s:3,p:.6},{x:116,y:-32,l:21,s:3,p:2.7}];

// ---------- 置き場所 ----------
const pool={},used={};
function mk(k){const r=new THREE.Group(),mt=V.chMat({acc:'#19e0ff'});r.matrixAutoUpdate=false;const m={},add=(n,ge,par)=>{const o=new THREE.Mesh(ge,mt);o.frustumCulled=false;(par||r).add(o);m[n]=o;return o};
 if(k=='l'){for(const n of ['shaft','neck','core','halo','jet'])add(n,geo('l'+n,L4[n]));m.q=[];for(let i=0;i<4;i++){const G=new THREE.Group();G.rotation.x=i*HP;r.add(G);const o={};for(const n of ['out','mid','wing','fin']){o[n]=new THREE.Mesh(geo('l'+n,L4[n]),mt);o[n].frustumCulled=false;G.add(o[n])}m.q.push(o)}m.f=FLO.map(()=>{const o=new THREE.Mesh(geo('lflo',L4.flo),mt);o.frustumCulled=false;r.add(o);return o})}
 else for(const n in S[k])add(n,geo(k+n,S[k][n]));
 GR.forEach((q,i)=>{if(k=='k')for(const n of ['g','l'])m[n+i].position.set(q.x,-q.y,0)});
 if(k=='v'){m.r1.position.x=12;m.r2.position.x=34}
 V.scene.add(r);return{r,m,mt,u:mt.uniforms}}
const M4=new THREE.Matrix4(),R4=new THREE.Matrix4();
V.wpBegin=()=>{for(const k in used)used[k]=0;V.grip=null;for(const o of [segT,segC,plate,barb])if(o)o.count=0};
V.wpEnd=()=>{for(const k in pool)for(let i=used[k]||0;i<pool[k].length;i++)pool[k][i].r.visible=false;for(const o of [segT,segC,plate,barb])if(o){o.instanceMatrix.needsUpdate=true;o.A.needsUpdate=true;o.visible=o.count>0}};
const near=()=>mix(11,(V.fpf||1)*12,V.fpk||0);   // 手の奥行き（一人称では利き手側へ寄せる）
function put(k,opt){const t=g.getTransform(),a=t.a,b=t.b,c=t.c,d=t.d,det=a*d-b*c,s=Math.hypot(a,b),z=opt.z==null?near():opt.z,q=pool[k]||(pool[k]=[]),i=used[k]=used[k]||0;used[k]++;const o=q[i]||(q[i]=mk(k)),e=det<0?-1:1;
 M4.set(a,-c,0,t.e-(V.padX||0)-W/2,-b,d,0,GY-t.f,0,0,s*e,z,0,0,0,1);const fk=opt.z!=null&&k!='f'&&k!='z'?0:V.fpk||0;if(fk>0){const v=V.fpf||1;M4.elements[12]+=v*15*fk;M4.elements[13]-=6*fk;M4.multiply(R4.makeScale(1-.18*fk,1-.18*fk,1-.18*fk))}const ro=(opt.roll||0)*e+fk*(opt.tilt||0)*e;if(ro)M4.multiply(R4.makeRotationX(ro));
 o.r.matrix.copy(M4);o.r.matrixWorldNeedsUpdate=true;o.r.visible=true;return o}
const gp=new THREE.Vector3();function grip(o,a,b){const f=p=>gp.set(p[0],p[1],p[2]||0).applyMatrix4(o.r.matrix).clone();V.grip={a:f(a),b:b?f(b):null}}
const acc=(o,c,k)=>{o.u.uAcc.value.set(c);if(k!=null)o.u.uAcc.value.multiplyScalar(k)};
// opt つきで、いまの2D変換の位置に武器を置く。描けないとき（残像など）は false
V.wpT=function(k,o){if(!V.live||g.globalAlpha<.55)return false;try{return draw3(k,o||{})!==false}catch(e){if(!V._we){V._we=1;console.error('v3d weapon '+k,e)}return false}};
V.wp=function(k,x,y,a,f,o){if(!V.live)return false;o=o||{};g.save();g.translate(x,y);g.scale(f,o.dir||1);if(a)g.rotate(a);if(o.sc)g.scale(o.sc,o.sc);const r=V.wpT(k,o);g.restore();return r};
function draw3(k,p){const act=V.LY.act.x===g,fk=V.fpk||0;let o,m;
 switch(k){
 case'm':{o=put('m',{roll:p.sw?.25:.5,tilt:-.5});acc(o,p.c,p.ch?1.5:1);const L=p.dk?1.5:1;for(const n in o.m)o.m[n].scale.set(L,p.dk?1.25:1,p.dk?1.3:1);if(act)grip(o,[-2,0],p.two?[-13,0]:null);break}
 case's':case'r':case'v':{o=put(k,{roll:.1});m=o.m;m.flash.visible=P.mf>0&&act;if(P.mf>0)m.flash.rotation.x=Math.random()*6;const rl=P.rl>0&&act?1-P.rl/P.rlt:-1;
  if(k=='s'){m.pump.position.x=P.cd>0&&act&&P.mf<=0?-9*Math.sin(Math.min(1,P.cd*3)*Math.PI):0;acc(o,'#ff2a4a');grip3(o,[2,-4],[30+m.pump.position.x,-1.5])}
  if(k=='r'){m.mag.visible=!(rl>=0&&rl<.78);acc(o,'#19e0ff');grip3(o,[4,-4],rl>.2&&rl<.85?[15,-12]:[34,0])}
  if(k=='v'){const h=cl(P.hold||0,0,1);acc(o,'#b468ff');m.r1.rotation.set(T*2.2,T*1.6,0);m.r2.rotation.x=T*3;m.r2.position.x=34+Math.sin(T*3)*1.5+h*4;m.core.scale.setScalar(1);m.core.position.x=0;m.r1.scale.setScalar(1+h*.5+.05*Math.sin(T*8));m.r2.scale.setScalar(1+h*.35);grip3(o,[-8,-9],[8,-11])}break}
 case'q':{o=put('q',{roll:.05});m=o.m;acc(o,p.heat>.45?'#ff6a20':'#ffd24a',.6+p.rpm*.7);m.bar.rotation.x=p.spin;m.bar.position.y=3;m.hot.position.y=3;m.hot.rotation.x=p.spin;m.hot.visible=p.heat>.3||p.od;m.flash.visible=P.mf>0;m.flash.rotation.x=Math.random()*6;if(p.big)o.r.matrix.multiply(R4.makeScale(1.25,1.25,1.25));grip3(o,[1,-7],[16,17]);break}
 case'x':{o=put('x',{roll:act?.22:0,tilt:-.35,z:act?null:2});acc(o,p.c1||'#b060ff',1.25);if(act)grip3(o,[0,0],[30,0]);break}
 case'f':{o=put('f',{roll:.1,z:act?near()*(p.far?-.75:1):0});acc(o,p.c||'#19e0ff');o.m.flash.visible=act&&P.mf>0&&!!P.pside==!!p.far;if(act){const h=[1,-3,0];if(p.far&&V.grip)V.grip.b=gp.set(...h).applyMatrix4(o.r.matrix).clone();else if(!p.far)grip(o,h)}break}
 case'z':{o=put('z',{roll:.45,tilt:-.4,z:p.far?near()*-.8:null});acc(o,'#ff3048',P.vb>0?1.7:1);if(act){if(p.far){grip(o,[-4,0]);V.grip.far=1}else if(V.grip&&V.grip.far){const b=V.grip.a;grip(o,[-4,0]);V.grip.b=b}else grip(o,[-4,0])}break}
 case'k':{const l=p.look;o=put('k',{roll:.18,tilt:-.3});m=o.m;const od=l.od,ed=l.edge||0;acc(o,od?'#789cff':'#36c6ff',.3+ed*1.1);if(l.white>0)o.u.uAcc.value.lerp(WC,l.white*.8);o.u.uFlash.value=(l.white||0)*.35;m.teeth.position.y=(l.open||0)*5;m.tglow.position.y=(l.open||0)*5;m.tglow.visible=l.open>.05||ed>.9;
  GR.forEach((q,i)=>{const r=T*(.4+(l.spin||0))*(i%2?-1:1)*(1.4-i*.15);m['g'+i].rotation.z=-r;m['l'+i].visible=(l.gears||0)>i;m['l'+i].scale.setScalar(1)});grip3(o,[-14,0],[-30,0]);break}
 case'n':{o=put('n',{roll:.3,tilt:-.45});m=o.m;acc(o,'#39ff88',p.act?1.5:.95);for(const n of ['body','edge','code'])m[n].scale.x=p.ln||1;m.code.position.x=(T*(p.act?60:18))%7;grip3(o,[-3,0],p.act?[-13,0]:null);break}
 case'wg':{o=put('wg',{});o.m.hot.visible=p.heat>.1;grip3(o,[4,0],null);break}
 case'y':{o=put('y',{z:-7});acc(o,'#c48cff',.8+.4*Math.sin(T*2));o.m.core.scale.setScalar(1+.06*Math.sin(T*2));break}
 case'l':lance(p);break;
 default:return false}
 return true}
const WC=new THREE.Color('#ffffff');function grip3(o,a,b){if(V.LY.act.x===g)grip(o,a,b)}
function lance(p){const o=put('l',{roll:T*.0+.4,tilt:0}),m=o.m,c01=v=>cl(v,0,1),d=cl(p.dep||0,0,4.15),p1=c01(d),p2=c01(d-1),p3=c01(d-2),p4=cl(d-3,0,1.15),gl=cl(p.gl==null?0:p.gl,0,1.3),t=T,oy=1.5+p1*5+p2*4+p3*5+p4*4,h=1+p3*.2+p4*.14;
 acc(o,p.pal=='gold'?'#ffe08a':'#ffb02c',.55+gl*.8+p1*.3);for(const n of ['neck','core','jet'])m[n].position.x=16;m.core.scale.set(1,1,1);m.core.position.x=16-50*(h-1);m.core.scale.setScalar(h);m.jet.visible=p4>.05;m.jet.scale.set(1,.7+.3*Math.sin(t*41),.7+.3*Math.sin(t*37));m.halo.visible=p4>.02;m.halo.position.x=80;m.halo.rotation.x=t*1.1;m.halo.scale.setScalar(Math.max(.01,c01(p4))*(1+.1*p4));
 m.q.forEach((q,i)=>{const s=i%2?-1:1,k=i%2?.72:1; // 上下は元の形、左右は一回り小さい装甲
  q.wing.position.set(16+40-p3*9-p4*6,7+p2*5+p3*10+p4*5+p3*Math.sin(t*3.2+i)*2.2,0);q.wing.rotation.z=-.02+p2*.62+p3*.12+Math.sin(t*2.7+i*2)*.05*p3;q.wing.scale.setScalar(k);
  q.mid.position.set(16-50*(h-1)+p3*4,oy*.5,0);q.mid.rotation.z=p1*.02+p4*.05;q.mid.scale.setScalar(h*k+(1-k)*.0);if(i%2)q.mid.position.x+=50*(1-k);
  q.out.position.set(16-50*(h-1)+p3*5+p4*9+(i%2?54*(1-k):0),oy*k,0);q.out.rotation.z=p1*.05+p2*.03+p4*.1;q.out.scale.setScalar(h*k);q.fin.visible=p3>.02&&i%2==0;q.fin.position.set(16-50*(h-1)+mix(-16,6,p3)+p4*7,mix(-5,5,p3)+p4*4,0);q.fin.scale.setScalar(h)});
 m.f.forEach((q,i)=>{const f=FLO[i],k=cl(d-f.s,0,1.1);q.visible=k>.03;if(!q.visible)return;const u=1-Math.pow(1-c01(k),3),sg=Math.sign(f.y),an=i*2.4+t*.35;q.position.set(16+mix(62,f.x+p4*4,u)+Math.cos(t*1.9+f.p*2)*2*u,(mix(9,Math.abs(f.y)+p4*5,u))*Math.cos(an),(mix(9,Math.abs(f.y)+p4*5,u))*Math.sin(an));q.rotation.set(an,0,(-.1+.16*Math.sin(t*2+f.p))*u*sg);q.scale.setScalar(f.l/22)});
 grip3(o,[27,0],[-10,0])}

// ---------- 触手（ABYSS）と鞭（VΛNQUISH）：節ごとに立体を並べる ----------
const cy=new THREE.CylinderGeometry(1,1,1,7,1,true),segT=V.instMesh(V.colorGeo(cy,0),V.chMat({acc:'#9a50ff'}),1500,'iCol',3),segC=V.instMesh(V.colorGeo(new THREE.CylinderGeometry(1,1,1,5,1,true),1),V.chMat({}),520,'iCol',3);
const plate=V.instMesh(V.colorGeo(new THREE.BoxGeometry(1,1,1),0),V.chMat({acc:'#ff6040'}),140,'iCol',3),barb=V.instMesh(V.colorGeo((()=>{const q=new THREE.CylinderGeometry(0,.5,1,4);q.translate(0,.5,0);return q})(),0),V.chMat({acc:'#ffffff'}),200,'iCol',3);V.scene.add(segT,segC,plate,barb);
const UP=new THREE.Vector3(0,1,0),va=new THREE.Vector3(),vb=new THREE.Vector3(),vq=new THREE.Quaternion(),vs=new THREE.Vector3(),vm=new THREE.Vector3();
function seg(I,ax,ay,az,bx,by,bz,w,d,r,G,B,ov){if(I.count>=I.instanceMatrix.count)return;va.set(ax,ay,az);vb.set(bx,by,bz);vm.addVectors(va,vb).multiplyScalar(.5);vb.sub(va);const l=vb.length()||.01;vq.setFromUnitVectors(UP,vb.multiplyScalar(1/l));M4.compose(vm,vq,vs.set(w,l*(ov||1.08),d));I.setMatrixAt(I.count,M4);I.A.setXYZ(I.count,r,G,B);I.count++}
let zi=0;V.tent=function(s,M,ag,ap){if(!V.live||g.globalAlpha<.55)return false;const k0=Math.min(3,Math.max(2,3));if(segT.count+M*k0>1500)return false;
 const t=g.getTransform(),pd=V.padX||0,TX=(x,y)=>t.a*x+t.c*y+t.e-pd-W/2,TY2=(x,y)=>GY-(t.b*x+t.d*y+t.f),sc=Math.hypot(t.a,t.b),base=s.hw*s.th,step=base*3.4,tw=s.ph*.35,pu=cl(s.pu+ap*.6,0,1),gl=cl(s.gl+ag*.5,0,1);
 if(s._zi==null){s._zi=zi++;s._zs=1}s._zs+=((s.act?0:1)-s._zs)*Math.min(1,(dtG||.016)*9);const sp=[-34,8,30,-20,22,-8][s._zi%6]*s._zs,side=(s._zi%2?1:-1)*(V.fpk||0),pxW=TX(P.x-cam,0),FZ=x=>side?side*58*Math.pow(cl(1.15-Math.max(0,(x-pxW)*(V.fpf||1))/210,0,1),.6):0,Z0=u=>-7*(1-u)+sp*Math.sin(Math.min(1,u*1.25)*Math.PI*.6)*(.4+u*.6),Z=u=>Z0(u)+(side?FZ(TX(s.PX[Math.round(u*M)]-cam,0)):0),step2=M>14?1:1;
 let pX=[],pY=[],pZ=[],pW=[];for(let j=0;j<=M;j+=step2){const u=j/M,w=s.WW[j],d=s.V*u;for(let k=0;k<k0;k++){const an=d/step+k*2.094+tw,o2=Math.sin(an)*w*.5,dp=Math.cos(an),x=s.PX[j]-cam-s.QY[j]*o2,y=s.PY[j]+s.QX[j]*o2,nx=TX(x,y),ny=TY2(x,y),nz=Z(u)+dp*w*.55*sc,nw=Math.max(.5,w*(.56-.24*(V.fpk||0))*(1+.1*Math.sin(an*2+s.ph)))*sc;
   if(j){const b=k==1?1.15:.9,hi=.5*(.5+.5*dp);seg(segT,pX[k],pY[k],pZ[k],nx,ny,nz,(pW[k]+nw)/2,(pW[k]+nw)/2,(.20+hi*.1)*b,(.165+hi*.08)*b,(.27+hi*.12)*b,1.12)}pX[k]=nx;pY[k]=ny;pZ[k]=nz;pW[k]=nw}
  if(j&&segC.count<510){const q=j-step2,cx0=TX(s.PX[q]-cam,s.PY[q]),cy0=TY2(s.PX[q]-cam,s.PY[q]),cx1=TX(s.PX[j]-cam,s.PY[j]),cy1=TY2(s.PX[j]-cam,s.PY[j]),pl=Math.max(0,Math.sin(u*6-T*(1.6+pu*6)+s.ph*.3)),b=.25+pu*.9*(.4+.6*pl)+.35*pl;seg(segC,cx0,cy0,Z(q/M),cx1,cy1,Z(u),Math.max(.6,w*.5)*sc,Math.max(.6,w*.5)*sc,.68*b+gl*.5,.36*b+gl*.35,1.0*b)}}
 // 骨の爪
 for(const u of [.3,.5,.7,.86]){const j=Math.round(u*M),w=s.WW[j];if(w<2||barb.count>150)continue;for(const e of [-1,1]){const nx=-s.QY[j]*e,ny=s.QX[j]*e,x=s.PX[j]-cam+nx*w*.8,y=s.PY[j]+ny*w*.8,x2=x+nx*w*1.3-s.QX[j]*w*1.1,y2=y+ny*w*1.3-s.QY[j]*w*1.1;cone(TX(x,y),TY2(x,y),Z(u),TX(x2,y2),TY2(x2,y2),Z(u),w*.8*sc,.36,.32,.42)}}
 {const j=M,x=s.PX[j]-cam,y=s.PY[j],w=Math.max(2,s.WW[Math.round(M*.9)]);cone(TX(x-s.QX[j]*w,y-s.QY[j]*w),TY2(x-s.QX[j]*w,y-s.QY[j]*w),Z(1),TX(x+s.QX[j]*w*3,y+s.QY[j]*w*3),TY2(x+s.QX[j]*w*3,y+s.QY[j]*w*3),Z(1),w*1.7*sc,.75,.62,.4)}
 return true};
function cone(ax,ay,az,bx,by,bz,w,r,G,B){if(barb.count>=barb.instanceMatrix.count)return;va.set(ax,ay,az);vb.set(bx,by,bz).sub(va);const l=vb.length()||.01;vq.setFromUnitVectors(UP,vb.multiplyScalar(1/l));M4.compose(va,vq,vs.set(w,l,w));barb.setMatrixAt(barb.count,M4);barb.A.setXYZ(barb.count,r,G,B);barb.count++}
V.whip=function(pass,o){if(!V.live||g.globalAlpha<.55)return false;if(o.hide)return true;if(pass!=0)return true;const t=g.getTransform(),pd=V.padX||0,TX=(x,y)=>t.a*x+t.c*y+t.e-pd-W/2,TY2=(x,y)=>GY-(t.b*x+t.d*y+t.f),N=o.nV,zb=near(),fk=V.fpk||0,vf=V.fpf||1,px0=TX(P.x-cam,0),fd=i=>(TX(o.X[i]-cam,0)-px0)*vf,Z=i=>o.Z[i]*.9+zb*Math.max(0,1-i/6)+(fk?fk*vf*26*cl(1.2-fd(i)/160,0,1):0),h=o.heat;
 for(let i=1;i<=N;i++){if(fk>.5&&fd(i)<34)continue; // 一人称：目の前をふさぐ節は描かない
  const u=i/o.N,x0=o.X[i-1]-cam,y0=o.Y[i-1],x1=o.X[i]-cam,y1=o.Y[i],hw=mix(4.6,2.1,u)*2,c=i%2?1:.72;seg(plate,TX(x0,y0),TY2(x0,y0),Z(i-1),TX(x1,y1),TY2(x1,y1),Z(i),hw,hw*.8,(.20+h*.5)*c,(.22-h*.06)*c,(.27-h*.14)*c,i%2?1.02:.8);
  if(i<2)continue;const xi=cl(o.xp*1.5-u*.5,0,1),an=mix(.14,1.95,xi),dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,tx=dx/l,ty=dy/l,sd=i%2?1:-1,nx=-ty*sd,ny=tx*sd,ca=Math.cos(an),sa=Math.sin(an),ex=-tx*ca+nx*sa,ey=-ty*ca+ny*sa,sz=mix(6,14,xi)*(1-.3*u),bx=x1+nx*2,by=y1+ny*2,zz=(i%4<2?1:-1)*sz*.45*xi;cone(TX(bx,by),TY2(bx,by),Z(i),TX(bx+ex*sz,by+ey*sz),TY2(bx+ex*sz,by+ey*sz),Z(i)+zz,3.6,.5+h*.5,.55-h*.2,.64-h*.4)}
 if(N==o.N){const x=o.X[N]-cam,y=o.Y[N],dx=x-(o.X[N-1]-cam),dy=y-o.Y[N-1],l=Math.hypot(dx,dy)||1;cone(TX(x,y),TY2(x,y),Z(N),TX(x+dx/l*17,y+dy/l*17),TY2(x+dx/l*17,y+dy/l*17),Z(N),7,1,1,1.1)}
 return true};

// ---------- 元の描画関数へのつなぎこみ ----------
const alive=()=>V.live&&g.globalAlpha>=.55;
// 刀の角度は元の katana の計算を最内側（build.py のフック）で受け取る
V.kat=function(hx,ay,f){if(!alive())return false;const ch=P.hold>.15,sw=P.at>0,a=P.cnt>0?-.1:ch?2.5:sw?P.sa0+(1-P.at/.16)*(P.sa1-P.sa0):.35;return V.wp('m',hx,ay,a,f,{c:P.dk?'#b020ff':P.awk>0?'#ffd020':P.ult>0?'#ff2030':'#2a7bff',ch,sw,dk:P.dk,two:ch||sw})};
const _gn=gun;gun=function(ty,hx,ay,f){if((ty=='s'||ty=='r'||ty=='v')&&V.wp(ty,hx,ay,0,f,{}))return;return _gn.apply(this,arguments)};
const _sc=drawScythe;drawScythe=function(px,py,ang,f,al,c1,c2,sc,dir){if(al>.55&&V.wp('x',px,py,ang,f,{c1,sc:sc||1,dir:dir||1}))return;return _sc.apply(this,arguments)};
const _vd=vDagger;let dn=0;vDagger=function(hx,ay,a,f,sc){if(alive()&&V.wp('z',hx,ay,a,f,{sc,far:sc!=1}))return;return _vd.apply(this,arguments)};
const _ph=drawPhGun;drawPhGun=function(hx,ay,f,ang,c){if(alive()&&V.wp('f',hx,ay,ang,f,{c,far:String(c).toLowerCase()!='#19e0ff'}))return;return _ph.apply(this,arguments)};
const _rl=rlGun;rlGun=function(ty,hx,ay,f){if(ty=='y'&&alive()&&V.wp('y',hx-f*15,ay-9,0,f,{}))return;return _rl.apply(this,arguments)};
})();
