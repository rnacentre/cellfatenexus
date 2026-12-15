import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePreferences } from '../app/context';
import { DomainMap } from './DomainMap';
import { phenotypes } from '../registry/data';
import type { Entity } from '../registry/schema';

function Regulation() {
  const {say,theme}=usePreferences();
  const target=useRef<HTMLDivElement>(null);
  const [selected,setSelected]=useState('TF');
  const [error,setError]=useState(false);
  useEffect(()=>{
    if (!target.current) return;
    let disposed=false, graph:{destroy:()=>void}|undefined;
    import('cytoscape').then(({default:cytoscape})=>{
      if (disposed||!target.current) return;
      const cy=cytoscape({container:target.current,
        elements:[{data:{id:'TF'},position:{x:50,y:95}},{data:{id:'RE'},position:{x:195,y:25}},{data:{id:'TG'},position:{x:340,y:95}},
          {data:{id:'first',source:'TF',target:'RE'}},{data:{id:'second',source:'RE',target:'TG'}}],
        layout:{name:'preset',padding:35,fit:true},style:[
          {selector:'node',style:{'background-color':'#9f85ec',label:'data(id)',color:theme==='light'?'#16243b':'#eef4ff','font-size':14,'text-valign':'bottom','text-margin-y':8}},
          {selector:'edge',style:{'curve-style':'bezier','line-color':'#69cfe5','target-arrow-shape':'triangle','target-arrow-color':'#69cfe5',width:2}},
        ]});
      cy.on('tap','node',e=>setSelected(e.target.id())); graph=cy;
    }).catch(()=>{if (!disposed) setError(true);});
    return ()=>{disposed=true;graph?.destroy();};
  },[theme]);
  return <div className="panel visual-demo"><h2>{say('Illustrative regulatory roles','调控角色概念示意')}</h2><div ref={target} className="cytoscape" aria-hidden="true"/>{error&&<p role="status">{say('Graph rendering failed. The roles remain available below.','图形渲染失败，仍可使用下方的角色选择。')}</p>}<div className="chips">{['TF','RE','TG'].map(n=><button key={n} aria-pressed={selected===n} onClick={()=>setSelected(n)}>{n}</button>)}</div><p>{({TF:say('TF · transcription factor','TF · 转录因子'),RE:say('RE · regulatory element','RE · 调控元件'),TG:say('TG · target gene','TG · 靶基因')})[selected]}</p></div>;
}

const signatures=[[.82,.15,.3,.63,.16],[.16,.75,.55,.17,.84]];
function Mixture() {
  const {say,theme}=usePreferences();
  const [value,setValue]=useState(45);
  const target=useRef<HTMLDivElement>(null);
  const graph=useRef<import('echarts/core').EChartsCoreOption | null>(null);
  const renderValues=signatures[0].map((a,i)=>a*value/100+signatures[1][i]*(1-value/100));
  const [error,setError]=useState(false);
  useEffect(()=>{
    if (!target.current) return;
    let ended=false, cleanup=()=>{};
    Promise.all([import('echarts/core'),import('echarts/charts'),import('echarts/components'),import('echarts/renderers')]).then(([e,chart,component,renderer])=>{
      if (ended||!target.current) return;
      e.use([chart.BarChart,component.GridComponent,component.TooltipComponent,renderer.CanvasRenderer]);
      const c=e.init(target.current);
      c.setOption({animation:false, grid:{top:20,left:52,bottom:36,right:18},tooltip:{trigger:'axis'},xAxis:{type:'category',data:['G1','G2','G3','G4','G5'],axisLabel:{color:theme==='light'?'#41546a':'#9bb3ca'}},yAxis:{min:0,max:1,axisLabel:{color:theme==='light'?'#41546a':'#9bb3ca'},splitLine:{lineStyle:{color:theme==='light'?'#dbe4ed':'#22354a'}}},series:[{type:'bar',data:renderValues,itemStyle:{color:'#e6b55f',borderRadius:[4,4,0,0]},barMaxWidth:42}]});
      const observer=new ResizeObserver(()=>c.resize());
      observer.observe(target.current); graph.current={};
      cleanup=()=>{observer.disconnect();c.dispose();graph.current=null;};
    }).catch(()=>{if(!ended)setError(true);});
    return ()=>{ended=true;cleanup();};
  },[value,theme]); // The fixture is deterministic for a given value.
  return <div className="panel visual-demo"><h2>{say('Synthetic mixture · y ≈ Bp','合成混合物 · y ≈ Bp')}</h2><label htmlFor="mixture">{say('Component A','组分 A')} {value}% · {say('Component B','组分 B')} {100-value}%</label>
    <div className="slider"><input id="mixture" type="range" min={0} max={100} value={value} onChange={e=>setValue(Number(e.target.value))}/><button onClick={()=>setValue(45)}>{say('Reset','重置')}</button></div>
    <div ref={target} className="chart" aria-hidden="true"/>{error&&<p>{say('Chart rendering failed. The values remain available.','图表渲染失败，数值仍可读取。')}</p>}
    <p>{say('Relative expression, arbitrary units · deterministic synthetic fixture','相对表达，任意单位 · 确定性合成样例')}</p><div className="series-values">{renderValues.map((v,i)=><span key={i}>G{i+1} <strong>{v.toFixed(3)}</strong></span>)}</div></div>;
}
export default function SceneViews({item}:{item:Extract<Entity,{type:'scene'}>}) {
  const {lang,say}=usePreferences();
  if (item.id==='scene.cell-state') return <DomainMap standalone/>;
  if (item.id==='scene.regulation') return <Regulation/>;
  if (item.id==='scene.population') return <Mixture/>;
  if (item.id==='scene.phenotype') return <div className="panel visual-demo"><h2>{say('Reported benchmarks','报告基准')}</h2><p>{say('Source: implementation brief §6. Original report and evaluation artifacts pending.','来源为实施说明 §6，原报告与评估产物待核验。')}</p>{phenotypes.map(m=><div className="score-line" key={m.label.en}><span>{m.label[lang]}<small>{m.scope[lang]}</small></span><strong>{m.value?.toFixed(m.value===.60?2:3)}</strong></div>)}</div>;
  if (item.id==='scene.development') return <div className="panel visual-demo"><h2>E8–E19 · {say('Hematopoietic sub-atlas','造血子图谱')}</h2><p>{say('Reported coverage includes 23 timepoints, 24 types and 78 subtypes. Actual sample timestamps and counts are required for playback.','报告覆盖 23 个时间点、24 个类型和 78 个亚型。回放需要实际采样时点与计数。')}</p></div>;
  if (item.id==='scene.spatial'||item.id==='scene.imaging') {
    const sample = item.id==='scene.spatial' ? 'dual' : 'ome';
    return <div className="panel visual-demo"><h2>{say('Try the built-in viewer','试用内置查看器')}</h2><p>{say('The bundled data shows how to use the viewer. The research dataset for this scene still needs verification.','内置数据用于演示查看器。本场景对应的科研数据仍待核验。')}</p><Link className="primary-button" to={'/visualization?sample='+sample}>{say('Open bundled visualization','打开内置可视化')}</Link></div>;
  }
  return null;
}
