import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {aggregate,terrainStats} from './terrain.mjs';
function grid(fn){
  const size=16,cell=40;
  return {size,cell,elevation:Array.from({length:size*size},(_,i)=>fn(i%size,Math.floor(i/size)))};
}
test('flat terrain gives zero slope and relief at all three scales',()=>{
  for(const n of [1,2,4]){const m=terrainStats(aggregate(grid(()=>300),n)); assert.equal(m.p90,0);assert.equal(m.relief,0);}
});
test('an inclined plane has the expected slope after averaging',()=>{
  for(const n of [1,2,4]){
    const m=terrainStats(aggregate(grid((x,y)=>20*x+10*y),n));
    assert.ok(Math.abs(m.p90-Math.atan(Math.hypot(.5,.25))*180/Math.PI)<1e-10);
  }
});
test('invalid grids and factors are rejected',()=>{
 assert.throws(()=>aggregate(grid(()=>0),3),RangeError);
 assert.throws(()=>terrainStats({size:4,cell:0,elevation:[]}),RangeError);
});
test('real grids are independent windows and all presets calculate',async()=>{
 const sites=JSON.parse(await readFile(new URL('./terrain.json',import.meta.url)));
 assert.deepEqual(sites.map(s=>s.id),['erfoud','atacama']);
 for(const s of sites){
   const snapshots=[1,2,4].map(n=>terrainStats(aggregate(s,n)));
   assert.ok(snapshots.every(a=>a.p90>0&&a.p90<90&&a.relief>0));
   assert.notEqual(snapshots[0].p90,snapshots[2].p90);
   assert.ok(Object.keys(s.source_tiles).length>0);
 }
});
