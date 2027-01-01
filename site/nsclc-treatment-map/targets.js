// 作用点だけを表示する。選択した薬剤と治療場面の適応を結び付けない。
const FIGURES={
  egfr:{
    title:'EGFR・MET',heading:'細胞の外と内のどこを狙うか',
    topics:['major','postosi','ex20','metamp','met','peritarget','postegfr','laura','uncommon','t790m','rebiopsy'],
    guide:['mechanisms/egfr-tki.html#topic-1','EGFRのリン酸化とTKIの働き'],
    rows:[
      ['二重特異性抗体','Ami','EGFRとMETの細胞外部分に結合する。両受容体の下流へのシグナルを抑え、抗体依存性細胞傷害（ADCC）などにも関わる。',[3],'postosi'],
      ['EGFR-TKI','Osi、Laz','変異EGFRの細胞内にあるチロシンキナーゼの働きを抑える。各薬剤の対象変異と併用条件は治療場面ごとに異なる。',[11,44],'major'],
      ['MET-TKI','テポチニブ、カプマチニブ','METのリン酸化を抑えて下流へのシグナルを阻害する。MET exon 14スキッピング変異と、EGFR-TKI後に検出されるMET増幅は区別する。',[29,12],'met']
    ]
  },
  immune:{
    title:'PD-1・PD-L1',heading:'抗体が結合する側の違い',
    topics:['periio','postio','pacific','during','nonsq','sq','high','middle','low'],
    guide:['mechanisms/chapter9.html#topic-1','T細胞の抗原認識と免疫チェックポイント'],
    rows:[
      ['抗PD-1抗体','Pembro、Nivo','T細胞のPD-1に結合し、PD-L1やPD-L2との結合を妨げる。図は腫瘍細胞にPD-L1が発現した場合を示す。',[42,35],'high'],
      ['抗PD-L1抗体','Atezo、Durva','PD-L1に結合し、PD-1との結合を妨げる。T細胞への抑制シグナルが弱まり、抗腫瘍免疫が働きやすくなる。',[1,30],'pacific']
    ]
  },
  her2:{
    title:'HER2',heading:'キナーゼの阻害と薬物の送達',
    topics:['her2'],
    guide:['adc.html#mechanism','ADCの構造と作用機序'],
    rows:[
      ['HER2-TKI','ゾンゲルチニブ、セバベルチニブ','変異HER2のチロシンキナーゼ活性を抑え、細胞内で下流へのシグナル伝達を阻害する。',[23,19],'her2'],
      ['抗HER2 ADC','T-DXd','細胞表面のHER2に結合し、細胞内に取り込まれる。リンカーが切断されると、トポイソメラーゼⅠ阻害作用を持つ薬物が遊離し、DNA傷害を引き起こす。',[32],'her2']
    ]
  }
};
function figureFor(id){
  return Object.keys(FIGURES).find(key=>FIGURES[key].topics.includes(id));
}

function targetDiagram(group,index){
  const green='#156951',blue='#365f91',rust='#a54420',ink='#223c32';
  const text=(x,y,label,color=ink,size=15)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="${size}" font-weight="600">${label}</text>`;
  const line=(d,c=ink,w=1.4)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const node=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  // 脂質二重膜の上下は同じ座標系で描く。
  const membrane=(x,y,angle,n)=>`<g transform="translate(${x} ${y}) rotate(${angle})">
    <rect x="0" y="-8" width="${n*10}" height="16" fill="#e3dcca"/>
    ${Array.from({length:n},(_,i)=>`<g transform="translate(${i*10+5} 0)">${line('M-1 -6V6M1 -6V6','#b49e80',1)}
      ${node(0,-7,3.35,'#a59b7f')}${node(0,7,3.35,'#a59b7f')}</g>`).join('')}</g>`;
  const antibody=(x,y,angle,k=1)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${k})">
    ${line('M0 30V0L-30 -30M0 0L30 -30',rust,9)}
    ${line('M-36 -24L-23 -11M36 -24L23 -11','#d48752',5)}
    ${line('M0 29V2','#fff2d5',1.4)}</g>`;
  if(group==='immune'){
    const left=index===0,x=left?159:241;
    return `<rect width="400" height="250" fill="#fffef9"/>
      <path d="M0 0H91V250H0Z" fill="#e1f2e8"/><path d="M400 0H309V250H400Z" fill="#e6eef6"/>
      ${node(-25,130,72,'#bbdfce')}${node(420,130,68,'#c9daed')}
      ${membrane(91,0,90,25)}${membrane(309,0,90,25)}
      ${text(43,34,'T細胞',green)}${text(358,34,'腫瘍細胞',blue)}
      ${text(149,70,'PD-1',green,17)}${text(251,70,'PD-L1',blue,17)}
      ${line('M55 119H159',green,7)}${line('M343 119H240',blue,7)}
      <rect x="113" y="102" width="59" height="34" rx="17" fill="#86c9b0" stroke="${green}" stroke-width="2"/>
      <rect x="228" y="102" width="36" height="34" rx="14" fill="#9ebce0" stroke="${blue}" stroke-width="2"/>
      <rect x="263" y="103" width="31" height="32" rx="13" fill="#9ebce0" stroke="${blue}" stroke-width="2"/>
      ${line('M191 112L207 128M207 112L191 128',rust,3)}
      ${antibody(x+(left?22:-22),161,0,.74)}
      ${text(200,219,left?'抗PD-1抗体':'抗PD-L1抗体',rust,17)}`;
  }
  const her=group==='her2',adc=her&&index===1,dual=!her&&index===0;
  const receptor=(x,name,color,paint,on)=>`<g opacity="${on?1:.48}">
    ${line('M'+x+' 78V186',color,8)}
    <path d="M${x-13} 93q-13 -8 0 -18q-6 -19 13 -19q22 0 14 20q14 8 0 17q-14 10 -27 0Z" fill="${paint}" stroke="${color}" stroke-width="2"/>
    <rect x="${x-22}" y="137" width="44" height="32" rx="12" fill="${paint}" stroke="${color}" stroke-width="2"/>
    ${line('M'+x+' 184v18m-5 -6l5 6 5 -6',color,2)}
  </g>${text(x<200?78:322,83,name,color,16)}`;
  const x=her||index===1?135:265;
  return `<rect width="400" height="250" fill="#fffef9"/>
    <path d="M0 113H400V250H0Z" fill="#edf4ed"/>${membrane(0,113,0,40)}
    ${text(39,24,'細胞外','#576d62',13)}${text(39,149,'細胞内','#576d62',13)}
    ${receptor(135,her?'HER2':'EGFR',green,'#a2d7c5',her||index!==2)}
    ${her?'':receptor(265,'MET',blue,'#b4cce6',index!==1)}
    ${dual?
    line('M200 12V31L149 62M200 31L251 62',rust,10)+line('M149 52L169 40M251 52L231 40','#d48752',5)+
    text(276,27,'Ami',rust,17)+line('M121 185H149M251 185H279',rust,5)+text(200,231,'EGFR・METのシグナルを抑制',ink,15)
    :adc?
    antibody(159,32,180,.8)+node(151,23,4,'#754d99')+node(166,21,4,'#754d99')+
    text(233,36,'T-DXd',rust,17)+line('M184 61Q253 68 255 130m-7 -8l7 8 7 -8',rust,2.3)+
    node(255,163,30,'#dfd5ec')+antibody(255,163,30,.42)+node(293,181,5,'#754d99')+node(307,191,5,'#754d99')+
    text(274,224,'薬物の遊離','#674385',15)
    :`<rect x="${x-13}" y="147" width="26" height="12" rx="6" transform="rotate(-27 ${x} 153)" fill="${rust}" stroke="#fff" stroke-width="1.6"/>`+
    line('M'+(x-14)+' 185h28',rust,5)+
    (x===135?line('M150 149L169 138H194',rust)+text(221,144,'TKI',rust,16):line('M280 149L300 138H319',rust)+text(344,144,'TKI',rust,16))+
    text(200,231,(her?'HER2':index===1?'EGFR':'MET')+'のキナーゼ活性を阻害')}`;
}

function drawFigure(host,key,item,t){
  const fig=FIGURES[key];
  const topics=document.createElement('nav');
  topics.id='figureTopics';topics.setAttribute('aria-label','作用機序のテーマ');
  for(const [id,m] of Object.entries(FIGURES)){
    const a=document.createElement('a');
    a.href='#figure/'+id+'/'+(item?.id||'all');a.textContent=m.title;
    if(key===id)a.setAttribute('aria-current','true');
    topics.append(a);
  }
  const page=document.createElement('div');
  page.className='plate';
  page.innerHTML=`<div class="drawing"><svg viewBox="0 0 400 250" role="img"></svg><p>作用点の模式図　<span>■</span> 選択した薬剤</p></div>
    <div class="legend"><h2 id="figureTitle" tabindex="-1">${fig.heading}</h2>
    <div role="group" aria-label="薬剤の切り替え"></div>
    <div class="figureText" aria-live="polite"></div>
    <a class="readOn" href="${fig.guide[0]}">${fig.guide[1]} ↗</a></div>`;
  const svg=page.querySelector('svg'),options=page.querySelector('[role=group]'),desc=page.querySelector('.figureText');
  function show(i){
    const [kind,name,body,ids,id]=fig.rows[i];
    svg.innerHTML=targetDiagram(key,i);svg.setAttribute('aria-label',kind+'　'+body);
    [...options.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    desc.innerHTML=`<h3>${name}</h3><p>${body}</p>
      <p class="figRefs">電子添文 第18項　${ids.map(id=>`<a href="https://www.pmda.go.jp/PmdaSearch/iyakuDetail/ResultDataSetPDF/${LABELS[id][1]}" target="_blank" rel="noopener noreferrer">${LABELS[id][3]}</a>`).join('　')}</p>
      <a class="seeCare" href="#${id}">関連する治療場面　${CARE[id][0]} →</a>`;
  }
  fig.rows.forEach(([kind],i)=>{
    const b=document.createElement('button');b.type='button';b.textContent=kind;
    b.onclick=()=>show(i);options.append(b);
  });
  const initial=key==='egfr'?(['met','metamp'].includes(item?.id)?2:['laura','postegfr','uncommon','t790m','peritarget'].includes(item?.id)?1:0):
    key==='immune'&&['postio','pacific','during'].includes(item?.id)?1:0;
  show(initial);
  const tail=document.createElement('div');
  tail.className='plateFoot';
  const back=item?`<a href="#${item.id}">← ${t.name} ／ ${item.name}に戻る</a>`:'<a href="#all">← 全体図に戻る</a>';
  tail.innerHTML=back+'<p>図は薬剤ごとの作用点を比較しています。治療の組み合わせや投与順を示すものではありません。</p>';
  host.replaceChildren(topics,page,tail);
}
