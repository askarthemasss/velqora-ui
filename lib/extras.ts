import {ChangeDetectionStrategy as CD, Component, input, model, output, signal, computed, TemplateRef, OnDestroy, effect} from '@angular/core';
import {NgTemplateOutlet} from '@angular/common';

const common=`
:host{display:block;--accent:var(--vq-accent,#5848d4);--paper:var(--vq-surface,Canvas);--edge:var(--vq-border,#cdd1e0);--wash:color-mix(in srgb,var(--accent) 10%,var(--paper));--radius:var(--vq-radius,10px);color:inherit;line-height:1.55}
*,*:before,*:after{box-sizing:border-box}
button{font:inherit;color:inherit;font-size:.94em;font-weight:550;padding:.65em .95em;border:0;background:transparent;border-radius:var(--radius);cursor:pointer}
button:hover:enabled{background:var(--wash)}
button:disabled{opacity:.45;cursor:default}
button:focus-visible,[tabindex]:focus-visible{outline:2px solid var(--vq-focus,var(--accent));outline-offset:-2px}
.vq-primary,.vq-primary:hover:enabled{background:var(--accent);color:var(--vq-on-accent,white)}
.vq-content{padding:1.15em .5em;overflow-wrap:anywhere}
`;
let uid=0;
@Component({selector:'vq-tooltip',changeDetection:CD.OnPush,
 styles:[common,`
 :host{display:inline-block;position:relative;max-width:100%}
 .vq-help{background:var(--wash);color:inherit;text-decoration:underline dotted;text-underline-offset:4px}
 .vq-tip{display:block;position:absolute;inset-inline-start:0;bottom:100%;width:max-content;max-width:min(16rem,80vw);padding:.5rem .8rem;background:var(--vq-tip-bg,#202136);color:var(--vq-tip-text,#fff);font-size:.85rem;border-radius:8px;z-index:5;box-shadow:0 4px 18px #17193026;overflow-wrap:anywhere}
 .below{bottom:auto;top:100%}.vq-tip[hidden]{display:none}
 `],
 template:`<span class="vq-tip-root" (mouseenter)="hover.set(true);dismissed.set(false)" (mouseleave)="hover.set(false)" (keydown.escape)="dismissed.set(true)">
 <button type="button" class="vq-help" [attr.aria-describedby]="id" (focus)="focus.set(true);dismissed.set(false)" (blur)="focus.set(false)" (click)="dismissed.set(false);$any($event.target).closest('button').focus()"><ng-content/></button>
 <span [id]="id" role="tooltip" class="vq-tip" [class.below]="position()==='bottom'" [hidden]="dismissed()||(!focus()&&!hover())">{{text()}}</span></span>`})
export class VqTooltip{
 readonly id='vq-tip-'+uid++;
 text=input.required<string>();position=input<'top'|'bottom'>('top');
 hover=signal(false);focus=signal(false);dismissed=signal(false);
}
