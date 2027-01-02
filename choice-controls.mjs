import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";

// Verify the actual AOT-compiled consumer, not a mocked template.
const root = resolve("dist/consumer-tests/browser");
const server = createServer(async (req, res) => {
  const path = resolve(root, "." + (req.url === "/" ? "/index.html" : req.url));
  if (!path.startsWith(root + sep)) return res.writeHead(404).end();
  try {
    const data = await readFile(path);
    res.writeHead(200, {"Content-Type":({".html":"text/html",".js":"text/javascript",".css":"text/css"})[extname(path)] ?? "application/octet-stream"}).end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
let browser;
try {
  browser = await chromium.launch({executablePath: process.env.CHROME || "/usr/bin/chromium", args:["--no-sandbox"]});
  for (const width of [1280, 390]) {
    const p = await browser.newPage({viewport:{width, height:900}});
    const errors=[];
    p.on("pageerror", e => errors.push(e.message));
    await p.goto("http://127.0.0.1:"+server.address().port);
    const fixture=p.locator("#choice-fixture");
    await fixture.waitFor();
    await p.locator("#choice-checkbox").scrollIntoViewIfNeeded();
    const checkbox=p.getByRole("checkbox", {name:"Accept terms"});
    assert.equal(await checkbox.count(),1);
    assert.equal(await checkbox.getAttribute("aria-checked"),"mixed");
    assert.equal(await checkbox.evaluate(e=>e.indeterminate),true);
    assert.equal(await checkbox.evaluate(e=>e.classList.contains("choice-native")),true);
    assert.equal(await p.locator("#choice-checkbox label").innerText(),"");
    assert.equal(await p.locator("#choice-checkbox [role=alert]").innerText(),"Required choice");
    // Error status takes visual precedence; warning text stays available.
    assert.equal(await p.locator("#choice-checkbox [role=status]").innerText(),"Double check");
    assert.equal(await p.locator("#choice-checkbox .vq-inline-feedback .vq-error-icon").count(),1);
    assert.equal(await p.locator("#choice-checkbox .vq-warning-icon").count(),0);
    assert.match(await checkbox.getAttribute("aria-description"),/Required choice.*Double check.*Choice help/);
    await checkbox.click();
    await p.waitForFunction(()=>document.querySelector("#choice-checkbox-model").textContent==="true|false");
    assert.equal(await checkbox.evaluate(e=>e.indeterminate),false);
    assert.equal(await p.getByRole("switch",{name:"External choice name"}).count(),1);
    const visibleCheck=p.locator("#choice-labeled-checkbox label");
    assert.equal(await visibleCheck.locator("span").innerText(),"Visible checkbox");
    assert.equal(await visibleCheck.evaluate(e=>e.firstElementChild.tagName),"SPAN");
    // Plain by default, even for selected option. Boxed and vertical optional.
    const plain=p.locator("#choice-plain fieldset");
    assert.equal(await plain.evaluate(e=>e.getAttribute("aria-label")),"Plain choice");
    assert.equal(await plain.locator("legend").count(),0);
    for(const sel of ["#choice-checkbox .vq-check-label","#choice-switch .vq-check-label","#choice-plain .vq-radio-options"]) {
      assert.equal(await p.locator(sel).evaluate(e=>getComputedStyle(e).minHeight),"48px");
      assert.ok(await p.locator(sel).evaluate(e=>e.getBoundingClientRect().height>=48),sel+" height must apply");
    }
    assert.equal(await plain.locator(".vq-radio-option").first().evaluate(e=>getComputedStyle(e).borderTopWidth),"0px");
    assert.equal(await plain.locator(".vq-radio-option").first().evaluate(e=>getComputedStyle(e).backgroundColor),"rgba(0, 0, 0, 0)");
    const alpha=plain.getByRole("radio",{name:"Alpha"});
    await alpha.focus(); await alpha.press("ArrowRight");
    assert.equal(await plain.getByRole("radio",{name:"Beta"}).isChecked(),true);
    const boxed=p.locator("#choice-boxed fieldset");
    assert.equal(await boxed.locator(".choice-row").count(),3);
    assert.equal(await boxed.locator(".choice-row").first().evaluate(e=>getComputedStyle(e).borderTopWidth),"1px");
    assert.equal(await boxed.locator(".vq-radio-options").evaluate(e=>getComputedStyle(e).flexDirection),"column");
    assert.equal(await boxed.locator(".vq-radio-options").evaluate(e=>getComputedStyle(e).gap),"9px");
    const select=p.locator("#choice-select .vq-trigger");
    assert.equal(await select.getAttribute("aria-label"),"Single choice Alpha");
    assert.equal(await p.locator("#choice-select .vq-label").count(),0);
    assert.equal(await select.locator(".vq-caret").innerText(),"▾");
    assert.equal(await p.getByRole("button",{name:"Reset selection"}).count(),1);
    await select.click();
    const panel=p.locator("#choice-select .choice-panel");
    await panel.waitFor();
    await p.waitForFunction(()=>Math.abs(document.querySelector("#choice-select .vq-panel").getBoundingClientRect().width-260)<1);
    assert.equal(await panel.locator(".choice-list").evaluate(e=>getComputedStyle(e).gap),"8px");
    assert.equal(await panel.locator(".choice-option[aria-selected=true] b").innerText(),"★");
    assert.equal(await panel.locator("input").getAttribute("placeholder"),"Find choices");
    assert.equal(await select.getAttribute("aria-haspopup"),"listbox");
    const list=panel.getByRole("listbox");
    assert.equal(await select.getAttribute("aria-controls"),await list.getAttribute("id"));
    const optionA=list.getByRole("option",{name:"Alpha",exact:true}),optionB=list.getByRole("option",{name:"Beta",exact:true});
    assert.equal(await optionA.getAttribute("aria-selected"),"true");
    assert.equal(await list.getByRole("option",{name:"Disabled",exact:true}).getAttribute("aria-disabled"),"true");
    assert.equal(await list.locator('[role=option][tabindex="0"]').count(),1);
    const search=panel.locator("input");
    await search.press("ArrowDown");
    assert.equal(await optionA.evaluate(e=>document.activeElement===e),true);
    await optionA.press("End");
    assert.equal(await optionB.evaluate(e=>document.activeElement===e),true);
    await optionB.press("a");
    assert.equal(await optionA.evaluate(e=>document.activeElement===e),true);
    await optionA.press("ArrowUp");
    assert.equal(await optionB.evaluate(e=>document.activeElement===e),true);
    // Focus moves without selecting; Escape restores the trigger.
    assert.equal(await optionA.getAttribute("aria-selected"),"true");
    assert.equal(await optionB.getAttribute("aria-selected"),"false");
    await p.keyboard.press("Escape");
    await panel.waitFor({state:"detached"});
    assert.equal(await p.locator("#choice-expanded").innerText(),"OC");
    await select.evaluate(e=>e.ownerDocument.activeElement===e).then(v=>assert.equal(v,true));
    await p.locator("#choice-toggle-load").click();
    await select.click();
    assert.equal(await panel.getByRole("status").innerText(),"Waiting for choices");
    await p.keyboard.press("Escape");
    await p.locator("#choice-toggle-load").click();
    const defaultMulti=p.locator("#choice-multi-default .vq-trigger");
    await defaultMulti.click();
    const selected=p.locator("#choice-multi-default .vq-option[aria-selected=true]");
    await selected.first().waitFor();
    assert.equal(await selected.count(),2);
    const multiList=p.locator("#choice-multi-default").getByRole("listbox");
    assert.equal(await multiList.getAttribute("aria-multiselectable"),"true");
    assert.equal(await multiList.locator('[role=option][tabindex="0"]').count(),1);
    assert.equal(await defaultMulti.getAttribute("aria-controls"),await multiList.getAttribute("id"));
    await p.locator("#choice-multi-default").evaluate(e=>e.setAttribute("dir","rtl"));
    const multiAlpha=multiList.getByRole("option",{name:"Alpha",exact:true}),multiBeta=multiList.getByRole("option",{name:"Beta",exact:true});
    await multiAlpha.focus();await multiAlpha.press("ArrowDown");
    assert.equal(await multiBeta.evaluate(e=>document.activeElement===e),true);
    await multiBeta.press("Space");
    await p.waitForFunction(()=>document.querySelector('#choice-multi-default [data-choice-index="1"]').getAttribute('aria-selected')==='false');
    await multiBeta.press("Space");
    await p.waitForFunction(()=>document.querySelector('#choice-multi-default [data-choice-index="1"]').getAttribute('aria-selected')==='true');
    const boxes=await selected.evaluateAll(rows=>rows.map(e=>{const b=e.getBoundingClientRect();return {top:b.top,bottom:b.bottom};}));
    assert.ok(boxes[1].top-boxes[0].bottom>=3.9,"adjacent selected options must have a visible gap");
    await p.keyboard.press("Escape");
    const multi=p.locator("#choice-multi");
    assert.equal(await multi.locator(".vq-trigger .vq-caret").count(),0);
    assert.equal(await multi.locator(".vq-trigger").innerText(),"Alpha, Beta");
    assert.equal(await multi.locator(".choice-chip").count(),2);
    assert.equal(await multi.getByRole("button",{name:"Unselect Alpha"}).innerText(),"Alpha −");
    await p.locator("#choice-toggle-chips").click();
    await multi.locator(".vq-chips").waitFor({state:"detached"});
    assert.equal(await multi.locator(".vq-chips").count(),0);
    await multi.locator(".vq-trigger").click();
    await multi.getByRole("button",{name:"Select visible",exact:true}).waitFor();
    assert.equal(await multi.getByRole("button",{name:"Select visible",exact:true}).count(),1);
    await multi.getByRole("option",{name:"Alpha",exact:true}).click();
    await p.waitForFunction(()=>document.querySelector("#choice-multi-model").textContent==="b");
    await p.keyboard.press("Escape");
    await p.locator("#choice-toggle-chips").click();
    await multi.getByRole("button",{name:"Unselect Beta"}).click();
    await p.waitForFunction(()=>document.querySelector("#choice-multi-model").textContent==="");
    // An enabled selected option may be cleared, but disabled and off-page
    // selections survive user actions in all four Angular binding modes.
    for(const id of ['retained-direct','retained-reactive','retained-template','retained-signal']){
      const host=p.locator('#'+id);
      await host.scrollIntoViewIfNeeded();
      assert.equal(await host.getByRole('button',{name:'Disabled',exact:true}).isEnabled(),false);
      assert.equal(await host.getByRole('button',{name:'x',exact:true}).isEnabled(),false);
      assert.equal(await host.getByRole('button',{name:'Remove Alpha',exact:true}).isEnabled(),true);
      await host.getByRole('button',{name:'Clear',exact:true}).click();
      await p.waitForFunction(id=>document.querySelector('#'+id+' .vq-trigger')?.innerText.includes('2 selected'),id);
      assert.equal(await host.getByRole('button',{name:'Clear',exact:true}).isEnabled(),false);
      assert.deepEqual((await host.locator('.vq-chip').allTextContents()).map(x=>x.trim()),['Disabled','x']);
    }
    await p.waitForFunction(()=>document.querySelector('#retained-state')?.textContent==='c,x|c,x|c,x|c,x|1');
    // A rejecting CVA subscriber writes a fresh, logically equal array.
    // It must not emit accepted committed/cleared events.
    const rollback=p.locator('#retained-rollback');
    await rollback.getByRole('button',{name:'Clear',exact:true}).click();
    await p.waitForFunction(()=>document.querySelector('#retained-rollback .vq-trigger')?.innerText.includes('3 selected'));
    await p.waitForFunction(()=>document.querySelector('#rollback-clear-state')?.textContent==='a,c,x|0|0');
    await p.locator('#allow-rollback-clear').click();
    await rollback.getByRole('button',{name:'Clear',exact:true}).click();
    await p.waitForFunction(()=>document.querySelector('#rollback-clear-state')?.textContent==='c,x|1|1');
    const retained=p.locator('#retained-direct');
    await retained.locator('.vq-trigger').click();
    await retained.getByRole('button',{name:'Select matches'}).click();
    await p.waitForFunction(()=>document.querySelector('#retained-state')?.textContent.startsWith('c,x,a,b|'));
    await retained.getByRole('button',{name:'Select matches'}).click();
    await p.keyboard.press('Escape');
    await retained.getByRole('button',{name:'Clear',exact:true}).click();
    await p.waitForFunction(()=>document.querySelector('#retained-state')?.textContent==='c,x|c,x|c,x|c,x|2');
    await p.locator('#allow-unavailable').click();
    await retained.getByRole('button',{name:'Remove x',exact:true}).click();
    await p.waitForFunction(()=>document.querySelector('#retained-state')?.textContent==='c|c,x|c,x|c,x|2');
    await p.locator('#remote-page').click();
    for(const id of ['retained-reactive','retained-template','retained-signal']){
      const host=p.locator('#'+id);
      await host.getByRole('button',{name:'Remove Previously unavailable'}).click();
    }
    await p.waitForFunction(()=>document.querySelector('#retained-state')?.textContent==='c|c|c|c|2');
    await p.locator('#retained-reset').click();
    await p.waitForFunction(()=>document.querySelector('#retained-state')?.textContent==='||||2');
    // Closed selection trigger exposes its required/invalid/readonly state
    // in the accessibility tree (not only on the temporary popup listbox).
    const ax=await p.context().newCDPSession(p);
    await ax.send("DOM.enable");await ax.send("Accessibility.enable");
    const tree=await ax.send("DOM.getDocument");
    async function nodeFor(selector){
      const {nodeId}=await ax.send("DOM.querySelector",{nodeId:tree.root.nodeId,selector});
      const {nodes}=await ax.send("Accessibility.getPartialAXTree",{nodeId,fetchRelatives:false});
      return nodes[0];
    }
    const getProp=(node,name)=>node.properties?.find(prop=>prop.name===name)?.value?.value;
    for(const [id,label,placeholder] of [["choice-required-select","Deployment environment","Choose…"],["choice-required-multi","Deployment regions","Choose options…"]]){
      const trigger=p.locator("#"+id+" .vq-trigger");
      await p.waitForFunction(id=>document.querySelector("#"+id+" .vq-trigger").getAttribute("aria-labelledby")?.split(" ").length===2,id);
      let node=await nodeFor("#"+id+" .vq-trigger");
      assert.equal(node.role.value,"combobox");
      assert.equal(getProp(node,"required"),true);
      assert.equal(getProp(node,"expanded"),false);
      assert.equal(getProp(node,"invalid"),"true");
      assert.equal(node.name.value,label+" "+placeholder);
      await trigger.focus();await trigger.press("ArrowDown");
      const list=p.locator("#"+id).getByRole("listbox");await list.waitFor();
      assert.equal(await trigger.getAttribute("aria-controls"),await list.getAttribute("id"));
      const option=list.getByRole("option",{name:"Alpha",exact:true});await option.focus();await option.press("Enter");
      if(id.endsWith("multi"))await p.keyboard.press("Escape");
      await list.waitFor({state:"detached"});
      await p.waitForFunction(([id,label])=>document.querySelector("#"+id+" .vq-trigger").textContent.includes("Alpha"),[id,label]);
      node=await nodeFor("#"+id+" .vq-trigger");
      assert.equal(node.name.value,label+" Alpha");
      assert.equal(node.value?.value,"Alpha");
      assert.equal(getProp(node,"required"),true);
      assert.notEqual(getProp(node,"invalid"),"true");
      assert.equal(await trigger.evaluate(e=>e===document.activeElement),true);
    }
    await p.locator("#choice-readonly").click();
    for(const id of ["choice-required-select","choice-required-multi"]){
      const trigger=p.locator("#"+id+" .vq-trigger");
      await trigger.waitFor();
      await p.waitForFunction(id=>document.querySelector("#"+id+" .vq-trigger").getAttribute("aria-readonly")==="true",id);
      const node=await nodeFor("#"+id+" .vq-trigger");
      // Chromium exposes focusable/required/value here, but does not surface
      // a readonly AX property for its non-editable button combobox role.
      assert.equal(await trigger.getAttribute("aria-readonly"),"true");
      assert.equal(getProp(node,"focusable"),true);assert.notEqual(getProp(node,"disabled"),true);
      await trigger.focus();await trigger.press("ArrowDown");await trigger.press("Space");
      assert.equal(await p.locator("#"+id+" [role=listbox]").count(),0);
      assert.equal(await trigger.evaluate(e=>e===document.activeElement),true);
    }
    await p.locator("#choice-readonly").click();await p.locator("#choice-disabled").click();
    for(const id of ["choice-required-select","choice-required-multi"]){
      const trigger=p.locator("#"+id+" .vq-trigger");
      await p.waitForFunction(id=>document.querySelector("#"+id+" .vq-trigger").disabled,id);
      const node=await nodeFor("#"+id+" .vq-trigger");assert.equal(getProp(node,"disabled"),true);
      assert.equal(await trigger.isDisabled(),true);
    }
    assert.equal(await p.locator("#choice-required-model").innerText(),"a|a");
    await ax.detach();
    assert.deepEqual(errors,[]);
    await p.close();
    console.log("Choice customization and visual regressions passed at "+width+"px");
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
