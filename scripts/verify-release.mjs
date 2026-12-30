import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { verifyPackageDependencies } from './verify-dependencies.mjs';

export const repository = 'askarthemasss/velqora-ui';
export const packageName = 'velqora-ui';
const repositoryUrl = 'git+https://github.com/askarthemasss/velqora-ui.git';
const entries = [
  'package/LICENSE', 'package/README.md', 'package/package.json',
  'package/fesm2022/velqora-ui.mjs', 'package/fesm2022/velqora-ui.mjs.map',
  'package/types/velqora-ui.d.ts',
].sort();

export function validateInputs(env) {
  assert.equal(env.GITHUB_REPOSITORY, repository);
  assert.equal(env.GITHUB_REF, 'refs/heads/main');
  assert.equal(env.GITHUB_EVENT_NAME, 'workflow_dispatch');
  assert.equal(env.CONFIRM_STAGE, 'true', 'Explicit staging confirmation required');
  assert.match(env.GITHUB_SHA ?? '', /^[0-9a-f]{40}$/);
  assert.match(env.CI_RUN_ID ?? '', /^[1-9][0-9]{0,19}$/);
  assert.match(env.RELEASE_VERSION ?? '', /^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$/,
    'Supply an exact stable semver; prereleases require a separate reviewed policy');
  return {version:env.RELEASE_VERSION,sha:env.GITHUB_SHA,runId:env.CI_RUN_ID};
}

export function validateRun(run, {sha,runId}) {
  assert.equal(String(run.id), runId);
  assert.equal(run.repository?.full_name, repository);
  assert.equal(run.head_repository?.full_name, repository);
  assert.equal(run.head_branch, 'main');
  assert.equal(run.head_sha, sha);
  assert.equal(run.path, '.github/workflows/ci.yml');
  assert(['push','workflow_dispatch'].includes(run.event), 'Only main push/manual CI artifacts');
  assert.equal(run.status, 'completed');
  assert.equal(run.conclusion, 'success');
}

export function validateEnvironment(environment, policies) {
  assert.equal(environment.name, 'npm-staging');
  const reviewerRules = environment.protection_rules?.filter(rule => rule.type === 'required_reviewers');
  assert.equal(reviewerRules?.length, 1, 'Exactly one npm-staging reviewer rule required');
  const reviewers = reviewerRules[0].reviewers;
  assert.equal(reviewers?.length, 1, 'Only the owner may approve npm-staging');
  assert.equal(reviewers[0].type, 'User');
  assert.equal(reviewers[0].reviewer?.login, 'askarthemasss',
    'Configure the owner as the sole required reviewer on npm-staging');
  assert.equal(environment.deployment_branch_policy?.custom_branch_policies, true);
  assert.equal(environment.deployment_branch_policy?.protected_branches, false);
  assert.equal(policies.total_count, 1, 'Exactly one permitted deployment branch required');
  assert.deepEqual(policies.branch_policies?.map(({name,type})=>({name,type})), [{name:'main',type:'branch'}]);
}

export function verifyArchive(archive, manifest, sums, version) {
  const filename = `${packageName}-${version}.tgz`;
  assert.equal(basename(archive), filename);
  assert.equal(manifest.name, packageName);
  assert.equal(manifest.version, version);
  const hashes = sums.split(/\r?\n/).map(line => line.match(/^([0-9a-f]{64})  (.+)$/))
    .filter(match => match?.[2] === filename);
  assert.equal(hashes.length, 1, 'Exactly one committed archive checksum required');
  const digest = createHash('sha256').update(readFileSync(archive)).digest('hex');
  assert.equal(digest, hashes[0][1], 'Archive differs from committed checksum');
  // No extraction or package lifecycle scripts. Inspect exactly the reviewed package layout.
  const listing = execFileSync('tar', ['-tzf', archive], {encoding:'utf8'}).trim().split('\n').sort();
  assert.deepEqual(listing, entries);
  const detailedListing = execFileSync('tar', ['-tvzf', archive], {encoding:'utf8'}).trim().split('\n');
  assert.equal(detailedListing.length, entries.length);
  assert(detailedListing.every(line=>line.startsWith('-')), 'Only regular files may be packaged (no symlinks or hard links)');
  const metadata = JSON.parse(execFileSync('tar', ['-xOzf', archive, 'package/package.json'], {encoding:'utf8'}));
  assert.equal(metadata.name, packageName);
  assert.equal(metadata.version, version);
  assert.equal(metadata.license, 'MIT');
  assert.equal(metadata.type, 'module');
  for (const key of ['main','module']) assert.equal(metadata[key], './fesm2022/velqora-ui.mjs');
  for (const key of ['typings','types']) assert.equal(metadata[key], './types/velqora-ui.d.ts');
  assert.deepEqual(metadata.exports, {
    '.': {types:'./types/velqora-ui.d.ts',default:'./fesm2022/velqora-ui.mjs'},
    './package.json': {default:'./package.json'},
  }, 'Unexpected public package export target');
  assert.equal(metadata.repository?.url, repositoryUrl);
  assert.notEqual(metadata.private, true);
  verifyPackageDependencies(manifest);
  verifyPackageDependencies(metadata);
  assert.deepEqual(metadata.peerDependencies, manifest.peerDependencies, 'Archived host peer requirements differ from source');
  assert.deepEqual(metadata.dependencies, manifest.dependencies, 'Archived runtime dependencies differ from source');
  assert.equal(Object.keys(metadata.scripts ?? {}).length, 0, 'Package lifecycle scripts are forbidden');
  assert.equal(metadata.publishConfig?.registry ?? 'https://registry.npmjs.org', 'https://registry.npmjs.org');
  assert.notEqual(metadata.publishConfig?.provenance, false);
  return digest;
}

export async function verifyUnpublished(version, request=fetch) {
  const options = {redirect:'error',signal:AbortSignal.timeout(15000)};
  const response = await request('https://registry.npmjs.org/' + packageName,options);
  assert.equal(response.status, 200, 'Existing public package could not be verified');
  const data = await response.json();
  assert.equal(data.name, packageName);
  assert(data.versions && typeof data.versions === 'object', 'Registry versions unavailable');
  assert(!Object.hasOwn(data.versions,version), 'Version is already published');
  const exact = await request('https://registry.npmjs.org/' + packageName + '/' + version, options);
  assert.equal(exact.status, 404, 'Expected exact version not-found response');
}

async function main() {
  const inputs = validateInputs(process.env);
  const [command,...args] = process.argv.slice(2);
  if (command === 'inputs') {
    assert.equal(args.length,0);
  } else if(command === 'run') {
    assert.equal(args.length,1);
    validateRun(JSON.parse(readFileSync(args[0],'utf8')),inputs);
  } else if(command === 'environment') {
    assert.equal(args.length,2);
    validateEnvironment(...args.map(path => JSON.parse(readFileSync(path,'utf8'))));
  } else if(command === 'archive') {
    assert.equal(args.length,1);
    const digest=verifyArchive(args[0],JSON.parse(readFileSync('lib/package.json','utf8')),readFileSync('releases/SHA256SUMS','utf8'),inputs.version);
    console.log(`${packageName}@${inputs.version} archive SHA256: ${digest}`);
  } else if(command === 'registry') {
    assert.equal(args.length,0);
    await verifyUnpublished(inputs.version);
    console.log('Existing public package verified; version is not published.');
  } else {
    throw new Error('Unknown release check');
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error=>{console.error(error.message);process.exitCode=1;});
}
