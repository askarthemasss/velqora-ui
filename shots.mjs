import {chromium} from 'playwright-core'
const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox']})
const p=await b.newPage({viewport:{width:1280,height:850}})
for(const name of ['Select','Table','Input']){
 await p.goto('http://127.0.0.1:4174/#'+name)
 await p.waitForFunction(n=>document.querySelector('h1')?.textContent===n,name)
 if(name==='Select'){await p.locator('.install').evaluate(e=>e.style.visibility='hidden');await p.locator('.sample .vq-trigger').click();await p.screenshot({path:'media/studio.png'});await p.keyboard.press('Escape')}
 if(name==='Table')await p.locator('.shell > header button').last().click()
 await p.waitForTimeout(150)
 await p.locator('.recipes').screenshot({path:'media/'+name+'.png'})
}
await b.close()
