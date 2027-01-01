import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, inject, input, model, output, signal, TemplateRef } from '@angular/core';
import {NgTemplateOutlet} from '@angular/common';
import {VqIcon} from './icon';

export interface VqCarouselItem {id:string;label:string;description?:string;}
/** Controlled content carousel. No autoplay unless the caller explicitly requests it. */
@Component({selector:'vq-carousel',imports:[VqIcon,NgTemplateOutlet],changeDetection:ChangeDetectionStrategy.OnPush,
 host:{'(keydown)':'keys($event)','(mouseenter)':'hover.set(true)','(mouseleave)':'hover.set(false)','(focusin)':'focusEntered()','(focusout)':'leaving($event)'},
 styles:[`
 :host{display:grid;gap:.5rem;min-inline-size:0;max-inline-size:100%}
 .vq-carousel-panel{min-height:var(--vq-carousel-height,9rem);display:grid;align-content:center;padding:1rem;box-sizing:border-box;border:1px solid var(--vq-border,#9897ac);border-radius:var(--vq-radius,8px);background:var(--vq-surface,Canvas);overflow-wrap:anywhere}
 .vq-carousel-controls{display:flex;gap:.4rem;flex-wrap:wrap;align-items:center;justify-content:center}
 button{min-block-size:32px;min-inline-size:32px;padding:.3rem;border:1px solid var(--vq-border,#9897ac);border-radius:8px;background:var(--vq-surface,Canvas);color:inherit;cursor:pointer}button:disabled{opacity:.5;cursor:not-allowed}
 button[aria-current=true]{background:var(--vq-accent,#5344ce);color:var(--vq-on-accent,#fff)}
 button:focus-visible{outline:2px solid var(--vq-focus,#5344ce);outline-offset:2px}
 @media(pointer:coarse){button{min-block-size:44px;min-inline-size:44px}}
 `],
 template:`
 <section [attr.aria-label]="ariaLabel()" role="region" aria-roledescription="carousel">
   @if(active();as item){<article class="vq-carousel-panel" role="group" aria-roledescription="slide" [attr.aria-label]="(safeIndex()+1)+' / '+uniqueItems().length" [attr.aria-live]="running()?'off':'polite'">@if(slideTemplate();as tpl){<ng-container *ngTemplateOutlet="tpl;context:{$implicit:item,index:safeIndex()}"/>}@else{<strong>{{item.label}}</strong>@if(item.description){<p>{{item.description}}</p>}}</article>}
   @else{<div class="vq-carousel-panel" role="status">{{emptyText()}}</div>}
   <div class="vq-carousel-controls">@if(autoplay()){<button type="button" [disabled]="disabled()" [attr.aria-label]="paused()?playLabel():pauseLabel()" (pointerdown)="captureRotation()" (pointercancel)="clearRotation()" (click)="toggleRotation($event)">{{paused()?playLabel():pauseLabel()}}</button>}
    @if(showArrows()){<button type="button" [disabled]="!canMove(-1)" [attr.aria-label]="previousLabel()" (click)="move(-1)"><vq-icon name="back"/></button>}
    @if(showIndicators()){@for(item of uniqueItems();track item.id;let i=$index){<button type="button" [attr.aria-label]="item.label" [attr.aria-current]="safeIndex()===i?'true':null" [disabled]="disabled()" (click)="select(i)">{{i+1}}</button>}}
    @if(showArrows()){<button type="button" [disabled]="!canMove(1)" [attr.aria-label]="nextLabel()" (click)="move(1)"><vq-icon name="forward"/></button>}

   </div>
 </section>`})
export class VqCarousel{
 items=input<readonly VqCarouselItem[]>([]);slideTemplate=input<TemplateRef<{$implicit:VqCarouselItem;index:number}>|null>(null);index=model(0);loop=input(false);disabled=input(false);showArrows=input(true);showIndicators=input(true);
 ariaLabel=input('Featured items');emptyText=input('No slides');previousLabel=input('Previous slide');nextLabel=input('Next slide');playLabel=input('Play');pauseLabel=input('Pause');autoplay=input(false);interval=input(5000);paused=model(false);
 changed=output<number>();indexInvalidated=output<number>();readonly hover=signal(false);readonly focused=signal(false);readonly reduced=signal(false);readonly hidden=signal(false);private readonly host=inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
 uniqueItems=computed(()=>{const seen=new Set<string>();return this.items().filter(a=>!!a.id&&!seen.has(a.id)&&!!seen.add(a.id));});
 safeIndex=computed(()=>Math.max(0,Math.min(this.uniqueItems().length-1,Math.trunc(Number.isFinite(this.index())?this.index():0))));
 active=computed(()=>this.uniqueItems()[this.safeIndex()]??null);
 running=computed(()=>this.autoplay()&&!this.paused()&&!this.hover()&&!this.reduced()&&!this.hidden()&&!this.disabled()&&this.uniqueItems().length>1);
 private lastInvalid:string|null=null;private rotationIntent:boolean|null=null;
 captureRotation(){this.rotationIntent=!this.paused();}
 clearRotation(){this.rotationIntent=null;}
 toggleRotation(event:MouseEvent){const intent=event.detail>0?this.rotationIntent:null;this.clearRotation();this.paused.set(intent??!this.paused());}
 focusEntered(){if(!this.focused()&&this.autoplay())this.paused.set(true);this.focused.set(true);}
 constructor(){afterRenderEffect(()=>{const size=this.uniqueItems().length,index=this.index(),safe=this.safeIndex();const invalid=size>0&&!Object.is(index,safe);const signature=invalid?String(index)+":"+size:null;if(signature&&signature!==this.lastInvalid){this.lastInvalid=signature;this.indexInvalidated.emit(safe);}else if(!signature)this.lastInvalid=null;});afterRenderEffect(cleanup=>{const win=this.host.ownerDocument.defaultView;if(!win)return;const query=win.matchMedia('(prefers-reduced-motion: reduce)');const update=()=>this.reduced.set(query.matches);update();query.addEventListener('change',update);const doc=this.host.ownerDocument,visibility=()=>this.hidden.set(doc.hidden);visibility();doc.addEventListener('visibilitychange',visibility);cleanup(()=>{query.removeEventListener('change',update);doc.removeEventListener('visibilitychange',visibility);});});afterRenderEffect(cleanup=>{const running=this.running(),delay=Math.max(1000,Math.min(60000,Number.isFinite(this.interval())?this.interval():5000));const win=this.host.ownerDocument.defaultView;if(!running||!win)return;const timer=win.setInterval(()=>{if(!this.move(1))this.paused.set(true);},delay);cleanup(()=>win.clearInterval(timer));});}
 leaving(event:FocusEvent){if(!(event.relatedTarget&&this.host.contains(event.relatedTarget as Node)))this.focused.set(false);}
 canMove(delta:number){const n=this.uniqueItems().length,i=this.safeIndex();return !this.disabled()&&n>1&&(this.loop()||i+delta>=0&&i+delta<n);}
 select(i:number){if(this.disabled()||i<0||i>=this.uniqueItems().length||i===this.safeIndex())return false;this.index.set(i);if(this.index()===i)this.changed.emit(i);return true;}
 move(delta:number){if(!this.canMove(delta))return false;const n=this.uniqueItems().length;return this.select((this.safeIndex()+delta+n)%n);}
 keys(event:KeyboardEvent){if(event.defaultPrevented||!(event.target as Element)?.closest?.('.vq-carousel-controls')||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;const rtl=this.host.ownerDocument.defaultView?.getComputedStyle(this.host).direction==='rtl';let moved=false;if(event.key==='Home')moved=this.select(0);else if(event.key==='End')moved=this.select(this.uniqueItems().length-1);else moved=this.move(event.key===(rtl?'ArrowLeft':'ArrowRight')?1:-1);if(moved)event.preventDefault();}
}
