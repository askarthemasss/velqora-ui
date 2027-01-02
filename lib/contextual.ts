import {
  afterRenderEffect, ChangeDetectionStrategy as CD, Component, computed, Directive, ElementRef,
  inject, input, model, NgZone, output, untracked, viewChild,
} from '@angular/core';
import { controlDensity } from './density';
import { placeTooltip, type VqTooltipPosition } from './tooltip-position';

export type VqContextualDismissReason = 'trigger' | 'outside' | 'escape' | 'focusout' | 'close' | 'confirm' | 'cancel';

const contextualStyles = controlDensity + `
:host{display:inline-block;position:relative;max-width:100%;color:inherit;
  --_accent:var(--vq-accent,#5344ce);--_surface:var(--vq-surface,Canvas);
  --_edge:var(--vq-border,#a0a8b6);--_radius:var(--vq-radius,9px)}
:host([data-density=compact]){--_vq-density-height:2rem}
*{box-sizing:border-box}
button{font:inherit;font-size:var(--_vq-font);color:inherit;font-weight:550;
  min-height:var(--_vq-size);min-width:var(--_vq-target);padding:var(--_vq-block-pad) var(--_vq-inline-pad);
  background:transparent;border:1px solid var(--_edge);border-radius:var(--_radius);cursor:pointer;overflow-wrap:anywhere}
button:hover:enabled{background:color-mix(in srgb,var(--_accent) 9%,var(--_surface))}
button:focus-visible,.vq-context-panel:focus-visible{outline:2px solid var(--vq-focus,var(--_accent));outline-offset:-2px}
button:disabled{cursor:default;opacity:.55}
button.vq-confirm{background:var(--_accent);border-color:var(--_accent);color:var(--vq-on-accent,white)}
button.vq-confirm[data-danger=true]{background:var(--vq-danger,#a9223a);border-color:var(--vq-danger,#a9223a);color:var(--vq-on-danger,white)}
.vq-context-panel{position:fixed;display:block;inset:auto;margin:0;z-index:var(--vq-contextual-z,1001);
  padding:var(--vq-contextual-padding,.85rem);max-width:min(var(--vq-contextual-width,22rem),calc(100vw - 12px));
  min-width:0;width:max-content;overflow:auto;overscroll-behavior:contain;border:1px solid var(--_edge);
  border-radius:var(--_radius);background:var(--_surface);color:var(--vq-text,inherit);
  box-shadow:var(--vq-shadow,0 8px 25px #18204730);font:inherit;line-height:1.5;overflow-wrap:anywhere}
.vq-context-panel::backdrop{background:transparent}
.vq-context-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:.5rem;margin-bottom:.5rem}
.vq-context-heading>strong{min-width:0}
.vq-context-close{border:0;flex:none;min-height:var(--_vq-target);padding:0 .35rem}
.vq-context-text{margin:.25rem 0;white-space:pre-wrap}
.vq-context-actions{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:.5rem;margin-top:.9rem}
.vq-context-error{color:var(--vq-error-text,light-dark(#a9253c,#ff97a9));margin:.5rem 0 0}
.vq-context-pending{margin:.5rem 0 0;font-size:.875rem}
@media(forced-colors:active){button,.vq-context-panel{border:1px solid CanvasText}}
`;
let nextId = 0;

/** Owns a non-modal connected layer while retaining its original DOM ancestry.
 * Native manual popovers keep the layer above a native dialog and clipping ancestors.
 */
@Directive()
abstract class VqContextualLayer {
  trigger = input('More information');
  title = input('');
  message = input('');
  ariaLabel = input('');
  position = input<VqTooltipPosition>('bottom');
  visible = model(false);
  disabled = input(false);
  closeOnOutside = input(true);
  closeOnEscape = input(true);
  closeOnFocusOut = input(true);
  restoreFocus = input(true);
  density = input<'compact' | 'regular' | 'large'>('regular');
  triggerClass = input('');
  panelClass = input('');
  dismissed = output<VqContextualDismissReason>();
  protected readonly panelId = 'vq-contextual-' + nextId++;
  protected readonly titleId = this.panelId + '-title';
  protected readonly messageId = this.panelId + '-message';
  protected readonly triggerRef = viewChild<ElementRef<HTMLButtonElement>>('triggerRef');
  protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');
  protected readonly opened = computed(() => this.visible() && !this.disabled());
  protected blocked(): boolean { return false; }
  private readonly owner = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private suppressRestore = false;

  constructor() {
    afterRenderEffect((cleanup) => {
      const anchor = this.triggerRef()?.nativeElement;
      const panel = this.panelRef()?.nativeElement;
      const doc = anchor?.ownerDocument;
      const win = doc?.defaultView;
      if (!this.opened() || !anchor || !panel || !doc || !win) return;
      this.suppressRestore = false;
      if (typeof panel.showPopover === 'function') {
        panel.setAttribute('popover','manual');
        try { panel.showPopover(); } catch { panel.removeAttribute('popover'); }
      }
      const pointer = (event: PointerEvent) => {
        if (event.composedPath().includes(this.owner.nativeElement)) return;
        this.zone.run(() => {
          if (this.closeOnOutside()) this.dismiss('outside');
        });
      };
      let focusedInPanel = false;
      const focus = (event: FocusEvent) => { focusedInPanel = panel.contains(event.target as Node); };
      let frame = 0;
      let disposed = false;
      const align = () => {
        if (disposed) return;
        panel.style.visibility = placeTooltip(anchor,panel,this.position()) ? '' : 'hidden';
        frame = win.requestAnimationFrame(align);
      };
      this.zone.runOutsideAngular(() => {
        doc.addEventListener('pointerdown',pointer,true);
        doc.addEventListener('focusin',focus,true);
        untracked(align);
      });
      // Focus the explicit safe action (cancel) or the panel itself, rather
      // than activating an action or stealing focus from a later navigation.
      const initial = panel.querySelector<HTMLElement>('[data-vq-initial-focus]:not([disabled])');
      (initial || panel).focus({preventScroll:true});
      cleanup(() => {
        disposed = true;
        win.cancelAnimationFrame(frame);
        doc.removeEventListener('pointerdown',pointer,true);
        doc.removeEventListener('focusin',focus,true);
        const restore = untracked(() => this.restoreFocus()) &&
          !this.suppressRestore && focusedInPanel;
        if (panel.hasAttribute('popover')) {
          try { panel.hidePopover(); } catch {}
          panel.removeAttribute('popover');
        }
        if (restore && anchor.isConnected && !anchor.disabled) anchor.focus({preventScroll:true});
      });
    });
  }
  toggle() {
    if (this.disabled() || this.blocked()) return;
    if (this.opened()) this.dismiss('trigger');
    else this.visible.set(true);
  }
  dismiss(reason: VqContextualDismissReason) {
    if (!this.opened() || this.blocked()) return;
    this.suppressRestore = reason === 'outside' || reason === 'focusout';
    const anchor=this.triggerRef()?.nativeElement, panel=this.panelRef()?.nativeElement;
    if (!this.suppressRestore && this.restoreFocus() && anchor && panel?.contains(anchor.ownerDocument.activeElement))
      anchor.focus({preventScroll:true});
    this.visible.set(false);
    this.dismissed.emit(reason);
  }
  escape(event: Event) {
    if (!this.opened() || event.defaultPrevented) return;
    // Even during a pending confirmation, Escape must not close an ancestor
    // dialog accidentally. An explicit external visible=false still works.
    event.preventDefault();
    event.stopPropagation();
    if (this.closeOnEscape()) this.dismiss('escape');
  }
  focusOut(event: FocusEvent) {
    const target = event.relatedTarget as Node|null;
    if (target && !this.owner.nativeElement.contains(target) && this.closeOnFocusOut())
      this.dismiss('focusout');
  }
}

const triggerTemplate = `<button #triggerRef type="button" class="vq-context-trigger" [class]="triggerClass()"
  [disabled]="disabled()" [attr.aria-disabled]="blocked() || null"
  [attr.aria-label]="ariaLabel() || null" aria-haspopup="dialog"
  [attr.aria-expanded]="opened()" [attr.aria-controls]="opened() ? panelId : null" (click)="toggle()">{{trigger()}}</button>`;

@Component({
  selector:'vq-popover',
  changeDetection:CD.OnPush,
  styles:[contextualStyles],
  host:{'[attr.data-density]':'density()', '(keydown.escape)':'escape($event)', '(focusout)':'focusOut($event)'},
  template: `${triggerTemplate}
    @if(opened()){
      <section #panelRef tabindex="-1" [id]="panelId" role="dialog" class="vq-context-panel" [class]="panelClass()"
        [attr.aria-labelledby]="title() ? titleId : null" [attr.aria-label]="title() ? null : (ariaLabel() || trigger())"
        [attr.aria-describedby]="message() ? messageId : null">
        @if(title() || showClose()){
          <div class="vq-context-heading">
            @if(title()){<strong [id]="titleId">{{title()}}</strong>}
            @if(showClose()){<button type="button" class="vq-context-close" [attr.aria-label]="closeLabel()" (click)="dismiss('close')">×</button>}
          </div>
        }
        @if(message()){<p class="vq-context-text" [id]="messageId">{{message()}}</p>}
        <ng-content/>
      </section>
    }`
})
export class VqPopover extends VqContextualLayer {
  showClose = input(true);
  closeLabel = input('Close popover');
}

@Component({
  selector:'vq-popconfirm',
  changeDetection:CD.OnPush,
  styles:[contextualStyles],
  host:{'[attr.data-density]':'density()', '(keydown.escape)':'escape($event)', '(focusout)':'focusOut($event)'},
  template: `${triggerTemplate}
    @if(opened()){
      <section #panelRef tabindex="-1" [id]="panelId" role="dialog" class="vq-context-panel" [class]="panelClass()"
        [attr.aria-labelledby]="title() ? titleId : null" [attr.aria-label]="title() ? null : (ariaLabel() || trigger())"
        [attr.aria-describedby]="message() ? messageId : null" [attr.aria-busy]="pending() || null">
        @if(title()){<div class="vq-context-heading"><strong [id]="titleId">{{title()}}</strong></div>}
        @if(message()){<p class="vq-context-text" [id]="messageId">{{message()}}</p>}
        @if(errorMessage()){<p role="alert" class="vq-context-error">{{errorMessage()}}</p>}
        @if(pending()){<p role="status" class="vq-context-pending">{{pendingLabel()}}</p>}
        <div class="vq-context-actions">
          <button data-vq-initial-focus type="button" [disabled]="pending()" (click)="cancel()">{{cancelLabel()}}</button>
          <button type="button" class="vq-confirm" [attr.data-danger]="danger()" [disabled]="pending() || confirmDisabled()"
            (click)="confirm()">{{confirmLabel()}}</button>
        </div>
      </section>
    }`
})
export class VqPopconfirm extends VqContextualLayer {
  override trigger = input('Confirm action');
  override title = input('Are you sure?');
  cancelLabel = input('Cancel');
  confirmLabel = input('Confirm');
  confirmDisabled = input(false);
  danger = input(false);
  pending = input(false);
  pendingLabel = input('Working…');
  errorMessage = input('');
  closeOnConfirm = input(true);
  confirmed = output<void>();
  cancelled = output<void>();
  protected override blocked(): boolean { return this.pending(); }
  confirm() {
    if (!this.opened() || this.pending() || this.confirmDisabled()) return;
    // Close before emission by default so a synchronous pending update does
    // not accidentally keep the layer open. Async callers set false.
    if (this.closeOnConfirm()) this.dismiss('confirm');
    else this.panelRef()?.nativeElement.focus({preventScroll:true});
    this.confirmed.emit();
  }
  cancel() {
    if (!this.opened() || this.pending()) return;
    this.dismiss('cancel');
    this.cancelled.emit();
  }
}
