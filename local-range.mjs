import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {createStaticTestServer} from './scripts/test-static-server.mjs';
const server=createStaticTestServer('dist/consumer-tests/browser');
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
try {
 for(const width of [320,1280]) for(const dir of ['ltr','rtl']){
  const page=await browser.newPage({viewport:{width,height:850},hasTouch:width===320});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('#local-range-fixture').evaluate((e,d)=>e.dir=d,dir);
  const text=async(id,value)=>page.waitForFunction(([id,v])=>document.querySelector(id)?.textContent===v,[id,value]);
  const direct=page.locator('#date-range');const start=direct.getByRole('textbox',{name:'Check in'}),end=direct.getByRole('textbox',{name:'Check out'});
  await start.fill('2026-12-30');await start.press('Tab');await text('#date-range-model','2026-12-30,2026-12-31|1');
  await end.fill('2026-12-29');await end.press('Tab');await direct.getByRole('alert').waitFor();assert.match(await direct.getByRole('alert').innerText(),/Start must not/);
  await end.fill('2027-01-02');await end.press('Tab');await text('#date-range-model','2026-12-30,2027-01-02|3');await direct.getByRole('alert').waitFor({state:'detached'});
  const time=page.locator('#time-range');await time.getByRole('alert').waitFor();await page.locator('#allow-overnight').click();await time.getByRole('alert').waitFor({state:'detached'});await text('#time-range-model','22:00,06:00');
  const reactive=page.locator('#reactive-range'),reactiveEnd=reactive.getByRole('textbox',{name:'End'});await reactiveEnd.fill('invalid');await reactiveEnd.press('Tab');await page.waitForFunction(()=>document.querySelector('#reactive-range-model')?.textContent?.endsWith('|false'));
  await page.locator('#reset-date-range').click();await text('#reactive-range-model','2026-12-28,2026-12-31|true');assert.equal(await reactiveEnd.inputValue(),'2026-12-31');
  const sf=page.locator('#sf-time-range').getByRole('textbox',{name:'Start'});await sf.fill('10:00');await sf.press('Tab');await text('#sf-time-model','10:00,17:00');
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Date/time ranges: 4 browser viewport/direction cases, paired validation, local values, overnight policy, Reactive reset and Signal Forms.');
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
