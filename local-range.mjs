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
  const shared=page.locator('#shared-range'),rangeButton=shared.getByRole('button',{name:'Choose date range'});await rangeButton.click();const calendar=shared.locator('vq-calendar');await calendar.getByRole('grid').waitFor();assert.equal(await calendar.getByRole('columnheader').first().getAttribute('aria-label'),'Monday');
  await calendar.locator('[data-key="2026-12-29"]').click();await calendar.locator('[data-key="2026-12-29"][data-start=true]').waitFor({state:'attached'});assert.equal(await calendar.locator('[data-key="2026-12-30"]').getAttribute('aria-disabled'),'true');await calendar.locator('[data-key="2026-12-30"]').click({force:true});assert.equal(await shared.getByRole('button',{name:'Apply range'}).isDisabled(),true);await calendar.locator('[data-key="2026-12-31"]').click();await calendar.getByRole('status').filter({hasText:'This date range is unavailable.'}).waitFor();assert.equal(await shared.getByRole('button',{name:'Apply range'}).isDisabled(),true);
  await calendar.getByRole('button',{name:'Next month'}).click();await calendar.locator('[data-key="2027-01-02"][data-adjacent=false]').click();await text('#shared-model','2026-12-28,2026-12-31');await shared.getByRole('button',{name:'Apply range'}).click();await text('#shared-model','2026-12-29,2027-01-02');await page.waitForFunction(el=>document.activeElement===el,await rangeButton.elementHandle());assert.equal(await rangeButton.evaluate(e=>e===document.activeElement),true);
  await rangeButton.click();await calendar.getByRole('grid').waitFor();await page.keyboard.press('Escape');await calendar.getByRole('grid').waitFor({state:'detached'});await text('#shared-model','2026-12-29,2027-01-02');
  const policyDate=page.locator('#policy-date'),dateInput=policyDate.getByRole('textbox');await dateInput.fill('2026-12-30');await dateInput.press('Tab');await policyDate.getByRole('alert').waitFor();assert.match(await policyDate.getByRole('alert').innerText(),/available date/);await text('#policy-date-model','2026-12-29');
  await dateInput.fill('2026-12-31');await dateInput.press('Tab');await text('#policy-date-model','2026-12-31');
  const policyTime=page.locator('#policy-time'),timeInput=policyTime.getByRole('textbox');await policyTime.locator('.vq-suffix').click();const hour=policyTime.getByLabel('Hour'),minute=policyTime.getByLabel('Minute');await hour.waitFor();assert.equal(await hour.locator('option[value="09"]').isDisabled(),true);assert.equal(await hour.locator('option[value="10"]').textContent(),'10 AM');await hour.selectOption('10');await minute.locator('option[value="30"]:disabled').waitFor({state:'attached'});await minute.locator('option[value="45"]:not(:disabled)').waitFor({state:'attached'});assert.equal(await minute.locator('option[value="30"]').isDisabled(),true);assert.equal(await minute.locator('option[value="45"]').isDisabled(),false);await minute.selectOption('45');await policyTime.getByRole('button',{name:'Apply'}).click();await text('#policy-time-model','10:45');
  await timeInput.fill('10:30');await timeInput.press('Tab');await policyTime.getByRole('alert').waitFor();assert.match(await policyTime.getByRole('alert').innerText(),/available time/);await text('#policy-time-model','10:45');
  const nullable=page.locator('#nullable-controls');
  await nullable.locator('#nullable-reset').click();await text('#nullable-state','true|true|true|true|true|true|true|true');
  for(const editor of await nullable.locator('#nullable-date input,#nullable-time input').all())assert.equal(await editor.inputValue(),'');
  await nullable.locator('#nullable-required').click();await text('#nullable-state','true|true|true|true|false|false|false|false');
  await nullable.locator('#nullable-required').click();await text('#nullable-state','true|true|true|true|true|true|true|true');
  await nullable.locator('#nullable-date').getByRole('button',{name:'Choose date range'}).click();
  const nullCalendar=nullable.locator('#nullable-date vq-calendar');await nullCalendar.getByRole('grid').waitFor();
  const days=nullCalendar.locator('[data-key][data-adjacent="false"]:not([aria-disabled="true"])');await days.first().click();await days.nth(1).click();
  await nullable.locator('#nullable-date').getByRole('button',{name:'Apply range'}).click();await text('#nullable-state','true|false|true|true|true|true|true|true');
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Date/time ranges: 4 browser viewport/direction cases, paired validation, local values, overnight policy, Reactive reset and Signal Forms.');
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
