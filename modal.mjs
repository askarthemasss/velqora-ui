import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
if(!process.argv.includes('--reuse-build'))execFileSync('node_modules/.bin/ng',['build','modal-tests'],{stdio:'inherit'});
const root=resolve('dist/modal-tests/browser');
const server=createServer(async(req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const path=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!path.startsWith(root+sep))return res.writeHead(404).end();
  try{const data=await readFile(path);res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[extname(path)]??'application/octet-stream'}).end(data);}
  catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
const screenshots=process.env.SCREENSHOT_DIR;if(screenshots)mkdirSync(screenshots,{recursive:true});
let contexts=0,flows=0;
try{
for(const [width,touch] of [[320,false],[390,true],[1280,false]]){
 for(const dark of [false,true]){
  const context=await browser.newContext({viewport:{width,height:900},isMobile:touch,hasTouch:touch});
  const page=await context.newPage();page.setDefaultTimeout(12000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('test-modal').waitFor();
  if(dark)await page.evaluate(()=>document.body.classList.add('dark'));
  const expectEvent=async(key,n)=>page.waitForFunction(([k,n])=>JSON.parse(document.querySelector('#events')?.textContent||'{}')[k]===n,[key,n]);
  for(const name of ['dialog','drawer','sheet']){
   const launch=page.locator('#'+name+'-open'),dialog=page.locator('#'+name+' > dialog'),finish=dialog.locator('#'+name+'-finish');
   await launch.click();await dialog.waitFor({state:'visible'});
   assert.equal(await dialog.evaluate(e=>e.matches(':modal')),true);
   await expectEvent(name+'-open',1);
   const bounds=await dialog.boundingBox();assert.ok(bounds.x>=-1&&bounds.x+bounds.width<=width+1&&bounds.y>=-1&&bounds.y+bounds.height<=901);
   if(name==='sheet'){assert.ok(bounds.height<=631,'maxHeight respected');assert.ok(bounds.y+bounds.height>=899,'sheet anchored to bottom');assert.equal(await dialog.locator('section').evaluate(e=>e.scrollHeight>e.clientHeight),true,'long content scrolls');}
   if(name==='drawer')assert.ok(bounds.x+bounds.width>=width-1,'LTR end aligned right');
   if(name==='dialog')assert.equal(await dialog.getByRole('textbox',{name:'Dialog content'}).evaluate(e=>e===document.activeElement),true,'native autofocus');
   await page.keyboard.press('Tab');
   assert.equal(await dialog.evaluate(e=>e.contains(document.activeElement)||document.activeElement===document.body),true,'native modal does not focus outside controls');
   if(screenshots)await page.screenshot({path:screenshots+'/'+name+'-'+width+(dark?'-dark':'-light')+'.png'});
   const confirm=dialog.getByRole('button',{name:name==='dialog'?'Submit dialog':name==='drawer'?'Approve':'Approve sheet',exact:true});
   if(name==='dialog'){
     await dialog.getByRole('button',{name:'Nested drawer',exact:true}).click();
     const nested=dialog.getByRole('dialog',{name:'Nested drawer'});await nested.waitFor();await nested.getByRole('button',{name:'Nested popover'}).click();
     const popup=nested.getByRole('dialog',{name:'Nested popup'});await popup.waitFor();
     await page.keyboard.press('Escape');await popup.waitFor({state:'detached'});assert.equal(await nested.evaluate(e=>e.open),true);
     await page.keyboard.press('Escape');await nested.waitFor({state:'hidden'});assert.equal(await dialog.evaluate(e=>e.open),true);
   }
   await confirm.click();await expectEvent(name+'-confirm',1);
   await page.waitForFunction(name=>document.querySelector('#'+name+' > dialog')?.getAttribute('aria-busy')==='true',name);
   assert.equal(await confirm.isDisabled(),true);
   await page.keyboard.press('Escape');assert.equal(await dialog.evaluate(e=>e.open),true,'pending blocks native cancellation');
   await dialog.locator('.native-close').click();assert.equal(await dialog.evaluate(e=>e.open),true,'pending blocks native method=dialog submit');
   await dialog.locator('.native-override').click();assert.equal(await dialog.evaluate(e=>e.open),true,'pending blocks submitter formmethod override');
   const ordinary=await page.locator('#events').innerText();await dialog.locator('.ordinary-submit').click();await expectEvent('ordinary-submit',(JSON.parse(ordinary)['ordinary-submit']||0)+1);
   assert.equal(await dialog.evaluate(e=>e.open),true);
   // Caller-owned async completion through projected fixture action (not an implicit close).
   await finish.click();await dialog.waitFor({state:'hidden'});await expectEvent(name+'-close',1);
   assert.equal(await launch.evaluate(e=>e===document.activeElement),true,'restore actual external opener');
   assert.match(await page.locator('#states').innerText(),/^false\/false\/false$/);
   // Reopen via same bound signal; Escape is a normal dismissal.
   await launch.click();await dialog.waitFor({state:'visible'});await expectEvent(name+'-open',2);
   await dialog.locator('.native-close').click();await dialog.waitFor({state:'hidden'});await expectEvent(name+'-close',2);
   assert.equal(await launch.evaluate(e=>e===document.activeElement),true);
   flows++;
  }
  await page.locator('#rtl').click();await page.locator('#drawer-open').click();
  const rtlDrawer=page.locator('#drawer > dialog');await rtlDrawer.waitFor({state:'visible'});
  let d=await rtlDrawer.boundingBox();assert.ok(d.x<=1,'RTL end aligned left');
  await page.keyboard.press('Escape');await rtlDrawer.waitFor({state:'hidden'});
  await page.locator('#drawer-side').click();await page.locator('#drawer-open').click();
  await rtlDrawer.waitFor({state:'visible'});d=await rtlDrawer.boundingBox();assert.ok(d.x+d.width>=width-1,'RTL start aligned right');
  await page.keyboard.press('Escape');await rtlDrawer.waitFor({state:'hidden'});
  // Pending closed layers must expose an actually disabled trigger; the
  // programmatic open contract is still available when the caller owns state.
  for(const selector of ['#legacy > button','#legacy-drawer > button','#legacy-sheet > button']){
    assert.equal(await page.locator(selector).isDisabled(),true);
  }
  await page.locator('#resume-legacy').click();
  await page.waitForFunction(()=>['#legacy > button','#legacy-drawer > button','#legacy-sheet > button'].every(s=>!document.querySelector(s).disabled));
  // Legacy trigger-only patterns retain events and default confirmation closure.
  const legacy=page.locator('#legacy');await legacy.getByRole('button',{name:'Legacy trigger'}).click();
  const legacyDialog=legacy.getByRole('dialog',{name:'Legacy dialog'});await legacyDialog.waitFor();
  await legacyDialog.getByRole('button',{name:'Legacy confirm'}).click();await legacyDialog.waitFor({state:'hidden'});
  await expectEvent('legacy-open',1);await expectEvent('legacy-close',1);await expectEvent('legacy-confirm',1);
  await page.locator('#legacy-drawer').getByRole('button',{name:'Legacy drawer'}).click();const legacyDrawer=page.locator('#legacy-drawer dialog');await legacyDrawer.waitFor();
  await page.keyboard.press('Escape');await legacyDrawer.waitFor({state:'hidden'});await expectEvent('legacy-drawer-close',1);
  await page.locator('#legacy-sheet').getByRole('button',{name:'Sheet trigger'}).click();const legacySheet=page.locator('#legacy-sheet dialog');await legacySheet.waitFor();
  await page.mouse.click(2,2);await legacySheet.waitFor({state:'hidden'});await expectEvent('legacy-sheet-close',1);
  // A focused timed/untimed snackbar is the innermost dismissible layer
  // in a native modal. First Escape dismisses only the notice and restores
  // the internal opener; second Escape dismisses the actual modal.
  const noticeHost=page.locator('#notice-dialog'),noticeDialog=noticeHost.getByRole('dialog',{name:'Notice dialog'});
  await noticeHost.getByRole('button',{name:'Open notice dialog'}).click();await noticeDialog.waitFor();
  const notify=noticeDialog.getByRole('button',{name:'Notify',exact:true});
  await notify.click();const undo=noticeDialog.getByRole('button',{name:'Undo',exact:true});
  await undo.focus();await undo.press('Escape');
  await noticeDialog.locator('.vq-snack').waitFor({state:'detached'});
  assert.equal(await noticeDialog.evaluate(e=>e.open),true,'first Escape leaves modal visible');
  assert.equal(await notify.evaluate(e=>e===document.activeElement),true,'snackbar restores internal opener focus');
  await page.keyboard.press('Escape');await noticeDialog.waitFor({state:'hidden'});
  assert.equal(await noticeHost.getByRole('button',{name:'Open notice dialog'}).evaluate(e=>e===document.activeElement),true);
  assert.deepEqual(errors,[]);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  contexts++;await context.close();
 }
}
console.log('Native modal lifecycle: '+contexts+' viewport/theme contexts, '+flows+' controlled Dialog/Drawer/BottomSheet flows with nested overlays, pending, RTL, legacy and actual-opener restoration passed.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
