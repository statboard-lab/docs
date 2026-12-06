# StatBoard Edu — GUI サイトエディタ 操作ガイド

HTML / CSS コードを直接編集することなく、StatBoard Edu 公式サイトの全コンテンツ（テキスト・画像・スペック表・ラインナップ価格・見積書発行元・GAS エンドポイント・安全ガイド・特定商取引法・OSS 表記）をブラウザ上の GUI で編集・リアルタイムプレビュー・保存・公開するためのハイブリッド Web アプリケーションです。

---

## 1. 起動方法

### Windows（推奨：ダブルクリック起動）
1. リポジトリ直下の `START_EDITOR.bat` をダブルクリックします。
2. 依存ゼロのローカル Node.js サーバー（`editor-server.mjs`）が `http://localhost:4173` で起動し、既定ブラウザで自動的に `http://localhost:4173/editor/` が開きます。
3. 終了する場合は、起動したコマンドプロンプトウィンドウで `Ctrl + C` を押すかウィンドウを閉じてください。

### コマンドライン起動（Windows / macOS / Linux）
```bash
node editor-server.mjs
```
起動後、ブラウザで `http://localhost:4173/editor/` を開きます。ポート番号を変更する場合は `--port` オプションまたは環境変数 `PORT` を指定してください。
```bash
node editor-server.mjs --port 4180
```

### サーバーなしでの単体起動（スタンドアロンモード）
`editor/index.html` を直接ブラウザで開く、または GitHub Pages 上の `/editor/` にアクセスした場合もエディタ自体は動作します。ローカル保存ボタンは無効になりますが、「JSON 入出力」および「GITHUB 反映」モードで編集結果を出力・公開できます。

---

## 2. 画面構成と編集カテゴリ

- **左ペイン（GUI 編集パネル）**：6 つのカテゴリタブで全コンテンツを構造化編集できます。
  1. **基本設定**：サイトタイトル、説明文、ブランド名、型番/リビジョン、ヘッダーナビゲーション、フッター表記・リンク
  2. **セクション**：各フルスクリーンビジュアルセクションの ON/OFF 切替、上下並び替え、新規追加・削除、ラベル/大見出し/説明文/CTA ボタン/暗部オーバーレイ濃度/配置編集、背景画像の選択（`assets/` ギャラリーから 1 クリック選択＋ドラッグ＆ドロップによる画像アップロード）
  3. **スペック**：2 カラム仕様表の行追加・削除・上下並び替え・項目名/仕様値/備考の編集
  4. **価格・SKU**：各モデルの追加・削除・上下並び替え、型番・名称・税抜価格入力による税込価格（10%）自動計算連動、納期・販路注記・構成説明・推奨フラグの編集
  5. **見積・GAS**：GAS Web アプリ URL 設定＆`GET` ヘルスチェック接続テスト、発行元事業者情報（事業者名・代表者・所在地・メール・電話・インボイス登録番号・振込先・角印）、税率・有効期限・送料条件、見積オプション・備考リストの編集
  6. **安全・法務**：安全使用ガイド、原産国・法令適合表示、特定商取引法に基づく表記、OSS ライセンス一覧の編集
- **右ペイン（リアルタイムライブプレビュー）**：本物の `../index.html` を iframe 表示します。左ペインの入力変更は `postMessage`（`STATBOARD_PREVIEW_UPDATE`）により 0.1 秒以内に即時反映されます。
  - ビューポート切替：`PC 1440` / `TABLET 768` / `MOBILE 390` + 自動フィット倍率 (`FIT` / `100%`)
  - スクロール追従 (`SYNC: ON/OFF`)：タブやセクションを開くと該当箇所へ自動スクロール
- **履歴・検証機能**：`UNDO` (`Ctrl+Z`) / `REDO` (`Ctrl+Y`)、`CHECK`（空欄・重複 ID・価格整合・GAS URL 形式チェック）、`RESET`（未保存変更の破棄）、未保存インジケーター（`SYNCED` / `UNSAVED`）。

---

## 3. ハイブリッド保存・公開の 3 系統

| モード | 用途 | 動作 |
| :--- | :--- | :--- |
| **モード 1：ローカル保存（推奨）** | ローカル環境での直接編集 | `editor-server.mjs` を `/api/health` で自動検出し、`ローカル保存`（または `Ctrl+S`）で `data/site-content.json` と `data/default-content.js` を直接上書き保存します。画像アップロード時は `assets/uploads/` へ実ファイルを保存します。 |
| **モード 2：JSON 入出力** | サーバーなしの単体利用・バックアップ | `site-content.json` / `default-content.js` のダウンロード、既存 JSON ファイルの読み込み、および RAW JSON の直接編集・適用が可能です。 |
| **モード 3：GITHUB 反映** | オンラインからの直接公開 | GitHub リポジトリ（初期値 `statboard-lab/docs`, ブランチ `main`）と Fine-grained Personal Access Token（権限：`Contents: Read and write`）を入力し、GitHub Contents API 経由で `data/site-content.json` と `data/default-content.js` の 2 ファイルをまとめてコミット公開します。 |

---

## 4. ローカル API エンドポイント仕様（`editor-server.mjs`）

- `GET /api/health`：ローカルサーバー稼働確認
- `GET /api/content`：`data/site-content.json` の取得
- `POST /api/content`：`data/site-content.json` および `data/default-content.js` への一括上書き保存
- `GET /api/assets`：`assets/` および `assets/uploads/` 内の画像一覧取得（`assets/manifest.json` 統合）
- `POST /api/upload`：画像ファイルの `assets/uploads/` への保存（JPG / PNG / WebP / GIF / SVG、最大 15 MB）
- `GET /api/gas-test?url=...`：`https://script.google.com/` 限定の GAS ヘルスチェックプロキシ

---

## 5. セキュリティおよび運用上の注意

- `editor/index.html` には `<meta name="robots" content="noindex, nofollow">` を設定しており、検索エンジンにはインデックスされません。
- `editor-server.mjs` は既定で `127.0.0.1`（ローカルホスト）のみにバインドし、ディレクトリトラバーサル防止と拡張子・サイズ制限を実施しています。
- GitHub 反映モードで入力した Personal Access Token はブラウザの JavaScript メモリ内のみに保持され、`localStorage` / `sessionStorage` / Cookie 等には一切保存しません。タブを閉じるか `CLEAR TOKEN` を押すと即座に消去されます。
