# Velqora UI

Standalone Angular controls for Angular 22.3 and RxJS 7.8. Supports signals, variables, template-driven forms, reactive forms and Signal Forms.

[Library home](https://velqora-docs.pages.dev) · [Interactive examples](https://velqora-docs.pages.dev/#Select) · [Component guides](https://velqora-docs.pages.dev/components/) · [Release notes](https://velqora-docs.pages.dev/release-notes/) · [Source and usage](https://github.com/askarthemasss/velqora-ui) · [Report an issue](https://github.com/askarthemasss/velqora-ui/issues)

The host application supplies compatible matching Angular core, common and forms packages and RxJS; these intentional peer dependencies are not bundled private Angular copies. Use `npm ls velqora-ui @angular/core @angular/common @angular/forms rxjs` in the consuming application to verify resolution.

Import individual components from `velqora-ui`. Use `[(value)]` for direct bindings or `[(checked)]` for boolean controls. Use only one binding strategy per control.

Schema-driven `readonly` and explicit `[readOnly]` prevent changes while preserving model-to-view updates. `focusBoundControl()` targets the inner field. Date and Time default to a custom picker and ISO local text editor, including second-precision time when needed; choose `pickerMode="native"` explicitly to use the native picker instead. Invalid custom drafts preserve the committed model and report `vqPickerValue` through Angular CVA validation. Lowercase `tabindex` or camel-case `tabIndex` forwards to the real field and its suffix actions; negative values remove sequential focus but retain programmatic focus. The table normalizes externally supplied paging values without emitting corrections, and resets sorting when a sorted column disappears.

Password masking is restored when its visibility control is removed. Unrecognized international calling codes are preserved until corrected, rather than guessed. Nested picker Escape closes just the picker first. Select, MultiSelect, Date and Time open anchored overlays rather than shifting the surrounding layout. On browsers supporting the Popover API, panels use the top layer to avoid ancestor clipping, follow the field and flip above when needed. Tabs and Stepper synchronize the effective bound selection when the supplied model or items change; `-1` means no enabled item.

Field labels are optional, but each control still needs an accessible name supplied by a visible label, ariaLabel, or ariaLabelledBy. The form owns business-rule validation. Shared optional width, height (minimum height), radius, color, density, appearance and controlClass inputs style one instance. hint/errorText render validation guidance; warningText and warningIcon show a nonblocking warning; helpText or tooltip and helpIcon supply contextual assistance. Direct model changes and the accepted-user-change committed output are separate from programmatic form writes. Do not mix binding strategies.

Radio defaults to plain borderless choices, with radioStyle="boxed" opt-in. Checkbox/Switch can omit the visible label, and MultiSelect options/chip appearance and summary are configurable. Time defaults to compact hour/minute dropdowns (pickerVariant="list"); opt into the 0.3.4 slider design with pickerVariant="slider", the scrolling wheel with pickerVariant="wheel", or native mode with pickerMode="native". Number supports format="percent" with optional precision, bounds, step and accessible unit. Local validation feedback supports validationMode, validationMessages and validateValue; use forceInvalid with errorText beside Signal Forms because formField owns invalid. The forceInvalid flag presents an external error without mutating schema validity; business rules and submitted values still require application/server verification. Date/Time panels support optional panelClass, panelWidth (pixels) and projected vq-picker-icon. The studio provides a complete standalone example, scoped CSS and generated API table for each component. Use the published package for stable APIs or the separately labelled candidate archive for new pre-release examples.

## Candidate follow-up (unreleased)

The 0.3.11 candidate adds generic original-object ValueSelect/ValueMultiSelect, native Flex/Space/Resizable, controlled picker visibility, numeric formatting, MultiSelect freeform tags and protected caps, native persistent Drawer, expanded virtual/sticky data and semantic testing helpers. The frozen 0.3.10 package does not contain these follow-up changes. No runtime dependency was added; see the repository evidence ledger for exact tested behavior and limitations.

## Published 0.3.8 and unpublished 0.3.11 candidate

Version 0.3.8 is the latest verified published version. Versions 0.3.5–0.3.7, 0.3.9 and 0.3.10 are archival snapshots, not npm releases. This 0.3.11 package is an unpublished candidate, with 98 public component/directive identities and source-compatible additive APIs. Use the separately reviewed immutable candidate archive to evaluate before staged publication.

The candidate includes native form controls and grouped/remote choices, reusable field/overlay/focus primitives, Date/Time ranges, dual-thumb RangeSlider, typed virtual Table and Tree, nested Menu/Cascader, responsive Layout/Splitter, accessible Tab/Stepper/selection variants, queued notices, SVG Icon/Badge and display utilities. Each has a runnable component guide; see the repository evidence ledger for exact verified behavior and remaining scope. All values are application-owned; no built-in cloud or data service is required. Fixed-row virtualization is opt-in and does not claim variable-height behavior. Pointer reorder is same-list only. Material/CDK and NG-ZORRO are behavioral references, not API-compatible dependencies.

- Error, hint, pending and warning messages are linked to native fields; preserve external IDs with ariaDescribedBy. Default feedback appears during malformed nonempty input or after blur/submission; use validationMode="submit" or "touched" for deferred presentation. Angular validators own asynchronous validity and pending; a visible invalid border remains distinct from keyboard focus.
- Keep one Angular binding strategy per form control. Action menus, drawers, overlays and notice hosts emit application-owned actions rather than CVA values. Share data using stable IDs. MultiSelect and TreeSelect preserve disabled or temporarily unavailable keys on user clear unless the documented removal policy permits it; an owner model reset can replace all keys.
- GridItem belongs in Grid. Toolbar typed commands offer roving keyboard focus, or project native controls. PageHeader emits a back intent, not hardcoded navigation. Use Layout controlled side/over/push modes for persistent responsive navigation, and Drawer for standalone modal or opt-in persistent nonmodal surfaces.
- Date and Time retain ISO local values; DateRange defaults to paired editors, with an opt-in transactional shared calendar. Use disabledRange for business rules spanning intervening dates. Upload is caller-owned transport; no network upload is implicit.

## Density and control sizing

On a desktop at the usual 16px root font, single-line form fields, dropdown options and matching buttons use the following **minimum** heights:

| Form field density | Button size | Height | Control text |
| --- | --- | ---: | ---: |
| `compact` | `small` | 32px / 2rem | 14px / 0.875rem |
| `regular` (default) | `medium` (default) | 40px / 2.5rem | 14px / 0.875rem |
| `large` | `large` | 48px / 3rem | 16px / 1rem |

These are productive desktop design conventions, not a universal web requirement. [Carbon's text field sizing](https://www.carbondesignsystem.com/building-blocks/core/components/text-input/guidelines) and [dropdown sizing](https://www.carbondesignsystem.com/building-blocks/core/components/dropdown/specifications) follow the same scale. On primary coarse-pointer devices, the default minimum increases to 48px with 16px control text, following [Material's density guidance](https://m3.material.io/blog/material-density-web); discrete icon actions use a 44px target where layout allows. WCAG 2.2 [AA target-size minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum) is 24 by 24 CSS px with exceptions, not 44 or 48 for every desktop field. The [enhanced criterion](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) is 44 by 44 CSS px (AAA). This design scale does not alone establish accessibility conformance.

Set `density="compact"` or `size="small"` for data-intensive desktop layouts. Use `--vq-density-height`, `--vq-density-font-size`, `--vq-density-detail-size`, `--vq-control-padding-block`, `--vq-control-padding-inline` on an ancestor or individual component for application-wide sizing; component `height` and existing `--vq-control-height` and `--vq-button-min-height` overrides retain precedence. Preserve target spacing and verify custom sizes on touch devices. Sizes use rem by default, wrap long labels rather than clipping them, and do not shrink the textarea, calendar content or non-interactive illustrations to a single-line height. Surface actions (tabs, accordion, table search, pagination, stepper, etc.) use the shared regular scale by default.

For themed applications set the ancestor's `color-scheme`; the library separates the action fill from readable accent text. Customize text with `--vq-error-text`, `--vq-accent-text`, `--vq-badge-text` and `--vq-card-subtitle` as needed and test contrast for any custom palette.

Licensed under MIT. See LICENSE.

### Field feedback and tooltip placement

Both tooltip APIs support top, bottom, left, right, start and end. Left/right are physical; start/end follow reading direction. They try the preferred side, then alternative sides when the viewport is too small. Field help uses the same behavior via helpPosition.

A single trailing status/help affordance sits inside the field frame (or beside a compact check/radio/range group). Error takes priority over warning, then help; when contextual help is configured the status glyph is also the tooltip trigger. This prevents duplicated adjacent status/help icons. The standard 18px inline SVGs use a circle-alert, warning triangle and circle-info; the legacy default strings `!`, `⚠` and `ⓘ` select those vectors for their respective inputs, and every other nonempty string renders literally as custom text. Override `--vq-field-icon-size`, `--vq-error-icon-color`, `--vq-warning-icon-color` and `--vq-help-icon-color` per field; semantic text and the independently accessible help remain unchanged. Set errorIcon, warningIcon or helpIcon to an empty string to hide individual glyphs without suppressing accessible messages. Required labels have a visual mark; error and warning text remain below and linked by aria-describedby. Nonempty malformed email literals show immediately in the default input validation mode; touched/submit/none, untouched empty and form-managed fields retain their own display policies. Email validity follows Angular Validators.email, not mail-server deliverability.

Candidate additions: [Upload](https://velqora-docs.pages.dev/components/upload/) uses caller-owned File/status and no automatic network requests; [Transfer](https://velqora-docs.pages.dev/components/transfer/) keeps explicit checked and target IDs with accessible keyboard controls.

Testing: see the [driver-neutral component harness guide](https://github.com/askarthemasss/velqora-ui/blob/main/engineering/testing-harness.md).
