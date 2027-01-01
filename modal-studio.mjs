import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
const base=process.env.BASE||'http://localhost:4173',screenshots=process.env.SCREENSHOT_DIR;
if(screenshots)mkdirSync(screenshots,{recursive:true});
let total=0;
try{
 for(const [width,touch] of [[320,false],[390,true],[1280,false]]){
  const context=await browser.newContext({viewport:{width,height:900},isMobile:touch,hasTouch:touch});
  const p=await context.newPage();p.setDefaultTimeout(12000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  for(const dark of [false,true]){
   for(const [name,tag] of [['Dialog','vq-dialog'],['Drawer','vq-drawer'],['BottomSheet','vq-bottom-sheet']]){
    await p.goto(base+'/#'+name);const builder=p.locator('studio-customizer'),stage=builder.locator('.builder-stage');
    await stage.locator(tag).waitFor();
    const shell=p.locator('.shell');
    if((await shell.evaluate(e=>e.classList.contains('dark')))!==dark)await p.getByRole('button',{name:dark?'Dark mode':'Light mode',exact:true}).click();
    const find=async key=>{await builder.getByLabel('Find an input').fill(key);await builder.locator('#custom-'+key).waitFor();};
    await find('pending');await builder.locator('#custom-pending').check();
    const trigger=stage.locator(tag+' > button');
    await p.waitForFunction(tag=>document.querySelector('.builder-stage '+tag+' > button')?.disabled===true,tag);
    assert.equal(await trigger.isDisabled(),true,'closed pending trigger communicates disabled state');
    await find('visible');await builder.locator('#custom-visible').check();
    const dialog=stage.locator(tag+' > dialog');
    await dialog.waitFor({state:'visible'});
    assert.equal(await dialog.getAttribute('aria-busy'),'true');
    const finish=dialog.getByRole('button',{name:'Finish simulated operation',exact:true});
    await finish.waitFor();
    assert.equal(await finish.isEnabled(),true);
    const target=await finish.boundingBox();assert.ok(target.width>=44&&target.height>=44,'simulated completion has a usable touch target');
    assert.equal(await dialog.locator('button:enabled').count(),1,'only preview completion is enabled while pending');
    await p.keyboard.press('Escape');assert.equal(await dialog.evaluate(e=>e.open),true,'pending state must still guard Escape');
    if(screenshots)await p.screenshot({path:screenshots+'/'+name+'-'+width+(dark?'-dark':'-light')+'.png'});
    if(touch)await finish.tap();else{await finish.focus();await finish.press('Enter');}
    await p.waitForFunction(tag=>document.querySelector('.builder-stage '+tag+' > dialog')?.getAttribute('aria-busy')===null,tag);
    await finish.waitFor({state:'hidden'});
    await p.waitForFunction(tag=>{const d=document.querySelector('.builder-stage '+tag+' > dialog');return d?.contains(document.activeElement)||document.activeElement===d;},tag);
    assert.ok(await dialog.locator('button:enabled:visible').count()>0,'normal close action restored');
    const markup=await builder.getByLabel('Customized Angular markup').innerText();
    assert.match(markup,/\[pending\]="false"/);
    assert.match(markup,/\[visible\]="true"/);
    assert.ok(!markup.includes('Finish simulated operation')&&!markup.includes('Close preview'),'preview-only helper never leaks into copied library markup');
    await p.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});
    await p.waitForFunction(tag=>document.querySelector('.builder-stage '+tag+' > button')?.disabled===false,tag);
    await p.waitForFunction(()=>document.querySelector('#custom-visible')?.checked===false);
    await p.waitForFunction(()=>document.querySelector('[aria-label="Customized Angular markup"]')?.textContent?.includes('[visible]="false"'));
    const closed=await builder.getByLabel('Customized Angular markup').innerText();
    assert.match(closed,/\[visible\]="false"/);
    assert.match(closed,/\[pending\]="false"/);
    await builder.getByRole('button',{name:'Reset customization',exact:true}).click();
    // Escape and backdrop may be intentionally disabled; even if all
    // configurable built-in dismiss controls are hidden, Studio must let
    // pointer- and keyboard-only users leave the controlled preview.
    for (const flag of ['escapeCloses','backdropCloses','showFooter',...(name==='Dialog'?['showClose']:[])]) {
      await find(flag);await builder.locator('#custom-'+flag).uncheck();
    }
    await find('pending');await builder.locator('#custom-pending').check();
    await find('visible');await builder.locator('#custom-visible').check();await dialog.waitFor();
    const simulate=dialog.getByRole('button',{name:'Finish simulated operation',exact:true});
    if(touch)await simulate.tap();else{await simulate.focus();await simulate.press('Enter');}
    const closePreview=dialog.getByRole('button',{name:'Close preview (Studio only)',exact:true});
    await closePreview.waitFor();
    const closeTarget=await closePreview.boundingBox();assert.ok(closeTarget.width>=44&&closeTarget.height>=44,'preview close has a usable touch target');
    await p.keyboard.press('Escape');assert.equal(await dialog.evaluate(e=>e.open),true,'configured disabled Escape remains respected');
    await p.mouse.click(2,2);assert.equal(await dialog.evaluate(e=>e.open),true,'configured disabled backdrop remains respected');
    if(touch)await closePreview.tap();else{await closePreview.focus();await closePreview.press('Enter');}
    await dialog.waitFor({state:'hidden'});
    await p.waitForFunction(()=>document.querySelector('#custom-visible')?.checked===false);
    await p.waitForFunction(()=>document.querySelector('[aria-label="Customized Angular markup"]')?.textContent?.includes('[visible]="false"'));
    const after=await builder.getByLabel('Customized Angular markup').innerText();
    assert.match(after,/\[visible\]="false"/);assert.match(after,/\[pending\]="false"/);
    assert.ok(!after.includes('Close preview')&&!after.includes('Finish simulated operation'));
    await builder.getByRole('button',{name:'Reset customization',exact:true}).click();
    await p.waitForFunction(tag=>document.querySelector('.builder-stage '+tag+' > button')?.disabled===false,tag);
    total++;
   }
  }
  assert.deepEqual(errors,[]);await context.close();
 }
 console.log(total+' actual pending modal Studio recovery cases passed (3 components × 3 widths × 2 themes; keyboard/touch, disabled trigger, markup and Reset synchronization).');
}finally{await browser.close();}
