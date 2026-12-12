/* Auto-synced fallback for file:// access */
window.__STATBOARD_DEFAULT_CONTENT__ = {
  "schemaVersion": "2.0.0",
  "meta": {
    "title": "StatBoard Edu（SB-EDU-20）— 教育・研究向け USB ポテンショスタット［日本国内限定］",
    "description": "1人1台の電気化学を、税込18,480円から。印加電位 ±2.50 V、正負対称コンプライアンス ±11.4 V。USB-C 接続・Chrome/Edge で即計測できる教育特化型ポテンショスタット StatBoard Edu（SB-EDU-20 Rev. 4.1）。日本国内限定販売。",
    "brandName": "STATBOARD",
    "modelName": "StatBoard Edu",
    "modelCode": "SB-EDU-20",
    "revision": "Rev. 4.1",
    "phaseNotice": "Rev. 4.1 設計目標仕様（初号試作実測・モニター検証中／参考見積 PDF 作成・稟議準備モード）",
    "siteUrl": "https://statboard-lab.github.io/docs/"
  },
  "regionPolicy": {
    "domesticOnly": true,
    "forceShowNoticeBanner": false,
    "bannerTextEn": "NOTICE: StatBoard Edu is sold and shipped exclusively within Japan. Not CE / UKCA / FCC certified. Export or overseas use is prohibited.",
    "bannerTextJa": "日本国内限定販売（CE / UKCA / FCC 未取得のため国外発送・持ち出し・輸出不可）",
    "formNoticeTitle": "日本国内限定販売 / JAPAN DOMESTIC ONLY",
    "formNoticeBody": "本製品は CE / UKCA / FCC 等の海外安全・EMC 認証を取得していません。EU・英国・北米等、日本国外への販売・発送・輸出および海外での使用は法律上承ることができません。",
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
      "label": "見積 QUOTE",
      "href": "#quote"
    }
  ],
  "sections": [
    {
      "id": "overview",
      "key": "hero",
      "placement": "hero",
      "enabled": true,
      "eyebrow": "SB-EDU-20 / REV. 4.1 — JAPAN DOMESTIC ONLY",
      "heading": "1人1台の電気化学を、18,480円から。",
      "body": "USB-C 接続・Chrome / Edge で即計測。印加電位 ±2.50 V、正負対称コンプライアンス ±11.4 V。個人1台から大学公費20台・法人請求書払いまで対応（初号試作検証中・参考見積 PDF 作成対応）。",
      "subNotice": "日本国内限定販売（CE / UKCA / FCC 未取得のため国外発送・持ち出し・輸出不可）",
      "ctaLabel": "価格・モデルを選ぶ",
      "ctaHref": "#lineup",
      "secondaryCtaLabel": "すぐ見積書を作成",
      "secondaryCtaHref": "#quote",
      "image": "assets/hero-instrument.jpg",
      "imageAlt": "StatBoard Edu（SB-EDU-20 Rev. 4.1）3D設計モデル斜視図。USB-C、RP2040、アナログ計測回路、内蔵ダミーセルおよび4色テスト端子を実装。",
      "imageCaption": "Rev. 4.1 3D設計モデル（初号試作実写へ順次差替）",
      "overlayOpacity": 0.78,
      "align": "left"
    },
    {
      "id": "hardware-top-view",
      "key": "hardware",
      "placement": "hardware",
      "enabled": true,
      "eyebrow": "HARDWARE / 4層精密アナログフロントエンド",
      "heading": "76 × 50 mm に収めた対称 ±11.4 V 計測回路",
      "body": "USB 5 V 単一給電から TI TPS65130 で +13.34 V / −10.06 V を生成し、アナログ・デジタル分離 LDO と 4 レンジケルビン TIA を 4 層 FR-4 基板へ集約。電極端子と内蔵 0.1% ダミーセルを右辺・上辺右へ分離配置した。",
      "ctaLabel": "定量スペックを見る",
      "ctaHref": "#specs",
      "image": "assets/hardware-pcb.jpg",
      "imageAlt": "StatBoard Edu Rev. 4.1 3D設計モデル上面図。RP2040、TPS65130、ADS1115、4レンジTIAおよび4色TEST-1電極端子配置。",
      "imageCaption": "Rev. 4.1 3D設計モデル上面図（初号試作実写へ順次差替）",
      "overlayOpacity": 0.72,
      "align": "left"
    },
    {
      "id": "hardware-layers-view",
      "key": "pcbLayers",
      "placement": "hardware",
      "enabled": true,
      "eyebrow": "4-LAYER PCB ARTWORK / 実装・シールド設計",
      "heading": "L2・L4 全面 GND と WE 局所ガードリング",
      "body": "L2・L4 のベタ GND プレーンでスイッチング部（左下）と微小電流 WE 入力（右端）を物理隔離。WE ノード周囲に 330 Ω 緩衝 V_GUARD を配置し、高インピーダンス時の基板リークを抑制する。",
      "ctaLabel": "回路ブロック図へ",
      "ctaHref": "#hardware-diagrams",
      "image": "assets/pcb-layers.jpg",
      "imageAlt": "StatBoard Edu Rev. 4.1 の4層PCB実アートワークおよび裏面安全表記・QRコード配置データ。",
      "imageCaption": "Rev. 4.1 4層PCB実設計アートワーク（KiCad 出力）",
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
      "body": "Chrome または Edge から直接 USB 接続し、50/60 Hz 自動判定 PLC 積分で商用電源ハムを除去しながらリアルタイム描画。測定データは端末内のみに留まり、外部サーバーへ送信しない。掲載画面は開発ベース機（CoreStat v3.0）での WebSerial UI 稼働画面および内蔵理論ダミーセル波形（[THEORY]）表示例であり、StatBoard Edu Rev. 4.1 正式版では ±10 µA〜±10 mA 4 レンジ・最大 500 mV/s・SWV/OCV 仕様へ最適化予定。",
      "ctaLabel": "IT 要件・シラバスを見る",
      "ctaHref": "#software-details",
      "image": "assets/webui-screen.jpg",
      "imageAlt": "開発ベース機（CoreStat v3.0）での WebSerial UI 稼働画面および内蔵理論ダミーセル波形（[THEORY]）表示例。",
      "imageCaption": "開発ベース機（CoreStat v3.0）WebSerial UI 稼働画面・内蔵理論ダミーセル波形（[THEORY]）表示例（StatBoard Edu Rev. 4.1 正式版では 4 レンジ・最大 500 mV/s・SWV/OCV 仕様へ最適化予定）",
      "overlayOpacity": 0.7,
      "align": "left"
    }
  ],
  "comparison": {
    "id": "comparison",
    "eyebrow": "BENCHMARK / 従来機との位置づけ",
    "heading": "導入判断のための 3 方式比較",
    "lead": "商用据置機を置き換えるのではなく、4–6 人に 1 台だった学生実習・入門評価を 1 人 1 台へ変えるための設計バランスを示す。",
    "columns": [
      "比較項目",
      "商用据置機（30–100万円級）",
      "一般的な 5 V USB 簡易基板",
      "StatBoard Edu（税込 18,480円〜）"
    ],
    "rows": [
      {
        "label": "本体価格（税込目安）",
        "benchtop": "300,000〜1,000,000 円",
        "simpleUsb": "10,000〜35,000 円",
        "statboard": "18,480 円（Core）／21,780 円（Kit）"
      },
      {
        "label": "実効コンプライアンス電圧",
        "benchtop": "±10 V〜±30 V",
        "simpleUsb": "±1.2 V〜±1.5 V（単一電源制約）",
        "statboard": "±11.4 V（無負荷）／±6.0 V（10 mA・正負対称）"
      },
      {
        "label": "印加電位 / 電流レンジ",
        "benchtop": "±10 V / nA〜A 級",
        "simpleUsb": "±1.0〜±1.5 V / 1–2 レンジ",
        "statboard": "±2.50 V / 4 レンジケルビン TIA（±10 µA〜±10 mA）"
      },
      {
        "label": "塩橋 H 型セル・中性 PBS・銅電析",
        "benchtop": "対応",
        "simpleUsb": "溶液抵抗で容易に飽和",
        "statboard": "対応（USB 4.40–5.50 V 全域で ±6.0 V 維持）"
      },
      {
        "label": "20 名クラス 1 人 1 台導入予算",
        "benchtop": "600 万〜2,000 万円",
        "simpleUsb": "20 万〜70 万円（実習種目に制約）",
        "statboard": "税込 371,800 円（Class-20 Pack・保守予備基板 1 枚込）"
      },
      {
        "label": "EIS（交流インピーダンス）/ ハード定電流",
        "benchtop": "対応（研究本機）",
        "simpleUsb": "非対応が多い",
        "statboard": "非対応（CV / CA / DPV / SWV / OCV 特化）"
      },
      {
        "label": "PC ソフトウェア導入",
        "benchtop": "専用アプリ・ドライバ必須（管理者権限要）",
        "simpleUsb": "Python 環境構築や専用ソフト要",
        "statboard": "Chrome / Edge で直接起動（インストール・管理者権限不要）"
      }
    ]
  },
  "hardwareDetails": {
    "id": "hardware",
    "eyebrow": "HARDWARE ARCHITECTURE / 回路・端子・自己点検",
    "heading": "設計図版と電極インターフェース",
    "lead": "ブラックボックスを排し、電源系統・アナログフロントエンド・電極ピン配列・内蔵 0.1% ダミーセル点検手順を公開する。",
    "blockDiagramTitle": "FIG. 01 — システム回路ブロック図（SB-EDU-20 REV. 4.1）",
    "terminalMapTitle": "FIG. 02 — 端子・LED・ボタン配列 ＆ 電極接続互換マップ",
    "selfCheckTitle": "FIG. 03 — 内蔵 0.1% ダミーセル自己点検フロー ＆ 対称コンプライアンス特性"
  },
  "softwareAndSyllabus": {
    "id": "software",
    "eyebrow": "SOFTWARE & CURRICULUM / ソフトウェア・IT 要件・教育シラバス",
    "heading": "大学の共有 PC でそのまま動く計測環境と 4 テーマ実習",
    "lead": "情報システム部門のソフト導入審査や管理者権限の壁を避けるため、ブラウザ標準の WebSerial API のみで完結させた。",
    "itRequirementsTitle": "PC・IT セキュリティ要件 ＆ データ形式",
    "itRows": [
      {
        "label": "対応 OS・ブラウザ",
        "value": "Windows 10/11、macOS、Linux、ChromeOS 上の Google Chrome または Microsoft Edge（WebSerial API 対応版）。※iPad / iPhone（iPadOS / iOS）非対応。"
      },
      {
        "label": "ドライバ・権限要件",
        "value": "専用ドライバ・常駐ソフト・管理者権限すべて不要。USB Type-C で接続し、ブラウザ上でシリアルポートを選択するだけで計測開始。"
      },
      {
        "label": "データ保全・ネットワーク",
        "value": "計測処理および CSV 保存はすべて端末内のブラウザで完結。測定波形・実験データを外部サーバーへ送信しない（初回ページ読込後はオフライン実行可）。"
      },
      {
        "label": "CSV 出力列フォーマット例",
        "value": "Time_s,Potential_mV,Current_uA（Excel・Origin・Igor Pro・Python pandas へそのまま読込可能な UTF-8 CSV。掃引条件メタデータ行付）。"
      }
    ],
    "syllabusTitle": "付属 4 テーマ実習シラバス概要（Edu Kit 以上に同梱）",
    "syllabusRows": [
      {
        "label": "テーマ 1：原理理解と内蔵ダミーセル校正演習",
        "value": "試薬ゼロ・30 分完結。基板上辺右側の内蔵 0.1% ダミーセル（左=CE:黒 — 10.0 kΩ — 中=RE:青 — 1.00 kΩ — 右=WE:赤）へクリップ接続し、オームの法則・直線性・レンジ切替精度を実測確認。"
      },
      {
        "label": "テーマ 2：フェリシアン化カリウム CV ＆ 掃引速度依存性",
        "value": "酸化還元ピーク電位差 ΔEp と掃引速度平方根 v^(1/2) に対するピーク電流の比例関係（Randles–Ševčík 式）から拡散係数を定量。"
      },
      {
        "label": "テーマ 3：DPV によるビタミン C・生体分子の微量定量",
        "value": "中性 PBS 緩衝液 50 µL 液滴と StatClip-SPE を用い、差動パルスボルタンメトリーで充電電流を分離して検量線を作成（±10.9 V @ 1 mA で低電導度でも飽和なし）。"
      },
      {
        "label": "テーマ 4：不溶性対極・塩橋 H 型セル銅電析 / EDLC 評価",
        "value": "±6.0 V @ 10 mA コンプライアンスによる銅電析・ストリッピング定量、および擬似 4 端子結線での水系 EDLC 静電容量・ESR 評価（±2.50 V 水電解過電圧比較含む）。"
      }
    ]
  },
  "engineeringStory": {
    "id": "engineering-note",
    "eyebrow": "DESIGN NOTE / 設計背景と国内組立・校正工程",
    "heading": "なぜこの構成を選んだのか",
    "lead": "教育現場の予算と電気化学の物理法則の両方に向き合った結果、装飾や過剰な機能を削ぎ落とし、計測の本質へ原価を集中した。",
    "rows": [
      {
        "label": "1 人 1 台を実現するための設計判断",
        "value": "大学・高専の実験室では 30–50 万円の商用機を 4–6 人で共有し、操作できるのは代表の 1 人だけという光景が珍しくない。学生全員が自分で参照極を繋ぎ、条件を振り、波形が崩れる理由まで体得できるよう、1 台あたり 2 万円前後で実用的な ±11.4 V 対称コンプライアンスを確保することを最優先した。"
      },
      {
        "label": "裸基板・防湿コート構成の理由",
        "value": "専用筐体の金型費や板金加工費を乗せず、4 層基板上の電源・DAC・TIA・内蔵ダミーセルを目視できる教材として裸基板構成を採用した。全数にアクリル系防湿コート（サンハヤト ハヤコート Mark2 AY-302）を施し、4 隅を M3 10 mm 樹脂スペーサと軟質ゴム足でベンチ面から浮かせることで液滴リスクを低減している。飛沫対策が必要な現場向けには防滴アクリル上蓋キット（参考税込 1,980 円）を有償オプションとして用意する。"
      },
      {
        "label": "国内最終組立・1 台毎 LUT 校正工程",
        "value": "4 層 PCB 製造と 49 品目 135 点の精密 SMT は JLCPCB（中国）へ委託し、日本国内で 1 台ずつ 4 色チェック端子・ダミーセル端子の手はんだ実装、端子マスキングと防湿コート塗布、M3 脚組立、内蔵 0.1% ダミーセルを用いた DAC LUT・ゼロ点個別校正を実施する。全数へ個別シリアルと校正結果表を添付して出荷する。"
      },
      {
        "label": "現在の開発・検証フェーズ",
        "value": "現在は Rev. 4.1 設計完了・初号試作実測および教員モニター検証の段階にある。本サイト記載の数値は設計目標仕様であり、初号試作 2 台およびモニター機での実測検証完了後に最終保証スペックを確定して正式出荷を開始する。"
      }
    ]
  },
  "specs": {
    "id": "specs",
    "eyebrow": "TECHNICAL SPECIFICATIONS / 定量仕様・動作限界",
    "heading": "SB-EDU-20 Rev. 4.1 技術仕様",
    "lead": "掲載数値は Rev. 4.1 設計目標仕様です（初号試作実測にて最終保証値を確定）。稟議添付用に全 12 項目の A4 白紙サマリーを印刷できます。",
    "phaseNote": "Rev. 4.1 設計目標仕様（初号試作実測にて最終保証値を確定）",
    "printSummaryLabel": "A4 稟議用 製品概要シートを印刷 / PDF 保存",
    "rows": [
      {
        "label": "製品名 / 型番 / リビジョン",
        "value": "StatBoard Edu / SB-EDU-20 / Rev. 4.1",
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
        "note": "0.1% 検出抵抗（R0–R2）＋ 100 kΩ 出荷時個別校正予定（R3）。R3 実効下限目標 ±0.2 µA"
      },
      {
        "label": "電流計測精度（25 ℃ 設計目標）",
        "value": "R0–R2: ±0.5%（校正直後目標 ±0.2%） / R3: ±1.0%（ゼロ点補正後目標 ±0.3%）",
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
        "note": "USB 5 V から並列給電。1.38 MHz 固定 PWM＋無共振 π 型 LC フィルタ（リップル目標 < 0.05 mVpp）。通常 USB 消費約 105 mA"
      },
      {
        "label": "AFE / 短絡・過電圧保護",
        "value": "TL072HIDR（CE/RE）+ TLP172AM 60 V 光絶縁 CE 開放 + TLV9064 / TMUX1209",
        "note": "CE 最外郭 470 Ω 2S2P 保護・BAV199 2 段保護・TL431IDBZR +3.3V_ANA 3.67 V 精密クランプ"
      },
      {
        "label": "電極端子 / 内蔵ダミーセル",
        "value": "J2: 7.62 mm 4P（CE黒 / RE青 / WE赤 / SHLD緑）+ J3: 上辺右 内蔵 0.1% ダミー 3P 白",
        "note": "秋月電子 TEST-1 端子（J3 左から CE:黒 — 10.0 kΩ — RE:青 — 1.00 kΩ — WE:赤）"
      },
      {
        "label": "外形寸法 / 標準構成",
        "value": "76.0 × 50.0 mm / 4 層 FR-4（1.6 mm, 無鉛 HASL, 4 隅 M3 φ3.2 mm 穴）",
        "note": "裸基板＋ハヤコート Mark2 AY-302 防湿コート＋M3 10 mm 樹脂スペーサ＆軟質ゴム足（防滴上蓋は有償オプション）"
      },
      {
        "label": "接続 I/F / 絶縁区分",
        "value": "USB Type-C 5 V バスパワー（USB GND と測定セル GND は共通・非絶縁）",
        "note": "複数台同時接続時は必ず個別絶縁ビーカーを使用（同一槽同時投入には市販 USB アイソレータ必須）"
      }
    ],
    "capabilityTitle": "できること ／ できないこと（物理的限界の開示）",
    "capabilities": [
      {
        "label": "電気化学測定手法",
        "canDo": "CV（サイクリックボルタンメトリー）、CA（クロノアンペロメトリー）、DPV、SWV、OCV（開回路電位）による水系・SPE・塩橋セル測定。",
        "cannotDo": "EIS（交流インピーダンス分光）およびハードウェア定電流（GALV：定電流充放電・定電流 ESR）は非対応。"
      },
      {
        "label": "電流・電圧・耐ノイズ領域",
        "canDo": "±2.50 V 印加、最大 ±10.0 mA、負荷 10 mA 時でも正負対称 ±6.0 V コンプライアンス維持（設計目標）。50/60 Hz 自動 PLC 積分によるハム除去。",
        "cannotDo": "10 mA を超える大電流電解、および 100 nA 未満の極微小トレース分析（R3 実効下限目標は ±0.2 µA）は非対象。"
      },
      {
        "label": "誤配線・短絡保護と絶縁",
        "canDo": "起動・リセット時は 60 V 光絶縁 PhotoMOS（TLP172AM）で CE を物理開放。470 Ω 2S2P 抵抗・BAV199・TL431 により CE-WE 直接短絡や外部 ±30 V 誤印加から内部回路を保護。",
        "cannotDo": "USB とセル間は非絶縁 GND。同一電解液へ複数台を同時接続したり、接地金属槽へ直接投入する測定は市販 USB アイソレータなしでは不可。"
      },
      {
        "label": "耐薬品・OS・販売地域",
        "canDo": "水系電解液でのベンチトップ実験、Win / macOS / Linux / ChromeOS（Chrome / Edge）での即時計測、日本国内での研究・教育・個人学習利用。",
        "cannotDo": "有機溶媒（アセトニトリル・アセトン・エタノール等）での本体拭き取り・飛散接触（防湿コート溶解）、iPad / iPhone 接続、医療・人体用途、日本国外への発送・輸出。"
      }
    ]
  },
  "lineup": {
    "id": "lineup",
    "eyebrow": "LINEUP & PROCUREMENT / 価格ラインナップ・選び方・導入フロー",
    "heading": "モデル一覧と導入ガイド",
    "lead": "全価格は消費税（10%）を含む税込総額表示（税抜併記）です。すべて日本国内限定販売となります。",
    "guideTitle": "10 秒でわかる Core vs Kit の選び方 ＆ 別途ご準備いただくもの",
    "guideRows": [
      {
        "label": "1 台目・個人・初めての方におすすめ：Edu Kit（税込 21,780 円）",
        "value": "Core に ＋税込 3,300 円で、色分け 3 芯シールドリード線（30 cm・ミニワニ口／IC クリップ付）、2.54 mm ピッチ対応 StatClip-SPE アダプタ、USB-A to C ケーブル＆変換アダプタ、4 テーマ実習シラバスが一式揃う。届いた当日からダミーセル点検と SPE 測定を開始できる。"
      },
      {
        "label": "2 台目以降の増設・既存リード流用：Edu Core（税込 18,480 円）",
        "value": "本体（防湿コート済裸基板＋M3 10 mm 樹脂スペーサ＆軟質ゴム足＋校正表・安全チェックリスト）のみの最小構成。既にミニワニ口リード線や USB-C ケーブルを保有する研究室向け。"
      },
      {
        "label": "別途ご準備いただくもの（非同梱）",
        "value": "PC（Chrome / Edge 動作可能な Windows・macOS・Linux・ChromeOS。※iPad / iPhone 非対応）、電極（市販スクリーン印刷電極 SPE または φ3 mm 作用極・白金対極・Ag/AgCl 参照極）、ビーカー・セル、電解液・試薬。"
      },
      {
        "label": "有償オプション：防滴アクリル上蓋キット（参考税込 1,980 円）",
        "value": "標準構成は裸基板＋樹脂スペーサ＆ゴム足です。液滴飛沫の多い実習室向けに、上部保護用アクリル上蓋キット（参考税抜 1,800 円／税込 1,980 円・開発中）を見積フォームで同時選択可能。"
      }
    ],
    "items": [
      {
        "sku": "SB-EDU-20-CORE",
        "name": "StatBoard Edu Core",
        "priceExclTax": 16800,
        "priceInclTax": 18480,
        "unit": "台",
        "leadTime": "受注後 5–10 営業日（在庫時 3 営業日以内）",
        "leadTimeDaysMax": 10,
        "channelNote": "自社直販・スイッチサイエンス取扱予定（商社単品非対象）",
        "shortDescription": "本体（防湿コート済裸基板＋M3 10 mm 樹脂脚＆ゴム足）＋個別校正表・安全チェックリスト。",
        "description": "本体（防湿コート済裸基板＋M3 10 mm 樹脂スペーサ＆軟質ゴム足）＋個別校正表・安全チェックリスト。既存ケーブルを流用する増設向け。",
        "recommended": false,
        "splitLines": null
      },
      {
        "sku": "SB-EDU-20-KIT",
        "name": "StatBoard Edu Kit",
        "priceExclTax": 19800,
        "priceInclTax": 21780,
        "unit": "式",
        "leadTime": "受注後 5–10 営業日（在庫時 3 営業日以内）",
        "leadTimeDaysMax": 10,
        "channelNote": "1台目・個人/導入推奨 / 自社直販・スイッチサイエンス取扱予定",
        "shortDescription": "Core 一式＋色分け 3 芯シールド線＋StatClip-SPE＋USB ケーブル＋4 テーマ実習シラバス。",
        "description": "Core 一式＋色分け 3 芯シールドリード線（30 cm）＋StatClip-SPE アダプタ＋USB-A to C ケーブル＆変換アダプタ＋教育シラバス 4 テーマ・クイックガイド。",
        "recommended": true,
        "splitLines": null
      },
      {
        "sku": "SB-EDU-20-4P",
        "name": "StatBoard Edu Lab 4-Pack",
        "priceExclTax": 72000,
        "priceInclTax": 79200,
        "unit": "セット",
        "leadTime": "受注後 10–14 営業日",
        "leadTimeDaysMax": 14,
        "channelNote": "理化学商社・大学生協伝票通し対応（税抜 5 万円以上対象）/ 高校 SSH・研究室向け",
        "shortDescription": "Edu Kit × 4 台＋4 ポート USB ハブ（国内菱形 PSE 品またはバスパワー品）。※同時計測は個別絶縁ビーカー必須。",
        "description": "Edu Kit × 4 台（単価 18,000 円相当）＋4 ポート USB ハブ（バスパワー品または国内菱形 PSE 取得済品）。※非絶縁 GND のため 4 台同時接続時は必ず個別絶縁ビーカーを使用すること。",
        "recommended": false,
        "splitLines": null
      },
      {
        "sku": "SB-EDU-20-10P",
        "name": "StatBoard Edu Class-10 Pack",
        "priceExclTax": 176000,
        "priceInclTax": 193600,
        "unit": "セット",
        "leadTime": "受注後 14–21 営業日",
        "leadTimeDaysMax": 21,
        "channelNote": "大学会計明細分離対応（本体 16,800 円×10 ＋ ケース 8,000 円 / 商社・生協対応）",
        "shortDescription": "Edu Kit × 10 台＋10 台収納保護ケース。全行単価 10 万円未満（消耗品費区分）へ明細分離対応。",
        "description": "Edu Kit × 10 台（単価 16,800 円×10＝168,000 円）＋10 台収納用保護ケース（8,000 円）。明細分離により全行 10 万円未満の消耗品費区分に対応。",
        "recommended": false,
        "splitLines": [
          {
            "sku": "SB-EDU-20-KIT-C10",
            "name": "StatBoard Edu Kit 本体（Class-10 Pack 内訳）",
            "unitPriceExclTax": 16800,
            "qty": 10,
            "unit": "台"
          },
          {
            "sku": "SB-CASE-10",
            "name": "10台収納用保護ケース",
            "unitPriceExclTax": 8000,
            "qty": 1,
            "unit": "式"
          }
        ]
      },
      {
        "sku": "SB-EDU-20-20P",
        "name": "StatBoard Edu Class-20 Pack",
        "priceExclTax": 338000,
        "priceInclTax": 371800,
        "unit": "セット",
        "leadTime": "受注後 21–30 営業日",
        "leadTimeDaysMax": 30,
        "channelNote": "大学会計明細分離対応（本体 16,500 円×20 ＋ ケース 8,000 円 / 税込 50 万円未満 / 商社・生協対応）",
        "shortDescription": "Edu Kit × 20 台＋20 台収納保護ケース（保守予備基板 1 枚構成内包）。税込 371,800 円で 50 万円未満を維持。",
        "description": "Edu Kit × 20 台（単価 16,500 円×20＝330,000 円）＋20 台収納用保護ケース（保守予備基板 1 枚構成内包・8,000 円）。全行 10 万円未満かつ 1 契約 50 万円未満を維持。",
        "recommended": false,
        "splitLines": [
          {
            "sku": "SB-EDU-20-KIT-C20",
            "name": "StatBoard Edu Kit 本体（Class-20 Pack 内訳）",
            "unitPriceExclTax": 16500,
            "qty": 20,
            "unit": "台"
          },
          {
            "sku": "SB-CASE-20",
            "name": "20台収納用保護ケース（保守予備基板1枚構成内包）",
            "unitPriceExclTax": 8000,
            "qty": 1,
            "unit": "式"
          }
        ]
      }
    ],
    "purchaseFlowTitle": "購入ルート買い分け ＆ 導入 4 ステップ",
    "purchaseFlowRows": [
      {
        "label": "個人・1–3 台の先行評価購入",
        "value": "自社直販（銀行振込）またはスイッチサイエンスでの取扱を予定。現フェーズでは下記見積フォームにてブラウザでの参考見積書 PDF 作成・予算検討が可能（正式販売窓口・自動送付は販売開始時に公開）。"
      },
      {
        "label": "民間企業（1 台からの法人請求書払い対応）",
        "value": "民間企業のお客様は 1 台から法人請求書払い（検収後末締め翌月末払い）に対応。見積書・納品書・請求書の 3 点書類を発行。"
      },
      {
        "label": "大学・高専・公的研究機関（公費・商社経由）",
        "value": "公費後払い、および理化学商社・大学生協伝票通しに対応（商社・生協経由は Lab 4-Pack / Class-10 Pack / Class-20 Pack など合計税抜 5 万円以上が対象）。見積書・納品書・請求書の 3 点書類を発行。"
      },
      {
        "label": "STEP 01 — 見積書作成（稟議準備）",
        "value": "下記見積フォームで品目・数量・国内納品先を入力し、A4 見積書をブラウザから即時発行（Class Pack は消耗品費区分へ自動明細分離可）。"
      },
      {
        "label": "STEP 02 — 稟議・正式発注",
        "value": "正式販売開始後、学内・社内決裁を経た正式発注書（または商社・生協経由の発注）を受領して製造・確保枠を確定。"
      },
      {
        "label": "STEP 03 — 国内組立・校正・発送",
        "value": "日本国内で最終端子実装・防湿コート・個別 LUT 校正を実施し、校正表を同梱して日本国内ご指定場所へ発送。"
      },
      {
        "label": "STEP 04 — 検収・3 点書類・お支払い",
        "value": "内蔵 0.1% ダミーセルでの受入点検完了後、納品書・請求書にて検収後末締め翌月末等の規定条件でお支払い。"
      }
    ],
    "warrantyTitle": "保証・学生破損時の交換・保守部品",
    "warrantyRows": [
      {
        "label": "無償保証（1 年間）",
        "value": "納品日から 1 年間、通常使用範囲内における自然故障を無償交換または修理対応。"
      },
      {
        "label": "過失破損時の有償基板交換",
        "value": "学生実習中の落下・過電圧印加・液濡れ等による破損時は、本体基板単体の有償交換目安 税込 9,900 円（税抜 9,000 円）にて復旧可能。"
      },
      {
        "label": "消耗アクセサリ単品供給",
        "value": "色分け 3 芯シールドリード線および StatClip-SPE アダプタは保守用として単品追加購入に対応。"
      }
    ]
  },
  "quoteConfig": {
    "sectionId": "quote",
    "eyebrow": "QUOTATION / 見積書作成・稟議準備",
    "heading": "見積書を作成・導入相談",
    "lead": "大学公費・民間法人（1 台から法人請求書払い対応）・個人購入に対応。現フェーズではブラウザで参考見積書 A4 PDF を即時作成できます（日本国内限定販売）。",
    "gasEndpoint": "",
    "taxRate": 0.1,
    "validDays": 30,
    "defaultSplitClassPack": true,
    "subjectDefault": "StatBoard Edu（SB-EDU-20）御見積書",
    "shippingRules": {
      "defaultFeeExclTax": 850,
      "freeThresholdExclTax": 50000,
      "label": "配送料（日本国内一律 税抜 850 円／税抜 50,000 円以上で送料無料）"
    },
    "issuer": {
      "companyName": "StatBoard Lab",
      "representative": "",
      "postalCode": "",
      "address": "",
      "email": "",
      "phone": "",
      "invoiceNumber": "",
      "bankInfo": "ご注文確定後の請求書に記載（銀行振込／大学・公的研究機関の公費後払い／民間企業の 1 台からの法人請求書払い［検収後末締め翌月末］対応）",
      "stampText": "StatBoard Lab"
    },
    "options": [
      {
        "id": "opt-splash-cover",
        "sku": "SB-OPT-COVER",
        "label": "防滴アクリル上蓋キット（開発中・参考価格）",
        "priceExclTax": 1800,
        "priceInclTax": 1980,
        "unit": "個",
        "countable": true,
        "note": "有償オプション（税抜 1,800 円／税込 1,980 円）"
      },
      {
        "id": "opt-academic-3docs",
        "sku": "SB-DOC-3SET",
        "label": "公費・大学検収用 3 点書類（見積書・納品書・請求書）同梱希望",
        "priceExclTax": 0,
        "priceInclTax": 0,
        "unit": "式",
        "countable": false,
        "note": "無償対応"
      }
    ],
    "notes": [
      "販売地域制限：日本国内限定販売です。CE / UKCA / FCC 未取得のため、国外発送・持ち出し・輸出はできません。",
      "原産国表示：PCB/SMT 中国（JLCPCB）／最終組立・防湿コート・校正 日本。",
      "標準構成は防湿コート済裸基板＋M3 10 mm 樹脂スペーサ＆軟質ゴム足です（防滴上蓋は有償オプション）。",
      "大学・高専・公的研究機関の公費後払い、民間企業の 1 台からの法人請求書払い（検収後末締め翌月末）、および 3 点書類発行に対応します。",
      "消費税は 10%（1 円未満切捨て）で算出しています。"
    ]
  },
  "docsAndLegal": {
    "id": "docs-legal",
    "eyebrow": "SAFETY, COMPLIANCE & LEGAL / 安全ガイド・国内限定法務・OSS",
    "heading": "安全マニュアル・法令適合・表記一覧",
    "lead": "基板裏面 QR コード（https://statboard-lab.github.io/docs/）対応の安全注意事項、日本国内限定販売規定、原産国表示、特商法表記、OSS ライセンス。",
    "safetyGuide": {
      "title": "SAFETY MANUAL / 安全使用ガイド",
      "rows": [
        {
          "label": "非絶縁 GND 動作（重要）",
          "value": "USB GND と測定セル GND は共通（非絶縁）です。1 台の PC へ複数台（Lab 4-Pack の USB ハブ経由を含む）を同時接続して測定する場合は、必ず独立した絶縁容器（個別ビーカー）を使用してください。同一電解液への複数台同時投入や接地金属槽での測定には市販 USB アイソレータが必須です。"
        },
        {
          "label": "内部発生電圧と短絡防止",
          "value": "基板内部の DC/DC コンバータ（TPS65130）により +13.34 V / −10.06 V（対 GND）を発生します。通電中に導体や端子を金属工具等で短絡させないでください。CE 端子は起動・リセット時に 60 V 光絶縁 PhotoMOS（TLP172AM）で開放されます。"
        },
        {
          "label": "有機溶媒禁止・防湿コート保護",
          "value": "基板全面のアクリル系防湿コート（サンハヤト ハヤコート Mark2 AY-302）および PET 基材 SPE はアセトニトリル・アセトン・エタノール等の有機溶媒により溶解・白濁します。非水系演習時はガラスセルを本体から十分離隔し、本体を有機溶媒で拭き取らないでください。"
        },
        {
          "label": "用途限定・医療用途の完全除外",
          "value": "本製品は教育・基礎電気化学研究および個人の学習・実験用途限定です。人体の診断・治療・生体電極接続等の医療用途、生命維持・安全制御システムへの組込みは一切禁止します。"
        },
        {
          "label": "設置・動作環境",
          "value": "屋内専用（結露なきこと）。対応 OS は Chrome / Edge（WebSerial）動作可能な Windows / macOS / Linux / ChromeOS です（※iPad / iPhone 非対応）。"
        }
      ]
    },
    "originAndCompliance": {
      "title": "DOMESTIC RESTRICTION, ORIGIN & COMPLIANCE / 日本国内限定・輸出規制・法令適合",
      "rows": [
        {
          "label": "販売・発送・使用地域（国内限定）",
          "value": "日本国内限定販売。本製品は CE（EU）/ UKCA（英国）/ FCC（米国）等の海外安全・EMC 認証を取得していないため、日本国外への販売・発送・持ち出し・輸出および海外での使用を禁止します。"
        },
        {
          "label": "外為法・該非判定書・RoHS 対応",
          "value": "日本国内専用品のため輸出前提の該非判定書は原則非発行です。実装部品および基板（無鉛 HASL）は RoHS 指令準拠品を選定していますが、海外向け RoHS 適合宣言書や海外 EMC 試験成績書の公式発行は対象外です。"
        },
        {
          "label": "原産国表示（景品表示法 告示第 34 号準拠）",
          "value": "PCB/SMT：中国（JLCPCB）／最終組立・防湿コート・校正：日本"
        },
        {
          "label": "電気用品安全法（PSE）・電波法",
          "value": "本体は USB 5 V DC バスパワー駆動・AC アダプタ非同梱・無線非搭載のため PSE・技適ともに非対象。Lab 4-Pack 同梱 USB ハブはバスパワーハブまたは国内菱形 PSE 取得済製品のみを選定。"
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
          "value": "現フェーズでは本ページの見積フォームにてブラウザでの参考見積書 PDF 作成・稟議準備が可能です。正式窓口メールアドレスおよび自動送付機能は正式販売開始時に公開します。"
        },
        {
          "label": "適格請求書（インボイス）対応状況",
          "value": "現時点では適格請求書発行事業者未登録です（登録完了時に本ページおよび見積書・請求書へ正式記載します）。"
        },
        {
          "label": "販売価格・送料",
          "value": "各ラインナップ欄に消費税 10% 込の総額表示にて記載。送料は日本国内一律 税抜 850 円（税込 935 円）、税抜 50,000 円以上で送料無料（国外発送不可）。"
        },
        {
          "label": "支払方法・引渡時期",
          "value": "銀行振込（前払い）、大学・高専・公的研究機関の公費後払い、または民間企業の 1 台からの法人請求書払い（検収後末締め翌月末）。在庫品は確定後 3 営業日以内、受注生産品は 10–30 営業日以内に日本国内へ発送。"
        },
        {
          "label": "返品・交換・保証",
          "value": "初期不良・輸送破損は到着後 14 日以内のご連絡で無償交換。通常使用 1 年間無償保証。過失破損時は有償基板交換（税込 9,900 円目安）に対応。お客様都合の開封後返品および有機溶媒浸漬・国外持ち出し品は対象外。"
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
        "label": "見積 QUOTE",
        "href": "#quote"
      },
      {
        "label": "安全・法務 LEGAL",
        "href": "#docs-legal"
      }
    ]
  }
};
