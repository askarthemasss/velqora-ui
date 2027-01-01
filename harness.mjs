import {chromium} from 'playwright-core';import assert from 'node:assert/strict';import {createStaticTestServer} from './scripts/test-static-server.mjs';import {transformSync} from 'esbuild';import {readFileSync} from 'node:fs';
const harnessSource=transformSync(readFileSync('lib/harness.ts','utf8'),{loader:'ts',format:'esm'}).code;
const {VqHarnessLoader}=await import('data:text/javascript;base64,'+Buffer.from(harnessSource).toString('base64'));
const server=createStaticTestServer('dist/consumer-tests/browser');await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
const adapter={
 query:(root,selector)=>root.locator(selector).all(),
 text:node=>node.innerText(),
 attribute:(node,name)=>node.getAttribute(name),
 property:(node,name)=>node.evaluate((el,n)=>el[n],name),
 click:node=>node.click(),focus:node=>node.focus(),fill:(node,value)=>node.fill(value),press:(node,key)=>node.press(key),rootFor:async node=>node.page().locator('body')
};
try{for(const width of [320,1280]){
 const page=await browser.newPage({viewport:{width,height:850},hasTouch:width===320});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port);
 const loader=new VqHarnessLoader(page.locator('test-consumer'),adapter);
 const field=await loader.field('#name');assert.equal(await field.isReadOnly(),true);await page.locator('#toggle-lock').click();await page.waitForFunction(()=>!document.querySelector('#name input')?.readOnly);await field.setValue('Harness');await page.waitForFunction(()=>document.querySelector('#signal-model')?.textContent?.split('|')[0]==='Harness');assert.equal(await field.value(),'Harness');assert.equal(await field.isDisabled(),false);await field.press('End');await field.press('Backspace');await page.waitForFunction(()=>document.querySelector('#signal-model')?.textContent?.split('|')[0]==='Harnes');assert.equal(await field.value(),'Harnes');
 const locked=await loader.field('#explicit-ro');await assert.rejects(()=>locked.setValue('no'),/read-only/);
 const choice=await loader.choice('#select');await choice.open();await page.locator('#select [role="combobox"][aria-expanded=true]').waitFor();const options=await choice.options();assert.ok(options.some(o=>o.text.includes('Beta')&&!o.disabled));await choice.choose('Beta');await page.waitForFunction(()=>document.querySelector('#signal-model')?.textContent?.split('|')[3]==='b');await page.locator('#select [role="combobox"][aria-expanded=false]').waitFor();assert.equal(await choice.isExpanded(),false);
 const picker=await loader.picker('#custom-date');await picker.open();await page.locator('#custom-date [role=grid]').waitFor();const day=await page.locator('#custom-date [role=gridcell] button:not(:disabled)').nth(1).getAttribute('aria-label');await picker.chooseDate(day);await page.waitForFunction(()=>document.querySelector('#date-control-state')?.textContent?.split('|')[0]==='2026-02-03'&&document.querySelector('#custom-date input')?.value==='2026-02-03');await page.locator('#custom-date [role=grid]').waitFor({state:'hidden'});assert.equal(await picker.value(),'2026-02-03');
 const modal=await loader.dialog('#picker-dialog');await modal.open();await page.locator('#picker-dialog dialog[open]').waitFor();assert.equal(await modal.label(),'Edit');await modal.dismiss();await page.locator('#picker-dialog dialog').waitFor({state:'hidden'});await modal.open();await page.locator('#picker-dialog dialog[open]').waitFor();await modal.escape();await page.locator('#picker-dialog dialog').waitFor({state:'hidden'});
 const button=await loader.button('#normal');assert.equal(await button.isDisabled(),false);await button.click();
 await assert.rejects(()=>loader.one('#does-not-exist'),/found 0/);
 assert.deepEqual(errors,[]);await page.close();
}console.log('Public harness: actual independent Playwright adapter, field typing/keyboard, disabled guard, select query/choose, custom date, dialog and button in 2 viewports.');}
catch(error){console.error('Harness test failed:',error.message);process.exitCode=1;}finally{await browser.close();await new Promise(r=>server.close(r));}
