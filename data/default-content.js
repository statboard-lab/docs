/* Auto-synced fallback for file:// access */
window.__STATBOARD_DEFAULT_CONTENT__ = {
  "schemaVersion": "2.0.0",
  "meta": {
    "title": "StatBoard Edu（SB-EDU-20）| 教育・研究向け USB ポテンショスタット（日本国内限定）",
    "description": "1人1台の電気化学を、税込19,800円から。印加電位 ±2.50 V、正負対称コンプライアンス ±11.4 V。USB-C 接続・Chrome / Edge で即計測できる教育特化型ポテンショスタット StatBoard Edu（SB-EDU-20）。日本国内限定販売。",
    "brandName": "STATBOARD",
    "modelName": "StatBoard Edu",
    "modelCode": "SB-EDU-20",
    "revision": "",
    "phaseNotice": "設計目標仕様（初号試作実測・モニター検証中／参考見積 PDF 発行対応）",
    "siteUrl": "https://statboard-lab.github.io/docs/"
  },
  "regionPolicy": {
    "domesticOnly": true,
    "forceShowNoticeBanner": false,
    "bannerTextEn": "NOTICE: StatBoard Edu is sold and shipped exclusively within Japan. Not CE / UKCA / FCC certified. Export or overseas use is prohibited.",
    "bannerTextJa": "日本国内限定販売（CE / UKCA / FCC 未取得・国外発送および輸出不可）",
    "formNoticeTitle": "日本国内限定販売 / JAPAN DOMESTIC ONLY",
    "formNoticeBody": "本製品は CE / UKCA / FCC 等の海外安全・EMC 認証を取得していません。EU・英国・北米等、日本国外への販売・発送・輸出および海外での使用は承れません。",
    "blockedTitle": "日本国外への販売・発送には対応しておりません / NOT AVAILABLE OUTSIDE JAPAN",
    "blockedBody": "StatBoard Edu は CE / UKCA / FCC 等の海外規制認証を取得していないため、日本国外からのご注文・国外配送・輸出向け見積書の発行は承れません。",
    "consentDomesticLabel": "納品先および使用場所は日本国内であり、日本国外への輸出・持ち出し・転売を行わないことに同意します。",
    "consentCertificationLabel": "本製品は CE / UKCA / FCC 等の海外規制認証を取得していない日本国内向け製品であることを確認しました。",
    "deliveryAreaText": "日本国内ご指定場所（国外発送不可）",
    "exportRestrictionNote": "日本国内限定販売・CE / UKCA / FCC 未取得・輸出不可"
  },
  "nav": [
    {
      "id": "nav-overview",
      "label": "概要 OVERVIEW",
      "href": "#overview"
    },
    {
      "id": "nav-lineup",
      "label": "価格 LINEUP",
      "href": "#lineup"
    },
    {
      "id": "nav-comparison",
      "label": "比較 VALUE",
      "href": "#comparison"
    },
    {
      "id": "nav-docs",
      "label": "技術・法務 DOCS",
      "href": "#technical-hub"
    },
    {
      "id": "nav-quote",
      "label": "購入・見積 ORDER",
      "href": "#quote"
    }
  ],
  "sections": [
    {
      "id": "overview",
      "key": "hero",
      "placement": "hero",
      "enabled": true,
      "eyebrow": "SB-EDU-20 — JAPAN DOMESTIC ONLY",
      "heading": "1人1台の電気化学を、19,800 円から。",
      "body": "USB-C 接続、Chrome / Edge で即計測。印加電位 ±2.50 V、正負対称コンプライアンス ±11.4 V。個人 1 台から大学公費 20 台・法人請求書払いまで対応します。",
      "subNotice": "日本国内限定販売（CE / UKCA / FCC 未取得・国外発送および輸出不可）。現在は初号試作の検証中で、参考見積書 PDF の作成に対応しています。",
      "ctaLabel": "モデル・価格を見る",
      "ctaHref": "#lineup",
      "secondaryCtaLabel": "見積書を作成",
      "secondaryCtaHref": "#quote",
      "image": "assets/hero-instrument.jpg",
      "imageAlt": "StatBoard Edu（SB-EDU-20）3D設計モデル斜視図。USB-C、RP2040、アナログ計測回路、内蔵ダミーセルおよび4色テスト端子を実装。",
      "imageCaption": "3D 設計モデル（初号試作実写へ順次差替）",
      "overlayOpacity": 0.78,
      "align": "left"
    },
    {
      "id": "hardware-top-view",
      "key": "hardware",
      "placement": "hardware",
      "enabled": true,
      "eyebrow": "HARDWARE / 4 層精密アナログフロントエンド",
      "heading": "76 × 50 mm の基板に収めた正負対称 ±11.4 V 回路",
      "body": "USB 5 V 給電から TI TPS65130 で +13.34 V / −10.06 V の両電源を生成しています。アナログ・デジタル分離 LDO と 4 レンジのケルビン接続 TIA を 4 層 FR-4 基板にまとめ、電極端子は右辺、内蔵 0.1% ダミーセルは上辺右へ分けて配置しました。",
      "ctaLabel": "定量スペックを見る",
      "ctaHref": "#specs",
      "image": "assets/hardware-pcb.jpg",
      "imageAlt": "StatBoard Edu 3D設計モデル上面図。RP2040、TPS65130、ADS1115、4レンジTIAおよび4色TEST-1電極端子配置。",
      "imageCaption": "3D 設計モデル上面図（初号試作実写へ順次差替）",
      "overlayOpacity": 0.72,
      "align": "left"
    },
    {
      "id": "hardware-layers-view",
      "key": "pcbLayers",
      "placement": "hardware",
      "enabled": true,
      "eyebrow": "4-LAYER PCB ARTWORK / 実装・シールド設計",
      "heading": "L2・L4 全面 GND と WE ガードリング",
      "body": "内層 L2 と裏面 L4 の全面 GND プレーンを活用し、左下のスイッチング電源部と右端の微小電流 WE 入力を距離を取って分離しています。さらに WE 配線周囲を 330 Ω 経由のガードリング（V_GUARD）で囲み、高インピーダンス測定時の基板リーク電流を抑えています。",
      "ctaLabel": "回路ブロック図へ",
      "ctaHref": "#hardware-diagrams",
      "image": "assets/pcb-layers.jpg",
      "imageAlt": "StatBoard Edu の4層PCB実アートワークおよび裏面安全表記・QRコード配置データ。",
      "imageCaption": "4 層 PCB 実設計アートワーク（KiCad 出力）",
      "overlayOpacity": 0.72,
      "align": "left"
    },
    {
      "id": "webui-view",
      "key": "webui",
      "placement": "software",
      "enabled": true,
      "eyebrow": "BROWSER WORKSTATION / Chrome・Edge WebSerial",
      "heading": "インストール不要。つないで 30 秒で CV 掃引",
      "body": "Chrome または Edge から USB ケーブルで直接接続して計測できます。50/60 Hz を自動判定する PLC 積分で商用電源ノイズを抑えながら、波形をリアルタイムに描画します。測定データはブラウザ内だけで処理され、外部サーバーへは送信されません。内蔵の仮想エミュレータを使えば、実機がなくても操作感と CSV 出力を今すぐ試せます。",
      "ctaLabel": "Web アプリを今すぐ試す",
      "ctaHref": "./app/index.html",
      "image": "assets/webui-screen.jpg",
      "imageAlt": "StatBoard Edu（SB-EDU-20）専用 WebSerial 計測ワークステーション画面（内蔵仮想エミュレータでのフェリシアン化カリウム CV 描画例）。",
      "imageCaption": "StatBoard Edu 専用 WebSerial 計測画面（内蔵仮想エミュレータ描画例）",
      "overlayOpacity": 0.7,
      "align": "left"
    }
  ],
  "comparison": {
    "id": "comparison",
    "eyebrow": "BENCHMARK / 従来機との位置づけ",
    "heading": "導入判断のための 3 方式比較",
    "lead": "商用据置機の代替ではなく、4–6 人に 1 台の学生実習を 1 人 1 台へ変える設計バランスです。",
    "columns": [
      "比較項目",
      "商用据置機（30–100 万円級）",
      "一般的な 5 V USB 簡易基板",
      "StatBoard Edu（税込 19,800 円〜）"
    ],
    "rows": [
      {
        "label": "本体価格（税込目安）",
        "benchtop": "300,000〜1,000,000 円",
        "simpleUsb": "10,000〜35,000 円",
        "statboard": "19,800 円（標準）／29,700 円（SPE スターター）"
      },
      {
        "label": "コンプライアンス電圧",
        "benchtop": "±10 V〜±30 V",
        "simpleUsb": "±1.2 V〜±1.5 V（単一電源制約）",
        "statboard": "正負対称 ±11.4 V（無負荷）／±6.0 V（10 mA）"
      },
      {
        "label": "印加電位 / 電流レンジ",
        "benchtop": "±10 V / nA〜A 級",
        "simpleUsb": "±1.0〜±1.5 V / 1–2 レンジ",
        "statboard": "±2.50 V / 4 レンジ TIA（±10 µA〜±10 mA）"
      },
      {
        "label": "塩橋 H 型セル・中性 PBS・銅電析",
        "benchtop": "対応",
        "simpleUsb": "溶液抵抗で飽和しやすい",
        "statboard": "対応（USB 4.4–5.5 V 全域で ±6.0 V）"
      },
      {
        "label": "20 名 1 人 1 台予算",
        "benchtop": "600 万〜2,000 万円",
        "simpleUsb": "20 万〜70 万円（実習種目に制約）",
        "statboard": "税込 341,000 円（Class-20 Pack・予備基板 1 台込）"
      },
      {
        "label": "EIS / ハード定電流",
        "benchtop": "対応（研究本機）",
        "simpleUsb": "非対応が多い",
        "statboard": "非対応（CV / CA / DPV / SWV / OCV 特化）"
      },
      {
        "label": "PC ソフトウェア導入",
        "benchtop": "専用アプリ・ドライバ必須（管理者権限要）",
        "simpleUsb": "Python 環境構築や専用ソフト要",
        "statboard": "Chrome / Edge で直接起動（インストール不要）"
      }
    ]
  },
  "hardwareDetails": {
    "id": "hardware",
    "eyebrow": "HARDWARE ARCHITECTURE / 回路・端子・自己点検",
    "heading": "設計図版と電極インターフェース",
    "lead": "電源系統、アナログフロントエンド、電極端子の配列、内蔵 0.1% ダミーセルを使った点検手順まで、回路構成をそのまま公開しています。",
    "blockDiagramTitle": "FIG. 01 — システム回路ブロック図（SB-EDU-20）",
    "terminalMapTitle": "FIG. 02 — 端子・LED・ボタン配列＆電極接続互換マップ",
    "selfCheckTitle": "FIG. 03 — 内蔵 0.1% ダミーセル自己点検フロー＆対称コンプライアンス特性"
  },
  "softwareAndSyllabus": {
    "id": "software",
    "eyebrow": "SOFTWARE & IT REQUIREMENTS / ソフトウェア・IT 要件",
    "heading": "大学の共有 PC でそのまま動くブラウザ計測",
    "lead": "ブラウザ標準の WebSerial API のみで完結。専用ドライバも管理者権限も不要です。",
    "itRequirementsTitle": "PC・IT セキュリティ要件＆データ形式",
    "itRows": [
      {
        "label": "対応 OS・ブラウザ",
        "value": "Windows 10/11、macOS、Linux、ChromeOS 上の Google Chrome または Microsoft Edge（WebSerial 対応）。※iPad / iPhone 非対応。"
      },
      {
        "label": "ドライバ・権限要件",
        "value": "専用ドライバ、常駐ソフト、管理者権限はいずれも不要です。USB Type-C で接続し、ブラウザ上でシリアルポートを選ぶだけで計測を始められます。"
      },
      {
        "label": "データ保全・ネットワーク",
        "value": "計測処理と CSV 保存は端末内のブラウザで完結。測定データを外部サーバーへ送信しない（初回読込後はオフライン実行可）。"
      },
      {
        "label": "CSV 出力フォーマット",
        "value": "Time_s,Potential_mV,Current_uA（UTF-8・掃引条件メタデータ行付）。Excel、Origin、Igor Pro、Python pandas へ直接読込可能。"
      }
    ],
    "syllabusTitle": "",
    "syllabusRows": []
  },
  "engineeringStory": {
    "id": "engineering-note",
    "eyebrow": "DESIGN NOTE / 設計背景と国内組立・校正工程",
    "heading": "なぜこの構成を選んだのか",
    "lead": "教育現場の限られた予算のなかで電気化学計測に必要な性能を確保するため、外装や付帯機能を省き、アナログ回路と校正工程にコストを充てています。",
    "rows": [
      {
        "label": "1 人 1 台を目指した価格と性能の設計",
        "value": "大学や高専の学生実験では、30〜50 万円の商用機を 4〜6 人で共有するため、実際に操作できるのは代表の 1 人だけになりがちです。受講者全員が自分で電極をつなぎ、条件を変えて波形の変化を確かめられるよう、2 万円前後で実用的な正負対称 ±11.4 V のコンプライアンス電圧を確保しました。"
      },
      {
        "label": "裸基板・樹脂スペーサ構成の理由",
        "value": "専用ケースの金型費や板金費を抑えつつ、電源・DAC・TIA・内蔵ダミーセルの配置をそのまま見られる教材とするため、裸基板に 4 隅の M3 10 mm 樹脂スペーサを付けた構成としています。基板を実験台から浮かせることで液滴への接触リスクを下げています（防滴・防水非対応のため水濡れ厳禁です）。"
      },
      {
        "label": "国内最終組立・1 台毎 LUT 校正",
        "value": "4 層 PCB の製造と表面実装（49 品目 135 点）は中国の JLCPCB へ委託しています。日本国内で 1 台ずつ 4 色チェック端子とダミーセル端子を手はんだ実装し、M3 樹脂スペーサを組み立てたうえで、内蔵 0.1% ダミーセルを用いて DAC LUT とゼロ点を個別校正します。出荷時は全数にシリアル番号と個別校正表を添付します。"
      },
      {
        "label": "現在の開発・検証フェーズ",
        "value": "現在は設計を完了し、初号試作機での実測と教員モニターによる検証を進めています。本ページに記載している数値は設計目標仕様であり、実測検証の完了後に最終保証仕様を確定して正式出荷を開始します。"
      }
    ]
  },
  "specs": {
    "id": "specs",
    "eyebrow": "TECHNICAL SPECIFICATIONS / 定量仕様・動作限界",
    "heading": "SB-EDU-20 技術仕様",
    "lead": "掲載数値は設計目標仕様（初号試作実測にて最終保証値を確定）。全 12 項目の A4 稟議用シートを印刷できます。",
    "phaseNote": "設計目標仕様（初号試作実測にて最終保証値を確定）",
    "printSummaryLabel": "A4 稟議用シートを印刷 / PDF 保存",
    "rows": [
      {
        "label": "製品名 / 型番",
        "value": "StatBoard Edu / SB-EDU-20",
        "note": "日本国内限定販売・教育、基礎研究および個人の学習・実験用途"
      },
      {
        "label": "測定手法（動作モード）",
        "value": "POT（CV / CA / DPV / SWV）および OCV（開回路電位）",
        "note": "ハードウェア定電流（GALV）・EIS（交流インピーダンス）は非対応"
      },
      {
        "label": "印加電位範囲 / 分解能・確度目標",
        "value": "±2.50 V / 1.611 mV/LSB（出荷時個別 LUT 校正目標 ±2.0 mV 以内）",
        "note": "MCP4725 12-bit DAC（2 倍スケール整数スナップ制御・設計目標）"
      },
      {
        "label": "実効コンプライアンス電圧（設計目標）",
        "value": "±11.4 V（無負荷） / ±10.9 V（≤ 1 mA） / ±8.6 V（5 mA） / ±6.0 V（10 mA）",
        "note": "対 WE = +1.65 V 正負完全対称。USB 4.40–5.50 V 全域で不変"
      },
      {
        "label": "電流レンジ（4 段ケルビン TIA）",
        "value": "R0: ±10.0 mA / R1: ±1.00 mA / R2: ±100 µA / R3: ±10.0 µA",
        "note": "0.1% 検出抵抗（R0–R2）＋ 100 kΩ 個別校正予定（R3）。R3 実効下限目標 ±0.2 µA"
      },
      {
        "label": "電流計測精度（25 ℃ 設計目標）",
        "value": "R0–R2: ±0.5%（校正直後 ±0.2%） / R3: ±1.0%（ゼロ点補正後 ±0.3%）",
        "note": "16-bit 差動 ΔΣ ADC（ADS1115）＋ 50/60 Hz 自動判定 PLC 積分"
      },
      {
        "label": "掃引速度・パルス目標周波数",
        "value": "CV ≤ 100 mV/s（PLC 積分時）／ ≤ 500 mV/s（非 PLC）",
        "note": "DPV / SWV 目標周波数 5–20 Hz（ADS1115 860 SPS 制約）"
      },
      {
        "label": "MCU / 電源構成",
        "value": "RP2040（2 MB Flash） / デュアル LP5907（+3.30 V）+ TI TPS65130RGER（+13.34 V / −10.06 V）",
        "note": "USB 5 V 並列給電。1.38 MHz 固定 PWM＋無共振 π 型 LC フィルタ（リップル目標 < 0.05 mVpp）。通常消費約 105 mA"
      },
      {
        "label": "AFE / 短絡・過電圧保護",
        "value": "TL072HIDR（CE/RE）+ TLP172AM 60 V 光絶縁 CE 開放 + TLV9064 / TMUX1209",
        "note": "CE 最外郭 470 Ω 2S2P 保護・BAV199 2 段保護・TL431IDBZR 3.67 V クランプ"
      },
      {
        "label": "電極端子 / 内蔵ダミーセル",
        "value": "J2: 7.62 mm 4P（CE黒 / RE青 / WE赤 / SHLD緑）+ J3: 上辺右 内蔵 0.1% ダミー 3P 白",
        "note": "秋月電子 TEST-1 端子（J3 左から CE:黒 — 10.0 kΩ — RE:青 — 1.00 kΩ — WE:赤）"
      },
      {
        "label": "外形寸法 / 標準構成",
        "value": "76.0 × 50.0 mm / 4 層 FR-4（1.6 mm・無鉛 HASL・4 隅 M3 φ3.2 mm 穴）",
        "note": "裸基板＋M3 10 mm 樹脂スペーサ（防滴・防水非対応、水濡れ厳禁）"
      },
      {
        "label": "接続 I/F / 絶縁区分",
        "value": "USB Type-C 5 V バスパワー（USB GND と測定セル GND は共通・非絶縁）",
        "note": "複数台同時接続時は個別絶縁ビーカー必須（同一槽同時投入には市販 USB アイソレータ必須）"
      }
    ],
    "capabilityTitle": "できること ／ できないこと（物理的限界の開示）",
    "capabilities": [
      {
        "label": "電気化学測定手法",
        "canDo": "CV、CA、DPV、SWV、OCV による水系・SPE・塩橋セル測定。",
        "cannotDo": "EIS（交流インピーダンス分光）およびハードウェア定電流（GALV：定電流充放電・定電流 ESR）は非対応。"
      },
      {
        "label": "電流・電圧・耐ノイズ領域",
        "canDo": "±2.50 V 印加、最大 ±10.0 mA、10 mA 負荷時も対称 ±6.0 V コンプライアンス維持（設計目標）。50/60 Hz 自動 PLC 積分対応。",
        "cannotDo": "10 mA 超の大電流電解、および 100 nA 未満の極微小分析（R3 実効下限目標 ±0.2 µA）は非対象。"
      },
      {
        "label": "誤配線・短絡保護と絶縁",
        "canDo": "起動・リセット時は 60 V 光絶縁 PhotoMOS（TLP172AM）で CE を物理開放。470 Ω 2S2P 抵抗・BAV199・TL431 で短絡や外部 ±30 V 誤印加から保護。",
        "cannotDo": "USB とセル間は非絶縁 GND。同一電解液への複数台同時投入や接地金属槽での測定は、市販 USB アイソレータなしでは不可。"
      },
      {
        "label": "耐薬品・OS・販売地域",
        "canDo": "水系電解液でのベンチトップ実験、Win / macOS / Linux / ChromeOS（Chrome / Edge）での計測、日本国内での研究・教育・個人学習利用。",
        "cannotDo": "水濡れ・飛沫環境での使用（裸基板・非防水）、有機溶媒での拭き取り、iPad / iPhone 接続、医療・人体用途、日本国外への発送・輸出。"
      }
    ]
  },
  "lineup": {
    "id": "lineup",
    "eyebrow": "LINEUP & PROCUREMENT / 価格ラインナップ・選び方・導入フロー",
    "heading": "モデル一覧と導入ガイド",
    "lead": "全モデル法人請求書払い対応。全価格税込表示（税抜併記）。",
    "guideTitle": "標準モデルと SPE スターターの選び方・別途用意するもの",
    "guideRows": [
      {
        "label": "電極をお持ちでない個人・初回導入：SPE スターター（税込 29,700 円）",
        "value": "StatBoard Edu 標準一式に、色ラベル付きの専用 3 電極 SPE クリップアダプタと改質カーボン SPE 10 枚を同梱しています。届いたその日に溶液 1 滴で CV 測定を始められます。"
      },
      {
        "label": "既に電極・セルをお持ちの研究室・増設：StatBoard Edu（税込 19,800 円）",
        "value": "本体（裸基板＋M3 10 mm 樹脂スペーサ）、USB-C to C ケーブル（データ通信対応・USB-A 変換アダプタ付）、個別校正表・ガイドの標準構成です（電極リード線は非同梱）。"
      },
      {
        "label": "別途ご準備いただくもの（非同梱）",
        "value": "Chrome または Edge が動作する PC（Windows / macOS / Linux / ChromeOS。iPad・iPhone は非対応）と電解液・試薬をご用意ください。標準モデル単体の場合は、電極（市販 SPE、または φ3 mm 作用極・白金対極・Ag/AgCl 参照極）、ビーカー・セル、市販のミニワニ口リード線 3 本（赤・青・黒など）も別途必要です。"
      }
    ],
    "items": [
      {
        "sku": "SB-EDU-20",
        "name": "StatBoard Edu",
        "priceExclTax": 18000,
        "priceInclTax": 19800,
        "unit": "台",
        "leadTime": "受注後 5–10 営業日（在庫時 3 営業日以内）",
        "leadTimeDaysMax": 10,
        "channelNote": "標準モデル・法人請求書払い対応（商社・生協経由は合計税抜 5 万円以上／自社直販・スイッチサイエンス取扱予定）",
        "targetSummary": "既に電極・ワニ口リード線をお持ちの研究室や 2 台目以降の増設向け。データ通信対応 USB ケーブル付属の標準モデル。",
        "contents": [
          "StatBoard Edu 本体（裸基板＋M3 10 mm 樹脂スペーサ）",
          "USB-C to C ケーブル（データ通信対応・USB-A 変換アダプタ付）",
          "個別出荷校正表・クイックスタートガイド・安全チェックリスト",
          "※電極リード線（市販ミニワニ口リード線等）は非同梱"
        ],
        "shortDescription": "本体（裸基板＋樹脂スペーサ）＋USB-C to C ケーブル（USB-A 変換付）＋校正表・ガイド（※電極リード線非同梱）。",
        "description": "本体（裸基板＋M3 10 mm 樹脂スペーサ）＋USB-C to C ケーブル（データ通信対応・USB-A 変換アダプタ付）＋個別校正表・クイックスタートガイド・安全チェックリスト（※電極リード線非同梱）。",
        "recommended": false,
        "stripePaymentLinkUrl": "https://buy.stripe.com/4gM4gBaZM0SQ9fa0WU5Ne01",
        "splitLines": null
      },
      {
        "sku": "SB-EDU-20-SPE",
        "name": "StatBoard Edu SPE スターター",
        "priceExclTax": 27000,
        "priceInclTax": 29700,
        "unit": "セット",
        "leadTime": "受注後 5–10 営業日（在庫時 3 営業日以内）",
        "leadTimeDaysMax": 10,
        "channelNote": "初回・個人推奨／法人請求書払い対応／商社・生協経由（合計税抜 5 万円以上）／自社直販",
        "targetSummary": "電極をお持ちでない個人の方や他分野の研究室、初回評価におすすめのセットです。届いたその日に溶液 1 滴で CV 測定を始められます。",
        "contents": [
          "StatBoard Edu 標準一式（本体＋USB ケーブル＋校正表・ガイド）",
          "専用 3 電極 SPE クリップアダプタ（ワニ口クリップ 3 本付・WE / RE / CE 物理色ラベル貼付済）",
          "改質カーボン 3 電極 SPE（2.54 mm ピッチ・WE φ4 mm・Ag/AgCl 参照極）× 10 枚",
          "StatBoard Edu 専用 接続色対応ガイド"
        ],
        "shortDescription": "StatBoard Edu 一式＋専用 SPE クリップアダプタ＋改質カーボン SPE 10 枚＋接続ガイド。",
        "description": "StatBoard Edu 標準一式＋専用 3 電極 SPE クリップアダプタ（物理色ラベル貼付済）＋改質カーボン SPE 10 枚＋接続色対応ガイド。",
        "recommended": true,
        "stripePaymentLinkUrl": "https://buy.stripe.com/7sYeVf5Fs6da4YU4965Ne00",
        "splitLines": null
      },
      {
        "sku": "SB-EDU-20-4P",
        "name": "StatBoard Edu Lab 4-Pack",
        "priceExclTax": 68000,
        "priceInclTax": 74800,
        "unit": "セット",
        "leadTime": "受注後 10–14 営業日",
        "leadTimeDaysMax": 14,
        "channelNote": "法人請求書払い・商社・生協対応（税抜 5 万円以上）／研究室・SSH 向け",
        "targetSummary": "少人数グループ実習や研究室・企業 R&D での並列評価をまとめて導入する 4 台セット（10 万円未満・消耗品費区分）。",
        "contents": [
          "StatBoard Edu 標準一式 × 4 台（単価 税抜 17,000 円相当・送料無料）",
          "※非絶縁 GND のため複数台同時接続時は個別絶縁ビーカー必須（USB ハブは別売・市販 PSE 適合セルフパワー品推奨）"
        ],
        "shortDescription": "StatBoard Edu × 4 台（単価 税抜 17,000 円相当・送料無料）。※同時計測は個別絶縁ビーカー必須。",
        "description": "StatBoard Edu 標準一式 × 4 台（単価 税抜 17,000 円相当・送料無料）。※非絶縁 GND のため複数台同時接続時は個別絶縁ビーカー必須。",
        "recommended": false,
        "splitLines": null
      },
      {
        "sku": "SB-EDU-20-10P",
        "name": "StatBoard Edu Class-10 Pack",
        "priceExclTax": 160000,
        "priceInclTax": 176000,
        "unit": "セット",
        "leadTime": "受注後 14–21 営業日",
        "leadTimeDaysMax": 21,
        "channelNote": "法人請求書払い・消耗品費 明細分離・商社・生協対応",
        "targetSummary": "10 名規模の演習・20 名ペア実習向け。全行単価 10 万円未満（消耗品費区分）への明細分離に対応。",
        "contents": [
          "StatBoard Edu 標準一式 × 10 台（単価 税抜 16,000 円 × 10・送料無料）"
        ],
        "shortDescription": "StatBoard Edu × 10 台（単価 税抜 16,000 円・送料無料）。全行単価 10 万円未満（消耗品費区分）へ明細分離対応。",
        "description": "StatBoard Edu 標準一式 × 10 台（単価 税抜 16,000 円 × 10・送料無料）。全行単価 10 万円未満の消耗品費区分へ明細分離対応。",
        "recommended": false,
        "splitLines": [
          {
            "sku": "SB-EDU-20-C10",
            "name": "StatBoard Edu 本体一式（Class-10 Pack 内訳）",
            "unitPriceExclTax": 16000,
            "qty": 10,
            "unit": "台",
            "description": "StatBoard Edu 標準一式（10 万円未満・消耗品費区分明細分離）"
          }
        ]
      },
      {
        "sku": "SB-EDU-20-20P",
        "name": "StatBoard Edu Class-20 Pack",
        "priceExclTax": 310000,
        "priceInclTax": 341000,
        "unit": "セット",
        "leadTime": "受注後 21–30 営業日",
        "leadTimeDaysMax": 30,
        "channelNote": "法人請求書払い・消耗品費 明細分離・税込 50 万円未満・商社・生協対応",
        "targetSummary": "20 名クラスの 1 人 1 台実習向けパックです。全行単価 10 万円未満・1 契約税込 50 万円未満に収まる構成としています（SPE オプション 14 組を同時発注しても税込 50 万円未満）。",
        "contents": [
          "StatBoard Edu 標準一式 × 20 台（単価 税抜 15,000 円 × 20・送料無料）",
          "保守用予備基板（本体・個別校正表付・税抜 10,000 円）"
        ],
        "shortDescription": "StatBoard Edu × 20 台＋保守用予備基板 1 台（送料無料）。全行単価 10 万円未満（消耗品費区分）へ明細分離対応。",
        "description": "StatBoard Edu 標準一式 × 20 台（単価 税抜 15,000 円 × 20）＋保守用予備基板 1 台（税抜 10,000 円）。全行単価 10 万円未満（消耗品費区分）への明細分離対応。",
        "recommended": false,
        "splitLines": [
          {
            "sku": "SB-EDU-20-C20",
            "name": "StatBoard Edu 本体一式（Class-20 Pack 内訳）",
            "unitPriceExclTax": 15000,
            "qty": 20,
            "unit": "台",
            "description": "StatBoard Edu 標準一式（10 万円未満・消耗品費区分明細分離）"
          },
          {
            "sku": "SB-EDU-20-SPARE",
            "name": "保守用予備基板（本体・個別校正表付）",
            "unitPriceExclTax": 10000,
            "qty": 1,
            "unit": "台",
            "description": "Class-20 Pack 専用 保守用予備基板（本体・個別校正表付）"
          }
        ]
      }
    ],
    "purchaseFlowTitle": "購入ルートと導入 4 ステップ",
    "purchaseFlowRows": [
      {
        "label": "個人購入（標準・SPE スターター 1–2 台）",
        "value": "自社直販（銀行振込前払い、および単体モデル 1–2 台対象の Stripe クレジットカード・PayPay）またはスイッチサイエンスでの取扱いを予定しています。配送料は全国一律 税込 935 円で、合計税抜 50,000 円以上は送料無料です。"
      },
      {
        "label": "民間企業（全モデル 法人請求書払い対応）",
        "value": "単体モデルを含む全モデルで 1 台から法人請求書払い（検収後末締め翌月末払い）に対応。見積書・納品書・請求書の 3 点書類を発行。"
      },
      {
        "label": "大学・高専・公的研究機関",
        "value": "公費後払い、および理化学商社・大学生協経由（合計税抜 5 万円以上）に対応。3 点書類を発行。"
      },
      {
        "label": "STEP 01 — 見積書作成",
        "value": "下記フォームで品目・数量・国内納品先を入力し、A4 見積書を即時発行。Class Pack は消耗品費区分へ自動分離可能。"
      },
      {
        "label": "STEP 02 — 稟議・正式発注",
        "value": "正式販売開始後、決裁済の正式発注書（または商社・生協経由の発注）を受領して製造枠を確定。"
      },
      {
        "label": "STEP 03 — 国内組立・校正・発送",
        "value": "日本国内で端子実装・スペーサ組立・個別 LUT 校正を実施し、校正表を同梱して国内ご指定場所へ発送。"
      },
      {
        "label": "STEP 04 — 検収・お支払い",
        "value": "内蔵 0.1% ダミーセルで受入点検後、納品書・請求書に基づき規定条件でお支払い。"
      }
    ],
    "warrantyTitle": "保証・破損時交換・保守部品",
    "warrantyRows": [
      {
        "label": "無償保証（1 年間）",
        "value": "納品日から 1 年間、通常使用範囲内の自然故障を無償交換または修理対応。"
      },
      {
        "label": "過失破損時の有償基板交換",
        "value": "実習中の落下・過電圧・液濡れ等による破損時は、本体基板単体の有償交換目安 税込 9,900 円（税抜 9,000 円）で復旧可能。"
      },
      {
        "label": "消耗アクセサリ単品供給",
        "value": "SPE 電極スターターセットは追加購入に対応。汎用セル用の電極リード線は市販ミニワニ口クリップ等をご利用ください。"
      }
    ]
  },
  "quoteConfig": {
    "sectionId": "quote",
    "eyebrow": "ORDER & QUOTATION / 購入・見積書作成",
    "heading": "購入・見積書を作成",
    "lead": "大学公費・法人請求書払い（全モデル）および個人購入（標準・SPE スターター）に対応。ブラウザで A4 見積書 PDF を即時作成できます。",
    "gasEndpoint": "",
    "taxRate": 0.1,
    "validDays": 30,
    "defaultSplitClassPack": true,
    "subjectDefault": "StatBoard Edu（SB-EDU-20）御見積書",
    "shippingRules": {
      "defaultFeeExclTax": 850,
      "freeThresholdExclTax": 50000,
      "label": "配送料（日本国内一律 税抜 850 円［税込 935 円］／税抜 50,000 円以上で送料無料）"
    },
    "issuer": {
      "companyName": "StatBoard Lab",
      "representative": "",
      "postalCode": "",
      "address": "",
      "email": "",
      "phone": "",
      "invoiceNumber": "",
      "bankInfo": "",
      "stampText": "StatBoard\nLab"
    },
    "options": [
      {
        "id": "opt-spe-starter",
        "sku": "SB-OPT-SPE10",
        "label": "SPE 電極スターターセット（専用クリップアダプタ＋改質カーボン SPE 10 枚）",
        "priceExclTax": 9000,
        "priceInclTax": 9900,
        "unit": "セット",
        "countable": true,
        "stripePaymentLinkUrl": "https://buy.stripe.com/bJeeVfebYgROgHCbBy5Ne02",
        "stripeMaxQty": 5,
        "note": "専用 3 電極クリップアダプタ（WE / RE / CE 物理色ラベル貼付済）＋2.54 mm ピッチ改質カーボン SPE（WE φ4 mm・Ag/AgCl 参照極）× 10 枚＋StatBoard Edu 接続色対応ガイド同梱"
      },
      {
        "id": "opt-academic-3docs",
        "sku": "SB-DOC-3SET",
        "label": "公費・法人検収用 3 点書類（紙原本：見積書・納品書・請求書）同梱希望",
        "priceExclTax": 0,
        "priceInclTax": 0,
        "unit": "式",
        "countable": false,
        "note": "無償対応（PDF 版は全件発行）"
      }
    ],
    "notes": [
      "【販売地域制限】日本国内限定販売。CE / UKCA / FCC 未取得のため、国外発送・輸出・持ち出し・転売は承れません。",
      "【標準構成・原産国】裸基板＋M3 10 mm 樹脂スペーサ（防滴・防水非対応、水濡れ厳禁）。原産国表示：PCB/SMT 中国（JLCPCB）／最終組立・校正 日本。",
      "【納期・発送】納期目安は正式発注書受領後またはご入金確認後を起算日とします。複数品目は全品揃い次第の一括発送です。",
      "【お支払い・振込手数料】全モデルで大学・高専・公的研究機関の公費後払い、民間企業の法人請求書払い（検収後末締め翌月末）、および商社・生協経由（合計税抜 50,000 円以上）に対応しています。銀行振込手数料はお客様または貴機関のご負担となります。公費規定により別扱いが必要な場合は事前にご相談ください。",
      "【消費税・用途】消費税は 10%（送料含む課税対象額に対し 1 円未満切捨て）で算出。教育・基礎研究および個人の学習・実験用途専用であり、医療・診断用途には使用できません。"
    ]
  },
  "docsAndLegal": {
    "id": "docs-legal",
    "eyebrow": "SAFETY, COMPLIANCE & LEGAL / 安全ガイド・国内限定法務・OSS",
    "heading": "安全マニュアル・法令適合・表記一覧",
    "lead": "基板裏面の QR コードから参照できる安全上の注意事項、日本国内限定販売の規定、原産国表示、特定商取引法に基づく表記、および OSS ライセンスをまとめています。",
    "safetyGuide": {
      "title": "SAFETY MANUAL / 安全使用ガイド",
      "rows": [
        {
          "label": "非絶縁 GND 動作（重要）",
          "value": "USB GND と測定セル GND は共通（非絶縁）です。1 台の PC へ複数台を同時接続する際は、必ず独立した絶縁容器（個別ビーカー）を使用してください。同一電解液への複数台同時投入や接地金属槽での測定には市販 USB アイソレータが必須です。"
        },
        {
          "label": "内部発生電圧と短絡防止",
          "value": "基板内部の DC/DC コンバータ（TPS65130）により +13.34 V / −10.06 V（対 GND）を発生します。通電中に導体や端子を金属工具等で短絡させないでください。CE 端子は起動・リセット時に 60 V 光絶縁 PhotoMOS（TLP172AM）で開放されます。"
        },
        {
          "label": "水濡れ・有機溶媒・強腐食液の禁止",
          "value": "本機は裸基板構成（防滴・防水非対応）です。電解液や水滴がかからないようセルから十分離隔し、アセトニトリル・アセトン等の有機溶媒や強腐食液の飛散環境での使用・本体拭き取りは行わないでください。"
        },
        {
          "label": "用途限定・医療用途の禁止",
          "value": "教育・基礎電気化学研究および個人の学習・実験用途限定です。人体の診断・治療・生体電極接続等の医療用途、生命維持・安全制御システムへの組込みは禁止します。"
        },
        {
          "label": "設置・動作環境",
          "value": "屋内専用（結露なきこと）。対応 OS は Chrome / Edge（WebSerial）が動作する Windows / macOS / Linux / ChromeOS です（※iPad / iPhone 非対応）。"
        }
      ]
    },
    "originAndCompliance": {
      "title": "DOMESTIC RESTRICTION, ORIGIN & COMPLIANCE / 国内限定・輸出規制・法令適合",
      "rows": [
        {
          "label": "販売・発送・使用地域（国内限定）",
          "value": "日本国内限定販売。CE（EU）/ UKCA（英国）/ FCC（米国）等の海外安全・EMC 認証を取得していないため、日本国外への販売・発送・持ち出し・輸出および海外での使用を禁止します。"
        },
        {
          "label": "外為法・該非判定書・RoHS 対応",
          "value": "日本国内専用品のため輸出前提の該非判定書は原則非発行です。実装部品と基板（無鉛 HASL）は RoHS 指令準拠品を選定していますが、海外向け RoHS 適合宣言書や海外 EMC 試験成績書の公式発行は対象外です。"
        },
        {
          "label": "原産国表示（景品表示法 告示第 34 号準拠）",
          "value": "PCB/SMT：中国（JLCPCB）／最終組立・校正：日本"
        },
        {
          "label": "電気用品安全法（PSE）・電波法",
          "value": "本体は USB 5 V DC バスパワー駆動・AC アダプタ非同梱・無線非搭載のため PSE・技適ともに非対象です。"
        }
      ]
    },
    "commercialLaw": {
      "title": "SPECIFIED COMMERCIAL TRANSACTIONS ACT / 特定商取引法に基づく表記",
      "rows": [
        {
          "label": "販売事業者名",
          "value": "StatBoard Lab"
        },
        {
          "label": "運営統括責任者・所在地・電話番号",
          "value": "正式販売開始時に本ページへ公開します（ご請求があった場合、遅滞なく開示いたします）。"
        },
        {
          "label": "現在の稼働モード・連絡窓口",
          "value": "現フェーズでは本ページの見積フォームから参考見積書 PDF を作成できます。正式窓口メールアドレスと自動送付機能は正式販売開始時に公開します。"
        },
        {
          "label": "適格請求書（インボイス）対応状況",
          "value": "現時点では適格請求書発行事業者未登録（免税事業者）です（登録完了時に本ページおよび見積書・請求書へ正式記載します）。"
        },
        {
          "label": "販売価格・送料・振込手数料",
          "value": "各ラインナップ欄に消費税 10% 込の総額表示で記載。送料は日本国内一律 税抜 850 円（税込 935 円）、税抜 50,000 円以上で送料無料（国外発送不可）。銀行振込手数料はお客様（貴機関）ご負担（公費規定により別扱いが必要な場合は事前相談）。"
        },
        {
          "label": "支払方法・支払期限・引渡時期",
          "value": "【支払方法・支払期限】クレジットカード・PayPay（Stripe 決済リンク・単体モデル 1–2 台対象、決済時確定）、銀行振込前払い（ご注文確定後 14 日以内）、大学・高専・公的研究機関の公費後払いおよび民間企業の法人請求書払い（全モデル対象・検収後末締め翌月末）、理化学商社・大学生協経由（合計税抜 50,000 円以上・各社規定に準拠）。【引渡時期】在庫品は発注書受領または入金確認後 3 営業日以内、受注生産品は 5–30 営業日以内に日本国内へ発送します（複数品目は揃い次第の一括発送）。"
        },
        {
          "label": "キャンセル・返品・交換・保証",
          "value": "受注生産品（Class Pack 等）は製造手配確定後のキャンセルを承れません。初期不良・輸送破損は到着後 14 日以内のご連絡で無償交換（返送・再発送送料は当社負担）。通常使用 1 年間無償保証。過失破損時は有償基板交換（税込 9,900 円目安）に対応。お客様都合の開封後返品および有機溶媒浸漬・国外持ち出し品は対象外。"
        }
      ]
    },
    "ossLicenses": {
      "title": "OPEN SOURCE LICENSES / OSS ライセンス表記",
      "rows": [
        {
          "label": "MicroPython",
          "value": "MIT License — Copyright (c) 2013-2026 Damien P. George and contributors"
        },
        {
          "label": "Raspberry Pi Pico SDK",
          "value": "BSD-3-Clause License — Copyright (c) 2020-2026 Raspberry Pi (Trading) Ltd."
        },
        {
          "label": "Barlow / Noto Sans JP",
          "value": "SIL Open Font License 1.1（本公式サイト用タイポグラフィ）"
        },
        {
          "label": "IBM Plex Sans JP / JetBrains Mono",
          "value": "SIL Open Font License 1.1（ブラウザ計測ワークステーション UI 用タイポグラフィ）"
        }
      ]
    }
  },
  "footer": {
    "brand": "STATBOARD",
    "copyright": "STATBOARD LAB © 2026",
    "originNote": "PCB/SMT: CHINA (JLCPCB) / FINAL ASSEMBLY & CALIBRATION: JAPAN",
    "domesticOnlyNote": "JAPAN DOMESTIC ONLY — NOT CE / UKCA / FCC CERTIFIED. NO OVERSEAS SHIPPING OR EXPORT.",
    "links": [
      {
        "label": "概要 OVERVIEW",
        "href": "#overview"
      },
      {
        "label": "設計 HARDWARE",
        "href": "#hardware"
      },
      {
        "label": "仕様 SPECS",
        "href": "#specs"
      },
      {
        "label": "価格 LINEUP",
        "href": "#lineup"
      },
      {
        "label": "購入・見積 ORDER",
        "href": "#quote"
      },
      {
        "label": "安全・法務 LEGAL",
        "href": "#docs-legal"
      }
    ]
  }
};
