// 収載した試験は [記事, 試験名, 対象・投与法, 検証の論点]。最後の欄が空なら治療の根拠。
const NSCLC = [
  {id:"workup",name:"診断・病期評価",sub:"TNM・検体・治療前評価",topics:[
    {id:"staging",name:"臨床病期",items:[
      {"id":"tnm","name":"TNM分類","ref":"1","guides":[["nsclc-overview.html#diagnosis","診断と病期評価",""],["tnm-staging.html#stage-finder","TNM第9版｜病期早見表",""],["tnm-staging.html#stage-groups","病期グループ",""]],"trials":[],"next":["surgery","resectable","crt","systemic"]},
      {"id":"node","name":"リンパ節","ref":"1・8・10","guides":[["tnm-staging.html#n-descriptor","N分類とN2の細分化",""],["lymph-nodes.html#zones","リンパ節の番号と境界",""],["lymph-nodes.html#n-classification","N分類との対応",""],["thoracic-atlas.html#nodes","肺門・縦隔リンパ節の3D解剖",""]],"trials":[],"next":["surgery","resectable","crt"]},
      {"id":"metastasis","name":"遠隔転移","ref":"14–16・18","guides":[["tnm-staging.html#m-descriptor","M分類とM1cの細分化",""],["nsclc-overview.html#treatment-map","病期別の治療体系",""],["nsclc-overview.html#advanced","進行・再発例の一次治療",""]],"trials":[],"next":["systemic"]}
    ]},
    {id:"testing",name:"組織型・バイオマーカー",items:[
      {"id":"tissue","name":"検体と検査","ref":"1・19–20・H","guides":[["nsclc-overview.html#biomarker","バイオマーカー検査",""],["nsclc-overview.html#biology","分子生物学的特徴",""],["nsclc-overview.html#epidemiology","疫学と組織型",""]],"trials":[],"next":["resectable","systemic"]}
    ]},
    {id:"host",name:"患者背景・耐術能",items:[
      {"id":"fitness","name":"治療前評価","ref":"1・B","guides":[["nsclc-overview.html#background","治療選択と患者背景",""],["preop-pulmonary.html#algorithm","術前呼吸機能評価",""],["preop-pulmonary.html#cardiac","心血管リスク評価",""]],"trials":[],"next":["surgery","systemic"]}
    ]}
  ]},
  {id:"early",name:"Ⅰ・Ⅱ期の局所治療",sub:"切除範囲・耐術能・放射線",topics:[
    {id:"surgery",name:"外科治療",items:[
      {"id":"extent","name":"切除範囲","ref":"2–3・B","guides":[["lung-surgery.html#procedures","肺切除の範囲と手技",""],["lung-surgery.html#sublobar","小型末梢肺癌の縮小手術",""],["nsclc-overview.html#operable","JCOG0804・JCOG0802・CALGB 140503",""],["lung-ct-lite.html","肺区域の3D解剖とCT",""]],"trials":[],"next":["fitness","resectable","adjuvant"]},
      {"id":"nodes","name":"郭清・断端","ref":"3–4・B","guides":[["lung-surgery.html#assessment","手術適応・郭清・断端",""],["lymph-nodes.html#surgical-implication","リンパ節郭清と外科的含意",""],["lung-surgery.html#postop","術後管理と病理結果",""]],"trials":[],"next":["adjuvant"]}
    ]},
    {id:"tolerance",name:"耐術能の評価",items:[
      {"id":"reserve","name":"呼吸機能","ref":"B","guides":[["preop-pulmonary.html#algorithm","評価の全体像",""],["preop-pulmonary.html#spirometry","スパイロメトリー・DLCO",""],["preop-pulmonary.html#ppo","予測術後肺機能の算出",""],["preop-pulmonary.html#exercise","運動負荷試験",""]],"trials":[],"next":["extent","radiation"]}
    ]},
    {id:"radiation",name:"医学的に手術が難しい場合",items:[
      {"id":"sbrt","name":"根治的放射線治療","ref":"2–3・C","guides":[["nsclc-overview.html#sbrt","Ⅰ～Ⅱ期の根治的放射線治療",""],["nsclc-overview.html#background","患者背景と治療目標",""]],"trials":[],"next":["reserve","staging"]}
    ]}
  ]},
  {id:"periop",name:"切除可能例の周術期",sub:"術前・術後・根治治療後",topics:[
    {id:"resectable",name:"術前・周術期治療",items:[
      {"id":"periio","name":"免疫療法","ref":"3・4A・E","guides":[["perioperative.html#p-neoadj","術前治療と手術",""],["perioperative.html#p-periop","術前・術後の免疫療法",""],["perioperative.html#selection","試験間で異なる対象と評価方法",""]],"trials":[["cm816.html","CheckMate 816","術前のNivo＋白金製剤併用療法",""],["kn671.html","KEYNOTE-671","術前はPembro＋CDDP＋GEMまたはPEM。術後はPembro単剤。",""],["aegean.html","AEGEAN","術前はDurva＋白金製剤併用療法（CBDCAも使用）、術後はDurva単剤。EGFR・ALK既知陽性例は有効性解析から除外。",""]],"next":["operation","adjuvant"]},
      {"id":"peritarget","name":"EGFR・ALKの術前試験","ref":"E","guides":[["perioperative.html#guide","周術期薬物療法の全体像",""],["nsclc-overview.html#biomarker","バイオマーカー検査",""]],"trials":[["neoadaura.html","NeoADAURA","Ex19delまたはL858R。術前のOsiは国内適応外。","術前投与"],["alneo.html","ALNEO","ALK陽性Ⅲ期の単群試験。アレクチニブの術前投与は国内適応外。","術前投与"]],"next":["operation","postegfr","postalk"]}
    ]},
    {id:"operation",name:"手術・病理評価",items:[
      {"id":"outcomes","name":"切除と病理学的奏効","ref":"B・E","guides":[["perioperative.html#surgery","手術実施率とR0切除率",""],["perioperative.html#p-compare","病理学的奏効と無イベント生存期間",""],["kn671.html#surgical-outcomes","KEYNOTE-671｜術式と周術期成績",""],["lung-surgery.html#postop","術後管理と病理結果",""]],"trials":[],"next":["adjuvant"]}
    ]},
    {id:"adjuvant",name:"術後補助療法",items:[
      {"id":"postchemo","name":"化学療法","ref":"4・E","guides":[["adjuvant.html#p-cyto","UFT・白金製剤併用療法",""],["adjuvant.html#guide","術後補助療法の全体像",""],["ae-chemotherapy.html","化学療法の副作用と支持療法",""]],"trials":[],"next":["periio"]},
      {"id":"postegfr","name":"EGFR","ref":"4・E","guides":[["adjuvant.html#p-adaura","EGFR変異陽性例の術後治療",""],["adjuvant.html#p-cyto","術後化学療法",""]],"trials":[["adaura.html","ADAURA","Ex19delまたはL858R。完全切除後のOsi。",""]],"next":["peritarget"]},
      {"id":"postalk","name":"ALK","ref":"4・E","guides":[["adjuvant.html#guide","術後補助療法の全体像",""],["nsclc-overview.html#biomarker","バイオマーカー検査",""]],"trials":[["adjuvant.html#p-alina","ALINA","術後アレクチニブ",""]],"next":["peritarget"]},
      {"id":"postio","name":"PD-L1","ref":"4・E","guides":[["adjuvant.html#p-impower","PD-L1発現と術後免疫療法",""],["irae.html","免疫関連有害事象",""]],"trials":[["impower010.html","IMpower010","白金製剤による術後補助療法後のAtezo",""]],"next":["periio"]}
    ]},
    {id:"definitive",name:"根治治療後の試験",items:[
      {"id":"postret","name":"RET融合遺伝子陽性","ref":"E","guides":[["perioperative.html#guide","周術期薬物療法の全体像",""],["adjuvant.html#guide","術後補助療法の全体像",""]],"trials":[["libretto-432.html","LIBRETTO-432","手術または放射線治療後のセルペルカチニブ。国内適応外。","根治治療後"]],"next":[]}
    ]}
  ]},
  {id:"locally",name:"切除不能Ⅲ期",sub:"化学放射線療法・地固め",topics:[
    {id:"crt",name:"化学放射線療法（CRT）",items:[
      {"id":"course","name":"同時・逐次併用","ref":"13–14・F","guides":[["nsclc-overview.html#unresectable","切除不能Ⅲ期の治療体系",""],["chemoradiation.html#regimen","同時併用と逐次併用",""],["chemoradiation.html#pacific-regimen","PACIFICでの併用レジメン",""]],"trials":[],"next":["consolidation","laura"]},
      {"id":"during","name":"CRT中の併用試験","ref":"F","guides":[["chemoradiation.html#regimen","CRTのレジメン選択",""],["chemoradiation.html#overview","化学放射線療法の位置づけ",""]],"trials":[["chemoradiation.html#pacific2","PACIFIC-2","同時CRT開始時からのDurva併用は国内適応外。PFSに有意差なし。","主要評価項目未達"]],"next":["consolidation"]}
    ]},
    {id:"consolidation",name:"CRT後の治療",items:[
      {"id":"pacific","name":"Durva","ref":"13–14","guides":[["chemoradiation.html#pacific-efficacy","PACIFICの有効性",""],["chemoradiation.html#pacific-safety","安全性と肺臓炎",""],["chemoradiation.html#japan","Durva維持療法の国内適応",""]],"trials":[["chemoradiation.html#pacific-design","PACIFIC","同時CRT後のDurva地固め",""],["chemoradiation.html#pacific5","PACIFIC-5","主解析はEGFR・ALK既知陽性例を除き、同時・逐次CRT後を合わせた集団。逐次CRT後のみの効果は不確実。","対象の違い"]],"next":["course"]},
      {"id":"laura","name":"EGFR変異陽性","ref":"13–14","guides":[["chemoradiation.html#laura","EGFR変異陽性例のCRT後治療",""],["laura.html#design","Osi維持療法の国内適応と試験設計",""]],"trials":[["laura.html","LAURA","同時または逐次CRT後のOsi維持療法",""]],"next":["course"]}
    ]}
  ]},
  {id:"advanced",name:"Ⅳ期・再発",sub:"分子標的薬・免疫療法・増悪後",topics:[
    {id:"systemic",name:"治療前の評価",items:[
      {"id":"baseline","name":"検査・患者背景","ref":"18–20・H","guides":[["nsclc-overview.html#advanced","進行・再発例の一次治療",""],["nsclc-overview.html#biomarker","組織型とバイオマーカー検査",""],["nsclc-overview.html#background","患者背景と治療目標",""]],"trials":[],"next":["egfr","drivers","negative","progression"]}
    ]},
    {id:"egfr",name:"EGFR変異陽性",items:[
      {"id":"major","name":"exon 19欠失・L858R","ref":"21","guides":[["egfr-firstline.html#summary","一次治療の3試験を比較",""],["egfr-firstline.html#decision","患者背景別の検討",""],["egfr-firstline.html#safety","有害事象と投与方法",""]],"trials":[["flaura.html","FLAURA","Osi単剤",""],["flaura2.html","FLAURA2","Osi＋白金製剤＋PEM",""],["mariposa.html","MARIPOSA","Ami＋Laz",""]],"next":["resistance"]},
      {"id":"uncommon","name":"まれな変異","ref":"25","guides":[["driver-positive.html#egfr-uncommon","まれなEGFR変異の一次治療",""],["driver-positive.html#p-egfr","変異別の治療と治療歴",""],["nsclc-overview.html#biomarker","バイオマーカー検査",""]],"trials":[],"next":["resistance"]},
      {"id":"ex20","name":"exon 20挿入","ref":"26","guides":[["egfr-firstline.html#exon20-insertion","exon 20挿入変異の一次治療",""],["driver-positive.html#egfr-exon20","治療レジメン",""]],"trials":[["papillon.html","PAPILLON","化学療法未治療の非扁平上皮癌。Ami＋CBDCA＋PEM。",""]],"next":["progression"]}
    ]},
    {id:"resistance",name:"EGFR-TKI後の増悪",items:[
      {"id":"rebiopsy","name":"再生検","ref":"22–24・H","guides":[["egfr-resistance.html#start","前治療と増悪部位から探す",""],["egfr-resistance.html#plasma","血漿検査と組織再生検",""],["egfr-resistance-biopsy.html","耐性機序と再生検",""]],"trials":[],"next":["t790m","postosi","metamp","cns"]},
      {"id":"t790m","name":"T790M","ref":"24","guides":[["egfr-resistance.html#t790m","第1・第2世代EGFR-TKI後のT790M",""],["egfr-resistance.html#plasma","血漿検査と組織再生検",""]],"trials":[["egfr-resistance-aura3.html","AURA3","EGFR-TKI後のT790M陽性例",""]],"next":["rebiopsy"]},
      {"id":"postosi","name":"Osi単剤後","ref":"22–23","guides":[["egfr-resistance.html#mariposa2","MARIPOSA-2とCOMPELの違い",""],["egfr-resistance.html#scope","結果を適用できる範囲",""],["egfr-resistance.html#related","免疫療法・二重特異性抗体・ADC",""]],"trials":[["egfr-resistance-mariposa-2.html","MARIPOSA-2","非扁平上皮癌。国内適応に対応するのはAmi＋CBDCA＋PEMの3剤群。",""],["egfr-resistance-compel.html","COMPEL","一次Osi後に中枢神経系以外で増悪。化学療法にOsiを継続する戦略を検討。仮説検定を行わない記述的解析。","継続戦略"]],"next":["rebiopsy","metamp","cns"]},
      {"id":"metamp","name":"MET増幅・高発現","ref":"22–23・H","guides":[["egfr-resistance.html#met","MET増幅と蛋白過剰発現",""],["egfr-resistance.html#plasma","血漿検査と組織再生検",""]],"trials":[["egfr-resistance-insight-2.html","INSIGHT 2","一次Osi後のMET増幅に対するテポチニブ＋Osi。","国内適応外"],["egfr-resistance-savannah.html","SAVANNAH","主要有効性解析はMET蛋白高発現またはMET増幅例。サボリチニブ＋Osi。","国内未承認"],["egfr-resistance-sachi.html","SACHI","EGFR-TKI後のMET増幅。サボリチニブ＋Osi。","国内未承認"],["saffron.html","SAFFRON","Osi後のMET蛋白高発現またはMET増幅。サボリチニブ＋Osi。","国内未承認"]],"next":["postosi"]},
      {"id":"cns","name":"限局進行・脳転移","ref":"22–24","guides":[["egfr-resistance.html#local","限局進行と脳転移",""],["egfr-resistance-cns.html","脳転移・髄膜転移の解説",""],["nsclc-overview.html#oligoprogression","一部の病変に限られた増悪",""]],"trials":[],"next":["rebiopsy","postosi"]}
    ]},
    {id:"drivers",name:"EGFR以外の遺伝子異常",items:[
      {"id":"alk","name":"ALK","ref":"28–29","guides":[["driver-positive.html#p-alk","ALK融合遺伝子と一次治療",""],["driver-positive.html#alk-sequence","アレクチニブ後の増悪",""],["ae-tki.html","分子標的薬の副作用",""]],"trials":[["alta-1l.html","ALTA-1L","ブリグチニブとクリゾチニブの比較",""]],"next":["progression"]},
      {"id":"ros1","name":"ROS1","ref":"30–31","guides":[["driver-positive.html#p-ros1","ROS1融合遺伝子の治療",""],["ae-tki.html","分子標的薬の副作用",""]],"trials":[["trident-1.html","TRIDENT-1","レポトレクチニブ",""],["trust-i-ii.html","TRUST-I／II","タレトレクチニブ",""]],"next":["progression"]},
      {"id":"kras","name":"KRAS","ref":"27","guides":[["driver-positive.html#p-kras","KRAS G12C変異の治療",""],["driver-positive.html#kras-later","化学療法後の増悪",""]],"trials":[["codebreak-200.html","CodeBreaK 200","既治療のKRAS G12C変異陽性例でソトラシブとDOCを比較。",""]],"next":["progression"]},
      {"id":"braf","name":"BRAF","ref":"32","guides":[["driver-positive.html#p-braf","BRAF V600E変異の治療",""],["driver-positive.html#braf-combination","併用療法のレジメン",""]],"trials":[],"next":["progression"]},
      {"id":"ntrk","name":"NTRK","ref":"33","guides":[["driver-positive.html#p-ntrk","NTRK融合遺伝子の治療",""],["driver-positive.html#ntrk-later","二次治療以降",""]],"trials":[],"next":["progression"]},
      {"id":"met","name":"MET exon 14","ref":"34","guides":[["driver-positive.html#p-met","MET exon 14スキッピング変異",""],["ae-tki.html","分子標的薬の副作用",""]],"trials":[["vision.html","VISION","MET exon 14スキッピング変異・テポチニブ",""],["geometry-mono-1.html","GEOMETRY mono-1","カプマチニブ。国内適応はexon 14スキッピング変異群。",""]],"next":["progression"]},
      {"id":"ret","name":"RET","ref":"35","guides":[["driver-positive.html#p-ret","RET融合遺伝子の治療",""],["driver-positive.html#libretto431","セルペルカチニブの解説",""]],"trials":[],"next":["progression"]},
      {"id":"her2","name":"HER2","ref":"36","guides":[["her2.html","HER2変異陽性NSCLC",""],["driver-positive.html#her2-later","二次治療以降",""],["driver-positive.html#her2-adc","化学療法後のADC",""]],"trials":[["her2-beamion-firstline.html","Beamion LUNG-1","ゾンゲルチニブ・未治療例（条件付承認）",""],["her2-beamion-treated.html","Beamion LUNG-1","ゾンゲルチニブ・既治療例",""],["her2-soho-01.html","SOHO-01","セバベルチニブ",""],["her2-destiny.html","DESTINY-Lung02","白金製剤を含む化学療法歴のある患者でT-DXdを検討。",""]],"next":["progression"]}
    ]},
    {id:"negative",name:"ドライバー陰性・一次治療",items:[
      {"id":"high","name":"TPS 50%以上","ref":"38・K","guides":[["driver-negative.html#high","単剤と化学療法併用の検討",""],["driver-negative.html#p-mono","ICI単剤",""],["driver-negative.html#ps2","高齢者・PS 2以上",""]],"trials":[["keynote-024.html","KEYNOTE-024","TPS 50%以上・Pembro単剤",""],["persee.html","PERSEE","Pembro単剤に比べ、化学療法併用で主要評価項目のPFSは有意に延長。副次評価項目のOSに有意差なし。","承認済み治療の比較"]],"next":["nonsq","sq","progression"]},
      {"id":"middle","name":"TPS 1～49%","ref":"38・K","guides":[["driver-negative.html#middle","ペムブロリズマブ単剤の根拠と限界",""],["driver-negative.html#pdl1-guide","PD-L1発現と一次治療",""]],"trials":[["keynote-042.html","KEYNOTE-042","Pembro単剤。TPS 1～49%の結果は、TPS 1%以上の全体集団のうちの探索的解析。","探索的解析"]],"next":["nonsq","sq","progression"]},
      {"id":"low","name":"TPS 1%未満","ref":"39・K","guides":[["driver-negative.html#negative","ICI 2剤をめぐる論点",""],["driver-negative.html#p-dual","ICI 2剤のレジメン",""],["driver-negative.html#dual-results","CheckMate 227・9LA・POSEIDON",""]],"trials":[["optitrop-lung06.html","OptiTROP-Lung06","非扁平上皮癌・PD-L1陰性。Sac-TMT＋Pembro。","国内未承認"]],"next":["nonsq","sq","progression"]},
      {"id":"noici","name":"ICIを使わない場合","ref":"K","guides":[["driver-negative.html#p-chemo","化学療法の選択肢",""],["driver-negative.html#ps2","高齢者・PS 2以上",""],["ae-chemotherapy.html","化学療法の副作用と支持療法",""]],"trials":[],"next":["progression"]}
    ]},
    {id:"histology",name:"ドライバー陰性・組織型別",items:[
      {"id":"nonsq","name":"非扁平上皮癌","ref":"38–39・K","guides":[["driver-negative.html#p-nonsq","非扁平上皮癌の化学療法＋ICI",""],["driver-negative.html#pdl1-guide","PD-L1発現と一次治療",""]],"trials":[["keynote-189.html","KEYNOTE-189","非扁平上皮癌・Pembro＋白金製剤＋PEM",""],["impower130.html","IMpower130","Atezo＋CBDCA＋nab-PTX",""],["tasuki-52.html","TASUKI-52","Nivo＋CBDCA＋PTX＋BEV",""]],"next":["high","middle","low","progression"]},
      {"id":"sq","name":"扁平上皮癌","ref":"38–39・K","guides":[["driver-negative.html#p-sq","扁平上皮癌の化学療法＋ICI",""],["driver-negative.html#pdl1-guide","PD-L1発現と一次治療",""]],"trials":[["keynote-407.html","KEYNOTE-407","扁平上皮癌・Pembro＋CBDCAにPTXまたはnab-PTXを併用。",""]],"next":["high","middle","low","progression"]}
    ]},
    {id:"progression",name:"増悪後・前治療別",items:[
      {"id":"prior","name":"治療歴と増悪部位","ref":"18・J・K","guides":[["nsclc-overview.html#progression","増悪後の治療戦略",""],["nsclc-overview.html#oligoprogression","一部の病変に限られた増悪",""],["nsclc-overview.html#retest","検体と耐性機序の再評価",""]],"trials":[],"next":["targeted","later"]},
      {"id":"targeted","name":"分子標的薬の治療歴","ref":"J","guides":[["nsclc-overview.html#targeted-next","ドライバー陽性例の治療歴",""],["nsclc-overview.html#retest","耐性機序と再生検",""]],"trials":[],"next":["resistance","drivers"]},
      {"id":"later","name":"ドライバー陰性","ref":"K","guides":[["nsclc-overview.html#prior-therapy","前治療と次の選択肢",""],["nsclc-overview.html#background","患者背景と治療目標",""]],"trials":[["revel.html","REVEL","DOC＋RAM",""],["east-lc.html","EAST-LC","S-1とDOC",""],["j-axel.html","J-AXEL","nab-PTXはDOCに対して主要評価項目のOSで非劣性を示した。優越性は示されなかった。",""]],"next":["prior"]}
    ]}
  ]}
];

// [一般名, PMDAの電子添文識別子, 掲載日, 販売名]
const LABELS = {
  0: ["nab-パクリタキセル","400107_4240409D1023_1_17","2026年06月16日","アブラキサン"],
  1: ["アテゾリズマブ","450045_4291441A1024_1_26","2026年12月18日","テセントリク"],
  2: ["アファチニブ","650168_4291030F1020_1_11","2025年07月30日","ジオトリフ"],
  3: ["アミバンタマブ","800155_4291473A1024_1_07","2026年03月13日","ライブリバント"],
  5: ["アレクチニブ","450045_4291032M3021_1_09","2026年09月30日","アレセンサ"],
  6: ["イピリムマブ","670605_4291430A1026_1_32","2026年09月29日","ヤーボイ"],
  9: ["エヌトレクチニブ","450045_4291061M1025_1_11","2025年08月20日","ロズリートレク"],
  11: ["オシメルチニブ","670227_4291045F1027_1_17","2026年12月16日","タグリッソ"],
  12: ["カプマチニブ","300242_4291067F1023_1_04","2026年06月02日","タブレクタ"],
  13: ["カルボプラチン","450900_4291403A1088_3_05","2026年07月14日","パラプラチン"],
  18: ["シスプラチン","530191_4291401A1097_1_16","2026年04月01日","ランダ"],
  19: ["セバベルチニブ","630004_4291103F1021_1_02","2026年10月29日","ヒアニュオ"],
  21: ["セルペルカチニブ","530471_4291075F1028_1_06","2026年09月29日","レットヴィモ"],
  22: ["ソトラシブ","112292_4291076F1022_1_06","2026年07月01日","ルマケラス"],
  23: ["ゾンゲルチニブ","650168_4291096F1020_1_04","2026年12月16日","ヘルネクシオス"],
  24: ["ダブラフェニブ","300242_4291046M1020_1_16","2025年03月05日","タフィンラー"],
  26: ["タレトレクチニブ","530191_4291095M1024_1_03","2026年12月01日","イブトロジー"],
  27: ["テガフール・ウラシル","400107_4229100D3023_1_08","2025年01月29日","ユーエフティ"],
  28: ["テガフール・ギメラシル・オテラシルカリウム","400107_4229101D1025_1_14","2025年01月29日","ティーエスワン"],
  29: ["テポチニブ","380079_4291065F1024_1_06","2025年01月24日","テプミトコ"],
  30: ["デュルバルマブ","670227_4291443A1023_1_17","2026年09月29日","イミフィンジ"],
  31: ["ドセタキセル","780069_4240405A1037_1_15","2026年10月01日","タキソテール"],
  32: ["トラスツズマブ デルクステカン","430574_4291452D1029_1_13","2026年09月16日","エンハーツ"],
  33: ["トラメチニブ","300242_4291047F1026_1_18","2026年02月19日","メキニスト"],
  35: ["ニボルマブ","180188_4291427A1024_1_76","2026年09月29日","オプジーボ"],
  38: ["パクリタキセル","450900_4240406A1031_3_05","2026年09月16日","タキソール"],
  40: ["ブリグチニブ","400256_4291069F1022_1_05","2025年04月18日","アルンブリグ"],
  41: ["ベバシズマブ","450045_4291413A1022_1_27","2026年06月19日","アバスチン"],
  42: ["ペムブロリズマブ","170050_4291435A2025_1_30","2026年12月18日","キイトルーダ"],
  43: ["ペメトレキセド","530471_4229401D1020_1_17","2025年07月31日","アリムタ"],
  44: ["ラゼルチニブ","800155_4291091F1027_1_03","2026年03月13日","ラズクルーズ"],
  45: ["ラムシルマブ","530471_4291429A1023_1_18","2025年04月30日","サイラムザ"],
  46: ["ラロトレクチニブ","630004_4291071M1029_1_11","2026年08月18日","ヴァイトラックビ"],
  47: ["レポトレクチニブ","670605_4291086M1025_1_04","2025年12月01日","オータイロ"],
  48: ["ロルラチニブ","672212_4291055F1020_2_07","2026年08月25日","ローブレナ"]
};

// [対象, 条件, 肺癌診療ガイドラインの設問, 関連電子添文, 注意見出し]
const CARE = {
  extent: ["臨床Ⅰ期・標準手術が可能",["外科切除。小型末梢病変の術式は、腫瘍径や画像所見、リンパ節評価を含めて各試験の対象を確認。"],[2,3,4,8],[]],
  sbrt: ["医学的に手術が難しいⅠ～Ⅱ期",["根治的放射線治療。Ⅰ期では定位放射線治療（SBRT）などの高精度照射。"],[32,35],[]],
  periio: ["切除可能例の術前・術後",["術前のみ　Nivo＋白金製剤併用療法。EGFR・ALK陰性または不明例が学会の検討対象。","術前・術後　術前の白金製剤併用療法にPembroまたはDurvaを加え、術後は同じ免疫療法を単剤で継続。","学会はいずれも臨床Ⅱ～ⅢB期（第9版、N3を除く）で弱く推奨。術前のみの場合は浸潤または同側他肺葉結節によるT4N2M0も除く。"],[23],[35,42,30]],
  peritarget: ["術前の分子標的薬",["Osiとアレクチニブの術前投与は、いずれも国内電子添文で有効性・安全性が未確立。術後補助療法とは投与時期が異なる。"],[23,27,28],[11,5],"適応の区別"],
  postchemo: ["完全切除後の化学療法",["日本肺癌学会　完全切除後の病理病期Ⅱ～ⅢB期（第9版、N3を除く）ではCDDP併用療法を強く推奨。","UFTは病変全体径が2 cmを超えるN0のⅠA3～ⅢA期（第9版）が学会の対象。浸潤・別結節によるT3・T4を除く。腺癌では強く、非腺癌では弱く推奨。","UFTの電子添文は肺癌を対象とし、上記の術後病期は規定していない。"],[24,25,26],[27,18]],
  postegfr: ["EGFR変異陽性・完全切除後",["術後補助療法としてOsi。白金製剤による術後補助療法の適応がある場合はその終了後に使用。","学会は病理病期Ⅱ～ⅢB期（第9版、N3を除く）で従来の術後補助薬物療法後の追加を弱く推奨。電子添文では第7版の病理病期ⅠB期での有効性・安全性は未確立。"],[27],[11]],
  postalk: ["ALK融合遺伝子陽性・完全切除後",["アレクチニブによる術後補助療法。学会は病理病期Ⅱ～ⅢB期（第9版、N3を除く）で従来の術後補助薬物療法に代わる選択肢として弱く推奨。"],[28],[5]],
  postio: ["PD-L1陽性・完全切除後",["国内適応　Atezoによる術後補助療法。承認された検査で腫瘍細胞のPD-L1発現を確認。","日本肺癌学会　病理病期ⅡA～ⅢB期（第9版、ⅡAはN1のみ、ⅢBはN3を除く）のCDDP併用化学療法後が対象。腫瘍細胞の発現率50%以上で追加を弱く推奨し、1～49%では推奨の根拠が明確でないとしている。"],[29],[1,18]],
  postret: ["RET融合遺伝子陽性・根治治療後",["セルペルカチニブの国内適応はRET融合遺伝子陽性の進行・再発固形腫瘍。術後補助療法の有効性・安全性は未確立。"],[58],[21],"進行・再発時との違い"],
  course: ["切除不能局所進行・PS 0～1",["根治的化学放射線療法（CRT）。PS 0～1で学会が強く推奨するのは同時併用。逐次併用との違いは下の解説を参照。"],[36,37,38,39],[]],
  during: ["CRTと免疫療法の開始時期",["切除不能な局所進行例でのDurva維持療法は根治的CRT後に病勢進行がない場合。CRT開始時からの投与はこの適応に含まれない。"],[40],[30],"投与時期の区別"],
  pacific: ["切除不能な局所進行例・根治的CRT後",["病勢進行がない場合のDurva維持療法。学会が地固めを推奨する対象は同時CRT後。逐次CRT後を含む試験は下段に区別した。"],[40],[30]],
  laura: ["EGFR変異陽性・切除不能な局所進行例",["根治的CRT後に病勢進行がない場合のOsi維持療法。","学会は切除不能Ⅲ期の同時CRT後で弱く推奨。LAURAは逐次CRT後も含み、対象変異はEx19delまたはL858R。"],[41],[11]],
  major: ["一次治療・exon 19欠失またはL858R・PS 0～1",["切除不能な進行・再発例。学会はAmi＋Laz、Osi＋白金製剤＋PEMを強く、Osi単剤を弱く推奨。FLAURA2の対象は腺癌または腺癌優勢の混合組織型。","Ami＋Lazでは静脈血栓塞栓症の予防が必要。開始後4カ月間のアピキサバン投与と腎機能・出血リスクに関する注意は、Lazの電子添文7.1、9.2.1を参照。"],[46],[11,13,18,43,3,44]],
  uncommon: ["exon 18～21のまれなEGFR変異",["T790Mとexon 20挿入を除く一次治療で、学会はアファチニブ単剤を強く、Osi単剤を弱く推奨。変異ごとに対象を確認。"],[48],[2,11]],
  ex20: ["EGFR exon 20挿入変異・一次治療",["Ami＋CBDCA＋PEM。PAPILLONは化学療法未治療の非扁平上皮癌を対象とした。Ami＋Lazの対象にexon 20挿入変異は含まれない。"],[49],[3,13,43,44]],
  t790m: ["第1・第2世代EGFR-TKI後の増悪",["T790M陽性でOsi未使用の例にOsi単剤。一次治療でOsiを使用した場合は別に検討。"],[50],[11]],
  postosi: ["Osi単剤後の増悪・exon 19欠失またはL858R",["Ami＋CBDCA＋PEMの3剤併用。","MARIPOSA-2は進行・再発の非扁平上皮癌で、一次または二次治療としてOsi単剤を受け、増悪した例が対象。二次治療でOsiを受けた例の一次治療は、第1世代または第2世代のEGFR-TKI単剤に限られた。一次治療で白金製剤を併用した例とは前治療が異なる。"],[51],[3,13,43,44]],
  metamp: ["EGFR-TKI後のMET増幅・蛋白過剰発現",["テポチニブの国内適応はMET exon 14スキッピング変異陽性例。EGFR-TKI耐性後のMET増幅に対するOsiとの併用は国内適応外（2027年1月確認）。"],[51,57],[29,11],"MET exon 14との違い"],
  alk: ["ALK融合遺伝子陽性",["PS 0～1の一次治療で、学会はアレクチニブとロルラチニブの各単剤を強く、ブリグチニブ単剤を弱く推奨。PS 2～4やアレクチニブ後の増悪は別に検討。"],[52,53,54],[5,48,40]],
  ros1: ["ROS1融合遺伝子陽性",["切除不能な進行・再発例にレポトレクチニブ、タレトレクチニブ、エヌトレクチニブなどの各単剤。ROS1-TKIの治療歴別に試験を確認。"],[55],[47,26,9]],
  kras: ["KRAS G12C変異陽性",["がん化学療法後に増悪した切除不能な進行・再発例にソトラシブ。未治療例の一次治療とは区別する。"],[60],[22]],
  braf: ["BRAF V600E変異陽性",["切除不能な進行・再発例にダブラフェニブ＋トラメチニブ。学会が検討した対象はV600E変異。"],[56],[24,33]],
  ntrk: ["NTRK融合遺伝子陽性",["進行・再発の固形癌に対するエヌトレクチニブ、ラロトレクチニブ、レポトレクチニブの各単剤。","学会は一次治療についてドライバー遺伝子変異・転座陰性例の項も参照するよう付記。下の解説は二次治療以降を扱う。"],[59,63,64,65,66],[9,46,47]],
  met: ["MET exon 14スキッピング変異陽性",["切除不能な進行・再発例にテポチニブまたはカプマチニブなどの単剤。MET増幅だけではこの適応に該当しない。"],[57],[29,12]],
  ret: ["RET融合遺伝子陽性",["進行・再発例にセルペルカチニブ。根治治療後の補助療法とは区別する。"],[58],[21]],
  her2: ["HER2（ERBB2）遺伝子変異陽性",["一次治療　ゾンゲルチニブまたはセバベルチニブ。ゾンゲルチニブはがん化学療法未治療例への使用が条件付承認。","二次治療以降　一次治療でHER2-TKIを使用していない場合に上記TKIを検討。がん化学療法後に増悪した場合はT-DXdも選択肢。","切除不能な進行・再発例が対象。蛋白過剰発現のみの例と区別する。"],[61,62],[23,19,32]],
  high: ["一次治療・PS 0～1・TPS 50%以上",["Pembro単剤、または白金製剤併用療法＋抗PD-1／PD-L1抗体。具体的な組み合わせは組織型別に掲載。"],[63],[42,1,13,18]],
  middle: ["一次治療・PS 0～1・TPS 1～49%",["白金製剤併用療法＋抗PD-1／PD-L1抗体。具体的な組み合わせは組織型別に掲載。","Pembro単剤の国内適応にはPD-L1発現の確認が必要。TPS 1～49%・PS 0～1での単剤療法について、学会は推奨の根拠が明確でないとしている。"],[64],[42,1,13,18]],
  low: ["一次治療・PS 0～1・TPS 1%未満",["白金製剤併用療法＋抗PD-1／PD-L1抗体。具体的な組み合わせは組織型別に掲載。","学会はNivo＋イピリムマブを弱く推奨。Pembro単剤の国内適応にはPD-L1発現の確認が必要。"],[65],[42,1,35,6,13,18]],
  noici: ["免疫療法を併用しない一次治療",["白金製剤と第三世代以降の細胞傷害性抗癌薬の併用。学会の年齢別の記載は75歳未満と75歳以上を扱う。PSや併存症を含めた適応の検討が必要。","PEM維持療法の対象は、非扁平上皮癌で白金製剤＋PEMを4サイクル受け、進行がなく毒性を許容できた例。"],["bq7","bq8","bq11"],[13,18,43]],
  nonsq: ["非扁平上皮癌・一次治療の併用例",["Pembro＋白金製剤＋PEM、Atezo＋CBDCA＋nab-PTX、Nivo＋CBDCA＋PTX＋BEV。","BEVは喀血（2.5 mL以上の鮮血の喀出）の既往がある場合は禁忌。PD-L1発現、PSと各試験の対象を併せて確認。"],[63,64,65],[42,1,35,13,18,43,0,38,41]],
  sq: ["扁平上皮癌・一次治療の併用例",["Pembro＋CBDCAにPTXまたはnab-PTXを併用。PD-L1発現とPS別の選択を併せて確認。"],[63,64,65],[42,13,38,0]],
  later: ["二次治療以降・細胞傷害性抗癌薬",["学会はPS 0～2でDOC、S-1、nab-PTXの各単剤などを推奨。化学療法既治療例ではDOC＋RAMも選択肢。","二次治療でのRAM追加は、適応のあるPS 0～1で弱く推奨。75歳以上またはPS 2では追加しないことを弱く推奨。"],[69,70],[31,28,0,45]]
};

const TRIAL_NOTES = {
  postosi: ['周術期治療歴とOsiの投与時期','MARIPOSA-2では周術期治療の最終投与から12カ月以降に再発し、進行・再発に対してOsi単剤を受けて増悪した例が対象。術後補助療法やCRT後の維持療法としてのOsiから直接移行する場合の根拠とは区別する。','COMPELのOsi継続は、化学療法歴のない患者で併用を開始したFLAURA2とは治療の時点が異なる。'],
  metamp: ['SAFFRONのMET判定基準','腫瘍細胞の90%以上でMET IHC 3+、またはFISHでMET遺伝子コピー数10以上。他の試験では判定法と閾値が異なる。'],
  periio: ['KEYNOTE-671とAEGEANの併用薬','KEYNOTE-671の術前治療は扁平上皮癌にCDDP＋GEM、非扁平上皮癌にCDDP＋PEM。AEGEANではCBDCAも使用した。試験ごとの選択基準と国内の承認条件は異なる。']
};
