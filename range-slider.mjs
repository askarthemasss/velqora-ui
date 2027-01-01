import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {createStaticTestServer} from './scripts/test-static-server.mjs';
const server=createStaticTestServer('dist/consumer-tests/browser');
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
try{
 for(const width of [320,1280]) for(const direction of ['ltr','rtl']){
  const page=await browser.newPage({viewport:{width,height:800},hasTouch:width===320});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('#range-fixture').evaluate((e,d)=>e.dir=d,direction);
  const direct=page.locator('#range-direct');
  const lower=direct.getByRole('slider',{name:'Budget minimum'}),upper=direct.getByRole('slider',{name:'Budget maximum'});
  await lower.focus();await lower.press('End');
  await page.waitForFunction(()=>document.querySelector('#range-model').textContent==='80,80|1');
  assert.equal(await lower.inputValue(),'80');assert.equal(await upper.inputValue(),'80');
  await upper.focus();await upper.press('Home');
  assert.equal(await upper.inputValue(),'80','upper cannot cross lower');
  await lower.press('Home');await page.waitForFunction(()=>document.querySelector('#range-model').textContent==='0,80|2');
  const rail=direct.locator('.vq-range-rail');const r=await rail.boundingBox();
  await page.mouse.click(r.x+r.width*(direction==='rtl'?.8:.2),r.y+r.height/2);
  await page.waitForFunction(()=>document.querySelector('#range-model').textContent==='20,80|3');
  const reactive=page.locator('#range-reactive');
  await page.locator('#range-reject').click();await reactive.getByRole('slider',{name:'Reactive minimum'}).press('End');
  await page.waitForFunction(()=>document.querySelector('#range-reactive-model').textContent==='25,75|0');
  assert.equal(await reactive.getByRole('slider',{name:'Reactive minimum'}).inputValue(),'25');
  await page.locator('#range-reject').click();await reactive.getByRole('slider',{name:'Reactive minimum'}).press('Home');
  await page.waitForFunction(()=>document.querySelector('#range-reactive-model').textContent==='0,75|1');
  await page.locator('#range-reset').click();await page.waitForFunction(()=>document.querySelector('#range-reactive-model').textContent==='25,75|1');
  await page.locator('#range-signal').getByRole('slider',{name:'Signal maximum'}).press('Home');
  await page.waitForFunction(()=>document.querySelector('#range-signal-model').textContent==='25,25');
  const locked=page.locator('#range-locked').getByRole('slider',{name:'Locked minimum'});await locked.press('End');assert.equal(await locked.inputValue(),'20');
  await page.locator('#range-invalid').getByRole('alert').waitFor();
  const vertical=page.locator('#range-vertical'),verticalLower=vertical.getByRole('slider',{name:'Vertical budget minimum'}),verticalUpper=vertical.getByRole('slider',{name:'Vertical budget maximum'});assert.equal(await verticalLower.getAttribute('aria-orientation'),'vertical');assert.equal(await verticalLower.getAttribute('aria-valuetext'),'20 dollars');assert.equal(await vertical.locator('.vq-range-mark').count(),3);
  await verticalLower.focus();await verticalLower.press('ArrowUp');await page.waitForFunction(()=>document.querySelector('#range-vertical-model').textContent==='25,80');
  await verticalUpper.press('ArrowDown');await page.waitForFunction(()=>document.querySelector('#range-vertical-model').textContent==='25,75');
  const verticalRail=vertical.locator('.vq-range-rail'),vr=await verticalRail.boundingBox();assert.ok(vr.height>vr.width*8);await page.mouse.click(vr.x+vr.width/2,vr.y+vr.height*.6);await page.waitForFunction(()=>document.querySelector('#range-vertical-model').textContent==='40,75');
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Range slider: ordered values, native keyboard/track, rollback, Reactive/Signal, read-only, validation passed four viewport/direction cases.');
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
