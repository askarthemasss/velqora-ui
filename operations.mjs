import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { execFileSync } from "node:child_process";

execFileSync('node_modules/.bin/ng',['build','operations-tests'],{stdio:'inherit'});
const root=resolve("dist/operations-tests/browser");
const server=createServer(async(req,res)=>{
  const url=new URL(req.url,"http://localhost");
  const path=resolve(root,"."+(url.pathname==="/"?"/index.html":url.pathname));
  if(!path.startsWith(root+sep)){res.writeHead(404).end();return;}
  try{const data=await readFile(path);res.writeHead(200,{"Content-Type":({".html":"text/html",".js":"text/javascript",".css":"text/css"})[extname(path)]??"application/octet-stream"}).end(data);}
  catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/chromium",args:["--no-sandbox"]});
  for(const width of [320,390,768,1280]){
    const page=await browser.newPage({viewport:{width,height:844},hasTouch:width<500});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(8000);
    await page.goto('http://127.0.0.1:'+server.address().port);
    const l=s=>page.locator(s),click=s=>l(s).click(),out=async(id,text)=>page.waitForFunction(([id,text])=>document.querySelector(id)?.textContent.trim()===text,[id,text]);
    const upload=l('#upload'),file=upload.locator('input[type=file]');
    const payload=(name,mimeType,content)=>({name,mimeType,buffer:Buffer.from(content)});
    await file.setInputFiles([payload('a.txt','text/plain','abc'),payload('wrong.pdf','application/pdf','hi'),payload('large.txt','text/plain','123456789')]);
    await out('#files','a.txt:true');await out('#accepted','1');await out('#rejected','accept,size');
    assert.equal(await upload.getByRole('alert').locator('li').count(),2);
    await file.setInputFiles(payload('b.png','image/png','xx'));await out('#files','a.txt:true,b.png:true');
    await file.setInputFiles(payload('c.txt','text/plain','1'));await out('#rejected','count');await out('#files','a.txt:true,b.png:true');
    await click('#progress');await page.waitForFunction(()=>document.querySelectorAll('#upload progress[value="45"]').length===2);
    await upload.getByRole('button',{name:'Remove a.txt'}).click();await out('#removed','a.txt');await out('#files','b.png:true');
    await page.waitForFunction(e=>e===document.activeElement,await upload.getByRole('button',{name:'Choose files'}).elementHandle());
    assert.equal(await upload.getByRole('button',{name:'Choose files'}).evaluate(e=>e===document.activeElement),true);
    // Actual drag/drop File payload; no navigation and disabled or opt-out stays inert.
    const drop=async(selector,name)=>{
      const dt=await page.evaluateHandle(name=>{const d=new DataTransfer();d.items.add(new File(['hi'],name,{type:'text/plain',lastModified:42}));return d;},name);
      const prevented=await page.locator(selector).evaluate((e,dt)=>!e.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dt})),dt);
      await dt.dispose();assert.equal(prevented,true);
    };
    await drop('#upload .vq-upload-drop','drop.txt');await out('#files','b.png:true,drop.txt:true');
    await upload.getByRole('button',{name:'Remove b.png'}).click();await out('#files','drop.txt:true');
    await drop('#upload .vq-upload-drop','drop.txt');await out('#rejected','duplicate');await out('#files','drop.txt:true');
    await file.setInputFiles(payload('b.png','image/png','xx'));await out('#files','drop.txt:true,b.png:true');
    await click('#locked');await page.waitForFunction(()=>document.querySelector('#upload .vq-upload-choose').disabled);
    await drop('#upload .vq-upload-drop','disabled.txt');await out('#files','drop.txt:true,b.png:true');
    await drop('#no-drop .vq-upload-drop','ignored.txt');assert.equal(await l('#no-drop .vq-upload-row').count(),0);
    await click('#locked');await click('#single');await page.waitForFunction(()=>!document.querySelector('#upload input').disabled&&!document.querySelector('#upload input').multiple);await file.setInputFiles(payload('invalid.pdf','application/pdf','x'));await out('#files','drop.txt:true,b.png:true');
    await file.setInputFiles(payload('replacement.txt','text/plain','yes'));await out('#files','replacement.txt:true');
    await click('#protect');await upload.getByRole('button',{name:'Remove replacement.txt'}).waitFor({state:'detached'});
    assert.equal(await upload.getByRole('button',{name:'Choose files'}).isDisabled(),true);
    await drop('#upload .vq-upload-drop','protected.txt');await out('#files','replacement.txt:true');
    const tr=l('#transfer'),source=tr.locator('fieldset').first(),target=tr.locator('fieldset').last();
    assert.equal(await source.getByRole('checkbox',{name:'Blocked'}).isDisabled(),true);
    await source.getByRole('checkbox',{name:'Alpha First project'}).focus();await page.keyboard.press('Space');await out('#selected','a');
    assert.equal(await source.getByRole('checkbox',{name:'Select all visible'}).evaluate(e=>e.indeterminate),true);
    await source.getByRole('searchbox').fill('Beta');await source.getByRole('checkbox',{name:'Select all visible'}).check();await out('#selected','a,b');
    const toTarget=tr.getByRole('button',{name:'Move selected to target'});
    await toTarget.focus();await page.keyboard.press('Enter');await out('#target','d,a,b');await out('#moved','toTarget:a,b');await out('#selected','');
    await page.waitForFunction(e=>e===document.activeElement,await target.elementHandle());
    assert.equal(await target.evaluate(e=>e===document.activeElement),true);
    assert.equal(await source.getByText('No matching items').isVisible(),true);
    await target.getByRole('checkbox',{name:'Delta'}).check();await click('#targetlock');await page.waitForFunction(()=>document.querySelector('#transfer .vq-transfer-actions button:last-child').disabled);
    await click('#targetlock');await tr.getByRole('button',{name:'Move selected to source'}).click();await out('#target','a,b');await out('#moved','toSource:d');
    await source.getByRole('searchbox').fill('');await source.getByRole('checkbox',{name:'Select all visible'}).check();await out('#selected','d,e');
    await source.getByRole('checkbox',{name:'Select all visible'}).uncheck();await out('#selected','');
    if(width<500)assert.ok((await toTarget.boundingBox()).height>=44);
    const overflow=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
    assert.equal(await overflow(),true);
    await click('#theme');await click('#rtl');await page.waitForFunction(()=>document.querySelector('main').dir==='rtl');
    assert.equal(await overflow(),true);assert.deepEqual(errors,[]);
    if(process.env.VQ_EVIDENCE)await page.screenshot({path:process.env.VQ_EVIDENCE+'/operations-'+width+'.png',fullPage:true});
    console.log('PASS '+width+'px Upload and Transfer, LTR/RTL and light/dark');
    await page.close();
  }
}finally{await browser?.close();server.close();}
