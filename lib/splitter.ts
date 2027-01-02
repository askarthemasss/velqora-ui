import {ChangeDetectionStrategy,Component,computed,input,model,output,signal,ElementRef,inject,afterRenderEffect,effect,untracked} from '@angular/core';
export type VqSplitterCollapse='none'|'start'|'end';
/** Two caller-controlled panes. Size is a percent of available space excluding the handle. */
@Component({selector:'vq-splitter',changeDetection:ChangeDetectionStrategy.OnPush,
 styles:[`
 :host{display:block;min-width:0;max-width:100%}
 .vq-splitter{display:grid;width:100%;min-width:0;--_vq-grip:var(--vq-splitter-handle,12px)}
 .vq-splitter[data-orientation=horizontal]{grid-template-columns:minmax(0,var(--vq-start-ratio)) var(--_vq-grip) minmax(0,var(--vq-end-ratio))}
 .vq-splitter[data-orientation=vertical]{grid-template-rows:minmax(0,var(--vq-start-ratio)) var(--_vq-grip) minmax(0,var(--vq-end-ratio))}
 .vq-splitter-pane{min-width:0;min-height:0;overflow:auto}
 .vq-splitter-pane[hidden]{display:none}
 .vq-splitter-handle{position:relative;display:grid;place-items:center;touch-action:none;user-select:none;cursor:col-resize;min-width:0;min-height:0;border-radius:3px;outline-offset:-2px}
 .vq-splitter[data-orientation=vertical] .vq-splitter-handle{cursor:row-resize}
 .vq-splitter-handle::before{content:"";position:absolute;inset-block:0;inset-inline:2px;background:var(--vq-splitter-line,#a0a0b0);border-radius:99px;opacity:.65}
 .vq-splitter[data-orientation=vertical] .vq-splitter-handle::before{inset-inline:0;inset-block:2px}
 .vq-splitter-handle:hover::before,.vq-splitter-handle:focus-visible::before{background:var(--vq-accent,#5344ce)}
 .vq-splitter-handle:focus-visible{outline:2px solid var(--vq-focus,var(--vq-accent,#5344ce))}
 .vq-splitter-handle[aria-disabled=true]{cursor:default;opacity:.45}
 @media(pointer:coarse){.vq-splitter{--_vq-grip:var(--vq-splitter-handle,24px)}.vq-splitter-handle::after{content:"";position:absolute;inset-block:0;inset-inline:-10px}.vq-splitter[data-orientation=vertical] .vq-splitter-handle::after{inset-block:-10px;inset-inline:0}}
 @media(forced-colors:active){.vq-splitter-handle::before{background:CanvasText}.vq-splitter-handle:focus-visible{outline-color:Highlight}}
 `],
 template:`<div #root class="vq-splitter" [attr.data-orientation]="orientation()" [style.height]="orientation()==='vertical'?height():null" [style.--vq-start-ratio]="percentage()+'fr'" [style.--vq-end-ratio]="(100-percentage())+'fr'">
 <section class="vq-splitter-pane" [hidden]="activeCollapse()==='start'" [attr.inert]="activeCollapse()==='start'?'':null" style="grid-column:1;grid-row:1"><ng-content select="[vqStartPane]"/></section>
 <div #handle class="vq-splitter-handle" [style.grid-column]="orientation()==='horizontal'?'2':'1'" [style.grid-row]="orientation()==='horizontal'?'1':'2'" role="separator" [attr.aria-label]="ariaLabel()" [attr.aria-orientation]="orientation()==='horizontal'?'vertical':'horizontal'" [attr.aria-valuemin]="minimum()" [attr.aria-valuemax]="maximum()" [attr.aria-valuenow]="percentage()" [attr.aria-disabled]="disabled()||null" [tabIndex]="disabled()?-1:0" (keydown)="keyboard($event,root)" (pointerdown)="start($event,root,handle)" (pointermove)="drag($event,root,handle)" (pointerup)="finish($event,handle)" (pointercancel)="finish($event,handle)" (lostpointercapture)="finish($event,handle)"></div>
 <section class="vq-splitter-pane" [hidden]="activeCollapse()==='end'" [attr.inert]="activeCollapse()==='end'?'':null" [style.grid-column]="orientation()==='horizontal'?'3':'1'" [style.grid-row]="orientation()==='horizontal'?'1':'3'"><ng-content select="[vqEndPane]"/></section>
 </div>`})
export class VqSplitter{
 size=model(50);collapsed=model<VqSplitterCollapse>('none');minSize=input(10);maxSize=input(90);step=input(2);orientation=input<'horizontal'|'vertical'>('horizontal');height=input('20rem');ariaLabel=input('Resize panes');disabled=input(false);collapsible=input(false);
 resized=output<number>();
 readonly low=computed(()=>Number.isFinite(this.minSize())?Math.min(100,Math.max(0,this.minSize())):10);
 readonly high=computed(()=>Number.isFinite(this.maxSize())?Math.max(this.low(),Math.min(100,this.maxSize())):90);
 readonly minimum=computed(()=>this.collapsible()?0:this.low());readonly maximum=computed(()=>this.collapsible()?100:this.high());
 readonly activeCollapse=computed<VqSplitterCollapse>(()=>this.collapsible()?this.collapsed():'none');
 readonly percentage=computed(()=>this.collapsible()&&this.activeCollapse()==='start'?0:this.collapsible()&&this.activeCollapse()==='end'?100:Math.max(this.low(),Math.min(this.high(),Number.isFinite(this.size())?this.size():50)));
 private pointer:number|null=null;
 private update(value:number){
   if(this.disabled())return;
   if(this.collapsible()&&value<=0){this.collapsed.set('start');return;}
   if(this.collapsible()&&value>=100){this.collapsed.set('end');return;}
   this.collapsed.set('none');this.size.set(Math.round(Math.max(this.low(),Math.min(this.high(),value))*100)/100);
 }
 toggleCollapse(side:'start'|'end'){if(!this.disabled()&&this.collapsible())this.collapsed.set(this.collapsed()===side?'none':side);}
 keyboard(event:KeyboardEvent,root:HTMLElement){
   if(this.disabled())return;const rtl=root.ownerDocument.defaultView?.getComputedStyle(root).direction==='rtl',vertical=this.orientation()==='vertical';const direction=vertical?event.key==='ArrowDown'?1:event.key==='ArrowUp'?-1:0:event.key==='ArrowRight'?(rtl?-1:1):event.key==='ArrowLeft'?(rtl?1:-1):0;
   if(event.key==='Home'||event.key==='End'){event.preventDefault();this.update(event.key==='Home'?this.minimum():this.maximum());this.resized.emit(this.percentage());}
   else if(direction){event.preventDefault();const step=Number.isFinite(this.step())?Math.max(.1,this.step()):2;this.update(this.percentage()+direction*step*(event.shiftKey?5:1));this.resized.emit(this.percentage());}
 }
 start(event:PointerEvent,root:HTMLElement,handle:HTMLElement){
   if(this.disabled()||event.button!==0||this.pointer!==null)return;
   event.preventDefault();handle.focus({preventScroll:true});this.pointer=event.pointerId;handle.setPointerCapture(event.pointerId);
 }
 drag(event:PointerEvent,root:HTMLElement,handle:HTMLElement){
   if(this.pointer!==event.pointerId||this.disabled())return;
   const rect=root.getBoundingClientRect(),grip=handle.getBoundingClientRect(),vertical=this.orientation()==='vertical';const available=vertical?rect.height-grip.height:rect.width-grip.width;
   if(available<=0)return;
   let offset=vertical?event.clientY-rect.top-grip.height/2:event.clientX-rect.left-grip.width/2;
   if(!vertical&&root.ownerDocument.defaultView?.getComputedStyle(root).direction==='rtl')offset=available-offset;
   this.update(offset/available*100);
 }
 finish(event:PointerEvent,handle:HTMLElement){if(this.pointer!==event.pointerId)return;this.pointer=null;if(handle.hasPointerCapture(event.pointerId))handle.releasePointerCapture(event.pointerId);this.resized.emit(this.percentage());}
}

export type VqResizeAxis='inline'|'block';
export interface VqResizeResult{axis:VqResizeAxis;width:number;height:number;}
/** A single caller-controlled pane with genuine logical resize handles. A pointer
 * drag previews dimensions and commits only on release; keyboard changes are immediate. */
@Component({selector:'vq-resizable',changeDetection:ChangeDetectionStrategy.OnPush,host:{'[style.inline-size.px]':'displayWidth()','[style.block-size.px]':'displayHeight()','[attr.data-resize-axis]':'axis()'},styles:[`
:host{display:block;box-sizing:border-box;min-inline-size:0;max-inline-size:100%;--_vq-resize-handle:var(--vq-resize-handle,16px)}:host([hidden]){display:none}
.vq-resizable{display:grid;grid-template-columns:minmax(0,1fr) var(--_vq-inline-grip);grid-template-rows:minmax(0,1fr) var(--_vq-block-grip);inline-size:100%;block-size:100%;border:1px solid var(--vq-border,#9598ad);border-radius:var(--vq-radius,8px);box-sizing:border-box;overflow:hidden;--_vq-inline-grip:0px;--_vq-block-grip:0px}
.vq-resizable[data-inline=true]{--_vq-inline-grip:var(--_vq-resize-handle)}.vq-resizable[data-block=true]{--_vq-block-grip:var(--_vq-resize-handle)}
.vq-resize-content{min-inline-size:0;min-block-size:0;overflow:auto;grid-area:1/1;padding:var(--vq-resize-padding,.5rem)}
.vq-resize-handle{position:relative;touch-action:none;user-select:none;min-inline-size:0;min-block-size:0;display:grid;place-items:center;outline-offset:-2px;cursor:col-resize}
.vq-resize-handle[data-axis=inline]{grid-area:1/2}.vq-resize-handle[data-axis=block]{grid-area:2/1;cursor:row-resize}
.vq-resize-handle::before{content:'';background:var(--vq-resize-line,#a0a0b0);border-radius:99px;inline-size:4px;block-size:min(70%,40px)}.vq-resize-handle[data-axis=block]::before{inline-size:min(70%,40px);block-size:4px}
.vq-resize-handle:hover::before,.vq-resize-handle:focus-visible::before{background:var(--vq-accent,#5344ce)}.vq-resize-handle:focus-visible{outline:2px solid var(--vq-focus,var(--vq-accent,#5344ce))}.vq-resize-handle[aria-disabled=true]{cursor:default;opacity:.45}
@media(pointer:coarse){:host{--_vq-resize-handle:max(44px,var(--vq-resize-handle,44px))}}@media(forced-colors:active){.vq-resize-handle::before{background:CanvasText}.vq-resize-handle:focus-visible{outline-color:Highlight}}
`],template:`<section class="vq-resizable" [attr.data-inline]="inlineEnabled()" [attr.data-block]="blockEnabled()"><div class="vq-resize-content"><ng-content/></div>
@if(inlineEnabled()){<div #inlineHandle class="vq-resize-handle" data-axis="inline" role="separator" aria-orientation="vertical" [attr.aria-label]="inlineLabel()" [attr.aria-valuemin]="widthLow()" [attr.aria-valuemax]="widthHigh()" [attr.aria-valuenow]="displayWidth()" [attr.aria-valuetext]="displayWidth()+' pixels'" [attr.aria-disabled]="disabled()||null" [tabIndex]="disabled()?-1:0" (keydown)="keys($event,'inline')" (pointerdown)="begin($event,'inline',inlineHandle)" (pointermove)="move($event)" (pointerup)="finish($event,true)" (pointercancel)="finish($event,false)" (lostpointercapture)="finish($event,false)"></div>}
@if(blockEnabled()){<div #blockHandle class="vq-resize-handle" data-axis="block" role="separator" aria-orientation="horizontal" [attr.aria-label]="blockLabel()" [attr.aria-valuemin]="heightLow()" [attr.aria-valuemax]="heightHigh()" [attr.aria-valuenow]="displayHeight()" [attr.aria-valuetext]="displayHeight()+' pixels'" [attr.aria-disabled]="disabled()||null" [tabIndex]="disabled()?-1:0" (keydown)="keys($event,'block')" (pointerdown)="begin($event,'block',blockHandle)" (pointermove)="move($event)" (pointerup)="finish($event,true)" (pointercancel)="finish($event,false)" (lostpointercapture)="finish($event,false)"></div>}
</section>`})
export class VqResizable{
 width=model(280);height=model(180);minWidth=input(100);maxWidth=input(1200);minHeight=input(100);maxHeight=input(800);axis=input<'inline'|'block'|'both'>('both');step=input(10);disabled=input(false);inlineLabel=input('Resize width');blockLabel=input('Resize height');resized=output<VqResizeResult>();
 private host=inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;private available=signal(Infinity);private preview=signal<{axis:VqResizeAxis;value:number}|null>(null);private drag:{id:number;axis:VqResizeAxis;x:number;y:number;value:number;width:number;height:number;handle:HTMLElement;rtl:boolean}|null=null;
 private finite(value:number,fallback:number){return Number.isFinite(value)?Math.max(0,Math.round(value)):fallback;}
 widthHigh=computed(()=>Math.max(0,Math.min(this.finite(this.maxWidth(),1200),this.available())));widthLow=computed(()=>Math.min(this.widthHigh(),this.finite(this.minWidth(),100)));
 heightLow=computed(()=>this.finite(this.minHeight(),100));heightHigh=computed(()=>Math.max(this.heightLow(),this.finite(this.maxHeight(),800)));
 inlineEnabled=computed(()=>this.axis()!=='block');blockEnabled=computed(()=>this.axis()!=='inline');
 displayWidth=computed(()=>this.bound('inline',this.preview()?.axis==='inline'&&this.validDrag()?this.preview()!.value:this.width()));displayHeight=computed(()=>this.bound('block',this.preview()?.axis==='block'&&this.validDrag()?this.preview()!.value:this.height()));
 constructor(){effect(()=>{this.width();this.height();this.axis();this.disabled();if(this.drag&&!this.validDrag())untracked(()=>this.cancel());});afterRenderEffect(cleanup=>{const parent=this.host.parentElement,win=this.host.ownerDocument.defaultView;if(!parent||!win)return;const measure=()=>{const css=win.getComputedStyle(parent);this.available.set(Math.max(0,parent.clientWidth-(parseFloat(css.paddingLeft)||0)-(parseFloat(css.paddingRight)||0)));};measure();const observer=typeof ResizeObserver==='function'?new ResizeObserver(measure):null;observer?.observe(parent);win.addEventListener('resize',measure);cleanup(()=>{observer?.disconnect();win.removeEventListener('resize',measure);this.cancel();});});}
 private bound(axis:VqResizeAxis,value:number){const low=axis==='inline'?this.widthLow():this.heightLow(),high=axis==='inline'?this.widthHigh():this.heightHigh();return Math.max(low,Math.min(high,this.finite(value,axis==='inline'?280:180)));}
 private allowed(axis:VqResizeAxis){return !this.disabled()&&(axis==='inline'?this.inlineEnabled():this.blockEnabled());}
 private commit(axis:VqResizeAxis,value:number){if(!this.allowed(axis))return;const next=this.bound(axis,value),previous=axis==='inline'?this.displayWidth():this.displayHeight();if(next===previous)return;if(axis==='inline')this.width.set(next);else this.height.set(next);this.resized.emit({axis,width:this.displayWidth(),height:this.displayHeight()});}
 keys(event:KeyboardEvent,axis:VqResizeAxis){if(event.key==='Escape'&&this.drag){event.preventDefault();event.stopPropagation();this.cancel();return;}if(!this.allowed(axis))return;const rtl=this.host.ownerDocument.defaultView?.getComputedStyle(this.host).direction==='rtl',delta=axis==='inline'?event.key==='ArrowRight'?(rtl?-1:1):event.key==='ArrowLeft'?(rtl?1:-1):0:event.key==='ArrowDown'?1:event.key==='ArrowUp'?-1:0;const low=axis==='inline'?this.widthLow():this.heightLow(),high=axis==='inline'?this.widthHigh():this.heightHigh();if(event.key==='Home'||event.key==='End'||delta){event.preventDefault();const current=axis==='inline'?this.displayWidth():this.displayHeight();this.commit(axis,event.key==='Home'?low:event.key==='End'?high:current+delta*Math.max(1,this.finite(this.step(),10))*(event.shiftKey?5:1));}}
 begin(event:PointerEvent,axis:VqResizeAxis,handle:HTMLElement){if(event.button!==0||this.drag||!this.allowed(axis))return;event.preventDefault();handle.focus({preventScroll:true});this.drag={id:event.pointerId,axis,x:event.clientX,y:event.clientY,value:axis==='inline'?this.displayWidth():this.displayHeight(),width:this.width(),height:this.height(),handle,rtl:this.host.ownerDocument.defaultView?.getComputedStyle(this.host).direction==='rtl'};handle.setPointerCapture(event.pointerId);}
 private validDrag(){const d=this.drag;return !!d&&this.allowed(d.axis)&&Object.is(d.width,this.width())&&Object.is(d.height,this.height());}
 move(event:PointerEvent){const d=this.drag;if(!d||event.pointerId!==d.id)return;if(!this.validDrag()){this.cancel();return;}const delta=d.axis==='inline'?(event.clientX-d.x)*(d.rtl?-1:1):event.clientY-d.y;this.preview.set({axis:d.axis,value:this.bound(d.axis,d.value+delta)});}
 finish(event:PointerEvent,accept:boolean){const d=this.drag;if(!d||event.pointerId!==d.id)return;const valid=accept&&this.validDrag(),value=this.preview()?.value;this.cancel();if(valid&&value!==undefined)this.commit(d.axis,value);}
 private cancel(){const d=this.drag;this.drag=null;this.preview.set(null);if(d?.handle.hasPointerCapture(d.id))d.handle.releasePointerCapture(d.id);}
}
