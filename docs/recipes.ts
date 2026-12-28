export const recipes: Record<
  string,
  { title: string; example: string; desc: string }[]
> = {
  Input: [
    {
      title: "Placeholder and limit",
      example:
        '<vq-input label="Project name" placeholder="Enter a value" [limit]="32" autocomplete="off" hint="Up to 32 characters" />',
      desc: "The browser enforces maxlength while typing. Validate again at submission.",
    },
    {
      title: "Read only",
      example:
        '<vq-input label="Project name" [readOnly]="true" value="Example" />',
      desc: "Read-only fields remain focusable and selectable. Disabled fields skip keyboard focus.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-input label="Project name" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-input label="Project name" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-input label="Project name" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
  ],
  Select: [
    {
      title: "Search and clear",
      example:
        "<vq-select label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\"  [searchable]=\"true\" [clearable]=\"true\" searchPlaceholder=\"Find a city\" placeholder=\"Pick a city\" />",
      desc: "Filter by label or ID. Enter accepts the first enabled result. Escape closes the panel. Filtering keeps existing selections. Clear emits an empty string.",
    },
    {
      title: "Default selection",
      example:
        "<vq-select label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\"  value=\"sg\" [clearable]=\"true\" />",
      desc: "Initialize the model to sg before options arrive. Dubai is disabled. In a form set the initial value on the form itself.",
    },
    {
      title: "Keyboard walkthrough",
      example:
        '<vq-select label="Office" [options]="[{id:\'in\',label:\'Chennai\'},{id:\'sg\',label:\'Singapore\'},{id:\'ae\',label:\'Dubai\',disabled:true}]"  [searchable]="true" [clearable]="true" searchPlaceholder="Find a city" [tabIndex]="0" hint="Tab from search to choices" />',
      desc: "Tab follows document order. Arrow Down focuses the next available option. Use arrows to navigate and Shift+Tab to return. Set tabIndex to -1 to skip the controls in sequential navigation.",
    },
    {
      title: "Loading options",
      example:
        '<vq-select label="Office" [options]="[]" [loading]="true" [searchable]="true" />',
      desc: "Keep search available while waiting for remote data. Subscribe to (searchChange) and cancel stale requests with switchMap.",
    },
    {
      title: "No results",
      example:
        '<vq-select label="Office" [options]="[]" [searchable]="true" emptyText="No offices found" />',
      desc: "Use a separate message for an empty response. Reserve the empty string for clearing.",
    },
    {
      title: "Compact filled",
      example:
        "<vq-select label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\"  density=\"compact\" appearance=\"filled\" hint=\"Compact layout\" />",
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        "<vq-select label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\"  [disabled]=\"true\" hint=\"Editing is locked\" />",
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        "<vq-select label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\"  [required]=\"true\" [invalid]=\"true\" errorText=\"Review this field\" />",
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
  ],
  MultiSelect: [
    {
      title: "Search and clear",
      example:
        '<vq-multi-select label="Office" [options]="[{id:\'in\',label:\'Chennai\'},{id:\'sg\',label:\'Singapore\'},{id:\'ae\',label:\'Dubai\',disabled:true}]"  [searchable]="true" [clearable]="true" searchPlaceholder="Find a city" [bulk]="true" [size]="5" />',
      desc: "Filter by label or ID. Enter accepts the first enabled result. Escape closes the panel. Filtering keeps existing selections. Clear emits an empty array.",
    },
    {
      title: "Default selection",
      example:
        "<vq-multi-select label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\"  [value]=\"['sg']\" [clearable]=\"true\" />",
      desc: "Initialize the model to sg before options arrive. Dubai is disabled. In a form set the initial value on the form itself.",
    },
    {
      title: "Keyboard walkthrough",
      example:
        '<vq-multi-select label="Office" [options]="[{id:\'in\',label:\'Chennai\'},{id:\'sg\',label:\'Singapore\'},{id:\'ae\',label:\'Dubai\',disabled:true}]"  [searchable]="true" [clearable]="true" searchPlaceholder="Find a city" [tabIndex]="0" hint="Tab from search to choices" />',
      desc: "Tab follows document order. Arrow Down focuses the next available option. Use arrows to navigate and Shift+Tab to return. Set tabIndex to -1 to skip the controls in sequential navigation.",
    },
    {
      title: "Loading options",
      example:
        '<vq-multi-select label="Office" [options]="[]" [loading]="true" [searchable]="true" />',
      desc: "Keep search available while waiting for remote data. Subscribe to (searchChange) and cancel stale requests with switchMap.",
    },
    {
      title: "No results",
      example:
        '<vq-multi-select label="Office" [options]="[]" [searchable]="true" emptyText="No offices found" />',
      desc: "Use a separate message for an empty response. Reserve the empty string for clearing.",
    },
    {
      title: "Compact filled",
      example:
        "<vq-multi-select label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\"  density=\"compact\" appearance=\"filled\" hint=\"Compact layout\" />",
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        "<vq-multi-select label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\"  [disabled]=\"true\" hint=\"Editing is locked\" />",
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        "<vq-multi-select label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\"  [required]=\"true\" [invalid]=\"true\" errorText=\"Review this field\" />",
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
  ],
  Radio: [
    {
      title: "Default and disabled choices",
      example:
        "<vq-radio label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\" group=\"office\" value=\"in\" />",
      desc: "Arrow keys move through enabled options. Use a unique group name for each question.",
    },
    {
      title: "Compact filled",
      example:
        "<vq-radio label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\" group=\"office\" density=\"compact\" appearance=\"filled\" hint=\"Compact layout\" />",
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        "<vq-radio label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\" group=\"office\" [disabled]=\"true\" hint=\"Editing is locked\" />",
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        "<vq-radio label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\" group=\"office\" [required]=\"true\" [invalid]=\"true\" errorText=\"Review this field\" />",
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
  ],
  Switch: [
    {
      title: "Enabled by default",
      example:
        '<vq-switch label="Auto deploy" [checked]="true" hint="Press Space to toggle" />',
      desc: "Use checkedChange for explicit updates. Use checked for boolean models.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-switch label="Auto deploy" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-switch label="Auto deploy" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-switch label="Auto deploy" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
  ],
  Checkbox: [
    {
      title: "Enabled by default",
      example:
        '<vq-checkbox label="Send receipt" [checked]="true" hint="Press Space to toggle" />',
      desc: "Use checkedChange for explicit updates. Use checked for boolean models.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-checkbox label="Send receipt" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-checkbox label="Send receipt" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-checkbox label="Send receipt" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
  ],
  Textarea: [
    {
      title: "Placeholder and limit",
      example:
        '<vq-textarea label="Notes" placeholder="Enter a value" [limit]="32" autocomplete="off" hint="Up to 32 characters" />',
      desc: "The browser enforces maxlength while typing. Validate again at submission.",
    },
    {
      title: "Read only",
      example:
        '<vq-textarea label="Notes" [readOnly]="true" value="Example" />',
      desc: "Read-only fields remain focusable and selectable. Disabled fields skip keyboard focus.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-textarea label="Notes" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-textarea label="Notes" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-textarea label="Notes" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
  ],
  Number: [
    {
      title: "Bounds and increments",
      example:
        '<vq-number label="Seats" [minimum]="1" [maximum]="12" [step]="1" [value]="3" />',
      desc: "Native input constraints. Time steps use seconds. These do not replace Angular validators.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-number label="Seats" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-number label="Seats" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-number label="Seats" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
  ],
  Slider: [
    {
      title: "Bounds and increments",
      example:
        '<vq-slider label="Volume" [minimum]="0" [maximum]="50" [step]="5" [value]="20" />',
      desc: "Native input constraints. Time steps use seconds. These do not replace Angular validators.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-slider label="Volume" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-slider label="Volume" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-slider label="Volume" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
  ],
  Date: [
    {
      title: "Bounds and increments",
      example:
        '<vq-date label="Start date" minimum="2027-01-01" maximum="2027-12-31" value="2027-01-15" />',
      desc: "Native input constraints. Time steps use seconds. These do not replace Angular validators.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-date label="Start date" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-date label="Start date" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-date label="Start date" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
  ],
  Time: [
    {
      title: "Bounds and increments",
      example:
        '<vq-time label="Start time" minimum="09:00" maximum="18:00" [step]="900" value="10:30" />',
      desc: "Native input constraints. Time steps use seconds. These do not replace Angular validators.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-time label="Start time" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-time label="Start time" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-time label="Start time" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
  ],
  Color: [
    {
      title: "Brand accent",
      example: '<vq-color label="Accent" value="#128056" />',
      desc: "Open the native picker and select a six-digit RGB color.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-color label="Accent" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-color label="Accent" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-color label="Accent" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
  ],
  Password: [
    {
      title: "Placeholder and limit",
      example:
        '<vq-password label="Password" placeholder="Enter a value" [limit]="32" autocomplete="off" hint="Up to 32 characters" />',
      desc: "The browser enforces maxlength while typing. Validate again at submission.",
    },
    {
      title: "Read only",
      example:
        '<vq-password label="Password" [readOnly]="true" value="Example" />',
      desc: "Read-only fields remain focusable and selectable. Disabled fields skip keyboard focus.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-password label="Password" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-password label="Password" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-password label="Password" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
  ],
  Email: [
    {
      title: "Placeholder and limit",
      example:
        '<vq-email label="Work email" placeholder="Enter a value" [limit]="32" autocomplete="off" hint="Up to 32 characters" />',
      desc: "The browser enforces maxlength while typing. Validate again at submission.",
    },
    {
      title: "Read only",
      example:
        '<vq-email label="Work email" [readOnly]="true" value="Example" />',
      desc: "Read-only fields remain focusable and selectable. Disabled fields skip keyboard focus.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-email label="Work email" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-email label="Work email" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-email label="Work email" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
  ],
  Search: [
    {
      title: "Placeholder and limit",
      example:
        '<vq-search label="Search projects" placeholder="Enter a value" [limit]="32" autocomplete="off" hint="Up to 32 characters" />',
      desc: "The browser enforces maxlength while typing. Validate again at submission.",
    },
    {
      title: "Read only",
      example:
        '<vq-search label="Search projects" [readOnly]="true" value="Example" />',
      desc: "Read-only fields remain focusable and selectable. Disabled fields skip keyboard focus.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-search label="Search projects" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-search label="Search projects" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-search label="Search projects" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
  ],
  Tel: [
    {
      title: "Placeholder and limit",
      example:
        '<vq-tel label="Phone" placeholder="Enter a value" [limit]="32" autocomplete="off" hint="Up to 32 characters" />',
      desc: "The browser enforces maxlength while typing. Validate again at submission.",
    },
    {
      title: "Read only",
      example: '<vq-tel label="Phone" [readOnly]="true" value="Example" />',
      desc: "Read-only fields remain focusable and selectable. Disabled fields skip keyboard focus.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-tel label="Phone" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-tel label="Phone" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-tel label="Phone" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
  ],
  Url: [
    {
      title: "Placeholder and limit",
      example:
        '<vq-url label="Website" placeholder="Enter a value" [limit]="32" autocomplete="off" hint="Up to 32 characters" />',
      desc: "The browser enforces maxlength while typing. Validate again at submission.",
    },
    {
      title: "Read only",
      example: '<vq-url label="Website" [readOnly]="true" value="Example" />',
      desc: "Read-only fields remain focusable and selectable. Disabled fields skip keyboard focus.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-url label="Website" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-url label="Website" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-url label="Website" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
  ],
  Month: [
    {
      title: "Bounds and increments",
      example:
        '<vq-month label="Billing month" minimum="2027-01" maximum="2027-12" value="2027-04" />',
      desc: "Native input constraints. Time steps use seconds. These do not replace Angular validators.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-month label="Billing month" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-month label="Billing month" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-month label="Billing month" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
  ],
  Button: [
    {
      title: "Custom settings",
      example:
        '<vq-button variant="outline" [danger]="true" [block]="true" size="large">Review</vq-button>',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Outline",
      example: '<vq-button variant="outline">Review</vq-button>',
      desc: "Use for a secondary action.",
    },
    {
      title: "Pending",
      example:
        '<vq-button [busy]="true" busyText="Saving\u2026">Save</vq-button>',
      desc: "Pending actions block additional presses.",
    },
    {
      title: "Disabled",
      example: '<vq-button [disabled]="true">Continue</vq-button>',
      desc: "Disable until prerequisites are met.",
    },
    {
      title: "Leading icon",
      example: '<vq-button icon="＋" shape="pill">Add item</vq-button>',
      desc: "Use text glyphs or project SVG with vqStart or vqEnd.",
    },
    {
      title: "Icon only",
      example:
        '<vq-button icon="✕" [iconOnly]="true" ariaLabel="Close" variant="soft" shape="pill" />',
      desc: "Supply ariaLabel when omitting button text.",
    },
    {
      title: "Trailing icon",
      example:
        '<vq-button icon="→" iconPosition="end" variant="outline">Next</vq-button>',
      desc: "Use iconPosition to place the glyph after the text.",
    },
  ],
  Accordion: [
    {
      title: "Expand and collapse",
      example:
        '<vq-accordion title="Shipping" [open]="true" group="shipping">Ships within 24 hours.</vq-accordion>',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Initially open",
      example:
        '<vq-accordion title="Shipping" [open]="true">Ships within 24 hours.</vq-accordion>',
      desc: "Use openChange to observe toggles.",
    },
    {
      title: "Grouped panels",
      example:
        '<vq-accordion title="Delivery" group="orders">Standard shipping</vq-accordion><vq-accordion title="Returns" group="orders">Within 30 days</vq-accordion>',
      desc: "Only one named panel stays open in supporting browsers.",
    },
  ],
  Table: [
    {
      title: "Custom settings",
      example:
        "<vq-table caption=\"Cities\" [searchable]=\"true\" [columns]=\"['City','Seats']\" [rows]=\"[{id:'a',City:'Chennai',Seats:12},{id:'b',City:'Dubai',Seats:3}]\"  [pageSize]=\"1\" />",
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Filter and sort",
      example:
        "<vq-table caption=\"Cities\" [searchable]=\"true\" [columns]=\"['City','Seats']\" [rows]=\"[{id:'a',City:'Chennai',Seats:12},{id:'b',City:'Dubai',Seats:3}]\"  />",
      desc: "Filter across displayed columns. Sorting keeps the original rows intact.",
    },
    {
      title: "Empty state",
      example:
        '<vq-table caption="Orders" [columns]="[\'Order\']" [rows]="[]" emptyText="No open orders"  />',
      desc: "Customize the empty row for the current filter.",
    },
  ],
  Dialog: [
    {
      title: "Custom settings",
      example:
        '<vq-dialog trigger="Inspect" title="Build report" closeLabel="Done"><strong>12 checks passed</strong></vq-dialog>',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Project details",
      example:
        '<vq-dialog trigger="Inspect" title="Build report"><strong>12 checks passed</strong></vq-dialog>',
      desc: "Escape closes the modal and restores focus.",
    },
    {
      title: "Long content",
      example:
        '<vq-dialog trigger="Read policy" title="Policy"><p>Read before continuing.</p><p>Changes apply to this workspace.</p></vq-dialog>',
      desc: "Use closed to reset transient state.",
    },
    {
      title: "Confirm action",
      example:
        '<vq-dialog trigger="Publish" title="Publish changes?" width="26rem" closeLabel="Cancel" confirmLabel="Publish" [backdropCloses]="true">All team members will see the update.</vq-dialog>',
      desc: "Listen for confirmed. Add vqHeader and vqFooter attributes to projected elements for extra controls.",
    },
  ],
  Pagination: [
    {
      title: "Custom settings",
      example:
        '<vq-pagination [page]="3" [pages]="5" backLabel="Earlier" nextLabel="Later" />',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Middle page",
      example: '<vq-pagination [page]="3" [pages]="5" />',
      desc: "Use pageChange to fetch the next slice.",
    },
    {
      title: "Single page",
      example: '<vq-pagination [pages]="1" />',
      desc: "Both navigation buttons are disabled.",
    },
  ],
  Card: [
    {
      title: "Custom settings",
      example:
        '<vq-card title="Seats" [raised]="true" subtitle="Current availability"><strong>24 available</strong></vq-card>',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Summary",
      example: '<vq-card title="Seats"><strong>24 available</strong></vq-card>',
      desc: "Project structured content.",
    },
    {
      title: "With action",
      example:
        '<vq-card title="Resources"><a href="#Table">Explore tables</a></vq-card>',
      desc: "Use a link for navigation.",
    },
  ],
  Badge: [
    {
      title: "Custom settings",
      example:
        '<vq-badge style="--vq-accent:#14805b" [square]="true" tone="#147551">Ready</vq-badge>',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Success",
      example: '<vq-badge style="--vq-accent:#14805b">Ready</vq-badge>',
      desc: "Pair color with a status.",
    },
    {
      title: "Count",
      example: "<vq-badge >12 unread</vq-badge>",
      desc: "Use a descriptive count.",
    },
  ],
  Alert: [
    {
      title: "Custom settings",
      example:
        '<vq-alert style="--vq-accent:#cc7814" [urgent]="true" [dismissible]="true">Changes are unsaved.</vq-alert>',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Warning",
      example:
        '<vq-alert style="--vq-accent:#cc7814">Changes are unsaved.</vq-alert>',
      desc: "Text provides meaning without relying on color.",
    },
    {
      title: "Recovery",
      example: '<vq-alert ><a href="#Input">Check the input</a></vq-alert>',
      desc: "Provide an actionable recovery path.",
    },
    {
      title: "Error",
      example:
        '<vq-alert severity="error" heading="Error" [dismissible]="true">Upload failed. Check your connection.</vq-alert>',
      desc: "Uses the assertive alert role.",
    },
    {
      title: "Warning",
      example:
        '<vq-alert severity="warning" heading="Warning" [dismissible]="true">Only two seats remain.</vq-alert>',
      desc: "Use for a potential problem.",
    },
    {
      title: "Info",
      example:
        '<vq-alert severity="info" heading="Info" [dismissible]="true">Your draft is private.</vq-alert>',
      desc: "A polite status update.",
    },
    {
      title: "Attention",
      example:
        '<vq-alert severity="attention" heading="Attention" [dismissible]="true">Review your billing address.</vq-alert>',
      desc: "Highlight a pending task.",
    },
    {
      title: "Success",
      example:
        '<vq-alert severity="success" heading="Success" [dismissible]="true">Your changes are live.</vq-alert>',
      desc: "Confirm a completed action.",
    },
    {
      title: "Neutral",
      example:
        '<vq-alert severity="neutral" heading="Neutral" [dismissible]="true">No recent activity.</vq-alert>',
      desc: "Use for low priority notices.",
    },
    {
      title: "Custom action",
      example:
        '<vq-alert severity="custom" tone="#986410" action="Retry">Waiting for a connection.</vq-alert>',
      desc: "Bind (actionPressed) to a retry handler. Control dismissal with [(visible)].",
    },
  ],
  Progress: [
    {
      title: "Custom settings",
      example:
        '<vq-progress label="Connecting" [maximum]="200" [value]="50" />',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Indeterminate",
      example: '<vq-progress label="Connecting" />',
      desc: "Omit value until a total exists.",
    },
    {
      title: "Complete",
      example: '<vq-progress label="Complete" [value]="100" />',
      desc: "The scale ends at 100.",
    },
    {
      title: "Completion text",
      example:
        '<vq-progress label="Deployment" [value]="100" completeText="Published" tone="#12805b"/>',
      desc: "Use completeText at maximum or disable showValue for a track alone.",
    },
  ],
  Meter: [
    {
      title: "Custom settings",
      example:
        '<vq-meter label="Storage" [value]="10" [maximum]="120" [low]="20" [high]="90" [optimum]="60" />',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Low usage",
      example: '<vq-meter label="Storage" [value]="10" />',
      desc: "Measure an existing quantity.",
    },
    {
      title: "Nearly full",
      example: '<vq-meter label="Capacity" [value]="94" />',
      desc: "Include a visible description for important thresholds.",
    },
    {
      title: "Storage units",
      example:
        '<vq-meter label="Storage" [value]="74" [maximum]="128" unit="GB" tone="#0c897d"/>',
      desc: "Use unit for the readout and showScale for range labels.",
    },
  ],
  Spinner: [
    {
      title: "Custom settings",
      example:
        '<vq-spinner label="Uploading" style="--vq-accent:#128056" [size]="24" [duration]="1400" />',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Uploading",
      example: '<vq-spinner label="Uploading" style="--vq-accent:#128056" />',
      desc: "Supply an accessible status label.",
    },
    {
      title: "Large",
      example: '<vq-spinner label="Refreshing" style="font-size:26px" />',
      desc: "The indicator follows the font size.",
    },
  ],
  Divider: [
    {
      title: "Custom settings",
      example:
        '<vq-divider style="--vq-border:#babbd8" pattern="dashed" [weight]="2" />',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Subtle",
      example: '<vq-divider style="--vq-border:#babbd8" />',
      desc: "Adjust the separating line.",
    },
    {
      title: "High contrast",
      example: '<vq-divider style="--vq-border:#6655e0" />',
      desc: "Use between distinct groups.",
    },
  ],
  Kbd: [
    {
      title: "Custom settings",
      example:
        '<vq-kbd  description="Command menu" [scale]="1.25">\u2318 + K</vq-kbd>',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Mac shortcut",
      example: "<vq-kbd >\u2318 + K</vq-kbd>",
      desc: "Use platform-specific labels.",
    },
    {
      title: "Escape",
      example: "<vq-kbd >Esc</vq-kbd>",
      desc: "A key hint does not register a listener.",
    },
  ],
  Tooltip: [
    {
      title: "Top",
      example:
        '<vq-tooltip text="Anyone with this link can read the file">Sharing</vq-tooltip>',
      desc: "The trigger references its description with aria-describedby.",
    },
    {
      title: "Bottom",
      example:
        '<vq-tooltip position="bottom" text="Updated every hour">Last update</vq-tooltip>',
      desc: "Choose bottom near the top edge.",
    },
  ],
  Tabs: [
    {
      title: "Line",
      example:
        "<vq-tabs [items]=\"[{label:'Profile',content:'Edit your personal details.'},{label:'Team',content:'Invite a teammate.'},{label:'Review',content:'Check your settings.'}]\" />",
      desc: "Give each tab set a distinct label.",
    },
    {
      title: "Pill",
      example:
        "<vq-tabs variant=\"pill\" [selected]=\"1\" [items]=\"[{label:'Profile',content:'Edit your personal details.'},{label:'Team',content:'Invite a teammate.'},{label:'Review',content:'Check your settings.'}]\" />",
      desc: "Start on the second tab.",
    },
    {
      title: "Template",
      example:
        "<ng-template #settings><strong>Team settings</strong></ng-template><vq-tabs [items]=\"[{label:'Manage',content:settings},{label:'Billing',content:'Unavailable',disabled:true}]\"/>",
      desc: "Pass a local template reference for rich content. Disabled tabs are skipped.",
    },
  ],
  Stepper: [
    {
      title: "Linear",
      example:
        "<vq-stepper [items]=\"[{label:'Profile',content:'Edit your personal details.'},{label:'Team',content:'Invite a teammate.'},{label:'Review',content:'Check your settings.'}]\" />",
      desc: "Next moves forward. Back returns to a completed step.",
    },
    {
      title: "Free navigation",
      example:
        "<vq-stepper [linear]=\"false\" finishLabel=\"Publish\" [items]=\"[{label:'Profile',content:'Edit your personal details.'},{label:'Team',content:'Invite a teammate.'},{label:'Review',content:'Check your settings.'}]\" />",
      desc: "Allow direct navigation between steps.",
    },
    {
      title: "Blocked",
      example:
        "<vq-stepper [blocked]=\"true\" [items]=\"[{label:'Profile',content:'Edit your personal details.'},{label:'Team',content:'Invite a teammate.'},{label:'Review',content:'Check your settings.'}]\" />",
      desc: "A blocked step prevents forward movement.",
    },
  ],
  SnackBar: [
    {
      title: "Timed",
      example:
        '<button type="button" (click)="bar.open.set(true)">Show notification</button><vq-snack-bar #bar message="Draft saved" action="Undo" [duration]="6000"/>',
      desc: "Timeout is in milliseconds.",
    },
    {
      title: "Persistent",
      example:
        '<button type="button" (click)="bar.open.set(true)">Show notification</button><vq-snack-bar #bar message="Draft saved" position="top" [duration]="0"/>',
      desc: "Duration zero keeps the message visible until dismissed.",
    },
  ],
  Breadcrumb: [
    {
      title: "Custom settings",
      example:
        '<vq-breadcrumb  label="Page trail" [gap]="5"><a href="#Card">Catalog</a> / <span aria-current="page">Details</span></vq-breadcrumb>',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Two levels",
      example:
        '<vq-breadcrumb ><a href="#Card">Catalog</a> / <span aria-current="page">Details</span></vq-breadcrumb>',
      desc: "Mark the current item.",
    },
    {
      title: "Three levels",
      example:
        '<vq-breadcrumb ><a href="#Input">Forms</a> / <a href="#Select">Choice</a> / <span aria-current="page">Multiple</span></vq-breadcrumb>',
      desc: "Keep intermediate destinations navigable.",
    },
  ],
};
export const api: Record<string, string[]> = {
  Input: [
    "label = input.required<string>();",
    "disabled = input(false);",
    "required = input(false);",
    "invalid = input(false);",
    "touch = output<void>();",
    'density=input<"compact"|"regular"|"large">("regular");',
    'appearance=input<"outline"|"filled">("outline");',
    "tabIndex = input(0);",
    'hint = input("");',
    'errorText = input("");',
    'placeholder=input("");',
    "readOnly=input(false);",
    "limit=input<number>();",
    "autocomplete=input<string>();",
    'value = model<string>("");',
  ],
  Select: [
    "label = input.required<string>();",
    "disabled = input(false);",
    "required = input(false);",
    "invalid = input(false);",
    "touch = output<void>();",
    'density=input<"compact"|"regular"|"large">("regular");',
    'appearance=input<"outline"|"filled">("outline");',
    "tabIndex = input(0);",
    'hint = input("");',
    'errorText = input("");',
    'value = model<string>("");',
    "searchable=input(false);",
    "clearable=input(false);",
    "loading=input(false);",
    "searchPlaceholder=input('Search\u2026');",
    "emptyText=input('No matches');",
    "searchChange=output<string>();",
    "cleared=output<void>();",
    "placeholder=input('Choose\u2026');",
    "options = input.required<readonly VqOption[]>();",
  ],
  MultiSelect: [
    "label = input.required<string>();",
    "disabled = input(false);",
    "required = input(false);",
    "invalid = input(false);",
    "touch = output<void>();",
    'density=input<"compact"|"regular"|"large">("regular");',
    'appearance=input<"outline"|"filled">("outline");',
    "tabIndex = input(0);",
    'hint = input("");',
    'errorText = input("");',
    "value = model<string[]>([]);",
    "searchable=input(false);",
    "clearable=input(false);",
    "loading=input(false);",
    "searchPlaceholder=input('Search\u2026');",
    "emptyText=input('No matches');",
    "searchChange=output<string>();",
    "cleared=output<void>();",
    "size=input(4);",
    "bulk=input(false);",
    "options = input.required<readonly VqOption[]>();",
  ],
  Radio: [
    "label = input.required<string>();",
    "disabled = input(false);",
    "required = input(false);",
    "invalid = input(false);",
    "touch = output<void>();",
    'density=input<"compact"|"regular"|"large">("regular");',
    'appearance=input<"outline"|"filled">("outline");',
    "tabIndex = input(0);",
    'hint = input("");',
    'errorText = input("");',
    'value = model<string>("");',
    "options = input.required<readonly VqOption[]>();",
    "group = input.required<string>();",
  ],
  Switch: [
    "label = input.required<string>();",
    "disabled = input(false);",
    "required = input(false);",
    "invalid = input(false);",
    "touch = output<void>();",
    'density=input<"compact"|"regular"|"large">("regular");',
    'appearance=input<"outline"|"filled">("outline");',
    "tabIndex = input(0);",
    'hint = input("");',
    'errorText = input("");',
    "checked = model<boolean>(false);",
  ],
  Checkbox: [
    "label = input.required<string>();",
    "disabled = input(false);",
    "required = input(false);",
    "invalid = input(false);",
    "touch = output<void>();",
    'density=input<"compact"|"regular"|"large">("regular");',
    'appearance=input<"outline"|"filled">("outline");',
    "tabIndex = input(0);",
    'hint = input("");',
    'errorText = input("");',
    "checked = model<boolean>(false);",
  ],
  Textarea: [
    "label = input.required<string>();",
    "disabled = input(false);",
    "required = input(false);",
    "invalid = input(false);",
    "touch = output<void>();",
    'density=input<"compact"|"regular"|"large">("regular");',
    'appearance=input<"outline"|"filled">("outline");',
    "tabIndex = input(0);",
    'hint = input("");',
    'errorText = input("");',
    'placeholder=input("");',
    "readOnly=input(false);",
    "limit=input<number>();",
    "autocomplete=input<string>();",
    'value = model<string>("");',
  ],
  Number: [
    "label = input.required<string>();",
    "disabled = input(false);",
    "required = input(false);",
    "invalid = input(false);",
    "touch = output<void>();",
    'density=input<"compact"|"regular"|"large">("regular");',
    'appearance=input<"outline"|"filled">("outline");',
    "tabIndex = input(0);",
    'hint = input("");',
    'errorText = input("");',
    "minimum=input<number|string>();",
    "maximum=input<number|string>();",
    "step=input<number>();",
    "value = model<number | null>(null);",
  ],
  Slider: [
    "label = input.required<string>();",
    "disabled = input(false);",
    "required = input(false);",
    "invalid = input(false);",
    "touch = output<void>();",
    'density=input<"compact"|"regular"|"large">("regular");',
    'appearance=input<"outline"|"filled">("outline");',
    "tabIndex = input(0);",
    'hint = input("");',
    'errorText = input("");',
    "minimum=input<number|string>();",
    "maximum=input<number|string>();",
    "step=input<number>();",
    "value = model<number>(0);",
  ],
  Date: [
    "label = input.required<string>();",
    "disabled = input(false);",
    "required = input(false);",
    "invalid = input(false);",
    "touch = output<void>();",
    'density=input<"compact"|"regular"|"large">("regular");',
    'appearance=input<"outline"|"filled">("outline");',
    "tabIndex = input(0);",
    'hint = input("");',
    'errorText = input("");',
    "minimum=input<number|string>();",
    "maximum=input<number|string>();",
    "step=input<number>();",
    'value = model<string>("");',
  ],
  Time: [
    "label = input.required<string>();",
    "disabled = input(false);",
    "required = input(false);",
    "invalid = input(false);",
    "touch = output<void>();",
    'density=input<"compact"|"regular"|"large">("regular");',
    'appearance=input<"outline"|"filled">("outline");',
    "tabIndex = input(0);",
    'hint = input("");',
    'errorText = input("");',
    "minimum=input<number|string>();",
    "maximum=input<number|string>();",
    "step=input<number>();",
    'value = model<string>("");',
  ],
  Color: [
    "label = input.required<string>();",
    "disabled = input(false);",
    "required = input(false);",
    "invalid = input(false);",
    "touch = output<void>();",
    'density=input<"compact"|"regular"|"large">("regular");',
    'appearance=input<"outline"|"filled">("outline");',
    "tabIndex = input(0);",
    'hint = input("");',
    'errorText = input("");',
    'value = model<string>("");',
  ],
  Password: [
    "label = input.required<string>();",
    "disabled = input(false);",
    "required = input(false);",
    "invalid = input(false);",
    "touch = output<void>();",
    'density=input<"compact"|"regular"|"large">("regular");',
    'appearance=input<"outline"|"filled">("outline");',
    "tabIndex = input(0);",
    'hint = input("");',
    'errorText = input("");',
    'placeholder=input("");',
    "readOnly=input(false);",
    "limit=input<number>();",
    "autocomplete=input<string>();",
    'value = model<string>("");',
  ],
  Email: [
    "label = input.required<string>();",
    "disabled = input(false);",
    "required = input(false);",
    "invalid = input(false);",
    "touch = output<void>();",
    'density=input<"compact"|"regular"|"large">("regular");',
    'appearance=input<"outline"|"filled">("outline");',
    "tabIndex = input(0);",
    'hint = input("");',
    'errorText = input("");',
    'placeholder=input("");',
    "readOnly=input(false);",
    "limit=input<number>();",
    "autocomplete=input<string>();",
    'value = model<string>("");',
  ],
  Search: [
    "label = input.required<string>();",
    "disabled = input(false);",
    "required = input(false);",
    "invalid = input(false);",
    "touch = output<void>();",
    'density=input<"compact"|"regular"|"large">("regular");',
    'appearance=input<"outline"|"filled">("outline");',
    "tabIndex = input(0);",
    'hint = input("");',
    'errorText = input("");',
    'placeholder=input("");',
    "readOnly=input(false);",
    "limit=input<number>();",
    "autocomplete=input<string>();",
    'value = model<string>("");',
  ],
  Tel: [
    "label = input.required<string>();",
    "disabled = input(false);",
    "required = input(false);",
    "invalid = input(false);",
    "touch = output<void>();",
    'density=input<"compact"|"regular"|"large">("regular");',
    'appearance=input<"outline"|"filled">("outline");',
    "tabIndex = input(0);",
    'hint = input("");',
    'errorText = input("");',
    'placeholder=input("");',
    "readOnly=input(false);",
    "limit=input<number>();",
    "autocomplete=input<string>();",
    'value = model<string>("");',
  ],
  Url: [
    "label = input.required<string>();",
    "disabled = input(false);",
    "required = input(false);",
    "invalid = input(false);",
    "touch = output<void>();",
    'density=input<"compact"|"regular"|"large">("regular");',
    'appearance=input<"outline"|"filled">("outline");',
    "tabIndex = input(0);",
    'hint = input("");',
    'errorText = input("");',
    'placeholder=input("");',
    "readOnly=input(false);",
    "limit=input<number>();",
    "autocomplete=input<string>();",
    'value = model<string>("");',
  ],
  Month: [
    "label = input.required<string>();",
    "disabled = input(false);",
    "required = input(false);",
    "invalid = input(false);",
    "touch = output<void>();",
    'density=input<"compact"|"regular"|"large">("regular");',
    'appearance=input<"outline"|"filled">("outline");',
    "tabIndex = input(0);",
    'hint = input("");',
    'errorText = input("");',
    "minimum=input<number|string>();",
    "maximum=input<number|string>();",
    "step=input<number>();",
    'value = model<string>("");',
  ],
  Button: [
    'type = input<"button" | "submit" | "reset">("button");',
    "disabled = input(false);",
    "block=input(false);",
    "danger=input(false);",
    'size=input<"small"|"medium"|"large">("medium");',
    "busy=input(false);",
    'busyText=input("Working\u2026");',
    'variant=input<"solid"|"outline"|"quiet">("solid");',
    "pressed = output<MouseEvent>();",
  ],
  Accordion: [
    "title = input.required<string>();",
    "disabled=input(false);",
    "open = model(false);",
    "group = input<string>();",
  ],
  Table: [
    "searchable=input(false);",
    'filterText=model("");',
    'emptyText=input("No records");',
    "pageSize=input(0);",
    "page=model(1);",
    "caption = input.required<string>();",
    "columns = input.required<readonly string[]>();",
    "rows = input.required<readonly ({ id: string } & Record<string, unknown>)[]>();",
  ],
  Dialog: [
    "title = input.required<string>();",
    'closeLabel=input("Close");',
    "disabled=input(false);",
    "opened=output<void>();",
    "trigger = input.required<string>();",
    "closed = output<void>();",
  ],
  Pagination: [
    "disabled=input(false);",
    'backLabel=input("Back");',
    'nextLabel=input("Next");',
    "page = model(1);",
    "pages = input.required<number>();",
  ],
  Card: [
    "raised=input(false);",
    'subtitle=input("");',
    "title = input.required<string>();",
  ],
  Badge: ['tone=input("");', "square=input(false);"],
  Alert: [
    "visible=model(true);",
    "urgent=input(false);",
    "dismissible=input(false);",
  ],
  Progress: [
    "maximum=input(100);",
    "label = input.required<string>();",
    "value = input<number>();",
  ],
  Meter: [
    "maximum=input(100);",
    "minimum=input(0);",
    "low=input<number>();",
    "high=input<number>();",
    "optimum=input<number>();",
    "label = input.required<string>();",
    "value = input.required<number>();",
  ],
  Spinner: [
    "size=input(16);",
    "duration=input(900);",
    "label = input.required<string>();",
  ],
  Divider: [
    'pattern=input<"solid"|"dotted"|"dashed">("solid");',
    "weight=input(1);",
  ],
  Kbd: ["description=input<string>();", "scale=input(1);"],
  Breadcrumb: ['label=input("Breadcrumb");', "gap=input(12);"],
};
