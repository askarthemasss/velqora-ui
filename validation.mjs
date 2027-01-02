import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {execFileSync} from 'node:child_process';
if (!process.argv.includes('--reuse-build')) execFileSync('node_modules/.bin/ng',['build','validation-tests'],{stdio:'inherit'});
const root=resolve('dist/validation-tests/browser');
const server=createServer(async(req,res)=>{
 // Browsers can request this optional icon for a test fixture. Serve a
 // deliberate empty response; other missing assets must still return 404.
 if(req.url==='/favicon.ico'){res.writeHead(204).end();return;}
 const path=resolve(root,'.'+(req.url==='/'?'/index.html':req.url));
 if(!path.startsWith(root+sep)){res.writeHead(404).end();return;}
 try {const data=await readFile(path);res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[extname(path)]??'application/octet-stream'}).end(data);}
 catch {res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try {
 const fixtureOrigin='http://127.0.0.1:'+server.address().port;
 assert.equal((await fetch(fixtureOrigin+'/favicon.ico')).status,204);
 assert.equal((await fetch(fixtureOrigin+'/missing-fixture-asset.svg')).status,404);
 browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
 const p=await browser.newPage();const errors=[];
 p.on('pageerror',e=>errors.push(e.message)); p.on('console',e=>{if(e.type()==='error') errors.push(e.text()+' ['+e.location().url+']');}); p.setDefaultTimeout(12000);
 await p.goto('http://127.0.0.1:'+server.address().port);
 const field=id=>p.locator('#'+id+' input');
 const message=id=>p.locator('#'+id+' .vq-error');
 const blur=()=>p.locator('#blur').focus();
 const waitText=(selector,value)=>p.waitForFunction(([selector,value])=>document.querySelector(selector)?.textContent===value,[selector,value]);
 const assertError=async(id,value)=>{try{await waitText('#'+id+' .vq-error',value);}catch(e){console.error('Expected',id,value,await p.locator('#'+id).innerHTML(),await p.locator('#'+id+'-state').allTextContents(),await p.locator('#'+id+'-errors').allTextContents(),errors);throw e;}assert.equal(await field(id).getAttribute('aria-invalid'),'true');};
 const noError=id=>message(id).waitFor({state:'detached'});

 // A host can lock a focused popup without shifting focus. Collapse must
 // notify the owner exactly once, and reopen with the unfiltered options.
 let catalogueTransitions='';
 for(const key of ['select','multi']){
   const c=p.locator('#lock-'+key);
   const search=c.locator('input[type=search]');
   for(const lock of ['lock-catalogue','disable-catalogue']){
     await c.locator('.vq-trigger').click();await search.fill('Beta');
     await waitText('#catalogue-events',catalogueTransitions+='O');
     assert.equal(await c.locator('.vq-option').count(),1);
     await p.locator('#'+lock).dispatchEvent('click');
     await c.locator('.vq-panel').waitFor({state:'detached'});
     await waitText('#catalogue-events',catalogueTransitions+='C');
     await p.locator('#'+lock).dispatchEvent('click');
     await c.locator('.vq-trigger').click();
     await search.waitFor();
     await waitText('#catalogue-events',catalogueTransitions+='O');
     assert.equal(await search.inputValue(),'');
     assert.equal(await c.locator('.vq-option').count(),2);
     await search.press('Escape');
     await c.locator('.vq-panel').waitFor({state:'detached'});
     await waitText('#catalogue-events',catalogueTransitions+='C');
   }
 }
 // The native swatch may display black while the assigned model is invalid.
 // Report that invalid RGB value instead of silently validating the form.
 await field('color-invalid').waitFor();
 await waitText('#color-invalid-state','nonsense|true|pattern');
 await assertError('color-invalid','Enter a six-digit RGB color (#RRGGBB).');
 assert.equal(await field('color-invalid').inputValue(),'#000000');
 await field('color-invalid').fill('#aabbcc');
 await waitText('#color-invalid-state','#aabbcc|false|');
 await noError('color-invalid');
 await p.locator('#color-invalid-reset').click();
 await waitText('#color-invalid-state','not a color|true|pattern');
 await assertError('color-invalid','Enter a six-digit RGB color (#RRGGBB).');
 await noError('color-empty');
 await assertError('color-required','This field is required.');

 // A malformed picker draft must preserve the committed value and report
 // its precise localized validator message in Signal Forms and classic CVA.
 for (const [kind,value,message,committed] of [
   ['date','not-a-date','Enter a valid date (YYYY-MM-DD).','2027-01-01'],
   ['time','99:99','Enter a local time.','10:30'],
 ]) {
   for(const adapter of ['signal','reactive']){
     const id=adapter+'-picker-'+kind;
     await field(id).fill(value);await blur();
     await waitText('#'+id+'-state',committed+'|true');
     await assertError(id,message);
     assert.equal(await field(id).inputValue(),value);
     const ids=await field(id).getAttribute('aria-describedby');
     assert.ok(ids && await field(id).evaluate((input,{ids,message})=>ids.split(/\s+/).some(id=>document.getElementById(id)?.textContent===message), {ids,message}),'precise error has actual accessible association');
   }
 }
 await p.locator('#toggle-picker-policy').click();
 await assertError('signal-picker-date','Application date policy.');
 await p.locator('#toggle-picker-policy').click();
 await assertError('signal-picker-date','Enter a valid date (YYYY-MM-DD).');
 for(const [kind,valid] of [['date','2027-01-02'],['time','11:30']]){
   for(const adapter of ['signal','reactive']){
     const id=adapter+'-picker-'+kind;
     await field(id).fill(valid);await blur();
     await waitText('#'+id+'-state',valid+'|false');await noError(id);
   }
 }
 for(const [kind,bad,error] of [
   ['date','not-a-date','Enter a valid date (YYYY-MM-DD).'],
   ['time','99:99','Enter a valid time (HH:mm or HH:mm:ss).']
 ]){
   for(const mode of ['none','touched','submit']){
     const id='picker-'+mode+'-'+kind;
     await field(id).fill(bad);
     await p.waitForFunction(id=>document.querySelector('#'+id+' input')?.getAttribute('aria-invalid')==='true',id);
     assert.equal(await p.locator('#'+id+' [role=alert]').count(),0,mode+' hides draft feedback before allowed interaction');
     assert.equal(await p.locator('#'+id+' .vq-error-icon').count(),0);
     await blur();
     if(mode==='touched')await assertError(id,error);
     else assert.equal(await p.locator('#'+id+' [role=alert]').count(),0);
   }
 }
 await p.locator('#submit-pickers').click();
 await assertError('picker-submit-date','Enter a valid date (YYYY-MM-DD).');
 await assertError('picker-submit-time','Enter a valid time (HH:mm or HH:mm:ss).');
 // Disabled pickers share the intrinsic-validation contract of other fields.
 // Explicit disabled input and CVA disable suppress draft errors, while
 // re-enabling still validates the stored value before the CVA unlocks.
 const pickerErrors={ 'date-disabled':'Enter a valid date (YYYY-MM-DD).', 'time-disabled':'Enter a valid time (HH:mm or HH:mm:ss).' };
 const expectPickers=async (disabled)=>{
   for(const [id,error] of Object.entries(pickerErrors)){
     await waitText('#'+id+'-state',disabled?'invalid|false|':'invalid|true|'+error);
     assert.equal(await field(id).isDisabled(),disabled);
     if(disabled){
       await p.locator('#'+id+' [role=alert]').waitFor({state:'detached'});
       assert.equal(await field(id).getAttribute('aria-invalid'),null);
     }else{
       await waitText('#'+id+' [role=alert]',error);
       assert.equal(await field(id).getAttribute('aria-invalid'),'true');
     }
   }
 };
 await expectPickers(true);
 await p.locator('#lock-pickers').click();await expectPickers(false);
 await p.locator('#disable-picker-forms').click();await expectPickers(true);
 await p.locator('#enable-picker-forms').click();await expectPickers(false);
 await p.locator('#lock-pickers').click();await expectPickers(true);
 // Classic owning-form submit reveals untouched errors, without affecting
 // standalone controls or the explicit none policy. Submit-only ignores blur.
 await field('submit-reactive').waitFor();
 await noError('submit-reactive');await noError('submit-only-reactive');
 await field('submit-only-reactive').focus();await blur();await noError('submit-only-reactive');
 await p.locator('#submit-reactive-button').click();
 await assertError('submit-reactive','This field is required.');
 await assertError('submit-only-reactive','This field is required.');
 await noError('submit-none');await noError('submit-unrelated');
 assert.equal(await field('submit-reactive').evaluate(e=>document.activeElement===e),true);
 await field('submit-only-reactive').fill('Orbit');
 await waitText('#submit-only-value','');
 await p.locator('#submit-reactive-button').click();
 await waitText('#submit-only-value','Orbit');await noError('submit-only-reactive');
 await p.locator('#reset-reactive-form').click();await noError('submit-reactive');await noError('submit-only-reactive');
 // Template-driven submission and reset use the same public form event.
 await noError('submit-template');await p.locator('#submit-template-button').click();
 await assertError('submit-template','This field is required.');
 await p.locator('#reset-template-form').click();await noError('submit-template');
 await field('submit-direct').focus();await blur();await noError('submit-direct');
 await p.locator('#submit-direct-button').click();await assertError('submit-direct','This field is required.');
 await p.locator('#submit-direct-button').click();await noError('submit-direct');
 // Focus never replaces the invalid red border with the valid purple border.
 // The purple focus ring remains distinct on plain and affixed controls in
 // either color scheme, including submit-only errors revealed while focused.
 const focusStyle = async (target) => {
   await target.evaluate(async element=>{
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
     await Promise.all(element.getAnimations().map(a=>a.finished.catch(()=>{})));
   });
   return target.evaluate(element=>{const css=getComputedStyle(element);return {border:css.borderTopColor,shadow:css.boxShadow};});
 };
 for(const theme of ['light','dark']){
   await p.emulateMedia({colorScheme:theme});
   await p.evaluate(theme=>document.documentElement.style.colorScheme=theme,theme);
   for(const id of ['focus-plain','focus-affix']){
     const element=field(id),target=()=>p.locator('#'+id+' .vq-frame, #'+id+' .vq-affix-frame:not(.vq-frame)>input');
     await element.fill('broken');await noError(id);
     await element.focus();
     const validFocused=await focusStyle(target());
     assert.equal(validFocused.border,'rgb(101, 66, 203)',theme+'/'+id+' valid focus border');
     const purpleRing=await target().evaluate(element=>{
       const probe=element.ownerDocument.createElement('i');
       probe.style.boxShadow='0 0 0 3px color-mix(in srgb,rgb(101, 66, 203) 14%,transparent)';
       element.ownerDocument.body.append(probe);
       const expected=getComputedStyle(probe).boxShadow;probe.remove();return expected;
     });
     assert.equal(validFocused.shadow,purpleRing,theme+'/'+id+' purple focus ring');
     await p.locator('#toggle-focus-submit').dispatchEvent('click');
     await assertError(id,'Enter a valid email address (name@example.com).');
     assert.equal(await element.evaluate(e=>document.activeElement===e),true);
     const invalidFocused=await focusStyle(target());
     assert.equal(invalidFocused.border,'rgb(203, 53, 74)',theme+'/'+id+' invalid focus border');
     assert.equal(invalidFocused.shadow,validFocused.shadow,theme+'/'+id+' retains focus ring');
     await blur();const invalidBlur=await focusStyle(target());
     assert.equal(invalidBlur.border,invalidFocused.border,theme+'/'+id+' invalid blur border');
     assert.notEqual(invalidBlur.shadow,invalidFocused.shadow,theme+'/'+id+' blur clears focus ring');
     await element.focus();assert.deepEqual(await focusStyle(target()),invalidFocused);
     await element.fill('valid@example.com');await noError(id);
     assert.deepEqual(await focusStyle(target()),validFocused);
     await p.locator('#toggle-focus-submit').dispatchEvent('click');
   }
 }
 await p.emulateMedia({colorScheme:'light'});await p.evaluate(()=>document.documentElement.style.colorScheme='');
 // Pending is not invalid, does not prevent editing, and references the
 // actual polite status while preserving explicit application errors.
 const waitPending=async(id,text)=>{
   const status=p.locator('#'+id+' .vq-pending');
   await waitText('#'+id+' .vq-pending',text);
   assert.equal(await field(id).getAttribute('aria-busy'),'true');
   const idref=await status.getAttribute('id');
   assert.ok(idref && (await field(id).getAttribute('aria-describedby')).split(/\s+/).includes(idref));
   assert.equal(await field(id).isEditable(),true);
 };
 const clearPending=async(id)=>{
   await p.locator('#'+id+' .vq-pending').waitFor({state:'detached'});
   assert.equal(await field(id).getAttribute('aria-busy'),null);
 };
 await p.locator('#toggle-pending-direct').click();await waitPending('pending-direct','Checking custom policy…');
 assert.notEqual(await field('pending-direct').getAttribute('aria-invalid'),'true');
 await p.locator('#toggle-invalid-direct').click();await assertError('pending-direct','Server error should stay visible.');
 await waitPending('pending-direct','Checking custom policy…');
 await p.locator('#toggle-invalid-direct').click();await noError('pending-direct');
 await p.locator('#toggle-pending-direct').click();await clearPending('pending-direct');
 await field('async-reactive').fill('old@example.com');await waitPending('async-reactive','Checking account availability…');
 await field('async-reactive').fill('taken@example.com');await waitPending('async-reactive','Checking account availability…');
 await p.locator('#resolve-old').click();await waitPending('async-reactive','Checking account availability…');await noError('async-reactive');
 await p.locator('#resolve-current').click();await clearPending('async-reactive');await assertError('async-reactive','Account is unavailable.');
 await field('async-reactive').fill('free@example.com');await waitPending('async-reactive','Checking account availability…');await noError('async-reactive');
 await p.locator('#resolve-current').click();await clearPending('async-reactive');await noError('async-reactive');
 await field('async-reactive').fill('another@example.com');await waitPending('async-reactive','Checking account availability…');
 await p.locator('#disable-async').click();await clearPending('async-reactive');
 await p.locator('#enable-async').click();await waitPending('async-reactive','Checking account availability…');
 await p.locator('#resolve-current').click();await clearPending('async-reactive');
 // Native Signal Forms submit already marks fields touched. Its own pending
 // state is reflected, without confusing pending with a validation error.
 await noError('submit-signal');await p.locator('#submit-signal-button').click();
 await assertError('submit-signal','Provide the Signal email.');
 assert.equal(await field('submit-signal').evaluate(e=>document.activeElement===e),true);
 await p.locator('#reset-signal-form').click();await noError('submit-signal');
 await field('async-signal').fill('taken');await waitPending('async-signal','Checking project name…');
 await p.locator('#resolve-signal').click();await clearPending('async-signal');await assertError('async-signal','Project name is unavailable.');
 await field('async-signal').fill('free');await waitPending('async-signal','Checking project name…');await noError('async-signal');
 await p.locator('#resolve-signal').click();await clearPending('async-signal');await noError('async-signal');

 await field('email-literal').waitFor();
 await assertError('email-literal','Enter a valid email address (name@example.com).');
 assert.equal(await p.locator('#email-literal .vq-frame .vq-error-icon[aria-hidden=true]').count(),1);
 await field('email-literal').fill('fixed@example.com');await noError('email-literal');
 await noError('email-pristine-required');
 await field('email').waitFor();
 assert.equal(await message('email').count(),0);
 await field('email').fill('not-an-email');await waitText('#email-value','not-an-email');
 await assertError('email','Enter a valid email address (name@example.com).');
 assert.match(await field('email').getAttribute('aria-description'),/valid email/);
 await field('email').fill('name@example.com');await noError('email');
 await field('email-blur').fill('broken');
 await noError('email-blur');await blur();await assertError('email-blur','Enter a valid email address (name@example.com).');
 await field('email-none').fill('broken');await blur();await noError('email-none');
 await field('default-required').fill('');await assertError('default-required','This field is required.');
 await field('default-required').fill('restored');await noError('default-required');
 await field('default-url').fill('broken');await assertError('default-url','Enter a valid absolute URL (https://example.com).');
 await field('default-url').fill('https://example.com');await noError('default-url');
 await field('default-number').fill('11');await assertError('default-number','Enter a value no greater than 10.');
 await field('default-number').fill('10');await noError('default-number');
 await p.locator('#default-textarea textarea').fill('a');await waitText('#default-textarea .vq-error','Enter at least 3 characters.');
 await p.locator('#default-textarea textarea').fill('abc');await noError('default-textarea');
 await field('default-check').uncheck();await assertError('default-check','This field is required.');
 await field('default-check').check();await noError('default-check');
 // Every visible feedback association must resolve to its own text, not a
 // different field's description. External IDs are preserved and deduplicated.
 const describe=id=>field(id).evaluate(el=>(el.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean).map(id=>({id,text:document.getElementById(id)?.textContent})));
 await p.waitForFunction(()=>document.querySelector('#email-help input')?.getAttribute('aria-describedby')?.includes('vq-feedback'));
 const first=await describe('email-help'),second=await describe('email-help-second');
 assert.deepEqual(first.map(x=>x.text?.trim()),['Your address is used for account recovery.','Use your work address.','Never share your password.','Only your team receives updates.']);
 assert.ok(second.every(x=>!first.some(y=>y.id===x.id)&&x.text));
 assert.equal(await field('email-help').getAttribute('aria-labelledby'),'external-email-label');
 assert.equal(new Set(first.map(x=>x.id)).size,first.length);
 await field('email-help').fill('invalid');
 await assertError('email-help','Enter a valid email address (name@example.com).');
 assert.equal(await p.locator('#email-help .vq-frame .vq-error-icon[aria-hidden=true]').count(),1);
 assert.equal(await p.locator('#email-help .vq-warning-icon').count(),0);
 assert.equal((await describe('email-help'))[1].text,'Enter a valid email address (name@example.com).');
 assert.equal((await describe('email-help'))[1].id,first[1].id);
 await field('email-help').fill('help@example.com');
 await noError('email-help');
 assert.equal((await describe('email-help'))[1].text,'Use your work address.');
 const help=p.locator('#email-help .vq-field-help');
 const helpTip=p.locator('.vq-tooltip-overlay').filter({hasText:'Only your team receives updates.'});
 await help.focus();await helpTip.waitFor();
 assert.equal(await help.getAttribute('aria-label'),'Help for Help email');
 const boxes=await p.locator('#email-help').evaluate(el=>{
   const frame=el.querySelector('.vq-frame').getBoundingClientRect(),help=el.querySelector('.vq-field-help').getBoundingClientRect(),input=el.querySelector('input').getBoundingClientRect();
   return {frame:{x:frame.x,y:frame.y,right:frame.right,bottom:frame.bottom},help:{x:help.x,y:help.y,right:help.right,bottom:help.bottom},inputRight:input.right,warningInside:!!el.querySelector('.vq-frame .vq-warning-icon')};
 });
 assert.ok(boxes.help.x>=boxes.inputRight-1 && boxes.help.right<=boxes.frame.right && boxes.help.y>=boxes.frame.y-1 && boxes.help.bottom<=boxes.frame.bottom+1 && boxes.warningInside,'help and warning must occupy inline trailing field space: '+JSON.stringify(boxes));
 await help.press('Escape');await helpTip.waitFor({state:'hidden'});
 await help.hover();await helpTip.waitFor();
 await field('email').hover();await field('email').focus();await helpTip.waitFor({state:'hidden'});

 await field('email-custom').fill('malformed');await assertError('email-custom','Use a corporate email.');
 assert.equal(await message('optional').count(),0);
 assert.equal(await message('off').count(),0);
 await assertError('manual','Server rejected the address.');
 // Reactive validators coexist under their own keys; updates emit once per edit.
 let before=Number((await p.locator('#reactive-state').textContent()).split('|').at(-1));
 await field('reactive').fill('not-email');await assertError('reactive','Enter a valid email address (name@example.com).');await blur();
 await waitText('#reactive-state','not-email|true|true|email||'+(before+1));
 await p.locator('#untouch-reactive').click();await noError('reactive');
 await p.locator('#touch-reactive').click();await assertError('reactive','Enter a valid email address (name@example.com).');
 await field('reactive').fill('me@blocked.example');await assertError('reactive','Policy rejects this domain.');
 await p.locator('#server-error').click();await assertError('reactive','Server policy error.');
 await p.locator('#reset-reactive').click();await noError('reactive');
 await field('reactive').fill('valid@example.com');await blur();await noError('reactive');
 assert.match(await p.locator('#reactive-state').textContent(),/^valid@example.com\|false\|true\|/);
 await assertError('reenable','Enter a valid email address (name@example.com).');
 await p.locator('#disable-control').click();await noError('reenable');await waitText('#reenable-state','true|false|');
 await p.locator('#enable-control').click();await assertError('reenable','Enter a valid email address (name@example.com).');
 await waitText('#reenable-state','false|true|email');
 // Silent Reactive Forms APIs deliberately emit no control events. A host
 // change-detection pass still reconciles the actual errors and flags, including
 // same-value resets and manual error replacements without any CVA write.
 await noError('silent');
 await p.locator('#silent-normal-touch').click();
 await assertError('silent','Policy rejects this domain.');
 const silentBaseline=await p.locator('#silent-events').textContent();
 const silentAct=async(action,state,expectedError=null)=>{
   await p.locator('#silent-'+action).click();
   await waitText('#silent-state',state);
   if(expectedError) await assertError('silent',expectedError);
   else {
     assert.equal(await message('silent').count(),0, 'Stale validation after silent '+action+': '+await message('silent').allTextContents());
     assert.equal(await field('silent').getAttribute('aria-invalid'),null);
   }
   assert.equal(await p.locator('#silent-events').textContent(),silentBaseline,'Silent '+action+' emitted form events or a committed event');
 };
 await silentAct('valid','allowed@example.com|false|true|false|false');
 assert.equal(await field('silent').inputValue(),'allowed@example.com');
 await silentAct('server','allowed@example.com|true|true|false|false','Silent server error.');
 await silentAct('clear','allowed@example.com|false|true|false|false');
 await silentAct('invalid','ops@blocked.example|true|true|false|false','Policy rejects this domain.');
 await silentAct('untouch','ops@blocked.example|true|false|false|false');
 await silentAct('dirty','ops@blocked.example|true|false|true|false','Policy rejects this domain.');
 await silentAct('pristine','ops@blocked.example|true|false|false|false');
 await silentAct('touch','ops@blocked.example|true|true|false|false','Policy rejects this domain.');
 await silentAct('reset','ops@blocked.example|true|false|false|false');
 await silentAct('touch','ops@blocked.example|true|true|false|false','Policy rejects this domain.');
 await silentAct('disable','ops@blocked.example|false|true|false|true');
 assert.equal(await field('silent').isDisabled(),true);
 await silentAct('enable','ops@blocked.example|true|true|false|false','Policy rejects this domain.');
 assert.equal(await field('silent').isDisabled(),false);
 // Silent writes in an isolated OnPush subtree, then detach/rebind its
 // FormControl instance. The old subscription must not affect the new field.
 await assertError('silent-nested','Policy rejects this domain.');
 await p.locator('#nested-valid').click();
 await waitText('#nested-state','valid@example.com|false|true');
 await noError('silent-nested');
 assert.equal(await field('silent-nested').inputValue(),'valid@example.com');
 await p.locator('#nested-invalid').click();
 await waitText('#nested-state','ops@blocked.example|true|true');
 await assertError('silent-nested','Policy rejects this domain.');
 await p.locator('#nested-reset').click();
 await waitText('#nested-state','ops@blocked.example|true|false');
 await noError('silent-nested');
 await p.locator('#nested-replace').click();
 await waitText('#nested-state','fresh@example.com|false|false');
 await noError('silent-nested');
 assert.equal(await field('silent-nested').inputValue(),'fresh@example.com');
 await p.locator('#nested-old-error').click();
 await noError('silent-nested');
 await p.locator('#nested-new-error').click();
 await waitText('#nested-state','fresh@example.com|true|true');
 await assertError('silent-nested','Replacement error.');

 // Signal Forms schema errors take priority; reset clears UI state while schema owns validity.
 assert.equal(await message('signal').count(),0);
 await field('signal').fill('bad');await assertError('signal','Use a valid schema email.');await blur();
 await waitText('#signal-state','bad|true|true');
 await p.locator('#reset-signal').click(); await noError('signal');
 await waitText('#signal-state','bad|true|false');
 await field('signal').fill('good@example.com');await blur();await noError('signal');
 await waitText('#signal-state','good@example.com|false|true');
 await p.locator('#force-invalid').click();await assertError('signal-manual','Explicit external error.');
 // Template-driven validators are registered too.
 await field('ngmodel').fill('broken');await assertError('ngmodel','Enter a valid email address (name@example.com).');await blur();
 await waitText('#ngmail-state','broken|true|true');
 // Percentage points: no hidden scaling or rounding, native number type.
 assert.equal(await field('percent').inputValue(),'25'); assert.equal(await field('percent').getAttribute('min'),'0');
 assert.equal(await field('percent').getAttribute('max'),'100'); assert.match(await field('percent').getAttribute('aria-description'),/percent/);
 await field('percent').fill('33.25');await waitText('#percent-state','33.25|1'); await noError('percent');
 await field('percent').fill('101');await blur();await assertError('percent','Discount may not exceed 100%.');
 await waitText('#percent-state','101|2');
 await field('percent').fill('33.255');await assertError('percent','Use no more than 2 decimal places.');
 await waitText('#percent-state','33.255|3');
 await field('percent').fill('99.99');await noError('percent');
 assert.equal(await message('large-valid').count(),0);
 assert.equal(await message('offset-valid').count(),0);
 await assertError('large-invalid','Choose a value in increments of 0.01.');
 await field('percent').fill(''); await field('percent').press('e');await blur();
 await assertError('percent','Enter a valid number.');
 const userCommits=Number((await p.locator('#percent-state').textContent()).split('|').at(-1));
 await p.locator('#write-percent').click(); await noError('percent');
 await waitText('#percent-state','7|'+userCommits);
 assert.equal(await field('percent').inputValue(),'7');
 before=Number((await p.locator('#growth-state').textContent()).split('|').at(-1));
 await field('percent-custom').fill('-50.5');await blur();await noError('percent-custom');
 await waitText('#growth-state','-50.5|false||'+(before+1));
 assert.equal(await p.locator('#percent-custom .vq-percent').innerText(),'pct');
 await field('percent-custom').fill('201');await assertError('percent-custom','Enter a value no greater than 200.');
 await p.locator('#reset-growth').click();await noError('percent-custom');
 assert.equal(await field('percent-custom').inputValue(),'125.5');
 // Bad numeric draft stays invalid, preserves model, then reset restores input.
 await field('percent-custom').fill('');
 await p.waitForFunction(()=>document.querySelector('#growth-state')?.textContent?.startsWith('|false||'));
 await field('percent-custom').press('e'); await blur();
 // The native event precedes Angular's rendered form-state output.
 // Await the exact invalid number state without changing its assertions.
 await p.waitForFunction(()=>/^\|true\|number\|\d+$/.test(document.querySelector('#growth-state')?.textContent??''));
 assert.match(await p.locator('#growth-state').textContent(),/\|true\|number\|/);
 await assertError('percent-custom','Enter a valid number.');
 await p.locator('#reset-growth').click(); await noError('percent-custom');
 assert.equal(await field('percent-custom').inputValue(),'125.5');
 assert.equal(await message('numeric').count(),0);
 await assertError('required-number','This field is required.');
 await p.locator('#bound').click();await assertError('dynamic','Enter a value no greater than 3.');
 await waitText('#bounded-state','maximum');
 for(const [id,value] of Object.entries({text:'Enter at least 3 characters.',textarea:'Enter no more than 3 characters.',password:'Enter a value in the required format.',custom:'Name is already in use.',url:'Enter a valid absolute URL (https://example.com).',tel:'Enter at least 4 characters.',month:'Choose a month on or before 2026-10.',check:'This field is required.',switch:'This field is required.',radio:'This field is required.',select:'This field is required.',multi:'This field is required.',slider:'Enter a value no greater than 5.',date:'This field is required.'})) {
   await waitText('#'+id+' .vq-error',value);
 }
 assert.equal(await message('tel-form').count(),0);
 await p.locator('#write-phone').click(); await waitText('#tel-form-state','minLength');
 await p.locator('#code-only').click(); await waitText('#tel-form-state','required');
 // Updating the calling-code catalogue changes the local number used by
 // intrinsic constraints without changing the FormControl's full value.
 await waitText('#tel-dynamic-state','+911234|true|minLength');
 await assertError('tel-dynamic','Enter at least 5 characters.');
 await p.locator('#change-phone-countries').click();
 await waitText('#tel-dynamic-state','+911234|false|');
 await noError('tel-dynamic');
 assert.equal(await field('tel-dynamic').inputValue(),'11234');
 await p.locator('#restore-phone-countries').click();
 await waitText('#tel-dynamic-state','+911234|true|minLength');
 await assertError('tel-dynamic','Enter at least 5 characters.');
 assert.equal(await field('tel-dynamic').inputValue(),'1234');
 await field('check').check();await noError('check');
 await p.locator('#radio input').check();await noError('radio');
 await p.locator('#select .vq-trigger').click();await p.locator('#select .vq-option').click();await noError('select');
 assert.deepEqual(errors,[]);
 console.log('Enterprise validation browser contract passed: direct, reactive, Signal Forms, ngModel; percentage, intrinsic and custom constraints, error precedence and reset.');
} finally {await browser?.close();await new Promise(resolve=>server.close(resolve));}
