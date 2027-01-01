import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { execFileSync } from "node:child_process";

execFileSync('node_modules/.bin/ng',['build','layout-tests'],{stdio:'inherit'});
const root=resolve("dist/layout-tests/browser");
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
  for(const width of [320,390,768,1024,1280]){
    const page=await browser.newPage({viewport:{width,height:844},reducedMotion:"reduce",hasTouch:width<500});
    const errors=[];page.on("pageerror",e=>errors.push(e.message));page.setDefaultTimeout(8000);
    await page.goto("http://127.0.0.1:"+server.address().port);
    const l=s=>page.locator(s),click=s=>l(s).click();
    await l("#responsive").waitFor();
    const grid=await l("#responsive").boundingBox();
    const first=await l("#grid-first").boundingBox(),second=await l("#grid-second").boundingBox(),third=await l("#grid-third").boundingBox();
    const expected=grid.width>=992?6:grid.width>=768?8:grid.width>=576?12:24;
    const expectedWidth=(grid.width-23*12)*expected/24+(expected-1)*12;
    assert.ok(Math.abs(first.width-expectedWidth)<2,"responsive grid span "+width+" "+first.width+" vs "+expectedWidth);
    if(expected===24)assert.ok(second.y>first.y);
    else assert.ok(Math.abs(second.y-first.y)<1 && second.x>first.x);
    if(expected<=8)assert.ok(Math.abs(third.y-first.y)<1);else assert.ok(third.y>first.y);
    assert.ok(Math.abs((await l("#grid-clamp").boundingBox()).width-grid.width)<1);
    const narrow=await l("#narrow").boundingBox();
    assert.ok(narrow.width<=350);
    assert.ok(Math.abs((await l("#narrow-first").boundingBox()).width-narrow.width)<1);
    assert.ok((await l("#narrow-second").boundingBox()).y>(await l("#narrow-first").boundingBox()).y);
    assert.equal(await l("#data-grid vq-grid-item").count(),2);
    assert.match(await l("#data-grid .vq-grid-tile").nth(1).innerText(),/Tile B\s+Details/);
    assert.equal(Math.round((await l("#tall").boundingBox()).height),52,"rows span both tracks and gap");
    const toolbar=l("#commands [role=toolbar]");
    assert.equal(await toolbar.getAttribute("aria-label"),"Edit commands");
    const undo=toolbar.getByRole("button",{name:"Undo"}),locked=toolbar.getByRole("button",{name:"Locked"}),bold=toolbar.getByRole("button",{name:"Bold"}),save=toolbar.getByRole("button",{name:"Save"});
    assert.equal(await undo.getAttribute("tabindex"),"0");assert.equal(await locked.getAttribute("tabindex"),"-1");assert.equal(await locked.isDisabled(),true);
    if(width<500)assert.ok((await undo.boundingBox()).height>=44);
    assert.equal(await bold.getAttribute("tabindex"),"-1");assert.equal(await bold.getAttribute("aria-pressed"),"false");
    await undo.focus();await page.keyboard.press("ArrowRight");await page.waitForFunction(()=>document.activeElement?.textContent.includes("Bold")&&document.activeElement.tabIndex===0);
    assert.equal(await bold.getAttribute("tabindex"),"0");
    await page.keyboard.press("Space");await page.waitForFunction(()=>document.querySelector("#event").textContent==="bold");
    assert.equal(await bold.getAttribute("aria-pressed"),"true");
    await page.keyboard.press("End");await page.waitForFunction(()=>document.activeElement?.textContent.includes("Save")&&document.activeElement.tabIndex===0);
    await page.keyboard.press("Enter");await page.waitForFunction(()=>document.querySelector("#event").textContent==="save");
    await page.keyboard.press("ArrowRight");await page.waitForFunction(()=>document.activeElement?.getAttribute("aria-label")==="Undo"&&document.activeElement.tabIndex===0);
    await page.keyboard.press("Tab");assert.equal(await page.evaluate(()=>document.activeElement.id),"disable-all");
    await click("#disable-all");await page.waitForFunction(()=>document.querySelectorAll("#commands button:disabled").length===4);
    assert.equal(await l("#commands button[tabindex='0']").count(),0);
    await click("#disable-all");await page.waitForFunction(()=>document.querySelectorAll("#commands button[tabindex='0']").length===1);
    assert.equal(await l("#projected [role=toolbar]").count(),0);assert.equal(await l("#projected").getByRole("button",{name:"Native action"}).count(),1);
    const header=l("#pageheader");assert.equal(await header.getByRole("heading",{level:2,name:"Deployment"}).count(),1);
    assert.equal(await header.getByRole("navigation",{name:"Location"}).count(),1);
    assert.equal(await header.getByRole("button",{name:"Run"}).count(),1);
    const back=header.getByRole("button",{name:"Go back"});await back.focus();await page.keyboard.press("Enter");await page.waitForFunction(()=>document.querySelector("#backs").textContent==="1");
    await click("#disable-back");await page.waitForFunction(()=>document.querySelector("#pageheader button:disabled"));assert.equal(await back.isDisabled(),true);
    assert.equal(await l("#text-layout header span").last().innerText(),"Text header");
    assert.equal(await l("#text-layout aside p").innerText(),"Text sidebar");
    assert.equal(await l("#text-layout footer small").innerText(),"Text footer");
    const layout=l("#layout"),trigger=layout.locator(".vq-layout-trigger"),sidebar=layout.locator("aside"),content=layout.locator(".vq-layout-content");
    const compact=grid.width<700;
    await page.waitForFunction(compact=>document.querySelector("#layout").getAttribute("data-compact")===String(compact),compact);
    assert.equal(await sidebar.isVisible(),!compact);
    assert.equal(await trigger.getAttribute("aria-expanded"),String(!compact));
    assert.equal(await trigger.getAttribute("aria-controls"),await sidebar.getAttribute("id"));
    await trigger.focus();await page.keyboard.press("Enter");
    await page.waitForFunction(compact=>document.querySelector("#layout .vq-layout-trigger").getAttribute("aria-expanded")===String(compact),compact);
    assert.equal(await sidebar.isVisible(),compact);
    if(compact){
      assert.ok((await sidebar.boundingBox()).y<(await content.boundingBox()).y, "compact sidebar stacks before content");
      if(process.env.VQ_EVIDENCE)await page.screenshot({path:process.env.VQ_EVIDENCE+"/layout-expanded-"+width+".png",fullPage:true});
      await l("#inside").focus();await page.keyboard.press("Escape");await page.waitForFunction(()=>document.querySelector("#layout aside").hidden);assert.equal(await trigger.evaluate(e=>e===document.activeElement),true);
    }else{
      await trigger.click();await sidebar.waitFor();
      assert.ok((await sidebar.boundingBox()).x<(await content.boundingBox()).x);
      await click("#side");await page.waitForFunction(()=>document.querySelector("#layout").getAttribute("data-side")==="end");
      assert.ok((await sidebar.boundingBox()).x>(await content.boundingBox()).x);
      await click("#narrow-layout");await page.waitForFunction(()=>document.querySelector("#layout").getAttribute("data-compact")==="true");
      assert.equal(await sidebar.isVisible(),false);
      assert.equal(await l("#open").innerText(),"true");
      await click("#narrow-layout");await page.waitForFunction(()=>document.querySelector("#layout").getAttribute("data-compact")==="false");await sidebar.waitFor();
    }
    const overflow=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll("vq-grid,vq-toolbar,vq-layout,vq-page-header")].every(e=>e.scrollWidth<=e.clientWidth+2));
    assert.equal(await overflow(),true,"LTR no horizontal overflow");
    if(process.env.VQ_EVIDENCE)await page.screenshot({path:process.env.VQ_EVIDENCE+"/layout-light-"+width+".png",fullPage:true});
    await click("#direction");await click("#theme");
    await page.waitForFunction(()=>document.querySelector("main").getAttribute("dir")==="rtl"&&getComputedStyle(document.querySelector("main")).colorScheme==="dark");
    assert.equal(await overflow(),true,"RTL dark no overflow");
    if(expected!==24)assert.ok((await l("#grid-second").boundingBox()).x<(await l("#grid-first").boundingBox()).x);
    await undo.focus();await page.keyboard.press("ArrowLeft");await page.waitForFunction(()=>document.activeElement?.textContent.includes("Bold")&&document.activeElement.tabIndex===0);
    if(!compact)assert.ok((await sidebar.boundingBox()).x<(await content.boundingBox()).x,"RTL logical end");
    const floating=l("#floating-layout"),floatTrigger=floating.locator(".vq-layout-trigger"),floatAside=floating.locator("aside"),floatContent=floating.locator(".vq-layout-content");
    const closed=await floatContent.boundingBox();
    await floatTrigger.click();await floatAside.waitFor();
    assert.equal(await floating.getAttribute("data-mode"),"over");
    assert.equal(await floatContent.getAttribute("inert"),"");
    assert.ok(Math.abs((await floatContent.boundingBox()).x-closed.x)<1,"over mode does not shift content");
    await page.waitForFunction(()=>document.activeElement?.classList.contains("vq-layout-close"));
    await page.keyboard.press("Escape");await floatAside.waitFor({state:"hidden"});
    assert.equal(await floatTrigger.evaluate(e=>e===document.activeElement),true);
    await click("#switch-floating");await page.waitForFunction(()=>document.querySelector("#floating-layout").getAttribute("data-mode")==="push");
    const unshifted=await floatContent.boundingBox();await floatTrigger.click();await floatAside.waitFor();
    const shifted=await floatContent.boundingBox();
    assert.ok(Math.abs(shifted.x-unshifted.x)>100,"push shifts content");
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    await floating.locator(".vq-layout-close").click();await floatAside.waitFor({state:"hidden"});
    assert.equal(await floatContent.getAttribute("inert"),null);
    assert.deepEqual(errors,[]);
    if(process.env.VQ_EVIDENCE)await page.screenshot({path:process.env.VQ_EVIDENCE+"/layout-dark-"+width+".png",fullPage:true});
    count++;await page.close();console.log("PASS "+width+"px LTR/RTL and light/dark");
  }
}finally{await browser?.close();server.close();}
console.log("Layout primitive browser checks passed at "+count+" widths.");
