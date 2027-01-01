import { ChangeDetectionStrategy, Component, Injectable, computed, inject, input, signal } from '@angular/core';

/** Local, declarative SVG geometry only. No SVG strings, URLs or HTML insertion. */
export interface VqIconDefinition {
  readonly paths: readonly string[];
  readonly viewBox?: string;
  readonly filled?: boolean;
  /** Directional arrows may be mirrored in RTL by default. */
  readonly directional?: boolean;
}
const shape = (paths: readonly string[], directional = false): VqIconDefinition => ({ paths, directional });
const builtIn: Readonly<Record<string,VqIconDefinition>> = Object.freeze({
  check: shape(['M4 12l5 5L20 6']),
  close: shape(['M6 6l12 12M18 6L6 18']),
  plus: shape(['M12 4v16M4 12h16']),
  minus: shape(['M4 12h16']),
  search: shape(['M15.5 9.5a6 6 0 1 1-12 0 6 6 0 0 1 12 0zM14 14l6 6']),
  info: shape(['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01']),
  warning: shape(['M12 3L2 20h20L12 3zM12 9v5M12 17h.01']),
  error: shape(['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v6M12 16h.01']),
  back: shape(['M19 12H5m7-7-7 7 7 7'],true),
  forward: shape(['M5 12h14m-7-7 7 7-7 7'],true),
  down: shape(['M6 9l6 6 6-6']),
  up: shape(['M6 15l6-6 6 6']),
  calendar: shape(['M4 6h16v15H4zM4 10h16M8 3v5M16 3v5']),
  clock: shape(['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l4 2']),
  menu: shape(['M4 6h16M4 12h16M4 18h16']),
  settings: shape(['M4 6h16M4 12h16M4 18h16M8 3v6M16 9v6M9 15v6']),
  copy: shape(['M8 8h12v13H8zM16 5V3H4v14h2']),
  download: shape(['M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4']),
  edit: shape(['M4 16L16 4l4 4L8 20H4zM13 7l4 4']),
  delete: shape(['M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7']),
  user: shape(['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21v-2a8 8 0 0 1 16 0v2']),
  mail: shape(['M3 5h18v14H3zM3 6l9 7 9-7']),
  link: shape(['M10 7l3-3a4.2 4.2 0 0 1 6 6l-3 3M14 17l-3 3a4.2 4.2 0 0 1-6-6l3-3M8 16l8-8']),
  refresh: shape(['M20 10a8 8 0 1 0-1 7M20 3v7h-7']),
  lock: shape(['M6 10h12v11H6zM8 10V7a4 4 0 0 1 8 0v3M12 14v3']),
});
const pathPattern=/^[MmZzLlHhVvCcSsQqTtAaEe0-9.,+\-\s]+$/;
function validDefinition(value: VqIconDefinition): VqIconDefinition | null {
  if (!value || !Array.isArray(value.paths) || !value.paths.length || value.paths.length>64 ||
      !value.paths.every(path=>typeof path==='string' && path.length>0 && path.length<=4000 && /^[Mm]/.test(path.trim()) && pathPattern.test(path))) return null;
  const viewBox = value.viewBox ?? '0 0 24 24';
  if (typeof viewBox !== 'string' || !/^[0-9.\-+\s]+$/.test(viewBox)) return null;
  const parts=viewBox.trim().split(/\s+/).map(Number);
  if (parts.length!==4 || !parts.every(Number.isFinite) || parts[2]<=0 || parts[3]<=0) return null;
  return Object.freeze({paths:Object.freeze([...value.paths]),viewBox:parts.join(' '),filled:value.filled===true,directional:value.directional===true});
}
/** Scope registration per application/injector; definitions are copied and validated. */
@Injectable({providedIn:'root'})
export class VqIconRegistry {
  private readonly icons=signal<ReadonlyMap<string,VqIconDefinition>>(
    new Map(Object.entries(builtIn).map(([name,def])=>[name.toLowerCase(),validDefinition(def)!])),
  );
  get(name:string):VqIconDefinition | undefined {return this.icons().get(name)}
  register(name:string, definition:VqIconDefinition):boolean {
    if(!/^[a-z][a-z0-9-]{0,63}$/.test(name))return false;
    const normalized=validDefinition(definition);
    if(!normalized)return false;
    this.icons.update(previous=>new Map(previous).set(name,normalized));
    return true;
  }
  names():readonly string[]{return [...this.icons().keys()].sort()}
}
@Component({
  selector:'vq-icon',
  changeDetection:ChangeDetectionStrategy.OnPush,
  styles:[`
    :host{display:inline-flex;vertical-align:middle;flex:none;justify-content:center;align-items:center;width:var(--vq-icon-size,1.25em);height:var(--vq-icon-size,1.25em);max-width:100%;color:var(--vq-icon-color,currentColor);line-height:1}
    :host:dir(rtl) svg.vq-mirror{transform:scaleX(-1)}
    svg{display:block;width:100%;height:100%;overflow:visible;flex:none;stroke:currentColor;fill:none;stroke-linecap:round;stroke-linejoin:round}
    svg.vq-filled{stroke:none;fill:currentColor}
  `],
  host:{'[style.--vq-icon-size]':'effectiveSize()','[style.--vq-icon-color]':'color() || null','[attr.role]':'accessibleLabel() ? "img" : null','[attr.aria-label]':'accessibleLabel() || null','[attr.aria-hidden]':'accessibleLabel() ? null : "true"'},
  template:`@if(definition();as icon){<svg focusable="false" aria-hidden="true" [attr.viewBox]="icon.viewBox" [class.vq-mirror]="mirrorRtl() ?? icon.directional" [class.vq-filled]="icon.filled" [attr.stroke-width]="effectiveStroke()">
    @for(path of icon.paths;track $index){<path [attr.d]="path" />}
  </svg>}`
})
export class VqIcon {
  name=input('check');
  label=input('');
  decorative=input(false);
  size=input('');
  color=input('');
  strokeWidth=input(1.8);
  mirrorRtl=input<boolean>();
  private readonly registry=inject(VqIconRegistry);
  definition=computed(()=>this.registry.get(this.name().trim()) ?? this.registry.get('info'));
  accessibleLabel=computed(()=>this.decorative()?'':this.label().trim());
  effectiveSize=computed(()=>{
    const size=this.size().trim();
    return /^\d+(?:\.\d+)?(?:px|rem|em)$/.test(size)&&size.length<24?size:null;
  });
  effectiveStroke=computed(()=>Number.isFinite(this.strokeWidth())?Math.max(.5,Math.min(5,this.strokeWidth())):1.8);
}
