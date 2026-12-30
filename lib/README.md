# Velqora UI

Standalone Angular controls for Angular 22.3 and RxJS 7.8. Supports signals, variables, template-driven forms, reactive forms and Signal Forms.

[Interactive examples](https://velqora-docs.pages.dev) · [Component guides](https://velqora-docs.pages.dev/components/) · [Release notes](https://velqora-docs.pages.dev/release-notes/) · [Source and usage](https://github.com/askarthemasss/velqora-ui) · [Report an issue](https://github.com/askarthemasss/velqora-ui/issues)

The host application supplies compatible matching Angular core, common and forms packages and RxJS; these intentional peer dependencies are not bundled private Angular copies. Use `npm ls velqora-ui @angular/core @angular/common @angular/forms rxjs` in the consuming application to verify resolution.

Import individual components from `velqora-ui`. Use `[(value)]` for direct bindings or `[(checked)]` for boolean controls. Use only one binding strategy per control.

Schema-driven `readonly` and explicit `[readOnly]` prevent changes while preserving model-to-view updates. `focusBoundControl()` targets the inner field. Date and Time default to a custom picker and ISO local text editor, including second-precision time when needed; choose `pickerMode="native"` explicitly to use the native picker instead. Invalid custom drafts preserve the committed model and report `vqPickerValue` through Angular CVA validation. Lowercase `tabindex` or camel-case `tabIndex` forwards to the real field and its suffix actions; negative values remove sequential focus but retain programmatic focus. The table normalizes externally supplied paging values without emitting corrections, and resets sorting when a sorted column disappears.

Password masking is restored when its visibility control is removed. Unrecognized international calling codes are preserved until corrected, rather than guessed. Nested picker Escape closes just the picker first. Select, MultiSelect, Date and Time open anchored overlays rather than shifting the surrounding layout. On browsers supporting the Popover API, panels use the top layer to avoid ancestor clipping, follow the field and flip above when needed. Tabs and Stepper synchronize the effective bound selection when the supplied model or items change; `-1` means no enabled item.

Field labels are optional, but each control still needs an accessible name supplied by a visible label, ariaLabel, or ariaLabelledBy. The form owns business-rule validation. Shared optional width, height (minimum height), radius, color, density, appearance and controlClass inputs style one instance. hint/errorText render validation guidance; warningText and warningIcon show a nonblocking warning; helpText or tooltip and helpIcon supply contextual assistance. Direct model changes and the accepted-user-change committed output are separate from programmatic form writes. Do not mix binding strategies.

Radio defaults to plain borderless choices, with radioStyle="boxed" opt-in. Checkbox/Switch can omit the visible label, and MultiSelect options/chip appearance and summary are configurable. Time defaults to sliders (pickerVariant="slider"); opt into the previous scrolling wheel with pickerVariant="wheel", compact dropdowns with pickerVariant="list", or into native mode with pickerMode="native". Number supports format="percent" with optional precision, bounds, step and accessible unit. Local validation feedback supports validationMode, validationMessages and validateValue; business rules and submitted values still require application/server verification. Date/Time panels support optional panelClass, panelWidth (pixels) and projected vq-picker-icon. The studio provides a complete standalone example, scoped CSS and generated API table for each component. Use the published package for stable APIs or the separately labelled candidate archive for new pre-release examples.

For themed applications set the ancestor's `color-scheme`; the library separates the action fill from readable accent text. Customize text with `--vq-error-text`, `--vq-accent-text`, `--vq-badge-text` and `--vq-card-subtitle` as needed and test contrast for any custom palette.

Licensed under MIT. See LICENSE.
