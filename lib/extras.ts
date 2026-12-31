import {
  ChangeDetectionStrategy as CD,
  Component,
  input,
  model,
  output,
  signal,
  computed,
  TemplateRef,
  OnDestroy,
  effect,
  afterRenderEffect,
  ElementRef,
  NgZone,
  inject,
  viewChild,
} from "@angular/core";
import { NgTemplateOutlet } from "@angular/common";
import { controlDensity } from "./density";

const common = controlDensity + `
:host{display:block;--accent:var(--vq-accent,#5848d4);--paper:var(--vq-surface,Canvas);--edge:var(--vq-border,#cdd1e0);--wash:color-mix(in srgb,var(--accent) 10%,var(--paper));--radius:var(--vq-radius,10px);color:inherit;line-height:1.55}
*,*:before,*:after{box-sizing:border-box}
button{font:inherit;color:inherit;font-size:var(--_vq-font);font-weight:550;min-height:var(--_vq-size);min-width:var(--_vq-target);padding:var(--vq-extra-button-padding,var(--_vq-block-pad) var(--_vq-inline-pad));border:0;background:transparent;border-radius:var(--radius);cursor:pointer}
button:hover:enabled{background:var(--wash)}
button:disabled{opacity:.45;cursor:default}
button:focus-visible,[tabindex]:focus-visible{outline:2px solid var(--vq-focus,var(--accent));outline-offset:-2px}
.vq-primary,.vq-primary:hover:enabled{background:var(--accent);color:var(--vq-on-accent,white)}
.vq-content{padding:var(--vq-panel-padding,1.15em .5em);overflow-wrap:anywhere}
`;
let uid = 0;
@Component({
  selector: "vq-tooltip",
  host: { "(keydown.escape)": "escapeFocused($event)", "(document:keydown.escape)": "escape()" },
  changeDetection: CD.OnPush,
  styles: [
    common,
    `
      :host {
        display: inline-block;
        position: relative;
        max-width: 100%;
      }
      .vq-help {
        background: var(--wash);
        color: inherit;
        text-decoration: underline dotted;
        text-underline-offset: 4px;
      }
      .vq-tip {
        display: block;
        position: fixed;
        inset: auto;
        margin: 0;
        border: 0;
        overflow-y: auto;
        width: max-content;
        max-width: min(var(--vq-tip-width,16rem), calc(100vw - 12px));
        padding: var(--vq-tip-padding,0.5rem 0.8rem);
        background: var(--vq-tip-bg, #202136);
        color: var(--vq-tip-text, #fff);
        font-size: 0.85rem;
        border-radius: var(--vq-tip-radius,8px);
        z-index: var(--vq-tip-z,5);
        box-shadow: 0 4px 18px #17193026;
        overflow-wrap: anywhere;
      }
      .vq-tip[hidden] {
        display: none;
      }
    `,
  ],
  template: `<span
    class="vq-tip-root"
    (mouseenter)="!disabled() && hover.set(true); !focus() && dismissed.set(false)"
    (mouseleave)="hover.set(false)"

  >
    <button
      #trigger
      type="button"
      class="vq-help"
      [attr.aria-describedby]="disabled() ? null : id"
      [attr.aria-label]="ariaLabel() || null"
      [disabled]="disabled()"
      (focus)="focus.set(true); dismissed.set(false)"
      (blur)="focus.set(false)"
      (click)="
        dismissed.set(false); $any($event.target).closest('button').focus()
      "
    >
      @if(icon()) { <b aria-hidden="true">{{icon()}}</b> }<ng-content />
    </button>
    <span
      #tip
      [id]="id"
      role="tooltip"
      class="vq-tip"
      [hidden]="!visible()"
      >{{ text() }}</span
    ></span
  >`,
})
export class VqTooltip {
  readonly id = "vq-tip-" + uid++;
  text = input.required<string>();
  ariaLabel = input("");
  icon = input("");
  disabled = input(false);
  position = input<"top" | "bottom">("top");
  hover = signal(false);
  focus = signal(false);
  dismissed = signal(false);
  private readonly zone = inject(NgZone);
  private readonly trigger = viewChild<ElementRef<HTMLButtonElement>>("trigger");
  private readonly tip = viewChild<ElementRef<HTMLSpanElement>>("tip");
  readonly visible = computed(() => !this.disabled() && !this.dismissed() && (this.focus() || this.hover()));
  constructor() {
    // A top-layer popover escapes scrolling or clipping ancestors. Keep the
    // tooltip in the component's DOM so its styling tokens and description ID
    // work unchanged, even when hosted inside a native dialog.
    afterRenderEffect((cleanup) => {
      const trigger = this.trigger()?.nativeElement, tip = this.tip()?.nativeElement;
      const side = this.position(), win = trigger?.ownerDocument.defaultView;
      if (!trigger || !tip || !win || !this.visible()) return;
      if (typeof tip.showPopover === "function") {
        tip.setAttribute("popover", "manual");
        try { tip.showPopover(); } catch { tip.removeAttribute("popover"); }
      }
      let frame = 0;
      const align = () => {
        const viewport = win.visualViewport;
        const left = viewport?.offsetLeft ?? 0, top = viewport?.offsetTop ?? 0;
        const right = left + (viewport?.width ?? trigger.ownerDocument.documentElement.clientWidth);
        const bottom = top + (viewport?.height ?? trigger.ownerDocument.documentElement.clientHeight);
        const edge = 6, anchor = trigger.getBoundingClientRect();
        tip.style.visibility = anchor.bottom < top || anchor.top > bottom || anchor.right < left || anchor.left > right
          ? "hidden" : "";
        tip.style.width = "max-content";
        if (tip.getBoundingClientRect().width > right - left - 2 * edge)
          tip.style.width = Math.max(0, right - left - 2 * edge) + "px";
        tip.style.maxHeight = Math.max(0, bottom - top - 2 * edge) + "px";
        const bounds = tip.getBoundingClientRect();
        const above = anchor.top - top, below = bottom - anchor.bottom;
        const preferTop = side === "top";
        const onTop = preferTop ? above >= bounds.height + edge || above >= below
          : below < bounds.height + edge && above > below;
        const x = anchor.left + (anchor.width - bounds.width) / 2;
        const y = onTop ? anchor.top - bounds.height : anchor.bottom;
        tip.style.left = Math.max(left + edge, Math.min(x, right - bounds.width - edge)) + "px";
        tip.style.top = Math.max(top + edge, Math.min(y, bottom - bounds.height - edge)) + "px";
        frame = win.requestAnimationFrame(align);
      };
      this.zone.runOutsideAngular(align);
      cleanup(() => {
        win.cancelAnimationFrame(frame);
        tip.style.visibility = "";
        if (tip.hasAttribute("popover")) {
          try { tip.hidePopover(); } catch {}
          tip.removeAttribute("popover");
        }
      });
    });
  }
  escapeFocused(event: Event) {
    if (this.focus() && this.visible()) {
      this.dismissed.set(true);
      // A tooltip inside a dialog or dropdown is the innermost layer. The
      // first Escape dismisses only the tooltip and leaves keyboard focus.
      if (!event.defaultPrevented) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
  }
  escape() {
    if(this.hover() || this.focus()) this.dismissed.set(true);
  }
}

export interface VqPanel {
  label: string;
  content: string | TemplateRef<unknown>;
  disabled?: boolean;
  icon?: string;
  tooltip?: string;
}
function activeIndex(items: readonly VqPanel[], index: number) {
  return items[index] && !items[index].disabled
    ? index
    : items.findIndex((i) => !i.disabled);
}
const panel = `@if(items()[active()];as item){@if(asTemplate(item.content);as t){<ng-container [ngTemplateOutlet]="t"/>}@else{ {{item.content}} }}`;
function asTemplate(value: VqPanel["content"]) {
  return typeof value === "string" ? null : value;
}

@Component({
  selector: "vq-tabs",
  imports: [NgTemplateOutlet],
  changeDetection: CD.OnPush,
  styles: [
    common,
    `
      .vq-tabs {
        display: flex;
        flex-wrap: wrap;
        border-bottom: 1px solid var(--edge);
        gap: var(--vq-tab-gap,4px);
      }
      .vq-tabs.vertical { flex-direction:column; align-items:stretch; border-bottom:0; border-inline-start:1px solid var(--edge); }
      .vq-tabs.vertical .vq-tab { text-align:start; }
      .vq-tabs.vertical .vq-tab[aria-selected="true"] { box-shadow:inset 3px 0 var(--accent); border-radius:var(--radius); }
      .vq-tab[aria-selected="true"] {
        color: var(--vq-accent-text,light-dark(var(--accent),color-mix(in srgb,var(--accent) 35%,white)));
        box-shadow: inset 0 -3px var(--accent);
        border-radius: var(--radius) var(--radius) 0 0;
      }
      .pill {
        background: var(--wash);
        padding: 4px;
        border-radius: var(--radius);
        border: none;
      }
      .pill .vq-tab[aria-selected="true"] {
        background: var(--paper);
        box-shadow: 0 2px 5px #17193016;
        border-radius: var(--radius);
      }
    `,
  ],
  template:
    `<div role="tablist" #list class="vq-tabs" [class.pill]="variant()==='pill'" [class.vertical]="orientation()==='vertical'" [attr.aria-orientation]="orientation()" [attr.aria-label]="label()" (keydown)="move($event,list)">
@for(item of items();track $index){<button class="vq-tab" type="button" role="tab" [attr.aria-selected]="active()===$index" [tabIndex]="active()===$index?0:-1" [id]="id+'-'+$index" [attr.aria-controls]="id" [disabled]="item.disabled" [attr.title]="item.tooltip || null" (click)="selected.set($index)">@if(item.icon){<b aria-hidden="true">{{item.icon}} </b>}{{item.label}}</button>}
</div>
@if(active()>=0){<section role="tabpanel" class="vq-content" tabindex="0" [id]="id" [attr.aria-labelledby]="id+'-'+active()">` +
    panel +
    `</section>}`,
})
export class VqTabs {
  readonly id = "vq-tabs-" + uid++;
  asTemplate = asTemplate;
  items = input.required<readonly VqPanel[]>();
  selected = model(0);
  label = input("Tabs");
  orientation = input<"horizontal" | "vertical">("horizontal");
  variant: import("@angular/core").InputSignal<VqTabVariant> = input<VqTabVariant>("line");
  active = computed(() => activeIndex(this.items(), this.selected()));
  // Report the same effective index to the bound model as the visible panel.
  private readonly reconcile = effect(() => {
    const index = this.active();
    if (this.selected() !== index) this.selected.set(index);
  });
  move(e: KeyboardEvent, root: HTMLElement) {
    const tabs = Array.from(
      root.querySelectorAll<HTMLButtonElement>("button:enabled"),
    );
    const vertical = this.orientation() === "vertical";
    const rtl = root.ownerDocument.defaultView?.getComputedStyle(root).direction === "rtl";
    const backward = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    const forward = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    if (!tabs.length || ![backward, forward, "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const i = tabs.indexOf(e.target as HTMLButtonElement);
    const next =
      tabs[
        e.key === "Home"
          ? 0
          : e.key === "End"
            ? tabs.length - 1
            : (i + (e.key === backward ? -1 : 1) + tabs.length) % tabs.length
      ];
    next.focus();
    next.click();
  }
}

@Component({
  selector: "vq-stepper",
  changeDetection: CD.OnPush,
  imports: [NgTemplateOutlet],
  styles: [
    common,
    `
      .vq-steps {
        display: flex;
        flex-wrap: wrap;
        gap: var(--vq-step-gap,6px);
        padding: 0;
        margin: 0;
        list-style: none;
      }
      .vq-steps button {
        display: flex;
        align-items: center;
        gap: 0.4em;
        padding: var(--_vq-block-pad) var(--_vq-inline-pad);
      }
      .vq-steps b {
        display: grid;
        place-items: center;
        width: 1.8em;
        height: 1.8em;
        border-radius: 50%;
        background: var(--wash);
        font-size: 0.85em;
      }
      [aria-current="step"] b {
        color: var(--vq-on-accent, white);
        background: var(--accent);
      }
      footer {
        display: flex;
        justify-content: space-between;
        gap: 0.5em;
        border-top: 1px solid var(--edge);
        padding-top: 0.85em;
      }
    `,
  ],
  template:
    `<ol class="vq-steps" [attr.aria-label]="label()">
@for(item of items();track $index){<li><button type="button" [disabled]="item.disabled||($index>active()&&(linear()||blocked()))" [attr.aria-current]="active()===$index?'step':null" (click)="step.set($index)" [attr.title]="item.tooltip || null">@if(item.icon || showNumbers()){<b aria-hidden="true">{{item.icon || ($index+1)}}</b>}{{item.label}}</button></li>}
</ol>@if(active()>=0){<section class="vq-content" aria-live="polite">` +
    panel +
    `</section>
@if(showNavigation()){<footer><button type="button" [disabled]="before()<0" (click)="step.set(before())">{{backLabel()}}</button>
<button type="button" class="vq-primary" [disabled]="blocked()" (click)="advance()">{{after()<0?finishLabel():nextLabel()}}</button></footer>}}`,
})
export class VqStepper {
  asTemplate = asTemplate;
  items = input.required<readonly VqPanel[]>();
  step = model(0);
  linear = input(true);
  blocked = input(false);
  finished = output<void>();
  label = input("Steps");
  nextLabel = input("Next");
  backLabel = input("Back");
  finishLabel = input("Finish");
  showNumbers = input(true);
  showNavigation = input(true);
  active = computed(() => activeIndex(this.items(), this.step()));
  // Report the same effective index to the bound model as the visible panel.
  private readonly reconcile = effect(() => {
    const index = this.active();
    if (this.step() !== index) this.step.set(index);
  });
  before = computed(() =>
    this.items()
      .slice(0, this.active())
      .map((x) => !x.disabled)
      .lastIndexOf(true),
  );
  after = computed(() =>
    this.items().findIndex((x, i) => !x.disabled && i > this.active()),
  );
  advance() {
    if (this.blocked() || this.active() < 0) return;
    if (this.after() < 0) this.finished.emit();
    else this.step.set(this.after());
  }
}

@Component({
  selector: "vq-snack-bar",
  changeDetection: CD.OnPush,
  styles: [
    common,
    `
      .vq-live {position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
      .vq-snack {
        display: flex;
        align-items: center;
        gap: 0.55em;
        position: fixed;
        /* The translate is physical; use physical centering in LTR and RTL. */
        left: 50%;
        transform: translateX(-50%);
        bottom: max(24px, env(safe-area-inset-bottom));
        z-index: var(--vq-snack-z, 1000);
        background: var(--vq-snack-bg, #212239);
        color: var(--vq-snack-text, white);
        padding: var(--vq-snack-padding,10px 14px);
        border-radius: var(--radius);
        max-width: min(var(--vq-snack-width,100vw),calc(100vw - 28px));
        width: max-content;
        box-shadow: 0 14px 40px #11152835;
      }
      .vq-snack.top {
        bottom: auto;
        top: max(24px, env(safe-area-inset-top));
      }
      .vq-snack span {
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .vq-snack button {
        color: var(--vq-snack-action, #c8c1ff);
        padding: var(--_vq-block-pad) var(--_vq-inline-pad);
        min-height: var(--_vq-target);
      }
      .vq-snack button:hover {
        background: #ffffff1a;
      }
    `,
  ],
  template: `<span class="vq-live" role="status" aria-atomic="true">{{open() ? message() : ''}}</span>
  @if (open()) {
    <div
      class="vq-snack"
      [class.top]="position() === 'top'"
      (mouseenter)="hover.set(true)"
      (mouseleave)="hover.set(false)"
      (focusin)="remember($event)"
      (focusout)="focus.set(false)"
      (keydown.escape)="dismiss()"
    >
      <span aria-hidden="true">{{ message() }}</span>
      @if (action()) {
        <button type="button" (click)="actionPressed.emit(); dismiss()">
          {{ action() }}
        </button>
      }
      @if(showDismiss()){<button
        type="button"
        [attr.aria-label]="dismissLabel()"
        (click)="dismiss()"
      >{{dismissIcon()}}</button>}
    </div>
  }`,
})
export class VqSnackBar {
  open = model(false);
  message = input.required<string>();
  action = input("");
  dismissLabel = input("Dismiss notification");
  dismissIcon = input("×");
  showDismiss = input(true);
  duration = input(5000);
  position = input<"top" | "bottom">("bottom");
  actionPressed = output<void>();
  dismissed = output<void>();
  hover = signal(false);
  focus = signal(false);
  constructor() {
    effect((cleanup) => {
      if (!this.open()) {
        this.hover.set(false);
        this.focus.set(false);
        return;
      }
      const ms = this.duration();
      this.message();
      if (ms > 0 && !this.hover() && !this.focus()) {
        const timer = setTimeout(() => this.dismiss(), ms);
        cleanup(() => clearTimeout(timer));
      }
    });
  }
  private previous: HTMLElement | null = null;
  remember(event: FocusEvent) {
    const target=event.relatedTarget;
    if(target instanceof HTMLElement && !(event.currentTarget as HTMLElement).contains(target)) this.previous=target;
    this.focus.set(true);
  }
  dismiss() {
    if (this.open()) {
      if(this.focus() && this.previous?.isConnected) this.previous.focus({preventScroll:true});
      this.previous=null;
      this.open.set(false);
      this.dismissed.emit();
    }
  }
}
export type VqTabVariant = "line" | "pill";
