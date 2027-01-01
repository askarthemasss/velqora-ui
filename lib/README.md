# Velqora UI

Standalone Angular controls for Angular 22.3 and RxJS 7.8. Supports signals, variables, template-driven forms, reactive forms and Signal Forms.

[Library home](https://velqora-docs.pages.dev) · [Interactive examples](https://velqora-docs.pages.dev/#Select) · [Component guides](https://velqora-docs.pages.dev/components/) · [Release notes](https://velqora-docs.pages.dev/release-notes/) · [Source and usage](https://github.com/askarthemasss/velqora-ui) · [Report an issue](https://github.com/askarthemasss/velqora-ui/issues)

The host application supplies compatible matching Angular core, common and forms packages and RxJS; these intentional peer dependencies are not bundled private Angular copies. Use `npm ls velqora-ui @angular/core @angular/common @angular/forms rxjs` in the consuming application to verify resolution.

Import individual components from `velqora-ui`. Use `[(value)]` for direct bindings or `[(checked)]` for boolean controls. Use only one binding strategy per control.

Schema-driven `readonly` and explicit `[readOnly]` prevent changes while preserving model-to-view updates. `focusBoundControl()` targets the inner field. Date and Time default to a custom picker and ISO local text editor, including second-precision time when needed; choose `pickerMode="native"` explicitly to use the native picker instead. Invalid custom drafts preserve the committed model and report `vqPickerValue` through Angular CVA validation. Lowercase `tabindex` or camel-case `tabIndex` forwards to the real field and its suffix actions; negative values remove sequential focus but retain programmatic focus. The table normalizes externally supplied paging values without emitting corrections, and resets sorting when a sorted column disappears.

Password masking is restored when its visibility control is removed. Unrecognized international calling codes are preserved until corrected, rather than guessed. Nested picker Escape closes just the picker first. Select, MultiSelect, Date and Time open anchored overlays rather than shifting the surrounding layout. On browsers supporting the Popover API, panels use the top layer to avoid ancestor clipping, follow the field and flip above when needed. Tabs and Stepper synchronize the effective bound selection when the supplied model or items change; `-1` means no enabled item.

Field labels are optional, but each control still needs an accessible name supplied by a visible label, ariaLabel, or ariaLabelledBy. The form owns business-rule validation. Shared optional width, height (minimum height), radius, color, density, appearance and controlClass inputs style one instance. hint/errorText render validation guidance; warningText and warningIcon show a nonblocking warning; helpText or tooltip and helpIcon supply contextual assistance. Direct model changes and the accepted-user-change committed output are separate from programmatic form writes. Do not mix binding strategies.

Radio defaults to plain borderless choices, with radioStyle="boxed" opt-in. Checkbox/Switch can omit the visible label, and MultiSelect options/chip appearance and summary are configurable. Time defaults to compact hour/minute dropdowns (pickerVariant="list"); opt into the 0.3.4 slider design with pickerVariant="slider", the scrolling wheel with pickerVariant="wheel", or native mode with pickerMode="native". Number supports format="percent" with optional precision, bounds, step and accessible unit. Local validation feedback supports validationMode, validationMessages and validateValue; use forceInvalid with errorText beside Signal Forms because formField owns invalid. The forceInvalid flag presents an external error without mutating schema validity; business rules and submitted values still require application/server verification. Date/Time panels support optional panelClass, panelWidth (pixels) and projected vq-picker-icon. The studio provides a complete standalone example, scoped CSS and generated API table for each component. Use the published package for stable APIs or the separately labelled candidate archive for new pre-release examples.

## 0.3.8 published and 0.3.9 candidate additions

Version 0.3.8 is the latest verified published version; 0.3.5–0.3.7 remain archival snapshots. This 0.3.9 preview is an unpublished candidate. Install its separate immutable archive to try the new APIs before publication. It adds Tree, Avatar, AvatarGroup, Descriptions and List, and improved field status and tooltip behavior. The candidate also adds Grid/GridItem, Toolbar, PageHeader and persistent responsive Layout. GridItem must be placed inside Grid. Use the toolbar's typed commands for roving focus or project native controls. PageHeader back emits an event; the application decides navigation. Layout is a non-modal responsive sidebar; use Drawer for modal behavior. See [Grid](https://velqora-docs.pages.dev/components/grid/), [GridItem](https://velqora-docs.pages.dev/components/grid-item/), [Toolbar](https://velqora-docs.pages.dev/components/toolbar/), [PageHeader](https://velqora-docs.pages.dev/components/page-header/) and [Layout](https://velqora-docs.pages.dev/components/layout/) for the exact defaults and examples.

- Error, hint, pending, warning and help descriptions are linked to fields; preserve external IDs with ariaDescribedBy. Default validation messages appear after editing, blur or actual owning-form submission. Use validationMode="submit" for submit-only rules or "touched" for blur-first behavior. Direct or app-managed forms may bind submitted explicitly. Angular validators own async validation and pending; pending UI does not block editing. A visible invalid border remains distinct from keyboard focus.
- Import VqMenu for action IDs and keyboard commands, VqDrawer for modal logical-side contextual content, VqSegmented for mutually exclusive native radio choices, and VqChips for explicitly committed free-text tags with a typed string-array form value. Menu and Drawer are action/surface controls rather than form value accessors; Segmented and Chips support one direct, reactive, Signal Forms or template-driven binding per instance.
- Use Select and MultiSelect listbox semantics and stable option IDs. Use local ISO date values and data-date for calendar automation; accessible day labels are localized. Chips rejects duplicate/over-limit tags and suppresses rejected draft feedback while unavailable without altering the accepted form value.

The four new families are intentionally scoped: single-level command menus; modal, trigger-operated side sheets; exclusive segmented selection; and explicit tag entry rather than a separate autocomplete or pasted-token parser. Chromium regression coverage is not equivalent to full browser/assistive-technology or Material/NG-ZORRO parity.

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

A trailing inline error glyph replaces the warning glyph when invalid; help remains available inside the field where there is a field surface (or beside a compact check/radio/range group). Set errorIcon, warningIcon or helpIcon to an empty string to hide individual glyphs without suppressing accessible messages. Required labels have a visual mark; error and warning text remain below and linked by aria-describedby. Nonempty malformed email literals show immediately in the default input validation mode; touched/submit/none, untouched empty and form-managed fields retain their own display policies. Email validity follows Angular Validators.email, not mail-server deliverability.

Candidate additions: [Upload](https://velqora-docs.pages.dev/components/upload/) uses caller-owned File/status and no automatic network requests; [Transfer](https://velqora-docs.pages.dev/components/transfer/) keeps explicit checked and target IDs with accessible keyboard controls.
