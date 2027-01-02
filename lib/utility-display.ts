import {APP_ID,ChangeDetectionStrategy,Component,ElementRef,computed,inject,input,model,output,signal,viewChild} from '@angular/core';
import {VqIcon} from './icon';
function clamp(value:number,min:number,max:number,fallback:number){return Number.isFinite(value)?Math.max(min,Math.min(max,value)):fallback;}
@Component({selector:'vq-comment',changeDetection:ChangeDetectionStrategy.OnPush,
styles:[`
:host{display:block;min-inline-size:0}.vq-comment{display:grid;grid-template-columns:auto minmax(0,1fr);gap:.65rem;padding:.6rem 0;overflow-wrap:anywhere}
.vq-comment-avatar:empty{display:none}.vq-comment-avatar img{width:40px;height:40px;border-radius:50%;object-fit:cover}
.vq-comment-header{display:flex;flex-wrap:wrap;align-items:baseline;gap:.5rem}.vq-comment-header time{color:var(--vq-muted,#5d5e70);font-size:.8rem}
.vq-comment-body{line-height:1.5}.vq-comment-actions{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem}.vq-comment-replies{padding-inline-start:.65rem;margin-block-start:.5rem;border-inline-start:1px solid var(--vq-border,#aaa)}
.vq-comment-replies:empty{display:none}
`],template:`
<article class="vq-comment">
 <div class="vq-comment-avatar"><ng-content select="[vqCommentAvatar]"/>@if(avatarUrl()){<img [src]="avatarUrl()" [alt]="avatarAlt()"/>}</div>
 <div><header class="vq-comment-header">@if(author()){<strong>{{author()}}</strong>}<ng-content select="[vqCommentAuthor]"/>@if(date()){<time [attr.datetime]="dateTime()||null">{{date()}}</time>}<ng-content select="[vqCommentDate]"/></header>
 <div class="vq-comment-body">@if(content()){<p>{{content()}}</p>}<ng-content/></div>
 <footer class="vq-comment-actions"><ng-content select="[vqCommentActions]"/></footer>
 <div class="vq-comment-replies"><ng-content select="[vqCommentReplies]"/></div></div>
</article>`})
export class VqComment{
 author=input('');date=input('');dateTime=input('');content=input('');avatarUrl=input('');avatarAlt=input('');
}
export interface VqChecklistItem{readonly id:string;readonly label:string;readonly description?:string;readonly checked?:boolean;readonly disabled?:boolean;}
@Component({selector:'vq-check-list',imports:[VqIcon],changeDetection:ChangeDetectionStrategy.OnPush,
styles:[`
:host{display:block;min-width:0;max-width:100%}.vq-checklist{border:1px solid var(--vq-border,#a5a4b7);border-radius:var(--vq-radius,8px);padding:.75rem}
header{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap;justify-content:space-between}h3{margin:0;font-size:1rem}
progress{width:100%;accent-color:var(--vq-accent,#5344ce)}ul{list-style:none;margin:0;padding:0;display:grid;gap:.3rem}
label{display:flex;align-items:center;gap:.5rem;padding:.35rem;min-height:32px;box-sizing:border-box;overflow-wrap:anywhere}
label:has(:checked){background:color-mix(in srgb,var(--vq-accent,#5344ce) 12%,Canvas);border-radius:6px}label:has(:disabled){opacity:.55}
label:has(:focus-visible){outline:2px solid var(--vq-focus,#5344ce);outline-offset:1px}small{display:block}
button{border:1px solid var(--vq-border,#a5a4b7);background:var(--vq-surface,Canvas);color:inherit;border-radius:8px;padding:.4rem .6rem;min-height:32px;cursor:pointer}
@media(pointer:coarse){label,button{min-height:44px}button{min-width:44px}}
`],template:`
@if(showTrigger()){<button #trigger type="button" (click)="visible.update(x=>!x)" [attr.aria-expanded]="visible()">{{triggerLabel()}}</button>}
@if(visible()){
<section class="vq-checklist" [attr.aria-label]="title()" role="region">
 <header><h3>{{title()}}</h3><ng-content select="[vqChecklistTitle]"/>@if(dismissible()){<button type="button" [attr.aria-label]="dismissLabel()" (click)="dismiss()"><vq-icon name="close"/></button>}</header>
 @if(showProgress()){<p aria-live="polite">{{checkedCount()}} / {{uniqueItems().length}} {{progressLabel()}}</p>
 <progress [value]="checkedCount()" [max]="uniqueItems().length||1" [attr.aria-label]="progressLabel()"></progress>}
 <ul>@for(item of uniqueItems();track item.id){<li><label><input type="checkbox" [checked]="item.checked===true" [disabled]="item.disabled===true||disabled()" (change)="toggle(item,$event)"/><span>{{item.label}}@if(item.description){<small>{{item.description}}</small>}</span></label></li>}</ul>
 <ng-content select="[vqChecklistFooter]"/>
</section>}`})
export class VqCheckList{
 items=model<readonly VqChecklistItem[]>([]);visible=model(true);title=input('Getting started');disabled=input(false);dismissible=input(true);dismissLabel=input('Dismiss checklist');showTrigger=input(false);triggerLabel=input('Show checklist');progressLabel=input('completed');showProgress=input(true);
 private readonly trigger=viewChild<ElementRef<HTMLButtonElement>>("trigger");
 changed=output<{id:string;checked:boolean}>();dismissed=output<void>();
 uniqueItems=computed(()=>{const seen=new Set<string>();return this.items().filter(x=>!!x.id&&!seen.has(x.id)&&!!seen.add(x.id));});checkedCount=computed(()=>this.uniqueItems().filter(x=>x.checked).length);
 toggle(item:VqChecklistItem,event:Event){const editor=event.target as HTMLInputElement;if(this.disabled()||item.disabled){editor.checked=item.checked===true;return;}const checked=editor.checked;this.items.set(this.items().map(x=>x.id===item.id?{...x,checked}:x));const accepted=this.uniqueItems().find(x=>x.id===item.id)?.checked===true;editor.checked=accepted;if(accepted===checked&&(item.checked===true)!==accepted)this.changed.emit({id:item.id,checked});}
 dismiss(){if(this.dismissible()){this.visible.set(false);if(!this.visible()){this.trigger()?.nativeElement.focus();this.dismissed.emit();}}}
}
/** Displays and copies a caller-provided hash; does not compute hashes or send data. */
@Component({selector:'vq-hash-code',imports:[VqIcon],changeDetection:ChangeDetectionStrategy.OnPush,
styles:[`
:host{display:block;min-width:0;max-inline-size:100%}.vq-hash-row{display:flex;align-items:center;flex-wrap:wrap;gap:.5rem}
.vq-hash-value{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;overflow-wrap:anywhere;min-width:0;flex:1;white-space:pre-wrap}
.vq-hash-value[data-mode=single]{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vq-hash-value[data-mode=grouped]{word-break:break-word}
button{display:inline-flex;align-items:center;gap:.35rem;min-block-size:32px;border:1px solid var(--vq-border,#a5a4b7);background:var(--vq-surface,Canvas);color:inherit;border-radius:8px;padding:.35rem .55rem}
button:focus-visible{outline:2px solid var(--vq-focus,#5344ce);outline-offset:2px}@media(pointer:coarse){button{min-height:44px}}
`],template:`
@if(title()){<strong>{{title()}}</strong>}
<div class="vq-hash-row"><ng-content select="[vqHashLogo]"/><code class="vq-hash-value" [attr.data-mode]="mode()" [attr.title]="mode()==='single'?value():null">{{displayValue()}}</code>
@if(copyable()){<button type="button" (click)="copy()" [attr.aria-label]="copyLabel()" [disabled]="!value()"><vq-icon [name]="status()==='ok'?'check':'copy'"/>{{copyLabel()}}</button>}</div>
@if(status()){<small [attr.role]="status()==='error'?'alert':'status'">{{status()==='ok'?copiedText():errorText()}}</small>}`})
export class VqHashCode{
 value=input('');title=input('');mode=input<'single'|'wrapped'|'grouped'>('wrapped');groupSize=input(4);copyable=input(true);copyLabel=input('Copy');copiedText=input('Copied');errorText=input('Could not copy');copied=output<void>();copyFailed=output<void>();private copySequence=0;private readonly result=signal<{value:string;state:'ok'|'error'}|null>(null);readonly status=computed(()=>this.result()?.value===this.value()?this.result()?.state:"");
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
 displayValue=computed(()=>{const value=this.value(),n=Math.trunc(clamp(this.groupSize(),1,32,4));if(this.mode()!=='grouped')return value;const chars=Array.from(value);return Array.from({length:Math.ceil(chars.length/n)},(_,i)=>chars.slice(i*n,i*n+n).join('')).join(' ');});
 async copy(){if(!this.copyable()||!this.value())return;const value=this.value(),request=++this.copySequence;try{const clipboard=this.host.ownerDocument.defaultView?.navigator.clipboard;if(!clipboard)throw new Error('Clipboard unavailable');await clipboard.writeText(value);if(request===this.copySequence&&value===this.value()){this.result.set({value,state:'ok'});this.copied.emit();}}catch{if(request===this.copySequence&&value===this.value()){this.result.set({value,state:'error'});this.copyFailed.emit();}}}
}
/** Decorative repeated watermark. Not a security or tamper-prevention mechanism. */
let watermarkId=0;
@Component({selector:'vq-watermark',changeDetection:ChangeDetectionStrategy.OnPush,
styles:[`
:host{display:block;position:relative;isolation:isolate;min-width:0}.vq-watermark-content{position:relative;z-index:0}
.vq-watermark-overlay{position:absolute;inset:0;pointer-events:none;width:100%;height:100%;z-index:1;overflow:hidden}
.vq-watermark-load{display:none}
`],template:`
<div class="vq-watermark-content"><ng-content/></div>
<svg class="vq-watermark-overlay" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
 <defs><pattern [attr.id]="patternId" patternUnits="userSpaceOnUse" [attr.width]="tileWidth()" [attr.height]="tileHeight()" [attr.x]="safeOffsetX()" [attr.y]="safeOffsetY()" [attr.patternTransform]="'rotate('+safeRotation()+')'">
 @if(showImage()){<image [attr.href]="safeImage()" [attr.width]="safeWidth()" [attr.height]="safeHeight()" preserveAspectRatio="xMidYMid meet" [attr.opacity]="safeOpacity()"/>}
 @else{@for(line of visibleLines();track $index){<text [attr.x]="safeWidth()/2" [attr.y]="safeHeight()/2+($index-(visibleLines().length-1)/2)*safeFont()*1.25" text-anchor="middle" dominant-baseline="middle" [attr.fill]="safeColor()" [attr.fill-opacity]="safeOpacity()" [attr.font-size]="safeFont()">{{line}}</text>}}
 </pattern></defs>
 <rect width="100%" height="100%" [attr.fill]="'url(#'+patternId+')'"/>
</svg>
@for(src of safeImage()?[safeImage()]:[];track src){<img class="vq-watermark-load" aria-hidden="true" alt="" [src]="src" (load)="imageReady(src,true)" (error)="imageReady(src,false)"/>}
`})
export class VqWatermark{
 text=input<readonly string[]>(['Confidential']);image=input('');width=input(140);height=input(70);gapX=input(45);gapY=input(45);offsetX=input(0);offsetY=input(0);rotation=input(-22);fontSize=input(13);opacity=input(.16);color=input('currentColor');
 readonly safeColor=computed(()=>{const v=this.color().trim();return v.length<80&&/^[#A-Za-z0-9.,%()\s-]+$/.test(v)&&!/(url|expression)\s*\(/i.test(v)?v:"currentColor";});
 readonly patternId=inject(APP_ID)+'-vq-watermark-'+watermarkId++;readonly imageLoaded=signal('');
 readonly safeWidth=computed(()=>clamp(this.width(),24,500,140));readonly safeHeight=computed(()=>clamp(this.height(),24,500,70));readonly tileWidth=computed(()=>this.safeWidth()+clamp(this.gapX(),0,500,45));readonly tileHeight=computed(()=>this.safeHeight()+clamp(this.gapY(),0,500,45));readonly safeOffsetX=computed(()=>clamp(this.offsetX(),-1000,1000,0));readonly safeOffsetY=computed(()=>clamp(this.offsetY(),-1000,1000,0));readonly safeRotation=computed(()=>clamp(this.rotation(),-180,180,-22));readonly safeFont=computed(()=>clamp(this.fontSize(),8,48,13));readonly safeOpacity=computed(()=>clamp(this.opacity(),0,1,.16));readonly visibleLines=computed(()=>this.text().slice(0,5).map(x=>String(x).slice(0,150)));
 readonly safeImage=computed(()=>{const src=this.image().trim();if(/[\u0000-\u001f\u007f]/.test(src))return '';return /^(https?:\/\/|blob:|data:image\/(png|jpeg|gif|webp);base64,)/i.test(src)||(!/^[a-z][a-z0-9+.-]*:|^\/\//i.test(src)&&!/[\u0000-\u001f\u007f]/.test(src))?src:'';});readonly showImage=computed(()=>!!this.safeImage()&&this.imageLoaded()===this.safeImage());
 imageReady(src:string,ok:boolean){if(this.safeImage()===src)this.imageLoaded.set(ok?src:'');}
}
