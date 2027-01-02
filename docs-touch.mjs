import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
try {
 for(const [width,hasTouch] of [[390,true],[1280,false]]){
  const page=await browser.newPage({viewport:{width,height:844},hasTouch});
  const base=process.env.BASE||'http://127.0.0.1:4173';
  await page.goto(base+'/#Email');
  assert.equal(await page.evaluate(()=>matchMedia('(pointer:coarse)').matches),hasTouch);
  const selectors=['.builder .builder-code-head button','.builder .example-actions button','.recipes > nav button'];
  for(const selector of selectors){
   await page.locator(selector).first().waitFor();
   const heights=await page.locator(selector).evaluateAll(elements=>elements.map(el=>el.getBoundingClientRect().height));
   assert.ok(heights.length>0);
   if(hasTouch)assert.ok(heights.every(height=>height>=44),selector+' '+heights.join(','));
  }
  await page.goto(base+'/#TooltipDirective');
  for(const selector of ['.sample > button','.demo > button','.builder-stage > button']){
   await page.locator(selector).first().waitFor();
   const heights=await page.locator(selector).evaluateAll(elements=>elements.map(el=>el.getBoundingClientRect().height));
   if(hasTouch)assert.ok(heights.every(height=>height>=44),selector+' '+heights.join(','));
  }
  await page.close();
 }
 console.log('Docs touch targets: coarse 390px 44px minimum; desktop fine-pointer layout retained.');
}finally{await browser.close();}
