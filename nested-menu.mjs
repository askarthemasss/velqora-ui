import {chromium} from 'playwright-core';import assert from 'node:assert/strict';import {createStaticTestServer} from './scripts/test-static-server.mjs';
const server=createStaticTestServer('dist/consumer-tests/browser');await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
try{for(const width of [320,1280])for(const dir of ['ltr','rtl']){
 const page=await browser.newPage({viewport:{width,height:850},hasTouch:width===320});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('#menu-fixture').evaluate((e,d)=>e.dir=d,dir);
 const menu=page.locator('#nested-menu'),trigger=menu.getByRole('button',{name:'Actions'});await trigger.focus();await page.keyboard.press('ArrowDown');const parent=menu.getByRole('menuitem',{name:'Export'});await parent.waitFor();assert.equal(await parent.getAttribute('aria-haspopup'),'menu');
 await page.keyboard.press(dir==='rtl'?'ArrowLeft':'ArrowRight');const child=menu.getByRole('menuitem',{name:'CSV'});await child.waitFor();await page.waitForFunction(()=>document.activeElement?.textContent?.trim()==='CSV');assert.equal(await menu.getByRole('menuitem',{name:'PDF'}).isDisabled(),true);
 await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('#menu-path')?.textContent==='export/csv');assert.equal(await child.isVisible(),true);
 await page.keyboard.press('Escape');await parent.waitFor();await page.waitForFunction(()=>document.activeElement?.getAttribute('data-menu-id')==='export');
 const check=menu.getByRole('menuitemcheckbox',{name:'Notifications'});await check.click();await page.waitForFunction(()=>document.querySelector('#nested-menu [role=menuitemcheckbox]')?.getAttribute('aria-checked')==='true');
 await page.keyboard.press('Escape');await menu.getByRole('menu').waitFor({state:'detached'});await page.waitForFunction(e=>e===document.activeElement,await trigger.elementHandle());assert.equal(await trigger.evaluate(e=>e===document.activeElement),true);
 assert.deepEqual(errors,[]);await page.close();
}console.log('Nested menu: 4 browser viewport/direction contexts, logical forward, child path, disabled leaf, checkbox and per-level Escape.');}finally{await browser.close();await new Promise(r=>server.close(r));}
