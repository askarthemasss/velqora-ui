import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

if (!process.argv.includes('--reuse-build')) execFileSync('node_modules/.bin/ng',['build','contextual-tests'],{stdio:'inherit'});
const root=resolve('dist/contextual-tests/browser');
const server=createServer(async(req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const path=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!path.startsWith(root+sep))return res.writeHead(404).end();
  try{
    const data=await readFile(path);
    res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[extname(path)]??'application/octet-stream'}).end(data);
  }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
const screenshots=process.env.SCREENSHOT_DIR;
if(screenshots)mkdirSync(screenshots,{recursive:true});
let cases=0,placements=0;
try{
 for(const [width,touch] of [[320,false],[390,true],[1280,false]]){
  for(const dark of [false,true]){
   const context=await browser.newContext({viewport:{width,height:900},isMobile:touch,hasTouch:touch});
   const page=await context.newPage();page.setDefaultTimeout(12000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:'+server.address().port);
   await page.locator('test-popup').waitFor();
   if(dark)await page.evaluate(()=>document.body.classList.add('dark'));
   const pop=page.locator('.clip > vq-popover');
   const trigger=pop.getByRole('button',{name:'Details',exact:true});
   const panel=pop.locator(':scope > .vq-context-panel');
   const confirm=page.locator('main > vq-popconfirm');
   const confirmTrigger=confirm.getByRole('button',{name:'Remove',exact:true});
   const confirmPanel=confirm.getByRole('dialog',{name:'Remove item?'});
   const ensureBounds=async p=>{
     const b=await p.boundingBox(),v=page.viewportSize();
     assert.ok(b.x>=5&&b.y>=5&&b.x+b.width<=v.width-5&&b.y+b.height<=v.height-5,JSON.stringify({b,v}));
     assert.equal(await p.evaluate(e=>e.matches(':popover-open')),true,'native top layer should escape transformed clipped container');
   };
   // Center clipped anchor so all sides are measurable on wide screens.
   await page.locator('.clip').evaluate(e=>Object.assign(e.style,{position:'fixed',left:'50%',top:'50%',transform:'translate(-50%,-50%)',zIndex:'2'}));
   for(const rtl of [false,true]){
    if(rtl)await page.locator('#rtl').click();
    for(const side of ['top','bottom','left','right','start','end']){
     await page.locator('#directions').getByRole('button',{name:side,exact:true}).click();
     await trigger.click();await panel.waitFor();
     await page.waitForFunction(()=>!!document.querySelector('.clip > vq-popover > .vq-context-panel')?.getAttribute('data-position'));
     await ensureBounds(panel);
     const actual=await panel.getAttribute('data-position');
     const expected=side==='start'?(rtl?'right':'left'):side==='end'?(rtl?'left':'right'):side;
     if(width===1280)assert.equal(actual,expected,side+'/'+rtl);
     const a=await trigger.boundingBox(),b=await panel.boundingBox();
     if(actual==='top')assert.ok(b.y+b.height<=a.y-3,'top placement');
     if(actual==='bottom')assert.ok(b.y>=a.y+a.height+3,'bottom placement');
     if(actual==='left')assert.ok(b.x+b.width<=a.x-3,'left placement');
     if(actual==='right')assert.ok(b.x>=a.x+a.width+3,'right placement');
     assert.equal(await trigger.getAttribute('aria-expanded'),'true');
     await page.keyboard.press('Escape');await panel.waitFor({state:'detached'});
     assert.equal(await trigger.evaluate(e=>e===document.activeElement),true);
     placements++;
    }
   }
   await trigger.click();await panel.waitFor();
   assert.equal(await panel.getAttribute('role'),'dialog');
   await panel.locator('#note').fill('Updated note');
   await panel.getByRole('button',{name:'Save',exact:true}).click();
   await page.waitForFunction(()=>document.querySelector('#events')?.textContent?.startsWith('1/'));
   await panel.getByRole('button',{name:'Nested',exact:true}).click();
   const nested=panel.getByRole('dialog',{name:'Nested details'});await nested.waitFor();await ensureBounds(nested);assert.equal(await nested.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),true,'actual nested top-layer popup remains hit-test visible outside original clip');
   await page.keyboard.press('Escape');await nested.waitFor({state:'detached'});assert.equal(await panel.isVisible(),true);
   assert.equal(await panel.getByRole('button',{name:'Nested',exact:true}).evaluate(e=>e===document.activeElement),true);
   if(screenshots)await page.screenshot({path:screenshots+'/popover-'+width+(dark?'-dark':'-light')+'.png'});
   await panel.locator('#program-close').click();await panel.waitFor({state:'detached'});
   assert.equal(await trigger.evaluate(e=>e===document.activeElement),true,'programmatic close restores focused trigger');
   await trigger.click();await panel.waitFor();
   await page.locator('#before').click();await panel.waitFor({state:'detached'});
   assert.equal(await page.locator('#before').evaluate(e=>e===document.activeElement),true,'outside click must retain target focus');
   assert.match(await page.locator('#events').innerText(),/outside$/);
   await page.locator('#toggle').click();await panel.waitFor();
   assert.equal(await panel.evaluate(e=>e===document.activeElement),true,'controlled open focuses dialog');
   await panel.getByRole('button',{name:'Close popover'}).click();await panel.waitFor({state:'detached'});
   // Confirm controls: cancellation is distinct from confirmation and safe focus.
   await page.locator(".clip").evaluate(e=>e.removeAttribute("style"));
   await confirmTrigger.click();await confirmPanel.waitFor();await ensureBounds(confirmPanel);
   const cancel=confirmPanel.getByRole('button',{name:'Cancel',exact:true}),accept=confirmPanel.getByRole('button',{name:'Confirm',exact:true});
   assert.equal(await cancel.evaluate(e=>e===document.activeElement),true);
   if(screenshots)await page.screenshot({path:screenshots+'/confirm-'+width+(dark?'-dark':'-light')+'.png'});
   await cancel.click();await confirmPanel.waitFor({state:'detached'});
   assert.match(await page.locator('#events').innerText(),/^1\/0\/1\/cancel$/);
   await confirmTrigger.click();await accept.click();await confirmPanel.waitFor({state:'detached'});
   assert.match(await page.locator('#events').innerText(),/^1\/1\/1\/confirm$/);
   await page.locator('#confirm-disabled').click();await confirmTrigger.click();
   assert.equal(await accept.isDisabled(),true);await cancel.click();await confirmPanel.waitFor({state:'detached'});
   await page.locator('#confirm-disabled').click();
   await page.locator('#disable').click();await page.waitForFunction(()=>document.querySelector('main > vq-popconfirm > button')?.disabled===true);
   await page.locator('#disable').click();await page.waitForFunction(()=>document.querySelector('main > vq-popconfirm > button')?.disabled===false);
   await page.locator('#async').click();await confirmTrigger.click();await accept.click();
   await page.waitForFunction(()=>document.querySelector('main > vq-popconfirm .vq-context-panel')?.getAttribute('aria-busy')==='true');assert.equal(await accept.isDisabled(),true);assert.equal(await cancel.isDisabled(),true);
   await page.keyboard.press('Escape');await page.locator('#before').click();assert.equal(await confirmPanel.isVisible(),true);
   await page.locator('#complete').focus();await page.locator('#complete').press('Enter');await confirmPanel.waitFor({state:'detached'});
   assert.match(await page.locator('#events').innerText(),/^1\/2\/2\//);
   // The native dialog remains open when an inner popover handles Escape.
   await page.locator('#modal').click();const modal=page.locator('dialog');
   await modal.getByRole('button',{name:'Within modal',exact:true}).click();
   const modalPanel=modal.getByRole('dialog',{name:'Modal details'});
   await modalPanel.waitFor();await ensureBounds(modalPanel);await modalPanel.locator('#modal-action').click();
   await page.keyboard.press('Escape');await modalPanel.waitFor({state:'detached'});assert.equal(await modal.evaluate(e=>e.open),true);
   await modal.getByRole('button',{name:'Within modal confirm',exact:true}).click();
   const modalConfirm=modal.getByRole('dialog',{name:'Modal confirmation'});await modalConfirm.waitFor();
   await modalConfirm.getByRole('button',{name:'Confirm'}).click();
   await page.waitForFunction(()=>document.querySelector('dialog vq-popconfirm .vq-context-panel')?.getAttribute('aria-busy')==='true');
   assert.equal(await modalConfirm.evaluate(e=>e===document.activeElement),true,'pending confirmation retains safe focus');
   await page.keyboard.press('Escape');assert.equal(await modal.evaluate(e=>e.open),true);assert.equal(await modalConfirm.isVisible(),true);
   await modal.locator('#finish-modal-confirm').focus();await modal.locator('#finish-modal-confirm').press('Enter');
   await modalConfirm.waitFor({state:'detached'});
   await modal.locator('#modal-close').click();
   await page.locator('.edge').getByRole('button',{name:'Edge'}).click();
   const edge=page.getByRole('dialog',{name:'Edge details'});await edge.waitFor();await ensureBounds(edge);
   assert.notEqual(await edge.getAttribute('data-position'),'right','right-edge cannot show a panel to the right');
   await page.keyboard.press('Escape');await edge.waitFor({state:'detached'});
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   assert.deepEqual(errors,[]);
   cases++;
   await context.close();
  }
 }
 console.log('Contextual Popover/Popconfirm: '+cases+' width/theme contexts, '+placements+' placement/direction cases, controlled visibility, focus, nested modal, pending, confirmation and collision passed.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
