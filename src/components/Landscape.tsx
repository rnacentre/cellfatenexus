import { useEffect, useRef } from 'react';
import { usePreferences } from '../app/context';
import type { Domain } from '../registry/schema';

export const domainColors: Record<Domain,string> = {
  state:'#62a9ff', regulation:'#b799ff', population:'#f4c479', spatial:'#64e1bc', phenotype:'#ee8fb5',
};
const clusters = [
  {d:'state', x:.36,y:.31,rx:.23,ry:.078,a:-.28,n:750},
  {d:'regulation', x:.65,y:.29,rx:.17,ry:.056,a:.32,n:460},
  {d:'population', x:.58,y:.62,rx:.17,ry:.065,a:1.01,n:540},
  {d:'spatial', x:.41,y:.62,rx:.21,ry:.069,a:-.84,n:680},
  {d:'phenotype', x:.73,y:.53,rx:.11,ry:.070,a:-.67,n:435},
] as const;
function points() {
  let seed=84031;
  const rnd=()=> ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  const normal=()=>Math.sqrt(-2*Math.log(Math.max(.0001,rnd())))*Math.cos(2*Math.PI*rnd());
  return clusters.flatMap(c=>Array.from({length:c.n},()=>{
    const xx=normal()*c.rx*.48, yy=normal()*c.ry*.62;
    return {x:c.x+xx*Math.cos(c.a)-yy*Math.sin(c.a),y:c.y+xx*Math.sin(c.a)+yy*Math.cos(c.a),
      alpha:.18+rnd()*.78,r:.43+rnd()*1.19,v:rnd()*6.283,d:c.d};
  }));
}
const cloud=points();

export default function Landscape({active,paused}:{active:Domain;paused:boolean}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const {say,theme}=usePreferences();
  useEffect(()=>{
    if (!canvas.current) return;
    const node=canvas.current, ctx=node.getContext('2d');
    if (!ctx) return;
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame=0, start:number|undefined;
    function draw(now:number) {
      if (!ctx) return;
      start??=now;
      const rect=node.getBoundingClientRect(), w=rect.width,h=rect.height;
      if (!w||!h) return;
      const ratio=Math.min(window.devicePixelRatio || 1,2);
      if (node.width!==Math.round(w*ratio)||node.height!==Math.round(h*ratio)) {
        node.width=Math.round(w*ratio); node.height=Math.round(h*ratio);
      }
      ctx.setTransform(ratio,0,0,ratio,0,0); ctx.clearRect(0,0,w,h);
      const ripple=paused||media.matches?0:(now-start)/3200;
      const light=theme==='light';
      for (const c of clusters) {
        const size=Math.min(w,h)*.24;
        const gradient=ctx.createRadialGradient(c.x*w,c.y*h,0,c.x*w,c.y*h,size);
        gradient.addColorStop(0,domainColors[c.d]+(light?'33':'27')); gradient.addColorStop(1,domainColors[c.d]+'00');
        ctx.fillStyle=gradient; ctx.fillRect(c.x*w-size,c.y*h-size,2*size,2*size);
      }
      for (const p of cloud) {
        const x=p.x*w+(ripple?Math.sin(ripple+p.v)*1.5:0);
        const y=p.y*h+(ripple?Math.cos(ripple+p.v)*1.3:0);
        ctx.globalAlpha=p.alpha*(p.d===active?1:.58)*(light?.7:1);
        ctx.fillStyle=domainColors[p.d]; ctx.beginPath();
        ctx.arc(x,y,p.r*(p.d===active?1.15:.87),0,Math.PI*2); ctx.fill();
      }
      ctx.globalAlpha=1;
      if (!paused&&!media.matches) frame=requestAnimationFrame(draw);
    }
    const render=()=>{cancelAnimationFrame(frame);draw(performance.now());};
    const observer=new ResizeObserver(render);
    observer.observe(node); media.addEventListener('change',render); render();
    return ()=>{observer.disconnect();media.removeEventListener('change',render);cancelAnimationFrame(frame);};
  },[active,paused,theme]);
  return <canvas ref={canvas} className="landscape-canvas" role="img" aria-label={say('Conceptual cell fate landscape. Synthetic points represent the five domains.', '概念细胞命运景观。合成点云用于区分五个科学域。')} />;
}
