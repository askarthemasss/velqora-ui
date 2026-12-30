import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
try {
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  page.setDefaultTimeout(12000);
  const base=process.env.BASE||'http://localhost:4173';
  const cases=['Input','Select','MultiSelect','Radio','Switch','Checkbox','Textarea','Number','Slider','Date','Time','Color','Password','Email','Search','Tel','Url','Month','Autocomplete'];
  const exceptions={Number:'Out-of-range percentage',Email:'Invalid email and correction',Color:'Actual custom brand validation',Autocomplete:'Required and correction'};
  let checks=0;
  for(const name of cases){
    await page.goto(base+'/#'+name);
    await page.waitForFunction(name=>document.querySelector('.intro h1')?.textContent===name,name);
    await page.getByRole('button',{name:exceptions[name]||'Actual validation and correction',exact:true}).click();
    const alert=page.locator('.demo [role=alert]').first();
    await alert.waitFor();
    const message=(await alert.innerText()).trim();
    assert.ok(message,name+' requires genuine visible error text');
    const invalid=page.locator('.demo [aria-invalid=true]');
    assert.ok(await invalid.count(),name+' requires accessible invalid state');
    console.log(name+': '+message);
    checks++;
  }
  assert.equal(checks,19);
  console.log(checks+' genuine validation recipes verified.');
}finally{await browser.close();}
