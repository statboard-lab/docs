# StatBoard Edu — GUI サイトエディタ 操作ガイド（Schema v2.0.0 対応）

HTML / CSS コードを直接編集することなく、StatBoard Edu 公式サイトの全コンテンツ（日本国内限定販売ポリシー・ビジュアル・従来機 3 方式比較表・SVG 技術図版見出し・IT 要件/シラバス・設計背景・定量仕様＆できること/できないこと・ラインナップ価格＆Class Pack 明細分離・購入フロー＆保証・見積書発行元＆GAS エンドポイント・安全ガイド/特商法/OSS）をブラウザ上の GUI で編集・リアルタイムプレビュー・保存・公開するためのハイブリッド Web アプリケーションです。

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

## 2. 画面構成と 7 つの編集カテゴリ

- **左ペイン（GUI 編集パネル）**：7 つのカテゴリタブで `data/site-content.json`（Schema v2.0.0）の全フィールドを構造化編集できます。
  1. **基本・国内**：日本国内限定販売設定（`regionPolicy`：国内限定 ON/OFF、海外通知バー常時表示トグル、日英バナー文言、国外選択時ブロック文言、法的誓約 2 項目、受渡場所・輸出制限表記）、サイトタイトル・メタ情報・開発フェーズ表記、ヘッダーナビゲーション、フッター表記・リンク
  2. **ビジュアル**：実設計・実画面アセット 4 枚（`hero-instrument.jpg`, `hardware-pcb.jpg`, `pcb-layers.jpg`, `webui-screen.jpg`）およびアップロード画像（`assets/uploads/`）の 1 クリック選択・ドラッグ＆ドロップアップロード、配置帯（`hero` / `hardware` / `software`）、見出し・本文・補助注記・主/副 CTA・画像キャプション・オーバーレイ濃度
  3. **比較・設計**：従来機 3 方式比較表（4 列ヘッダ＋比較行）、SVG 技術図版 3 種タイトル、PC/IT セキュリティ要件、付属 4 テーマ実習シラバス、設計背景・国内最終組立＆個別校正工程
  4. **技術仕様**：定量スペック表（設計目標フェーズ注記・A4 稟議シート印刷ボタン文字含む）、できること／できないこと対比表
  5. **価格・導入**：SKU 追加/削除/並び替え、税抜価格入力による税込（10%）自動連動、最大納期日数、**Class-10 / Class-20 真の明細分離内訳（`splitLines`：10 万円未満・消耗品費区分＋合計自動検算）**、Core vs Kit 選び方ガイド、購入ルート＆導入 4 ステップ、保証・破損交換・保守部品
  6. **見積・GAS**：GAS Web アプリ URL 設定＆`GET` ヘルスチェック接続テスト、Class Pack 明細分離デフォルト設定、発行元事業者情報（インボイス登録番号・電話・メール・郵便番号・代表者は未登録・未公開時 **空欄許容**。`T0000...` / `000-0000` / `.example` 等のダミー値入力時は自動警告）、税率・有効期限・送料条件、有償/無償オプション（防滴アクリル上蓋キット等）、見積書備考リスト
  7. **安全・法務**：安全使用ガイド、日本国内限定・輸出規制・原産国・法令適合、特定商取引法に基づく表記、OSS ライセンス表記
- **右ペイン（リアルタイムライブプレビュー）**：本物の `../index.html` を iframe 表示します。左ペインの入力変更は `postMessage`（`STATBOARD_PREVIEW_UPDATE`）により 0.1 秒以内に即時反映されます。
  - ビューポート切替：`PC 1440` / `TABLET 768` / `MOBILE 390` + 自動フィット倍率 (`FIT` / `100%`)
  - スクロール追従 (`SYNC: ON/OFF`)：タブやセクションを開くと該当箇所へ自動スクロール
- **履歴・検証機能**：`UNDO` (`Ctrl+Z`) / `REDO` (`Ctrl+Y`)、`CHECK`（空欄・重複 ID・価格＆明細分離検算・ダミー発行元検出・GAS URL 形式チェック）、`RESET`（未保存変更の破棄）、未保存インジケーター（`SYNCED` / `UNSAVED`）。

---

## 3. ハイブリッド保存・公開の 3 系統

| モード | 用途 | 動作 |
| :--- | :--- | :--- |
| **モード 1：ローカル保存（推奨）** | ローカル環境での直接編集 | `editor-server.mjs` を `/api/health` で自動検出し、`ローカル保存`（または `Ctrl+S`）で `data/site-content.json` と `data/default-content.js` を同時に上書き保存します。画像アップロード時は `assets/uploads/` へ実ファイルを保存します。 |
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
