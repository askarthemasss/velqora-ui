import {
  ChangeDetectionStrategy as CD, Component, TemplateRef, computed, input, model, output, signal,
} from "@angular/core";
import { NgTemplateOutlet } from "@angular/common";
import { controlDensity } from "./density";

export type VqDisplayDensity = "compact" | "regular" | "large";
export type VqAvatarSize = "small" | "regular" | "large" | number;
export type VqAvatarShape = "circle" | "square";
export interface VqAvatarItem {
  id: string;
  name: string;
  src?: string;
  initials?: string;
  icon?: string;
}
const densityHost = {"[attr.data-density]":"density()"};
const displayStyles = controlDensity + `
:host{color:inherit;font:inherit;--_accent:var(--vq-accent,#5848d4);--_surface:var(--vq-surface,Canvas);--_border:var(--vq-border,light-dark(#cdd1e0,#555a6e));--_muted:var(--vq-muted,light-dark(#55586b,#b8bbc9));--_wash:color-mix(in srgb,var(--_accent) 9%,var(--_surface))}
*,*::before,*::after{box-sizing:border-box}
button,a{font:inherit;color:inherit}
button:focus-visible,a:focus-visible{outline:2px solid var(--vq-focus,var(--_accent));outline-offset:2px}
`;
function avatarPixels(value: VqAvatarSize): number {
  return typeof value === "number" ? (Number.isFinite(value) ? Math.min(160,Math.max(16,value)) : 40) : ({small:28,regular:40,large:56})[value] ?? 40;
}
interface AvatarImageSource { src:string|null; srcSet:string|null; sizes:string|null; }
function nameInitials(name: string): string {
  return name.trim().split(/\s+/u).filter(Boolean).slice(0,2).map(word=>Array.from(word)[0] ?? "").join("").toLocaleUpperCase();
}

@Component({
  selector:"vq-avatar",
  changeDetection:CD.OnPush,
  host:{"[attr.role]":"accessibleLabel() ? 'img' : null","[attr.aria-label]":"accessibleLabel() || null","[attr.aria-hidden]":"accessibleLabel() ? null : 'true'","[style.--vq-avatar-computed-size]":"pixels() + 'px'","[attr.data-shape]":"shape()"},
  styles:[displayStyles,`
:host{display:inline-flex;vertical-align:middle;inline-size:var(--vq-avatar-size,var(--vq-avatar-computed-size));block-size:var(--vq-avatar-size,var(--vq-avatar-computed-size));flex:none;max-inline-size:100%;border-radius:50%;align-items:center;justify-content:center;overflow:hidden;background:var(--vq-avatar-bg,color-mix(in srgb,var(--_accent) 14%,var(--_surface)));color:var(--vq-avatar-color,CanvasText);position:relative;line-height:1}
:host([data-shape=square]){border-radius:var(--vq-radius,8px)}
.vq-avatar-fallback{display:grid;place-items:center;inline-size:100%;block-size:100%;font-weight:650;font-size:calc(var(--vq-avatar-size,var(--vq-avatar-computed-size)) * .37);white-space:nowrap;overflow:hidden}
img{position:absolute;inset:0;inline-size:100%;block-size:100%;object-fit:cover;background:var(--_surface);opacity:0}
img[data-loaded=true]{opacity:1}
`],
  template:`
    <span class="vq-avatar-fallback" aria-hidden="true">{{initials() || nameInitials() || icon() || '?'}}</span>
    @for(source of imageSources();track source){
      <img [attr.src]="source.src" [attr.srcset]="source.srcSet" [attr.sizes]="source.sizes" alt="" [attr.data-loaded]="loaded()===source"
       (load)="onImageLoad(source,$event)" (error)="onImageError(source,$event)" />
    }
  `,
})
export class VqAvatar {
  name=input("");
  ariaLabel=input("");
  decorative=input(false);
  src=input<string|null>("");
  srcSet=input("");
  sizes=input("");
  initials=input("");
  icon=input("");
  size=input<VqAvatarSize>("regular");
  shape=input<VqAvatarShape>("circle");
  imageError=output<string>();
  imageLoad=output<string>();
  readonly nameInitials=computed(()=>nameInitials(this.name()));
  readonly accessibleLabel=computed(()=>this.decorative()?"":this.ariaLabel()||this.name()||this.initials());
  readonly pixels=computed(()=>avatarPixels(this.size()));
  // Each configuration has its own image identity. Updating srcset/sizes
  // replaces a failed or loaded image even if src did not change, while
  // unrelated appearance changes never reload it. Null src is meaningful:
  // srcset-only responsive images must not request the document URL.
  readonly imageSource=computed<AvatarImageSource|null>(()=>{
    const src=this.src()?.trim()||null,srcSet=this.srcSet().trim()||null,sizes=this.sizes().trim()||null;
    return src||srcSet?{src,srcSet,sizes}:null;
  });
  readonly failed=signal<AvatarImageSource|null>(null);
  readonly loaded=signal<AvatarImageSource|null>(null);
  readonly imageSources=computed(()=>{
    const source=this.imageSource();
    return source && this.failed()!==source ? [source] : [];
  });
  private imageEventSource(source:AvatarImageSource,event:Event):string {
    // Preserve the prior string payload for src-based consumers; srcset-only
    // images report the browser-selected candidate or declared set on failure.
    return source.src || (event.target as HTMLImageElement|null)?.currentSrc || source.srcSet || "";
  }
  onImageLoad(source:AvatarImageSource,event:Event){
    if(source===this.imageSource()){this.loaded.set(source);this.imageLoad.emit(this.imageEventSource(source,event));}
  }
  onImageError(source:AvatarImageSource,event:Event){
    if(source===this.imageSource()){this.failed.set(source);this.loaded.set(null);this.imageError.emit(this.imageEventSource(source,event));}
  }
}

@Component({
  selector:"vq-avatar-group",
  imports:[VqAvatar],
  changeDetection:CD.OnPush,
  host:{"[style.--vq-group-avatar-size]":"pixels()+'px'"},
  styles:[displayStyles,`
:host{display:block;max-inline-size:100%}
ul{display:flex;flex-wrap:wrap;align-items:center;gap:4px 0;padding:2px 0;margin:0;list-style:none}
li{display:flex;flex:none;align-items:center}
li+li{margin-inline-start:calc(var(--vq-avatar-overlap,var(--vq-group-avatar-size) * .22) * -1)}
li vq-avatar,li button{box-shadow:0 0 0 2px var(--_surface)}
button{border:1px solid var(--_border);border-radius:50%;background:var(--_wash);cursor:pointer;min-inline-size:max(24px,var(--vq-group-avatar-size));min-block-size:max(24px,var(--vq-group-avatar-size));padding:0 .35rem;font-size:.75rem;font-weight:650}
@media(pointer:coarse){button{min-inline-size:44px;min-block-size:44px}}
.vq-avatar-group-empty{font-size:.875rem;color:var(--_muted)}
`],
  template:`
    @if(items().length){
      <ul [attr.aria-label]="ariaLabel()">
      @for(item of visibleItems();track item.id){
        <li><vq-avatar [name]="item.name" [src]="item.src || ''" [initials]="item.initials || ''" [icon]="item.icon || ''" [size]="size()" [shape]="shape()"/></li>
      }
      @if(hiddenCount()>0){
        <li><button type="button" [attr.aria-label]="expanded() ? collapseLabel() : expandLabel() + ' ('+hiddenCount()+')'" [attr.aria-expanded]="expanded()" (click)="expanded.set(!expanded())">{{expanded()?'−':'+'+hiddenCount()}}</button></li>
      }
      </ul>
    }@else{<span class="vq-avatar-group-empty">{{emptyText()}}</span>}
  `,
})
export class VqAvatarGroup {
  items=input<readonly VqAvatarItem[]>([]);
  size=input<VqAvatarSize>("regular");
  shape=input<VqAvatarShape>("circle");
  max=input(5);
  expanded=model(false);
  ariaLabel=input("People");
  expandLabel=input("Show more people");
  collapseLabel=input("Show fewer people");
  emptyText=input("No people");
  readonly pixels=computed(()=>avatarPixels(this.size()));
  readonly limitedCount=computed(()=>Number.isFinite(this.max()) ? Math.max(0,Math.floor(this.max())) : 5);
  readonly hiddenCount=computed(()=>Math.max(0,this.items().length-this.limitedCount()));
  readonly visibleItems=computed(()=>this.expanded()?this.items():this.items().slice(0,this.limitedCount()));
}

export interface VqDescriptionItem {
  id: string;
  label: string;
  value?: string | number | boolean | null;
  span?: number;
  valueTemplate?: TemplateRef<{ $implicit: VqDescriptionItem }>;
}
@Component({
  selector:"vq-descriptions",
  imports:[NgTemplateOutlet],
  changeDetection:CD.OnPush,
  host:{...densityHost,"[attr.data-layout]":"layout()","[attr.data-bordered]":"bordered()"},
  styles:[displayStyles,`
:host{display:block;container-type:inline-size;max-inline-size:100%;min-inline-size:0}
header{display:flex;align-items:center;justify-content:space-between;gap:.75rem;flex-wrap:wrap;margin-block-end:.75rem}
header h3{font-size:1rem;margin:0;font-weight:650;overflow-wrap:anywhere}
dl{display:grid;grid-template-columns:repeat(var(--vq-description-columns),minmax(0,1fr));gap:var(--vq-description-gap,1px);margin:0;min-inline-size:0}
.vq-description-item{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);align-content:start;min-inline-size:0;grid-column:span min(var(--vq-description-span),var(--vq-description-columns));font-size:var(--_vq-font)}
dt,dd{margin:0;padding:var(--vq-description-padding,.5rem .75rem);min-inline-size:0;overflow-wrap:anywhere;word-break:normal}
dt{color:var(--_muted);font-weight:550}dd{color:inherit}
:host([data-layout=vertical]) .vq-description-item{grid-template-columns:minmax(0,1fr)}
:host([data-bordered=true]) dl{padding:1px;background:var(--_border);border-radius:var(--vq-radius,8px);overflow:hidden}
:host([data-bordered=true]) dt,:host([data-bordered=true]) dd{background:var(--_surface)}
:host([data-bordered=true]) dt{background:color-mix(in srgb,var(--_accent) 6%,var(--_surface));border-inline-end:1px solid var(--_border)}
:host([data-bordered=true][data-layout=vertical]) dt{border-inline-end:0;border-block-end:1px solid var(--_border)}
:host([data-density=compact]) dt,:host([data-density=compact]) dd{padding:.35rem .5rem}
:host([data-density=large]) dt,:host([data-density=large]) dd{padding:.75rem 1rem}
.vq-description-status{margin:0;color:var(--_muted);font-size:var(--_vq-font);padding:.5rem}
@container(max-width:680px){dl{grid-template-columns:repeat(min(var(--vq-description-columns),2),minmax(0,1fr))}.vq-description-item{grid-column:span min(var(--vq-description-span),var(--vq-description-columns),2)}}
@container(max-width:430px){dl{grid-template-columns:minmax(0,1fr)}.vq-description-item{grid-column:1;grid-template-columns:minmax(0,2fr) minmax(0,3fr)}:host([data-layout=vertical]) .vq-description-item{grid-template-columns:1fr}}
`],
  template:`
    @if(title()){<header><h3>{{title()}}</h3><ng-content select="[vqDescriptionsActions]"/></header>}
    @if(loading()){<p class="vq-description-status" role="status">{{loadingText()}}</p>}
    @else if(items().length===0){<p class="vq-description-status">{{emptyText()}}</p>}
    @else{
      <dl [style.--vq-description-columns]="safeColumns()" [attr.aria-label]="ariaLabel() || title() || null">
      @for(item of items();track item.id){
        <div class="vq-description-item" [style.--vq-description-span]="itemSpan(item.span)">
          <dt>{{item.label}}</dt>
          <dd>@if(item.valueTemplate){<ng-container [ngTemplateOutlet]="item.valueTemplate" [ngTemplateOutletContext]="{$implicit:item}"/>}@else{ {{item.value??missingText()}} }</dd>
        </div>
      }
      </dl>
    }
  `,
})
export class VqDescriptions {
  items=input<readonly VqDescriptionItem[]>([]);
  title=input("");
  ariaLabel=input("");
  columns=input(3);
  layout=input<"horizontal"|"vertical">("horizontal");
  bordered=input(false);
  density=input<VqDisplayDensity>("regular");
  loading=input(false);
  loadingText=input("Loading details…");
  emptyText=input("No details");
  missingText=input("—");
  readonly safeColumns=computed(()=>Number.isFinite(this.columns())?Math.min(6,Math.max(1,Math.floor(this.columns()))):3);
  itemSpan(span:number|undefined){return typeof span==="number"&&Number.isFinite(span)?Math.min(this.safeColumns(),Math.max(1,Math.floor(span))):1;}
}

export interface VqListItem {
  id: string;
  title: string;
  description?: string;
  meta?: string;
  avatar?: VqAvatarItem;
  href?: string;
  external?: boolean;
  disabled?: boolean;
}
function safeLink(href:string|undefined):string|null {
  if(!href || href.trim()!==href || /[\u0000-\u0020\u007f\\]/u.test(href) || href.startsWith("//"))return null;
  if(/^[a-z][a-z\d+.-]*:/iu.test(href)){
    try{const url=new URL(href);return ["https:","http:"].includes(url.protocol) && /^https?:\/\//iu.test(href)?href:null;}catch{return null;}
  }
  return href;
}
@Component({
  selector:"vq-list",
  imports:[VqAvatar,NgTemplateOutlet],
  changeDetection:CD.OnPush,
  host:{...densityHost,"[attr.data-bordered]":"bordered()","[attr.data-split]":"split()"},
  styles:[displayStyles,`
:host{display:block;min-inline-size:0;max-inline-size:100%}
ul{margin:0;padding:0;list-style:none;min-inline-size:0}
:host([data-bordered=true]) ul{border:1px solid var(--_border);border-radius:var(--vq-radius,8px)}
:host([data-split=true]) li+li{border-block-start:1px solid var(--_border)}
li{min-inline-size:0}
.vq-list-row{display:flex;align-items:center;gap:.75rem;inline-size:100%;min-block-size:var(--_vq-size);padding:var(--vq-list-padding,.65rem .75rem);min-inline-size:0;text-align:start;text-decoration:none;color:inherit;line-height:1.4}
button.vq-list-row,a.vq-list-row{border:0;background:transparent;cursor:pointer;font-size:inherit;border-radius:var(--vq-radius,8px)}
button.vq-list-row:hover:enabled,a.vq-list-row:hover{background:var(--_wash)}
.vq-list-row[aria-disabled=true],button:disabled{opacity:.58;cursor:default}
.vq-list-copy{flex:1;min-inline-size:0;display:grid;gap:.15rem;overflow-wrap:anywhere}
.vq-list-title{font-size:var(--_vq-font);font-weight:600}
.vq-list-description,.vq-list-meta{font-size:.8rem;color:var(--_muted);overflow-wrap:anywhere}
.vq-list-meta{max-inline-size:40%;text-align:end}
.vq-list-status{padding:.65rem;color:var(--_muted);font-size:var(--_vq-font);margin:0}
@media(pointer:coarse){button.vq-list-row,a.vq-list-row{min-block-size:44px}}
:host([data-density=compact]) .vq-list-row{padding-block:.35rem}
:host([data-density=large]) .vq-list-row{padding-block:.9rem}
`],
  template:`
    @if(loading()){<p role="status" class="vq-list-status">{{loadingText()}}</p>}
    @else if(items().length===0){<p class="vq-list-status">{{emptyText()}}</p>}
    @else{
      <ul [attr.aria-label]="ariaLabel() || null">
        @for(item of items();track item.id){
          <li>
            @switch(mode()){
              @case("action"){<button type="button" class="vq-list-row" [disabled]="item.disabled" (click)="activated.emit(item)"><ng-container [ngTemplateOutlet]="row" [ngTemplateOutletContext]="{$implicit:item}"/></button>}
              @case("navigation"){
                @if(!item.disabled && link(item.href);as href){<a class="vq-list-row" [href]="href" [attr.target]="item.external?'_blank':null" [attr.rel]="item.external?'noopener noreferrer':null"><ng-container [ngTemplateOutlet]="row" [ngTemplateOutletContext]="{$implicit:item}"/></a>}
                @else{<span class="vq-list-row" aria-disabled="true"><ng-container [ngTemplateOutlet]="row" [ngTemplateOutletContext]="{$implicit:item}"/></span>}
              }
              @default{<span class="vq-list-row"><ng-container [ngTemplateOutlet]="row" [ngTemplateOutletContext]="{$implicit:item}"/></span>}
            }
          </li>
        }
      </ul>
    }
    <ng-template #row let-item>
      @if(item.avatar;as avatar){<vq-avatar [decorative]="true" [name]="avatar.name" [initials]="avatar.initials || ''" [src]="avatar.src || ''" [icon]="avatar.icon || ''" size="small"/>}
      <span class="vq-list-copy"><span class="vq-list-title">{{item.title}}</span>
      @if(item.description){<span class="vq-list-description">{{item.description}}</span>}</span>
      @if(item.meta){<span class="vq-list-meta">{{item.meta}}</span>}
    </ng-template>
  `,
})
export class VqList {
  items=input<readonly VqListItem[]>([]);
  mode=input<"plain"|"navigation"|"action">("plain");
  ariaLabel=input("");
  density=input<VqDisplayDensity>("regular");
  split=input(true);
  bordered=input(false);
  loading=input(false);
  loadingText=input("Loading items…");
  emptyText=input("No items");
  activated=output<VqListItem>();
  link=safeLink;
}
