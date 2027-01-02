<p align="center"><img src="media/flow.svg" alt="Velqora UI – Angular application state, bindings and controls" width="100%"></p>

<h1 align="center">Velqora UI</h1>
<p align="center">
  <a href="https://www.npmjs.com/package/velqora-ui"><img alt="npm version" src="https://img.shields.io/npm/v/velqora-ui?logo=npm"></a>
  <a href="https://www.npmjs.com/package/velqora-ui?activeTab=versions"><img alt="Monthly downloads" src="https://img.shields.io/npm/dm/velqora-ui"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-148163"></a>
  <a href="https://github.com/askarthemasss/velqora-ui/actions/workflows/ci.yml"><img alt="Velqora CI" src="https://github.com/askarthemasss/velqora-ui/actions/workflows/ci.yml/badge.svg?branch=main"></a></p>
<p align="center">Standalone Angular components and directives · Interactive recipes · 5 ways to bind a field</p>
<p align="center">
  <a href="https://velqora-docs.pages.dev"><strong>Library home</strong></a> ·
  <a href="https://velqora-docs.pages.dev/#Select">Component studio</a> ·
  <a href="https://velqora-docs.vercel.app">Vercel mirror</a> ·
  <a href="https://www.npmjs.com/package/velqora-ui">npm</a> ·
  <a href="https://velqora-docs.pages.dev/components/">Static component guides</a> ·
  <a href="https://velqora-docs.pages.dev/release-notes/">Release notes</a> ·
  <a href="#component-directory">All components</a> ·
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

Velqora UI is a collection of standalone Angular components for building forms, tables and application interfaces. Import only the controls you use. Component styles ship with the library, so you can start without a global stylesheet or provider setup.

Choose a component, switch between signals and forms, edit its live value and copy a standalone Angular example. The studio imports the compiled package. Each component page shows its required and optional inputs, typed outputs, models, copyable advanced standalone example, scoped CSS overrides and alternate states. The static guides contain the same customization examples.

![Library home with quick access to the docs, release history and npm package](media/Home.png)

The home screenshot shows a local candidate build; the preview archive hostname is illustrative. [Open the interactive studio](https://velqora-docs.pages.dev/#Select) to edit and inspect components.

![Studio live customizer with matching Angular markup](media/studio.png)

## Quick start

Install from the [public npm registry](https://www.npmjs.com/package/velqora-ui) in your Angular application.

```sh
npm install velqora-ui
```

For a reproducible install of the verified published version, run `npm install --save-exact velqora-ui@0.3.8`. The [package manifest](lib/package.json) declares `^22.3.0` for Angular core, common and forms, and `^7.8.0` for RxJS. Keep the Angular packages aligned. These are intentionally **peer dependencies** provided by the consuming Angular application, not private bundled copies. A package-only dependency graph may mark peers as missing because no host application is present. In the application run `npm ls velqora-ui @angular/core @angular/common @angular/forms rxjs` to verify the installed compatible versions. See [Security policy](SECURITY.md) for reporting and release audits. The studio explicitly distinguishes the published version from any newer candidate. New candidate-only examples require that candidate's preview archive or a local build; they are not automatically available on the npm registry.

**Jump to** [Bindings](#choose-one-binding-per-field) · [All components and directives](#component-directory) · [Table pagination](#table-pagination) · [Theming](#theming-and-loading) · [Contributing](#development-and-release) · [Links](#project-links)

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

![Search, keyboard, empty and validation examples](media/Select.png)

In the search field, Enter chooses the first enabled match. Escape closes the panel. Tab moves through enabled controls. Keep IDs unique and stable when refreshing options. Clearing a single selection emits `''`.

### Current quality candidate (not yet published)

The interactive studio customizer uses the actual component API for all generated component/directive pages. Change inputs, test the live preview, and copy the matching Angular markup or standalone TypeScript. Complete binding-mode and advanced examples, scoped CSS, validation and event handling are kept separately. Published npm install and the current candidate archive are deliberately distinguished.

Desktop controls follow a coherent compact/regular/large density scale of 32/40/48 CSS px at a 16px root, respectively. Coarse-pointer controls use 48px by default; smaller icon actions remain accessible. Set density or scoped sizing tokens deliberately instead of shrinking text. See [quality and compatibility policy](QUALITY.md#density-and-responsive-review) for measurement, touch targets and release checks. Test application-specific field/button alignment and custom height overrides when upgrading.

Field components allow an optional visible label; provide `ariaLabel` or `ariaLabelledBy` if the label is omitted. The shared field styling inputs accept validated color and sizing values, and `controlClass` targets the inner control. Warning text is separate from invalid/error state; helpText or tooltip controls the keyboard-accessible help icon. Keep custom validators in Angular forms. Use `(committed)` for accepted user changes and the original typed model Change events for direct binding. Programmatic/CVA writes do not trigger committed.

Radio choices are plain by default; opt into boxed style. Checkbox labels can be omitted without losing accessible naming. MultiSelect exposes independent selection spacing, labels, glyphs and chip display. Date and Time custom pickers no longer combine a native chooser with their panel; explicit native mode is available. Time defaults to compact hour/minute dropdowns (`pickerVariant="list"`); `pickerVariant="slider"` preserves the 0.3.4 slider design and `pickerVariant="wheel"` retains scrolling columns. Number accepts `format="percent"` (25 means 25%, not 0.25). Default input validation reveals errors after editing, blur or owning-form submission. Use submit-only validation when the application should surface errors after a submit attempt; use the submitted input for direct/app-managed forms. Angular owns async validation: pending reflects its current state and does not lock editing. Local validation feedback is configurable with `validationMode`, `validationMessages` and a typed `validateValue` function that returns a corrective message or null; apply Angular validators for business rules.

Version 0.3.8 added action menus (`vq-menu`: command IDs, not selected form values), modal logical-side drawers (`vq-drawer`: focus containment), mutually exclusive segmented controls (`vq-segmented`: native radio semantics) and free-form tag input (`vq-chips`: typed string arrays, duplicate and limit feedback). Each has a live Studio preview, copyable Angular examples and a component guide. These additions are included in the verified published 0.3.8 package. The unpublished 0.3.9 archive added Tree, Avatar, AvatarGroup, List, Descriptions, responsive Grid/GridItem, Toolbar and PageHeader, and fixes for field feedback and tooltip placement. The new 0.3.10 candidate expands the enterprise controls and interaction foundations to 93 public component/directive identities. It includes independently tested grouped and asynchronous choices, range pickers, virtual Table/Tree, controlled overlays and layout, keyboard and pointer interactions; see [release notes](https://velqora-docs.pages.dev/release-notes/) and [the evidence/limitations ledger](engineering/component-parity.md).

### Release history

The [release notes](https://velqora-docs.pages.dev/release-notes/) distinguish npm publications, preserved candidate archives, migration notes and unreleased work. See the [source release history](docs/release-history.json) while reviewing a branch.

<details><summary>View version history screenshot</summary>

![Release history distinguishes published and candidate versions](media/ReleaseNotes.png)

</details>

The subsequent unpublished source follow-up expands the Studio to 98 public component/directive identities: typed object ValueSelect/ValueMultiSelect, Flex, Space and Resizable, along with expanded native form, data, overlay and harness behavior. These changes are **not part of the frozen 0.3.10 archive** and do not become an npm release until a separate reviewed candidate is built and approved. See the [follow-up evidence ledger](engineering/component-parity.md#open-issue-follow-up-after-the-green-0310-snapshot).

The latest verified npm version is **0.3.8**; the **0.3.10 candidate** is not published. The 0.3.5, 0.3.6, 0.3.7 and 0.3.9 snapshots remain archived, not npm releases. Evaluate the frozen 0.3.10 candidate locally using the reviewed `releases/velqora-ui-0.3.10.tgz` archive or the identical archive built at `dist/docs/browser/velqora-ui-0.3.10.tgz`. Check it against `releases/SHA256SUMS` before installing in an Angular application.

## Multiple selection

Import `VqMultiSelect` and use either `<vq-multi-select>` or `<vq-select multiple>`. The static `multiple` attribute selects the array control at compile time. Use a string array for the initial value and for resets. Clear removes enabled, currently available selections; disabled and temporarily unavailable IDs are retained. Set `[allowRemoveUnavailable]="true"` to permit removing unknown IDs, or explicitly replace the model to reset every selection.

```ts
import { Component, signal } from '@angular/core';
import { VqMultiSelect } from 'velqora-ui';

@Component({
  selector: 'office-filter',
  imports: [VqMultiSelect],
  template: `
    <vq-select multiple label="Offices" placeholder="Pick offices"
      [options]="offices" [(value)]="selected"
      [searchable]="true" [clearable]="true" />
    <p>{{ selected().length }} selected</p>
  `
})
export class OfficeFilter {
  selected = signal<string[]>(['in']);
  offices = [{ id: 'in', label: 'Chennai' }, { id: 'sg', label: 'Singapore' }];
}
```

## Choose one binding per field

| Approach | Parent declaration | Template binding | Angular import |
|---|---|---|---|
| Signal | `name = signal('Ada')` | `[(value)]="name"` | signal |
| Variable | `name = 'Ada'` | `[(value)]="name"` | None |
| Reactive | `name = new FormControl('Ada', {nonNullable:true})` | `[formControl]="name"` | ReactiveFormsModule |
| Signal Forms | `fields = form(signal({name:'Ada'}))` | `[formField]="fields.name"` | FormField |
| Template-driven | `name = 'Ada'` | `[(ngModel)]="name"` | FormsModule |

Use `<vq-input label="Name" ... />` with one binding above. Add a unique name for ngModel fields inside a form. For Switch and Checkbox use `[(checked)]` for direct bindings. Disable reactive fields through their FormControl. Use a form validator for business rules and pass a corrective message to errorText. Signal Forms reserves `[invalid]`; use `[forceInvalid]` with `errorText` when presenting a manual/server rejection beside `[formField]`. This presentation flag alone does not set schema validity or block submission. The Input guide has a complete, interactive example.

### Candidate previews

The following real studio screenshots were captured on a local candidate build (the localhost archive address is illustrative, not a public link) and show candidate time selection, percentage bounds and malformed email feedback. The exact candidate archive is required for these APIs.

<details><summary>Time, numeric and email examples</summary>

![Time picker default hour and minute dropdowns](media/Time.png)

![Percentage value with a visible upper bound error](media/Number.png)

![Invalid email with corrective format message](media/Email.png)

![Actual configured invalid email: one contextual status icon, one tooltip, and matching generated code](media/EmailCustomizer.png)

![CheckboxGroup with native mixed select-all and live Angular output](media/CheckboxGroup.png)

![Autocomplete with local suggestions](media/Autocomplete.png)

</details>

### Reactive Forms and Signal Forms

This example shows two independent fields. The email uses the Angular ControlValueAccessor integration. The display name uses Signal Forms. Read each value from the form that owns it.

```ts
import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { VqEmail, VqInput } from 'velqora-ui';

@Component({
  selector: 'profile-fields',
  imports: [ReactiveFormsModule, FormField, VqEmail, VqInput],
  template: `
    <vq-email label="Work email" [formControl]="email"
      [invalid]="email.touched && email.invalid"
      errorText="Enter a valid email address." />
    <vq-input label="Display name" [formField]="profile.name" />
    <p>{{ data().name }} · {{ email.value }}</p>
  `
})
export class ProfileFields {
  email = new FormControl('', {
    nonNullable: true, validators: [Validators.required, Validators.email]
  });
  data = signal({ name: 'Ada' });
  profile = form(this.data);
}
```

![Text field recipes](media/Input.png)

## Component directory

The following component and directive links open the studio previews, recipes, CSS selectors and API reference when the corresponding documentation version is deployed. Entries marked candidate are present in the frozen unpublished 0.3.10 archive; entries marked follow-up source are newer local source and need a separate candidate. Neither is available in npm 0.3.8. For example, [Password](https://velqora-docs.pages.dev/#Password) exports `VqPassword` and renders as `<vq-password>`.

| Group | Open in the studio |
|---|---|
| Text | [Input](https://velqora-docs.pages.dev/#Input) · [Autocomplete](https://velqora-docs.pages.dev/#Autocomplete) · [Textarea](https://velqora-docs.pages.dev/#Textarea) · [Search](https://velqora-docs.pages.dev/#Search) · [Email](https://velqora-docs.pages.dev/#Email) · [Password](https://velqora-docs.pages.dev/#Password) · [Tel](https://velqora-docs.pages.dev/#Tel) · [Url](https://velqora-docs.pages.dev/#Url) · [Mention](https://velqora-docs.pages.dev/#Mention) (candidate) · [Otp](https://velqora-docs.pages.dev/#Otp) (candidate) · [FormField](https://velqora-docs.pages.dev/#FormField) (candidate) |
| Selection | [Select](https://velqora-docs.pages.dev/#Select) · [MultiSelect](https://velqora-docs.pages.dev/#MultiSelect) · [Radio](https://velqora-docs.pages.dev/#Radio) · [Switch](https://velqora-docs.pages.dev/#Switch) · [Checkbox](https://velqora-docs.pages.dev/#Checkbox) · [CheckboxGroup](https://velqora-docs.pages.dev/#CheckboxGroup) (candidate) · [Segmented](https://velqora-docs.pages.dev/#Segmented) · [Chips](https://velqora-docs.pages.dev/#Chips) · [TreeSelect](https://velqora-docs.pages.dev/#TreeSelect) (candidate) · [Rate](https://velqora-docs.pages.dev/#Rate) (candidate) · [SelectionList](https://velqora-docs.pages.dev/#SelectionList) (candidate) · [MultiToggle](https://velqora-docs.pages.dev/#MultiToggle) (candidate) · [Cascader](https://velqora-docs.pages.dev/#Cascader) (candidate) · [ValueSelect](https://velqora-docs.pages.dev/#ValueSelect) (follow-up source) · [ValueMultiSelect](https://velqora-docs.pages.dev/#ValueMultiSelect) (follow-up source) |
| Values | [Number](https://velqora-docs.pages.dev/#Number) · [Slider](https://velqora-docs.pages.dev/#Slider) · [Date](https://velqora-docs.pages.dev/#Date) · [Time](https://velqora-docs.pages.dev/#Time) · [Month](https://velqora-docs.pages.dev/#Month) · [Color](https://velqora-docs.pages.dev/#Color) · [Calendar](https://velqora-docs.pages.dev/#Calendar) (candidate) · [RangeSlider](https://velqora-docs.pages.dev/#RangeSlider) (candidate) · [DateRange](https://velqora-docs.pages.dev/#DateRange) (candidate) · [TimeRange](https://velqora-docs.pages.dev/#TimeRange) (candidate) |
| Actions and navigation | [Button](https://velqora-docs.pages.dev/#Button) · [Breadcrumb](https://velqora-docs.pages.dev/#Breadcrumb) · [Pagination (Paginator)](https://velqora-docs.pages.dev/#Pagination) · [Dialog](https://velqora-docs.pages.dev/#Dialog) · [Tabs](https://velqora-docs.pages.dev/#Tabs) · [Stepper](https://velqora-docs.pages.dev/#Stepper) · [Menu](https://velqora-docs.pages.dev/#Menu) · [Drawer](https://velqora-docs.pages.dev/#Drawer) · [Popover](https://velqora-docs.pages.dev/#Popover) (candidate) · [Popconfirm](https://velqora-docs.pages.dev/#Popconfirm) (candidate) · [BottomSheet](https://velqora-docs.pages.dev/#BottomSheet) (candidate) · [Anchor](https://velqora-docs.pages.dev/#Anchor) (candidate) · [FloatButton](https://velqora-docs.pages.dev/#FloatButton) (candidate) · [Overlay](https://velqora-docs.pages.dev/#Overlay) (candidate) · [FocusScope](https://velqora-docs.pages.dev/#FocusScope) (candidate) · [ReorderList](https://velqora-docs.pages.dev/#ReorderList) (candidate) |
| Data and layout | [Table](https://velqora-docs.pages.dev/#Table) · [Accordion](https://velqora-docs.pages.dev/#Accordion) · [Card](https://velqora-docs.pages.dev/#Card) · [Divider](https://velqora-docs.pages.dev/#Divider) · [Tree](https://velqora-docs.pages.dev/#Tree) (candidate) · [Avatar](https://velqora-docs.pages.dev/#Avatar) (candidate) · [AvatarGroup](https://velqora-docs.pages.dev/#AvatarGroup) (candidate) · [Descriptions](https://velqora-docs.pages.dev/#Descriptions) (candidate) · [List](https://velqora-docs.pages.dev/#List) (candidate) · [Grid](https://velqora-docs.pages.dev/#Grid) · [GridItem](https://velqora-docs.pages.dev/#GridItem) · [Toolbar](https://velqora-docs.pages.dev/#Toolbar) · [PageHeader](https://velqora-docs.pages.dev/#PageHeader) · [Layout](https://velqora-docs.pages.dev/#Layout) (candidate) · [Statistic](https://velqora-docs.pages.dev/#Statistic) (candidate) · [Tag](https://velqora-docs.pages.dev/#Tag) (candidate) · [Timeline](https://velqora-docs.pages.dev/#Timeline) (candidate) · [Upload](https://velqora-docs.pages.dev/#Upload) (candidate) · [Transfer](https://velqora-docs.pages.dev/#Transfer) (candidate) · [Sort](https://velqora-docs.pages.dev/#Sort) (candidate) · [VirtualList](https://velqora-docs.pages.dev/#VirtualList) (candidate) · [Splitter](https://velqora-docs.pages.dev/#Splitter) (candidate) · [Affix](https://velqora-docs.pages.dev/#Affix) (candidate) · [ImagePreview](https://velqora-docs.pages.dev/#ImagePreview) (candidate) · [Carousel](https://velqora-docs.pages.dev/#Carousel) (candidate) · [Comment](https://velqora-docs.pages.dev/#Comment) (candidate) · [CheckList](https://velqora-docs.pages.dev/#CheckList) (candidate) · [HashCode](https://velqora-docs.pages.dev/#HashCode) (candidate) · [Watermark](https://velqora-docs.pages.dev/#Watermark) (candidate) · [Flex](https://velqora-docs.pages.dev/#Flex) (follow-up source) · [Space](https://velqora-docs.pages.dev/#Space) (follow-up source) · [Resizable](https://velqora-docs.pages.dev/#Resizable) (follow-up source) |
| Feedback | [Badge](https://velqora-docs.pages.dev/#Badge) · [Alert](https://velqora-docs.pages.dev/#Alert) · [Spinner](https://velqora-docs.pages.dev/#Spinner) · [Progress](https://velqora-docs.pages.dev/#Progress) · [Meter](https://velqora-docs.pages.dev/#Meter) · [Kbd](https://velqora-docs.pages.dev/#Kbd) · [Tooltip](https://velqora-docs.pages.dev/#Tooltip) · [SnackBar](https://velqora-docs.pages.dev/#SnackBar) · [Skeleton](https://velqora-docs.pages.dev/#Skeleton) · [Empty](https://velqora-docs.pages.dev/#Empty) · [Tooltip directive](https://velqora-docs.pages.dev/#TooltipDirective) · [Result](https://velqora-docs.pages.dev/#Result) (candidate) · [Icon](https://velqora-docs.pages.dev/#Icon) (candidate) · [NoticeHost](https://velqora-docs.pages.dev/#NoticeHost) (candidate) |

### Table pagination

Open [Table](https://velqora-docs.pages.dev/#Table) to try local filtering, numeric-aware sorting and pagination. Pass stable row IDs and replace immutable arrays after updates.

Set a positive page size to enable local paging. The page number starts at 1. For a separate paginator, import `VqPagination` and use `<vq-pagination>` or `<vq-paginator>` with the total page count in `[pages]`.

```ts
import { Component, signal } from '@angular/core';
import { VqTable } from 'velqora-ui';

@Component({
  selector: 'office-table',
  imports: [VqTable],
  template: `
    <vq-table caption="Available desks" [columns]="['Office', 'Desks']"
      [rows]="rows" [searchable]="true" [pageSizes]="[2, 5, 10]"
      [(page)]="page" [(pageSize)]="size" />
  `
})
export class OfficeTable {
  page = signal(1);
  size = signal(2);
  rows = [
    { id: 'in', Office: 'Chennai', Desks: 12 },
    { id: 'sg', Office: 'Singapore', Desks: 7 },
    { id: 'ae', Office: 'Dubai', Desks: 18 }
  ];
}
```

![Paginated table example in dark mode](media/Table.png)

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

### Styling an individual control

Open **Customize** on any component page for its component-specific standalone TypeScript example, exact input/output API table, selectors, CSS variables and copyable scoped override. Use global styles for descendants and scope them to an instance. Host variables also work from the parent component stylesheet.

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
vq-select.office .vq-option[aria-selected="true"] { font-weight: 700; }
```

### Deferred loading

Use `density="compact"` and `appearance="filled"` on form fields. See the centralized [loading and performance guide](https://velqora-docs.pages.dev/components/#performance). For deferred panels, import the standalone component in the parent and keep it out of eager references in that template file.

```html
@defer (on viewport) {
  <office-picker />
} @placeholder {
  <div>Loading offices…</div>
}
```

## Development and release

Use [Node.js 24.24.0](.node-version) for the workspace. Fork the repository for external contributions and substitute your fork URL below.

```sh
git clone https://github.com/askarthemasss/velqora-ui.git
cd velqora-ui
git switch -c docs/my-change
npm ci
npm run build
npm start
```

Rebuild after library edits because the studio imports `dist/ui`. The development server prints its local URL. To test the production build, serve it in a separate terminal.

```sh
python3 -m http.server 4174 --bind 127.0.0.1 --directory dist/docs/browser
```

In another terminal, set `CHROME` to your Chrome or Chromium executable.

```sh
CHROME=/usr/bin/chromium BASE=http://127.0.0.1:4174 npm test
npm pack --dry-run ./dist/ui
```

1. [Open an issue](https://github.com/askarthemasss/velqora-ui/issues/new) with the affected control, binding mode and reproduction steps.
2. Edit the [core controls](lib/public-api.ts) or [additional components](lib/extras.ts). Update [previews](docs/app.html), [recipes](docs/recipes.ts) and [style hooks](docs/theme.ts) as needed.
3. Run `node reference.mjs` after changing inputs, outputs or models. Commit the regenerated [API reference](docs/api.ts).
4. Add a regression test. Check keyboard navigation, narrow screens, light and dark themes, and form resets. Include screenshots for visual changes.
5. Submit focused commits, link the issue in your pull request and address review comments before closing it.

See the [quality criteria](QUALITY.md) and [contribution guide](CONTRIBUTING.md) for tests, screenshots, package boundaries and the release checklist.

```mermaid
flowchart TD
  A[Pull request] --> B[Review and test]
  B --> C[Merge to main]
  C --> D[Vercel build]
  C --> E[Cloudflare Pages build]
  D --> F[Docs and installable tarball]
  E --> G[Mirror and installable tarball]
  C --> H[Maintainer verifies release archive]
  H --> I[Manual trusted npm staging request]
  I --> J[Maintainer reviews archive and approves with npm 2FA]
  J --> K[Verify published registry version and provenance]
```

The [CI workflow](.github/workflows/ci.yml) audits dependencies, builds the library and studio, tests forms and browser interactions, and verifies a clean archive install. Maintain the release notes entry with each candidate; record verified registry publication time and update the published-version marker only after npm approval. The two documentation hosts deploy from GitHub. The separate [npm staging workflow](.github/workflows/npm-stage.yml) is manually dispatched from main by the owner, reuses a successful exact-main CI artifact, verifies its committed SHA-256 and package metadata, and requires the configured GitHub environment reviewer gate. It submits an archive with OIDC only; a maintainer must separately review and approve on npm with 2FA to publish. No merge, tag or docs deployment publishes a package. Owner-side environment and stage-only trusted publisher setup are prerequisites. Version 0.3.8 was published through that approval-gated process. See the [release setup](CONTRIBUTING.md#owner-setup-for-approval-gated-npm-staging).

## Project links

| Resource | Links |
|---|---|
| Package | [npm](https://www.npmjs.com/package/velqora-ui) · [Version history](https://www.npmjs.com/package/velqora-ui?activeTab=versions) · [0.3.0 metadata](https://registry.npmjs.org/velqora-ui/0.3.0) |
| Live documentation | [Cloudflare Pages](https://velqora-docs.pages.dev/) · [Vercel](https://velqora-docs.vercel.app/) |
| Download 0.3.0 | [npm archive](https://registry.npmjs.org/velqora-ui/-/velqora-ui-0.3.0.tgz) · [Cloudflare archive](https://velqora-docs.pages.dev/velqora-ui-0.3.0.tgz) · [Vercel archive](https://velqora-docs.vercel.app/velqora-ui-0.3.0.tgz) · [SHA-256 checksums](releases/SHA256SUMS) |
| Source | [GitHub](https://github.com/askarthemasss/velqora-ui) · [Library](lib/) · [Studio](docs/) · [Commit history](https://github.com/askarthemasss/velqora-ui/commits/main/) |
| Collaboration | [Issues](https://github.com/askarthemasss/velqora-ui/issues) · [Pull requests](https://github.com/askarthemasss/velqora-ui/pulls) · [CI runs](https://github.com/askarthemasss/velqora-ui/actions/workflows/ci.yml) · [Contributing](CONTRIBUTING.md) · [MIT license](LICENSE) |

## Scope and safety

This is an early release. Search filters a keyboard-operated option panel. Import VqMultiSelect for `<vq-select multiple />` with string array bindings. Large virtualized option lists, drag-and-drop grids, advanced calendar overlays, and comprehensive SSR and assistive-technology coverage are still open. Validate untrusted data on the server and keep credentials out of examples. Report suspected vulnerabilities privately to the maintainer.

Design references include [Angular Signal Forms](https://angular.dev/guide/forms/signals/custom-controls), [PrimeNG Select](https://primeng.org/select), [Angular Material Table](https://material.angular.dev/components/table/overview), and [NG-ZORRO Button](https://ng.ant.design/components/button/en).

## Accessible field feedback and selection

Supply separate external description IDs if the surrounding form contains additional instructions. Velqora links the visible hint or error, warning and configured help to the actual editable field, preserving the external reference.

```html
<p id="account-email-help">Use an address your team can access.</p>
<vq-email label="Work email" ariaDescribedBy="account-email-help"
  hint="Used for account recovery" tooltip="Only your team receives updates"
  validationMode="input" />
<vq-date label="Arrival date" locale="fr-FR" [firstDayOfWeek]="1"
  value="2028-01-31" />
```

Select and MultiSelect expose labelled listboxes and a single roving option. Use arrows, Home/End and type-ahead to move focus; Enter or Space activates the option, and Escape restores focus. Calendar keys navigate local dates, weeks, months (Page Up/Down) and years (Shift+Page Up/Down); keyboard movement does not commit the date. Date labels follow the locale input, and the stored ISO date is unchanged. Native date mode remains explicit.

### Form submission and asynchronous validation

The [Email Studio](https://velqora-docs.pages.dev/#Email) includes a complete copyable account form demonstrating Angular reactive submission, an application-owned asynchronous validator (local simulation), custom synchronous validation, reset and focus of the first invalid field. Signal Forms `submit()` marks fields touched; use an application-owned submitted flag for submit-only mode. Configure `pendingText` for pending feedback or supply `[pending]` in direct/app-managed controls. No component automatically requests a server, submits an account or blocks editing during validation.

### Field feedback and tooltip placement

Both tooltip APIs support top, bottom, left, right, start and end. Left/right are physical; start/end follow reading direction. They try the preferred side, then alternative sides when the viewport is too small. Field help uses the same behavior via helpPosition.

A single trailing status/help affordance sits inside the field frame (or beside a compact check/radio/range group). Error takes priority over warning, then help; when contextual help is configured the status glyph is also the tooltip trigger. This prevents duplicated adjacent status/help icons. The standard 18px inline SVGs use a circle-alert, warning triangle and circle-info; the legacy default strings `!`, `⚠` and `ⓘ` select those vectors for their respective inputs, and every other nonempty string renders literally as custom text. Override `--vq-field-icon-size`, `--vq-error-icon-color`, `--vq-warning-icon-color` and `--vq-help-icon-color` per field; semantic text and the independently accessible help remain unchanged. Set errorIcon, warningIcon or helpIcon to an empty string to hide individual glyphs without suppressing accessible messages. Required labels have a visual mark; error and warning text remain below and linked by aria-describedby. Nonempty malformed email literals show immediately in the default input validation mode; touched/submit/none, untouched empty and form-managed fields retain their own display policies. Email validity follows Angular Validators.email, not mail-server deliverability.

Candidate additions: [Upload](https://velqora-docs.pages.dev/components/upload/) uses caller-owned File/status and no automatic network requests; [Transfer](https://velqora-docs.pages.dev/components/transfer/) keeps explicit checked and target IDs with accessible keyboard controls.

### Server-controlled table data

Set `dataMode="external"`, `[totalRows]="total"`, `[(page)]="page"` and `[(pageSize)]="size"`; bind `[rows]` to only the returned page. No local filtering, sorting or slicing is performed. Handle `(queryChanged)` to fetch a page (cancel outdated requests), `[loading]` while fetching, and optional `[sortColumn]` / `[sortDirection]` to reflect the applied sort. `[selectable]="true"` and `[(selectedIds)]="selected"` keep stable keys as pages change. Header selection affects only the visible eligible page. Set `[rowSelectable]` to protect rows. A smaller total clamps displayed page controls without echoing a programmatic write; the table suppresses stale page rows and emits pageInvalidated once per invalid request/valid target pair after loading settles. Use that event to request the replacement page and update the owner model.

Further: [Driver-neutral component test harness](engineering/testing-harness.md).
