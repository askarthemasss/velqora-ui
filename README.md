# Velqora UI 0.1.0

Standalone Angular 22.3 controls. Requires matching Angular core, common, forms and RxJS 7.8. Install the release with `npm i ./velqora-ui-0.1.0.tgz`. Use one binding style per control.

```ts
import {Component, signal} from '@angular/core';
import {VqInput, VqSwitch} from 'velqora-ui';

@Component({
  selector: 'app-settings',
  imports: [VqInput, VqSwitch],
  template: `
    <vq-input label="Name" [(value)]="name" />
    <vq-switch label="Updates" [(checked)]="enabled" />
  `
})
export class Settings {
  name = signal('');
  enabled = signal(false);
}
```

## Source workspace

Use Node 24. Run npm ci, npm run build and npm start. To test the production output, serve dist/docs/browser on port 4173 and run CHROME=/path/to/chromium npm test in another terminal. BASE may override the test URL. The docs include complete imports for every example. Angular handles deferred imports in the consuming template. Use immutable data and unique string IDs for selections. Manual themes use --vq-accent, --vq-on-accent, --vq-radius, --vq-border and --vq-surface.

## Release

The build creates dist/ui and copies its tarball into dist/docs/browser. Publish the browser folder as static files. Review the tarball with npm pack --dry-run ./dist/ui. From an authenticated npm session run npm publish ./dist/docs/browser/velqora-ui-0.1.0.tgz --access public after confirming ownership and license terms. Update the release version and docs URL together.

## Scope

Early release. Select and MultiSelect are native controls. Table sorts local records. No virtual scrolling, custom option templates, enterprise grid, or full component suite parity. Validate inputs on the server. Never render untrusted HTML. Check color contrast and test assistive technologies, SSR and target browsers in your own app before rollout.
