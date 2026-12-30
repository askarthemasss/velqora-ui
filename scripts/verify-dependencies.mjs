import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const peerNames = ['@angular/common', '@angular/core', '@angular/forms', 'rxjs'];
const sha512 = /^sha512-[A-Za-z0-9+/]{86}==$/;

// Our published contract is deliberately a small, reviewed set of host peers
// and a single direct runtime dependency. Do not hide missing Angular peers.
export function verifyPackageDependencies(manifest) {
  assert.deepEqual(Object.keys(manifest.peerDependencies ?? {}).sort(), peerNames, 'Required host peer set changed');
  assert.deepEqual(Object.keys(manifest.dependencies ?? {}), ['tslib'], 'Only the reviewed tslib runtime dependency is allowed');
  for (const key of ['optionalDependencies', 'devDependencies', 'peerDependenciesMeta']) {
    assert.equal(Object.keys(manifest[key] ?? {}).length, 0, `Unexpected ${key} in distributable package`);
  }
  for (const key of ['bundledDependencies', 'bundleDependencies']) {
    assert(manifest[key] == null || manifest[key] === false || (Array.isArray(manifest[key]) && !manifest[key].length), `Do not bundle host framework dependencies (${key})`);
  }
  for (const range of [...Object.values(manifest.peerDependencies), ...Object.values(manifest.dependencies)]) {
    assert.match(range, /^\^[1-9]\d*\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/, 'Use reviewed stable major-compatible dependency ranges');
  }
}

// This deliberately supports the only range form accepted above (stable
// caret, major >= 1); reject prereleases and unsupported rules, not guess.
function versionTuple(version) {
  assert.match(version ?? '', /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/);
  return version.split('.').map(Number);
}
function satisfies(version, range) {
  const [major, minor, patch] = versionTuple(version);
  const [minMajor, minMinor, minPatch] = versionTuple(range.slice(1));
  return major === minMajor && (minor > minMinor || (minor === minMinor && patch >= minPatch));
}

export function verifyLock(lock, manifest, archive) {
  verifyPackageDependencies(manifest);
  assert.equal(lock.lockfileVersion, 3, 'Expected npm lockfile v3');
  assert(lock.packages?.[''], 'Missing lockfile root');
  const packages = lock.packages;
  if (archive) {
    const pkg = packages['node_modules/velqora-ui'];
    assert(pkg, 'Consumer did not resolve the candidate package');
    assert.equal(pkg.version, manifest.version);
    assert.deepEqual(pkg.peerDependencies, manifest.peerDependencies);
    assert.deepEqual(pkg.dependencies, manifest.dependencies);
    const filename = `velqora-ui-${manifest.version}.tgz`;
    assert.equal(basename(archive.path), filename);
    assert.equal(pkg.resolved, `file:${filename}`, 'Consumer lock must resolve the local tested archive');
    assert.equal(packages[''].dependencies?.['velqora-ui'], `file:${filename}`);
    assert.equal(pkg.integrity, `sha512-${createHash('sha512').update(archive.bytes).digest('base64')}`, 'Consumer lock points to different archive bytes');
  }
  let resolved = 0;
  for (const [name, entry] of Object.entries(packages)) {
    if (!name) continue;
    assert(entry && typeof entry === 'object');
    assert(!entry.link, `Linked packages are not allowed: ${name}`);
    assert.match(entry.integrity ?? '', sha512, `Missing or invalid SHA-512 integrity: ${name}`);
    if (!(archive && name === 'node_modules/velqora-ui')) {
      const url = new URL(entry.resolved ?? '');
      assert(url.protocol === 'https:' && url.hostname === 'registry.npmjs.org' && !url.port && !url.username && !url.password && !url.search && !url.hash,
        `Unexpected dependency source: ${name}`);
      assert(url.pathname.endsWith('.tgz'), `Expected immutable registry tarball: ${name}`);
    }
    resolved++;
  }
  assert(resolved > 0, 'Empty dependency graph');
  for (const [name, range] of Object.entries({...manifest.peerDependencies,...manifest.dependencies})) {
    const version = packages[`node_modules/${name}`]?.version;
    assert(satisfies(version, range), `${name} ${version} is outside ${range}`);
  }
  // Angular host core/common/forms must stay aligned; forms also consumes
  // platform-browser. Reject a split framework instance in the consumer.
  const angularVersion = packages['node_modules/@angular/core'].version;
  for (const pkg of ['@angular/common','@angular/forms','@angular/platform-browser']) {
    assert.equal(packages[`node_modules/${pkg}`]?.version, angularVersion, `Mismatched Angular host: ${pkg}`);
  }
  return resolved;
}

export function verifyAuditReport(report, expectedEntries) {
  assert.equal(report.auditReportVersion, 2, 'Unknown npm audit report format');
  assert(!report.error, 'npm advisory lookup failed');
  assert(report.vulnerabilities && typeof report.vulnerabilities === 'object' && !Array.isArray(report.vulnerabilities), 'Missing audit findings');
  const counts = report.metadata?.vulnerabilities;
  assert(counts && typeof counts === 'object');
  for (const severity of ['info','low','moderate','high','critical','total']) {
    assert.equal(counts[severity], 0, `Known vulnerability (${severity}) blocks release`);
  }
  assert.equal(Object.keys(report.vulnerabilities).length, 0, 'Nonempty known vulnerability findings block release');
  assert(Number.isInteger(report.metadata?.dependencies?.total) && report.metadata.dependencies.total > 0, 'Empty or missing audited graph');
  if (expectedEntries !== undefined) assert.equal(report.metadata.dependencies.total, expectedEntries, "Advisory report does not cover the complete locked graph");
  return report.metadata.dependencies.total;
}

function main() {
  const [command, directory, reportPath, extra] = process.argv.slice(2);
  const target = resolve(directory ?? '.');
  const manifest = JSON.parse(readFileSync('lib/package.json','utf8'));
  const lock = JSON.parse(readFileSync(resolve(target, 'package-lock.json'),'utf8'));
  if (command === 'workspace') {
    assert(!reportPath && !extra);
    console.log(`Verified ${verifyLock(lock, manifest)} locked workspace package entries and aligned host peers.`);
  } else if (command === 'consumer') {
    assert(reportPath && !extra, 'Provide the exact candidate archive path');
    console.log(`Verified ${verifyLock(lock, manifest,{path:reportPath,bytes:readFileSync(reportPath)})} locked consumer package entries and exact candidate archive.`);
  } else if (command === 'audit') {
    assert(reportPath && !extra, 'Provide a path for the JSON audit report');
    const result = spawnSync('npm', ['audit','--package-lock-only','--include=dev','--include=peer','--include=optional','--audit-level=low','--json','--registry=https://registry.npmjs.org'],
      {cwd:target,encoding:'utf8',maxBuffer:16*1024*1024,timeout:120_000});
    // Preserve the actual response even on advisories/failure. No audit-fix,
    // installation, lifecycle scripts, or automatic suppression.
    writeFileSync(resolve(reportPath),result.stdout ?? '');
    if (result.stderr) console.error(result.stderr);
    if (result.error) throw result.error;
    if (result.status !== 0) console.error(result.stdout);
    assert.equal(result.status, 0, 'npm audit returned nonzero; see full report');
    const count = verifyAuditReport(JSON.parse(result.stdout), Object.keys(lock.packages ?? {}).filter(Boolean).length);
    console.log(`npm advisory check: zero reported known vulnerabilities across ${count} entries (point-in-time result).`);
  } else throw Error('Usage: verify-dependencies workspace <dir> | consumer <dir> <archive> | audit <dir> <report>');
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { main(); } catch (error) { console.error(error.message); process.exitCode=1; }
}
