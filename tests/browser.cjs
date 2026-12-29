const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/radial-rosette-archive/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  const geometry=async(n,inner,outer,phase)=>{
    const actual=await l("petals").locator("polygon").evaluateAll(es=>es.map(e=>({
      points:Array.from({length:e.points.numberOfItems},(_,i)=>{
        const p=e.points.getItem(i);return [p.x-200,p.y-200];
      }),fill:getComputedStyle(e).fill,stroke:getComputedStyle(e).stroke
    })));
    assert.equal(actual.length,n);
    const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-4,a+" differs from "+b);
    const mid=(inner+outer)/2,h=Math.PI/n;
    let total=0;
    actual.forEach((p,i)=>{
      assert.equal(p.points.length,4);
      assert.notEqual(p.fill,"none");assert.notEqual(p.stroke,"none");
      const a=phase*Math.PI/180+i*2*h;
      const exp=[[inner,a],[mid,a-h],[outer,a],[mid,a+h]];
      p.points.forEach((v,j)=>{
        close(v[0],exp[j][0]*Math.cos(exp[j][1]));
        close(v[1],exp[j][0]*Math.sin(exp[j][1]));
      });
      const area=Math.abs(p.points.reduce((s,q,j)=>{
        const r=p.points[(j+1)%4];return s+q[0]*r[1]-q[1]*r[0];
      },0))/2;
      assert.ok(Math.abs(area-mid*(outer-inner)*Math.sin(h))<.003);
      total+=area;
    });
    assert.ok(Math.abs(total-n*mid*(outer-inner)*Math.sin(h))<.02);
    assert.equal(await l("inner-ring").getAttribute("r"),String(inner));
    assert.equal(await l("outer-ring").getAttribute("r"),String(outer));
    assert.equal(await l("rows").locator("tr").count(),n);
  };
  await text("applied","6 / 32 / 100 / 15°");await text("count",6);
  await text("step","60.000°");await text("area","13464.000");await geometry(6,32,100,15);
  await l("petal-count").focus();await page.keyboard.press("End");
  await l("inner").focus();await page.keyboard.press("End");
  await l("outer").focus();await page.keyboard.press("Home");
  await l("phase").selectOption("30");
  await text("applied","6 / 32 / 100 / 15°");await text("count",6);
  if(width<=390)await l("apply").tap();else await l("apply").click();
  await text("applied","12 / 44 / 80 / 30°");await text("count",12);
  await text("step","30.000°");await text("area","6932.209");await geometry(12,44,80,30);
  await l("undo").click();await text("count",6);await geometry(6,32,100,15);
  await l("petal-count").selectOption("8");await l("inner").selectOption("20");
  await l("outer").selectOption("120");await l("phase").selectOption("45");
  await l("apply").click();await text("area","21430.272");await geometry(8,20,120,45);
  await l("reset").click();await geometry(6,32,100,15);
  assert.equal(await l("undo").isDisabled(),true);await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=compass"]').click();
  await text("applied","4 / 20 / 120 / 0°");await text("area","19798.990");
  await geometry(4,20,120,0);await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1440])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted rosette journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
