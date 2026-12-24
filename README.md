# Cyber;Alpha 3D

横スクロールアクション「Cyber;Alpha」の3D版。ゲームの中身は2D版と同じで、描画を three.js（r160）で立体にしている。

## 動かし方
ビルドは不要。このフォルダで簡単なサーバーを立てて開く。

```
python3 -m http.server 8000
```
ブラウザで http://localhost:8000/ を開く。WebGL2 が使えない端末では、自動で元の2D描画になる。

## 視点
右上のボタン（キーボードは V）で切り替え：シネマ → 追跡 → 横 → 一人称。
一人称では必殺技のあいだだけ外からの視点に戻る。左上の SIDE SCAN は横から見た位置関係。

## 中身
| 場所 | 役割 |
|---|---|
| `index.html` | ゲーム本体（2D版から `tools/build.py` で作る。直接は直さない） |
| `js/v3d-engine.js` | 街・床・反射・光・レイヤー |
| `js/v3d-fx.js` | エフェクトの立体化（元コードの線・円・光・面の描画命令を、管・輪・球・柱・板に置きかえる）と爆発の火の玉 |
| `js/v3d-actors.js` | 主人公・敵・標準ボスの3Dモデル |
| `js/v3d-weapons.js` | 全13武器の3Dモデル |
| `js/v3d-fpv.js` | 一人称視点 |
| `js/v3d-main.js` | 毎フレームの描画・カメラ・ホーム画面の主人公 |
| `lib/three.min.js` | three.js r160（MIT License） |
| `bgm/` `icons/` | 2D版と同じ |

## 2D版の更新を取り込む
```
python3 tools/build.py ../cyber-alpha/index.html
```

## セーブ
この端末のブラウザに `cyberalpha3d_…` という名前で保存する。2D版（`cyberalpha_…`）とは別で、`tools/build.py` が名前を置きかえる。2D版の進み具合を持ってきたいときは、ゲーム内の「セーブを書き出す」「セーブを読み込む」を使う。
