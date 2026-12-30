# Contributing to Velqora

## Start a change

1. Fork and clone this repository. Install Node 24.24.0 and run `npm ci`.
2. Create a topic branch such as `git switch -c fix/select-focus`.
3. Run `npm run build` before starting the studio with `npm start`. Rebuild after library edits because the studio consumes dist/ui.
4. Reproduce the issue with a small example and add a failing assertion before fixing it.

## Where changes belong

| File | Responsibility |
|---|---|
| lib/public-api.ts | Standalone components, typed inputs, outputs and shared CVA |
| lib/package.json | Peer ranges, exports and package version |
| docs/main.ts | Binding examples and studio state |
| docs/app.html | Live, statically compiled previews |
| docs/recipes.ts | Matching template snippets, descriptions and API defaults |
| docs/style.css | Documentation layout, responsive styles and themes |
| examples.mjs | Angular compilation of copyable examples |
| controls.mjs | ControlValueAccessor contract tests |
| test.mjs | Chromium integration tests |
| shots.mjs | README screenshots |

Keep template snippets and live examples synchronized. Add API rows for new inputs. Maintain stable option IDs, keyboard traversal and labels. Avoid duplicate model emissions, HTML injection and eager browser-only side effects. Check empty data, disabled state, form reset, blur, and late option arrival. Add no credentials or generated dist files.

## Test a production build

```sh
npm ci
npm run build
python3 -m http.server 4174 --directory dist/docs/browser
```

In a second terminal set CHROME to your installed Chromium executable.

```sh
export CHROME=/usr/bin/chromium
BASE=http://127.0.0.1:4174 npm test
node shots.mjs
node scripts/verify-dependencies.mjs workspace .
node scripts/verify-dependencies.mjs audit . workspace-audit.json
npm pack --dry-run ./dist/ui
```

Inspect the mobile layout and contrast in both themes. Update the expected example count when adding recipes. Review changed screenshots before committing. Tests cover representative behavior and preview rendering. They do not replace screen reader or cross-browser testing.

## Submit a pull request

The release archives above are the only exception to the generated file exclusion. Stage only the intended changes. Describe the problem, binding modes affected, test results, accessibility impact, screenshots and migration steps. Push your branch and open a pull request against main. Wait for review before merging.

## Maintainer release checklist

- Before changing the version, save the current production tarball under releases/ and verify it against releases/SHA256SUMS. Never replace a published entry. The build copies these older archives so existing npm lockfiles keep working.
- Update lib/package.json and README.md together. The studio reads its version and install archive URL from the library manifest. Build and append the new archive checksum with `(cd dist/docs/browser && sha256sum velqora-ui-NEW_VERSION.tgz) >> releases/SHA256SUMS` using the new version number. Package documentation lives in lib/README.md so studio edits leave package integrity unchanged.
- Review the diff and expected six regular-file package entries. Verify a clean strict-peer install in a separate consumer project, keep the exact lock, and audit both workspace and consumer graphs. Do not stage if either audit fails or is unavailable.
- Merge to main. Each host builds with npm run build and serves dist/docs/browser.
- Confirm both production deployments point at the same commit. Check the homepage, deep links, browser console and tarball URL.
- Use the approval-gated staging workflow described below only for an authorized release. Review the staged archive and personally approve it on npm with 2FA. A docs deployment does not publish to the registry.

## GitHub Actions

[Velqora CI](https://github.com/askarthemasss/velqora-ui/actions/workflows/ci.yml) checks pull requests to main, pushes to main, version tags, manual runs and Monday dependency rechecks at 03:17 UTC. Use Run workflow on main to retest without a new commit.

The job first verifies registry sources, lockfile SHA-512 and host compatibility, audits the complete workspace graph (including build tooling), and installs from the lockfile with lifecycle scripts disabled. Known vulnerabilities of any severity, or an unavailable/malformed advisory report, block the run. It builds the library and studio, runs control and Chrome tests, then installs the exact tarball into a clean temporary project with strict peer resolution, verifies the full consumer tree and audits that lockfile. For version tags, the tag must match the library version. Download the tested archive, strict consumer lock and advisory/tree evidence from Artifacts within 14 days. See [security and supply-chain policy](SECURITY.md).

The workflow has read-only repository permissions and needs no deployment secrets. It does not publish to npm. Vercel and Cloudflare build independently from GitHub. To enforce CI before merging, require the check named “Angular build, browser tests and package” in the main branch ruleset.
After changing inputs, models or outputs, run `node reference.mjs` and commit the updated `docs/api.ts`. Update the component-specific advanced examples in `docs/customization.json`, the live recipes in `docs/recipes.ts` and `docs/app.html`, and valid CSS hooks in `docs/theme.ts`; all standalone copyable examples compile in CI. Update `docs/release.json` only after verifying a new npm publication. The test suite checks API reference drift.


## Owner setup for approval-gated npm staging

The [stage workflow](.github/workflows/npm-stage.yml) never runs on PRs, pushes, merges, tags or schedules. It stages an archive through npm trusted publishing, not direct publication. A human maintainer's npm 2FA approval is required after staging. Version 0.3.3 was published through this approval-gated release path; later versions require their own approvals.

Configure once the owner is ready to stage an approved release:

1. In [GitHub repository environments](https://github.com/askarthemasss/velqora-ui/settings/environments), create the exact environment `npm-staging`. Add `askarthemasss` as the sole required reviewer (no other users or teams; GitHub needs only one listed reviewer to approve). Select deployment branches/tags → selected branches and tags → add only the branch `main` (no tags, patterns or other branches). Disable administrator bypass of environment protection in the GitHub settings (verify via the UI at release time; the REST preflight checks reviewers and branches). GitHub's [environment documentation](https://docs.github.com/en/actions/deployment/targeting-different-environments/managing-environments-for-deployment) describes reviewer rules, which are available for public repositories on GitHub Free. The preflight reads the actual review and branch policies and fails closed if missing. For a sole maintainer, leave prevent-self-review off so the same owner can approve GitHub staging; the separate npm 2FA approval still applies.
2. In [velqora-ui package settings](https://www.npmjs.com/package/velqora-ui/access), choose Trusted Publisher → GitHub Actions. Enter **askarthemasss** (user), **velqora-ui** (repo), **npm-stage.yml** (filename only), **npm-staging** (environment). Allow **stage publish only**; leave direct publish and dist-tag management off. After verifying the trusted publisher works, npm recommends requiring 2FA and disallowing traditional automation publish tokens. Do not paste npm tokens in GitHub secrets. See [official trusted publishing](https://docs.npmjs.com/trusted-publishers/) and [staged publishing](https://docs.npmjs.com/staged-publishing/). A new npm trusted publisher must be validated within two days; create it only when preparing an authorized release.
3. Ensure the npm maintainer account has 2FA. The published package identity and `repository.url` must match this public GitHub repository. Each new candidate must carry the repository metadata, a committed checksum and preserved prior version archives. Never replace the published 0.3.3 archive or prior checksums. The workflow uses Node 24.24.0 with npm >=11.15, no package-manager caching or registry token, and npm's trusted-publishing provenance support for public packages. Verify provenance against the exact published release after owner approval.

For a later authorized release:

- Wait for the existing Velqora CI workflow on the exact current main commit to pass. Copy the successful main push or main manual CI run ID and check its artifact (retained 14 days). If expired, run ordinary CI on the same current main again; do not use a PR or old-commit artifact.
- Open [Stage npm package for maintainer approval](https://github.com/askarthemasss/velqora-ui/actions/workflows/npm-stage.yml), select main, enter the exact version and successful CI run ID, tick `confirm_stage`, and run only when explicitly authorizing staging. Incorrect ref, version, CI identity, package metadata, checksum, missing environment policy, published version, incompatible peer/consumer lock, or missing/failed advisory evidence stops the workflow. The staging job has the only OIDC permission; it redownloads the exact CI archive and consumer lock, rechecks both dependency graphs against current npm advisories (including after the environment approval), and verifies the package immediately before `npm stage publish`. It never directly publishes.
- Review the GitHub environment request and approve staging. Then on npmjs.com open Staged Packages, review/download the actual staged archive; verify name, version and SHA-256 against `releases/SHA256SUMS`. Only after separate owner approval use npm's Approve button or `npm stage approve <stage-id>`, completing personal 2FA. Never approve unknown content. A staged package is not publicly installable until this action.
- After approval, verify published version, registry integrity, provenance and the actual clean consumer install whenever authorized. Review both workspace and consumer audit reports before staging. A clean advisory report is point-in-time evidence, not a security guarantee. If the environment or trusted publisher is not configured, keep automated staging disabled; for an explicitly authorized release, the maintainer may personally stage the reviewed archive with an authenticated npm CLI (and personally approve with 2FA). Do not bypass review or use direct unattended publication.
