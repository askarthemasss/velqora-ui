import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { execFileSync } from 'node:child_process';

execFileSync('node_modules/.bin/ng', ['build','density-tests'], {stdio:'inherit'});
const root=resolve('dist/density-tests/browser');
const server=createServer(async(req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const path=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!path.startsWith(root+sep))return res.writeHead(404).end();
  try {
    const data=await readFile(path);
    res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[extname(path)]??'application/octet-stream'}).end(data);
  } catch {res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
const measure=loc=>loc.evaluate(e=>{
  const b=e.getBoundingClientRect(), s=getComputedStyle(e);
  return {height:b.height,width:b.width,font:parseFloat(s.fontSize)};
});
const close=(actual,expected,label)=>assert.ok(Math.abs(actual-expected)<1,label+' expected '+expected+'px, got '+actual+'px');
try{
 const url='http://127.0.0.1:'+server.address().port;
 const missing=await fetch(url+'/missing-density-test-asset.js');
 assert.equal(missing.status,404,'a missing asset must return one 404 response');
 await missing.text();
 assert.equal((await fetch(url+'/')).status,200,'server survives missing assets');
 browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
 for(const contextOptions of [
   {viewport:{width:1280,height:900}},
   {viewport:{width:390,height:844},isMobile:true,hasTouch:true},
 ]){
  const context=await browser.newContext(contextOptions),page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  const touch=await page.evaluate(()=>matchMedia('(pointer:coarse)').matches);
  assert.equal(touch,!!contextOptions.hasTouch,'verify actual coarse-pointer context');
  for(const [density,desktop,desktopFont] of [['compact',32,14],['regular',40,14],['large',48,16]]){
    const group=page.locator('#'+density),height=touch?48:desktop,font=touch?16:desktopFont,minimumTarget=touch?44:24;
    await group.locator('vq-input').first().waitFor();
    for(const selector of [
      'vq-input:not(:has(.vq-frame)) input','vq-input .vq-frame',
      'vq-search .vq-frame','vq-number:not(:has(.vq-frame)) input','vq-number .vq-frame',
      'vq-select:not(.feedback-density) .vq-trigger','vq-multi-select:not(.feedback-density) .vq-trigger','vq-date .vq-frame',
      'vq-time .vq-frame','vq-color:not(.feedback-density) input[type=color]',
      'vq-password .vq-frame','vq-email input','vq-tel .vq-frame','vq-url input','vq-month input','vq-autocomplete .vq-frame',
      'vq-button button',
    ]){
      const loc=group.locator(selector);
      assert.ok(await loc.count()>0,density+' fixture missing '+selector);
      for(const entry of await loc.all()){
        const m=await measure(entry);
        close(m.height,height,density+' '+selector);
        close(m.font,font,density+' '+selector+' font');
      }
    }
    for(const selector of [
      'vq-radio .vq-radio-option','vq-checkbox label','vq-switch label','vq-date .vq-suffix:not([hidden])',
      'vq-time .vq-suffix:not([hidden])','vq-search .vq-suffix','vq-password .vq-suffix','vq-button button.icon-only',
    ]){
      for(const entry of await group.locator(selector).all()){
        const m=await measure(entry);
        assert.ok(m.height>=minimumTarget-1&&m.width>=minimumTarget-1,density+' '+selector+' accessible target '+JSON.stringify(m));
      }
    }
    const textarea=await measure(group.locator('vq-textarea textarea'));
    assert.ok(textarea.height>=80,'textarea remains multiline');
    const slider=await measure(group.locator('vq-slider input[type=range]'));
    assert.ok(slider.height>=minimumTarget-1,'slider target');
    for(const frame of await group.locator('.feedback-density .vq-frame').all()){
      close((await measure(frame)).height,height,'status affixes must not enlarge control height');
      const error=frame.locator('.vq-error-icon');assert.equal(await error.count(),1);
      const help=frame.locator('.vq-field-help');assert.equal(await help.count(),1);
    }
    for(const control of await group.locator('vq-select.feedback-density,vq-multi-select.feedback-density').all()){
      await control.locator('.vq-trigger').click();
      const listbox=control.locator('[role=listbox]');await listbox.waitFor();
      assert.equal(await listbox.getAttribute('aria-required'),'true','required listbox must be announced');
      await page.keyboard.press('Escape');await listbox.waitFor({state:'detached'});
    }
    const select=group.locator('vq-select:not(.feedback-density) .vq-trigger');
    await select.click();const option=group.locator('vq-select:not(.feedback-density) .vq-option').first();
    await option.waitFor();
    close((await measure(option)).height,height,'dropdown row height matches trigger');
    await page.keyboard.press('Escape');
    await option.waitFor({state:'detached'});
    console.log(density+' '+(touch?'coarse':'fine')+' control height '+height+'px and font '+font+'px');
  }
  const surfaces=page.locator('#surfaces'),height=touch?48:40;
  for(const selector of ['vq-table input','vq-accordion summary','vq-dialog button','vq-tabs button','vq-stepper li button','vq-empty button','vq-tooltip button']){
    const m=await measure(surfaces.locator(selector).first());
    close(m.height,height,'surface '+selector);
  }
  for(const entry of await surfaces.locator('vq-pagination button').all()){
    const m=await measure(entry);close(m.height,height,'pagination target');assert.ok(m.width>=height-1);
  }
  const overrides=page.locator('#overrides');
  const explicit=await measure(overrides.locator('vq-input input').first());
  close(explicit.height,52,'explicit input min-height preserved');close(explicit.width,180,'explicit width preserved');
  const token=await measure(overrides.locator('vq-input input').nth(1));
  close(token.height,56,'global density height token');close(token.font,18,'global font size token');
  const button=await measure(overrides.locator('vq-button button').first());
  close(button.height,52,'explicit button height preserved');close(button.width,150,'explicit button width preserved');
  close((await measure(overrides.locator('vq-button button').nth(1))).height,56,'button minimum-height override');
  const long=overrides.locator('vq-select .vq-trigger');
  assert.ok((await measure(long)).height>=(touch?48:32),'long label grows to fit');
  assert.equal(await long.evaluate(e=>e.scrollHeight>e.clientHeight+1),false,'wrapped label must not clip');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'no horizontal overflow');
  assert.deepEqual(errors,[]);await context.close();
 }
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
