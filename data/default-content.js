window.__STATBOARD_DEFAULT_CONTENT__ = {
  "schemaVersion": "1.0.0",
  "meta": {
    "title": "StatBoard Edu (SB-EDU-20) — 教育・研究向け精密ポテンショスタット",
    "description": "印加電位 ±2.50 V、正負対称コンプライアンス ±11.4 V。1 人 1 台の電気化学実習を実現する教育特化型ポテンショスタット StatBoard Edu（SB-EDU-20 Rev. 4.1）公式技術・見積サイト。",
    "brandName": "STATBOARD",
    "modelName": "StatBoard Edu",
    "modelCode": "SB-EDU-20",
    "revision": "Rev. 4.1",
    "siteUrl": "https://statboard-lab.github.io/docs/"
  },
  "nav": [
    {
      "id": "nav-overview",
      "label": "OVERVIEW",
      "href": "#overview"
    },
    {
      "id": "nav-hardware",
      "label": "HARDWARE",
      "href": "#hardware"
    },
    {
      "id": "nav-specs",
      "label": "SPECS",
      "href": "#specs"
    },
    {
      "id": "nav-lineup",
      "label": "LINEUP",
      "href": "#lineup"
    },
    {
      "id": "nav-quote",
      "label": "QUOTE",
      "href": "#quote"
    }
  ],
  "sections": [
    {
      "id": "overview",
      "key": "hero",
      "placement": "main",
      "enabled": true,
      "eyebrow": "SB-EDU-20 / REV. 4.1",
      "heading": "STATBOARD EDU",
      "body": "印加電位 ±2.50 V、正負完全対称コンプライアンス ±11.4 V。1 人 1 台の電気化学実習を実現する教育特化型ポテンショスタット。",
      "ctaLabel": "VIEW SPECIFICATIONS",
      "ctaHref": "#specs",
      "image": "assets/hero-instrument.jpg",
      "imageAlt": "漆黒のスタジオ空間に配置された StatBoard Edu（SB-EDU-20 Rev. 4.1）実基板の斜視写真",
      "overlayOpacity": 0.75,
      "align": "left"
    },
    {
      "id": "electrochemistry",
      "key": "electrochemistry",
      "placement": "main",
      "enabled": true,
      "eyebrow": "ELECTROCHEMISTRY",
      "heading": "±11.4 V SYMMETRIC COMPLIANCE",
      "body": "TI TPS65130 完全安定化両電源により、USB 4.40–5.50 V 変動下でも 10 mA 時 ±6.0 V を維持。塩橋 H 型セルでの銅電析や中性 PBS 測定で飽和しない。",
      "ctaLabel": "TECHNICAL SPECS",
      "ctaHref": "#specs",
      "image": "assets/electrochem-cell.jpg",
      "imageAlt": "暗室でサイド光に照らされた三電極ガラスセルと白金線・参照電極",
      "overlayOpacity": 0.75,
      "align": "left"
    },
    {
      "id": "hardware",
      "key": "hardware",
      "placement": "main",
      "enabled": true,
      "eyebrow": "HARDWARE ARCHITECTURE",
      "heading": "4-LAYER PRECISION AFE",
      "body": "76 × 50 mm 4 層 FR-4 基板に RP2040・ADS1115・TL072H・TLP172AM・4 レンジケルビン TIA を実装。裸基板・M3 10 mm 樹脂スペーサ＆軟質ゴム足・ハヤコート Mark2 AY-302 防湿コート標準構成。",
      "ctaLabel": "VIEW LINEUP",
      "ctaHref": "#lineup",
      "image": "assets/hardware-pcb.jpg",
      "imageAlt": "StatBoard Edu Rev. 4.1 の 4 層実基板・RP2040・ADS1115・4 色テストピン高精細スタジオ写真",
      "overlayOpacity": 0.75,
      "align": "left"
    },
    {
      "id": "laboratory",
      "key": "laboratory",
      "placement": "main",
      "enabled": true,
      "eyebrow": "ACADEMIC DEPLOYMENT",
      "heading": "ONE UNIT PER STUDENT",
      "body": "Edu Core 税込 18,480 円から。内蔵 0.1% ダミーセルと 4 テーマ実習シラバスにより、大学・高専・高校 SSH の 1 人 1 台演習と公費会計に適合。",
      "ctaLabel": "COMPARE PACKS",
      "ctaHref": "#lineup",
      "image": "assets/lab-bench.jpg",
      "imageAlt": "研究ベンチに設置された電気化学実験機器と計測用ノート PC",
      "overlayOpacity": 0.75,
      "align": "left"
    },
    {
      "id": "order-banner",
      "key": "quoteBanner",
      "placement": "before-quote",
      "enabled": true,
      "eyebrow": "QUOTATION & PROCUREMENT",
      "heading": "INSTANT OFFICIAL QUOTE",
      "body": "公費・科研費・大学検収対応の A4 正式見積書をブラウザから即時発行。Class-20 Pack は税込 371,800 円・明細分離対応。",
      "ctaLabel": "OPEN QUOTE FORM",
      "ctaHref": "#quote",
      "image": "assets/order-quote.jpg",
      "imageAlt": "精密計測機器の金属コネクタと静電気防止トレーのモノトーンクローズアップ",
      "overlayOpacity": 0.75,
      "align": "left"
    }
  ],
  "specs": {
    "id": "specs",
    "eyebrow": "TECHNICAL SPECIFICATIONS",
    "heading": "SB-EDU-20 REV. 4.1",
    "lead": "Rev. 4.1 設計仕様書に基づく電気化学・ハードウェア定量仕様および明示的制約事項。",
    "rows": [
      {
        "label": "製品名 / 型番 / リビジョン",
        "value": "StatBoard Edu / SB-EDU-20 / Rev. 4.1",
        "note": "教育・入門特化型 USB ポテンショスタット"
      },
      {
        "label": "動作モード",
        "value": "POT（CV / CA / DPV / SWV） / OCV",
        "note": "ハードウェア定電流（GALV）・EIS（交流インピーダンス）非対応"
      },
      {
        "label": "印加電位範囲 / 分解能",
        "value": "±2.50 V / 1.611 mV/LSB（出荷 LUT 校正後 ±2.0 mV 以内）",
        "note": "MCP4725 12-bit DAC 2 倍スケール整数スナップ制御"
      },
      {
        "label": "実効コンプライアンス電圧",
        "value": "±11.4 V（無負荷） / ±10.9 V（≤ 1 mA） / ±8.6 V（5 mA） / ±6.0 V（10 mA）",
        "note": "対 WE = +1.65 V 正負完全対称。USB 4.40–5.50 V 全域で不変"
      },
      {
        "label": "電流レンジ（4 段自動 / 手動）",
        "value": "R0: ±10.0 mA / R1: ±1.00 mA / R2: ±100 µA / R3: ±10.0 µA",
        "note": "ケルビン帰還 TIA（100 Ω / 1.00 kΩ / 10.0 kΩ 0.1% + 100 kΩ 校正済）。R3 実効保証下限 ±0.2 µA"
      },
      {
        "label": "電流計測精度",
        "value": "R0–R2: ±0.5%（校正直後 ±0.2%） / R3: ±1.0%（ゼロ点補正後 ±0.3%）",
        "note": "25 ℃ 環境基準・16-bit 差動 ΔΣ ADC（ADS1115）計測"
      },
      {
        "label": "掃引速度・パルス周波数",
        "value": "CV ≤ 100 mV/s（50/60 Hz 自動 PLC 積分時） / ≤ 500 mV/s（非 PLC）",
        "note": "DPV / SWV 保証周波数 5–20 Hz（ADS1115 860 SPS）"
      },
      {
        "label": "制御 MCU / 電源アーキテクチャ",
        "value": "RP2040 + 2 MB Flash / デュアル LP5907（+3.30 V）+ TI TPS65130RGER（+13.34 V / −10.06 V）",
        "note": "1.38 MHz 固定 PWM＋無共振 π 型 LC フィルタ（リップル < 0.05 mVpp）。USB 消費電流 約 105 mA（通常）"
      },
      {
        "label": "アナログフロントエンド / 保護",
        "value": "TL072HIDR（CE/RE）+ TLP172AM 60 V 光絶縁 CE 開放 + TLV9064 / TMUX1209 TIA",
        "note": "CE 470 Ω 2S2P 保護・BAV199 2 段保護・TL431IDBZR +3.3V_ANA 3.67 V 精密シャントクランプ"
      },
      {
        "label": "電極端子 / 内蔵ダミーセル",
        "value": "秋月電子 TEST-1 7.62 mm 4P（CE=黒 / RE=青 / WE=赤 / SHLD=緑）+ 3P 白ダミー",
        "note": "内蔵 0.1% ダミーセル（1.00 kΩ / 10.0 kΩ）で試薬ゼロの自己点検・原理実習に対応"
      },
      {
        "label": "基板寸法 / 標準出荷構成",
        "value": "76.0 × 50.0 mm / 4 層 FR-4（1.6 mm, 無鉛 HASL, 4 隅 M3 φ3.2 mm 穴）",
        "note": "裸基板＋M3 10 mm 樹脂スペーサ＆軟質ゴム足＋アクリル系防湿コート（ハヤコート Mark2 AY-302）。防滴カバー類は有償オプション"
      },
      {
        "label": "対応 OS / 接続 I/F",
        "value": "USB Type-C（Chrome WebSerial：Windows / macOS / Linux / ChromeOS）",
        "note": "iPadOS / iOS 非対応。USB GND とセル GND は共通（非絶縁動作）"
      }
    ]
  },
  "lineup": {
    "id": "lineup",
    "eyebrow": "LINEUP & PRICING",
    "heading": "MODELS & ACADEMIC PACKS",
    "lead": "価格はすべて消費税 10% を含む総額表示です（税抜価格併記）。本体標準構成は裸基板＋M3 10 mm 樹脂スペーサ＆軟質ゴム足＋アクリル系防湿コート（ハヤコート Mark2 AY-302）であり、防滴・保護カバー類は有償オプション扱いです。",
    "items": [
      {
        "sku": "SB-EDU-20-CORE",
        "name": "StatBoard Edu Core",
        "priceExclTax": 16800,
        "priceInclTax": 18480,
        "unit": "台",
        "leadTime": "受注後 5–10 営業日（在庫時 3 営業日以内）",
        "channelNote": "自社直販・スイッチサイエンス専売（商社単品非対象）",
        "description": "本体（裸基板＋全面アクリル系防湿コート：ハヤコート Mark2 AY-302）＋M3 10 mm 樹脂スペーサ＆軟質ゴム足＋出荷校正表・安全チェックリスト。※防滴カバー類は有償オプション。",
        "recommended": false
      },
      {
        "sku": "SB-EDU-20-KIT",
        "name": "StatBoard Edu Kit",
        "priceExclTax": 19800,
        "priceInclTax": 21780,
        "unit": "式",
        "leadTime": "受注後 5–10 営業日（在庫時 3 営業日以内）",
        "channelNote": "主力モデル / 自社直販・スイッチサイエンス専売",
        "description": "Edu Core 一式＋色分け 3 芯シールドリード線（ミニワニ口／IC クリップ付）＋StatClip-SPE アダプタ＋USB-A to C ケーブル＆変換アダプタ＋教育シラバス 4 テーマ・クイックガイド。",
        "recommended": true
      },
      {
        "sku": "SB-EDU-20-4P",
        "name": "StatBoard Edu Lab 4-Pack",
        "priceExclTax": 72000,
        "priceInclTax": 79200,
        "unit": "セット",
        "leadTime": "受注後 10–14 営業日",
        "channelNote": "理化学商社・大学生協伝票通し対応（税抜 5 万円以上対象）/ 高校 SSH 推奨",
        "description": "Edu Kit × 4 台（単価 18,000 円相当）＋4 ポート USB ハブ（バスパワーハブまたは国内菱形 PSE 取得済製品）。小規模研究室・高校 SSH 導入に適合。",
        "recommended": false
      },
      {
        "sku": "SB-EDU-20-10P",
        "name": "StatBoard Edu Class-10 Pack",
        "priceExclTax": 176000,
        "priceInclTax": 193600,
        "unit": "セット",
        "leadTime": "受注後 14–21 営業日",
        "channelNote": "大学会計明細分離対応（本体 17,000 円 × 10 ＋ ケース 6,000 円）",
        "description": "Edu Kit × 10 台＋番号管理（#01–#10）仕切り収納ケース。明細分離により全行 10 万円未満の消耗品費区分に対応。",
        "recommended": false
      },
      {
        "sku": "SB-EDU-20-20P",
        "name": "StatBoard Edu Class-20 Pack",
        "priceExclTax": 338000,
        "priceInclTax": 371800,
        "unit": "セット",
        "leadTime": "受注後 21–30 営業日",
        "channelNote": "大学会計明細分離対応（本体 16,500 円 × 20 ＋ ケース 8,000 円 / 税込 50 万円未満）",
        "description": "Edu Kit × 20 台＋予備機 1 台無償添付（計 21 台）＋番号管理仕切り収納ケース。税込 371,800 円で 1 契約 50 万円未満を維持。",
        "recommended": false
      }
    ]
  },
  "quoteConfig": {
    "sectionId": "quote",
    "eyebrow": "INSTANT QUOTATION",
    "heading": "REQUEST A QUOTE",
    "lead": "必要数量とご担当者様情報を入力すると、日本の大学・法人検収に対応した A4 正式見積書を即時発行します。",
    "gasEndpoint": "",
    "taxRate": 0.1,
    "validDays": 30,
    "subjectDefault": "StatBoard Edu（SB-EDU-20）御見積書",
    "shippingRules": {
      "defaultFeeExclTax": 850,
      "freeThresholdExclTax": 50000,
      "label": "配送料（全国一律 税抜 850 円／税抜 50,000 円以上で送料無料）"
    },
    "issuer": {
      "companyName": "StatBoard Lab（スタットボード・ラボ）",
      "representative": "代表者名（開業届出後に正式記載）",
      "postalCode": "〒000-0000",
      "address": "所在地（開業届出後に正式記載）",
      "email": "sales@statboard-lab.example",
      "phone": "000-0000-0000（準備中）",
      "invoiceNumber": "適格請求書発行事業者登録番号：T0000000000000（登録予定）",
      "bankInfo": "振込先口座：ご注文確定後の請求書に記載（公費後払い対応）",
      "stampText": "StatBoard Lab"
    },
    "options": [
      {
        "id": "opt-academic-3docs",
        "label": "公費・大学検収用 3 点書類（見積書・納品書・請求書）同梱希望",
        "priceExclTax": 0,
        "note": "無償対応"
      },
      {
        "id": "opt-splash-cover-inquiry",
        "label": "有償オプション（防滴保護カバー）の別途見積りを希望",
        "priceExclTax": 0,
        "note": "別途ご案内"
      }
    ],
    "notes": [
      "標準構成：裸基板＋M3 10 mm 樹脂スペーサ＆軟質ゴム足＋全面アクリル系防湿コート（ハヤコート Mark2 AY-302）。防滴カバー類は有償オプションです。",
      "原産国表示：PCB/SMT 中国（JLCPCB）／最終組立・防湿コート・校正 日本。",
      "大学・高専・公的研究機関の公費後払い、および見積書・納品書・請求書の 3 点書類発行に対応しています。",
      "Class-10 Pack / Class-20 Pack は本体と収納ケースを明細分離して表記可能です（全行 10 万円未満・消耗品費区分）。",
      "消費税は 10%（1 円未満切捨て）にて計算しています。"
    ]
  },
  "docsAndLegal": {
    "id": "docs-legal",
    "eyebrow": "SAFETY, COMPLIANCE & LEGAL",
    "heading": "DOCUMENTATION & DISCLOSURES",
    "lead": "基板裏面 QR コード（https://statboard-lab.github.io/docs/）対応の安全使用マニュアル、原産国表示、特定商取引法に基づく表記、および OSS ライセンス表記。",
    "safetyGuide": {
      "title": "SAFETY MANUAL / 安全使用ガイド",
      "rows": [
        {
          "label": "非絶縁 GND 動作（重要）",
          "value": "USB GND と測定セル GND は共通（非絶縁）です。1 台の PC へ複数台を接続して同時測定する場合は、必ず独立した絶縁容器（個別ビーカー）を使用してください。同一電解液への複数台同時投入や接地された金属槽での測定時は、市販の USB アイソレータが必須です。"
        },
        {
          "label": "内部発生電圧および短絡注意",
          "value": "基板内部の DC/DC コンバータ（TPS65130）により +13.34 V / −10.06 V（対 GND）を発生します。通電中に基板導体や電極端子を金属工具等で短絡させないでください。CE 出力は起動・リセット時に 60 V 光絶縁 PhotoMOS（TLP172AM）で開放されます。"
        },
        {
          "label": "有機溶媒禁止・防湿コート管理",
          "value": "本体標準構成は裸基板＋M3 10 mm 樹脂スペーサ＆軟質ゴム足＋全面アクリル系防湿コート（サンハヤト ハヤコート Mark2 AY-302）です。アクリル系防湿コートおよび PET 基材スクリーン印刷電極（SPE）はアセトニトリル・アセトン・エタノール等の有機溶媒に不耐のため溶解・白濁します。非水系演習時はガラスセルを用い本体から十分離隔し、本体を有機溶媒で拭き取らないでください。防滴・保護カバー類は有償オプションです。"
        },
        {
          "label": "用途限定・医療用途除外",
          "value": "本製品は大学・高専・高校・研究機関における教育および基礎電気化学研究用途限定です。人体の診断・治療・生体電極接続等の医療機器用途、生命維持・安全制御システムへの組込みは一切禁止します。"
        },
        {
          "label": "動作環境・OS 制約",
          "value": "屋内専用（結露なきこと）。対応 OS は Chrome WebSerial 対応の Windows / macOS / Linux / ChromeOS です（iPadOS / iOS 非対応）。SPE・参照電極・電解液試薬は別売です。"
        }
      ]
    },
    "originAndCompliance": {
      "title": "ORIGIN & COMPLIANCE / 原産国・法令適合表示",
      "rows": [
        {
          "label": "原産国表示（景品表示法 告示第 34 号準拠）",
          "value": "PCB/SMT：中国（JLCPCB）／最終組立・防湿コート・校正：日本"
        },
        {
          "label": "電気用品安全法（PSE）",
          "value": "本体は USB 5 V DC バスパワー駆動かつ AC アダプタ非同梱のため非対象。Lab 4-Pack 同梱 USB ハブはバスパワーハブまたは国内菱形 PSE 取得済製品のみを選定。"
        },
        {
          "label": "電波法（技術基準適合証明）",
          "value": "無線通信モジュール（Wi-Fi / Bluetooth 等）非搭載のため非対象。"
        },
        {
          "label": "初号試作実測および仕様確定",
          "value": "最終出荷保証スペックは初号試作実測完了後に確定し、各個体へ出荷校正表を添付します。"
        }
      ]
    },
    "commercialLaw": {
      "title": "SPECIFIED COMMERCIAL TRANSACTIONS ACT / 特定商取引法に基づく表記",
      "rows": [
        {
          "label": "販売事業者名",
          "value": "StatBoard Lab（正式屋号・事業者名は開業届出後に確定記載）"
        },
        {
          "label": "運営統括責任者",
          "value": "代表者名（公開前プレースホルダ：開業届出後に記載）"
        },
        {
          "label": "所在地 / 電話番号",
          "value": "〒000-0000 所在地プレースホルダ（請求があった場合、遅滞なく開示します）/ 電話：準備中"
        },
        {
          "label": "メールアドレス",
          "value": "sales@statboard-lab.example（直販開始前に本番アドレスへ置換）"
        },
        {
          "label": "販売価格",
          "value": "各ラインナップ欄に消費税 10% を含む税込価格（総額表示）にて記載。"
        },
        {
          "label": "商品代金以外の必要料金",
          "value": "配送料（全国一律 税抜 850 円［税込 935 円］、税抜 50,000 円以上のご注文は送料無料）、銀行振込手数料。"
        },
        {
          "label": "支払方法・支払時期",
          "value": "銀行振込（前払い）、または大学・高専・公的研究機関の公費後払い（検収後末締め翌月末払い）。"
        },
        {
          "label": "商品の引渡時期",
          "value": "在庫品は入金確認または公費発注書受領後 3 営業日以内、受注生産品（Class Pack 等）は 10–30 営業日以内に発送。"
        },
        {
          "label": "返品・交換・初期不良対応",
          "value": "初期不良・輸送破損は商品到着後 14 日以内のご連絡により無償交換または修理対応。お客様都合の開封後返品および有機溶媒浸漬・過電圧印加による破損は対象外。"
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
    "originNote": "PCB/SMT: CHINA (JLCPCB) / FINAL ASSEMBLY, CONFORMAL COATING & CALIBRATION: JAPAN",
    "links": [
      {
        "label": "OVERVIEW",
        "href": "#overview"
      },
      {
        "label": "HARDWARE",
        "href": "#hardware"
      },
      {
        "label": "SPECS",
        "href": "#specs"
      },
      {
        "label": "LINEUP",
        "href": "#lineup"
      },
      {
        "label": "QUOTE",
        "href": "#quote"
      },
      {
        "label": "SAFETY & LEGAL",
        "href": "#docs-legal"
      }
    ]
  }
};
