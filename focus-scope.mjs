import {chromium} from 'playwright-core';import assert from 'node:assert/strict';import {createStaticTestServer} from './scripts/test-static-server.mjs';
const server=createStaticTestServer('dist/consumer-tests/browser');await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
try{for(const width of [320,1280])for(const dir of ['ltr','rtl']){
 const page=await browser.newPage({viewport:{width,height:850},hasTouch:width===320});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
 await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('#scope-fixture').evaluate((e,d)=>e.dir=d,dir);
 await page.locator('#scope-launch').click();await page.waitForFunction(()=>document.activeElement?.id==='scope-first');
 await page.locator('#inner-scope-launch').click();await page.waitForFunction(()=>document.activeElement?.id==='inner-first');
 await page.keyboard.press('Shift+Tab');await page.waitForFunction(()=>document.activeElement?.id==='inner-last');
 await page.keyboard.press('Tab');await page.waitForFunction(()=>document.activeElement?.id==='inner-first');
 await page.keyboard.press('Escape');await page.waitForFunction(()=>document.querySelector('#scope-model')?.textContent==='true|false'&&document.activeElement?.id==='inner-scope-launch');
 await page.keyboard.press('Escape');await page.waitForFunction(()=>document.querySelector('#scope-model')?.textContent==='false|false'&&document.activeElement?.id==='scope-launch');
 assert.deepEqual(errors,[]);await page.close();
}console.log('Focus scope: four real 320/1280 LTR RTL cases, nested Tab/Escape restore and inherited disabled skip.');}
finally{await browser.close();await new Promise(r=>server.close(r));}
