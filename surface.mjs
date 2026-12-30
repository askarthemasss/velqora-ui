import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { execFileSync } from 'node:child_process';

execFileSync('node_modules/.bin/ng', ['build', 'surface-tests'], { stdio:'inherit' });
const root = resolve('dist/surface-tests/browser');
const server = createServer(async (req,res) => {
  const url = new URL(req.url, 'http://localhost');
  const path = resolve(root, '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
  if (!path.startsWith(root+sep)) { res.writeHead(404).end(); return; }
  try {
    const data = await readFile(path);
    res.writeHead(200, {'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[extname(path)]??'application/octet-stream'}).end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
let browser;
try {
  browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
  for (const width of [390,1280]) {
    const page=await browser.newPage({viewport:{width,height:844}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(10000);
    await page.goto('http://127.0.0.1:'+server.address().port);
    const loc=sel=>page.locator(sel);
    const text=sel=>loc(sel).textContent();
    const expectText=async(sel,expected)=>page.waitForFunction(([sel,expected])=>document.querySelector(sel)?.textContent?.trim()===expected,[sel,expected]);
    const button=loc('#button button');
    await button.waitFor();
    assert.match(await button.innerText(),/Save/);
    assert.equal(await button.getAttribute('title'),'Save settings');
    const style=await button.evaluate(el=>{const s=getComputedStyle(el);return [s.width,s.height,s.borderRadius,s.backgroundColor]});
    assert.deepEqual(style,['140px','48px','4px','rgb(18, 52, 86)']);
    assert.equal(await loc('#invalid-tone button').evaluate(el=>el.style.getPropertyValue('--a')), '');
    for (const id of ['#invalid-tone button', '#variable-tone button']) assert.equal(await loc(id).evaluate(el=>getComputedStyle(el).backgroundImage),'none');
    await page.getByRole('button',{name:'Save'}).click();
    await expectText('#button-events','1');
    await loc('#accordion summary').click();await expectText('#expanded','true');assert.equal(await loc('#accordion details').getAttribute('open'),'');
    assert.equal(await loc('#table table').getAttribute('aria-label'),'Orders');
    assert.equal(await loc('#table caption').count(),0);
    assert.match(await loc('#table th').first().innerText(),/Customer/);
    assert.equal(await loc('#table th').nth(1).locator('button').count(),0);
    assert.equal(await text('#table tbody tr:first-child td:first-child'),'BOB');
    assert.equal(await text('#table tbody tr:first-child .amount'),'2:20');
    await loc('#table th button').click();await expectText('#sort','name:ascending');
    await page.waitForFunction(()=>document.querySelector('#table tbody tr:first-child .amount')?.textContent==='1:10');
    await page.getByRole('searchbox',{name:'Search orders'}).fill('Bob');
    await page.waitForFunction(()=>document.querySelectorAll('#table tbody tr').length===1);
    assert.match(await loc('#table tbody').innerText(),/BOB/);
    await page.getByRole('button',{name:'Edit',exact:true}).click();
    const dialog=page.getByRole('dialog',{name:'Edit settings'});await dialog.waitFor();
    assert.equal(await dialog.locator('footer').count(),0);assert.equal(await dialog.locator('h3').count(),0);
    await page.keyboard.press('Escape');assert.equal(await dialog.evaluate(e=>e.open),true);
    const exit=dialog.getByRole('button',{name:'Exit'});await exit.focus();await exit.press('Enter');await expectText('#closed','1');
    assert.equal(await loc('#pagination button').count(),7);assert.equal(await loc('#pagination small,#pagination select').count(),0);
    await loc('#pagination').getByRole('button',{name:'Next'}).click();await expectText('#page','5');
    assert.equal(await loc('#card h3').count(),0);assert.equal(await loc('#card footer').innerText(),'Footer');
    assert.match(await loc('#badge span').innerText(),/Active/);
    assert.equal(await loc('#badge span').evaluate(el=>getComputedStyle(el).borderRadius),'6px');
    await loc('#alert').getByRole('button',{name:'Retry'}).click();
    await loc('#alert').getByRole('button',{name:'Close warning'}).click();
    await expectText('#alert-events','1:1');
    assert.equal(await loc('#alert .vq-alert').count(),0);
    assert.equal(await loc('#progress progress').getAttribute('aria-label'),'Upload status');
    assert.equal(await text('#progress output'),'3 of 10');
    assert.equal(await loc('#progress progress').evaluate(el=>getComputedStyle(el).height),'12px');
    assert.equal(await loc('#meter meter').getAttribute('aria-label'),'CPU usage');
    assert.equal(await text('#meter output'),'Quarter full');
    assert.equal(await loc('#meter footer').count(),0);
    assert.equal(await loc('#spinner i').getAttribute('aria-hidden'),'true');
    assert.equal(await loc('#spinner i').getAttribute('role'),null);
    assert.equal(await loc('#spinner-default i').getAttribute('aria-label'),'Loading');
    assert.equal(await loc('#divider hr').getAttribute('aria-orientation'),'vertical');
    assert.equal(await loc('#divider hr').evaluate(el=>getComputedStyle(el).height),'20px');
    assert.equal(await loc('#kbd kbd').getAttribute('title'),'Control key');
    await loc('#breadcrumb a').click();await expectText('#crumb','Projects');
    assert.equal(await loc('#breadcrumb [aria-current=page]').innerText(),'Settings');
    await page.getByRole('button',{name:'Help',exact:true}).focus();await loc('#tooltip [role=tooltip]').waitFor();
    await page.keyboard.press('Escape');await loc('#tooltip [role=tooltip]').waitFor({state:'hidden'});
    assert.equal(await loc('#tooltip-disabled button').isDisabled(),true);
    const tabs=loc('#tabs [role=tab]');
    await tabs.first().focus();await page.keyboard.press('ArrowDown');await expectText('#tab','1');
    assert.equal(await tabs.nth(1).getAttribute('aria-selected'),'true');
    assert.equal(await loc('#stepper footer').count(),0);
    await loc('#stepper li button').nth(1).click();await expectText('#step','1');
    await loc('#snack-open').click();await page.getByRole('button',{name:'Close notice'}).click();await expectText('#snack-events','1');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.deepEqual(errors,[]);await page.close();
    console.log('18 surface widgets passed @ '+width+'px');
  }
} finally { if(browser) await browser.close();server.close(); }
