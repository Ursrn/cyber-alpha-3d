# Cyber;Alpha 3D

説明・報告は日本語で行う。2D版（Ursrn/cyber-alpha）の `index.html` を土台にした3D版。

- `index.html` は `python3 tools/build.py <2D版のindex.html>` の出力。直接は直さず、見た目は `js/v3d-*.js`、差し込みは `tools/build.py` を直す。
- 新しいBGMが2D版に増えたら `bgm/` にも同じファイルを足す。
- 2D版のリポジトリ・アーティファクトは上書きしない。3D版のアーティファクト「Cyber;Alpha 3D」には、このリポジトリと同じ内容を反映する。
- 画面幅 W は 800〜1040 で変わる（高さ 450 固定）。
- 秘密の情報や個人情報は置かない。
- セーブの名前は `cyberalpha3d_…`。2D版の `cyberalpha_…` は読み書きしない（りんさんの希望で分けた）。
