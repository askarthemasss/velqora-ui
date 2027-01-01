import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { createStaticTestServer } from "./scripts/test-static-server.mjs";
const server=createStaticTestServer("dist/consumer-tests/browser");
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
let browser;
try {
 browser=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/chromium",args:["--no-sandbox"]});
 for(const width of [390,1280]) for(const theme of ["light","dark"]){
  const page=await browser.newPage({viewport:{width,height:900},colorScheme:theme});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto("http://127.0.0.1:"+server.address().port);
  const table=page.locator("#external-table");
  await table.scrollIntoViewIfNeeded();
  const header=table.getByRole("checkbox",{name:"Select rows on this page"});
  async function state(id,value){await page.waitForFunction(([id,value])=>document.querySelector(id)?.textContent?.trim()===value,[id,value]);}
  async function rows(expected){await page.waitForFunction(expected=>[...document.querySelectorAll("#external-table tbody td:last-child")].map(e=>e.textContent.trim()).join(",")===expected,expected);}
  await rows("Charlie,Beta,Alpha");
  assert.equal(await table.locator("vq-pagination small").innerText(),"3 / 5");
  assert.equal(await table.locator("footer > small").innerText(),"15 rows");
  assert.equal(await header.evaluate(e=>e.indeterminate),true);
  assert.equal(await table.getByRole("checkbox",{name:"Select row c"}).isEnabled(),false);
  await header.focus(); await header.press("Space");
  await state("#external-selection","a,c,z,b");
  assert.equal(await header.isChecked(),true);
  await header.press("Space");
  await state("#external-selection","c,z");
  assert.equal(await header.isChecked(),false);
  await table.getByRole("checkbox",{name:"Select row a"}).click();
  await state("#external-selection","c,z,a");
  await table.getByRole("button",{name:"Next",exact:true}).click();
  await state("#external-query","1||4|3|name|ascending");await rows("Charlie,Beta,Alpha");
  await page.locator("#external-next-response").click();await rows("Delta,Epsilon");
  await table.getByRole("checkbox",{name:"Select row d"}).click();
  await state("#external-selection","c,z,a,d");
  await table.getByRole("searchbox").fill("not present locally");
  await state("#external-query","2|not present locally|1|3|name|ascending");await rows("Delta,Epsilon");
  await table.getByRole("button",{name:"name ↑"}).click();
  await state("#external-query","3|not present locally|1|3|name|descending");await rows("Delta,Epsilon");
  assert.equal(await table.locator("th[aria-sort]").getAttribute("aria-sort"),"descending");
  await table.locator("vq-pagination select").selectOption("5");
  await state("#external-query","4|not present locally|1|5|name|descending");
  await page.locator("#external-loading").click();await table.getByRole("status").waitFor();
  assert.equal(await header.isEnabled(),false);
  assert.equal(await table.getByRole("checkbox",{name:"Select row d"}).isEnabled(),false);
  await page.locator("#external-loading").click();
  await page.locator("#external-reset").click();await state("#external-page-model","9");
  await state("#external-invalidation","9:3;");
  await table.getByRole("status").waitFor();
  await rows("This page is no longer available. Choose a valid page.");
  await page.locator("#external-shrink").click();
  await page.waitForFunction(()=>document.querySelector("#external-table vq-pagination small")?.textContent.trim()==="1 / 1");
  await state("#external-page-model","9");await state("#external-query","4|not present locally|1|5|name|descending");
  await state("#external-selection","z");
  await state("#external-invalidation","9:3;9:1;");
  await page.locator("#external-loading").click();await page.locator("#external-loading").click();
  await state("#external-invalidation","9:3;9:1;");
  await page.locator("#external-correct").click();await rows("Replacement");
  await state("#external-page-model","1");await state("#external-invalidation","9:3;9:1;");
  assert.equal(await table.getByRole("button",{name:"Next",exact:true}).isEnabled(),false);
  assert.equal(await table.locator(".vq-table-scroll").evaluate(e=>e.getBoundingClientRect().width<=innerWidth),true);
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log("External table: four viewport/theme contexts passed real pagination, query, stale page, selection, loading, and clamped totals.");
} finally {await browser?.close();await new Promise(resolve=>server.close(resolve));}
