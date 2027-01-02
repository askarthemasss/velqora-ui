import {chromium} from 'playwright-core';import assert from 'node:assert/strict';import {createStaticTestServer} from './scripts/test-static-server.mjs';
const server=createStaticTestServer('dist/consumer-tests/browser');await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
try{for(const width of [320,1280])for(const dir of ['ltr','rtl']){
 const page=await browser.newPage({viewport:{width,height:850},hasTouch:width===320});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
 await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('#cascader-fixture').evaluate((e,d)=>e.dir=d,dir);
 const direct=page.locator('#cascade'),trigger=direct.getByRole('combobox');const text=async(id,value)=>page.waitForFunction(([id,v])=>document.querySelector(id)?.textContent===v,[id,value]);
 await trigger.focus();await trigger.press('ArrowDown');await direct.getByRole('option',{name:'Asia'}).waitFor();await page.waitForFunction(()=>document.activeElement?.textContent?.includes('Asia'));
 await page.keyboard.press(dir==='rtl'?'ArrowLeft':'ArrowRight');await direct.getByRole('option',{name:'India'}).waitFor();await page.waitForFunction(()=>document.activeElement?.textContent?.includes('India'));await page.keyboard.press('Enter');
 await direct.getByRole('option',{name:'Chennai'}).waitFor();assert.equal(await direct.getByRole('option',{name:'Restricted'}).isDisabled(),true);await direct.getByRole('option',{name:'Chennai'}).click();await text('#cascade-model','asia/india/chennai|');
 assert.match(await trigger.getAttribute('aria-label'),/Asia.*India.*Chennai/);
 await trigger.click();await direct.getByRole('option',{name:'Chennai'}).waitFor();await page.keyboard.press(dir==='rtl'?'ArrowRight':'ArrowLeft');await direct.getByRole('option',{name:'India'}).waitFor();
 await page.keyboard.press('Escape');await direct.getByRole('listbox').waitFor({state:'detached'});await direct.getByRole('button',{name:'Clear selection'}).click();await text('#cascade-model','|');
 await trigger.click();await direct.getByRole('option',{name:'Lazy'}).click();await text('#cascade-model','|lazy');await direct.getByRole('status').waitFor();
 await page.locator('#cascade-resolve').evaluate(e=>e.click());await direct.getByRole('option',{name:'Loaded item'}).click();await text('#cascade-model','lazy/new|lazy');
 assert.equal(await page.locator('#cascade-reactive-model').textContent(),'asia|false');await page.locator('#cascade-reset').click();await page.waitForFunction(()=>document.querySelector('#cascade-reactive-model')?.textContent==='|false');
 await trigger.click();await direct.getByRole('option',{name:'Loaded item'}).waitFor();await page.locator('#cascade-replace').evaluate(e=>e.click());await direct.getByRole('option',{name:'Other'}).click();await text('#cascade-model','other|lazy');
 assert.deepEqual(errors,[]);await page.close();
}console.log('Cascader: 4 actual 320/1280 LTR RTL flows, path selection and labels, logical level movement, disabled leaf, lazy load and invalid partial form state.');}finally{await browser.close();await new Promise(r=>server.close(r));}
