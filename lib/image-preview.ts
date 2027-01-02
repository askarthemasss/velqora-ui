import {ChangeDetectionStrategy,Component,ElementRef,afterRenderEffect,computed,inject,input,model,output,signal,viewChild} from '@angular/core';
import {VqIcon} from './icon';
import {ModalLayer} from './modal-layer';
export interface VqImageItem{readonly id:string;readonly src:string;readonly alt:string;readonly caption?:string;}
/** Caller-supplied image gallery. Modal preview uses native dialog top layer. */
@Component({selector:'vq-image-preview',imports:[VqIcon],changeDetection:ChangeDetectionStrategy.OnPush,
styles:[`
 :host{display:block;min-width:0;max-width:100%}
 .vq-image-thumbs{display:flex;gap:.5rem;flex-wrap:wrap}
 button{min-block-size:32px;min-inline-size:32px;border:1px solid var(--vq-border,#9897ac);padding:.35rem .5rem;border-radius:var(--vq-radius,8px);background:var(--vq-surface,Canvas);color:inherit;cursor:pointer}
 button:focus-visible{outline:2px solid var(--vq-focus,#5344ce);outline-offset:2px}button:disabled{opacity:.5;cursor:not-allowed}
 .vq-image-thumb{display:grid;gap:.25rem;justify-items:center;min-inline-size:64px;max-inline-size:100%;text-align:center}
 .vq-image-thumb img{display:block;inline-size:var(--vq-image-thumbnail,96px);max-inline-size:100%;aspect-ratio:4/3;object-fit:contain}
 dialog{box-sizing:border-box;width:min(92vw,48rem);max-height:90dvh;color:inherit;background:var(--vq-surface,Canvas);border:1px solid var(--vq-border,#9897ac);border-radius:var(--vq-radius,8px);padding:1rem;overflow:auto}
 dialog::backdrop{background:#0009}
 .vq-image-header,.vq-image-controls{display:flex;align-items:center;justify-content:space-between;gap:.5rem;flex-wrap:wrap}
 .vq-image-frame{overflow:auto;max-height:58dvh;display:block;min-height:7rem;text-align:center;background:var(--vq-image-bg,Canvas)}
 .vq-image-frame img{display:block;max-width:none;height:auto;object-fit:contain;margin-inline:auto;min-width:0}
 .vq-image-position{font-size:.85rem}.vq-image-header h2{font-size:1rem;margin:0}
 @media(pointer:coarse){button{min-width:44px;min-height:44px}}
 `],
template:`
 <div class="vq-image-thumbs" [attr.aria-label]="ariaLabel()" role="group">
 @for(item of images();track item.id;let i=$index){<button type="button" class="vq-image-thumb" [disabled]="disabled()||!safeSrc(item.src)" [attr.aria-label]="previewLabel()+': '+item.alt" (click)="open(i)">
 @if(safeSrc(item.src)){<img [src]="safeSrc(item.src)" alt="" loading="lazy" (error)="thumbError(item)" (load)="thumbLoaded(item)"/>}@else{<vq-icon name="info"/>}
 <span>{{item.alt}}</span>@if(thumbFailed(item)){<small>{{errorText()}}</small>}</button>}
 @empty{<p role="status">{{emptyText()}}</p>}
 </div>
 <dialog #box tabindex="-1" [attr.aria-label]="ariaLabel()" (cancel)="layer.cancel($event)" (close)="layer.nativeClosed(box)" (pointerdown)="layer.rememberBackdrop($event,box)" (click)="layer.backdrop($event,box)" (keydown)="keys($event)">
   <header class="vq-image-header"><h2>{{ariaLabel()}}</h2><button type="button" autofocus [attr.aria-label]="closeLabel()" (click)="layer.requestClose()"><vq-icon name="close"/></button></header>
   @if(visible()&&current();as item){
     <div class="vq-image-frame">
     @if(loadState()==='loading'){<p role="status">{{loadingText()}}</p>}
     @if(loadState()==='error'){<p role="alert">{{errorText()}}</p>}
     @if(safeSrc(item.src)){@for(image of [item];track imageKey(image)){<img [src]="safeSrc(image.src)" [alt]="image.alt" [style.width.%]="effectiveZoom()*100" [style.visibility]="loadState()==='loaded'?'visible':'hidden'" (load)="loaded(image)" (error)="failed(image)"/>}}
     </div>@if(item.caption){<p>{{item.caption}}</p>}
     <div class="vq-image-controls">
       <button type="button" [disabled]="safeIndex()===0" [attr.aria-label]="previousLabel()" (click)="go(-1)"><vq-icon name="back"/></button>
       <span class="vq-image-position" aria-live="polite">{{safeIndex()+1}} / {{images().length}}</span>
       <button type="button" [disabled]="safeIndex()>=images().length-1" [attr.aria-label]="nextLabel()" (click)="go(1)"><vq-icon name="forward"/></button>
       <button type="button" [disabled]="effectiveZoom()<=1" [attr.aria-label]="zoomOutLabel()" (click)="setZoom(-.25)"><vq-icon name="minus"/></button>
       <span>{{effectiveZoom()*100}}%</span>
       <button type="button" [disabled]="effectiveZoom()>=3" [attr.aria-label]="zoomInLabel()" (click)="setZoom(.25)"><vq-icon name="plus"/></button>
       <button type="button" (click)="zoom.set(1)">{{resetLabel()}}</button>
     </div>
   }@else{<p role="status">{{emptyText()}}</p>}
 </dialog>
 `})
export class VqImagePreview{
 items=input<readonly VqImageItem[]>([]);index=model(0);visible=model(false);zoom=model(1);disabled=input(false);escapeCloses=input(true);backdropCloses=input(false);ariaLabel=input('Image gallery');previewLabel=input('Preview');closeLabel=input('Close preview');previousLabel=input('Previous image');nextLabel=input('Next image');zoomInLabel=input('Zoom in');zoomOutLabel=input('Zoom out');resetLabel=input('Reset zoom');loadingText=input('Loading image…');errorText=input('Image unavailable');emptyText=input('No images');opened=output<void>();closed=output<void>();changed=output<number>();indexInvalidated=output<number>();
 readonly pending=signal(false);readonly failedThumbs=signal<string[]>([]);
 readonly images=computed(()=>{const seen=new Set<string>();return this.items().filter(x=>!!x.id&&!seen.has(x.id)&&!!seen.add(x.id));});
 readonly safeIndex=computed(()=>Math.max(0,Math.min(this.images().length-1,Math.trunc(Number.isFinite(this.index())?this.index():0))));
 readonly current=computed(()=>this.images()[this.safeIndex()]??null);
 readonly effectiveZoom=computed(()=>Number.isFinite(this.zoom())?Math.max(1,Math.min(3,this.zoom())):1);
 private readonly load=signal<{id:string;src:string;state:'loaded'|'error'}|null>(null);
 readonly loadState=computed(()=>{const item=this.current(),state=this.load();return !item||!this.safeSrc(item.src)?'error':state&&state.id===item.id&&state.src===item.src?state.state:'loading';});
 private readonly boxRef=viewChild<ElementRef<HTMLDialogElement>>('box');readonly layer=new ModalLayer(this.boxRef,this);
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
 private invalidSignature:string|null=null;
 constructor(){afterRenderEffect(()=>{const n=this.images().length,index=this.index(),safe=this.safeIndex(),invalid=n>0&&!Object.is(index,safe)?String(index)+":"+n:null;if(invalid&&invalid!==this.invalidSignature){this.invalidSignature=invalid;this.indexInvalidated.emit(safe);}else if(!invalid)this.invalidSignature=null;});}
 safeSrc(src:string){const value=src.trim();if(!value||/[\u0000-\u001f\u007f]/.test(value))return '';if(/^(https?:\/\/|blob:)/i.test(value))return value;if(/^data:image\/(png|jpeg|gif|webp|avif);base64,[a-z0-9+/=]+$/i.test(value))return value;if(!/^[a-z][a-z0-9+.-]*:|^\/\//i.test(value))return value;return '';}
 imageKey(item:VqImageItem){return JSON.stringify([item.id,item.src]);}
 thumbFailed(item:VqImageItem){return this.failedThumbs().includes(this.imageKey(item));}
 thumbError(item:VqImageItem){const key=this.imageKey(item);this.failedThumbs.update(ids=>ids.includes(key)?ids:[...ids,key]);}
 thumbLoaded(item:VqImageItem){const key=this.imageKey(item);this.failedThumbs.update(ids=>ids.filter(id=>id!==key));}
 loaded(item:VqImageItem){const current=this.current();if(current?.id===item.id&&current.src===item.src)this.load.set({id:item.id,src:item.src,state:'loaded'});}
 failed(item:VqImageItem){const current=this.current();if(current?.id===item.id&&current.src===item.src)this.load.set({id:item.id,src:item.src,state:'error'});}
 open(i:number){if(this.disabled()||!this.images()[i]||!this.safeSrc(this.images()[i].src))return;this.index.set(i);this.zoom.set(1);this.load.set(null);this.layer.show();}
 go(delta:number){const next=this.safeIndex()+delta;if(this.disabled()||next<0||next>=this.images().length)return;this.index.set(next);if(this.index()===next){this.zoom.set(1);this.load.set(null);this.changed.emit(next);}}
 setZoom(delta:number){this.zoom.set(Math.max(1,Math.min(3,this.effectiveZoom()+delta)));}
 keys(event:Event){const key=(event as KeyboardEvent).key;if(key!=='ArrowLeft'&&key!=='ArrowRight')return;event.preventDefault();const rtl=this.host.ownerDocument.defaultView?.getComputedStyle(this.host).direction==='rtl';this.go(key===(rtl?'ArrowLeft':'ArrowRight')?1:-1);}
}
