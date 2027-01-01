import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import {createStaticTestServer} from "./scripts/test-static-server.mjs";
// Capture a failing browser/fixture path without printing query strings or headers.
// Preserve the no-console-errors assertion; diagnose rather than hide missing assets.
const resourcePath=raw=>{try{const url=new URL(raw,"http://localhost");return url.protocol==="http:"||url.protocol==="https:"?url.pathname:"[non-http resource]";}catch{return "[unknown resource]";}};
const server=createStaticTestServer("dist/consumer-tests/browser");
server.on("request",(request,response)=>response.on("finish",()=>{if(response.statusCode>=400)console.log("Fixture HTTP",response.statusCode,resourcePath(request.url));}));await new Promise(r=>server.listen(0,"127.0.0.1",r));let browser;
try{const favicon=await fetch("http://127.0.0.1:"+server.address().port+"/favicon.ico");assert.equal(favicon.status,200);assert.equal(favicon.headers.get("content-type"),"image/x-icon");assert.deepEqual(Array.from(new Uint8Array(await favicon.arrayBuffer()).slice(0,4)),[0,0,1,0]);
 browser=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/chromium",args:["--no-sandbox"]});
 for(const width of [320,1280])for(const direction of ["ltr","rtl"]){
  const page=await browser.newPage({viewport:{width,height:800},hasTouch:width<500});const errors=[];page.on("response",r=>{if(r.status()>=400)console.log("Browser HTTP",r.status(),resourcePath(r.url()));});page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text()+" ["+resourcePath(m.location().url)+"]")});
  await page.goto("http://127.0.0.1:"+server.address().port);await page.evaluate(dir=>document.documentElement.dir=dir,direction);const l=s=>page.locator(s);
  const single=l("#grouped-choice"),trigger=single.getByRole("combobox");assert.match(await trigger.innerText(),/Custom Alpha/);assert.match(await trigger.getAttribute("aria-labelledby"),/grouped-label/);assert.match(await trigger.ariaSnapshot(),/Grouped label Alpha/);
  await trigger.click();await single.getByRole("group",{name:"First group",exact:true}).waitFor({state:"visible"});await single.getByRole("group",{name:"Second group",exact:true}).waitFor({state:"visible"});assert.equal(await single.getByRole("group",{name:"First group",exact:true}).count(),1);assert.equal(await single.getByRole("group",{name:"Second group",exact:true}).count(),1);assert.equal(await single.getByRole("option",{name:"Duplicate"}).count(),0);
  assert.match(await single.getByRole("option",{name:"Alpha, Primary"}).innerText(),/Choice Alpha/);
  await single.getByRole("option",{name:"Beta"}).click();await page.waitForFunction(()=>document.querySelector("#grouped-values").textContent==="b|a|");assert.match(await trigger.innerText(),/Custom Beta/);
  const multi=l("#grouped-multi");await multi.getByRole("combobox").click();await multi.getByRole("group",{name:"First group",exact:true}).waitFor({state:"visible"});await multi.getByRole("group",{name:"Second group",exact:true}).waitFor({state:"visible"});assert.equal(await multi.getByRole("group",{name:"First group",exact:true}).count(),1);assert.equal(await multi.getByRole("option",{name:"Alpha, Primary"}).getAttribute("aria-selected"),"true");await multi.getByRole("option",{name:"Charlie"}).click();await page.waitForFunction(()=>document.querySelector("#grouped-values").textContent==="b|a,c|");await page.keyboard.press("Escape");
  const remote=l("#remote-choice"),remoteTrigger=remote.getByRole("combobox");await remoteTrigger.click();const search=remote.getByRole("searchbox");await search.fill("zzz");await remote.getByRole("status").waitFor();assert.equal(await remote.getByRole("option").count(),0);await search.press("Enter");assert.equal(await l("#grouped-values").innerText(),"b|a,c|");
  await search.press("F2");await remote.getByRole("option",{name:"Remote supplied result"}).waitFor();await remote.getByRole("option",{name:"Remote supplied result"}).focus();await page.keyboard.press("F3");await remote.getByRole("option",{name:"Replacement result"}).waitFor();assert.equal(await remoteTrigger.getAttribute("aria-expanded"),"true");assert.ok(await remote.evaluate(e=>e.contains(document.activeElement)));
  await remote.getByRole("option",{name:"Replacement result"}).click();await page.waitForFunction(()=>document.querySelector("#grouped-values").textContent==="b|a,c|replacement");
  assert.deepEqual(errors,[]);await page.close();console.log("PASS grouped choice",width,direction);
 }
}finally{await browser?.close();await new Promise(r=>server.close(r));}
