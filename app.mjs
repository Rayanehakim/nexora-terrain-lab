import {aggregate,terrainStats} from './terrain.mjs';
const holder=document.querySelector('#maps'),result=document.querySelector('#result'),loading=document.querySelector('#loading');
const fmt=(n,d=1)=>n.toFixed(d),stops=[[18,37,34],[35,76,66],[74,129,100],[149,192,120],[230,230,159]];
function color(value){
 const t=Math.max(0,Math.min(.99999,value))*(stops.length-1), i=Math.floor(t),p=t-i;
 return stops[i].map((v,j)=>Math.round(v+(stops[i+1][j]-v)*p));
}
function paint(canvas,g,max){
 canvas.width=canvas.height=g.size;
 const ctx=canvas.getContext('2d'), pixels=ctx.createImageData(g.size,g.size),lo=Math.min(...g.elevation);
 g.elevation.forEach((z,i)=>{
  const x=i%g.size,y=Math.floor(i/g.size);let [r,gg,b]=color((z-lo)/max);
  const left=x>0?g.elevation[i-1]:z,up=y>0?g.elevation[i-g.size]:z;
  if(Math.floor((z-lo)/10)!==Math.floor((Math.min(left,up)-lo)/10)){r*=.61;gg*=.66;b*=.69;}
  pixels.data.set([r,gg,b,255],i*4);
 });ctx.putImageData(pixels,0,0);
}
const report=[];
try{
 const response=await fetch('./terrain.json');if(!response.ok)throw Error('Elevation grids did not load.');
 const originals=await response.json();
 const base=originals.map(terrainStats),scale=Math.max(...base.map(x=>x.relief),1);
 function draw(factor){
  holder.replaceChildren();report.length=0;
  const run=originals.map(g=>aggregate(g,factor));
  run.forEach((g,i)=>{
   const s=terrainStats(g);report.push([g,s]);const box=document.createElement('article');box.className='site';
   box.innerHTML='<header><h3></h3><span class="location"></span></header><div class="mapwrap"><canvas role="img"></canvas></div><dl class="stats"><div><dt>P90 slope</dt><dd></dd></div><div><dt>Median slope</dt><dd></dd></div><div><dt>Relief</dt><dd></dd></div></dl>';
   box.querySelector('h3').textContent=g.name;box.querySelector('.location').textContent=g.country;
   const canvas=box.querySelector('canvas');canvas.setAttribute('aria-label',`Elevation near ${g.name}, using ${g.cell} metre grid cells. Lighter pixels are higher above the local minimum.`);
   paint(canvas,g,scale);
   [`${fmt(s.p90)}°`,`${fmt(s.median)}°`,`${fmt(s.relief)} m`].forEach((x,j)=>box.querySelectorAll('dd')[j].textContent=x);holder.append(box);
  });
  const gap=report[0][1].p90-report[1][1].p90,baseGap=base[0].p90-base[1].p90;
  const order=Math.abs(gap)<.05?'The samples have nearly the same P90 slope.':`${gap>0?run[0].name:run[1].name} has the higher P90 slope by ${fmt(Math.abs(gap))}°.`;
  result.textContent=`At ${run[0].cell} m: ${order} ${factor===1?'Switch to a coarser grid to see what changes.':`The gap at 40 m was ${fmt(Math.abs(baseGap))}°.`}`;
 }
 draw(1);loading.hidden=true;document.querySelector('#finding').hidden=false;
 document.querySelector('#resolutions').addEventListener('change',e=>draw(Number(e.target.value)));
 document.querySelector('#export').addEventListener('click',()=>{
  const values=['site,country,latitude,longitude,cell_m,p90_deg,median_deg,relief_m,slope_samples',...report.map(([g,s])=>[g.name,g.country,g.lat,g.lon,g.cell,fmt(s.p90,4),fmt(s.median,4),fmt(s.relief,4),s.sample].join(','))].join('\n')+'\n';
  const src=URL.createObjectURL(new Blob([values],{type:'text/csv'}));const a=document.createElement('a');a.href=src;a.download='nexora-terrain-comparison.csv';a.click();setTimeout(()=>URL.revokeObjectURL(src),1000);
 });
}catch(error){loading.textContent='The elevation grids could not be loaded. Reload to try again.';console.error(error);}
