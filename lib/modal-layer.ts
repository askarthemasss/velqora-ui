import { afterRenderEffect, ElementRef, ModelSignal, OutputEmitterRef, Signal, untracked } from '@angular/core';

interface ModalOptions {
  visible: ModelSignal<boolean>;
  disabled: Signal<boolean>;
  pending: Signal<boolean>;
  opened: OutputEmitterRef<void>;
  closed: OutputEmitterRef<void>;
  escapeCloses: Signal<boolean>;
  backdropCloses: Signal<boolean>;
  closeOnDisable?: boolean;
  modal?:Signal<boolean>;
  preserveFocusOnOpen?:Signal<boolean>;
}

/** Shared native dialog lifecycle. Keep the dialog in the owning component so
 * Angular projection, native modal inertness, top-layer nesting and styles survive.
 * Reconcile only actual transitions; stale native close events never close a newly
 * reopened dialog or emit another event. */
export class ModalLayer {
  private active = false;
  private activeModal=true;
  private opener: HTMLElement | null = null;
  private backdropStart = false;

  constructor(private readonly ref: Signal<ElementRef<HTMLDialogElement> | undefined>, private readonly options: ModalOptions) {
    afterRenderEffect(() => {
      const box = this.ref()?.nativeElement;
      const visible = options.visible(), disabled = options.disabled(),modal=options.modal?.()??true;
      if (!box || !box.isConnected) return;
      untracked(() => {
        if (visible && (!disabled || (this.active && !options.closeOnDisable))) {
          const changingMode=box.open&&this.active&&this.activeModal!==modal;
          if(changingMode){const focused=box.ownerDocument.activeElement as HTMLElement|null;box.close();if(this.openNative(box,modal)){this.activeModal=modal;if(focused?.isConnected&&(box.contains(focused)||!modal))focused.focus({preventScroll:true});}}
          else if(!box.open){const focused=box.ownerDocument.activeElement;this.opener=focused&&'focus' in focused?focused as HTMLElement:null;if(this.openNative(box,modal)){this.active=true;this.activeModal=modal;if(!modal&&options.preserveFocusOnOpen?.()&&this.opener?.isConnected)this.opener.focus({preventScroll:true});options.opened.emit();}}
        } else {
          if (box.open) box.close();
          if (options.visible()) options.visible.set(false);
          this.finish(box);
        }
      });
    });
  }

  private openNative(box:HTMLDialogElement,modal:boolean):boolean{if(modal&&typeof box.showModal==='function'){box.showModal();return true;}if(!modal&&typeof box.show==='function'){box.show();return true;}return false;}
  show() {
    if (!this.options.disabled() && !this.options.pending()) this.options.visible.set(true);
  }
  /** Explicit user close respects pending; external visible=false always works. */
  requestClose() {
    if (!this.options.pending()) this.options.visible.set(false);
  }
  nativeClosed(box: HTMLDialogElement) {
    // close events are queued. If another caller already reopened the dialog,
    // the event is stale and must not reset the new request.
    if (box.open || !this.active) return;
    this.options.visible.set(false);
    this.finish(box);
  }
  cancel(event: Event) {
    event.preventDefault();
    if (this.options.escapeCloses()) this.requestClose();
  }
  submit(event: SubmitEvent, box: HTMLDialogElement) {
    if (!this.options.pending()) return;
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || form.closest('dialog') !== box) return;
    const submitter = event.submitter;
    const method = submitter?.getAttribute('formmethod') ?? form.method;
    if (method.toLowerCase() === 'dialog') event.preventDefault();
  }
  rememberBackdrop(event: PointerEvent, box: HTMLDialogElement) {
    this.backdropStart = this.options.modal?.()!==false&&this.outside(event,box);
  }
  backdrop(event: MouseEvent, box: HTMLDialogElement) {
    const start = this.backdropStart;
    this.backdropStart = false;
    if (start && this.options.modal?.()!==false && this.options.backdropCloses() && this.outside(event,box)) this.requestClose();
  }
  focusPanel() { this.ref()?.nativeElement.focus({preventScroll:true}); }
  private outside(event: MouseEvent,box:HTMLDialogElement) {
    if (event.target!==box) return false;
    const r=box.getBoundingClientRect();
    return event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom;
  }
  private finish(box: HTMLDialogElement) {
    if (!this.active) return;
    this.active = false;
    const target = this.opener;
    this.opener = null;
    const doc = box.ownerDocument;
    // Native dialog handles focus restoration first; only provide fallback
    // when focus was lost, never steal focus from a newer modal or app action.
    if (target?.isConnected && (doc.activeElement===doc.body || box.contains(doc.activeElement))) target.focus({preventScroll:true});
    this.options.closed.emit();
  }
}
