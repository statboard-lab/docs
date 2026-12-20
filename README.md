# StatBoard Edu — Browser Measurement Web App

教育・研究向け USB ポテンショスタット **StatBoard Edu（SB-EDU-20）** のブラウザ完結型計測ワークステーション（WebSerial API 対応）の公開リポジトリです。

## リンク

- **公式サイト・仕様・購入案内**：https://statboard-lab.com/
- **Web アプリ（本番）**：https://statboard-lab.com/app/
- **Web アプリ（GitHub Pages ミラー）**：https://statboard-lab.github.io/docs/app/

## 収録ファイル

- `app/index.html`：ブラウザ計測ワークステーション本体（単一 HTML 構成・WebSerial 115200 bps・CV / LSV / DPV / SWV / CA / OCV・バッチ計測・CSV / JSON 出力対応）
- `index.html`：基板裏面 QR コード（`statboard-lab.github.io/docs`）から公式サイトへ案内するための最小リダイレクトページ

## 動作環境

- Google Chrome または Microsoft Edge（Windows 10/11・macOS・Linux・ChromeOS）
- 計測データはすべてブラウザ内（端末ローカル）のみで処理され、外部サーバーへ送信されません。

## ライセンス

MIT License（詳細は `LICENSE` を参照してください）
