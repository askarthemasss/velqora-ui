import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {execFileSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
if(!process.argv.includes('--reuse-build'))execFileSync('node_modules/.bin/ng',['build','checkbox-group-tests'],{stdio:'inherit'});
const root=resolve('dist/checkbox-group-tests/browser'),screenshots=process.env.SCREENSHOT_DIR;
if(screenshots)mkdirSync(screenshots,{recursive:true});
const server=createServer(async(req,res)=>{
 const path=resolve(root,'.'+(req.url==='/'?'/index.html':req.url));if(!path.startsWith(root+sep))return res.writeHead(404).end();
 try{const data=await readFile(path);res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[extname(path)]??'application/octet-stream'}).end(data);}
 catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser,cases=0;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
 for(const [width,touch] of [[320,false],[390,true],[1280,false]])for(const colorScheme of ['light','dark']){
  const context=await browser.newContext({viewport:{width,height:900},colorScheme,hasTouch:touch,isMobile:touch});
  const page=await context.newPage();page.setDefaultTimeout(12000);const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error'&&!e.text().includes('404'))errors.push(e.text())});
  await page.goto('http://127.0.0.1:'+server.address().port);
  const id=x=>page.locator('#'+x),text=(key,value)=>page.waitForFunction(([key,value])=>document.querySelector('#'+key)?.textContent===value,[key,value]);
  const direct=id('direct'),group=direct.getByRole('group',{name:'Access scopes'}),check=(host,name)=>host.getByRole('checkbox',{name,exact:true});
  const master=check(direct,'Select all'),alpha=check(direct,'Alpha'),beta=check(direct,'Beta'),gamma=check(direct,'Gamma'),blocked=check(direct,'Blocked');
  await group.waitFor();await text('direct-value','blocked|unlisted|alpha');
  assert.equal(await blocked.isChecked(),true);assert.equal(await blocked.isDisabled(),true);
  assert.equal(await master.evaluate(e=>e.indeterminate),true);assert.equal(await master.getAttribute('aria-checked'),'mixed');
  await page.waitForFunction(()=>document.querySelector('#direct fieldset').getAttribute('aria-describedby')?.includes('selection-rules'));
  assert.ok(await group.evaluate(e=>e.getAttribute('aria-describedby').split(/\s+/).some(id=>document.getElementById(id)?.textContent.includes('Select at least 2 options.'))),'fieldset exposes group count instructions');
  await id('cap').click();await master.click();await text('direct-value','blocked|unlisted|alpha|beta');await text('direct-commits','1');
  assert.equal(await master.evaluate(e=>e.indeterminate),true,'cap prevents full checked master');assert.equal(await master.isDisabled(),true);assert.equal(await gamma.isDisabled(),true);
  await id('uncap').click();await master.click();await text('direct-value','blocked|unlisted|alpha|beta|gamma');
  assert.equal(await master.isChecked(),true);assert.equal(await master.evaluate(e=>e.indeterminate),false);
  await master.focus();await master.press('Space');await text('direct-value','blocked|unlisted');
  assert.equal(await blocked.isChecked(),true);assert.equal(await master.evaluate(e=>e.indeterminate),false);
  assert.equal(await master.isChecked(),false);await text('direct-commits','3');await text('direct-frozen','true');
  await alpha.click();await text('direct-value','blocked|unlisted|alpha');
  await id('readonly').click();await page.waitForFunction(()=>document.querySelector('#direct input[data-vq-master]').getAttribute('aria-disabled')==='true');
  await master.focus();await master.press('Space');await alpha.focus();await alpha.press('Space');await text('direct-value','blocked|unlisted|alpha');
  assert.equal(await alpha.isChecked(),true);await id('readonly').click();await id('lock').click();
  await page.waitForFunction(()=>[...document.querySelectorAll('#direct input')].every(e=>e.disabled));await id('lock').click();
  await id('external-write').click();await text('direct-value','blocked|unlisted|beta');await text('direct-commits','4');
  await id('replace-options').click();await check(direct,'Delta').waitFor();assert.equal(await check(direct,'Alpha').count(),0);assert.equal(await beta.isChecked(),true);
  await master.click();await text('direct-value','blocked|unlisted|beta|delta');await master.click();await text('direct-value','blocked|unlisted');
  const reactive=id('reactive'),rfMaster=check(reactive,'Select all');
  await text('reactive-state','/true/false');assert.equal(await reactive.getByRole('alert').count(),0);
  await check(reactive,'Alpha').click();await text('reactive-state','alpha/true/false');
  await reactive.getByRole('alert').filter({hasText:'Select at least 2 options.'}).waitFor();
  await check(reactive,'Beta').click();await text('reactive-state','alpha|beta/false/false');
  await id('after').focus();await text('reactive-state','alpha|beta/false/true');
  await id('reset-reactive').click();await text('reactive-state','/true/false');await reactive.getByRole('alert').waitFor({state:'detached'});
  await id('rollback').click();await rfMaster.click();await text('reactive-state','/true/false');await text('reactive-commits','2');
  assert.equal(await rfMaster.isChecked(),false);assert.equal(await check(reactive,'Alpha').isChecked(),false);assert.equal(await rfMaster.evaluate(e=>e.indeterminate),false);
  const template=id('template');await check(template,'Alpha').click();await text('template-value','alpha');await check(template,'Select all').click();await text('template-value','alpha|beta|gamma');
  const signal=id('signal');await text('signal-state','/true');assert.equal(await signal.getByRole('alert').count(),0);
  await check(signal,'Alpha').click();await text('signal-state','alpha/false');await check(signal,'Alpha').click();await text('signal-state','/true');await signal.getByRole('alert').waitFor();
  await id('reset-signal').click();await text('signal-state','/true');await signal.getByRole('alert').waitFor({state:'detached'});
  const rtl=id('rtl'),rtlMaster=check(rtl,'Select all');await rtl.getByRole('alert').waitFor();
  const label=rtl.locator('.vq-check-master');const box=await label.boundingBox();assert.ok(box.width>=24&&box.height>=(touch?44:24),'native label target');
  const option=rtl.locator('.vq-check-options .vq-check-option').first(),input=await option.locator('input').boundingBox(),span=await option.locator('.vq-option-copy > span').first().boundingBox();
  assert.ok(input.x>span.x,'RTL native option appears on logical leading edge');
  if(screenshots){await rtl.scrollIntoViewIfNeeded();await rtl.screenshot({path:screenshots+'/rtl-'+width+'-'+colorScheme+'.png'});}
  await rtlMaster.focus();await rtlMaster.press('Space');assert.equal(await rtlMaster.isChecked(),true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.deepEqual(errors,[]);cases++;await context.close();
 }
 console.log(cases+' CheckboxGroup contexts: native mixed/disabled/readonly, max/min/required, immutable direct, CVA/Signal/ngModel, reset, rollback, RTL and touch targets passed.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
