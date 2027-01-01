import {ChangeDetectionStrategy,Component,computed,input,model,output,signal} from '@angular/core';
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
