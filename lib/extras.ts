import {domKey} from './dom-id';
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
import { placeTooltip, type VqTooltipPosition } from "./tooltip-position";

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
    (mouseenter)="enter()"
    (mouseleave)="leave()"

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
export class VqTooltip implements OnDestroy {
  readonly id = "vq-tip-" + uid++;
  text = input.required<string>();
  ariaLabel = input("");
  icon = input("");
  disabled = input(false);
  position = input<VqTooltipPosition>("top");
  hover = signal(false);
  focus = signal(false);
  dismissed = signal(false);
  private readonly zone = inject(NgZone);
  private readonly trigger = viewChild<ElementRef<HTMLButtonElement>>("trigger");
  private readonly tip = viewChild<ElementRef<HTMLSpanElement>>("tip");
  private hideTimer: number | undefined;
  private cancelHide() {
    if (this.hideTimer !== undefined) this.trigger()?.nativeElement.ownerDocument.defaultView?.clearTimeout(this.hideTimer);
    this.hideTimer = undefined;
  }
  enter() {
    this.cancelHide();
    if (!this.disabled()) this.hover.set(true);
    if (!this.focus()) this.dismissed.set(false);
  }
  leave() {
    this.cancelHide();
    const win = this.trigger()?.nativeElement.ownerDocument.defaultView;
    if (win) this.hideTimer = win.setTimeout(() => { this.hover.set(false); this.hideTimer = undefined; }, 180);
    else this.hover.set(false);
  }
  ngOnDestroy() { this.cancelHide(); }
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
        tip.style.visibility = placeTooltip(trigger, tip, side) ? "" : "hidden";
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
  id?: string;
  closable?: boolean;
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
      .vq-tabs.scroll:not(.vertical){flex-wrap:nowrap;overflow-x:auto;overscroll-behavior-inline:contain} .vq-tabs.scroll:not(.vertical) .vq-tab-item{flex:none;max-width:none} .vq-tabs.scroll.vertical{max-height:var(--vq-tabs-list-height,18rem);overflow-y:auto;overscroll-behavior-block:contain} .vq-content[hidden]{display:none!important}
      .vq-tab-item{display:flex;align-items:center;min-width:0;max-width:100%;gap:2px}
      .vq-tab-item .vq-tab{min-width:0;max-width:100%;overflow-wrap:anywhere}
      .vq-tab-close{min-width:var(--_vq-target);min-height:var(--_vq-target);padding:0 .25rem;font-size:1rem;flex:none}
      .vq-tabs.vertical .vq-tab-item .vq-tab{flex:1;text-align:start}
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
    `<div role="tablist" #list class="vq-tabs" [class.pill]="variant()==='pill'" [class.scroll]="overflowMode()==='scroll'" [class.vertical]="orientation()==='vertical'" [attr.aria-orientation]="orientation()" [attr.aria-label]="label()" (keydown)="move($event,list)" (focusout)="leaveTabs($event,list)">
@for(entry of entries();track entry.key){@let item=entry.item;<span class="vq-tab-item" role="presentation"><button class="vq-tab" type="button" role="tab" [attr.aria-selected]="active()===$index" [tabIndex]="tabIndex($index)" [id]="tabId($index)" [attr.aria-controls]="preserveContent()?panelId($index):(active()===$index?id:null)" [disabled]="item.disabled" [attr.title]="item.tooltip || null" (focus)="focused.set(itemKey($index))" (click)="select($index)">@if(item.icon){<b aria-hidden="true">{{item.icon}} </b>}{{item.label}}</button>
@if(item.closable&&!item.disabled){<button type="button" class="vq-tab-close" tabindex="-1" [attr.aria-label]="'Close '+item.label" (click)="close($index,list)">×</button>}</span>}

</div>
@if(preserveContent()){@for(entry of entries();track entry.key){@let item=entry.item;<section role="tabpanel" class="vq-content" [hidden]="active()!==$index" [attr.inert]="active()!==$index?'':null" [attr.tabindex]="active()===$index?0:-1" [id]="panelId($index)" [attr.aria-labelledby]="tabId($index)" (focusin)="panelFocusIn($event)" (focusout)="panelFocusOut($event)">@if(asTemplate(item.content);as tpl){<ng-container [ngTemplateOutlet]="tpl"/>}@else{ {{item.content}} }</section>}}
@else if(active()>=0){<section role="tabpanel" class="vq-content" tabindex="0" [id]="id" [attr.aria-labelledby]="tabId(active())" (focusin)="panelFocusIn($event)" (focusout)="panelFocusOut($event)">` +
    panel +
    `</section>}`,
})
export class VqTabs {
  readonly id = "vq-tabs-" + uid++;
  asTemplate = asTemplate;
  items = input.required<readonly VqPanel[]>();
  selected = model(0);
  selectedId=model<string|null>(null);
  selectionMode=input<'index'|'id'>('index');
  activation=input<'automatic'|'manual'>('automatic');
  closeRequested=output<VqPanel>();
  focused=signal<string|null>(null);
  private readonly list=viewChild<ElementRef<HTMLElement>>('list');
  private restoring=false;
  private previousOrder:string[]=[];
  private pendingFocusId:string|null=null;
  private pendingCloseKey:string|null=null;
  ngDoCheck(){
    const order=this.items().map((_,i)=>this.itemKey(i));
    const changed=order.length!==this.previousOrder.length||order.some((key,i)=>key!==this.previousOrder[i]);
    if(changed){
      const list=this.list()?.nativeElement,focused=list?.ownerDocument.activeElement;
      if(list&&focused instanceof HTMLElement&&list.contains(focused)&&focused.matches('[role=tab]'))this.pendingFocusId=focused.id;
      if(this.pendingCloseKey&&!order.includes(this.pendingCloseKey)){this.restoring=true;this.pendingCloseKey=null;}
      this.previousOrder=order;
    }
  }
  readonly entries=computed(()=>{const items=this.items(),counts=new Map<string,number>();for(const item of items)if(item.id)counts.set(item.id,(counts.get(item.id)??0)+1);return items.map((item,index)=>({item,key:item.id&&counts.get(item.id)===1?'key:'+item.id:'index:'+index}));});
  itemKey(index:number){return this.entries()[index]?.key??'index:'+index;}
  tabId(index:number){return this.id+'-'+domKey(this.itemKey(index));}
  panelId(index:number){return this.tabId(index)+'-panel';}
  preserveContent=input(false);overflowMode=input<'wrap'|'scroll'>('wrap');
  private panelFocus:HTMLElement|null=null;private panelOwnsFocus=false;
  panelFocusIn(event:FocusEvent){this.panelOwnsFocus=true;this.panelFocus=event.target as HTMLElement;}
  panelFocusOut(event:FocusEvent){const target=event.relatedTarget as HTMLElement|null;if(target&&!target.closest('.vq-content'))this.panelOwnsFocus=false;}
  private readonly maintainPanelFocus=afterRenderEffect(()=>{const index=this.active(),overflow=this.overflowMode();this.focused();this.items();const list=this.list()?.nativeElement;if(!list||index<0)return;const tab=Array.from(list.querySelectorAll<HTMLElement>('[role=tab]')).find(el=>el.id===this.tabId(index));if(!tab)return;const doc=list.ownerDocument,prior=this.panelFocus;
    if(this.panelOwnsFocus&&prior&&(!prior.isConnected||prior.closest('[hidden]'))&&(doc.activeElement===doc.body||doc.activeElement===prior)){this.panelOwnsFocus=false;tab.focus({preventScroll:true});}
    if(overflow==='scroll')this.revealTab(list);
  });
  private revealTab(list:HTMLElement){
    const tab=list.querySelector<HTMLElement>('[role=tab]:focus')??list.querySelector<HTMLElement>('[role=tab][aria-selected=true]');if(!tab)return;
    const box=tab.getBoundingClientRect(),viewport=list.getBoundingClientRect();
    if(this.orientation()==='vertical'){if(box.top<viewport.top)list.scrollBy({top:box.top-viewport.top});else if(box.bottom>viewport.bottom)list.scrollBy({top:box.bottom-viewport.bottom});}
    else if(box.left<viewport.left)list.scrollBy({left:box.left-viewport.left});else if(box.right>viewport.right)list.scrollBy({left:box.right-viewport.right});
  }
  private readonly watchOverflowGeometry=afterRenderEffect(cleanup=>{
    const list=this.list()?.nativeElement,overflow=this.overflowMode();if(!list||overflow!=='scroll')return;const win=list.ownerDocument.defaultView;if(!win)return;let frame=0;
    const update=()=>{if(!frame)frame=win.requestAnimationFrame(()=>{frame=0;this.revealTab(list);});};
    const mo=typeof win.MutationObserver==='function'?new win.MutationObserver(update):null;
    for(let node:HTMLElement|null=list;node;node=node.parentElement)mo?.observe(node,{attributes:true,attributeFilter:['dir','class','style']});
    const ro=typeof win.ResizeObserver==='function'?new win.ResizeObserver(update):null;ro?.observe(list);
    update();cleanup(()=>{if(frame)win.cancelAnimationFrame(frame);mo?.disconnect();ro?.disconnect();});

  });
  tabIndex(index:number){
    const key=this.activation()==='manual'?this.focused():null;
    const focusedIndex=key?this.items().findIndex((item,i)=>!item.disabled&&this.itemKey(i)===key):-1;
    return (focusedIndex>=0?focusedIndex:this.active())===index?0:-1;
  }
  leaveTabs(event:FocusEvent,list:HTMLElement){if(event.relatedTarget instanceof Node&&!list.contains(event.relatedTarget))this.focused.set(null);else if(!event.relatedTarget&&!this.pendingFocusId&&!this.pendingCloseKey)this.focused.set(null);}
  select(index:number){
    const item=this.items()[index];if(!item||item.disabled)return;
    this.selected.set(index);
    if(this.selectionMode()==='id')this.selectedId.set(item.id??null);
  }
  close(index:number,list:HTMLElement){
    const item=this.items()[index];if(!item||item.disabled||!item.closable)return;
    const focused=list.contains(list.ownerDocument.activeElement);
    if(focused){this.pendingCloseKey=this.itemKey(index);this.pendingFocusId=this.tabId(index);}
    this.closeRequested.emit(item);
  }
  label = input("Tabs");
  orientation = input<"horizontal" | "vertical">("horizontal");
  variant: import("@angular/core").InputSignal<VqTabVariant> = input<VqTabVariant>("line");
  active = computed(() => {
    const id=this.selectionMode()==='id'?this.selectedId():null;
    if(id){const found=this.items().findIndex(item=>item.id===id&&!item.disabled);if(found>=0)return found;}
    return activeIndex(this.items(),this.selected());
  });
  // Report the same effective index to the bound model as the visible panel.
  private readonly reconcile = effect(() => {
    const index = this.active();
    if (this.selected() !== index) this.selected.set(index);
    if(this.selectionMode()==='id'){const id=this.items()[index]?.id??null;if(this.selectedId()!==id)this.selectedId.set(id);}
  });
  private readonly restoreFocus=afterRenderEffect(()=>{
    this.active();this.items();
    const list=this.list()?.nativeElement;
    if(list&&(this.restoring||this.pendingFocusId)){
      // An owner may remove a tab asynchronously. Keep the close intent until
      // its stable key actually disappears, without moving external focus.
      if(this.pendingCloseKey&&!this.restoring)return;
      const targetId=this.pendingFocusId;this.pendingFocusId=null;const closed=this.restoring;this.restoring=false;
      const restore=()=>{
        if(!list.isConnected)return;
        const current=list.ownerDocument.activeElement;
        if(current!==list.ownerDocument.body&&!list.contains(current))return;
        const target=targetId?Array.from(list.querySelectorAll<HTMLButtonElement>('[role=tab]:enabled')).find(tab=>tab.id===targetId):null;
        const next=target??list.querySelector<HTMLButtonElement>('[role=tab][aria-selected=true]:enabled');
        if(next&&next!==current&&(target||closed||current===list.ownerDocument.body))next.focus({preventScroll:true});
      };
      restore();
      list.ownerDocument.defaultView?.requestAnimationFrame(restore);
    }
  });
  move(e: KeyboardEvent, root: HTMLElement) {
    const tabs = Array.from(
      root.querySelectorAll<HTMLButtonElement>("[role=tab]:enabled"),
    );
    if(e.key==='Delete'){
      const tab=(e.target as HTMLElement)?.closest('[role=tab]');const index=tab?this.items().findIndex((_,i)=>this.tabId(i)===tab.id):-1;
      if(index>=0&&this.items()[index].closable){e.preventDefault();this.close(index,root);}return;
    }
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
    if(this.activation()==='automatic')next.click();
  }
}

/** Individual step metadata is owned by the caller; optional state defaults remain compatible. */
export interface VqStep extends VqPanel {
  id?:string;
  completed?:boolean;
  optional?:boolean;
  valid?:boolean;
  pending?:boolean;
  editable?:boolean;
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
      .vq-steps.vertical{flex-direction:column;align-items:stretch}
      .vq-steps.vertical button{width:100%;text-align:start}
      .vq-step-label{display:grid;text-align:start;min-width:0;overflow-wrap:anywhere}
      .vq-step-status{font-size:.75em;font-weight:450;opacity:.85}
      .vq-steps [data-completed=true] b{background:var(--wash);color:var(--vq-accent-text,var(--accent))}
      .vq-step-message{font-size:.85em}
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
    `<ol #header class="vq-steps" [class.vertical]="orientation()==='vertical'" [attr.aria-label]="label()" (keydown)="move($event,header)">
@for(item of items();track item.id||$index){<li><button type="button" [disabled]="!canNavigate($index)" [attr.aria-current]="active()===$index?'step':null" [attr.data-completed]="completed($index)" [attr.aria-label]="headerLabel($index)" (click)="navigate($index)" [attr.title]="item.tooltip || null">@if(item.icon || showNumbers()){<b aria-hidden="true">{{item.icon || (completed($index)?'✓':$index+1)}}</b>}<span class="vq-step-label">{{item.label}}@if(item.optional){<span class="vq-step-status">{{optionalLabel()}}</span>}@if(item.pending){<span class="vq-step-status">{{pendingLabel()}}</span>}</span></button></li>}
</ol>@if(active()>=0){<section class="vq-content" aria-live="polite" [attr.aria-busy]="items()[active()].pending||null">` +
    panel +
    `</section>
@if(showNavigation()){<footer><button type="button" [disabled]="before()<0" (click)="navigate(before())">{{backLabel()}}</button>
<button type="button" class="vq-primary" [disabled]="!canAdvance()" (click)="advance()">{{after()<0?finishLabel():nextLabel()}}</button></footer>}}`,
})
export class VqStepper {
  asTemplate = asTemplate;
  items = input.required<readonly VqStep[]>();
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
  orientation=input<'horizontal'|'vertical'>('horizontal');
  optionalLabel=input('Optional');
  completedLabel=input('Completed');
  pendingLabel=input('Checking…');
  invalidLabel=input('Needs attention');
  private visited=signal<ReadonlySet<string|number>>(new Set());
  private key(i:number){return this.items()[i]?.id||i;}
  completed(i:number){
    const item=this.items()[i];
    return !!item&&!item.pending&&item.valid!==false&&(item.completed??this.visited().has(this.key(i)));
  }
  private priorEligible(index:number){
    return this.items().slice(0,index).every((step,i)=>step.disabled||step.optional||(!step.pending&&step.valid!==false&&(this.completed(i)||(step.completed===undefined&&step.valid===undefined&&i<this.active()))));
  }
  headerLabel(i:number){const item=this.items()[i];return [item.label,item.optional?this.optionalLabel():'',this.completed(i)?this.completedLabel():'',item.pending?this.pendingLabel():item.valid===false?this.invalidLabel():''].filter(Boolean).join(', ');}
  canAdvance(){const item=this.items()[this.active()];return !!item&&!this.blocked()&&!item.pending&&(item.valid!==false||item.optional===true)&&(!this.linear()||this.priorEligible(this.active()));}
  canNavigate(i:number){
    const item=this.items()[i];if(!item||item.disabled)return false;
    const active=this.active();if(i===active)return true;
    if(i<active)return item.editable!==false;
    if(!this.canAdvance())return false;
    return !this.linear()||this.priorEligible(i);
  }
  navigate(i:number){if(this.canNavigate(i))this.step.set(i);}
  move(event:KeyboardEvent,root:HTMLElement){
    const buttons=Array.from(root.querySelectorAll<HTMLButtonElement>('button:enabled'));
    const vertical=this.orientation()==='vertical';const rtl=getComputedStyle(root).direction==='rtl';
    const prev=vertical?'ArrowUp':rtl?'ArrowRight':'ArrowLeft';const next=vertical?'ArrowDown':rtl?'ArrowLeft':'ArrowRight';
    if(!buttons.length||![prev,next,'Home','End'].includes(event.key))return;
    const index=buttons.indexOf(event.target as HTMLButtonElement);if(index<0)return;
    event.preventDefault();buttons[event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key===prev?-1:1)+buttons.length)%buttons.length].focus();
  }
  active = computed(() => activeIndex(this.items(), this.step()));
  // Report the same effective index to the bound model as the visible panel.
  private readonly reconcile = effect(() => {
    const index = this.active();
    if (this.step() !== index) this.step.set(index);
  });
  before = computed(() =>
    this.items()
      .slice(0, this.active())
      .map((x) => !x.disabled&&x.editable!==false)
      .lastIndexOf(true),
  );
  after = computed(() =>
    this.items().findIndex((x, i) => !x.disabled && i > this.active()),
  );
  reset(){this.visited.set(new Set());this.step.set(this.items().findIndex(item=>!item.disabled));}
  advance() {
    if (!this.canAdvance()) return;
    const active=this.active();
    if(this.items()[active].valid!==false){this.visited.update(values=>new Set([...values,this.key(active)]));}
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
      (keydown.escape)="escape($event)"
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
  escape(event: Event) {
    const panel=event.currentTarget as HTMLElement|null;
    if(!this.open()||event.defaultPrevented||!panel?.contains(panel.ownerDocument.activeElement))return;
    // Consume only an Escape originating in the focused snackbar. Without
    // this, the native modal's cancel event also dismisses its parent dialog.
    event.preventDefault();
    event.stopPropagation();
    this.dismiss();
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
