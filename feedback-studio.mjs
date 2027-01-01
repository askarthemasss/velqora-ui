import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {execFileSync} from 'node:child_process';
function serve(directory){const root=resolve(directory);return createServer((req,res)=>{const url=new URL(req.url,'http://localhost');const path=resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));if(!path.startsWith(root+sep)){res.writeHead(404).end();return}try{res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[extname(path)]||'application/octet-stream'}).end(readFileSync(path))}catch{res.writeHead(404).end()}})}
const docs=serve('dist/docs/browser');await new Promise(r=>docs.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+docs.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME||'/workspace/scratch/ac84c29087e1/velqora-overlay-review/velqora-surface-work/.surface-browser/chromium',args:['--no-sandbox']});
const dir=mkdtempSync('.feedback-copy-');let consumer;
const comps=['Rate','Statistic','Tag','Timeline','Result'];
try{
 const page=await browser.newPage({viewport:{width:1280,height:900}});
 await page.context().grantPermissions(['clipboard-read','clipboard-write'],{origin:base});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const builder=page.locator('studio-customizer'),stage=builder.locator('.builder-stage');
 for(const [i,name] of comps.entries()){
  await page.goto(base+'/#'+name);await page.waitForFunction(n=>document.querySelector('h1')?.textContent===n,name);await stage.locator('vq-'+name.toLowerCase()).waitFor({state:'attached'});
  if(name==='Rate'){
   const rate=stage.getByRole('slider',{name:'Service rating'});await rate.focus();await rate.press('ArrowUp');await page.waitForFunction(()=>document.querySelector('studio-customizer [role=slider]')?.getAttribute('aria-valuenow')==='3');assert.equal(await page.locator('.tabs button').count(),5);
  }else if(name==='Statistic'){await builder.getByLabel('Find an input').fill('precision');const precision=builder.locator('#custom-precision');await precision.fill('1');await page.waitForFunction(()=>document.querySelector('studio-customizer vq-statistic .value')?.textContent==='12.345,7');}
  else if(name==='Tag'){await stage.getByRole('button',{name:'Review',exact:true}).click();await page.waitForFunction(()=>document.querySelector('studio-customizer vq-tag [aria-pressed]')?.getAttribute('aria-pressed')==='true');}
  else if(name==='Timeline'){await builder.getByLabel('Find an input').fill('alignment');await builder.locator('#custom-alignment').selectOption('end');await page.waitForFunction(()=>document.querySelector('studio-customizer vq-timeline ol')?.getAttribute('data-align')==='end');}
  else if(name==='Result'){await builder.getByLabel('Find an input').fill('title');await builder.locator('#custom-title').fill('Updated result');await stage.getByRole('heading',{name:'Updated result'}).waitFor();}
  const code=builder.getByLabel('Customized Angular markup');
  const markup=(await code.innerText()).trim();
  await builder.getByRole('button',{name:'Copy HTML',exact:true}).click();
  await page.waitForFunction(expected=>navigator.clipboard.readText().then(v=>v===expected),markup);
  await builder.getByRole('button',{name:'Copy standalone TS',exact:true}).click();
  await page.waitForFunction(n=>navigator.clipboard.readText().then(v=>v.includes('Vq'+n)&&v.includes('export class Example')),name);
  const ts=await page.evaluate(()=>navigator.clipboard.readText());writeFileSync(dir+'/example-'+i+'.ts',ts);
  console.log('Actual Studio and clipboard:',name,markup);
 }
 assert.deepEqual(errors,[]);
 const files=comps.map((_,i)=>'example-'+i+'.ts');
 writeFileSync(dir+'/tsconfig.json',JSON.stringify({extends:'../tsconfig.json',compilerOptions:{noEmit:true},files}));
 execFileSync('node_modules/.bin/ngc',['-p',dir+'/tsconfig.json'],{stdio:'inherit'});
 writeFileSync(dir+'/main.ts',`import {Component} from '@angular/core';import {NgComponentOutlet} from '@angular/common';import {bootstrapApplication} from '@angular/platform-browser';`+files.map((f,i)=>`import { Example as E${i} } from './${f.replace('.ts','')}';`).join('\n')+`@Component({selector:'app-root',imports:[NgComponentOutlet],template:'<ng-container *ngComponentOutlet="example" />'}) class App{example=[E0,E1,E2,E3,E4][Number(location.hash.slice(1))]||E0}bootstrapApplication(App).catch(console.error);`);
 writeFileSync(dir+'/index.html','<!doctype html><html><head><base href="/"></head><body><app-root></app-root></body></html>');
 writeFileSync(dir+'/consumer-tsconfig.json',JSON.stringify({extends:'../tsconfig.json',files:['main.ts'],compilerOptions:{noEmit:false}}));
 const build=resolve(dir,'consumer-build');
 execFileSync('node_modules/.bin/ng',['build','docs','--browser='+dir+'/main.ts','--ts-config='+dir+'/consumer-tsconfig.json','--index='+dir+'/index.html','--output-path='+build],{stdio:'inherit'});
 consumer=serve(build+'/browser');await new Promise(r=>consumer.listen(0,'127.0.0.1',r));
 for(const [i,name] of comps.entries()){
  await page.goto('http://127.0.0.1:'+consumer.address().port+'/?i='+i+'#'+i);
  await page.locator('vq-'+name.toLowerCase()).waitFor({state:'attached'});
  if(name==='Rate')assert.equal(await page.locator('[role=slider]').getAttribute('aria-valuenow'),'3');
  if(name==='Statistic')assert.equal(await page.locator('.value').textContent(),'12.345,7');
  if(name==='Tag')assert.equal(await page.getByRole('button',{name:'Review',exact:true}).getAttribute('aria-pressed'),'true');
  if(name==='Timeline')assert.equal(await page.locator('ol').getAttribute('data-align'),'end');
  if(name==='Result')await page.getByRole('heading',{name:'Updated result'}).waitFor();
 }
 assert.deepEqual(errors,[]);console.log('5 exact user-copy TS samples compiled and mounted independently.');
}finally{await browser.close();docs.close();consumer?.close();rmSync(dir,{recursive:true,force:true})}
