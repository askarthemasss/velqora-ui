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
