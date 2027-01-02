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
 const single=page.locator('#single-selection'),a=single.getByRole('radio',{name:/Alpha/}),b=single.getByRole('radio',{name:/Beta/});await a.waitFor();assert.equal(await a.isChecked(),true);assert.equal(await single.getByRole('checkbox',{name:'Select all'}).count(),0);await a.focus();await a.press('ArrowDown');await text('#single-state','b|true|1');assert.equal(await b.isChecked(),true);assert.equal(await a.isChecked(),false);assert.equal(await single.locator('.test-single-template').filter({hasText:'Beta / Chosen'}).count(),1);await page.locator('#single-protected').click();await text('#single-state','d|true|1');await single.locator('.vq-protected-selection').waitFor();assert.match(await single.locator('.vq-protected-selection').innerText(),/unavailable or locked/);assert.equal(await b.isDisabled(),true);await page.locator('#single-unknown').click();await text('#single-state','unknown|true|1');assert.equal(await a.isDisabled(),true);await page.locator('#single-reset').click();await text('#single-state','|false|1');await single.getByRole('alert').waitFor();await a.check();await text('#single-state','a|true|2');await page.locator('#single-reject').click();await b.click();await text('#single-state','a|true|2');await page.waitForFunction(()=>document.querySelector('#single-selection input[value=a]')?.checked&&!document.querySelector('#single-selection input[value=b]')?.checked);assert.equal(await a.isChecked(),true);
 const master=list.getByRole('checkbox',{name:'Select all'});assert.equal(await master.evaluate(e=>e.indeterminate),true);
 await list.getByRole('checkbox',{name:/Beta/}).check();await text('#selection-model','a,d,missing,b');
 await master.uncheck();await text('#selection-model','d,missing');assert.equal(await list.getByRole('checkbox',{name:'Disabled'}).isChecked(),true);
 const tb=toggle.getByRole('checkbox',{name:/Beta/});await tb.focus();await tb.press('Space');await text('#multi-toggle-model','a,b');
 assert.equal(await tb.isChecked(),true);assert.equal(await toggle.getByRole('checkbox',{name:'Disabled'}).isDisabled(),true);
 await page.locator('#toggle-reset').click();await text('#multi-toggle-model','a');assert.equal(await tb.isChecked(),false);
 assert.deepEqual(errors,[]);await page.close();
}console.log('Selection list and multi-toggle: 4 browser viewport/direction contexts, native state, disabled protection and Reactive reset.');}finally{await browser.close();await new Promise(r=>server.close(r));}
