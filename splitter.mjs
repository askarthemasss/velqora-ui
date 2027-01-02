import {chromium} from 'playwright-core';import assert from 'node:assert/strict';import {createStaticTestServer} from './scripts/test-static-server.mjs';
const server=createStaticTestServer('dist/consumer-tests/browser');await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
try{for(const width of [320,1280])for(const dir of ['ltr','rtl']){
 const page=await browser.newPage({viewport:{width,height:850},hasTouch:width===320});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
 await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('#splitter-fixture').evaluate((e,d)=>e.dir=d,dir);
 const split=page.locator('#splitter'),handle=split.getByRole('separator');await handle.scrollIntoViewIfNeeded();await handle.focus();await page.keyboard.press(dir==='rtl'?'ArrowLeft':'ArrowRight');await page.waitForFunction(()=>document.querySelector('#split-model')?.textContent==='52|none');
 const grip=await handle.boundingBox();const root=await split.boundingBox();const start={x:grip.x+grip.width/2,y:grip.y+grip.height/2},end={x:root.x+root.width*(dir==='rtl'?.25:.75),y:start.y};
 if(width===320){const cdp=await page.context().newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:start.x,y:start.y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:end.x,y:end.y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();}
 else{await page.mouse.move(start.x,start.y);await page.mouse.down();await page.mouse.move(end.x,end.y,{steps:5});await page.mouse.up();}
 await page.waitForFunction(()=>Number(document.querySelector('#splitter [role=separator]')?.getAttribute('aria-valuenow'))>60);
 await handle.focus();await handle.press('Home');await page.waitForFunction(()=>document.querySelector('#split-model')?.textContent?.endsWith('|start'));assert.equal(await split.locator('section').first().evaluate(e=>e.hidden),true);assert.equal(await handle.getAttribute('aria-valuenow'),'0');
 await handle.press('End');await page.waitForFunction(()=>document.querySelector('#split-model')?.textContent?.endsWith('|end'));assert.equal(await split.locator('section').last().evaluate(e=>e.hidden),true);assert.equal(await handle.getAttribute('aria-valuenow'),'100');
 await handle.press(dir==='rtl'?'ArrowRight':'ArrowLeft');await page.waitForFunction(()=>document.querySelector('#split-model')?.textContent==='80|none');
 assert.deepEqual(errors,[]);await page.close();
}console.log('Splitter: four real 320/1280 LTR RTL cases, physical touch/mouse capture drag, ARIA, logical arrow and collapse.');}
finally{await browser.close();await new Promise(r=>server.close(r));}
