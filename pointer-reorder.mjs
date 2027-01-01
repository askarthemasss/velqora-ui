import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {createStaticTestServer} from './scripts/test-static-server.mjs';
const server=createStaticTestServer('dist/consumer-tests/browser');await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
try{
 for(const width of [320,1280])for(const dir of ['ltr','rtl']){
  const mobile=width===320,page=await browser.newPage({viewport:{width,height:800},hasTouch:mobile,isMobile:mobile});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.address().port);
  const list=page.locator('#pointer-reorder');await list.scrollIntoViewIfNeeded();await list.evaluate((e,d)=>e.dir=d,dir);const state=async v=>{try{await page.waitForFunction(v=>document.querySelector('#pointer-model').textContent===v,v,{timeout:8000});}catch(error){console.log('actual state',await page.locator('#pointer-model').innerText());throw error;}};
  const drag=async(label,target,cancel=false,ownerChange=false)=>{const handle=list.getByRole('button',{name:'Drag '+label+' to reorder'}),row=list.locator('li[data-reorder-id="'+target+'"]');await handle.scrollIntoViewIfNeeded();const a=await handle.boundingBox(),b=await row.boundingBox(),x=a.x+a.width/2,y=a.y+a.height/2,ty=b.y+b.height/2-1;
   if(mobile){const cdp=await page.context().newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=5;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+(ty-y)*i/5}]});if(ownerChange){await page.keyboard.press('F2');await page.waitForFunction(()=>document.querySelector('#pointer-reorder li')?.getAttribute('data-reorder-id')==='a');}await cdp.send('Input.dispatchTouchEvent',{type:cancel?'touchCancel':'touchEnd',touchPoints:[]});}
   else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x,ty,{steps:5});if(cancel)await page.keyboard.press('Escape');if(ownerChange){await page.keyboard.press('F2');await page.waitForFunction(()=>document.querySelector('#pointer-reorder li')?.getAttribute('data-reorder-id')==='a');}await page.mouse.up();}
  };
  await drag('Alpha','c');await state('b,c,a,locked,tail|a:0:2|1');
  await drag('Beta','tail');await state('c,a,b,locked,tail|b:0:2|2');
  await drag('Charlie','b',true);await state('c,a,b,locked,tail|b:0:2|2');
  await drag('Charlie','b',false,true);await state('a,c,b,locked,tail|b:0:2|2');
  assert.equal(await list.getByRole('button',{name:'Drag Locked to reorder'}).isDisabled(),true);assert.equal(await list.getByRole('button',{name:'Move Beta down'}).isDisabled(),true);
  assert.deepEqual(errors,[]);await page.close();console.log('PASS pointer reorder',width,dir);
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
