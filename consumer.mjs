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
 // Custom mode always uses text, including sub-minute precision: no OS
 // date/time input can compete with the custom overlay. Native is explicit.
 assert.equal(await page.locator('#second-grid input').getAttribute('type'),'text');
 await page.locator('#second-grid input').fill('09:02:30');
 await expectText('#second-model','09:02:30');
 await page.locator('#second-grid .vq-suffix').click();
 const secondsSlider=page.locator('#second-grid input[type=range]');
 assert.equal(await secondsSlider.getAttribute('aria-valuetext'),'09:02:30');
 await secondsSlider.press('ArrowLeft');
 await page.waitForFunction(()=>document.querySelector('#second-grid .vq-precision-editor input')?.value==='09:01:30');
 assert.equal(await secondsSlider.getAttribute('aria-valuetext'),'09:01:30');
 // Typed precision still works jointly with the slider; no commitment yet.
 await page.locator('#second-grid .vq-precision-editor input').fill('09:02:30');
 await page.waitForFunction(()=>document.querySelector('#second-grid input[type=range]')?.getAttribute('aria-valuetext')==='09:02:30');
 await page.locator('#second-grid .vq-precision-editor input').fill('09:01:30');
 await expectText('#second-model','09:02:30');
 await page.locator('#second-grid .vq-picker-apply').click();
 await expectText('#second-model','09:01:30');
 await page.locator('#minute-grid .vq-suffix').click();
 const listRoot=page.locator('#minute-grid');
 const hour=listRoot.getByRole('combobox',{name:'Hour',exact:true}),minute=listRoot.getByRole('combobox',{name:'Minute',exact:true});
 assert.equal(await listRoot.locator('input[type=range],input[type=time]').count(),0);
 assert.equal(await hour.getAttribute('size'),null);assert.equal(await minute.getAttribute('size'),null);
 assert.equal(await hour.inputValue(),'23');assert.equal(await minute.inputValue(),'30');
 await hour.selectOption('00');
 assert.equal(await minute.locator('option[value="15"]').isDisabled(),true);
 await minute.selectOption('30');
 await expectText('#minute-model','23:30');
 await page.locator('#minute-grid .vq-panel').getByRole('button',{name:'Cancel',exact:true}).click();
 await expectText('#minute-model','23:30');
 await page.locator('#minute-grid .vq-suffix').click();
 assert.equal(await hour.inputValue(),'23');assert.equal(await minute.inputValue(),'30');
 await hour.selectOption('00');await minute.selectOption('30');
 await page.locator('#minute-grid .vq-picker-apply').click();
 await expectText('#minute-model','00:30');
 assert.equal(await listRoot.locator('.vq-suffix').evaluate(el=>document.activeElement===el),true);
 await listRoot.locator('.vq-frame input').press('Alt+ArrowDown');
 await hour.waitFor();
 // Arrow navigation in a closed native select skips disabled hours.
 await hour.focus();
 await hour.press('ArrowDown');
 await page.waitForFunction(()=>document.querySelector('#minute-grid select[aria-label=Hour]')?.value==='01');
 await expectText('#minute-model','00:30');
 await listRoot.getByRole('button',{name:'Cancel',exact:true}).click();
 await expectText('#minute-model','00:30');
 await listRoot.locator('.vq-suffix').click();
 await listRoot.getByRole('button',{name:'Clear',exact:true}).click();await expectText('#minute-model','');
 // Keep the original two scrolling columns as an opt-in layout.
 const wheelTime=page.locator('#wheel-time-grid');
 await wheelTime.locator('.vq-suffix').click();
 const wheelHour=wheelTime.getByRole('listbox',{name:'Hour'}),wheelMinute=wheelTime.getByRole('listbox',{name:'Minute'});
 assert.equal(await wheelHour.getAttribute('size'),'5');
 assert.equal(await wheelMinute.getAttribute('size'),'5');
 await wheelHour.selectOption('10');await wheelMinute.selectOption('45');
 await expectText('#wheel-time-model','09:30');
 await wheelTime.getByRole('button',{name:'Apply',exact:true}).click();await expectText('#wheel-time-model','10:45');
 // The explicit slider variant contains only selectable indices, including
 // overnight ranges, so keyboard arrows never land on disallowed times.
 const sliderRoot=page.locator('#minute-slider-grid');
 const sliderHour=sliderRoot.getByRole('slider',{name:'Hour'});
 const sliderMinute=sliderRoot.getByRole('slider',{name:'Minute'});
 await sliderRoot.locator('.vq-suffix').click();
 assert.equal(await sliderRoot.locator('select').count(),0);
 assert.equal(await sliderRoot.locator('input[type=time]').count(),0);
 assert.equal(await sliderHour.getAttribute('aria-valuetext'),'23');
 assert.equal(await sliderMinute.getAttribute('aria-valuetext'),'30');
 await sliderHour.press('Home');
 await page.waitForFunction(()=>document.querySelector('#minute-slider-grid input[aria-label=Hour]')?.getAttribute('aria-valuetext')==='00');
 await sliderMinute.press('Home');
 await page.waitForFunction(()=>document.querySelector('#minute-slider-grid input[aria-label=Minute]')?.getAttribute('aria-valuetext')==='00');
 await sliderMinute.press('ArrowRight');
 await page.waitForFunction(()=>document.querySelector('#minute-slider-grid input[aria-label=Minute]')?.getAttribute('aria-valuetext')==='30');
 await expectText('#minute-slider-model','23:30|0');
 await sliderRoot.getByRole('button',{name:'Cancel',exact:true}).click();
 await expectText('#minute-slider-model','23:30|0');
 await sliderRoot.locator('.vq-suffix').click();
 assert.equal(await sliderHour.getAttribute('aria-valuetext'),'23');
 await sliderHour.press('Home');
 await sliderRoot.getByRole('button',{name:'Apply',exact:true}).click();
 await expectText('#minute-slider-model','00:30|1');
 assert.equal(await sliderRoot.locator('.vq-suffix').evaluate(el=>document.activeElement===el),true);
 await sliderRoot.locator('.vq-suffix').click();await sliderMinute.press('Home');
 await sliderMinute.press('Escape');
 await expectText('#minute-slider-model','00:30|1');
 await sliderRoot.locator('.vq-suffix').click();
 await sliderRoot.getByRole('button',{name:'Clear',exact:true}).click();
 await expectText('#minute-slider-model','|2');
 // When Angular delivers an external bound signal value to the child,
 // the pending transaction must close; do not move focus out of the panel
 // as that would hide it independently of the input change.
 const pendingDirect=page.locator('#pending-direct-time');
 await pendingDirect.locator('.vq-suffix').click();
 await pendingDirect.getByRole('combobox',{name:'Hour'}).selectOption('10');
 await expectText('#pending-direct-model','09:00|0');
 await page.locator('#write-pending-direct-time').dispatchEvent('click');
 await expectText('#pending-direct-model','12:00|0');
 await pendingDirect.locator('.vq-panel').waitFor({state:'detached'});
 await pendingDirect.locator('.vq-suffix').click();
 assert.equal(await pendingDirect.getByRole('combobox',{name:'Hour'}).inputValue(),'12');
 await pendingDirect.getByRole('button',{name:'Cancel',exact:true}).click();
 // Actual Reactive Forms and template-driven forms use the same transaction.
 // A constrained hour is disabled; customizing labels keeps an accessible
 // fallback for an empty hour label. Reset does not commit a stale draft.
 const reactiveTime=page.locator('#reactive-time-slider');
 await reactiveTime.locator('.vq-suffix').click();
 assert.equal(await reactiveTime.getByRole('slider',{name:'Hour'}).isDisabled(),true);
 await reactiveTime.getByRole('slider',{name:'Minute slot'}).press('End');
 await expectText('#reactive-time-model','09:00|true|false');
 await reactiveTime.getByRole('button',{name:'Confirm',exact:true}).click();
 await expectText('#reactive-time-model','09:10|true|false');
 await click('#reset-reactive-time');await expectText('#reactive-time-model','09:05|true|false');
 await expectText('#reactive-time-commits','1');
 await reactiveTime.locator('.vq-suffix').click();
 await reactiveTime.getByRole('slider',{name:'Minute slot'}).press('End');
 await page.evaluate(()=>{
  const apply=document.querySelector('#reactive-time-slider .vq-picker-apply');
  document.querySelector('#write-reactive-time').click();
  apply.click();
 });
 await expectText('#reactive-time-model','09:00|true|false');
 await expectText('#reactive-time-commits','1');
 await reactiveTime.locator('.vq-panel').waitFor({state:'detached'});
 assert.equal(await reactiveTime.locator('.vq-suffix').evaluate(el=>document.activeElement===el),true);
 await reactiveTime.locator('.vq-suffix').click();
 await reactiveTime.getByRole('slider',{name:'Minute slot'}).press('End');
 // Explicit same-value form reset also cancels without emitting a commit.
 await page.evaluate(()=>{
  const apply=document.querySelector('#reactive-time-slider .vq-picker-apply');
  document.querySelector('#reset-same-reactive-time').click();
  apply.click();
 });
 await expectText('#reactive-time-model','09:00|true|false');
 await expectText('#reactive-time-commits','1');
 await reactiveTime.locator('.vq-panel').waitFor({state:'detached'});
 assert.equal(await reactiveTime.locator('.vq-suffix').evaluate(el=>document.activeElement===el),true);
 await reactiveTime.locator('.vq-suffix').click();
 assert.equal(await reactiveTime.getByRole('slider',{name:'Minute slot'}).getAttribute('aria-valuetext'),'00');
 await reactiveTime.getByRole('button',{name:'Erase',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('#reactive-time-model')?.textContent.startsWith('|false|'));
 const templateTime=page.locator('#template-time-slider');
 await templateTime.locator('.vq-suffix').click();
 await templateTime.getByRole('slider',{name:'Hour'}).press('ArrowRight');
 await templateTime.getByRole('button',{name:'Apply',exact:true}).click();
 await expectText('#template-time-model','09:30');
 assert.equal(await page.locator('#disabled-time-slider .vq-suffix').isDisabled(),true);
 assert.equal(await page.locator('#readonly-time-slider .vq-suffix').getAttribute('aria-disabled'),'true');
 await page.locator('#readonly-time-slider .vq-suffix').click({force:true});
 await page.locator('#readonly-time-slider .vq-frame input').press('Alt+ArrowDown');
 assert.equal(await page.locator('#readonly-time-slider .vq-panel').count(),0);
 // Reactive Forms receive only valid local strings; invalid drafts preserve
 // the prior model and trigger the component validator/accessible message.
 const date=page.locator('#custom-date input');
 assert.equal(await date.getAttribute('type'),'text');
 assert.equal(await date.getAttribute('aria-label'),'Arrival date');
 assert.equal(await page.locator('#custom-date .vq-label').count(),0);
 assert.equal(await page.locator('#custom-date [data-picker-icon]').count(),1);
 await date.fill('2026-02-30');
 await page.waitForFunction(()=>document.querySelector('#date-control-state')?.textContent.includes('2026-02-01|true|'));
 assert.equal(await date.getAttribute('aria-invalid'),'true');
 await expectText('#custom-date [role=alert]','Enter a real calendar date.');
 await date.press('Escape');
 assert.equal(await date.inputValue(),'2026-02-01');
 await date.fill('20260203');await expectText('#date-control-state','2026-02-03|false|false');
 assert.equal(await date.inputValue(),'2026-02-03');
 await date.fill('2026-02-04');
 await page.waitForFunction(()=>document.querySelector('#date-control-state')?.textContent.includes('2026-02-03|true|'));
 await click('#write-date');await expectText('#date-control-state','2026-02-09|false|true');
 assert.equal(await date.inputValue(),'2026-02-09');
 await date.fill('2026-02-30');
 await page.waitForFunction(()=>document.querySelector('#date-control-state')?.textContent==='2026-02-09|true|true');
 await click('#write-date');await expectText('#date-control-state','2026-02-09|false|true');
 assert.equal(await date.inputValue(),'2026-02-09');
 await page.locator('#custom-date .vq-suffix').click();
 const datePanel=page.locator('#custom-date .vq-panel.custom-calendar');
 await datePanel.waitFor();assert.ok(Math.abs((await datePanel.boundingBox()).width-260)<1);
 // A programmatic same-value CVA write must dismiss the obsolete calendar.
 await page.locator('#write-date').evaluate(e=>e.click());
 await datePanel.waitFor({state:'detached'});
 assert.equal(await date.inputValue(),'2026-02-09');
 // Reset/write while a day owns focus must return focus to the trigger,
 // without turning a programmatic reset into a touched event.
 await page.locator('#reset-date').evaluate(e=>e.click());
 await expectText('#date-control-state','2026-02-09|false|false');
 await page.locator('#custom-date .vq-suffix').click();
 await datePanel.waitFor();
 await datePanel.locator('[data-date="2026-02-09"]').focus();
 await page.locator('#reset-date').evaluate(e=>e.click());
 await datePanel.waitFor({state:'detached'});
 assert.equal(await page.locator('#custom-date .vq-suffix').evaluate(e=>document.activeElement===e),true);
 await expectText('#date-control-state','2026-02-09|false|false');
 await page.locator('#custom-date .vq-suffix').click();
 await datePanel.waitFor();
 await datePanel.getByRole('button',{name:'Clear',exact:true}).click();
 await page.locator('#native-date input').focus();
 await expectText('#date-control-state','|false|true');
 // Calendar is a real grid with localized weekdays, one roving tab stop,
 // month/year clamping at a leap year, and RTL visual navigation. Navigation
 // must not change the form until Enter chooses a date.
 const calendar=page.locator('#calendar-keyboard');
 const trigger=calendar.locator('.vq-suffix');
 const calGrid=calendar.getByRole('grid');
 const focusDate=iso=>page.waitForFunction(iso=>document.activeElement?.getAttribute('data-date')===iso,iso);
 await trigger.click();await calGrid.waitFor();
 await focusDate('2028-01-31');
 assert.equal(await trigger.getAttribute('aria-controls'),await calGrid.getAttribute('id'));
 assert.equal(await calGrid.getByRole('columnheader').first().getAttribute('aria-label'),'lundi');
 assert.equal(await calGrid.locator('button[tabindex="0"]').count(),1);
 assert.equal(await calGrid.locator('[aria-selected=true] button').getAttribute('data-date'),'2028-01-31');
 await page.keyboard.press('PageDown');await focusDate('2028-02-29');
 await page.keyboard.press('Shift+PageDown');await focusDate('2029-02-28');
 await page.keyboard.press('Home');await focusDate('2029-02-26');
 await calendar.evaluate(e=>e.setAttribute('dir','rtl'));
 await page.keyboard.press('ArrowRight');await focusDate('2029-02-25');
 await expectText('#calendar-keyboard-model','2028-01-31');
 await page.keyboard.press('Enter');await calGrid.waitFor({state:'detached'});
 await expectText('#calendar-keyboard-model','2029-02-25');
 assert.equal(await trigger.evaluate(e=>document.activeElement===e),true);
 // The same grid remains navigable at a narrow viewport.
 await page.setViewportSize({width:390,height:844});
 await trigger.click();await calGrid.waitFor();await focusDate('2029-02-25');
 await page.keyboard.press('End');await focusDate('2029-02-25');
 await page.keyboard.press('ArrowDown');await focusDate('2029-03-04');
 assert.equal(await calGrid.locator('button[tabindex="0"]').count(),1);
 await page.keyboard.press('Escape');await calGrid.waitFor({state:'detached'});
 await expectText('#calendar-keyboard-model','2029-02-25');
 await page.locator('#calendar-arabic').click();
 await trigger.click();await calGrid.waitFor();await focusDate('2029-02-25');
 const arHeading=new Date('2029-02-01T00:00:00Z').toLocaleDateString('ar-SA',{month:'long',year:'numeric',calendar:'gregory',timeZone:'UTC'});
 assert.equal(await calGrid.getAttribute('aria-label'),arHeading);
 await page.keyboard.press('Escape');await calGrid.waitFor({state:'detached'});
 await page.setViewportSize({width:1280,height:900});
 // Native mode is exclusive and uses browser-native attributes and editor.
 assert.equal(await page.locator('#native-date input').getAttribute('type'),'date');
 assert.equal(await page.locator('#native-time input').getAttribute('type'),'time');
 assert.equal(await page.locator('#native-date .vq-suffix').isVisible(),false);
 assert.equal(await page.locator('#native-time .vq-suffix').isVisible(),false);
 assert.equal(await page.locator('#native-date .vq-panel,#native-time .vq-panel').count(),0);
 await page.locator('#native-date input').fill('2026-02-05');await expectText('#native-picker-state','2026-02-05|09:00:00.100');
 // A real Chromium native segmented editor sends an empty value with
 // validity.badInput=true while a date/time segment is incomplete. It must
 // preserve the committed model and surface an invalid draft; deliberate
 // clear sends badInput=false and may commit the empty value.
 for(const [selector,unchanged,cleared,restored] of [
  ['#native-date input','2026-02-05|09:00:00.100','|09:00:00.100','2026-02-05'],
  ['#native-time input','2026-02-05|09:00:00.100','2026-02-05|','09:00:00.100']
 ]) {
  const nativeInput=page.locator(selector);
  await nativeInput.focus();await nativeInput.press('Backspace');
  await page.waitForFunction(sel=>document.querySelector(sel)?.validity.badInput===true,selector);
  // badInput changes in the native event; the Angular error binding is
  // rendered on the next frame. The unchanged model is already visible
  // before that render, so explicitly wait for the real accessibility state.
  await page.waitForFunction(sel=>document.querySelector(sel)?.getAttribute('aria-invalid')==='true',selector);
  await expectText('#native-picker-state',unchanged);
  assert.equal(await nativeInput.getAttribute('aria-invalid'),'true');
  await nativeInput.fill('');await expectText('#native-picker-state',cleared);
  assert.equal(await nativeInput.evaluate(el=>el.validity.badInput),false);
  await nativeInput.fill(restored);await expectText('#native-picker-state',unchanged);
  await page.waitForFunction(sel=>document.querySelector(sel)?.getAttribute('aria-invalid')===null,selector);
  assert.equal(await nativeInput.getAttribute('aria-invalid'),null);
 }
 // Real form validation sees bad native drafts without erasing values, and
 // a same-value form reset reconciles the browser's partial editor state.
 for(const [kind,committed] of [['date','2026-02-03'],['time','09:30']]) {
  const selector='#native-reactive-'+kind+' input';
  const editor=page.locator(selector);
  await editor.focus();await editor.press('Backspace');
  await page.waitForFunction(sel=>document.querySelector(sel)?.validity.badInput===true,selector);
  await expectText('#native-reactive-'+kind+'-state',committed+'|true');
  await page.locator('#reset-native-reactive-'+kind).dispatchEvent('click');
  await expectText('#native-reactive-'+kind+'-state',committed+'|false');
  assert.equal(await editor.evaluate(el=>el.validity.badInput),false);
  assert.equal(await editor.inputValue(),committed);
 }
 // Switching an incomplete segmented native editor to custom mode restores
 // the still-committed model instead of leaving an unchanged binding blank.
 for(const [kind,committed] of [['date','2026-02-05'],['time','09:00:00.100']]) {
  const input=page.locator('#native-'+kind+' input');
  await input.focus(); await input.press('Backspace');
  await page.waitForFunction(k=>document.querySelector('#native-'+k+' input')?.validity.badInput===true,kind);
  await page.locator('#switch-'+kind+'-mode').dispatchEvent('click');
  await page.waitForFunction(k=>document.querySelector('#native-'+k+' input')?.type==='text',kind);
  assert.equal(await input.inputValue(),committed);
  assert.equal(await input.getAttribute('aria-invalid'),null);
  await page.locator('#switch-'+kind+'-mode').dispatchEvent('click');
  await page.waitForFunction(k=>document.querySelector('#native-'+k+' input')?.type===k,kind);
 }
 await click('#switch-time-mode');await page.waitForFunction(()=>document.querySelector('#native-time input')?.type==='text');
 const precisionRoot=page.locator('#native-time');
 await precisionRoot.locator('.vq-suffix').click();
 const precisionPanel=precisionRoot.locator('.vq-panel');
 await precisionPanel.waitFor();
 // Ordinary dropdown mode keeps an exact editor for sub-minute grids;
 // it never forces a slider or rounds away existing fractional precision.
 assert.equal(await precisionPanel.locator('input[type=range],select,input[type=time]').count(),0);
 const precisionInput=precisionPanel.locator('.vq-precision-editor input');
 assert.equal(await precisionInput.inputValue(),'09:00:00.100');
 await precisionInput.fill('09:00:00.150');
 const precisionApply=precisionPanel.getByRole('button',{name:'Apply',exact:true});
 await precisionApply.and(page.locator('button:disabled')).waitFor();
 await expectText('#native-picker-state','2026-02-05|09:00:00.100');
 await precisionInput.fill('09:00:00.200');
 await precisionApply.and(page.locator('button:not(:disabled)')).waitFor();
 await expectText('#native-picker-state','2026-02-05|09:00:00.100');
 await precisionApply.click();
 await expectText('#native-picker-state','2026-02-05|09:00:00.200');
 await precisionRoot.locator('.vq-suffix').click();
 await precisionPanel.waitFor();
 await click('#switch-time-mode');
 await page.waitForFunction(()=>document.querySelector('#native-time input')?.type==='time'&&!document.querySelector('#native-time .vq-panel'));
 // Integer millisecond arithmetic preserves fractional native step behavior.
 await page.locator('#fractional-time input').fill('09:00:00.200');await expectText('#fractional-time-state','09:00:00.200');
 await page.locator('#fractional-time input').fill('09:00:00.250');
 await page.waitForFunction(()=>document.querySelector('#fractional-time input')?.getAttribute('aria-invalid')==='true');
 await expectText('#fractional-time-state','09:00:00.200');
 assert.equal(await page.locator('#fractional-time input').getAttribute('aria-invalid'),'true');
 await page.locator('#fractional-time input').press('Escape');
 await page.locator('#fractional-time .vq-suffix').click();
 const fractionalSlider=page.locator('#fractional-time input[type=range]');
 assert.equal(await fractionalSlider.getAttribute('aria-valuetext'),'09:00:00.200');
 await fractionalSlider.press('ArrowRight');
 await page.waitForFunction(()=>document.querySelector('#fractional-time .vq-precision-editor input')?.value==='09:00:00.300');
 await expectText('#fractional-time-state','09:00:00.200');
 await page.locator('#fractional-time .vq-picker-apply').click();await expectText('#fractional-time-state','09:00:00.300');
 await page.locator('#sf-date input').fill('20260209');
 await page.locator('#sf-time input').fill('1115');
 await expectText('#sf-pickers','2026-02-09|11:15');
 await page.locator('#sf-time .vq-suffix').click();
 await page.locator('#sf-time').getByRole('combobox',{name:'Minute'}).selectOption('16');
 await page.locator('#sf-time .vq-picker-apply').click();await expectText('#sf-pickers','2026-02-09|11:16');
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
 await page.waitForFunction(()=>{const header=document.querySelector('#sort-table th[aria-sort=ascending]'),button=header?.querySelector('button'),glyph=button?.querySelector('span');return header?.getAttribute('data-vq-table-column')==='city'&&button?.getAttribute('aria-label')==='city'&&glyph?.getAttribute('aria-hidden')==='true'&&glyph?.textContent==='↑'&&header?.innerText.replace(/\s+/g,' ').trim()==='city ↑';});
 assert.equal(await page.locator('#sort-table th[aria-sort=ascending] button').evaluate(button=>{const glyph=button.querySelector('span'),label=document.createRange();label.selectNodeContents(button.firstChild);const a=label.getBoundingClientRect(),b=glyph.getBoundingClientRect();return Math.abs((a.top+a.bottom)/2-(b.top+b.bottom)/2)<2;}),true,'sort label and decorative direction stay horizontally aligned');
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
 for(const [selector,step,min] of [['#fractional-date','0.1',''],['#integer-date','3',''],['#minimum-date','2','2026-02-01']]){
  await page.locator(selector+' .vq-suffix').click();
  await page.locator(selector+' .vq-days button').first().waitFor();
  const mismatches=await page.locator(selector+' .vq-days button').evaluateAll((buttons,{step,min})=>{
   const native=document.createElement('input'); native.type='date';native.min=min;native.step=step;
   return buttons.filter(button=>{native.value=button.getAttribute('data-date');return button.disabled===native.checkValidity()}).map(button=>button.getAttribute('data-date'));
  },{step,min});
  assert.deepEqual(mismatches,[],selector);
  await page.keyboard.press('Escape');
  await page.locator(selector+' .vq-days button').first().waitFor({state:'hidden'});
 }
 for(const [selector,trigger] of [['#dialog-select','.vq-trigger'],['#dialog-multi','.vq-trigger'],['#dialog-date','.vq-suffix'],['#dialog-time','.vq-suffix']]){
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
 // Optional field APIs on actual compiled Angular consumers. Accessible
 // names remain explicit when a visible label is omitted. CSS inputs and
 // messages apply to real native elements, not just host attributes.
 const custom=page.locator('#custom-native input');
 assert.equal(await page.getByRole('textbox',{name:'Account code'}).count(),1);
 assert.equal(await custom.getAttribute('id'),'custom-native-input');
 assert.ok((await custom.getAttribute('class')).includes('my-inner'));
 assert.equal(await custom.getAttribute('pattern'),'[A-Z]+');
 assert.equal(await custom.getAttribute('minlength'),'2');
 assert.equal(await custom.getAttribute('aria-description'),'Expected code. Check currency. Helpful explanation');
 const style=await page.locator('#custom-native').evaluate(el=>({width:el.getBoundingClientRect().width,frame:getComputedStyle(el.querySelector('.vq-frame')).minHeight,border:getComputedStyle(el.querySelector('.vq-frame')).borderColor,bg:getComputedStyle(el.querySelector('.vq-frame')).backgroundColor,radius:getComputedStyle(el.querySelector('.vq-frame')).borderRadius,color:getComputedStyle(el.querySelector('input')).color}));
 assert.deepEqual(style,{width:240,frame:'52px',border:'rgb(18, 52, 86)',bg:'rgb(171, 205, 239)',radius:'14px',color:'rgb(16, 32, 48)'});
 assert.match(await page.locator('#custom-native .vq-warning').textContent(),/Check currency/);
 assert.equal(await page.locator('#custom-native .vq-frame .vq-warning-icon').textContent(),'!');
 const help=page.locator('#custom-native .vq-field-help');
 await help.focus();await page.locator('.vq-tooltip-overlay').filter({hasText:'Helpful explanation'}).waitFor();
 assert.equal(await page.locator('.vq-tooltip-overlay').filter({hasText:'Helpful explanation'}).textContent(),'Helpful explanation');
 await help.press('Escape');await page.locator('.vq-tooltip-overlay').filter({hasText:'Helpful explanation'}).waitFor({state:'hidden'});
 assert.equal(await page.locator('#custom-unsafe').evaluate(el=>el.style.getPropertyValue('--vq-surface')), '');
 assert.equal(await page.locator('#custom-unsafe').evaluate(el=>el.style.getPropertyValue('--vq-control-width')), '');
 assert.equal(await page.locator('#custom-unsafe-token input').evaluate(el=>getComputedStyle(el).backgroundImage),'none');
 await custom.fill('ABC');await expectText('#custom-native-model','ABC|1');
 assert.equal(await custom.evaluate(el=>el.checkValidity()),true);
 await custom.fill('abc');await expectText('#custom-native-model','abc|2');
 assert.equal(await custom.evaluate(el=>el.checkValidity()),false);
 await click('#custom-native-update');await expectText('#custom-native-model','MODEL|2');
 await page.locator('#custom-reactive input').fill('bad');await expectText('#custom-reactive-model','bad|true|1');
 assert.equal(await page.locator('#custom-reactive [role=alert]').textContent(),'Uppercase only');
 await click('#custom-reactive-update');await expectText('#custom-reactive-model','SERVER|false|1');
 await page.locator('#custom-rollback input').fill('bad');await expectText('#custom-rollback-events','0');
 assert.equal(await value('#custom-rollback input'),'safe');
 await page.locator('#custom-signal input').fill('Changed with Signal Forms');await expectText('#custom-signal-events','1');
 assert.equal(await page.locator('#custom-area textarea').getAttribute('rows'),'6');
 assert.equal(await page.locator('#custom-area textarea').evaluate(el=>getComputedStyle(el).resize),'none');
 await page.getByRole('button',{name:'Reveal secret'}).click();await expectText('#custom-visibility-event','true');
 assert.equal(await page.locator('#custom-password input').getAttribute('type'),'text');
 await page.getByRole('button',{name:'Mask secret'}).click();await expectText('#custom-visibility-event','false');
 assert.equal(await page.locator('#custom-field-search svg').count(),0);
 await page.getByRole('button',{name:'Erase query'}).click();await expectText('#custom-cleared-events','1');
 assert.equal(await value('#custom-field-search input'),'');
 assert.equal(await page.getByRole('combobox',{name:'Dialling prefix'}).count(),1);
 assert.equal((await page.locator('#custom-tel select option').first().textContent()).trim(),'+91');
 assert.equal(await page.locator('#custom-slider output').textContent(),'7kg');
 // Every custom chooser must overlay the following field, even inside a
 // transformed clipping ancestor. Check ordinary and narrow/bottom layouts,
 // movement during an open popup, and actual pointer hit-testing.
 await page.setViewportSize({width:390,height:500});
 for(const [kind,trigger,anchor] of [
  ['select','.vq-trigger','.vq-trigger'],['multi','.vq-trigger','.vq-trigger'],
  ['date','.vq-suffix','.vq-frame'],
  ['time','.vq-suffix','.vq-frame']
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
