# Velqora UI

Standalone Angular controls for Angular 22.3 and RxJS 7.8. Supports signals, variables, template-driven forms, reactive forms and Signal Forms.

[Interactive examples](https://velqora-docs.vercel.app) · [Source and usage](https://github.com/askarthemasss/velqora-ui) · [Report an issue](https://github.com/askarthemasss/velqora-ui/issues)

Import individual components from `velqora-ui`. Use `[(value)]` for direct bindings or `[(checked)]` for boolean controls. Use only one binding strategy per control.

Schema-driven `readonly` and explicit `[readOnly]` prevent changes while preserving model-to-view updates. `focusBoundControl()` targets the inner field. Unrepresentable second-precision step grids use the native time input. Lowercase `tabindex` or camel-case `tabIndex` forwards to the real field and its suffix actions; negative values remove sequential focus but retain programmatic focus. The table normalizes externally supplied paging values without emitting corrections, and resets sorting when a sorted column disappears.

Password masking is restored when its visibility control is removed. Unrecognized international calling codes are preserved until corrected, rather than guessed. Nested picker Escape closes just the picker first. Select, MultiSelect, Date and Time open anchored overlays rather than shifting the surrounding layout. On browsers supporting the Popover API, panels use the top layer to avoid ancestor clipping, follow the field and flip above when needed. Tabs and Stepper synchronize the effective bound selection when the supplied model or items change; `-1` means no enabled item.

For themed applications set the ancestor's `color-scheme`; the library separates the action fill from readable accent text. Customize text with `--vq-error-text`, `--vq-accent-text`, `--vq-badge-text` and `--vq-card-subtitle` as needed and test contrast for any custom palette.

Licensed under MIT. See LICENSE.
