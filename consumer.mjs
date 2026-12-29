import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {execFileSync} from 'node:child_process';
execFileSync('node_modules/.bin/ng',['build','consumer-tests'],{stdio:'inherit'});
const root=resolve('dist/consumer-tests/browser');
const server=createServer(async(req,res)=>{
 const path=resolve(root,'.'+(req.url==='/'?'/index.html':req.url));
 if(!path.startsWith(root+sep)){res.writeHead(404).end();return;}
 try {const data=await readFile(path);res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[extname(path)]??'application/octet-stream'}).end(data);}
 catch {res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try {
 browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
 const page=await browser.newPage();const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(12000);
 await page.goto('http://127.0.0.1:'+server.address().port);
 await page.locator('#name input').waitFor();
 const click=id=>page.locator(id).click();
 const text=id=>page.locator(id).textContent();
 const value=id=>page.locator(id).inputValue();
 const checked=id=>page.locator(id).isChecked();
 const expectText=async(id,v)=>page.waitForFunction(([id,v])=>document.querySelector(id)?.textContent===v,[id,v]);
 const initial='Keep|false|false|a|a|a|Keep textarea|3|3|+91123';
 await expectText('#signal-model',initial);
 for(const selector of ['#name input','#area textarea','#number input','#tel input','#explicit-ro input']){
  assert.equal(await page.locator(selector).evaluate(e=>e.readOnly),true);
  assert.equal(await page.locator(selector).isDisabled(),false);
 }
 await page.locator('#name input').press('End');await page.locator('#name input').press('X');
 for(const id of ['#check input','#switch input','#radio input[value=b]','#select .vq-trigger','#multi .vq-trigger']){
  await page.locator(id).click({force:true});
  await page.locator(id).press('Space');
 }
 await page.locator('#slider input').press('ArrowRight');
 assert.equal(await value('#name input'),'Keep');
 assert.equal(await checked('#check input'),false);assert.equal(await checked('#switch input'),false);
 assert.equal(await checked('#radio input[value=a]'),true);
 assert.equal(await page.locator('#select .vq-panel,#multi .vq-panel').count(),0);
 assert.equal(await text('#signal-model'),initial);
 await click('#model-update');
 await expectText('#signal-model','Server|true|true|b|b|b|Server textarea|9|7|+44777');
 assert.equal(await value('#name input'),'Server');assert.equal(await checked('#check input'),true);assert.equal(await checked('#switch input'),true);
 assert.equal(await checked('#radio input[value=b]'),true);
 // Programmatic focus is on the inner real field, not the host/label.
 for(const [button,target] of [['#focus-name','#name input'],['#focus-check','#check input'],['#focus-switch','#switch input'],['#focus-radio','#radio input[value=b]'],['#focus-select','#select .vq-trigger'],['#focus-area','#area textarea'],['#focus-tel','#tel input']]){
  await click(button);await page.waitForFunction(sel=>document.activeElement===document.querySelector(sel),target);
 }
 await click('#toggle-disable');await click('#focus-name');
 assert.equal(await page.locator('#focus-name').evaluate(e=>document.activeElement===e),true);
 await click('#toggle-disable');await click('#toggle-lock');
 await page.locator('#name input').fill('Editable');await page.locator('#check input').click();await page.locator('#switch input').press('Space');
 await expectText('#signal-model','Editable|false|false|b|b|b|Server textarea|9|7|+44777');
 // Locking an already open chooser hides it and unlocking does not reopen it.
 await page.locator('#select .vq-trigger').click();await page.locator('#select .vq-panel').waitFor();
 await click('#toggle-lock');await page.locator('#select .vq-panel').waitFor({state:'hidden'});
 await click('#toggle-lock');assert.equal(await page.locator('#select .vq-panel').count(),0);
 // Retain standard CVA-based reactive validators, touched, reset and disabled.
 await page.locator('#classic-required input').fill('');
 await page.locator('#rollback-input input').focus();
 await expectText('#classic-required-state','|true|true|false');
 await click('#classic-reset');await expectText('#classic-required-state','initial|false|false|false');
 assert.equal(await value('#classic-required input'),'initial');
 await click('#classic-disable');await expectText('#classic-required-state','initial|false|false|true');
 assert.equal(await page.locator('#classic-required input').isDisabled(),true);
 // Focus host itself is never in sequential tab order.
 assert.equal(await page.locator('#name').evaluate(e=>e.tabIndex),-1);
 await page.locator('#name input').focus();await page.keyboard.press('Tab');
 assert.equal(await page.locator('#check input').evaluate(e=>document.activeElement===e),true);
 // Check no duplicate callback and actual native rollback.
 await page.locator('#rollback-input input').fill('bad');
 await page.locator('#rollback-check input').click();
 await page.locator('#rollback-switch input').press('Space');
 await page.locator('#rollback-area textarea').fill('bad-area');
 await page.locator('#rollback-radio input[value=b]').click();
 await expectText('#classic-model','safe|false|false|safe-area|a|5');
 assert.equal(await value('#rollback-input input'),'safe');assert.equal(await checked('#rollback-check input'),false);
 assert.equal(await checked('#rollback-switch input'),false);assert.equal(await value('#rollback-area textarea'),'safe-area');
 assert.equal(await checked('#rollback-radio input[value=a]'),true);assert.equal(await checked('#rollback-radio input[value=b]'),false);
 await page.locator('#direct input').fill('changed');await page.locator('#ngmodel input').fill('ngmodel changed');
 await expectText('#other-model','changed|ngmodel changed');
 // Seconds fallback uses the valid native editor; minute grid still supports cross-midnight.
 await page.getByRole('button',{name:'Open native time picker'}).waitFor();
 assert.equal(await page.locator('#second-grid input').evaluate(e=>e.validity.valid),true);
 await page.locator('#second-grid input').fill('09:02:30');
 await expectText('#second-model','09:02:30');
 assert.equal(await page.locator('#second-grid input').evaluate(e=>e.validity.valid),true);
 await page.locator('#minute-grid button[aria-label="Open time selector"]').click();
 await page.locator('#minute-grid button[aria-label="Hour 00"]').click();
 assert.equal(await page.locator('#minute-grid button[aria-label="Minute 15"]').isDisabled(),true);
 await page.locator('#minute-grid button[aria-label="Minute 30"]').click();
 await expectText('#minute-model','00:30');
 // Static and bound tabindex do not create an extra host stop.
 await page.locator('#before').focus();await page.keyboard.press('Tab');
 assert.equal(await page.locator('#normal button').evaluate(e=>document.activeElement===e),true);
 await page.keyboard.press('Tab');assert.equal(await page.locator('#after').evaluate(e=>document.activeElement===e),true);
 await click('#toggle-tab');
 await page.waitForFunction(()=>document.querySelector('#bound-skip button')?.tabIndex===0);
 assert.equal(await page.locator('#bound-skip').evaluate(e=>e.hasAttribute('tabindex')),false);
 await page.locator('#before').focus();await page.keyboard.press('Tab');await page.keyboard.press('Tab');
 assert.equal(await page.locator('#bound-skip button').evaluate(e=>document.activeElement===e),true);
 await page.keyboard.press('Tab');assert.equal(await page.locator('#after').evaluate(e=>document.activeElement===e),true);
 // Externally supplied values affect display only; never echo correction.
 for(const [button,row,pager] of [['#nan','Alpha','1 / 3'],['#inf','Alpha','1 / 3'],['#neg-inf','Alpha','1 / 3'],['#fraction','Beta','2 / 3'],['#large','Gamma','3 / 3']]){
  await click(button);
  await expectText('#table tbody tr',row);
  await expectText('#table vq-pagination small',pager);
 }
 await click('#size-inf');await page.waitForFunction(()=>document.querySelectorAll('#table tbody tr').length===3);assert.equal(await page.locator('#table vq-pagination').count(),0);
 await click('#size-fraction');await expectText('#table tbody tr','Gamma');
 assert.equal(await text('#page-events'),'0');
 // The public 0.3.1 candidate had lost state/visibility in dynamic controls.
 await page.locator('#visibility button').click();
 await page.locator('#visibility input[type=text]').waitFor();
 await click('#password-toggle');
 await page.locator('#visibility button').waitFor({state:'detached'});
 await page.locator('#visibility input[type=password]').waitFor();
 await click('#password-toggle');
 await page.locator('#visibility button').waitFor();
 assert.equal(await page.locator('#visibility input').getAttribute('type'),'password');
 assert.equal(await text('#password-value'),'secret');
 await page.locator('#intl input').fill('+55119999');
 await expectText('#intl-value','+55119999');
 assert.equal(await value('#intl select'),'');
 await page.locator('#intl select').selectOption('+65');
 await page.waitForFunction(()=>document.querySelector('#intl select')?.value==='');
 await expectText('#intl-value','+55119999');
 assert.equal(await value('#intl input'),'+55119999');
 await page.locator('#intl input').fill('+44123');
 await expectText('#intl-value','+44123');
 await page.locator('#intl select').selectOption('+65');
 await expectText('#intl-value','+65123');
 await page.locator('#intl input').fill('');
 await expectText('#intl-value','');
 await page.locator('#sort-table th button').first().click();
 await page.waitForFunction(()=>document.querySelector('#sort-table tbody tr')?.innerText==='A\tSecond');
 await click('#reorder-cols');
 await page.waitForFunction(()=>document.querySelector('#sort-table th[aria-sort=ascending]')?.innerText==='city ↑');
 await page.waitForFunction(()=>document.querySelector('#sort-table tbody tr')?.innerText==='Second\tA');
 await click('#hide-city');
 await page.waitForFunction(()=>document.querySelector('#sort-table tbody tr')?.innerText==='First');
 assert.equal(await page.locator('#sort-table [aria-sort]').count(),0);
 await click('#restore-city');
 await page.waitForFunction(()=>document.querySelector('#sort-table tbody tr')?.innerText==='B\tFirst');
 assert.equal(await page.locator('#sort-table [aria-sort]').count(),0);
 // Static lowercase and bound camel-case tabindex both apply to every suffix.
 for(const selector of ['#skip-password input','#skip-password button','#skip-select .vq-trigger','#skip-select .vq-clear','#bound-password input','#bound-password button']){
   assert.equal(await page.locator(selector).evaluate(e=>e.tabIndex),-1,selector);
 }
 await page.locator('#skip-password input').focus();
 assert.equal(await page.locator('#skip-password input').evaluate(e=>document.activeElement===e),true);
 await click('#restore-tab');
 await page.waitForFunction(()=>document.querySelector('#bound-password input')?.tabIndex===0);
 for(const selector of ['#fractional-date','#integer-date','#minimum-date']){
  await page.locator(selector+' button[aria-label="Open calendar"]').click();
  await page.locator(selector+' .vq-days button').first().waitFor();
  const mismatches=await page.locator(selector+' .vq-days button').evaluateAll((buttons)=>{
   const input=buttons[0].closest('vq-date').querySelector('input');
   const native=document.createElement('input'); native.type='date';native.min=input.min;native.max=input.max;native.step=input.step;
   return buttons.filter(button=>{native.value=button.getAttribute('aria-label');return button.disabled===native.checkValidity()}).map(button=>button.getAttribute('aria-label'));
  });
  assert.deepEqual(mismatches,[],selector);
  await page.keyboard.press('Escape');
  await page.locator(selector+' .vq-days button').first().waitFor({state:'hidden'});
 }
 for(const [selector,trigger] of [['#dialog-select','.vq-trigger'],['#dialog-multi','.vq-trigger'],['#dialog-date','button[aria-label="Open calendar"]'],['#dialog-time','button[aria-label="Open time selector"]']]){
  await click('#picker-dialog .vq-launch');
  await page.locator(selector+' '+trigger).click();
  await page.locator(selector+' .vq-panel').waitFor();
  await page.keyboard.press('Escape');
  await page.locator(selector+' .vq-panel').waitFor({state:'hidden'});
  assert.equal(await page.locator('#picker-dialog dialog[open]').count(),1);
  await page.waitForFunction(selector=>document.querySelector(selector)===document.activeElement,selector+' '+trigger);
  await page.keyboard.press('Escape');
  await page.locator('#picker-dialog dialog[open]').waitFor({state:'hidden'});
 }
 await click('#no-dialog-escape');await click('#picker-dialog .vq-launch');await page.locator('#dialog-select .vq-trigger').click();
 await page.locator('#dialog-select .vq-panel').waitFor();
 await page.keyboard.press('Escape');await page.locator('#dialog-select .vq-panel').waitFor({state:'hidden'});
 await page.keyboard.press('Escape');assert.equal(await page.locator('#picker-dialog dialog[open]').count(),1);
 await page.locator('#picker-dialog dialog header button').click();
 await page.locator('#picker-dialog dialog[open]').waitFor({state:'hidden'});
 await click('#disable-panel');
 await expectText('#panel-values','1|1|1|1|0');
 await page.waitForFunction(()=>document.querySelector('#fallback-tabs [aria-selected=true]')?.innerText==='Two');
 await page.waitForFunction(()=>document.querySelector('#fallback-stepper [aria-current=step]')?.innerText.includes('Two'));
 await click('#no-panels');await expectText('#panel-values','-1|-1|2|2|0');
 await page.locator('#fallback-tabs [role=tabpanel]').waitFor({state:'detached'});
 await click('#restore-panels');await expectText('#panel-values','0|0|3|3|0');
 // Every custom chooser must overlay the following field, even inside a
 // transformed clipping ancestor. Check ordinary and narrow/bottom layouts,
 // movement during an open popup, and actual pointer hit-testing.
 await page.setViewportSize({width:390,height:500});
 for(const [kind,trigger,anchor] of [
  ['select','.vq-trigger','.vq-trigger'],['multi','.vq-trigger','.vq-trigger'],
  ['date','[aria-label="Open calendar"]','.vq-frame'],
  ['time','[aria-label="Open time selector"]','.vq-frame']
 ]){
  const prefix='#overlay-fixture [data-overlay="'+kind+'"]';
  for(const direction of ['below','above']){
   await page.locator('#overlay-fixture').evaluate((fixture,{kind,direction})=>{
    fixture.style.display='block';
    fixture.style.top=direction==='below'?'20px':'auto';
    fixture.style.bottom=direction==='above'?'12px':'auto';
    fixture.querySelectorAll('[data-overlay]').forEach(node=>node.style.display=node.dataset.overlay===kind?'block':'none');
   },{kind,direction});
   const sentinel=page.locator('#overlay-sentinel');
   const before=await sentinel.boundingBox();
   const control=page.locator(prefix+' '+trigger);
   await control.click();
   const panel=page.locator(prefix+' .vq-panel');
   await panel.waitFor();
   await page.waitForFunction(selector=>document.querySelector(selector)?.matches(':popover-open'),prefix+' .vq-panel');
   const after=await sentinel.boundingBox();
   assert.equal(after.y,before.y,kind+' should not displace the next field');
   const field=await page.locator(prefix+' '+anchor).boundingBox();
   const popup=await panel.boundingBox();
   assert.ok(Math.abs(field.width-popup.width)<1,kind+' matches anchor width');
   assert.ok(popup.y>=0&&popup.y+popup.height<=500,kind+' fits available viewport');
   assert.ok(direction==='below'?popup.y>=field.y+field.height:popup.y+popup.height<=field.y,kind+' '+direction);
   const fixture=await page.locator('#overlay-fixture').boundingBox();
   const hit=await panel.evaluate((node,{fixture,direction})=>{
    const r=node.getBoundingClientRect();
    const y=direction==='below'?Math.max(r.top+2,fixture.y+fixture.height+2):Math.min(r.bottom-2,fixture.y-2);
    return y>r.top&&y<r.bottom&&node.contains(document.elementFromPoint(r.left+r.width/2,y));
   },{fixture,direction});
   assert.equal(hit,true,kind+' is not clipped by its ancestor');
   if(direction==='below'){
    const original=popup.y;
    await page.locator('#overlay-fixture').evaluate(e=>e.style.top='40px');
    await page.waitForFunction(([selector,y])=>Math.abs(document.querySelector(selector)?.getBoundingClientRect().top-y-20)<1,[prefix+' .vq-panel',original]);
   }
   await page.keyboard.press('Escape');
   await panel.waitFor({state:'detached'});
   assert.equal(await control.evaluate(el=>document.activeElement===el),true,kind+' remains focus owner after Escape');
  }
 }
 await page.locator('#overlay-fixture').evaluate(e=>e.style.display='none');
 assert.deepEqual(errors,[]);
 console.log('Compiled Angular consumer: 18-field contracts, rollback, focus, visibility, international input, date steps, nested Escape, table sorting and bound navigation all passed.');
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
