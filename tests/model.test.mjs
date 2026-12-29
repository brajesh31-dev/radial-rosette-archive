import assert from "node:assert/strict";
import{test}from "node:test";
import{PRESETS,DEFAULT,layout,normalize,createHistory}from "../site/model.mjs";
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+" differs from "+b);
// Independent oracle creates a local petal and rotates it by successive complex products.
function oracle(s){
  const h=Math.PI/s.count,mid=(s.inner+s.outer)/2;
  const local=[[s.inner,0],[mid*Math.cos(h),-mid*Math.sin(h)],
    [s.outer,0],[mid*Math.cos(h),mid*Math.sin(h)]];
  const delta=[Math.cos(2*h),Math.sin(2*h)];
  let u=Math.cos(s.phase*Math.PI/180),v=Math.sin(s.phase*Math.PI/180);
  const petals=[];
  for(let i=0;i<s.count;i++){
    petals.push(local.map(([x,y])=>[u*x-v*y,v*x+u*y]));
    [u,v]=[u*delta[0]-v*delta[1],u*delta[1]+v*delta[0]];
  }
  return {petals,area:mid*(s.outer-s.inner)*Math.sin(h)};
}
test("all bounded rosette configurations",()=>{
  for(const count of [4,6,8,10,12])for(const inner of [20,32,44]){
    for(const outer of [80,100,120])for(const phase of [0,15,30,45]){
      const s={count,inner,outer,phase},m=layout(s),o=oracle(s);
      assert.equal(m.petals.length,count);close(m.step,360/count);
      close(m.totalArea,count*o.area);
      m.petals.forEach((p,i)=>{
        close(p.area,o.area);
        p.points.forEach((v,j)=>v.forEach((n,k)=>close(n,o.petals[i][j][k])));
        close(Math.hypot(...p.points[0]),inner);close(Math.hypot(...p.points[2]),outer);
      });
    }
  }
});
test("bounded state and reversible history",()=>{
  assert.deepEqual(normalize({count:11,inner:31,outer:111,phase:27}),
    {count:10,inner:32,outer:120,phase:30});
  const h=createHistory();assert.deepEqual(h.current,DEFAULT);
  assert.equal(h.apply(DEFAULT),false);assert.equal(h.apply(PRESETS.flare),true);
  assert.equal(h.undo(),true);assert.deepEqual(h.current,DEFAULT);
  h.apply(PRESETS.halo);h.reset();assert.equal(h.canUndo,false);
});
