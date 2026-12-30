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
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.deepEqual(errors,[]);
  await page.close();console.log('Enterprise primitives passed @ '+width+'px');
 }
}finally{if(browser)await browser.close();server.close();}
