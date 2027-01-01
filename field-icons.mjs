import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdirSync,readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {resolve,extname,sep} from 'node:path';
const staticRoot=resolve('dist/docs/browser');
const server=createServer((req,res)=>{const url=new URL(req.url,'http://localhost');const path=resolve(staticRoot,'.'+(url.pathname==='/'?'/index.html':url.pathname));if(!path.startsWith(staticRoot+sep)){res.writeHead(404).end();return}try{res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[extname(path)]||'application/octet-stream'}).end(readFileSync(path))}catch{res.writeHead(404).end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
const screenshotDir=process.env.SCREENSHOT_DIR;
if(screenshotDir)mkdirSync(screenshotDir,{recursive:true});
let matrix=0;
try{
 for(const width of [320,1280])for(const dark of [false,true])for(const rtl of [false,true]){
  const page=await browser.newPage({viewport:{width,height:900},colorScheme:dark?'dark':'light'});
  page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/#Email');await page.locator('.shell').waitFor();
  if((await page.locator('.shell').evaluate(e=>e.classList.contains('dark')))!==dark)await page.getByRole('button',{name:dark?'Dark mode':'Light mode',exact:true}).click();
  await page.evaluate(rtl=>document.documentElement.dir=rtl?'rtl':'ltr',rtl);
  const builder=page.locator('studio-customizer'),stage=builder.locator('.builder-stage'),email=stage.locator('input[type=email]');
  const edit=async(key,value)=>{await builder.getByLabel('Find an input').fill(key);const input=builder.locator('#custom-'+key);await input.waitFor();await input.fill(value);};
  const checkVector=async(kind,expectedSize=18)=>{
   const icon=stage.locator('.vq-'+kind+'-icon'),svg=icon.locator('svg');await svg.waitFor();assert.equal(await icon.count(),1);assert.equal(await icon.getAttribute('aria-hidden'),'true');assert.equal(await svg.getAttribute('aria-hidden'),'true');assert.equal(await svg.getAttribute('focusable'),'false');assert.equal(await svg.getAttribute('viewBox'),'0 0 24 24');assert.equal(await svg.getAttribute('stroke'),'currentColor');assert.equal(await svg.getAttribute('stroke-width'),'1.8');
   const rect=await svg.boundingBox();assert.ok(rect&&Math.abs(rect.width-expectedSize)<1&&Math.abs(rect.height-expectedSize)<1,JSON.stringify(rect));
   assert.equal(await icon.evaluate(el=>getComputedStyle(el).borderTopWidth),'0px');assert.equal(await stage.locator('.vq-error-icon,.vq-warning-icon,.vq-help-icon').count(),1);
   assert.equal(await stage.locator('.vq-field-help').count(),1);
   return {icon,svg,rect};
  };
  await email.fill('test');await stage.locator('.vq-error').waitFor();
  const invalid=await checkVector('error');assert.equal(await invalid.svg.locator('circle').count(),2);assert.equal(await email.getAttribute('aria-invalid'),'true');
  const inputRect=await email.boundingBox();assert.ok(rtl?invalid.rect.x+invalid.rect.width<=inputRect.x+1:invalid.rect.x>=inputRect.x+inputRect.width-1);
  const errorId=await stage.locator('.vq-error').getAttribute('id');assert.ok((await email.getAttribute('aria-describedby')).split(/\s+/).includes(errorId));
  if(screenshotDir&&!rtl){await stage.evaluate(e=>e.scrollIntoView({block:'center',inline:'center'}));await stage.screenshot({path:screenshotDir+'/email-error-'+width+'-'+(dark?'dark':'light')+'.png'});}
  await email.fill('name@example.com');await stage.locator('.vq-error').waitFor({state:'detached'});
  await checkVector('help');assert.equal(await email.getAttribute('aria-invalid'),null);
  if(screenshotDir&&!rtl){await stage.evaluate(e=>e.scrollIntoView({block:'center',inline:'center'}));await stage.screenshot({path:screenshotDir+'/email-help-'+width+'-'+(dark?'dark':'light')+'.png'});}
  await edit('warningText','Review this address');await checkVector('warning');
  if(screenshotDir&&!rtl){await stage.evaluate(e=>e.scrollIntoView({block:'center',inline:'center'}));await stage.screenshot({path:screenshotDir+'/email-warning-'+width+'-'+(dark?'dark':'light')+'.png'});}
  await email.fill('test');await checkVector('error');assert.equal(await stage.locator('.vq-warning-icon').count(),0);
  // A configured status remains the single contextual tooltip trigger.
  const help=stage.locator('.vq-field-help');
  if(width===1280){
   for(const side of ['top','bottom','left','right','start','end']){
    await builder.getByLabel('Find an input').fill('helpPosition');await builder.locator('#custom-helpPosition').selectOption(side);
    await help.evaluate(e=>e.scrollIntoView({block:'center',inline:'center'}));await help.focus();
    const tip=page.locator('.vq-tooltip-overlay:visible').filter({hasText:'Use an address like team@example.com.'});await tip.waitFor();
    const r=await help.boundingBox(),t=await tip.boundingBox(),physical=side==='start'?(rtl?'right':'left'):side==='end'?(rtl?'left':'right'):side;
    assert.ok(t.x>=0&&t.y>=0&&t.x+t.width<=width+1&&t.y+t.height<=901);
    assert.ok(({top:t.y+t.height<=r.y+1,bottom:t.y>=r.y+r.height-1,left:t.x+t.width<=r.x+1,right:t.x>=r.x+r.width-1})[physical],side+' '+JSON.stringify({r,t,rtl}));
    if(screenshotDir&&!rtl&&side==='right')await page.screenshot({path:screenshotDir+'/email-tooltip-right-'+(dark?'dark':'light')+'.png'});
    await help.press('Escape');await tip.waitFor({state:'hidden'});
    if(screenshotDir&&!rtl&&side==='right'){
      await email.focus();await help.hover();await tip.waitFor();
      assert.equal(await help.evaluate(e=>document.activeElement===e),false);
      await page.screenshot({path:screenshotDir+'/email-tooltip-hover-right-'+(dark?'dark':'light')+'.png'});
      await page.keyboard.press('Escape');await tip.waitFor({state:'hidden'});
      await email.hover();
    }
   }
  }else{
   await help.scrollIntoViewIfNeeded();await help.focus();const tip=page.locator('.vq-tooltip-overlay:visible');await tip.waitFor();const t=await tip.boundingBox();assert.ok(t.x>=0&&t.x+t.width<=width+1);await help.press('Escape');await tip.waitFor({state:'hidden'});
  }
  // The default markers select SVG; arbitrary strings are literal and blank values suppress icons, not messages.
  await edit('errorIcon','X');assert.equal(await stage.locator('.vq-error-icon').textContent(),'X');assert.equal(await stage.locator('.vq-error-icon svg').count(),0);
  await edit('errorIcon','!');await checkVector('error');await edit('errorIcon','');await stage.locator('.vq-error-icon').waitFor({state:'detached'});assert.equal(await email.getAttribute('aria-invalid'),'true');await stage.locator('.vq-error').waitFor();
  await edit('errorIcon','!');await checkVector('error');
  await edit('helpIcon','');await stage.locator('.vq-field-help').waitFor({state:'detached'});assert.equal(await stage.locator('.vq-error-icon svg').count(),1);
  await edit('helpIcon','ⓘ');await checkVector('error');await email.fill('name@example.com');await checkVector('warning');
  await edit('warningIcon','!');assert.equal(await stage.locator('.vq-warning-icon').textContent(),'!');assert.equal(await stage.locator('.vq-warning-icon svg').count(),0);
  await edit('warningIcon','⚠');await checkVector('warning');
  await edit('warningIcon','');await checkVector('help');await edit('helpIcon','?');assert.equal(await stage.locator('.vq-help-icon').textContent(),'?');assert.equal(await stage.locator('.vq-help-icon svg').count(),0);await edit('helpIcon','ⓘ');await checkVector('help');
  await stage.locator('vq-email').evaluate(e=>{e.style.setProperty('--vq-field-icon-size','22px');e.style.setProperty('--vq-help-icon-color','rgb(10, 100, 150)');e.style.setProperty('--vq-error-icon-color','rgb(150, 10, 100)');e.style.setProperty('--vq-warning-icon-color','rgb(120, 80, 20)')});
  let size=await checkVector('help',22);assert.equal(await size.svg.evaluate(e=>getComputedStyle(e).stroke),'rgb(10, 100, 150)');await email.fill('test');size=await checkVector('error',22);assert.equal(await size.svg.evaluate(e=>getComputedStyle(e).stroke),'rgb(150, 10, 100)');await email.fill('name@example.com');await edit('warningIcon','⚠');size=await checkVector('warning',22);assert.equal(await size.svg.evaluate(e=>getComputedStyle(e).stroke),'rgb(120, 80, 20)');
  assert.deepEqual(errors,[]);matrix++;await page.close();
 }
 const page=await browser.newPage({viewport:{width:700,height:900}});await page.goto(base+'/#TreeSelect');await page.locator('studio-customizer').waitFor();
 const builder=page.locator('studio-customizer'),stage=builder.locator('.builder-stage');await builder.getByRole('button',{name:'Try invalid example',exact:true}).click();await stage.locator('.vq-error').waitFor();assert.equal(await stage.locator('.vq-error-icon svg').count(),1);
 await builder.getByLabel('Find an input').fill('tooltip');await builder.locator('#custom-tooltip').fill('Choose a folder');await stage.locator('.vq-field-help svg').waitFor();assert.equal(await stage.locator('.vq-error-icon,.vq-warning-icon,.vq-help-icon').count(),1);
 await page.close();console.log('PASS',matrix,'email icon/theme/direction matrices and TreeSelect standard shared icon.');
}finally{await browser.close();server.close();}
