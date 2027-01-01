import {chromium} from "playwright-core";
import assert from "node:assert/strict";
import {createStaticTestServer} from "./scripts/test-static-server.mjs";
const server=createStaticTestServer("dist/consumer-tests/browser");
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/chromium",args:["--no-sandbox"]});
 for(const width of [320,1280]) for(const direction of ["ltr","rtl"]){
  const page=await browser.newPage({viewport:{width,height:850},hasTouch:width===320});
  page.setDefaultTimeout(10000);
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto("http://127.0.0.1:"+server.address().port);
  await page.locator("#form-field-fixture").evaluate((e,d)=>e.dir=d,direction);
  const native=page.locator("#public-field-native");
  const input=native.locator("input");
  await page.waitForFunction(()=>document.querySelector("#public-field-native label")?.control===document.querySelector("#public-field-native input"));
  assert.equal(await native.getByRole("alert").count(),0);
  await native.locator("label").click();await input.fill("bad");
  await native.getByRole("alert").waitFor();
  assert.equal(await input.getAttribute("aria-invalid"),"true");
  const ids=(await input.getAttribute("aria-describedby")).split(" ");
  assert.ok(ids.includes("existing-description"));
  assert.ok(await input.evaluate(e=>e.getAttribute("aria-describedby").split(" ").every(id=>document.getElementById(id))));
  assert.equal(await native.locator(".vq-public-help vq-icon").count(),1);
  await input.fill("team@example.org");await native.getByRole("alert").waitFor({state:"detached"});
  assert.ok((await input.getAttribute("aria-describedby")).includes("existing-description"));
  await page.locator("#change-description").click();
  await page.waitForFunction(()=>document.querySelector("#public-field-native input")?.getAttribute("aria-describedby")?.includes("next-description"));
  const updated=(await input.getAttribute("aria-describedby")).split(" ");
  assert.ok(updated.includes("existing-description")&&!updated.includes("first-description"));
  await page.locator("#disable-public-native").click();
  await page.waitForFunction(()=>document.querySelector("#public-field-native input")?.disabled&&document.querySelector("#public-field-native .vq-public-frame")?.dataset.disabled==="true");
  const nativeSubmit=page.locator("#public-field-native-submit");
  assert.equal(await nativeSubmit.getByRole("alert").count(),0);
  await page.locator("#public-native-submit").click();await nativeSubmit.getByRole("alert").waitFor();
  await page.locator("#public-native-reset").click();await nativeSubmit.getByRole("alert").waitFor({state:"detached"});
  const reactive=page.locator("#public-field-reactive");
  assert.equal(await reactive.locator("label").evaluate(e=>e.control?.id),"owner-email");
  await reactive.locator("input").fill("invalid");
  // This negative submit-only assertion needs the invalid editor and a rendered frame, not the old pristine view.
  await page.waitForFunction(()=>document.querySelector("#public-field-reactive input")?.value==="invalid");
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert.equal(await reactive.getByRole("alert").count(),0);
  await page.locator("#public-submit").click();await reactive.getByRole("alert").waitFor();
  await page.locator("#public-reset").click();await reactive.getByRole("alert").waitFor({state:"detached"});
  const signal=page.locator("#public-field-signal");assert.equal(await signal.getByRole("alert").count(),0);
  await signal.locator("input").fill("invalid");await signal.getByRole("alert").waitFor();
  await page.locator("#public-signal-reset").click();await signal.getByRole("alert").waitFor({state:"detached"});
  const custom=page.locator("#public-field-custom");
  await page.waitForFunction(()=>document.querySelector("#public-field-custom label")?.control===document.querySelector("#public-field-custom input"));
  assert.match(await custom.getByRole("alert").innerText(),/Externally rejected/);
  assert.ok(await custom.locator("input").evaluate(e=>e.getAttribute("aria-describedby").split(" ").every(id=>document.getElementById(id))));
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log("Public FormField: native validation, ARIA linkage, projected custom editor, Reactive submit/reset and Signal Forms passed four viewport/direction contexts.");
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
