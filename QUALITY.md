# Velqora UI quality and compatibility policy

Velqora is a standalone Angular UI library for applications, not a set of demos. The documentation studio demonstrates the same exported controls consumers install. A preview is not a published release or a substitute for a tested application.

## Supported behavior

| Area | Release expectation |
| --- | --- |
| API | Standalone imports, typed input/model/output contracts, documented defaults, public API reference generated from the actual source. Preserve existing behavior unless a migration is explicitly documented. |
| Forms | For value controls, verify variable/signal bindings, Reactive Forms/CVA, `ngModel` and applicable Signal Forms. User edits, programmatic writes, resets, disabled/read-only states and synchronous rejection must stay synchronized without duplicate accepted-change events. |
| Validation | Supply useful default feedback for intrinsically validatable controls, while allowing consumer validation and messages to take precedence. Show an accessible error or warning only in the intended state; never silently coerce invalid data. Server-side validation remains the consuming application's responsibility. |
| Customization | Reasonable layout, typography, palette, shape, icons, text and state controls are optional. Required semantic inputs (data or an accessible name when no visible label exists) are not optional merely for convenience. Prefer public inputs, scoped CSS hooks and documented slots over DOM manipulation or unsafe HTML. |
| Accessibility | Verify names/roles/states, keyboard interaction, focus restoration, disabled behavior, contrast, text wrapping and reduced motion. Test overlays without moving unrelated page content. No claim of formal WCAG certification from automated checks alone. |
| Responsiveness | Verify real browser interactions at desktop and narrow mobile sizes, not just static screenshots. Avoid clipping and horizontal document overflow. Cross-browser/native iOS findings require confirmation in their actual browser; Chromium alone is not Safari evidence. |
| Runtime safety | No unexpected network calls, executable strings or consumer data collection. Treat user-entered content as text, sanitize style inputs by CSS grammar, avoid global listeners that survive destruction, and guard browser-specific APIs in non-browser environments. |
| Compatibility | Declared Angular and RxJS host peers are intentional; do not ship duplicate framework runtimes. Test the exact supported framework and package artifact; broaden peer ranges only after tests demonstrate compatibility. |
| Distribution | CI builds the exact package, checks public exports and package files, tests compiled examples and verifies archive integrity. Published archive bytes and historical checksums are immutable. Staging and publication remain separate owner-approved operations. |

## Density and responsive review

The compact/regular/large desktop control scale is 32/40/48 CSS px at a 16px root, with 14/14/16px type respectively, as a practical baseline consistent with the [Carbon text input](https://www.carbondesignsystem.com/building-blocks/core/components/text-input/guidelines) and [dropdown sizing](https://www.carbondesignsystem.com/building-blocks/core/components/dropdown/specifications). These are design-system choices, not a universal industry specification. Coarse-pointer controls use a 48px target and at least 44px for secondary actions, consistent with the [Material web density guidance](https://m3.material.io/blog/material-density-web) and [WCAG 2.5.5 enhanced target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html). Desktop interactive targets must meet [WCAG 2.5.8 minimum size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum) or its applicable exceptions. Use rem-based geometry and document explicit consumer overrides. Verify groups with long labels, zoom, keyboard focus, dropdowns, and touch rather than shrinking text to achieve compact layout.

Run the dedicated density fixture with both fine and coarse pointers and the full documentation viewport matrix (all 66 component/directive Studio pages at 320–1920px in light/dark, plus individual static guides). The tests do not substitute for manual assistive-technology and Safari/iOS checks.

## Review checklist

For each fix or new primitive:

1. Reproduce the problem against source/production output, add a regression test and state which binding modes are affected.
2. Make a focused commit, verify the actual component interaction, and document defaults, required inputs, outputs, accessible alternatives and failure states.
3. Check loading, empty, error, warning, long content, keyboard-only use, mobile layout, dark/light contrast, lifecycle cleanup and form resets wherever relevant.
4. Run the production build, compiled consumer/recipe checks, browser/form suites, dependency and package checks. Resolve actionable review findings before merging; record tests that could not run.
5. Distinguish candidate preview, reviewed main, hosted docs and published npm version. Confirm each independently, do not declare a release until npm metadata verifies it.

## Feature maturity

The library intentionally grows by independently tested increments. It is not yet a claim of full feature parity with Angular Material, PrimeNG or NG-ZORRO. Evaluate larger missing primitives against real application needs and explicit accessibility/behavior contracts before adding them. Examples of follow-up areas include a date-range picker with calendar and keyboard semantics, tree/tree-select, a menu/menubar with roving keyboard focus, richer virtualized tables and lists, and file-selection workflows. These areas require dedicated designs and regression suites, not underspecified wrappers. Existing controls should be improved rather than duplicated when they already cover the use case.

## Security and support

Consult [Security](SECURITY.md) and [Contributing](CONTRIBUTING.md) for dependency checks, vulnerability reporting and the staged-release procedure. A zero-known-vulnerability report is a point-in-time observation, not a guarantee of absence of defects. A single maintainer remains a governance and continuity risk; the project should not manufacture additional accounts or claim support it does not have.

## Layout primitives

The candidate uses original implementations informed by official [NG-ZORRO Grid](https://ng.ant.design/components/grid/en), [Layout](https://ng.ant.design/components/layout/en), [Page Header](https://ng.ant.design/components/page-header/en), Material [Grid List](https://material.angular.dev/components/grid-list/overview), [Toolbar](https://material.angular.dev/components/toolbar/overview) and [Sidenav](https://material.angular.dev/components/sidenav/overview) contracts.

- Grid and GridItem: 1–24 columns with minmax tracks; six container-width breakpoints, inherited spans, independent row span and gutter, no visual DOM reordering. GridItem examples must include a real Grid parent. Offset/order and ratio/fit row sizing are not implemented.
- Toolbar: labelled roving command mode with ArrowLeft/Right in logical direction, Home/End, disabled skipping, native activation and pressed state. Projected arbitrary controls retain native Tab behavior.
- PageHeader: real heading and opt-in back event with disabled and named content slots; no implicit route or history mutation.
- Layout: persistent, non-modal logical sidebar and compact stacked sidebar, independent desktop/compact models, actual hidden content when collapsed, Escape focus restoration. For modal focus trapping use Drawer. Application code remains responsible for moving focus if it programmatically hides a focused sidebar.

Run `node layout.mjs` against production AOT compiled fixtures at 320–1280px, including touch, RTL and resize. The Studio clipboard test additionally mounts a copied GridItem within a grid, updates actual responsive spans and row heights, tests rejected JSON, toolbar activation, page heading/back and sidebar model changes. Native mobile Safari, Firefox and manual assistive technology checks remain separate gates.

Upload uses native File selection/drop and application-owned transfer adapter, inspired by [NG-ZORRO Upload](https://ng.ant.design/components/upload/en). File bytes never enter Studio copyable snippets. Transfer uses filtered native checkbox selection, explicit target keys and move events, informed by [NG-ZORRO Transfer](https://ng.ant.design/components/transfer/en). Run operations.mjs and Studio clipboard tests for these components.
