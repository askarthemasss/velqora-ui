import {ChangeDetectionStrategy,Component,ElementRef,TemplateRef,afterRenderEffect,afterNextRender,computed,inject,input,model,output,signal,untracked,viewChild,effect} from '@angular/core';
import {NgTemplateOutlet} from '@angular/common';
import {placeTooltip,visibleAnchorRect,isNativeTopLayer,type VqTooltipPosition} from './tooltip-position';

let overlaySequence=0;
/** A fixed-position element is viewport relative unless an ancestor establishes
 * its containing block. When native top layer is unavailable, move only this
 * owned public panel outside that block; Angular still owns the view/content. */
function fallbackPanelPortal(panel:HTMLElement,win:Window):()=>void{
 const doc=panel.ownerDocument,original=panel.parentNode;if(!original)return()=>{};
 const createsBlock=(node:Element)=>{const css=win.getComputedStyle(node);return css.transform!=='none'||css.perspective!=='none'||css.filter!=='none'||(css.backdropFilter&&css.backdropFilter!=='none')||/\b(layout|paint|strict|content)\b/.test(css.contain)||/\b(transform|perspective|filter|backdrop-filter|contain)\b/.test(css.willChange);};
 let block:Element|null=null;for(let node=panel.parentElement;node&&node!==doc.body;node=node.parentElement){if(isNativeTopLayer(node))break;if(createsBlock(node))block=node;}
 if(!block)return()=>{};
 // Retain logical nesting and modal top-layer ownership where possible.
 const destination=block.parentElement?.closest('dialog[open],.vq-overlay-panel')??doc.body;
 if(!destination)return()=>{};
 const css=win.getComputedStyle(panel),names=new Set(['direction','font-family','font-size','font-weight','line-height','color-scheme']);for(let i=0;i<css.length;i++)if(css.item(i).startsWith('--vq-'))names.add(css.item(i));
 // Computed custom properties are enumerable in modern browsers. Include the
 // styling contract explicitly for engines which omit them from enumeration.
 for(const name of ['--vq-accent','--vq-overlay-accent','--vq-border','--vq-radius','--vq-surface','--vq-text','--vq-focus','--vq-overlay-z','--vq-overlay-width','--vq-overlay-padding'])names.add(name);
 const saved=Array.from(names,name=>({name,before:panel.style.getPropertyValue(name),priority:panel.style.getPropertyPriority(name),computed:css.getPropertyValue(name)}));
 const marker=doc.createComment('vq-overlay-fallback');original.insertBefore(marker,panel);
 for(const item of saved)if(item.computed)panel.style.setProperty(item.name,item.computed);
 destination.appendChild(panel);panel.setAttribute('data-vq-overlay-portal','');
 return()=>{if(panel.parentNode===destination){if(marker.parentNode&&marker.isConnected)marker.parentNode.insertBefore(panel,marker);else panel.remove();}marker.remove();panel.removeAttribute('data-vq-overlay-portal');for(const item of saved){if(item.before)panel.style.setProperty(item.name,item.before,item.priority);else panel.style.removeProperty(item.name);}};
}

/** A non-modal caller-controlled popup. Project content or provide a lazy
 * TemplateRef. Native top layer is preferred; a fixed fallback never pushes layout. */
@Component({selector:'vq-overlay',changeDetection:ChangeDetectionStrategy.OnPush,imports:[NgTemplateOutlet],host:{'[attr.data-scroll-policy]':'scrollPolicy()','[attr.role]':'null'},
 styles:[`
 :host{display:inline-block;max-width:100%;position:relative;--vq-overlay-accent:var(--vq-accent,#5344ce)}
 .vq-overlay-trigger{border:1px solid var(--vq-border,#9598ad);border-radius:var(--vq-radius,8px);background:var(--vq-surface,Canvas);color:inherit;font:inherit;min-height:2.5rem;padding:.35rem .75rem;cursor:pointer}
 .vq-overlay-trigger:disabled{opacity:.55;cursor:default}
 .vq-overlay-trigger:focus-visible,.vq-overlay-panel:focus-visible{outline:2px solid var(--vq-focus,var(--vq-overlay-accent));outline-offset:2px}
 .vq-overlay-panel{position:fixed;inset:auto;margin:0;box-sizing:border-box;z-index:var(--vq-overlay-z,1000);width:max-content;max-width:min(var(--vq-overlay-width,24rem),calc(100vw - 12px));padding:var(--vq-overlay-padding,.75rem);border:1px solid var(--vq-border,#9598ad);border-radius:var(--vq-radius,8px);background:var(--vq-surface,Canvas);color:var(--vq-text,CanvasText);box-shadow:0 8px 24px #0003;overflow:auto}
 @media(pointer:coarse){.vq-overlay-trigger{min-height:44px;min-width:44px}}
 `],
 template:`@if(!anchor()){<button #trigger type="button" class="vq-overlay-trigger" [disabled]="disabled()" [attr.aria-expanded]="visible()" [attr.aria-controls]="visible()?panelId()||null:null" [attr.aria-haspopup]="role()==='dialog'?'dialog':null" (click)="toggle()" (keydown.escape)="escape($event)">{{triggerLabel()}}</button>}
 @if(visible()){
   <section #panel class="vq-overlay-panel" [attr.id]="panelId()||null" [attr.role]="role()" [attr.aria-label]="ariaLabel()||triggerLabel()||'Popup'" tabindex="-1" (keydown.escape)="escape($event)">
   @if(content();as template){<ng-container [ngTemplateOutlet]="template"/>}@else{<ng-content/>}
   </section>
 }`})
export class VqOverlay {
 open=model(false);controlledOpen=input<boolean>();openRequested=output<boolean>();readonly visible=computed(()=>!this.disabled()&&(this.controlledOpen()??this.open()));anchor=input<HTMLElement|null>(null);content=input<TemplateRef<unknown>|null>(null);
 triggerLabel=input('Open popup');ariaLabel=input('');role=input<'dialog'|'group'>('group');placement=input<VqTooltipPosition>('bottom');disabled=input(false);autoFocus=input(false);restoreFocus=input(true);closeOnOutside=input(true);closeOnEscape=input(true);scrollPolicy=input<'reposition'|'close'|'ignore'>('reposition');
 opened=output<void>();closed=output<void>();
 readonly panelId=signal("");
 private trigger=viewChild<ElementRef<HTMLButtonElement>>('trigger');private panel=viewChild<ElementRef<HTMLElement>>('panel');
 private readonly anchorElement=computed(()=>this.anchor()??this.trigger()?.nativeElement??null);
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
 private forcedCloseRequested=false;
 private wasOpen=false;private previous:HTMLElement|null=null;private previousInternal=false;
 constructor(){
  afterNextRender(()=>{let id:string;const doc=this.host.nativeElement.ownerDocument;do{id="vq-overlay-"+(++overlaySequence);}while(doc.getElementById(id));this.panelId.set(id);});
  effect(()=>{const disabled=this.disabled(),wanted=this.controlledOpen()??this.open();if(disabled&&wanted&&!this.forcedCloseRequested){this.forcedCloseRequested=true;untracked(()=>this.requestOpen(false));}else if(!disabled||!wanted)this.forcedCloseRequested=false;});
  afterRenderEffect(cleanup=>{
    const open=this.visible(),disabled=this.disabled(),panel=this.panel()?.nativeElement,anchor=this.anchorElement();
    if(!open||disabled||!panel||!anchor)return;
    untracked(()=>{
      if(!anchor.isConnected||!panel.isConnected){panel.hidden=true;this.requestOpen(false);return;}
      const doc=panel.ownerDocument,win=doc.defaultView;if(!win)return;
      this.previous=doc.activeElement instanceof win.HTMLElement?doc.activeElement as HTMLElement:anchor;
      let nativeLayer=false;if(typeof panel.showPopover==='function'){panel.setAttribute('popover','manual');try{panel.showPopover();nativeLayer=true;}catch{panel.removeAttribute('popover');}}
      const restorePortal=nativeLayer?()=>{}:fallbackPanelPortal(panel,win);
      const focusInside=()=>panel.contains(doc.activeElement);
      const onFocus=()=>{this.previousInternal=true;};
      const offFocus=(event:FocusEvent)=>{if(event.relatedTarget instanceof win.Node&&!panel.contains(event.relatedTarget))this.previousInternal=false;};
      panel.addEventListener('focusin',onFocus);panel.addEventListener('focusout',offFocus);
      const outside=(event:PointerEvent)=>{if(this.closeOnOutside()&&!event.composedPath().includes(panel)&&!event.composedPath().includes(anchor)&&!event.composedPath().includes(this.host.nativeElement)){this.previousInternal=false;this.close(false);}};
      const anchorEscape=(event:KeyboardEvent)=>{if(event.key==='Escape'&&!event.defaultPrevented)this.escape(event);};
      doc.addEventListener('pointerdown',outside,true);if(this.anchor())anchor.addEventListener('keydown',anchorEscape);
      let frame=0,geometry='',scrollCloseRequested=false;
      const onScroll=(event:Event)=>{if(this.scrollPolicy()!=='close'||scrollCloseRequested||!this.visible())return;const target=event.target;if(target instanceof win.Node&&panel.contains(target))return;if(target===doc||target===win||target===win.visualViewport||target instanceof win.Element&&target.contains(anchor)){scrollCloseRequested=true;this.close();}};doc.addEventListener('scroll',onScroll,true);win.visualViewport?.addEventListener('scroll',onScroll);
      const follow=()=>{
        if(!panel.isConnected||!this.visible())return;
        if(!anchor.isConnected){panel.hidden=true;this.close(false);return;}
        const clip=visibleAnchorRect(anchor),v=win.visualViewport,policy=this.scrollPolicy();const bounds=policy==='ignore'?[]:clip?[clip.left,clip.top,clip.width,clip.height]:['clipped'];const key=[...bounds,panel.scrollWidth,panel.scrollHeight,v?.width,v?.height,v?.offsetTop,v?.offsetLeft,doc.documentElement.clientWidth,doc.documentElement.clientHeight,this.placement(),win.getComputedStyle(anchor).direction,policy].join('|');
        if(!clip){panel.style.visibility='hidden';if(policy!=='ignore')geometry='';}
        else{panel.hidden=false;panel.style.visibility='';if(key!==geometry){geometry=key;panel.style.visibility=placeTooltip(anchor,panel,this.placement(),clip)?'':'hidden';}}
        frame=win.requestAnimationFrame(follow);
      };
      follow();if(this.autoFocus())(panel.querySelector<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]')??panel).focus({preventScroll:true});
      this.wasOpen=true;this.opened.emit();
      cleanup(()=>{
        win.cancelAnimationFrame(frame);doc.removeEventListener('pointerdown',outside,true);doc.removeEventListener('scroll',onScroll,true);win.visualViewport?.removeEventListener('scroll',onScroll);panel.style.visibility='';anchor.removeEventListener('keydown',anchorEscape);panel.removeEventListener('focusin',onFocus);panel.removeEventListener('focusout',offFocus);
        if(panel.hasAttribute('popover')&&typeof panel.hidePopover==='function')try{panel.hidePopover();}catch{}
        const restore=this.restoreFocus()&&(this.previousInternal||focusInside())&&(doc.activeElement===doc.body||focusInside());
        const target=this.previous??anchor;if(restore&&target.isConnected)target.focus({preventScroll:true});
        restorePortal();
        this.previousInternal=false;this.previous=null;
        if(this.wasOpen){this.wasOpen=false;this.closed.emit();}
      });
    });
  });
 }
 private requestOpen(value:boolean){if(this.controlledOpen()===undefined)this.open.set(value);this.openRequested.emit(value);}
 toggle(){if(this.disabled())return;this.visible()?this.close():this.requestOpen(true);}
 close(restore=true){if(!this.visible())return;const panel=this.panel()?.nativeElement,anchor=this.anchorElement();if(this.controlledOpen()===undefined&&restore&&this.restoreFocus()&&panel?.contains(panel.ownerDocument.activeElement)){this.previousInternal=false;(this.previous??anchor)?.focus({preventScroll:true});}else if(!restore)this.previousInternal=false;this.requestOpen(false);}
 escape(event:Event){if(!this.visible()||!this.closeOnEscape()||event.defaultPrevented)return;event.preventDefault();event.stopPropagation();this.close();}
}
const focusStacks=new WeakMap<Document,VqFocusScope[]>();
/** Keyboard focus containment for caller-owned content. This does not make
 * the background inert; use native Dialog for actual modal isolation. */
@Component({selector:'vq-focus-scope',changeDetection:ChangeDetectionStrategy.OnPush,
 styles:[`:host{display:block;min-width:0}:host(:focus-visible){outline:2px solid var(--vq-focus,var(--vq-accent,#5344ce));outline-offset:2px}`],
 host:{'[attr.role]':'ariaLabel()?"group":null','[attr.aria-label]':'ariaLabel()||null','[attr.tabindex]':'active()?-1:null','(keydown)':'keys($event)'},
 template:'<ng-content/>'})
export class VqFocusScope{
 active=model(false);autoFocus=input(true);restoreFocus=input(true);ariaLabel=input('');escapeReleases=input(true);
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
 constructor(){afterRenderEffect(cleanup=>{
   const active=this.active(),auto=this.autoFocus();if(!active||!this.host.isConnected)return;
   const doc=this.host.ownerDocument,win=doc.defaultView;if(!win)return;
   const stack=focusStacks.get(doc)??[];if(!focusStacks.has(doc))focusStacks.set(doc,stack);stack.push(this);
   const previous=doc.activeElement instanceof win.HTMLElement?doc.activeElement as HTMLElement:null;
   if(auto&&!this.host.contains(previous))(this.tabbable()[0]??this.host).focus({preventScroll:true});
   cleanup(()=>{
     const index=stack.indexOf(this);if(index>=0)stack.splice(index,1);
     if(this.restoreFocus()&&previous?.isConnected&&(doc.activeElement===doc.body||this.host.contains(doc.activeElement)))previous.focus({preventScroll:true});
   });
 });}
 private tabbable(){
   const nodes=Array.from(this.host.querySelectorAll<HTMLElement>('a[href],button,input,select,textarea,[tabindex],[contenteditable=true]')).filter(node=>node.tabIndex>=0&&!node.matches(':disabled')&&node.getAttribute('aria-disabled')!=='true'&&!node.closest('[inert]')&&node.getClientRects().length>0&&this.host.ownerDocument.defaultView?.getComputedStyle(node).visibility!=='hidden');
   // Preserve the native one-tab-stop radio group convention.
   const radios=nodes.filter((node):node is HTMLInputElement=>node.tagName==='INPUT'&&(node as HTMLInputElement).type==='radio'&&!!(node as HTMLInputElement).name);
   return nodes.filter(node=>{
     if(!radios.includes(node as HTMLInputElement))return true;
     const radio=node as HTMLInputElement,group=radios.filter(item=>item.name===radio.name&&item.form===radio.form);
     return (group.find(item=>item.checked)??group[0])===radio;
   }).sort((a,b)=>(a.tabIndex>0?a.tabIndex:Infinity)-(b.tabIndex>0?b.tabIndex:Infinity));
 }
 keys(rawEvent:Event){const event=rawEvent as KeyboardEvent;if(event.key==="Tab")this.contain(event);else if(event.key==="Escape")this.release(event);}
 release(event:Event){const stack=focusStacks.get(this.host.ownerDocument);if(this.active()&&this.escapeReleases()&&stack?.at(-1)===this&&!event.defaultPrevented){event.preventDefault();event.stopPropagation();this.active.set(false);}}
 contain(rawEvent:Event){const event=rawEvent as KeyboardEvent;
   const stack=focusStacks.get(this.host.ownerDocument);if(!this.active()||stack?.at(-1)!==this||event.defaultPrevented)return;
   const nodes=this.tabbable();if(!nodes.length){event.preventDefault();event.stopPropagation();this.host.focus({preventScroll:true});return;}
   const focused=this.host.ownerDocument.activeElement,index=nodes.indexOf(focused as HTMLElement);
   if(index<0||(!event.shiftKey&&index===nodes.length-1)||(event.shiftKey&&index===0)){
     event.preventDefault();event.stopPropagation();nodes[event.shiftKey?nodes.length-1:0].focus({preventScroll:true});
   }
 }
}
