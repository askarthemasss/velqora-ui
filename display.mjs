import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { execFileSync } from "node:child_process";

execFileSync('node_modules/.bin/ng',['build','display-tests'],{stdio:'inherit'});
const root=resolve("dist/display-tests/browser");
const server=createServer(async(req,res)=>{
  const url=new URL(req.url,"http://localhost");
  const path=resolve(root,"."+(url.pathname==="/"?"/index.html":url.pathname));
  if(!path.startsWith(root+sep)){res.writeHead(404).end();return;}
  try{const data=await readFile(path);res.writeHead(200,{"Content-Type":({".html":"text/html",".js":"text/javascript",".css":"text/css"})[extname(path)]??"application/octet-stream"}).end(data);}
  catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
let browser;let count=0;
try{
  browser=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/chromium",args:["--no-sandbox"]});
  for(const width of [320,390,768,1280]){
    const page=await browser.newPage({viewport:{width,height:844},reducedMotion:"reduce",hasTouch:width<500});
    const errors=[];page.on("pageerror",e=>errors.push(e.message));page.setDefaultTimeout(8000);
    await page.goto("http://127.0.0.1:"+server.address().port);
    const l=s=>page.locator(s),click=s=>l(s).click();
    await l("#avatar").waitFor();
    assert.equal(await l("#avatar").getAttribute("aria-label"),"Ada Lovelace");
    assert.equal(await l("#avatar .vq-avatar-fallback").innerText(),"AL");
    assert.equal(await l("#deco").getAttribute("aria-hidden"),"true");
    assert.equal(await l("#deco").evaluate(e=>Math.round(e.getBoundingClientRect().width)),160);
    assert.equal(await l("#icon .vq-avatar-fallback").innerText(),"T");
    await click("#bad");await page.waitForFunction(()=>document.querySelector("#errors").textContent==="1");
    assert.equal(await l("#avatar img").count(),0);
    assert.equal(await l("#avatar .vq-avatar-fallback").innerText(),"AL");
    await click("#good");await page.waitForFunction(()=>document.querySelector("#loads").textContent==="1");
    assert.equal(await l("#avatar img").getAttribute("alt"),"");
    assert.equal(await l("#avatar img").getAttribute("data-loaded"),"true");
    await click("#empty");await l("#avatar img").waitFor({state:"detached"});
    await click("#bad");await page.waitForFunction(()=>document.querySelector("#errors").textContent==="2");
    await click("#good");await page.waitForFunction(()=>document.querySelector("#loads").textContent==="2");
    // Null src with valid srcset alone really loads and preserves accessible fallback.
    await click("#srcset");await page.waitForFunction(()=>document.querySelector("#loads").textContent==="3");
    assert.equal(await l("#avatar img").getAttribute("src"),null);
    assert.equal(await l("#avatar img").getAttribute("data-loaded"),"true");
    assert.match(await l("#last-load").innerText(),/^data:image\/svg\+xml/);
    await l("#avatar img").evaluate(e=>e.dataset.identity="existing");
    await click("#shape");
    assert.equal(await l("#avatar img").getAttribute("data-identity"),"existing");
    assert.equal(await l("#loads").innerText(),"3");
    await click("#badset");await page.waitForFunction(()=>document.querySelector("#errors").textContent==="3");
    await l("#avatar img").waitFor({state:"detached"});
    assert.equal(await l("#avatar .vq-avatar-fallback").innerText(),"AL");
    assert.match(await l("#last-error").innerText(),/missing-set\.png/);
    await click("#goodset");await page.waitForFunction(()=>document.querySelector("#loads").textContent==="4");
    assert.equal(await l("#avatar img").getAttribute("src"),null);
    await click("#both");await page.waitForFunction(()=>document.querySelector("#loads").textContent==="5");
    assert.match(await l("#avatar img").getAttribute("src"),/^data:image/);
    assert.match(await l("#avatar img").getAttribute("srcset"),/ 1x$/);
    // Change only srcset with unchanged src; failure and recovery must not use stale identity.
    await click("#badset");await page.waitForFunction(()=>document.querySelector("#errors").textContent==="4");
    await l("#avatar img").waitFor({state:"detached"});
    await click("#goodset");await page.waitForFunction(()=>document.querySelector("#loads").textContent==="6");
    await click("#no-set");await page.waitForFunction(()=>document.querySelector("#loads").textContent==="7");
    assert.equal(await l("#avatar img").getAttribute("srcset"),null);
    const show=l("#avatars button");assert.equal(await l("#avatars li vq-avatar").count(),2);
    assert.equal(await show.innerText(),"+2");
    if(width<500){assert.ok((await show.boundingBox()).width>=44);assert.ok((await show.boundingBox()).height>=44);}
    await show.focus();await page.keyboard.press("Enter");
    await page.waitForFunction(()=>document.querySelector("#expanded").textContent==="true");
    assert.equal(await l("#avatars li vq-avatar").count(),4);
    assert.equal(await show.getAttribute("aria-expanded"),"true");
    assert.equal(await show.evaluate(e=>e===document.activeElement),true);
    await page.keyboard.press("Space");
    await page.waitForFunction(()=>document.querySelector("#expanded").textContent==="false");
    assert.equal(await l("#avatars li vq-avatar").count(),2);
    assert.equal(await l("#empty-group").innerText(),"No people");
    assert.equal(await l("#all-hidden li vq-avatar").count(),0);
    assert.equal(await l("#all-hidden button").innerText(),"+4");
    await click("#all-hidden button");await page.waitForFunction(()=>document.querySelectorAll("#all-hidden li vq-avatar").length===4);assert.equal(await l("#all-hidden li vq-avatar").count(),4);
    const descriptions=l("#descriptions");
    assert.equal(await descriptions.locator("dl dt").count(),6);assert.equal(await descriptions.locator("dl dd").count(),6);
    const values=await descriptions.locator("dd").allTextContents();
    assert.ok(values.map(v=>v.trim()).includes("0"));assert.ok(values.map(v=>v.trim()).includes("false"));assert.ok(values.map(v=>v.trim()).includes("—"));
    assert.equal(await descriptions.locator("dd b").innerText(),"Custom content");
    const cols=await descriptions.locator("dl").evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(" ").length);
    assert.equal(cols,width<=430?1:width<=680?2:3, "responsive description columns");
    assert.equal(await descriptions.locator(".vq-description-item").last().evaluate(e=>getComputedStyle(e).getPropertyValue("--vq-description-span").trim()),"3");
    assert.equal(await l("#empty-desc").innerText(),"No details");
    await click("#layout");await page.waitForFunction(()=>document.querySelector("#descriptions").getAttribute("data-layout")==="vertical");assert.equal(await descriptions.getAttribute("data-layout"),"vertical");
    assert.equal(await descriptions.locator(".vq-description-item").first().evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(" ").length),1);
    await click("#loading");await descriptions.getByRole("status").waitFor();assert.equal(await descriptions.getByRole("status").innerText(),"Loading details…");
    assert.equal(await descriptions.locator("dl").count(),0);
    assert.equal(await l("#list-status").getByRole("status").innerText(),"Loading items…");
    await click("#loading");await page.waitForFunction(()=>document.querySelector("#list-status").textContent.trim()==="No items");assert.equal(await l("#list-status").innerText(),"No items");
    assert.equal(await l("#plain li").count(),6);assert.equal(await l("#plain button, #plain a").count(),0);
    assert.equal(await l("#nav a").count(),2);
    assert.equal(await l("#nav a").nth(1).getAttribute("rel"),"noopener noreferrer");
    assert.equal(await l("#nav [aria-disabled=true]").count(),4);
    assert.equal(await l("#action button").count(),6);
    assert.equal(await l("#action button").nth(1).isDisabled(),true);
    const first=l("#action button").first();await first.focus();await page.keyboard.press("Enter");await page.waitForFunction(()=>document.querySelector("#activated").textContent==="good");
    await page.keyboard.press("Tab");assert.match(await page.evaluate(()=>document.activeElement.textContent),/Unsafe/);
    await page.keyboard.press("Space");await page.waitForFunction(()=>document.querySelector("#activated").textContent==="unsafe");
    const overflow=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll("main vq-descriptions,main vq-list,main vq-avatar-group")].every(e=>e.scrollWidth<=e.clientWidth+2));
    assert.equal(await overflow(),true,"LTR no horizontal overflow");
    if(process.env.VQ_EVIDENCE)await page.screenshot({path:process.env.VQ_EVIDENCE+"/display-light-"+width+".png",fullPage:true});
    await click("#direction");await click("#theme");await page.waitForFunction(()=>document.querySelector("main").getAttribute("dir")==="rtl"&&getComputedStyle(document.querySelector("main")).colorScheme==="dark");
    assert.equal(await l("main").getAttribute("dir"),"rtl");
    assert.equal(await l("main").evaluate(e=>getComputedStyle(e).colorScheme),"dark");
    assert.equal(await overflow(),true,"RTL dark no horizontal overflow");
    assert.deepEqual(errors,[]);
    count++;
    if(process.env.VQ_EVIDENCE)await page.screenshot({path:process.env.VQ_EVIDENCE+"/display-"+width+".png",fullPage:true});
    await page.close();
    console.log("PASS "+width+"px LTR/RTL and light/dark");
  }
}finally{await browser?.close();server.close();}
console.log("Display component browser checks passed at "+count+" widths.");
