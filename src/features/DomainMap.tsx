import { useEffect, useState } from 'react';
import { ArrowUpRight, Atom, CircleDot, Focus, Layers3, Network, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import Landscape, {domainColors} from '../components/Landscape';
import { usePreferences } from '../app/context';
import { domains } from '../registry/schema';
import type { Domain } from '../registry/schema';
import { all, find, label, t } from '../registry/data';

export const info = {
  state:{title:t('Cell State','细胞状态'),question:t('What is this cell?','细胞是什么？'),body:t('Define cellular identity, gene programs and developmental references from single-cell measurements.','以单细胞观测描述细胞身份、基因程序与发育参照。'),icon:CircleDot},
  regulation:{title:t('Regulation','转录调控'),question:t('What regulates its state?','哪些调控关系与状态有关？'),body:t('Trace candidate regulatory links across expression and chromatin accessibility.','联合表达和染色质可及性追溯候选调控关系。'),icon:Network},
  population:{title:t('Population','群体组成'),question:t('How does composition change?','群体组成如何变化？'),body:t('Quantify the relative contribution of cell types and compare stages.','量化细胞类型相对贡献，比较发育阶段。'),icon:Layers3},
  spatial:{title:t('Spatial','空间定位'),question:t('Where are the cells?','细胞在哪里？'),body:t('Map expression and cellular identities in spatial context.','在组织空间中定位表达和细胞身份。'),icon:Focus},
  phenotype:{title:t('Phenotype','表型归因'),question:t('Which cells relate to phenotype?','哪些细胞与表型相关？'),body:t('Connect sample phenotypes to model predictions and cell-level attribution.','将样本表型与模型预测和细胞层面归因联系起来。'),icon:Sparkles},
};
const defaultDomain:Domain='state';
export function DomainMap({standalone=false}:{standalone?:boolean}) {
  const [params,setParams]=useSearchParams();
  const selected=params.get('domain');
  const active=domains.find(d=>d===selected) ?? defaultDomain;
  const [paused,setPaused]=useState(false);
  const {lang,say}=usePreferences();
  const config=info[active];
  const select=(d:Domain)=>setParams({domain:d},{replace:true});
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if (!['ArrowLeft','ArrowRight'].includes(e.key) || e.altKey ||
        (e.target instanceof HTMLElement&&['INPUT','SELECT','TEXTAREA','BUTTON','A'].includes(e.target.tagName))) return;
      const i=(domains.indexOf(active)+(e.key==='ArrowLeft'?-1:1)+domains.length)%domains.length;
      setParams({domain:domains[i]},{replace:true});
    };
    document.addEventListener('keydown',key);
    return ()=>document.removeEventListener('keydown',key);
  },[active,setParams]);
  const primary=all('method').filter(m=>m.scientificDomains.includes(active));
  const scene=all('scene').find(item=>item.scientificDomains.includes(active));
  return <div className={standalone?'map-layout standalone':'map-layout'} style={{'--domain':domainColors[active]} as React.CSSProperties}>
    <section className="panel landscape">
      <header className="map-header"><div><div className="eyebrow"><Atom size={15}/> {say('RESEARCH FRAMEWORK','科研总体框架')}</div><h2>Cell Fate Landscape</h2></div>
      <div className="map-tools"><button onClick={()=>setPaused(v=>!v)} aria-label={paused?say('Play landscape','播放景观'):say('Pause landscape','暂停景观')}>{paused?<Play size={16}/>:<Pause size={16}/>}</button>
      <button onClick={()=>{select('state');setPaused(false);}} aria-label={say('Reset landscape','重置景观')}><RotateCcw size={16}/></button></div></header>
      <div className="map-stage"><Landscape active={active} paused={paused}/>
        {domains.map(d=>{const Item=info[d]; return <button key={d} className={'domain-node '+d} style={{'--node':domainColors[d]} as React.CSSProperties} aria-pressed={active===d} onClick={()=>select(d)}><span className="domain-symbol"><Item.icon size={17}/></span><span>{Item.title[lang]}</span></button>;})}
        <span className="map-caption"><span className="tiny-dot"/> {say('Illustrative · synthetic coordinates','概念示意 · 合成坐标')}</span>
      </div>
      <footer className="map-legend">{domains.map(d=><button key={d} onClick={()=>select(d)} style={{'--node':domainColors[d]} as React.CSSProperties} aria-pressed={active===d}><i/>{info[d].title[lang]}</button>)}</footer>
    </section>
    <aside className="panel domain-detail">
      <section className="domain-section"><div className="eyebrow"><config.icon size={15}/> {say('SCIENTIFIC DOMAIN','科学域')}</div><h2>{config.title[lang]}</h2><h3>{config.question[lang]}</h3><p>{config.body[lang]}</p>
      <div className="method-links">{primary.map(m=><Link key={m.id} to={'/engines/'+m.id}>{label(m,lang)} <ArrowUpRight size={13}/></Link>)}</div>
      {scene&&<Link className="text-link" to={'/studio/'+scene.id}>{say('Explore scene','探索场景')} <ArrowUpRight size={15}/></Link>}</section>
      {!standalone&&<section className="deliverable-mini"><h3>{say('Research deliverables','成果与汇交')}</h3><Link to="/deliverables/evidence.data-deposit"><span><i/> {say('Data submission','数据资源汇交')}</span><small>{say('Reported complete','已确认完成')}</small></Link><Link to="/deliverables/evidence.code-delivery"><span><i/> {say('Code delivery','软件代码交付')}</span><small>{say('To verify','待核验')}</small></Link></section>}
    </aside>
  </div>;
}
export function SummaryMetrics() {
  const {say}=usePreferences();
  const paired=find('metric.paired-cells'), times=find('metric.timepoints');
  const cards=[
    {value:paired?.type==='metric' ? (say('en','zh')==='zh'?(paired.metric.value!/10000).toFixed(0)+'万+':(paired.metric.value!/1e6).toFixed(2)+'M+'):'—',label:say('Paired cells','配对细胞'),hint:'scT&P-4M'},
    {value:all('method').length,label:say('Core methods','核心方法'),hint:say('Five domains','覆盖五个科学域')},
    {value:times?.type==='metric'?times.metric.value:'—',label:say('Hematopoietic timepoints','造血时间点'),hint:'mdCLA · E8–E19'},
    {value:all('publication').length,label:say('Reported publications','报告论文'),hint:say('Report bibliography','课题报告论文目录')},
  ];
  return <div className="metrics" aria-label={say('Research metrics from the implementation brief','实施说明中的科研指标')}>{cards.map(({value,label,hint},i)=><div className="panel metric" key={label}><span className={'metric-mark mark-'+i}/><div className="metric-value">{value}</div><div><strong>{label}</strong><small>{hint}</small></div></div>)}</div>;
}
