import {VqFocusScope} from './overlay';
import {
  ChangeDetectionStrategy as CD, Component, ElementRef, NgZone, afterRenderEffect, computed, forwardRef,
  inject, input, model, output, signal, viewChild, viewChildren,
} from "@angular/core";
import { controlDensity } from "./density";

export type VqGridBreakpoint = "xs" | "sm" | "md" | "lg" | "xl" | "xxl";
export type VqResponsiveSpan = Partial<Record<VqGridBreakpoint,number>>;
export type VqLayoutAlign = "start" | "center" | "end" | "stretch";
export type VqToolbarDensity = "compact" | "regular" | "large";
export interface VqGridTile { id:string; label:string; description?:string; span?:number; responsive?:VqResponsiveSpan; rowSpan?:number; }
function integer(value:number, min:number, max:number, fallback:number):number {
  return Number.isFinite(value) ? Math.max(min,Math.min(max,Math.floor(value))) : fallback;
}
function length(value:number,min:number,max:number,fallback:number):string {
  return integer(value,min,max,fallback)+"px";
}
const common=controlDensity+`
:host{color:inherit;font:inherit;--_accent:var(--vq-accent,#5848d4);--_surface:var(--vq-surface,Canvas);--_border:var(--vq-border,light-dark(#cdd1e0,#555a6e));--_muted:var(--vq-muted,light-dark(#55586b,#b8bbc9));--_wash:color-mix(in srgb,var(--_accent) 9%,var(--_surface))}
*,*::before,*::after{box-sizing:border-box}
button{font:inherit;color:inherit;cursor:pointer}
button:disabled{opacity:.55;cursor:default}
button:focus-visible{outline:2px solid var(--vq-focus,var(--_accent));outline-offset:2px}
`;
/** Responsive grid preserving DOM order; projected VqGridItem children. */
@Component({
 selector:"vq-grid",
 imports:[forwardRef(()=>VqGridItem)],
 changeDetection:CD.OnPush,
 host:{
   "[style.--vq-grid-columns]":"safeColumns()",
   "[style.--vq-grid-gap-x]":"safeGapX()",
   "[style.--vq-grid-gap-y]":"safeGapY()",
   "[style.--vq-grid-align]":"align()",
   "[style.--vq-grid-row-height]":"safeRowHeight()",
 },
 styles:[common,`
:host{display:grid;container:vq-grid / inline-size;min-inline-size:0;max-inline-size:100%;grid-template-columns:repeat(var(--vq-grid-columns),minmax(0,1fr));grid-auto-rows:var(--vq-grid-row-height);column-gap:var(--vq-grid-gap-x);row-gap:var(--vq-grid-gap-y);align-items:var(--vq-grid-align)}
 :host([hidden]){display:none}
.vq-grid-tile{min-block-size:100%;border:1px solid var(--_border);border-radius:var(--vq-radius,8px);padding:var(--vq-grid-tile-padding,.75rem);background:var(--vq-grid-tile-bg,var(--_surface));overflow-wrap:anywhere}
.vq-grid-tile span{font-weight:600}
.vq-grid-tile p{font-size:.875rem;margin:.25rem 0 0;color:var(--_muted)}
`],
 template:`@for(tile of tiles();track tile.id){<vq-grid-item [span]="tile.span??24" [responsive]="tile.responsive??{}" [rowSpan]="tile.rowSpan??1"><div class="vq-grid-tile"><span>{{tile.label}}</span>@if(tile.description){<p>{{tile.description}}</p>}</div></vq-grid-item>}<ng-content/>`,
})
export class VqGrid {
 tiles=input<readonly VqGridTile[]>([]);
 columns=input(24);
 gapX=input(12);
 gapY=input(12);
 align=input<VqLayoutAlign>("stretch");
 rowHeight=input<number|"auto">("auto");
 readonly safeColumns=computed(()=>integer(this.columns(),1,24,24));
 readonly safeGapX=computed(()=>length(this.gapX(),0,96,12));
 readonly safeGapY=computed(()=>length(this.gapY(),0,96,12));
 readonly safeRowHeight=computed(()=>this.rowHeight()==="auto"?"auto":length(this.rowHeight() as number,0,1200,0));
}

@Component({
 selector:"vq-grid-item",
 changeDetection:CD.OnPush,
 host:{
   "[style.--vq-grid-span-xs]":"resolved().xs",
   "[style.--vq-grid-span-sm]":"resolved().sm",
   "[style.--vq-grid-span-md]":"resolved().md",
   "[style.--vq-grid-span-lg]":"resolved().lg",
   "[style.--vq-grid-span-xl]":"resolved().xl",
   "[style.--vq-grid-span-xxl]":"resolved().xxl",
   "[style.--vq-grid-row-span]":"safeRowSpan()",
 },
 styles:[common,`
:host{display:block;min-inline-size:0;min-block-size:0;overflow-wrap:anywhere;--_vq-active-span:var(--vq-grid-span-xs);grid-column:span min(var(--_vq-active-span),var(--vq-grid-columns,24));grid-row:span var(--vq-grid-row-span)}
:host([hidden]){display:none}
@container vq-grid (min-width:576px){:host{--_vq-active-span:var(--vq-grid-span-sm)}}
@container vq-grid (min-width:768px){:host{--_vq-active-span:var(--vq-grid-span-md)}}
@container vq-grid (min-width:992px){:host{--_vq-active-span:var(--vq-grid-span-lg)}}
@container vq-grid (min-width:1200px){:host{--_vq-active-span:var(--vq-grid-span-xl)}}
@container vq-grid (min-width:1600px){:host{--_vq-active-span:var(--vq-grid-span-xxl)}}
`],
 template:"<ng-content />",
})
export class VqGridItem {
 span=input(24);
 responsive=input<VqResponsiveSpan>({});
 rowSpan=input(1);
 readonly safeRowSpan=computed(()=>integer(this.rowSpan(),1,100,1));
 readonly resolved=computed(()=>{
   const r=this.responsive(),span=integer(this.span(),1,24,24);
   const xs=integer(r.xs??span,1,24,span),sm=integer(r.sm??xs,1,24,xs),md=integer(r.md??sm,1,24,sm);
   const lg=integer(r.lg??md,1,24,md),xl=integer(r.xl??lg,1,24,lg),xxl=integer(r.xxl??xl,1,24,xl);
   return {xs,sm,md,lg,xl,xxl};
 });
}

export interface VqToolbarCommand {
 id:string;
 label:string;
 icon?:string;
 disabled?:boolean;
 pressed?:boolean;
 iconOnly?:boolean;
}
/** Projected arbitrary actions retain native Tab order; structured commands form a roving toolbar. */
@Component({
 selector:"vq-toolbar",
 changeDetection:CD.OnPush,
 host:{"[attr.data-density]":"density()","[attr.data-appearance]":"appearance()","[class.vq-toolbar-sticky]":"sticky()"},
 styles:[common,`
:host{display:block;max-inline-size:100%;min-inline-size:0}
:host(.vq-toolbar-sticky){position:sticky;inset-block-start:var(--vq-toolbar-sticky-offset,0);z-index:var(--vq-toolbar-z,2)}
.vq-toolbar-row,.vq-toolbar-actions,.vq-toolbar-leading,.vq-toolbar-commands{display:flex;align-items:center;flex-wrap:wrap;gap:var(--vq-toolbar-gap,.5rem);min-inline-size:0}
.vq-toolbar-row{padding:var(--vq-toolbar-padding,.5rem .75rem);min-block-size:var(--_vq-size);background:var(--vq-toolbar-bg,var(--_surface))}
:host([data-appearance=bordered]) .vq-toolbar-row{border:1px solid var(--_border);border-radius:var(--vq-radius,8px)}
:host([data-appearance=filled]) .vq-toolbar-row{background:var(--vq-toolbar-bg,var(--_wash))}
.vq-toolbar-leading{flex:1;overflow-wrap:anywhere;min-inline-size:min(100%,10rem)}
.vq-toolbar-title{font-weight:650;font-size:var(--_vq-font)}
.vq-toolbar-actions{margin-inline-start:auto}
.vq-toolbar-commands button{display:inline-flex;align-items:center;justify-content:center;gap:.3rem;min-block-size:var(--_vq-size);min-inline-size:var(--_vq-size);padding:var(--_vq-block-pad) var(--_vq-inline-pad);font-size:var(--_vq-font);border:1px solid transparent;border-radius:var(--vq-radius,8px);background:transparent;overflow-wrap:anywhere;text-align:center}
.vq-toolbar-commands button:not(:disabled):hover,.vq-toolbar-commands button[aria-pressed=true]{background:var(--_wash);border-color:var(--_border)}
.vq-toolbar-commands .vq-toolbar-check{font-weight:750}
.vq-toolbar-commands button:disabled{cursor:default}
`],
 template:`
 <div class="vq-toolbar-row">
   <div class="vq-toolbar-leading"><ng-content select="[vqToolbarLeading]"/>@if(title()){<span class="vq-toolbar-title">{{title()}}</span>}<ng-content/></div>
   <div class="vq-toolbar-actions">
     @if(commands().length){
       <div class="vq-toolbar-commands" role="toolbar" [attr.aria-label]="ariaLabel() || title() || 'Commands'" (keydown)="onKeys($event)">
         @for(command of commands();track command.id){
           <button #commandButton type="button" [attr.data-command-id]="command.id" [disabled]="command.disabled"
            [attr.aria-label]="command.iconOnly?command.label:null" [attr.aria-pressed]="command.pressed ?? null"
            [tabIndex]="activeCommand()===command.id?0:-1" (focus)="focusedId.set(command.id)" (click)="execute(command)">
             @if(command.pressed){<span class="vq-toolbar-check" aria-hidden="true">✓</span>}
             @if(command.icon){<span aria-hidden="true">{{command.icon}}</span>}
             @if(!command.iconOnly || !command.icon){<span>{{command.label}}</span>}
           </button>
         }
       </div>
     }
     <ng-content select="[vqToolbarActions]"/>
   </div>
 </div>
 `,
})
export class VqToolbar {
 title=input("");
 ariaLabel=input("");
 commands=input<readonly VqToolbarCommand[]>([]);
 density=input<VqToolbarDensity>("regular");
 appearance=input<"plain"|"bordered"|"filled">("plain");
 sticky=input(false);
 activated=output<VqToolbarCommand>();
 readonly focusedId=signal<string|null>(null);
 private readonly buttons=viewChildren<ElementRef<HTMLButtonElement>>("commandButton");
 readonly available=computed(()=>this.commands().filter(c=>!c.disabled));
 readonly activeCommand=computed(()=>this.available().some(c=>c.id===this.focusedId())?this.focusedId():this.available()[0]?.id??null);
 execute(command:VqToolbarCommand){if(!command.disabled)this.activated.emit(command);}
 onKeys(event:KeyboardEvent){
   if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
   const enabled=this.available();if(!enabled.length)return;
   const index=Math.max(0,enabled.findIndex(c=>c.id===this.activeCommand()));
   const rtl=(event.currentTarget as HTMLElement).ownerDocument.defaultView?.getComputedStyle(event.currentTarget as Element).direction==="rtl";
   let next:number;
   switch(event.key){
     case "Home":next=0;break;case "End":next=enabled.length-1;break;
     case "ArrowLeft":next=(index+(rtl?1:-1)+enabled.length)%enabled.length;break;
     case "ArrowRight":next=(index+(rtl?-1:1)+enabled.length)%enabled.length;break;
     default:return;
   }
   event.preventDefault();
   const id=enabled[next].id;this.focusedId.set(id);
   this.buttons().find(el=>el.nativeElement.dataset["commandId"]===id)?.nativeElement.focus();
 }
}

@Component({
 selector:"vq-page-header",
 changeDetection:CD.OnPush,
 host:{"[attr.data-density]":"density()","[attr.data-bordered]":"bordered()"},
 styles:[common,`
:host{display:block;min-inline-size:0;max-inline-size:100%}
header{padding:var(--vq-page-header-padding,1rem);background:var(--vq-page-header-bg,var(--_surface));min-inline-size:0}
:host([data-bordered=true]) header{border:1px solid var(--_border);border-radius:var(--vq-radius,8px)}
.vq-page-breadcrumbs:empty,.vq-page-extra:empty,.vq-page-tags:empty,.vq-page-content:empty{display:none}
.vq-page-breadcrumbs{margin-block-end:.75rem}
.vq-page-heading{display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:.75rem}
.vq-page-leading{display:flex;gap:.5rem;align-items:flex-start;min-inline-size:0;flex:1 1 15rem}
.vq-page-copy{flex:1;min-inline-size:0;overflow-wrap:anywhere}
.vq-page-title{font-size:var(--vq-page-title-size,1.25rem);line-height:1.3;margin:0;font-weight:700}
.vq-page-subtitle{font-size:var(--_vq-font);color:var(--_muted);margin:.3rem 0 0}
.vq-page-tags{display:flex;flex-wrap:wrap;align-items:center;gap:.35rem;margin-block-start:.45rem}
.vq-page-extra{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin-inline-start:auto}
.vq-page-back{display:grid;place-items:center;flex:none;min-inline-size:var(--_vq-size);min-block-size:var(--_vq-size);border:1px solid var(--_border);border-radius:var(--vq-radius,8px);background:transparent}
.vq-page-back:hover:enabled{background:var(--_wash)}
.vq-page-back svg{width:1rem;height:1rem}
.vq-page-back:dir(rtl) svg{transform:scaleX(-1)}
.vq-page-content{margin-block-start:.75rem;overflow-wrap:anywhere;min-inline-size:0}
`],
 template:`
 <header>
   <div class="vq-page-breadcrumbs"><ng-content select="[vqPageBreadcrumbs]"/></div>
   <div class="vq-page-heading">
     <div class="vq-page-leading">
       @if(showBack()){
         <button type="button" class="vq-page-back" [attr.aria-label]="backLabel()" [disabled]="backDisabled()" (click)="back.emit()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M19 12H5m7-7-7 7 7 7"/></svg>
         </button>
       }
       <div class="vq-page-copy">
         @if(title()){@switch(headingLevel()){
           @case(1){<h1 class="vq-page-title">{{title()}}</h1>}
           @case(2){<h2 class="vq-page-title">{{title()}}</h2>}
           @case(3){<h3 class="vq-page-title">{{title()}}</h3>}
           @case(4){<h4 class="vq-page-title">{{title()}}</h4>}
           @case(5){<h5 class="vq-page-title">{{title()}}</h5>}
           @default{<h6 class="vq-page-title">{{title()}}</h6>}
         }}
         @if(subtitle()){<p class="vq-page-subtitle">{{subtitle()}}</p>}
         <div class="vq-page-tags"><ng-content select="[vqPageTags]"/></div>
       </div>
     </div>
     <div class="vq-page-extra"><ng-content select="[vqPageActions]"/></div>
   </div>
   <div class="vq-page-content"><ng-content/></div>
 </header>
 `,
})
export class VqPageHeader {
 title=input("");
 subtitle=input("");
 headingLevel=input<1|2|3|4|5|6>(1);
 density=input<VqToolbarDensity>("regular");
 bordered=input(false);
 showBack=input(false);
 backLabel=input("Go back");
 backDisabled=input(false);
 back=output<void>();
}

let layoutId=0;
/** Non-modal persistent desktop sidebar; small layouts expose the same content in a stack. */
@Component({
 selector:"vq-layout",
 changeDetection:CD.OnPush,
 imports:[VqFocusScope],
 host:{"[style.--vq-layout-sidebar-width]":"safeWidth()","[attr.data-compact]":"compact()","[attr.data-side]":"side()","[attr.data-sidebar-visible]":"visible()","[attr.data-mode]":"mode()"},
 styles:[common,`
 :host{position:relative;display:grid;grid-template-columns:minmax(0,1fr);grid-template-areas:"header" "content" "footer";gap:var(--vq-layout-gap,.75rem);min-inline-size:0;max-inline-size:100%;align-items:start}
:host([data-sidebar-visible=true][data-mode=side][data-compact=false][data-side=start]){grid-template-columns:minmax(0,min(var(--vq-layout-sidebar-width),45%)) minmax(0,1fr);grid-template-areas:"header header" "sidebar content" "footer footer"}
:host([data-sidebar-visible=true][data-mode=side][data-compact=false][data-side=end]){grid-template-columns:minmax(0,1fr) minmax(0,min(var(--vq-layout-sidebar-width),45%));grid-template-areas:"header header" "content sidebar" "footer footer"}
:host([data-sidebar-visible=true][data-mode=stack]){grid-template-areas:"header" "sidebar" "content" "footer"}
.vq-layout-header{grid-area:header;display:flex;align-items:center;flex-wrap:wrap;gap:.5rem;min-inline-size:0}
.vq-layout-header:empty,.vq-layout-footer:empty{display:none}
.vq-layout-sidebar{grid-area:sidebar;min-inline-size:0;overflow-wrap:anywhere;background:var(--vq-layout-sidebar-bg,var(--_surface));border:1px solid var(--_border);border-radius:var(--vq-radius,8px);padding:var(--vq-layout-sidebar-padding,.75rem);min-block-size:0}
.vq-layout-sidebar[hidden]{display:none}
.vq-layout-content{grid-area:content;min-inline-size:0;overflow-wrap:anywhere}
.vq-layout-footer{grid-area:footer;min-inline-size:0}
.vq-layout-trigger{padding:.5rem;display:inline-flex;align-items:center;justify-content:center;gap:.35rem;min-inline-size:var(--_vq-size);min-block-size:var(--_vq-size);border:1px solid var(--_border);border-radius:var(--vq-radius,8px);background:var(--_surface);font-size:var(--_vq-font)}
.vq-layout-trigger:hover{background:var(--_wash)}
:host([data-mode=over]) .vq-layout-sidebar,:host([data-mode=push]) .vq-layout-sidebar{position:absolute;grid-area:content;inset-block-start:0;inset-inline-start:0;width:min(var(--vq-layout-sidebar-width),90%);max-block-size:100%;overflow:auto;z-index:3;box-shadow:0 8px 26px #0004;box-sizing:border-box}
:host([data-mode=over][data-side=end]) .vq-layout-sidebar,:host([data-mode=push][data-side=end]) .vq-layout-sidebar{inset-inline-start:auto;inset-inline-end:0}
.vq-layout-backdrop{position:absolute;grid-area:content;inset:0;border:0;background:var(--vq-layout-backdrop,#0005);z-index:2;cursor:pointer}
:host([data-mode=push][data-sidebar-visible=true]){overflow-x:clip}
:host([data-mode=push][data-sidebar-visible=true][data-side=start]) .vq-layout-content{transform:translateX(min(var(--vq-layout-sidebar-width),90%))}
:host([data-mode=push][data-sidebar-visible=true][data-side=end]) .vq-layout-content{transform:translateX(calc(-1 * min(var(--vq-layout-sidebar-width),90%)))}
:host([data-mode=push][data-sidebar-visible=true][data-side=start]:dir(rtl)) .vq-layout-content{transform:translateX(calc(-1 * min(var(--vq-layout-sidebar-width),90%)))}
:host([data-mode=push][data-sidebar-visible=true][data-side=end]:dir(rtl)) .vq-layout-content{transform:translateX(min(var(--vq-layout-sidebar-width),90%))}
.vq-layout-close{min-height:var(--_vq-size);margin-block-end:.5rem;background:var(--_surface);color:inherit;border:1px solid var(--_border);border-radius:var(--vq-radius,8px);padding:.3rem .5rem}

`],
 template:`
 <header class="vq-layout-header">
   @if(hasSidebar()&&showSidebarToggle()){
     <button #toggle type="button" class="vq-layout-trigger" [attr.aria-expanded]="visible()" [attr.aria-controls]="sidebarId" (click)="toggleSidebar()">
      <span aria-hidden="true">{{visible()?'−':'+'}}</span>{{visible()?hideSidebarLabel():showSidebarLabel()}}
     </button>
   }
   @if(headerText()){<span>{{headerText()}}</span>}<ng-content select="[vqLayoutHeader]"/>
 </header>
 @if(floating()&&visible()&&showBackdrop()){<button class="vq-layout-backdrop" type="button" [attr.aria-label]="hideSidebarLabel()" tabindex="-1" (click)="closeSidebar(closeOnBackdrop())"></button>}
 <aside class="vq-layout-sidebar" [id]="sidebarId" [hidden]="!visible()" [attr.aria-label]="sidebarLabel()" (keydown.escape)="escapeSidebar($event)">
   <vq-focus-scope [active]="floating()&&visible()&&showBackdrop()" [autoFocus]="true" [escapeReleases]="false">
   @if(floating()){<button class="vq-layout-close" type="button" (click)="closeSidebar(true)">{{hideSidebarLabel()}}</button>}
   @if(sidebarText()){<p>{{sidebarText()}}</p>}<ng-content select="[vqLayoutSidebar]"/>
   </vq-focus-scope>
 </aside>
 <section class="vq-layout-content" [attr.inert]="floating()&&visible()&&showBackdrop()?'':null" [attr.aria-label]="contentLabel() || null" [attr.role]="contentLabel()?'region':null"><ng-content/></section>
 <footer class="vq-layout-footer">@if(footerText()){<small>{{footerText()}}</small>}<ng-content select="[vqLayoutFooter]"/></footer>
 `,
})
export class VqLayout {
 headerText=input("");
 sidebarText=input("");
 footerText=input("");
 hasSidebar=input(true);
 showSidebarToggle=input(true);
 side=input<"start"|"end">("start");
 sidebarMode=input<"side"|"over"|"push">("side");
 compactMode=input<"stack"|"over"|"push">("stack");
 showBackdrop=input(true);
 closeOnBackdrop=input(true);
 closeOnEscape=input(true);
 readonly mode=computed(()=>this.compact()?this.compactMode():this.sidebarMode());
 readonly floating=computed(()=>this.mode()==="over"||this.mode()==="push");
 sidebarWidth=input(240);
 breakpoint=input(700);
 sidebarOpen=model(true);
 compactSidebarOpen=model(false);
 sidebarLabel=input("Sidebar");
 contentLabel=input("");
 showSidebarLabel=input("Show sidebar");
 hideSidebarLabel=input("Hide sidebar");
 compactChange=output<boolean>();
 readonly sidebarId="vq-layout-sidebar-"+layoutId++;
 readonly compact=signal(false);
 readonly safeWidth=computed(()=>length(this.sidebarWidth(),120,640,240));
 readonly visible=computed(()=>this.hasSidebar() && (this.compact()?this.compactSidebarOpen():this.sidebarOpen()));
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef);
 private readonly zone=inject(NgZone);
 private readonly toggle=viewChild<ElementRef<HTMLButtonElement>>("toggle");
 constructor(){
   afterRenderEffect(cleanup=>{
     const el=this.host.nativeElement,win=el.ownerDocument.defaultView;
     const breakpoint=integer(this.breakpoint(),240,1600,700);
     if(!win)return;
     const update=(width:number)=>{
       const next=width<breakpoint;
       if(this.compact()!==next)this.zone.run(()=>{this.compact.set(next);this.compactChange.emit(next);});
     };
     this.zone.runOutsideAngular(()=>{
       update(el.getBoundingClientRect().width);
       if(win.ResizeObserver){
         const observer=new win.ResizeObserver(entries=>{if(entries[0])update(entries[0].contentRect.width);});
         observer.observe(el);cleanup(()=>observer.disconnect());
       }else{
         const listener=()=>update(el.getBoundingClientRect().width);
         win.addEventListener("resize",listener);cleanup(()=>win.removeEventListener("resize",listener));
       }
     });
   });
 }
 toggleSidebar(){if(!this.hasSidebar())return;if(this.compact())this.compactSidebarOpen.update(v=>!v);else this.sidebarOpen.update(v=>!v);}
 closeSidebar(allowed=true){if(!allowed||!this.visible())return;if(this.compact())this.compactSidebarOpen.set(false);else this.sidebarOpen.set(false);this.toggle()?.nativeElement.focus({preventScroll:true});}
 escapeSidebar(event:Event){if(this.closeOnEscape()&&(this.compact()||this.floating())&&this.visible()&&!event.defaultPrevented){event.preventDefault();event.stopPropagation();this.closeSidebar(true);}}
}

export type VqFlexDirection='row'|'row-reverse'|'column'|'column-reverse';
export type VqFlexWrap='nowrap'|'wrap'|'wrap-reverse';
export type VqFlexAlign='start'|'center'|'end'|'stretch'|'baseline';
export type VqFlexJustify='start'|'center'|'end'|'space-between'|'space-around'|'space-evenly';
export type VqLayoutGap=number|'small'|'medium'|'large'|string;
function layoutGap(value:VqLayoutGap):string{
 if(typeof value==='number')return (Number.isFinite(value)?Math.max(0,Math.min(256,value)):8)+'px';
 if(value==='small')return 'var(--vq-space-small,4px)';if(value==='medium')return 'var(--vq-space-medium,8px)';if(value==='large')return 'var(--vq-space-large,16px)';
 return /^(?:0|\d+(?:\.\d+)?(?:px|rem|em|%|vw|vh)|var\(--[a-zA-Z0-9_-]+\))$/.test(value)?value:'8px';
}
/** A projection-only, logical flex container. No generated children or visual reordering beyond explicit direction. */
@Component({selector:'vq-flex',changeDetection:CD.OnPush,host:{'[style.flex-direction]':'direction()','[style.flex-wrap]':'wrap()','[style.align-items]':'align()','[style.justify-content]':'justify()','[style.gap]':'resolvedGap()','[style.display]':'inline()?"inline-flex":"flex"'},styles:[`:host{display:flex;min-inline-size:0;max-inline-size:100%;box-sizing:border-box}:host([hidden]){display:none!important}`],template:'<ng-content/>'})
export class VqFlex{
 direction=input<'row'|'row-reverse'|'column'|'column-reverse'>('row');wrap=input<'nowrap'|'wrap'|'wrap-reverse'>('nowrap');align=input<'start'|'center'|'end'|'stretch'|'baseline'>('stretch');justify=input<'start'|'center'|'end'|'space-between'|'space-around'|'space-evenly'>('start');gap=input<VqLayoutGap>('medium');inline=input(false);resolvedGap=computed(()=>layoutGap(this.gap()));
}
/** Consistent spacing of caller-projected semantic content. */
@Component({selector:'vq-space',changeDetection:CD.OnPush,host:{'[style.flex-direction]':'direction()==="vertical"?"column":"row"','[style.flex-wrap]':'wrap()?"wrap":"nowrap"','[style.align-items]':'align()','[style.gap]':'resolvedGap()','[style.display]':'block()?"flex":"inline-flex"'},styles:[`:host{display:inline-flex;min-inline-size:0;max-inline-size:100%;box-sizing:border-box}:host([hidden]){display:none!important}`],template:'<ng-content/>'})
export class VqSpace{
 direction=input<'horizontal'|'vertical'>('horizontal');gap=input<VqLayoutGap>('medium');align=input<'start'|'center'|'end'|'stretch'|'baseline'>('center');wrap=input(false);block=input(false);resolvedGap=computed(()=>layoutGap(this.gap()));
}
