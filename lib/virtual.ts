import {domKey} from './dom-id';
import {ChangeDetectionStrategy,Component,ElementRef,TemplateRef,afterRenderEffect,computed,contentChild,effect,inject,input,model,output,signal,untracked,viewChild} from '@angular/core';
import {NgTemplateOutlet} from '@angular/common';
export interface VqVirtualItem {id:string;label:string;disabled?:boolean;data?:unknown;}
let virtualSequence=0;
/** Fixed-row-height virtual selection viewport; projected custom rows must fit the configured rowHeight. */
@Component({selector:'vq-virtual-list',changeDetection:ChangeDetectionStrategy.OnPush,imports:[NgTemplateOutlet],styles:[`
 :host{display:block;min-width:0;max-width:100%}
 .vq-virtual-viewport{position:relative;overflow:auto;border:1px solid var(--vq-border,#9598ad);border-radius:var(--vq-radius,8px);outline-offset:2px;color:var(--vq-text,inherit);background:var(--vq-surface,Canvas)}
 .vq-virtual-viewport:focus-visible{outline:2px solid var(--vq-focus,var(--vq-accent,#5344ce))}
 .vq-virtual-spacer{position:relative;width:100%;min-width:0}
 .vq-virtual-row{position:absolute;inset-inline:0;display:flex;align-items:center;box-sizing:border-box;padding:0 .625rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;min-width:0}
 .vq-virtual-row[aria-disabled=true]{opacity:.5;cursor:default}
 .vq-virtual-row[data-active=true]{outline:2px solid var(--vq-focus,var(--vq-accent,#5344ce));outline-offset:-2px}
 .vq-virtual-row[aria-selected=true]{background:color-mix(in srgb,var(--vq-accent,#5344ce) 13%,var(--vq-surface,Canvas))}
 `],
 template:`<div #viewport class="vq-virtual-viewport" role="listbox" tabindex="0" [attr.aria-label]="ariaLabel()" [attr.aria-activedescendant]="activeDomId()" [attr.aria-busy]="loading()||null" [style.height.px]="height()" (scroll)="scroll()" (keydown)="key($event)">
 @if(loading()){<p role="status">{{loadingText()}}</p>}@else if(!rows().length){<p role="status">{{emptyText()}}</p>}@else{
 <div class="vq-virtual-spacer" [style.height.px]="rows().length*size()">
 @for(entry of visible();track entry.item.id){<div class="vq-virtual-row" role="option" [id]="domId(entry.item.id)" [attr.aria-posinset]="entry.index+1" [attr.aria-setsize]="rows().length" [attr.aria-selected]="selectedId()===entry.item.id" [attr.aria-disabled]="entry.item.disabled||null" [attr.data-active]="activeId()===entry.item.id" [style.top.px]="entry.index*size()" [style.height.px]="size()" (click)="choose(entry.item,true)">
 @if(rowTemplate();as template){<ng-container [ngTemplateOutlet]="template" [ngTemplateOutletContext]="{$implicit:entry.item,index:entry.index}"/>}@else{ {{entry.item.label}} }
 </div>}</div>}
 </div>`})
export class VqVirtualList {
 items=input<readonly VqVirtualItem[]>([]);rowHeight=input(44);viewportHeight=input(320);overscan=input(4);ariaLabel=input('Items');loading=input(false);loadingText=input('Loading…');emptyText=input('No items');
 selectedId=model<string|null>(null);activated=output<VqVirtualItem>();
 readonly size=computed(()=>Number.isFinite(this.rowHeight())?Math.max(20,Math.min(200,Math.floor(this.rowHeight()))):40);
 readonly height=computed(()=>Number.isFinite(this.viewportHeight())?Math.max(this.size(),Math.min(1600,Math.floor(this.viewportHeight()))):320);
 readonly rows=computed(()=>{const seen=new Set<string>();return this.items().filter(item=>!!item.id&&!seen.has(item.id)&&!!seen.add(item.id));});
 readonly rowTemplate=contentChild<unknown,TemplateRef<{$implicit:VqVirtualItem;index:number}>>('vqVirtualRow',{read:TemplateRef});
 private readonly viewport=viewChild<ElementRef<HTMLElement>>('viewport');
 readonly activeId=signal<string|null>(null);private readonly top=signal(0);private readonly measured=signal(0);
 private readonly prefix='vq-virtual-'+(++virtualSequence);
 private previous:readonly VqVirtualItem[]=[];private previousSize=44;private pending:number|null=null;
 private readonly over=computed(()=>Number.isFinite(this.overscan())?Math.max(0,Math.min(20,Math.floor(this.overscan()))):4);
 readonly visible=computed(()=>{const size=this.size(),start=Math.max(0,Math.floor(this.top()/size)-this.over()),end=Math.min(this.rows().length,Math.ceil((this.top()+(this.measured()||this.height()))/size)+this.over());return this.rows().slice(start,end).map((item,index)=>({item,index:start+index}));});
 readonly activeDomId=computed(()=>this.visible().some(entry=>entry.item.id===this.activeId())?this.domId(this.activeId()!):null);
 domId(id:string){return this.prefix+'-'+domKey(id);}
 constructor(){
  effect(()=>{const rows=this.rows(),size=this.size();untracked(()=>{
    const old=this.previous,oldSize=this.previousSize,top=this.top(),anchor=old[Math.floor(top/oldSize)],index=anchor?rows.findIndex(item=>item.id===anchor.id):-1;
    if(index>=0&&(old!==rows||oldSize!==size)){this.pending=index*size+(top%oldSize);this.top.set(this.pending);}
    else if(old!==rows)this.top.set(Math.min(top,Math.max(0,rows.length*size-this.height())));
    this.previous=rows;this.previousSize=size;
    if(!rows.some(item=>item.id===this.activeId()&&!item.disabled))this.activeId.set(rows.find(item=>item.id===this.selectedId()&&!item.disabled)?.id??rows.find(item=>!item.disabled)?.id??null);
  });});
  afterRenderEffect(cleanup=>{
    const viewport=this.viewport()?.nativeElement;if(!viewport)return;
    const observer=new ResizeObserver(()=>{this.measured.set(viewport.clientHeight);});observer.observe(viewport);this.measured.set(viewport.clientHeight);cleanup(()=>observer.disconnect());
  });
  afterRenderEffect(()=>{
    this.rows();this.size();this.top();
    const viewport=this.viewport()?.nativeElement;if(viewport&&this.pending!==null){viewport.scrollTop=this.pending;this.pending=null;this.top.set(viewport.scrollTop);}
  });
 }
 scroll(){const viewport=this.viewport()?.nativeElement;if(viewport){this.top.set(viewport.scrollTop);if(viewport.ownerDocument.activeElement===viewport&&!this.activeDomId()){const first=this.visible().find(entry=>!entry.item.disabled&&entry.index>=Math.floor(this.top()/this.size()));if(first)this.activeId.set(first.item.id);}}}
 scrollToId(id:string){
   const index=this.rows().findIndex(item=>item.id===id),viewport=this.viewport()?.nativeElement;if(index<0||!viewport)return;
   const top=index*this.size(),bottom=top+this.size(),height=viewport.clientHeight||this.height();
   if(top<viewport.scrollTop)viewport.scrollTop=top;else if(bottom>viewport.scrollTop+height)viewport.scrollTop=bottom-height;this.top.set(viewport.scrollTop);
 }
 choose(item:VqVirtualItem,focus=false){if(item.disabled||this.loading())return;this.activeId.set(item.id);this.selectedId.set(item.id);this.activated.emit(item);if(focus)this.viewport()?.nativeElement.focus({preventScroll:true});}
 key(event:KeyboardEvent){
   if(this.loading())return;const rows=this.rows(),enabled=rows.filter(item=>!item.disabled);if(!enabled.length)return;
   const i=enabled.findIndex(item=>item.id===this.activeId()),page=Math.max(1,Math.floor((this.measured()||this.height())/this.size()));
   let next=-1;
   switch(event.key){case'Home':next=0;break;case'End':next=enabled.length-1;break;case'ArrowDown':next=Math.min(enabled.length-1,i+1);break;case'ArrowUp':next=Math.max(0,i-1);break;case'PageDown':next=Math.min(enabled.length-1,Math.max(0,i)+page);break;case'PageUp':next=Math.max(0,i-page);break;case'Enter':case' ':event.preventDefault();if(i>=0)this.choose(enabled[i]);return;default:return;}
   event.preventDefault();const item=enabled[next];if(item){this.activeId.set(item.id);this.scrollToId(item.id);}
 }
}
export interface VqReorderItem{id:string;label:string;disabled?:boolean;}
export interface VqReorderChange{readonly id:string;readonly from:number;readonly to:number;readonly items:readonly VqReorderItem[];}
/** Accessible keyboard reorder plus optional pointer drag. Disabled rows are positional boundaries. */
@Component({selector:'vq-reorder-list',changeDetection:ChangeDetectionStrategy.OnPush,styles:[`
 :host{display:block;min-width:0}
 ol{list-style:none;margin:0;padding:0;display:grid;gap:.25rem}
 li{display:flex;gap:.25rem;align-items:center;min-width:0;border:1px solid var(--vq-border,#9598ad);border-radius:var(--vq-radius,8px);padding:.25rem .5rem}
 .vq-reorder-label{flex:1;min-width:0;overflow-wrap:anywhere}
 .vq-drag-handle{touch-action:none;cursor:grab;font-weight:700}.vq-drag-handle:active{cursor:grabbing}
 li[data-drag-origin=true]{opacity:.55}li[data-drag-target=true]{outline:2px solid var(--vq-focus,var(--vq-accent,#5344ce));outline-offset:-2px}

 button{font:inherit;color:inherit;border:0;background:transparent;min-width:2rem;min-height:2rem;cursor:pointer}
 button:disabled{opacity:.5;cursor:default}
 button:focus-visible{outline:2px solid var(--vq-focus,var(--vq-accent,#5344ce));outline-offset:1px}
 .vq-reorder-live{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 @media(pointer:coarse){button{min-width:44px;min-height:44px}}
 `],template:`<ol [attr.aria-label]="ariaLabel()">@for(item of items();track item.id;let index=$index){
 <li [attr.data-reorder-id]="item.id" [attr.data-drag-origin]="drag()?.id===item.id||null" [attr.data-drag-target]="drag()&&drag()?.to===index&&drag()?.from!==index?true:null">
 @if(dragEnabled()){<button type="button" class="vq-drag-handle" tabindex="-1" [disabled]="disabled()||item.disabled" [attr.aria-label]="'Drag '+item.label+' to reorder'" (pointerdown)="startDrag($event,index)" (pointermove)="moveDrag($event)" (pointerup)="endDrag($event)" (pointercancel)="cancelDrag($event)" (lostpointercapture)="cancelDrag($event)" (keydown.escape)="cancelDrag($event)">≡</button>}
 <span class="vq-reorder-label">{{item.label}}</span><button type="button" [disabled]="!canMove(index,-1)" [attr.aria-label]="'Move '+item.label+' up'" (click)="move(index,-1,$event)">↑</button><button type="button" [disabled]="!canMove(index,1)" [attr.aria-label]="'Move '+item.label+' down'" (click)="move(index,1,$event)">↓</button></li>}</ol><span role="status" class="vq-reorder-live" aria-live="polite">{{announcement()}}</span>`})
export class VqReorderList{
 items=model<readonly VqReorderItem[]>([]);ariaLabel=input('Reorder items');disabled=input(false);dragEnabled=input(false);reordered=output<VqReorderChange>();
 readonly drag=signal<{id:string;from:number;to:number;pointer:number;signature:string}|null>(null);
 announcement=signal('');moveRejectedText=input('Move requested; order unchanged.');
 private moveRequest=signal<{id:string;label:string;to:number}|null>(null);
 private readonly settleMove=afterRenderEffect(()=>{const request=this.moveRequest(),items=this.items();if(!request)return;const actual=items.findIndex(item=>item.id===request.id);untracked(()=>{this.announcement.set(actual===request.to?request.label+' moved to position '+(actual+1)+' of '+items.length:this.moveRejectedText());this.moveRequest.set(null);});});
 private readonly reorderHost=inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
 private signature(){return JSON.stringify(this.items().map(item=>[item.id,item.disabled===true]));}
 startDrag(event:PointerEvent,index:number){
   const item=this.items()[index],handle=event.currentTarget as HTMLButtonElement;if(!this.dragEnabled()||this.disabled()||!item||item.disabled||event.button!==0||this.drag())return;
   event.preventDefault();handle.focus({preventScroll:true});try{handle.setPointerCapture(event.pointerId);}catch{return;}
   this.drag.set({id:item.id,from:index,to:index,pointer:event.pointerId,signature:this.signature()});
 }
 moveDrag(event:PointerEvent){
   const drag=this.drag();if(!drag||drag.pointer!==event.pointerId)return;if(this.disabled()||drag.signature!==this.signature()){this.cancelDrag(event);return;}
   const rows=Array.from(this.reorderHost.querySelectorAll<HTMLElement>('li[data-reorder-id]'));if(!rows.length)return;
   let target=rows.findIndex(row=>event.clientY<=row.getBoundingClientRect().top+row.getBoundingClientRect().height/2);if(target<0)target=rows.length-1;
   // The row centers define nearest drop slots. A disabled item is an
   // immovable boundary; a pointer operation never crosses it.
   const items=this.items();let min=drag.from,max=drag.from;while(min>0&&!items[min-1].disabled)min--;while(max<items.length-1&&!items[max+1].disabled)max++;
   target=Math.max(min,Math.min(max,target));if(target!==drag.to)this.drag.set({...drag,to:target});event.preventDefault();
 }
 endDrag(event:PointerEvent){
   const drag=this.drag();if(!drag||drag.pointer!==event.pointerId)return;const handle=event.currentTarget as HTMLButtonElement;
   this.moveDrag(event);const final=this.drag();this.drag.set(null);if(handle.hasPointerCapture(event.pointerId))handle.releasePointerCapture(event.pointerId);
   if(!final||this.disabled()||final.signature!==this.signature()||final.from===final.to)return;this.moveTo(final.from,final.to,handle);
 }
 cancelDrag(event:Event){const drag=this.drag();if(!drag)return;if(event instanceof PointerEvent&&event.pointerId!==drag.pointer)return;this.drag.set(null);const handle=event.currentTarget as HTMLButtonElement;if(handle.hasPointerCapture(drag.pointer))handle.releasePointerCapture(drag.pointer);event.preventDefault();}
 canMove(index:number,delta:-1|1){return !this.disabled()&&!!this.items()[index]&&!this.items()[index].disabled&&!!this.items()[index+delta]&&!this.items()[index+delta].disabled;}
 move(index:number,delta:-1|1,event?:MouseEvent){
   if(!this.canMove(index,delta))return;
   const button=event?.currentTarget as HTMLButtonElement|undefined;
   this.moveTo(index,index+delta,button);
 }
 private moveTo(index:number,to:number,button?:HTMLButtonElement){
   const doc=button?.ownerDocument,focused=doc?.activeElement===button;
   const items=[...this.items()],item=items[index];if(!item||item.disabled||to<0||to>=items.length||index===to)return;
   if(items.slice(Math.min(index,to),Math.max(index,to)+1).some(x=>x.disabled))return;
   items.splice(index,1);items.splice(to,0,item);this.items.set(items);this.moveRequest.set({id:item.id,label:item.label,to});this.reordered.emit({id:item.id,from:index,to,items});
   if(focused)doc?.defaultView?.requestAnimationFrame(()=>{
     if(!doc||!this.reorderHost.isConnected||(doc.activeElement!==doc.body&&!this.reorderHost.contains(doc.activeElement)))return;
     const row=Array.from(this.reorderHost.querySelectorAll<HTMLElement>('li')).find(node=>node.dataset['reorderId']===item.id);
     const target=button?.isConnected&&!button.disabled?button:row?.querySelector<HTMLButtonElement>('button:enabled')??this.reorderHost.querySelector<HTMLButtonElement>('button:enabled');
     if(target&&target!==doc.activeElement)target.focus({preventScroll:true});
   });
 }
}
