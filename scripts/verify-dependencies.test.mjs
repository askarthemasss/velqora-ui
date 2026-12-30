import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { verifyPackageDependencies, verifyLock, verifyAuditReport } from './verify-dependencies.mjs';

const manifest = JSON.parse(readFileSync('lib/package.json','utf8'));
const workspace = JSON.parse(readFileSync('package-lock.json','utf8'));

test('real workspace lock pins all registry sources and aligned compatible peers', () => {
  assert(verifyLock(workspace, manifest) > 1);
  const invalid = structuredClone(workspace);
  delete invalid.packages['node_modules/rxjs'];
  assert.throws(() => verifyLock(invalid,manifest));
  for (const [key, value] of Object.entries({version:'23.0.0', resolved:'https://other.example/forms.tgz', integrity:'sha1-foo'})) {
    const changed = structuredClone(workspace);
    changed.packages['node_modules/@angular/forms'][key] = value;
    assert.throws(() => verifyLock(changed, manifest));
  }
  const split = structuredClone(workspace);
  split.packages['node_modules/@angular/common'].version = '22.3.3';
  assert.throws(() => verifyLock(split,manifest), /Mismatched Angular host/);
});

test('reject removing required peers, accidentally bundling Angular, or unreviewed runtime dependencies', () => {
  verifyPackageDependencies(manifest);
  const invalids = [
    {...manifest, peerDependencies: {'@angular/core':'^22.3.0'}},
    {...manifest, peerDependenciesMeta: {rxjs:{optional:true}}},
    {...manifest, bundledDependencies: ['@angular/core']},
    {...manifest, bundleDependencies:true},
    {...manifest, dependencies: {...manifest.dependencies, '@angular/core':'^22.3.0'}},
    {...manifest, optionalDependencies: {extra:'^1.0.0'}},
    {...manifest, peerDependencies: {...manifest.peerDependencies,rxjs:'*'}},
  ];
  for (const invalid of invalids) assert.throws(() => verifyPackageDependencies(invalid));
});

test('consumer gate verifies exact candidate integrity, path and resolved peers', () => {
  const filename = 'velqora-ui-'+manifest.version+'.tgz';
  const archive = {path:'/test/archive/'+filename,bytes:Buffer.from('fixture identity only')};
  const depNames = ['@angular/common','@angular/core','@angular/forms','@angular/platform-browser','rxjs','tslib'];
  const lock = {lockfileVersion:3,packages:{
    '':{dependencies:{'velqora-ui':'file:'+filename}},
    ...Object.fromEntries(depNames.map(n => ['node_modules/'+n,workspace.packages['node_modules/'+n]])),
    'node_modules/velqora-ui':{version:manifest.version,resolved:'file:'+filename,integrity:'sha512-'+createHash('sha512').update(archive.bytes).digest('base64'),
      dependencies:manifest.dependencies,peerDependencies:manifest.peerDependencies},
  }};
  assert.equal(verifyLock(lock,manifest,archive),depNames.length+1);
  assert.throws(() => verifyLock(lock,manifest,{...archive,bytes:Buffer.from('tampered')}),/different archive bytes/);
  const wrongPath = structuredClone(lock);
  wrongPath.packages['node_modules/velqora-ui'].resolved = 'file:other.tgz';
  assert.throws(() => verifyLock(wrongPath,manifest,archive), /local tested archive/);
  const missing = structuredClone(lock);
  delete missing.packages['node_modules/@angular/forms'];
  assert.throws(() => verifyLock(missing,manifest,archive));
  const wrongPeer = structuredClone(lock);
  wrongPeer.packages['node_modules/rxjs'].version='7.7.0';
  assert.throws(() => verifyLock(wrongPeer,manifest,archive),/outside/);
});

test('allow only a complete nonempty zero-finding advisory report; fail closed on all severities', () => {
  const report = {auditReportVersion:2,vulnerabilities:{},metadata:{dependencies:{total:42},vulnerabilities:{info:0,low:0,moderate:0,high:0,critical:0,total:0}}};
  assert.equal(verifyAuditReport(report,42),42);
  assert.throws(() => verifyAuditReport(report,43), /complete locked graph/);
  for (const severity of ['info','low','moderate','high','critical','total']) {
    const bad=structuredClone(report); bad.metadata.vulnerabilities[severity]=1;
    assert.throws(() => verifyAuditReport(bad),/blocks release/);
  }
  assert.throws(() => verifyAuditReport({...report,error:{code:'E503'}}));
  assert.throws(() => verifyAuditReport({auditReportVersion:2}));
  assert.throws(() => verifyAuditReport({...report,vulnerabilities:{foo:{severity:'low'}}}));
  assert.throws(() => verifyAuditReport({...report,metadata:{...report.metadata,dependencies:{total:0}}}));
});
