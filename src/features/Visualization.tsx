import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Boxes, CodeXml, Database, Expand, FolderOpen } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { usePreferences } from '../app/context';

const samples = [
  {id:'dual', en:'Two datasets · CSV + Zarr', zh:'双数据集 · CSV + Zarr', kind:'CSV / Zarr'},
  {id:'csv', en:'Single-cell expression', zh:'单细胞表达', kind:'CSV / Zarr'},
  {id:'ann', en:'AnnData · UMAP and expression', zh:'AnnData · UMAP 与表达', kind:'AnnData'},
  {id:'mu', en:'MuData · RNA modality', zh:'MuData · RNA 模态', kind:'MuData'},
  {id:'ome', en:'Microscopy · OME-Zarr', zh:'显微影像 · OME-Zarr', kind:'OME-Zarr'},
  {id:'tiff', en:'Microscopy · OME-TIFF', zh:'显微影像 · OME-TIFF', kind:'OME-TIFF'},
] as const;

export default function Visualization() {
  const { lang, say } = usePreferences();
  const [query, setQuery] = useSearchParams();
  const viewer = useRef<HTMLElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [expanded, setExpanded] = useState(false);
  const mode = query.get('mode');
  const sample = samples.find(item => item.id === query.get('sample')) ?? samples[0];
  const active = mode === 'editor' || mode === 'examples' ? mode : query.has('sample') ? 'sample' : 'real';
  const asset = new URL(import.meta.env.BASE_URL + 'visualization/', document.baseURI);
  const source = new URL(active === 'examples' ? 'examples/' : '', asset);
  if (active === 'real') {
    source.hash = '?dataset=codeluppi-2018&expand=true';
  } else if (active !== 'examples') {
    const options = new URLSearchParams({url:new URL('data/' + sample.id + '.json',asset).href});
    if (active === 'editor') options.set('edit','true');
    source.hash = '?' + options;
  }
  const titles = {
    real: say('osmFISH mouse cortex','osmFISH 小鼠皮层'),
    sample: sample[lang],
    editor: say('Configuration editor','配置编辑器'),
    examples: say('Examples gallery','示例图集'),
  };
  const views = [
    {id:'examples', en:'Examples', zh:'示例', icon:FolderOpen},
    {id:'real', en:'Real data', zh:'真实数据', icon:Database},
    {id:'sample', en:'Bundled data', zh:'内置数据', icon:Boxes},
    {id:'editor', en:'Config editor', zh:'配置编辑器', icon:CodeXml},
  ] as const;
  const choose = (id: typeof active) => {
    if (id === active) {
      const current = frame.current?.contentWindow;
      try {
        if (current && current.location.href !== source.href) current.location.replace(source.href);
      } catch {
        if (frame.current) frame.current.src = source.href;
      }
      return;
    }
    if (id === 'real') setQuery({});
    else if (id === 'sample') setQuery({sample:sample.id});
    else setQuery({mode:id, sample:sample.id});
  };
  useEffect(() => {
    const close = (event: KeyboardEvent) => {if (event.key === 'Escape') setExpanded(false);};
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);
  async function toggleFullscreen() {
    if (expanded) {setExpanded(false); return;}
    if (document.fullscreenElement === viewer.current) {await document.exitFullscreen(); return;}
    try {
      if (!viewer.current?.requestFullscreen) {setExpanded(true); return;}
      await viewer.current.requestFullscreen();
    } catch {setExpanded(true);}
  }
  return <>
    <header className="intro visualization-intro">
      <h1>{say('Visualization','可视化平台')}</h1>
      <p>{say('Inspect single-cell expression and spatial images, or load your own Vitessce configuration.', '查看单细胞表达与空间影像，或载入自己的 Vitessce 配置。')}</p>
      <Link className="text-link" to="/studio">{say('Explore simulation scenes','浏览仿真场景')} <ArrowUpRight size={15}/></Link>
    </header>
    <section className={'panel visualization-workspace' + (expanded ? ' visualization-expanded' : '')} ref={viewer} aria-label={say('Visualization workspace','可视化工作区')}>
      <div className="visualization-bar">
        <nav className="visualization-modes" aria-label={say('Viewer mode','查看模式')}>
          {views.map(({id,en,zh,icon:Icon}) => <button key={id} type="button" aria-pressed={active === id} onClick={() => choose(id)}>
            <Icon size={17}/>{say(en,zh)}
          </button>)}
        </nav>
        <div className="visualization-tools">
          {active === 'sample' && <select aria-label={say('Bundled dataset','内置数据集')} value={sample.id} onChange={event => setQuery({sample:event.target.value})}>
            {samples.map(item => <option key={item.id} value={item.id}>{item[lang]}</option>)}
          </select>}
          <button className="icon-text" type="button" onClick={() => void toggleFullscreen()} aria-label={say('Toggle viewer fullscreen','切换查看器全屏')} title={say('Fullscreen','全屏')}><Expand size={17}/></button>
          <a className="icon-text" href={source.href} target="_blank" rel="noreferrer" onClick={event => {
            try {
              const current = frame.current?.contentWindow?.location.href;
              event.currentTarget.href = current?.startsWith(asset.href) ? current : source.href;
            } catch {event.currentTarget.href = source.href;}
          }} aria-label={say('Open viewer in a new tab','在新标签页打开查看器')} title={say('Open in new tab','打开新标签页')}><ArrowUpRight size={17}/></a>
        </div>
      </div>
      <iframe ref={frame} title={titles[active]} className="visualization-frame" src={source.href} allowFullScreen/>
    </section>
    <p className="source-note">{active === 'real'
      ? say('Mouse somatosensory cortex measured with osmFISH, Codeluppi et al. (2018). This dataset requires internet access.', 'Codeluppi 等人（2018 年）使用 osmFISH 测得的小鼠体感皮层数据。加载此数据集需要联网。')
      : active === 'sample' ? say('Bundled demonstration data. These samples are provided to exercise the viewer.', '内置演示数据，用于体验和检验查看器。')
      : active === 'examples' ? say('Gallery datasets may be hosted externally and require internet access.', '图集中的数据可能托管在外部，需要联网访问。')
        : say('Load a JSON view configuration from a file, an editable template, or a URL. Data referenced by the configuration must be accessible from this browser.', '可从文件、可编辑模板或网址加载 JSON 视图配置。浏览器需要能访问配置引用的数据。')}</p>
  </>;
}
