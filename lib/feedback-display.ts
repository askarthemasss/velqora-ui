import { ChangeDetectionStrategy as CD, Component, computed, input, model, output, signal, inject, LOCALE_ID, TemplateRef } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { controlDensity } from './density';

export type VqFeedbackTone = 'neutral' | 'info' | 'success' | 'warning' | 'error';
export type VqFeedbackDensity = 'compact' | 'regular' | 'large';
const baseStyles = controlDensity + `
:host{font:inherit;color:inherit;--_accent:var(--vq-accent,#5848d4);--_surface:var(--vq-surface,Canvas);--_border:var(--vq-border,light-dark(#cdd1e0,#555a6e));--_muted:var(--vq-muted,light-dark(#55586b,#b8bbc9));--_tone:var(--_muted)}
*,*::before,*::after{box-sizing:border-box}
button{font:inherit;color:inherit}
button:focus-visible{outline:2px solid var(--vq-focus,var(--_accent));outline-offset:2px}
[data-tone=info]{--_tone:light-dark(#254ba7,#a8bbff)}
[data-tone=success]{--_tone:light-dark(#17643c,#85d4a6)}
[data-tone=warning]{--_tone:light-dark(#8a4b00,#f7c479)}
[data-tone=error]{--_tone:light-dark(#a92328,#ffb0b2)}
`;

@Component({
 selector:'vq-statistic',changeDetection:CD.OnPush,imports:[NgTemplateOutlet],
 styles:[baseStyles,`
:host{display:block;min-inline-size:0}
dl{margin:0;min-inline-size:0}
dt{color:var(--_muted);font-size:.875rem;overflow-wrap:anywhere}
dd{margin:.35rem 0 0;display:flex;align-items:baseline;flex-wrap:wrap;gap:.2em;color:var(--vq-statistic-color,var(--_tone));font-size:var(--vq-statistic-size,1.75rem);font-weight:650;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.affix{font-size:.7em;font-weight:500}
[data-tone=neutral]{--_tone:CanvasText}
`],
 template:`<dl [attr.aria-busy]="loading()" [attr.data-tone]="tone()"><dt>{{label()}}</dt><dd>
 @if(loading()){<span role="status">{{loadingLabel()}}</span>}@else{
 @if(prefix()){<span class="affix">{{prefix()}}</span>}
 @if(valueTemplate();as tmpl){<ng-container [ngTemplateOutlet]="tmpl" [ngTemplateOutletContext]="{$implicit:value()}"/>}@else{<span class="value">{{formatted()}}</span>}
 @if(suffix()){<span class="affix">{{suffix()}}</span>}
 }</dd></dl>`
})
export class VqStatistic {
 label = input('Statistic');value = input<number|string|null>(null);locale = input(inject(LOCALE_ID));
 precision = input<number|null>(null);useGrouping = input(true);prefix = input('');suffix = input('');
 tone = input<VqFeedbackTone>('neutral');loading = input(false);loadingLabel = input('Loading…');placeholder = input('—');
 valueTemplate = input<TemplateRef<{$implicit:number|string|null}>|null>(null);
 readonly formatted=computed(()=>{const value=this.value();if(value===null||typeof value==='number'&&!Number.isFinite(value))return this.placeholder();if(typeof value==='string')return value;const p=this.precision();const fixed=p!==null&&Number.isFinite(p)?Math.min(20,Math.max(0,Math.trunc(p))):null;const options:Intl.NumberFormatOptions={useGrouping:this.useGrouping(),...(fixed===null?{maximumFractionDigits:20}:{minimumFractionDigits:fixed,maximumFractionDigits:fixed})};try{return new Intl.NumberFormat(this.locale(),options).format(value)}catch{return new Intl.NumberFormat('en-US',options).format(value)}})
}

@Component({
 selector:'vq-tag',changeDetection:CD.OnPush,
 host:{'[attr.data-density]':'density()','[hidden]':'!visible()'},
 styles:[baseStyles,`
:host{display:inline-flex;vertical-align:middle;max-inline-size:100%}:host([hidden]){display:none}
.tag{display:inline-flex;align-items:center;min-inline-size:0;max-inline-size:100%;gap:.2rem;border:1px solid var(--_border);border-radius:var(--vq-tag-radius,6px);color:var(--vq-tag-color,var(--_tone));background:var(--vq-tag-background,color-mix(in srgb,var(--_tone) 8%,var(--_surface)));font-size:var(--_vq-font);min-block-size:var(--_vq-target);padding-inline:.4rem;overflow-wrap:anywhere}
.tag[data-bordered=false]{border-color:transparent}
.tag[data-checked=true]{border-color:var(--_accent);box-shadow:inset 0 0 0 1px var(--_accent);color:var(--vq-tag-checked-color,CanvasText);background:color-mix(in srgb,var(--_accent) 15%,var(--_surface))}
.tag[data-disabled=true]{opacity:.58}
button{background:none;border:0;cursor:pointer;min-block-size:var(--_vq-target);padding:.05rem .2rem;border-radius:4px}
button:disabled{cursor:not-allowed}
.close{min-inline-size:var(--_vq-target);flex:none}
.content{min-inline-size:0;white-space:normal;overflow-wrap:anywhere}
[data-tone=neutral]{--_tone:CanvasText}
`],
 template:`<span class="tag" [attr.data-tone]="tone()" [attr.data-bordered]="bordered()" [attr.data-checked]="checkable()&&checked()" [attr.data-disabled]="disabled()">
 @if(checkable()){<button type="button" class="content" [attr.aria-pressed]="checked()" [disabled]="disabled()" (click)="toggle()">{{label()}}</button>}
 @else{<span class="content">{{label()}}<ng-content/></span>}
 @if(removable()){<button class="close" type="button" [attr.aria-label]="removeLabel() || 'Remove '+label()" [disabled]="disabled()" (click)="remove()">×</button>}
 </span>`
})
export class VqTag {
 label = input('');tone = input<VqFeedbackTone>('neutral');bordered = input(true);
 checkable = input(false);removable = input(false);disabled = input(false);density = input<VqFeedbackDensity>('regular');
 checked = model(false);visible = model(true);removeLabel = input('');removed = output<void>();
 toggle(){if(!this.disabled()&&this.checkable())this.checked.update(v=>!v)}
 remove(){if(!this.disabled()&&this.removable()&&this.visible()){this.visible.set(false);this.removed.emit()}}
}

export interface VqTimelineItem { id:string; title:string; description?:string; time?:string; dateTime?:string; tone?:VqFeedbackTone; statusLabel?:string; marker?:string; position?:'start'|'end' }
@Component({
 selector:'vq-timeline',changeDetection:CD.OnPush,imports:[NgTemplateOutlet],
 styles:[baseStyles,`
:host{display:block;min-inline-size:0;container-type:inline-size}
ol{list-style:none;margin:0;padding:0;display:grid;gap:0}
li{position:relative;display:grid;grid-template-columns:1.35rem minmax(0,1fr);column-gap:.7rem;min-inline-size:0;padding-block-end:1rem}
li::before{content:'';position:absolute;inset-block:.6rem -.6rem;inset-inline-start:.64rem;border-inline-start:2px solid var(--vq-timeline-line,var(--_border))}
li:last-child::before{display:none}
.marker{z-index:1;display:grid;place-items:center;grid-column:1;grid-row:1;inline-size:1.35rem;block-size:1.35rem;border-radius:50%;border:2px solid var(--_tone);background:var(--_surface);color:var(--_tone);font-size:.75rem;font-weight:bold}
.content{grid-column:2;grid-row:1;min-inline-size:0;overflow-wrap:anywhere}
.title{font-weight:600}.description,time,.status{display:block;color:var(--_muted);font-size:.875rem;margin-block-start:.2rem}.status{color:var(--_tone)}
[data-side=end],:host(:dir(ltr)) [data-side=right],:host(:dir(rtl)) [data-side=left]{grid-template-columns:minmax(0,1fr) 1.35rem}
[data-side=end]::before,:host(:dir(ltr)) [data-side=right]::before,:host(:dir(rtl)) [data-side=left]::before{inset-inline-start:auto;inset-inline-end:.64rem}
[data-side=end] .content,:host(:dir(ltr)) [data-side=right] .content,:host(:dir(rtl)) [data-side=left] .content{grid-column:1;text-align:end}
[data-side=end] .marker,:host(:dir(ltr)) [data-side=right] .marker,:host(:dir(rtl)) [data-side=left] .marker{grid-column:2}
@container(min-width:30rem){
 ol[data-align=alternate] li,ol[data-align=custom] li{grid-template-columns:minmax(0,1fr) 1.35rem minmax(0,1fr)}
 ol[data-align=alternate] li::before,ol[data-align=custom] li::before{inset-inline-start:calc(50% - 1px);inset-inline-end:auto}
 ol[data-align=alternate] .marker,ol[data-align=custom] .marker{grid-column:2}
 ol[data-align=alternate] .content,ol[data-align=custom] .content{grid-column:3}
 ol[data-align=alternate] [data-side=end] .content,ol[data-align=custom] [data-side=end] .content{grid-column:1}
}
`],
 template:`<ol role="list" [attr.aria-label]="ariaLabel()" [attr.data-align]="alignment()">
 @for(item of ordered();track item.id;let index=$index){<li [attr.data-tone]="item.tone || 'neutral'" [attr.data-side]="side(item,index)">
 <span class="marker" aria-hidden="true">{{item.marker || glyph(item.tone)}}</span>
 <div class="content">@if(itemTemplate();as tpl){<ng-container [ngTemplateOutlet]="tpl" [ngTemplateOutletContext]="{$implicit:item,index:index}"/>}@else{
 <div class="title">{{item.title}}</div>
 @if(item.statusLabel || (item.tone && item.tone!=='neutral')){<span class="status">{{item.statusLabel || item.tone}}</span>}
 @if(item.time){<time [attr.datetime]="item.dateTime || null">{{item.time}}</time>}
 @if(item.description){<div class="description">{{item.description}}</div>}
 }</div></li>}
 @if(pending()){<li data-tone="info" [attr.data-side]="side({id:'pending',title:pending()},ordered().length)"><span class="marker" aria-hidden="true">…</span><div class="content">{{pending()}}</div></li>}
 </ol>`
})
export class VqTimeline {
 items = input<readonly VqTimelineItem[]>([]);alignment = input<'start'|'end'|'left'|'right'|'alternate'|'custom'>('start');
 reverse = input(false);ariaLabel = input('Timeline');pending = input('');
 itemTemplate = input<TemplateRef<{$implicit:VqTimelineItem,index:number}>|null>(null);
 readonly ordered=computed(()=>this.reverse()?[...this.items()].reverse():this.items());
 side(item:Pick<VqTimelineItem,'position'|'id'|'title'>,index:number){const alignment=this.alignment();if(alignment==='alternate')return index%2?'end':'start';if(alignment==='custom')return item.position||'start';return alignment}
 glyph(tone?:VqFeedbackTone){return tone==='success'?'✓':tone==='error'?'×':tone==='warning'?'!':''}
}

export type VqResultStatus='success'|'error'|'info'|'warning'|'403'|'404'|'500';
export interface VqResultAction { id:string; label:string; disabled?:boolean; primary?:boolean }
@Component({
 selector:'vq-result',changeDetection:CD.OnPush,imports:[NgTemplateOutlet],
 styles:[baseStyles,`
:host{display:block;min-inline-size:0}
.result{text-align:center;padding:var(--vq-result-padding,1.5rem 1rem);overflow-wrap:anywhere}
.icon{display:grid;place-items:center;margin:0 auto .75rem;inline-size:var(--vq-result-icon-size,3rem);block-size:var(--vq-result-icon-size,3rem);border-radius:50%;color:var(--_tone);border:2px solid var(--_tone);font-size:1.75rem;font-weight:bold}
[data-code=true]{inline-size:auto;max-inline-size:max-content;padding-inline:.6rem;border-radius:.5rem}
.heading{font-size:var(--vq-result-heading-size,1.375rem);font-weight:650;margin:0}
.subtitle{color:var(--_muted);margin:.4rem auto 0;max-inline-size:44rem}
.actions{display:flex;justify-content:center;align-items:center;gap:.5rem;flex-wrap:wrap;margin-block-start:1rem}
.actions:empty{display:none}
button{border:1px solid var(--_border);background:var(--_surface);border-radius:var(--vq-radius,6px);min-height:var(--_vq-size);padding:.4rem .9rem;cursor:pointer;max-inline-size:100%;overflow-wrap:anywhere}
button[data-primary=true]{color:var(--vq-result-primary-color,CanvasText);border:2px solid var(--_accent);background:color-mix(in srgb,var(--_accent) 15%,var(--_surface))}
button:disabled{opacity:.58;cursor:not-allowed}
`],
 host:{'[attr.data-density]':'density()'},
 template:`<section class="result" [attr.data-tone]="tone()" [attr.aria-label]="accessibleTitle()" [attr.role]="announce()?'status':null">
 @if(iconTemplate();as tpl){<div aria-hidden="true"><ng-container [ngTemplateOutlet]="tpl"/></div>}@else{<span class="icon" aria-hidden="true" [attr.data-code]="isCode()">{{icon() || glyph()}}</span>}
 <div class="heading" role="heading" [attr.aria-level]="level()">{{title() || defaultTitle()}}</div>
 @if(subtitle()){<p class="subtitle">{{subtitle()}}</p>}
 <ng-content/>
 <div class="actions">@for(action of actions();track action.id){<button type="button" [attr.data-primary]="action.primary || false" [disabled]="action.disabled || false" (click)="actionSelected.emit(action.id)">{{action.label}}</button>}<ng-content select="[vqResultActions]"/></div>
 </section>`
})
export class VqResult {
 status = input<VqResultStatus>('info');title = input('');subtitle = input('');icon = input('');
 iconTemplate = input<TemplateRef<void>|null>(null);actions = input<readonly VqResultAction[]>([]);
 headingLevel = input(2);announce = input(false);density = input<VqFeedbackDensity>('regular');
 actionSelected = output<string>();
 readonly isCode=computed(()=>['403','404','500'].includes(this.status()));
 readonly tone=computed(()=>this.isCode()?'error':this.status());
 readonly level=computed(()=>Math.max(1,Math.min(6,Math.trunc(this.headingLevel())||2)));
 readonly defaultTitle=computed(()=>({success:'Success',error:'Error',info:'Information',warning:'Warning','403':'Access denied','404':'Not found','500':'Server error'})[this.status()]);
 readonly accessibleTitle=computed(()=>this.defaultTitle()+': '+(this.title()||this.defaultTitle()));
 readonly glyph=computed(()=>({success:'✓',error:'×',info:'i',warning:'!','403':'403','404':'404','500':'500'})[this.status()]);
}
