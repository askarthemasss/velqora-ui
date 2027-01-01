import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {execFileSync} from 'node:child_process';
execFileSync('node_modules/.bin/ng',['build','autocomplete-tests'],{stdio:'inherit'});
const root=resolve('dist/autocomplete-tests/browser');
const server=createServer(async(req,res)=>{
 const path=resolve(root,'.'+(req.url==='/'?'/index.html':req.url));
 if(!path.startsWith(root+sep)){res.writeHead(404).end();return;}
 try{const data=await readFile(path);res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[extname(path)]??'application/octet-stream'}).end(data);}
 catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
const checks=[];
try{
 // Missing optional assets (for example, a favicon) must not crash the fixture server.
 const missing=await fetch('http://127.0.0.1:'+server.address().port+'/missing-fixture-asset.svg');
 assert.equal(missing.status,404);
 assert.equal(await missing.text(),'');
 browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
 for(const viewport of [{width:1280,height:850},{width:320,height:640}]){
  const mobile=viewport.width<400;
  const page=await browser.newPage({viewport,hasTouch:mobile,isMobile:mobile});
  page.setDefaultTimeout(12000);
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  const input=id=>page.locator(id+' input[role="combobox"]'), panel=id=>page.locator(id+' .vq-panel'), option=id=>page.locator(id+' [role="option"]');
  const waitText=(id,value)=>page.waitForFunction(([id,v])=>document.querySelector(id)?.textContent?.trim()===v,[id,value]);
  const pushButton=async id=>{const b=page.locator(id);await b.focus();await b.press('Enter');};
  const waitValue=(id,value)=>page.waitForFunction(([sel,v])=>document.querySelector(sel+' input')?.value===v,[id,value]);
  const focused=id=>page.waitForFunction(sel=>document.activeElement===document.querySelector(sel+' input[role="combobox"]'),id);
  const waitActive=(id,text)=>page.waitForFunction(([sel,v])=>{const e=document.querySelector(sel+' input');const activeId=e?.getAttribute('aria-activedescendant');return activeId ? document.getElementById(activeId)?.textContent?.trim()===v : v===null;},[id,text]);
  const active=async id=>{
    const el=input(id); const activeId=await el.getAttribute('aria-activedescendant');
    return activeId===null?null:(await page.locator('[id="'+activeId+'"]').textContent())?.trim();
  };
  await input('#plain').waitFor();
  const before=await page.locator('#sentinel').boundingBox();
  await input('#plain').focus();await panel('#plain').waitFor();
  assert.equal(await input('#plain').getAttribute('aria-expanded'),'true');
  assert.equal(await input('#plain').getAttribute('aria-controls'),'cityInput-listbox');
  assert.equal(await input('#plain').getAttribute('aria-label'),'City');
  assert.equal(await option('#plain').count(),4); // Duplicate removed, disabled retained.
  assert.equal(await option('#plain').nth(1).getAttribute('aria-disabled'),'true');
  assert.equal(await page.locator('#plain .vq-panel img').count(),0); // inert user label
  assert.match(await option('#plain').last().textContent(),/<img src=x/);
  assert.equal(await panel('#plain').evaluate(el=>el.matches(':popover-open')),true);
  const after=await page.locator('#sentinel').boundingBox();
  assert.equal(after.y,before.y,'panel must not shift following content');
  const box=await panel('#plain').boundingBox();assert(box.x>=0 && box.x+box.width<=viewport.width+1);
  assert.equal(await panel('#plain').evaluate(e=>e.classList.contains('city-panel')),true);
  assert.equal(await option('#plain').first().evaluate(e=>e.classList.contains('city-option')),true);
  assert.equal(await page.locator('#plain [role=listbox]').evaluate(e=>getComputedStyle(e).gap),'9px');
  await input('#plain').press('ArrowDown');await waitActive('#plain','Chennai (India)');
  await input('#plain').press('ArrowDown');await waitActive('#plain','Singapore');
  await input('#plain').press('End');await waitActive('#plain','<img src=x onerror=alert(1)>');
  await input('#plain').press('Home');await waitActive('#plain','Chennai (India)');
  await input('#plain').press('ArrowDown');await waitActive('#plain','Singapore');
  await input('#plain').press('Enter');await panel('#plain').waitFor({state:'detached'});
  await waitText('#plain-state','Singapore||Singapore|0|true,false');await focused('#plain');
  // Focus remains on the input, Escape only closes the list and not ancestors.
  await input('#plain').click();await panel('#plain').waitFor();
  await input('#plain').press('Escape');await panel('#plain').waitFor({state:'detached'});
  await focused('#plain');
  await waitText('#plain-state','Singapore||Singapore|0|true,false,true,false');
  await input('#plain').fill('unknown free text');
  await waitText('#plain-state','unknown free text|unknown free text|Singapore|0|true,false,true,false,true');
  assert.equal(await option('#plain').count(),0);
  assert.match(await panel('#plain').textContent(),/No suggestions/);
  await input('#plain').press('Enter');assert.equal(await input('#plain').inputValue(),'unknown free text');
  await input('#plain').fill('');await input('#plain').fill('india');
  await page.waitForFunction(()=>document.querySelectorAll('#plain [role=option]').length===1);
  assert.equal(await option('#plain').first().textContent().then(v=>v.trim()),'Chennai (India)');
  if(mobile)await option('#plain').first().tap();else await option('#plain').first().click();
  await panel('#plain').waitFor({state:'detached'});
  assert.equal(await input('#plain').inputValue(),'Chennai');
  await focused('#plain');
  await input('#plain').click();await panel('#plain').waitFor();
  await input('#plain').press('Tab');await panel('#plain').waitFor({state:'detached'});
  await page.waitForFunction(()=>document.activeElement===document.querySelector('#plain button.vq-autocomplete-clear'));
  // Clear returns free text to empty and emits a query. Model write emits no query.
  await page.locator('#plain button.vq-autocomplete-clear').click();await waitValue('#plain','');
  await pushButton('#write-plain');await waitValue('#plain','Remote write');
  assert((await page.locator('#plain-state').textContent()).includes('unknown free text,,india,'));
  assert(!(await page.locator('#plain-state').textContent()).includes('Remote write,'));
  // IME partial input is not committed until compositionend.
  await input('#plain').focus();
  await input('#plain').evaluate(e=>{e.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}));e.value='中文';e.dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:false,data:'中'}));});
  assert.match(await page.locator('#plain-state').textContent(),/^Remote write\|/);
  await input('#plain').evaluate(e=>e.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true,data:'中文'})));
  await page.waitForFunction(()=>document.querySelector('#plain-state').textContent.startsWith('中文|'));
  checks.push('editable/filter/keyboard/IME/focus/layout');
  // Caller-provided results not matching query must still display in external mode.
  await input('#external').focus();assert.equal(await panel('#external').count(),0);
  await input('#external').fill('z');await waitText('#external-state','z|z|');assert.equal(await panel('#external').count(),0);
  await input('#external').fill('zz');await panel('#external').waitFor();
  assert.equal(await option('#external').count(),1);assert.match(await option('#external').textContent(),/External option/);
  await input('#external').press('ArrowDown');await waitActive('#external','External option');
  await pushButton('#loading');await input('#external').click();await panel('#external').waitFor();
  assert.match(await panel('#external').textContent(),/Loading suggestions/);
  assert.equal(await option('#external').count(),0);assert.equal(await active('#external'),null);
  await input('#external').press('Enter');assert.equal(await input('#external').inputValue(),'zz');
  await pushButton('#loading');await pushButton('#error');
  await input('#external').click();await panel('#external').waitFor();assert.match(await panel('#external').textContent(),/Network unavailable/);
  assert.equal(await option('#external').count(),0);
  await pushButton('#error');await pushButton('#replace');await input('#external').click();
  await option('#external').waitFor();assert.match(await option('#external').textContent(),/Server response/);
  if(mobile) await option('#external').tap();else await option('#external').click();
  await panel('#external').waitFor({state:'detached'});await waitText('#external-state','server-result|z,zz|server-result');
  await input('#external').fill('');await panel('#external').waitFor({state:'detached'});
  checks.push('external/minimum/async/empty/loading/error');
  // CVA rollback restores real input and emits neither rejected query nor selection.
  await input('#cva').fill('bad');await waitText('#cva-state','safe|false|false|false||');await waitValue('#cva','safe');
  assert.equal(await input('#cva').inputValue(),'safe');
  await input('#cva').fill('');await option('#cva').first().waitFor();
  await input('#cva').press('ArrowDown');await waitActive('#cva','Reject me');await input('#cva').press('Enter');
  await waitText('#cva-state','safe|false|false|false||');await waitValue('#cva','safe'); // clearing yields an empty query event, represented by join=''
  assert.equal(await input('#cva').inputValue(),'safe');
  await input('#cva').fill('fine');await input('#ngmodel').focus();
  await waitText('#cva-state','fine|false|true|false|,fine|');
  await pushButton('#reset');await waitText('#cva-state','safe|false|false|false|,fine|');
  assert.equal(await input('#cva').inputValue(),'safe');
  await pushButton('#disable');await page.waitForFunction(()=>document.querySelector('#cva input').disabled);
  await input('#ngmodel').fill('Template chosen');await waitText('#ngmodel-state','Template chosen');
  checks.push('CVA/rollback/disabled/touched/reset/ngModel');
  // Signal Forms value and focus, readonly and disabled from schema, write/reset semantics.
  await pushButton('#focus-sf');await focused('#sf');
  await input('#sf').fill('Signal chosen');await waitText('#sf-state','Signal chosen');
  await pushButton('#write-sf');await waitText('#sf-state','Server');
  assert.equal(await input('#sf').inputValue(),'Server');
  await pushButton('#readonly');
  await page.waitForFunction(()=>document.querySelector('#sf input').readOnly);
  await input('#sf').click();await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));assert.equal(await panel('#sf').count(),0);
  await input('#sf').press('X');assert.equal(await input('#sf').inputValue(),'Server');
  await pushButton('#readonly');await pushButton('#sf-disable');await page.waitForFunction(()=>document.querySelector('#sf input').disabled);
  await input('#strict').fill('known');await waitText('#strict-state','known|true|');await panel('#strict').waitFor();assert.equal(await option('#strict').count(),0);
  await input('#strict').press('F2');await waitText('#strict-state','known|false|');await page.locator('#strict [role=group][aria-label="Group"]').waitFor();await option('#strict').first().waitFor();assert.equal(await page.locator('#strict [role=group][aria-label="Group"]').count(),1);assert.equal(await option('#strict').count(),1);
  await input('#strict').press('ArrowDown');await input('#strict').press('Enter');await waitText('#strict-state','known|false|known');await input('#strict').press('F3');await waitText('#strict-state','known|false|known');
  await input('#strict').fill('arbitrary');await waitText('#strict-state','arbitrary|true|known');await page.locator('#strict [role=alert]').waitFor();assert.equal(await page.locator('#strict [role=alert]').count(),1);
  const ids=await page.locator('input[role="combobox"]').evaluateAll(es=>es.map(e=>e.id));
  assert.equal(new Set(ids).size,ids.length);assert(ids.every(Boolean));
  assert.equal(await page.locator('body').evaluate(e=>e.scrollWidth<=e.ownerDocument.documentElement.clientWidth),true);
  assert.deepEqual(errors,[]);
  checks.push('Signal Forms/readonly/model write/unique ids/viewport');
  await page.close();
  console.log('Autocomplete AOT consumer checks passed at',viewport.width, 'px');
 }
 console.log(checks.length+' browser workflow groups passed');
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
