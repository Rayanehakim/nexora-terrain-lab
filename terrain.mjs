export function aggregate(g, factor){
 if(!Number.isInteger(factor)||factor<1||g.size%factor) throw new RangeError('Factor must divide grid width');
 const size=g.size/factor, elevation=[];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  let s=0;
  for(let j=0;j<factor;j++)for(let i=0;i<factor;i++)s+=g.elevation[(y*factor+j)*g.size+x*factor+i];
  elevation.push(s/(factor*factor));
 }
 return {...g,size,cell:g.cell*factor,elevation};
}
export function terrainStats(g){
 if(g.size<3||g.elevation.length!==g.size*g.size||!(g.cell>0)||!g.elevation.every(Number.isFinite))throw new RangeError('Invalid grid');
 const a=g.elevation,n=g.size,slopes=[];
 for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){
  const i=y*n+x,dx=(a[i+1]-a[i-1])/(2*g.cell),dy=(a[i+n]-a[i-n])/(2*g.cell);
  slopes.push(Math.atan(Math.hypot(dx,dy))*180/Math.PI);
 }
 slopes.sort((a,b)=>a-b);
 const q=p=>{const t=(slopes.length-1)*p,k=Math.floor(t);return slopes[k]+(slopes[Math.min(k+1,slopes.length-1)]-slopes[k])*(t-k)};
 const min=Math.min(...a),max=Math.max(...a);
 return {min,max,relief:max-min,p90:q(.9),median:q(.5),sample:slopes.length};
}
