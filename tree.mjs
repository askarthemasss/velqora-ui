import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { execFileSync } from 'node:child_process';
execFileSync('node_modules/.bin/ng', ['build','tree-tests'], {stdio:'inherit'});
const root=resolve('dist/tree-tests/browser');
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost'),path=resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
 if(!path.startsWith(root+sep)){res.writeHead(404).end();return;}
 try{res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[extname(path)]??'application/octet-stream'});res.end(await readFile(path));}
 catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
let scenarios=0;
try {
 browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
 for(const width of [320,390,1280]) for(const colorScheme of ['light','dark']){
  const page=await browser.newPage({viewport:{width,height:844},colorScheme,reducedMotion:'reduce',hasTouch:width===320});
  page.setDefaultTimeout(3000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  const tree=page.getByRole('tree',{name:'Folders',exact:true});
  await tree.waitFor();
  const item=(name)=>tree.getByRole('treeitem',{name,exact:true});
  const active=()=>page.evaluate(()=>document.activeElement?.getAttribute('data-key'));
  const waitActive=key=>page.waitForFunction(key=>document.activeElement?.getAttribute('data-key')===key,key);
  const assertTabStops=async expected=>assert.equal(await tree.locator('[role=treeitem][tabindex="0"]').count(),expected);
  assert.equal(await item('Root').getAttribute('aria-expanded'),'false');
  assert.equal(await item('Root').getAttribute('aria-level'),'1');
  assert.equal(await item('Root').getAttribute('aria-posinset'),'1');
  assert.equal(await item('Root').getAttribute('aria-setsize'),'4');
  assert.equal(await item('Other').getAttribute('aria-expanded'),null);
  assert.equal(await item('Lazy').getAttribute('aria-selected'),null);
  assert.equal(await tree.getByRole('treeitem').count(),4);
  await assertTabStops(1);
  await page.locator('#before').focus();await page.keyboard.press('Tab');await waitActive('root');
  await page.keyboard.press('ArrowRight');await item('Alpha').waitFor();
  assert.equal(await item('Alpha').getAttribute('aria-level'),'2');
  assert.equal(await item('Beta').getAttribute('aria-posinset'),'2');
  assert.equal(await item('Alpha').getAttribute('aria-setsize'),'3');
  await page.keyboard.press('ArrowRight');await waitActive('alpha');
  await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('#selection')?.textContent==='alpha');
  assert.equal(await item('Alpha').getAttribute('aria-selected'),'true');
  assert.equal(await page.locator('#events').textContent(),'1');
  await page.keyboard.press('ArrowDown');await waitActive('beta');
  await page.keyboard.press('ArrowRight');await tree.locator('[data-key=child]').waitFor();await page.keyboard.press('ArrowRight');await waitActive('child');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'deep long label must not overflow viewport');
  if(process.env.TREE_SCREENSHOT_DIR){await tree.screenshot({path:resolve(process.env.TREE_SCREENSHOT_DIR,'tree-'+width+'-'+colorScheme+'.png')});}
  await page.waitForFunction(()=>document.querySelector('#expansion')?.textContent==='root|beta');
  await page.keyboard.press('ArrowLeft');await waitActive('beta');
  await page.keyboard.press('ArrowLeft');await page.waitForFunction(()=>document.querySelector('#expansion')?.textContent==='root');
  assert.equal(await item('Disabled').getAttribute('aria-disabled'),'true');
  await page.keyboard.press('ArrowDown');await waitActive('disabled');
  await page.keyboard.press('Enter');assert.equal(await page.locator('#selection').textContent(),'alpha');
  assert.equal(await page.locator('#events').textContent(),'1');
  await page.keyboard.press('End');await waitActive('other2');
  await page.keyboard.press('Home');await waitActive('root');
  await page.keyboard.press('l');await waitActive('lazy');
  await page.keyboard.press('ArrowRight');await page.waitForFunction(()=>document.querySelector('#loads')?.textContent==='1');
  assert.equal(await item('Lazy').getAttribute('aria-busy'),'true');
  await page.locator('#finish').click();await item('Loaded').waitFor();
  assert.equal(await item('Lazy').getAttribute('aria-busy'),null);
  await item('Lazy').focus();await page.keyboard.press('ArrowRight');await waitActive('loaded');
  await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('#selection')?.textContent==='loaded');
  await page.locator('#multi').click();await page.waitForFunction(()=>document.querySelector('#tree [role=tree]')?.getAttribute('aria-multiselectable')==='true');
  await item('Other').click();await page.waitForFunction(()=>document.querySelector('#selection')?.textContent==='loaded|other');
  await item('Other').click();await page.waitForFunction(()=>document.querySelector('#selection')?.textContent==='loaded');
  await item('Other').focus();await page.keyboard.press('o');await waitActive('other2');
  await page.keyboard.press('o');await waitActive('other');
  // Model-driven collapse of the focused child returns focus to its ancestor.
  await item('Alpha').focus();await page.keyboard.press('F2');await waitActive('root');
  assert.equal(await item('Alpha').count(),0);
  await page.keyboard.press('F3');await page.waitForFunction(()=>!document.querySelector('#tree [data-key=root]'));
  await waitActive('lazy');await assertTabStops(1);
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'after');
  await page.locator('#disable').click();await page.waitForFunction(()=>document.querySelector('#tree [role=tree]')?.getAttribute('aria-disabled')==='true');
  await assertTabStops(0);
  await page.locator('#before').focus();await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement?.id),'after');
  const rtl=page.getByRole('tree',{name:'RTL folders'});
  const rtlRoot=rtl.getByRole('treeitem',{name:'Root',exact:true});
  await rtlRoot.focus();await page.keyboard.press('ArrowLeft');
  await rtl.getByRole('treeitem',{name:'Alpha'}).waitFor();
  await page.keyboard.press('ArrowLeft');await waitActive('alpha');
  await page.keyboard.press('ArrowRight');await waitActive('root');
  await page.keyboard.press('ArrowRight');await page.waitForFunction(()=>document.querySelector('#rtl [data-key=root]')?.getAttribute('aria-expanded')==='false');
  assert.equal(await rtlRoot.getAttribute('aria-selected'),null);
  await rtlRoot.locator('.vq-tree-toggle').click();
  await page.waitForFunction(()=>document.querySelector('#rtl [data-key=root]')?.getAttribute('aria-expanded')==='true');
  const empty=page.getByRole('tree',{name:'Empty tree'});
  assert.equal(await empty.textContent(),'Nothing found');
  assert.equal(await empty.getAttribute('tabindex'),'0');
  const named=page.getByRole('tree',{name:'Labelled tree'});
  assert.equal(await named.getByRole('treeitem',{name:'Root',exact:true}).textContent().then(t=>t.includes('Root (1)')),true);
  assert.equal(await named.locator('[role=treeitem][tabindex="0"]').count(),0);
  const noOverflow=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
  assert.ok(noOverflow,'tree must not overflow viewport');
  assert.deepEqual(errors,[]);
  scenarios++;
  await page.close();
 }
 console.log('Tree interaction scenarios passed:',scenarios,'(320/390/1280 × light/dark)');
} finally {await browser?.close();await new Promise(r=>server.close(r));}
