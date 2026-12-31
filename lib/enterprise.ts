import {
  afterNextRender, booleanAttribute, ChangeDetectionStrategy as CD,
  Component, computed, Directive, ElementRef, effect, inject,
  input, NgZone, OnDestroy, output,
} from '@angular/core';
import { controlDensity } from './density';

// Restrict component style inputs to a single typed CSS value. Color and
// geometry bindings never accept URLs or arbitrary declarations.
function cssOption(value: string | undefined, property: string): string | undefined {
  const v = value?.trim();
  if (!v || !/^[#A-Za-z0-9._%+\-*/(),\s]+$/.test(v) || /(?:url|image|expression)\s*\(/i.test(v)) return undefined;
  return typeof CSS === 'undefined' || CSS.supports(property, v) ? v : undefined;
}
const widthOption = (v: string | undefined) => cssOption(v, 'width');
const heightOption = (v: string | undefined) => cssOption(v, 'height');
const radiusOption = (v: string | undefined) => cssOption(v, 'border-radius');
const colorOption = (v: string | undefined) => cssOption(v, 'color');

export type VqSkeletonShape = 'text' | 'rect' | 'circle';

@Component({
  selector: 'vq-skeleton',
  changeDetection: CD.OnPush,
  styles: [`
    :host{display:block;max-width:100%;min-width:0}
    .vq-skeleton{display:grid;gap:var(--vq-skeleton-gap,.65rem);max-width:100%;width:var(--vq-skeleton-width,100%)}
    .vq-skeleton-line{display:block;max-width:100%;height:var(--vq-skeleton-height,.9rem);
      border-radius:var(--vq-skeleton-radius,.4rem);background-color:var(--vq-skeleton-color,color-mix(in srgb,currentColor 14%,transparent))}
    .vq-skeleton-line:last-child:not(:first-child){width:72%}
    .vq-skeleton[data-shape=rect] .vq-skeleton-line{height:var(--vq-skeleton-height,6rem)}
    .vq-skeleton[data-shape=circle]{width:var(--vq-skeleton-width,3rem)}
    .vq-skeleton[data-shape=circle] .vq-skeleton-line{height:var(--vq-skeleton-height,auto);aspect-ratio:1;border-radius:var(--vq-skeleton-radius,50%)}
    .vq-skeleton[data-animated=true] .vq-skeleton-line{animation:vq-skeleton-pulse 1.7s ease-in-out infinite}
    @keyframes vq-skeleton-pulse{50%{opacity:.52}}
    @media(prefers-reduced-motion:reduce){.vq-skeleton[data-animated=true] .vq-skeleton-line{animation:none}}
    @media(forced-colors:active){.vq-skeleton-line{border:1px solid GrayText}}
    .vq-visually-hidden{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;white-space:nowrap}
  `],
  host: {
    '[attr.role]':'decorative() ? null : "status"',
    '[attr.aria-hidden]':'decorative() ? "true" : null',
    '[style.--vq-skeleton-width]':'width() ?? null',
    '[style.--vq-skeleton-height]':'height() ?? null',
    '[style.--vq-skeleton-radius]':'radius() ?? null',
    '[style.--vq-skeleton-color]':'tone() ?? null',
  },
  template: `@if(!decorative()){<span class="vq-visually-hidden">{{label()}}</span>}
    <div class="vq-skeleton" [class]="controlClass()" [attr.data-shape]="shape()" [attr.data-animated]="animated()" aria-hidden="true">
      @for(i of placeholders();track i){<span class="vq-skeleton-line"></span>}
    </div>`,
})
export class VqSkeleton {
  shape = input<VqSkeletonShape>('text');
  lines = input(3);
  width = input<string | undefined, string | undefined>(undefined, {transform:widthOption});
  height = input<string | undefined, string | undefined>(undefined, {transform:heightOption});
  radius = input<string | undefined, string | undefined>(undefined, {transform:radiusOption});
  tone = input<string | undefined, string | undefined>(undefined, {transform:colorOption});
  animated = input(true);
  decorative = input(false);
  label = input('Loading');
  controlClass = input('');
  placeholders = computed(() => Array.from({length:this.shape()==='text' && Number.isFinite(this.lines()) ? Math.min(100, Math.max(1,Math.floor(this.lines()))) : 1},(_,i)=>i));
}

@Component({
  selector:'vq-empty',
  changeDetection:CD.OnPush,
  styles:[controlDensity + `
    :host{display:block;min-width:0;max-width:100%;font:inherit;color:inherit}
    .vq-empty{display:grid;gap:var(--vq-empty-gap,.75rem);justify-items:center;text-align:center;padding:var(--vq-empty-padding,1.5rem 1rem);
      box-sizing:border-box;overflow-wrap:anywhere}
    .vq-empty[data-align=start]{justify-items:start;text-align:start}
    .vq-empty-icon{display:grid;place-items:center;background-color:color-mix(in srgb,var(--vq-empty-tone,var(--vq-accent,#5344ce)) 10%,transparent);
      width:var(--vq-empty-icon-size,3.25rem);aspect-ratio:1;color:var(--vq-empty-tone,var(--vq-accent-text,inherit));border-radius:var(--vq-empty-radius,12px);font-size:1.65rem}
    .vq-empty-heading{font-size:var(--vq-empty-heading-size,1.125rem);font-weight:650;margin:0}
    .vq-empty-description{max-width:42ch;margin:0;font-size:.92em;opacity:.8}
    .vq-empty-action{font:inherit;background-color:var(--vq-accent,#5344ce);color:var(--vq-on-accent,white);border:1px solid transparent;border-radius:var(--vq-radius,8px);
      padding:var(--_vq-block-pad) var(--_vq-inline-pad);min-height:var(--_vq-size);min-width:var(--_vq-target);font-size:var(--_vq-font);cursor:pointer;max-width:100%;overflow-wrap:anywhere}
    .vq-empty-action:disabled{opacity:.55;cursor:not-allowed}
    .vq-empty-action:focus-visible{outline:2px solid var(--vq-focus,var(--vq-accent,#5344ce));outline-offset:3px}
    @media(forced-colors:active){.vq-empty-action{border-color:ButtonText}}
  `],
  host:{'[style.--vq-empty-tone]':'tone() ?? null'},
  template:`<section class="vq-empty" [class]="controlClass()" [attr.data-align]="align()" role="group" [attr.aria-label]="ariaLabel() || heading() || 'Empty state'">
    <ng-content select="[vqEmptyIcon]"/>
    @if(icon()){<span class="vq-empty-icon" aria-hidden="true">{{icon()}}</span>}
    @if(heading()){<div class="vq-empty-heading">{{heading()}}</div>}
    @if(description()){<p class="vq-empty-description">{{description()}}</p>}
    <ng-content/>
    @if(actionLabel()){<button type="button" class="vq-empty-action" [disabled]="actionDisabled()" (click)="actionPressed.emit()">{{actionLabel()}}</button>}
  </section>`,
})
export class VqEmpty {
  heading=input('No data');
  description=input('');
  icon=input('◇');
  actionLabel=input('');
  actionDisabled=input(false);
  actionPressed=output<void>();
  ariaLabel=input('');
  align=input<'start'|'center'>('center');
  tone=input<string | undefined, string | undefined>(undefined,{transform:colorOption});
  controlClass=input('');
}

export type VqTooltipPosition = 'top'|'bottom'|'start'|'end';
let tooltipSequence = 0;

/**
 * Attach descriptive text to an existing interactive element without adding
 * a second focus target. No HTML interpolation or untrusted style declarations.
 * On touch, a focused trigger shows the tooltip; do not hide essential
 * instructions behind tooltips on a non-focusable target.
 */
@Directive({
  selector:'[vqTooltip]',
  host:{
    '(mouseenter)':'enter()',
    '(mouseleave)':'leave()',
    '(focusin)':'focusIn()',
    '(focusout)':'focusOut($event)',
    '(keydown.escape)':'escapeFocused($event)',
  },
})
export class VqTooltipDirective implements OnDestroy {
  vqTooltip=input('');
  vqTooltipDisabled=input(false,{transform:booleanAttribute});
  vqTooltipPosition=input<VqTooltipPosition>('top');
  private readonly host=inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly zone=inject(NgZone);
  private description?: HTMLElement;
  private panel?: HTMLElement;
  private id='';
  private observer?:MutationObserver;
  private cleanup: (()=>void)[]=[];
  private pointer=false;
  private panelPointer=false;
  private focused=false;
  private dismissed=false;
  private hideTimer:number|undefined;
  private frame:number|undefined;
  private get win(){return this.host.ownerDocument?.defaultView;}
  private get enabled(){return !this.vqTooltipDisabled() && !!this.vqTooltip().trim();}

  constructor(){
    effect(()=>{
      // Track all relevant inputs; DOM is created only after render in the browser.
      this.vqTooltip();this.vqTooltipDisabled();this.vqTooltipPosition();
      if(this.description) this.sync();
    });
    afterNextRender(()=>this.zone.runOutsideAngular(()=>this.mount()));
  }
  private mount(){
    const doc=this.host.ownerDocument;
    const win=this.win;
    if(!win || !doc.body || !this.host.isConnected)return;
    do {this.id='vq-tooltip-desc-'+(++tooltipSequence);}while(doc.getElementById(this.id));
    const description=doc.createElement('span');
    description.id=this.id;
    description.style.cssText='position:fixed;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap;pointer-events:none';
    const panel=doc.createElement('div');
    // A permanent separate description ensures aria-describedby is available
    // even before the visual tooltip opens. It is not a second live region.
    panel.setAttribute('role','tooltip');
    panel.setAttribute('aria-hidden','true');
    panel.className='vq-tooltip-overlay';
    panel.hidden=true;
    panel.style.cssText='position:fixed;inset:auto;margin:0;box-sizing:border-box;z-index:2147483640;width:max-content;max-width:16rem;padding:.5rem .8rem;border:0;border-radius:8px;background-color:#202136;color:#fff;font:13.6px/1.4 system-ui;box-shadow:0 4px 18px #17193026;overflow-wrap:anywhere;';
    doc.body.append(description,panel);this.description=description;this.panel=panel;
    const listen=(target:EventTarget,type:string,fn:EventListener,opts?:AddEventListenerOptions)=>{
      target.addEventListener(type,fn,opts);this.cleanup.push(()=>target.removeEventListener(type,fn,opts));
    };
    listen(panel,'mouseenter',()=>{this.panelPointer=true;this.cancelHide();});
    listen(panel,'mouseleave',()=>{this.panelPointer=false;this.maybeHide();});
    listen(doc,'keydown',(e)=>{if((e as KeyboardEvent).key==='Escape' && !panel.hidden){this.dismissed=true;this.close();}});
    this.observer=new MutationObserver(()=>this.updateDescription());
    this.observer.observe(this.host,{attributes:true,attributeFilter:['aria-describedby']});
    this.focused=this.host.contains(doc.activeElement);
    this.sync();
  }
  private updateDescription(){
    if(!this.description)return;
    const existing=(this.host.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean);
    const tokens=existing.filter(id=>id!==this.id);
    if(this.enabled)tokens.push(this.id);
    const next=tokens.join(' ');
    if(next!==existing.join(' ')){
      if(next)this.host.setAttribute('aria-describedby',next);
      else this.host.removeAttribute('aria-describedby');
    }
  }
  private sync(){
    if(!this.description||!this.panel)return;
    if(this.description.textContent!==this.vqTooltip())this.description.textContent=this.vqTooltip();
    if(this.panel.textContent!==this.vqTooltip())this.panel.textContent=this.vqTooltip();
    this.updateDescription();
    // Disabled/empty descriptions are not referenced and do not pollute the
    // accessibility tree. User-supplied description tokens are left intact.
    this.description.hidden=!this.enabled;
    if(!this.enabled){this.close();return;}
    this.reconcile();
  }
  enter(){this.pointer=true;this.dismissed=false;this.reconcile();}
  leave(){this.pointer=false;this.maybeHide();}
  focusIn(){this.focused=true;this.dismissed=false;this.reconcile();}
  focusOut(e:FocusEvent){
    if(this.host.contains(e.relatedTarget as Node|null))return;
    this.focused=false;this.maybeHide();
  }
  escapeFocused(event:Event){
    // A focused visible tooltip is the innermost dismissible layer. Let an
    // existing control on this same event target handle the key if it already
    // consumed it, but don't leak this first Escape to an ancestor dialog or
    // picker. An unrelated hover-only tooltip still closes without consuming
    // document Escape; that key belongs to the actual focused control.
    if(!this.focused || !this.panel || this.panel.hidden)return;
    this.dismissed=true;this.close();
    if(!event.defaultPrevented){event.preventDefault();event.stopPropagation();}
  }
  private reconcile(){
    if(!this.enabled||this.dismissed){this.close();return;}
    if(this.pointer||this.focused||this.panelPointer){this.cancelHide();this.open();}
    else this.maybeHide();
  }
  private maybeHide(){
    this.cancelHide();
    if(this.pointer||this.focused||this.panelPointer)return;
    // Keep the tooltip hoverable while traversing the small trigger/panel gap.
    const win=this.win;
    if(win)this.hideTimer=win.setTimeout(()=>this.close(),180);
  }
  private cancelHide(){if(this.hideTimer!==undefined)this.win?.clearTimeout(this.hideTimer);this.hideTimer=undefined;}
  private open(){
    const panel=this.panel,win=this.win;
    if(!panel||!win||!this.enabled)return;
    if(panel.hidden){
      panel.hidden=false;
      if(typeof panel.showPopover==='function'){
        panel.setAttribute('popover','manual');
        try{panel.showPopover();}catch{panel.removeAttribute('popover');}
      }
      const theme=win.getComputedStyle(this.host);
      const prop=(name:string,property:string,fallback:string)=>cssOption(theme.getPropertyValue(name),property)??fallback;
      panel.style.backgroundColor=prop('--vq-tooltip-bg','color','#202136');
      panel.style.color=prop('--vq-tooltip-text','color','#fff');
      panel.style.borderRadius=prop('--vq-tooltip-radius','border-radius','8px');
      panel.style.padding=prop('--vq-tooltip-padding','padding','.5rem .8rem');
      panel.style.maxWidth=prop('--vq-tooltip-width','max-width','16rem');
      this.position();
      const track=()=>{
        if(panel.hidden||!this.host.isConnected){this.close();return;}
        this.position();this.frame=win.requestAnimationFrame(track);
      };
      this.frame=win.requestAnimationFrame(track);
    }else this.position();
  }
  private position(){
    const panel=this.panel,win=this.win;if(!panel||!win)return;
    const viewport=win.visualViewport;
    const left=viewport?.offsetLeft??0,top=viewport?.offsetTop??0;
    const right=left+(viewport?.width??win.document.documentElement.clientWidth),bottom=top+(viewport?.height??win.document.documentElement.clientHeight);
    const anchor=this.host.getBoundingClientRect(),gap=6,edge=6;
    if(anchor.bottom<top||anchor.top>bottom||anchor.right<left||anchor.left>right){this.close();return;}
    const max=Math.max(0,right-left-2*edge);
    panel.style.width='max-content';
    if(panel.getBoundingClientRect().width>max)panel.style.width=max+'px';
    const {width:w,height:h}=panel.getBoundingClientRect();
    const rtl=win.getComputedStyle(this.host).direction==='rtl';
    let side:string=this.vqTooltipPosition();
    if(side==='start')side=rtl?'right':'left';
    if(side==='end')side=rtl?'left':'right';
    const space:Record<string,number>={top:anchor.top-top,bottom:bottom-anchor.bottom,left:anchor.left-left,right:right-anchor.right};
    const opposite:Record<string,string>={top:'bottom',bottom:'top',left:'right',right:'left'};
    const need=(side==='top'||side==='bottom'?h:w)+gap+edge;
    if(space[side]<need&&space[opposite[side]]>space[side])side=opposite[side];
    const x=side==='left'?anchor.left-w-gap:side==='right'?anchor.right+gap:anchor.left+(anchor.width-w)/2;
    const y=side==='top'?anchor.top-h-gap:side==='bottom'?anchor.bottom+gap:anchor.top+(anchor.height-h)/2;
    panel.style.left=Math.max(left+edge,Math.min(x,right-w-edge))+'px';
    panel.style.top=Math.max(top+edge,Math.min(y,bottom-h-edge))+'px';
    panel.style.maxHeight=Math.max(0,bottom-top-2*edge)+'px';
    panel.style.overflowY='auto';
  }
  private close(){
    this.cancelHide();
    if(this.frame!==undefined)this.win?.cancelAnimationFrame(this.frame);this.frame=undefined;
    const panel=this.panel;if(!panel)return;
    if(panel.hasAttribute('popover')){try{panel.hidePopover();}catch{}panel.removeAttribute('popover');}
    panel.hidden=true;this.panelPointer=false;
  }
  ngOnDestroy(){
    this.close();this.observer?.disconnect();this.cleanup.forEach(fn=>fn());
    if(this.id){
      const tokens=(this.host.getAttribute('aria-describedby')||'').split(/\s+/).filter(id=>id&&id!==this.id);
      if(tokens.length)this.host.setAttribute('aria-describedby',tokens.join(' '));else this.host.removeAttribute('aria-describedby');
    }
    this.description?.remove();this.panel?.remove();
  }
}
