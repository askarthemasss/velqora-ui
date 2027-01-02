import {VqCalendar,type VqCalendarRange,type VqCalendarCellContext} from './calendar';
import {VqOverlay} from './overlay';
import {domKey} from './dom-id';
import {
  Component, afterNextRender, inject, Injector, APP_ID, viewChild, contentChild, afterRenderEffect,
  Directive, ElementRef, DestroyRef, NgZone, linkedSignal, numberAttribute, forwardRef,
  ChangeDetectionStrategy as CD,
  computed, effect, untracked,
  signal,
  model,
  input,
  output,
  ModelSignal,
} from "@angular/core";
import { NG_VALUE_ACCESSOR, NG_VALIDATORS, NgControl, ControlValueAccessor, Validator, AbstractControl, ValidationErrors, Validators, ControlContainer, AbstractFormDirective, NgForm, FormSubmittedEvent, FormResetEvent } from "@angular/forms";
import type { SimpleChanges } from "@angular/core";
import type { Subscription } from "rxjs";
import type { TemplateRef } from "@angular/core";
import {VqIcon} from "./icon";
import { NgTemplateOutlet, DOCUMENT } from "@angular/common";
import { FormField } from "@angular/forms/signals";
import { nextVqSort } from "./sort";
import { controlDensity } from "./density";
import { ModalLayer } from "./modal-layer";
import { VqTooltipDirective } from "./enterprise";
import { fieldErrorIconMarkup, fieldWarningIconMarkup, fieldHelpIconMarkup, fieldIconStyles } from "./field-icons";
import { visibleAnchorRect, type VqTooltipPosition } from "./tooltip-position";
import type {
  FormValueControl,
  FormCheckboxControl,
  ValidationError,
} from "@angular/forms/signals";
export interface VqOption {
  id: string;
  label: string;
  disabled?: boolean;
  description?: string;
  icon?: string;
  group?: string;
}
export interface VqOptionContext { $implicit:VqOption; selected:boolean; query:string; }
export interface VqChoiceSummaryContext { $implicit:string; keys:readonly string[]; options:readonly VqOption[]; }
function uniqueChoiceOptions(options:readonly VqOption[]){const seen=new Set<string>();return options.filter(o=>!!o.id&&!seen.has(o.id)&&!!seen.add(o.id));}
function groupChoiceOptions(options:readonly VqOption[]){const groups:{key:number;label:string;entries:{option:VqOption;index:number}[]}[]=[];for(const [index,option] of options.entries()){const label=option.group??'',last=groups.at(-1);if(last&&last.label===label)last.entries.push({option,index});else groups.push({key:index,label,entries:[{option,index}]});}return groups;}
// Optional per-instance style inputs accept CSS colors and sizes, not style
// declarations, URLs, CSS escapes, or quoted data. CSS variables are useful
// for app-authored tokens; a browser additionally checks the target grammar.
function cssValue(value: string | undefined, property: string): string | undefined {
  const v = value?.trim();
  if (!v || !/^[#A-Za-z0-9._%+\-*/(),\s]+$/.test(v) || /(?:url|image|expression)\s*\(/i.test(v)) return undefined;
  return typeof CSS === 'undefined' || CSS.supports(property, v) ? v : undefined;
}
const cssColor = (value: string | undefined) => cssValue(value, 'color');
const cssWidth = (value: string | undefined) => cssValue(value, 'width');
const cssHeight = (value: string | undefined) => cssValue(value, 'min-height');
const cssRadius = (value: string | undefined) => cssValue(value, 'border-radius');
const optionalTone = (value: string | undefined) => cssColor(value) ?? '';
const optionalWidth = (value: string | undefined) => cssWidth(value) ?? '';
const optionalHeight = (value: string | undefined) => cssHeight(value) ?? '';
/** Stable validation keys; consumer validators retain their own error keys. */
export type VqValidationKind = "required" | "email" | "url" | "pattern" | "minLength" | "maxLength" | "minimum" | "maximum" | "step" | "number" | "precision" | "month" | "custom";
export interface VqValidationIssue { kind: VqValidationKind; message: string; }
const issue = (kind: VqValidationKind, message: string): VqValidationIssue => ({ kind, message });
const finiteNumber = (value: number | string | undefined): number | undefined =>
  value == null || String(value).trim() === "" || !Number.isFinite(Number(value)) ? undefined : Number(value);
function textConstraint(value: string | null | undefined, min?: number, max?: number, pattern?: string): VqValidationIssue | null {
  if (!value) return null;
  if (Number.isFinite(min) && value.length < min!) return issue("minLength", `Enter at least ${min} characters.`);
  if (Number.isFinite(max) && value.length > max!) return issue("maxLength", `Enter no more than ${max} characters.`);
  if (pattern !== undefined) {
    // HTML pattern uses a full-value match with modern Unicode sets. An
    // invalid author-supplied expression is ignored just as in native HTML.
    try {
      if (!new RegExp(`^(?:${pattern})$`, "v").test(value)) return issue("pattern", "Enter a value in the required format.");
    } catch { /* Invalid pattern is not a user error. */ }
  }
  return null;
}
// Exact decimal grid checks operate on the decimal representation of finite
// JS numbers. This avoids false rejections when dividing large amounts by a
// small decimal step (e.g. 1000000000.06 / .01).
function decimalParts(value: number): { coefficient: bigint; exponent: number } {
  const [mantissa, exponent = "0"] = String(value).toLowerCase().split("e");
  const [whole, fraction = ""] = mantissa.split(".");
  return { coefficient: BigInt(whole + fraction), exponent: Number(exponent) - fraction.length };
}
function decimalStepMatches(value: number, origin: number, step: number): boolean {
  const parts = [value, origin, step].map(decimalParts);
  const scale = Math.min(...parts.map(part => part.exponent));
  const [v, start, increment] = parts.map(part => part.coefficient * 10n ** BigInt(part.exponent - scale));
  return (v - start) % increment === 0n;
}
function numericConstraint(value: number | null, min?: number | string, max?: number | string, step?: number | "any", precision?: number): VqValidationIssue | null {
  if (value == null) return null;
  if (!Number.isFinite(value)) return issue("number", "Enter a valid number.");
  const lo = finiteNumber(min), hi = finiteNumber(max);
  if (lo !== undefined && value < lo) return issue("minimum", `Enter a value of at least ${lo}.`);
  if (hi !== undefined && value > hi) return issue("maximum", `Enter a value no greater than ${hi}.`);
  if (precision !== undefined && Number.isInteger(precision) && precision >= 0 && precision <= 15) {
    const [mantissa, exponent = "0"] = String(value).toLowerCase().split("e");
    const decimals = Math.max(0, (mantissa.split(".")[1]?.length ?? 0) - Number(exponent));
    if (decimals > precision) return issue("precision", `Use no more than ${precision} decimal places.`);
  }
  if (typeof step === "number" && Number.isFinite(step) && step > 0) {
    if (!decimalStepMatches(value, lo ?? 0, step)) return issue("step", `Choose a value in increments of ${step}${lo === undefined ? "" : ` from ${lo}`}.`);
  }
  return null;
}
const errorDefaults: Record<string, string> = {
  required: "This field is required.", email: "Enter a valid email address (name@example.com).",
  url: "Enter a valid absolute URL (https://example.com).", pattern: "Enter a value in the required format.",
  minLength: "The value is too short.", minlength: "The value is too short.",
  maxLength: "The value is too long.", maxlength: "The value is too long.",
  min: "Enter a larger value.", minimum: "Enter a larger value.",
  max: "Enter a smaller value.", maximum: "Enter a smaller value.",
  step: "Enter a value matching the required increment.",
  number: "Enter a valid number.", precision: "Enter a value with fewer decimal places.",
  month: "Enter a valid month (YYYY-MM).", custom: "Check the entered value.",
};
// Assigned only after the browser has rendered/hydrated; SSR markup retains
// the text description fallback instead of generating mismatching global IDs.
let fieldFeedbackSequence = 0;
@Directive({
  host: {
    "[attr.data-density]": "density()",
    "[attr.data-appearance]": "appearance()",
    "[attr.data-has-label]": "!!label()",
    "[style.--vq-control-width]": "width() ?? null",
    "[style.--vq-control-height]": "height() ?? null",
    "[style.--vq-accent]": "accentColor() ?? null",
    "[style.--vq-border]": "borderColor() ?? null",
    "[style.--vq-surface]": "backgroundColor() ?? null",
    "[style.--vq-text]": "textColor() ?? null",
    "[style.--vq-focus]": "focusColor() ?? null",
    "[style.--vq-radius]": "radius() ?? null",
    // The legacy CVA adapter calls host.focus(); a negative tabindex permits
    // programmatic focus only. The actual field remains the sole tab stop.
    "[attr.tabindex]": "off() ? null : -1",
    "(focus)": "forwardHostFocus($event)",
  },
})
export abstract class VqControl<T> implements ControlValueAccessor, Validator {
  label = input("");
  ariaLabel = input("");
  ariaLabelledBy = input("");
  /** Space-separated external description IDs, retained beside field feedback. */
  ariaDescribedBy = input("");
  private feedbackPrefix = signal("");
  feedbackId(kind: string): string | null {
    const prefix = this.feedbackPrefix();
    return prefix ? prefix + "-" + kind : null;
  }
  descriptionIds(extra?: string | null): string | null {
    const tokens = [
      ...this.ariaDescribedBy().trim().split(/\s+/),
      this.displayError() || this.hint() ? this.feedbackId("message") : null,
      this.pendingMessage() ? this.feedbackId("pending") : null,
      this.warningText() ? this.feedbackId("warning") : null,
      this.helpDescription() ? this.feedbackId("help") : null,
      extra,
    ].filter(Boolean);
    return [...new Set(tokens)].join(" ") || null;
  }
  private assignFeedbackIds() {
    const document = this.host?.nativeElement.ownerDocument;
    if (!document) return;
    let prefix: string;
    do { prefix = "vq-feedback-" + (++fieldFeedbackSequence); }
    while (["message","pending","warning","help","draft","unit","options","calendar","tag-input","tag-error","segments","input","summary","selection-rules","checkbox-group"].some(kind =>
      document.getElementById(prefix + "-" + kind)));
    this.feedbackPrefix.set(prefix);
  }
  accessibleName = computed(() => this.ariaLabel().trim() || this.label().trim() || null);
  width = input<string | undefined, string | undefined>(undefined, { transform: cssWidth });
  height = input<string | undefined, string | undefined>(undefined, { transform: cssHeight });
  accentColor = input<string | undefined, string | undefined>(undefined, { transform: cssColor });
  borderColor = input<string | undefined, string | undefined>(undefined, { transform: cssColor });
  backgroundColor = input<string | undefined, string | undefined>(undefined, { transform: cssColor });
  textColor = input<string | undefined, string | undefined>(undefined, { transform: cssColor });
  focusColor = input<string | undefined, string | undefined>(undefined, { transform: cssColor });
  radius = input<string | undefined, string | undefined>(undefined, { transform: cssRadius });
  controlClass = input("");
  disabled = input(false);
  readonly = input(false);
  // Preserve the existing explicit camel-case API while Signal Forms binds readonly.
  readOnly = input(false);
  isReadonly = computed(() => this.readonly() || this.readOnly());
  required = input(false);
  invalid = input(false);
  /** Explicit application error for any binding mode; Signal Forms reserves invalid. */
  forceInvalid = input(false);
  /** Reveal errors after editing, blur or actual owning-form submit by default. */
  validationMode = input<"touched" | "input" | "submit" | "always" | "none">("input");
  /** Explicit submit state for direct/app-managed or submit-only Signal Forms. */
  submitted = input(false);
  /** Application-owned pending state; classic and Signal Forms also supply it. */
  pending = input(false);
  pendingText = input("Checking…");
  validationMessages = input<Readonly<Partial<Record<VqValidationKind, string>>>>({});
  validateValue = input<((value: T) => string | null) | undefined>();
  // Signal Forms supplies these state inputs when using [formField].
  errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  touched = input(false);
  dirty = input(false);
  touch = output<void>();
  density = input<"compact" | "regular" | "large">("regular");
  appearance = input<"outline" | "filled">("outline");
  tabIndex = input(0, { transform: numberAttribute });
  tabindex = input(undefined, { transform: (value: unknown) => value == null ? undefined : numberAttribute(value) });
  effectiveTabIndex = computed(() => {
    const value = this.tabindex() ?? this.tabIndex();
    return Number.isFinite(value) ? Math.trunc(value) : 0;
  });
  hint = input("");
  errorText = input("");
  /** Empty string hides the decorative inline error glyph, not the message. */
  errorIcon = input("!");
  warningText = input("");
  warningIcon = input("⚠");
  helpText = input("");
  helpIcon = input("ⓘ");
  helpPosition = input<VqTooltipPosition>("top");
  tooltip = input("");
  helpDescription = computed(() => this.helpText() || this.tooltip());
  fieldFeedbackError(): string { return this.displayError(); }
  hasFieldAffixes(): boolean {
    return !!(this.fieldFeedbackError() ? this.errorIcon() : this.warningText() && this.warningIcon()) || !!(this.helpDescription() && this.helpIcon());
  }
  statusDescription = computed(() => [
    this.displayError() || this.hint(),
    this.pendingMessage(), this.warningText(), this.helpDescription(),
  ].filter(Boolean).join(". ") || null);
  // Only accepted user commits emit this event; programmatic form/model
  // writes and a synchronous CVA rollback to the previous value do not.
  committed = output<T>();
  private locked = signal(false);
  off = computed(() => this.locked() || this.disabled());
  blocked = computed(() => this.off() || this.isReadonly());
  private readonly localTouched = signal(false);
  private readonly localDirty = signal(false);
  private readonly localSubmitted=signal(false);
  private readonly formInjector = inject(Injector);
  private readonly lifecycle = inject(DestroyRef);
  private formDirective: NgControl | null | undefined;
  private readonly signalField = signal<FormField<unknown> | null>(null);
  private observedControl: AbstractControl | null = null;
  private observedSubscription?: Subscription;
  private observedForm: AbstractControl | null = null;
  private observedFormDirective: AbstractFormDirective | NgForm | null = null;
  private formSubmissionSubscription?: Subscription;
  private readonly legacySubmitted = signal(false);
  private readonly formState = signal<{ errors: ValidationErrors | null; touched: boolean; dirty: boolean; pending: boolean } | null>(null);
  fieldPending = computed(() => !this.off() && (this.pending() || !!this.signalField()?.state().pending() || !!this.formState()?.pending));
  pendingMessage = computed(() => this.fieldPending() ? this.pendingText().trim() : "");
  private formSyncPending = false;
  private constraintChanged = () => {};
  /** Bind to [invalid]/errorText for application-owned validation state. */
  private externalInvalid = computed(() => this.forceInvalid() || this.invalid() || !!this.signalField()?.state().invalid());
  effectiveInvalid = computed(() => this.externalInvalid() || !!this.displayError());
  protected validationIssue(value: T): VqValidationIssue | null {
    if (this.required() && (value == null || value === "" || value === false || (Array.isArray(value) && value.length === 0)))
      return issue("required", errorDefaults.required);
    return null;
  }
  protected hasSubmissionError(value:T):boolean{return !!this.intrinsicIssue(value)||this.externalInvalid()||!!this.formState()?.errors||this.errors().length>0;}
  protected intrinsicIssue(value: T, respectUiDisabled = true): VqValidationIssue | null {
    if (respectUiDisabled && this.off()) return null;
    const builtIn = this.validationIssue(value);
    if (builtIn) return builtIn;
    const custom = this.validateValue()?.(value);
    return custom ? issue("custom", custom) : null;
  }
  /** Direct nonempty malformed values may require immediate correction. Forms retain their own pristine policy. */
  protected showPristineIssue(): boolean { return false; }
  private localizedIssue(fault: VqValidationIssue): string {
    return this.validationMessages()[fault.kind] ?? fault.message;
  }
  /** Pickers retain the draft message even when the Signal Forms CVA
   * compatibility bridge forwards only the custom validator's error kind. */
  protected pickerDraftMessage(): string { return ""; }
  private formErrorMessage(): string {
    const picker = this.pickerDraftMessage();
    const external = (key: string) => key !== "vqValidation" && !(picker && key === "vqPickerValue");
    const angular = this.formState()?.errors;
    if (angular) {
      // Prefer application-provided errors over the component's own validator.
      for (const key of Object.keys(angular).filter(external)) {
        const data = angular[key];
        const message = typeof data?.message === "string" ? data.message : errorDefaults[key];
        if (message) return this.validationMessages()[key as VqValidationKind] ?? message;
      }
    }
    // The public FormField state is reactive even through the legacy CVA
    // bridge, which can deliver an older errors input on the first update.
    const errors = (this.signalField()?.errors() ?? this.errors()).filter(e => external(e.kind));
    for (const e of errors) {
      const message = e.message || errorDefaults[e.kind];
      if (message) return this.validationMessages()[e.kind as VqValidationKind] ?? message;
    }
    return angular && Object.keys(angular).some(external) || errors.length ? "Check the entered value." : picker;
  }
  displayError = computed(() => {
    const invalid = this.externalInvalid(), sf = this.signalField()?.state(), pickerDraft = this.pickerDraftMessage();
    if (invalid && this.errorText() && (!pickerDraft || this.forceInvalid() || !sf)) return this.errorText();
    const mode = this.validationMode(), form = this.formState();
    if (this.off() || mode === "none") return "";
    const touched = sf ? sf.touched() : form ? form.touched : this.localTouched() || this.touched();
    const dirty = (sf ? sf.dirty() : form ? form.dirty : this.localDirty() || this.dirty()) ||
      (!!pickerDraft && this.localDirty());
    const submitted = this.submitted() || this.legacySubmitted() || this.localSubmitted();
    const show = this.forceInvalid() || (!sf && invalid) || mode === "always" || submitted || (mode === "input" && !form && !sf && this.showPristineIssue()) || (mode !== "submit" && (touched || (mode === "input" && dirty)));
    if (!show) return "";
    const external = this.formErrorMessage();
    if (external) return this.errorText() || external;
    const fault = this.intrinsicIssue(this.current());
    if (fault) return this.errorText() || this.localizedIssue(fault);
    return invalid ? this.errorText() || "Check the entered value." : "";
  });
  validate(control: AbstractControl): ValidationErrors | null {
    // A legacy FormControl enables and validates before the accessor receives
    // setDisabledState(false). Its actual disabled state is authoritative here.
    if (control.disabled || this.disabled()) return null;
    const fault = this.intrinsicIssue(control.value as T, false);
    return fault ? { vqValidation: { kind: fault.kind, message: this.localizedIssue(fault) } } : null;
  }
  registerOnValidatorChange(fn: () => void) { this.constraintChanged = fn; }
  protected refreshValidation() { this.constraintChanged(); }
  ngOnChanges(changes: SimpleChanges) {
    if (Object.keys(changes).some(key => ["required", "minLength", "limit", "nativePattern", "minimum", "maximum", "precision", "step", "format", "validationMessages", "validateValue", "disabled"].includes(key))) this.refreshValidation();
  }
  ngDoCheck() {
    // Resolve NgControl only after construction, avoiding the accessor/validator
    // DI cycle. Observe public control events so programmatic setErrors,
    // markAsTouched and reset update OnPush state too.
    if (this.formDirective === undefined) {
      // FormField also provides a compatibility NgControl, but its fake
      // AbstractControl has no events Observable. Observe its signals instead.
      const sf = this.formInjector.get(FormField, null, { self: true });
      this.signalField.set(sf);
      this.formDirective = sf ? null : this.formInjector.get(NgControl, null, { self: true });
    }
    const control = this.formDirective?.control ?? null;
    const controlChanged = control !== this.observedControl;
    if (controlChanged) {
      this.observedSubscription?.unsubscribe();
      this.observedControl = control;
      this.observedSubscription = control?.events.subscribe(() => this.syncLegacyFormState());
    }
    // emitEvent:false intentionally skips the subscription, so reconcile once
    // on each actual host check even when the FormControl instance is unchanged.
    if (control || controlChanged) this.syncLegacyFormState();
    this.observeOwningForm(control);
  }
  private observeOwningForm(control: AbstractControl | null) {
    const container = control ? this.formInjector.get(ControlContainer, null, {skipSelf:true}) : null;
    const directive = container?.formDirective;
    // A standalone [formControl] or [ngModelOptions]="{standalone:true}"
    // inside a form does not belong to the form's model tree.
    const owner = (directive instanceof AbstractFormDirective || directive instanceof NgForm) && directive.control === control?.root ? directive : null;
    const root = owner?.control ?? null;
    if (root !== this.observedForm || owner !== this.observedFormDirective) {
      this.formSubmissionSubscription?.unsubscribe();
      this.observedForm = root;
      this.observedFormDirective = owner;
      this.formSubmissionSubscription = root?.events.subscribe(event => {
        if (event instanceof FormSubmittedEvent) this.syncLegacySubmission();
        if (event instanceof FormResetEvent) {
          // Angular clears submitted after resetting the underlying model.
          queueMicrotask(() => { if (!this.lifecycle.destroyed) this.syncLegacySubmission(); });
        }
      });
    }
    this.syncLegacySubmission();
  }
  private syncLegacySubmission() {
    this.legacySubmitted.set(this.observedFormDirective?.submitted ?? false);
  }
  private syncLegacyFormState() {
    const control = this.observedControl;
    this.formState.update(previous => {
      if (!control) return null;
      const { errors, touched, dirty, pending } = control;
      // Keep the identical signal value when nothing changed; checking a form
      // must not repeatedly invalidate OnPush views or cause form emissions.
      return previous && previous.errors === errors && previous.touched === touched && previous.dirty === dirty && previous.pending === pending
        ? previous : { errors, touched, dirty, pending };
    });
  }
  private syncLegacyFormStateAfterWrite() {
    if (!this.observedControl || this.formSyncPending) return;
    this.formSyncPending = true;
    // CVA writeValue runs before the FormControl has finished revalidating.
    // Coalesce a single post-write snapshot, including silent updates to a
    // child whose OnPush host may not itself be checked on this render.
    queueMicrotask(() => {
      this.formSyncPending = false;
      if (!this.lifecycle.destroyed) { this.syncLegacyFormState(); this.syncLegacySubmission(); }
    });
  }
  constructor() {
    this.lifecycle.onDestroy(() => {
      this.observedSubscription?.unsubscribe();
      this.formSubmissionSubscription?.unsubscribe();
    });
  }
  ngAfterViewInit() {
    // A DOM-free CVA can be constructed with no application render scheduler.
    // Only mounted views register the browser-only post-render work.
    if (this.host?.nativeElement.ownerDocument)
      afterNextRender(() => this.assignFeedbackIds(), { injector: this.formInjector });
  }
  protected markEdited() { this.localDirty.set(true); }
  protected markSubmission(){this.localSubmitted.set(true);}
  reset() { this.localTouched.set(false); this.localDirty.set(false); this.localSubmitted.set(false); }
  private host = inject<ElementRef<HTMLElement>>(ElementRef, { optional: true });
  forwardHostFocus(event: FocusEvent) {
    // CVA's Signal Forms adapter focuses its host, not its focus() API.
    // The host has already applied the caller's scroll behavior. Avoid an
    // additional scroll during delegation and ignore descendant focus events.
    if (event.target === this.host?.nativeElement) this.focus({ preventScroll: true });
  }
  focus(options?: FocusOptions) {
    if (this.off()) return;
    const root = this.host?.nativeElement;
    const target = root?.querySelector<HTMLElement>('input[type=radio]:checked:not(:disabled)')
      ?? root?.querySelector<HTMLElement>('input[type=tel]:not(:disabled)')
      ?? root?.querySelector<HTMLElement>('.vq-trigger:not(:disabled), input:not(:disabled), textarea:not(:disabled)');
    target?.focus?.(options);
  }
  consumeEscape(event: Event, expanded: boolean): boolean {
    if (!expanded || this.blocked()) return false;
    event.preventDefault();
    event.stopPropagation();
    return true;
  }
  preventReadonly(event: Event) {
    if (this.isReadonly()) event.preventDefault();
  }
  preventReadonlyKey(event: KeyboardEvent) {
    if (this.isReadonly() && [' ', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) event.preventDefault();
  }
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
    this.localTouched.set(false); this.localDirty.set(false); this.localSubmitted.set(false);
    this.syncLegacyFormStateAfterWrite();
  }
  registerOnChange(fn: (v: T) => void) {
    this.changed = fn;
  }
  registerOnTouched(fn: () => void) {
    this.touchedFn = fn;
  }
  setDisabledState(v: boolean) {
    this.locked.set(v);
    this.syncLegacyFormStateAfterWrite();
  }
  protected committedValuesEqual(before:T,after:T):boolean { return Object.is(before,after); }
  commit(v: T) {
    if (this.blocked()) return;
    this.markEdited();
    const before = this.current();
    if (this.external()) this.external.set({ value: v });
    else this.binding().set(v);
    this.changed(v);
    const after = this.current();
    if (!this.committedValuesEqual(before,after)) this.committed.emit(after);
  }
  // The browser changes its native property before invoking the CVA. A
  // synchronous form subscriber may write the previous (or a corrected) value
  // back before Angular checks bindings; reconcile the actual event target.
  commitNative(element: HTMLInputElement | HTMLTextAreaElement, value: T) {
    this.commit(value);
    const final = this.current();
    if (!Object.is(final, value)) {
      if ('checked' in element && element.type === 'checkbox') {
        element.checked = !!final;
      } else {
        element.value = final == null ? '' : String(final);
      }
    }
  }
  leave(ev: FocusEvent, group: HTMLElement) {
    if (!group.contains(ev.relatedTarget as Node | null)) this.blur();
  }
  blur() {
    this.localTouched.set(true);
    this.touchedFn();
    this.touch.emit();
  }
}
// Keep the panel inside its original Angular focus group, while the native
// top layer prevents clipping by scrollable, positioned or transformed
// ancestors. CSS keeps a locally anchored, out-of-flow fallback.
@Directive({
  selector: '[vqPanelAnchor]',
  standalone: true,
})
class PickerPanelOverlay {
  anchor = input.required<HTMLElement>({ alias: 'vqPanelAnchor' });
  preferredWidth = input<number | undefined>(undefined, { alias: 'vqPanelWidth' });
  logicalStart = input(false, { alias: 'vqPanelLogicalStart' });
  private readonly panel = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroy = inject(DestroyRef);
  private readonly zone = inject(NgZone);

  constructor() {
    afterNextRender(() => this.zone.runOutsideAngular(() => this.mount()));
  }

  private mount() {
    const panel = this.panel;
    const win = panel.ownerDocument.defaultView;
    if (!win || this.destroy.destroyed || !panel.isConnected ||
        typeof panel.showPopover !== 'function') return;
    panel.setAttribute('popover', 'manual');
    try {
      panel.showPopover();
    } catch {
      // Inactive documents cannot show a top-layer element. Retain the CSS
      // fallback instead of leaving the panel hidden.
      panel.removeAttribute('popover');
      return;
    }
    const anchor = this.anchor();
    const viewport = win.visualViewport;
    const position = () => {
      if (!panel.isConnected || !anchor.isConnected) return;
      const actual=visibleAnchorRect(anchor);if(!actual){panel.style.visibility='hidden';return;}panel.style.visibility='';const rect=actual;
      const left = viewport?.offsetLeft ?? 0;
      const top = viewport?.offsetTop ?? 0;
      const right = left + (viewport?.width ?? panel.ownerDocument.documentElement.clientWidth);
      const bottom = top + (viewport?.height ?? panel.ownerDocument.documentElement.clientHeight);
      const edge = 6, gap = 6;
      const preferred = this.preferredWidth();
      const width = Math.max(0, Math.min(preferred !== undefined && Number.isFinite(preferred) && preferred > 0 ? preferred : rect.width, right - left - 2 * edge));
      const start = this.logicalStart() && win.getComputedStyle(anchor).direction === 'rtl' ? rect.right - width : rect.left;
      const x = Math.max(left + edge, Math.min(start, right - edge - width));
      panel.style.width = width + 'px';
      panel.style.left = x + 'px';
      // scrollHeight measures content even if a preceding placement constrained
      // the panel; include the borders when comparing available room.
      const desired = panel.scrollHeight + (panel.offsetHeight - panel.clientHeight);
      const below = Math.max(0, bottom - edge - rect.bottom - gap);
      const above = Math.max(0, rect.top - gap - top - edge);
      const flip = below < desired && above > below;
      panel.style.maxHeight = (flip ? above : below) + 'px';
      panel.style.top = (flip ? rect.top - gap - panel.getBoundingClientRect().height : rect.bottom + gap) + 'px';
    };
    position();
    // While open, follow geometry changes (including movement caused by sibling
    // layout, not just window scroll/resize). Avoid repeated writes when stable,
    // and stop immediately when the conditional panel is destroyed.
    let frame = 0;
    let geometry = '';
    const follow = () => {
      if (!panel.isConnected || this.destroy.destroyed) return;
      const rect=visibleAnchorRect(anchor);
      const key = [rect?.left,rect?.top,rect?.width,rect?.height,panel.scrollHeight, this.preferredWidth(),this.logicalStart() ? win.getComputedStyle(anchor).direction : "",
        viewport?.offsetLeft, viewport?.offsetTop, viewport?.width, viewport?.height,
        panel.ownerDocument.documentElement.clientWidth,
        panel.ownerDocument.documentElement.clientHeight].join(',');
      if (geometry !== key) { geometry = key; position(); }
      frame = win.requestAnimationFrame(follow);
    };
    frame = win.requestAnimationFrame(follow);
    this.destroy.onDestroy(() => win.cancelAnimationFrame(frame));
  }
}
const field = controlDensity + fieldIconStyles + `
:host{display:block;color:var(--vq-text,inherit);font:inherit;width:var(--vq-control-width,auto);--a:var(--vq-accent,#5344ce)}
:host([data-appearance=filled]) :is(select,textarea,input:not([type=checkbox],[type=radio])){background:color-mix(in srgb,var(--a) 9%,var(--vq-surface,Canvas))}label,legend{font-size:.9em;font-weight:550}fieldset{padding:0;border:0;margin:0}
input,select,textarea{display:block;background-color:var(--vq-surface,Canvas);color:inherit;box-sizing:border-box;width:100%;border:1px solid var(--vq-border,#9598ad);border-radius:var(--vq-radius,9px);font:inherit;margin-top:4px;accent-color:var(--a)}
input:is([type=checkbox],[type=radio]){display:inline;width:1.2em;height:1.2em;vertical-align:middle;margin:0 .5em 0 0}
input[role=switch]{appearance:none;width:2.6em;height:1.5em;background:#787d90;border:none;padding:3px;border-radius:2em}
[role=switch]:checked{background-color:var(--a)}[role=switch]:before{content:"";display:block;width:calc(1.65em - 6px);height:calc(1.65em - 6px);background:white;border-radius:50%}[role=switch]:checked:before{margin-inline-start:auto}
input[type=color]{height:auto;padding:4px} :focus-visible{outline:2px solid var(--a);outline-offset:3px}
[aria-invalid=true],:host.ng-invalid.ng-touched :is(input,textarea,select){border-color:#c83648}
small{display:block;margin-top:4px}small[role=alert]{color:var(--vq-error-text,light-dark(#a9253c,#ff97a9))}.actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}.actions button{font:inherit;cursor:pointer;color:inherit;background:transparent;border:1px solid var(--vq-border,#979ab3);border-radius:6px;padding:4px 10px}:disabled{opacity:.6}fieldset label{display:inline-block;margin:10px 12px 0 0}

:host{--edge:var(--vq-border,#ccd2dd);--paper:var(--vq-surface,Canvas);--r:var(--vq-radius,11px);--wash:color-mix(in srgb,var(--a) 9%,var(--paper));min-width:0;max-width:100%;line-height:1.5}
*,*:before,*:after{box-sizing:border-box}
.vq-required-mark{color:var(--vq-error-text,light-dark(#a9253c,#ff97a9))}
label,legend,.vq-label{font-size:var(--vq-label-size,.875rem);font-weight:600;letter-spacing:-.01em}
input,textarea,select,.vq-frame,.vq-trigger{font:inherit;font-size:var(--_vq-font);font-weight:400;color:inherit;min-width:0;max-width:100%;width:100%;padding:var(--_vq-block-pad) var(--_vq-inline-pad);line-height:1.4;border:1px solid var(--edge);border-radius:var(--r);background-color:var(--paper);box-shadow:0 1px 3px #15193309;transition:border-color .14s,box-shadow .14s}
input:focus,textarea:focus,select:focus,.vq-frame:focus-within,.vq-trigger:focus{outline:none;border-color:var(--vq-focus,var(--a));box-shadow:0 0 0 3px color-mix(in srgb,var(--vq-focus,var(--a)) 14%,transparent)}
input:is([type=radio],[type=checkbox]):focus-visible,button:focus-visible{outline:2px solid var(--vq-focus,var(--a));outline-offset:3px}
textarea.vq-textarea{resize:vertical;overflow:auto;min-height:5rem;max-height:var(--vq-textarea-height,60vh);max-width:100%}
input[type=range]{padding:0;border:0;cursor:pointer;min-height:var(--_vq-target)}fieldset{min-width:0}fieldset label{border-radius:var(--r);padding:.55em .85em;border:1px solid var(--edge);cursor:pointer}fieldset label:has(:checked){background:var(--wash);border-color:var(--a)}
input[type=checkbox][role=switch]{display:inline-block;width:2.9em;height:1.65em;padding:3px;cursor:pointer;transition:background-color .14s}
input[role=switch]:checked{background-color:var(--a)}
input:is([type=checkbox],[type=radio]){font-size:inherit;padding:0;cursor:pointer}
input[type=color]{cursor:pointer;border-radius:var(--r)}
input[type=color]::-webkit-color-swatch{border:0;border-radius:calc(var(--r) * .65)}
input[type=range]{accent-color:var(--a)}input[type=range]:not(:focus){box-shadow:none}input[type=range]:focus-visible{outline:2px solid var(--vq-focus,var(--a));outline-offset:3px}
input:disabled,fieldset label:has(:disabled){cursor:not-allowed}
:host([data-appearance=filled]) :is(.vq-trigger,.vq-frame){background:var(--wash)}
:host([data-appearance=filled]) .vq-frame :is(input,select){background:transparent}
input[role=switch]:before{box-shadow:0 1px 3px #0003}
.vq-frame,.vq-trigger{display:flex;align-items:center;gap:.5rem;margin-top:4px}
.vq-frame{padding-block:0}
.vq-frame input,.vq-frame select{margin:0;padding:0;outline:0;box-shadow:none;background:transparent;border:0;border-radius:0;flex:1;align-self:stretch}
.vq-frame select{flex:0 0 auto;width:auto;max-width:48%;border-inline-end:1px solid var(--edge);cursor:pointer;padding-inline-end:6px}
.vq-frame svg,.vq-trigger svg{width:1rem;height:1rem;flex:none;stroke:currentColor;stroke-width:1.7;fill:none;stroke-linecap:round;stroke-linejoin:round}
button{font:inherit;color:inherit;cursor:pointer;background:none;border:0;padding:0}button:disabled{cursor:default}
.vq-suffix{display:inline-grid;place-items:center;min-width:var(--_vq-target);min-height:var(--_vq-target);color:inherit}.vq-suffix:hover{color:var(--a)}
small{font-size:.825rem;opacity:.82}small[role=alert]{opacity:1}
@media(forced-colors:active){:focus,.vq-frame:focus-within{outline:2px solid Highlight}}

input[type=search]::-webkit-search-cancel-button{appearance:none}

.vq-trigger{justify-content:space-between;text-align:start;gap:8px;cursor:pointer}
.vq-trigger[aria-expanded=true]{border-color:var(--a)}
/* The invalid border communicates state even while the distinct focus ring
   is visible. Keep this after focus/expanded styling; framed inputs keep
   their borderless interior and the wrapper displays the invalid edge. */
:is(input:not([type=checkbox],[type=radio]),textarea,select)[aria-invalid=true],.vq-frame:has([aria-invalid=true]),.vq-trigger[aria-invalid=true]{border-color:#cb354a}
.vq-trigger svg{margin-inline-start:auto;color:var(--a)}
.vq-trigger[aria-expanded=true] .vq-caret{transform:rotate(180deg)}
section:has(> .vq-panel){position:relative}
.vq-panel{position:absolute;inset:auto 0 auto 0;z-index:var(--vq-overlay-z-index,1000);padding:var(--vq-panel-padding,.5rem);font-size:var(--_vq-font);margin:6px 0 0;border-radius:var(--r);background-color:var(--paper);border:1px solid var(--edge);box-shadow:var(--vq-shadow,0 8px 24px #18204712);max-height:calc(100vh - 12px);overflow:auto;overscroll-behavior:contain}
.vq-panel[popover]{position:fixed;inset:auto;margin:0;width:auto;color:inherit;font:inherit;max-width:none;z-index:auto}
.vq-panel[popover]::backdrop{background:transparent}
.vq-panel input{margin:0 0 6px;min-height:var(--_vq-size)}
.vq-list{overflow:auto;max-height:var(--vq-list-height,16rem);scrollbar-width:thin}
.vq-option{display:flex;align-items:center;justify-content:space-between;width:100%;font-size:var(--_vq-font);min-height:var(--_vq-size);padding:var(--_vq-block-pad) var(--_vq-inline-pad);text-align:start;border-radius:calc(var(--r)*.7);overflow-wrap:anywhere}
.vq-option:hover:not(:disabled),.vq-option[aria-pressed=true],.vq-option[aria-selected=true],.vq-chip{background:var(--wash);color:var(--vq-accent-text,light-dark(var(--a),color-mix(in srgb,var(--a) 35%,white)))}
.vq-option:focus-visible{outline-offset:-2px}.vq-chip{padding:.125rem .5rem;border-radius:999px;font-size:.85em;overflow-wrap:anywhere;min-height:var(--_vq-target)}
.vq-chips{display:flex;gap:5px;flex-wrap:wrap;margin-top:7px}
.vq-clear{min-height:var(--_vq-target);min-width:var(--_vq-target);font-size:.82em;color:var(--vq-accent-text,light-dark(var(--a),color-mix(in srgb,var(--a) 35%,white)));margin-inline-start:auto}
.vq-row{display:flex;align-items:center;gap:6px}
.vq-placeholder{opacity:.64}


.vq-frame input:not(.vq-native-time,.vq-native-picker)::-webkit-calendar-picker-indicator{display:none}
.vq-nav{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-weight:600}
.vq-nav button,.vq-days button,.vq-clock button{border-radius:8px;min-height:var(--_vq-target);padding:4px;line-height:1.25}
.vq-nav button{min-width:var(--_vq-target)}
.vq-days{display:grid;gap:2px;text-align:center;font-variant-numeric:tabular-nums}
.vq-calendar-row{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px}
.vq-calendar-row>[role=gridcell]>button{width:100%}
.vq-calendar-row>[aria-selected=true]>button:enabled{background-color:var(--a);color:var(--vq-on-accent,white)}
.vq-clock{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.vq-clock div{display:grid;max-height:13rem;overflow-y:auto;scrollbar-width:thin;gap:3px;padding:4px}
.vq-panel button:hover:enabled{background:var(--wash)}
.vq-panel button:is([aria-pressed=true],[aria-selected=true]):enabled{background-color:var(--a);color:var(--vq-on-accent,white)}
.vq-panel button:disabled{opacity:.36}.vq-days small{margin:0;padding:6px 0}
.vq-panel footer{display:flex;justify-content:space-between;margin-top:8px;padding-top:8px;border-top:1px solid var(--edge);color:var(--vq-accent-text,light-dark(var(--a),color-mix(in srgb,var(--a) 35%,white)))}
.vq-panel footer button{min-height:var(--_vq-target);min-width:var(--_vq-target)}
.vq-panel button:focus-visible{outline-offset:-2px}

:host([data-has-label=false]) label>input:not([type=checkbox],[type=radio]),:host([data-has-label=false]) label>textarea,:host([data-has-label=false]) .vq-frame,:host([data-has-label=false]) .vq-trigger{margin-top:0}
:host{max-width:100%}
label>input:not([type=checkbox],[type=radio]),label>textarea,.vq-affix-frame:not(.vq-frame)>textarea,.vq-affix-frame:not(.vq-frame)>input,.vq-frame,.vq-trigger{min-height:var(--vq-control-height,var(--_vq-size))}
label>input[type=range]{min-height:var(--vq-control-height,var(--_vq-target))}
textarea.vq-textarea{min-height:var(--vq-control-height,5rem)}
.vq-affix-frame:not(.vq-frame){display:contents}
:host([data-has-label=false]) .vq-affix-frame:not(.vq-frame)>:is(input,textarea){margin-top:0}
.vq-affix{display:inline-flex;align-items:center;gap:.35em;flex:none;max-width:40%;overflow-wrap:anywhere;font-size:.9em;font-weight:500;color:var(--vq-affix-color,currentColor)}
.vq-suffix-icon{font-size:1.1em;line-height:1}
.vq-slider-value{display:block;text-align:end;font-variant-numeric:tabular-nums}
.vq-frame input,.vq-frame select{min-height:var(--_vq-target)}
small.vq-warning{color:var(--vq-warning-text,light-dark(#875000,#facc71));opacity:1;overflow-wrap:anywhere}
/* One trailing contextual affordance: error > warning > help.
   Status and contextual help are part of the field, not a second row.
   Text messages remain outside the field and independently accessible. */
.vq-field-status{display:block;max-width:100%;margin-top:4px}
.vq-field-copy{min-width:0;overflow-wrap:anywhere}
.vq-field-copy small{margin-top:0}
.vq-field-copy small+small{margin-top:4px}
.vq-pending{color:var(--vq-accent-text,light-dark(var(--a),color-mix(in srgb,var(--a) 35%,white)));opacity:1}
.vq-feedback-affixes{display:inline-flex;flex:none;align-items:center;gap:.25rem;min-width:0}
.vq-field-help{flex:none;display:inline-grid;place-items:center;color:var(--vq-accent-text,light-dark(var(--a),color-mix(in srgb,var(--a) 35%,white)));border-radius:50%;min-width:var(--_vq-target);min-height:var(--_vq-target)}
.vq-field-help:hover{background:var(--wash)}
.vq-trigger-shell.vq-frame{gap:.25rem;padding-inline-end:calc(var(--_vq-inline-pad) / 2)}
.vq-trigger-shell.vq-frame>.vq-trigger{margin:0;padding-inline-start:0;padding-inline-end:.25rem;min-width:0;min-height:calc(var(--vq-control-height,var(--_vq-size)) - 2px);flex:1;border:0;background:transparent;box-shadow:none}
.vq-trigger-shell.vq-frame>.vq-trigger:focus{outline:none;box-shadow:none}
.vq-trigger-shell:not(.vq-frame){display:flow-root}
.vq-textarea-frame.vq-frame{align-items:flex-start}
.vq-textarea-frame.vq-frame>textarea{flex:1;border:0;margin:0;padding:var(--_vq-block-pad) 0;background:transparent;box-shadow:none;outline:0;min-width:0}
.vq-textarea-frame.vq-frame>.vq-feedback-affixes{padding-block-start:var(--_vq-block-pad)}
.vq-native-frame.vq-frame>input[type=color]{padding:4px;min-height:calc(var(--vq-control-height,var(--_vq-size)) - 2px)}
.vq-inline-feedback{display:flex;align-items:center;gap:.5rem;max-width:100%;min-width:0}
.vq-inline-feedback>.vq-feedback-affixes{margin-inline-start:auto}
.vq-inline-feedback>.vq-radio-options,.vq-inline-feedback>input[type=range]{flex:1;min-width:0}
.vq-inline-feedback>input[type=range]{min-height:var(--vq-control-height,var(--_vq-target))}
.vq-inline-feedback>.vq-check-label{min-width:var(--_vq-target);overflow-wrap:anywhere}
.vq-visually-hidden{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;pointer-events:none}
`;
// Shared feedback for all field widgets. The collision-aware tooltip directive
// escapes clipped containers and supports hover, focus, touch and Escape.
const fieldAffixes = `@if (hasFieldAffixes()) {
  <span class="vq-feedback-affixes">
    @if (helpDescription() && helpIcon()) {
      <button class="vq-field-help" type="button" [disabled]="off()" [tabIndex]="effectiveTabIndex()"
        [attr.aria-label]="accessibleName() ? 'Help for ' + accessibleName() : 'Field help'"
        [vqTooltip]="helpDescription()" [vqTooltipPosition]="helpPosition()" [vqTooltipDisabled]="off()">
        @if (fieldFeedbackError() && errorIcon()) {
          ${fieldErrorIconMarkup}
        } @else if (!fieldFeedbackError() && warningText() && warningIcon()) {
          ${fieldWarningIconMarkup}
        } @else { ${fieldHelpIconMarkup} }
      </button>
    } @else if (fieldFeedbackError() && errorIcon()) {
      ${fieldErrorIconMarkup}
    } @else if (!fieldFeedbackError() && warningText() && warningIcon()) {
      ${fieldWarningIconMarkup}
    }
  </span>
}`;
const fieldMessages = `@if (displayError() || hint() || pendingMessage() || warningText()) {
  <div class="vq-field-status">
    <div class="vq-field-copy">
      @if (displayError()) {
        <small class="vq-error" [attr.id]="feedbackId('message')" role="alert">{{ displayError() }}</small>
      } @else if (hint()) {
        <small class="vq-hint" [attr.id]="feedbackId('message')">{{ hint() }}</small>
      }
      @if (pendingMessage()) {
        <small class="vq-pending" [attr.id]="feedbackId('pending')" role="status">{{ pendingMessage() }}</small>
      }
      @if (warningText()) {
        <small class="vq-warning" [attr.id]="feedbackId('warning')" role="status">{{ warningText() }}</small>
      }
    </div>
  </div>
}
@if (helpDescription()) {
  <span class="vq-visually-hidden" [attr.id]="feedbackId('help')">{{ helpDescription() }}</span>
}`;
@Component({
  imports: [VqTooltipDirective],
  selector: "vq-input",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqInput),
    },
    { provide: NG_VALIDATORS, multi: true, useExisting: forwardRef(() => VqInput) },
  ],
  styles: [field],
  template: `<div>
      @if (label()) { <label [attr.for]="inputId() || feedbackId('input')">{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</label> }<span class="vq-affix-frame" [class.vq-frame]="hasFieldAffixes() || !!prefixIcon() || !!prefixText() || !!suffixIcon() || !!suffixText()">
      @if (prefixIcon() || prefixText()) { <span class="vq-affix" aria-hidden="true">@if(prefixIcon()){<span>{{ prefixIcon() }}</span>}@if(prefixText()){<span>{{ prefixText() }}</span>}</span> }
      <input
        [attr.aria-label]="accessibleName()"
        [attr.aria-labelledby]="ariaLabelledBy() || null"
        [attr.id]="inputId() || feedbackId('input')"
        [class]="controlClass()"
        type="text"
        #e
        [placeholder]="placeholder()"
        [readOnly]="isReadonly()"
        [attr.maxlength]="limit()"
        [attr.minlength]="minLength()"
        [attr.pattern]="nativePattern()"
        [attr.inputmode]="inputMode()"
        [attr.autocomplete]="autocomplete()"
        [disabled]="off()"
        [required]="required()"
        [tabIndex]="effectiveTabIndex()"
        [attr.aria-description]="statusDescription()"
        [attr.aria-describedby]="descriptionIds()"
        [attr.aria-busy]="fieldPending() || null"
        [attr.aria-invalid]="effectiveInvalid() || null"
        (blur)="blur()"
        [value]="current() ?? ''"
        (input)="
          !$any($event).isComposing && e.value !== current() && commitNative(e, e.value)
        "
        (compositionend)="e.value !== current() && commitNative(e, e.value)"
    />
      @if (suffixIcon() || suffixText()) { <span class="vq-affix" aria-hidden="true">@if(suffixText()){<span>{{ suffixText() }}</span>}@if(suffixIcon()){<span>{{ suffixIcon() }}</span>}</span> }
      ${fieldAffixes}</span></div>
    ${fieldMessages}`,
})
export class VqInput
  extends VqControl<string>
  implements FormValueControl<string>
{
  inputId = input("");
  prefixIcon = input("");
  suffixIcon = input("");
  prefixText = input("");
  suffixText = input("");
  placeholder = input("");
  limit = input<number>();
  minLength = input<number>();
  inputMode = input<"none" | "text" | "decimal" | "numeric" | "tel" | "search" | "email" | "url">();
  nativePattern = input<string>();
  autocomplete = input<string>();
  value = model<string>("");
  protected override validationIssue(value: string): VqValidationIssue | null {
    const base = super.validationIssue(value); if (base) return base;
    return textConstraint(value, this.minLength(), this.limit(), this.nativePattern());
  }
  protected binding() {
    return this.value;
  }
}
@Component({
  selector: "vq-select:not([multiple])",
  changeDetection: CD.OnPush,
  imports: [VqTooltipDirective, PickerPanelOverlay,NgTemplateOutlet,VqIcon],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqSelect),
    },
    { provide: NG_VALIDATORS, multi: true, useExisting: forwardRef(() => VqSelect) },
  ],
  styles: [field, ` .vq-list{display:grid;gap:var(--vq-option-gap,4px)} .vq-trigger span:first-child{min-width:0;overflow-wrap:anywhere} .vq-caret{flex:none;margin-inline-start:auto} .vq-sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)} .vq-option-group{display:grid;gap:var(--vq-option-gap,4px)} .vq-option-group-label{padding-inline:.5rem;font-size:var(--_vq-detail-font,.8rem);font-weight:650;color:var(--vq-muted,inherit)} .vq-choice-option-copy{display:grid;text-align:start;min-width:0;overflow-wrap:anywhere;flex:1} .vq-choice-option-copy small{font-size:var(--_vq-detail-font,.8rem);opacity:.8} `],
  template: `<section
    #root
    (focusout)="exitGroup($event, root)" (focusin)="rememberChoiceFocus($event)"
    (keydown.escape)="consumeEscape($event, expanded()) ? close(trigger) : null"
  >
    @if (label() || (clearable() && current()?.length)) {
    <div class="vq-row">
      @if (label()) { <label class="vq-label" [attr.for]="inputId() || feedbackId('input')">{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</label> }
      @if (clearable() && current()?.length) {
        <button
          class="vq-clear"
          type="button"
          [tabIndex]="effectiveTabIndex()"
          [disabled]="blocked() || waiting()"
          (click)="trigger.focus(); clear()"
        >
          {{ clearText() }}
        </button>
      }
    </div>
    }
    <div class="vq-trigger-shell" [class.vq-frame]="hasFieldAffixes()" #triggerFrame>
    <button
      class="vq-trigger"
      [class]="controlClass()"
      role="combobox"
      [attr.id]="inputId() || feedbackId('input')"
      [attr.aria-readonly]="isReadonly() || null"
      [attr.aria-required]="required() || null"
      [attr.aria-description]="statusDescription()"
        [attr.aria-describedby]="descriptionIds()"
        [attr.aria-busy]="fieldPending() || null"
      #trigger
      type="button"
      [disabled]="off()"
      [attr.aria-label]="(accessibleName() ? accessibleName() + ' ' : '') + summary()"
      [attr.aria-labelledby]="ariaLabelledBy().trim() ? ariaLabelledBy().trim() + (feedbackId('summary') ? ' ' + feedbackId('summary') : '') : null"
      [attr.aria-invalid]="effectiveInvalid()"
      [tabIndex]="effectiveTabIndex()"
      aria-haspopup="listbox"
      [attr.aria-expanded]="expanded() && !blocked()"
      [attr.aria-controls]="expanded() && !blocked() ? feedbackId('options') : null"
      (click)="expanded() ? close(trigger) : show(root)"
      (keydown.arrowdown)="show(root); $event.preventDefault()"
      (keydown.arrowup)="show(root, true); $event.preventDefault()"
    >
      <span [attr.id]="selectionTemplate()?null:feedbackId('summary')" [class.vq-placeholder]="!current()?.length">@if(selectionTemplate();as tpl){<ng-container [ngTemplateOutlet]="tpl" [ngTemplateOutletContext]="summaryContext()"/>}@else{ {{ summary() }} }</span>@if(selectionTemplate()){<span class="vq-sr-only" [attr.id]="feedbackId('summary')">{{summary()}}</span>}
      @if (showCaret()) {
        @if (caretIcon()) { <span class="vq-caret" aria-hidden="true">{{ caretIcon() }}</span> }
        @else {
          <svg class="vq-caret" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        }
      }
    </button>
    ${fieldAffixes}
    </div>

    @if (expanded() && !blocked()) {
      <div
        class="vq-panel"
        [class]="panelClass()"
        [vqPanelAnchor]="triggerFrame"
        [vqPanelWidth]="panelWidth()"
        (keydown)="move($event, root)"
        role="group"
        [attr.aria-label]="(accessibleName() || 'Choice') + ' options' "
      >
        @if (searchable()) {
          <input
            type="search"
            [tabIndex]="effectiveTabIndex()"
            [attr.aria-label]="'Search ' + (accessibleName() || 'options')"
            [placeholder]="searchPlaceholder()"
            [value]="query()"
            (input)="filter($event)"
            (keydown.enter)="submitSearch($event, trigger)"
          />
        }

        <div class="vq-list" [class]="listClass()" [style.gap]="optionGap()" role="listbox"
          [attr.id]="feedbackId('options')" [attr.aria-required]="required() || null" [attr.aria-label]="accessibleName() || 'Options'" [attr.aria-labelledby]="ariaLabelledBy() || null" [attr.aria-busy]="waiting() || null">
          @if (
            !required() && !clearable() && !waiting() && !query() && current()
          ) {
            <button
              type="button"
              class="vq-option vq-empty"
              [class]="optionClass()"
              role="option" aria-selected="false"
              [attr.data-choice-index]="-1"
              [tabIndex]="choiceTabIndex(-1)"
              (focus)="activeChoice.set(undefined)"
              (click)="close(trigger); clear()"
            >
              {{ placeholder() }}
            </button>
          }
          @if (!waiting()) {
            @for(group of optionGroups();track group.key){<div class="vq-option-group" [style.gap]="optionGap()" [attr.role]="group.label?'group':null" [attr.aria-label]="group.label||null">@if(group.label){<span class="vq-option-group-label" aria-hidden="true">{{group.label}}</span>} @for(entry of group.entries;track entry.option.id){@let x=entry.option;@let i=entry.index;
              <button
                type="button"
                class="vq-option"
                [class]="optionClass()"
                role="option" [attr.aria-label]="x.label+(x.description?', '+x.description:'')"
                [attr.aria-selected]="selected().has(x.id)"
                [attr.aria-disabled]="x.disabled || null"
                [attr.data-choice-index]="i"
                [tabIndex]="choiceTabIndex(i)"
                (focus)="activeChoice.set(x.id)"
                [disabled]="!!x.disabled"
                (click)="pick(x, trigger)"
              >
                @if(optionTemplate();as tpl){<ng-container [ngTemplateOutlet]="tpl" [ngTemplateOutletContext]="{ $implicit:x, selected:selected().has(x.id), query:query() }"/>}@else{
                  @if(x.icon){<vq-icon [name]="x.icon"/>}<span class="vq-choice-option-copy"><span>{{x.label}}</span>@if(x.description){<small>{{x.description}}</small>}</span>
                }
                @if (selected().has(x.id) && selectedIcon()) {
                  <b aria-hidden="true">{{ selectedIcon() }}</b>
                }
              </button>
            }</div>}
          }
        </div>
        @if (waiting()) { <small role="status">{{ loadingText() }}</small> }
        @else if (!matches().length) { <small role="status">{{ emptyText() }}</small> }
      </div>
    }
    ${fieldMessages}
  </section>`,
})
export class VqSelect
  extends VqControl<string>
  implements FormValueControl<string>
{
  inputId = input("");
  expanded = signal(false);
  /** Undefined retains self-managed behavior. A bound boolean is authoritative; openChange requests are proposals. */
  open=input<boolean>();
  openChange=output<boolean>();
  private openBackwards=false;
  activeChoice = signal<string | null | undefined>(null);
  private choiceHost=inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private choiceFocus:HTMLElement|null=null;private choiceOwnsFocus=false;
  rememberChoiceFocus(event:FocusEvent){this.choiceFocus=event.target as HTMLElement;this.choiceOwnsFocus=true;}
  constructor(){super();effect(()=>{this.open();this.blocked();untracked(()=>this.reconcileOpen());});afterRenderEffect(()=>{this.matches();const open=this.expanded();if(!open)return;untracked(()=>{
    const doc=this.choiceHost.ownerDocument,previous=this.choiceFocus;if(!this.choiceOwnsFocus||!previous||previous.isConnected||doc.activeElement!==doc.body)return;
    const target=this.choiceHost.querySelector<HTMLElement>('.vq-panel input')??this.choiceHost.querySelector<HTMLElement>('.vq-option:not(:disabled)')??this.choiceHost.querySelector<HTMLElement>('.vq-trigger');target?.focus();
  });});}

  private typeAhead = "";
  private typedAt = 0;
  choiceTabIndex(index: number): number {
    if (this.effectiveTabIndex() < 0 || this.waiting()) return -1;
    const options = this.matches();
    const active = this.activeChoice();
    const activeIndex = options.findIndex(x => !x.disabled && x.id === active);
    // Selected enabled row is the initial tab stop; search remains its own
    // editable field. Disabled results never receive roving focus.
    const selected = options.findIndex(x => !x.disabled && this.selected().has(x.id));
    const first = options.findIndex(x => !x.disabled);
    const target = active === undefined ? -1 : activeIndex >= 0 ? activeIndex : selected >= 0 ? selected : first;
    return index === target ? this.effectiveTabIndex() : -1;
  }
  override ngOnChanges(changes: SimpleChanges) {super.ngOnChanges(changes);this.reconcileOpen();}
  override setDisabledState(value: boolean) {super.setDisabledState(value);this.reconcileOpen();}
  private reconcileOpen(){
    if(this.blocked()){if(this.expanded()){this.applyOpen(false,this.choiceHost);this.openChange.emit(false);}return;}
    const owner=this.open();if(owner!==undefined&&owner!==this.expanded()){this.applyOpen(owner,this.choiceHost,this.openBackwards);this.openBackwards=false;}
  }
  private applyOpen(value:boolean,root:HTMLElement,backwards=false){
    if(this.expanded()===value)return;
    if(value){this.activeChoice.set(null);this.expanded.set(true);this.expandedChange.emit(true);
      const win=root.ownerDocument.defaultView;if(!win)return;win.setTimeout(()=>{if(!this.expanded()||!root.contains(root.ownerDocument.activeElement))return;const search=root.querySelector<HTMLElement>('.vq-panel input'),rows=Array.from(root.querySelectorAll<HTMLElement>('.vq-option:not(:disabled)')),selected=rows.find(row=>row.getAttribute('aria-selected')==='true');(search??selected??(backwards?rows.at(-1):rows[0]))?.focus();});return;}
    const active=root.ownerDocument.activeElement;if(!this.blocked()&&active&&root.querySelector('.vq-panel')?.contains(active))root.querySelector<HTMLElement>('.vq-trigger')?.focus();
    this.expanded.set(false);this.expandedChange.emit(false);this.resetSearch();this.activeChoice.set(null);this.typeAhead='';
  }
  private collapse(){if(!this.expanded())return;if(this.open()===undefined)this.applyOpen(false,this.choiceHost);this.openChange.emit(false);}
  lookup = computed(() => new Map(this.normalizedOptions().map((o) => [o.id, o])));
  summary = computed(
    () =>
      this.lookup().get(this.current())?.label ||
      this.current() ||
      this.placeholder(),
  );
  summaryContext():VqChoiceSummaryContext {const key=this.current(),option=this.lookup().get(key);return {$implicit:this.summary(),keys:key?[key]:[],options:option?[option]:[]};}
  show(root: HTMLElement, backwards = false) {
    if(this.blocked()||this.expanded())return;
    if(this.open()===undefined)this.applyOpen(true,root,backwards);else this.openBackwards=backwards;
    this.openChange.emit(true);
  }
  close(trigger:HTMLButtonElement){if(!this.expanded())return;if(this.open()===undefined)trigger.focus();this.collapse();}
  exitGroup(e: FocusEvent, root: HTMLElement) {
    if (root.contains(e.relatedTarget as Node | null))return;
    const previous=e.target as HTMLElement;
    if(!e.relatedTarget&&this.expanded()&&previous?.classList.contains('vq-option')){
      queueMicrotask(()=>{const doc=root.ownerDocument;if(!root.isConnected||!this.expanded())return;
        if(!previous.isConnected&&doc.activeElement===doc.body){const target=root.querySelector<HTMLElement>('.vq-panel input')??root.querySelector<HTMLElement>('.vq-option:not(:disabled)')??root.querySelector<HTMLElement>('.vq-trigger');target?.focus();return;}
        if(!root.contains(doc.activeElement)){this.choiceOwnsFocus=false;this.collapse();this.blur();}
      });return;
    }
    this.choiceOwnsFocus=false;this.collapse();this.blur();
  }
  move(e: KeyboardEvent, root: HTMLElement) {
    if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
    const target = e.target as HTMLElement;
    const isInput = target.tagName === "INPUT";
    if (isInput && ["Home", "End"].includes(e.key)) return;
    const rows = Array.from(root.querySelectorAll<HTMLElement>(".vq-option:not(:disabled)"));
    if (!rows.length) return;
    const i = rows.indexOf(target);
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      rows[e.key === "Home" ? 0 : e.key === "End" ? rows.length - 1 :
        e.key === "ArrowDown" ? (i + 1) % rows.length : i <= 0 ? rows.length - 1 : i - 1].focus();
      return;
    }
    // Native input owns text editing and composition. Option type-ahead is
    // independent of query filtering and never changes the selected model.
    if (isInput || i < 0 || e.key.length !== 1 || e.key === " ") return;
    const now = Date.now();
    this.typeAhead = (now - this.typedAt < 600 ? this.typeAhead : "") + e.key.toLocaleLowerCase();
    this.typedAt = now;
    const query = [...new Set(this.typeAhead)].length === 1 ? this.typeAhead[0] : this.typeAhead;
    const ordered = [...rows.slice(i + 1), ...rows.slice(0, i + 1)];
    const found = ordered.find(row => (row.getAttribute('aria-label') ?? row.textContent ?? "").trim().toLocaleLowerCase().startsWith(query));
    if (found) { e.preventDefault(); found.focus(); }
  }
  submitSearch(e: Event, t: HTMLButtonElement) {
    if ((e as KeyboardEvent).isComposing) return;
    e.preventDefault();
    const x = this.matches().find((o) => !o.disabled);
    if (x) this.pick(x, t);
  }
  pick(x: VqOption, t: HTMLButtonElement) {
    if (this.blocked() || this.waiting() || x.disabled || !this.matches().includes(x)) return;
    this.commit(x.id);
    this.close(t);
  }

  value = model<string>("");
  protected binding() {
    return this.value;
  }

  searchable = input(false);
  clearable = input(false);
  loading = input(false);
  filterMode=input<'local'|'external'>('local');
  /** Echo the query for the current external result; mismatched results cannot be selected. */
  resultQuery=input<string>();
  optionTemplate=input<TemplateRef<VqOptionContext>>();
  selectionTemplate=input<TemplateRef<VqChoiceSummaryContext>>();
  waiting=computed(()=>this.loading()||(this.filterMode()==='external'&&this.resultQuery()!==undefined&&this.resultQuery()!==this.query()));
  readonly normalizedOptions=computed(()=>uniqueChoiceOptions(this.options()));
  readonly optionGroups=computed(()=>groupChoiceOptions(this.matches()));

  searchPlaceholder = input("Search…");
  emptyText = input("No matches");
  loadingText = input("Loading…");
  clearText = input("Clear");
  panelWidth = input<number>();
  panelClass = input("");
  listClass = input("");
  optionClass = input("");
  optionGap = input<string>();
  showCaret = input(true);
  caretIcon = input("");
  selectedIcon = input("✓");
  expandedChange = output<boolean>();
  searchChange = output<string>();
  cleared = output<void>();
  query = signal("");
  selected = computed(() => new Set<string>([this.current()]));
  matches = computed(() => {
    const q = this.searchable() ? this.query().trim().toLocaleLowerCase() : "";
    return this.waiting()?[]:this.normalizedOptions().filter(
      (o) =>
        this.filterMode()==='external'||!q ||
        o.label.toLocaleLowerCase().includes(q) ||
        o.id.toLocaleLowerCase().includes(q)||o.description?.toLocaleLowerCase().includes(q)||o.group?.toLocaleLowerCase().includes(q),
    );
  });
  filter(event: Event) {
    const q = (event.target as HTMLInputElement).value;
    this.activeChoice.set(null);
    this.query.set(q);
    this.searchChange.emit(q);
  }
  resetSearch() {
    if (this.query()) {
      this.query.set("");
      this.searchChange.emit("");
    }
  }
  clear() {
    if (this.blocked() || this.waiting()) return;
    const before=this.current();this.commit("");
    this.resetSearch();
    if(before&&this.current()==="")this.cleared.emit();
  }
  placeholder = input("Choose…");
  options = input.required<readonly VqOption[]>();
}
@Component({
  selector: "vq-multi-select, vq-select[multiple]",
  changeDetection: CD.OnPush,
  imports: [VqTooltipDirective, PickerPanelOverlay,NgTemplateOutlet,VqIcon],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqMultiSelect),
    },
    { provide: NG_VALIDATORS, multi: true, useExisting: forwardRef(() => VqMultiSelect) },
  ],
  styles: [field, ` .vq-list{display:grid;gap:var(--vq-option-gap,4px)} .vq-trigger span:first-child{min-width:0;overflow-wrap:anywhere} .vq-caret{flex:none;margin-inline-start:auto} .vq-sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)} .vq-option-group{display:grid;gap:var(--vq-option-gap,4px)} .vq-option-group-label{padding-inline:.5rem;font-size:var(--_vq-detail-font,.8rem);font-weight:650;color:var(--vq-muted,inherit)} .vq-choice-option-copy{display:grid;text-align:start;min-width:0;overflow-wrap:anywhere;flex:1} .vq-choice-option-copy small{font-size:var(--_vq-detail-font,.8rem);opacity:.8} `],
  template: `<section
    #root
    (focusout)="exitGroup($event, root)" (focusin)="rememberChoiceFocus($event)"
    (keydown.escape)="consumeEscape($event, expanded()) ? close(trigger) : null"
  >
    @if (label() || (clearable() && current()?.length)) {
    <div class="vq-row">
      @if (label()) { <label class="vq-label" [attr.for]="inputId() || feedbackId('input')">{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</label> }
      @if (clearable() && current()?.length) {
        <button
          class="vq-clear"
          type="button"
          [tabIndex]="effectiveTabIndex()"
          [disabled]="blocked() || waiting() || !canClear()"
          (click)="trigger.focus(); clear()"
        >
          {{ clearText() }}
        </button>
      }
    </div>
    }
    <div class="vq-trigger-shell" [class.vq-frame]="hasFieldAffixes()" #triggerFrame>
    <button
      class="vq-trigger"
      [class]="controlClass()"
      role="combobox"
      [attr.id]="inputId() || feedbackId('input')"
      [attr.aria-readonly]="isReadonly() || null"
      [attr.aria-required]="required() || null"
      [attr.aria-description]="statusDescription()"
        [attr.aria-describedby]="descriptionIds()"
        [attr.aria-busy]="fieldPending() || null"
      #trigger
      type="button"
      [disabled]="off()"
      [attr.aria-label]="(accessibleName() ? accessibleName() + ' ' : '') + summary()"
      [attr.aria-labelledby]="ariaLabelledBy().trim() ? ariaLabelledBy().trim() + (feedbackId('summary') ? ' ' + feedbackId('summary') : '') : null"
      [attr.aria-invalid]="effectiveInvalid()"
      [tabIndex]="effectiveTabIndex()"
      aria-haspopup="listbox"
      [attr.aria-expanded]="expanded() && !blocked()"
      [attr.aria-controls]="expanded() && !blocked() ? feedbackId('options') : null"
      (click)="expanded() ? close(trigger) : show(root)"
      (keydown.arrowdown)="show(root); $event.preventDefault()"
      (keydown.arrowup)="show(root, true); $event.preventDefault()"
    >
      <span [attr.id]="selectionTemplate()?null:feedbackId('summary')" [class.vq-placeholder]="!current()?.length">@if(selectionTemplate();as tpl){<ng-container [ngTemplateOutlet]="tpl" [ngTemplateOutletContext]="summaryContext()"/>}@else{ {{ summary() }} }</span>@if(selectionTemplate()){<span class="vq-sr-only" [attr.id]="feedbackId('summary')">{{summary()}}</span>}
      @if (showCaret()) {
        @if (caretIcon()) { <span class="vq-caret" aria-hidden="true">{{ caretIcon() }}</span> }
        @else {
          <svg class="vq-caret" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        }
      }
    </button>
    ${fieldAffixes}
    </div>
    @if (showChips() && selected().size) {
    <div class="vq-chips">
      @for (id of visibleChips(); track id) {
        <button
          type="button"
          class="vq-chip"
          [class]="chipClass()"
          [tabIndex]="effectiveTabIndex()"
          [disabled]="blocked() || waiting() || !removable(id)"
          [attr.aria-label]="removable(id) ? removeLabel() + ' ' + (lookup().get(id)?.label || id) : (lookup().get(id)?.label || id)"
          (click)="trigger.focus(); remove(id)"
        >
          {{ lookup().get(id)?.label || id }} @if(removable(id)){<span aria-hidden="true">{{ chipRemoveIcon() }}</span>}
        </button>
      }
      @if(overflowCount()>0){<button class="vq-chip" type="button" [tabIndex]="effectiveTabIndex()" [disabled]="off()" [attr.aria-expanded]="allChipsVisible()" [attr.aria-label]="allChipsVisible()?collapseChipsLabel():expandChipsLabel()+' '+overflowCount()" (click)="allChipsVisible.update(v=>!v)">{{allChipsVisible()?collapseChipsLabel():'+'+overflowCount()+' '+moreChipsText()}}</button>}
    </div>
    }
    @if (expanded() && !blocked()) {
      <div
        class="vq-panel"
        [class]="panelClass()"
        [vqPanelAnchor]="triggerFrame"
        [vqPanelWidth]="panelWidth()"
        (keydown)="move($event, root)"
        role="group"
        [attr.aria-label]="(accessibleName() || 'Choice') + ' options' "
      >
        @if (searchable() || tagMode()) {
          <input
            type="search"
            [tabIndex]="effectiveTabIndex()"
            [attr.aria-label]="'Search ' + (accessibleName() || 'options')"
            [placeholder]="searchPlaceholder()"
            [value]="query()"
            (input)="filter($event)"
            (keydown.enter)="submitSearch($event, trigger)"
          />
        }
        @if(tagMode() && tagCandidate()) {<button type="button" class="vq-clear" [disabled]="!canCreateTag()" [tabIndex]="effectiveTabIndex()" (click)="createTag()">{{createTagLabel()}} {{tagCandidate()}}</button>@if(tagProblem()){<small role="status">{{tagProblem()}}</small>}}
        @if (bulk()) {
          <button
            type="button"
            class="vq-clear"
            [tabIndex]="effectiveTabIndex()"
            [disabled]="waiting() || atLimit()"
            (click)="all()"
          >
            {{ selectMatchesText() }}
          </button>
        }
        <div class="vq-list" [class]="listClass()" [style.gap]="optionGap()" [style.max-height.em]="size() * 3" role="listbox" aria-multiselectable="true"
          [attr.id]="feedbackId('options')" [attr.aria-required]="required() || null" [attr.aria-label]="accessibleName() || 'Options'" [attr.aria-labelledby]="ariaLabelledBy() || null" [attr.aria-busy]="waiting() || null">
          @if (!waiting()) {
            @for(group of optionGroups();track group.key){<div class="vq-option-group" [style.gap]="optionGap()" [attr.role]="group.label?'group':null" [attr.aria-label]="group.label||null">@if(group.label){<span class="vq-option-group-label" aria-hidden="true">{{group.label}}</span>} @for(entry of group.entries;track entry.option.id){@let x=entry.option;@let i=entry.index;
              <button
                type="button"
                class="vq-option"
                [class]="optionClass()"
                role="option" [attr.aria-label]="x.label+(x.description?', '+x.description:'')"
                [attr.aria-selected]="selected().has(x.id)"
                [attr.aria-disabled]="optionBlocked(x) || null"
                [attr.data-choice-index]="i"
                [tabIndex]="choiceTabIndex(i)"
                (focus)="activeChoice.set(x.id)"
                [disabled]="optionBlocked(x)"
                (click)="pick(x, trigger)"
              >
                @if(optionTemplate();as tpl){<ng-container [ngTemplateOutlet]="tpl" [ngTemplateOutletContext]="{ $implicit:x, selected:selected().has(x.id), query:query() }"/>}@else{
                  @if(x.icon){<vq-icon [name]="x.icon"/>}<span class="vq-choice-option-copy"><span>{{x.label}}</span>@if(x.description){<small>{{x.description}}</small>}</span>
                }
                @if (selected().has(x.id) && selectedIcon()) {
                  <b aria-hidden="true">{{ selectedIcon() }}</b>
                }
              </button>
            }</div>}
          }
        </div>
        @if (waiting()) { <small role="status">{{ loadingText() }}</small> }
        @else if(atLimit()){<small role="status">{{selectionLimitText()}}</small>}
        @else if (!matches().length) { <small role="status">{{ emptyText() }}</small> }
      </div>
    }
    ${fieldMessages}
  </section>`,
})
export class VqMultiSelect
  extends VqControl<string[]>
  implements FormValueControl<string[]>
{
  inputId = input("");
  expanded = signal(false);
  /** Undefined retains self-managed behavior. A bound boolean is authoritative; openChange requests are proposals. */
  open=input<boolean>();
  openChange=output<boolean>();
  private openBackwards=false;
  activeChoice = signal<string | null | undefined>(null);
  private choiceHost=inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private choiceFocus:HTMLElement|null=null;private choiceOwnsFocus=false;
  rememberChoiceFocus(event:FocusEvent){this.choiceFocus=event.target as HTMLElement;this.choiceOwnsFocus=true;}
  constructor(){super();effect(()=>{this.open();this.blocked();untracked(()=>this.reconcileOpen());});afterRenderEffect(()=>{this.matches();this.selected();this.maximumSelection();const open=this.expanded();if(!open)return;untracked(()=>{
    const doc=this.choiceHost.ownerDocument,previous=this.choiceFocus;if(!this.choiceOwnsFocus||!previous||(previous.isConnected&&!previous.matches(':disabled'))||doc.activeElement!==doc.body)return;
    const target=this.choiceHost.querySelector<HTMLElement>('.vq-panel input')??this.choiceHost.querySelector<HTMLElement>('.vq-option:not(:disabled)')??this.choiceHost.querySelector<HTMLElement>('.vq-trigger');target?.focus();
  });});}

  private typeAhead = "";
  private typedAt = 0;
  choiceTabIndex(index: number): number {
    if (this.effectiveTabIndex() < 0 || this.waiting()) return -1;
    const options = this.matches();
    const active = this.activeChoice();
    const activeIndex = options.findIndex(x => !this.optionBlocked(x) && x.id === active);
    // Selected enabled row is the initial tab stop; search remains its own
    // editable field. Disabled results never receive roving focus.
    const selected = options.findIndex(x => !this.optionBlocked(x) && this.selected().has(x.id));
    const first = options.findIndex(x => !this.optionBlocked(x));
    const target = active === undefined ? -1 : activeIndex >= 0 ? activeIndex : selected >= 0 ? selected : first;
    return index === target ? this.effectiveTabIndex() : -1;
  }
  override ngOnChanges(changes: SimpleChanges) {super.ngOnChanges(changes);this.reconcileOpen();if(changes['maxSelected'])this.refreshValidation();}
  override setDisabledState(value: boolean) {super.setDisabledState(value);this.reconcileOpen();}
  private reconcileOpen(){
    if(this.blocked()){if(this.expanded()){this.applyOpen(false,this.choiceHost);this.openChange.emit(false);}return;}
    const owner=this.open();if(owner!==undefined&&owner!==this.expanded()){this.applyOpen(owner,this.choiceHost,this.openBackwards);this.openBackwards=false;}
  }
  private applyOpen(value:boolean,root:HTMLElement,backwards=false){
    if(this.expanded()===value)return;
    if(value){this.activeChoice.set(null);this.expanded.set(true);this.expandedChange.emit(true);
      const win=root.ownerDocument.defaultView;if(!win)return;win.setTimeout(()=>{if(!this.expanded()||!root.contains(root.ownerDocument.activeElement))return;const search=root.querySelector<HTMLElement>('.vq-panel input'),rows=Array.from(root.querySelectorAll<HTMLElement>('.vq-option:not(:disabled)')),selected=rows.find(row=>row.getAttribute('aria-selected')==='true');(search??selected??(backwards?rows.at(-1):rows[0]))?.focus();});return;}
    const active=root.ownerDocument.activeElement;if(!this.blocked()&&active&&root.querySelector('.vq-panel')?.contains(active))root.querySelector<HTMLElement>('.vq-trigger')?.focus();
    this.expanded.set(false);this.expandedChange.emit(false);this.resetSearch();this.activeChoice.set(null);this.typeAhead='';
  }
  private collapse(){if(!this.expanded())return;if(this.open()===undefined)this.applyOpen(false,this.choiceHost);this.openChange.emit(false);}
  lookup = computed(() => new Map(this.normalizedOptions().map((o) => [o.id, o])));
  summary = computed(() =>
    this.selected().size
      ? this.summaryMode() === "labels"
        ? [...this.selected()].map(id => this.lookup().get(id)?.label || id).join(", ")
        : this.selected().size + " " + this.selectedText()
      : this.placeholder(),
  );
  summaryContext():VqChoiceSummaryContext {const keys=[...this.selected()];return {$implicit:this.summary(),keys,options:keys.map(key=>this.lookup().get(key)).filter((x):x is VqOption=>!!x)};}
  show(root: HTMLElement, backwards = false) {
    if(this.blocked()||this.expanded())return;
    if(this.open()===undefined)this.applyOpen(true,root,backwards);else this.openBackwards=backwards;
    this.openChange.emit(true);
  }
  close(trigger:HTMLButtonElement){if(!this.expanded())return;if(this.open()===undefined)trigger.focus();this.collapse();}
  exitGroup(e: FocusEvent, root: HTMLElement) {
    if (root.contains(e.relatedTarget as Node | null))return;
    const previous=e.target as HTMLElement;
    if(!e.relatedTarget&&this.expanded()&&previous?.closest('.vq-panel')){
      queueMicrotask(()=>{const doc=root.ownerDocument;if(!root.isConnected||!this.expanded())return;
        if((!previous.isConnected||previous.matches(':disabled'))&&doc.activeElement===doc.body){const target=root.querySelector<HTMLElement>('.vq-panel input')??root.querySelector<HTMLElement>('.vq-option:not(:disabled)')??root.querySelector<HTMLElement>('.vq-trigger');target?.focus();return;}
        if(!root.contains(doc.activeElement)){this.choiceOwnsFocus=false;this.collapse();this.blur();}
      });return;
    }
    this.choiceOwnsFocus=false;this.collapse();this.blur();
  }
  move(e: KeyboardEvent, root: HTMLElement) {
    if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
    const target = e.target as HTMLElement;
    const isInput = target.tagName === "INPUT";
    if (isInput && ["Home", "End"].includes(e.key)) return;
    const rows = Array.from(root.querySelectorAll<HTMLElement>(".vq-option:not(:disabled)"));
    if (!rows.length) return;
    const i = rows.indexOf(target);
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      rows[e.key === "Home" ? 0 : e.key === "End" ? rows.length - 1 :
        e.key === "ArrowDown" ? (i + 1) % rows.length : i <= 0 ? rows.length - 1 : i - 1].focus();
      return;
    }
    // Native input owns text editing and composition. Option type-ahead is
    // independent of query filtering and never changes the selected model.
    if (isInput || i < 0 || e.key.length !== 1 || e.key === " ") return;
    const now = Date.now();
    this.typeAhead = (now - this.typedAt < 600 ? this.typeAhead : "") + e.key.toLocaleLowerCase();
    this.typedAt = now;
    const query = [...new Set(this.typeAhead)].length === 1 ? this.typeAhead[0] : this.typeAhead;
    const ordered = [...rows.slice(i + 1), ...rows.slice(0, i + 1)];
    const found = ordered.find(row => (row.getAttribute('aria-label') ?? row.textContent ?? "").trim().toLocaleLowerCase().startsWith(query));
    if (found) { e.preventDefault(); found.focus(); }
  }
  submitSearch(e: Event, t: HTMLButtonElement) {
    if ((e as KeyboardEvent).isComposing || (e as KeyboardEvent).keyCode===229) return;
    e.preventDefault();
    if(this.tagMode()&&this.tagCandidate()){const existing=this.normalizedOptions().find(option=>option.id===this.tagCandidate()||option.label===this.tagCandidate());if(existing){if(!this.selected().has(existing.id)&&!this.optionBlocked(existing)&&this.matches().includes(existing))this.pick(existing,t);return;}this.createTag();return;}
    const x = this.matches().find(o=>!this.optionBlocked(o));
    if (x) this.pick(x, t);
  }
  pick(x: VqOption, t: HTMLButtonElement) {
    if (this.blocked() || this.waiting() || this.optionBlocked(x) || !this.matches().includes(x)) return;
    if (this.selected().has(x.id)) this.remove(x.id);
    else this.commit([...this.selected(), x.id]);
  }
  placeholder = input("Choose options…");
  maxSelected=input<number>();
  selectionLimitText=input('Selection limit reached. Remove a selection to add another.');
  maximumSelection=computed(()=>Number.isFinite(this.maxSelected())?Math.max(0,Math.floor(this.maxSelected()!)):Infinity);
  atLimit=computed(()=>this.selected().size>=this.maximumSelection());
  optionBlocked(option:VqOption){return !!option.disabled||(!this.selected().has(option.id)&&this.atLimit());}
  protected override validationIssue(value:string[]):VqValidationIssue|null{const base=super.validationIssue(value);if(base)return base;return new Set(value??[]).size>this.maximumSelection()?issue('maximum',this.selectionLimitText()):null;}
  maxVisibleChips=input<number>();
  moreChipsText=input('more');expandChipsLabel=input('Show additional selected items');collapseChipsLabel=input('Show fewer selected items');
  allChipsVisible=signal(false);
  private visibleChipLimit=computed(()=>Number.isFinite(this.maxVisibleChips())?Math.max(0,Math.floor(this.maxVisibleChips()!)):Infinity);
  overflowCount=computed(()=>Math.max(0,this.selected().size-this.visibleChipLimit()));
  visibleChips=computed(()=>this.allChipsVisible()?[...this.selected()]:[...this.selected()].slice(0,this.visibleChipLimit()));
  // Missing options can be selected on a different remote page. Protect
  // them by default rather than silently discarding the caller-owned model.
  allowRemoveUnavailable = input(false);
  removable(id: string): boolean {
    const option = this.lookup().get(id);
    return option ? !option.disabled : this.allowRemoveUnavailable();
  }
  canClear = computed(() => [...this.selected()].some(id => this.removable(id)));
  private updateSelection(keys: string[]): boolean {
    const before = this.current() ?? [];
    if (before.length === keys.length && before.every((key, i) => key === keys[i])) return false;
    this.commit(keys);
    const after = this.current() ?? [];
    return before.length !== after.length || before.some((key, i) => key !== after[i]);
  }
  remove(id: string) {
    if (!this.blocked() && !this.waiting() && this.removable(id))
      this.updateSelection([...this.selected()].filter(k => k !== id));
  }

  protected override committedValuesEqual(before: string[], after: string[]): boolean {
    return Object.is(before, after) || (Array.isArray(before) && Array.isArray(after) &&
      before.length === after.length && before.every((key, i) => key === after[i]));
  }
  value = model<string[]>([]);
  protected binding() {
    return this.value;
  }

  searchable = input(false);
  clearable = input(false);
  loading = input(false);
  filterMode=input<'local'|'external'>('local');
  /** Echo the query for the current external result; mismatched results cannot be selected. */
  resultQuery=input<string>();
  optionTemplate=input<TemplateRef<VqOptionContext>>();
  selectionTemplate=input<TemplateRef<VqChoiceSummaryContext>>();
  waiting=computed(()=>this.loading()||(this.filterMode()==='external'&&this.resultQuery()!==undefined&&this.resultQuery()!==this.query()));
  tagMode=input(false);createTagLabel=input('Add tag');tagMaxLength=input(80);tagInvalidText=input('Tag is too long.');tagConflictText=input('This tag already exists.');
  /** Only tags accepted by this control are locally owned. Unknown remote IDs stay protected. */
  private readonly acceptedTags=signal<readonly string[]>([]);
  tagCreated=output<string>();
  tagCandidate=computed(()=>this.query().trim());
  tagProblem=computed(()=>{const candidate=this.tagCandidate();if(!candidate)return '';if(candidate.length>Math.max(1,Number.isFinite(this.tagMaxLength())?Math.trunc(this.tagMaxLength()):80))return this.tagInvalidText();if(this.selected().has(candidate)||this.normalizedOptions().some(option=>option.id===candidate||option.label===candidate))return this.tagConflictText();return '';});
  canCreateTag=computed(()=>this.tagMode()&&!!this.tagCandidate()&&!this.tagProblem()&&!this.atLimit()&&!this.waiting()&&!this.blocked());
  createTag(){if(!this.canCreateTag())return;const tag=this.tagCandidate();if(!this.updateSelection([...this.selected(),tag])||!this.selected().has(tag))return;this.acceptedTags.update(tags=>tags.includes(tag)?tags:[...tags,tag]);if(this.choiceHost.contains(this.choiceHost.ownerDocument.activeElement))this.choiceHost.querySelector<HTMLElement>('.vq-panel input')?.focus();this.resetSearch();this.tagCreated.emit(tag);}
  readonly normalizedOptions=computed(()=>uniqueChoiceOptions([...this.options(),...this.acceptedTags().filter(id=>this.selected().has(id)).map(id=>({id,label:id}))]));
  readonly optionGroups=computed(()=>groupChoiceOptions(this.matches()));

  searchPlaceholder = input("Search…");
  emptyText = input("No matches");
  loadingText = input("Loading…");
  clearText = input("Clear");
  panelWidth = input<number>();
  panelClass = input("");
  listClass = input("");
  optionClass = input("");
  optionGap = input<string>();
  showCaret = input(true);
  caretIcon = input("");
  selectedIcon = input("✓");
  expandedChange = output<boolean>();
  searchChange = output<string>();
  cleared = output<void>();
  query = signal("");
  selected = computed(() => new Set<string>(this.current() || []));
  matches = computed(() => {
    const q = this.searchable() || this.tagMode() ? this.query().trim().toLocaleLowerCase() : "";
    return this.waiting()?[]:this.normalizedOptions().filter(
      (o) =>
        this.filterMode()==='external'||!q ||
        o.label.toLocaleLowerCase().includes(q) ||
        o.id.toLocaleLowerCase().includes(q)||o.description?.toLocaleLowerCase().includes(q)||o.group?.toLocaleLowerCase().includes(q),
    );
  });
  filter(event: Event) {
    const q = (event.target as HTMLInputElement).value;
    this.activeChoice.set(null);
    this.query.set(q);
    this.searchChange.emit(q);
  }
  resetSearch() {
    if (this.query()) {
      this.query.set("");
      this.searchChange.emit("");
    }
  }
  clear() {
    if (this.blocked() || this.waiting()) return;
    if (!this.canClear()) return;
    const accepted = this.updateSelection([...this.selected()].filter(id => !this.removable(id)));
    this.resetSearch();
    if (accepted) this.cleared.emit();
  }
  size = input(4);
  bulk = input(false);
  selectMatchesText = input("Select matches");
  selectedText = input("selected");
  summaryMode = input<"count" | "labels">("count");
  showChips = input(true);
  chipClass = input("");
  chipRemoveIcon = input("×");
  removeLabel = input("Remove");
  all(){if(this.blocked()||this.waiting())return;const keys=[...this.selected()];for(const option of this.matches()){if(keys.length>=this.maximumSelection())break;if(!option.disabled&&!keys.includes(option.id))keys.push(option.id);}this.updateSelection(keys);if(this.atLimit()){const active=this.choiceHost.ownerDocument.activeElement;if(active?.matches('.vq-panel .vq-clear')){const target=this.choiceHost.querySelector<HTMLElement>('.vq-panel input')??this.choiceHost.querySelector<HTMLElement>('.vq-option[aria-selected=true]:not(:disabled)')??this.choiceHost.querySelector<HTMLElement>('.vq-trigger');target?.focus();}}}
  options = input.required<readonly VqOption[]>();
  read(e: HTMLSelectElement) {
    if (this.blocked() || this.waiting()) return;
    // Native selectedOptions has no knowledge of selections on other result pages.
    const rendered = new Set(Array.from(e.options, (option) => option.value));
    const retained = [...this.selected()].filter(id => !rendered.has(id) || !this.removable(id));
    const selected = Array.from(e.selectedOptions)
      .filter(option => !option.disabled && this.removable(option.value))
      .map(option => option.value);
    const keys=[...retained];for(const id of selected){if(keys.length>=this.maximumSelection())break;if(!keys.includes(id))keys.push(id);}this.updateSelection(keys);
  }
}

/** A typed option has an explicit stable transport ID, and the original caller-owned value. */
export interface VqValueOption<T extends object> extends VqOption {value:T;}
function typedChoices<T extends object>(options:readonly VqValueOption<T>[],selected:readonly T[],compare:(a:T,b:T)=>boolean,display:(value:T)=>string){
 const entries:VqValueOption<T>[]=[],ids=new Set<string>();for(const option of options){if(!option.id||ids.has(option.id)||entries.some(existing=>compare(existing.value,option.value)))continue;ids.add(option.id);entries.push(option);}
 const keys:string[]=[];const effective=[...entries];const selectedValues=new Map<string,T>();
 for(const value of selected){if(value==null)continue;let option=effective.find(entry=>compare(entry.value,value));if(!option){let id='vq-unavailable-'+keys.length;while(ids.has(id))id+='-';ids.add(id);option={id,label:display(value),value};effective.push(option);}if(!selectedValues.has(option.id)){keys.push(option.id);selectedValues.set(option.id,value);}}
 const catalog=new Map(effective.map(entry=>[entry.id,entry.value]));return {entries,keys,selectedValues,catalog,unavailable:new Set(keys.filter(key=>!entries.some(entry=>entry.id===key))),effective};
}
const typedChoiceShared=`[label]="label()" [ariaLabel]="ariaLabel()" [ariaLabelledBy]="ariaLabelledBy()" [ariaDescribedBy]="ariaDescribedBy()" [inputId]="inputId()" [disabled]="off()" [readonly]="isReadonly()" [required]="required()" [invalid]="effectiveInvalid()" [errorText]="displayError()" validationMode="none" [warningText]="warningText()" [warningIcon]="warningIcon()" [errorIcon]="errorIcon()" [helpText]="helpText()" [helpIcon]="helpIcon()" [helpPosition]="helpPosition()" [tooltip]="tooltip()" [hint]="hint()" [pending]="fieldPending()" [pendingText]="pendingText()" [density]="density()" [appearance]="appearance()" [tabIndex]="effectiveTabIndex()" [width]="width()" [height]="height()" [radius]="radius()" [accentColor]="accentColor()" [borderColor]="borderColor()" [backgroundColor]="backgroundColor()" [textColor]="textColor()" [focusColor]="focusColor()" [controlClass]="controlClass()" [placeholder]="placeholder()" [searchable]="searchable()" [loading]="loading()" [filterMode]="filterMode()" [resultQuery]="resultQuery()" [open]="open()" [optionTemplate]="optionTemplate()" [selectionTemplate]="selectionTemplate()" (searchChange)="searchChange.emit($event)" (openChange)="openChange.emit($event)" (expandedChange)="expandedChange.emit($event)" (touch)="blur()"`;
@Component({selector:'vq-value-select',changeDetection:CD.OnPush,imports:[VqSelect],providers:[{provide:NG_VALUE_ACCESSOR,multi:true,useExisting:forwardRef(()=>VqValueSelect)},{provide:NG_VALIDATORS,multi:true,useExisting:forwardRef(()=>VqValueSelect)}],styles:[`:host{display:block;min-width:0}`],template:`<vq-select #child ${typedChoiceShared} [clearable]="canClear()" [options]="visibleOptions()" [value]="mapping().keys[0]||''" (committed)="selectKeys($event)"/>`})
export class VqValueSelect<T extends object=object> extends VqControl<T|null> implements FormValueControl<T|null> {
 value=model<T|null>(null);protected binding(){return this.value;}
 options=input.required<readonly VqValueOption<T>[]>();compareWith=input<(a:NoInfer<T>,b:NoInfer<T>)=>boolean>();compareProperty=input('');private equals=computed(()=>(this.compareWith()??((a:T,b:T)=>{const key=this.compareProperty();return key&&Object.hasOwn(a,key)&&Object.hasOwn(b,key)?Object.is((a as Record<string,unknown>)[key],(b as Record<string,unknown>)[key]):Object.is(a,b);})));displayWith=input<(value:NoInfer<T>)=>string>(()=>'Unavailable selection');
 inputId=input('');placeholder=input('Choose…');searchable=input(false);clearable=input(false);allowRemoveUnavailable=input(false);loading=input(false);filterMode=input<'local'|'external'>('local');resultQuery=input<string>();open=input<boolean>();optionTemplate=input<TemplateRef<VqOptionContext>>();selectionTemplate=input<TemplateRef<VqChoiceSummaryContext>>();
 searchChange=output<string>();openChange=output<boolean>();expandedChange=output<boolean>();private child=viewChild<VqSelect>('child');
 mapping=computed(()=>typedChoices(this.options(),this.current()==null?[]:[this.current()!],this.equals(),this.displayWith()));
 visibleOptions=computed(()=>this.mapping().effective.map(option=>this.mapping().unavailable.has(option.id)?{...option,disabled:!this.allowRemoveUnavailable()}:option));
 canClear=computed(()=>this.clearable()&&(!this.mapping().unavailable.size||this.allowRemoveUnavailable()));
 protected override committedValuesEqual(before:T|null,after:T|null):boolean{return Object.is(before,after)||before!=null&&after!=null&&this.equals()(before,after);}
 selectKeys(key:string){const mapping=this.mapping(),next=key?mapping.selectedValues.get(key)??mapping.catalog.get(key)??null:null;if(!this.committedValuesEqual(this.current(),next))this.commit(next);this.child()?.value.set(this.mapping().keys[0]||'');}
}
@Component({selector:'vq-value-multi-select',changeDetection:CD.OnPush,imports:[VqMultiSelect],providers:[{provide:NG_VALUE_ACCESSOR,multi:true,useExisting:forwardRef(()=>VqValueMultiSelect)},{provide:NG_VALIDATORS,multi:true,useExisting:forwardRef(()=>VqValueMultiSelect)}],styles:[`:host{display:block;min-width:0}`],template:`<vq-multi-select #child ${typedChoiceShared} [maxSelected]="maxSelected()" [bulk]="bulk()" [maxVisibleChips]="maxVisibleChips()" [allowRemoveUnavailable]="allowRemoveUnavailable()" [clearable]="clearable()" [options]="visibleOptions()" [value]="mapping().keys" (committed)="selectKeys($event)"/>`})
export class VqValueMultiSelect<T extends object=object> extends VqControl<T[]> implements FormValueControl<T[]> {
 value=model<T[]>([]);protected binding(){return this.value;}
 options=input.required<readonly VqValueOption<T>[]>();compareWith=input<(a:NoInfer<T>,b:NoInfer<T>)=>boolean>();compareProperty=input('');private equals=computed(()=>(this.compareWith()??((a:T,b:T)=>{const key=this.compareProperty();return key&&Object.hasOwn(a,key)&&Object.hasOwn(b,key)?Object.is((a as Record<string,unknown>)[key],(b as Record<string,unknown>)[key]):Object.is(a,b);})));displayWith=input<(value:NoInfer<T>)=>string>(()=>'Unavailable selection');
 inputId=input('');placeholder=input('Choose…');searchable=input(false);clearable=input(false);allowRemoveUnavailable=input(false);loading=input(false);filterMode=input<'local'|'external'>('local');resultQuery=input<string>();open=input<boolean>();optionTemplate=input<TemplateRef<VqOptionContext>>();selectionTemplate=input<TemplateRef<VqChoiceSummaryContext>>();
 searchChange=output<string>();openChange=output<boolean>();expandedChange=output<boolean>();private child=viewChild<VqMultiSelect>('child');
 mapping=computed(()=>typedChoices(this.options(),this.current()??[],this.equals(),this.displayWith()));
 visibleOptions=computed(()=>this.mapping().effective.map(option=>this.mapping().unavailable.has(option.id)?{...option,disabled:!this.allowRemoveUnavailable()}:option));
 maxSelected=input<number>();maxVisibleChips=input<number>();bulk=input(false);
 override ngOnChanges(changes:SimpleChanges){super.ngOnChanges(changes);if(changes['maxSelected']||changes['compareWith']||changes['compareProperty'])this.refreshValidation();}
 protected override validationIssue(value:T[]):VqValidationIssue|null{const base=super.validationIssue(value);if(base)return base;const count=(value??[]).filter((entry,i,all)=>all.findIndex(other=>this.equals()(entry,other))===i).length,max=this.maxSelected();return Number.isFinite(max)&&count>Math.max(0,Math.floor(max!))?issue('maximum','Selection limit reached. Remove a selection to add another.'):null;}
 protected override committedValuesEqual(before:T[],after:T[]):boolean{return Object.is(before,after)||Array.isArray(before)&&Array.isArray(after)&&before.length===after.length&&before.every((value,i)=>this.equals()(value,after[i]));}
 selectKeys(keys:string[]){const mapping=this.mapping(),next=keys.map(key=>mapping.selectedValues.get(key)??mapping.catalog.get(key)).filter((value):value is T=>value!==undefined);if(!this.committedValuesEqual(this.current()??[],next))this.commit(next);this.child()?.value.set(this.mapping().keys);}
}
@Component({
  imports: [VqTooltipDirective],
  selector: "vq-radio",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqRadio),
    },
    { provide: NG_VALIDATORS, multi: true, useExisting: forwardRef(() => VqRadio) },
  ],
  styles: [field, `
    .vq-radio-options{display:flex;flex-wrap:wrap;align-items:flex-start;gap:var(--vq-radio-gap,.75rem);min-height:var(--vq-control-height,var(--_vq-size))}
    fieldset[data-orientation=vertical] .vq-radio-options{flex-direction:column}
    fieldset .vq-radio-option{display:inline-flex;align-items:center;gap:var(--vq-radio-label-gap,.5em);margin:0;padding:.25em 0;border:0;min-height:var(--_vq-target);min-width:var(--_vq-target);background:transparent}
    fieldset .vq-radio-option:has(:checked){background:transparent;border:0}
    .vq-radio-option input{margin:0;box-shadow:none;flex:none}
    fieldset[data-radio-style=boxed] .vq-radio-option{padding:var(--_vq-block-pad) var(--_vq-inline-pad);min-height:var(--_vq-size);border:1px solid var(--edge)}
    fieldset[data-radio-style=boxed] .vq-radio-option:has(:checked){background:var(--wash);border-color:var(--a)}
  `],
  template: `<fieldset #radios [class]="controlClass()" [attr.aria-label]="accessibleName()" [attr.aria-labelledby]="ariaLabelledBy() || null" [attr.data-radio-style]="radioStyle()" [attr.data-orientation]="orientation()" (focusout)="leave($event, radios)">
      @if (label()) { <legend>{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</legend> }
      <div class="vq-inline-feedback"><div class="vq-radio-options" [style.gap]="optionGap()">
      @for (x of options(); track x.id) {
        <label class="vq-radio-option" [class]="optionClass()"
          ><input
            type="radio"
        [attr.aria-disabled]="isReadonly() || null"
        (click)="preventReadonly($event)"
        (keydown)="preventReadonlyKey($event)"
            [name]="group()"
            [checked]="current() === x.id"
            [value]="x.id"
            (change)="chooseRadio(x.id, radios)"
            [disabled]="off() || !!x.disabled"
            [required]="required()"
            [tabIndex]="effectiveTabIndex()"
            [attr.aria-description]="statusDescription()"
        [attr.aria-describedby]="descriptionIds()"
        [attr.aria-busy]="fieldPending() || null"
            [attr.aria-invalid]="effectiveInvalid() || null"
          />{{ x.label }}</label
        >
      }
      </div>${fieldAffixes}</div>
    </fieldset>
    ${fieldMessages}`,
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
  radioStyle = input<"plain" | "boxed">("plain");
  orientation = input<"horizontal" | "vertical">("horizontal");
  optionClass = input("");
  optionGap = input<string>();
  chooseRadio(id: string, radios: HTMLElement) {
    this.commit(id);
    if (this.current() !== id) {
      for (const element of radios.querySelectorAll<HTMLInputElement>('input[type=radio]')) {
        element.checked = element.value === this.current();
      }
    }
  }
}
@Component({
  imports: [VqTooltipDirective],
  selector: "vq-switch",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqSwitch),
    },
    { provide: NG_VALIDATORS, multi: true, useExisting: forwardRef(() => VqSwitch) },
  ],
  styles: [field, `
    .vq-check-label{display:inline-flex;align-items:center;gap:var(--vq-check-label-gap,.5em);min-width:var(--_vq-target);min-height:var(--vq-control-height,var(--_vq-size))}
    .vq-check-label input{margin:0;flex:none}
    .vq-check-label input[type=checkbox]:not([role=switch]){width:var(--vq-check-size,1.2em);height:var(--vq-check-size,1.2em)}
    .vq-check-label input[role=switch]{width:var(--vq-switch-width,2.9em);height:var(--vq-switch-height,1.65em);background:var(--vq-switch-off,#787d90)}
    .vq-check-label input[role=switch]:checked{background-color:var(--a)}
    .vq-check-label input[role=switch]:before{background:var(--vq-switch-thumb,#fff);width:calc(var(--vq-switch-height,1.65em) - 6px);height:calc(var(--vq-switch-height,1.65em) - 6px)}
  `],
  template: `<div class="vq-inline-feedback"><label class="vq-check-label">
      @if (label() && labelPosition() === "before") { <span>{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</span> }
      <input
        #e
        type="checkbox"
        [class]="controlClass()"
        [attr.aria-label]="accessibleName()"
        [attr.aria-labelledby]="ariaLabelledBy() || null"
        [attr.aria-disabled]="isReadonly() || null"
        (click)="preventReadonly($event)"
        (keydown)="preventReadonlyKey($event)"
        role="switch"
        [disabled]="off()"
        [required]="required()"
        [tabIndex]="effectiveTabIndex()"
        [attr.aria-description]="statusDescription()"
        [attr.aria-describedby]="descriptionIds()"
        [attr.aria-busy]="fieldPending() || null"
        [attr.aria-invalid]="effectiveInvalid() || null"
        (blur)="blur()"
        [checked]="!!current()"
        (change)="commitNative(e, e.checked)"
      />
      @if (label() && labelPosition() === "after") { <span>{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</span> }
    </label>${fieldAffixes}</div>
    ${fieldMessages}`,
})
export class VqSwitch
  extends VqControl<boolean>
  implements FormCheckboxControl
{
  checked = model<boolean>(false);
  labelPosition = input<"before" | "after">("after");
  protected binding() {
    return this.checked;
  }
}
@Component({
  imports: [VqTooltipDirective],
  selector: "vq-checkbox",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqCheckbox),
    },
    { provide: NG_VALIDATORS, multi: true, useExisting: forwardRef(() => VqCheckbox) },
  ],
  styles: [field, `
    .vq-check-label{display:inline-flex;align-items:center;gap:var(--vq-check-label-gap,.5em);min-width:var(--_vq-target);min-height:var(--vq-control-height,var(--_vq-size))}
    .vq-check-label input{margin:0;flex:none}
    .vq-check-label input[type=checkbox]:not([role=switch]){width:var(--vq-check-size,1.2em);height:var(--vq-check-size,1.2em)}
    .vq-check-label input[role=switch]{width:var(--vq-switch-width,2.9em);height:var(--vq-switch-height,1.65em);background:var(--vq-switch-off,#787d90)}
    .vq-check-label input[role=switch]:checked{background-color:var(--a)}
    .vq-check-label input[role=switch]:before{background:var(--vq-switch-thumb,#fff);width:calc(var(--vq-switch-height,1.65em) - 6px);height:calc(var(--vq-switch-height,1.65em) - 6px)}
  `],
  template: `<div class="vq-inline-feedback"><label class="vq-check-label">
      @if (label() && labelPosition() === "before") { <span>{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</span> }
      <input
        #e
        type="checkbox"
        [class]="controlClass()"
        [attr.aria-label]="accessibleName()"
        [attr.aria-labelledby]="ariaLabelledBy() || null"
        [attr.aria-disabled]="isReadonly() || null"
        (click)="preventReadonly($event)"
        (keydown)="preventReadonlyKey($event)"
        [disabled]="off()"
        [required]="required()"
        [tabIndex]="effectiveTabIndex()"
        [attr.aria-description]="statusDescription()"
        [attr.aria-describedby]="descriptionIds()"
        [attr.aria-busy]="fieldPending() || null"
        [attr.aria-invalid]="effectiveInvalid() || null"
        (blur)="blur()"
        [checked]="!!current()"
        [indeterminate]="indeterminate()"
        [attr.aria-checked]="indeterminate() ? 'mixed' : null"
        (change)="commitCheckbox(e)"
      />
      @if (label() && labelPosition() === "after") { <span>{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</span> }
    </label>${fieldAffixes}</div>
    ${fieldMessages}`,
})
export class VqCheckbox
  extends VqControl<boolean>
  implements FormCheckboxControl
{
  checked = model<boolean>(false);
  indeterminate = model(false);
  labelPosition = input<"before" | "after">("after");
  protected binding() {
    return this.checked;
  }
  commitCheckbox(element: HTMLInputElement) {
    if (this.blocked()) return;
    if (this.indeterminate()) this.indeterminate.set(false);
    this.commitNative(element, element.checked);
  }
}
/** Native checkbox collection. An unavailable catalogue entry can remain
 * selected: UI actions only modify enabled, present options. */
const choiceGroupStyles=[field, `
    .vq-check-options{display:flex;flex-wrap:wrap;align-items:flex-start;gap:var(--vq-check-group-gap,.5rem .75rem);min-width:0;min-height:var(--vq-control-height,var(--_vq-size))}
    fieldset[data-orientation=vertical] .vq-check-options{flex-direction:column;gap:.25rem}
    fieldset .vq-check-option{display:inline-flex;align-items:center;gap:var(--vq-check-label-gap,.5em);margin:0;padding:.25em 0;border:0;min-height:var(--_vq-target);min-width:var(--_vq-target);max-width:100%;background:transparent;overflow-wrap:anywhere}
    fieldset .vq-check-option:has(:checked){background:transparent;border:0}
    .vq-check-option input{margin:0;box-shadow:none;flex:none;width:var(--vq-check-size,1.2em);height:var(--vq-check-size,1.2em)}
    .vq-check-option span{min-width:0}
    .vq-check-option:has(:disabled){opacity:.6;cursor:not-allowed}
    .vq-check-option:has([aria-disabled=true]){cursor:default}
    .vq-inline-feedback>.vq-check-options{flex:1;min-width:0}
    fieldset .vq-check-master{font-weight:600;display:flex;width:fit-content}
    fieldset[data-presentation=list] .vq-check-options{display:grid;width:100%;gap:var(--vq-check-group-gap,.25rem)}
    fieldset[data-presentation=list] .vq-check-option{display:flex;align-items:center;width:100%;padding:var(--_vq-block-pad) var(--_vq-inline-pad);border:1px solid var(--edge);border-radius:var(--r);gap:.625rem;background:var(--vq-surface,Canvas)}
    fieldset[data-presentation=list] .vq-check-option:has(:checked){border-color:var(--a);background:var(--wash)}
    fieldset[data-presentation=toggle] .vq-check-options{display:flex;flex-wrap:wrap;gap:var(--vq-check-group-gap,.25rem)}
    fieldset[data-presentation=toggle][data-orientation=vertical] .vq-check-options{display:grid}
    fieldset[data-presentation=toggle] .vq-check-option:not(.vq-check-master){position:relative;justify-content:center;min-height:max(var(--_vq-target),var(--_vq-size));padding:var(--_vq-block-pad) var(--_vq-inline-pad);border:1px solid var(--edge);border-radius:var(--r);background:var(--vq-surface,Canvas)}
    fieldset[data-presentation=toggle] .vq-check-option:not(.vq-check-master):has(:checked){background:var(--a);color:var(--vq-on-accent,white);border-color:var(--a)}
    fieldset[data-presentation=toggle] .vq-check-option:not(.vq-check-master)>input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:inherit}
    fieldset[data-presentation=toggle] .vq-check-option:has(:focus-visible){outline:2px solid var(--vq-focus,var(--a));outline-offset:2px}
    .vq-option-copy{display:grid;gap:.125rem;min-width:0}.vq-option-description{font-size:.8em;font-weight:400;opacity:.8;overflow-wrap:anywhere}
    .vq-check-option vq-icon{flex:none}.vq-protected-selection{display:block;font-size:.8em;margin-block-start:.25rem;overflow-wrap:anywhere}
  `];
const choiceGroupTemplate=`<fieldset #group [class]="controlClass()" [attr.data-orientation]="orientation()" [attr.data-presentation]="presentation()" [attr.data-selection-mode]="selectionMode()"
      [attr.aria-label]="accessibleName() || 'Choices'" [attr.aria-labelledby]="ariaLabelledBy() || null"
      [attr.aria-invalid]="effectiveInvalid() || null" [attr.aria-busy]="fieldPending() || null"
      [attr.aria-describedby]="descriptionIds(rulesText() ? feedbackId('selection-rules') : null)" (focusout)="leave($event,group)">
      @if(label()){<legend>{{label()}}@if(required() || minimumSelection()>0){<span class="vq-required-mark" aria-hidden="true"> *</span>}</legend>}
      @if(selectAll() && selectionMode()==='multiple'){
        <label class="vq-check-option vq-check-master">
          <input type="checkbox" data-vq-master [checked]="allSelected()" [indeterminate]="someSelected()"
            [attr.aria-checked]="someSelected() ? 'mixed' : null" [disabled]="masterDisabled()"
            [attr.aria-disabled]="isReadonly() || null" [tabIndex]="effectiveTabIndex()"
            (click)="preventReadonly($event)" (keydown)="preventReadonlyKey($event)"
            (change)="toggleAll(group)"/><span>{{selectAllLabel()}}</span>
        </label>
      }
      <div class="vq-inline-feedback"><div class="vq-check-options" [style.gap]="optionGap()">
        @for(option of uniqueOptions();track option.id){
          <label class="vq-check-option" [class]="optionClass()">
            <input [type]="selectionMode()==='single'?'radio':'checkbox'" data-vq-choice [attr.value]="option.id" [attr.name]="name() || feedbackId('checkbox-group')"
              [checked]="isOptionChecked(option.id)" [disabled]="optionDisabled(option)" [required]="selectionMode()==='single' && required() && !optionDisabled(option)" [attr.aria-label]="optionTemplate() ? option.label+(option.description?', '+option.description:'') : null"
              [attr.aria-disabled]="isReadonly() || null" [tabIndex]="effectiveTabIndex()"
              (click)="preventReadonly($event)" (keydown)="preventReadonlyKey($event)"
              (change)="choose(option,group)"/>@if(optionTemplate();as tpl){<ng-container [ngTemplateOutlet]="tpl" [ngTemplateOutletContext]="{$implicit:option,selected:isOptionChecked(option.id),query:''}"/>}@else{@if(option.icon){<vq-icon [name]="option.icon" [decorative]="true"/>}<span class="vq-option-copy"><span>{{option.label}}</span>@if(option.description){<span class="vq-option-description">{{option.description}}</span>}</span>}
          </label>
        }
      </div>${fieldAffixes}</div>
      @if(rulesText()){<span [class]="protectedSingle() ? 'vq-protected-selection' : 'vq-visually-hidden'" [attr.id]="feedbackId('selection-rules')">{{rulesText()}}</span>}
    </fieldset>${fieldMessages}`;
@Component({
  selector: 'vq-checkbox-group',
  imports: [VqTooltipDirective,VqIcon,NgTemplateOutlet],
  changeDetection: CD.OnPush,
  providers: [
    {provide: NG_VALUE_ACCESSOR, multi: true, useExisting: forwardRef(()=>VqCheckboxGroup)},
    {provide: NG_VALIDATORS, multi: true, useExisting: forwardRef(()=>VqCheckboxGroup)},
  ],
  styles: choiceGroupStyles,
  template: choiceGroupTemplate
})
export class VqCheckboxGroup extends VqControl<string[]> implements FormValueControl<string[]> {
  value=model<string[]>([]);
  options=input.required<readonly VqOption[]>();
  orientation=input<'horizontal'|'vertical'>('vertical');
  presentation=input<'checkboxes'|'list'|'toggle'>('checkboxes');
  optionGap=input<string>();
  optionClass=input('');
  name=input('');
  /** Exclusive selection remains an array ([key] or []); native radios supply keyboard semantics. */
  selectionMode=input<'single'|'multiple'>('multiple');
  /** Display-only template; nested interactive controls inside native labels are unsupported. */
  optionTemplate=input<TemplateRef<VqOptionContext>>();
  selectAll=input(false);
  selectAllLabel=input('Select all');
  minSelected=input<number>();
  maxSelected=input<number>();
  selectionInstructions=input('');
  protectedSelectionText=input('The selected choice is unavailable or locked. Reset the selection to choose another option.');
  private readonly nativeGroup=viewChild<ElementRef<HTMLElement>>('group');
  constructor(){super();afterRenderEffect(()=>{const group=this.nativeGroup()?.nativeElement;this.current();this.selectionMode();this.uniqueOptions();if(group)untracked(()=>this.syncNative(group));});}
  protected binding(){return this.value;}
  protected override committedValuesEqual(before:string[],after:string[]):boolean {
    const a=new Set(before??[]),b=new Set(after??[]);
    return a.size===b.size&&[...a].every(key=>b.has(key));
  }
  uniqueOptions=computed(()=>{const seen=new Set<string>();return this.options().filter(x=>!seen.has(x.id)&&!!seen.add(x.id));});
  selected=computed(()=>new Set(this.current()||[]));
  private bound(value:number|undefined,fallback:number){return Number.isFinite(value)?Math.max(0,Math.floor(value!)):fallback;}
  minimumSelection=computed(()=>Math.max(this.required()?1:0,this.bound(this.minSelected(),0)));
  maximumSelection=computed(()=>Math.min(this.selectionMode()==='single'?1:Infinity,this.bound(this.maxSelected(),Infinity)));
  private enabled=computed(()=>this.uniqueOptions().filter(o=>!o.disabled).map(o=>o.id));
  private protectedKeys=computed(()=>{const enabled=new Set(this.enabled());return [...this.selected()].filter(id=>!enabled.has(id));});
  protectedSingle=computed(()=>this.selectionMode()==='single'&&this.protectedKeys().length>0);
  private singleVisible=computed(()=>this.uniqueOptions().find(o=>this.selected().has(o.id))?.id);
  isOptionChecked(id:string){return this.selectionMode()==='single'?this.singleVisible()===id:this.selected().has(id);}
  allSelected=computed(()=>this.enabled().length>0&&this.enabled().every(id=>this.selected().has(id)));
  someSelected=computed(()=>!this.allSelected()&&this.enabled().some(id=>this.selected().has(id)));
  private atLimit=computed(()=>this.selected().size>=this.maximumSelection());
  rulesText=computed(()=>{
    const protectedText=this.protectedSingle()?this.protectedSelectionText():'';
    if(this.selectionInstructions())return [this.selectionInstructions(),protectedText].filter(Boolean).join(' ');
    const min=this.minimumSelection(),max=this.maximumSelection();
    return [min>0?`Select at least ${min} option${min===1?'':'s'}.`:'',Number.isFinite(max)?`Select no more than ${max} option${max===1?'':'s'}.`:'',protectedText].filter(Boolean).join(' ');
  });
  masterDisabled(){return this.off()||!this.enabled().length||(!this.allSelected()&&this.atLimit());}
  optionDisabled(option:VqOption){if(this.off()||option.disabled)return true;if(this.selectionMode()==='single')return this.maximumSelection()===0||this.protectedKeys().length>0;return !this.selected().has(option.id)&&this.atLimit();}
  private syncNative(group:HTMLElement){
    for(const input of group.querySelectorAll<HTMLInputElement>('input[data-vq-choice]'))input.checked=this.isOptionChecked(input.value);
    const master=group.querySelector<HTMLInputElement>('input[data-vq-master]');
    if(master){master.checked=this.allSelected();master.indeterminate=this.someSelected();}
  }
  private commitKeys(keys:string[],group:HTMLElement){
    const before=[...this.selected()];
    if(before.length!==keys.length||before.some((key,i)=>key!==keys[i]))this.commit(keys);
    // A validator or CVA subscriber may synchronously restore the old array.
    this.syncNative(group);
  }
  choose(option:VqOption,group:HTMLElement){
    if(this.blocked()||this.optionDisabled(option)){this.syncNative(group);return;}
    if(this.selectionMode()==='single'){this.commitKeys([option.id],group);return;}
    const selected=new Set(this.selected());
    if(selected.has(option.id))selected.delete(option.id);else selected.add(option.id);
    this.commitKeys([...selected],group);
  }
  toggleAll(group:HTMLElement){
    if(this.selectionMode()==='single'||this.blocked()||this.masterDisabled()){this.syncNative(group);return;}
    const selected=new Set(this.selected()), enabled=this.enabled();
    if(this.allSelected()){for(const id of enabled)selected.delete(id);}
    else for(const id of enabled){if(selected.size>=this.maximumSelection())break;selected.add(id);}
    this.commitKeys([...selected],group);
  }
  protected override validationIssue(value:string[]):VqValidationIssue|null{
    const base=super.validationIssue(value);if(base)return base;
    const count=new Set(Array.isArray(value)?value:[]).size,min=this.minimumSelection(),max=this.maximumSelection();
    if(count<min)return issue('minimum',`Select at least ${min} option${min===1?'':'s'}.`);
    if(count>max)return issue('maximum',`Select no more than ${max} option${max===1?'':'s'}.`);
    return null;
  }
  override ngOnChanges(changes:SimpleChanges){super.ngOnChanges(changes);if(changes['minSelected']||changes['maxSelected']||changes['selectionMode'])this.refreshValidation();}
}
/** Multi-selection on native accessible choices, sharing the tested group state contract. */
@Component({selector:'vq-selection-list',changeDetection:CD.OnPush,imports:[VqTooltipDirective,VqIcon,NgTemplateOutlet],styles:choiceGroupStyles,template:choiceGroupTemplate,providers:[{provide:NG_VALUE_ACCESSOR,multi:true,useExisting:forwardRef(()=>VqSelectionList)},{provide:NG_VALIDATORS,multi:true,useExisting:forwardRef(()=>VqSelectionList)}]})
export class VqSelectionList extends VqCheckboxGroup{
  override presentation=input<'checkboxes'|'list'|'toggle'>('list');
  override orientation=input<'horizontal'|'vertical'>('vertical');
}
/** Multi-selection on native accessible choices, sharing the tested group state contract. */
@Component({selector:'vq-multi-toggle',changeDetection:CD.OnPush,imports:[VqTooltipDirective,VqIcon,NgTemplateOutlet],styles:choiceGroupStyles,template:choiceGroupTemplate,providers:[{provide:NG_VALUE_ACCESSOR,multi:true,useExisting:forwardRef(()=>VqMultiToggle)},{provide:NG_VALIDATORS,multi:true,useExisting:forwardRef(()=>VqMultiToggle)}]})
export class VqMultiToggle extends VqCheckboxGroup{
  override presentation=input<'checkboxes'|'list'|'toggle'>('toggle');
  override orientation=input<'horizontal'|'vertical'>('horizontal');
}
@Component({
  imports: [VqTooltipDirective],
  selector: "vq-textarea",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqTextarea),
    },
    { provide: NG_VALIDATORS, multi: true, useExisting: forwardRef(() => VqTextarea) },
  ],
  styles: [field, `.vq-character-count{display:block;text-align:end;font-size:var(--_vq-detail-font,.8em);color:var(--vq-muted,inherit);margin-block-start:.25rem;overflow-wrap:anywhere}`],
  template: `<div>
      @if (label()) { <label [attr.for]="inputId() || feedbackId('input')">{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</label> }<span class="vq-affix-frame vq-textarea-frame" [class.vq-frame]="hasFieldAffixes()">
      <textarea
        [attr.aria-label]="accessibleName()"
        [attr.aria-labelledby]="ariaLabelledBy() || null"
        [attr.id]="inputId() || feedbackId('input')"
        [class]="controlClass()"
        class="vq-textarea"
        [rows]="rows()"
        [style.resize]="autosize() ? 'none' : resize()"
        #e
        [placeholder]="placeholder()"
        [readOnly]="isReadonly()"
        [attr.maxlength]="limit()"
        [attr.minlength]="minLength()"
        [attr.inputmode]="inputMode()"
        [attr.autocomplete]="autocomplete()"
        [disabled]="off()"
        [required]="required()"
        [tabIndex]="effectiveTabIndex()"
        [attr.aria-description]="statusDescription()"
        [attr.aria-describedby]="descriptionIds(showCount() ? feedbackId('count') : null)"
        [attr.aria-busy]="fieldPending() || null"
        [attr.aria-invalid]="effectiveInvalid() || null"
        (blur)="blur()"
        [value]="current() ?? ''"
        (input)="editArea($event,e)"
        (compositionend)="editArea($event,e)"
      ></textarea>${fieldAffixes}</span>@if(showCount()){<small class="vq-character-count" [id]="feedbackId('count')">{{countText()}}</small>}</div>
    ${fieldMessages}`,
})
export class VqTextarea
  extends VqControl<string>
  implements FormValueControl<string>
{
  inputId = input("");
  rows = input(4);
  /** Opt-in bounded growth; never overrides the default manual resize policy. */
  autosize=input(false);
  minRows=input<number>();
  maxRows=input<number>();
  showCount=input(false);
  countLabel=input('characters');
  countText=computed(()=>{const count=(this.current()??'').length,limit=this.limit();return `${count}${Number.isFinite(limit)?` / ${limit}`:''} ${this.countLabel()}`;});
  private readonly area=viewChild<ElementRef<HTMLTextAreaElement>>('e');
  private readonly areaDestroy=inject(DestroyRef);
  private resizeObserver?:ResizeObserver;
  private observedArea?:HTMLTextAreaElement;
  private areaWidth=-1;
  private autoHeightApplied=false;
  constructor(){super();afterRenderEffect(()=>{const editor=this.area()?.nativeElement;this.current();this.autosize();this.rows();this.minRows();this.maxRows();if(!editor)return;untracked(()=>{this.resizeArea(editor);if(this.observedArea!==editor){this.resizeObserver?.disconnect();this.observedArea=editor;this.areaWidth=editor.getBoundingClientRect().width;const Observer=editor.ownerDocument.defaultView?.ResizeObserver;if(Observer){this.resizeObserver=new Observer(()=>{const width=editor.getBoundingClientRect().width;if(width!==this.areaWidth){this.areaWidth=width;this.resizeArea(editor);}});this.resizeObserver.observe(editor);}}});});this.areaDestroy.onDestroy(()=>this.resizeObserver?.disconnect());}
  editArea(event:Event,editor:HTMLTextAreaElement){if(!(event as InputEvent).isComposing&&editor.value!==this.current())this.commitNative(editor,editor.value);this.resizeArea(editor);}
  private resizeArea(editor:HTMLTextAreaElement){
    if(!this.autosize()){if(this.autoHeightApplied){editor.style.removeProperty('height');editor.style.removeProperty('overflow-y');this.autoHeightApplied=false;}return;}
    if(!editor.isConnected||!editor.getClientRects().length)return;
    const view=editor.ownerDocument.defaultView;if(!view)return;const style=view.getComputedStyle(editor);
    const px=(value:string)=>Number.parseFloat(value)||0;
    const line=px(style.lineHeight)||px(style.fontSize)*1.2||16;
    const padding=px(style.paddingBlockStart)+px(style.paddingBlockEnd),border=px(style.borderBlockStartWidth)+px(style.borderBlockEndWidth),box=style.boxSizing==='border-box'?padding+border:0;
    const bound=(n:number|undefined,fallback:number)=>Number.isFinite(n)?Math.max(1,Math.min(1000,Math.floor(n!))):fallback;
    const minimum=bound(this.minRows(),bound(this.rows(),4)),maximum=Math.max(minimum,bound(this.maxRows(),1000));
    this.autoHeightApplied=true;editor.style.height='0px';const needed=Math.max(0,editor.scrollHeight-padding)+box;const min=minimum*line+box,max=maximum*line+box;editor.style.height=`${Math.ceil(Math.max(min,Math.min(max,needed)))}px`;editor.style.overflowY=needed>max+1?'auto':'hidden';
  }
  resize = input<"none" | "vertical" | "horizontal" | "both">("vertical");
  placeholder = input("");
  limit = input<number>();
  minLength = input<number>();
  inputMode = input<"none" | "text" | "decimal" | "numeric" | "tel" | "search" | "email" | "url">();
  autocomplete = input<string>();
  value = model<string>("");
  protected override validationIssue(value: string): VqValidationIssue | null {
    const base = super.validationIssue(value); if (base) return base;
    return textConstraint(value, this.minLength(), this.limit(), undefined);
  }
  protected binding() {
    return this.value;
  }
}
@Component({
  imports: [VqTooltipDirective],
  selector: "vq-number",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqNumber),
    },
    { provide: NG_VALIDATORS, multi: true, useExisting: forwardRef(() => VqNumber) },
  ],
  styles: [field],
  template: `<div>
      @if (label()) { <label [attr.for]="inputId() || feedbackId('input')">{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</label> }<span class="vq-affix-frame" [class.vq-frame]="hasFieldAffixes() || !!prefixIcon() || !!prefixText() || !!suffixIcon() || !!suffixText() || (format() === 'percent' && !!percentSymbol())">
      @if (prefixIcon() || prefixText()) { <span class="vq-affix" aria-hidden="true">@if(prefixIcon()){<span>{{ prefixIcon() }}</span>}@if(prefixText()){<span>{{ prefixText() }}</span>}</span> }
      <input
        [attr.aria-label]="accessibleName()"
        [attr.aria-labelledby]="ariaLabelledBy() || null"
        [attr.id]="inputId() || feedbackId('input')"
        [class]="controlClass()"
        [type]="formattedMode()?'text':'number'"
        [attr.inputmode]="formattedMode()?'decimal':null"
        [placeholder]="placeholder()"
        [readOnly]="isReadonly()"
        #e
        [attr.min]="formattedMode()?null:effectiveMinimum()"
        [attr.max]="formattedMode()?null:effectiveMaximum()"
        [attr.step]="formattedMode()?null:effectiveStep()"
        [disabled]="off()"
        [required]="required()"
        [tabIndex]="effectiveTabIndex()"
        [attr.aria-description]="numberDescription()"
        [attr.aria-describedby]="descriptionIds(format() === 'percent' ? feedbackId('unit') : null)"
        [attr.aria-busy]="fieldPending() || null"
        [attr.aria-invalid]="effectiveInvalid() || null"
        (blur)="finishNumber(e); blur()" (keydown.enter)="finishNumber(e,$event)"
        [value]="formattedMode()?formattedDraft():(current() ?? '')"
        (input)="editNumber(e,$event)" (compositionend)="editNumber(e,$event)"
    />
      @if (format() === "percent" && percentSymbol()) { <span class="vq-affix vq-percent" aria-hidden="true">{{ percentSymbol() }}</span> }
      @if (suffixIcon() || suffixText()) { <span class="vq-affix" aria-hidden="true">@if(suffixText()){<span>{{ suffixText() }}</span>}@if(suffixIcon()){<span>{{ suffixIcon() }}</span>}</span> }
      ${fieldAffixes}</span></div>
    @if (format() === "percent") { <span class="vq-visually-hidden" [attr.id]="feedbackId('unit')">{{ percentUnitLabel() }}</span> }
    ${fieldMessages}`,
})
export class VqNumber
  extends VqControl<number | null>
  implements FormValueControl<number | null>
{
  inputId = input("");
  prefixIcon = input("");
  suffixIcon = input("");
  prefixText = input("");
  suffixText = input("");
  placeholder = input("");
  minimum = input<number | string>();
  maximum = input<number | string>();
  /** The model is in percentage points, e.g. 25 means 25%, not 0.25. */
  format = input<"number" | "percent">("number");
  percentSymbol = input("%");
  percentUnitLabel = input("percent");
  /** Both callbacks opt in to text-based localized display/parse; model stays finite numeric or null. */
  formatter=input<(value:number)=>string>();
  parser=input<(raw:string)=>number|null|undefined>();
  formattedMode=computed(()=>!!this.formatter()&&!!this.parser());
  private canonical(value:number|null):string{if(value==null)return '';try{const format=this.formatter();return this.formattedMode()&&format?String(format(value)):String(value);}catch{return String(value);}}
  formattedDraft=linkedSignal({source:()=>({value:this.current(),mode:this.formattedMode(),formatter:this.formatter(),parser:this.parser()}),computation:state=>this.canonical(state.value)});
  protected override pickerDraftMessage(){return this.formattedMode()&&this.badNumber()?this.validationMessages().number||errorDefaults.number:'';}
  protected override showPristineIssue(){return !!this.pickerDraftMessage();}
  precision = input<number>();
  step = input<number | "any">();
  effectiveMinimum = computed(() => this.minimum() ?? (this.format() === "percent" ? 0 : undefined));
  effectiveMaximum = computed(() => this.maximum() ?? (this.format() === "percent" ? 100 : undefined));
  effectiveStep = computed(() => {
    const precision = this.precision();
    return this.step() ?? (precision !== undefined && Number.isInteger(precision) && precision >= 0 && precision <= 15 ? 10 ** -precision : "any");
  });
  numberDescription = computed(() => [this.format() === "percent" ? this.percentUnitLabel() : "", this.statusDescription()].filter(Boolean).join(". ") || null);
  private badNumber = linkedSignal({ source: this.current, computation: () => false });
  private readonly numberHost = inject<ElementRef<HTMLElement>>(ElementRef, { optional: true });
  protected override validationIssue(value: number | null): VqValidationIssue | null {
    if (this.badNumber()) return issue("number", errorDefaults.number);
    return super.validationIssue(value) ?? numericConstraint(value, this.effectiveMinimum(), this.effectiveMaximum(), this.effectiveStep(), this.precision());
  }
  editNumber(element: HTMLInputElement,event?:Event) {
    if((event as InputEvent|undefined)?.isComposing)return;
    if (this.blocked()) { element.value = this.formattedMode()?this.canonical(this.current()):this.current() == null ? "" : String(this.current()); return; }
    if(this.formattedMode()){this.editFormatted(element);return;}
    this.markEdited();
    const bad = element.validity.badInput || (element.value !== "" && !Number.isFinite(element.valueAsNumber));
    const wasBad = this.badNumber();
    this.badNumber.set(bad);
    const next = element.value === "" ? null : element.valueAsNumber;
    if (!bad && !Object.is(next, this.current())) this.commitNative(element, next);
    else if (bad !== wasBad) this.refreshValidation();
  }
  private editFormatted(element:HTMLInputElement){
    this.markEdited();const raw=element.value;let next:number|null|undefined;try{next=raw.trim()?this.parser()?.(raw):null;}catch{next=undefined;}
    const bad=raw.trim()!==''&&(typeof next!=='number'||!Number.isFinite(next));const wasBad=this.badNumber();this.badNumber.set(bad);this.formattedDraft.set(raw);
    if(bad){if(!wasBad)this.refreshValidation();return;}
    if(!Object.is(next,this.current())){this.commit(next as number|null);const accepted=this.current();if(Object.is(next,accepted)){this.formattedDraft.set(raw);}else{const display=this.canonical(accepted);this.formattedDraft.set(display);element.value=display;}}
    else if(wasBad)this.refreshValidation();
  }
  finishNumber(element:HTMLInputElement,event?:Event){if(!this.formattedMode()||this.badNumber()||(event as KeyboardEvent|undefined)?.isComposing)return;const display=this.canonical(this.current());this.formattedDraft.set(display);element.value=display;}
  private restoreNumber(value: number | null) {
    if(this.formattedMode()){this.badNumber.set(false);const display=this.canonical(value);this.formattedDraft.set(display);const editor=this.numberHost?.nativeElement.querySelector<HTMLInputElement>('input');if(editor)editor.value=display;return;}
    if (!this.badNumber()) return;
    this.badNumber.set(false);
    const element = this.numberHost?.nativeElement.querySelector<HTMLInputElement>('input');
    if (element) element.value = value == null ? "" : String(value);
  }
  override writeValue(value: number | null) { this.restoreNumber(value); super.writeValue(value); if(this.formattedMode())this.formattedDraft.set(this.canonical(value)); }
  override ngOnChanges(changes:SimpleChanges){super.ngOnChanges(changes);if(changes['formatter']||changes['parser']){this.badNumber.set(false);this.refreshValidation();}}
  override reset() {
    super.reset();
    const wasBad = this.badNumber();
    this.restoreNumber(this.current());
    if (wasBad) this.refreshValidation();
  }
  value = model<number | null>(null);
  protected binding() {
    return this.value;
  }
}
@Component({
  imports: [VqTooltipDirective],
  selector: "vq-slider",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqSlider),
    },
    { provide: NG_VALIDATORS, multi: true, useExisting: forwardRef(() => VqSlider) },
  ],
  styles: [field],
  template: `<div>
      @if (label()) { <label [attr.for]="inputId() || feedbackId('input')">{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</label> }<div class="vq-inline-feedback"><input
        [attr.aria-label]="accessibleName()"
        [attr.aria-labelledby]="ariaLabelledBy() || null"
        [attr.id]="inputId() || feedbackId('input')"
        [class]="controlClass()"
        type="range"
        [attr.aria-disabled]="isReadonly() || null"
        (click)="preventReadonly($event)"
        (keydown)="preventReadonlyKey($event)"
        #e
        [attr.min]="minimum()"
        [attr.max]="maximum()"
        [attr.step]="step()"
        [disabled]="off()"
        [required]="required()"
        [tabIndex]="effectiveTabIndex()"
        [attr.aria-description]="statusDescription()"
        [attr.aria-describedby]="descriptionIds()"
        [attr.aria-busy]="fieldPending() || null"
        [attr.aria-invalid]="effectiveInvalid() || null"
        (blur)="blur()"
        [value]="current() ?? ''"
        (input)="commitNative(e, e.valueAsNumber)"
    />${fieldAffixes}</div>@if (showValue()) { <output class="vq-slider-value" aria-hidden="true">{{ current() }}{{ unit() }}</output> }</div>
    ${fieldMessages}`,
})
export class VqSlider
  extends VqControl<number>
  implements FormValueControl<number>
{
  inputId = input("");
  showValue = input(false);
  unit = input("");
  minimum = input<number | string>();
  maximum = input<number | string>();
  step = input<number>();
  value = model<number>(0);
  protected override validationIssue(value: number): VqValidationIssue | null {
    return super.validationIssue(value) ?? numericConstraint(value, this.minimum() ?? 0, this.maximum() ?? 100, this.step() ?? 1);
  }
  protected binding() {
    return this.value;
  }
}
/** Ordered two-thumb value in the application's numeric units. */
export type VqRangeValue = [number, number];
export interface VqSliderMark {readonly value:number;readonly label?:string;}
@Component({
  selector: "vq-range-slider", changeDetection: CD.OnPush,
  imports:[VqTooltipDirective],
  providers:[{provide:NG_VALUE_ACCESSOR,multi:true,useExisting:forwardRef(()=>VqRangeSlider)},{provide:NG_VALIDATORS,multi:true,useExisting:forwardRef(()=>VqRangeSlider)}],
  styles:[field,`
    .vq-range-track{position:relative;min-width:0;flex:1;min-height:max(2.25rem,var(--_vq-target));--thumb:1.125rem;--range-track:var(--vq-track,color-mix(in srgb,currentColor 21%,transparent));--range-selected:var(--vq-fill,var(--a));touch-action:pan-y}
    .vq-range-rail{position:absolute;inset-inline:calc(var(--thumb)/2);top:50%;transform:translateY(-50%);height:var(--vq-track-height,.375rem);border-radius:99px;background:var(--range-track)}
    .vq-range-selected{position:absolute;inset-block:0;background:var(--range-selected);border-radius:99px}
    .vq-range-track input[type=range]{position:absolute;inset:0;appearance:none;background:transparent;pointer-events:none;margin:0;width:100%;height:100%;min-height:0;box-shadow:none;outline:none}
    .vq-range-track input::-webkit-slider-runnable-track{background:transparent;border:0}
    .vq-range-track input::-moz-range-track{background:transparent;border:0}
    .vq-range-track input::-webkit-slider-thumb{appearance:none;pointer-events:auto;width:var(--thumb);height:var(--thumb);border-radius:50%;border:2px solid var(--vq-surface,Canvas);background:var(--range-selected);box-shadow:0 0 0 1px var(--range-selected)}
    .vq-range-track input::-moz-range-thumb{pointer-events:auto;width:var(--thumb);height:var(--thumb);border-radius:50%;border:2px solid var(--vq-surface,Canvas);background:var(--range-selected);box-shadow:0 0 0 1px var(--range-selected)}
    .vq-range-track input:focus-visible{z-index:3;outline:none}
    .vq-range-track input:focus-visible::-webkit-slider-thumb{outline:2px solid var(--vq-focus,var(--a));outline-offset:3px}
    .vq-range-track input:focus-visible::-moz-range-thumb{outline:2px solid var(--vq-focus,var(--a));outline-offset:3px}
    .vq-range-mark{position:absolute;top:calc(50% + .5rem);transform:translateX(-50%);font-size:.7rem;white-space:normal;max-inline-size:5rem;overflow-wrap:anywhere;text-align:center;pointer-events:none}
    .vq-range-mark:before{content:'';display:block;margin:auto;width:1px;height:.3rem;background:currentColor}
    :host(:dir(rtl)) .vq-range-track[data-orientation=horizontal] .vq-range-mark{transform:translateX(50%)}
    .vq-range-track[data-orientation=horizontal] .vq-range-mark[data-edge=start]{transform:none}
    .vq-range-track[data-orientation=horizontal] .vq-range-mark[data-edge=end]{transform:translateX(-100%)}
    .vq-range-track[data-orientation=horizontal] .vq-range-mark[data-edge=start]:before{margin-inline-start:0;margin-inline-end:auto}
    .vq-range-track[data-orientation=horizontal] .vq-range-mark[data-edge=end]:before{margin-inline-end:0;margin-inline-start:auto}
    :host(:dir(rtl)) .vq-range-track[data-orientation=horizontal] .vq-range-mark[data-edge=end]{transform:translateX(100%)}
    :host(:dir(rtl)) .vq-range-track[data-orientation=horizontal] .vq-range-mark[data-edge=start]{transform:none}
    .vq-range-track[data-orientation=vertical]{min-height:var(--vq-range-vertical-height,12rem);min-width:3rem;max-width:5rem;flex:none;touch-action:pan-x}
    .vq-range-track[data-orientation=vertical] .vq-range-rail{inset:calc(var(--thumb)/2) auto;left:50%;transform:translateX(-50%);width:var(--vq-track-height,.375rem);height:auto}
    .vq-range-track[data-orientation=vertical] .vq-range-selected{inset-inline:0;inset-block-start:auto}
    .vq-range-track[data-orientation=vertical] input[type=range]{writing-mode:vertical-lr;direction:rtl}
    .vq-range-track[data-orientation=vertical] .vq-range-mark{top:auto;left:calc(50% + .6rem);transform:translateY(50%)}
    .vq-range-track[data-orientation=vertical] .vq-range-mark:before{display:inline-block;width:.3rem;height:1px;margin-inline-end:.2rem;vertical-align:middle}
    .vq-range-track input:disabled{opacity:.55}
    .vq-range-track[data-locked=true]{cursor:default}
    .vq-range-values{display:flex;justify-content:space-between;gap:.5rem;font-variant-numeric:tabular-nums}
    @media(pointer:coarse){.vq-range-track{--thumb:1.75rem;min-height:44px}}
    @media(forced-colors:active){.vq-range-rail{border:1px solid GrayText}.vq-range-selected{forced-color-adjust:none;background:Highlight}.vq-range-track input::-webkit-slider-thumb{forced-color-adjust:none;background:Highlight;border-color:Canvas}.vq-range-track input::-moz-range-thumb{forced-color-adjust:none;background:Highlight;border-color:Canvas}}
  `],
  template:`<div>@if(label()){<span class="vq-field-label" [id]="feedbackId('range-label')">{{label()}}</span>}
    <div class="vq-inline-feedback">
      <div class="vq-range-track" role="group" [attr.aria-label]="accessibleName()||'Range'" [attr.data-locked]="blocked()" [attr.data-orientation]="orientation()" (pointerdown)="trackPointer($event,lower,upper)">
        <span class="vq-range-rail" aria-hidden="true"><span class="vq-range-selected" [style.inset-inline-start.%]="orientation()==='horizontal'?position(display()[0]):null" [style.width.%]="orientation()==='horizontal'?position(display()[1])-position(display()[0]):null" [style.inset-block-end.%]="orientation()==='vertical'?position(display()[0]):null" [style.height.%]="orientation()==='vertical'?position(display()[1])-position(display()[0]):null"></span>
        @for(mark of visibleMarks();track mark.value){<span class="vq-range-mark" aria-hidden="true" [attr.data-edge]="mark.value===low()?'start':mark.value===high()?'end':null" [style.inset-inline-start.%]="orientation()==='horizontal'?position(mark.value):null" [style.bottom.%]="orientation()==='vertical'?position(mark.value):null">{{mark.label||''}}</span>}</span>
        <input #lower type="range" [attr.aria-label]="lowerLabel()||((label()||'Range')+' minimum')" [min]="low()" [max]="high()" [step]="increment()" [value]="display()[0]" [attr.aria-valuemax]="display()[1]" [attr.aria-orientation]="orientation()" [attr.aria-valuetext]="valueLabel(display()[0])" [disabled]="off()" [attr.aria-disabled]="isReadonly()||null" [tabIndex]="effectiveTabIndex()" [attr.aria-describedby]="descriptionIds()" [attr.aria-invalid]="effectiveInvalid()||null" (keydown)="preventReadonlyKey($event)" (click)="preventReadonly($event)" (blur)="blur()" (input)="edit(0,lower)"/>
        <input #upper type="range" [attr.aria-label]="upperLabel()||((label()||'Range')+' maximum')" [min]="low()" [max]="high()" [step]="increment()" [value]="display()[1]" [attr.aria-valuemin]="display()[0]" [attr.aria-orientation]="orientation()" [attr.aria-valuetext]="valueLabel(display()[1])" [disabled]="off()" [attr.aria-disabled]="isReadonly()||null" [tabIndex]="effectiveTabIndex()" [attr.aria-describedby]="descriptionIds()" [attr.aria-invalid]="effectiveInvalid()||null" (keydown)="preventReadonlyKey($event)" (click)="preventReadonly($event)" (blur)="blur()" (input)="edit(1,upper)"/>
      </div>${fieldAffixes}
    </div>@if(showValue()){<output aria-hidden="true" class="vq-range-values"><span>{{valueLabel(display()[0])}}</span><span>{{valueLabel(display()[1])}}</span></output>}
  </div>${fieldMessages}`
})
export class VqRangeSlider extends VqControl<VqRangeValue> implements FormValueControl<VqRangeValue>{
  value=model<VqRangeValue>([0,100]);
  minimum=input(0);maximum=input(100);step=input(1);showValue=input(true);unit=input('');
  lowerLabel=input('');upperLabel=input('');
  orientation=input<'horizontal'|'vertical'>('horizontal');marks=input<readonly VqSliderMark[]>([]);showTicks=input(false);tickInterval=input<number>();displayWith=input<(value:number)=>string>();
  valueLabel(value:number){return this.displayWith()?.(value)??String(value)+this.unit();}
  visibleMarks=computed(()=>{const lo=this.low(),hi=this.high(),custom=this.marks(),seen=new Set<number>();if(custom.length)return custom.filter(mark=>Number.isFinite(mark.value)&&mark.value>=lo&&mark.value<=hi&&!seen.has(mark.value)&&!!seen.add(mark.value)).slice(0,100);
    if(!this.showTicks())return [];const requested=this.tickInterval(),step=requested&&Number.isFinite(requested)&&requested>0?requested:this.increment(),count=Math.floor((hi-lo)/step)+1, stride=Math.max(1,Math.ceil(count/100));return Array.from({length:Math.min(100,Math.ceil(count/stride))},(_,i)=>({value:Number((lo+i*step*stride).toPrecision(15))} as VqSliderMark));});

  readonly low=computed(()=>Number.isFinite(this.minimum())?this.minimum():0);
  readonly high=computed(()=>Number.isFinite(this.maximum())&&this.maximum()>=this.low()?this.maximum():Math.max(this.low(),100));
  readonly increment=computed(()=>Number.isFinite(this.step())&&this.step()>0?this.step():1);
  readonly display=computed<VqRangeValue>(()=>{const v=this.current();const a=this.snap(v?.[0]??this.low()),b=this.snap(v?.[1]??this.high());return a<=b?[a,b]:[b,a]});
  protected binding(){return this.value;}
  protected override committedValuesEqual(a:VqRangeValue,b:VqRangeValue){return a===b||!!a&&!!b&&Object.is(a[0],b[0])&&Object.is(a[1],b[1]);}
  protected override validationIssue(value:VqRangeValue):VqValidationIssue|null{
    const parent=super.validationIssue(value);if(parent||value==null)return parent;
    if(!Array.isArray(value)||value.length!==2||!value.every(Number.isFinite))return issue("number","Enter two valid numbers.");
    if(value[0]>value[1])return issue("custom","Minimum must not exceed maximum.");
    return numericConstraint(value[0],this.low(),this.high(),this.increment())??numericConstraint(value[1],this.low(),this.high(),this.increment());
  }
  private snap(value:number):number{
    const lo=this.low(),hi=this.high(),step=this.increment();
    const v=Number.isFinite(value)?value:lo;
    const maxIndex=Math.floor((hi-lo)/step+1e-10);
    const index=Math.max(0,Math.min(maxIndex,Math.round((v-lo)/step)));
    return Math.min(hi,Math.max(lo,Number((lo+index*step).toPrecision(15))));
  }
  position(value:number){return this.high()===this.low()?0:(value-this.low())/(this.high()-this.low())*100;}
  edit(index:0|1,element:HTMLInputElement){
    if(!this.blocked()){
      const [a,b]=this.display(),v=this.snap(element.valueAsNumber);
      const next:VqRangeValue=index===0?[Math.min(v,b),b]:[a,Math.max(v,a)];
      if(!this.committedValuesEqual(next,this.current()))this.commit(next);
    }
    element.value=String(this.display()[index]);
  }
  trackPointer(event:PointerEvent,lower:HTMLInputElement,upper:HTMLInputElement){
    if(this.blocked()||event.button!==0||event.target===lower||event.target===upper)return;
    const host=event.currentTarget as HTMLElement;
    const rail=host.querySelector('.vq-range-rail')!.getBoundingClientRect();
    let fraction=this.orientation()==='vertical'?(rail.height?(rail.bottom-event.clientY)/rail.height:0):rail.width?(event.clientX-rail.left)/rail.width:0;
    if(this.orientation()==='horizontal'&&getComputedStyle(host).direction==='rtl')fraction=1-fraction;
    const v=this.snap(this.low()+Math.max(0,Math.min(1,fraction))*(this.high()-this.low()));
    const [a,b]=this.display();const index:0|1=Math.abs(v-a)<Math.abs(v-b)||a===b&&v<a?0:1;
    const target=index===0?lower:upper;target.value=String(v);target.focus();this.edit(index,target);
  }
}
// Custom pickers always use a text editor. A native date/time input may open
// its OS picker even with its indicator hidden (notably WebKit). Selecting
// native mode instead renders only that native editor, never a custom panel.
const pickerField = `
.vq-picker-frame .vq-suffix[hidden]{display:none}
.vq-picker-frame .vq-suffix{min-width:var(--vq-picker-icon-size,var(--_vq-target));min-height:var(--_vq-target)}
.vq-picker-frame input{min-width:0}
.vq-picker-panel{padding:var(--vq-picker-padding,12px);font-variant-numeric:tabular-nums}
.vq-picker-panel .vq-nav button{border:1px solid var(--edge);border-radius:calc(var(--r)*.65)}
.vq-picker-panel .vq-days button{min-height:var(--vq-picker-day-height,max(2rem,var(--_vq-target)))}
.vq-picker-panel .vq-days button.vq-today:not([aria-pressed=true]){box-shadow:inset 0 0 0 1px var(--a)}
.vq-picker-panel [role=alert]{margin:6px 0 0}
.vq-time-choices{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--vq-picker-gap,12px)}
.vq-time-choices label{display:block;margin:0;min-width:0}
.vq-time-choices select{margin-top:4px;min-height:var(--_vq-size)}
.vq-time-wheel select{padding:4px;scrollbar-width:thin}
.vq-time-wheel option{padding:var(--vq-time-wheel-option-padding,6px 8px)}
.vq-time-sliders{display:grid;gap:var(--vq-time-slider-gap,12px);padding:5px 2px 8px}
.vq-time-sliders label{display:block;min-width:0}
.vq-time-slider-label,.vq-time-slider-bounds{display:flex;justify-content:space-between;align-items:center;gap:8px}
.vq-time-slider-label b{font-variant-numeric:tabular-nums;color:var(--vq-accent-text,light-dark(var(--a),color-mix(in srgb,var(--a) 35%,white)))}
.vq-time-slider-bounds{font-size:.8em;font-weight:400;opacity:.82}
.vq-time-sliders input[type=range]{margin:2px 0;min-height:var(--vq-time-slider-height,max(2rem,var(--_vq-target)));background:transparent}
.vq-time-sliders input[type=range]:focus-visible{outline-offset:0}
.vq-picker-panel .vq-picker-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap}
.vq-picker-actions button{padding:var(--_vq-block-pad) var(--_vq-inline-pad);min-height:var(--_vq-size);border-radius:calc(var(--r)*.6)}
.vq-picker-actions button:first-child{margin-inline-end:auto}
.vq-picker-actions .vq-picker-apply{background-color:var(--a);color:var(--vq-on-accent,white);font-weight:600}
.vq-picker-actions .vq-picker-apply:hover:enabled{background-color:var(--a);filter:brightness(.92)}
.vq-picker-actions button:disabled{opacity:.45}
.vq-picker-panel .vq-picker-preview{display:block;text-align:center;margin:0 0 10px;font-weight:650;font-size:var(--vq-picker-preview-size,1.15em)}
.vq-precision-editor input{margin:5px 0 0}
`;
const dateDay = (value: string): number | null => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return null;
  const ms = Date.parse(value + "T00:00:00Z");
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === value ? ms / 86400000 : null;
};
const normalizedDate = (raw: string): string | null => {
  const value = raw.trim();
  const iso = /^\d{8}$/.test(value) ? value.slice(0, 4) + "-" + value.slice(4, 6) + "-" + value.slice(6) : value;
  return dateDay(iso) === null ? null : iso;
};
const normalizedTime = (raw: string): string | null => {
  const value = raw.trim();
  const compact = /^(\d{2})(\d{2})(?:(\d{2})(\.\d{1,3})?)?$/.exec(value);
  const iso = compact ? compact[1] + ":" + compact[2] + (compact[3] === undefined ? "" : ":" + compact[3] + (compact[4] ?? "")) : value;
  const parts = /^(\d{2}):(\d{2})(?::(\d{2})(\.\d{1,3})?)?$/.exec(iso);
  return parts && +parts[1] < 24 && +parts[2] < 60 && (parts[3] === undefined || +parts[3] < 60) ? iso : null;
};
const timeMillis = (value: string): number | null => {
  const iso = normalizedTime(value);
  if (iso === null) return null;
  const [h, m, sec = '0'] = iso.split(':');
  const [whole, fraction = ''] = sec.split('.');
  return (+h * 3600 + +m * 60 + +whole) * 1000 + Number(fraction.padEnd(3, '0'));
};
const stepMatches = (difference: number, supplied: number | undefined, fallback: number) => {
  const step = supplied !== undefined && Number.isFinite(supplied) && supplied > 0 ? supplied : fallback;
  const intervals = difference / step;
  return Number.isFinite(intervals) && Math.abs(intervals - Math.round(intervals)) <= Number.EPSILON * Math.max(1, Math.abs(intervals)) * 8;
};
@Component({
  selector: "vq-date",
  changeDetection: CD.OnPush,
  imports: [VqTooltipDirective, PickerPanelOverlay,NgTemplateOutlet],
  providers: [
    { provide: NG_VALUE_ACCESSOR, multi: true, useExisting: forwardRef(() => VqDate) },
    { provide: NG_VALIDATORS, multi: true, useExisting: forwardRef(() => VqDate) },
  ],
  styles: [field, pickerField],
  template: `<section
      #root
      (focusout)="leavePanel($event, root)"
      (keydown.escape)="escapePicker($event, trigger, e)"
    >
      @if (label()) { <label class="vq-label" [attr.for]="inputId() || feedbackId('input')">{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</label> }
      <div class="vq-frame vq-picker-frame" [class]="controlClass()" #frame>
        <input
          [type]="nativePicker() ? 'date' : 'text'"
          [class.vq-native-time]="nativePicker()"
          [attr.inputmode]="nativePicker() ? null : 'numeric'"
          [attr.placeholder]="nativePicker() ? null : placeholder()"
          [attr.autocomplete]="nativePicker() ? null : 'off'"
          [readOnly]="isReadonly()"
          #e
          [attr.id]="inputId() || feedbackId('input')"
          [attr.min]="nativePicker() ? minimum() : null"
          [attr.max]="nativePicker() ? maximum() : null"
          [attr.step]="nativePicker() ? step() : null"
          [disabled]="off()"
          [required]="required()"
          [tabIndex]="effectiveTabIndex()"
          [attr.aria-description]="description()"
          [attr.aria-describedby]="descriptionIds()"
          [attr.aria-busy]="fieldPending() || null"
          [attr.aria-invalid]="effectiveInvalid() || !!draftError() || null"
          [attr.aria-label]="accessibleName() || (ariaLabelledBy() ? null : 'Date')"
          [attr.aria-labelledby]="ariaLabelledBy() || null"
          (keydown.alt.arrowdown)="openFromKey($event)"
          [value]="nativePicker() ? (current() ?? '') : draft()"
          (input)="edit(e, $event)"
          (compositionend)="edit(e, $event)"
        /><button
          class="vq-suffix"
          type="button"
          #trigger
          [hidden]="nativePicker()"
          [tabIndex]="nativePicker() ? -1 : effectiveTabIndex()"
          [disabled]="off() || nativePicker()"
          [attr.aria-expanded]="nativePicker() ? null : expanded() && !blocked()"
          [attr.aria-haspopup]="nativePicker() ? null : 'grid'"
          [attr.aria-controls]="expanded() && !blocked() && !nativePicker() ? feedbackId('calendar') : null"
          [attr.aria-label]="accessibleName() ? 'Open calendar for ' + accessibleName() : 'Open calendar'"
          [attr.aria-disabled]="isReadonly() || null"
          (click)="expanded() ? hide(trigger) : open()"
        >
          <ng-content select="[vq-picker-icon]">
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 5h16v15H4zM4 10h16M8 3v4M16 3v4" /></svg>
          </ng-content>
        </button>
  ${fieldAffixes}
    </div>
      @if (expanded() && !blocked() && !nativePicker()) {
        <div class="vq-panel vq-picker-panel" [class]="panelClass()" [vqPanelAnchor]="frame" [vqPanelWidth]="panelWidth()" role="group" [attr.aria-label]="(accessibleName() || 'Date') + ' calendar'">
          <div class="vq-nav">
            <button [tabIndex]="effectiveTabIndex() < 0 ? -1 : 0" type="button" aria-label="Previous month" [disabled]="!canShift(-1)" (click)="shift(-1)">‹</button>
            <span aria-live="polite">{{ heading() }}</span>
            <button [tabIndex]="effectiveTabIndex() < 0 ? -1 : 0" type="button" aria-label="Next month" [disabled]="!canShift(1)" (click)="shift(1)">›</button>
          </div>
          <div class="vq-days" role="grid" [attr.id]="feedbackId('calendar')" [attr.aria-label]="heading()" (keydown)="calendarKey($event)">
            <div class="vq-calendar-row" role="row">
              @for (w of weekdays(); track $index) { <small role="columnheader" [attr.aria-label]="w.full">{{ w.short }}</small> }
            </div>
            @for (week of weeks(); track $index) {
              <div class="vq-calendar-row" role="row">
                @for (d of week; track $index) {
                  @if(d) {
                    <div role="gridcell" [attr.aria-selected]="current() === d.iso" [attr.aria-disabled]="!valid(d.iso) || null">
                      <button [tabIndex]="effectiveTabIndex() < 0 || activeDay() !== d.iso ? -1 : effectiveTabIndex()"
                        type="button" [attr.data-date]="d.iso"
                        [attr.aria-current]="d.iso === today() ? 'date' : null"
                        [class.vq-today]="d.iso === today()"
                        [attr.aria-label]="dateLabel(d.iso)"
                        [disabled]="!valid(d.iso)" (focus)="focusedDate.set(d.iso)"
                        (click)="choose(d.iso, trigger)"
                      >@if(cellTemplate();as custom){<ng-container [ngTemplateOutlet]="custom" [ngTemplateOutletContext]="dateCell(d)"/>}@else { {{ d.day }} }</button>
                    </div>
                  } @else { <span role="gridcell" aria-disabled="true"></span> }
                }
              </div>
            }
          </div>
          <footer class="vq-picker-actions">
            <button [tabIndex]="effectiveTabIndex() < 0 ? -1 : 0" type="button" (click)="choose('', trigger)">Clear</button>
            <button [tabIndex]="effectiveTabIndex() < 0 ? -1 : 0" type="button" [disabled]="!valid(today())" (click)="choose(today(), trigger)">Today</button>
            <button [tabIndex]="effectiveTabIndex() < 0 ? -1 : 0" type="button" (click)="hide(trigger)">Cancel</button>
          </footer>
        </div>
      }
    </section>
    ${fieldMessages}`,
})
export class VqDate extends VqControl<string> implements FormValueControl<string>, Validator {
  protected override pickerDraftMessage(): string { return this.draftError(); }
  protected override showPristineIssue(): boolean { return !!this.draftError(); }
  inputId = input("");
  pickerMode = input<"custom" | "native">("custom");
  /** Bound boolean controls only custom panel visibility; native OS pickers remain browser-owned. */
  panelOpen=input<boolean>();panelOpenChange=output<boolean>();
  private forcedCloseRequested=false;
  constructor(){super();effect(()=>{const owner=this.panelOpen(),blocked=this.blocked()||this.nativePicker(),expanded=this.expanded();untracked(()=>{
    if(owner===undefined){this.forcedCloseRequested=false;return;}
    if(blocked){if(owner&&!this.forcedCloseRequested){this.forcedCloseRequested=true;this.panelOpenChange.emit(false);}if(expanded)this.expanded.set(false);return;}
    this.forcedCloseRequested=false;
    if(owner&&!expanded)this.openActual();else if(!owner&&expanded)this.closeActual();
  });});}
  private closeActual(){const root=this.pickerHost?.nativeElement,active=root?.ownerDocument.activeElement;if(!this.blocked()&&!this.nativePicker()&&root&&active&&root.querySelector('.vq-picker-panel')?.contains(active))root.querySelector<HTMLElement>('.vq-suffix')?.focus({preventScroll:true});this.expanded.set(false);}
  private requestClose(){if(!this.expanded())return;if(this.panelOpen()===undefined)this.closeActual();this.panelOpenChange.emit(false);}
  placeholder = input("YYYY-MM-DD");
  panelClass = input("");
  panelWidth = input<number>();
  nativePicker = computed(() => this.pickerMode() === "native");
  expanded = linkedSignal({ source: () => ({ value: this.current(), blocked: this.blocked(), native: this.nativePicker() }), computation: () => false });
  draft = linkedSignal({ source: () => ({ value: this.current(), blocked: this.blocked(), native: this.nativePicker() }), computation: state => state.value ?? "" });
  private pickerHost = inject<ElementRef<HTMLElement>>(ElementRef, { optional: true });
  private nativeBadInput = signal(false);
  private resetNativeEditor(value: string) {
    const editor = this.pickerHost?.nativeElement.querySelector<HTMLInputElement>('.vq-picker-frame input');
    // Angular will not rewrite an unchanged bound value after an invalid
    // native segment had changed its DOM property to an empty string.
    if (editor?.type === "date" && editor.validity.badInput) editor.value = value ?? "";
    this.nativeBadInput.set(false);
  }
  private pickerError = computed(() => {
    if (this.nativePicker() && this.nativeBadInput()) return this.errorText() || this.validationMessages().pattern || "Enter a valid date (YYYY-MM-DD).";
    const raw = this.nativePicker() ? this.current() ?? "" : this.draft();
    if (!raw) return "";
    const iso = normalizedDate(raw);
    const day = iso && dateDay(iso), min = dateDay(String(this.minimum() ?? "")), max = dateDay(String(this.maximum() ?? ""));
    const kind = !iso ? "pattern" : min !== null && typeof day === "number" && day < min ? "minimum" : max !== null && typeof day === "number" && day > max ? "maximum" : this.disabledDate()?.(iso) ? "custom" : !this.valid(iso) ? "step" : null;
    return kind ? this.errorText() || this.validationMessages()[kind] || (kind === "pattern" ? "Enter a valid date (YYYY-MM-DD)." : kind==="custom"?this.unavailableDateText():"Choose a date within the allowed range and step.") : "";
  });
  // Keep the raw validator independent of UI disable state: during a CVA
  // FormControl enable, Angular validates before unlocking the accessor.
  draftError = computed(() => this.off() ? "" : this.pickerError());
  description = computed(() => this.statusDescription());
  private validatorChanged = () => {};
  override validate(control: AbstractControl) {
    if (control.disabled || this.disabled()) return null;
    const message = this.pickerError();
    return message ? { vqPickerValue: { message } } : super.validate(control);
  }
  override registerOnValidatorChange(fn: () => void) { super.registerOnValidatorChange(fn); this.validatorChanged = fn; }
  // Form resets/writes must discard an invalid draft even if the value equals
  // the previous model. Signal Forms invokes reset() for its UI state.
  private closeForModelWrite() {
    const root = this.pickerHost?.nativeElement;
    const active = root?.ownerDocument.activeElement;
    // Restore focus inside the group before removing a focused calendar day.
    // A programmatic value write/reset must not synthesize a touched event.
    if (root && active && root.contains(active) && active.closest('.vq-picker-panel')) {
      root.querySelector<HTMLButtonElement>('.vq-suffix')?.focus({preventScroll: true});
    }
    this.expanded.set(false);
  }
  override writeValue(value: string) {
    this.closeForModelWrite();
    super.writeValue(value); this.draft.set(value ?? ""); this.resetNativeEditor(value);
  }
  override reset() { this.closeForModelWrite(); super.reset(); this.draft.set(this.current() ?? ""); this.resetNativeEditor(this.current()); this.validatorChanged(); }
  override ngOnChanges(changes: SimpleChanges) {
    super.ngOnChanges(changes);
    if(changes["pickerMode"]&&this.nativePicker()){const root=this.pickerHost?.nativeElement,active=root?.ownerDocument.activeElement;if(root&&active&&root.querySelector(".vq-picker-panel")?.contains(active))root.querySelector<HTMLInputElement>("input")?.focus({preventScroll:true});}
    if (changes["value"] || changes["pickerMode"]) {
      if (changes["value"]) this.closeForModelWrite();
      this.resetNativeEditor(this.current());
    }
    // The base handles common constraints; only revalidate additional
    // picker-specific inputs here, not Signal Forms' incoming errors/dirty/
    // touched state. Revalidating those outputs creates a refresh loop.
    if (changes["value"] || changes["pickerMode"] || changes["errorText"]||changes["disabledDate"]||changes["unavailableDateText"]) {this.validatorChanged();this.refreshValidation();}
  }
  edit(e: HTMLInputElement, event: Event) {
    if ((event as InputEvent).isComposing || this.blocked()) return;
    this.markEdited();
    if (this.nativePicker()) {
      // A partially edited segmented native control reports value="" with
      // badInput=true. This is not an intentional clear. Preserve the model
      // and report invalid UI state until the editor is completed or cleared.
      const badInput = e.validity.badInput;
      this.nativeBadInput.set(badInput);
      if (!badInput && e.value !== (this.current() ?? "")) this.commitNative(e, e.value);
    } else {
      this.draft.set(e.value);
      const value = e.value ? normalizedDate(e.value) : "";
      if (value !== null && (!value || this.valid(value))) {
        if (value !== (this.current() ?? "")) this.commit(value);
        this.draft.set(this.current() ?? "");
        e.value = this.draft();
      }
    }
    this.validatorChanged();
  }
  hide(t: HTMLButtonElement) {
    if(this.expanded()){if(this.panelOpen()===undefined)t.focus({preventScroll:true});this.requestClose();}
  }
  escapePicker(event: Event, t: HTMLButtonElement, e: HTMLInputElement) {
    if (this.expanded() && this.consumeEscape(event, true)) { this.hide(t); return; }
    if (!this.nativePicker() && this.draft() !== (this.current() ?? "") && this.consumeEscape(event, true)) {
      this.draft.set(this.current() ?? ""); e.value = this.draft(); this.validatorChanged();
    }
  }
  leavePanel(e: FocusEvent, root: HTMLElement) {
    if (!root.contains(e.relatedTarget as Node | null)) { this.requestClose(); this.blur(); }
  }
  choose(v: string, t: HTMLButtonElement) {
    if (!this.expanded() || this.blocked() || (v && !this.valid(v))) return;
    if(this.panelOpen()!==undefined)t.focus({preventScroll:true});
    this.hide(t);
    if (v !== (this.current() ?? "")) this.commit(v);
    this.draft.set(this.current() ?? ""); this.validatorChanged();
  }

  /** Locale of the calendar heading, day labels and weekdays; ISO model stays unchanged. */
  disabledDate=input<(date:string)=>boolean>();
  /** Display-only projected cell; native calendar button retains its date label and keyboard behavior. */
  cellTemplate=input<TemplateRef<VqCalendarCellContext>>();
  dateCell(day:{day:number;iso:string}):VqCalendarCellContext{return {$implicit:day.iso,view:'month',label:String(day.day),selected:this.current()===day.iso,disabled:!this.valid(day.iso),today:day.iso===this.today(),adjacent:false};}
  unavailableDateText=input("Choose an available date.");
  locale = input("en");
  /** 0=Sunday, 1=Monday, ... 6=Saturday. */
  firstDayOfWeek = input(0, {transform:numberAttribute});
  weekStart = computed(() => Number.isInteger(this.firstDayOfWeek()) && this.firstDayOfWeek() >= 0 && this.firstDayOfWeek() <= 6 ? this.firstDayOfWeek() : 0);
  private effectiveLocale = computed(() => {
    try { return Intl.DateTimeFormat.supportedLocalesOf([this.locale()])[0] || "en"; }
    catch { return "en"; }
  });
  weekdays = computed(() => Array.from({length:7}, (_, i) => {
    const day = new Date(Date.UTC(2024, 0, 7 + ((i + this.weekStart()) % 7)));
    return {short:day.toLocaleDateString(this.effectiveLocale(), {weekday:"short",timeZone:"UTC",calendar:"gregory"}),full:day.toLocaleDateString(this.effectiveLocale(),{weekday:"long",timeZone:"UTC",calendar:"gregory"})};
  }));
  month = signal(new Date(0));
  heading = computed(() => this.month().toLocaleDateString(this.effectiveLocale(), {month: "long", year: "numeric", timeZone: "UTC", calendar: "gregory"}));
  offset = computed(() => (this.month().getUTCDay() - this.weekStart() + 7) % 7 + 1);
  focusedDate = signal("");
  dateLabel(iso: string) { return new Date(iso+"T00:00:00Z").toLocaleDateString(this.effectiveLocale(),{dateStyle:"full",timeZone:"UTC",calendar:"gregory"}); }
  days = computed(() => {
    const m = this.month(), end = new Date(m);
    end.setUTCMonth(end.getUTCMonth() + 1, 0);
    return Array.from({length: end.getUTCDate()}, (_, i) => ({
      day: i + 1, iso: m.toISOString().slice(0, 8) + String(i + 1).padStart(2, "0"),
    }));
  });
  weeks = computed(() => {
    const cells: ({day:number;iso:string}|null)[] = [
      ...Array.from({length:this.offset()-1},()=>null), ...this.days()
    ];
    while(cells.length % 7)cells.push(null);
    return Array.from({length:cells.length/7},(_,i)=>cells.slice(i*7,i*7+7));
  });
  activeDay = computed(() => {
    const days = this.days();
    return days.some(d=>d.iso===this.focusedDate() && this.valid(d.iso)) ? this.focusedDate() :
      days.find(d=>d.iso===this.current() && this.valid(d.iso))?.iso ??
      days.find(d=>this.valid(d.iso))?.iso ?? "";
  });
  private focusDaySoon() {
    const root=this.pickerHost?.nativeElement;
    if(!root)return;
    setTimeout(()=>{
      if(!this.expanded() || !root.isConnected || !root.contains(root.ownerDocument.activeElement))return;
      root.querySelector<HTMLButtonElement>('[data-date="'+this.activeDay()+'"]')?.focus({preventScroll:true});
    });
  }
  private focusCalendarDay(iso:string) {
    const root=this.pickerHost?.nativeElement;
    if(!root || !this.valid(iso))return;
    if(this.month().toISOString().slice(0,7)!==iso.slice(0,7)){
      // Keep focus in a persistent element before Angular removes old cells.
      root.querySelector<HTMLButtonElement>(".vq-suffix")?.focus({preventScroll:true});
      this.month.set(new Date(iso.slice(0,7)+"-01T00:00:00Z"));
    }
    this.focusedDate.set(iso);
    this.focusDaySoon();
  }
  calendarKey(event: KeyboardEvent) {
    if(event.isComposing || event.altKey || event.ctrlKey || event.metaKey)return;
    const button=(event.target as HTMLElement).closest<HTMLButtonElement>("button[data-date]");
    if(!button)return;
    const iso=button.dataset["date"]!, current=dateDay(iso);
    if(current===null)return;
    const key=event.key,rtl=button.ownerDocument.defaultView?.getComputedStyle(button).direction==="rtl";
    if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown"].includes(key))return;
    event.preventDefault();
    const d=new Date(current*86400000);
    const first= dateDay("0001-01-01")!,last=dateDay("9999-12-31")!;
    const min=dateDay(String(this.minimum()??""))??first,max=dateDay(String(this.maximum()??""))??last;
    const toIso=(day:number)=>new Date(day*86400000).toISOString().slice(0,10);
    let start=current, direction=1, lower=min,upper=max;
    if(key==="PageUp"||key==="PageDown"){
      direction=key==="PageUp"?-1:1;
      const day=d.getUTCDate();
      d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+direction*(event.shiftKey?12:1));
      if(d.getUTCFullYear()<1||d.getUTCFullYear()>9999)return;
      const monthStart=d.getTime()/86400000;
      const end=new Date(d);end.setUTCMonth(end.getUTCMonth()+1,0);
      lower=Math.max(min,monthStart);upper=Math.min(max,end.getTime()/86400000);
      if(lower>upper)return;
      start=Math.max(lower,Math.min(upper,monthStart+day-1));
      // Find the nearest enabled day in the target month, toward the original day before falling back.
      for(let distance=0;distance<=31;distance++){
        for(const candidate of [start+distance*direction,start-distance*direction]){
          if(candidate>=lower&&candidate<=upper&&this.valid(toIso(candidate))){this.focusCalendarDay(toIso(candidate));return;}
        }
      }
      return;
    }
    if(key==="Home"||key==="End"){
      const offset=(d.getUTCDay()-this.weekStart()+7)%7;
      lower=Math.max(min,current-offset);upper=Math.min(max,current-offset+6);
      direction=key==="Home"?1:-1;start=direction===1?lower:upper;
    }else{
      const delta=key==="ArrowUp"?-7:key==="ArrowDown"?7:key==="ArrowLeft"?(rtl?1:-1):(rtl?-1:1);
      direction=Math.sign(delta);start=current+delta;
    }
    for(let day=start,attempt=0;day>=lower&&day<=upper&&attempt<366;day+=direction,attempt++){
      if(this.valid(toIso(day))){this.focusCalendarDay(toIso(day));return;}
    }
  }
  today() {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
  openFromKey(event: Event) { if (!this.nativePicker() && !this.blocked()) { event.preventDefault(); this.open(); } }
  open(){if(this.blocked()||this.nativePicker()||this.expanded())return;if(this.panelOpen()===undefined)this.openActual();this.panelOpenChange.emit(true);}
  private openActual(){
    if (this.blocked() || this.nativePicker()) return;
    let v = normalizedDate(this.current() ?? "") || this.today();
    const min = normalizedDate(String(this.minimum() ?? ""));
    const max = normalizedDate(String(this.maximum() ?? ""));
    if (min && v < min) v = min;
    if (max && v > max) v = max;
    this.month.set(new Date(v.slice(0, 7) + "-01T00:00:00Z"));
    this.focusedDate.set(v);
    this.expanded.set(true);
    this.focusDaySoon();
  }
  canShift(delta: number) {
    const d = new Date(this.month()); d.setUTCMonth(d.getUTCMonth() + delta);
    if (d.getUTCFullYear() < 1 || d.getUTCFullYear() > 9999) return false;
    const month = d.toISOString().slice(0, 7);
    const min = normalizedDate(String(this.minimum() ?? ""))?.slice(0, 7);
    const max = normalizedDate(String(this.maximum() ?? ""))?.slice(0, 7);
    return (!min || month >= min) && (!max || month <= max);
  }
  shift(delta: number) {
    if (!this.canShift(delta)) return;
    const d = new Date(this.month()); d.setUTCMonth(d.getUTCMonth() + delta); this.month.set(d);
    this.focusedDate.set("");
  }
  valid(v: string) {
    const day = dateDay(v); if (day === null) return false;
    const min = dateDay(String(this.minimum() ?? "")), max = dateDay(String(this.maximum() ?? ""));
    return !this.disabledDate()?.(v) && (min === null || day >= min) && (max === null || day <= max) && stepMatches(day - (min ?? 0), this.step(), 1);
  }
  minimum = input<number | string>();
  maximum = input<number | string>();
  step = input<number>();
  value = model<string>("");
  protected binding() { return this.value; }
}
export interface VqTimePickerLabels {
  hour: string;
  minute: string;
  selectedTime: string;
  clear: string;
  cancel: string;
  apply: string;
  noTime: string;
  open: string;
}
const defaultTimePickerLabels: VqTimePickerLabels = {
  hour: "Hour", minute: "Minute", selectedTime: "Selected time", clear: "Clear",
  cancel: "Cancel", apply: "Apply", noTime: "No available time", open: "Open time selector",
};
const millisToLocalTime = (millis: number) => {
  const hour = Math.floor(millis / 3600000);
  const minute = Math.floor(millis / 60000) % 60;
  const second = Math.floor(millis / 1000) % 60;
  const fraction = millis % 1000;
  const two = (value: number) => String(value).padStart(2, "0");
  return two(hour) + ":" + two(minute) + ":" + two(second) +
    (fraction ? "." + String(fraction).padStart(3, "0") : "");
};
@Component({
  selector: "vq-time",
  changeDetection: CD.OnPush,
  imports: [VqTooltipDirective, PickerPanelOverlay],
  providers: [
    { provide: NG_VALUE_ACCESSOR, multi: true, useExisting: forwardRef(() => VqTime) },
    { provide: NG_VALIDATORS, multi: true, useExisting: forwardRef(() => VqTime) },
  ],
  styles: [field, pickerField],
  template: `<section #root (focusout)="leavePanel($event, root)" (keydown.escape)="escapePicker($event, trigger, e)">
      @if (label()) { <label class="vq-label" [attr.for]="inputId() || feedbackId('input')">{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</label> }
      <div class="vq-frame vq-picker-frame" [class]="controlClass()" #frame>
        <input
          [type]="nativePicker() ? 'time' : 'text'"
          [class.vq-native-time]="nativePicker()"
          [attr.inputmode]="nativePicker() ? null : precise() ? 'decimal' : 'numeric'"
          [attr.placeholder]="nativePicker() ? null : placeholder() || (precise() ? 'HH:mm:ss' : 'HH:mm')"
          [attr.autocomplete]="nativePicker() ? null : 'off'"
          [readOnly]="isReadonly()"
          #e
          [attr.id]="inputId() || feedbackId('input')"
          [attr.min]="nativePicker() ? minimum() : null"
          [attr.max]="nativePicker() ? maximum() : null"
          [attr.step]="nativePicker() ? step() : null"
          [disabled]="off()"
          [required]="required()"
          [tabIndex]="effectiveTabIndex()"
          [attr.aria-description]="description()"
          [attr.aria-describedby]="descriptionIds()"
          [attr.aria-busy]="fieldPending() || null"
          [attr.aria-invalid]="effectiveInvalid() || !!draftError() || null"
          [attr.aria-label]="accessibleName() || (ariaLabelledBy() ? null : 'Time')"
          [attr.aria-labelledby]="ariaLabelledBy() || null"
          (keydown.alt.arrowdown)="openFromKey($event)"
          [value]="nativePicker() ? (current() ?? '') : draft()"
          (input)="edit(e, $event)"
          (compositionend)="edit(e, $event)"
        /><button class="vq-suffix" type="button" #trigger
          [hidden]="nativePicker()"
          [tabIndex]="nativePicker() ? -1 : effectiveTabIndex()"
          [disabled]="off() || nativePicker()"
          [attr.aria-expanded]="nativePicker() ? null : expanded() && !blocked()"
          [attr.aria-label]="accessibleName() ? labels().open + ': ' + accessibleName() : labels().open"
          [attr.aria-disabled]="isReadonly() || null"
          (click)="expanded() ? hide(trigger) : open()">
          <ng-content select="[vq-picker-icon]">
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 .01 0M12 7v5l4 2" /></svg>
          </ng-content>
        </button>
  ${fieldAffixes}
    </div>
      @if (expanded() && !blocked() && !nativePicker()) {
        <div class="vq-panel vq-picker-panel" [class]="panelClass()" [vqPanelAnchor]="frame" [vqPanelWidth]="panelWidth()" role="group" [attr.aria-label]="(accessibleName() || 'Time') + ' selector'">
          @if (precise()) {
            <label class="vq-precision-editor">{{ labels().selectedTime }}
              <input type="text" inputmode="decimal" autocomplete="off" placeholder="HH:mm:ss"
                [tabIndex]="effectiveTabIndex() < 0 ? -1 : 0"
                [value]="preciseDraft()" [attr.aria-invalid]="!!preciseError() || null"
                [attr.aria-description]="preciseError() || 'Hours, minutes, seconds and optional milliseconds'"
                (input)="preciseDraft.set($any($event.target).value)"
                (keydown.enter)="apply(trigger); $event.preventDefault()" />
            </label>
            @if (preciseError()) { <small role="alert">{{ preciseError() }}</small> }
            @if(precisionPolicyActive()&&pickerVariant()==='slider'){<small role="status">{{precisionPolicyText()}}</small>}
            @if (pickerVariant() === 'slider' && precisionSlotCount() > 0) {
              <div class="vq-time-sliders vq-precise-slider">
                <label>
                  <span class="vq-time-slider-label">{{ labels().selectedTime }} <b aria-hidden="true">{{ precisionValueAt(precisionIndex()) }}</b></span>
                  <input type="range" min="0" step="1"
                    [attr.max]="precisionSlotCount() - 1"
                    [attr.aria-label]="labels().selectedTime + ' slider'"
                    [attr.aria-valuetext]="precisionValueAt(precisionIndex())"
                    [disabled]="precisionSlotCount() <= 1"
                    [tabIndex]="effectiveTabIndex() < 0 ? -1 : 0"
                    [value]="precisionIndex()"
                    (input)="setPrecisionIndex($any($event.target).valueAsNumber)" />
                  <span class="vq-time-slider-bounds" aria-hidden="true"><span>{{ precisionValueAt(0) }}</span><span>{{ precisionValueAt(precisionSlotCount()-1) }}</span></span>
                </label>
              </div>
            }
          } @else {
            <output class="vq-picker-preview" aria-live="polite">{{ selectedTime() || labels().noTime }}</output>
            @if (pickerVariant() === 'slider') {
              <div class="vq-time-sliders">
                <label>
                  <span class="vq-time-slider-label">{{ labels().hour }} <b aria-hidden="true">{{ selectedHour() || '—' }}</b></span>
                  <input type="range" min="0" step="1"
                    [attr.max]="hourChoices().length > 1 ? hourChoices().length - 1 : 0"
                    [attr.aria-label]="labels().hour"
                    [attr.aria-valuetext]="selectedHour() || labels().noTime"
                    [disabled]="hourChoices().length <= 1"
                    [tabIndex]="effectiveTabIndex() < 0 ? -1 : 0"
                    [value]="hourIndex()" (input)="setHourIndex($any($event.target).valueAsNumber)" />
                  @if (hourChoices().length) {
                    <span class="vq-time-slider-bounds" aria-hidden="true"><span>{{ hourChoices()[0] }}</span><span>{{ hourChoices()[hourChoices().length-1] }}</span></span>
                  }
                </label>
                <label>
                  <span class="vq-time-slider-label">{{ labels().minute }} <b aria-hidden="true">{{ selectedMinute() || '—' }}</b></span>
                  <input type="range" min="0" step="1"
                    [attr.max]="minuteChoices().length > 1 ? minuteChoices().length - 1 : 0"
                    [attr.aria-label]="labels().minute"
                    [attr.aria-valuetext]="selectedMinute() || labels().noTime"
                    [disabled]="minuteChoices().length <= 1"
                    [tabIndex]="effectiveTabIndex() < 0 ? -1 : 0"
                    [value]="minuteIndex()" (input)="setMinuteIndex($any($event.target).valueAsNumber)" />
                  @if (minuteChoices().length) {
                    <span class="vq-time-slider-bounds" aria-hidden="true"><span>{{ minuteChoices()[0] }}</span><span>{{ minuteChoices()[minuteChoices().length-1] }}</span></span>
                  }
                </label>
              </div>
            } @else {
              <div class="vq-time-choices" [class.vq-time-wheel]="pickerVariant() === 'wheel'">
                <label>{{ labels().hour }}
                  <select [attr.aria-label]="labels().hour" [attr.size]="pickerVariant() === 'wheel' ? 5 : null" [tabIndex]="effectiveTabIndex() < 0 ? -1 : 0" [value]="selectedHour()" (change)="setHour($any($event.target).value)">
                    @for (h of hours; track h) { <option [value]="h" [selected]="selectedHour() === h" [disabled]="!enabledHours().has(h)">{{ hourLabel(h) }}</option> }
                  </select>
                </label>
                <label>{{ labels().minute }}
                  <select [attr.aria-label]="labels().minute" [attr.size]="pickerVariant() === 'wheel' ? 5 : null" [tabIndex]="effectiveTabIndex() < 0 ? -1 : 0" [value]="selectedMinute()" (change)="setMinute($any($event.target).value)">
                    @for (m of minutes; track m) { <option [value]="m" [selected]="selectedMinute() === m" [disabled]="!allowed(selectedHour(), m)">{{ m }}</option> }
                  </select>
                </label>
              </div>
            }
          }
          <footer class="vq-picker-actions">
            <button [tabIndex]="effectiveTabIndex() < 0 ? -1 : 0" type="button" (click)="choose('', trigger)">{{ labels().clear }}</button>
            <button [tabIndex]="effectiveTabIndex() < 0 ? -1 : 0" type="button" (click)="hide(trigger)">{{ labels().cancel }}</button>
            <button [tabIndex]="effectiveTabIndex() < 0 ? -1 : 0" class="vq-picker-apply" type="button"
              [disabled]="!selectedTime() || !valid(selectedTime())" (click)="apply(trigger)">{{ labels().apply }}</button>
          </footer>
        </div>
      }
    </section>
    ${fieldMessages}`,
})
export class VqTime extends VqControl<string> implements FormValueControl<string>, Validator {
  protected override pickerDraftMessage(): string { return this.draftError(); }
  protected override showPristineIssue(): boolean { return !!this.draftError(); }
  inputId = input("");
  pickerMode = input<"custom" | "native">("custom");
  /** Bound boolean controls only custom panel visibility; native OS pickers remain browser-owned. */
  panelOpen=input<boolean>();panelOpenChange=output<boolean>();
  private forcedCloseRequested=false;
  constructor(){super();effect(()=>{const owner=this.panelOpen(),blocked=this.blocked()||this.nativePicker(),expanded=this.expanded();untracked(()=>{
    if(owner===undefined){this.forcedCloseRequested=false;return;}
    if(blocked){if(owner&&!this.forcedCloseRequested){this.forcedCloseRequested=true;this.panelOpenChange.emit(false);}if(expanded)this.expanded.set(false);return;}
    this.forcedCloseRequested=false;
    if(owner&&!expanded)this.openActual();else if(!owner&&expanded)this.closeActual();
  });});}
  private closeActual(){const root=this.pickerHost?.nativeElement,active=root?.ownerDocument.activeElement;if(!this.blocked()&&!this.nativePicker()&&root&&active&&root.querySelector('.vq-picker-panel')?.contains(active))root.querySelector<HTMLElement>('.vq-suffix')?.focus({preventScroll:true});this.expanded.set(false);}
  private requestClose(){if(!this.expanded())return;if(this.panelOpen()===undefined)this.closeActual();this.panelOpenChange.emit(false);}
  pickerVariant = input<"slider" | "list" | "wheel">("list");
  hourStep=input(1);minuteStep=input(1);hourFormat=input<'12'|'24'>('24');
  disabledTime=input<(time:string)=>boolean>();unavailableTimeText=input("Choose an available time.");
  hourLabel(value:string){const hour=Number(value);return this.hourFormat()==='12'?String(hour%12||12)+' '+(hour<12?'AM':'PM'):value;}
  private normalizedIncrement(value:number,max:number){return Number.isFinite(value)?Math.max(1,Math.min(max,Math.trunc(value))):1;}

  pickerLabels = input<Partial<VqTimePickerLabels>>({});
  labels = computed(() => {
    const custom = this.pickerLabels();
    const defaults = defaultTimePickerLabels;
    const keys = Object.keys(defaults) as (keyof VqTimePickerLabels)[];
    return Object.fromEntries(keys.map(key => {
      const value = custom?.[key];
      return [key, typeof value === "string" && value.trim() ? value : defaults[key]];
    })) as unknown as VqTimePickerLabels;
  });
  placeholder = input<string>();
  panelClass = input("");
  panelWidth = input<number>();
  nativePicker = computed(() => this.pickerMode() === "native");
  // A picker draft belongs to the model value present when it opened.
  // An external model write invalidates the pending transaction, including
  // a write that arrives before Angular removes its old Apply button.
  expanded = linkedSignal({
    source: () => ({ value: this.current(), blocked: this.blocked(), native: this.nativePicker() }),
    computation: () => false,
  });
  draft = linkedSignal({ source: () => ({ value: this.current(), blocked: this.blocked(), native: this.nativePicker() }), computation: state => state.value ?? "" });
  private pickerHost = inject<ElementRef<HTMLElement>>(ElementRef, { optional: true });
  private nativeBadInput = signal(false);
  private resetNativeEditor(value: string) {
    const editor = this.pickerHost?.nativeElement.querySelector<HTMLInputElement>('.vq-picker-frame input');
    // Angular will not rewrite an unchanged bound value after an invalid
    // native segment had changed its DOM property to an empty string.
    if (editor?.type === "time" && editor.validity.badInput) editor.value = value ?? "";
    this.nativeBadInput.set(false);
  }
  private pickerError = computed(() => {
    if (this.nativePicker() && this.nativeBadInput()) return this.errorText() || this.validationMessages().pattern || "Enter a valid time (HH:mm or HH:mm:ss).";
    const raw = this.nativePicker() ? this.current() ?? "" : this.draft();
    if (!raw) return "";
    const iso = normalizedTime(raw);
    const millis = iso && timeMillis(iso), min = timeMillis(String(this.minimum() ?? "")), max = timeMillis(String(this.maximum() ?? ""));
    const overnight = min !== null && max !== null && min > max;
    const kind = !iso ? "pattern" : !overnight && min !== null && typeof millis === "number" && millis < min ? "minimum" : !overnight && max !== null && typeof millis === "number" && millis > max ? "maximum" : this.disabledTime()?.(iso) ? "custom" : !this.valid(iso) ? "step" : null;
    return kind ? this.errorText() || this.validationMessages()[kind] || (kind === "pattern" ? "Enter a valid time (HH:mm or HH:mm:ss)." : kind==="custom"?this.unavailableTimeText():"Choose a time within the allowed range and step.") : "";
  });
  // Keep the raw validator independent of UI disable state: during a CVA
  // FormControl enable, Angular validates before unlocking the accessor.
  draftError = computed(() => this.off() ? "" : this.pickerError());
  description = computed(() => this.statusDescription());
  private validatorChanged = () => {};
  override validate(control: AbstractControl) {
    if (control.disabled || this.disabled()) return null;
    const message = this.pickerError();
    return message ? { vqPickerValue: { message } } : super.validate(control);
  }
  override registerOnValidatorChange(fn: () => void) { super.registerOnValidatorChange(fn); this.validatorChanged = fn; }
  // Form resets/writes must discard an invalid draft even if the value equals
  // the previous model. Signal Forms invokes reset() for its UI state.
  private closeForModelWrite() {
    const root = this.pickerHost?.nativeElement;
    const active = root?.ownerDocument.activeElement;
    // Removing a focused popup can produce a native focusout to BODY.
    // Move focus within its original group first, avoiding a synthetic
    // touched event for a programmatic value write/reset.
    if (root && active && root.contains(active) && active.closest('.vq-picker-panel')) {
      root.querySelector<HTMLButtonElement>('.vq-suffix')?.focus({preventScroll: true});
    }
    this.expanded.set(false);
  }
  override writeValue(value: string) {
    this.closeForModelWrite();
    super.writeValue(value);
    this.draft.set(value ?? "");
    this.resetNativeEditor(value);
  }
  override reset() {
    this.closeForModelWrite();
    super.reset();
    this.draft.set(this.current() ?? "");
    this.resetNativeEditor(this.current());
    this.validatorChanged();
  }
  override ngOnChanges(changes: SimpleChanges) {
    super.ngOnChanges(changes);
    if(changes["pickerMode"]&&this.nativePicker()){const root=this.pickerHost?.nativeElement,active=root?.ownerDocument.activeElement;if(root&&active&&root.querySelector(".vq-picker-panel")?.contains(active))root.querySelector<HTMLInputElement>("input")?.focus({preventScroll:true});}
    if (changes["value"] || changes["pickerMode"]) {
      if (changes["value"]) this.closeForModelWrite();
      this.resetNativeEditor(this.current());
    }
    // The base handles common constraints; only revalidate additional
    // picker-specific inputs here, not Signal Forms' incoming errors/dirty/
    // touched state. Revalidating those outputs creates a refresh loop.
    if (changes["value"] || changes["pickerMode"] || changes["errorText"]||changes["hourStep"]||changes["minuteStep"]||changes["disabledTime"]||changes["unavailableTimeText"]) {this.validatorChanged();this.refreshValidation();}
  }
  edit(e: HTMLInputElement, event: Event) {
    if ((event as InputEvent).isComposing || this.blocked()) return;
    this.markEdited();
    if (this.nativePicker()) {
      // A partially edited segmented native control reports value="" with
      // badInput=true. This is not an intentional clear. Preserve the model
      // and report invalid UI state until the editor is completed or cleared.
      const badInput = e.validity.badInput;
      this.nativeBadInput.set(badInput);
      if (!badInput && e.value !== (this.current() ?? "")) this.commitNative(e, e.value);
    } else {
      this.draft.set(e.value);
      const value = e.value ? normalizedTime(e.value) : "";
      if (value !== null && (!value || this.valid(value))) {
        if (value !== (this.current() ?? "")) this.commit(value);
        this.draft.set(this.current() ?? ""); e.value = this.draft();
      }
    }
    this.validatorChanged();
  }
  hide(t: HTMLButtonElement) {
    if(this.expanded()){if(this.panelOpen()===undefined)t.focus({preventScroll:true});this.requestClose();}
  }
  escapePicker(event: Event, t: HTMLButtonElement, e: HTMLInputElement) {
    if (this.expanded() && this.consumeEscape(event, true)) { this.hide(t); return; }
    if (!this.nativePicker() && this.draft() !== (this.current() ?? "") && this.consumeEscape(event, true)) {
      this.draft.set(this.current() ?? ""); e.value = this.draft(); this.validatorChanged();
    }
  }
  leavePanel(e: FocusEvent, root: HTMLElement) {
    if (!root.contains(e.relatedTarget as Node | null)) { this.requestClose(); this.blur(); }
  }
  choose(v: string, t: HTMLButtonElement) {
    if (!this.expanded() || this.blocked() || (v && !this.valid(v))) return;
    // Focus the trigger before a successful commit changes current() and
    // invalidates the transaction's linked expanded signal.
    if(this.panelOpen()!==undefined)t.focus({preventScroll:true});
    this.hide(t);
    if (v !== (this.current() ?? "")) this.commit(v);
    this.draft.set(this.current() ?? ""); this.validatorChanged();
  }
  hours = Array.from({length: 24}, (_, i) => String(i).padStart(2, "0"));
  minutes = Array.from({length: 60}, (_, i) => String(i).padStart(2, "0"));
  hour = signal("00");
  minute = signal("00");
  preciseDraft = signal("");
  precise = computed(() => {
    const step = this.step() ?? 60;
    const minimum = timeMillis(String(this.minimum() ?? ""));
    const current = timeMillis(this.current() ?? "");
    return (Number.isFinite(step) && step > 0 && step % 60 !== 0) ||
      (minimum !== null && minimum % 60000 !== 0) || (current !== null && current % 60000 !== 0);
  });
  preciseError = computed(() => {
    if (!this.preciseDraft()) return "";
    const value = normalizedTime(this.preciseDraft());
    return !value ? "Enter a valid time (HH:mm:ss)." : this.disabledTime()?.(value)?this.unavailableTimeText():!this.valid(value) ? "Choose a time within the allowed range and step." : "";
  });
  enabledHours = computed(() => new Set(this.hours.filter(h => this.minutes.some(m => this.allowed(h, m)))));
  hourChoices = computed(() => [...this.enabledHours()]);
  selectedHour = computed(() => this.enabledHours().has(this.hour()) ? this.hour() : this.hourChoices()[0] || "");
  minuteChoices = computed(() => this.selectedHour() ? this.minutes.filter(m => this.allowed(this.selectedHour(), m)) : []);
  selectedMinute = computed(() => this.minuteChoices().includes(this.minute()) ? this.minute() : this.minuteChoices()[0] || "");
  hourIndex = computed(() => Math.max(0, this.hourChoices().indexOf(this.selectedHour())));
  minuteIndex = computed(() => Math.max(0, this.minuteChoices().indexOf(this.selectedMinute())));
  setHour(h: string) {
    if (this.blocked() || !this.enabledHours().has(h)) return;
    this.hour.set(h);
    if (!this.allowed(h, this.minute())) this.minute.set(this.minutes.find(m => this.allowed(h, m)) || "00");
  }
  setMinute(m: string) {
    if (!this.blocked() && this.minuteChoices().includes(m)) this.minute.set(m);
  }
  setHourIndex(index: number) {
    const hour = this.hourChoices()[index]; if (hour !== undefined) this.setHour(hour);
  }
  setMinuteIndex(index: number) {
    const minute = this.minuteChoices()[index]; if (minute !== undefined) this.setMinute(minute);
  }
  // For exact second/millisecond grids, calculate at most two arithmetic
  // intervals instead of allocating a slot for every millisecond of a day.
  // Non-integer-millisecond steps remain supported by the typed editor.
  precisionPolicyText=input("Use precise text entry when custom time availability is enabled.");
  precisionPolicyActive=computed(()=>!!this.disabledTime()||this.normalizedIncrement(this.hourStep(),23)!==1||this.normalizedIncrement(this.minuteStep(),59)!==1);
  private precisionRanges = computed(() => {
    if(this.precisionPolicyActive())return [];
    const supplied = this.step();
    const rawStep = supplied !== undefined && Number.isFinite(supplied) && supplied > 0 ? supplied * 1000 : 60000;
    const step = Math.round(rawStep);
    if (!Number.isSafeInteger(step) || step <= 0 || Math.abs(step - rawStep) > Number.EPSILON * Math.max(1, rawStep) * 8) return [];
    const min = timeMillis(String(this.minimum() ?? "")), max = timeMillis(String(this.maximum() ?? ""));
    const base = min ?? 0;
    const dayEnd = 86400000 - 1;
    const spans = min !== null && max !== null && min > max ?
      [[0, max], [min, dayEnd]] : [[min ?? 0, max ?? dayEnd]];
    return spans.flatMap(([lower, upper]) => {
      const first = base + Math.ceil((lower - base) / step) * step;
      const count = Math.floor((upper - first) / step) + 1;
      return count > 0 && first >= lower && first <= upper ? [{first, step, count}] : [];
    });
  });
  precisionSlotCount = computed(() => this.precisionRanges().reduce((count, range) => count + range.count, 0));
  precisionIndex = computed(() => {
    const millis = timeMillis(this.preciseDraft());
    if (millis === null) return 0;
    let offset = 0;
    for (const range of this.precisionRanges()) {
      const index = (millis - range.first) / range.step;
      if (Number.isInteger(index) && index >= 0 && index < range.count) return offset + index;
      offset += range.count;
    }
    return 0;
  });
  precisionValueAt(index: number) {
    if (!Number.isInteger(index) || index < 0) return "";
    for (const range of this.precisionRanges()) {
      if (index < range.count) return millisToLocalTime(range.first + index * range.step);
      index -= range.count;
    }
    return "";
  }
  setPrecisionIndex(index: number) {
    const value = this.precisionValueAt(index);
    if (!this.blocked() && value && this.valid(value)) this.preciseDraft.set(value);
  }
  selectedTime = computed(() => {
    if (this.precise()) return normalizedTime(this.preciseDraft()) || "";
    const hour = this.selectedHour(), minute = this.selectedMinute();
    return hour && minute && this.allowed(hour, minute) ? hour + ":" + minute : "";
  });
  openFromKey(event: Event) { if (!this.nativePicker() && !this.blocked()) { event.preventDefault(); this.open(); } }
  open(){if(this.blocked()||this.nativePicker()||this.expanded())return;if(this.panelOpen()===undefined)this.openActual();this.panelOpenChange.emit(true);}
  private openActual(){
    if (this.blocked() || this.nativePicker()) return;
    const value = normalizedTime(this.current() ?? "");
    if (this.precise()) {
      const min = normalizedTime(String(this.minimum() ?? ""));
      this.preciseDraft.set(value && this.valid(value) ? value : min && this.valid(min) ? min : this.precisionValueAt(0) || "");
    } else {
      const h = value?.slice(0, 2) || "";
      const hour = this.enabledHours().has(h) ? h : [...this.enabledHours()][0] || "00";
      this.minute.set(value?.slice(3, 5) || "00"); this.setHour(hour);
      if (!this.enabledHours().size) this.hour.set(hour);
    }
    this.expanded.set(true);
  }
  apply(t: HTMLButtonElement) {
    const value = this.selectedTime(); if (value && this.valid(value)) this.choose(value, t);
  }
  valid(v: string) {
    const millis = timeMillis(v); if (millis === null) return false;
    const min = timeMillis(String(this.minimum() ?? "")), max = timeMillis(String(this.maximum() ?? ""));
    const range = min !== null && max !== null && min > max ? millis >= min || millis <= max : (min === null || millis >= min) && (max === null || millis <= max);
    const step = this.step();
    const hour=Number(v.slice(0,2)),minute=Number(v.slice(3,5));
    return !this.disabledTime()?.(v)&&hour%this.normalizedIncrement(this.hourStep(),23)===0&&minute%this.normalizedIncrement(this.minuteStep(),59)===0&&range && stepMatches(millis - (min ?? 0), step === undefined ? undefined : step * 1000, 60000);
  }
  allowed(h: string, m: string) { return this.valid(h + ":" + m); }
  minimum = input<number | string>();
  maximum = input<number | string>();
  step = input<number>();
  value = model<string>("");
  protected binding() { return this.value; }
}
/** Local calendar/time endpoints, never converted to a UTC instant. */
export type VqLocalRange=[string,string];
const localRangeStyles=field+`
.vq-local-range{display:block;border:0;padding:0;margin:0;min-width:0}
.vq-local-range-editors{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--vq-range-gap,.75rem);min-width:0;flex:1}
.vq-local-range legend{font-weight:600;margin-block-end:.25rem}
@container(max-width:340px){.vq-local-range-editors{grid-template-columns:1fr}}
@media(max-width:520px){.vq-local-range-editors{grid-template-columns:1fr}}
:host{container-type:inline-size}
.vq-local-range vq-date,.vq-local-range vq-time{min-width:0}
`;
@Directive()
abstract class VqLocalRangeControl extends VqControl<VqLocalRange> {
  value=model<VqLocalRange>(['','']);
  minimum=input<string>();maximum=input<string>();step=input<number>();
  startLabel=input('Start');endLabel=input('End');
  pickerMode=input<'custom'|'native'>('custom');
  allowOpenEnded=input(false);
  protected abstract parse(value:string):number|null;
  protected abstract stepOrigin():number;
  protected abstract stepUnit():number;
  protected allowReversed(){return false;}
  protected allowWrappedBounds(){return false;}
  protected startEditor=viewChild<VqDate|VqTime>('start');
  protected endEditor=viewChild<VqDate|VqTime>('end');
  readonly currentStart=computed(()=>this.current()?.[0]??'');
  readonly currentEnd=computed(()=>this.current()?.[1]??'');
  private editing=false;
  constructor(){super();effect(()=>{this.startEditor()?.draftError();this.endEditor()?.draftError();untracked(()=>this.refreshValidation());});}
  protected binding(){return this.value;}
  protected override committedValuesEqual(a:VqLocalRange,b:VqLocalRange){return a===b||!!a&&!!b&&a[0]===b[0]&&a[1]===b[1];}
  protected override pickerDraftMessage(){return this.startEditor()?.draftError()||this.endEditor()?.draftError()||'';}
  protected override showPristineIssue(){return !!this.pickerDraftMessage()||!!this.currentStart()&&!!this.currentEnd()&&!!this.validationIssue(this.current());}
  protected override validationIssue(v:VqLocalRange):VqValidationIssue|null{
    if(v==null)return this.required()?issue('required','Enter a start and end value.'):null;
    if(!Array.isArray(v)||v.length!==2||v.some(x=>typeof x!=='string'))return issue('pattern','Enter a valid range.');
    const draft=this.pickerDraftMessage();if(draft)return issue('pattern',draft);
    const [a,b]=v;
    if(!a&&!b)return this.required()?issue('required','Enter a start and end value.'):null;
    if((!a||!b)&&(this.required()||!this.allowOpenEnded()))return issue('required','Enter both range endpoints.');
    const start=a?this.parse(a):null,end=b?this.parse(b):null;
    if(a&&start===null||b&&end===null)return issue('pattern','Enter valid range endpoints.');
    const min=this.minimum()?this.parse(this.minimum()!):null,max=this.maximum()?this.parse(this.maximum()!):null;
    if(min!==null&&max!==null&&min>max&&!this.allowWrappedBounds())return issue("custom","Minimum must not be after maximum.");
    const origin=min??this.stepOrigin();const increment=this.step();
    for(const point of [start,end])if(point!==null){
      if(min!==null&&max!==null&&min>max){if(point<min&&point>max)return issue('custom','Choose endpoints within the allowed range.');}
      else {if(min!==null&&point<min)return issue('minimum','Choose endpoints at or after the minimum.');if(max!==null&&point>max)return issue('maximum','Choose endpoints at or before the maximum.');}
      if(increment&&increment>0&&Number.isFinite(increment)&&!decimalStepMatches(point,origin,increment*this.stepUnit()))return issue('step','Choose endpoints matching the allowed increment.');
    }
    if(start!==null&&end!==null&&start>end&&!this.allowReversed())return issue('custom','Start must not be after end.');
    return null;
  }
  override ngOnChanges(changes:SimpleChanges){super.ngOnChanges(changes);if(changes['allowOpenEnded']||changes['allowOvernight'])this.refreshValidation();}
  rawEdit(){if(!this.blocked()){this.markEdited();this.refreshValidation();}}
  edit(index:0|1,next:string){
    if(this.editing||this.blocked())return;
    const proposed:VqLocalRange=[this.currentStart(),this.currentEnd()];proposed[index]=next;
    if(!this.committedValuesEqual(proposed,this.current()))this.commit(proposed);
    const final=index===0?this.currentStart():this.currentEnd();
    const editor=index===0?this.startEditor():this.endEditor();
    if(editor&&editor.value()!==final){this.editing=true;try{editor.value.set(final);editor.reset();}finally{this.editing=false;}}
  }
  leaveRange(event:FocusEvent,root:HTMLElement){
    const next=event.relatedTarget;
    if(!(next instanceof Node)||!root.contains(next))this.blur();
  }
  override writeValue(value:VqLocalRange){super.writeValue(value);this.startEditor()?.reset();this.endEditor()?.reset();}
  override reset(){super.reset();this.startEditor()?.reset();this.endEditor()?.reset();this.refreshValidation();}
}
const dateRangeTemplate=`<fieldset #group class="vq-local-range" [attr.aria-label]="accessibleName()||'Range'" [attr.aria-labelledby]="ariaLabelledBy()||null" [attr.aria-describedby]="descriptionIds()" [attr.aria-invalid]="effectiveInvalid()||null" (focusout)="leaveRange($event,group)" (input)="rawEdit()">
@if(label()){<legend>{{label()}}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</legend>}
<div class="vq-inline-feedback"><div class="vq-local-range-editors"><vq-date #start [label]="startLabel()" [value]="currentStart()" (valueChange)="edit(0,$event)" [minimum]="minimum()" [maximum]="maximum()" [step]="step()" [pickerMode]="pickerMode()" [locale]="locale()" [firstDayOfWeek]="firstDayOfWeek()??0" [disabledDate]="disabledDate()" [cellTemplate]="cellTemplate()" [disabled]="off()" [required]="required()" [readOnly]="isReadonly()" [density]="density()" [ariaDescribedBy]="descriptionIds()||''" validationMode="none" />
<vq-date #end [label]="endLabel()" [value]="currentEnd()" (valueChange)="edit(1,$event)" [minimum]="minimum()" [maximum]="maximum()" [step]="step()" [pickerMode]="pickerMode()" [locale]="locale()" [firstDayOfWeek]="firstDayOfWeek()??0" [disabledDate]="disabledDate()" [cellTemplate]="cellTemplate()" [disabled]="off()" [required]="required()" [readOnly]="isReadonly()" [density]="density()" [ariaDescribedBy]="descriptionIds()||''" validationMode="none" />
</div>${fieldAffixes}</div>
@if(showRangeCalendar()){
 <vq-overlay [controlledOpen]="calendarOpen()" (openRequested)="calendarRequest($event)" [disabled]="blocked()" [triggerLabel]="rangeCalendarLabel()" [ariaLabel]="rangeCalendarLabel()" [autoFocus]="calendarAutofocus()">
 <vq-calendar selectionMode="range" [range]="calendarDraft()" (rangeChange)="calendarDraft.set($event)" [min]="minimum()||''" [max]="maximum()||''" [locale]="locale()" [firstDayOfWeek]="firstDayOfWeek()" [disabledDate]="calendarDisabledDate" [disabledRange]="calendarDisabledRange" [cellTemplate]="cellTemplate()" [density]="density()" [showClear]="!required()" />
 @if(!calendarUnchanged()){<p role="status">{{rangeChangedText()}}</p>}
 <div class="vq-range-calendar-actions"><button type="button" (click)="calendarRequest(false)">{{cancelRangeLabel()}}</button><button type="button" [disabled]="!calendarCanApply()" (click)="applyRange()">{{applyRangeLabel()}}</button></div>
 </vq-overlay>
}
</fieldset>${fieldMessages}`;
const timeRangeTemplate=`<fieldset #group class="vq-local-range" [attr.aria-label]="accessibleName()||'Range'" [attr.aria-labelledby]="ariaLabelledBy()||null" [attr.aria-describedby]="descriptionIds()" [attr.aria-invalid]="effectiveInvalid()||null" (focusout)="leaveRange($event,group)" (input)="rawEdit()">
@if(label()){<legend>{{label()}}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</legend>}
<div class="vq-inline-feedback"><div class="vq-local-range-editors"><vq-time #start [label]="startLabel()" [value]="currentStart()" (valueChange)="edit(0,$event)" [minimum]="minimum()" [maximum]="maximum()" [step]="step()" [pickerMode]="pickerMode()" [disabled]="off()" [required]="required()" [readOnly]="isReadonly()" [density]="density()" [ariaDescribedBy]="descriptionIds()||''" validationMode="none" [pickerVariant]="pickerVariant()" [hourStep]="hourStep()" [minuteStep]="minuteStep()" [hourFormat]="hourFormat()" [disabledTime]="disabledTime()"/>
<vq-time #end [label]="endLabel()" [value]="currentEnd()" (valueChange)="edit(1,$event)" [minimum]="minimum()" [maximum]="maximum()" [step]="step()" [pickerMode]="pickerMode()" [disabled]="off()" [required]="required()" [readOnly]="isReadonly()" [density]="density()" [ariaDescribedBy]="descriptionIds()||''" validationMode="none" [pickerVariant]="pickerVariant()" [hourStep]="hourStep()" [minuteStep]="minuteStep()" [hourFormat]="hourFormat()" [disabledTime]="disabledTime()"/>
</div>${fieldAffixes}</div></fieldset>${fieldMessages}`;
@Component({selector:'vq-date-range',changeDetection:CD.OnPush,imports:[VqDate,VqTooltipDirective,VqCalendar,VqOverlay],styles:[localRangeStyles,` .vq-range-calendar-actions{display:flex;justify-content:end;gap:.5rem;flex-wrap:wrap;margin-block-start:.5rem} .vq-range-calendar-actions button{min-height:var(--_vq-size);min-width:var(--_vq-target);padding:.4rem .6rem;border-radius:var(--r);border:1px solid var(--edge);background:var(--vq-surface,Canvas);color:inherit} .vq-range-calendar-actions button:disabled{opacity:.55} `],
  providers:[{provide:NG_VALUE_ACCESSOR,multi:true,useExisting:forwardRef(()=>VqDateRange)},{provide:NG_VALIDATORS,multi:true,useExisting:forwardRef(()=>VqDateRange)}],template:dateRangeTemplate})
export class VqDateRange extends VqLocalRangeControl implements FormValueControl<VqLocalRange>{
  showRangeCalendar=input(false);
  cellTemplate=input<TemplateRef<VqCalendarCellContext>>();
  rangeCalendarOpen=input<boolean>();rangeCalendarOpenChange=output<boolean>();
  private rangeForcedClose=false;
  constructor(){super();effect(()=>{const owner=this.rangeCalendarOpen(),blocked=this.blocked()||!this.showRangeCalendar(),shown=this.calendarOpen();untracked(()=>{if(blocked){if(owner&&!this.rangeForcedClose){this.rangeForcedClose=true;this.rangeCalendarOpenChange.emit(false);}if(shown)this.calendarOpen.set(false);return;}this.rangeForcedClose=false;if(owner!==undefined&&owner!==shown)this.applyCalendarVisibility(owner);});});}
  rangeCalendarLabel=input("Choose date range");applyRangeLabel=input("Apply range");cancelRangeLabel=input("Cancel");rangeChangedText=input("Range changed. Reopen the calendar.");
  locale=input('en-US');firstDayOfWeek=input(0,{transform:numberAttribute});
  disabledDate=input<(date:string)=>boolean>();disabledRange=input<(range:VqCalendarRange)=>boolean>();
  private rangeHost=inject<ElementRef<HTMLElement>>(ElementRef);
  calendarAutofocus=signal(true);
  calendarOpen=signal(false);calendarDraft=signal<VqCalendarRange>({start:'',end:''});private calendarBaseline=signal<VqLocalRange>(['','']);
  calendarUnchanged=computed(()=>this.committedValuesEqual(this.calendarBaseline(),this.current()));
  readonly calendarDisabledDate=(value:string)=>{
    const point=this.parse(value),min=this.minimum()?this.parse(this.minimum()!):null,max=this.maximum()?this.parse(this.maximum()!):null,step=this.step();
    return point===null||(min!==null&&point<min)||(max!==null&&point>max)||!!this.disabledDate()?.(value)||!!(step&&step>0&&Number.isFinite(step)&&!decimalStepMatches(point,min??0,step));
  };
  readonly calendarDisabledRange=(range:VqCalendarRange)=>!!this.disabledRange()?.(range);
  calendarCanApply=computed(()=>{
    if(this.blocked()||!this.calendarUnchanged())return false;
    const {start,end}=this.calendarDraft();
    if(!start&&!end)return !this.required();
    if(!start||(!end&&(this.required()||!this.allowOpenEnded())))return false;
    if(this.calendarDisabledDate(start)||end&&(this.calendarDisabledDate(end)||start>end))return false;
    return !this.calendarDisabledRange({start,end});
  });
  calendarRequest(open:boolean){if(open&&(this.blocked()||!this.showRangeCalendar())||open===this.calendarOpen())return;if(this.rangeCalendarOpen()===undefined)this.applyCalendarVisibility(open,true);this.rangeCalendarOpenChange.emit(open);}
  private applyCalendarVisibility(open:boolean,fromUser=false){if(open){const host=this.rangeHost.nativeElement;this.calendarAutofocus.set(fromUser||host.contains(host.ownerDocument.activeElement));const range:VqLocalRange=[this.currentStart(),this.currentEnd()];this.calendarBaseline.set(this.current()==null?this.current():range);this.calendarDraft.set({start:range[0],end:range[1]});this.calendarOpen.set(true);}else this.calendarOpen.set(false);}
  applyRange(){if(!this.calendarCanApply())return;const draft=this.calendarDraft();this.commit([draft.start,draft.end]);this.startEditor()?.reset();this.endEditor()?.reset();this.calendarRequest(false);}
  protected override validationIssue(value:VqLocalRange):VqValidationIssue|null{
    const base=super.validationIssue(value);if(base||value==null)return base;
    const [start,end]=value;if(start&&this.disabledDate()?.(start)||end&&this.disabledDate()?.(end))return issue('custom','Choose an available date.');
    if(start&&this.disabledRange()?.({start,end}))return issue('custom','This date range is unavailable.');return null;
  }
  override ngOnChanges(changes:SimpleChanges){super.ngOnChanges(changes);if(changes['disabledDate']||changes['disabledRange'])this.refreshValidation();}
  protected parse(value:string){return dateDay(value);}
  protected stepOrigin(){return 0;}
  protected stepUnit(){return 1;}
}
@Component({selector:'vq-time-range',changeDetection:CD.OnPush,imports:[VqTime,VqTooltipDirective],styles:[localRangeStyles],
  providers:[{provide:NG_VALUE_ACCESSOR,multi:true,useExisting:forwardRef(()=>VqTimeRange)},{provide:NG_VALIDATORS,multi:true,useExisting:forwardRef(()=>VqTimeRange)}],template:timeRangeTemplate})
export class VqTimeRange extends VqLocalRangeControl implements FormValueControl<VqLocalRange>{
  pickerVariant=input<'slider'|'list'|'wheel'>('list');
  allowOvernight=input(false);
  hourStep=input(1);minuteStep=input(1);hourFormat=input<'12'|'24'>('24');disabledTime=input<(time:string)=>boolean>();
  protected override validationIssue(value:VqLocalRange):VqValidationIssue|null{const base=super.validationIssue(value);if(base||value==null)return base;const h=Number.isFinite(this.hourStep())?Math.max(1,Math.min(23,Math.trunc(this.hourStep()))):1,m=Number.isFinite(this.minuteStep())?Math.max(1,Math.min(59,Math.trunc(this.minuteStep()))):1;return value.some(v=>!!v&&(this.disabledTime()?.(v)||Number(v.slice(0,2))%h!==0||Number(v.slice(3,5))%m!==0))?issue('custom','Choose available range endpoints matching the time increments.'):null;}
  override ngOnChanges(changes:SimpleChanges){super.ngOnChanges(changes);if(changes['hourStep']||changes['minuteStep']||changes['disabledTime'])this.refreshValidation();}
  protected parse(value:string){return timeMillis(value);}
  protected stepOrigin(){return 0;}
  protected stepUnit(){return 1000;}
  protected override allowReversed(){return this.allowOvernight();}
  protected override allowWrappedBounds(){return true;}
}
/** A one-time code is one semantic Angular form control, not six unrelated inputs. */
@Component({
 selector:'vq-otp',changeDetection:CD.OnPush,imports:[VqTooltipDirective],
 providers:[{provide:NG_VALUE_ACCESSOR,multi:true,useExisting:forwardRef(()=>VqOtp)},{provide:NG_VALIDATORS,multi:true,useExisting:forwardRef(()=>VqOtp)}],
 styles:[field,`
 .vq-otp-frame{position:relative;display:grid;min-width:0;max-width:100%;flex:1}
 .vq-otp-cells{grid-area:1/1;display:grid;grid-template-columns:repeat(var(--vq-otp-count),minmax(0,1fr));gap:var(--vq-otp-gap,.375rem);direction:ltr}
 .vq-otp-cell{display:grid;place-items:center;min-width:0;min-height:var(--vq-control-height,var(--_vq-size));border:1px solid var(--edge);border-radius:var(--r);background:var(--vq-surface,Canvas);font:600 1.125rem ui-monospace,monospace;line-height:1;color:inherit}
 .vq-otp-frame:focus-within .vq-otp-cell[data-active=true]{outline:2px solid var(--vq-focus,var(--a));outline-offset:1px}
 .vq-otp-frame[data-invalid=true] .vq-otp-cell{border-color:var(--vq-error-icon-color,#c83648)}
 .vq-otp-frame[data-invalid=true]:focus-within .vq-otp-cell[data-active=true]{outline-color:var(--vq-error-icon-color,#c83648)}
 .vq-otp-frame .vq-otp-native{grid-area:1/1;position:relative;opacity:.001;width:100%;height:100%;min-width:0;margin:0;padding:0;border:0;direction:ltr;cursor:text;font-family:ui-monospace,monospace;font-size:1rem;letter-spacing:var(--vq-otp-native-spacing,.5em)}
 .vq-otp-frame .vq-otp-cell[data-selected=true]{background:var(--wash);border-color:var(--a)}
 @media(pointer:coarse){.vq-otp-cell{min-height:44px}}
 @media(forced-colors:active){.vq-otp-frame:focus-within .vq-otp-cell[data-active=true]{outline-color:Highlight}.vq-otp-cell[data-selected=true]{forced-color-adjust:none;background:Highlight;color:HighlightText}}
 `],
 template:`<div>@if(label()){<label [attr.for]="inputId()||feedbackId('input')">{{label()}}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</label>}
 <div class="vq-inline-feedback"><div class="vq-otp-frame" [attr.data-invalid]="effectiveInvalid()" [style.--vq-otp-count]="count()">
 <span class="vq-otp-cells" aria-hidden="true">@for(index of positions();track index){<span class="vq-otp-cell" [attr.data-active]="index===activeCell()" [attr.data-selected]="index>=selectionStart()&&index<selectionEnd()">{{character(index)}}</span>}</span>
 <input #editor class="vq-otp-native" [attr.id]="inputId()||feedbackId('input')" [attr.aria-label]="accessibleName()||'One-time code'" [attr.aria-labelledby]="ariaLabelledBy()||null" [attr.aria-describedby]="descriptionIds()" [attr.aria-invalid]="effectiveInvalid()||null" [attr.aria-busy]="fieldPending()||null"
 type="text" [attr.inputmode]="digitsOnly()?'numeric':'text'" [attr.autocomplete]="autoComplete()" autocapitalize="off" spellcheck="false" [disabled]="off()" [readOnly]="isReadonly()" [required]="required()" [tabIndex]="effectiveTabIndex()" [value]="current()||''"
 (input)="edit(editor,$any($event).isComposing)" (compositionend)="edit(editor,false)" (paste)="paste($event,editor)" (select)="track(editor)" (keyup)="track(editor)" (click)="chooseCell($event,editor)" (focus)="track(editor)" (blur)="blur()"/>
 </div>${fieldAffixes}</div></div>${fieldMessages}`
})
export class VqOtp extends VqControl<string> implements FormValueControl<string>{
 value=model(''); length=input(6);digitsOnly=input(true);mask=input(false);uppercase=input(false);inputId=input('');autoComplete=input<'one-time-code'|'off'>('one-time-code');
 completed=output<void>();
 readonly count=computed(()=>Number.isFinite(this.length())?Math.max(1,Math.min(12,Math.floor(this.length()))):6);
 readonly positions=computed(()=>Array.from({length:this.count()},(_,i)=>i));
 readonly selectionStart=signal(0);readonly selectionEnd=signal(0);
 readonly activeCell=computed(()=>Math.min(this.count()-1,this.selectionStart()));
 protected binding(){return this.value;}
 character(index:number){const value=this.current()?.[index]??'';return this.mask()&&value?'•':value;}
 private normalize(value:string){return (this.uppercase()?value.toUpperCase():value).replace(this.digitsOnly()?/[^0-9]/g:/[^a-z0-9]/gi,'').slice(0,this.count());}
 protected override validationIssue(value:string):VqValidationIssue|null{
   const parent=super.validationIssue(value);if(parent)return parent;
   if(!value)return null;
   if(!((this.digitsOnly()?/^[0-9]+$/:/^[a-z0-9]+$/i).test(value)))return issue('pattern',this.digitsOnly()?'Enter digits only.':'Enter letters and digits only.');
   if(this.uppercase()&&value!==value.toUpperCase())return issue('pattern','Enter uppercase letters and digits.');
   if(value.length>this.count())return issue('maxLength',`Enter exactly ${this.count()} characters.`);
   return value.length!==this.count()?issue('minLength',`Enter exactly ${this.count()} characters.`):null;
 }
 protected override showPristineIssue(){return !!this.current()&&!!this.validationIssue(this.current());}
 override ngOnChanges(changes:SimpleChanges){super.ngOnChanges(changes);if(changes['length']||changes['digitsOnly']||changes['uppercase'])this.refreshValidation();}
 track(editor:HTMLInputElement){this.selectionStart.set(editor.selectionStart??0);this.selectionEnd.set(editor.selectionEnd??0);}
 chooseCell(event:MouseEvent,editor:HTMLInputElement){
   if(event.detail===0||event.shiftKey||(editor.selectionStart??0)!==(editor.selectionEnd??0)){this.track(editor);return;}
   if(event.detail>1){editor.select();this.track(editor);return;}
   const cells=Array.from(editor.parentElement?.querySelectorAll<HTMLElement>('.vq-otp-cell')??[]);
   if(!cells.length){this.track(editor);return;}
   const nearest=cells.map((cell,index)=>({index,distance:Math.abs(event.clientX-(cell.getBoundingClientRect().left+cell.getBoundingClientRect().right)/2)})).sort((a,b)=>a.distance-b.distance)[0].index;
   const start=Math.min(nearest,editor.value.length),end=Math.min(start+1,editor.value.length);
   editor.setSelectionRange(start,end);this.track(editor);
 }
 private apply(editor:HTMLInputElement,text:string,caret:number){
   if(this.blocked()){editor.value=this.current()??'';return;}
   const before=this.current(),next=this.normalize(text);
   if(before!==next)this.commit(next);else this.markEdited();
   const accepted=this.current()??'';editor.value=accepted;
   const end=Math.min(accepted.length,caret);editor.setSelectionRange(end,end);this.track(editor);
   if(before!==accepted&&accepted.length===this.count()&&!this.validationIssue(accepted))this.completed.emit();
 }
 edit(editor:HTMLInputElement,composing:boolean){if(composing)return;const raw=editor.value;const caret=this.normalize(raw.slice(0,editor.selectionStart??raw.length)).length;this.apply(editor,raw,caret);}
 paste(event:ClipboardEvent,editor:HTMLInputElement){if(this.blocked()||!event.clipboardData)return;event.preventDefault();const text=event.clipboardData.getData('text/plain');const a=editor.selectionStart??editor.value.length,b=editor.selectionEnd??a;const inserted=this.normalize(text);this.apply(editor,editor.value.slice(0,a)+inserted+editor.value.slice(b),a+inserted.length);}
}

@Component({
  imports: [VqTooltipDirective],
  selector: "vq-color",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqColor),
    },
    { provide: NG_VALIDATORS, multi: true, useExisting: forwardRef(() => VqColor) },
  ],
  styles: [field],
  template: `<div>
      @if (label()) { <label [attr.for]="inputId() || feedbackId('input')">{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</label> }<span class="vq-affix-frame vq-native-frame" [class.vq-frame]="hasFieldAffixes()">
      <input
        [attr.aria-label]="accessibleName()"
        [attr.aria-labelledby]="ariaLabelledBy() || null"
        [attr.id]="inputId() || feedbackId('input')"
        [class]="controlClass()"
        type="color"
        [attr.aria-disabled]="isReadonly() || null"
        (click)="preventReadonly($event)"
        (keydown)="preventReadonlyKey($event)"
        #e
        [disabled]="off()"
        [required]="required()"
        [tabIndex]="effectiveTabIndex()"
        [attr.aria-description]="statusDescription()"
        [attr.aria-describedby]="descriptionIds()"
        [attr.aria-busy]="fieldPending() || null"
        [attr.aria-invalid]="effectiveInvalid() || null"
        (blur)="blur()"
        [value]="current() ?? ''"
        (input)="!$any($event).isComposing && commitNative(e, e.value)"
    />${fieldAffixes}</span></div>
    ${fieldMessages}`,
})
export class VqColor
  extends VqControl<string>
  implements FormValueControl<string>
{
  inputId = input("");
  value = model<string>("");
  protected override validationIssue(value: string): VqValidationIssue | null {
    const base = super.validationIssue(value); if (base) return base;
    // Native color controls silently substitute black for an invalid string.
    // Keep the model intact, but expose that it is not a supported RGB value.
    return value && !/^#[0-9a-f]{6}$/i.test(value)
      ? issue("pattern", "Enter a six-digit RGB color (#RRGGBB).") : null;
  }
  protected binding() {
    return this.value;
  }
}
@Component({
  imports: [VqTooltipDirective],
  selector: "vq-password",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqPassword),
    },
    { provide: NG_VALIDATORS, multi: true, useExisting: forwardRef(() => VqPassword) },
  ],
  styles: [field],
  template: `<div (focusout)="leave($event, frame)" #frame>
      @if (label()) { <label class="vq-label" [attr.for]="inputId() || feedbackId('input')">{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</label> }
      <div class="vq-frame" [class]="controlClass()">
        <input
          [attr.aria-label]="accessibleName()"
          [attr.aria-labelledby]="ariaLabelledBy() || null"
          [attr.id]="inputId() || feedbackId('input')"
          [type]="revealed() ? 'text' : 'password'"
          #e
          [placeholder]="placeholder()"
          [readOnly]="isReadonly()"
          [attr.maxlength]="limit()"
        [attr.minlength]="minLength()"
        [attr.pattern]="nativePattern()"
        [attr.inputmode]="inputMode()"
          [attr.autocomplete]="autocomplete()"
          [disabled]="off()"
          [required]="required()"
          [tabIndex]="effectiveTabIndex()"
          [attr.aria-description]="statusDescription()"
        [attr.aria-describedby]="descriptionIds()"
        [attr.aria-busy]="fieldPending() || null"
          [attr.aria-invalid]="effectiveInvalid() || null"
          [value]="current() ?? ''"
          (input)="
            !$any($event).isComposing &&
              e.value !== current() &&
              commitNative(e, e.value)
          "
          (compositionend)="e.value !== current() && commitNative(e, e.value)"
        />
        @if (toggleable()) {
          <button
            type="button"
            class="vq-suffix"
            [tabIndex]="effectiveTabIndex()"
            [disabled]="off()"
            [attr.aria-label]="revealed() ? hideLabel() : showLabel()"
            (click)="toggleVisibility()"
          >
            @if ((revealed() ? hideIcon() : showIcon())) { <span class="vq-suffix-icon" aria-hidden="true">{{ revealed() ? hideIcon() : showIcon() }}</span> } @else { <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              @if (revealed()) {
                <path d="M3 3L21 21" />
              }
            </svg> }
          </button>
        }
  ${fieldAffixes}
    </div>
    </div>
    ${fieldMessages}`,
})
export class VqPassword
  extends VqControl<string>
  implements FormValueControl<string>
{
  inputId = input("");
  showLabel = input("Show password");
  hideLabel = input("Hide password");
  showIcon = input("");
  hideIcon = input("");
  visibilityChanged = output<boolean>();
  toggleVisibility() {
    if (this.off() || !this.toggleable()) return;
    this.revealed.set(!this.revealed());
    this.visibilityChanged.emit(this.revealed());
  }
  toggleable = input(true);
  revealed = linkedSignal({ source: this.toggleable, computation: () => false });

  placeholder = input("");
  limit = input<number>();
  minLength = input<number>();
  inputMode = input<"none" | "text" | "decimal" | "numeric" | "tel" | "search" | "email" | "url">();
  nativePattern = input<string>();
  autocomplete = input<string>();
  value = model<string>("");
  protected override validationIssue(value: string): VqValidationIssue | null {
    const base = super.validationIssue(value); if (base) return base;
    return textConstraint(value, this.minLength(), this.limit(), this.nativePattern());
  }
  protected binding() {
    return this.value;
  }
}
@Component({
  imports: [VqTooltipDirective],
  selector: "vq-email",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqEmail),
    },
    { provide: NG_VALIDATORS, multi: true, useExisting: forwardRef(() => VqEmail) },
  ],
  styles: [field],
  template: `<div>
      @if (label()) { <label [attr.for]="inputId() || feedbackId('input')">{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</label> }<span class="vq-affix-frame" [class.vq-frame]="hasFieldAffixes() || !!prefixIcon() || !!prefixText() || !!suffixIcon() || !!suffixText()">
      @if (prefixIcon() || prefixText()) { <span class="vq-affix" aria-hidden="true">@if(prefixIcon()){<span>{{ prefixIcon() }}</span>}@if(prefixText()){<span>{{ prefixText() }}</span>}</span> }
      <input
        [attr.aria-label]="accessibleName()"
        [attr.aria-labelledby]="ariaLabelledBy() || null"
        [attr.id]="inputId() || feedbackId('input')"
        [class]="controlClass()"
        type="email"
        #e
        [placeholder]="placeholder()"
        [readOnly]="isReadonly()"
        [attr.maxlength]="limit()"
        [attr.minlength]="minLength()"
        [attr.pattern]="nativePattern()"
        [attr.inputmode]="inputMode()"
        [attr.autocomplete]="autocomplete()"
        [disabled]="off()"
        [required]="required()"
        [tabIndex]="effectiveTabIndex()"
        [attr.aria-description]="statusDescription()"
        [attr.aria-describedby]="descriptionIds()"
        [attr.aria-busy]="fieldPending() || null"
        [attr.aria-invalid]="effectiveInvalid() || null"
        (blur)="blur()"
        [value]="current() ?? ''"
        (input)="
          !$any($event).isComposing && e.value !== current() && commitNative(e, e.value)
        "
        (compositionend)="e.value !== current() && commitNative(e, e.value)"
    />
      @if (suffixIcon() || suffixText()) { <span class="vq-affix" aria-hidden="true">@if(suffixText()){<span>{{ suffixText() }}</span>}@if(suffixIcon()){<span>{{ suffixIcon() }}</span>}</span> }
      ${fieldAffixes}</span></div>
    ${fieldMessages}`,
})
export class VqEmail
  extends VqControl<string>
  implements FormValueControl<string>
{
  inputId = input("");
  prefixIcon = input("");
  suffixIcon = input("");
  prefixText = input("");
  suffixText = input("");
  placeholder = input("");
  limit = input<number>();
  minLength = input<number>();
  inputMode = input<"none" | "text" | "decimal" | "numeric" | "tel" | "search" | "email" | "url">();
  nativePattern = input<string>();
  autocomplete = input<string>();
  value = model<string>("");
  protected override showPristineIssue(): boolean {
    // A malformed supplied address (including a literal copied from Studio)
    // should show its real format error. Empty optional fields, required-but-
    // untouched fields and explicit touched/submit modes remain quiet.
    return !!this.current() && !!Validators.email({ value:this.current() } as AbstractControl);
  }
  protected override validationIssue(value: string): VqValidationIssue | null {
    const base = super.validationIssue(value); if (base) return base;
    // Angular's public validator follows the HTML email format while enforcing
    // additional RFC length/local-part constraints.
    if (value && Validators.email({ value } as AbstractControl)) return issue("email", errorDefaults.email);
    return textConstraint(value, this.minLength(), this.limit(), this.nativePattern());
  }
  protected binding() {
    return this.value;
  }
}
@Component({
  imports: [VqTooltipDirective],
  selector: "vq-search",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqSearch),
    },
    { provide: NG_VALIDATORS, multi: true, useExisting: forwardRef(() => VqSearch) },
  ],
  styles: [field],
  template: `<div (focusout)="leave($event, frame)" #frame>
      @if (label()) { <label class="vq-label" [attr.for]="inputId() || feedbackId('input')">{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</label> }
      <div class="vq-frame" [class]="controlClass()">
        @if (showSearchIcon()) { @if (searchIcon()) { <span class="vq-suffix-icon" aria-hidden="true">{{ searchIcon() }}</span> } @else { <svg aria-hidden="true" viewBox="0 0 24 24">
          <circle cx="10" cy="10" r="7" />
          <path d="m15 15 6 6" /></svg> } }<input
          [attr.aria-label]="accessibleName()"
          [attr.aria-labelledby]="ariaLabelledBy() || null"
          [attr.id]="inputId() || feedbackId('input')"
          type="search"
          #e
          [placeholder]="placeholder()"
          [readOnly]="isReadonly()"
          [attr.maxlength]="limit()"
        [attr.minlength]="minLength()"
        [attr.pattern]="nativePattern()"
        [attr.inputmode]="inputMode()"
          [attr.autocomplete]="autocomplete()"
          [disabled]="off()"
          [required]="required()"
          [tabIndex]="effectiveTabIndex()"
          [attr.aria-description]="statusDescription()"
        [attr.aria-describedby]="descriptionIds()"
        [attr.aria-busy]="fieldPending() || null"
          [attr.aria-invalid]="effectiveInvalid() || null"
          [value]="current() ?? ''"
          (input)="
            !$any($event).isComposing &&
              e.value !== current() &&
              commitNative(e, e.value)
          "
          (compositionend)="e.value !== current() && commitNative(e, e.value)"
          (keydown.enter)="searchKey($event)"
        />
        @if (current() && clearable() && !isReadonly()) {
          <button
            type="button"
            class="vq-suffix"
            [attr.aria-label]="clearLabel()"
            [tabIndex]="effectiveTabIndex()"
            [disabled]="off()"
            (click)="clearSearch(e)"
          >
            {{ clearIcon() }}
          </button>
        }
  @if(showSubmit() && !isReadonly()){<button type="button" class="vq-suffix" [attr.aria-label]="submitLabel()" [tabIndex]="effectiveTabIndex()" [disabled]="off() || fieldPending()" (click)="submitSearch()">{{submitText()}}</button>}
  ${fieldAffixes}
    </div>
    </div>
    ${fieldMessages}`,
})
export class VqSearch
  extends VqControl<string>
  implements FormValueControl<string>
{
  inputId = input("");
  showSearchIcon = input(true);
  searchIcon = input("");
  clearIcon = input("×");
  clearLabel = input("Clear search");
  cleared = output<void>();
  /** Native form Enter behavior is unchanged unless explicit submission is enabled. */
  submitOnEnter=input(false);
  showSubmit=input(false);
  submitLabel=input('Submit search');
  submitText=input('Search');
  searchSubmitted=output<string>();
  searchKey(event:Event){const key=event as KeyboardEvent;if(!this.submitOnEnter()||key.isComposing||key.keyCode===229)return;event.preventDefault();this.submitSearch();}
  submitSearch(){if(this.blocked()||this.fieldPending())return;this.markSubmission();const value=this.current()??'';if(this.hasSubmissionError(value)){this.refreshValidation();return;}this.searchSubmitted.emit(value);}
  clearSearch(element: HTMLInputElement) {
    const before = this.current();
    this.commit("");
    if (before && this.current() === "") this.cleared.emit();
    element.focus();
  }
  clearable = input(true);

  placeholder = input("");
  limit = input<number>();
  minLength = input<number>();
  inputMode = input<"none" | "text" | "decimal" | "numeric" | "tel" | "search" | "email" | "url">();
  nativePattern = input<string>();
  autocomplete = input<string>();
  value = model<string>("");
  protected override validationIssue(value: string): VqValidationIssue | null {
    const base = super.validationIssue(value); if (base) return base;
    return textConstraint(value, this.minLength(), this.limit(), this.nativePattern());
  }
  protected binding() {
    return this.value;
  }
}
@Component({
  imports: [VqTooltipDirective],
  selector: "vq-tel",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqTel),
    },
    { provide: NG_VALIDATORS, multi: true, useExisting: forwardRef(() => VqTel) },
  ],
  styles: [field],
  template: `<div (focusout)="leave($event, frame)" #frame>
      @if (label()) { <label class="vq-label" [attr.for]="inputId() || feedbackId('input')">{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</label> }
      <div class="vq-frame" [class]="controlClass()">
        <select
          #country
          class="vq-country"
          [attr.aria-label]="countryLabel()"
          [tabIndex]="effectiveTabIndex()"
          [disabled]="off() || isReadonly()"
          (change)="chooseCountry(country)"
        >
          @if (unknownInternational()) {
            <option value="" selected>{{ unknownCodeLabel() }}</option>
          }
          @for (c of countries(); track c.code) {
            <option [value]="c.code" [selected]="prefix() === c.code">
              {{ showFlags() ? c.flag + ' ' : '' }}{{ c.code }}
            </option>
          }</select
        ><input
          [attr.aria-label]="accessibleName()"
          [attr.aria-labelledby]="ariaLabelledBy() || null"
          [attr.id]="inputId() || feedbackId('input')"
          type="tel"
          #e
          [placeholder]="placeholder()"
          [readOnly]="isReadonly()"
          [attr.maxlength]="limit()"
        [attr.minlength]="minLength()"
        [attr.pattern]="nativePattern()"
        [attr.inputmode]="inputMode()"
          [attr.autocomplete]="autocomplete()"
          [disabled]="off()"
          [required]="required()"
          [tabIndex]="effectiveTabIndex()"
          [attr.aria-description]="statusDescription()"
        [attr.aria-describedby]="descriptionIds()"
        [attr.aria-busy]="fieldPending() || null"
          [attr.aria-invalid]="effectiveInvalid() || null"
          [value]="local()"
          (input)="
            !$any($event).isComposing && e.value !== local() && normalize(e)
          "
          (compositionend)="e.value !== local() && normalize(e)"
        />
  ${fieldAffixes}
    </div>
    </div>
    ${fieldMessages}`,
})
export class VqTel
  extends VqControl<string>
  implements FormValueControl<string>
{
  inputId = input("");
  countryLabel = input("Country calling code");
  unknownCodeLabel = input("Unknown calling code");
  showFlags = input(true);
  countries = input<readonly { code: string; flag: string }[]>([
    { code: "+91", flag: "🇮🇳" },
    { code: "+971", flag: "🇦🇪" },
    { code: "+1", flag: "🇺🇸" },
    { code: "+44", flag: "🇬🇧" },
    { code: "+65", flag: "🇸🇬" },
    { code: "+61", flag: "🇦🇺" },
    { code: "+49", flag: "🇩🇪" },
    { code: "+33", flag: "🇫🇷" },
    { code: "+81", flag: "🇯🇵" },
  ]);
  defaultCode = input("+91");
  chosen = signal("");
  matchedCode = computed(() =>
    [...this.countries()]
      .sort((a, b) => b.code.length - a.code.length)
      .find((c) => this.current()?.startsWith(c.code))?.code || "",
  );
  unknownInternational = computed(() =>
    !!this.current()?.startsWith("+") && !this.matchedCode(),
  );
  prefix = computed(
    () => this.unknownInternational() ? "" : this.matchedCode() ||
      this.countries().find(
        (c) => c.code === (this.chosen() || this.defaultCode()),
      )?.code ||
      this.countries()[0]?.code ||
      "",
  );
  local = computed(() => {
    const v = this.current() || "";
    return v.startsWith(this.prefix())
      ? v.slice(this.prefix().length).trimStart()
      : v;
  });
  chooseCountry(element: HTMLSelectElement) {
    this.choose(element.value);
    if (element.value !== this.prefix()) element.value = this.prefix();
  }
  choose(code: string) {
    // Do not guess the length of an unrecognized international code.
    if (this.blocked() || this.unknownInternational()) return;
    const n = this.local();
    this.chosen.set(code);
    this.commit(n ? code + n : "");
  }
  normalize(el: HTMLInputElement) {
    this.update(el.value);
    if (el.value !== this.local()) el.value = this.local();
  }
  update(v: string) {
    const fallback = this.countries().find(c => c.code === (this.chosen() || this.defaultCode()))?.code || this.countries()[0]?.code || "";
    this.commit(!v || v.startsWith("+") ? v : (this.prefix() || fallback) + v);
  }

  placeholder = input("");
  limit = input<number>();
  minLength = input<number>();
  inputMode = input<"none" | "text" | "decimal" | "numeric" | "tel" | "search" | "email" | "url">();
  nativePattern = input<string>();
  autocomplete = input<string>();
  value = model<string>("");
  protected override validationIssue(value: string): VqValidationIssue | null {
    const base = super.validationIssue(value); if (base) return base;
    // Angular may validate an incoming model value before the UI has received
    // it. Compute the calling prefix from the candidate, not the old UI state.
    const code = [...this.countries()].sort((a,b)=>b.code.length-a.code.length).find(c=>value?.startsWith(c.code))?.code;
    const local = code ? value.slice(code.length).trimStart() : value;
    if (this.required() && !local) return issue("required", errorDefaults.required);
    return textConstraint(local, this.minLength(), this.limit(), this.nativePattern());
  }
  override ngOnChanges(changes: SimpleChanges) {
    super.ngOnChanges(changes);
    // The calling-code catalogue determines which characters are part of the
    // local number. A replacement catalogue must re-run the CVA validator
    // even if the stored international number itself has not changed.
    if (changes["countries"]) this.refreshValidation();
  }
  protected binding() {
    return this.value;
  }
}
@Component({
  imports: [VqTooltipDirective],
  selector: "vq-url",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqUrl),
    },
    { provide: NG_VALIDATORS, multi: true, useExisting: forwardRef(() => VqUrl) },
  ],
  styles: [field],
  template: `<div>
      @if (label()) { <label [attr.for]="inputId() || feedbackId('input')">{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</label> }<span class="vq-affix-frame" [class.vq-frame]="hasFieldAffixes() || !!prefixIcon() || !!prefixText() || !!suffixIcon() || !!suffixText()">
      @if (prefixIcon() || prefixText()) { <span class="vq-affix" aria-hidden="true">@if(prefixIcon()){<span>{{ prefixIcon() }}</span>}@if(prefixText()){<span>{{ prefixText() }}</span>}</span> }
      <input
        [attr.aria-label]="accessibleName()"
        [attr.aria-labelledby]="ariaLabelledBy() || null"
        [attr.id]="inputId() || feedbackId('input')"
        [class]="controlClass()"
        type="url"
        #e
        [placeholder]="placeholder()"
        [readOnly]="isReadonly()"
        [attr.maxlength]="limit()"
        [attr.minlength]="minLength()"
        [attr.pattern]="nativePattern()"
        [attr.inputmode]="inputMode()"
        [attr.autocomplete]="autocomplete()"
        [disabled]="off()"
        [required]="required()"
        [tabIndex]="effectiveTabIndex()"
        [attr.aria-description]="statusDescription()"
        [attr.aria-describedby]="descriptionIds()"
        [attr.aria-busy]="fieldPending() || null"
        [attr.aria-invalid]="effectiveInvalid() || null"
        (blur)="blur()"
        [value]="current() ?? ''"
        (input)="
          !$any($event).isComposing && e.value !== current() && commitNative(e, e.value)
        "
        (compositionend)="e.value !== current() && commitNative(e, e.value)"
    />
      @if (suffixIcon() || suffixText()) { <span class="vq-affix" aria-hidden="true">@if(suffixText()){<span>{{ suffixText() }}</span>}@if(suffixIcon()){<span>{{ suffixIcon() }}</span>}</span> }
      ${fieldAffixes}</span></div>
    ${fieldMessages}`,
})
export class VqUrl
  extends VqControl<string>
  implements FormValueControl<string>
{
  inputId = input("");
  prefixIcon = input("");
  suffixIcon = input("");
  prefixText = input("");
  suffixText = input("");
  placeholder = input("");
  limit = input<number>();
  minLength = input<number>();
  inputMode = input<"none" | "text" | "decimal" | "numeric" | "tel" | "search" | "email" | "url">();
  nativePattern = input<string>();
  autocomplete = input<string>();
  value = model<string>("");
  protected override validationIssue(value: string): VqValidationIssue | null {
    const base = super.validationIssue(value); if (base) return base;
    if (value) { try { new URL(value); } catch { return issue("url", errorDefaults.url); } }
    return textConstraint(value, this.minLength(), this.limit(), this.nativePattern());
  }
  protected binding() {
    return this.value;
  }
}
@Component({
  imports: [VqTooltipDirective],
  selector: "vq-month",
  changeDetection: CD.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => VqMonth),
    },
    { provide: NG_VALIDATORS, multi: true, useExisting: forwardRef(() => VqMonth) },
  ],
  styles: [field],
  template: `<div>
      @if (label()) { <label [attr.for]="inputId() || feedbackId('input')">{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</label> }<span class="vq-affix-frame vq-native-frame" [class.vq-frame]="hasFieldAffixes()">
      <input
        [attr.aria-label]="accessibleName()"
        [attr.aria-labelledby]="ariaLabelledBy() || null"
        [attr.id]="inputId() || feedbackId('input')"
        [class]="controlClass()"
        type="month" class="vq-native-picker"
        [readOnly]="isReadonly()"
        #e
        [attr.min]="minimum()"
        [attr.max]="maximum()"
        [attr.step]="step()"
        [disabled]="off()"
        [required]="required()"
        [tabIndex]="effectiveTabIndex()"
        [attr.aria-description]="statusDescription()"
        [attr.aria-describedby]="descriptionIds()"
        [attr.aria-busy]="fieldPending() || null"
        [attr.aria-invalid]="effectiveInvalid() || null"
        (blur)="blur()"
        [value]="current() ?? ''"
        (input)="!$any($event).isComposing && commitNative(e, e.value)"
    />${fieldAffixes}</span></div>
    ${fieldMessages}`,
})
export class VqMonth
  extends VqControl<string>
  implements FormValueControl<string>
{
  inputId = input("");
  minimum = input<number | string>();
  maximum = input<number | string>();
  step = input<number>();
  value = model<string>("");
  protected override validationIssue(value: string): VqValidationIssue | null {
    const base = super.validationIssue(value); if (base || !value) return base;
    const monthNumber = (raw: string): number | undefined => {
      const found = /^([0-9]{4,})-(0[1-9]|1[0-2])$/.exec(raw);
      const year = found ? Number(found[1]) : 0;
      return found && Number.isSafeInteger(year) && year > 0 && year <= Math.floor(Number.MAX_SAFE_INTEGER / 12) ? year * 12 + Number(found[2]) - 1 : undefined;
    };
    const month = monthNumber(value);
    if (month === undefined) return issue("month", errorDefaults.month);
    const min = monthNumber(String(this.minimum() ?? "")), max = monthNumber(String(this.maximum() ?? ""));
    if (min !== undefined && month < min) return issue("minimum", `Choose a month on or after ${this.minimum()}.`);
    if (max !== undefined && month > max) return issue("maximum", `Choose a month on or before ${this.maximum()}.`);
    const step = this.step() ?? 1;
    if (Number.isFinite(step) && step > 0 && !stepMatches(month - (min ?? 1970 * 12), step, 1)) return issue("step", `Choose a month in increments of ${step}.`);
    return null;
  }
  protected binding() {
    return this.value;
  }
}

const surface = controlDensity + `
:host{--a:var(--vq-accent,#5344ce);--b:1px solid var(--vq-border,#d4d6df);--r:var(--vq-radius,10px);font:inherit;color:inherit}
button,summary{font:inherit;cursor:pointer;font-weight:600}button{background-color:var(--vq-button-bg,var(--a));color:var(--vq-button-text,var(--vq-on-accent,white));padding:var(--vq-button-padding,var(--_vq-block-pad) var(--_vq-inline-pad));border:none;border-radius:var(--vq-button-radius,var(--r))}button.outline,button.quiet{background:transparent;color:var(--vq-accent-text,light-dark(var(--a),color-mix(in srgb,var(--a) 35%,white)))}button.outline{border:1px solid currentColor}button:hover{filter:brightness(1.12)}button:disabled{opacity:.52;cursor:default}
article,details,dialog,aside,.vq-alert{background-color:var(--vq-surface,Canvas);color:inherit;border:var(--b);padding:var(--vq-surface-padding,1.1em);border-radius:var(--r)}dialog{max-width:min(85vw,32rem)}dialog::backdrop{background:#11152c77}
summary{padding:.4em}details[open] summary,h3{margin:0 0 .8em}
aside{border-inline-start:4px solid var(--a)}span{display:inline-flex;padding:.35em .8em;background:color-mix(in srgb,var(--a) 12%,transparent);color:var(--a);border-radius:3em;font-weight:600}.vq-badge{color:var(--vq-badge-text,light-dark(color-mix(in srgb,var(--a) 75%,black),color-mix(in srgb,var(--a) 35%,white)))}
div{overflow:auto}table{border-collapse:collapse;width:100%;text-align:left}td,th{height:var(--vq-table-row-height,var(--_vq-size));padding:var(--vq-table-cell-padding,.375rem .75rem);border-bottom:var(--b)}th button{background:none;color:inherit;padding:0}caption{text-align:start;font-weight:600;padding:.6em}
progress,meter{accent-color:var(--a);width:100%}nav{display:flex;gap:1em;align-items:center;flex-wrap:wrap}
i{display:inline-block;border:3px solid #9995;border-top-color:var(--a);border-radius:50%;width:1.3em;height:1.3em;animation:spin .9s linear infinite}@keyframes spin{to{transform:rotate(1turn)}}@media(prefers-reduced-motion:reduce){i{animation:none}}
hr{border:none;border-top:var(--b)}kbd{padding:.3em .5em;border:var(--b);border-bottom-width:3px;border-radius:var(--vq-kbd-radius,6px)}

:host{--wash:color-mix(in srgb,var(--a) 10%,var(--vq-surface,Canvas));--shadow:var(--vq-shadow,0 3px 8px #181c3210);line-height:1.5;min-width:0}
*,*:before,*:after{box-sizing:border-box}
button{display:inline-flex;justify-content:center;align-items:center;gap:var(--vq-button-gap,.55em);min-height:var(--vq-button-min-height,var(--_vq-size));font-size:var(--_vq-font);line-height:1.4;box-shadow:var(--shadow);transition:background .15s,transform .15s}
button:active:enabled{transform:translateY(1px)}button:focus-visible,summary:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid var(--vq-focus,var(--a));outline-offset:3px}
button.quiet,button.outline,button.soft{box-shadow:none}
button.soft,button.quiet:hover,button.outline:hover{background:var(--wash);color:var(--vq-accent-text,light-dark(var(--a),color-mix(in srgb,var(--a) 35%,white)))}
button.pill{border-radius:99px}button.square{border-radius:4px}
button.icon-only{padding:var(--vq-icon-button-padding,.25rem);min-width:var(--vq-button-min-height,var(--_vq-size));aspect-ratio:1}
.vq-icon{font-size:1.15em;font-style:normal;line-height:1}
article{box-shadow:var(--shadow);border-top:3px solid var(--vq-card-accent,var(--a))}article p{margin:.3em 0 .9em;color:var(--vq-card-subtitle,currentColor)}
kbd{background-color:var(--vq-surface,Canvas);font-family:ui-monospace,monospace;box-shadow:0 1px 2px #18193312}hr{margin:var(--vq-divider-margin,1em 0);width:var(--vq-divider-length,auto)}hr.vertical{display:inline-block;width:0;height:var(--vq-divider-length,1em);margin:0 var(--vq-divider-gap,.5em);vertical-align:middle;border-top:0}i{border-width:var(--vq-spinner-width,3px)}


details.vq-accordion{padding:0;margin:.375em 0;overflow:hidden}
.vq-accordion summary{display:flex;align-items:center;justify-content:space-between;list-style:none;padding:var(--_vq-block-pad) var(--_vq-inline-pad);min-height:var(--_vq-size);font-size:var(--_vq-font);margin:0;outline-offset:-3px}
.vq-accordion summary::-webkit-details-marker{display:none}
.vq-accordion summary[aria-disabled=true]{cursor:default;opacity:.5}
.vq-accordion summary:not(.vq-custom-arrow):after{content:"";width:.52em;height:.52em;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);margin-inline:.25em;transition:transform .2s}
.vq-accordion[open] summary{background:var(--wash);margin:0}
.vq-accordion[open] summary:after{transform:rotate(225deg)}
.vq-accordion .vq-arrow{transition:transform .2s}.vq-accordion[open] .vq-arrow{transform:rotate(180deg)}
.vq-body{padding:1em 1.1em}


dialog.vq-dialog{padding:0;border:0;border-radius:var(--vq-dialog-radius,18px);width:min(var(--vq-dialog-width,30rem),calc(100vw - 32px));max-width:none;max-height:85dvh;box-shadow:0 20px 80px #0e102844}
.vq-dialog::backdrop{background:var(--vq-backdrop,#12172f80);backdrop-filter:blur(4px)}
.vq-dialog header,.vq-dialog footer{display:flex;align-items:center;justify-content:space-between;gap:.75em;padding:1.2em 1.5em}
.vq-dialog header{border-top:4px solid var(--a)}.vq-dialog h3{margin:0}
.vq-dialog .vq-body{padding:0 1.5em 1.6em;overflow-wrap:anywhere}
.vq-dialog footer{border-top:var(--b);justify-content:flex-end;flex-wrap:wrap}
.vq-dialog header button{padding:.2em;min-height:var(--_vq-target);min-width:var(--_vq-target);font-size:1.2em}


nav.vq-pager{gap:.3em;justify-content:center;font-size:.9em;font-variant-numeric:tabular-nums;padding:.6em 0}
.vq-pager button{background:transparent;color:inherit;min-width:var(--_vq-size);min-height:var(--_vq-size);padding:0;box-shadow:none;font-size:var(--_vq-font)}
.vq-pager:dir(rtl) svg{transform:scaleX(-1)}
.vq-pager svg{width:19px;height:19px;stroke:currentColor;stroke-width:1.7;fill:none;stroke-linecap:round;stroke-linejoin:round}
.vq-pager button:hover:enabled,.vq-pager button[aria-current=page]{background:var(--wash);color:var(--a)}
.vq-pager button:disabled{opacity:.3}
.vq-pager label{display:flex;align-items:center;gap:6px;margin-inline-end:.6em}
.vq-pager select,.vq-table input{border:var(--b);border-radius:var(--r);font:inherit;color:inherit;background-color:var(--vq-surface,Canvas);padding:var(--_vq-block-pad) var(--_vq-inline-pad);min-height:var(--_vq-size);font-size:var(--_vq-font)}


.vq-table{border:var(--b);border-radius:var(--r);background-color:var(--vq-surface,Canvas);font-size:.93em}
.vq-table input[type=search]{margin:8px;width:calc(100% - 16px)}
.vq-table .vq-row-select{display:inline-grid;place-items:center;min-width:var(--_vq-target);min-height:var(--_vq-target)}
.vq-table input[type=checkbox]{width:1.15em;height:1.15em;min-height:0;margin:0;padding:0;accent-color:var(--a);cursor:pointer}
.vq-table input[type=checkbox]:disabled{cursor:default}
.vq-table caption{padding:1em;font-size:1.05em}
.vq-table th{background:var(--vq-table-header-bg,var(--wash));font-size:.9em}.vq-table th button{min-height:var(--_vq-target);min-width:var(--_vq-target);box-shadow:none}
.vq-table tbody tr:hover{background:var(--wash)}
.vq-table footer{padding:.4em .9em;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}


.vq-alert{overflow:visible;--ink:var(--vq-alert-color,var(--severity,var(--a)));display:flex;align-items:flex-start;gap:10px;background:color-mix(in srgb,var(--ink) 8%,var(--vq-surface,Canvas));border:1px solid color-mix(in srgb,var(--ink) 35%,transparent);border-inline-start:4px solid var(--ink);padding:1em}
.vq-alert section{flex:1;min-width:0;overflow-wrap:anywhere}.vq-alert strong{display:block;margin-bottom:.2em}.vq-alert button{box-shadow:none;color:inherit;background:none;padding:0 .35em;min-height:var(--_vq-target);min-width:var(--_vq-target);font-size:var(--_vq-font)}.vq-alert .vq-action{text-decoration:underline;margin-top:.55em;padding:0}


.vq-scale{display:block;width:100%;--track:var(--vq-track,color-mix(in srgb,currentColor 10%,transparent));--fill:var(--vq-fill,var(--a));font-variant-numeric:tabular-nums}
.vq-scale header,.vq-scale footer{display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap}
.vq-scale header{font-weight:600;font-size:.93em}.vq-scale footer{font-size:.8em;opacity:.75}.vq-scale output{margin:0;font:inherit;color:inherit}.vq-scale output:before{content:none}
.vq-scale progress,.vq-scale meter{display:block;margin:.65em 0;border:0;background:var(--track);border-radius:var(--vq-track-radius,99px);overflow:hidden;height:var(--vq-track-height,.65rem);accent-color:var(--fill)}
.vq-scale progress:determinate,.vq-scale meter{appearance:none}
.vq-scale progress::-webkit-progress-bar,.vq-scale meter::-webkit-meter-bar{background:var(--track);border:0;border-radius:99px}
.vq-scale progress::-webkit-progress-value,.vq-scale meter::-webkit-meter-optimum-value{background-color:var(--fill);border-radius:99px}
.vq-scale meter::-webkit-meter-suboptimum-value{background:var(--vq-low,#cf8417)}.vq-scale meter::-webkit-meter-even-less-good-value{background:var(--vq-critical,#c7334a)}
.vq-scale progress::-moz-progress-bar{background-color:var(--fill)}


.vq-trail{display:flex;flex-wrap:wrap;font-size:.92em;align-items:center;max-width:100%;overflow-wrap:anywhere}
.vq-trail a{color:var(--vq-link,var(--a));font-weight:550;text-decoration:none}
.vq-trail a:hover{text-decoration:underline}.vq-trail strong{font-weight:600}
.vq-trail .vq-separator{background:transparent;padding:0;opacity:.55;color:inherit}
.vq-trail .vq-icon,.vq-alert .vq-icon{background:none;padding:0;color:inherit;display:inline-block}
.vq-card-footer{margin-top:var(--vq-card-footer-gap,.8em)}.vq-card-footer:empty{display:none}
.vq-table td{overflow-wrap:anywhere}.vq-table .vq-table-scroll{overflow:auto}
.vq-table-sort-live{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}

`;
@Component({
  selector: "vq-button",
  host: {
    "[attr.tabindex]": "null",
    "[attr.data-density]": "size() === 'small' ? 'compact' : size() === 'large' ? 'large' : 'regular'",
  },
  changeDetection: CD.OnPush,
  imports:[VqTooltipDirective,VqIcon,NgTemplateOutlet],
  styles: [surface,`
    a.vq-button{display:inline-flex;align-items:center;justify-content:center;gap:var(--vq-button-gap,.55em);min-height:var(--vq-button-min-height,var(--_vq-size));font:inherit;font-size:var(--_vq-font);font-weight:600;line-height:1.4;background:var(--vq-button-bg,var(--a));color:var(--vq-button-text,var(--vq-on-accent,white));padding:var(--vq-button-padding,var(--_vq-block-pad) var(--_vq-inline-pad));border:0;border-radius:var(--vq-button-radius,var(--r));box-shadow:var(--shadow);text-decoration:none;cursor:pointer;max-width:100%}
    a.vq-button.quiet,a.vq-button.outline,a.vq-button.soft{box-shadow:none;color:var(--vq-accent-text,light-dark(var(--a),color-mix(in srgb,var(--a) 35%,white)));background:transparent}
    a.vq-button.outline{border:1px solid currentColor}
    a.vq-button.pill{border-radius:99px}a.vq-button.square{border-radius:4px}
    a.vq-button.soft,a.vq-button.outline:hover,a.vq-button.quiet:hover{background:var(--wash)}
    a.vq-button[aria-disabled=true]{opacity:.52;cursor:default}
    a.vq-button:focus-visible{outline:2px solid var(--vq-focus,var(--a));outline-offset:2px}
    a.vq-button.icon-only,button.vq-button.icon-only{aspect-ratio:1;min-width:var(--vq-button-min-height,var(--_vq-size));padding:var(--vq-icon-button-padding,.25rem)}
    .vq-button[data-presentation=fab],.vq-button[data-presentation=mini-fab]{aspect-ratio:1;min-height:var(--vq-fab-size,3.5rem);min-width:var(--vq-fab-size,3.5rem);padding:.75rem;border-radius:var(--vq-fab-radius,1rem)}
    .vq-button[data-presentation=mini-fab]{min-height:var(--vq-mini-fab-size,2.5rem);min-width:var(--vq-mini-fab-size,2.5rem);border-radius:var(--vq-mini-fab-radius,.75rem)}
    @media(pointer:coarse){a.vq-button{min-height:44px;min-width:44px}.vq-button[data-presentation=mini-fab]{min-height:44px;min-width:44px}}
  `],
  template: `<ng-template #body>
    @if(busy()){ {{busyText()}} }@else{
      @if(iconPosition()==='start'){@if(iconName()){<vq-icon [name]="iconName()" [decorative]="true"/>}@else if(icon()){<b class="vq-icon" aria-hidden="true">{{icon()}}</b>}}
      <ng-content select="[vqStart]"/>{{label()}}<ng-content/><ng-content select="[vqEnd]"/>
      @if(iconPosition()==='end'){@if(iconName()){<vq-icon [name]="iconName()" [decorative]="true"/>}@else if(icon()){<b class="vq-icon" aria-hidden="true">{{icon()}}</b>}}
    }
  </ng-template>
  @if(href()!==undefined){<a class="vq-button" [class]="variant()+' '+shape()" [class.icon-only]="iconOnly()" [attr.data-presentation]="presentation()" [attr.aria-busy]="busy()||null" [attr.aria-label]="ariaLabel()||((iconOnly()||presentation()!=='standard')&&!label()?tooltip()||null:null)"
    [attr.title]="tooltipMode()==='native'?tooltip()||null:null" [vqTooltip]="tooltipMode()==='custom'?tooltip():''" [vqTooltipDisabled]="tooltipMode()!=='custom'||disabled()||busy()" [vqTooltipPosition]="tooltipPosition()"
    [style.width]="width()||(block()?'100%':null)" [style.height]="height()||null" [style.--a]="tone()||(danger()?'#b61b36':null)" [attr.href]="disabled()||busy()?null:safeHref()" [attr.target]="safeHref()&&!disabled()&&!busy()?target():null" [attr.rel]="target()==='_blank'?'noopener noreferrer':null" [attr.aria-disabled]="disabled()||busy()||!safeHref()||null" [tabIndex]="disabled()||busy()||!safeHref()?-1:effectiveTabIndex()" (click)="activateLink($event)"><ng-container [ngTemplateOutlet]="body"/></a>}
  @else{<button class="vq-button" [class]="variant()+' '+shape()" [class.icon-only]="iconOnly()" [attr.data-presentation]="presentation()" [attr.aria-busy]="busy()||null" [attr.aria-label]="ariaLabel()||((iconOnly()||presentation()!=='standard')&&!label()?tooltip()||null:null)"
    [attr.title]="tooltipMode()==='native'?tooltip()||null:null" [vqTooltip]="tooltipMode()==='custom'?tooltip():''" [vqTooltipDisabled]="tooltipMode()!=='custom'||disabled()||busy()" [vqTooltipPosition]="tooltipPosition()"
    [style.width]="width()||(block()?'100%':null)" [style.height]="height()||null" [style.--a]="tone()||(danger()?'#b61b36':null)" [type]="type()" [disabled]="disabled()||busy()" [tabIndex]="effectiveTabIndex()" (click)="pressed.emit($event)"><ng-container [ngTemplateOutlet]="body"/></button>}`,
})
export class VqButton {
  tabIndex = input(0, { transform: numberAttribute });
  tabindex = input(undefined, { transform: (value: unknown) => value == null ? undefined : numberAttribute(value) });
  effectiveTabIndex = computed(() => {
    const value = this.tabindex() ?? this.tabIndex();
    return Number.isFinite(value) ? Math.trunc(value) : 0;
  });
  icon = input("");
  iconName=input('');
  href=input<string>();
  target=input<'_self'|'_blank'>('_self');
  presentation=input<'standard'|'fab'|'mini-fab'>('standard');
  tooltipMode=input<'custom'|'native'|'off'>('custom');
  tooltipPosition=input<VqTooltipPosition>('top');
  readonly safeHref=computed(()=>{
    const href=this.href();
    if(!href||href.trim()!==href||/[\u0000-\u0020\u007f\\]/u.test(href)||href.startsWith('//'))return null;
    if(/^[a-z][a-z\d+.-]*:/iu.test(href)){try{return /^https?:\/\//iu.test(href)&&['http:','https:'].includes(new URL(href).protocol)?href:null;}catch{return null;}}
    return href;
  });
  activateLink(event:MouseEvent){if(this.disabled()||this.busy()||!this.safeHref()){event.preventDefault();event.stopPropagation();return;}this.pressed.emit(event);}
  iconOnly = input(false);
  label = input("");
  tooltip = input("");
  width = input("", { transform: optionalWidth });
  height = input("", { transform: optionalHeight });
  tone = input("", { transform: optionalTone });
  ariaLabel = input("");
  iconPosition = input<"start" | "end">("start");
  shape: import("@angular/core").InputSignal<VqButtonShape> = input<VqButtonShape>("default");

  type = input<"button" | "submit" | "reset">("button");
  disabled = input(false);
  block = input(false);
  danger = input(false);
  size: import("@angular/core").InputSignal<VqButtonSize> = input<VqButtonSize>("medium");
  busy = input(false);
  busyText = input("Working…");
  variant = input<"solid" | "outline" | "quiet" | "soft">("solid");
  pressed = output<MouseEvent>();
}
@Component({
  selector: "vq-accordion",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<details
    class="vq-accordion"
    [attr.name]="group()"
    [open]="open()"
    (toggle)="open.set(d.open)"
    #d
  >
    <summary
      [attr.aria-disabled]="disabled()"
      [attr.aria-label]="ariaLabel() || null"
      [class.vq-custom-arrow]="!!icon()"
      [tabIndex]="disabled() ? -1 : 0"
      (click)="disabled() ? $event.preventDefault() : null"
    >
      <div>{{ title() }}<ng-content select="[vqSummary]" /></div>
      @if (icon()) { <b class="vq-arrow vq-icon" aria-hidden="true">{{ icon() }}</b> }
    </summary>
    <section class="vq-body"><ng-content /></section>
  </details>`,
})
export class VqAccordion {
  title = input("");
  ariaLabel = input("");
  icon = input("");
  disabled = input(false);
  open = model(false);
  group = input<string>();
}
export type VqTableRow = { id: string } & Record<string, unknown>;
export interface VqTableDetailContext {$implicit:VqTableRow;row:VqTableRow;}
const tableDetailIds=new WeakMap<Document,number>();
function nextTableDetailId(){const doc=inject(DOCUMENT),next=(tableDetailIds.get(doc)??0)+1;tableDetailIds.set(doc,next);return inject(APP_ID)+'-vq-table-detail-'+next;}
export interface VqTableCellContext { $implicit: VqTableRow; column: string; value: unknown; }
export interface VqTableColumn {
  readonly key:string; readonly label?:string; readonly hidden?:boolean;
  readonly width?:string; readonly sticky?:"start"|"end"; readonly align?:"start"|"center"|"end";
  readonly sortable?:boolean; readonly searchable?:boolean; readonly rowHeader?:boolean;
  readonly value?:(row:VqTableRow)=>unknown;
  readonly compare?:(left:VqTableRow,right:VqTableRow)=>number;
  readonly cellTemplate?:TemplateRef<VqTableCellContext>;
}
export interface VqTableSort { column: string; direction: "ascending" | "descending"; }
export interface VqTableQuery { filter: string; page: number; pageSize: number; sort: VqTableSort | null; }
export interface VqTablePageInvalidation { requestedPage: number; validPage: number; }

@Component({
  selector: "vq-table",
  changeDetection: CD.OnPush,
  styles: [surface,` .vq-table th[data-sticky=true]{position:sticky;inset-block-start:0;z-index:1;background:var(--vq-table-header-bg,var(--vq-surface,Canvas))}
 .vq-table-scroll[data-virtual=true],.vq-table-scroll[data-virtual-columns=true]{overscroll-behavior:contain;overflow-anchor:none}
 .vq-table-scroll[data-virtual-columns=true] table{border-collapse:separate;border-spacing:0;table-layout:fixed;max-width:none}
 .vq-table-column-spacer{padding:0!important;border:0!important;line-height:0!important;font-size:0!important}
 .vq-table-scroll[data-virtual-columns=true] td:not(.vq-table-column-spacer){overflow:hidden;overflow-wrap:anywhere}
 .vq-table-scroll[data-sticky-columns=true] table{border-collapse:separate;border-spacing:0}
 .vq-table th button{gap:.25em}
 .vq-table-sort-glyph{display:inline;padding:0;background:none;color:inherit;border-radius:0;line-height:inherit;font-weight:inherit;flex:none}
 .vq-table [data-sticky-column]{position:sticky;background:var(--vq-table-sticky-bg,var(--vq-surface,Canvas));z-index:2}
 .vq-table th[data-sticky-column]{z-index:3;background:var(--vq-table-header-bg,var(--vq-surface,Canvas))}
 .vq-table th[data-sticky=true][data-sticky-column]{z-index:4}
 .vq-table [data-sticky-column=start]{box-shadow:1px 0 0 var(--edge)}.vq-table :dir(rtl)[data-sticky-column=start]{box-shadow:-1px 0 0 var(--edge)}
 .vq-table [data-sticky-column=end]{box-shadow:-1px 0 0 var(--edge)}.vq-table :dir(rtl)[data-sticky-column=end]{box-shadow:1px 0 0 var(--edge)}
 .vq-table-expander{border:0;background:transparent;color:inherit;min-height:var(--_vq-target);min-width:var(--_vq-target);cursor:pointer;border-radius:var(--r)} .vq-table-expander:focus-visible{outline:2px solid var(--a);outline-offset:-2px} .vq-table-expander:disabled{opacity:.5;cursor:not-allowed} .vq-table-detail>td{padding:.75rem;background:var(--vq-surface,Canvas);overflow-wrap:anywhere}
 .vq-table-scroll[data-virtual=true]:focus-visible{outline:2px solid var(--vq-focus,var(--a));outline-offset:-2px}
 .vq-table-scroll[data-virtual=true] table{border-collapse:separate;border-spacing:0;table-layout:fixed}
 .vq-table-scroll[data-virtual=true] tbody tr[data-virtual-row=true] td{box-sizing:border-box;height:var(--vq-virtual-row-px);padding-block:0;border-block-end:1px solid var(--edge)}
 .vq-table-scroll[data-virtual=true] .vq-table-cell-clip{max-block-size:calc(var(--vq-virtual-row-px) - 2px);overflow:hidden;display:flex;align-items:center;min-inline-size:0;overflow-wrap:anywhere}
 .vq-table-scroll[data-virtual=true] td[style*="text-align: end"] .vq-table-cell-clip{justify-content:end}
 .vq-table-scroll[data-virtual=true] td[style*="text-align: center"] .vq-table-cell-clip{justify-content:center}
 .vq-table-scroll[data-virtual=true] .vq-table-spacer{padding:0!important;border:0!important;line-height:0!important;font-size:0!important}
 .vq-table-scroll[data-virtual=true] .vq-row-select{min-height:0;min-block-size:0;height:calc(var(--vq-virtual-row-px) - 2px)}
 `],
  imports: [forwardRef(() => VqPagination), NgTemplateOutlet],
  template: `<div class="vq-table" [attr.aria-busy]="loading() || null">
    @if (searchable()) {
      <input
        type="search"
        [placeholder]="searchPlaceholder()"
        [attr.aria-label]="searchLabel() || (caption() ? 'Filter ' + caption() : 'Filter rows')"
        [value]="filterText()"
        #q
        (input)="changeFilter(q.value)"
      />
    }
    <div #tableScroll class="vq-table-scroll" [style.max-height]="virtualEnabled()?safeVirtualHeight()+'px':(maxHeight()||null)" [style.--vq-virtual-row-px]="virtualEnabled()?safeVirtualRow()+'px':null" [attr.data-virtual]="virtualEnabled()" [attr.data-virtual-columns]="virtualColumnsEnabled()" [attr.data-sticky-columns]="hasStickyColumns()" [attr.tabindex]="virtualEnabled()||virtualColumnsEnabled()?0:-1" [attr.aria-label]="virtualColumnsEnabled()?virtualColumnScrollLabel():virtualEnabled()?virtualScrollLabel():null" [attr.role]="virtualEnabled()||virtualColumnsEnabled()?'region':null" (scroll)="onVirtualScroll()" (focusin)="virtualFocusIn($event)" (focusout)="virtualFocusOut($event)"><table [attr.aria-label]="ariaLabel() || null" [attr.aria-rowcount]="virtualEnabled()?displayed().length+1:null" [attr.aria-colcount]="virtualColumnsEnabled()?columnKeys().length+(selectable()?1:0):null" [style.width.px]="virtualColumnsEnabled()?virtualTableWidth():null">
      @if (caption()) { <caption>{{ caption() }}</caption> }
      <thead>
        <tr [attr.aria-rowindex]="virtualEnabled()?1:null">
          @if(selectable()){
            <th scope="col" [attr.aria-colindex]="virtualColumnsEnabled()?1:null" [style.width.px]="virtualColumnsEnabled()?virtualSelectionWidth:null" [attr.data-sticky]="stickyHeader()"><label class="vq-row-select"><input type="checkbox" [attr.aria-label]="selectPageLabel()" [checked]="pageSelected()" [indeterminate]="pageMixed()" [disabled]="loading() || !selectablePage().length" (change)="togglePage($event)" /></label></th>
          }
          @if(expansionEnabled()){<th scope="col" [attr.data-sticky]="stickyHeader()">{{detailColumnLabel()}}</th>}
          @if(virtualColumnsEnabled()&&columnStart()>0){<th aria-hidden="true" role="presentation" class="vq-table-column-spacer" [style.width.px]="columnStart()*safeVirtualColumnWidth()"></th>}
          @for (c of renderedColumnKeys(); track c) {
            <th
              scope="col" [attr.data-vq-table-column]="c" [attr.aria-colindex]="virtualColumnsEnabled()?logicalColumnIndex(c):null" [attr.data-sticky]="stickyHeader()" [attr.data-sticky-column]="stickySide(c)" [style.width]="virtualColumnsEnabled()?safeVirtualColumnWidth()+'px':columnWidth(c)" [style.min-width]="hasStickyColumns()?columnWidth(c):null" [style.inset-inline-start.px]="stickySide(c)==='start'?stickyOffset(c):null" [style.inset-inline-end.px]="stickySide(c)==='end'?stickyOffset(c):null" [style.text-align]="column(c)?.align||null"
              [attr.aria-sort]="
                effectiveKey() === c ? (effectiveDesc() ? 'descending' : 'ascending') : null
              "
            >
              @if (canSort(c)) {
                <button type="button" [attr.aria-label]="columnLabel(c)" (click)="sort(c)">{{ columnLabel(c) }} <span class="vq-table-sort-glyph" aria-hidden="true">{{ effectiveKey() === c ? (effectiveDesc() ? "↓" : "↑") : "↕" }}</span></button>
              } @else { {{ columnLabel(c) }} }
            </th>
          }
          @if(virtualColumnsEnabled()&&columnEnd()<columnKeys().length){<th aria-hidden="true" role="presentation" class="vq-table-column-spacer" [style.width.px]="(columnKeys().length-columnEnd())*safeVirtualColumnWidth()"></th>}
        </tr>
      </thead>
      <tbody #tableBody>
        @if(virtualEnabled()&&virtualStart()>0){<tr aria-hidden="true" role="presentation"><td class="vq-table-spacer" [attr.colspan]="columnSpan()" [style.height.px]="virtualStart()*safeVirtualRow()"></td></tr>}
        @for (row of (columnKeys().length||selectable()||expansionEnabled()?renderedRows():[]); track row.id;let i=$index) {
          <tr [attr.aria-rowindex]="virtualEnabled()?virtualStart()+i+2:null" [attr.data-virtual-row]="virtualEnabled()?true:null">
            @if(selectable()){
              <td [attr.aria-colindex]="virtualColumnsEnabled()?1:null"><label class="vq-row-select"><input type="checkbox" [attr.aria-label]="rowSelectionLabel() + ' ' + row.id" [checked]="selectedSet().has(row.id)" [disabled]="loading() || !canSelectRow(row)" (change)="toggleRow(row,$event)" /></label></td>
            }
            @if(expansionEnabled()){<td><button type="button" class="vq-table-expander" [attr.data-vq-detail-toggle]="row.id" [disabled]="loading()||!canExpandRow(row)" [attr.aria-label]="(expandedSet().has(row.id)&&canExpandRow(row)?collapseRowLabel():expandRowLabel())+' '+row.id" [attr.aria-expanded]="expandedSet().has(row.id) && canExpandRow(row)" [attr.aria-controls]="expandedSet().has(row.id)&&canExpandRow(row)?detailId(row):null" (click)="toggleDetails(row)">{{expandedSet().has(row.id)&&canExpandRow(row)?'−':'+'}}</button></td>}
            @if(virtualColumnsEnabled()&&columnStart()>0){<td aria-hidden="true" role="presentation" class="vq-table-column-spacer" [style.width.px]="columnStart()*safeVirtualColumnWidth()"></td>}
            @for (c of renderedColumnKeys(); track c) {
              <td [attr.data-vq-table-column]="c" [attr.aria-colindex]="virtualColumnsEnabled()?logicalColumnIndex(c):null" [attr.data-sticky-column]="stickySide(c)" [style.inset-inline-start.px]="stickySide(c)==='start'?stickyOffset(c):null" [style.inset-inline-end.px]="stickySide(c)==='end'?stickyOffset(c):null" [style.text-align]="column(c)?.align||null" [attr.role]="column(c)?.rowHeader?'rowheader':null"><div [class.vq-table-cell-clip]="virtualEnabled()" [style.display]="virtualEnabled()?null:'contents'">@if (column(c)?.cellTemplate ?? cellTemplates()[c]; as cell) {
                <ng-container [ngTemplateOutlet]="cell" [ngTemplateOutletContext]="{ $implicit: row, column: c, value: cellValue(row,c) }" />
              } @else if (cellText(); as format) {<ng-container>{{ format(cellValue(row,c), row, c) }}</ng-container>} @else {<ng-container>{{ cellValue(row,c) }}</ng-container>}</div></td>
            }
            @if(virtualColumnsEnabled()&&columnEnd()<columnKeys().length){<td aria-hidden="true" role="presentation" class="vq-table-column-spacer" [style.width.px]="(columnKeys().length-columnEnd())*safeVirtualColumnWidth()"></td>}
          </tr>
          @if(expansionEnabled()&&expandedSet().has(row.id)&&canExpandRow(row)){<tr class="vq-table-detail" [attr.data-vq-detail-row]="row.id"><td [attr.colspan]="columnSpan()"><div role="region" [id]="detailId(row)" [attr.aria-label]="rowDetailLabel()+' '+row.id"><ng-container [ngTemplateOutlet]="detailTemplate()!" [ngTemplateOutletContext]="{$implicit:row,row:row}" /></div></td></tr>}
        } @empty {
          <tr>
            <td [attr.colspan]="columnSpan()"><span [attr.role]="!loading()&&errorText()?'alert':null">{{ loading() ? loadingText() : errorText() || (externalPageInvalid() ? pageOutOfRangeText() : !columnKeys().length&&!selectable()&&!expansionEnabled()?noColumnsText():emptyText()) }}</span></td>
          </tr>
        }
        @if(virtualEnabled()&&virtualEnd()<displayed().length){<tr aria-hidden="true" role="presentation"><td class="vq-table-spacer" [attr.colspan]="columnSpan()" [style.height.px]="(displayed().length-virtualEnd())*safeVirtualRow()"></td></tr>}
      </tbody>
    </table></div>
    @if(virtualColumnsRequested()&&(hasStickyColumns()||detailTemplate())){<small role="status">{{virtualColumnConflictText()}}</small>}
    @if(hasStickyColumns()&&stickyMeasured()&&!stickyActive()){<small role="status">{{stickyOverflowText()}}</small>}
    @if(detailTemplate()&&virtualEnabled()){<small role="status">{{virtualExpansionText()}}</small>}
    <small class="vq-table-sort-live" aria-live="polite">{{sortAnnouncement()}}</small>
    @if(loading()){<small role="status">{{ loadingText() }}</small>}@else if(externalPageInvalid()){<small role="status">{{ pageOutOfRangeText() }}</small>}
    @if (effectivePageSize() > 0) {
      <footer>
        @if (showRowCount()) { <small>{{ rowCount() }} {{ rowCountLabel() }}</small> }
        <vq-pagination
          [pages]="pageCount()"
          [page]="activePage()"
          (pageChange)="changePage($event)"
          [pageSize]="effectivePageSize()"
          [pageSizes]="pageSizes()"
          (pageSizeChange)="changePageSize($event)"
        />
      </footer>
    }
  </div>`,
})
export class VqTable {
  searchable = input(false);
  filterText = model("");
  searchPlaceholder = input("Filter rows…");
  searchLabel = input("");
  headings = input<Readonly<Record<string, string>>>({});
  sortable = input(true);
  sortableColumns = input<readonly string[]>();
  cellText = input<(value: unknown, row: VqTableRow, column: string) => string>();
  cellTemplates = input<Readonly<Record<string, TemplateRef<VqTableCellContext>>>>({});
  sortChanged = output<VqTableSort>();
  sortAnnouncement=signal("");
  /** External mode renders the already-paged caller rows in their supplied order. */
  dataMode = input<"local" | "external">("local");
  totalRows = input<number>();
  loading = input(false);
  loadingText = input("Loading rows…");
  /** Error never presents stale rows as current; loading retains rows by default for compatibility. */
  errorText=input('');
  keepRowsWhileLoading=input(true);
  detailTemplate=input<TemplateRef<VqTableDetailContext>>();
  expandedIds=model<string[]>([]);
  rowExpandable=input<(row:VqTableRow)=>boolean>();
  expandRowLabel=input('Expand row');collapseRowLabel=input('Collapse row');rowDetailLabel=input('Details for row');detailColumnLabel=input('Details');
  virtualExpansionText=input('Row details are unavailable with fixed-height virtual rows. Disable virtualization to expand rows.');
  expansionEnabled=computed(()=>!!this.detailTemplate()&&!this.virtualEnabled());expandedSet=computed(()=>new Set(this.expandedIds()));
  private detailPrefix=nextTableDetailId();
  detailId(row:VqTableRow){return this.detailPrefix+'-'+domKey(row.id);}
  canExpandRow(row:VqTableRow){return this.rowExpandable()?.(row)??true;}
  toggleDetails(row:VqTableRow){if(!this.expansionEnabled()||this.loading()||!this.canExpandRow(row))return;const keys=new Set(this.expandedIds());if(keys.has(row.id))keys.delete(row.id);else keys.add(row.id);this.expandedIds.set([...keys]);}
  /** Optional inputs make the displayed sort state caller-controlled. */
  sortColumn = input<string>();
  sortDirection = input<"ascending" | "descending">();
  queryChanged = output<VqTableQuery>();
  pageInvalidated = output<VqTablePageInvalidation>();
  pageOutOfRangeText = input("This page is no longer available. Choose a valid page.");
  selectable = input(false);
  selectedIds = model<string[]>([]);
  rowSelectable = input<(row: VqTableRow) => boolean>();
  rowSelectionLabel = input("Select row");
  selectPageLabel = input("Select rows on this page");
  selectedSet = computed(() => new Set(this.selectedIds()));
  selectablePage = computed(() => this.displayed().filter(row => this.canSelectRow(row)));
  pageSelected = computed(() => this.selectablePage().length > 0 && this.selectablePage().every(row => this.selectedSet().has(row.id)));
  pageMixed = computed(() => !this.pageSelected() && this.selectablePage().some(row => this.selectedSet().has(row.id)));
  canSelectRow(row: VqTableRow): boolean { return this.rowSelectable()?.(row) ?? true; }
  toggleRow(row: VqTableRow, event: Event) {
    const control = event.target as HTMLInputElement;
    if (!this.selectable() || this.loading() || !this.canSelectRow(row)) {
      control.checked = this.selectedSet().has(row.id); return;
    }
    const keys = new Set(this.selectedIds());
    if (control.checked) keys.add(row.id); else keys.delete(row.id);
    this.selectedIds.set([...keys]);
    control.checked = this.selectedSet().has(row.id);
  }
  togglePage(event: Event) {
    const control = event.target as HTMLInputElement;
    if (this.selectable() && !this.loading()) {
      const keys = new Set(this.selectedIds());
      for (const row of this.selectablePage()) {
        if (control.checked) keys.add(row.id); else keys.delete(row.id);
      }
      this.selectedIds.set([...keys]);
    }
    control.checked = this.pageSelected();
    control.indeterminate = this.pageMixed();
  }
  showRowCount = input(true);
  rowCountLabel = input("rows");
  ariaLabel = input("");
  emptyText = input("No records");
  pageSize = model(0);
  pageSizes = input<readonly number[]>([5, 10, 25, 50]);
  page = model(1);
  effectivePageSize = computed(() =>
    Number.isFinite(this.pageSize()) ? Math.max(0, Math.floor(this.pageSize())) : 0,
  );
  rowCount = computed(() => {
    if (this.dataMode() === "local") return this.sorted().length;
    const count = this.totalRows();
    return count !== undefined && Number.isFinite(count) ? Math.max(0, Math.floor(count)) : this.rows().length;
  });
  pageCount = computed(() =>
    this.effectivePageSize() > 0
      ? Math.max(1, Math.ceil(this.rowCount() / this.effectivePageSize()))
      : 1,
  );
  activePage = computed(() =>
    Number.isFinite(this.page()) ? Math.max(1, Math.min(this.pageCount(), Math.floor(this.page()))) : 1,
  );
  externalPageInvalid = computed(() => this.dataMode() === "external" &&
    this.effectivePageSize() > 0 && !Object.is(this.page(), this.activePage()));
  private invalidationKey: string | null = null;
  // Inputs remain caller-owned. Notify only once per invalid request/valid
  // target pair after loading settles; never synthesize another query event.
  private readonly observeExternalPage = effect(() => {
    if (!this.externalPageInvalid()) { this.invalidationKey = null; return; }
    if (this.loading()) return;
    const requestedPage = this.page(), validPage = this.activePage();
    const key = String(requestedPage) + ":" + validPage;
    if (this.invalidationKey === key) return;
    this.invalidationKey = key;
    untracked(() => this.pageInvalidated.emit({ requestedPage, validPage }));
  });
  displayed = computed(() => {
    if(this.errorText()||(this.loading()&&!this.keepRowsWhileLoading()))return [];
    if (this.dataMode() === "external") return this.externalPageInvalid() ? [] : this.rows();
    const n = this.effectivePageSize(),
      i = (this.activePage() - 1) * n;
    return n > 0 ? this.sorted().slice(i, i + n) : this.sorted();
  });
  caption = input("");
  columns = input<readonly string[]>([]);
  columnDefinitions=input<readonly VqTableColumn[]>([]);
  noColumnsText=input("No visible columns");
  columnSpan=computed(()=>Math.max(1,this.renderedColumnKeys().length+(this.virtualColumnsEnabled()&&this.columnStart()>0?1:0)+(this.virtualColumnsEnabled()&&this.columnEnd()<this.columnKeys().length?1:0)+(this.selectable()?1:0)+(this.expansionEnabled()?1:0)));
  stickyHeader=input(false);
  stickyOverflowText=input('Pinned columns do not fit this viewport; scroll to view all columns.');
  hasStickyColumns=computed(()=>this.visibleColumns().some(c=>c.sticky==='start'||c.sticky==='end'));
  stickyActive=signal(false);stickyMeasured=signal(false);private stickyPositions=signal<ReadonlyMap<string,number>>(new Map());private stickyObserver?:ResizeObserver;private stickyObserved:HTMLElement[]=[];
  stickySide(key:string){const side=this.column(key)?.sticky;return this.stickyActive()&&(side==='start'||side==='end')?side:null;}
  stickyOffset(key:string){return this.stickyPositions().get(key)??0;}
  private measureSticky(){const scroll=this.tableScroll()?.nativeElement;if(!scroll||!this.hasStickyColumns())return;const headers=[...scroll.querySelectorAll<HTMLElement>('th[data-vq-table-column]')];const pinned=headers.filter(h=>{const side=this.column(h.getAttribute('data-vq-table-column')!)?.sticky;return side==='start'||side==='end'});const widths=new Map(pinned.map(h=>[h.getAttribute('data-vq-table-column')!,h.getBoundingClientRect().width]));if(!scroll.clientWidth||pinned.some(h=>!h.getBoundingClientRect().width))return;const offsets=new Map<string,number>();let start=0,end=0;for(const h of pinned){const k=h.getAttribute('data-vq-table-column')!;if(this.column(k)?.sticky==='start'){offsets.set(k,start);start+=widths.get(k)!;}}for(const h of [...pinned].reverse()){const k=h.getAttribute('data-vq-table-column')!;if(this.column(k)?.sticky==='end'){offsets.set(k,end);end+=widths.get(k)!;}}
    this.stickyMeasured.set(true);this.stickyActive.set(start+end+1<scroll.clientWidth);const prev=this.stickyPositions();if(prev.size!==offsets.size||[...offsets].some(([k,v])=>prev.get(k)!==v))this.stickyPositions.set(offsets);
    const targets:HTMLElement[]=[scroll,...headers];if(targets.length!==this.stickyObserved.length||targets.some((el,i)=>el!==this.stickyObserved[i])){this.stickyObserver?.disconnect();this.stickyObserved=targets;const Observer=scroll.ownerDocument.defaultView?.ResizeObserver;if(Observer){this.stickyObserver=new Observer(()=>this.measureSticky());for(const target of targets)this.stickyObserver.observe(target);}}
  }
  /** Fixed-width column virtualization. A separate explicit mode, incompatible with pinned or detail-template columns. */
  virtualColumnWidth=input(0);virtualColumnOverscan=input(2);virtualColumnScrollLabel=input('Scroll table rows and columns');
  virtualColumnConflictText=input('Fixed-width virtual columns cannot be combined with pinned columns or row details. Disable them to virtualize columns.');
  virtualColumnsRequested=computed(()=>Number.isFinite(this.virtualColumnWidth())&&this.virtualColumnWidth()>0);
  virtualColumnsEnabled=computed(()=>this.virtualColumnsRequested()&&this.columnKeys().length>0&&!this.hasStickyColumns()&&!this.detailTemplate());
  safeVirtualColumnWidth=computed(()=>Math.max(48,Math.min(800,Math.round(Number.isFinite(this.virtualColumnWidth())?this.virtualColumnWidth():120))));
  private safeColumnOverscan=computed(()=>Math.max(1,Math.min(10,Math.round(Number.isFinite(this.virtualColumnOverscan())?this.virtualColumnOverscan():2))));
  readonly virtualSelectionWidth=64;
  private columnLeft=signal(0);private columnClient=signal(360);private columnObserver?:ResizeObserver;private columnObserved?:HTMLElement;
  readonly columnStart=computed(()=>this.virtualColumnsEnabled()?Math.max(0,Math.min(this.columnKeys().length-1,Math.floor(this.columnLeft()/this.safeVirtualColumnWidth())-this.safeColumnOverscan())):0);
  readonly columnEnd=computed(()=>this.virtualColumnsEnabled()?Math.min(this.columnKeys().length,Math.ceil((this.columnLeft()+this.columnClient())/this.safeVirtualColumnWidth())+this.safeColumnOverscan()):this.columnKeys().length);
  readonly renderedColumnKeys=computed(()=>this.virtualColumnsEnabled()?this.columnKeys().slice(this.columnStart(),this.columnEnd()):this.columnKeys());
  private columnIndex=computed(()=>new Map(this.columnKeys().map((key,i)=>[key,i])));
  logicalColumnIndex(key:string){return (this.columnIndex().get(key)??0)+1+(this.selectable()?1:0);}
  virtualTableWidth=computed(()=>this.columnKeys().length*this.safeVirtualColumnWidth()+(this.selectable()?this.virtualSelectionWidth:0));
  private measureColumnWindow(){if(!this.virtualColumnsEnabled())return;const scroll=this.tableScroll()?.nativeElement,table=scroll?.querySelector('table');if(!scroll||!table)return;const frame=scroll.getBoundingClientRect(),rect=table.getBoundingClientRect(),rtl=scroll.ownerDocument.defaultView?.getComputedStyle(scroll).direction==='rtl';const width=scroll.clientWidth;if(width<=0)return;
    const offset=Math.max(0,Math.min(this.columnKeys().length*this.safeVirtualColumnWidth()-1,(rtl?rect.right-frame.right:frame.left-rect.left)-(this.selectable()?this.virtualSelectionWidth:0)));const start=Math.max(0,Math.floor(offset/this.safeVirtualColumnWidth())-this.safeColumnOverscan()),end=Math.min(this.columnKeys().length,Math.ceil((offset+width)/this.safeVirtualColumnWidth())+this.safeColumnOverscan());
    const focused=scroll.ownerDocument.activeElement?.closest('[data-vq-table-column]');const index=focused?this.columnIndex().get(focused.getAttribute('data-vq-table-column')!):undefined;if(focused&&scroll.contains(focused)&&index!==undefined&&(index<start||index>=end))scroll.focus({preventScroll:true});
    this.columnLeft.set(offset);this.columnClient.set(width);if(this.columnObserved!==scroll){this.columnObserver?.disconnect();this.columnObserved=scroll;const Observer=scroll.ownerDocument.defaultView?.ResizeObserver;if(Observer){this.columnObserver=new Observer(()=>this.measureColumnWindow());this.columnObserver.observe(scroll);}}
  }
  /** Fixed-row virtualization is opt-in; custom templates must fit the declared row height. */
  virtualRowHeight=input(0);
  virtualViewportHeight=input(360);
  virtualOverscan=input(3);
  virtualScrollLabel=input("Scroll table rows");
  private tableScroll=viewChild<ElementRef<HTMLDivElement>>("tableScroll");
  private tableBody=viewChild<ElementRef<HTMLTableSectionElement>>("tableBody");
  private virtualTop=signal(0);
  private virtualOwnsFocus=false;private virtualLastFocus:HTMLElement|null=null;private detailFocusKey:string|null=null;
  virtualFocusIn(event:FocusEvent){this.virtualOwnsFocus=true;this.virtualLastFocus=event.target as HTMLElement;this.detailFocusKey=this.virtualLastFocus.closest('[data-vq-detail-row]')?.getAttribute('data-vq-detail-row')??null;}
  virtualFocusOut(event:FocusEvent){const scroll=this.tableScroll()?.nativeElement,target=event.relatedTarget;if(target instanceof Node&&!scroll?.contains(target))this.virtualOwnsFocus=false;}
  readonly virtualEnabled=computed(()=>Number.isFinite(this.virtualRowHeight())&&this.virtualRowHeight()>0&&!!(this.columnKeys().length||this.selectable()));
  readonly safeVirtualRow=computed(()=>Math.max(48,Math.min(200,Math.round(Number.isFinite(this.virtualRowHeight())?this.virtualRowHeight():48))));
  readonly safeVirtualHeight=computed(()=>Math.max(120,Math.min(1200,Math.round(Number.isFinite(this.virtualViewportHeight())?this.virtualViewportHeight():360))));
  readonly safeOverscan=computed(()=>Math.max(1,Math.min(12,Math.round(Number.isFinite(this.virtualOverscan())?this.virtualOverscan():3))));
  readonly virtualStart=computed(()=>this.virtualEnabled()?Math.max(0,Math.min(this.displayed().length-1,Math.floor(this.virtualTop()/this.safeVirtualRow())-this.safeOverscan())):0);
  readonly virtualEnd=computed(()=>this.virtualEnabled()?Math.min(this.displayed().length,Math.max(0,Math.ceil((this.virtualTop()+this.safeVirtualHeight())/this.safeVirtualRow())+this.safeOverscan())):this.displayed().length);
  readonly renderedRows=computed(()=>this.virtualEnabled()?this.displayed().slice(this.virtualStart(),this.virtualEnd()):this.displayed());
  onVirtualScroll(){
    this.measureColumnWindow();if(!this.virtualEnabled())return;const scroll=this.tableScroll()?.nativeElement,body=this.tableBody()?.nativeElement;
    if(scroll&&body){
      const top=Math.max(0,scroll.getBoundingClientRect().top+scroll.clientTop-body.getBoundingClientRect().top);
      const focused=scroll.ownerDocument.activeElement?.closest('tr[data-virtual-row=true]'),index=Number(focused?.getAttribute('aria-rowindex')??0)-2;
      const start=Math.max(0,Math.floor(top/this.safeVirtualRow())-this.safeOverscan()),end=Math.min(this.displayed().length,Math.ceil((top+this.safeVirtualHeight())/this.safeVirtualRow())+this.safeOverscan());
      if(focused&&body.contains(focused)&&(index<start||index>=end))scroll.focus({preventScroll:true});
      this.virtualTop.set(top);
    }
  }
  constructor(){
    inject(DestroyRef).onDestroy(()=>{this.stickyObserver?.disconnect();this.columnObserver?.disconnect();});
    afterRenderEffect(()=>{this.columnKeys();this.renderedColumnKeys();const enabled=this.virtualColumnsEnabled();const scroll=this.tableScroll()?.nativeElement;if(!scroll)return;untracked(()=>{if(enabled){this.measureColumnWindow();if(this.virtualOwnsFocus&&this.virtualLastFocus&&!this.virtualLastFocus.isConnected&&scroll.ownerDocument.activeElement===scroll.ownerDocument.body)scroll.focus({preventScroll:true});}else{this.columnObserver?.disconnect();this.columnObserved=undefined;this.columnLeft.set(0);}});});
    afterRenderEffect(()=>{this.visibleColumns();this.renderedRows();this.tableScroll();const enabled=this.hasStickyColumns();untracked(()=>{if(enabled)this.measureSticky();else{this.stickyObserver?.disconnect();this.stickyObserved=[];this.stickyMeasured.set(false);this.stickyActive.set(false);}});});
    afterRenderEffect(()=>{
      const page=this.activePage(),filter=this.filterText(),sort=this.effectiveKey(),descending=this.effectiveDesc(),rows=this.displayed(),enabled=this.virtualEnabled();this.renderedRows();
      this.expandedIds();this.expansionEnabled();const scroll=this.tableScroll()?.nativeElement;if(!scroll)return;
      if(!enabled){untracked(()=>{if(this.detailFocusKey&&this.virtualOwnsFocus&&this.virtualLastFocus&&!this.virtualLastFocus.isConnected&&scroll.ownerDocument.activeElement===scroll.ownerDocument.body){const target=[...scroll.querySelectorAll<HTMLElement>('[data-vq-detail-toggle]')].find(e=>e.getAttribute('data-vq-detail-toggle')===this.detailFocusKey);(target??scroll).focus({preventScroll:true});}});return;}
      untracked(()=>{const signature=JSON.stringify([page,filter,sort,descending]);if(this.virtualSignature!==signature){this.virtualSignature=signature;scroll.scrollTop=0;this.virtualTop.set(0);}else if(this.virtualTop()>rows.length*this.safeVirtualRow()){scroll.scrollTop=0;this.virtualTop.set(0);}else this.onVirtualScroll();if(this.virtualOwnsFocus&&this.virtualLastFocus&&!this.virtualLastFocus.isConnected&&scroll.ownerDocument.activeElement===scroll.ownerDocument.body)scroll.focus({preventScroll:true});});
    });
  }
  private virtualSignature="";

  maxHeight=input("",{transform:optionalWidth});
  readonly visibleColumns=computed(()=>{
    const seen=new Set<string>(),definitions=this.columnDefinitions();
    const source=definitions.length?definitions:this.columns().map(key=>({key} as VqTableColumn));
    return source.filter(c=>!!c.key&&!seen.has(c.key)&&!!seen.add(c.key)&&!c.hidden);
  });
  readonly columnKeys=computed(()=>this.visibleColumns().map(c=>c.key));
  readonly columnMap=computed(()=>new Map(this.visibleColumns().map(c=>[c.key,c])));
  column(key:string){return this.columnMap().get(key);}
  columnLabel(key:string){return this.column(key)?.label??this.headings()[key]??key;}
  columnWidth(key:string){return cssWidth(this.column(key)?.width)??null;}
  cellValue(row:VqTableRow,key:string){const accessor=this.column(key)?.value;return accessor?accessor(row):row[key];}
  rows = input.required<readonly VqTableRow[]>();
  key = linkedSignal<readonly string[], string>({
    source: () => this.columnKeys(),
    computation: (columns, previous) =>
      columns.includes(previous?.value ?? "") ? (previous?.value ?? "") : "",
  });
  desc = signal(false);
  effectiveKey = computed(() => {
    const key = this.sortColumn() ?? this.key();
    return this.columnKeys().includes(key) && this.canSort(key) ? key : "";
  });
  effectiveDesc = computed(() => this.sortDirection() === undefined ? this.desc() : this.sortDirection() === "descending");
  private emitQuery(sort?: VqTableSort | null) {
    this.queryChanged.emit({
      filter: this.filterText(),
      page: this.activePage(),
      pageSize: this.effectivePageSize(),
      sort: sort === undefined ? (this.effectiveKey() ? {column:this.effectiveKey(),direction:this.effectiveDesc()?"descending":"ascending"} : null) : sort,
    });
  }
  changeFilter(value: string) {
    this.filterText.set(value);
    this.page.set(1);
    this.emitQuery();
  }
  changePage(value: number) {
    this.page.set(value);
    this.emitQuery();
  }
  changePageSize(value: number) {
    this.pageSize.set(value); this.page.set(1); this.emitQuery();
  }
  canSort(c: string): boolean {
    return this.sortable() && this.column(c)?.sortable!==false && (this.sortableColumns()?.includes(c) ?? true);
  }
  sort(c: string) {
    if (!this.canSort(c) || !this.columnKeys().includes(c)) return;
    const next = nextVqSort(this.effectiveKey()?{column:this.effectiveKey(),direction:this.effectiveDesc()?"descending":"ascending"}:null,c,"ascending",true)!;
    const descending=next.direction==="descending";
    this.desc.set(descending);
    this.key.set(c);
    const sort: VqTableSort = { column: c, direction: descending ? "descending" : "ascending" };
    if(this.dataMode() === "external") this.page.set(1);
    this.sortChanged.emit(sort);
    this.sortAnnouncement.set(this.columnLabel(c)+", "+sort.direction);
    this.emitQuery(sort);
  }
  sorted = computed(() => {
    if (this.dataMode() === "external") return this.rows();
    const k = this.effectiveKey(),
      dir = this.effectiveDesc() ? -1 : 1;
    const q = this.searchable() ? this.filterText().toLowerCase().trim() : "";
    const data = q
      ? this.rows().filter((r) =>
          this.columnKeys().some((c) =>
            this.column(c)?.searchable!==false&&String(this.cellValue(r,c) ?? "")
              .toLowerCase()
              .includes(q),
          ),
        )
      : this.rows();
    if (!k || !this.canSort(k)) return data;
    // Natural text sorting is useful for names such as "Item 2" and "Item 10",
    // but it does not order signed or fractional numbers correctly. Determine
    // the column type from all rows, not the current filter, so switching the
    // search text cannot change the comparator. Mixed-type columns retain
    // their natural-text ordering.
    const spec=this.column(k),compare=spec?.compare;
    const numeric = this.rows().every((r) => {const v=this.cellValue(r,k);return v==null||(typeof v==="number"&&Number.isFinite(v));});
    return [...data].sort((a, b) => {
      if(compare){const n=compare(a,b);return Number.isFinite(n)?dir*n:0;}
      const left = this.cellValue(a,k), right = this.cellValue(b,k);
      if (numeric) {
        // Match the empty-string ordering used for nullish cells on text columns.
        const order = left == null ? (right == null ? 0 : -1) : right == null ? 1 : Number(left) - Number(right);
        return dir * order;
      }
      return dir * String(left ?? "").localeCompare(String(right ?? ""), undefined, { numeric: true });
    });
  });
}
@Component({
  selector: "vq-dialog",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `@if(showTrigger()){<button
      type="button"
      class="vq-launch"
      [disabled]="disabled() || pending()"
      [attr.aria-label]="triggerAriaLabel() || null"
      aria-haspopup="dialog" [attr.aria-expanded]="visible()"
      (click)="layer.show()"
    >
      @if (triggerIcon()) { <b class="vq-icon" aria-hidden="true">{{ triggerIcon() }}</b> }
      {{ trigger() }}<ng-content select="[vqTrigger]" />
    </button>}
    <dialog
      #box
      class="vq-dialog"
      [style.--vq-dialog-width]="width() || null"
      [attr.aria-label]="ariaLabel() || title() || 'Dialog'"
      [attr.aria-busy]="pending() || null"
      (submit)="layer.submit($event,box)" (close)="layer.nativeClosed(box)"
      (cancel)="layer.cancel($event)"
      (pointerdown)="layer.rememberBackdrop($event,box)" (click)="backdrop($event, box)"
    >
      <header>
        @if (title()) { <h3>{{ title() }}</h3> }
        <ng-content select="[vqHeader]" />
        @if (showClose() || (!showFooter() && !escapeCloses())) {
          <button
            type="button"
            class="quiet"
            [attr.aria-label]="closeLabel()"
            [disabled]="pending()" (click)="layer.requestClose()"
          >
            {{ closeIcon() }}
          </button>
        }
      </header>
      <section class="vq-body"><ng-content />@if(pending()){<p role="status">{{pendingLabel()}}</p>}</section>
      @if (showFooter()) { <footer>
        <ng-content select="[vqFooter]" /><button
          type="button"
          [class.quiet]="!!confirmLabel()"
          [disabled]="pending()" (click)="layer.requestClose()"
        >
          {{ closeLabel() }}
        </button>
        @if (confirmLabel()) {
          <button
            type="button"
            [disabled]="confirmDisabled() || pending()"
            (click)="confirm()"
          >
            {{ confirmLabel() }}
          </button>
        }
      </footer> }
    </dialog>`,
})
export class VqDialog {
  width = input("", { transform: optionalWidth });
  showClose = input(true);
  escapeCloses = input(true);
  backdropCloses = input(false);
  confirmLabel = input("");
  confirmDisabled = input(false);
  confirmed = output<void>();
  backdrop(e: MouseEvent, box: HTMLDialogElement) { this.layer.backdrop(e,box); }

  title = input("");
  ariaLabel = input("");
  closeLabel = input("Close");
  closeIcon = input("×");
  triggerIcon = input("");
  triggerAriaLabel = input("");
  showFooter = input(true);
  disabled = input(false);
  opened = output<void>();
  trigger = input("Open dialog");
  closed = output<void>();
  visible = model(false);
  showTrigger = input(true);
  pending = input(false);
  pendingLabel = input('Working…');
  closeOnConfirm = input(true);
  private readonly boxRef = viewChild<ElementRef<HTMLDialogElement>>('box');
  readonly layer = new ModalLayer(this.boxRef,this);
  confirm() {
    if(!this.visible() || this.pending() || this.confirmDisabled()) return;
    if(this.closeOnConfirm()) this.layer.requestClose();
    else this.layer.focusPanel();
    this.confirmed.emit();
  }
}
/** A compact mutually-exclusive choice group with native radio semantics. */
@Component({
  selector:'vq-segmented',
  imports:[VqTooltipDirective],
  changeDetection:CD.OnPush,
  providers:[
    {provide:NG_VALUE_ACCESSOR,multi:true,useExisting:forwardRef(()=>VqSegmented)},
    {provide:NG_VALIDATORS,multi:true,useExisting:forwardRef(()=>VqSegmented)}
  ],
  styles:[field,`
    fieldset{min-width:0}
    .vq-segments{display:inline-flex;flex-wrap:wrap;gap:3px;padding:3px;border:1px solid var(--edge);border-radius:var(--vq-radius,9px);background:var(--wash);max-width:100%;box-sizing:border-box}
    .vq-segments[data-full=true]{display:flex}
    fieldset .vq-segment{position:relative;border:1px solid transparent;display:inline-flex;align-items:center;justify-content:center;margin:0;min-height:max(var(--_vq-target),calc(var(--_vq-size) - 8px));padding:0 var(--_vq-inline-pad);border-radius:calc(var(--vq-radius,9px) * .7);cursor:pointer;text-align:center;font-size:var(--_vq-font);overflow-wrap:anywhere}
    .vq-segments[data-full=true] .vq-segment{flex:1 1 auto}
    fieldset .vq-segment:has(:checked){background:var(--a);border-color:var(--a);color:var(--vq-on-accent,#fff)}
    .vq-segment:has(:focus-visible){outline:2px solid var(--a);outline-offset:2px}
    .vq-segment:has(:disabled){opacity:.55;cursor:not-allowed}
    .vq-segment input{position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;cursor:inherit}
  `],
  template:`<fieldset #group [attr.aria-label]="accessibleName()"
      [attr.aria-labelledby]="ariaLabelledBy() || null" (focusout)="leave($event,group)">
      @if(label()){<legend>{{label()}}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</legend>}
      <div class="vq-inline-feedback"><div class="vq-segments" [class]="controlClass()" role="radiogroup" [attr.aria-label]="accessibleName() || 'Options'"
        [attr.aria-labelledby]="ariaLabelledBy() || null" [attr.aria-describedby]="descriptionIds()"
        [attr.aria-required]="required() || null" [attr.aria-invalid]="effectiveInvalid() || null"
        [attr.aria-busy]="fieldPending() || null" [attr.data-full]="fullWidth()">
        @for(item of options();track item.id){
          <label class="vq-segment"><input type="radio" [name]="nativeGroupName()" [value]="item.id" [checked]="current()===item.id"
            [disabled]="off() || !!item.disabled" [required]="required()" [attr.aria-disabled]="isReadonly() || null"
            [attr.aria-describedby]="descriptionIds()" [tabIndex]="effectiveTabIndex()"
            (click)="preventReadonly($event)" (keydown)="preventReadonlyKey($event)" (change)="choose(item.id,group)"/>
            <span>{{item.label}}</span></label>
        }
      </div>${fieldAffixes}</div>
    </fieldset>${fieldMessages}`
})
export class VqSegmented extends VqControl<string> implements FormValueControl<string>{
  options=input.required<readonly VqOption[]>();
  value=model('');
  fullWidth=input(false);
  nativeGroupName=computed(()=>this.feedbackId('segments') || '');
  protected binding(){return this.value;}
  choose(id:string,group:HTMLElement){
    this.commit(id);
    if(this.current()!==id)for(const element of group.querySelectorAll<HTMLInputElement>('input[type=radio]'))element.checked=element.value===this.current();
  }
}
/** Free-form tag entry, unlike MultiSelect's constrained option list. */
@Component({
  selector:'vq-chips',
  imports:[VqTooltipDirective,VqIcon,PickerPanelOverlay],
  changeDetection:CD.OnPush,
  providers:[
    {provide:NG_VALUE_ACCESSOR,multi:true,useExisting:forwardRef(()=>VqChips)},
    {provide:NG_VALIDATORS,multi:true,useExisting:forwardRef(()=>VqChips)}
  ],
  styles:[field,`
    .vq-tag-field{display:flex;align-items:center;flex-wrap:wrap;gap:4px;border:1px solid var(--edge);background:var(--vq-surface,Canvas);border-radius:var(--vq-radius,9px);padding:4px;min-height:var(--vq-control-height,var(--_vq-size));box-sizing:border-box;margin-top:4px;max-width:100%}
    .vq-tag-field:focus-within{outline:2px solid var(--a);outline-offset:2px}.vq-tag-field:has(input[aria-invalid=true]){border-color:#c83648}
    .vq-tags{display:contents;list-style:none;padding:0;margin:0}
    .vq-tag{display:inline-flex;align-items:center;gap:.3em;background:var(--wash);border:1px solid var(--edge);border-radius:var(--vq-radius,9px);padding-inline-start:.45em;max-width:100%;overflow-wrap:anywhere}
    .vq-tag span{min-width:0}
    .vq-tag-field input{flex:1 0 6em;width:0;max-width:100%;min-width:0;border:0;margin:0;background:transparent;padding:4px;min-height:var(--_vq-target);outline:none;box-shadow:none}
    .vq-tag-field button{flex:none;border:0;border-radius:5px;padding:0 .3em;background:transparent;color:inherit;font:inherit;cursor:pointer;min-width:var(--_vq-target);min-height:var(--_vq-target)}
    .vq-tag-field button:hover{background:var(--wash)}
    .vq-chip-suggestions .vq-option{min-height:var(--_vq-target);display:flex;align-items:center;overflow-wrap:anywhere;cursor:pointer}.vq-chip-suggestions .vq-option[aria-selected=true]{outline:2px solid var(--vq-focus,var(--a));outline-offset:-2px;background:var(--wash)}
  `],
  template:`<div #group (focusout)="leave($event,group)">
      @if(label()){<label [attr.for]="feedbackId('tag-input')">{{label()}}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</label>}
      <div class="vq-tag-field" #anchor [class]="controlClass()">
        <ul role="list" class="vq-tags" [attr.aria-label]="tagsLabel()">
        @for(tag of current() || [];track $index){
          <li class="vq-tag"><span>{{tag}}</span>@if(!isReadonly()){
            @if(editable()){<button type="button" [tabIndex]="effectiveTabIndex()" [disabled]="off() || !!draft().trim() || editing()!==null" [attr.aria-label]="editLabel()+' '+tag" (click)="editTag($index,entry)"><vq-icon name="edit" [decorative]="true"/></button>}<button type="button" [tabIndex]="effectiveTabIndex()" [disabled]="off() || editing()!==null" [attr.aria-label]="removeLabel()+' '+tag" (click)="remove($index,entry)">×</button>
          }</li>
        }
        </ul>
        <input #entry type="text" [attr.role]="suggestions().length?'combobox':null" [attr.aria-autocomplete]="suggestions().length?'list':null" [attr.aria-expanded]="suggestions().length?suggestionsExpanded():null" [attr.aria-controls]="suggestionsExpanded()?feedbackId('chip-suggestions'):null" [attr.aria-activedescendant]="activeSuggestionId()" [attr.id]="feedbackId('tag-input')" [value]="draft()" [placeholder]="placeholder()"
          [disabled]="off()" [readOnly]="isReadonly()" [attr.aria-label]="accessibleName() || placeholder() || 'Add tag'"
          [attr.aria-labelledby]="ariaLabelledBy() || null" [attr.aria-describedby]="descriptionIds(draftError() ? feedbackId('tag-error') : null)"
          [attr.aria-required]="required() || null" [attr.aria-invalid]="effectiveInvalid() || !!draftError() || null"
          [attr.aria-busy]="fieldPending() || null" [tabIndex]="effectiveTabIndex()" (focus)="openSuggestions()" (blur)="closeSuggestions()" (input)="edited(entry.value)" (paste)="paste($event,entry)"
          (keydown)="key($event,entry)"/>
        @if(!isReadonly()){<button type="button" [tabIndex]="effectiveTabIndex()" [disabled]="off() || !draft().trim()" [attr.aria-label]="editing()!==null ? saveLabel() : addLabel()" (click)="add(entry)">@if(editing()!==null){<vq-icon name="check" [decorative]="true"/>}@else{+}</button>@if(editing()!==null){<button type="button" [tabIndex]="effectiveTabIndex()" [disabled]="off()" [attr.aria-label]="cancelEditLabel()" (click)="cancelEdit(entry)">×</button>}}
      ${fieldAffixes}</div>
      @if(suggestionsExpanded()){<div class="vq-panel vq-chip-suggestions" [vqPanelAnchor]="anchor"><div class="vq-list" role="listbox" [attr.id]="feedbackId('chip-suggestions')" [attr.aria-label]="suggestionsLabel()">@for(item of matchingSuggestions();track item;let i=$index){<div role="option" class="vq-option" [attr.id]="feedbackId('chip-suggestion-'+i)" [attr.aria-selected]="activeSuggestion()===item" (pointerdown)="$event.preventDefault()" (mousedown)="$event.preventDefault()" (click)="pickSuggestion(item,entry)">{{item}}</div>}</div></div>}
      @if(draftError()){<small role="alert" [attr.id]="feedbackId('tag-error')">{{draftError()}}</small>}
    </div>${fieldMessages}`
})
export class VqChips extends VqControl<string[]> implements FormValueControl<string[]>{
  override fieldFeedbackError(): string { return this.displayError() || this.draftError(); }
  value=model<string[]>([]);
  placeholder=input('Add a tag');
  tagsLabel=input('Tags');
  addLabel=input('Add tag');
  removeLabel=input('Remove tag');
  duplicateMessage=input('This tag is already added.');
  limitMessage=input('The tag limit has been reached.');
  lengthMessage=input('This tag is too long.');
  maxTags=input<number|undefined>();
  maxTagLength=input<number|undefined>();
  separator=input(',');
  /** Opt-in atomic paste/split; default free-form tag behavior is unchanged. */
  pasteTokens=input(false);
  pasteSeparators=input<readonly string[]>([',','\n']);
  editable=input(false);
  /** Caller-owned suggestions only; free-form tags remain supported. */
  suggestions=input<readonly string[]>([]);
  suggestionsLabel=input('Tag suggestions');
  suggestionsMinChars=input(1);
  suggestionsLimit=input(8);
  private suggestionOpen=signal(false);
  activeSuggestion=signal<string|null>(null);
  matchingSuggestions=computed(()=>{const raw=this.draft().trim(),tokens=this.tokens(raw),query=raw.toLocaleLowerCase(),limit=Number.isFinite(this.suggestionsLimit())?Math.max(1,Math.min(100,Math.floor(this.suggestionsLimit()))):8,min=Number.isFinite(this.suggestionsMinChars())?Math.max(0,Math.floor(this.suggestionsMinChars())):1;
    if(raw.length<min||tokens.length>1||this.blocked())return [];const edit=this.editing(),existing=new Set((this.current()??[]).filter((_,i)=>i!==edit?.index));
    if(!edit&&Number.isFinite(this.maxTags())&&existing.size>=this.maxTags()!)return [];
    return [...new Set(this.suggestions().filter(s=>typeof s==='string').map(s=>s.trim()))].filter(s=>s&&this.tokens(s).length===1&&this.tokens(s)[0]===s&&!existing.has(s)&&s.toLocaleLowerCase().includes(query)&&(!Number.isFinite(this.maxTagLength())||s.length<=this.maxTagLength()!)).slice(0,limit);});
  suggestionsExpanded=computed(()=>this.suggestionOpen()&&!this.blocked()&&this.matchingSuggestions().length>0);
  activeSuggestionId=computed(()=>{if(!this.suggestionsExpanded())return null;const i=this.matchingSuggestions().indexOf(this.activeSuggestion()??'');return i<0?null:this.feedbackId('chip-suggestion-'+i);});
  openSuggestions(){if(!this.blocked())this.suggestionOpen.set(true);}
  closeSuggestions(){this.suggestionOpen.set(false);this.activeSuggestion.set(null);}
  pickSuggestion(value:string,entry:HTMLInputElement){if(this.blocked()||!this.suggestionsExpanded()||!this.matchingSuggestions().includes(value))return;this.edited(value);entry.value=value;this.add(entry);this.closeSuggestions();}

  editLabel=input('Edit tag');saveLabel=input('Save tag');cancelEditLabel=input('Cancel edit');
  editConflictMessage=input('This tag changed while editing. Cancel and try again.');
  editSingleMessage=input('Edit one tag at a time.');
  rejectedMessage=input('The application did not accept this change.');
  editing=signal<{index:number;original:string}|null>(null);
  private ownerRejected=signal(false);
  private readonly separators=computed(()=>{const raw=[...this.pasteSeparators(),this.separator(),','];return [...new Set(raw.filter(x=>typeof x==='string'&&x.length>0))].sort((a,b)=>b.length-a.length);});
  private tokens(value:string):string[]{if(!this.pasteTokens())return value.trim()?[value.trim()]:[];const separators=this.separators();if(!separators.length)return value.trim()?[value.trim()]:[];const escaped=separators.map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));return value.split(new RegExp(escaped.join('|'),'g')).map(s=>s.trim()).filter(Boolean);}
  protected override committedValuesEqual(before:string[],after:string[]){const a=before??[],b=after??[];return a.length===b.length&&a.every((v,i)=>v===b[i]);}
  draft=signal('');
  private draftRejected=signal(false);
  private draftViolation=computed(()=>{
    const tokens=this.tokens(this.draft()),tags=this.current()||[],edit=this.editing();
    if(edit&&tags[edit.index]!==edit.original)return {message:this.editConflictMessage()};
    if(!tokens.length)return null;
    if(edit&&tokens.length!==1)return {message:this.editSingleMessage()};
    const existing=tags.filter((_,i)=>i!==edit?.index);
    if(new Set([...existing,...tokens]).size!==existing.length+tokens.length)return {message:this.duplicateMessage()};
    if(Number.isFinite(this.maxTags())&&existing.length+tokens.length>this.maxTags()!)return {message:this.limitMessage()};
    if(Number.isFinite(this.maxTagLength())&&tokens.some(tag=>tag.length>this.maxTagLength()!))return {message:this.lengthMessage()};
    return null;
  });
  // A rejected edit is UI state, not a committed form value. Suppress it
  // while editing is unavailable and re-evaluate the retained draft on unlock.
  draftError=computed(()=>!this.blocked()&&(this.ownerRejected()||this.draftRejected())?(this.draftViolation()?.message??(this.ownerRejected()?this.rejectedMessage():'')):'');
  protected binding(){return this.value;}
  override ngOnChanges(changes:SimpleChanges){super.ngOnChanges(changes);if(changes["maxTags"]||changes["maxTagLength"]||changes["duplicateMessage"]||changes["limitMessage"]||changes["lengthMessage"])this.refreshValidation();}
  override writeValue(value:string[]){super.writeValue(value);this.clearDraft();}
  override reset(){super.reset();this.clearDraft();}
  private clearDraft(){this.draft.set('');this.draftRejected.set(false);this.ownerRejected.set(false);this.editing.set(null);this.closeSuggestions();}
  protected override validationIssue(value:string[]):VqValidationIssue|null {
    const base=super.validationIssue(value);if(base)return base;
    if(!Array.isArray(value))return null;
    if(Number.isFinite(this.maxTags())&&value.length>this.maxTags()!)return issue('maximum',this.limitMessage());
    if(Number.isFinite(this.maxTagLength())&&value.some(tag=>tag.length>this.maxTagLength()!))return issue('maxLength',this.lengthMessage());
    if(new Set(value).size!==value.length)return issue('custom',this.duplicateMessage());
    return null;
  }
  edited(value:string){this.draft.set(value);this.draftRejected.set(false);this.ownerRejected.set(false);this.activeSuggestion.set(null);this.openSuggestions();}
  editTag(index:number,entry:HTMLInputElement){if(this.blocked()||!this.editable()||this.draft().trim()||this.editing())return;const original=this.current()?.[index];if(original===undefined)return;this.editing.set({index,original});this.edited(original);entry.value=original;entry.focus();entry.select();}
  cancelEdit(entry:HTMLInputElement){this.clearDraft();entry.value='';entry.focus();}
  paste(event:ClipboardEvent,entry:HTMLInputElement){if(this.blocked()||!this.pasteTokens())return;const clip=event.clipboardData?.getData('text/plain');if(!clip||!this.separators().some(s=>clip.includes(s)))return;event.preventDefault();const start=entry.selectionStart??entry.value.length,end=entry.selectionEnd??start;const combined=entry.value.slice(0,start)+clip+entry.value.slice(end);const delimiter=this.separators().find(s=>!/[\r\n]/.test(s))??',';const visible=this.tokens(combined).join(delimiter+' ');this.edited(visible);entry.value=visible;this.add(entry);}
  add(entry:HTMLInputElement){
    if(this.blocked())return;
    const raw=this.draft(),tokens=this.tokens(raw),tags=this.current()||[],edit=this.editing();
    if(!tokens.length)return;
    if(this.draftViolation()){this.draftRejected.set(true);return;}
    const proposal=edit?tags.map((tag,i)=>i===edit.index?tokens[0]:tag):[...tags,...tokens];
    if(!this.committedValuesEqual(tags,proposal))this.commit(proposal);
    if(!this.committedValuesEqual(this.current(),proposal)){this.editing.set(edit);this.draft.set(raw);this.ownerRejected.set(true);entry.value=raw;entry.focus();return;}
    this.clearDraft();entry.value='';entry.focus();
  }
  remove(index:number,entry:HTMLInputElement){
    if(this.blocked()||this.editing())return;
    this.commit((this.current()||[]).filter((_,i)=>i!==index));this.draftRejected.set(false);entry.focus();
  }
  key(event:KeyboardEvent,entry:HTMLInputElement){
    if(this.blocked()||event.isComposing||event.keyCode===229)return;
    if(event.key==='Escape'&&this.suggestionsExpanded()){event.preventDefault();event.stopPropagation();this.closeSuggestions();return;}
    if((event.key==='ArrowDown'||event.key==='ArrowUp')&&this.matchingSuggestions().length){event.preventDefault();this.openSuggestions();const options=this.matchingSuggestions(),i=options.indexOf(this.activeSuggestion()??'');const next=event.key==='ArrowDown'?(i+1)%options.length:i<=0?options.length-1:i-1;this.activeSuggestion.set(options[next]);const id=this.feedbackId('chip-suggestion-'+next);if(id)requestAnimationFrame(()=>entry.ownerDocument.getElementById(id)?.scrollIntoView({block:'nearest'}));return;}
    if(event.key==='Enter'&&this.suggestionsExpanded()&&this.activeSuggestion()){const value=this.activeSuggestion()!;if(this.matchingSuggestions().includes(value)){event.preventDefault();this.pickSuggestion(value,entry);return;}}
    if(event.key==='Escape'&&this.editing()){event.preventDefault();this.cancelEdit(entry);return;}
    if((event.key==='Enter'||(this.separator()&&event.key===this.separator()))&&this.draft().trim()){
      event.preventDefault();this.add(entry);
    }else if(event.key==='Backspace'&&!this.editing()&&!this.draft()&&(this.current()||[]).length){
      event.preventDefault();this.remove(this.current().length-1,entry);
    }
  }
}
/** Modal side sheet for contextual content; logical side respects RTL. */
@Component({
  selector: 'vq-drawer',
  changeDetection: CD.OnPush,
  styles: [controlDensity,`
    :host{display:inline-block;max-width:100%;--a:var(--vq-accent,#5344ce);color:var(--vq-text,inherit)}
    button{font:inherit;font-size:var(--_vq-font);cursor:pointer;color:inherit;background:var(--vq-surface,Canvas);border:1px solid var(--vq-border,#9598ad);border-radius:var(--vq-radius,8px);padding:var(--_vq-block-pad) var(--_vq-inline-pad);min-height:var(--_vq-size)}
    button:focus-visible{outline:2px solid var(--a);outline-offset:2px}button:disabled{opacity:.5}
    dialog{box-sizing:border-box;position:fixed;inset-block:0;inset-inline-start:auto;inset-inline-end:0;margin:0;width:min(var(--drawer-width,24rem),100%);max-width:100%;height:100%;height:100dvh;max-height:100%;padding:0;background:var(--vq-surface,Canvas);color:var(--vq-text,CanvasText);border:0;border-inline-start:1px solid var(--vq-border,#9598ad);box-shadow:0 8px 36px #0003}
    dialog[data-side=start]{inset-inline-start:0;inset-inline-end:auto;border-inline-start:0;border-inline-end:1px solid var(--vq-border,#9598ad)}
    dialog[open]{display:flex;flex-direction:column}
    dialog[data-mode=persistent]{z-index:var(--vq-drawer-z,20);box-shadow:0 8px 24px #0002}
    dialog::backdrop{background:#0006}
    header,footer{padding:1rem;display:flex;align-items:center;gap:.5rem;flex-wrap:wrap}
    header{border-bottom:1px solid var(--vq-border,#9598ad)}header h2{font-size:1rem;margin:0;flex:1;overflow-wrap:anywhere}
    header button{margin-inline-start:auto;flex:none;min-width:var(--_vq-target)}
    section{padding:1rem;min-height:0;flex:1;overflow:auto;overflow-wrap:anywhere}
    footer{border-top:1px solid var(--vq-border,#9598ad);justify-content:flex-end}
  `],
  host:{'[attr.data-density]':'density()','[style.--drawer-width]':'width() || null'},
  template:`@if(showTrigger()){<button type="button" [disabled]="disabled() || pending()" (click)="layer.show()" aria-haspopup="dialog" [attr.aria-expanded]="visible()">{{trigger()}}</button>}
    <dialog #box [attr.aria-label]="ariaLabel() || title() || 'Drawer'" [attr.data-side]="side()" [attr.data-mode]="mode()" [attr.aria-modal]="mode()==='persistent'?'false':null" (keydown.escape)="persistentEscape($event,box)"
      [attr.aria-busy]="pending() || null" (cancel)="layer.cancel($event)" (submit)="layer.submit($event,box)" (close)="layer.nativeClosed(box)" (pointerdown)="layer.rememberBackdrop($event,box)" (click)="layer.backdrop($event,box)">
      <header>@if(title()){<h2>{{title()}}</h2>}<button type="button" [attr.aria-label]="closeLabel()" [disabled]="pending()" (click)="layer.requestClose()">×</button></header>
      <section><ng-content/>@if(pending()){<p role="status">{{pendingLabel()}}</p>}</section>
      @if(showFooter()){<footer><ng-content select="[vqFooter]"/><button type="button" [disabled]="pending()" (click)="layer.requestClose()">{{closeLabel()}}</button>@if(confirmLabel()){<button type="button" [disabled]="pending() || confirmDisabled()" (click)="confirm()">{{confirmLabel()}}</button>}</footer>}
    </dialog>`,
})
export class VqDrawer {
  trigger=input('Open drawer');
  title=input('');
  ariaLabel=input('');
  width=input('',{transform:optionalWidth});
  side=input<'start'|'end'>('end');
  /** Persistent is a non-modal fixed side sheet. Use Layout side/push to reserve page space. */
  mode=input<'modal'|'persistent'>('modal');focusOnPersistentOpen=input(false);
  private modalMode=computed(()=>this.mode()==='modal');private preservePersistentFocus=computed(()=>!this.focusOnPersistentOpen());
  density=input<'compact'|'regular'|'large'>('regular');
  disabled=input(false);
  escapeCloses=input(true);
  backdropCloses=input(true);
  closeLabel=input('Close');
  showFooter=input(false);
  opened=output<void>();
  closed=output<void>();
  visible=model(false);
  showTrigger=input(true);
  pending=input(false);
  pendingLabel=input('Working…');
  confirmLabel=input('');
  confirmDisabled=input(false);
  closeOnConfirm=input(true);
  confirmed=output<void>();
  private readonly boxRef=viewChild<ElementRef<HTMLDialogElement>>('box');
  readonly layer=new ModalLayer(this.boxRef,{visible:this.visible,disabled:this.disabled,pending:this.pending,opened:this.opened,closed:this.closed,escapeCloses:this.escapeCloses,backdropCloses:this.backdropCloses,closeOnDisable:true,modal:this.modalMode,preserveFocusOnOpen:this.preservePersistentFocus});
  persistentEscape(event:Event,box:HTMLDialogElement){if(this.mode()!=='persistent'||event.defaultPrevented||(event.target as HTMLElement|null)?.closest('dialog')!==box)return;event.stopPropagation();this.layer.cancel(event);}
  show(_box?:HTMLDialogElement){this.layer.show();}
  cancel(event:Event,_box?:HTMLDialogElement){this.layer.cancel(event);}
  onClosed(){const box=this.boxRef()?.nativeElement;if(box)this.layer.nativeClosed(box);}
  backdrop(event:MouseEvent,box:HTMLDialogElement){this.layer.backdrop(event,box);}
  confirm(){
    if(!this.visible()||this.pending()||this.confirmDisabled())return;
    if(this.closeOnConfirm())this.layer.requestClose();
    else this.layer.focusPanel();
    this.confirmed.emit();
  }
}
/** A command, not a selected form value. Each ID must be unique. */
export interface VqMenuItem {
  id: string;
  label: string;
  disabled?: boolean;
  icon?: string;
  children?:readonly VqMenuItem[];
  kind?:'command'|'checkbox'|'radio'|'separator';
  checked?:boolean;
  group?:string;
}
export interface VqMenuCheckedChange{readonly path:string[];readonly checked:boolean;readonly group?:string;}
let menuSequence = 0;
@Component({
  selector: 'vq-menu',
  imports: [PickerPanelOverlay],
  changeDetection: CD.OnPush,
  styles: [controlDensity, `
    :host{display:inline-block;position:relative;max-width:100%;color:var(--vq-text,inherit);--a:var(--vq-accent,#5344ce)}
    button{font:inherit;font-size:var(--_vq-font);color:inherit;cursor:pointer;border:0;background:transparent;min-height:var(--_vq-target);border-radius:var(--vq-radius,8px)}
    button:focus-visible{outline:2px solid var(--a);outline-offset:2px}
    button:disabled{opacity:.5;cursor:not-allowed}
    .vq-menu-trigger{display:inline-flex;align-items:center;gap:.5em;padding:var(--_vq-block-pad) var(--_vq-inline-pad);min-height:var(--_vq-size);border:1px solid var(--vq-border,#9598ad);background:var(--vq-surface,Canvas);max-width:100%;overflow-wrap:anywhere}
    .vq-menu-panel{box-sizing:border-box;position:absolute;inset-block-start:100%;inset-inline-start:0;margin-block-start:6px;z-index:20;min-width:0;width:var(--menu-width,12rem);max-width:calc(100vw - 12px);max-height:16rem;overflow:auto;padding:4px;border:1px solid var(--vq-border,#9598ad);border-radius:var(--vq-radius,8px);background:var(--vq-surface,Canvas);color:var(--vq-text,CanvasText);box-shadow:0 8px 24px #0003}
    .vq-menu-panel[popover]{position:fixed;inset:auto;margin:0}
    .vq-menu-panel button{display:flex;width:100%;align-items:center;gap:.5em;text-align:start;padding:.4em .6em;overflow-wrap:anywhere}
    .vq-menu-panel .vq-menu-mark{margin-inline-start:auto;flex:none}
    .vq-menu-panel .vq-menu-back{border-bottom:1px solid var(--vq-border,#9598ad);border-radius:0;font-weight:600}
    .vq-menu-panel hr{border:0;border-top:1px solid var(--vq-border,#9598ad);margin:.25em 0}
    .vq-menu-panel button:not(:disabled):is(:hover,:focus-visible){background:color-mix(in srgb,var(--a) 12%,var(--vq-surface,Canvas));outline-offset:-2px}
  `],
  host: {'[attr.data-density]':'density()','[style.--menu-width]':'panelWidth()+"px"'},
  template: `<button #trigger type="button" class="vq-menu-trigger" [disabled]="disabled() || !hasActions()"
      [attr.aria-label]="ariaLabel() || (label().trim() ? null : 'Actions')" aria-haspopup="menu" [attr.aria-expanded]="expanded()"
      [attr.aria-controls]="expanded() ? panelId() || null : null" (click)="toggle(trigger)"
      (keydown)="triggerKey($event,trigger)" (focusout)="leave($event)">
      {{label()}} <span aria-hidden="true">{{triggerIcon()}}</span>
    </button>
    @if(expanded()){
      <div class="vq-menu-panel" role="menu" [attr.id]="panelId() || null" [attr.aria-label]="currentLabel()"
        [vqPanelAnchor]="trigger" [vqPanelWidth]="panelWidth()" [vqPanelLogicalStart]="true" (keydown)="menuKey($event,trigger)" (focusout)="leave($event)">
        @if(path().length){<button type="button" role="menuitem" class="vq-menu-back" tabindex="-1" [attr.aria-label]="'Back to '+parentLabel()" (click)="back()"><span aria-hidden="true">{{rtl()?'›':'‹'}}</span>{{backLabel()}}</button>}
        @for(item of currentItems();track item.id){
          @if(item.kind==='separator'){<hr role="separator"/>}
          @else{<button type="button" [attr.role]="item.kind==='checkbox'?'menuitemcheckbox':item.kind==='radio'?'menuitemradio':'menuitem'" tabindex="-1"
            [attr.data-label]="item.label" [attr.data-menu-id]="item.id" [disabled]="!!item.disabled || disabled()" [attr.aria-haspopup]="item.children?.length?'menu':null"
            [attr.aria-expanded]="item.children?.length?'false':null" [attr.aria-checked]="item.kind==='checkbox'||item.kind==='radio'?!!item.checked:null"
            (click)="choose(item,trigger)">@if(item.icon){<span aria-hidden="true">{{item.icon}}</span>}{{item.label}}@if(item.children?.length){<span class="vq-menu-mark" aria-hidden="true">{{rtl()?'‹':'›'}}</span>}@else if((item.kind==='checkbox'||item.kind==='radio')&&item.checked){<span class="vq-menu-mark" aria-hidden="true">✓</span>}</button>}
        }
      </div>
    }`,
})
export class VqMenu {
  items = input.required<readonly VqMenuItem[]>();
  label = input('Actions');
  ariaLabel = input('');
  triggerIcon = input('▾');
  disabled = input(false);
  density = input<'compact'|'regular'|'large'>('regular');
  panelWidth = input(192, {transform: numberAttribute});
  action = output<string>();
  actionPath=output<string[]>();
  checkedChanged=output<VqMenuCheckedChange>();
  closeOnSelect=input(true);
  backLabel=input('Back');
  path=signal<readonly string[]>([]);
  private readonly branch=computed(()=>{
    let items=this.items(),currentLabel=this.ariaLabel()||this.label()||'Actions',parentLabel=currentLabel;const valid:string[]=[];
    for(const id of this.path()){
      const match=items.find(item=>item.id===id&&!item.disabled&&item.children?.length);if(!match)break;
      parentLabel=currentLabel;currentLabel=match.label;items=match.children!;valid.push(id);
    }
    return {items,currentLabel,parentLabel,valid};
  });
  currentItems=computed(()=>this.branch().items);
  currentLabel=computed(()=>this.branch().currentLabel);
  parentLabel=computed(()=>this.branch().parentLabel);
  private transitioning=false;
  private readonly reconcileBranch=effect(()=>{const next=this.branch().valid;if(next.length!==this.path().length)this.path.set(next);});
  rtl(){return this.host.ownerDocument.defaultView?.getComputedStyle(this.host).direction==='rtl';}
  opened = output<void>();
  closed = output<void>();
  expanded = signal(false);
  panelId = signal('');
  hasActions = computed(() => this.items().some(item => !item.disabled&&item.kind!=='separator'));
  private host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private injector = inject(Injector);
  private destroy = inject(DestroyRef);
  constructor(){
    afterNextRender(() => {
      let id:string;
      do{id='vq-command-menu-'+ ++menuSequence;}while(this.host.ownerDocument.getElementById(id));
      this.panelId.set(id);
      const doc=this.host.ownerDocument;
      const outside=(event:PointerEvent)=>{if(!event.composedPath().includes(this.host))this.close();};
      doc.addEventListener('pointerdown',outside,true);
      this.destroy.onDestroy(()=>doc.removeEventListener('pointerdown',outside,true));
    });
  }
  ngOnChanges(){if(this.disabled()||!this.hasActions())this.close();}
  private choices(){return [...this.host.querySelectorAll<HTMLButtonElement>('[role^=menuitem]:not(:disabled)')];}
  private open(last=false){
    if(this.disabled()||!this.hasActions())return;
    this.path.set([]);this.expanded.set(true);this.opened.emit();
    afterNextRender(()=>{const choices=this.choices(); if(this.expanded())choices[last?choices.length-1:0]?.focus();},{injector:this.injector});
  }
  close(trigger?:HTMLButtonElement){
    if(!this.expanded())return;
    this.transitioning=false;this.path.set([]);this.expanded.set(false);this.closed.emit();trigger?.focus();
  }
  toggle(trigger:HTMLButtonElement){if(this.expanded())this.close(trigger);else this.open();}
  triggerKey(event:KeyboardEvent,trigger:HTMLButtonElement){
    if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();if(!this.expanded())this.open(event.key==='ArrowUp');else this.choices().at(event.key==='ArrowUp'?-1:0)?.focus();}
    else if(event.key==='Escape'&&this.expanded()){event.preventDefault();event.stopPropagation();this.close(trigger);}
  }
  menuKey(event:KeyboardEvent,trigger:HTMLButtonElement){
    const choices=this.choices();
    if(event.key==='Escape'){event.preventDefault();event.stopPropagation();if(this.path().length)this.back();else this.close(trigger);return;}
    // Let native Tab move out from the trigger's place in the document.
    if(event.key==='Tab'){this.close(trigger);return;}
    const current=choices.indexOf(this.host.ownerDocument.activeElement as HTMLButtonElement);
    if(!choices.length)return;
    const forward=this.rtl()?'ArrowLeft':'ArrowRight',backward=this.rtl()?'ArrowRight':'ArrowLeft';
    if(event.key===backward&&this.path().length){event.preventDefault();this.back();return;}
    if(event.key===forward){const id=choices[current]?.dataset['menuId'],item=this.currentItems().find(x=>x.id===id);if(item?.children?.length&&!item.disabled){event.preventDefault();this.enter(item);}return;}
    let next=-1;
    switch(event.key){
      case 'ArrowDown':next=(current+1)%choices.length;break;
      case 'ArrowUp':next=(current-1+choices.length)%choices.length;break;
      case 'Home':next=0;break;
      case 'End':next=choices.length-1;break;
      default: if(event.key.length===1&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&event.key!==' '){
        for(let i=1;i<=choices.length;i++){const index=(current+i)%choices.length;if(choices[index].dataset["label"]?.trim().toLocaleLowerCase().startsWith(event.key.toLocaleLowerCase())){next=index;break;}}
      }
    }
    if(next>=0){event.preventDefault();choices[next]?.focus();}
  }
  leave(event:FocusEvent){if(!this.transitioning&&!this.host.contains(event.relatedTarget as Node|null))this.close();}
  private focusLevel(id?:string){
    this.transitioning=true;
    afterNextRender(()=>{
      this.transitioning=false;if(!this.expanded())return;
      const choices=this.choices(),target=id?choices.find(button=>button.dataset['menuId']===id):choices.find(button=>!!button.dataset['menuId'])??choices[0];
      if(target&&(this.host.ownerDocument.activeElement===this.host.ownerDocument.body||this.host.contains(this.host.ownerDocument.activeElement)))target.focus({preventScroll:true});
    },{injector:this.injector});
  }
  private enter(item:VqMenuItem){if(item.disabled||!item.children?.length)return;this.path.update(path=>[...path,item.id]);this.focusLevel();}
  back(){const path=this.path();if(!path.length)return;this.path.set(path.slice(0,-1));this.focusLevel(path[path.length-1]);}
  choose(item:VqMenuItem,trigger:HTMLButtonElement){
    if(item.disabled||this.disabled()||item.kind==='separator')return;
    if(item.children?.length){this.enter(item);return;}
    const path=[...this.path(),item.id];
    if(this.closeOnSelect())this.close(trigger);
    if(item.kind==='checkbox'||item.kind==='radio')this.checkedChanged.emit({path,checked:item.kind==='radio'?true:!item.checked,group:item.group});
    else{this.action.emit(item.id);this.actionPath.emit(path);}
  }
}
/** Stable IDs within each sibling branch; the form stores one ordered path. */
export interface VqCascaderOption {id:string;label:string;children?:readonly VqCascaderOption[];hasChildren?:boolean;disabled?:boolean;loading?:boolean;}
@Component({
 selector:'vq-cascader',changeDetection:CD.OnPush,imports:[VqTooltipDirective,PickerPanelOverlay,VqIcon],
 providers:[{provide:NG_VALUE_ACCESSOR,multi:true,useExisting:forwardRef(()=>VqCascader)},{provide:NG_VALIDATORS,multi:true,useExisting:forwardRef(()=>VqCascader)}],
 styles:[field,`
 .vq-cascade-frame{position:relative;display:flex;align-items:center;min-width:0;border:1px solid var(--edge);border-radius:var(--r);background:var(--vq-surface,Canvas)}
 .vq-cascade-frame:focus-within{outline:2px solid var(--vq-focus,var(--a));outline-offset:1px}
 .vq-cascade-trigger{display:flex;align-items:center;justify-content:space-between;gap:.5em;flex:1;min-width:0;text-align:start;border:0;background:transparent;padding:var(--_vq-block-pad) var(--_vq-inline-pad);min-height:var(--_vq-size)}
 .vq-cascade-summary{overflow-wrap:anywhere;min-width:0}
 .vq-cascade-clear{flex:none;background:none;border:0;color:inherit;min-width:var(--_vq-target);min-height:var(--_vq-target)}
 .vq-cascade-panel{position:absolute;inset-inline:0;top:100%;z-index:20;padding:.35rem;background:var(--vq-surface,Canvas);color:var(--vq-text,CanvasText);border:1px solid var(--edge);border-radius:var(--r);box-shadow:0 8px 24px #0003;max-height:16rem;overflow:auto}
 .vq-cascade-panel[popover]{position:fixed;inset:auto}
 .vq-cascade-option,.vq-cascade-back{display:flex;align-items:center;justify-content:space-between;width:100%;gap:.5rem;padding:.4rem .6rem;min-height:var(--_vq-target);border:0;background:transparent;border-radius:calc(var(--r) * .66);text-align:start;color:inherit;cursor:pointer;font:inherit}
 .vq-cascade-option[aria-selected=true],.vq-cascade-option:not(:disabled):is(:hover,:focus-visible){background:var(--wash)}
 .vq-cascade-option:disabled,.vq-cascade-trigger:disabled{opacity:.55;cursor:default}
 .vq-cascade-back{border-bottom:1px solid var(--edge);font-weight:600}
 .vq-cascade-status{padding:.4rem .6rem;overflow-wrap:anywhere}
 .vq-cascade-icon{flex:none}
 `],
 template:`<div #root (focusout)="leave($event,root)">@if(label()){<label [attr.for]="inputId()||feedbackId('input')">{{label()}}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</label>}
 <div #frame class="vq-cascade-frame" [class]="controlClass()">
 <button #trigger type="button" class="vq-cascade-trigger" role="combobox" [attr.id]="inputId()||feedbackId('input')" [attr.aria-label]="(accessibleName()||'Choose path')+(summary()?': '+summary():'')" [attr.aria-labelledby]="ariaLabelledBy()?(ariaLabelledBy()+' '+(feedbackId('summary')||'')):null" [attr.aria-expanded]="expanded()" aria-haspopup="listbox" [attr.aria-controls]="expanded()?feedbackId('options'):null" [attr.aria-required]="required()||null" [attr.aria-invalid]="effectiveInvalid()||null" [attr.aria-describedby]="descriptionIds()" [attr.aria-disabled]="isReadonly()||null" [disabled]="off()" [tabIndex]="effectiveTabIndex()" (click)="toggle(trigger)" (keydown)="triggerKey($event,trigger)">
 <span class="vq-cascade-summary" [attr.id]="feedbackId('summary')">{{summary()||placeholder()}}</span><vq-icon [name]="expanded()?'up':'down'" [decorative]="true" class="vq-cascade-icon"/>
 </button>
 @if(clearable()&&current()?.length){<button type="button" class="vq-cascade-clear" [attr.aria-label]="clearLabel()" [disabled]="blocked()" (click)="clear(trigger)"><vq-icon name="close" [decorative]="true"/></button>}
 ${fieldAffixes}</div>
 @if(expanded()&&!blocked()){
 <div class="vq-cascade-panel" [vqPanelAnchor]="frame" [vqPanelWidth]="panelWidth()" [vqPanelLogicalStart]="true" (keydown)="panelKey($event,trigger)">
 @if(browsePath().length){<button type="button" class="vq-cascade-back" (click)="back()"><span>{{backLabel()}}</span><small>{{browseLabels().join(separator())}}</small></button>}
 @if(levelLoading()){<p class="vq-cascade-status" role="status">{{loadingText()}}</p>}
 @else if(!level().length){<p class="vq-cascade-status" role="status">{{emptyText()}}</p>}
 <div role="listbox" [attr.id]="feedbackId('options')" [attr.aria-label]="browseLabels().at(-1)||accessibleName()||'Options'" [attr.aria-busy]="levelLoading()||null">
 @for(item of level();track item.id){<button type="button" role="option" tabindex="-1" class="vq-cascade-option" [attr.data-path-id]="item.id" [attr.aria-haspopup]="branch(item)?'listbox':null" [attr.aria-selected]="selectedAtLevel(item)" [disabled]="!!item.disabled||levelLoading()" (click)="choose(item,trigger)"><span>{{item.label}}</span>@if(branch(item)){<vq-icon name="forward" [decorative]="true" class="vq-cascade-icon"/>}</button>}
 </div></div>}
 </div>${fieldMessages}`
})
export class VqCascader extends VqControl<string[]> implements FormValueControl<string[]>{
 value=model<string[]>([]);options=input.required<readonly VqCascaderOption[]>();placeholder=input('Choose path');inputId=input('');
 separator=input(' / ');clearable=input(true);clearLabel=input('Clear selection');backLabel=input('Back');emptyText=input('No options');loadingText=input('Loading options…');panelWidth=input<number>();selectIntermediate=input(false);allowUnavailable=input(false);
 loadRequested=output<string[]>();
 expanded=signal(false);browsePath=signal<string[]>([]);
 private readonly cascadeHost=inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
 private readonly cascadeInjector=inject(Injector);private readonly cascadeDestroy=inject(DestroyRef);
 private transitioning=false;
 constructor(){super();afterNextRender(()=>{const doc=this.cascadeHost.ownerDocument;const outside=(event:PointerEvent)=>{if(!event.composedPath().includes(this.cascadeHost)){if(this.expanded())this.blur();this.close();}};doc.addEventListener('pointerdown',outside,true);this.cascadeDestroy.onDestroy(()=>doc.removeEventListener('pointerdown',outside,true));});effect(()=>{if(this.blocked())this.close();});effect(()=>{const valid=this.validBrowse();if(valid.length!==this.browsePath().length){this.browsePath.set(valid);if(this.expanded())this.focusLevel();}});}
 protected binding(){return this.value;}
 protected override committedValuesEqual(a:string[],b:string[]){return a===b||!!a&&!!b&&a.length===b.length&&a.every((id,index)=>id===b[index]);}
 private children= (nodes:readonly VqCascaderOption[])=>{const seen=new Set<string>();return nodes.filter(node=>!!node.id&&!seen.has(node.id)&&!!seen.add(node.id));};
 private resolve(path:readonly string[]){let level=this.children(this.options());const resolved:VqCascaderOption[]=[];for(const id of path){const found=level.find(item=>item.id===id);if(!found)break;resolved.push(found);level=this.children(found.children??[]);}return{level,resolved};}
 validBrowse=computed(()=>{const resolved=this.resolve(this.browsePath()).resolved;const disabled=resolved.findIndex(item=>item.disabled);return resolved.slice(0,disabled>=0?disabled:resolved.length).map(item=>item.id);});
 level=computed(()=>this.resolve(this.validBrowse()).level);
 levelLoading=computed(()=>!!this.resolve(this.validBrowse()).resolved.at(-1)?.loading);
 browseLabels=computed(()=>this.resolve(this.validBrowse()).resolved.map(item=>item.label));
 summary=computed(()=>{const path=this.current()??[],resolved=this.resolve(path).resolved;return path.map((id,i)=>resolved[i]?.label??id).join(this.separator());});
 branch(item:VqCascaderOption){return !!item.hasChildren||!!item.children?.length;}
 selectedAtLevel(item:VqCascaderOption){const path=this.current()??[],browse=this.validBrowse();return browse.every((id,i)=>id===path[i])&&path[browse.length]===item.id;}
 protected override validationIssue(path:string[]):VqValidationIssue|null{
   const parent=super.validationIssue(path);if(parent||path==null)return parent;if(!Array.isArray(path)||path.some(id=>typeof id!=='string'))return issue('pattern','Choose a valid path.');
   if(!path.length)return null;
   const resolved=this.resolve(path).resolved;if(resolved.length!==path.length&&!this.allowUnavailable())return issue('custom','The selected path is not available.');
   const leaf=resolved.at(-1);if(resolved.length===path.length&&leaf&&this.branch(leaf)&&!this.selectIntermediate())return issue('custom','Choose a complete path.');
   return null;
 }
 override ngOnChanges(changes:SimpleChanges){super.ngOnChanges(changes);if(changes['options']||changes['selectIntermediate']||changes['allowUnavailable'])this.refreshValidation();}
 private choices(){return Array.from(this.cascadeHost.querySelectorAll<HTMLButtonElement>('[role=option]:not(:disabled)'));}
 private focusLevel(id?:string){
   this.transitioning=true;afterNextRender(()=>{this.transitioning=false;if(!this.expanded())return;const active=this.cascadeHost.ownerDocument.activeElement;if(active!==this.cascadeHost.ownerDocument.body&&!this.cascadeHost.contains(active))return;const rows=this.choices();const target=id?rows.find(row=>row.dataset['pathId']===id):rows[0];(target??rows[0]??this.cascadeHost.querySelector<HTMLButtonElement>('.vq-cascade-back'))?.focus({preventScroll:true});},{injector:this.cascadeInjector});
 }
 open(){if(this.blocked()||this.expanded())return;const path=this.current()??[];this.browsePath.set(path.slice(0,-1));this.expanded.set(true);this.focusLevel(path.at(-1));}
 close(trigger?:HTMLButtonElement){if(this.expanded()){this.transitioning=false;this.expanded.set(false);}trigger?.focus({preventScroll:true});}
 toggle(trigger:HTMLButtonElement){if(this.expanded())this.close(trigger);else this.open();}
 clear(trigger:HTMLButtonElement){if(!this.blocked()){this.commit([]);this.browsePath.set([]);this.close(trigger);trigger.focus();}}
 choose(item:VqCascaderOption,trigger:HTMLButtonElement){
   if(this.blocked()||item.disabled||this.levelLoading())return;
   const path=[...this.validBrowse(),item.id];if(this.branch(item)){if(this.selectIntermediate())this.commit(path);this.browsePath.set(path);if(item.hasChildren&&item.children===undefined&&!item.loading)this.loadRequested.emit(path);this.focusLevel();}else{this.commit(path);this.close(trigger);}
 }
 back(){const path=this.validBrowse();if(!path.length)return;this.browsePath.set(path.slice(0,-1));this.focusLevel(path.at(-1));}
 triggerKey(event:KeyboardEvent,trigger:HTMLButtonElement){if(['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();this.open();}else if(event.key==='Escape'&&this.expanded()){event.preventDefault();event.stopPropagation();this.close(trigger);}}
 panelKey(event:KeyboardEvent,trigger:HTMLButtonElement){
   const rows=this.choices(),index=rows.indexOf(this.cascadeHost.ownerDocument.activeElement as HTMLButtonElement),rtl=this.cascadeHost.ownerDocument.defaultView?.getComputedStyle(this.cascadeHost).direction==='rtl';
   if(event.key==='Escape'){event.preventDefault();event.stopPropagation();this.close(trigger);return;}
   if(event.key==='Tab'){this.close(trigger);return;}
   if(event.key===(rtl?'ArrowRight':'ArrowLeft')&&this.browsePath().length){event.preventDefault();this.back();return;}
   if(event.key===(rtl?'ArrowLeft':'ArrowRight')){const id=rows[index]?.dataset['pathId'],item=this.level().find(row=>row.id===id);if(item&&this.branch(item)){event.preventDefault();this.choose(item,trigger);}return;}
   if(!rows.length)return;
   const next=event.key==='Home'?0:event.key==='End'?rows.length-1:event.key==='ArrowDown'?(index+1)%rows.length:event.key==='ArrowUp'?(index<=0?rows.length-1:index-1):-1;
   if(next>=0){event.preventDefault();rows[next]?.focus();}
 }
 leave(event:FocusEvent,root:HTMLElement){if(!this.transitioning&&event.relatedTarget instanceof Node&&!root.contains(event.relatedTarget)){this.close();this.blur();}}
 override reset(){super.reset();this.close();}
 override writeValue(value:string[]){super.writeValue(value);this.close();}
}

@Component({
  selector: "vq-pagination, vq-paginator",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<nav class="vq-pager" [attr.aria-label]="label()">
    @if (showPageSize() && pageSize() > 0) {
      <label
        >{{ rowsLabel() }}<select
          #size
          [disabled]="disabled()"
          (change)="pageSize.set(+size.value); page.set(1)"
        >
          @for (n of sizes(); track n) {
            <option [value]="n" [selected]="pageSize() === n">{{ n }}</option>
          }
        </select></label
      >
    }
    @if(showFirstLast()){<button
      type="button"
      [attr.aria-label]="firstLabel()"
      [disabled]="disabled() || activePage() === 1"
      (click)="page.set(1)"
    >
      @if(firstIcon()){<b aria-hidden="true">{{firstIcon()}}</b>}@else{<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v14M17 6l-6 6 6 6" /></svg>}</button>}<button
      type="button"
      [attr.aria-label]="backLabel()"
      [disabled]="disabled() || activePage() === 1"
      (click)="page.set(activePage() - 1)"
    >
      @if(backIcon()){<b aria-hidden="true">{{backIcon()}}</b>}@else{<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>}
    </button>
    @for (n of windowPages(); track n) {
      <button
        type="button"
        [disabled]="disabled()"
        [attr.aria-label]="pageLabel() + ' ' + n"
        [attr.aria-current]="activePage() === n ? 'page' : null"
        (click)="page.set(n)"
      >
        {{ n }}
      </button>
    }
    <button
      type="button"
      [attr.aria-label]="nextLabel()"
      [disabled]="disabled() || activePage() === pageCount()"
      (click)="page.set(activePage() + 1)"
    >
      @if(nextIcon()){<b aria-hidden="true">{{nextIcon()}}</b>}@else{<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>}</button>@if(showFirstLast()){<button
      type="button"
      [attr.aria-label]="lastLabel()"
      [disabled]="disabled() || activePage() === pageCount()"
      (click)="page.set(pageCount())"
    >
      @if(lastIcon()){<b aria-hidden="true">{{lastIcon()}}</b>}@else{<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5v14M7 6l6 6-6 6" /></svg>}</button>}@if(showSummary()){<small aria-live="polite">{{ activePage() }} / {{ pageCount() }}</small>}
  </nav>`,
})
export class VqPagination {
  pageSize = model(0);
  pageSizes = input<readonly number[]>([5, 10, 25, 50]);
  sizes = computed(() =>
    [...new Set([...this.pageSizes(), this.pageSize()])]
      .filter((n) => Number.isInteger(n) && n > 0)
      .sort((a, b) => a - b),
  );
  windowPages = computed(() => {
    const requested = this.windowSize();
    const size = Number.isFinite(requested) ? Math.max(1, Math.min(25, Math.floor(requested))) : 3;
    const n = Math.min(size, this.pageCount()),
      first = Math.max(
        1,
        Math.min(this.activePage() - Math.floor(n / 2), this.pageCount() - n + 1),
      );
    return Array.from({ length: n }, (_, i) => i + first);
  });

  disabled = input(false);
  label = input("Pagination");
  rowsLabel = input("Rows");
  pageLabel = input("Page");
  firstLabel = input("First page");
  backLabel = input("Back");
  nextLabel = input("Next");
  lastLabel = input("Last page");
  firstIcon = input("");
  backIcon = input("");
  nextIcon = input("");
  lastIcon = input("");
  showFirstLast = input(true);
  showPageSize = input(true);
  showSummary = input(true);
  windowSize = input(3);
  page = model(1);
  pages = input.required<number>();
  pageCount = computed(() =>
    Number.isFinite(this.pages()) ? Math.max(1, Math.floor(this.pages())) : 1,
  );
  activePage = computed(() =>
    Number.isFinite(this.page())
      ? Math.max(1, Math.min(this.pageCount(), Math.floor(this.page())))
      : 1,
  );
}
@Component({
  selector: "vq-card",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<article
    [style.box-shadow]="raised() ? '0 6px 22px #16163922' : null"
  >
    @if (title()) { <h3>{{ title() }}</h3> }
    <ng-content select="[vqHeader]" />
    @if (subtitle()) {
      <p>{{ subtitle() }}</p>
    }
    <ng-content />
    <footer class="vq-card-footer"><ng-content select="[vqFooter]" /></footer>
  </article>`,
})
export class VqCard {
  raised = input(false);
  subtitle = input("");
  title = input("");
}
let badgeSequence=0;
@Component({
  selector: "vq-badge",
  changeDetection: CD.OnPush,
  host:{"[attr.data-mode]":"mode()"},
  styles: [surface,`
    :host{display:inline-block;max-width:100%}:host([data-mode=count]),:host([data-mode=dot]){width:fit-content;justify-self:start;min-inline-size:min-content}
    .vq-badge-anchor{display:inline-grid;position:relative;vertical-align:middle;max-width:100%;min-inline-size:min-content;padding:0;border-radius:0;background:none;color:inherit;font-weight:inherit}
    .vq-badge-anchor[data-mode=inline]{display:inline-flex;align-items:center;gap:.25em;padding:.35em .8em;background:color-mix(in srgb,var(--a) 12%,transparent);color:var(--vq-badge-text,light-dark(color-mix(in srgb,var(--a) 75%,black),color-mix(in srgb,var(--a) 35%,white)));border-radius:var(--vq-badge-radius,3em);font-weight:600}
    .vq-badge-count{position:absolute;z-index:1;display:grid;place-items:center;pointer-events:none;min-width:1.25em;height:1.25em;box-sizing:border-box;padding:0 .275em;line-height:1;background:var(--vq-badge-fill,var(--a));color:var(--vq-badge-on-fill,white);border:1px solid var(--vq-surface,Canvas);border-radius:99px;font-size:.75rem;font-variant-numeric:tabular-nums;white-space:nowrap}
    .vq-badge-count[data-mode=dot]{min-width:0;width:.625rem;height:.625rem;padding:0}
    .vq-badge-count[data-position^=top]{inset-block-start:0;transform:translateY(-40%)}
    .vq-badge-count[data-position^=bottom]{inset-block-end:0;transform:translateY(40%)}
    .vq-badge-count[data-position$=end]{inset-inline-end:-.375rem}
    .vq-badge-count[data-position$=start]{inset-inline-start:-.375rem}
    .vq-badge-sr{position:absolute!important;clip-path:inset(50%);width:1px;height:1px;padding:0;margin:0;overflow:hidden;white-space:nowrap;background:transparent}
    @media(forced-colors:active){.vq-badge-count{forced-color-adjust:none;background:Highlight;color:HighlightText;border-color:Canvas}}
  `],
  template: `<span class="vq-badge-anchor" [class.vq-badge]="mode()==='inline'" [attr.data-mode]="mode()"
    [style.--a]="tone() || null" [style.border-radius]="mode()==='inline'?(square() ? 'var(--vq-badge-square-radius,4px)' : 'var(--vq-badge-radius,3em)'):null" [attr.title]="tooltip() || null">
    @if(mode()==='inline'){@if(icon()){<b class="vq-icon" aria-hidden="true">{{icon()}}</b>}{{label()}}}
    <ng-content />
    @if(mode()!=='inline'&&visibleCount()){
      <span class="vq-badge-count" aria-hidden="true" [attr.data-position]="position()" [attr.data-mode]="mode()">{{mode()==='count'?countText():''}}</span>
      @if(accessibleCount()){<span class="vq-badge-sr" [attr.id]="badgeId()||null">{{accessibleCount()}}</span>}
    }
  </span>`,
})
export class VqBadge {
  tone = input("", { transform: optionalTone });
  square = input(false);
  label = input("");
  icon = input("");
  tooltip = input("");
  mode=input<'inline'|'count'|'dot'>('inline');
  count=input<number>();
  maxCount=input(99);
  showZero=input(false);
  hidden=input(false);
  position=input<'top-start'|'top-end'|'bottom-start'|'bottom-end'>('top-end');
  ariaLabel=input('');
  decorative=input(false);
  readonly normalizedCount=computed(()=>Number.isFinite(this.count())?Math.max(0,Math.floor(this.count()!)):0);
  readonly normalizedMax=computed(()=>Number.isFinite(this.maxCount())?Math.max(1,Math.floor(this.maxCount())):99);
  readonly visibleCount=computed(()=>!this.hidden()&&(this.mode()==='dot'||this.mode()==='count'&&(this.normalizedCount()>0||this.showZero())));
  readonly countText=computed(()=>this.normalizedCount()>this.normalizedMax()?this.normalizedMax()+'+':String(this.normalizedCount()));
  readonly badgeId=signal('');
  private readonly target=contentChild<unknown,ElementRef<HTMLElement>>('vqBadgeTarget',{read:ElementRef});
  private attached:HTMLElement|null=null;
  private added=false;
  private descriptionObserver?:MutationObserver;
  private clearDescription(){
    this.descriptionObserver?.disconnect();this.descriptionObserver=undefined;
    if(this.attached&&this.added){
      const tokens=(this.attached.getAttribute('aria-describedby')||'').split(/\s+/).filter(token=>token&&token!==this.badgeId());
      if(tokens.length)this.attached.setAttribute('aria-describedby',tokens.join(' '));else this.attached.removeAttribute('aria-describedby');
    }
    this.added=false;
  }
  constructor(){
    const app=inject(APP_ID);inject(DestroyRef).onDestroy(()=>this.clearDescription());
    afterRenderEffect(()=>{
      const target=this.target()?.nativeElement,needed=this.mode()!=='inline'&&this.visibleCount()&&!!this.accessibleCount();
      untracked(()=>{
        if(!this.badgeId())this.badgeId.set('vq-badge-'+app+'-'+(++badgeSequence));
        if(target!==this.attached||!needed){this.clearDescription();this.attached=target??null;}
        if(!target||!needed)return;
        const ensure=()=>{
          const tokens=(target.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean);
          if(!tokens.includes(this.badgeId())){tokens.push(this.badgeId());this.added=true;target.setAttribute('aria-describedby',tokens.join(' '));}
        };
        ensure();
        if(!this.descriptionObserver){this.descriptionObserver=new MutationObserver(ensure);this.descriptionObserver.observe(target,{attributes:true,attributeFilter:['aria-describedby']});}
      });
    });
  }
  readonly accessibleCount=computed(()=>this.decorative()?'':this.ariaLabel()||this.label()||(this.mode()==='count'?String(this.normalizedCount()):'New'));
}
@Component({
  selector: "vq-alert",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `@if(visible()){
<div class="vq-alert" [style.--severity]="tone()||palette[severity()]" [attr.data-severity]="severity()" [attr.role]="urgent()||severity()==='error'?'alert':'status'">
@if(icon()){<b class="vq-icon" aria-hidden="true">{{icon()}}</b>}<section>@if(heading()){<strong>{{heading()}}</strong>}<ng-content/>
@if(action()){<br/><button type="button" class="vq-action" (click)="actionPressed.emit()">{{action()}}</button>}</section>
@if(dismissible()){<button type="button" [attr.aria-label]="dismissLabel()" (click)="visible.set(false); dismissed.emit()">{{ dismissIcon() }}</button>}</div>}`,
})
export class VqAlert {
readonly palette={info:'#3975d5',warning:'#bb7011',attention:'#9851c8',error:'#d04253',success:'#198664',neutral:'#737887',custom:''};
severity=input<keyof typeof this.palette>('info');tone=input('', {transform: optionalTone});heading=input('');action=input('');actionPressed=output<void>();

  visible = model(true);
  urgent = input(false);
  dismissible = input(false);
  icon = input("");
  dismissLabel = input("Dismiss");
  dismissIcon = input("×");
  dismissed = output<void>();
}
@Component({
  selector: "vq-progress",
  changeDetection: CD.OnPush,
  styles: [surface,`
    .vq-progress-circle{display:grid;place-items:center;margin:.65rem auto;color:var(--fill);max-width:100%;aspect-ratio:1}
    .vq-progress-circle svg{grid-area:1/1;width:100%;height:100%;overflow:visible;transform:rotate(-90deg)}
    .vq-progress-circle circle{fill:none;stroke-width:var(--vq-ring-width,8)}
    .vq-progress-circle .track{stroke:var(--track)}.vq-progress-circle .fill{stroke:currentColor;stroke-linecap:round}
    .vq-progress-circle .buffer{stroke:currentColor;opacity:.32}
    .vq-progress-circle[data-animate=true] svg{animation:vq-progress-spin 1.4s linear infinite}
    .vq-progress-track{height:var(--vq-track-height,.65rem);border-radius:var(--vq-track-radius,99px);background:var(--track);position:relative;overflow:hidden;margin:.65em 0}
    .vq-progress-track span{display:block;position:absolute;inset-block:0;inset-inline-start:0;background:var(--fill);border-radius:inherit}
    .vq-progress-track .buffer{opacity:.32}.vq-progress-track[data-mode=query] .fill{width:30%;animation:vq-progress-query 1.4s ease-in-out infinite}
    @keyframes vq-progress-spin{from{transform:rotate(-90deg)}to{transform:rotate(270deg)}}
    @keyframes vq-progress-query{from{inset-inline-start:100%}to{inset-inline-start:-30%}}
    @media(prefers-reduced-motion:reduce){.vq-progress-circle[data-animate=true] svg,.vq-progress-track[data-mode=query] .fill{animation:none}.vq-progress-track[data-mode=query] .fill{inset-inline-start:35%}}
    @media(forced-colors:active){.vq-progress-circle .track{stroke:GrayText}.vq-progress-circle .buffer,.vq-progress-circle .fill{stroke:Highlight}.vq-progress-track{border:1px solid GrayText}.vq-progress-track span{background:Highlight;forced-color-adjust:none}}
  `],
  template: `<section class="vq-scale" [style.--vq-fill]="tone()||null">
  @if(label()||showValue()){<header>{{label()}}@if(showValue()){<output>{{valueText() ?? (determinate()?percent()===100?completeText():percent()+'%':'')}}</output>}</header>}
  @if(variant()==='circular'){
    <div class="vq-progress-circle" role="progressbar" [style.width]="size()" [style.--vq-ring-width]="ringWidth()" [attr.data-animate]="!determinate()" [attr.aria-label]="accessibleName()" aria-valuemin="0" [attr.aria-valuemax]="safeMax()" [attr.aria-valuenow]="determinate()?safeValue():null" [attr.aria-valuetext]="valueText()">
      <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle class="track" cx="50" cy="50" r="43" pathLength="100"/>
      @if(effectiveMode()==='buffer'&&determinate()){<circle class="buffer" cx="50" cy="50" r="43" pathLength="100" [attr.stroke-dasharray]="bufferPercent()+' 100'"/>}
      <circle class="fill" cx="50" cy="50" r="43" pathLength="100" [attr.stroke-dasharray]="(determinate()?rawPercent():25)+' 100'" [style.visibility]="determinate()&&safeValue()===0?'hidden':null"/></svg>
    </div>
  }@else if(effectiveMode()==='buffer'||effectiveMode()==='query'){
    <div class="vq-progress-track" role="progressbar" [attr.data-mode]="effectiveMode()" [attr.aria-label]="accessibleName()" aria-valuemin="0" [attr.aria-valuemax]="safeMax()" [attr.aria-valuenow]="determinate()?safeValue():null" [attr.aria-valuetext]="valueText()">
      @if(determinate()){<span class="buffer" [style.width.%]="bufferPercent()"></span>}<span class="fill" [style.width.%]="determinate()?rawPercent():null"></span>
    </div>
  }@else{
    <progress [attr.aria-label]="accessibleName()" [attr.aria-valuetext]="valueText()" [attr.value]="determinate()?safeValue():null" [max]="safeMax()"></progress>
  }</section>`,
})
export class VqProgress {
  tone=input('', {transform: optionalTone});
  showValue=input(true);
  completeText=input('Complete');
  maximum=input(100);
  label=input("");
  ariaLabel=input("");
  valueText=input<string>();
  value=input<number>();
  variant=input<'linear'|'circular'>('linear');
  mode=input<'auto'|'determinate'|'indeterminate'|'buffer'|'query'>('auto');
  bufferValue=input<number>();
  size=input('4rem');
  strokeWidth=input(8);
  readonly ringWidth=computed(()=>Math.max(1,Math.min(14,Number.isFinite(this.strokeWidth())?this.strokeWidth():8)));
  readonly safeMax=computed(()=>Number.isFinite(this.maximum())&&this.maximum()>0?this.maximum():100);
  readonly safeValue=computed(()=>Number.isFinite(this.value())?Math.min(this.safeMax(),Math.max(0,this.value()!)):0);
  readonly effectiveMode=computed(()=>this.mode()!=='auto'?this.mode():Number.isFinite(this.value())?'determinate':'indeterminate');
  readonly determinate=computed(()=>this.effectiveMode()==='determinate'||this.effectiveMode()==='buffer');
  readonly rawPercent=computed(()=>this.safeValue()/this.safeMax()*100);
  readonly percent=computed(()=>Math.floor(this.rawPercent()));
  readonly bufferPercent=computed(()=>Math.max(this.rawPercent(),Math.min(100,Math.max(0,Number.isFinite(this.bufferValue())?this.bufferValue()!/this.safeMax()*100:0))));
  readonly accessibleName=computed(()=>this.ariaLabel()||this.label()||'Progress');
}
@Component({
  selector: "vq-meter",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<section class="vq-scale" [style.--vq-fill]="tone()||null">@if(label()||showValue()){<header>{{label()}}@if(showValue()){<output>{{valueText() ?? (value() + (unit() ? ' ' + unit() : ''))}}</output>}</header>}<meter [attr.aria-label]="ariaLabel() || label() || 'Meter'"
      [value]="value()"
      [max]="maximum()"
      [min]="minimum()"
      [attr.low]="low()"
      [attr.high]="high()"
      [attr.optimum]="optimum()"
    ></meter
  >@if(showScale()){<footer><small>{{minimum()}}</small><small>{{maximum()}}</small></footer>}</section>`,
})
export class VqMeter {
tone=input('', {transform: optionalTone});showValue=input(true);showScale=input(true);unit=input('');

  maximum = input(100);
  minimum = input(0);
  low = input<number>();
  high = input<number>();
  optimum = input<number>();
  label = input("");
  ariaLabel = input("");
  valueText = input<string>();
  value = input.required<number>();
}
@Component({
  selector: "vq-spinner",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<i
    [style.font-size.px]="size()"
    [style.animation-duration.ms]="duration()"
    [style.--a]="tone() || null"
    [attr.role]="decorative() ? null : 'status'"
    [attr.aria-hidden]="decorative() ? 'true' : null"
    [attr.aria-label]="decorative() ? null : label()"
  ></i>`,
})
export class VqSpinner {
  size = input(16);
  duration = input(900);
  label = input("Loading");
  tone = input("", { transform: optionalTone });
  decorative = input(false);
}
@Component({
  selector: "vq-divider",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<hr
    [class.vertical]="orientation() === 'vertical'"
    [attr.aria-orientation]="orientation()"
    [style.border-top-style]="orientation() === 'horizontal' ? pattern() : null"
    [style.border-top-width.px]="orientation() === 'horizontal' ? weight() : 0"
    [style.border-top-color]="tone() || null"
    [style.border-inline-start-style]="orientation() === 'vertical' ? pattern() : null"
    [style.border-inline-start-width.px]="orientation() === 'vertical' ? weight() : 0"
    [style.border-inline-start-color]="tone() || 'var(--vq-border,#d4d6df)'"
  />`,
})
export class VqDivider {
  pattern = input<"solid" | "dotted" | "dashed">("solid");
  weight = input(1);
  orientation = input<"horizontal" | "vertical">("horizontal");
  tone = input("", { transform: optionalTone });
}
@Component({
  selector: "vq-kbd",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<kbd [attr.title]="description()" [style.font-size.em]="scale()"
    >{{label()}}<ng-content
  /></kbd>`,
})
export class VqKbd {
  description = input<string>();
  label = input("");
  scale = input(1);
}
@Component({
  selector: "vq-breadcrumb",
  changeDetection: CD.OnPush,
  styles: [surface],
  template: `<nav class="vq-trail" [attr.aria-label]="label()" [style.gap.px]="gap()">
@for(item of items();track $index){@if(!$first){<span class="vq-separator" aria-hidden="true">{{separator()}}</span>}
@if($last){<strong aria-current="page" [attr.title]="item.tooltip || null">@if(item.icon){<b class="vq-icon" aria-hidden="true">{{item.icon}}</b> }{{item.label}}</strong>}@else if(item.href){<a [href]="item.href" [attr.title]="item.tooltip || null" (click)="itemPressed.emit({ item, index: $index, event: $event })">@if(item.icon){<b class="vq-icon" aria-hidden="true">{{item.icon}}</b> }{{item.label}}</a>}@else{<b [attr.title]="item.tooltip || null">@if(item.icon){<b class="vq-icon" aria-hidden="true">{{item.icon}}</b> }{{item.label}}</b>}}@empty{<ng-content/>}
</nav>`,
})
export class VqBreadcrumb {
items=input<readonly VqBreadcrumbItem[]>([]);separator=input('›');
  itemPressed = output<{ item: VqBreadcrumbItem; index: number; event: MouseEvent }>();

  label = input("Breadcrumb");
  gap = input(12);
}
export interface VqBreadcrumbItem { label: string; href?: string; icon?: string; tooltip?: string; }

/** Value is exactly the free-text string committed when the suggestion is picked.
 * Labels are display-only; use VqSelect when the model must hold a strict ID.
 * Duplicate values are ignored (first occurrence wins).
 */
export interface VqMentionSuggestion {readonly value:string;readonly label?:string;readonly disabled?:boolean;}
export interface VqMentionQuery {readonly trigger:string;readonly query:string;readonly start:number;readonly end:number;}
/** A free-text field with caller-owned mention suggestions and caret-local insertion. */
@Component({selector:'vq-mention',changeDetection:CD.OnPush,imports:[VqTooltipDirective,PickerPanelOverlay],
providers:[{provide:NG_VALUE_ACCESSOR,multi:true,useExisting:forwardRef(()=>VqMention)},{provide:NG_VALIDATORS,multi:true,useExisting:forwardRef(()=>VqMention)}],
styles:[field,`
.vq-mention-options{display:grid;gap:4px}
.vq-mention-options [role=option]{min-height:var(--_vq-size);overflow-wrap:anywhere;cursor:pointer}
.vq-mention-options [aria-disabled=true]{opacity:.5;cursor:not-allowed}
.vq-mention-options [aria-selected=true]{background:var(--wash);outline:2px solid var(--vq-focus,var(--a));outline-offset:-2px}
.vq-mention-text{resize:vertical;min-height:5rem;max-width:100%;width:100%;box-sizing:border-box}
`],
template:`
<section #root (focusout)="leave($event,root)">
 @if(label()){<label [attr.for]="editorId()">{{label()}}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</label>}
 <div #anchor class="vq-frame vq-inline-feedback">
 <textarea #editor class="vq-mention-text" [class]="controlClass()+' vq-mention-text'" [id]="editorId()" [attr.rows]="safeRows()" [attr.aria-label]="accessibleName()" [attr.aria-labelledby]="ariaLabelledBy()||null"
 [attr.aria-describedby]="descriptionIds()" [attr.aria-invalid]="effectiveInvalid()||null" [attr.aria-busy]="fieldPending()||loading()||null" aria-autocomplete="list" [attr.aria-controls]="expanded()?listboxId():null" [attr.aria-activedescendant]="activeIndex()<0?null:optionId(activeIndex())"
 [placeholder]="placeholder()" [disabled]="off()" [readOnly]="isReadonly()" [required]="required()" [tabIndex]="effectiveTabIndex()" [value]="current()||''"
 (input)="edit(editor,$event)" (compositionstart)="composing=true" (compositionend)="finish(editor,$event)" (keyup)="caret(editor,$event)" (click)="caret(editor,$event)" (focus)="caret(editor,$event)" (keydown)="keys($event,editor)"></textarea>
 ${fieldAffixes}
 </div>
 @if(expanded()){
 <div class="vq-panel" [vqPanelAnchor]="anchor">
 @if(loading()){<small role="status">{{loadingText()}}</small>}@else if(loadError()){<small role="alert">{{loadError()}}</small>}@else if(!matches().length){<small role="status">{{emptyText()}}</small>}
 <div class="vq-list vq-mention-options" role="listbox" [id]="listboxId()" [attr.aria-label]="suggestionLabel()">
 @if(!loading()&&!loadError()){@for(item of matches();track item.value;let i=$index){<div class="vq-option" role="option" [id]="optionId(i)" [attr.aria-disabled]="item.disabled||null" [attr.aria-selected]="activeIndex()===i" (pointerdown)="$event.preventDefault()" (mousedown)="$event.preventDefault()" (click)="pick(item,editor)">{{item.label||item.value}}</div>}}
 </div></div>}
 ${fieldMessages}
</section>`})
export class VqMention extends VqControl<string> implements FormValueControl<string>{
 value=model('');placeholder=input('');inputId=input('');rows=input(3);triggers=input<readonly string[]>(['@']);suggestions=input<readonly VqMentionSuggestion[]>([]);filterMode=input<'local'|'external'>('local');appendSpace=input(true);loading=input(false);loadingText=input('Loading suggestions…');loadError=input('');emptyText=input('No suggestions');suggestionLabel=input('Mention suggestions');
 queryChange=output<VqMentionQuery>();suggestionSelected=output<VqMentionSuggestion>();
 readonly query=signal<VqMentionQuery|null>(null);private readonly querySnapshot=signal('');readonly active=signal<string|null>(null);composing=false;
 readonly editorId=computed(()=>this.inputId()||this.feedbackId('mention'));readonly listboxId=computed(()=>this.editorId()+'-list');
 readonly safeRows=computed(()=>Math.max(2,Math.min(20,Math.trunc(Number.isFinite(this.rows())?this.rows():3))));
 readonly expanded=computed(()=>!!this.query()&&this.querySnapshot()===(this.current()??'')&&!this.blocked());
 readonly matches=computed(()=>{const q=this.query()?.query.toLowerCase()??'';const seen=new Set<string>();return this.suggestions().filter(x=>!!x.value&&!/\s/.test(x.value)&&!seen.has(x.value)&&!!seen.add(x.value)&&(this.filterMode()==='external'||x.value.toLowerCase().includes(q)||(x.label??'').toLowerCase().includes(q)));});
 readonly activeIndex=computed(()=>this.expanded()&&!this.loading()&&!this.loadError()?this.matches().findIndex(x=>x.value===this.active()&&!x.disabled):-1);
 protected binding(){return this.value;}
 optionId(i:number){return this.listboxId()+'-'+i;}
 private token(editor:HTMLTextAreaElement):VqMentionQuery|null{
   const end=editor.selectionStart??0;if(end!==editor.selectionEnd)return null;
   const before=editor.value.slice(0,end),triggers=this.triggers().filter(t=>t.length===1&&!/\s/.test(t));
   for(let i=before.length-1;i>=0;i--){const char=before[i];if(/\s/.test(char))break;if(triggers.includes(char)&&(i===0||/\s|[(\[{]/.test(before[i-1]))){let stop=end;while(stop<editor.value.length&&!/\s|[,.!?;:()\[\]{}]/.test(editor.value[stop])&&!triggers.includes(editor.value[stop]))stop++;return {trigger:char,query:before.slice(i+1),start:i,end:stop};}}
   return null;
 }
 private update(editor:HTMLTextAreaElement){if(this.blocked()||this.composing)return;const next=this.token(editor),prior=this.query();this.querySnapshot.set(this.current()??'');if(!next){this.close();return;}if(!prior||prior.query!==next.query||prior.start!==next.start||prior.trigger!==next.trigger){this.active.set(null);this.query.set(next);this.queryChange.emit(next);}else if(prior.end!==next.end)this.query.set(next);}
 edit(editor:HTMLTextAreaElement,event:Event){if(this.blocked()||this.composing||(event as InputEvent).isComposing)return;this.commitNative(editor,editor.value);this.update(editor);}
 finish(editor:HTMLTextAreaElement,event:Event){this.composing=false;this.edit(editor,event);}
 caret(editor:HTMLTextAreaElement,event:Event){if(event.type==='keyup'&&!['ArrowLeft','ArrowRight','Home','End'].includes((event as KeyboardEvent).key))return;this.update(editor);}
 close(){this.query.set(null);this.active.set(null);}
 leave(event:FocusEvent,root:HTMLElement){if(!root.contains(event.relatedTarget as Node|null)){this.close();this.blur();}}
 pick(item:VqMentionSuggestion,editor:HTMLTextAreaElement){
   const q=this.query();if(!q||!this.expanded()||this.blocked()||this.loading()||this.loadError()||item.disabled||!this.matches().includes(item))return;
   const before=this.current()??'',insert=q.trigger+item.value+(this.appendSpace()&&!/^\s/.test(before.slice(q.end))?' ':''),proposed=before.slice(0,q.start)+insert+before.slice(q.end);
   this.close();this.commitNative(editor,proposed);
   if(this.current()===proposed){editor.value=proposed;const caret=q.start+insert.length;editor.setSelectionRange(caret,caret);this.suggestionSelected.emit(item);}
   editor.focus();
 }
 keys(event:KeyboardEvent,editor:HTMLTextAreaElement){
   if(this.blocked()||this.composing||event.isComposing)return;
   if(event.key==='Escape'&&this.consumeEscape(event,this.expanded())){this.close();return;}
   if(!this.expanded())return;
   if(event.key==='Enter'&&this.activeIndex()>=0){event.preventDefault();this.pick(this.matches()[this.activeIndex()],editor);return;}
   if(event.key==='ArrowDown'||event.key==='ArrowUp'){const enabled=this.matches().filter(x=>!x.disabled);if(!enabled.length||this.loading()||this.loadError())return;event.preventDefault();const i=enabled.findIndex(x=>x.value===this.active());const step=event.key==='ArrowDown'?1:-1;this.active.set(enabled[(i<0?(step>0?0:enabled.length-1):(i+step+enabled.length)%enabled.length)].value);}
 }
}

export interface VqAutocompleteSuggestion {
  readonly value: string;
  readonly label?: string;
  readonly disabled?: boolean;
  readonly group?:string;readonly description?:string;readonly icon?:string;
}

export interface VqAutocompleteOptionContext {$implicit:VqAutocompleteSuggestion;active:boolean;query:string;}
const autocompleteIds = new WeakMap<Document, number>();
function nextAutocompleteId(): string {
  const document = inject(DOCUMENT);
  const n = (autocompleteIds.get(document) ?? 0) + 1;
  autocompleteIds.set(document, n);
  return inject(APP_ID) + '-vq-autocomplete-' + n;
}

@Component({
  selector: 'vq-autocomplete',
  changeDetection: CD.OnPush,
  imports: [VqTooltipDirective, PickerPanelOverlay,VqIcon,NgTemplateOutlet],
  providers: [{ provide: NG_VALUE_ACCESSOR, multi: true, useExisting: forwardRef(() => VqAutocomplete) }, { provide: NG_VALIDATORS, multi: true, useExisting: forwardRef(() => VqAutocomplete) }],
  styles: [field, `
    .vq-autocomplete-options{display:grid;gap:var(--vq-option-gap,4px)} .vq-autocomplete-group{display:grid;gap:var(--vq-option-gap,4px)} .vq-autocomplete-group-label{padding-inline:.5rem;font-size:.8rem;font-weight:650} .vq-autocomplete-option-copy{display:grid;flex:1;text-align:start;min-width:0;overflow-wrap:anywhere} .vq-autocomplete-option-copy small{opacity:.8}
    .vq-autocomplete-options .vq-option{min-height:var(--_vq-size);white-space:normal;overflow-wrap:anywhere;cursor:pointer}
    .vq-autocomplete-options .vq-option[aria-disabled=true]{cursor:not-allowed;opacity:.6}
    .vq-autocomplete-options .vq-option[aria-selected=true],
    .vq-autocomplete-options .vq-option:not([aria-disabled=true]):hover{background-color:var(--wash);color:var(--vq-accent-text,light-dark(var(--a),color-mix(in srgb,var(--a) 35%,white)))}
    .vq-autocomplete-options .vq-option[data-active=true]{outline:2px solid var(--vq-focus,var(--a));outline-offset:-2px}
    .vq-autocomplete-status{margin:.25rem .5rem}
    .vq-autocomplete-clear{font-size:1.25rem}
    @media(forced-colors:active){.vq-autocomplete-options .vq-option[data-active=true]{outline-color:Highlight}}
  `],
  template: `<section #root (focusout)="exitGroup($event,root)">
    @if(label()){<label [attr.for]="comboboxId()">{{ label() }}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</label>}
    <div class="vq-frame" #anchor>
      @if(prefixIcon()){<span class="vq-affix" aria-hidden="true">{{prefixIcon()}}</span>}
      <input #e type="text" role="combobox" aria-autocomplete="list" aria-haspopup="listbox"
        [id]="comboboxId()" [class]="controlClass()" [attr.aria-label]="accessibleName()"
        [attr.aria-labelledby]="ariaLabelledBy() || null"
        [attr.aria-description]="statusDescription()"
        [attr.aria-describedby]="descriptionIds()"
        [attr.aria-busy]="fieldPending() || null"
        [attr.aria-invalid]="effectiveInvalid() || null"
        [attr.aria-expanded]="isExpanded()"
        [attr.aria-controls]="isExpanded() ? listboxId() : null"
        [attr.aria-activedescendant]="activeId()"
        [placeholder]="placeholder()" [attr.autocomplete]="autocomplete()"
        [value]="current() ?? ''" [disabled]="off()" [readOnly]="isReadonly()"
        [required]="required()" [tabIndex]="effectiveTabIndex()"
        (focus)="openOnFocus() ? show() : null"
        (blur)="close()"
        (click)="show()"
        (compositionstart)="startComposition()" (input)="typeText(e, $event)"
        (compositionend)="finishComposition(e, $event)"
        (keydown)="key($event)" />
      @if(clearable() && current()){
        <button type="button" class="vq-suffix vq-autocomplete-clear" [disabled]="blocked()"
          [attr.aria-label]="clearLabel()" [tabIndex]="effectiveTabIndex()"
          (mousedown)="$event.preventDefault()" (click)="clear(e)">×</button>
      }
      @if(suffixIcon()){<span class="vq-affix" aria-hidden="true">{{suffixIcon()}}</span>}
${fieldAffixes}
    </div>
    @if(isExpanded()){
      <div class="vq-panel" [class]="panelClass()" [vqPanelAnchor]="anchor" [vqPanelWidth]="panelWidth()">
        @if(waiting()){<small class="vq-autocomplete-status" role="status">{{loadingText()}}</small>}
        @else if(loadError()){<small class="vq-autocomplete-status" role="alert">{{loadError()}}</small>}
        @else if(!matches().length){<small class="vq-autocomplete-status" role="status">{{emptyText()}}</small>}
        <div role="listbox" [id]="listboxId()" class="vq-list vq-autocomplete-options"
          [attr.aria-label]="(accessibleName() || 'Autocomplete') + ' suggestions'" [attr.aria-busy]="waiting() || null"
          [style.gap]="optionGap()">
          @if(!waiting() && !loadError()){
            @for(group of groups();track group.key){<div class="vq-autocomplete-group" [attr.role]="group.label?'group':null" [attr.aria-label]="group.label||null">@if(group.label){<span class="vq-autocomplete-group-label" aria-hidden="true">{{group.label}}</span>} @for(entry of group.entries;track entry.item.value){@let item=entry.item;@let i=entry.index;
              <div role="option" [id]="optionId(i)" [attr.aria-label]="(item.label??item.value)+(item.description?', '+item.description:'')" class="vq-option" [class]="optionClass()"
                [attr.aria-disabled]="item.disabled || null" [attr.aria-selected]="activeIndex() === i"
                [attr.data-active]="activeIndex() === i" (mousedown)="$event.preventDefault()"
                (click)="pick(item)">
                @if(optionTemplate();as tpl){<ng-container [ngTemplateOutlet]="tpl" [ngTemplateOutletContext]="{$implicit:item,active:activeIndex()===i,query:current()??''}"/>}@else{@if(item.icon){<vq-icon [name]="item.icon"/>}<span class="vq-autocomplete-option-copy">{{item.label??item.value}}@if(item.description){<small>{{item.description}}</small>}</span>}
              </div>
            }</div>}
          }
        </div>
      </div>
    }
    ${fieldMessages}
  </section>`,
})
export class VqAutocomplete extends VqControl<string> implements FormValueControl<string> {
  inputId = input('');
  placeholder = input('');
  autocomplete = input('off');
  value = model<string>('');
  suggestions = input<readonly VqAutocompleteSuggestion[]>([]);
  filterMode = input<'local' | 'external'>('local');
  openOnFocus = input(true);
  minQueryLength = input(0);
  loading = input(false);
  resultQuery=input<string>();
  requireSelection=input(false);
  selectionErrorText=input("Choose a matching suggestion.");
  selectionValidator=input<(value:string)=>boolean>();
  optionTemplate=input<TemplateRef<VqAutocompleteOptionContext>>();
  private acceptedValue=signal<string|null>(null);
  waiting=computed(()=>this.loading()||(this.filterMode()==='external'&&this.resultQuery()!==undefined&&this.resultQuery()!==this.current()));
  groups=computed(()=>{const groups:{key:number;label:string;entries:{item:VqAutocompleteSuggestion;index:number}[]}[]=[];for(const [index,item] of this.matches().entries()){const label=item.group??'',last=groups.at(-1);if(last&&last.label===label)last.entries.push({item,index});else groups.push({key:index,label,entries:[{item,index}]});}return groups;});
  protected override validationIssue(value:string):VqValidationIssue|null{
    const base=super.validationIssue(value);if(base||!value||!this.requireSelection())return base;
    const allowed=this.selectionValidator()?.(value)??false;
    const trusted=this.waiting()?undefined:this.suggestions().find(item=>item.value===value);
    const known=!!trusted&&!trusted.disabled,blocked=trusted?.disabled===true;
    return !blocked&&(allowed||known||this.acceptedValue()===value)?null:issue('pattern',this.selectionErrorText());
  }
  override ngOnChanges(changes:SimpleChanges){super.ngOnChanges(changes);if(changes['requireSelection']||changes['suggestions']||changes['selectionValidator']||changes['selectionErrorText']||changes['resultQuery']||changes['loading']||changes['filterMode'])this.refreshValidation();}

  loadError = input('');
  loadingText = input('Loading suggestions…');
  emptyText = input('No suggestions');
  clearable = input(true);
  clearLabel = input('Clear text');
  prefixIcon = input('');
  suffixIcon = input('');
  panelWidth = input<number>();
  panelClass = input('');
  optionClass = input('');
  optionGap = input<string | undefined, string | undefined>(undefined, { transform: cssWidth });

  /** Accepted user input/clear only; programmatic writes and a selection do not emit it. */
  queryChange = output<string>();
  /** Accepted user selection only, retaining the caller's original suggestion. */
  suggestionSelected = output<VqAutocompleteSuggestion>();
  expandedChange = output<boolean>();

  protected binding() { return this.value; }
  private defaultId = nextAutocompleteId();
  comboboxId = computed(() => {
    const id = this.inputId().trim();
    return id && !/\s/.test(id) ? id : this.defaultId;
  });
  listboxId = computed(() => this.comboboxId() + '-listbox');
  optionId(index: number) { return this.listboxId() + '-option-' + index; }
  private thresholdMet = computed(() => {
    const threshold = this.minQueryLength();
    return (this.current() ?? '').length >= (Number.isFinite(threshold) ? Math.max(0, Math.ceil(threshold)) : 0);
  });
  expanded = linkedSignal({
    source: () => this.blocked() || !this.thresholdMet(),
    computation: () => false,
  });
  isExpanded = computed(() => this.expanded() && !this.blocked() && this.thresholdMet());
  matches = computed(() => {
    const q = (this.current() ?? '').toLowerCase();
    const seen = new Set<string>();
    return this.waiting()?[]:this.suggestions().filter(item => {
      if (seen.has(item.value)) return false;
      seen.add(item.value);
      return this.filterMode() === 'external' || !q ||
        item.value.toLowerCase().includes(q) || (item.label ?? '').toLowerCase().includes(q)||(item.description??'').toLowerCase().includes(q)||(item.group??'').toLowerCase().includes(q);
    });
  });
  private activeValue = signal<string | null>(null);
  private composing = false;
  activeIndex = computed(() => {
    if (!this.isExpanded() || this.waiting() || !!this.loadError() || this.activeValue() == null) return -1;
    return this.matches().findIndex(item => item.value === this.activeValue() && !item.disabled);
  });
  activeId = computed(() => this.activeIndex() < 0 ? null : this.optionId(this.activeIndex()));
  private element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  // Never let a stale option remain active when the dropdown is reopened.
  show() {
    if (this.blocked() || !this.thresholdMet() || this.isExpanded()) return;
    this.activeValue.set(null);
    this.expanded.set(true);
    this.expandedChange.emit(true);
  }
  close() {
    if (this.expanded()) {
      this.expanded.set(false);
      this.expandedChange.emit(false);
    }
    this.activeValue.set(null);
  }
  exitGroup(event: FocusEvent, group: HTMLElement) {
    if (!group.contains(event.relatedTarget as Node | null)) {
      this.close();
      this.blur();
    }
  }
  startComposition() { this.composing = true; this.activeValue.set(null); }
  finishComposition(element: HTMLInputElement, event: Event) {
    this.composing = false;
    this.typeText(element, event);
  }
  typeText(element: HTMLInputElement, event: Event) {
    if (this.composing || (event as InputEvent).isComposing || this.blocked()) return;
    this.activeValue.set(null);
    const before = this.current();
    const wasExpanded = this.isExpanded();
    if (element.value !== before) this.commitNative(element, element.value);
    if (!Object.is(before, this.current())) {this.acceptedValue.set(null);this.refreshValidation();this.queryChange.emit(this.current() ?? '');}
    if (this.thresholdMet()) this.show();
    else if (wasExpanded) { this.expanded.set(false); this.expandedChange.emit(false); }
  }
  clear(element: HTMLInputElement) {
    if (this.blocked()) return;
    element.focus();
    const before = this.current(), wasExpanded = this.isExpanded();
    this.activeValue.set(null);
    this.commitNative(element, '');
    // commitNative reconciles rollback; otherwise explicitly clear the real input.
    element.value = this.current() ?? '';
    if (!Object.is(before, this.current())) {this.acceptedValue.set(null);this.refreshValidation();this.queryChange.emit(this.current() ?? '');}
    if (this.thresholdMet()) this.show();
    else if (wasExpanded) { this.expanded.set(false); this.expandedChange.emit(false); }
  }
  pick(item: VqAutocompleteSuggestion) {
    if (!this.isExpanded() || this.waiting() || this.loadError() || item.disabled || this.blocked() || this.composing || !this.matches().includes(item)) return;
    this.close();
    this.commit(item.value);
    if (this.current() === item.value) {this.acceptedValue.set(item.value);this.refreshValidation();this.suggestionSelected.emit(item);}
  }
  key(event: KeyboardEvent) {
    if (this.blocked() || this.composing || event.isComposing || event.keyCode === 229) return;
    if (event.key === 'Escape' && this.consumeEscape(event, this.isExpanded())) {
      this.close();
      return;
    }
    if (event.key === 'Enter' && this.activeIndex() >= 0) {
      event.preventDefault();
      event.stopPropagation();
      this.pick(this.matches()[this.activeIndex()]);
      return;
    }
    const arrow = event.key === 'ArrowDown' || event.key === 'ArrowUp';
    const endpoint = (event.key === 'Home' || event.key === 'End') && this.activeIndex() >= 0;
    // Home/End are ordinary text editing keys until list navigation has started.
    // Modifier keys always retain normal editable-text behavior.
    if (!(arrow || endpoint) || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || !this.thresholdMet()) return;
    event.preventDefault();
    if (!this.isExpanded()) this.show();
    if (this.waiting() || this.loadError()) return;
    const enabled = this.matches().filter(item => !item.disabled);
    if (!enabled.length) return;
    const index = enabled.findIndex(item => item.value === this.activeValue());
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? enabled.length - 1
      : event.key === 'ArrowDown' ? Math.min(enabled.length - 1, index + 1)
      : index < 0 ? enabled.length - 1 : Math.max(0, index - 1);
    this.activeValue.set(enabled[next].value);
    // No focus shift: active descendant is kept in view after Angular renders
    // the panel/ARIA update. Resolve the still-current ID rather than capturing
    // an index that could be replaced by asynchronous suggestions.
    const win = this.element.ownerDocument.defaultView;
    win?.requestAnimationFrame(() => {
      const id = this.activeId();
      if (id) this.element.ownerDocument.getElementById(id)?.scrollIntoView({ block:'nearest' });
    });
  }
}

export * from './extras';
export type VqButtonSize = "small" | "medium" | "large";
export type VqButtonShape = "default" | "pill" | "square";

export * from './enterprise';

export * from './tree';
export * from './display';
export * from './layout';

export * from './calendar';

export * from './contextual';

@Component({
 selector:'vq-rate', changeDetection:CD.OnPush,
 imports:[VqTooltipDirective],
 providers:[{provide:NG_VALUE_ACCESSOR,multi:true,useExisting:forwardRef(()=>VqRate)},{provide:NG_VALIDATORS,multi:true,useExisting:forwardRef(()=>VqRate)}],
 host:{'[attr.data-density]':'density()'},
 styles:[field,`
:host{display:block;max-inline-size:100%;vertical-align:middle}
.vq-inline-feedback{display:flex;align-items:center;gap:.35rem;min-inline-size:0}
.rating[aria-invalid=true]{outline:2px solid var(--vq-error-color,light-dark(#a92328,#ffb0b2));outline-offset:2px}
.rating{display:grid;grid-template-columns:repeat(var(--_count),minmax(0,1fr));max-inline-size:100%;inline-size:calc(var(--_count) * var(--vq-rate-target,var(--_vq-target)));gap:0;outline-offset:4px;border-radius:var(--r,4px);cursor:pointer;touch-action:manipulation}
.rating:focus-visible{outline:2px solid var(--vq-focus,var(--a,#5848d4))}
.rating[aria-disabled=true]{opacity:.58;cursor:not-allowed}
.rating[aria-readonly=true]{cursor:default}
.star{display:grid;place-items:center;position:relative;min-inline-size:0;block-size:var(--vq-control-height,var(--vq-rate-target,var(--_vq-target)));user-select:none;font-size:var(--vq-rate-size,1.5rem);line-height:1;container-type:inline-size}
.glyph{position:relative;display:inline-block;color:var(--vq-rate-empty,light-dark(#6b7280,#9ca3af));font-size:min(var(--vq-rate-size,1.5rem),100cqi);max-inline-size:100%;white-space:nowrap}
.fill{position:absolute;inset:0;overflow:hidden;inline-size:var(--_fill);color:var(--vq-rate-fill,light-dark(#925100,#f3bd55));white-space:nowrap;pointer-events:none}
.label{display:block;font-size:var(--_vq-font);margin-block-end:.25rem}
@media(pointer:coarse){.star{min-block-size:44px}}
`],
 template:`
 <div #group (focusout)="leave($event,group)">@if(label()){<span class="label">{{label()}}@if(required()){<span class="vq-required-mark" aria-hidden="true"> *</span>}</span>}<div class="vq-inline-feedback">
 <div class="rating" [class]="controlClass()" role="slider" [attr.tabindex]="off() ? -1 : effectiveTabIndex()" [attr.aria-label]="accessibleName() || 'Rating'" [attr.aria-labelledby]="ariaLabelledBy() || null" [attr.aria-describedby]="descriptionIds()" [attr.aria-description]="statusDescription()" [attr.aria-invalid]="effectiveInvalid() || null" [attr.aria-busy]="fieldPending() || null"
 [attr.aria-valuemin]="0" [attr.aria-valuemax]="maxRating()" [attr.aria-valuenow]="rendered()" [attr.aria-valuetext]="valueText()"
 [attr.aria-disabled]="off()" [attr.aria-readonly]="isReadonly()" [style.--_count]="maxRating()"
 (keydown)="key($event)" (pointerleave)="clearHover()" (focus)="focused.emit($event)" (blur)="blurred.emit($event)">
 @for(star of stars();track star){<span class="star" aria-hidden="true" [attr.title]="tooltips()[star - 1] || null"
 (pointermove)="preview($event,star)" (click)="choose($event,star)">
 <span class="glyph">{{character()}}<span class="fill" [style.--_fill]="fill(star)">{{character()}}</span></span></span>}
 </div>${fieldAffixes}</div>${fieldMessages}</div>`
})
export class VqRate extends VqControl<number> implements FormValueControl<number> {
 value = model(0); count = input(5); allowHalf = input(false); allowClear = input(true);
 character = input('★'); tooltips = input<readonly string[]>([]);
 focused = output<FocusEvent>(); blurred = output<FocusEvent>(); hoverChange = output<number|null>();
 private readonly element=inject<ElementRef<HTMLElement>>(ElementRef);
 private readonly hover=signal<number|null>(null);
 readonly maxRating=computed(()=>Number.isFinite(this.count())?Math.max(1,Math.min(20,Math.trunc(this.count()))):5);
 readonly step=computed(()=>this.allowHalf()?.5:1);
 readonly rendered=computed(()=>this.normalize(this.current()));
 readonly stars=computed(()=>Array.from({length:this.maxRating()},(_,i)=>i+1));
 readonly valueText=computed(()=>{const v=this.rendered();return v===0?'Not rated':v+' of '+this.maxRating()+(this.tooltips()[Math.ceil(v)-1]?', '+this.tooltips()[Math.ceil(v)-1]:'')});
 private normalize(value:number){return Number.isFinite(value)?Math.max(0,Math.min(this.maxRating(),Math.round(value/this.step())*this.step())):0}
 private rtl(){return this.element.nativeElement.ownerDocument.defaultView?.getComputedStyle(this.element.nativeElement).direction==='rtl'}
 fill(star:number){const value=this.blocked()?this.rendered():(this.hover()??this.rendered());return Math.max(0,Math.min(1,value-star+1))*100+'%'}
 private fromPointer(event:MouseEvent,star:number){if(!this.allowHalf())return star;const target=event.currentTarget as HTMLElement;const r=target.getBoundingClientRect();const frac=(event.clientX-r.left)/Math.max(1,r.width);return ((this.rtl()?frac>.5:frac<.5)?star-.5:star)}
 protected binding(){return this.value}
 protected override validationIssue(value:number):VqValidationIssue|null {
   if(this.required()&&(value==null||value===0))return issue('required','Choose a rating.');
   return super.validationIssue(value) ?? numericConstraint(value,0,this.maxRating(),this.step());
 }
 protected override showPristineIssue(){return this.current()!=null&&this.current()!==0;}
 override ngOnChanges(changes:SimpleChanges){super.ngOnChanges(changes);if('count' in changes||'allowHalf' in changes)this.refreshValidation()}
 override writeValue(value:number){super.writeValue(value);this.hover.set(null)}
 override reset(){super.reset();this.hover.set(null)}
 override focus(options?:FocusOptions){if(!this.off())this.element.nativeElement.querySelector<HTMLElement>('.rating')?.focus(options)}
 // Zero is a valid externally written unrated sentinel, including form reset.
 // All user commits go through this gate; a non-clearable rating cannot
 // transition to zero through pointer, Home or repeated decrement keys.
 private accept(value:number){
   if(this.blocked())return;
   const normalized=this.normalize(value);
   // Decrementing an externally supplied zero is a no-op, not an increase.
   if(!this.allowClear()&&normalized===0&&this.rendered()===0)return;
   const next=Math.max(this.allowClear()?0:this.step(),normalized);
   if(!Object.is(next,this.current()))super.commit(next);
 }
 preview(event:PointerEvent,star:number){if(this.blocked()||event.pointerType==='touch')return;const next=this.fromPointer(event,star);if(this.hover()!==next){this.hover.set(next);this.hoverChange.emit(next)}}
 clearHover(){if(this.hover()!==null){this.hover.set(null);this.hoverChange.emit(null)}}
 choose(event:MouseEvent,star:number){if(this.blocked())return;const next=this.fromPointer(event,star);(this.element.nativeElement.querySelector('.rating') as HTMLElement)?.focus();this.accept(this.allowClear()&&next===this.rendered()?0:next)}
 key(event:KeyboardEvent){if(this.blocked()){this.preventReadonlyKey(event);return;}let next:number;switch(event.key){case 'ArrowRight':next=this.rendered()+(this.rtl()?-1:1)*this.step();break;case 'ArrowLeft':next=this.rendered()+(this.rtl()?1:-1)*this.step();break;case 'ArrowUp':next=this.rendered()+this.step();break;case 'ArrowDown':next=this.rendered()-this.step();break;case 'Home':next=this.allowClear()?0:this.step();break;case 'End':next=this.maxRating();break;case 'Delete':case 'Backspace':event.preventDefault();if(!this.allowClear())return;next=0;break;default:return}event.preventDefault();this.clearHover();this.accept(next)}
}


export * from "./feedback-display";
export * from "./bottom-sheet";

export * from './tree-select';

export * from './operations';

export * from "./icon";

export * from "./form-field";

export * from "./sort";

export * from "./notice";

export * from "./harness";

export * from "./overlay";
export * from "./virtual";

export * from "./splitter";

export * from "./navigation";

export * from "./floating";

export * from "./carousel";

export * from "./image-preview";

export * from "./utility-display";
