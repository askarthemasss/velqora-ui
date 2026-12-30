import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { validateInputs, validateRun, validateEnvironment, verifyArchive, verifyUnpublished } from './verify-release.mjs';

const sha='1'.repeat(40), env={GITHUB_REPOSITORY:'askarthemasss/velqora-ui',GITHUB_REF:'refs/heads/main',GITHUB_EVENT_NAME:'workflow_dispatch',CONFIRM_STAGE:'true',GITHUB_SHA:sha,CI_RUN_ID:'123',RELEASE_VERSION:'0.3.1'};
const inputs=validateInputs(env);
test('require confirmed exact repository, main ref, dispatch, stable version and run ID',()=>{
  for(const [key,value] of Object.entries({GITHUB_REPOSITORY:'fork/velqora-ui',GITHUB_REF:'refs/heads/feature',GITHUB_EVENT_NAME:'push',CONFIRM_STAGE:'false',GITHUB_SHA:'abc',CI_RUN_ID:'123; echo unsafe',RELEASE_VERSION:'0.3.1-beta'})) assert.throws(()=>validateInputs({...env,[key]:value}));
});
const run={id:123,repository:{full_name:env.GITHUB_REPOSITORY},head_repository:{full_name:env.GITHUB_REPOSITORY},head_branch:'main',head_sha:sha,path:'.github/workflows/ci.yml',event:'push',status:'completed',conclusion:'success'};
test('reject PR, fork, wrong commit/workflow or failed/unfinished CI',()=>{
  validateRun(run,inputs);
  for(const [key,value] of Object.entries({id:124,head_repository:{full_name:'fork/velqora-ui'},head_branch:'feature',head_sha:'2'.repeat(40),path:'.github/workflows/other.yml',event:'pull_request',status:'in_progress',conclusion:'failure'})) assert.throws(()=>validateRun({...run,[key]:value},inputs));
});
const environment={name:'npm-staging',protection_rules:[{type:'required_reviewers',reviewers:[{type:'User',reviewer:{login:'askarthemasss'}}]}],deployment_branch_policy:{custom_branch_policies:true,protected_branches:false}};
const policy={total_count:1,branch_policies:[{type:'branch',name:'main'}]};
test('require actual owner reviewer and only main branch policy; no unprotected implicit env',()=>{
  validateEnvironment(environment,policy);
  assert.throws(()=>validateEnvironment({...environment,protection_rules:[]},policy));
  for (const other of [{type:'User',reviewer:{login:'another-user'}},{type:'Team',reviewer:{slug:'another-team'}}]) {
    const extra={...environment,protection_rules:[{...environment.protection_rules[0],reviewers:[...environment.protection_rules[0].reviewers,other]}]};
    assert.throws(()=>validateEnvironment(extra,policy),/Only the owner/);
  }
  assert.throws(()=>validateEnvironment({...environment,deployment_branch_policy:null},policy));
  assert.throws(()=>validateEnvironment(environment,{...policy,branch_policies:[{type:'branch',name:'*'}]}));
});
test('archive gate rejects wrong version, checksum, identity and scripts',()=>{
  const dir=mkdtempSync(join(tmpdir(),'velqora-stage-')),version='0.3.1',archive=join(dir,'velqora-ui-'+version+'.tgz');
  const files=['LICENSE','README.md','package.json','fesm2022/velqora-ui.mjs','fesm2022/velqora-ui.mjs.map','types/velqora-ui.d.ts'];
  const metadata={name:'velqora-ui',version,license:'MIT',type:'module',main:'./fesm2022/velqora-ui.mjs',module:'./fesm2022/velqora-ui.mjs',types:'./types/velqora-ui.d.ts',typings:'./types/velqora-ui.d.ts',exports:{'.':{types:'./types/velqora-ui.d.ts',default:'./fesm2022/velqora-ui.mjs'},'./package.json':{default:'./package.json'}},repository:{url:'git+https://github.com/askarthemasss/velqora-ui.git'},peerDependencies:{'@angular/common':'^22.3.0','@angular/core':'^22.3.0','@angular/forms':'^22.3.0',rxjs:'^7.8.0'},dependencies:{tslib:'^2.8.0'}};
  const pack=(meta)=>{
    for(const name of files) {
      const path=join(dir,'package',name);
      mkdirSync(path.slice(0,path.lastIndexOf('/')),{recursive:true});
      writeFileSync(path,name==='package.json'?JSON.stringify(meta):'test only');
    }
    execFileSync('tar',['-czf',archive,'-C',dir,...files.map(x=>'package/'+x)]);
    return createHash('sha256').update(readFileSync(archive)).digest('hex')+'  velqora-ui-'+version+'.tgz\n';
  };
  try {
    const sums=pack(metadata);
    assert.match(verifyArchive(archive,metadata,sums,version),/^[a-f0-9]{64}$/);
    assert.throws(()=>verifyArchive(archive,{...metadata,version:'0.3.2'},sums,version));
    assert.throws(()=>verifyArchive(archive,metadata,'0'.repeat(64)+'  velqora-ui-'+version+'.tgz\n',version));
    assert.throws(()=>verifyArchive(archive,metadata,sums+sums,version));
    assert.throws(()=>verifyArchive(archive,metadata,pack({...metadata,name:'other'}),version));
    assert.throws(()=>verifyArchive(archive,metadata,pack({...metadata,scripts:{prepublish:'bad'}}),version));
    assert.throws(()=>verifyArchive(archive,metadata,pack({...metadata,peerDependencies:{...metadata.peerDependencies,rxjs:'^8.0.0'}}),version),/peer requirements differ/);
    assert.throws(()=>verifyArchive(archive,metadata,pack({...metadata,dependencies:{tslib:'^2.8.0',extra:'^1.0.0'}}),version),/runtime dependency/);
    assert.throws(()=>verifyArchive(archive,metadata,pack({...metadata,bundleDependencies:['@angular/core']}),version),/Do not bundle/);
    assert.throws(()=>verifyArchive(archive,metadata,pack({...metadata,exports:{'.':'./other.js'}}),version),/export target/);
  } finally {rmSync(dir,{recursive:true,force:true});}
});
test('only accept existing package and confirmed absent version; registry failures deny',async()=>{
  const response=(status,data)=>({status,json:async()=>data});
  const pkg={name:'velqora-ui',versions:{'0.3.0':{}}};
  await verifyUnpublished('0.3.1',async url=>url.endsWith('/0.3.1')?response(404):response(200,pkg));
  await assert.rejects(()=>verifyUnpublished('0.3.0',async()=>response(200,pkg)));
  await assert.rejects(()=>verifyUnpublished('0.3.1',async url=>url.endsWith('/0.3.1')?response(503):response(200,pkg)));
  await assert.rejects(()=>verifyUnpublished('0.3.1',async()=>response(404)));
});
