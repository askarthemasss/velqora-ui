<p align="center"><img src="https://raw.githubusercontent.com/askarthemasss/velqora-ui/main/media/flow.svg" alt="Velqora UI – Angular application state, bindings and controls" width="100%"></p>

<h1 align="center">Velqora UI</h1>
<p align="center"><a href="https://github.com/askarthemasss/velqora-ui/actions/workflows/ci.yml"><img alt="Velqora CI" src="https://github.com/askarthemasss/velqora-ui/actions/workflows/ci.yml/badge.svg?branch=main"></a></p>
<p align="center">36 standalone components · 153 interactive examples · 5 ways to bind a field</p>
<p align="center">
  <a href="https://velqora-docs.vercel.app"><strong>Component studio</strong></a> ·
  <a href="https://velqora-docs.pages.dev">Cloudflare mirror</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>
<p align="center">
  <img alt="Angular 22.3" src="https://img.shields.io/badge/Angular-22.3-b62262?logo=angular">
  <img alt="TypeScript 6" src="https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&amp;logoColor=white">
  <img alt="RxJS 7.8" src="https://img.shields.io/badge/RxJS-7.8-b7178c?logo=reactivex">
  <img alt="Node.js 24" src="https://img.shields.io/badge/Node.js-24-357a38?logo=nodedotjs&amp;logoColor=white">
  <img alt="Chromium" src="https://img.shields.io/badge/Chromium-browser_tests-3946a2?logo=googlechrome&amp;logoColor=white">
</p>

Choose a component, switch between signals and forms, edit its live value and copy a standalone Angular example. The studio imports the compiled package. It also shows the component inputs, outputs, CSS tokens and alternate states.

![Studio preview showing the binding switcher and live model](https://raw.githubusercontent.com/askarthemasss/velqora-ui/main/media/studio.png)

## Quick start

Use an Angular 22.3 app with matching core, common and forms versions and RxJS 7.8. Version 0.3.0 is distributed as a tarball. The public npm registry release is pending.

```sh
npm install https://velqora-docs.vercel.app/velqora-ui-0.3.0.tgz
```

Create `office-picker.ts` and import OfficePicker in your parent component. Render it with `<office-picker />`.

```ts
import { Component, signal } from '@angular/core';
import { VqSelect, type VqOption } from 'velqora-ui';

@Component({
  selector: 'office-picker',
  imports: [VqSelect],
  template: `
    <vq-select label="Office" placeholder="Choose an office"
      [options]="offices" [searchable]="true" [clearable]="true"
      [(value)]="office" />
    <p>Selected ID: {{ office() || 'None' }}</p>
  `
})
export class OfficePicker {
  office = signal('in');
  offices: VqOption[] = [
    { id: 'in', label: 'Chennai' },
    { id: 'sg', label: 'Singapore' },
    { id: 'ae', label: 'Dubai', disabled: true }
  ];
}
```

![Search, keyboard, empty and validation examples](https://raw.githubusercontent.com/askarthemasss/velqora-ui/main/media/Select.png)

Enter chooses the first enabled match. Escape clears the search query. Tab moves between enabled elements. Selected options remain visible during filtering. Keep option IDs unique and stable across API responses. Clear emits an empty string for Select and an empty array for MultiSelect.

## Choose one binding per field

| Approach | Parent declaration | Template binding | Angular import |
|---|---|---|---|
| Signal | `name = signal('Ada')` | `[(value)]="name"` | signal |
| Variable | `name = 'Ada'` | `[(value)]="name"` | None |
| Reactive | `name = new FormControl('Ada', {nonNullable:true})` | `[formControl]="name"` | ReactiveFormsModule |
| Signal Forms | `fields = form(signal({name:'Ada'}))` | `[formField]="fields.name"` | FormField |
| Template-driven | `name = 'Ada'` | `[(ngModel)]="name"` | FormsModule |

Use `<vq-input label="Name" ... />` with one binding above. Add a unique name for ngModel fields inside a form. For Switch and Checkbox use `[(checked)]` for direct bindings. Disable reactive fields through their FormControl. Use a form validator for business rules and pass a corrective message to errorText.

![Text field recipes](https://raw.githubusercontent.com/askarthemasss/velqora-ui/main/media/Input.png)

## Component directory

| Group | Components |
|---|---|
| Text | Input · Textarea · Search · Email · Password · Tel · Url |
| Selection | Select · MultiSelect · Radio · Switch · Checkbox |
| Values | Number · Slider · Date · Time · Month · Color |
| Actions and navigation | Button · Breadcrumb · Pagination (Paginator) · Dialog · Tabs · Stepper |
| Data and layout | Table · Accordion · Card · Divider |
| Feedback | Badge · Alert · Spinner · Progress · Meter · Kbd · Tooltip · SnackBar |

Open [Table](https://velqora-docs.vercel.app/#Table) to try local filtering, numeric-aware sorting and pagination. Pass stable row IDs and replace immutable arrays after updates.

![Paginated table example in dark mode](https://raw.githubusercontent.com/askarthemasss/velqora-ui/main/media/Table.png)

## Theming and loading

Scope CSS variables to a feature or set them on the root. Check contrast for both themes.

```css
.settings {
  --vq-accent: #5344ce;
  --vq-on-accent: white;
  --vq-surface: Canvas;
  --vq-border: #9498ab;
  --vq-radius: 12px;
}
```

Use `density="compact"` and `appearance="filled"` on form fields. For deferred panels, import the standalone component in the parent and keep it out of eager references in that template file.

```html
@defer (on viewport) {
  <office-picker />
} @placeholder {
  <div>Loading offices…</div>
}
```

## Development and release

```sh
git clone https://github.com/askarthemasss/velqora-ui.git
cd velqora-ui
npm ci
npm run build
npm start
```

See the [contribution guide](CONTRIBUTING.md) for tests, screenshots, package boundaries and the release checklist.

```mermaid
flowchart TD
  A[Pull request] --> B[Review and test]
  B --> C[Merge to main]
  C --> D[Vercel build]
  C --> E[Cloudflare Pages build]
  D --> F[Docs and installable tarball]
  E --> G[Mirror and installable tarball]
```

## Scope and safety

This is an early release. Search filters a keyboard-operated option panel. Import VqMultiSelect for `<vq-select multiple />` with string array bindings. Large virtualized option lists, drag-and-drop grids, advanced calendar overlays, and comprehensive SSR and assistive-technology coverage are still open. Validate untrusted data on the server and keep credentials out of examples. Report suspected vulnerabilities privately to the maintainer.

Design references include [Angular Signal Forms](https://angular.dev/guide/forms/signals/custom-controls), [PrimeNG Select](https://primeng.org/select), [Angular Material Table](https://material.angular.dev/components/table/overview), and [NG-ZORRO Button](https://ng.ant.design/components/button/en).

## Styling an individual control

Open **Customize** on any component page for its selectors, CSS variables and a copyable override. Use global styles for descendants and scope them to an instance. Host variables also work from the parent component stylesheet.

```html
<vq-select class="office" label="Office" [options]="offices" [(value)]="office" />
```

```css
vq-select.office {
  --vq-accent: #623ab1;
  --vq-focus: #7455cd;
  --vq-radius: 12px;
  --vq-list-height: 14rem;
}
vq-select.office .vq-option[aria-pressed="true"] { font-weight: 700; }
```

For array values use VqMultiSelect and the static attribute `<vq-select multiple>` or `<vq-multi-select>`. To style both variants use `:is(vq-select, vq-multi-select).office`. Use VqPagination for either `vq-paginator` or `vq-pagination`.
