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
npm audit
npm pack --dry-run ./dist/ui
```

Inspect the mobile layout and contrast in both themes. Update the expected example count when adding recipes. Review changed screenshots before committing. Tests cover representative behavior and preview rendering. They do not replace screen reader or cross-browser testing.

## Submit a pull request

Stage only the intended changes. Describe the problem, binding modes affected, test results, accessibility impact, screenshots and migration steps. Push your branch and open a pull request against main. Wait for review before merging.

## Maintainer release checklist

- Update the version in lib/package.json and the download links in docs and README together.
- Review the diff and package contents. Verify a clean install in a separate consumer project.
- Merge to main. Each host builds with npm run build and serves dist/docs/browser.
- Confirm both production deployments point at the same commit. Check the homepage, deep links, browser console and tarball URL.
- Publish to npm only from an authorized maintainer account after confirming ownership and license terms. A docs deployment does not publish to the registry.
