# StatBoard Edu Official Documentation & Quotation Site

StatBoard Edu（型番：`SB-EDU-20` / リビジョン：`Rev. 4.1`）の公式技術仕様・安全マニュアル・価格ラインナップ・即時見積書発行サイト（GitHub Pages 公開用：`https://statboard-lab.github.io/docs/`）。

## 販売地域制限

- 本製品は **日本国内限定販売** です。CE / UKCA / FCC 等の海外安全・EMC 認証を取得していないため、日本国外への販売・発送・持ち出し・輸出は承れません。

## ディレクトリ構成

- `index.html` / `styles.css` / `app.js`: 本番サイト本体（データ駆動レンダリング・海外ロケール自動通知バー・白 1px インライン SVG 回路図版 3 種・A4 稟議サマリー印刷・GUI ライブプレビュー対応）
- `data/site-content.json`: 全サイトコンテンツのマスターデータ（`schemaVersion: 2.0.0`）
- `data/default-content.js`: `file://` 直開き・オフライン時の自動フォールバックデータ
- `assets/`: 実設計データ由来ビジュアル 4 枚（`hero-instrument.jpg`, `hardware-pcb.jpg`, `pcb-layers.jpg`, `webui-screen.jpg`）および `manifest.json`
- `quote.js` / `quote-print.css` / `gas/`: 日本国内限定ハードブロック・Class Pack 明細分離対応のブラウザ即時 A4 見積書発行および GAS 自動送付連携モジュール
- `editor/` / `editor-server.mjs`: ローカル・ブラウザ完結型 GUI コンテンツエディタ
- `.nojekyll`: GitHub Pages 静的配信用マーカーファイル

## ローカル確認・編集

- ブラウザ単体での閲覧：`index.html` を直接ブラウザで開く（`data/default-content.js` で自動描画）。
- ローカルサーバーおよび GUI エディタ：`node editor-server.mjs` を起動し `http://localhost:4173/`（本番プレビュー）または `http://localhost:4173/editor/`（GUI エディタ）を開く。

## 製品・法令表示概要

- 標準出荷構成：防湿コート済裸基板（サンハヤト ハヤコート Mark2 AY-302）＋M3 10 mm 樹脂スペーサ＆軟質ゴム足＋個別校正表・安全チェックリスト（防滴アクリル上蓋キットは有償オプション）。
- 原産国表示（景品表示法 告示第 34 号準拠）：PCB/SMT 中国（JLCPCB）／最終組立・防湿コート・校正 日本。
- 価格表示：消費税（10%）を含む税込総額表示（税抜価格併記）。
