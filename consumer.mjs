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
 page.setDefaultTimeout(6000);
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
 assert.equal(await text('#page-events'),'0');assert.deepEqual(errors,[]);
 console.log('Compiled Angular consumer: read-only, rollback, focus, seconds fallback, tabindex, finite pagination all passed.');
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
