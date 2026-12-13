# StatBoard 見積書 PDF 自動送付システム（Google Apps Script）セットアップ手順書

本手順書に従うことで、約 5 分で以下の機能を無料で稼働させることができます。

- **日本国内限定ハード検証**（`region === 'JP'`・47 都道府県・7 桁郵便番号・2 点の法的誓約・海外キーワード検知。違反時は PDF 生成・メール送付・シート記録をすべて遮断し `REGION_RESTRICTED` を返却）
- サーバー側正規マスタによる単価・税額再計算（価格改ざん防止）および **Class-10 / Class-20 Pack 明細分離**（全行単価 10 万円未満・消耗品費区分対応）
- 正式 A4 見積書 PDF の自動生成および見積依頼者への添付メール送付
- 管理者メールアドレスへの控え通知（PDF 添付）および Google スプレッドシート（`Quotes` シート）への自動記録

---

## 前提条件

- Google アカウント（Gmail および Google スプレッドシートが利用可能なアカウント）
- 無料 Gmail アカウントの場合、1 日あたり最大 100 通まで送信可能です（Google Workspace アカウントは最大 1,500 通/日）。

---

## ステップ 1：記録用 Google スプレッドシートを作成（約 1 分）

1. ブラウザで [Google スプレッドシート](https://sheets.google.com/) を開き、「空白のスプレッドシート」を作成します。
2. ファイル名を分かりやすく変更します（例：`StatBoard_見積管理台帳`）。
3. シートのヘッダー作成は不要です。初回実行時に `Quotes` シートとヘッダー行が自動生成されます。

---

## ステップ 2：Apps Script を貼り付けて事業者情報を設定（約 2 分）

1. 作成したスプレッドシートの上部メニューから **「拡張機能」 > 「Apps Script」** をクリックします。
2. 新しいタブで Apps Script エディタが開きます。プロジェクト名を `StatBoard Quote Mailer` に変更します。
3. エディタ内の初期コードをすべて削除し、本リポジトリの `gas/quote_mailer.gs` の内容を全コピー＆貼り付けします。
4. 先頭の `CONFIG` オブジェクト内をご自身の正式な事業者情報へ書き換えます。
   - `ADMIN_EMAIL`：控えメールを受け取りたい管理者メールアドレス（空欄時はデプロイ実行者の Gmail）
   - `SITE_URL`：公式サイト URL（参考見積書の発行元欄へ自動印字されます）
   - `ISSUER.companyName`：事業者名・屋号
   - `ISSUER.representative`：代表者名
   - `ISSUER.postalCode` / `ISSUER.address`：郵便番号・所在地（`address` と `email` の双方を設定すると `isOfficialQuote: true` となり、PDF タイトルが「御 見 積 書（参考見積）」から正式な「御 見 積 書」へ切り替わります）
   - `ISSUER.email`：返信先（Reply-To）メールアドレス
   - `ISSUER.phone`：電話番号（不要な場合は空文字 `''`）
   - `ISSUER.invoiceNumber`：適格請求書発行事業者登録番号（`T` から始まる 13 桁。未取得時は必ず空文字 `''` のままにしてください。ダミー番号 `T0000...` 等は自動的に非表示となります）
   - `ISSUER.bankInfo`：振込先口座情報（不要な場合は空文字 `''`）
   - `ISSUER.stampText`：角印欄テキスト（標準 `'StatBoard\nLab'`。参考見積時は無印で非表示になります）
   - `CATALOG` / `PACK_SPLITS` / `OPTIONS_CATALOG` / `DEFAULT_REMARKS`：各 SKU・明細分離・オプション・備考（公式サイトの `data/site-content.json` と必ず完全一致させてください）
5. ツールバーの保存アイコン（または `Ctrl + S`）で保存します。

---

## ステップ 3：初回権限承認と単体テスト（約 1 分）

1. Apps Script エディタ上部の関数選択プルダウンから **`testSetupCheck`** を選択し、**「実行」** をクリックします。
2. 「承認が必要です」ダイアログが表示されたら **「権限を確認」** をクリックし、ご自身の Google アカウントを選択します。
3. 「このアプリは Google で確認されていません」と表示された場合は、左下の **「詳細」 > 「StatBoard Quote Mailer（安全ではないページ）に移動」** をクリックし、**「許可」** を押します。
4. 実行ログに `{"ok":true,"quoteNumber":"QT-...","totalIncTax":371800,"splitPackItems":true,...}` と出力され、ご自身の Gmail に `御見積書_QT-....pdf` が届き、スプレッドシートに `Quotes` シートが自動作成されていれば成功です。

---

## ステップ 4：Web アプリとしてデプロイ（約 1 分）

1. Apps Script エディタ右上の **「デプロイ」 > 「新しいデプロイ」** をクリックします。
2. 左上の歯車アイコン（種類の選択）から **「ウェブアプリ」** を選択します。
3. 以下のように設定します。
   - **説明**：`v2.0 日本国内限定・明細分離対応`
   - **次のユーザーとして実行**：`自分（自分のメールアドレス）`
   - **アクセスできるユーザー**：`全員`
4. **「デプロイ」** をクリックします。
5. 表示された **ウェブアプリの URL**（`https://script.google.com/macros/s/XXXXXXXX/exec`）をコピーします。

---

## ステップ 5：GUI エディタへ URL を登録して接続テスト（約 30 秒）

1. サイト付属の GUI エディタ（`START_EDITOR.bat` で起動、または `http://localhost:4173/editor/`）を開きます。
2. 左ペインの **「見積書・GAS 設定」** タブを開きます。
3. **「GAS Web アプリ URL」** 欄に、ステップ 4 でコピーした URL を貼り付けます。
4. **「接続テスト」** ボタンを押し、`OK: StatBoard Quote Mailer` の応答を確認します。
5. 上部バーの **「ローカル保存」**（または GitHub 公開）で `data/site-content.json` と `data/default-content.js` を更新します。
6. 公式サイトの見積フォームから実際にテスト送信を行い、PDF 添付メール受信と `Quotes` シート記録を確認して完了です。

---

## 運用・セキュリティ・トラブルシューティング

### 日本国内限定販売ガードについて（CE / UKCA / FCC 未取得）
- フロントエンド（`quote.js`）とサーバー側（`gas/quote_mailer.gs`）の双方で、日本国内選択・47 都道府県・7 桁郵便番号・2 項目の法的誓約・海外キーワード非該当を強制検証します。
- サーバー側で `REGION_RESTRICTED` または入力検証エラーが返された場合、フロントエンドは絶対にブラウザ側 PDF プレビューへフォールバックせず、発行を完全停止します。

### 本番切替時の FE / GAS 完全同期手順（重要）
- 公式サイト側（`data/site-content.json` および自動同期先の `data/default-content.js`）とサーバー側（`gas/quote_mailer.gs`）の間でメール添付 PDF とブラウザ印刷 PDF の表記が食い違わないよう、本番切替時および設定変更時は以下の項目を**双方同時に**更新してください。
  1. **事業者情報（`quoteConfig.issuer` ↔ `CONFIG.ISSUER`）**：`companyName` / `representative` / `postalCode` / `address` / `email` / `phone` / `invoiceNumber` / `bankInfo` / `stampText`（`address` と `email` の双方を設定して初めて `isOfficialQuote: true` の正式見積書になります）。
  2. **価格・送料・税率（`lineup.items` / `quoteConfig.shippingRules` ↔ `CONFIG.CATALOG` / `PACK_SPLITS` / `STANDARD_SHIPPING_FEE` / `FREE_SHIPPING_THRESHOLD`）**。
  3. **オプション・備考（`quoteConfig.options` / `quoteConfig.notes` ↔ `CONFIG.OPTIONS_CATALOG` / `CONFIG.DEFAULT_REMARKS`）**。
  4. **Stripe Payment Links（任意）**：審査完了後、`data/site-content.json`（および `data/default-content.js`）の `SB-EDU-20-CORE` / `SB-EDU-20-KIT` の `stripePaymentLinkUrl` へ URL を設定すると、ラインナップ・見積フォーム・特商法表記がすべて自動的に「Stripe 即時決済対応」表示へ切り替わります。
- Apps Script のコードを書き換えたあとは、**「デプロイ」 > 「デプロイを管理」 > 右上の鉛筆アイコン > バージョン「新バージョン」を選択 > 「デプロイ」** を実行しないと Web アプリに反映されません（この操作では URL は変わりません）。
- 既存の `Quotes` シートに新しい列（`明細分離` / `選択オプション`）を追加して運用する場合は、旧シートをリネームまたは退避して自動生成させるか、ヘッダー行の「用途・備考」の右隣に 2 列を挿入してください。

### 通信エラー・CORS について
- 純粋なネットワーク不通またはタイムアウト（25 秒）かつ日本国内チェック通過済の場合のみ、フロントエンドはブラウザ側の参考見積書（`御 見 積 書（参考見積）`）へ安全にフォールバックします。
- CORS エラーが出る場合は、デプロイ設定の「アクセスできるユーザー」が **「全員」** になっているか、URL 末尾が `/exec` になっているかを確認してください（`/dev` URL は外部からアクセスできません）。

### 連打・スパム防止について
- 同一メールアドレスから 60 秒間に 4 回以上、または全体で 60 秒間に 21 回以上の送信があった場合は自動的にレート制限が働き、メール送信を遮断します。
