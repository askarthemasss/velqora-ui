import {chromium} from 'playwright-core';import assert from 'node:assert/strict';import {createStaticTestServer} from './scripts/test-static-server.mjs';
const server=createStaticTestServer('dist/consumer-tests/browser');await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
try{for(const width of [320,1280]){
 const page=await browser.newPage({viewport:{width,height:850},hasTouch:width===320});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
 await page.goto('http://127.0.0.1:'+server.address().port);
 const text=async(id,expected)=>page.waitForFunction(([id,v])=>document.querySelector(id)?.textContent===v,[id,expected]);
 await page.locator('#notice-queue').click();await text('#notice-count','2');
 const snack=page.locator('#notice-fixture .vq-snack');await snack.waitFor();assert.equal(await snack.count(),1);assert.match(await snack.innerText(),/First/);
 await snack.getByRole('button',{name:'Undo'}).click();await text('#notice-results','action');await text('#notice-count','1');await page.waitForFunction(()=>document.querySelector('#notice-fixture .vq-snack')?.textContent?.includes('Second'));
 await snack.getByRole('button',{name:'Dismiss notification'}).click();await text('#notice-results','action,dismissed');await snack.waitFor({state:'detached'});
 await page.locator('#notice-queue').click();await text('#notice-count','2');
 await page.locator('#notice-switch').click();await page.locator('#host-b .vq-snack').waitFor();await page.locator('#host-a .vq-snack').waitFor({state:'detached'});assert.equal(await snack.count(),1);
 await page.locator('#notice-cancel').click();await text('#notice-results','action,dismissed,cancelled');
 await page.locator('#notice-clear').click();await text('#notice-results','action,dismissed,cancelled,cancelled');await text('#notice-count','0');
 await page.locator('#notice-overflow').click();await text('#notice-count','50');await page.waitForFunction(()=>document.querySelector('#notice-results')?.textContent?.endsWith('overflow'));
 await page.locator('#notice-clear').click();await text('#notice-count','0');
 assert.deepEqual(errors,[]);await page.close();
}console.log('Notification queue: FIFO, exactly-once action/dismiss/cancel, 50-item limit and host transfer passed desktop/touch.');}
finally{await browser.close();await new Promise(r=>server.close(r));}
