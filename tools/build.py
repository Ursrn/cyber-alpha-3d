"""元の2D版（Ursrn/cyber-alpha）の index.html から、3D版の index.html を作る。
使い方：python3 tools/build.py ../cyber-alpha/index.html
ゲームの中身は元のまま。描画の入り口に短いフックを入れ、js/v3d-*.js を読み込ませるだけ。
元のコードが変わって置換先が見つからないときは、その場所を表示して止まる。"""
import re,sys,pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent
if len(sys.argv)<2:sys.exit(__doc__)
s=open(sys.argv[1],encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d'),menu=$('menu'),msg=$('msg');","const $=i=>document.getElementById(i),menu=$('menu'),msg=$('msg');let cv=$('c'),g=cv.getContext('2d'); // 3D版：描画先をレイヤーごとに切り替えるため let（js/v3d-main.js）")
# player body
a="g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.ellipse(x,GY+3,17,4,0,0,6.3);g.fill();\n"
rep(a,"if(!(window.V3D&&V3D.live&&V3D.pl())){"+a)
rep("const w=WP[P.w],ay=y-30,hx=x+f*8;g.lineCap='round';","}const w=WP[P.w],ay=y-30,hx=x+f*8;g.lineCap='round';")
# enemies
a="g.save();g.translate(x,0);g.scale(dr,1);g.lineJoin='round';g.lineCap='round';\nif(!e.fly){"
rep(a,"if(!(window.V3D&&V3D.live&&V3D.en(e))){"+a)
rep("g.fillStyle='#ff8a20';g.globalAlpha=.8;for(let i=0;i<3;i++)g.fillRect(-w*.24+i*w*.18,y-h*.6,w*.1,h*.12);g.globalAlpha=1}\ng.restore();glow('#000',0);","g.fillStyle='#ff8a20';g.globalAlpha=.8;for(let i=0;i<3;i++)g.fillRect(-w*.24+i*w*.18,y-h*.6,w*.1,h*.12);g.globalAlpha=1}\ng.restore()}glow('#000',0);")
# bosses
a="tel=e.bs==1&&Math.floor(T*14)%2,bd=fl?'#fff':'#0f0c18',ac=tel?'#fff':c;\n"
rep(a,a+"if(window.V3D&&V3D.live&&V3D.bs(e))return;\n")
rep(" g.save();g.translate(x,0);g.scale(f,1);g.lineJoin='round';g.lineCap='round';\n g.fillStyle='rgba(0,0,0,.5)';g.beginPath();g.ellipse(0,GY+3,w*.62,4"," if(!(window.V3D&&V3D.live&&V3D.nx(e))){g.save();g.translate(x,0);g.scale(f,1);g.lineJoin='round';g.lineCap='round';\n g.fillStyle='rgba(0,0,0,.5)';g.beginPath();g.ellipse(0,GY+3,w*.62,4")
rep(" g.restore();glow('#000',0);\n // 世界座標エフェクト"," g.restore()}glow('#000',0);\n // 世界座標エフェクト")
a="&&Math.floor(T*14)%2;const ac=tel?'#fff':c;\n g.save();g.translate(x,0);g.scale(f,1);"
rep(a,a.replace("\n","if(window.V3D&&V3D.live&&V3D.nx(e))return;\n"))
# ∅-PARTS / UNTERMINATED（js/v3d-parts.js へのフック。描けたら true が返り、元の絵は描かない）
Q="window.V3D&&V3D.live&&V3D.pt&&V3D.pt."
rep("function drawModel(cx,cy,o){","function drawModel(cx,cy,o){if("+Q+"cube(cx,cy,o))return null;")
rep("function drawSlab(T,x,y,o){","function drawSlab(T,x,y,o){if("+Q+"slab(T,x,y,o))return;")
rep("function drawPart(i,ox,oy,s,rot,o){o=o||{};","function drawPart(i,ox,oy,s,rot,o){o=o||{};if("+Q+"part(TRI_P[i],i,ox,oy,s,rot,o))return;")
rep("function drawImpCube(x,y,s,rot,al){","function drawImpCube(x,y,s,rot,al){if("+Q+"imp(x,y,s,rot,al))return;")
rep("function drawStairs(x,y,s,t,al){","function drawStairs(x,y,s,t,al){if("+Q+"stairs(x,y,s,t,al))return;")
rep("ks=['tri','hex','liz','fish','bird','cube'];\n for(let i=0;i<N;i++){","ks=['tri','hex','liz','fish','bird','cube'];\n if(!("+Q+"frame(x,y,R,s,al,form,c.t,pl,fl)))for(let i=0;i<N;i++){")
rep("function drawTome(x,y,hw,hh,op,kinds,t,o){o=o||{};","function drawTome(x,y,hw,hh,op,kinds,t,o){o=o||{};if("+Q+"tome(page,x,y,hw,hh,op,kinds,t,o))return;")
rep("function bloom(x,y,r,sd,t,k){","function bloom(x,y,r,sd,t,k){if("+Q+"bloom(x,y,r,sd,t,k))return;")
rep("function heart(x,y,r,t,k){","function heart(x,y,r,t,k){if("+Q+"heart(x,y,r,t,k))return;")
rep("const v=armCv(e,a),st=AST[f-1],q=s||1;if(al!=null&&al<=.02)return;","const v=armCv(e,a),st=AST[f-1],q=s||1;if(al!=null&&al<=.02)return;if(a.pose!='pen'&&"+Q+"arm(v,a,f,q,st,al,HP,armR(0),armR(1)))return;")
rep("const M=rot(rx,ry,rz),U=mul(M,[0,-s,0]),Wv=mul(M,[s,0,0]),n=mul(M,[0,0,1]),","const M=rot(rx,ry,rz),U=mul(M,[0,-s,0]),Wv=mul(M,[s,0,0]),n=mul(M,[0,0,1]);if("+Q+"plate(tex,x,y,s,U,Wv,n,i,o))return;const ")
rep("function coreDraw(x,y,R,rx,ry,ex,al,spd){","function coreDraw(x,y,R,rx,ry,ex,al,spd){if("+Q+"core(COREB,BXF,rot,x,y,R,rx,ry,ex,al,spd))return;")
rep("g.fillStyle=rg;g.beginPath();g.arc(x,y,R*.9,0,TAU);g.fill();\n // 奥側","g.fillStyle=rg;g.beginPath();g.arc(x,y,R*(window.V3D&&V3D.live&&V3D.pt?.004:.9),0,TAU);g.fill();\n // 奥側")
rep(" // 奥側の面（裏）\n for(const q of L)if("," const J3="+Q+"shell(tex,L.map(q=>{const F=q.F,act=q.i>=(c.ph-1)*4&&q.i<c.ph*4;return{i:q.i,C:q.C,gone:q.gone,u:mul(M,q.G.u),w:mul(M,q.G.w),n:q.n,o:{al:1,crk:F.hp<F.mhp*.4?2:F.hp<F.mhp*.75?1:0,flow:T*.8+q.i*1.3,gl:Math.max(ab,F.gl,c.ab.glow,act&&!F.sp?.55:0),red:F.gl>.05&&c.atk?F.gl*.7:0,fl:e.fl>0&&!c.U&&c.ph>0?1:0}}}),x,y,R);\n // 奥側の面（裏）\n if(!J3)for(const q of L)if(")
rep("const F2=L.filter(q=>q.n[2]>=0&&!q.gone).sort((a,b)=>a.n[2]-b.n[2]);for(const q of F2){","const F2=L.filter(q=>q.n[2]>=0&&!q.gone).sort((a,b)=>a.n[2]-b.n[2]);if(!J3)for(const q of F2){")
rep("function padlock(x,y,s,op,col,al){","function padlock(x,y,s,op,col,al){if("+Q+"lock(x,y,s,op,col,al))return;")
rep("function drawChain(x0,y0,x1,y1,sag,s,al){","function drawChain(x0,y0,x1,y1,sag,s,al){if("+Q+"chain(x0,y0,x1,y1,sag,s,al))return;")
rep("if(al<=.01)return;const x=(o.x==null?F.x:o.x)-cam+(o.dx||0),f=o.f||F.f;\n","if(al<=.01)return;const x=(o.x==null?F.x:o.x)-cam+(o.dx||0),f=o.f||F.f;if("+Q+"fig(F,p,o,x,f,br,al))return;\n")
rep(" // 光輪：16 進の数字がまわる\n"," if("+Q+"vessel(c,o,mem,sway,ck)){g.restore();return}\n // 光輪：16 進の数字がまわる\n")
rep(" g.translate(x,y);g.scale(sx,sy);const body=k=>{"," if("+Q+"blob(b,x,y,r,sx,sy,e.fl>0||b.ht>0)){g.restore();return}\n g.translate(x,y);g.scale(sx,sy);const body=k=>{")
rep("bob=Math.sin(G*2)*5*(1-st)*(1-cr);\n","bob=Math.sin(G*2)*5*(1-st)*(1-cr);if("+Q+"beast(F,o,x,y,f,G,st,cr,al))return;\n")
# weapons（js/v3d-weapons.js へのフック。描けたら true が返り、元の絵は描かない）
L="window.V3D&&V3D.live&&"
rep("katana=function(hx,ay,f){_k(hx,ay,f);","katana=function(hx,ay,f){if("+L+"V3D.kat(hx,ay,f))return;_k(hx,ay,f);")
rep("function bkSword(hx,ay,ang,f,o){const sc=(o.sc||1)*BSK.sc;","function bkSword(hx,ay,ang,f,o){const sc=(o.sc||1)*BSK.sc;if("+L+"(o.al==null||o.al>.55)){g.save();g.translate(hx,ay);g.scale(f*sc,sc);g.rotate(ang);g.translate(18,0);const r=V3D.wpT('k',{look:o});g.restore();if(r)return}")
rep("g.save();g.translate(hx,ay);g.scale(f,1);g.rotate(a);\n const L=74*ln;","if("+L+"V3D.wp('n',hx,ay,a,f,{ln,act}))return;g.save();g.translate(hx,ay);g.scale(f,1);g.rotate(a);\n const L=74*ln;")
rep("a=Math.atan2(dy,dx)+Math.PI;g.save();g.translate(hx,ay);g.rotate(a);\n g.fillStyle='#08090b'","a=Math.atan2(dy,dx)+Math.PI;if("+L+"V3D.wp('wg',hx,ay,a,1,{heat:HEAT}))return;g.save();g.translate(hx,ay);g.rotate(a);\n g.fillStyle='#08090b'")
a="nV=Math.max(1,Math.round(N*VISF)),"
rep("function drawWhip(pass){if(!WINIT||HIDE)return;","function drawWhip(pass){if(!WINIT||HIDE)return;if("+L+"V3D.whip(pass,{X:WX,Y:WY,Z:WZ,N,nV:Math.max(1,Math.round(N*VISF)),xp:XP,heat:HEAT}))return;")
rep("function drawS(s){if(s.V<2)return;","function drawS(s){if(s.V<2)return;if("+L+"V3D.tent(s,M,AG,AP))return;")
rep("g.scale(q.ls,q.zs||1);lance(lk);","g.scale(q.ls,q.zs||1);const v3=!q.back&&"+L+"V3D.wpT('l',lk);if(!v3)lance(lk);")
rep(" if(!back){const hx=ox+f*q.dx,hy=oy+q.dy,cx="," if(!back&&!v3){const hx=ox+f*q.dx,hy=oy+q.dy,cx=")
rep("function gatModel(rpm,heat,od,spin,big){","function gatModel(rpm,heat,od,spin,big){if("+L+"V3D.wpT('q',{rpm,heat,od,spin,big}))return;")
# draw
i=s.index("function draw(){const sx=(Math.random()-.5)*shake"); s=s[:i]+"function draw(){if(window.V3D&&V3D.on){V3D.draw();drawHud();return}if(window.V3D)V3D.live=0;draw2D();drawHud()}\n"+s[i:].replace("function draw(){const sx","function draw2D(){const sx",1)
a="g.drawImage(fx,0,0);iaiOverlay();\nbst.style.visibility"
rep(a,"g.drawImage(fx,0,0);iaiOverlay()}\nfunction drawHud(){bst.style.visibility")
rep("g.shadowBlur=0;g.drawImage(Q.cv,0,0);g.restore()};","g.shadowBlur=0;g.clearRect(0,0,W,H);g.drawImage(Q.cv,0,0);g.restore()};")
rep("<title>Cyber;Alpha</title>","<title>Cyber;Alpha 3D</title>")
rep('content="Cyber;Alpha">','content="Cyber;Alpha 3D">')
m=re.search(r'<meta name="claude:search" content="([^"]*)">',s)
s=s.replace(m.group(0),'<meta name="claude:search" content="サイバーパンク調の横スクロールアクションゲーム「Cyber;Alpha」の3D版。立体の街、濡れた路面の反射、3Dモデルの主人公と敵で、武器を選んでステージを攻略し、神話の機械神や幾何学構造体のボスと戦う。武器も立体モデルで、視点はシネマ・追跡・横・一人称の4種類。">')
s=s.replace('<link rel="manifest" href="./manifest.webmanifest">\n','')
rep("// [v5] layout / heavy bgm / burst / combo / aura\n","// [3D版] 描画は js/v3d-engine.js・v3d-fx.js・v3d-actors.js・v3d-weapons.js・v3d-fpv.js・v3d-main.js・v3d-bosses.js・v3d-parts.js・v3d-field.js（three.js）が担当。WebGLが使えない端末では元の2D描画（draw2D）に戻る。\n// [v5] layout / heavy bgm / burst / combo / aura\n")
s=s.replace('CYBER ACTION MISSION','CYBER ACTION MISSION 3D')
# セーブは2D版と分ける（同じ ursrn.github.io で遊ぶと、名前が同じでは共通になるため）
assert "'cyberalpha_save'" in s
s=s.replace('cyberalpha_','cyberalpha3d_')
k=s.index('<script>')
s=s[:k]+'''<script>
// [3D版] セーブの名前を 2D版（cyberalpha_…）と分けている。分ける前に3D版のアーティファクトで進めた分だけ、最初の1回に写す。
// github.io では古い名前が2D版のセーブなので写さない。古い名前のデータは消しも書きかえもしない。
try{if(!/(^|\\.)github\\.io$/.test(location.hostname)&&!localStorage.getItem('cyberalpha3d_moved')){for(const k of Object.keys(localStorage))if(k.startsWith('cyberalpha_')){const n='cyberalpha3d_'+k.slice(11);if(localStorage.getItem(n)==null)localStorage.setItem(n,localStorage.getItem(k))}localStorage.setItem('cyberalpha3d_moved','1')}}catch(e){}
</script>
'''+s[k:]
k=s.rindex('</script>')+9
s=s[:k]+'\n<script src="./lib/three.min.js"></script>\n<script src="./js/v3d-engine.js"></script>\n<script src="./js/v3d-fx.js"></script>\n<script src="./js/v3d-actors.js"></script>\n<script src="./js/v3d-weapons.js"></script>\n<script src="./js/v3d-fpv.js"></script>\n<script src="./js/v3d-main.js"></script>\n<script src="./js/v3d-bosses.js"></script>\n<script src="./js/v3d-parts.js"></script>\n<script src="./js/v3d-field.js"></script>'+s[k:]
open(ROOT/'index.html','w',encoding='utf-8').write(s)
print('index.html を作りました')
