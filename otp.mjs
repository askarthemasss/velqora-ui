import {chromium} from 'playwright-core';import assert from 'node:assert/strict';import {createStaticTestServer} from './scripts/test-static-server.mjs';
const server=createStaticTestServer('dist/consumer-tests/browser');await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
try{for(const width of [320,1280])for(const dir of ['ltr','rtl']){
 const page=await browser.newPage({viewport:{width,height:850},hasTouch:width===320});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
 await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('#otp-fixture').evaluate((e,d)=>e.dir=d,dir);
 const direct=page.locator('#otp-direct'),input=direct.getByRole('textbox',{name:'Sample code'});assert.equal(await input.getAttribute('autocomplete'),'one-time-code');assert.equal(await input.getAttribute('inputmode'),'numeric');
 const text=async(id,expected)=>page.waitForFunction(([id,v])=>document.querySelector(id)?.textContent===v,[id,expected]);
 await input.fill('12');await text('#otp-model','12|0');await direct.getByRole('alert').waitFor();
 await input.evaluate(e=>{e.setSelectionRange(2,2);const data=new DataTransfer();data.setData('text/plain','34-56');e.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true}));});await text('#otp-model','123456|1');await direct.getByRole('alert').waitFor({state:'detached'});
 const cell=await direct.locator('.vq-otp-cell').nth(2).boundingBox();await page.mouse.click(cell.x+cell.width/2,cell.y+cell.height/2);await page.keyboard.insertText('9');await text('#otp-model','129456|2');
 await input.press('End');await input.press('Backspace');await text('#otp-model','12945|2');await direct.getByRole('alert').waitFor();
 const reactive=page.locator('#otp-reactive');await reactive.getByRole('textbox').fill('a1-b2');await text('#otp-reactive-model','A1B2|true');assert.equal(await reactive.locator('.vq-otp-cell').allTextContents().then(xs=>xs.join('')),'••••');
 await page.locator('#otp-reset').click();await text('#otp-reactive-model','|true');assert.equal(await reactive.getByRole('textbox').inputValue(),'');
 await page.locator('#otp-sf').getByRole('textbox').fill('9876');await text('#otp-sf-model','9876');
 const locked=page.locator('#otp-locked').getByRole('textbox');await locked.focus();await locked.press('Backspace');assert.equal(await locked.inputValue(),'123456');
 assert.equal(await direct.getByRole('textbox').count(),1);assert.deepEqual(errors,[]);await page.close();
}console.log('OTP: four actual viewport/direction cases, one native editor, autofill attributes, paste, mask, corrections, Reactive reset and Signal Forms.');}finally{await browser.close();await new Promise(r=>server.close(r));}
