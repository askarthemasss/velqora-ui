import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import {createStaticTestServer} from "./scripts/test-static-server.mjs";
const server=createStaticTestServer("dist/consumer-tests/browser");await new Promise(r=>server.listen(0,"127.0.0.1",r));let browser;
try{browser=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/chromium",args:["--no-sandbox"]});
 for(const width of [320,1280]){
  const page=await browser.newPage({viewport:{width,height:800},hasTouch:width<500});const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  await page.goto("http://127.0.0.1:"+server.address().port);const l=s=>page.locator(s),tabs=l("#persistent-tabs"),list=tabs.getByRole("tablist"),first=tabs.getByRole("tab",{name:/Overview/}),second=tabs.getByRole("tab",{name:/Settings/}),last=tabs.getByRole("tab",{name:/Final/});
  await first.waitFor();assert.equal(await tabs.locator('[role=tabpanel]').count(),4);assert.equal(await tabs.getByRole('tabpanel').count(),1);assert.equal(await list.evaluate(e=>e.scrollWidth>e.clientWidth),true);
  const firstInput=tabs.locator('input[aria-label="Persistent first input"]');await firstInput.fill("retained");await second.click();await second.waitFor();assert.equal(await firstInput.evaluate(e=>!!e.closest('[hidden][inert]')),true);assert.equal(await tabs.getByRole('tabpanel').getAttribute('aria-labelledby'),await second.getAttribute('id'));await first.click();assert.equal(await firstInput.inputValue(),"retained");await l("#persist-reorder").click();await page.waitForFunction(()=>document.querySelector("#persistent-tabs [role=tab]").textContent.includes("Final"));assert.equal(await firstInput.inputValue(),"retained","keyed reorder preserves actual mounted form state");
  await firstInput.focus();await page.keyboard.press("F2");await page.waitForFunction(()=>document.querySelector('#persistent-tabs [role=tab][aria-selected=true]').textContent.includes("Settings"));assert.equal(await second.evaluate(e=>document.activeElement===e),true);
  await l("#persist-last").click();await page.waitForFunction(()=>document.querySelector('#persistent-tabs [role=tab][aria-selected=true]').textContent.includes("Final"));
  for(let i=0;i<2;i++){if(i){await l("#persist-rtl").click();await page.waitForFunction(()=>document.querySelector('#persistent-tabs').parentElement.dir==='rtl');}await page.waitForFunction(()=>{const list=document.querySelector('#persistent-tabs [role=tablist]').getBoundingClientRect(),tab=document.querySelector('#persistent-tabs [role=tab][aria-selected=true]').getBoundingClientRect();return tab.left>=list.left-2&&tab.right<=list.right+2;},{},{timeout:3000});}
  assert.deepEqual(errors,[]);await page.close();console.log("PASS persistent tabs",width);
 }
}finally{await browser?.close();await new Promise(r=>server.close(r));}
