import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Atom, BookOpen, Box, CircuitBoard, Database, FileArchive, FileCheck2, Globe2, LayoutGrid, Maximize, Menu, Minimize, Moon, ScanLine, Search, Sun, X } from 'lucide-react';
import { Preferences, usePreferences } from './context';
import { DomainMap, info, SummaryMetrics } from '../features/DomainMap';
import { SoftwareDeposits, softwareDepositsPath } from '../features/SoftwareDeposits';
import { all, find, label, registry, related } from '../registry/data';
import type { Entity, Language } from '../registry/schema';

const SceneViews=lazy(()=>import('../features/SceneViews'));
const Visualization=lazy(()=>import('../features/Visualization'));
const nav = [
  {path:'/',icon:LayoutGrid,en:'Overview',zh:'总览',detailEn:'Five-domain research framework',detailZh:'五域科研总体框架'},
  {path:'/atlas',icon:Database,en:'Data Atlas',zh:'数据图谱',type:'dataset',detailEn:'Datasets, provenance and access',detailZh:'数据、来源与访问'},
  {path:'/engines',icon:CircuitBoard,en:'Computational Engines',zh:'计算引擎',type:'method',detailEn:'Methods and scientific evidence',detailZh:'方法原理与科学证据'},
  {path:'/studio',icon:Box,en:'Simulation Studio',zh:'仿真工作室',type:'scene',detailEn:'Local scenes and visual exploration',detailZh:'本地场景与可视化'},
  {path:'/visualization',icon:ScanLine,en:'Visualization',zh:'可视化平台',detailEn:'Interactive datasets and config editor',detailZh:'交互数据与配置编辑器'},
  {path:'/software',icon:Atom,en:'Software Hub',zh:'软件中心',type:'repository',detailEn:'Code, releases and licenses',detailZh:'代码、版本与许可'},
  {path:softwareDepositsPath,icon:FileArchive,en:'Software Deposits',zh:'软件汇交',detailEn:'NGDC BioCode records',detailZh:'国家生物信息中心 BioCode 记录'},
  {path:'/publications',icon:BookOpen,en:'Publications',zh:'论文成果',type:'publication',detailEn:'Research bibliography',detailZh:'科研论文目录'},
  {path:'/deliverables',icon:FileCheck2,en:'Deliverables',zh:'成果汇交',type:'evidence',detailEn:'Submission and acceptance evidence',detailZh:'交付与验收状态'},
] as const;
const pathOf=(item:Entity)=>nav.find(n=>'type' in n&&n.type===item.type)?.path+'/'+item.id;

function Overview() {
  const {say}=usePreferences();
  return <>
    <header className="intro overview-intro">
      <div className="overview-copy">
        <div className="eyebrow"><span className="tiny-dot"/>{say('CELL FATE · SCIENTIFIC EXPLORATION','CELL FATE · 科研探索')}</div>
        <h1>{say('Cell Fate Simulation & Dynamics','细胞命运决定计算模拟与仿真平台')}</h1>
        <p>{say('Explore how multi-modal observations describe cell states, explain regulation, quantify populations, map space and relate to phenotype.','从多模态观测出发，描述细胞状态、解释候选调控、量化群体变化、定位空间并关联表型。')}</p>
      </div>
      <div className="overview-actions">
        <Link className="primary-button" to="/visualization">
          {say('Open visualization platform','打开可视化平台')}
        </Link>
        <Link className="icon-text overview-deposits" to={softwareDepositsPath}>
          <FileArchive size={16} aria-hidden="true"/>{say('View software deposits','查看软件汇交')}
        </Link>
      </div>
    </header>
    <SummaryMetrics/><DomainMap/>
    <div className="quick-links">{nav.slice(1).map(n=><Link key={n.path} to={n.path} className="panel quick-link"><n.icon size={18}/><span><strong>{say(n.en,n.zh)}</strong><small>{say(n.detailEn,n.detailZh)}</small></span><ArrowUpRight size={12}/></Link>)}</div>
  </>;
}
function Card({item}:{item:Entity}) {
  const {lang,say}=usePreferences();
  const tags=item.type==='scene'?[item.mode]:item.type==='publication'?[item.journal]:
    item.type==='dataset'?[item.modality[lang],item.origin==='produced'?say('Produced','自建'):say('Reused','复用')]:
    item.type==='repository'?[item.license??say('License pending','许可待核验')]:
    item.type==='evidence'?[item.receiptStatus==='reported-complete'?say('Reported complete','已确认完成'):say('Unconfirmed','待核验')]:[info[item.scientificDomains[0]].title[lang]];
  return <Link className="panel resource-card" to={pathOf(item)}><div className="chips">{tags.map(tag=><span key={tag}>{tag}</span>)}</div><h2>{label(item,lang)}</h2><p>{item.summary[lang]}</p><ArrowUpRight size={17} className="card-arrow"/></Link>;
}
function matches(item:Entity, query:string) {
  const searchable=[item.titleEn,item.titleZh,item.summary.en,item.summary.zh,item.id,
    item.type==='publication'?item.doi:'',item.type==='dataset'?item.accession??'':''].join(' ').toLowerCase();
  return query.toLowerCase().trim().split(/\s+/).every(q=>searchable.includes(q));
}
const filterLabels={domain:['Scientific domain','科学域'],journal:['Journal','期刊'],species:['Species','物种'],tissue:['Tissue','组织'],modality:['Modality','模态'],origin:['Origin','来源'],access:['Access','访问权限']};
function Collection({section}:{section:(typeof nav)[number]}) {
  const {lang,say}=usePreferences();
  const [q,setQ]=useState(''),[filters,setFilters]=useState<Record<string,string>>({}),[list,setList]=useState(false);
  if (!('type' in section)) return null;
  const entries=all(section.type);
  const datasetFilters=section.type==='dataset'?['species','tissue','modality','origin','access']:[];
  const selectors=['domain',...(section.type==='publication'?['journal']:[]),...datasetFilters];
  const unknown=say('Unconfirmed','待核验');
  function options(item:Entity,key:string):string[] {
    if (key==='domain') return item.scientificDomains;
    if (key==='journal'&&item.type==='publication') return [item.journal];
    if (item.type!=='dataset') return [];
    if (key==='tissue'||key==='modality') return [item[key][lang]];
    if (key==='species') return [item.species??unknown];
    if (key==='origin') return [item.origin==='produced'?say('Produced','自建'):item.origin==='reused'?say('Reused','复用'):unknown];
    return [item.accessPolicy==='unconfirmed'?unknown:item.accessPolicy];
  }
  const shown=entries.filter(item=>matches(item,q)&&selectors.every(key=>!filters[key]||options(item,key).includes(filters[key])));
  return <>
    <header className="intro"><div className="eyebrow"><section.icon size={15}/> CellFate Nexus</div><h1>{say(section.en,section.zh)}</h1><p>{say(section.detailEn,section.detailZh)}</p>
      {(section.type==='repository'||section.type==='evidence')&&<Link className="text-link deposit-catalog-link" to={softwareDepositsPath}>{say('View BioCode software records','查看 BioCode 软件记录')} <ArrowUpRight size={14}/></Link>}
    </header>
    <div className="panel filter-bar">
      <label className="filter-search"><Search size={16}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder={say('Filter resources','筛选资源')} aria-label={say('Filter resources','筛选资源')}/></label>
      {selectors.map(key=>{const [en,zh]=filterLabels[key as keyof typeof filterLabels];return <select key={key} value={filters[key]??''} aria-label={say(en,zh)} onChange={e=>setFilters(prev=>({...prev,[key]:e.target.value}))}><option value="">{say(en,zh)}</option>{[...new Set(entries.flatMap(item=>options(item,key)))].map(value=><option value={value} key={value}>{key==='domain'?info[value as keyof typeof info].title[lang]:value}</option>)}</select>;})}
      {section.type==='dataset'&&<button className="icon-text" onClick={()=>setList(v=>!v)} aria-pressed={list}>{list?say('Card view','卡片视图'):say('List view','列表视图')}</button>}
      {(q||Object.values(filters).some(Boolean))&&<button className="icon-text" onClick={()=>{setQ('');setFilters({});}}>{say('Reset','重置')}</button>}
    </div>
    <div className={list?'resources list':'resources'}>{shown.map(item=><Card key={item.id} item={item}/>)}</div>
    {!shown.length&&<p role="status" className="panel empty">{say('No matching resources.','没有匹配的资源。')}</p>}
  </>;
}
function Detail({section}:{section:(typeof nav)[number]}) {
  const {id}=useParams(), {lang,say}=usePreferences();
  const item=find(id??'');
  const [notice,setNotice]=useState('');
  if (!item||!('type' in section)||item.type!==section.type) return <Missing/>;
  const title=label(item,lang);
  const links=related(item.id);
  const definition=(en:string,zh:string,value:string)=><div key={en}><dt>{say(en,zh)}</dt><dd>{value}</dd></div>;
  const copy=async(value:string)=>{
    try {await navigator.clipboard.writeText(value);setNotice(say('Copied','已复制'));}
    catch {setNotice(say('Clipboard unavailable. Copy from the address bar or DOI field.','剪贴板不可用，可从地址栏或 DOI 字段复制。'));}
  };
  return <>
    <Link className="back text-link" to={section.path}><ArrowLeft size={16}/>{say(section.en,section.zh)}</Link>
    <header className="intro detail-title"><div className="eyebrow"><section.icon size={16}/>{item.scientificDomains.map(d=>info[d].title[lang]).join(' · ')}</div><h1>{title}</h1><p>{item.summary[lang]}</p></header>
    <div className="detail-grid">
      <section className="panel detail-card"><div className="card-header"><h2>{say('Evidence & scope','证据与范围')}</h2><button className="icon-text" onClick={()=>void copy(location.href)}>{say('Copy link','复制链接')}</button></div>
      <dl className="facts">
        {item.type==='method'&&<>
          {definition('Principle','原理',item.principle[lang])}{definition('Inputs','输入',item.inputs[lang])}{definition('Outputs','输出',item.outputs[lang])}{definition('Limitations','限制',item.limitations[lang])}{definition('Evidence level','证据等级',item.evidenceLevel)}{definition('Execution','运行方式',say('Reference documentation','方法资料'))}</>}
        {item.type==='dataset'&&<>
          {definition('Species','物种',item.species??say('Pending verification','待核验'))}{definition('Tissue','组织',item.tissue[lang])}{definition('Modality','模态',item.modality[lang])}{definition('Provenance','来源',item.origin==='produced'?say('Produced','自建'):say('Reused','复用'))}{definition('Accession','编号',item.accession??say('Pending receipt verification','待凭证核验'))}{definition('Access','访问',say('Access terms pending confirmation','访问条件待核验'))}</>}
        {item.type==='publication'&&<>
          {definition('DOI','DOI',item.doi)}{definition('Journal','期刊',item.journal+(item.year?' · '+item.year:''))}{definition('Funding order','资助标注',item.fundingRole==='first-reported'?say('First, per brief','实施说明列为第一标注'):say('Middle, per brief','实施说明列为中间标注'))}</>}
        {item.type==='repository'&&<>
          {definition('License','许可证',item.license??say('Pending','待核验'))}{definition('Release','发布版本',item.version??say('Pending','待核验'))}{definition('Commit','提交',item.commit??say('Pending','待核验'))}{definition('Delivery','交付',say('Public repository verified. Formal deposit pending.','公开仓库已核验，正式交付待凭证。'))}</>}
        {item.type==='scene'&&<>
          {definition('Mode','模式',item.mode)}{definition('Evidence level','证据等级',item.evidenceLevel)}{definition('Required data','所需数据',item.requiredData[lang])}{definition('Provenance','来源',item.provenance[lang])}</>}
        {item.type==='evidence'&&<>
          {definition('Authority','机构',item.authority[lang])}{definition('Submission ID','汇交编号',item.submissionId??say('Pending source receipt','凭证待核验'))}{definition('Receipt','接收状态',item.receiptStatus==='reported-complete'?say('Completion reported by the owner','用户确认完成'):say('Unconfirmed','待核实'))}{definition('Public summary','公开摘要',item.publicSummary[lang])}</>}
      </dl>
      {item.type==='dataset'&&<div className="data-counts">{item.counts.map(m=><div key={m.label.en}><strong>{m.value?.toLocaleString(lang)}</strong><span>{m.label[lang]}</span><small>{m.scope[lang]}</small></div>)}</div>}
      {item.type==='publication'&&<div className="actions"><a className="primary-button" href={item.url} target="_blank" rel="noreferrer">{say('Open DOI','打开 DOI')}</a><button className="icon-text" onClick={()=>void copy(title+'. '+item.summary.en+'. '+item.journal+(item.year?' ('+item.year+')':'')+'. '+item.url)}>{say('Copy citation','复制引用')}</button></div>}
      {item.type==='repository'&&<div className="actions"><a className="primary-button" href={item.url} target="_blank" rel="noreferrer">GitHub</a>{item.docsUrl&&<a className="text-link" href={item.docsUrl} target="_blank" rel="noreferrer">README</a>}</div>}
      {item.type==='evidence'&&<button className="icon-text print-button" onClick={()=>window.print()}>{say('Print public summary','打印公开摘要')}</button>}
      {item.id==='evidence.code-delivery'&&<div className="actions"><Link className="text-link" to={softwareDepositsPath}>{say('View BioCode software records','查看 BioCode 软件记录')} <ArrowUpRight size={14}/></Link></div>}
      <p className="source-note">{item.verifiedAt?say('Verified ','已核验 ')+item.verifiedAt.slice(0,10):say('Source: implementation brief · primary evidence pending','来源：实施说明 · 一手材料待核验')}{item.type==='publication'&&item.status==='verified'&&say(' · DOI metadata',' · DOI 元数据')}</p>
      <span className="source-note" role="status">{notice}</span>
      </section>
      <aside className="panel detail-card"><h2>{say('Related resources','关联资源')}</h2><div className="related">{links.filter(x=>x.type!=='metric').map(x=><Link key={x.id} to={pathOf(x)}><span><small>{x.type}</small>{label(x,lang)}</span><ArrowUpRight size={15}/></Link>)}</div>
      {!links.length&&<p className="source-note">{say('Related records await source verification.','关联记录待来源核验。')}</p>}
      {item.type==='method'&&!links.some(x=>x.type==='repository')&&<p className="source-note">{say('Public code link pending verification.','公开代码入口待核验。')}</p>}
      </aside>
    </div>
    {item.type==='scene'&&<div className="scene-area"><Suspense fallback={<p>{say('Loading scene','加载场景')}</p>}><SceneViews item={item}/></Suspense></div>}
  </>;
}
function Missing() {
  const {say}=usePreferences();
  return <section className="intro"><h1>{say('Resource not found','资源未找到')}</h1><Link className="text-link" to="/">{say('Return to overview','返回总览')}</Link></section>;
}
function SearchDialog({close}:{close:()=>void}) {
  const {lang,say}=usePreferences();
  const [query,setQuery]=useState('');
  const ref=useRef<HTMLDialogElement>(null),input=useRef<HTMLInputElement>(null);
  const found=query.trim()?registry.entities.filter(i=>i.type!=='metric'&&matches(i,query)):[];
  useEffect(()=>{const dialog=ref.current;dialog?.showModal();input.current?.focus();return ()=>dialog?.close();},[]);
  const groups=nav.slice(1).map(n=>({nav:n,items:found.filter(i=>'type' in n&&i.type===n.type)})).filter(g=>g.items.length);
  return <dialog ref={ref} className="search-dialog" onCancel={close}>
    <div className="search-field"><Search size={21}/><input ref={input} value={query} onChange={e=>setQuery(e.target.value)} placeholder={say('Search a method, dataset or DOI','搜索方法、数据集或 DOI')} aria-label={say('Search registry','搜索注册表')}/><button aria-label={say('Close search','关闭搜索')} onClick={close}><X size={20}/></button></div>
    {groups.map(({nav,items})=><section className="search-group" key={nav.path}><h2>{say(nav.en,nav.zh)}</h2>{items.map(i=><Link to={pathOf(i)} key={i.id} onClick={close}>{label(i,lang)} <ArrowUpRight size={14}/></Link>)}</section>)}
    {!groups.length&&<p className="search-message" role="status">{query.trim()?say('No matching records.','没有匹配记录。'):say('Try CAPTAIN, scT&P-4M, or a DOI.','试试 CAPTAIN、scT&P-4M 或 DOI。')}</p>}
  </dialog>;
}
export default function App() {
  const [lang,setLang]=useState<Language>(()=>localStorage.getItem('nexus-language')==='en'?'en':'zh');
  const [theme,setTheme]=useState(()=>localStorage.getItem('nexus-theme')==='light'?'light':'dark');
  const [search,setSearch]=useState(false),[collapsed,setCollapsed]=useState(false),[mobile,setMobile]=useState(false),[present,setPresent]=useState(false);
  const [fullError,setFullError]=useState(false);
  const {pathname}=useLocation();
  const say=(en:string,zh:string)=>lang==='en'?en:zh;
  useEffect(()=>{document.documentElement.lang=lang==='zh'?'zh-CN':'en';localStorage.setItem('nexus-language',lang);},[lang]);
  useEffect(()=>{document.documentElement.dataset.theme=theme;localStorage.setItem('nexus-theme',theme);},[theme]);
  useEffect(()=>{setMobile(false);window.scrollTo(0,0);},[pathname]);
  useEffect(()=>{
    const shortcut=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setSearch(true);}if(e.key==='Escape')setPresent(false);};
    const fullscreen=()=>{if(!document.fullscreenElement)setPresent(false);};
    window.addEventListener('keydown',shortcut);document.addEventListener('fullscreenchange',fullscreen);
    return ()=>{window.removeEventListener('keydown',shortcut);document.removeEventListener('fullscreenchange',fullscreen);};
  },[]);
  const presentation=()=>{
    if (present){setPresent(false);if(document.fullscreenElement)void document.exitFullscreen();return;}
    setPresent(true);
    if(document.documentElement.requestFullscreen)void document.documentElement.requestFullscreen().catch(()=>setFullError(true));
  };
  return <Preferences.Provider value={{lang,theme,say}}><div className={'shell'+(collapsed?' collapsed':'')+(present?' presenting':'')}>
    <a href="#main-content" className="skip-link" onClick={e=>{e.preventDefault();document.getElementById('main-content')?.focus();}}>{say('Skip to content','跳转至正文')}</a>
    <header className="topbar">
      <button className="top-icon menu-toggle" onClick={()=>window.innerWidth<=820?setMobile(v=>!v):setCollapsed(v=>!v)} aria-expanded={mobile||!collapsed} aria-label={say('Toggle navigation','切换导航')}><Menu size={19}/></button>
      <Link className="brand" to="/"><span className="brand-logo"><Atom size={22}/></span><span>CellFate <strong>Nexus</strong><small>{say('RESEARCH PORTAL','细胞命运科研门户')}</small></span></Link>
      <div className="top-actions"><button className="search-button" aria-label={say('Search resources','搜索科研资源')} onClick={()=>setSearch(true)}><Search size={16}/><span>{say('Search resources','搜索科研资源')}</span><kbd>⌘ K</kbd></button>
      <button className="top-icon language" aria-label={say('Switch to Chinese','Switch to English')} onClick={()=>setLang(l=>l==='en'?'zh':'en')}><Globe2 size={17}/>{say('中文','EN')}</button>
      <button className="top-icon" aria-label={say('Toggle theme','切换主题')} onClick={()=>setTheme(t=>t==='dark'?'light':'dark')}>{theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button>
      <button className="top-icon" aria-label={say('Presentation mode','汇报模式')} aria-pressed={present} onClick={presentation}>{present?<Minimize size={18}/>:<Maximize size={18}/>}</button></div>
    </header>
    <aside className={'sidebar'+(mobile?' mobile-open':'')}><nav aria-label={say('Main navigation','主导航')}><div className="eyebrow nav-label">{say('WORKSPACE','科研工作台')}</div>{nav.map(n=><NavLink key={n.path} to={n.path} end={n.path==='/'} aria-label={say(n.en,n.zh)} title={say(n.en,n.zh)}><n.icon size={18}/><span>{say(n.en,n.zh)}</span></NavLink>)}</nav><div className="sidebar-foot"><div className="tiny-dot"/><span>{say('Local research workspace','本地科研工作区')}</span></div></aside>
    <main id="main-content" tabIndex={-1}>{present&&fullError&&<p className="source-note">{say('Presentation layout active. Browser fullscreen unavailable.','汇报布局已启用，浏览器全屏不可用。')}</p>}
      <Routes><Route path="/" element={<Overview/>}/><Route path={softwareDepositsPath} element={<SoftwareDeposits/>}/><Route path="/visualization" element={<Suspense fallback={<p>{say('Loading visualization','加载可视化')}</p>}><Visualization/></Suspense>}/>{nav.filter(n=>'type' in n).map(n=><Route key={n.path} path={n.path}><Route index element={<Collection key={n.path} section={n}/>}/><Route path=":id" element={<Detail key={pathname} section={n}/>}/></Route>)}<Route path="*" element={<Missing/>}/></Routes>
    </main>
    {search&&<SearchDialog close={()=>setSearch(false)}/>}
  </div></Preferences.Provider>;
}
