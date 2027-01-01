import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {names} from './scripts/component-catalog.mjs';
import {transformSync} from 'esbuild';
import {readFileSync} from 'node:fs';
const theme=transformSync(readFileSync('docs/theme.ts','utf8'),{loader:'ts',format:'esm'}).code;
const {parts,tokens}=await import('data:text/javascript;base64,'+Buffer.from(theme).toString('base64'));
for(const name of names){assert.ok(parts[name],name+' missing actual CSS hook catalog');assert.ok(Object.hasOwn(tokens,name),name+' missing token catalog');}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
try{
 const base=process.env.BASE||'http://127.0.0.1:4173';
 for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:844},hasTouch:width===390});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  for(const name of names){
   errors.length=0;
   await page.goto(base+'/#'+name);
   const expected=name==='TooltipDirective'?'button':'vq-'+name.replace(/([a-z])([A-Z])/g,'$1-$2').toLowerCase();
   await page.waitForFunction(name=>document.querySelector('h1')?.textContent===name,name);
   await page.locator('studio-customizer .builder-stage').locator(expected).first().waitFor({state:'attached'});
   const code=await page.locator('studio-customizer').getByLabel('Customized Angular markup').innerText();
   assert.ok(code.includes('<'+expected),name+' missing live copy code');
   assert.equal(errors.length,0,name+' runtime errors: '+errors.join('; '));
  }
  await page.close();
 }
 console.log('Complete Studio route health: '+names.length+' destinations × 2 viewports, nonempty live customizer/code, CSS catalog coverage and no console errors.');
}finally{await browser.close();}
