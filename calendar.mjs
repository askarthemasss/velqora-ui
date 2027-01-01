import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { execFileSync } from 'node:child_process';
execFileSync('node_modules/.bin/ng',['build','calendar-tests'],{stdio:'inherit'});
const root=resolve('dist/calendar-tests/browser');
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost'),path=resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
 if(!path.startsWith(root+sep)){res.writeHead(404).end();return;}
 try{const data=await readFile(path);res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[extname(path)]??'application/octet-stream'});res.end(data);}
 catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser,passed=0;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
 for(const width of [320,390,1280])for(const colorScheme of ['light','dark']){
  const timezoneId=width===320?'Pacific/Kiritimati':width===390?'America/Los_Angeles':'Asia/Kolkata';
  const page=await browser.newPage({viewport:{width,height:844},colorScheme,timezoneId,reducedMotion:'reduce',hasTouch:width===320});
  page.setDefaultTimeout(6000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  const cal=page.getByRole('group',{name:'Appointment dates'});
  const day=(key)=>cal.locator('[data-key="'+key+'"]');
  const active=key=>page.waitForFunction(key=>document.activeElement?.getAttribute('data-key')===key,key);
  const value=v=>page.waitForFunction(v=>document.querySelector('#value')?.textContent===v,v);
  const month=v=>page.waitForFunction(v=>document.querySelector('#month')?.textContent===v,v);
  await cal.waitFor();
  assert.equal(await cal.getByRole('grid',{name:'February 2024'}).count(),1);
  assert.equal(await cal.getByRole('columnheader').first().getAttribute('aria-label'),'Monday');
  assert.equal(await cal.locator('[role=gridcell]').count(),42);
  assert.equal(await day('2024-02-29').getAttribute('data-selected'),'true');
  assert.equal(await day('2024-02-15').getAttribute('aria-disabled'),'true');
  assert.equal(await cal.locator('button.vq-calendar-day[tabindex="0"]').count(),1);
  const bounds=await day('2024-02-29').boundingBox();assert.ok(bounds.width>25&&bounds.height>=30);
  await day('2024-02-29').focus();
  await page.keyboard.press('ArrowRight');await month('2024-03');await active('2024-03-01');
  await value('2024-02-29'); // navigation doesn't select
  await page.keyboard.press('Enter');await value('2024-03-01');
  assert.equal(await page.locator('#events').textContent(),'1');
  await page.keyboard.press('PageUp');await month('2024-02');await active('2024-02-01');
  await page.keyboard.press('End');await active('2024-02-04'); // en-GB Sunday = week end
  await page.keyboard.press('Home');await month('2024-01');await active('2024-01-29');
  assert.equal(await cal.getByRole('button',{name:'Previous month'}).isDisabled(),true);
  assert.equal(await day('2024-01-09').getAttribute('aria-disabled'),'true');
  await day('2024-01-09').focus();await page.keyboard.press('Enter');await value('2024-03-01');
  // Leap-year PageDown with Shift: 2024-02-29 clamps to 2025-02-28.
  await cal.getByRole('button',{name:'Next month'}).click();await month('2024-02');
  await day('2024-02-29').focus();await page.keyboard.press('Shift+PageDown');await month('2025-02');await active('2025-02-28');
  await page.keyboard.press('Enter');await value('2025-02-28');
  await page.keyboard.press('PageDown');await month('2025-03');await active('2025-03-15');
  assert.equal(await cal.getByRole('button',{name:'Next month'}).isDisabled(),true);
  await cal.locator('.vq-calendar-period').click();
  await cal.getByRole('button',{name:'2024',exact:true}).waitFor();
  await cal.getByRole('button',{name:'2024',exact:true}).click();
  await cal.getByRole('button',{name:'February 2024',exact:true}).waitFor();
  await cal.getByRole('button',{name:'February 2024',exact:true}).click();await month('2024-02');
  await active('2024-02-28');await value('2025-02-28');
  await day('2024-02-14').click();await value('2024-02-14');
  await cal.getByRole('button',{name:'Clear',exact:true}).click();await value('');
  await page.locator('#disable').click();await page.waitForFunction(()=>document.querySelector('#calendar section')?.getAttribute('aria-disabled')==='true');
  assert.equal(await cal.locator('button.vq-calendar-day[tabindex="0"]').count(),0);
  await page.locator('#before').focus();await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement?.id),'after');
  const range=page.getByRole('group',{name:'Stay dates'}),rday=key=>range.locator('[data-key="'+key+'"]');
  const rangeValue=v=>page.waitForFunction(v=>document.querySelector('#range-value')?.textContent===v,v);
  await rday('2024-02-12').click();await rangeValue('2024-02-12|');
  await rday('2024-02-15').click({force:true});await rangeValue('2024-02-12|');
  await rday('2024-02-18').click();await page.waitForFunction(()=>document.querySelector('#rejected')?.textContent==='1');
  await rangeValue('2024-02-12|');assert.match(await range.getByRole('status').textContent(),/unavailable/);
  await rday('2024-02-14').click();await rangeValue('2024-02-12|2024-02-14');
  assert.equal(await range.locator('[role=gridcell][aria-selected=true]').count(),3);
  assert.equal(await range.locator('[data-key="2024-02-13"]').getAttribute('data-selected'),'true');
  assert.equal(await range.getByRole('grid').getAttribute('aria-multiselectable'),'true');
  if(process.env.CALENDAR_SCREENSHOT_DIR)await range.screenshot({path:resolve(process.env.CALENDAR_SCREENSHOT_DIR,'range-'+width+'-'+colorScheme+'.png')});
  await rday('2024-02-20').click();await rangeValue('2024-02-20|');
  await rday('2024-02-17').click();await rangeValue('2024-02-17|2024-02-20');
  await range.getByRole('button',{name:'Clear',exact:true}).click();await rangeValue('|');
  assert.equal(await range.locator('[data-adjacent=true]').count(),0);
  const rtl=page.getByRole('group',{name:'RTL calendar'});
  await rtl.locator('[data-key="2024-02-20"]').focus();
  await page.keyboard.press('ArrowLeft');await active('2024-02-21');
  await page.keyboard.press('ArrowRight');await active('2024-02-20');
  const custom=page.getByRole('group',{name:'Custom calendar'});
  assert.equal(await custom.locator('button.vq-calendar-day strong').count(),12);
  assert.equal(await custom.locator('button.vq-calendar-day small').first().textContent(),'year');
  await custom.getByRole('button',{name:'February 2024',exact:true}).click();
  await custom.getByRole('columnheader').first().waitFor();
  assert.equal(await custom.getByRole('columnheader').first().getAttribute('aria-label'),'Wednesday');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'calendar must not overflow viewport');
  assert.deepEqual(errors,[]);
  passed++;await page.close();
 }
 console.log('Calendar scenarios passed:',passed,'(320/390/1280 × light/dark, 3 time zones)');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
