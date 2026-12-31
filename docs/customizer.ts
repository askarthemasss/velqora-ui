import {
  Component,
  ComponentRef,
  effect,
  input,
  signal,
  computed,
  untracked,
  viewChild,
  ViewContainerRef,
  reflectComponentType,
  type Type,
  OnInit,
} from "@angular/core";
import { DOCUMENT } from "@angular/common";
import { inject } from "@angular/core";
import {
  VqInput,
  VqSelect,
  VqMultiSelect,
  VqRadio,
  VqSwitch,
  VqCheckbox,
  VqTextarea,
  VqNumber,
  VqSlider,
  VqDate,
  VqTime,
  VqColor,
  VqPassword,
  VqEmail,
  VqSearch,
  VqTel,
  VqUrl,
  VqMonth,
  VqButton,
  VqAccordion,
  VqTable,
  VqDialog,
  VqPagination,
  VqCard,
  VqBadge,
  VqAlert,
  VqProgress,
  VqMeter,
  VqSpinner,
  VqDivider,
  VqKbd,
  VqBreadcrumb,
  VqTooltip,
  VqTabs,
  VqStepper,
  VqSnackBar,
  VqSkeleton,
  VqEmpty,
  VqTooltipDirective,
  VqAutocomplete,
} from "velqora-ui";
import { api } from "./api";
import {
  seeds,
  describeFields,
  componentMarkup,
  standaloneExample,
  validJson,
  type Literal,
  type Inputs,
  type Field,
} from "./live-code";

const components: Record<string, Type<unknown>> = {
  Input: VqInput,
  Select: VqSelect,
  MultiSelect: VqMultiSelect,
  Radio: VqRadio,
  Switch: VqSwitch,
  Checkbox: VqCheckbox,
  Textarea: VqTextarea,
  Number: VqNumber,
  Slider: VqSlider,
  Date: VqDate,
  Time: VqTime,
  Color: VqColor,
  Password: VqPassword,
  Email: VqEmail,
  Search: VqSearch,
  Tel: VqTel,
  Url: VqUrl,
  Month: VqMonth,
  Button: VqButton,
  Accordion: VqAccordion,
  Table: VqTable,
  Dialog: VqDialog,
  Pagination: VqPagination,
  Card: VqCard,
  Badge: VqBadge,
  Alert: VqAlert,
  Progress: VqProgress,
  Meter: VqMeter,
  Spinner: VqSpinner,
  Divider: VqDivider,
  Kbd: VqKbd,
  Breadcrumb: VqBreadcrumb,
  Tooltip: VqTooltip,
  Tabs: VqTabs,
  Stepper: VqStepper,
  SnackBar: VqSnackBar,
  Skeleton: VqSkeleton,
  Empty: VqEmpty,
  Autocomplete: VqAutocomplete,
};

@Component({
  selector: "studio-customizer",
  imports: [VqTooltipDirective],
  template: `
    <section class="builder" aria-label="Interactive component customizer">
      <div class="builder-head">
        <div>
          <small>INTERACTIVE CUSTOMIZER</small>
          <h2>Configure and copy</h2>
          <p>
            Set input values, try the result, then copy the matching Angular
            template. Omitted inputs keep the library defaults.
          </p>
        </div>
        <button type="button" class="secondary" (click)="reset()">
          Reset customization
        </button>
      </div>
      <div class="builder-grid">
        <div class="builder-preview">
          <p class="eyebrow">LIVE COMPONENT</p>
          <div class="builder-stage">
            @if (name() === "TooltipDirective") {
              <button
                type="button"
                [vqTooltip]="text('vqTooltip')"
                [vqTooltipDisabled]="config().vqTooltipDisabled === true"
                [vqTooltipPosition]="tooltipPosition()"
              >
                Export
              </button>
            } @else {
              <ng-container #mount></ng-container>
            }
            @if (name() === "SnackBar") {
              <button
                type="button"
                class="secondary"
                (click)="set('open', true)"
              >
                Show notification
              </button>
            }
          </div>
          @if (events().length) {
            <label class="event-control"
              >Add an event binding (optional)
              <select
                [value]="event()"
                (change)="event.set($any($event.target).value)"
              >
                <option value="">No event binding</option>
                @for (e of events(); track e) {
                  <option [value]="e">{{ e }}</option>
                }
              </select></label
            >
            @if (latestEvent()) {
              <p role="status" class="event-message">
                Last event: {{ latestEvent() }}
              </p>
            }
          }
        </div>
        <div class="builder-fields">
          <div class="field-add">
            <label
              >Add an input
              <select
                aria-label="Add an input"
                [value]="''"
                (change)="
                  add($any($event.target).value); $any($event.target).value = ''
                "
              >
                <option value="">Choose from the component API…</option>
                @for (field of available(); track field.name) {
                  <option [value]="field.name">{{ field.name }}</option>
                }
              </select></label
            >
          </div>
          <div class="field-list">
            @for (field of shown(); track field.name) {
              <div class="builder-field">
                <div class="field-title">
                  <label [for]="'custom-' + field.name"
                    >{{ field.name }}
                    <small>{{
                      explicit(field.name) ? "Applied" : "Not set"
                    }}</small></label
                  >
                  @if (!field.required) {
                    <button
                      type="button"
                      class="clear"
                      [attr.aria-label]="'Use default for ' + field.name"
                      (click)="remove(field.name)"
                    >
                      Reset
                    </button>
                  }
                </div>
                @switch (field.kind) {
                  @case ("boolean") {
                    <label class="toggle-field"
                      ><input
                        [id]="'custom-' + field.name"
                        type="checkbox"
                        [checked]="value(field) === true"
                        (change)="set(field.name, $any($event.target).checked)"
                      />
                      {{ value(field) === true ? "True" : "False" }}</label
                    >
                  }
                  @case ("enum") {
                    <select
                      [id]="'custom-' + field.name"
                      [value]="value(field)"
                      (change)="set(field.name, $any($event.target).value)"
                    >
                      @for (choice of field.choices; track choice) {
                        <option [value]="choice">{{ choice }}</option>
                      }
                    </select>
                  }
                  @case ("number") {
                    <input
                      [id]="'custom-' + field.name"
                      type="number"
                      step="any"
                      [value]="value(field) ?? ''"
                      (input)="number(field, $any($event.target).value)"
                    />
                  }
                  @case ("step") {
                    <input
                      [id]="'custom-' + field.name"
                      [value]="value(field)"
                      placeholder="Number or any"
                      (change)="step(field, $any($event.target).value)"
                    />
                  }
                  @case ("json") {
                    <textarea
                      [id]="'custom-' + field.name"
                      rows="4"
                      [value]="drafts()[field.name] ?? json(value(field))"
                      (input)="jsonEdit(field, $any($event.target).value)"
                    ></textarea
                    ><small>JSON · changes apply when valid</small>
                  }
                  @default {
                    <div class="text-field">
                      @if (isColor(field.name)) {
                        <input
                          type="color"
                          [attr.aria-label]="'Pick ' + field.name"
                          [value]="color(field)"
                          (input)="set(field.name, $any($event.target).value)"
                        />
                      }
                      <input
                        [id]="'custom-' + field.name"
                        [value]="value(field)"
                        (input)="set(field.name, $any($event.target).value)"
                      />
                    </div>
                  }
                }
                @if (fieldErrors()[field.name]) {
                  <small class="invalid" role="alert">{{
                    fieldErrors()[field.name]
                  }}</small>
                }
              </div>
            }
          </div>
        </div>
      </div>
      <div class="builder-code">
        <div class="builder-code-head">
          <div>
            <strong>Angular template</strong
            ><small>Current inputs · literal one-way example</small>
          </div>
          <button type="button" (click)="copy(markup())">Copy HTML</button
          ><button type="button" (click)="copy(example())">
            Copy standalone TS
          </button>
        </div>
        <pre aria-label="Customized Angular markup">{{ markup() }}</pre>
        @if (event()) {
          <p class="event-help">
            The optional event binding uses <code>lastEvent</code> in your
            class. Copy standalone TS for the complete component.
          </p>
        }
        <span aria-live="polite">{{ feedback() }}</span>
      </div>
      <p class="builder-foot">
        Import <code>Vq{{ name() }}</code> from <code>velqora-ui</code>. For
        reactive, signal and template-driven form binding, see the separate
        examples below. Functions and Angular templates are covered in the API
        reference and advanced examples.
      </p>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        margin: 24px 0;
        min-width: 0;
      }
      .builder {
        border: 1px solid var(--edge);
        border-radius: 12px;
        background: var(--panel);
        overflow: hidden;
      }
      .builder-head {
        display: flex;
        align-items: start;
        justify-content: space-between;
        gap: 16px;
        padding: 20px;
        border-bottom: 1px solid var(--edge);
      }
      .builder-head small,
      .eyebrow {
        font: 600 11px monospace;
        letter-spacing: 0.08em;
        color: var(--muted);
        margin: 0;
      }
      h2 {
        font-size: 21px;
        letter-spacing: -0.025em;
        margin: 4px 0;
      }
      p {
        margin: 6px 0;
        color: var(--muted);
      }
      .builder-head p,
      .builder-foot {
        font-size: 13px;
        max-width: 65ch;
      }
      .secondary,
      .clear,
      .builder-code button {
        border: 1px solid var(--edge);
        border-radius: 7px;
        padding: 7px 11px;
        white-space: nowrap;
      }
      .builder-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        min-width: 0;
      }
      .builder-preview {
        padding: 20px;
        min-width: 0;
        background: var(--bg);
      }
      .builder-stage {
        min-height: 132px;
        display: flex;
        flex-direction: column;
        align-items: stretch;
        justify-content: center;
        gap: 12px;
        padding: 16px 0;
        overflow-wrap: anywhere;
      }
      .builder-stage > * {
        max-width: 100%;
      }
      .builder-fields {
        min-width: 0;
        padding: 18px;
        border-left: 1px solid var(--edge);
      }
      .field-list {
        max-height: 330px;
        overflow: auto;
        display: grid;
        gap: 9px;
        padding: 10px 2px 2px;
      }
      .field-add {
        margin-bottom: 5px;
      }
      .field-title {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 5px;
      }
      .builder-field {
        border: 1px solid var(--edge);
        border-radius: 8px;
        padding: 9px;
        min-width: 0;
      }
      .builder-fields label,
      .event-control {
        font-size: 12px;
        font-weight: 600;
        display: block;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .clear {
        font-size: 11px;
        padding: 3px 6px;
      }
      .field-title small {
        font-weight: 400;
        color: var(--muted);
        margin-left: 3px;
      }
      .text-field {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .text-field input[type="color"] {
        flex: none;
        width: 36px;
        height: 34px;
        padding: 3px;
      }
      input,
      select,
      textarea {
        width: 100%;
        border: 1px solid var(--edge);
        border-radius: 6px;
        padding: 7px 9px;
        background: var(--panel);
        color: inherit;
        font: inherit;
        font-size: 13px;
        min-width: 0;
      }
      textarea {
        font: 12px/1.5 monospace;
        resize: vertical;
      }
      .toggle-field {
        display: flex !important;
        align-items: center;
        gap: 8px;
      }
      .toggle-field input {
        width: 16px;
        height: 16px;
        accent-color: var(--vq-accent, #5745d6);
      }
      .field-add select,
      .event-control select {
        display: block;
        margin-top: 5px;
      }
      .event-control {
        margin-top: 8px;
      }
      .event-message,
      .invalid {
        font-size: 12px;
      }
      .invalid {
        color: #a9253c;
      }
      :host-context(.dark) .invalid {
        color: #ff97a9;
      }
      .builder-code {
        background: #191a31;
        color: #e6e8ff;
        border-top: 1px solid var(--edge);
        padding: 12px 16px;
        min-width: 0;
      }
      .builder-code-head {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .builder-code-head > div {
        flex: 1;
        min-width: 130px;
      }
      .builder-code small {
        display: block;
        font-size: 11px;
        color: #b2b5cf;
      }
      .builder-code button {
        border-color: #ffffff40;
        color: inherit;
      }
      pre {
        font: 12px/1.6 monospace;
        overflow: auto;
        white-space: pre;
        max-height: 300px;
        margin: 12px 0;
      }
      .event-help {
        color: #c3c7e4;
        font-size: 12px;
      }
      .builder-foot {
        margin: 0;
        padding: 12px 20px;
      }
      button:focus-visible,
      input:focus-visible,
      textarea:focus-visible,
      select:focus-visible {
        outline: 2px solid var(--vq-focus, #5745d6);
        outline-offset: 2px;
      }
      @media (max-width: 950px) {
        .builder-grid {
          grid-template-columns: minmax(0, 1fr);
        }
        .builder-fields {
          border-left: 0;
          border-top: 1px solid var(--edge);
        }
        .builder-head {
          flex-wrap: wrap;
        }
        .field-list {
          max-height: 300px;
        }
      }
      @media (max-width: 500px) {
        .builder-head,
        .builder-preview,
        .builder-fields {
          padding: 14px;
        }
        .builder-code {
          padding: 11px;
        }
        .builder-foot {
          padding: 12px 14px;
        }
      }
    `,
  ],
})
export class StudioCustomizer implements OnInit {
  name = input.required<string>();
  tag = input.required<string>();
  config = signal<Inputs>({});
  drafts = signal<Record<string, string>>({});
  fieldErrors = signal<Record<string, string>>({});
  event = signal("");
  latestEvent = signal("");
  feedback = signal("");
  visibleFields = signal<string[]>([]);
  fields = computed(() => describeFields(this.name(), api[this.name()] ?? []));
  shown = computed(() =>
    this.visibleFields()
      .map((name) => this.fields().find((f) => f.name === name))
      .filter((f): f is Field => !!f),
  );
  available = computed(() =>
    this.fields().filter((f) => !this.visibleFields().includes(f.name)),
  );
  mirror = computed(() =>
    components[this.name()]
      ? reflectComponentType(components[this.name()])
      : null,
  );
  events = computed(
    () => this.mirror()?.outputs.map((x) => x.templateName) ?? [],
  );
  markup = computed(() =>
    componentMarkup(
      this.name() === "TooltipDirective" ? "button" : this.tag(),
      this.config(),
      seeds[this.name()].content,
      this.event(),
    ),
  );
  example = computed(() =>
    standaloneExample(this.name(), this.markup(), this.event()),
  );
  private anchor = viewChild("mount", { read: ViewContainerRef });
  private doc = inject(DOCUMENT);
  private ref?: ComponentRef<unknown>;
  private applied: Inputs = {};
  constructor() {
    effect(() => {
      const anchor = this.anchor(),
        type = components[this.name()],
        config = this.config();
      if (!anchor || !type) return;
      untracked(() => this.apply(anchor, type, config));
    });
  }
  ngOnInit() {
    this.reset();
  }
  reset() {
    // Recreate the preview on explicit reset so private, unbound and
    // transient internal state is reset as well as the configured inputs.
    this.anchor()?.clear();
    this.ref = undefined;
    this.applied = {};
    const config = structuredClone(seeds[this.name()].inputs);
    this.config.set(config);
    const quick = [
      "density",
      "appearance",
      "accentColor",
      "radius",
      "pickerVariant",
      "variant",
      "size",
      "tone",
    ].filter((n) => this.fields().some((f) => f.name === n));
    this.visibleFields.set([...new Set([...Object.keys(config), ...quick])]);
    this.drafts.set({});
    this.fieldErrors.set({});
    this.event.set("");
    this.latestEvent.set("");
  }
  private apply(anchor: ViewContainerRef, type: Type<unknown>, config: Inputs) {
    // Removing an explicit input restores its real default (not undefined).
    if (
      !this.ref ||
      Object.keys(this.applied).some((key) => !(key in config))
    ) {
      anchor.clear();
      const mirror = reflectComponentType(type)!;
      const content = seeds[this.name()].content;
      const projected = mirror.ngContentSelectors.map((selector) =>
        selector === "*" && content !== undefined
          ? [this.doc.createTextNode(content)]
          : [],
      );
      this.ref = anchor.createComponent(type, { projectableNodes: projected });
      this.applied = {};
      const instance = this.ref.instance as Record<
        string,
        { subscribe?: (callback: (value: unknown) => void) => unknown }
      >;
      for (const out of mirror.outputs) {
        instance[out.propName]?.subscribe?.((value) => {
          const field = this.fields().find(
            (f) => f.model && f.name + "Change" === out.templateName,
          );
          if (field && this.name() !== "Password" && isLiteral(value)) {
            // Synchronize Angular's ComponentRef input cache as well as the
            // editor. Otherwise restoring an earlier input can be skipped.
            this.ref?.setInput(field.name, value);
            this.applied = { ...this.applied, [field.name]: value };
            this.config.update((previous) => ({
              ...previous,
              [field.name]: value,
            }));
            this.visibleFields.update((previous) =>
              previous.includes(field.name)
                ? previous
                : [...previous, field.name],
            );
            this.drafts.update((previous) => {
              const next = { ...previous };
              delete next[field.name];
              return next;
            });
          }
          if (this.event() === out.templateName)
            this.latestEvent.set(out.templateName);
        });
      }
    }
    const inputs = new Set(
      reflectComponentType(type)!.inputs.map((x) => x.templateName),
    );
    for (const [key, val] of Object.entries(config)) {
      if (
        inputs.has(key) &&
        (!Object.hasOwn(this.applied, key) || this.applied[key] !== val)
      )
        this.ref.setInput(key, val);
    }
    this.applied = { ...config };
  }
  explicit(key: string) {
    return Object.hasOwn(this.config(), key);
  }
  value(field: Field) {
    return this.explicit(field.name)
      ? this.config()[field.name]
      : field.initial;
  }
  isColor(name: string) {
    return /Color$/.test(name) || name === "tone";
  }
  color(field: Field) {
    const value = this.value(field);
    return typeof value === "string" && /^#[\da-f]{6}$/i.test(value)
      ? value
      : "#5745d6";
  }
  text(key: string) {
    const value = this.config()[key];
    return typeof value === "string" ? value : "";
  }
  tooltipPosition() {
    const value = this.text("vqTooltipPosition");
    return value === "bottom" || value === "start" || value === "end"
      ? value
      : "top";
  }
  set(key: string, value: Literal) {
    this.config.update((previous) => ({ ...previous, [key]: value }));
    this.fieldErrors.update((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }
  add(name: string) {
    const field = this.fields().find((f) => f.name === name);
    if (!field) return;
    this.visibleFields.update((old) =>
      old.includes(name) ? old : [...old, name],
    );
  }
  remove(key: string) {
    this.config.update((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
    this.visibleFields.update((previous) =>
      previous.filter((name) => name !== key),
    );
    this.drafts.update((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
    this.fieldErrors.update((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }
  number(field: Field, value: string) {
    if (!value.trim() && field.name === "value" && this.name() === "Number") {
      this.set(field.name, null);
      return;
    }
    if (!value.trim() || !Number.isFinite(Number(value))) {
      this.invalid(field.name, "Enter a finite number.");
      return;
    }
    this.set(field.name, Number(value));
  }
  step(field: Field, value: string) {
    if (value.trim() === "any") {
      this.set(field.name, "any");
      return;
    }
    if (
      !value.trim() ||
      !Number.isFinite(Number(value)) ||
      Number(value) <= 0
    ) {
      this.invalid(field.name, "Enter a positive number or any.");
      return;
    }
    this.set(field.name, Number(value));
  }
  json(value: Literal) {
    return JSON.stringify(value, null, 2);
  }
  jsonEdit(field: Field, value: string) {
    this.drafts.update((previous) => ({ ...previous, [field.name]: value }));
    try {
      const parsed: unknown = JSON.parse(value);
      if (!validJson(this.name(), field.name, parsed))
        throw Error("Invalid shape");
      this.set(field.name, parsed);
    } catch {
      this.invalid(
        field.name,
        "Enter valid JSON matching the sample structure. Preview keeps the last valid value.",
      );
    }
  }
  invalid(key: string, message: string) {
    this.fieldErrors.update((previous) => ({ ...previous, [key]: message }));
  }
  async copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      this.feedback.set("Copied");
    } catch {
      this.feedback.set(
        "Clipboard unavailable. Select the template text to copy.",
      );
    }
  }
}
function isLiteral(value: unknown): value is Literal {
  if (
    value === null ||
    ["string", "boolean"].includes(typeof value) ||
    (typeof value === "number" && Number.isFinite(value))
  )
    return true;
  return Array.isArray(value) && value.every(isLiteral);
}
