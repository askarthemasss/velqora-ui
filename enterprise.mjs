import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { execFileSync } from 'node:child_process';

execFileSync('node_modules/.bin/ng', ['build','enterprise-tests'], {stdio:'inherit'});
const root=resolve('dist/enterprise-tests/browser');
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const path=resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
 if(!path.startsWith(root+sep)){res.writeHead(404).end();return;}
 try{const data=await readFile(path);res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[extname(path)]??'application/octet-stream'}).end(data);}
 catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
 for(const width of [320,390,1280]){
  const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(10000);
  await page.goto('http://127.0.0.1:'+server.address().port);
  const l=s=>page.locator(s);
  const skeleton=l('#skeleton');
  await skeleton.waitFor();
  assert.equal(await skeleton.getAttribute('role'),'status');
  assert.match(await skeleton.textContent(),/Loading customers/);
  assert.equal(await skeleton.locator('.vq-skeleton-line').count(),4);
  assert.equal(await skeleton.locator('.custom-skeleton').count(),1);
  const st=await skeleton.locator('.vq-skeleton-line').first().evaluate(el=>{const s=getComputedStyle(el);return [s.height,s.borderRadius,s.backgroundColor,s.animationName]});
  assert.deepEqual(st,['12px','3px','rgb(120, 154, 188)','none']);
  const circle=l('#circle');
  assert.equal(await circle.getAttribute('aria-hidden'),'true');
  assert.equal(await circle.getAttribute('role'),null);
  const circleSize=await circle.locator('.vq-skeleton-line').evaluate(el=>[el.getBoundingClientRect().width,el.getBoundingClientRect().height,getComputedStyle(el).borderRadius]);
  assert.deepEqual(circleSize,[42,42,'50%']);
  assert.equal(await l('#clamped .vq-skeleton-line').count(),100);
  assert.equal(await l('#unsafe').evaluate(e=>e.style.getPropertyValue('--vq-skeleton-color')),'');
  assert.equal(await l('#unsafe').evaluate(e=>e.style.getPropertyValue('--vq-skeleton-width')),'');
  assert.equal(await page.getByRole('group',{name:'No invoices'}).count(),1);
  await page.getByRole('button',{name:'Create',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#calls')?.textContent?.trim()==='1');
  assert.equal(await l('#projection .vq-empty-icon').count(),0);
  assert.match(await l('#projection').innerText(),/Custom body/);
  assert.equal(await l('#projection section').evaluate(e=>getComputedStyle(e).textAlign),'start');
  const tip=l('#tip');
  await page.waitForFunction(()=>document.querySelector('#tip')?.getAttribute('aria-describedby')?.includes('vq-tooltip-desc-'));
  const described=await tip.getAttribute('aria-describedby');
  const tokens=described.split(/\s+/);
  assert.equal(tokens[0],'prior-description');assert.equal(tokens.length,2);
  const desc=l('#'+tokens[1]);
  assert.equal(await desc.textContent(),'Download all customer rows');
  await tip.focus();
  const overlay=l('.vq-tooltip-overlay:not([hidden])');
  await overlay.waitFor();
  assert.equal(await overlay.textContent(),'Download all customer rows');
  assert.equal(await overlay.evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(18, 52, 86)');
  const fits=await overlay.evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&r.height>0;});
  assert.equal(fits,true);
  const bounds=await overlay.boundingBox(),hostBounds=await tip.boundingBox();
  assert.ok(bounds.y>=hostBounds.y+hostBounds.height);
  await page.keyboard.press('Escape');
  await overlay.waitFor({state:'hidden'});
  assert.equal(await tip.evaluate(e=>e===document.activeElement),true);
  await l('#description').click();
  await page.waitForFunction(()=>document.querySelector('#tip')?.getAttribute('aria-describedby')?.includes('replacement-description vq-tooltip-desc-'));
  assert.equal(await tip.getAttribute('aria-describedby'),'replacement-description '+tokens[1]);
  // Input bindings update on Angular's next render. A synchronous focus can
  // open the previous tooltip immediately; wait for the real description
  // before checking the new literal text, not just overlay visibility.
  const replacementText='<img src=x onerror=alert(1)>';
  await l('#text').click();
  await page.waitForFunction(([id,expected])=>document.getElementById(id)?.textContent===expected,[tokens[1],replacementText]);
  assert.equal(await desc.textContent(),replacementText);
  assert.equal(await desc.locator('img').count(),0);
  await tip.focus();await overlay.waitFor();
  assert.equal(await overlay.textContent(),replacementText);assert.equal(await overlay.locator('img').count(),0);
  await l('#disable').click();
  await l('#empty button:disabled').waitFor();
  assert.equal(await page.getByRole('button',{name:'Create',exact:true}).isDisabled(),true);
  await page.waitForFunction(()=>document.querySelector('#tip')?.getAttribute('aria-describedby')==='replacement-description');
  await tip.focus();assert.equal(await overlay.count(),0);
  await l('#disable').click();await l('#empty button:enabled').waitFor();await tip.hover();await overlay.waitFor();
  // Hoverable content remains visible even after the pointer leaves the host.
  await overlay.hover();await page.waitForTimeout(220);assert.equal(await overlay.count(),1);
  await l('#remove').click();
  await page.waitForFunction(id=>!document.getElementById(id),tokens[1]);await overlay.waitFor({state:'hidden'});
  const edge=l('#near-edge');await edge.focus();await overlay.waitFor();
  assert.equal(await overlay.evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;}),true);
  assert.ok((await overlay.boundingBox()).y>=(await edge.boundingBox()).y);
  await page.keyboard.press('Escape');await overlay.waitFor({state:'hidden'});
  await l('#open-modal').click();
  await l('#modal').waitFor(); await l('#inner-tip').focus(); await overlay.waitFor();
  await page.keyboard.press('Escape'); await overlay.waitFor({state:'hidden'});
  assert.equal(await l('#modal').evaluate(e=>e.open),true,'First Escape should dismiss the focused tooltip, not its owning modal');
  assert.equal(await l('#inner-tip').evaluate(e=>e===document.activeElement),true);
  await page.keyboard.press('Escape');await l('#modal').waitFor({state:'hidden'});
  await l('#nested-tip').focus();await overlay.waitFor();
  await page.keyboard.press('Escape');await overlay.waitFor({state:'hidden'});
  assert.equal(await l('#parent-escapes').innerText(),'0','Tooltip consumes Escape before a containing picker');
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.querySelector('#parent-escapes')?.textContent?.trim()==='1');
  await l('#rtl').focus();await overlay.waitFor();
  assert.equal(await overlay.evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth;}),true);
  const unnamed=l('#unnamed-menu button.vq-menu-trigger');assert.equal(await unnamed.getAttribute('aria-label'),'Explicit commands');
  const menu=l('#menu button.vq-menu-trigger');
  await menu.focus();await page.keyboard.press('ArrowDown');
  const commands=l('#menu [role=menuitem]');
  await commands.first().waitFor();await page.waitForFunction(()=>document.activeElement?.textContent?.includes('Edit'));
  assert.equal(await menu.getAttribute('aria-expanded'),'true');
  const menuId=await menu.getAttribute('aria-controls');assert.ok(menuId);assert.equal(await l('#'+menuId).getAttribute('role'),'menu');
  assert.equal(await commands.nth(1).isDisabled(),true);
  await page.keyboard.press('ArrowDown');assert.match(await page.evaluate(()=>document.activeElement?.textContent),/Archive/);
  await page.keyboard.press('Home');assert.match(await page.evaluate(()=>document.activeElement?.textContent),/Edit/);
  await page.keyboard.press('End');await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('#command')?.textContent==='archive');
  assert.equal(await menu.getAttribute('aria-expanded'),'false');assert.equal(await menu.evaluate(e=>e===document.activeElement),true);
  await page.keyboard.press('Space');await commands.first().waitFor();
  await page.keyboard.press('Escape');await commands.first().waitFor({state:'detached'});assert.equal(await menu.evaluate(e=>e===document.activeElement),true);
  await menu.click();await commands.first().waitFor();
  const menuBounds=await l('#menu [role=menu]').boundingBox();assert.ok(menuBounds.x>=0&&menuBounds.x+menuBounds.width<=width+1);
  await page.keyboard.press('Tab');await commands.first().waitFor({state:'detached'});assert.equal(await l('#after-menu').evaluate(e=>e===document.activeElement),true);
  await menu.focus();await page.keyboard.press('ArrowDown');await commands.first().waitFor();
  await page.keyboard.press('a');assert.match(await page.evaluate(()=>document.activeElement?.textContent),/Archive/);
  await l('#command').click();await commands.first().waitFor({state:'detached'});
  const rtlMenu=l('#rtl-menu > button');await rtlMenu.click();
  const rtlPanel=l('#rtl-menu [role=menu]');await rtlPanel.waitFor();
  const rtlBounds=await rtlPanel.boundingBox(),rtlTrigger=await rtlMenu.boundingBox();
  assert.ok(Math.abs(rtlBounds.x+rtlBounds.width-rtlTrigger.x-rtlTrigger.width)<8);
  await page.keyboard.press('Escape');await rtlPanel.waitFor({state:'detached'});
  const drawer=l('#drawer > button');
  await drawer.click();const sheet=l('#drawer dialog');await sheet.waitFor();
  assert.equal(await sheet.evaluate(e=>e.matches(':modal')),true);
  assert.equal(await sheet.getAttribute('aria-label'),'Deployment details');
  const sheetBox=await sheet.boundingBox();assert.ok(Math.abs(sheetBox.x+sheetBox.width-width)<2);
  await l('#sheet-action').focus();await page.keyboard.press('Escape');await sheet.waitFor({state:'hidden'});
  await page.waitForFunction(()=>document.querySelector('#drawer-closed')?.textContent==='1');
  assert.equal(await drawer.evaluate(e=>e===document.activeElement),true);
  await l('#rtl-drawer > button').click();const rtlSheet=l('#rtl-drawer dialog');await rtlSheet.waitFor();
  const rtlBox=await rtlSheet.boundingBox();assert.ok(Math.abs(rtlBox.x+rtlBox.width-width)<2);
  await page.keyboard.press('Escape');await rtlSheet.waitFor({state:'hidden'});
  const segment=l('#segment input[type=radio]');assert.equal(await segment.nth(0).isChecked(),true);
  const groupName=await segment.first().getAttribute('name');assert.ok(groupName);assert.notEqual(groupName,await l('#segment-two input').first().getAttribute('name'));
  await segment.first().focus();await page.keyboard.press('ArrowRight');
  await page.waitForFunction(()=>document.querySelector('#environment')?.textContent==='archive');
  assert.equal(await segment.nth(2).isChecked(),true);assert.equal(await l('#segment-two input').first().isChecked(),true);
  // All active actions must honor both forms of the tab-index API, including
  // dynamically enabling/disabling sequential focus, while remaining usable
  // through programmatic focus and explicit click.
  const tabControls=(id)=>l('#'+id+' input, #'+id+' button');
  for(const id of ['skip-chips','bound-tab-chips']){
    await l('#'+id+' input').fill('New tag');
    assert.equal(await tabControls(id).count(),5);
    assert.deepEqual(await tabControls(id).evaluateAll(nodes=>nodes.map(n=>n.tabIndex)),[-1,-1,-1,-1,-1]);
    const add=l('#'+id).getByRole('button',{name:'Add tag',exact:true});
    // Angular's zoneless view update can lag the input event. Require the
    // actual enabled action (Playwright's trial checks without clicking).
    await add.click({trial:true});
    assert.equal(await add.isEnabled(),true);
  }
  await l('#skip-chips-before').focus();await page.keyboard.press('Tab');
  assert.equal(await l('#skip-chips-after').evaluate(e=>e===document.activeElement),true);
  await l('#toggle-chip-tab').click();
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('#bound-tab-chips input, #bound-tab-chips button')).every(e=>e.tabIndex===0));
  await l('#toggle-chip-tab').click();
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('#bound-tab-chips input, #bound-tab-chips button')).every(e=>e.tabIndex===-1));
  await l('#skip-chips').getByRole('button',{name:'Add tag',exact:true}).click();
  await l('#skip-chips').getByRole('button',{name:'Remove tag New tag',exact:true}).waitFor();
  assert.equal(await l('#skip-chips').getByRole('button',{name:'Remove tag New tag',exact:true}).evaluate(e=>e.tabIndex),-1);
  await l('#skip-chips').getByRole('button',{name:'Remove tag New tag',exact:true}).click();
  await l('#skip-chips').getByRole('button',{name:'Remove tag New tag',exact:true}).waitFor({state:'detached'});

  const chips=l('#chips input');await chips.fill('Angular');await chips.press('Enter');
  await l('#chips [role=alert]').filter({hasText:'This tag is already added.'}).waitFor();
  assert.equal(await l('#chips [role=alert]').innerText(),'This tag is already added.');
  const draftAlert=l('#chips [role=alert]');const draftId=await draftAlert.getAttribute('id');
  assert.ok(draftId);assert.equal(await chips.getAttribute('aria-invalid'),'true');
  assert.ok((await chips.getAttribute('aria-describedby')).split(/\s+/).includes(draftId));
  for(const toggle of ['toggle-chip-disabled','toggle-chip-readonly']){
    await l('#'+toggle).click();await draftAlert.waitFor({state:'detached'});
    assert.equal(await chips.getAttribute('aria-invalid'),null);
    assert.ok(!(await chips.getAttribute('aria-describedby')||'').split(/\s+/).includes(draftId));
    assert.equal(await l('#'+draftId).count(),0);
    assert.equal(await chips.inputValue(),'Angular');
    await l('#'+toggle).click();await draftAlert.waitFor();
    assert.equal(await draftAlert.getAttribute('id'),draftId);
    assert.ok((await chips.getAttribute('aria-describedby')).split(/\s+/).includes(draftId));
    assert.equal(await chips.getAttribute('aria-invalid'),'true');
  }
  for(const [id,reset] of [['chips','reset-direct-chips'],['signal-chips','reset-signal-chips'],['reactive-chips','reset-reactive-chips']]){
    const input=l('#'+id+' input');const alert=l('#'+id+' [role=alert]');
    await input.fill('Angular');await input.press('Enter');await alert.waitFor();
    const oldId=await alert.getAttribute('id');
    await l('#'+reset).click();await alert.waitFor({state:'detached'});
    assert.equal(await input.inputValue(),'');assert.equal(await input.getAttribute('aria-invalid'),null);
    assert.ok(!(await input.getAttribute('aria-describedby')||'').split(/\s+/).includes(oldId));
    assert.equal(await l('#'+id+' .vq-tag span').innerText(),'Angular','Reset preserves committed values');
  }

  await chips.fill('TypeScript');await chips.press('Enter');
  await page.waitForFunction(()=>document.querySelector('#tags')?.textContent==='Angular|TypeScript');
  await chips.fill('CSS');await chips.press('Enter');await l('#chips [role=alert]').filter({hasText:'The tag limit has been reached.'}).waitFor();assert.equal(await l('#chips [role=alert]').innerText(),'The tag limit has been reached.');
  await chips.fill('');await chips.press('Backspace');await page.waitForFunction(()=>document.querySelector('#tags')?.textContent==='Angular');
  await l('#chips').getByRole('button',{name:'Remove tag Angular'}).click();await page.waitForFunction(()=>document.querySelector('#tags')?.textContent==='');
  assert.equal(await chips.evaluate(e=>e===document.activeElement),true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.deepEqual(errors,[]);
  await page.close();console.log('Enterprise primitives passed @ '+width+'px');
 }
}finally{if(browser)await browser.close();server.close();}
