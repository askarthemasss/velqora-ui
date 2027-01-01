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
  for (const width of [320,390,1280]) {
    const page=await browser.newPage({viewport:{width,height:844}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(10000);
    await page.goto('http://127.0.0.1:'+server.address().port);
    const loc=sel=>page.locator(sel);
    const text=sel=>loc(sel).textContent();
    const expectText=async(sel,expected)=>page.waitForFunction(([sel,expected])=>document.querySelector(sel)?.textContent?.trim()===expected,[sel,expected]);
    const button=loc('#button button');
    await button.waitFor();
    assert.match(await button.innerText(),/Save/);
    assert.equal(await button.getAttribute('title'),null);await button.hover();await page.locator('[role=tooltip]').filter({hasText:'Save settings'}).waitFor();await page.mouse.move(0,0);
    const nav=loc('#link-button a');assert.equal(await nav.getAttribute('href'),'#button-destination');await nav.focus();await page.keyboard.press('Enter');await expectText('#link-events','1');assert.ok(page.url().endsWith('#button-destination'));
    assert.equal(await loc('#unsafe-link a').getAttribute('href'),null);assert.equal(await loc('#unsafe-link a').getAttribute('aria-disabled'),'true');assert.equal(await loc('#disabled-link a').getAttribute('href'),null);
    const fab=loc('#fab-button button');assert.equal(await fab.getAttribute('aria-label'),'Add item');await fab.focus();await page.locator('[role=tooltip]').filter({hasText:'Add item'}).waitFor();await page.keyboard.press('Escape');await page.locator('[role=tooltip]').filter({hasText:'Add item'}).waitFor({state:'hidden'});await page.keyboard.press('Enter');await expectText('#fab-events','1');
    await loc('#submit-button button').click();await expectText('#native-submit','1');const formInput=loc('#submit-button').locator('..').locator('input');await formInput.fill('changed');await loc('#reset-button button').click();assert.equal(await formInput.inputValue(),'default');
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
    const amounts=()=>loc('#numeric-table tbody td').allTextContents();
    await loc('#numeric-table th button').click();
    await loc('#numeric-table th[aria-sort=ascending]').waitFor();
    assert.deepEqual(await amounts(),['','-12','-2','0','1.03','1.11','1.2']);
    await loc('#numeric-table th button').click();
    await loc('#numeric-table th[aria-sort=descending]').waitFor();
    assert.deepEqual(await amounts(),['1.2','1.11','1.03','0','-2','-12','']);
    await loc('#natural-table th button').click();
    await loc('#natural-table th[aria-sort=ascending]').waitFor();
    assert.deepEqual(await loc('#natural-table tbody td').allTextContents(),['Item 2','Item 10']);
    await page.getByRole('button',{name:'Edit',exact:true}).click();
    const dialog=page.getByRole('dialog',{name:'Edit settings'});await dialog.waitFor();
    assert.equal(await dialog.locator('footer').count(),0);assert.equal(await dialog.locator('h3').count(),0);
    await page.keyboard.press('Escape');assert.equal(await dialog.evaluate(e=>e.open),true);
    const exit=dialog.getByRole('button',{name:'Exit'});await exit.focus();await exit.press('Enter');await expectText('#closed','1');
    assert.equal(await loc('#pagination button').count(),7);assert.equal(await loc('#pagination small,#pagination select').count(),0);
    await loc('#pagination').getByRole('button',{name:'Next'}).click();await expectText('#page','5');
    const rtl=loc('#rtl-pagination');
    const directional=rtl.locator('button svg');
    assert.equal(await directional.count(),4);
    assert.deepEqual(await directional.evaluateAll(elements=>elements.map(e=>getComputedStyle(e).transform)),Array(4).fill('matrix(-1, 0, 0, 1, 0, 0)'));
    const back=rtl.getByRole('button',{name:'Back',exact:true});
    const next=rtl.getByRole('button',{name:'Next',exact:true});
    assert.ok((await back.boundingBox()).x>(await next.boundingBox()).x);
    await next.focus();await next.press('Enter');await expectText('#rtl-page','5');
    await back.focus();await back.press('Space');await expectText('#rtl-page','4');
    await rtl.evaluate(e=>e.setAttribute('dir','ltr'));
    assert.deepEqual(await directional.evaluateAll(elements=>elements.map(e=>getComputedStyle(e).transform)),Array(4).fill('none'));
    await loc('#pagination').evaluate(e=>e.setAttribute('dir','rtl'));
    assert.equal(await loc('#pagination').getByRole('button',{name:'Next'}).innerText(),'→');
    assert.equal(await loc('#pagination').getByRole('button',{name:'Back'}).innerText(),'←');
    const first=loc('#first-header button'),second=loc('#second-header button');
    assert.equal(await loc('#disabled-header button').isEnabled(),false);
    await first.focus();await first.press('Space');await expectText('#shared-sort','name|ascending');
    await loc('#first-header[aria-sort=ascending]').waitFor();
    assert.equal(await loc('#first-header [role=status]').innerText(),'Name ascending');
    await first.press('Enter');await expectText('#shared-sort','name|descending');await loc('#first-header[aria-sort=descending]').waitFor();
    await first.press('Enter');await expectText('#shared-sort','|');assert.equal(await loc('#sort-headers [aria-sort]').count(),0);
    await second.click();await expectText('#shared-sort','amount|descending');await loc('#second-header[aria-sort=descending]').waitFor();
    await second.press('Enter');await expectText('#shared-sort','amount|ascending');
    await second.press('Enter');await expectText('#shared-sort','amount|descending');
    await loc('#set-sort').click();await expectText('#shared-sort','name|descending');
    await loc('#first-header[aria-sort=descending]').waitFor();
    assert.equal(await loc('#sort-headers [aria-sort]').count(),1);
    const icon=loc('#named-icon');
    assert.equal(await icon.getAttribute('role'),'img');
    assert.equal(await icon.getAttribute('aria-label'),'Completion');
    assert.deepEqual(await icon.locator('svg').evaluate(e=>[e.getBoundingClientRect().width,e.getBoundingClientRect().height,getComputedStyle(e).stroke,getComputedStyle(e).strokeWidth]),[24,24,'rgb(98, 65, 186)','2.5px']);
    assert.equal(await loc('#mirrored-icon svg').evaluate(e=>getComputedStyle(e).transform),'matrix(-1, 0, 0, 1, 0, 0)');
    assert.equal(await loc('#decorative-icon').getAttribute('aria-hidden'),'true');
    await loc('#register-icon').click();await expectText('#icon-rejected','true');
    assert.equal(await loc('#custom-icon path').getAttribute('d'),'M12 3L21 12 12 21 3 12z');
    assert.equal(await loc('#custom-icon svg').evaluate(e=>getComputedStyle(e).fill),'rgb(0, 0, 0)');
    assert.equal(await loc('#card h3').count(),0);assert.equal(await loc('#card footer').innerText(),'Footer');
    assert.match(await loc('#badge span').innerText(),/Active/);
    assert.equal(await loc('#badge span').evaluate(el=>getComputedStyle(el).borderRadius),'6px');
    await loc('#alert').getByRole('button',{name:'Retry'}).click();
    await loc('#alert').getByRole('button',{name:'Close warning'}).click();
    await expectText('#alert-events','1:1');
    assert.equal(await loc('#alert .vq-alert').count(),0);
    assert.equal(await text('#count-badge .vq-badge-count'),'99+');
    assert.equal(await text('#count-badge .vq-badge-sr'),'125 unread');
    assert.equal(await loc('#dot-badge .vq-badge-count').count(),1);
    assert.equal(await loc('#zero-badge .vq-badge-count').count(),0);
    assert.equal(await loc('#count-badge button').count(),1);
    const badgeDescription=await loc('#count-badge button').getAttribute('aria-describedby');
    assert.ok(badgeDescription.includes('existing-badge-description')&&badgeDescription.includes(await loc('#count-badge .vq-badge-sr').getAttribute('id')));
    const badgeBounds=await loc('#count-badge').boundingBox(),anchorBounds=await loc('#count-badge button').boundingBox();
    assert.ok(Math.abs(badgeBounds.width-anchorBounds.width)<=2,'anchored badge does not expand layout');
    const ownBadgeId=await loc('#count-badge .vq-badge-sr').getAttribute('id');
    await loc('#change-badge-desc').click();await page.waitForFunction(id=>{const tokens=document.querySelector('#count-badge button')?.getAttribute('aria-describedby')||'';return tokens.includes(id)&&tokens.includes('next-badge-description')&&!tokens.includes('existing-badge-description')},ownBadgeId);
    await loc('#hide-badge').click();await page.waitForFunction(id=>{const el=document.querySelector('#count-badge button');return el?.getAttribute('aria-describedby')==='next-badge-description'&&!document.getElementById(id)},ownBadgeId);

    assert.equal(await loc('#circular [role=progressbar]').getAttribute('aria-valuenow'),'36');
    assert.equal(await loc('#circular [role=progressbar]').getAttribute('aria-valuemax'),'60');
    assert.equal(await loc('#circular [role=progressbar]').getAttribute('aria-valuetext'),'Thirty-six');
    assert.equal(await loc('#circular svg .fill').getAttribute('stroke-dasharray'),'60 100');
    assert.equal(await loc('#buffer .buffer').evaluate(e=>e.style.width),'80%');
    assert.equal(await loc('#buffer .fill').evaluate(e=>e.style.width),'40%');
    assert.equal(await loc('#query [role=progressbar]').getAttribute('aria-valuenow'),null);
    assert.equal(await loc('#invalid-progress progress').getAttribute('value'),'100');
    await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await loc('#query .fill').evaluate(e=>getComputedStyle(e).animationName),'none');await page.emulateMedia({reducedMotion:'no-preference'});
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
    // At the wide viewport, all physical placements must use their exact
    // side. Also prove logical directions reverse under RTL for both APIs.
    if(width===1280){
      for(const [trigger,panel] of [['#direction-component button','#direction-component .vq-tip'],['#direction-directive','.vq-tooltip-overlay:not([hidden])']]){
        for(const direction of ['ltr','rtl']){
          await loc(trigger).evaluate((el,dir)=>el.parentElement.setAttribute('dir',dir),direction);
          for(const requested of ['top','bottom','left','right','start','end']){
            const physical=requested==='start'?(direction==='rtl'?'right':'left'):requested==='end'?(direction==='rtl'?'left':'right'):requested;
            await loc('#tooltip-'+requested).click();
            const target=loc(trigger),tip=loc(panel);
            await target.focus();await tip.waitFor();
            await page.waitForFunction(({panel,physical})=>document.querySelector(panel)?.dataset.position===physical,{panel,physical});
            const a=await target.boundingBox(),b=await tip.boundingBox();
            assert.ok(physical==='top'?b.y+b.height<a.y:physical==='bottom'?b.y>a.y+a.height:physical==='left'?b.x+b.width<a.x:b.x>a.x+a.width,trigger+' '+physical);
            await target.press('Escape');await tip.waitFor({state:'hidden'});
          }
        }
      }
    }
    const edge=loc('#edge-tooltip button'), edgeTip=loc('#edge-tooltip [role=tooltip]');
    await edge.focus();await edgeTip.waitFor();
    const edgeBounds=await edgeTip.evaluate(el=>{
      const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:innerWidth,height:innerHeight,
        hit:el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))};
    });
    assert.ok(edgeBounds.left>=0&&edgeBounds.right<=edgeBounds.width&&edgeBounds.top>=0&&edgeBounds.bottom<=edgeBounds.height&&edgeBounds.hit,JSON.stringify(edgeBounds));
    await page.keyboard.press('Escape');await edgeTip.waitFor({state:'hidden'});
    await loc('#remove-edge-tooltip').focus();
    await edge.hover();await edgeTip.waitFor();
    await edgeTip.hover();await page.waitForTimeout(220);
    assert.equal(await edgeTip.isVisible(),true,'pointer can reach the tooltip');
    await edge.focus();await edgeTip.waitFor();
    // Remove the still-open tooltip without first blurring its trigger.
    await loc('#remove-edge-tooltip').evaluate(el=>el.click());
    await edgeTip.waitFor({state:'detached'});
    assert.equal(await loc('#edge-tooltip').count(),0);

    await page.getByRole('button',{name:'Open tooltip dialog'}).click();
    const innerDialog=page.getByRole('dialog',{name:'Tooltips in a dialog'});
    await innerDialog.waitFor();await page.getByRole('button',{name:'Dialog help'}).focus();
    const innerTip=loc('#inner-tooltip [role=tooltip]');
    await innerTip.waitFor();await page.keyboard.press('Escape');await innerTip.waitFor({state:'hidden'});
    assert.equal(await innerDialog.evaluate(e=>e.open),true,'first Escape dismisses tooltip, not containing dialog');
    await page.keyboard.press('Escape');await innerDialog.waitFor({state:'hidden'});
    const tabs=loc('#tabs [role=tab]');
    await tabs.first().focus();await page.keyboard.press('ArrowDown');await expectText('#tab','1');
    assert.equal(await tabs.nth(1).getAttribute('aria-selected'),'true');
    const rtlTabs=loc('#rtl-tabs [role=tab]');
    await rtlTabs.first().focus();
    await page.keyboard.press('ArrowLeft');
    await loc('#rtl-tabs [role=tab][aria-selected=true]').waitFor();
    const active=await page.evaluate(()=>document.activeElement?.textContent ?? '');
    assert.equal(active.trim(),'Second','Left arrow in RTL must move to the next visually left enabled tab');
    await expectText('#rtl-tab','2');
    await page.keyboard.press('ArrowRight');await expectText('#rtl-tab','0');
    await page.keyboard.press('End');await expectText('#rtl-tab','3');
    await page.keyboard.press('Home');await expectText('#rtl-tab','0');
    const keyTabs=loc('#key-tabs');
    const beta=keyTabs.getByRole('tab',{name:'Beta'}),gamma=keyTabs.getByRole('tab',{name:'Gamma'});
    await beta.focus();await page.keyboard.press('ArrowRight');await expectText('#key-tab-model','b');
    assert.equal(await gamma.evaluate(e=>e===document.activeElement),true);
    await page.locator('#reorder-tabs').evaluate(e=>e.click());await page.waitForFunction(()=>document.querySelector('#key-tabs [role=tab]')?.textContent==='Gamma');
    assert.equal(await gamma.getAttribute('tabindex'),'0');assert.equal(await beta.getAttribute('aria-selected'),'true');
    await page.waitForFunction(()=>document.activeElement?.textContent==='Gamma');await page.keyboard.press('Enter');await expectText('#key-tab-model','c');
    await page.keyboard.press('Delete');await gamma.waitFor({state:'detached'});await page.waitForFunction(()=>document.querySelector('#key-tab-model')?.textContent!=='c');await page.waitForFunction(()=>document.querySelector('#key-tabs [role=tab][aria-selected=true]')===document.activeElement);
    const validStepper=loc('#validated-stepper'),stepNext=validStepper.getByRole('button',{name:'Next',exact:true});
    assert.equal(await stepNext.isDisabled(),true);await loc('#validate-step').click();await page.waitForFunction(()=>!document.querySelector('#validated-stepper .vq-primary')?.disabled);
    await loc('#pend-step').click();await page.waitForFunction(()=>document.querySelector('#validated-stepper .vq-primary')?.disabled);await loc('#pend-step').click();await stepNext.click();
    await expectText('#validated-step','1|0');assert.equal(await validStepper.locator('li button').first().getAttribute('data-completed'),'true');
    assert.match(await validStepper.locator('li button').nth(1).getAttribute('aria-label'),/Optional/);
    await stepNext.click();await expectText('#validated-step','2|0');
    const finish=validStepper.getByRole('button',{name:'Finish',exact:true});
    await loc('#invalidate-prior').click();await page.waitForFunction(()=>document.querySelector('#validated-stepper .vq-primary')?.disabled);
    assert.equal(await validStepper.locator('li button').first().getAttribute('data-completed'),'false');
    await loc('#validate-step').click();await page.waitForFunction(()=>!document.querySelector('#validated-stepper .vq-primary')?.disabled);
    await loc('#pend-step').click();await page.waitForFunction(()=>document.querySelector('#validated-stepper .vq-primary')?.disabled);await loc('#pend-step').click();await finish.click();await expectText('#validated-step','2|1');
    await validStepper.locator('li button').nth(2).focus();await page.keyboard.press('ArrowUp');assert.equal(await validStepper.locator('li button').nth(1).evaluate(e=>e===document.activeElement),true);
    await page.keyboard.press('Enter');await expectText('#validated-step','1|1');await loc('#reset-stepper').click();await expectText('#validated-step','0|1');assert.equal(await validStepper.locator('li button').first().getAttribute('data-completed'),'false');
    assert.equal(await loc('#stepper footer').count(),0);
    await loc('#stepper li button').nth(1).click();await expectText('#step','1');
    await loc('#snack-open').click();await page.getByRole('button',{name:'Close notice'}).click();await expectText('#snack-events','1');
    await loc('#rtl-snack-open').click();
    const rtlSnack=loc('#rtl-snack .vq-snack');
    await rtlSnack.waitFor();
    const rtlBounds=await rtlSnack.evaluate(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,center:r.left+r.width/2,viewport:innerWidth}});
    assert.ok(rtlBounds.left>=0&&rtlBounds.right<=rtlBounds.viewport&&Math.abs(rtlBounds.center-rtlBounds.viewport/2)<1,JSON.stringify(rtlBounds));
    await loc('#rtl-snack button[aria-label]').click();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.deepEqual(errors,[]);await page.close();
    console.log('18 surface widgets passed @ '+width+'px');
  }
} finally { if(browser) await browser.close();server.close(); }
