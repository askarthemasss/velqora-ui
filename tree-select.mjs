import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { createStaticTestServer } from './scripts/test-static-server.mjs';
import { execFileSync } from 'node:child_process';
execFileSync('node_modules/.bin/ng',['build','tree-select-tests'],{stdio:'inherit'});
const server=createStaticTestServer('dist/tree-select-tests/browser');
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser,passed=0;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
 for(const width of [320,390,1280])for(const colorScheme of ['light','dark']){
  const page=await browser.newPage({viewport:{width,height:844},colorScheme,reducedMotion:'reduce',hasTouch:width===320});
  page.setDefaultTimeout(6000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  const target=id=>page.locator('#'+id);
  const text=(id,value)=>page.waitForFunction(([id,value])=>document.querySelector('#'+id)?.textContent===value,[id,value]);
  const direct=target('direct'), trigger=direct.locator('.vq-trigger'), panel=direct.getByRole('dialog');
  const sf=target('signal'),sfTrigger=sf.locator('.vq-trigger');
  await text('signal-valid','false');
  await sfTrigger.waitFor();
  await page.waitForFunction(()=>document.querySelector('#signal .vq-trigger').getAttribute('aria-labelledby')?.split(' ').length===2);
  assert.equal(await sf.getByRole('alert').count(),0,'pristine required Signal Forms remains visually quiet');
  assert.equal(await sfTrigger.getAttribute('aria-invalid'),'true');
  assert.equal(await sfTrigger.getAttribute('aria-required'),'true');
  assert.equal(await sf.getByRole('combobox',{name:'Signal folders Choose an option'}).count(),1);
  await sfTrigger.focus();await target('after').focus();
  await sf.getByRole('alert').filter({hasText:'This field is required.'}).waitFor();
  await target('reset-signal').click();
  await sf.getByRole('alert').waitFor({state:'detached'});
  await target('toggle-force').click();
  await sf.getByRole('alert').filter({hasText:'Forced application error.'}).waitFor();
  await target('toggle-force').click();await sf.getByRole('alert').waitFor({state:'detached'});
  await target('toggle-policy').click();assert.equal(await sf.getByRole('alert').count(),0);
  await sfTrigger.focus();await target('after').focus();
  await sf.getByRole('alert').filter({hasText:'Schema policy error.'}).waitFor();
  await target('toggle-mode').click();await sf.getByRole('alert').waitFor({state:'detached'});
  await target('toggle-policy').click();await target('toggle-mode').click();await target('reset-signal').click();
  await sf.getByRole('alert').waitFor({state:'detached'});
  const row=(root,name)=>root.getByRole('treeitem',{name,exact:true});
  const search=panel.getByRole('searchbox');
  const initial=await target('below').boundingBox();
  await trigger.click();await panel.waitFor();await search.waitFor();assert.equal(await search.evaluate(e=>e===document.activeElement),true);
  assert.equal(await trigger.getAttribute('aria-expanded'),'true');
  assert.equal((await target('below').boundingBox()).y,initial.y);
  let rect=await panel.boundingBox();assert.ok(rect.x>=0&&rect.x+rect.width<=width&&rect.y>=0&&rect.y+rect.height<=844);
  await search.fill('Beta');await row(panel,'Beta').waitFor();assert.equal(await row(panel,'Project').count(),1);assert.equal(await row(panel,'Alpha').count(),0);
  await search.press('ArrowDown');await page.waitForFunction(()=>document.activeElement?.getAttribute('role')==='treeitem');
  await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');
  await text('direct-value','beta');await panel.waitFor({state:'hidden'});assert.equal(await trigger.evaluate(e=>e===document.activeElement),true);await text('commits','1');
  await direct.getByRole('button',{name:'Clear selection'}).click();await text('direct-value','');await direct.getByRole('alert').filter({hasText:'This field is required.'}).waitFor();assert.equal(await trigger.getAttribute('aria-invalid'),'true');assert.equal(await direct.locator('.vq-tree-select-frame .vq-feedback-icon').count(),1);
  const feedback=direct.locator(".vq-tree-select-frame .vq-help, .vq-tree-select-frame > .vq-feedback-icon");
  assert.equal(await feedback.count(),1);
  const help=direct.getByRole("button",{name:"Help for Folder"});
  assert.equal(await help.locator(".vq-error-icon").count(),1);
  await page.waitForFunction(()=>document.querySelector("#direct .vq-trigger")===document.activeElement);
  const focus=await direct.locator(".vq-tree-select-frame").evaluate(e=>({style:getComputedStyle(e).outlineStyle,border:getComputedStyle(e).borderTopWidth,outline:getComputedStyle(e).outlineWidth,offset:getComputedStyle(e).outlineOffset}));
  assert.equal(focus.style,"solid");assert.equal(focus.border,"1px");assert.equal(focus.outline,"2px");assert.equal(focus.offset,"2px");
  await help.focus();
  await page.locator(".vq-tooltip-overlay:visible").filter({hasText:"Pick a folder"}).waitFor();
  await help.press("Escape");await page.locator(".vq-tooltip-overlay:visible").waitFor({state:"hidden"});
  await trigger.click();await search.fill('nonsense');await panel.getByText('No matching options',{exact:true}).waitFor();await page.keyboard.press('Escape');await panel.waitFor({state:'hidden'});assert.equal(await trigger.evaluate(e=>e===document.activeElement),true);
  // The overlay is intentionally allowed to cover content below the field.
  // Make the outside-click target a real, uncovered button above the trigger,
  // rather than relying on font/viewport-dependent space beneath the dropdown.
  await page.evaluate(()=>window.scrollTo(0,0));
  await trigger.click();await panel.waitFor({state:'visible'});
  const outside=target('before');
  await page.waitForFunction(()=>{
    const button=document.querySelector('#before'),rect=button?.getBoundingClientRect();
    if(!rect)return false;
    const hit=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
    return hit!==null&&button.contains(hit);
  });
  await outside.click();await panel.waitFor({state:'hidden'});
  assert.equal(await outside.evaluate(e=>e===document.activeElement),true);
  await target('multiple').click();await trigger.click();await row(panel,'Project').click();await row(panel,'Alpha').click();await row(panel,'Beta').click();await text('direct-value','alpha|beta');assert.equal(await panel.isVisible(),true);
  await row(panel,'Disabled').click({force:true});await text('direct-value','alpha|beta');
  await row(panel,'Alpha').click();await text('direct-value','beta');
  await row(panel,'Lazy').click();await text('loads','1');await row(panel,'Lazy').getByText('Loading…').waitFor();
  await page.keyboard.press('Escape');await target('finish').click();await trigger.click();await row(panel,'Loaded').click();await text('direct-value','beta|loaded');await text('loads','1');
  await page.keyboard.press('Escape');await target('lock').click();await direct.locator('.vq-trigger:disabled').waitFor();
  await target('lock').click();await direct.locator('.vq-trigger:not(:disabled)').waitFor();await target('readonly').click();await direct.locator('.vq-trigger[aria-readonly=true]').waitFor();await trigger.click({force:true});assert.equal(await panel.count(),0);await target('readonly').click();await direct.locator('.vq-trigger:not([aria-readonly])').waitFor();
  await target('loading').click();await trigger.click();await panel.getByRole('status').filter({hasText:'Loading…'}).waitFor();await page.keyboard.press('Escape');await target('loading').click();
  await target('write').click();await text('direct-value','beta');assert.match(await trigger.innerText(),/Beta/);
  await target('reset').click();await text('direct-value','');
  async function choose(id,name,q=name){
    const root=target(id);await root.locator('.vq-trigger').click();const d=root.getByRole('dialog');await d.getByRole('searchbox').fill(q);await row(d,name).click();
  }
  await choose('reactive','Alpha');await text('legacy-value','alpha');await text('valid','true');
  await target('after').click();await text('legacy-touched','true');
  await target('reset-legacy').click();await text('legacy-value','');await text('valid','false');
  await target('disable-legacy').click();await target('reactive').locator('.vq-trigger:disabled').waitFor();
  await choose('model','Other');await text('template-value','other');
  await choose('signal','Beta');await text('signal-value','beta');await text('signal-valid','true');await page.keyboard.press('Escape');assert.equal(await sf.getByRole('combobox',{name:'Signal folders Beta'}).count(),1);
  await target('reset-signal').click();await text('signal-value','');await text('signal-valid','false');await sf.getByRole('alert').waitFor({state:'detached'});
  for(const [field,submit,reset] of [['submit-tree','submit-tree-button','submit-tree-reset'],['submit-template-tree','submit-template-button','submit-template-reset']]){
    const root=target(field);
    assert.equal(await root.getByRole('alert').count(),0);
    await target(submit).click();await root.getByRole('alert').filter({hasText:'This field is required.'}).waitFor();
    await target(reset).click();await root.getByRole('alert').waitFor({state:'detached'});
  }
  const app=target('app-submitted-tree');
  assert.equal(await app.getByRole('alert').count(),0);
  await target('app-submit').click();await app.getByRole('alert').filter({hasText:'This field is required.'}).waitFor();
  await target('app-submit').click();await app.getByRole('alert').waitFor({state:'detached'});
  const rtl=target('rtl');const rtlHelp=rtl.getByRole("button",{name:"Help for RTL"});
  assert.equal(await rtl.locator(".vq-tree-select-frame .vq-help, .vq-tree-select-frame > .vq-feedback-icon").count(),1);
  assert.equal(await rtlHelp.locator(".vq-error-icon").count(),1);
  const helpRect=await rtlHelp.boundingBox(),controlRect=await rtl.locator(".vq-trigger").boundingBox();
  assert.ok(helpRect.x<controlRect.x,"RTL trailing help is visually on the left");
  await rtlHelp.focus();await page.locator(".vq-tooltip-overlay:visible").filter({hasText:"RTL folder help"}).waitFor();
  await rtlHelp.press("Escape");await page.locator(".vq-tooltip-overlay:visible").waitFor({state:"hidden"});
  await rtl.locator('.vq-trigger').click();const rtlDialog=rtl.getByRole('dialog');await row(rtlDialog,'Project').focus();await page.keyboard.press('ArrowLeft');await row(rtlDialog,'Alpha').waitFor();await page.keyboard.press('ArrowLeft');await page.keyboard.press('Enter');await rtl.locator('.vq-summary').getByText('Alpha',{exact:true}).waitFor();
  const scroll=target('scroll');await scroll.locator('.vq-trigger').scrollIntoViewIfNeeded();await scroll.locator('.vq-trigger').click();const sp=scroll.getByRole('dialog');await sp.waitFor();rect=await sp.boundingBox();assert.ok(rect.x>=0&&rect.x+rect.width<=width&&rect.y>=0&&rect.y+rect.height<=844);await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.deepEqual(errors,[]);
  await page.close();passed++;
 }
 console.log(passed+' TreeSelect browser scenarios: direct/CVA/ngModel/Signal Forms, searchable hierarchy, lazy loading, non-modal popover/RTL, disabled/readonly/validation, responsive themes passed.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
