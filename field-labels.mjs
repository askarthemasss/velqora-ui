import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { createStaticTestServer } from "./scripts/test-static-server.mjs";
const server=createStaticTestServer("dist/consumer-tests/browser");
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/chromium",args:["--no-sandbox"]});
 for(const width of [390,1280])for(const direction of ["ltr","rtl"]){
  const page=await browser.newPage({viewport:{width,height:850}});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto("http://127.0.0.1:"+server.address().port);
  await page.locator("#labels-fixture").evaluate((e,d)=>e.dir=d,direction);
  const cases=[
   ["password","Account password","input"],["search","Find a record","input"],["tel","Phone","input"],
   ["date","Start date","input"],["time","Start time","input"],["select","Location Alpha","button.vq-trigger"],["multi","Departments 2 selected","button.vq-trigger"],
  ];
  const ids=[];
  for(const [part,name,selector] of cases){
   const host=page.locator("#label-"+part);
   const label=host.locator("label.vq-label");
   const control=host.locator(selector);
   await page.waitForFunction(([id,selector])=>{const h=document.querySelector(id);return h?.querySelector("label")?.control===h?.querySelector(selector);},["#label-"+part,selector]);
   assert.ok(await control.getAttribute("id"));ids.push(await control.getAttribute("id"));
   assert.equal(await label.getAttribute("for"),await control.getAttribute("id"));
   assert.equal(await control.getAttribute("aria-label"),name);
   await label.click();
   if(part==="select"||part==="multi"){
    await host.getByRole("listbox").waitFor();
    await page.keyboard.press("Escape");
   }
   await page.waitForFunction(([id,s])=>document.activeElement===document.querySelector(id)?.querySelector(s),["#label-"+part,selector]);
  }
  assert.equal(new Set(ids).size,ids.length);
  assert.equal(await page.locator("#label-date input").getAttribute("id"),"start-date-editor");
  assert.equal(await page.locator("#label-select .vq-trigger").getAttribute("id"),"location-editor");
  const before=await page.locator("#label-time input").getAttribute("id");
  await page.locator("#label-native").click();
  await page.locator("#label-time input[type=time]").waitFor();
  await page.waitForFunction(()=>document.querySelector("#label-time label")?.control===document.querySelector("#label-time input[type=time]"));
  assert.equal(await page.locator("#label-time input").getAttribute("id"),before);
  assert.equal(await page.locator("#label-time label").evaluate(e=>e.control?.id),before);
  assert.equal(await page.locator("#label-optional label").count(),0);
  assert.equal(await page.locator("#label-optional input").getAttribute("aria-label"),"Optional accessible name");
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log("Native label linkage: all seven controls, four LTR/RTL viewport contexts, optional label and native picker switching passed.");
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
