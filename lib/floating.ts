import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, model, output, viewChild } from '@angular/core';
import {VqIcon} from './icon';

export interface VqFloatAction {id:string;label:string;icon?:string;disabled?:boolean;}
/** A logical fixed/contained command stack, no navigation, network, or global scroll side effects. */
@Component({selector:'vq-float-button',imports:[VqIcon],changeDetection:ChangeDetectionStrategy.OnPush,
 host:{'[attr.data-position]':'position()','[attr.data-side]':'side()','[style.--vq-float-offset]':'safeOffset()+"px"'},
 styles:[`
 :host{display:block;position:fixed;inset-block-end:max(var(--vq-float-offset,16px),env(safe-area-inset-bottom,0px));inset-inline-end:max(var(--vq-float-offset,16px),env(safe-area-inset-right,0px));z-index:var(--vq-float-z,20);max-inline-size:calc(100% - 2rem);max-block-size:calc(100dvh - max(var(--vq-float-offset,16px),env(safe-area-inset-bottom,0px)) - env(safe-area-inset-top,0px) - 8px)}
 :host([data-position=fixed]:dir(rtl)){inset-inline-end:max(var(--vq-float-offset,16px),env(safe-area-inset-left,0px))}
 :host([data-position=absolute]){position:absolute;inset-block-end:var(--vq-float-offset,16px);inset-inline-end:var(--vq-float-offset,16px);max-block-size:calc(100% - var(--vq-float-offset,16px) - 8px)}
 :host([data-position=inline]){position:static;max-block-size:none}
 :host([data-side=start]){inset-inline-start:var(--vq-float-offset,16px);inset-inline-end:auto}
 :host([data-position=fixed][data-side=start]:dir(ltr)){inset-inline-start:max(var(--vq-float-offset,16px),env(safe-area-inset-left,0px))}
 :host([data-position=fixed][data-side=start]:dir(rtl)){inset-inline-start:max(var(--vq-float-offset,16px),env(safe-area-inset-right,0px));inset-inline-end:auto}
 .vq-float-group{display:flex;flex-direction:column;align-items:flex-end;gap:.5rem;max-block-size:inherit}
 :host([data-side=start]) .vq-float-group{align-items:flex-start}
 .vq-float-actions{display:flex;flex-direction:column;align-items:inherit;gap:.5rem;min-block-size:0;overflow:auto;padding:3px;box-sizing:border-box}
 .vq-float-actions button{flex:none}
 button{display:inline-flex;align-items:center;justify-content:center;gap:.4rem;border-radius:999px;border:1px solid var(--vq-border,#9b9aaf);background:var(--vq-surface,Canvas);color:inherit;padding:.35rem .75rem;min-inline-size:44px;min-block-size:44px;box-shadow:0 4px 12px #0002;cursor:pointer}
 button:disabled{opacity:.5;cursor:not-allowed}button:focus-visible{outline:2px solid var(--vq-focus,#5344ce);outline-offset:2px}
 button[data-main=true]{background:var(--vq-accent,#5344ce);color:var(--vq-on-accent,white)}
 `],
 template:`
 <div class="vq-float-group" [attr.aria-label]="ariaLabel()" role="group" (keydown.escape)="dismiss($event)">
  @if(expanded()&&uniqueActions().length){<div class="vq-float-actions"> @for(action of uniqueActions();track action.id){<button [disabled]="disabled()||action.disabled===true" type="button" (click)="choose(action)">@if(action.icon){<vq-icon [name]="action.icon"/>}{{action.label}}</button>} </div> }
  @if(backToTop()){<button type="button" [disabled]="disabled()" (click)="scrollTop()" [attr.aria-label]="backToTopLabel()"><vq-icon name="up"/>{{backToTopLabel()}}</button>}
  <button #trigger data-main="true" type="button" [disabled]="disabled()" [attr.aria-expanded]="uniqueActions().length?expanded():null" [attr.aria-label]="label()" (click)="main($event)"><vq-icon [name]="expanded()&&uniqueActions().length?'close':icon()"/>@if(showLabel()){ {{label()}} }</button>
 </div>
 `})
export class VqFloatButton{
 label=input('Actions');icon=input('plus');ariaLabel=input('Floating actions');showLabel=input(false);disabled=input(false);
 position=input<'fixed'|'absolute'|'inline'>('fixed');side=input<'start'|'end'>('end');offset=input(16);expanded=model(false);
 actions=input<readonly VqFloatAction[]>([]);backToTop=input(false);backToTopLabel=input('Back to top');scrollContainer=input<HTMLElement|null>(null);activated=output<string|null>();
 closeOnAction=input(true);safeOffset=computed(()=>Math.max(0,Math.min(96,Number.isFinite(this.offset())?this.offset():16)));
 uniqueActions=computed(()=>{const seen=new Set<string>();return this.actions().filter(a=>!!a.id&&!seen.has(a.id)&&!!seen.add(a.id));});
 private trigger=viewChild<ElementRef<HTMLButtonElement>>('trigger');private host=inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
 main(event:MouseEvent){if(this.disabled())return;if(!this.uniqueActions().length){this.activated.emit(null);return;}this.expanded.update(v=>!v);if(this.expanded()&&event.detail===0)this.host.ownerDocument.defaultView?.requestAnimationFrame(()=>{if(this.expanded()&&this.host.ownerDocument.activeElement===this.trigger()?.nativeElement)this.host.querySelector<HTMLButtonElement>(' .vq-float-actions button:not(:disabled)')?.focus();});}
 choose(action:VqFloatAction){if(this.disabled()||action.disabled)return;this.activated.emit(action.id);if(this.closeOnAction()){this.expanded.set(false);this.trigger()?.nativeElement.focus();}}
 dismiss(event:Event){if(this.expanded()&&!event.defaultPrevented){event.preventDefault();event.stopPropagation();this.expanded.set(false);this.trigger()?.nativeElement.focus();}}
 scrollTop(){if(this.disabled())return;const win=this.host.ownerDocument.defaultView;if(!win)return;const behavior=win.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';(this.scrollContainer()??win).scrollTo({top:0,behavior});}
}
