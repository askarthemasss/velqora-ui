import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {createStaticTestServer} from './scripts/test-static-server.mjs';
const server=createStaticTestServer('dist/consumer-tests/browser');await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
try{for(const width of [320,1280])for(const dir of ['ltr','rtl']){
 const page=await browser.newPage({viewport:{width,height:850},hasTouch:width===320});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('#selection-fixture').evaluate((e,d)=>e.dir=d,dir);
 const list=page.locator('#selection-list'),toggle=page.locator('#multi-toggle');
 assert.equal(await list.locator('fieldset').getAttribute('data-presentation'),'list');assert.equal(await toggle.locator('fieldset').getAttribute('data-presentation'),'toggle');
 const text=async(id,expected)=>page.waitForFunction(([id,v])=>document.querySelector(id)?.textContent===v,[id,expected]);
 const master=list.getByRole('checkbox',{name:'Select all'});assert.equal(await master.evaluate(e=>e.indeterminate),true);
 await list.getByRole('checkbox',{name:/Beta/}).check();await text('#selection-model','a,d,missing,b');
 await master.uncheck();await text('#selection-model','d,missing');assert.equal(await list.getByRole('checkbox',{name:'Disabled'}).isChecked(),true);
 const tb=toggle.getByRole('checkbox',{name:/Beta/});await tb.focus();await tb.press('Space');await text('#multi-toggle-model','a,b');
 assert.equal(await tb.isChecked(),true);assert.equal(await toggle.getByRole('checkbox',{name:'Disabled'}).isDisabled(),true);
 await page.locator('#toggle-reset').click();await text('#multi-toggle-model','a');assert.equal(await tb.isChecked(),false);
 assert.deepEqual(errors,[]);await page.close();
}console.log('Selection list and multi-toggle: 4 browser viewport/direction contexts, native state, disabled protection and Reactive reset.');}finally{await browser.close();await new Promise(r=>server.close(r));}
