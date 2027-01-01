(() => {
'use strict';
const $=id=>document.getElementById(id);
const routes=new Map(), trials=[];
const fourDrugArm=['egfr-resistance-mariposa-2.html#laz','MARIPOSA-2','承認されたAmi＋CBDCA＋PEMにLazを加えた4剤群。ライブリバントの電子添文7.6では、この4剤の併用投与は行わないよう明記されている。','国内未承認'];
for(const s of NSCLC){
  for(const t of s.topics){
    for(const item of t.items){
      const path={s,t,item};
      for(const key of [s.id,t.id,item.id]) if(!routes.has(key)) routes.set(key,path);
      for(const trial of item.trials) trials.push({trial,...path});
      if(item.id==='postosi')trials.push({trial:fourDrugArm,...path});
    }
  }
}
const nameOf=id=>{
  const {s,t,item}=routes.get(id);
  return id===s.id?s.name:id===t.id?t.name:item.name;
};
function el(tag,text,cls){
  const e=document.createElement(tag);
  if(text)e.textContent=text;
  if(cls)e.className=cls;
  return e;
}
function anchor(label,href,selected=false){
  const a=el('a',label);a.href=href;
  if(selected)a.setAttribute('aria-current','true');
  return a;
}
function openPage([file,label,desc]){
  const a=anchor('',file);
  a.append(el(desc?'b':'span',label));
  if(desc)a.append(el('small',desc));
  return a;
}
function rail(panel,dropdown,items,id){
  panel.replaceChildren();
  dropdown.replaceChildren();
  for(const entry of items){
    const a=anchor('','#'+entry.id,entry.id===id);
    const text=el('span',entry.name);
    if(entry.sub)text.append(el('small',entry.sub));
    a.append(text);
    panel.append(a);
    dropdown.append(new Option(entry.name,entry.id,false,entry.id===id));
  }
}
function official(title,href){
  const a=anchor(title,href);
  a.target='_blank';a.rel='noopener noreferrer';
  return a;
}
function citations(cqs,ids){
  const box=el('details','','citations');
  box.append(el('summary',(ids.length?'電子添文・':'')+'ガイドライン　2027年1月1日確認'));
  const gl=el('div','','cq');
  gl.append(el('strong','肺癌診療ガイドライン2026年版'));
  for(const n of cqs){
    const group=n<21?1:n<32?4:n<36?5:n<46?6:7;
    const key=typeof n==='number'?'cq'+n:n;
    gl.append(official(key.toUpperCase(),'https://www.haigan.gr.jp/publication/guideline/examination/2026/1/2/2601020'+group+'0100.html#'+key));
  }
  box.append(gl);
  for(const id of ids){
    const [name,code,date,brand]=LABELS[id];
    const a=official(name,'https://www.pmda.go.jp/PmdaSearch/iyakuDetail/ResultDataSetPDF/'+code);
    a.append(el('small',brand+'　'+date));
    box.append(a);
  }
  return box;
}
function trialList(container,list,investigational){
  const part=el('section','',investigational?'research':'established');
  part.append(el('h4',investigational?'新たな治療戦略・検証試験':'治療の根拠となる臨床試験'));
  for(const trial of list){
    const a=openPage(trial);
    if(trial[3])a.querySelector('b').append(el('em',trial[3]));
    part.append(a);
  }
  if(investigational && list.some(x=>/国内/.test(x[3]+x[2]))){
    part.append(el('p','国内適応の確認　2027年1月','asof'));
  }
  container.append(part);
}
function detail({s,t,item}){
  $('title').textContent=t.id==='negative'?'ドライバー陰性・一次治療（PD-L1）':t.name;
  $('choices').replaceChildren(...t.items.map(v=>anchor(v.name,'#'+v.id,v===item)));
  $('choices').hidden=t.items.length===1;
  const body=$('links');
  body.replaceChildren();
  const data=CARE[item.id];
  if(data){
    const [scope,points,cqs,ids,warning]=data;
    const part=el('section','','domestic');
    const compare=['peritarget','postret','during','metamp'].includes(item.id);
    part.append(el('h4',compare?'国内適応と試験の違い':'国内での治療選択肢'),el('strong',scope,'scope'));
    if(warning)part.append(el('div',warning,'caution'));
    for(const point of points) part.append(el('p',point));
    const extra=TRIAL_NOTES[item.id];
    if(extra){
      const note=el('details','','trial-note');
      note.append(el('summary',extra[0]),...extra.slice(1).map(text=>el('p',text)));
      part.append(note);
    }
    const tools=el('div','','reference-tools');
    const fig=figureFor(item.id);
    if(fig){
      const link=anchor('作用機序を図で見る','#figure/'+fig+'/'+item.id);
      link.insertAdjacentHTML('afterbegin','<svg width="20" height="18" viewBox="0 0 20 18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 5l5 5 5-5M10 10v6"/><circle cx="4" cy="4" r="2.5"/><circle cx="16" cy="4" r="2.5"/></svg>');
      tools.append(link);
    }
    tools.append(citations(cqs,ids));
    part.append(tools);
    body.append(part);
  }
  const core=item.trials.filter(r=>!r[3]),study=item.trials.filter(r=>r[3]);
  // 同じ試験を根拠の異なる複数の場面から参照。試験索引では重複させない。
  for(const other of shared[item.id]||[]){
    const r=trials.find(x=>x.trial[1]===other).trial;
    (r[3]?study:core).push(r);
  }
  if(item.id==='postosi'){
    study.unshift(fourDrugArm);
  }
  if(core.length)trialList(body,core,false);
  if(study.length)trialList(body,study,true);
  const guides=el('div','','guides');
  guides.append(el('h4',data?'関連する解説':'評価と解説'),...item.guides.map(openPage));
  body.append(guides);
  $('related').hidden=!item.next.length;
  $('related').replaceChildren(el('strong','関連する分岐'),...item.next.map(id=>anchor(nameOf(id),'#'+id)));
  $('location').replaceChildren(anchor('出典・収載範囲と確認方法','#source'));
}
const shared={
  during:['PACIFIC'],pacific:['PACIFIC-2'],
  high:['KEYNOTE-189','KEYNOTE-407'],middle:['KEYNOTE-189','KEYNOTE-407'],
  low:['KEYNOTE-189','KEYNOTE-407'],nonsq:['OptiTROP-Lung06']
};
function connect(){
  if($('flow').hidden||!$('wires').clientWidth)return;
  const svg=$('wires'),bounds=svg.getBoundingClientRect();
  svg.replaceChildren();
  function path(d,active){
    const p=document.createElementNS('http://www.w3.org/2000/svg','path');
    p.setAttribute('d',d);p.setAttribute('stroke',active?'#176047':'#99afa3');
    p.setAttribute('stroke-width',active?'2':'1');p.setAttribute('fill','none');
    svg.append(p);
  }
  function join(source,targets){
    if(!source||!targets.length)return;
    const a=source.getBoundingClientRect(),x=a.right-bounds.left,y=a.top+a.height/2-bounds.top;
    const end=targets[0].getBoundingClientRect().left-bounds.left,mid=(x+end)/2;
    for(const b of [...targets].sort((a,b)=>Number(a.hasAttribute('aria-current'))-Number(b.hasAttribute('aria-current')))){
      const r=b.getBoundingClientRect(),ey=b.id==='detail'?r.top-bounds.top+31:r.top+r.height/2-bounds.top;
      const active=b.id==='detail'||b.hasAttribute('aria-current');
      const radius=Math.min(6,Math.abs(ey-y)/2),turn=radius*Math.sign(ey-y);
      path('M'+x+' '+y+' H'+(mid-radius)+' Q'+mid+' '+y+' '+mid+' '+(y+turn)+' V'+(ey-turn)+' Q'+mid+' '+ey+' '+(mid+radius)+' '+ey+' H'+end,active);
    }
  }
  join($('stages').querySelector('[aria-current]'),$('topics').children);
  join($('topics').querySelector('[aria-current]'),[$('detail')]);
}
// 矢印は各場面での検討順。関連リンク（next）には逆方向の参照も含む。
const chartRows=[
  ['診断・病期評価','治療前に確認',[
    ['臨床病期','TNM・リンパ節・遠隔転移',['staging']],
    ['組織型・検体','バイオマーカー検査',['testing']],
    ['全身状態','併存症・耐術能',['host']]
  ],[]],
  ['Ⅰ・Ⅱ期','局所治療',[
    ['耐術能の評価','呼吸機能・運動負荷',['tolerance']],
    ['手術が可能','',[]],
    ['外科切除','切除範囲・郭清・断端',['surgery']],
    ['手術が難しい','',[]],
    ['根治的放射線治療','Ⅰ期ではSBRTなど',['radiation']]
  ],[[0,1],[1,2],[2,3],[1,4],[4,5]]],
  ['切除可能例','周術期',[
    ['術前治療の検討','免疫療法と化学療法',['resectable']],
    ['手術・病理評価','切除と病理学的奏効',['operation']],
    ['術後治療の検討','化学療法・EGFR・ALK・PD-L1',['adjuvant','definitive']]
  ],[[0,1],[1,2],[2,3]]],
  ['切除不能Ⅲ期','局所進行',[
    ['根治的化学放射線療法','同時・逐次併用（CRT）',['crt']],
    ['進行なし','',[]],
    ['維持療法の検討','Durva・EGFR変異陽性例のOsi',['consolidation']]
  ],[[0,1],[1,2],[2,3]]],
  ['Ⅳ期・再発','全身薬物療法',[
    ['治療前の評価','遺伝子検査・PD-L1・PS',['systemic']],
    ['EGFR変異陽性','変異別の分子標的療法',['egfr']],
    ['EGFR-TKI後の増悪','再生検・耐性機序・治療歴',['resistance']],
    ['他の遺伝子異常','ALK・ROS1などの薬物療法',['drivers']],
    ['増悪後の治療','前治療・増悪部位別',['progression']],
    ['ドライバー陰性','免疫療法・化学療法',['negative','histology']]
  ],[[0,1],[1,2],[2,3],[1,4],[4,5],[1,6],[6,5]]]
];
const chartDialog=$('chartDialog');
const chartSteps=new Map();
const chartLabels={testing:'組織型・バイオマーカー',host:'患者背景・耐術能',egfr:'EGFR変異陽性',drivers:'EGFR以外の遺伝子異常',resistance:'EGFR-TKI後の増悪',
  negative:'ドライバー陰性・一次治療',adjuvant:'術後補助療法と根治治療後の試験',crt:'根治的化学放射線療法',consolidation:'CRT後の治療'};
function drawConnections(){
  if($('overview').hidden)return;
  document.querySelectorAll('.routeLine').forEach((row,index)=>{
    const svg=row.querySelector('svg'),box=row.getBoundingClientRect();
    if(!box.width)return;
    const points=[...row.querySelectorAll('.routePoint')].map(node=>node.getBoundingClientRect());
    svg.replaceChildren();
    const narrow=getComputedStyle(row).getPropertyValue('--stack').trim()==='1';
    const split=index===1?(points[1].right+Math.min(points[2].left,points[4].left))/2-box.left:null;
    for(const [from,to] of chartRows[index][3]){
      const a=points[from],b=points[to];
      const x=a.right-box.left,y=a.top+a.height/2-box.top;
      const u=b.left-box.left,v=b.top+b.height/2-box.top;
      const path=document.createElementNS(svg.namespaceURI,'path');
      let d;
      if(narrow && (from===0||from===1)){
        // 狭い画面では左の余白に分岐を描く。
        const destY=b.top-box.top;
        if(from===0){
          d='M16 '+(a.bottom-box.top)+' V'+(destY-3)+' m-3 -4 3 4 3 -4';
        }else{
          d='M16 '+(a.bottom-box.top)+' V'+v+' H'+(u-3)+' m-4 -3 4 3 -4 3';
        }
      }else{
        const turn=from===1&&split!==null?split:(x+u)/2;
        d='M'+x+' '+y+' H'+turn+' V'+v+' H'+(u-3)+' m-4 -3 4 3 -4 3';
      }
      path.setAttribute('d',d);
      svg.append(path);
    }
  });
}
function buildOverview(){
  const root=$('overview');
  const key=el('div','','routeKey');
  key.append(el('strong','病期・切除の可否から見る'),el('span','矢印は検討の流れです。各項目を選ぶと、条件と根拠を確認できます。'));
  root.append(key);
  chartRows.forEach(([label,hint,steps],i)=>{
    const row=el('section','','routeLine lane'+i);
    const head=el('h3','','routePoint laneLabel');
    head.append(el('b',label),el('small',hint));
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('aria-hidden','true');
    row.append(svg,head);
    steps.forEach(([name,desc,groups],j)=>{
      const step=el(groups.length?'button':'div','','routePoint step'+(j+1));
      step.append(el('b',name));
      if(desc)step.append(el('small',desc));
      if(groups.length){
        const entries=groups.flatMap(id=>routes.get(id).t.items);
        const info={step,entries,label:chartLabels[groups[0]]||name,context:label};
        for(const entry of entries)chartSteps.set(entry.id,info);
        step.type='button';
        step.setAttribute('aria-haspopup','dialog');
        step.setAttribute('aria-controls','chartDialog');
        step.onclick=()=>openChart(entries.some(item=>item.id===active)?active:entries[0].id);
      }else step.classList.add('condition');
      row.append(step);
    });
    root.append(row);
    chartResize.observe(row);
  });
  root.append(el('p','切除可能例の周術期は、上段の局所治療と重なる場合があります。治療の適応は各項目で確認してください。','routeNote'));
}
const chartResize=new ResizeObserver(drawConnections);
function markChart(id){
  const info=chartSteps.get(id);
  for(const node of $('overview').querySelectorAll('button')){
    if(node===info?.step)node.setAttribute('aria-current','true');
    else node.removeAttribute('aria-current');
  }
}
function overview(id){
  if(!chartSteps.size)buildOverview();
  markChart(id);
  drawConnections();
}
function openChart(id){
  history.replaceState(history.state,'','#all/'+id);
  history.pushState({fromChart:true},'','#all/detail/'+id);
  render();
}
function closeChart(){
  if(history.state?.fromChart)history.back();
  else{
    history.replaceState(null,'','#all/'+active);
    render();
  }
}
function chartDetail(path){
  const {item}=path;
  const {entries,label,context}=chartSteps.get(item.id);
  const wasOpen=chartDialog.open;
  $('chartContext').textContent=context+'　／　全体図';
  $('chartBody').append($('detail'));
  detail(path);
  $('title').textContent=label;
  const choices=$('choices');
  choices.hidden=entries.length===1;
  choices.replaceChildren();
  for(const e of entries){
    const name=e.id==='postret'?'根治治療後の試験（RET）':e.name;
    const a=anchor(name,'#all/detail/'+e.id,e===item);
    if(e.id==='postret'||e.id==='during'||e.id==='peritarget')a.className='studyChoice';
    choices.append(a);
  }
  $('announce').textContent=[context,label,item.name].join('、');
  $('chartFull').href='#'+item.id;
  $('chartFull').textContent='治療場面で開く →';
  if(!wasOpen)chartDialog.showModal();
  $('chartBody').scrollTop=0;
  const target=wasOpen&&!choices.hidden?choices.querySelector('[aria-current]'):$('chartClose');
  target.focus({preventScroll:true});
  if(wasOpen)target.scrollIntoView({block:'nearest'});
}
function releaseChart(restore){
  if(!chartDialog.open)return;
  chartDialog.close();
  $('result').append($('detail'));
  if(restore){
    const trigger=chartSteps.get(active).step;
    trigger.focus({preventScroll:true});
    const b=trigger.getBoundingClientRect();
    if(b.top<0||b.bottom>innerHeight)trigger.scrollIntoView({block:'center'});
  }
}
$('chartClose').onclick=closeChart;
chartDialog.addEventListener('cancel',e=>{e.preventDefault();closeChart()});
chartDialog.addEventListener('click',e=>{
  if(e.target!==chartDialog)return;
  const b=chartDialog.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeChart();
});
trials.sort((a,b)=>a.trial[1].localeCompare(b.trial[1],'en',{numeric:true}));
function lookup(){
  const raw=$('search').value.trim();
  const type=$('filters').querySelector('[aria-pressed="true"]').dataset.type;
  const hits=searchTrials(trials,raw,type);
  const drug=exactDrug.get(normalizeQuery(raw));
  const matches=$('drugRoutes');
  matches.replaceChildren();
  if(drug && !hits.length && type==='all'){
    const links=Object.keys(CARE).filter(id=>CARE[id][3].includes(Number(drug.id)));
    if(links.length)matches.append(el('strong',drug.name+'の電子添文を参照できる場面'),
      ...links.map(id=>anchor(CARE[id][0],'#'+id)));
  }
  matches.hidden=!matches.childElementCount;
  const articles=new Set(hits.map(x=>x.trial[0].replace(/#laz$/,''))).size;
  $('count').textContent=articles+'項目'+(hits.length>articles?'（'+hits.length+'行）':'');
  $('rows').replaceChildren();
  if(!hits.length){
    $('rows').append(el('p',type==='all'?'該当する試験はこの索引にありません。':'この分類に該当する試験はありません。'));
  }
  for(const {trial,t,item,matched} of hits){
    const row=el('div','','indexRow');
    const main=openPage(trial.slice(0,2)),note=el('span');
    note.append(el('em',trial[3]?'検証試験 ｜ '+trial[3]:'治療の根拠',trial[3]?'testing':'basis'),trial[2]);
    if(matched.length)note.append(el('small','一致した薬剤　'+matched.join('、'),'matched'));
    row.append(main,note,anchor(t.name+' ／ '+item.name+' →','#'+item.id));
    $('rows').append(row);
  }
}
let active=null,mode='all';
function render(){
  const parts=(location.hash.slice(1)||'all').split('/');
  mode=['all','trials','figure'].includes(parts[0])?parts[0]:'flow';
  const inChart=mode==='all'&&parts[1]==='detail';
  const unselected=!inChart && mode!=='flow' && parts.at(-1)==='all';
  const {s,t,item}=routes.get(parts.at(-1))||routes.get(unselected?'tnm':'postosi');
  const previous=active;
  if(!inChart && chartDialog.open){
    if(mode==='all' && chartSteps.get(previous)===chartSteps.get(item.id)){
      history.replaceState(history.state,'','#all/'+previous);
      releaseChart(true);
      return render();
    }
    releaseChart(false);
  }
  active=unselected?null:item.id;
  const fig=mode==='figure'&&Object.hasOwn(FIGURES,parts[1])?parts[1]:figureFor(active)||'egfr';
  const targets={all:active?'all/'+active:'all',flow:item.id,
    trials:'trials/'+(active||'all'),figure:'figure/'+fig+'/'+(active||'all')};
  for(const [key,box] of [['flow','flow'],['all','overview'],['trials','lookup'],['figure','figures']]){
    const link=$(key==='trials'?'triallink':key+'link');
    link.href='#'+targets[key];
    if(key===mode)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
    $(box).hidden=key!==mode;
  }
  if(mode==='flow'){
    rail($('stages'),$('stageSelect'),NSCLC,s.id);
    rail($('topics'),$('topicSelect'),s.topics,t.id);
    detail({t,item});connect();
    $('announce').textContent=[s.name,t.name,item.name].join('、');
  }else if(mode==='all'){
    overview(active);
    if(inChart)chartDetail({s,t,item});
  }
  else if(mode==='figure'){
    drawFigure($('figures'),fig,active?item:null,t);
    $('announce').textContent=FIGURES[fig].title;
  }else lookup();
  if(location.hash==='#source')showSource();
}

function showSource(){
  $('source').open=true;
  $('source').querySelector('summary').focus({preventScroll:true});
  $('source').scrollIntoView({block:'start'});
}
function select(id,from){
  const prev=mode;
  if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
  render();
  if(prev!==mode||from==='related'){
    document.querySelector('.views').scrollIntoView({block:'start'});
    if(mode==='all')$('alllink').focus({preventScroll:true});
    if(mode==='flow')$('title').focus({preventScroll:true});
    if(mode==='trials')$('search').focus({preventScroll:true});
    if(mode==='figure')$('figureTitle').focus({preventScroll:true});
  }else if(mode==='figure'){
    $('figureTopics').querySelector('[aria-current]').focus({preventScroll:true});
  }else if(from){
    const node=$(from)?.querySelector('[aria-current]');
    if(node)node.focus({preventScroll:true});
  }
}
document.querySelector('main').addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  if(a.hash==='#source'){
    if(chartDialog.open){
      history.replaceState(null,'','#all/'+active);
      releaseChart(true);
      render();
    }
    showSource();return;
  }
  if(chartDialog.open&&a.parentElement.id==='choices'){
    history.replaceState(history.state,'',a.hash);
    render();return;
  }
  select(a.hash.slice(1),a.parentElement.id);
});
for(const id of ['stageSelect','topicSelect'])$(id).onchange=e=>select(e.target.value);
$('search').oninput=lookup;
$('filters').addEventListener('click',e=>{
  if(!e.target.dataset.type)return;
  for(const b of $('filters').children)b.setAttribute('aria-pressed',String(b===e.target));
  lookup();
});
let printedNotes=[],printedDialog;
window.addEventListener('beforeprint',()=>{
  if(chartDialog.open){
    printedDialog={focus:document.activeElement,top:$('chartBody').scrollTop,y:scrollY};
    chartDialog.close();
    $('overview').hidden=true;
    chartDialog.before($('detail'));
  }
  printedNotes=[...document.querySelectorAll('#links .trial-note:not([open])')];
  printedNotes.forEach(n=>n.open=true);
});
window.addEventListener('afterprint',()=>{
  printedNotes.forEach(n=>n.open=false);
  if(printedDialog){
    $('overview').hidden=false;
    $('chartBody').append($('detail'));
    chartDialog.showModal();
    printedDialog.focus.focus({preventScroll:true});
    $('chartBody').scrollTop=printedDialog.top;
    window.scrollTo(0,printedDialog.y);
    printedDialog=null;
  }
});
window.addEventListener('hashchange',render);
new ResizeObserver(connect).observe($('flow'));
window.addEventListener('resize',connect);
render();
})();
