const drugIndex = (() => {
  const advanced = '切除不能な進行・再発非小細胞肺癌';
  const her2 = 'エクソン20挿入変異などを持つHER2のチロシンキナーゼ活性を阻害し、増殖シグナルを抑える。';
  const pd1 = 'PD-1に結合し、PD-L1・PD-L2との結合を妨げ、腫瘍に対するT細胞の働きを高める。';
  const pdl1 = 'PD-L1に結合し、PD-1との結合を妨げ、腫瘍に対する免疫応答を高める。';
  const peri = ['非小細胞肺癌の周術期','術前は他の抗悪性腫瘍薬と併用し、術後は単剤'];
  const maintenance = '根治的化学放射線療法後に進行がない場合の単剤維持療法';
  const drugs = [
    {
      keywords:'Atezo 術後 周術期',
      category:'免疫療法薬', diseases:'NSCLC SCLC',
      name:'アテゾリズマブ', brand:'テセントリク', en:'Atezolizumab', target:'抗PD-L1抗体', mechanism:pdl1,
      regimens:[
        [advanced,'化学療法未治療の非扁平上皮癌では他の抗悪性腫瘍薬と併用。未治療で単剤を用いる場合は、腫瘍細胞と腫瘍浸潤免疫細胞のPD-L1発現率を踏まえ、PD-L1陽性例を選択する。未治療のPD-L1陰性扁平上皮癌では有効性・安全性未確立。化学療法既治療例では単剤'],
        ['PD-L1陽性非小細胞肺癌の術後','単剤による術後補助療法'],
        ['進展型小細胞肺癌','カルボプラチン＋エトポシドと併用後、単剤']
      ],
      trials:{IMpower010:'adjuvant.html#p-impower',IMpower110:'driver-negative.html#impower110',IMpower150:'driver-negative.html#impower150',IMpower133:'sclc-ed.html#impower133'},
      label:'450045_4291441A1024_1_26', version:'2026年12月 第16版'
    },
    {
      keywords:'Ami Ex20ins エクソン20挿入変異',
      category:'分子標的薬', diseases:'NSCLC',
      name:'アミバンタマブ', brand:'ライブリバント', form:'点滴静注', en:'Amivantamab', target:'EGFR・MET二重特異性抗体', mechanism:'EGFRとMETのシグナルを阻害し、抗体依存性細胞傷害にも関与する。',
      regimens:[
        ['EGFRエクソン20挿入変異陽性の'+advanced,'カルボプラチン＋ペメトレキセドと併用'],
        ['その他のEGFR変異陽性の'+advanced,'ラゼルチニブと併用','カルボプラチン＋ペメトレキセドと併用。こちらの併用療法をEGFR-TKI後の増悪例に用いる場合は、臨床試験の前治療歴を踏まえて患者を選択する。']
      ],
      trials:{MARIPOSA:'mariposa.html','MARIPOSA-2':'egfr-resistance-mariposa-2.html',PAPILLON:'egfr-firstline.html#exon20-insertion'},
      label:'800155_4291473A1024_1_07', version:'2026年3月 第6版'
    },
    {
      keywords:'術後 周術期',
      category:'分子標的薬', diseases:'NSCLC',
      name:'アレクチニブ', brand:'アレセンサ', en:'Alectinib', target:'ALK阻害薬', mechanism:'ALKのチロシンキナーゼ活性を阻害し、ALK融合遺伝子陽性の腫瘍細胞の増殖を抑える。',
      regimens:[['ALK融合遺伝子陽性の非小細胞肺癌','進行・再発時の単剤療法、または単剤による術後補助療法。術後は臨床試験の対象病期などを踏まえて患者を選択する。']],
      trials:{'J-ALEX':'driver-positive.html#p-alk',ALINA:'adjuvant.html#p-alina'},
      label:'450045_4291032M3021_1_09', version:'2026年9月 第4版'
    },
    {
      keywords:'Osi T790M 術後 周術期 維持療法',
      category:'分子標的薬', diseases:'NSCLC',
      name:'オシメルチニブ', brand:'タグリッソ', en:'Osimertinib', target:'EGFR-TKI', mechanism:'活性型変異を持つEGFRや、活性型変異とT790M変異を併せ持つEGFRのチロシンキナーゼ活性を阻害する。',
      regimens:[
        ['EGFR変異陽性の手術不能・再発非小細胞肺癌','単剤。未治療例ではペメトレキセド＋白金製剤との併用もある。'],
        ['他のEGFR-TKIによる治療後に増悪した場合（いずれか）','EGFR T790M変異陽性','EGFR T790M変異陰性で、白金製剤による治療後にも増悪。この場合は他の治療も慎重に検討する。'],
        ['EGFR変異陽性非小細胞肺癌の術後','単剤。白金製剤を含む術後補助療法の適応例ではその終了後。病理病期IB期（第7版）では有効性・安全性未確立'],
        ['EGFR変異陽性の切除不能な局所進行非小細胞肺癌',maintenance]
      ],
      trials:{FLAURA:'flaura.html',FLAURA2:'flaura2.html',AURA3:'egfr-resistance-aura3.html',ADAURA:'adaura.html',LAURA:'chemoradiation.html#laura',COMPEL:'egfr-resistance-compel.html','INSIGHT 2':'egfr-resistance-insight-2.html',SAVANNAH:'egfr-resistance-savannah.html'},
      label:'670227_4291045F1027_1_17', version:'2026年12月 第10版'
    },
    {
      keywords:'ERBB2',
      category:'分子標的薬', diseases:'NSCLC',
      name:'セバベルチニブ', brand:'ヒアニュオ', en:'Sevabertinib', target:'HER2阻害薬', mechanism:her2,
      regimens:[['HER2（ERBB2）変異陽性の'+advanced,'単剤。変異の種類を確認し、他の治療も慎重に検討']],
      trials:{'SOHO-01':'her2-soho-01.html'},
      label:'630004_4291103F1021_1_02', version:'2026年9月 第2版'
    },
    {
      keywords:'ERBB2',
      category:'分子標的薬', diseases:'NSCLC',
      name:'ゾンゲルチニブ', brand:'ヘルネクシオス', en:'Zongertinib', target:'HER2阻害薬', mechanism:her2,
      regimens:[['HER2（ERBB2）変異陽性の'+advanced,'単剤。がん化学療法未治療例は条件付承認。臨床試験で対象となった変異の種類などを確認し、他の治療も慎重に検討する。']],
      trials:{'Beamion LUNG-1（未治療）':'her2-beamion-firstline.html','Beamion LUNG-1（既治療）':'her2-beamion-treated.html'},
      label:'650168_4291096F1020_1_04', version:'2026年12月 第4版'
    },
    {
      keywords:'Durva 術前 術後 周術期 維持療法',
      category:'免疫療法薬', diseases:'NSCLC SCLC',
      name:'デュルバルマブ', brand:'イミフィンジ', en:'Durvalumab', target:'抗PD-L1抗体', mechanism:pdl1,
      regimens:[
        ['切除不能な局所進行非小細胞肺癌',maintenance],
        [advanced,'トレメリムマブおよび白金製剤を含む化学療法と併用'],
        [peri[0],peri[1]+'。臨床試験の対象病期、EGFR遺伝子変異やALK融合遺伝子の有無などを踏まえて患者を選択する。'],
        ['限局型小細胞肺癌',maintenance],
        ['進展型小細胞肺癌','白金製剤＋エトポシドと併用後、単剤']
      ],
      trials:{PACIFIC:'chemoradiation.html#pacific-design','PACIFIC-2':'chemoradiation.html#pacific2','PACIFIC-5':'chemoradiation.html#pacific5',POSEIDON:'driver-negative.html#poseidon',AEGEAN:'perioperative.html#aegean',ADRIATIC:'sclc-ld.html#adriatic',CASPIAN:'sclc-ed.html#caspian'},
      label:'670227_4291443A1023_1_17', version:'2026年9月 第15版'
    },
    {
      keywords:'Nivo 術前 周術期',
      category:'免疫療法薬', diseases:'NSCLC',
      name:'ニボルマブ', brand:'オプジーボ', en:'Nivolumab', target:'抗PD-1抗体', mechanism:pd1,
      regimens:[[advanced,'他の抗悪性腫瘍薬と併用、または化学療法既治療例で単剤'],['非小細胞肺癌の術前','他の抗悪性腫瘍薬と併用する術前補助療法']],
      trials:{'CheckMate 816':'cm816.html','CheckMate 227':'driver-negative.html#cm227','CheckMate 9LA':'driver-negative.html#checkmate-9la','TASUKI-52':'tasuki-52.html'},
      label:'180188_4291427A1024_1_76', version:'2026年9月 第30版'
    },
    {
      category:'分子標的薬', diseases:'NSCLC',
      name:'ネシツムマブ', brand:'ポートラーザ', en:'Necitumumab', target:'抗EGFR抗体', mechanism:'EGFRに結合し、EGFRを介する増殖シグナルを阻害する。',
      regimens:[['切除不能な進行・再発の扁平上皮非小細胞肺癌','ゲムシタビン＋シスプラチンと併用']],
      trials:{'SQUIRE・JFCM':'necitumumab.html#sec2','WJOG14120L・NINJA':'necitumumab.html#sec3'},
      label:'530191_4291448A1026_1_05', version:'2026年11月 第3版'
    },
    {
      keywords:'Pembro 術前 術後 周術期',
      category:'免疫療法薬', diseases:'NSCLC',
      name:'ペムブロリズマブ', brand:'キイトルーダ', en:'Pembrolizumab', target:'抗PD-1抗体', mechanism:pd1,
      regimens:[[advanced,'PD-L1発現例での単剤、または他の抗悪性腫瘍薬との併用'],peri],
      trials:{'KEYNOTE-024':'driver-negative.html#keynote-024','KEYNOTE-189':'keynote-189.html','KEYNOTE-407':'keynote-407.html','KEYNOTE-671':'kn671.html','OptiTROP-Lung05':'adc-optitrop-lung05.html'},
      label:'170050_4291435A2025_1_30', version:'2026年12月 第29版'
    },
    {
      name: "シスプラチン",
      brand: "ランダ",
      en: "Cisplatin",
      keywords: "CDDP",
      target: "白金製剤",
      mechanism: "白金製剤。DNAに結合してDNA合成と細胞分裂を阻害する。",
      regimens: [["非小細胞肺癌・小細胞肺癌","併用例は非小細胞肺癌でペメトレキセド、小細胞肺癌でエトポシド。"]],
      trials: {"KEYNOTE-189":"keynote-189.html","CASPIAN":"sclc-ed.html#caspian"},
      label: "530191_4291401A1097_1_16",
      version: "2026年4月 第4版",
      category: "細胞傷害性抗がん薬",
      diseases: "NSCLC SCLC"
    },
    {
      name: "カルボプラチン",
      brand: "パラプラチン",
      en: "Carboplatin",
      keywords: "CBDCA",
      target: "白金製剤",
      mechanism: "白金製剤。DNA鎖に結合してDNA合成と細胞分裂を阻害する。",
      regimens: [["非小細胞肺癌・小細胞肺癌","併用例は非小細胞肺癌でペムブロリズマブ＋（パクリタキセルまたはnab-パクリタキセル）、小細胞肺癌でエトポシド＋アテゾリズマブ。"]],
      trials: {"KEYNOTE-407":"keynote-407.html","IMpower133":"sclc-ed.html#impower133"},
      label: "450900_4291403A1088_3_05",
      version: "2026年7月 第9版",
      category: "細胞傷害性抗がん薬",
      diseases: "NSCLC SCLC"
    },
    {
      name: "ペメトレキセド",
      brand: "アリムタ",
      en: "Pemetrexed",
      keywords: "PEM 術前 周術期",
      target: "葉酸代謝拮抗薬",
      mechanism: "複数の葉酸代謝酵素を阻害し、DNA合成を抑える。",
      regimens: [["非小細胞肺癌","切除不能な進行・再発非小細胞肺癌では組織型と前治療歴を考慮する。術前補助療法は扁平上皮癌を除く非小細胞肺癌で、対象病期を確認し他剤と併用する。術後補助療法の有効性・安全性は未確立。葉酸とビタミンB12を併用する。"]],
      trials: {"KEYNOTE-189":"keynote-189.html","FLAURA2":"flaura2.html","MARIPOSA-2":"egfr-resistance-mariposa-2.html"},
      label: "530471_4229401D1020_1_17",
      version: "2025年7月 第3版",
      category: "細胞傷害性抗がん薬",
      diseases: "NSCLC"
    },
    {
      name: "パクリタキセル",
      brand: "タキソール",
      en: "Paclitaxel",
      keywords: "PTX 通常型",
      target: "タキサン系",
      mechanism: "微小管を安定化させ、細胞分裂を阻害する。",
      regimens: [["非小細胞肺癌","通常型の注射液。アルブミン懸濁型とは用法・用量が異なる。"]],
      trials: {"KEYNOTE-407":"keynote-407.html"},
      label: "450900_4240406A1031_3_05",
      version: "2026年9月 第8版",
      category: "細胞傷害性抗がん薬",
      diseases: "NSCLC"
    },
    {
      name: "nab-パクリタキセル",
      brand: "アブラキサン",
      en: "Nab-paclitaxel",
      keywords: "nab-PTX アルブミン懸濁型",
      target: "タキサン系",
      mechanism: "微小管を安定化させ、細胞分裂を阻害する。",
      regimens: [["非小細胞肺癌","アルブミン懸濁型。手術の補助化学療法における有効性・安全性は未確立。"]],
      trials: {"KEYNOTE-407":"keynote-407.html"},
      label: "400107_4240409D1023_1_17",
      version: "2026年6月 第3版",
      category: "細胞傷害性抗がん薬",
      diseases: "NSCLC"
    },
    {
      name: "ドセタキセル",
      brand: "タキソテール",
      en: "Docetaxel",
      keywords: "DOC DTX",
      target: "タキサン系",
      mechanism: "微小管の重合を促進し、脱重合を抑える。",
      regimens: [["非小細胞肺癌","化学療法既治療の切除不能な進行・再発例ではラムシルマブとの併用もある。"]],
      trials: {"TROPION-Lung01（対照群）":"adc-tropion-lung01.html"},
      label: "780069_4240405A1037_1_15",
      version: "2026年10月 第7版",
      category: "細胞傷害性抗がん薬",
      diseases: "NSCLC"
    },
    {
      name: "エトポシド",
      brand: "ベプシド",
      en: "Etoposide",
      keywords: "ETP VP-16",
      target: "トポイソメラーゼⅡ阻害薬",
      mechanism: "トポイソメラーゼⅡの阻害などにより殺細胞作用を示す。",
      regimens: [["小細胞肺癌","注射製剤。進展型では白金製剤とPD-L1阻害薬を組み合わせる治療がある。"]],
      trials: {"IMpower133":"sclc-ed.html#impower133","CASPIAN":"sclc-ed.html#caspian"},
      label: "450900_4240403A2050_3_01",
      version: "2024年7月 第2版",
      category: "細胞傷害性抗がん薬",
      diseases: "SCLC"
    },
    {
      name: "ベバシズマブ",
      brand: "アバスチン",
      en: "Bevacizumab",
      keywords: "BEV",
      target: "抗VEGF抗体",
      mechanism: "VEGFに結合して腫瘍の血管新生を抑える。",
      regimens: [["非小細胞肺癌","扁平上皮癌を除く切除不能な進行・再発非小細胞肺癌に対し、白金製剤を含む他の抗悪性腫瘍薬との併用で開始する。喀血（鮮血2.5 mL以上）の既往がある場合は禁忌。"]],
      trials: {"TASUKI-52":"tasuki-52.html"},
      label: "450045_4291413A1022_1_27",
      version: "2026年6月 第7版",
      category: "血管新生阻害薬",
      diseases: "NSCLC"
    },
    {
      name: "ラムシルマブ",
      brand: "サイラムザ",
      en: "Ramucirumab",
      keywords: "RAM EGFR",
      target: "抗VEGFR-2抗体",
      mechanism: "VEGFR-2に結合し、血管新生に関わるシグナルを阻害する。",
      regimens: [["非小細胞肺癌","切除不能な進行・再発非小細胞肺癌。化学療法既治療例ではドセタキセルと併用。EGFR変異陽性例ではエルロチニブまたはゲフィチニブと併用し、ゲフィチニブとの併用の必要性は慎重に判断する。"]],
      trials: {"EGFR変異別レジメン（総覧）":"driver-positive.html#p-egfr"},
      label: "530471_4291429A1023_1_18",
      version: "2025年4月 第5版",
      category: "血管新生阻害薬",
      diseases: "NSCLC"
    },
    {
      name: "ラゼルチニブ",
      brand: "ラズクルーズ",
      en: "Lazertinib",
      keywords: "Laz",
      target: "EGFR-TKI",
      mechanism: "変異型EGFRのチロシンキナーゼ活性を阻害する。",
      regimens: [["非小細胞肺癌","切除不能な進行・再発EGFR変異陽性非小細胞肺癌。アミバンタマブと併用し、エクソン20挿入変異はこの併用の対象に含まれない。術前・術後補助療法の有効性・安全性は未確立。"],["静脈血栓塞栓症の予防","ラゼルチニブとアミバンタマブの併用開始後4カ月間は、静脈血栓塞栓症予防のためアピキサバンを併用する。出血リスクに注意し、CLcr 15 mL/min未満ではアピキサバンを投与できないため他の治療を考慮する。"]],
      trials: {"MARIPOSA":"mariposa.html"},
      label: "800155_4291091F1027_1_03",
      version: "2026年3月 第2版",
      category: "分子標的薬",
      diseases: "NSCLC"
    },
    {
      name: "タルラタマブ",
      brand: "イムデトラ",
      en: "Tarlatamab",
      keywords: "BiTE",
      target: "DLL3・CD3二重特異性抗体",
      mechanism: "DLL3とCD3に結合し、T細胞による腫瘍細胞の傷害を誘導する。",
      regimens: [["小細胞肺癌","がん化学療法後に増悪した小細胞肺癌。単剤で段階的に増量する。一次治療の有効性・安全性は未確立。サイトカイン放出症候群や神経学的事象（ICANSを含む）に注意し、特に治療初期は入院管理等の体制を整える。"]],
      trials: {"DeLLphi-300":"dll3-300.html","DeLLphi-301":"dll3-301.html","DeLLphi-304":"dll3-304.html"},
      label: "112292_4291477D1029_1_04",
      version: "2026年5月 第6版",
      category: "免疫療法薬",
      diseases: "SCLC"
    },
    {
      name: "トラスツズマブ デルクステカン",
      brand: "エンハーツ",
      en: "Trastuzumab-deruxtecan",
      keywords: "T-DXd ERBB2 抗体薬物複合体",
      target: "HER2標的ADC",
      mechanism: "HER2を標的とし、細胞内でトポイソメラーゼⅠ阻害薬を放出する抗体薬物複合体。",
      regimens: [["非小細胞肺癌","がん化学療法後に増悪したHER2（ERBB2）遺伝子変異陽性の切除不能な進行・再発非小細胞肺癌。単剤。他の治療も慎重に検討する。死亡例のある間質性肺疾患に注意する。一次治療、術前・術後補助療法の有効性・安全性は未確立。"]],
      trials: {"DESTINY-Lung01":"adc-destiny-lung01.html","DESTINY-Lung02":"adc-destiny-lung02.html"},
      label: "430574_4291452D1029_1_13",
      version: "2026年9月 第14版",
      category: "ADC",
      diseases: "NSCLC"
    },
    {
      name: "イピリムマブ",
      brand: "ヤーボイ",
      en: "Ipilimumab",
      keywords: "Ipi",
      target: "抗CTLA-4抗体",
      mechanism: "CTLA-4とリガンドの結合を阻害し、T細胞の活性化を促す。",
      regimens: [["非小細胞肺癌","切除不能な進行・再発非小細胞肺癌でニボルマブを含む治療と併用。EGFR変異・ALK融合遺伝子の有無など試験の患者背景を踏まえる。"]],
      trials: {"CheckMate 227":"driver-negative.html#cm227","CheckMate 9LA":"driver-negative.html#checkmate-9la"},
      label: "670605_4291430A1026_1_32",
      version: "2026年9月 第21版",
      category: "免疫療法薬",
      diseases: "NSCLC"
    },
    {
      name: "トレメリムマブ",
      brand: "イジュド",
      en: "Tremelimumab",
      keywords: "Treme",
      target: "抗CTLA-4抗体",
      mechanism: "CTLA-4とリガンドの結合を阻害し、T細胞の活性化を促す。",
      regimens: [["非小細胞肺癌","切除不能な進行・再発非小細胞肺癌では25 mg製剤を使用。デュルバルマブおよび白金製剤を含む化学療法と併用する。EGFR変異・ALK融合遺伝子の有無など試験の患者背景を踏まえる。"]],
      trials: {"POSEIDON":"driver-negative.html#poseidon"},
      label: "670227_4291465A1020_1_06",
      version: "2026年9月 第6版",
      category: "免疫療法薬",
      diseases: "NSCLC"
    },
    {
      name: "ゲムシタビン",
      brand: "ジェムザール",
      en: "Gemcitabine",
      keywords: "GEM",
      target: "代謝拮抗薬",
      mechanism: "細胞内で活性化され、DNA合成を阻害する。",
      regimens: [["非小細胞肺癌","切除不能な進行・再発の扁平上皮癌では、シスプラチンとネシツムマブを組み合わせる治療がある。"]],
      trials: {"SQUIRE・JFCM":"necitumumab.html#sec2"},
      label: "530471_4224403D1030_1_25",
      version: "2025年10月 第4版",
      category: "細胞傷害性抗がん薬",
      diseases: "NSCLC"
    }
  ];
  const categories = ["細胞傷害性抗がん薬","分子標的薬","免疫療法薬","ADC","血管新生阻害薬"];
  const infusion = drugs.find(d => d.en === 'Amivantamab');
  const injection = {
      name: "アミバンタマブ",
      brand: "リブロファズ",
      en: "Amivantamab-SC",
      keywords: "Ami Ex20ins エクソン20挿入変異 Rybrofaz SC ボルヒアルロニダーゼ",
      target: "EGFR・MET二重特異性抗体",
      mechanism: "アミバンタマブとボルヒアルロニダーゼ アルファの配合剤。EGFRとMETを標的とする二重特異性抗体にヒアルロン酸分解酵素を配合した皮下注製剤。",
      regimens: [["非小細胞肺癌","切除不能な進行・再発EGFR変異陽性非小細胞肺癌。エクソン20挿入変異陽性ではカルボプラチン＋ペメトレキセドと併用。その他のEGFR変異では同併用またはラゼルチニブとの併用。EGFR-TKI後の増悪例で前者を使う際は試験の前治療歴を確認する。"],["静脈血栓塞栓症の予防","ラゼルチニブとアミバンタマブの併用開始後4カ月間は、静脈血栓塞栓症予防のためアピキサバンを併用する。出血リスクに注意し、CLcr 15 mL/min未満ではアピキサバンを投与できないため他の治療を考慮する。"]],
      trials: {},
      label: "800155_4291503A1027_1_04",
      version: "2026年11月 第4版",
      form: "配合皮下注",
      category: "分子標的薬",
      diseases: "NSCLC"
    };
  function forms(drug) {
    return drug === infusion || drug === injection ? [infusion, injection] : [drug];
  }
  drugs.sort((a,b) => a.name.localeCompare(b.name,'ja'));
  const normalize = s => s.normalize('NFKC').toLowerCase()
    .replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0)+96))
    .replace(/[\s‐‑–−ー-]/g,'');
  const diseases = {
    NSCLC: ['nsclc','非小細胞肺癌','非小細胞肺ガン'],
    SCLC: ['sclc','小細胞肺癌','小細胞肺ガン']
  };
  function matches(d, terms) {
    const tags = (d.keywords || '').split(' ').map(normalize);
    if (/^抗(PD-|CTLA-4)/.test(d.target)) tags.push('ici','免疫チェックポイント阻害薬');
    const fields = [d.name,d.brand,d.en,d.form || '',d.target,d.category].map(normalize);
    return d.diseases.split(' ').some(code => {
      const aliases = tags.filter(tag => code !== 'SCLC' || !['術前','術後','周術期'].includes(tag));
      const trials = Object.entries(d.trials)
        .filter(([,url]) => !d.diseases.includes(' ') || url.startsWith('sclc-') === (code === 'SCLC'))
        .map(([name]) => normalize(name));
      return terms.every(q => {
        if (diseases[code].includes(q) || aliases.includes(q)) return true;
        if (['pem','ptx','ami'].includes(q)) return false;
        if (q === 'laura') return trials.includes(q);
        return fields.concat(trials).some(f => f.includes(q));
      });
    });
  }
  function search(query, category = '') {
    const terms = query.trim().split(/\s+/).map(normalize).filter(Boolean);
    if (!terms.length && query.trim()) return [];
    const hits = drugs.filter(d => !category || d.category === category)
      .map(d => forms(d).find(form => matches(form, terms))).filter(Boolean);
    const exact = d => [d.name,d.brand,d.en].some(value => normalize(value) === normalize(query));
    return hits.sort((a,b) => Number(exact(b)) - Number(exact(a)));
  }
  return {drugs, search, normalize, forms, categories};
})();
