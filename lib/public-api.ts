import {
  Component,
  Directive,
  ChangeDetectionStrategy as CD,
  computed,
  signal,
  model,
  input,
  output,
  forwardRef,
  ModelSignal,
} from "@angular/core";
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from "@angular/forms";
import type {
  FormValueControl,
  FormCheckboxControl,
} from "@angular/forms/signals";
export interface VqOption {
  id: string;
  label: string;
  disabled?: boolean;
}
@Directive()
export abstract class VqControl<T> implements ControlValueAccessor {
  label = input.required<string>();
  disabled = input(false);
  required = input(false);
  invalid = input(false);
  touch = output<void>();
  private locked = signal(false);
  off = computed(() => this.locked() || this.disabled());
  private external = signal<{ value: T } | null>(null);
  protected abstract binding(): ModelSignal<T>;
  current = computed(() => {
    const x = this.external();
    return x ? x.value : this.binding()();
  });
  private changed = (v: T) => {};
  private touchedFn = () => {};
  writeValue(value: T) {
    this.external.set({ value });
  }
  registerOnChange(fn: (v: T) => void) {
    this.changed = fn;
  }
  registerOnTouched(fn: () => void) {
    this.touchedFn = fn;
  }
  setDisabledState(v: boolean) {
    this.locked.set(v);
  }
  commit(v: T) {
    if (this.off()) return;
    if (this.external()) this.external.set({ value: v });
    else this.binding().set(v);
    this.changed(v);
  }
  blur() {
    this.touchedFn();
    this.touch.emit();
  }
}
const field = `
:host{display:block;color:inherit;font:inherit;--a:var(--vq-accent,#5344ce)}
label,legend{font-size:.9em;font-weight:550}fieldset{padding:0;border:0;margin:0}
input,select,textarea{display:block;background:var(--vq-surface,Canvas);color:inherit;box-sizing:border-box;width:100%;border:1px solid var(--vq-border,#9598ad);border-radius:var(--vq-radius,9px);font:inherit;padding:.72em;margin-top:7px;accent-color:var(--a)}
input:is([type=checkbox],[type=radio]){display:inline;width:1.2em;height:1.2em;vertical-align:middle;margin:0 .5em 0 0}
input[role=switch]{appearance:none;width:2.6em;height:1.5em;background:#787d90;border:none;padding:3px;border-radius:2em}
[role=switch]:checked{background:var(--a)}[role=switch]:before{content:"";display:block;height:100%;aspect-ratio:1;background:white;border-radius:50%}[role=switch]:checked:before{margin-inline-start:auto}
input[type=color]{height:3em;padding:4px} :focus-visible{outline:2px solid var(--a);outline-offset:3px}
[aria-invalid=true],:host.ng-invalid.ng-touched :is(input,textarea,select){border-color:#c83648}
:disabled{opacity:.6}fieldset label{display:inline-block;margin:10px 12px 0 0}
`;
@Component({
  selector: "vq-input",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqInput),
    },
  ],
  styles: [field],
  template: `<label
    >{{ label()
    }}<input
      type="text"
      #e
      [disabled]="off()"
      [required]="required()"
      [attr.aria-invalid]="invalid() || null"
      (blur)="blur()"
      [value]="current() ?? ''"
      (input)="!$any($event).isComposing && commit(e.value)"
  /></label>`,
})
export class VqInput
  extends VqControl<string>
  implements FormValueControl<string>
{
  value = model<string>("");
  protected binding() {
    return this.value;
  }
}
@Component({
  selector: "vq-select",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqSelect),
    },
  ],
  styles: [field],
  template: `<label
    >{{ label()
    }}<select
      #e
      [disabled]="off()"
      [required]="required()"
      [attr.aria-invalid]="invalid() || null"
      (blur)="blur()"
      (change)="commit(e.value)"
    >
      <option value="" [selected]="!current()">Choose…</option>
      @for (x of options(); track x.id) {
        <option
          [value]="x.id"
          [disabled]="!!x.disabled"
          [selected]="current() === x.id"
        >
          {{ x.label }}
        </option>
      }
    </select></label
  >`,
})
export class VqSelect
  extends VqControl<string>
  implements FormValueControl<string>
{
  value = model<string>("");
  protected binding() {
    return this.value;
  }
  options = input.required<readonly VqOption[]>();
}
@Component({
  selector: "vq-multi-select",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqMultiSelect),
    },
  ],
  styles: [field],
  template: `<label
    >{{ label()
    }}<select
      #e
      multiple
      [disabled]="off()"
      [required]="required()"
      [attr.aria-invalid]="invalid() || null"
      (blur)="blur()"
      (change)="read(e)"
    >
      @for (x of options(); track x.id) {
        <option
          [value]="x.id"
          [disabled]="!!x.disabled"
          [selected]="(current() || []).includes(x.id)"
        >
          {{ x.label }}
        </option>
      }
    </select></label
  >`,
})
export class VqMultiSelect
  extends VqControl<string[]>
  implements FormValueControl<string[]>
{
  value = model<string[]>([]);
  protected binding() {
    return this.value;
  }
  options = input.required<readonly VqOption[]>();
  read(e: HTMLSelectElement) {
    this.commit(Array.from(e.selectedOptions, (x) => x.value));
  }
}
@Component({
  selector: "vq-radio",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqRadio),
    },
  ],
  styles: [field],
  template: `<fieldset>
    <legend>{{ label() }}</legend>
    @for (x of options(); track x.id) {
      <label
        ><input
          type="radio"
          [name]="group()"
          [checked]="current() === x.id"
          [value]="x.id"
          (change)="commit(x.id)"
          [disabled]="off() || !!x.disabled"
          [required]="required()"
          [attr.aria-invalid]="invalid() || null"
          (blur)="blur()"
        />{{ x.label }}</label
      >
    }
  </fieldset>`,
})
export class VqRadio
  extends VqControl<string>
  implements FormValueControl<string>
{
  value = model<string>("");
  protected binding() {
    return this.value;
  }
  options = input.required<readonly VqOption[]>();
  group = input.required<string>();
}
@Component({
  selector: "vq-switch",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqSwitch),
    },
  ],
  styles: [field],
  template: `<label
    ><input
      #e
      type="checkbox"
      role="switch"
      [disabled]="off()"
      [required]="required()"
      [attr.aria-invalid]="invalid() || null"
      (blur)="blur()"
      [checked]="!!current()"
      (change)="commit(e.checked)"
    />{{ label() }}</label
  >`,
})
export class VqSwitch
  extends VqControl<boolean>
  implements FormCheckboxControl
{
  checked = model<boolean>(false);
  protected binding() {
    return this.checked;
  }
}
@Component({
  selector: "vq-checkbox",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqCheckbox),
    },
  ],
  styles: [field],
  template: `<label
    ><input
      #e
      type="checkbox"
      [disabled]="off()"
      [required]="required()"
      [attr.aria-invalid]="invalid() || null"
      (blur)="blur()"
      [checked]="!!current()"
      (change)="commit(e.checked)"
    />{{ label() }}</label
  >`,
})
export class VqCheckbox
  extends VqControl<boolean>
  implements FormCheckboxControl
{
  checked = model<boolean>(false);
  protected binding() {
    return this.checked;
  }
}
@Component({
  selector: "vq-textarea",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqTextarea),
    },
  ],
  styles: [field],
  template: `<label
    >{{ label()
    }}<textarea
      rows="4"
      #e
      [disabled]="off()"
      [required]="required()"
      [attr.aria-invalid]="invalid() || null"
      (blur)="blur()"
      [value]="current() ?? ''"
      (input)="!$any($event).isComposing && commit(e.value)"
    ></textarea>
  </label>`,
})
export class VqTextarea
  extends VqControl<string>
  implements FormValueControl<string>
{
  value = model<string>("");
  protected binding() {
    return this.value;
  }
}
@Component({
  selector: "vq-number",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqNumber),
    },
  ],
  styles: [field],
  template: `<label
    >{{ label()
    }}<input
      type="number"
      #e
      [disabled]="off()"
      [required]="required()"
      [attr.aria-invalid]="invalid() || null"
      (blur)="blur()"
      [value]="current() ?? ''"
      (input)="commit(e.value === '' ? null : e.valueAsNumber)"
  /></label>`,
})
export class VqNumber
  extends VqControl<number | null>
  implements FormValueControl<number | null>
{
  value = model<number | null>(null);
  protected binding() {
    return this.value;
  }
}
@Component({
  selector: "vq-slider",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqSlider),
    },
  ],
  styles: [field],
  template: `<label
    >{{ label()
    }}<input
      type="range"
      #e
      [disabled]="off()"
      [required]="required()"
      [attr.aria-invalid]="invalid() || null"
      (blur)="blur()"
      [value]="current() ?? ''"
      (input)="commit(e.valueAsNumber)"
  /></label>`,
})
export class VqSlider
  extends VqControl<number>
  implements FormValueControl<number>
{
  value = model<number>(0);
  protected binding() {
    return this.value;
  }
}
@Component({
  selector: "vq-date",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqDate),
    },
  ],
  styles: [field],
  template: `<label
    >{{ label()
    }}<input
      type="date"
      #e
      [disabled]="off()"
      [required]="required()"
      [attr.aria-invalid]="invalid() || null"
      (blur)="blur()"
      [value]="current() ?? ''"
      (input)="!$any($event).isComposing && commit(e.value)"
  /></label>`,
})
export class VqDate
  extends VqControl<string>
  implements FormValueControl<string>
{
  value = model<string>("");
  protected binding() {
    return this.value;
  }
}
@Component({
  selector: "vq-time",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqTime),
    },
  ],
  styles: [field],
  template: `<label
    >{{ label()
    }}<input
      type="time"
      #e
      [disabled]="off()"
      [required]="required()"
      [attr.aria-invalid]="invalid() || null"
      (blur)="blur()"
      [value]="current() ?? ''"
      (input)="!$any($event).isComposing && commit(e.value)"
  /></label>`,
})
export class VqTime
  extends VqControl<string>
  implements FormValueControl<string>
{
  value = model<string>("");
  protected binding() {
    return this.value;
  }
}
@Component({
  selector: "vq-color",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqColor),
    },
  ],
  styles: [field],
  template: `<label
    >{{ label()
    }}<input
      type="color"
      #e
      [disabled]="off()"
      [required]="required()"
      [attr.aria-invalid]="invalid() || null"
      (blur)="blur()"
      [value]="current() ?? ''"
      (input)="!$any($event).isComposing && commit(e.value)"
  /></label>`,
})
export class VqColor
  extends VqControl<string>
  implements FormValueControl<string>
{
  value = model<string>("");
  protected binding() {
    return this.value;
  }
}
@Component({
  selector: "vq-password",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqPassword),
    },
  ],
  styles: [field],
  template: `<label
    >{{ label()
    }}<input
      type="password"
      #e
      [disabled]="off()"
      [required]="required()"
      [attr.aria-invalid]="invalid() || null"
      (blur)="blur()"
      [value]="current() ?? ''"
      (input)="!$any($event).isComposing && commit(e.value)"
  /></label>`,
})
export class VqPassword
  extends VqControl<string>
  implements FormValueControl<string>
{
  value = model<string>("");
  protected binding() {
    return this.value;
  }
}
@Component({
  selector: "vq-email",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqEmail),
    },
  ],
  styles: [field],
  template: `<label
    >{{ label()
    }}<input
      type="email"
      #e
      [disabled]="off()"
      [required]="required()"
      [attr.aria-invalid]="invalid() || null"
      (blur)="blur()"
      [value]="current() ?? ''"
      (input)="!$any($event).isComposing && commit(e.value)"
  /></label>`,
})
export class VqEmail
  extends VqControl<string>
  implements FormValueControl<string>
{
  value = model<string>("");
  protected binding() {
    return this.value;
  }
}
@Component({
  selector: "vq-search",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqSearch),
    },
  ],
  styles: [field],
  template: `<label
    >{{ label()
    }}<input
      type="search"
      #e
      [disabled]="off()"
      [required]="required()"
      [attr.aria-invalid]="invalid() || null"
      (blur)="blur()"
      [value]="current() ?? ''"
      (input)="!$any($event).isComposing && commit(e.value)"
  /></label>`,
})
export class VqSearch
  extends VqControl<string>
  implements FormValueControl<string>
{
  value = model<string>("");
  protected binding() {
    return this.value;
  }
}
@Component({
  selector: "vq-tel",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqTel),
    },
  ],
  styles: [field],
  template: `<label
    >{{ label()
    }}<input
      type="tel"
      #e
      [disabled]="off()"
      [required]="required()"
      [attr.aria-invalid]="invalid() || null"
      (blur)="blur()"
      [value]="current() ?? ''"
      (input)="commit(e.valueAsNumber)"
  /></label>`,
})
export class VqTel
  extends VqControl<number>
  implements FormValueControl<number>
{
  value = model<number>(0);
  protected binding() {
    return this.value;
  }
}
@Component({
  selector: "vq-url",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqUrl),
    },
  ],
  styles: [field],
  template: `<label
    >{{ label()
    }}<input
      type="url"
      #e
      [disabled]="off()"
      [required]="required()"
      [attr.aria-invalid]="invalid() || null"
      (blur)="blur()"
      [value]="current() ?? ''"
      (input)="!$any($event).isComposing && commit(e.value)"
  /></label>`,
})
export class VqUrl
  extends VqControl<string>
  implements FormValueControl<string>
{
  value = model<string>("");
  protected binding() {
    return this.value;
  }
}
@Component({
  selector: "vq-month",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqMonth),
    },
  ],
  styles: [field],
  template: `<label
    >{{ label()
    }}<input
      type="month"
      #e
      [disabled]="off()"
      [required]="required()"
      [attr.aria-invalid]="invalid() || null"
      (blur)="blur()"
      [value]="current() ?? ''"
      (input)="!$any($event).isComposing && commit(e.value)"
  /></label>`,
})
export class VqMonth
  extends VqControl<string>
  implements FormValueControl<string>
{
  value = model<string>("");
  protected binding() {
    return this.value;
  }
}

const surface = `
:host{--a:var(--vq-accent,#5344ce);--b:1px solid var(--vq-border,#d4d6df);--r:var(--vq-radius,10px);font:inherit;color:inherit}
button,summary{font:inherit;cursor:pointer;font-weight:600}button{background:var(--a);color:var(--vq-on-accent,white);padding:.7em 1.1em;border:none;border-radius:var(--r)}button:hover{filter:brightness(1.12)}button:disabled{opacity:.52;cursor:default}
article,details,dialog,aside{background:var(--vq-surface,Canvas);color:inherit;border:var(--b);padding:1.1em;border-radius:var(--r)}dialog{max-width:min(85vw,32rem)}dialog::backdrop{background:#11152c77}
summary{padding:.4em}details[open] summary,h3{margin:0 0 .8em}
aside{border-inline-start:4px solid var(--a)}span{display:inline-flex;padding:.35em .8em;background:color-mix(in srgb,var(--a) 12%,transparent);color:var(--a);border-radius:3em;font-weight:600}
div{overflow:auto}table{border-collapse:collapse;width:100%;text-align:left}td,th{padding:.8em;border-bottom:var(--b)}th button{background:none;color:inherit;padding:0}caption{text-align:start;font-weight:600;padding:.6em}
progress,meter{accent-color:var(--a);width:100%}nav{display:flex;gap:1em;align-items:center;flex-wrap:wrap}
i{display:inline-block;border:3px solid #9995;border-top-color:var(--a);border-radius:50%;width:1.3em;height:1.3em;animation:spin .9s linear infinite}@keyframes spin{to{transform:rotate(1turn)}}@media(prefers-reduced-motion:reduce){i{animation:none}}
hr{border:none;border-top:var(--b)}kbd{padding:.3em .5em;border:var(--b);border-bottom-width:3px;border-radius:6px}
`;
@Component({
  selector: "vq-button",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<button
    [type]="type()"
    [disabled]="disabled()"
    (click)="pressed.emit($event)"
  >
    <ng-content />
  </button>`,
})
export class VqButton {
  type = input<"button" | "submit" | "reset">("button");
  disabled = input(false);
  pressed = output<MouseEvent>();
}
@Component({
  selector: "vq-accordion",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<details
    [attr.name]="group()"
    [open]="open()"
    (toggle)="open.set(d.open)"
    #d
  >
    <summary>{{ title() }}</summary>
    <ng-content />
  </details>`,
})
export class VqAccordion {
  title = input.required<string>();
  open = model(false);
  group = input<string>();
}
@Component({
  selector: "vq-table",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<div>
    <table>
      <caption>
        {{
          caption()
        }}
      </caption>
      <thead>
        <tr>
          @for (c of columns(); track c) {
            <th
              scope="col"
              [attr.aria-sort]="
                key() === c ? (desc() ? 'descending' : 'ascending') : null
              "
            >
              <button type="button" (click)="sort(c)">
                {{ c }} {{ key() === c ? (desc() ? "↓" : "↑") : "↕" }}
              </button>
            </th>
          }
        </tr>
      </thead>
      <tbody>
        @for (row of sorted(); track row.id) {
          <tr>
            @for (c of columns(); track c) {
              <td>{{ row[c] }}</td>
            }
          </tr>
        } @empty {
          <tr>
            <td [attr.colspan]="columns().length">No records</td>
          </tr>
        }
      </tbody>
    </table>
  </div>`,
})
export class VqTable {
  caption = input.required<string>();
  columns = input.required<readonly string[]>();
  rows =
    input.required<readonly ({ id: string } & Record<string, unknown>)[]>();
  key = signal("");
  desc = signal(false);
  sort(c: string) {
    this.desc.set(this.key() === c && !this.desc());
    this.key.set(c);
  }
  sorted = computed(() => {
    const k = this.key(),
      dir = this.desc() ? -1 : 1;
    return k
      ? [...this.rows()].sort(
          (a, b) =>
            dir *
            String(a[k] ?? "").localeCompare(String(b[k] ?? ""), undefined, {
              numeric: true,
            }),
        )
      : this.rows();
  });
}
@Component({
  selector: "vq-dialog",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<button type="button" (click)="box.showModal()">
      {{ trigger() }}
    </button>
    <dialog #box [attr.aria-label]="title()" (close)="closed.emit()">
      <h3>{{ title() }}</h3>
      <section><ng-content /></section>
      <br /><button type="button" (click)="box.close()">Close</button>
    </dialog>`,
})
export class VqDialog {
  title = input.required<string>();
  trigger = input.required<string>();
  closed = output<void>();
}
@Component({
  selector: "vq-pagination",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<nav aria-label="Pagination">
    <button
      type="button"
      [disabled]="page() <= 1"
      (click)="page.set(page() - 1)"
    >
      Back</button
    ><small aria-live="polite">{{ page() }} / {{ pages() }}</small
    ><button
      type="button"
      [disabled]="page() >= pages()"
      (click)="page.set(page() + 1)"
    >
      Next
    </button>
  </nav>`,
})
export class VqPagination {
  page = model(1);
  pages = input.required<number>();
}
@Component({
  selector: "vq-card",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<article>
    <h3>{{ title() }}</h3>
    <ng-content />
  </article>`,
})
export class VqCard {
  title = input.required<string>();
}
@Component({
  selector: "vq-badge",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<span><ng-content /></span>`,
})
export class VqBadge {}
@Component({
  selector: "vq-alert",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<aside role="status"><ng-content /></aside>`,
})
export class VqAlert {}
@Component({
  selector: "vq-progress",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<label
    >{{ label() }}<progress [attr.value]="value()" max="100"></progress
  ></label>`,
})
export class VqProgress {
  label = input.required<string>();
  value = input<number>();
}
@Component({
  selector: "vq-meter",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<label
    >{{ label() }}<meter [value]="value()" max="100"></meter
  ></label>`,
})
export class VqMeter {
  label = input.required<string>();
  value = input.required<number>();
}
@Component({
  selector: "vq-spinner",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<i role="status" [attr.aria-label]="label()"></i>`,
})
export class VqSpinner {
  label = input.required<string>();
}
@Component({
  selector: "vq-divider",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<hr />`,
})
export class VqDivider {}
@Component({
  selector: "vq-kbd",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<kbd><ng-content /></kbd>`,
})
export class VqKbd {}
@Component({
  selector: "vq-breadcrumb",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<nav aria-label="Breadcrumb"><ng-content /></nav>`,
})
export class VqBreadcrumb {}
