export const PRESETS=Object.freeze({
  bloom:Object.freeze({count:6,inner:32,outer:100,phase:15}),
  compass:Object.freeze({count:4,inner:20,outer:120,phase:0}),
  halo:Object.freeze({count:12,inner:44,outer:80,phase:30}),
  flare:Object.freeze({count:8,inner:20,outer:120,phase:45})
});
export const DEFAULT=PRESETS.bloom;
function closest(value,choices,fallback){
  const n=Number(value);
  return Number.isFinite(n)?choices.reduce((a,b)=>Math.abs(n-b)<Math.abs(n-a)?b:a):fallback;
}
export function normalize(s){
  return {count:closest(s.count,[4,6,8,10,12],6),
    inner:closest(s.inner,[20,32,44],32),outer:closest(s.outer,[80,100,120],100),
    phase:closest(s.phase,[0,15,30,45],15)};
}
function polar(r,a){return [r*Math.cos(a),r*Math.sin(a)];}
export function area(poly){
  return Math.abs(poly.reduce((s,p,i)=>{
    const q=poly[(i+1)%poly.length];return s+p[0]*q[1]-p[1]*q[0];
  },0))/2;
}
export function layout(state){
  const s=normalize(state),step=2*Math.PI/s.count,phase=s.phase*Math.PI/180;
  const mid=(s.inner+s.outer)/2;
  const petals=Array.from({length:s.count},(_,i)=>{
    const a=phase+i*step,points=[polar(s.inner,a),polar(mid,a-step/2),
      polar(s.outer,a),polar(mid,a+step/2)];
    return {index:i,points,area:area(points)};
  });
  return {state:s,petals,step:360/s.count,mid,
    totalArea:petals.reduce((a,p)=>a+p.area,0)};
}
export function createHistory(initial=DEFAULT){
  let current=normalize(initial),past=[];
  return{
    get current(){return {...current};},
    get canUndo(){return past.length>0;},
    apply(next){
      next=normalize(next);
      if(Object.keys(next).every(k=>next[k]===current[k]))return false;
      past=[...past,current].slice(-30);current=next;return true;
    },
    undo(){if(!past.length)return false;current=past.pop();return true;},
    reset(){past=[];current=normalize(DEFAULT);}
  };
}
