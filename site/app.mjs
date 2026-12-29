import{PRESETS,DEFAULT,normalize,layout,createHistory}from "./model.mjs";
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search).get("study");
const history=createHistory(Object.hasOwn(PRESETS,query)?PRESETS[query]:DEFAULT);
const count=$("petal-count"),inner=$("inner"),outer=$("outer"),phase=$("phase");
const ns="http://www.w3.org/2000/svg";
function node(tag,attrs){
  const e=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
  return e;
}
function draft(){return normalize({count:count.value,inner:inner.value,
  outer:outer.value,phase:phase.value});}
function reportDraft(){
  const d=draft(),c=history.current;
  $("draft-status").textContent=Object.keys(d).every(k=>d[k]===c[k])?
    "Applied settings":"Draft differs from applied settings";
}
function paint(){
  const m=layout(history.current),out=$("petals"),rows=$("rows");
  out.replaceChildren();rows.replaceChildren();
  for(const p of m.petals){
    const points=p.points.map(a=>a.map(v=>v+200).join(",")).join(" ");
    out.append(node("polygon",{points,"data-petal":p.index,class:"petal"}));
    const tr=document.createElement("tr");
    const tip=p.points[2];
    for(const v of [p.index+1,tip.map(n=>n.toFixed(3)).join(", "),p.area.toFixed(3)]){
      const td=document.createElement("td");td.textContent=String(v);tr.append(td);
    }
    rows.append(tr);
  }
  $("inner-ring").setAttribute("r",String(m.state.inner));
  $("outer-ring").setAttribute("r",String(m.state.outer));
  $("applied").textContent=m.state.count+" / "+m.state.inner+" / "+m.state.outer+
    " / "+m.state.phase+"°";
  $("count").textContent=String(m.petals.length);
  $("step").textContent=m.step.toFixed(3)+"°";
  $("area").textContent=m.totalArea.toFixed(3);
  $("mid").textContent=String(m.mid);
  $("undo").disabled=!history.canUndo;
}
function sync(){
  const s=history.current;count.value=String(s.count);inner.value=String(s.inner);
  outer.value=String(s.outer);phase.value=String(s.phase);reportDraft();paint();
}
for(const e of [count,inner,outer,phase])e.addEventListener("change",reportDraft);
$("apply").addEventListener("click",()=>{history.apply(draft());sync();});
$("undo").addEventListener("click",()=>{history.undo();sync();});
$("reset").addEventListener("click",()=>{history.reset();sync();});
sync();
