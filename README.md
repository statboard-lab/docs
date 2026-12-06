# StatBoard Edu Official Documentation & Quotation Site

StatBoard Edu（型番：`SB-EDU-20` / リビジョン：`Rev. 4.1`）の公式技術・安全マニュアル・ラインナップ・即時見積書発行サイト（GitHub Pages 公開用：`https://statboard-lab.github.io/docs/`）。

## ディレクトリ構成

- `index.html` / `styles.css` / `app.js`: 本番サイト本体（データ駆動レンダリング・GUI ライブプレビュー対応）
- `data/site-content.json`: 全サイトコンテンツのマスターデータ
- `data/default-content.js`: `file://` 直開き・オフライン時の自動フォールバックデータ
- `assets/`: フルブリード背景ビジュアル
- `quote.js` / `quote-print.css` / `gas/`: ブラウザ即時 A4 見積書発行および GAS 自動送付連携モジュール
- `editor/` / `editor-server.mjs`: ローカル・ブラウザ完結型 GUI コンテンツエディタ
- `.nojekyll`: GitHub Pages 静的配信用マーカーファイル

## ローカル確認・編集

- ブラウザ単体での閲覧：`index.html` を直接ブラウザで開く（`data/default-content.js` で自動描画）。
- ローカルサーバーおよび GUI エディタ：`node editor-server.mjs` を起動し `http://localhost:4173/`（本番プレビュー）または `http://localhost:4173/editor/`（GUI エディタ）を開く。

## 製品・法令表示概要

- 標準出荷構成：裸基板＋M3 10 mm 樹脂スペーサ＆軟質ゴム足＋全面アクリル系防湿コート（サンハヤト ハヤコート Mark2 AY-302）。防滴・保護カバー類は有償オプション扱い。
- 原産国表示（景品表示法 告示第 34 号準拠）：PCB/SMT 中国（JLCPCB）／最終組立・防湿コート・校正 日本。
- 価格表示：消費税（10%）を含む税込総額表示（税抜価格併記）。
