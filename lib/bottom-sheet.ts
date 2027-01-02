import { ChangeDetectionStrategy as CD, Component, ElementRef, input, model, output, viewChild } from '@angular/core';
import { controlDensity } from './density';
import { ModalLayer } from './modal-layer';

function size(value: string): string {
  const v=value.trim();
  return v && /^[#A-Za-z0-9._%+\-*/(),\s]+$/.test(v) && !/(?:url|image|expression)\s*\(/i.test(v) &&
    (typeof CSS==='undefined'||CSS.supports('width',v)) ? v : '';
}

/** Bottom-attached modal sheet with application-owned content and async state. */
@Component({
  selector:'vq-bottom-sheet',changeDetection:CD.OnPush,
  styles:[controlDensity,`
    :host{display:inline-block;max-width:100%;color:var(--vq-text,inherit);--a:var(--vq-accent,#5344ce)}
    *{box-sizing:border-box}
    button{font:inherit;font-size:var(--_vq-font);cursor:pointer;color:inherit;background:var(--vq-surface,Canvas);
      border:1px solid var(--vq-border,#9598ad);border-radius:var(--vq-radius,8px);padding:var(--_vq-block-pad) var(--_vq-inline-pad);
      min-height:var(--_vq-size);min-width:var(--_vq-target)}
    button:focus-visible{outline:2px solid var(--vq-focus,var(--a));outline-offset:2px}button:disabled{opacity:.5;cursor:default}
    button.vq-sheet-confirm{background:var(--a);color:var(--vq-on-accent,white);border-color:var(--a)}
    dialog.vq-bottom-sheet{position:fixed;inset:auto 0 0;margin:0 auto;max-width:100%;width:min(var(--vq-sheet-width,36rem),100%);
      max-height:min(var(--vq-sheet-max-height,85dvh),100dvh);padding:0;border:1px solid var(--vq-border,#9598ad);
      border-bottom:0;border-radius:var(--vq-sheet-radius,1rem) var(--vq-sheet-radius,1rem) 0 0;
      background:var(--vq-surface,Canvas);color:var(--vq-text,CanvasText);box-shadow:0 -8px 36px #0003}
    dialog[open]{display:flex;flex-direction:column}dialog::backdrop{background:var(--vq-backdrop,#0007)}
    header,footer{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap;padding:1rem}
    header{border-bottom:1px solid var(--vq-border,#9598ad)}header h2{font-size:1rem;flex:1;min-width:0;margin:0;overflow-wrap:anywhere}
    header button{margin-inline-start:auto;flex:none}
    .vq-sheet-body{overflow:auto;min-height:0;padding:1rem;overscroll-behavior:contain;overflow-wrap:anywhere}
    footer{justify-content:flex-end;border-top:1px solid var(--vq-border,#9598ad);padding-bottom:max(1rem,env(safe-area-inset-bottom))}
    dialog:not(:has(footer)) .vq-sheet-body{padding-bottom:max(1rem,env(safe-area-inset-bottom))}
    @media(forced-colors:active){dialog,button{border:1px solid CanvasText}}
  `],
  host:{'[attr.data-density]':'density()','[style.--vq-sheet-width]':'width() || null','[style.--vq-sheet-max-height]':'maxHeight() || null'},
  template:`@if(showTrigger()){<button type="button" [disabled]="disabled() || pending()" aria-haspopup="dialog" [attr.aria-expanded]="visible()" (click)="layer.show()">{{trigger()}}</button>}
    <dialog #box class="vq-bottom-sheet" [attr.aria-label]="ariaLabel() || title() || 'Bottom sheet'" [attr.aria-busy]="pending() || null"
      (submit)="layer.submit($event,box)" (close)="layer.nativeClosed(box)" (cancel)="layer.cancel($event)" (pointerdown)="layer.rememberBackdrop($event,box)" (click)="layer.backdrop($event,box)">
      <header>@if(title()){<h2>{{title()}}</h2>}<ng-content select="[vqHeader]"/>
        <button type="button" [attr.aria-label]="closeLabel()" [disabled]="pending()" (click)="layer.requestClose()">×</button>
      </header>
      <section class="vq-sheet-body"><ng-content/>@if(pending()){<p role="status">{{pendingLabel()}}</p>}</section>
      @if(showFooter()){<footer><ng-content select="[vqFooter]"/><button type="button" [disabled]="pending()" (click)="layer.requestClose()">{{closeLabel()}}</button>
        @if(confirmLabel()){<button type="button" class="vq-sheet-confirm" [disabled]="pending() || confirmDisabled()" (click)="confirm()">{{confirmLabel()}}</button>}
      </footer>}
    </dialog>`
})
export class VqBottomSheet {
  trigger=input('Open sheet');
  title=input('');
  ariaLabel=input('');
  visible=model(false);
  showTrigger=input(true);
  disabled=input(false);
  density=input<'compact'|'regular'|'large'>('regular');
  width=input('',{transform:size});
  maxHeight=input('',{transform:size});
  escapeCloses=input(true);
  backdropCloses=input(true);
  showFooter=input(false);
  closeLabel=input('Close');
  confirmLabel=input('');
  confirmDisabled=input(false);
  closeOnConfirm=input(true);
  pending=input(false);
  pendingLabel=input('Working…');
  opened=output<void>();
  closed=output<void>();
  confirmed=output<void>();
  private readonly boxRef=viewChild<ElementRef<HTMLDialogElement>>('box');
  readonly layer=new ModalLayer(this.boxRef,this);
  confirm(){
    if(!this.visible()||this.pending()||this.confirmDisabled())return;
    if(this.closeOnConfirm())this.layer.requestClose();
    else this.layer.focusPanel();
    this.confirmed.emit();
  }
}
