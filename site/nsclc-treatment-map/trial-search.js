// 試験の主な治療薬と比較対照。治療場面の電子添文一覧、前治療、支持療法とは分ける。
// MARIPOSA-2は治療群、Beamion LUNG-1はコホート別のリンクを識別子とする。
const STUDY_DRUGS = {
  'cm816.html': '35 13 18 38 43 17 39 31',
  'kn671.html': '42 18 43 17',
  'aegean.html': '30 13 18 38 43 17',
  'neoadaura.html': '11 13 18 43',
  'alneo.html': '5',
  'adaura.html': '11',
  'adjuvant.html#p-alina': '5 13 18 43 17 39',
  'impower010.html': '1',
  'libretto-432.html': '21',
  'chemoradiation.html#pacific2': '30 13 18 38',
  'chemoradiation.html#pacific-design': '30',
  'chemoradiation.html#pacific5': '30',
  'laura.html': '11',
  'flaura.html': '11 16 10',
  'flaura2.html': '11 13 18 43',
  'mariposa.html': '3 44 11',
  'papillon.html': '3 13 43',
  'egfr-resistance-aura3.html': '11 13 18 43',
  'egfr-resistance-mariposa-2.html': '3 13 43',
  'egfr-resistance-compel.html': '11 13 18 43',
  'egfr-resistance-insight-2.html': '29 11',
  'egfr-resistance-savannah.html': 'sav 11',
  'egfr-resistance-sachi.html': 'sav 11 13 18 43',
  'saffron.html': 'sav 11 13 18 43',
  'alta-1l.html': '40 15',
  'trident-1.html': '47',
  'trust-i-ii.html': '26',
  'codebreak-200.html': '22 31',
  'vision.html': '29',
  'geometry-mono-1.html': '12',
  'her2-beamion-firstline.html': '23',
  'her2-beamion-treated.html': '23',
  'her2-soho-01.html': '19',
  'her2-destiny.html': '32',
  'keynote-024.html': '42 13 18 43 17 38',
  'persee.html': '42 13 18 43 38',
  'keynote-042.html': '42 13 43 38',
  'optitrop-lung06.html': 'sac 42 13 18 43',
  'keynote-189.html': '42 13 18 43',
  'impower130.html': '1 13 0',
  'tasuki-52.html': '35 13 38 41',
  'keynote-407.html': '42 13 0 38',
  'revel.html': '31 45',
  'east-lc.html': '28 31',
  'j-axel.html': '0 31',
  'egfr-resistance-mariposa-2.html#laz': '3 13 43 44'
};

// 試験名のリンクだけでは分かりにくい対照群の薬剤を明示する。
const COMPARATORS = {
  'cm816.html': [39,31],
  'adjuvant.html#p-alina': [13,18,43,17,39],
  'flaura.html': [16,10],
  'mariposa.html': [11],
  'egfr-resistance-aura3.html': [13,18,43],
  'egfr-resistance-sachi.html': [13,18,43],
  'saffron.html': [13,18,43],
  'alta-1l.html': [15],
  'codebreak-200.html': [31],
  'keynote-024.html': [13,18,43,17,38],
  'keynote-042.html': [13,43,38],
  'optitrop-lung06.html': [13,18,43],
  'east-lc.html': [31],
  'j-axel.html': [31]
};

const DRUG_WORDS = {
  0: ['Nab-paclitaxel', 'nab-PTX', 'ナブパクリタキセル', 'パクリタキセルアルブミン懸濁型'],
  1: ['Atezolizumab', 'Atezo'],
  2: ['Afatinib', 'Afa'],
  3: ['Amivantamab', 'Ami'],
  5: ['Alectinib', 'Alec'],
  6: ['Ipilimumab', 'Ipi'],
  9: ['Entrectinib'],
  10: ['エルロチニブ', 'タルセバ', 'Erlotinib', 'Erl'],
  11: ['Osimertinib', 'Osi'],
  12: ['Capmatinib'],
  13: ['Carboplatin', 'CBDCA'],
  15: ['クリゾチニブ', 'ザーコリ', 'Crizotinib', 'Criz'],
  16: ['ゲフィチニブ', 'Gefitinib', 'Gef', 'イレッサ'],
  17: ['ゲムシタビン', 'ジェムザール', 'Gemcitabine', 'GEM'],
  18: ['Cisplatin', 'CDDP'],
  19: ['Sevabertinib'],
  21: ['Selpercatinib'],
  22: ['Sotorasib'],
  23: ['Zongertinib', 'Zong'],
  24: ['Dabrafenib'],
  26: ['Taletrectinib', 'Tale'],
  27: ['UFT'],
  28: ['S-1', 'TS-1'],
  29: ['Tepotinib'],
  30: ['Durvalumab', 'Durva'],
  31: ['Docetaxel', 'DOC', 'DTX'],
  32: ['Trastuzumab-deruxtecan', 'T-DXd', 'TDXD'],
  33: ['Trametinib'],
  35: ['Nivolumab', 'Nivo'],
  38: ['Paclitaxel', 'PTX'],
  39: ['ビノレルビン', 'ロゼウス', 'Vinorelbine', 'VNR'],
  40: ['Brigatinib'],
  41: ['Bevacizumab', 'BEV'],
  42: ['Pembrolizumab', 'Pembro'],
  43: ['Pemetrexed', 'PEM'],
  44: ['Lazertinib', 'Laz'],
  45: ['Ramucirumab', 'RAM'],
  46: ['Larotrectinib'],
  47: ['Repotrectinib'],
  48: ['Lorlatinib'],
  sav: ['サボリチニブ','Savolitinib'],
  sac: ['Sac-TMT','Sacituzumab tirumotecan','サシツズマブ チルモテカン','サシツズマブ ティルモテカン']
};

function normalizeQuery(text){
  return text.normalize('NFKC').toLowerCase().replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96))
    .replace(/[\s‐‑‒–—−+・/\-]/g,'');
}
const medicines = Object.entries(DRUG_WORDS).map(([id,words])=>{
  const label=LABELS[id];
  const name=label?label[0]:words[0];
  const aliases=label?[name,label[3],...words]:words;
  return {id,name,keys:aliases.map(normalizeQuery)};
});
const exactDrug=new Map(medicines.flatMap(d=>d.keys.map(k=>[k,d])));
function queryParts(raw){
  const key=normalizeQuery(raw);
  if(!key)return [];
  if(exactDrug.has(key))return [key];
  const parts=raw.normalize('NFKC').split(/[+、,\s/]+/).map(normalizeQuery).filter(Boolean);
  // 空白を含む一般名も複数語検索で一語として扱う。
  const result=[];
  for(let i=0;i<parts.length;i++){
    let end=parts.length;
    while(end>i+1&&!exactDrug.has(parts.slice(i,end).join('')))end--;
    result.push(parts.slice(i,end).join(''));
    i=end-1;
  }
  return result;
}
function searchTrials(trials,raw,type){
  const q=normalizeQuery(raw),parts=queryParts(raw);
  const exactTrial=trials.some(r=>normalizeQuery(r.trial[1])===q);
  const hits=[];
  for(const entry of trials){
    const {trial,s,t,item}=entry;
    if(type!=='all'&&(type==='research')!==Boolean(trial[3]))continue;
    const name=normalizeQuery(trial[1]);
    const fields=[trial[1],trial[2],trial[3],s.name,t.name,item.name,t.id==='negative'?'PD-L1':''].map(normalizeQuery);
    const ids=STUDY_DRUGS[trial[0]].split(' ');
    const found=new Set();
    function identify(drug){
      const control=COMPARATORS[trial[0]]?.includes(Number(drug.id));
      found.add(drug.name+(control?'（対照群）':''));
    }
    const matches=word=>{
      const known=exactDrug.get(word);
      if(known){
        if(!ids.includes(known.id))return false;
        identify(known);
        return true;
      }
      if(fields.some(x=>x.includes(word)))return true;
      const drug=medicines.find(d=>ids.includes(d.id)&&d.keys.some(k=>k.includes(word)));
      if(drug)identify(drug);
      return Boolean(drug);
    };
    if(exactTrial?name===q:parts.every(matches))hits.push({...entry,matched:[...found]});
  }
  return hits;
}
