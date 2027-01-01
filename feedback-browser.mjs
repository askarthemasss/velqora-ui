import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
const base=process.env.BASE || 'http://localhost:4173';
const screenshots=process.env.SCREENSHOT_DIR;
if(screenshots)mkdirSync(screenshots,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME || '/usr/bin/chromium',args:['--no-sandbox']});
const families=['Input','Select','MultiSelect','Radio','Switch','Checkbox','CheckboxGroup','Textarea','Number','Slider','Date','Time','Color','Password','Email','Search','Tel','Url','Month','Autocomplete','Segmented','Chips','Rate'];
let checked=0;
try{
  for(const [width,touch] of [[320,false],[390,true],[1280,false]]){
    const context=await browser.newContext({viewport:{width,height:900},isMobile:touch,hasTouch:touch});
    const page=await context.newPage();
    page.setDefaultTimeout(12000);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    for(const dark of [false,true]){
      for(const family of families){
        await page.goto(base+'/#'+family);
        const shell=page.locator('.shell');
        await shell.waitFor();
        if((await shell.evaluate(el=>el.classList.contains('dark')))!==dark)
          await page.getByRole('button',{name:dark?'Dark mode':'Light mode',exact:true}).click();
        const builder=page.locator('studio-customizer'),stage=builder.locator('.builder-stage');
        await builder.getByRole('button',{name:'Try invalid example',exact:true}).click();
        await stage.locator('.vq-error').waitFor();
        const icon=stage.locator('.vq-error-icon');
        await icon.waitFor();
        const vector=icon.locator('svg');
        assert.equal(await vector.count(),1,width+'/'+dark+'/'+family+' standard error icon');
        assert.equal(await vector.getAttribute('focusable'),'false');
        assert.equal(await vector.getAttribute('aria-hidden'),'true');
        const dimensions=await vector.boundingBox();
        assert.ok(dimensions&&Math.abs(dimensions.width-18)<1&&Math.abs(dimensions.height-18)<1,width+'/'+dark+'/'+family+' icon dimensions');
        assert.equal(await icon.evaluate(el=>getComputedStyle(el).borderTopWidth),'0px');
        const geometry=await stage.evaluate(el=>{
          const status=el.querySelector('.vq-error-icon');
          const help=el.querySelector('.vq-field-help');
          const frame=status.closest('.vq-frame,.vq-inline-feedback,.vq-tag-field');
          const r=frame?.getBoundingClientRect(), i=status.getBoundingClientRect(), h=help?.getBoundingClientRect();
          const contains=b=>b&&r&&b.x>=r.x-1&&b.y>=r.y-1&&b.right<=r.right+1&&b.bottom<=r.bottom+1;
          return {icon:contains(i),help:contains(h),decorative:status.getAttribute('aria-hidden')==='true'&&status.tabIndex<0,overflow:document.documentElement.scrollWidth<=innerWidth,
            noNestedButton:!help?.parentElement.closest('button'), singleAffordance:status.parentElement===help && el.querySelectorAll('.vq-error-icon,.vq-warning-icon,.vq-help-icon').length===1, frameWidth:r?.width};
        });
        assert.deepEqual(geometry,{icon:true,help:true,decorative:true,overflow:true,noNestedButton:true,singleAffordance:true,frameWidth:geometry.frameWidth},width+'/'+dark+'/'+family);
        if(screenshots&&['Email','Select','Date','Textarea','Radio','Chips'].includes(family)&&width!==320)
          await stage.screenshot({path:screenshots+'/'+family.toLowerCase()+'-'+width+'-'+(dark?'dark':'light')+'.png'});
        checked++;
      }
      await page.goto(base+'/#Email');
      const builder=page.locator('studio-customizer'),stage=builder.locator('.builder-stage');
      await builder.locator('#custom-value').fill('test');
      await stage.locator('.vq-error').waitFor();
      const email=stage.locator('input[type=email]');
      assert.equal(await email.getAttribute('aria-invalid'),'true');
      const help=stage.locator('.vq-field-help');
      if(touch)await help.tap();else await help.focus();
      const tip=page.locator('.vq-tooltip-overlay:visible').filter({hasText:'Use an address like team@example.com.'});
      await tip.waitFor();
      assert.equal(await page.locator('.vq-tooltip-overlay:visible').count(),1);
      assert.equal(await stage.locator('.vq-feedback-affixes').locator('button, :scope > span').count(),1);
      if(screenshots)await page.screenshot({path:screenshots+'/email-configured-'+width+'-'+(dark?'dark':'light')+'.png'});
      if(width===1280){
        await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
        await tip.waitFor({state:'hidden'});
        assert.equal(await help.evaluate(e=>document.activeElement===e),true);
        await help.scrollIntoViewIfNeeded();
        await tip.waitFor({state:'visible'});
        assert.equal(await page.locator('.vq-tooltip-overlay:visible').count(),1);
      }
      await help.press('Escape');await tip.waitFor({state:'hidden'});
      await builder.locator('#custom-value').fill('valid@example.com');
      await stage.locator('.vq-error').waitFor({state:'detached'});
      assert.equal(await email.getAttribute('aria-invalid'),null);
      assert.equal(await stage.locator('.vq-error-icon').count(),0);
      assert.equal(await stage.locator('.vq-help-icon').count(),1);
      for(const value of ['missing-at','x@','a..b@example.com','x@-example.com']){
        await email.fill(value);await stage.locator('.vq-error').waitFor();
        await email.fill('a+b@example.com');await stage.locator('.vq-error').waitFor({state:'detached'});
      }
    }
    assert.deepEqual(errors,[]);
    await context.close();
  }
  console.log('Verified '+checked+' field/theme/viewport geometry and validation cases, plus direct/configured email edits.');
}finally{await browser.close();}
