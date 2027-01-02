import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const script=fileURLToPath(new URL('./copy-archives.mjs',import.meta.url));
function fixture(callback){const root=mkdtempSync(join(tmpdir(),'vq-archives-'));try{
 for(const path of ['lib','releases','dist/docs/browser'])mkdirSync(join(root,path),{recursive:true});
 const write=(path,data)=>writeFileSync(join(root,path),data);
 const run=()=>spawnSync(process.execPath,[script],{cwd:root,encoding:'utf8'});
 write('lib/package.json','{"version":"0.3.9"}');write('_headers','headers');write('vercel.json','{}');
 write('releases/velqora-ui-0.3.8.tgz','old');
 callback({root,write,run,read:path=>readFileSync(join(root,path),'utf8')});
}finally{rmSync(root,{recursive:true,force:true});}}
test('copies historical archives and leaves new or matching fresh candidate intact',()=>fixture(({write,run,read})=>{
 const path='dist/docs/browser/velqora-ui-0.3.9.tgz';write(path,'new');assert.equal(run().status,0);assert.equal(read(path),'new');assert.equal(read('dist/docs/browser/velqora-ui-0.3.8.tgz'),'old');
 write('releases/velqora-ui-0.3.9.tgz','new');assert.equal(run().status,0);assert.equal(read(path),'new');
}));
test('rejects stale or missing freshly built candidate; never overwrites it',()=>fixture(({write,run,read})=>{
 write('releases/velqora-ui-0.3.9.tgz','stale');assert.notEqual(run().status,0);
 const path='dist/docs/browser/velqora-ui-0.3.9.tgz';write(path,'fresh');const result=run();assert.notEqual(result.status,0);assert.match(result.stderr,/Freshly compiled candidate differs/);assert.equal(read(path),'fresh');
}));
