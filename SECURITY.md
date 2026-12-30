# Security and supply-chain policy

## Supported releases and reporting

The latest stable release is the security-maintained version. Earlier archives
remain available for reproducible builds; availability is not a promise of
backported fixes. A candidate archive is not a stable registry release.

Report suspected vulnerabilities privately through the repository's GitHub
[Security page](https://github.com/askarthemasss/velqora-ui/security) if private
vulnerability reporting is available. If it is not enabled, arrange a private
channel with the maintainer before sharing sensitive details. Do not post secrets,
customer data, or working exploit details in a public issue.

## Why Angular appears as a peer dependency

Velqora runs inside an Angular application, not as a standalone application. The
consumer must supply compatible `@angular/core`, `@angular/common`,
`@angular/forms` and `rxjs` packages. The current release line requires Angular
22.3+ within major 22 and RxJS 7.8+ within major 7. Align all Angular framework
packages to the same version. The library has one direct runtime dependency,
`tslib`; it does **not** ship another copy of Angular.

A registry visualization of the library alone may report these uninstalled peers
as "missing." That is expected for an isolated package graph, not proof of an
invalid Angular application installation. npm 7+ normally resolves required
peers. Install into an existing compatible Angular project and check the actual
tree:

```sh
npm install velqora-ui --strict-peer-deps
npm ls velqora-ui @angular/core @angular/common @angular/forms @angular/platform-browser rxjs tslib
npm audit --audit-level=low
```

Resolve genuine version conflicts by updating the Angular application and
choosing a compatible Velqora release; do not suppress incompatible peers with
`--legacy-peer-deps` or `--force`. Required host packages are not made optional
merely to silence a package scanner.

See the official [Angular library packaging guidance](https://angular.dev/tools/libraries/creating-libraries)
and [npm package peer dependency contract](https://docs.npmjs.com/cli/v9/configuring-npm/package-json/#peerdependencies).

## Release evidence and safeguards

- The complete development/build lockfile is checked for npm registry tarball
  sources and SHA-512 integrity, along with the declared host version contract.
  CI audits all locked dependencies, including development and optional packages,
  before a build. Dependency lifecycle scripts are disabled during CI installation.
- CI also installs the actual candidate archive in an empty temporary consumer
  using strict peer resolution, verifies the full installed tree with
  `npm ls --all`, checks that the resulting lockfile identifies the exact
  archive bytes and audits its resolved runtime/peer graph. Auditing the
  application graph matters: a scan of only the published library does not
  cover the consumer's dependencies.
- Every known finding, including low severity, blocks CI/staging. A missing,
  malformed, empty, failed or unavailable audit response does not count as a
  clean result. There is no automated `audit fix --force`, advisory
  suppression, or automatic dependency upgrade.
- The archive must match its checked-in SHA-256, strict regular-file allowlist,
  expected module/type exports, license and source package dependency metadata.
  Previously released checksums are immutable.
- Only a successful CI artifact from the exact approved main commit is eligible
  for the manually dispatched staging workflow. It verifies both lockfiles and
  rechecks the current npm advisories before and after the GitHub reviewer gate,
  without installing packages in the staging job.
- OIDC stages the reviewed archive. The owner separately approves publication
  using npm 2FA. Confirm npm provenance and registry integrity against the
  reviewed artifact after publication.
- Weekly CI advisory checks re-evaluate the committed workspace and a current
  strict consumer resolution; the GitHub artifacts expose advisory/tree reports
  for the exact tested commit while retained. Review any new advisories promptly.

A zero-advisory result means **no known vulnerabilities reported in those
resolved versions at that time**. It is not a guarantee that a package is
malware-free, globally compatible, or immune to future vulnerabilities. A
direct-only result on Snyk is not a substitute for checking transitive,
development and actual consumer dependencies. Socket's single-maintainer
warning is a real ownership/continuity risk, not a code vulnerability: maintain
documented reproducible releases, protect owner access with 2FA, and grant
additional maintainer access only to a trusted consenting person through the
owner's approval. Never add accounts just to improve a score.

Reference: [npm security audit documentation](https://docs.npmjs.com/cli/v11/commands/npm-audit/)
and [npm provenance verification](https://docs.npmjs.com/viewing-package-provenance/).
