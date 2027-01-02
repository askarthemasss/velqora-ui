import { ChangeDetectionStrategy as CD, Component, computed, ElementRef, input, model, output, signal, viewChild } from '@angular/core';
import { controlDensity } from './density';

export type VqOperationsDensity='compact'|'regular'|'large';
export type VqUploadStatus='pending'|'uploading'|'success'|'error';
export interface VqUploadFile {
  /** Stable caller-owned key. Native selections receive a unique local key. */
  id:string;
  name:string;
  size:number;
  type?:string;
  file?:File;
  status?:VqUploadStatus;
  /** 0–100. Only the caller can report upload progress. */
  progress?:number;
  message?:string;
  removable?:boolean;
}
export type VqUploadRejectionReason='accept'|'size'|'count'|'duplicate';
export interface VqUploadRejection {file:File;reason:VqUploadRejectionReason;message:string;}
const common=controlDensity+`
:host{display:block;min-inline-size:0;color:inherit;font:inherit;--_accent:var(--vq-accent,#5848d4);--_surface:var(--vq-surface,Canvas);--_border:var(--vq-border,light-dark(#cdd1e0,#555a6e));--_muted:var(--vq-muted,light-dark(#55586b,#b8bbc9));--_error:var(--vq-error-text,light-dark(#a72436,#ffacb7));--_wash:color-mix(in srgb,var(--_accent) 10%,var(--_surface))}
*,*::before,*::after{box-sizing:border-box}
button,input{font:inherit;color:inherit}
button{min-block-size:var(--_vq-size);min-inline-size:var(--_vq-size);font-size:var(--_vq-font);padding:var(--_vq-block-pad) var(--_vq-inline-pad);border:1px solid var(--_border);border-radius:var(--vq-radius,8px);background:var(--_surface);cursor:pointer;overflow-wrap:anywhere}
button:hover:not(:disabled){background:var(--_wash)}
button:disabled{opacity:.55;cursor:default}
button:focus-visible,input:focus-visible{outline:2px solid var(--vq-focus,var(--_accent));outline-offset:2px}
small{color:var(--_muted);font-size:.8125rem;overflow-wrap:anywhere}
.vq-sr{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
`;
let uploadId=0;
function sizeLabel(value:number):string {
  if(!Number.isFinite(value)||value<0)return 'Unknown size';
  if(value<1024)return value+' B';
  const exponent=Math.min(4,Math.floor(Math.log(value)/Math.log(1024)));
  return (value/1024**exponent).toFixed(value/1024**exponent<10?1:0)+' '+['B','KB','MB','GB','TB'][exponent];
}
/** The native accept attribute is only a chooser hint. Validate selected files again. */
function allowed(file:File,accept:string):boolean {
  const rules=accept.split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
  const name=file.name.toLowerCase(),type=file.type.toLowerCase();
  return !rules.length||rules.some(r=>r.startsWith('.')?name.endsWith(r):
    r==='*/*'||(r.endsWith('/*')?type.startsWith(r.slice(0,-1)) :type===r));
}

@Component({
 selector:'vq-upload',changeDetection:CD.OnPush,
 host:{'[attr.data-density]':'density()'},
 styles:[common,`
.vq-upload-drop{display:grid;justify-items:start;gap:.5rem;padding:var(--vq-upload-padding,.75rem);border:1px dashed var(--_border);border-radius:var(--vq-radius,8px);overflow-wrap:anywhere}
.vq-upload-drop.active{border-color:var(--_accent);background:var(--_wash)}
.vq-upload-drop.locked{opacity:.8}
.vq-upload-choose{font-weight:650}
ul{list-style:none;padding:0;margin:.5rem 0;display:grid;gap:.35rem}
.vq-upload-row{display:flex;align-items:center;justify-content:space-between;gap:.5rem;padding:.5rem .65rem;border:1px solid var(--_border);border-radius:var(--vq-radius,8px);background:var(--vq-upload-row-bg,var(--_surface));min-inline-size:0}
.vq-upload-details{display:grid;min-inline-size:0;gap:.2rem;overflow-wrap:anywhere}
.vq-upload-meta{display:flex;flex-wrap:wrap;gap:.25rem .6rem}
.vq-upload-message,.vq-upload-rejections{color:var(--_error)}
.vq-upload-remove{flex:none;min-block-size:var(--_vq-target);min-inline-size:var(--_vq-target);padding:.25rem .5rem}
progress{max-inline-size:100%;accent-color:var(--_accent)}
`],
 template:`
 <div class="vq-upload-drop" [class.active]="dragging()" [class.locked]="selectionLocked()" (dragenter)="dragEnter($event)" (dragover)="dragOver($event)" (dragleave)="dragLeave($event)" (drop)="drop($event)">
   <input #picker type="file" hidden [multiple]="multiple()" [accept]="accept()" [disabled]="selectionLocked()" (change)="pick($event)" />
   <button #chooseButton type="button" class="vq-upload-choose" [disabled]="selectionLocked()" [attr.aria-describedby]="helpId" (click)="picker.click()">{{chooseLabel()}}</button>
   <small [id]="helpId">{{dropEnabled()?dropHint():hint()}} @if(accept()){<span>{{acceptLabel()}} {{accept()}}</span>} @if(maxSizeBytes()!==null){<span>{{sizeLimitLabel()}} {{formatSize(maxSizeBytes()!)}}</span>}</small>
 </div>
 <div role="status" aria-live="polite">{{announcement()}}</div>
 @if(rejections().length){<ul class="vq-upload-rejections" role="alert">@for(rejected of rejections();track $index){<li>{{rejected.file.name}}: {{rejected.message}}</li>}</ul>}
 @if(files().length){<ul [attr.aria-label]="listLabel()">
   @for(entry of files();track entry.id){
     <li class="vq-upload-row">
       <div class="vq-upload-details">
         <strong>{{entry.name}}</strong>
         <div class="vq-upload-meta"><small>{{formatSize(entry.size)}}</small><small>{{statusText(entry.status||'pending')}}</small></div>
         @if(entry.status==='uploading'){<progress max="100" [attr.value]="entry.progress===undefined?null:validProgress(entry.progress)" [attr.aria-label]="progressLabel()+' '+entry.name"></progress>}
         @if(entry.message){<small [class.vq-upload-message]="entry.status==='error'">{{entry.message}}</small>}
       </div>
       @if(entry.removable!==false){<button type="button" class="vq-upload-remove" [disabled]="locked()" [attr.aria-label]="removeLabel()+' '+entry.name" (click)="remove(entry)">×</button>}
     </li>
   }
 </ul>}@else{<small>{{emptyText()}}</small>}
 `,
})
export class VqUpload {
 files=model<readonly VqUploadFile[]>([]);
 multiple=input(false);
 accept=input('');
 maxSizeBytes=input<number|null>(null);
 maxCount=input<number|null>(null);
 disabled=input(false);
 readonly=input(false);
 dropEnabled=input(true);
 density=input<VqOperationsDensity>('regular');
 chooseLabel=input('Choose files');
 dropHint=input('or drop files here');
 hint=input('Select a file from your device.');
 listLabel=input('Selected files');
 removeLabel=input('Remove');
 progressLabel=input('Upload progress for');
 emptyText=input('No files selected');
 acceptLabel=input('Allowed:');
 sizeLimitLabel=input('Maximum size:');
 acceptError=input('File type is not allowed.');
 sizeError=input('File exceeds the size limit.');
 countError=input('File count limit reached.');
 duplicateError=input('This file is already selected.');
 pendingLabel=input('Ready');
 uploadingLabel=input('Uploading');
 successLabel=input('Completed');
 errorLabel=input('Failed');
 accepted=output<readonly VqUploadFile[]>();
 rejected=output<readonly VqUploadRejection[]>();
 removed=output<VqUploadFile>();
 readonly locked=computed(()=>this.disabled()||this.readonly());
 readonly selectionLocked=computed(()=>this.locked()||!this.multiple()&&this.files().some(file=>file.removable===false));
 readonly rejections=signal<readonly VqUploadRejection[]>([]);
 readonly announcement=signal('');
 readonly dragging=signal(false);
 private dragDepth=0;
 readonly helpId='vq-upload-help-'+(++uploadId);
 private localId=0;
 private readonly chooseButton=viewChild<ElementRef<HTMLButtonElement>>('chooseButton');
 formatSize=sizeLabel;
 validProgress(n:number):number{return Number.isFinite(n)?Math.max(0,Math.min(100,n)):0;}
 statusText(status:VqUploadStatus):string{return {pending:this.pendingLabel(),uploading:this.uploadingLabel(),success:this.successLabel(),error:this.errorLabel()}[status];}
 pick(event:Event){const el=event.target as HTMLInputElement;const files=Array.from(el.files??[]);el.value='';this.add(files);}
 private hasFiles(event:DragEvent):boolean{return !!event.dataTransfer&&(Array.from(event.dataTransfer.types).includes('Files')||event.dataTransfer.files.length>0);}
 dragEnter(event:DragEvent){if(!this.hasFiles(event))return;event.preventDefault();if(!this.selectionLocked()&&this.dropEnabled()){this.dragDepth++;this.dragging.set(true);}}
 dragOver(event:DragEvent){if(!this.hasFiles(event))return;event.preventDefault();if(event.dataTransfer)event.dataTransfer.dropEffect=!this.selectionLocked()&&this.dropEnabled()?'copy':'none';}
 dragLeave(event:DragEvent){if(!this.dragging())return;event.preventDefault();this.dragDepth=Math.max(0,this.dragDepth-1);if(!this.dragDepth)this.dragging.set(false);}
 drop(event:DragEvent){if(!this.hasFiles(event))return;event.preventDefault();this.dragDepth=0;this.dragging.set(false);if(this.dropEnabled()&&!this.selectionLocked())this.add(Array.from(event.dataTransfer?.files??[]));}
 private add(incoming:readonly File[]){
   if(this.selectionLocked()||!incoming.length)return;
   // In single mode a valid replacement supersedes the previous selection.
   // Rejecting a replacement preserves the current file and status.
   const existing=this.files(),next=this.multiple()?[...existing]:[];
   const good:VqUploadFile[]=[],bad:VqUploadRejection[]=[];
   const configuredCount=this.maxCount();
   const cap=configuredCount===null||!Number.isFinite(configuredCount)?Infinity:Math.max(0,Math.floor(configuredCount));
   const limit=this.maxSizeBytes();
   const used=new Set(existing.map(e=>e.id));
   const reject=(file:File,reason:VqUploadRejectionReason,message:string)=>bad.push({file,reason,message});
   for(const file of incoming){
     if(!allowed(file,this.accept())){reject(file,'accept',this.acceptError());continue;}
     if(limit!==null&&Number.isFinite(limit)&&file.size>Math.max(0,limit)){reject(file,'size',this.sizeError());continue;}
     if(next.length>=cap||(!this.multiple()&&good.length)){reject(file,'count',this.countError());continue;}
     if(next.some(e=>e.file&&e.file.name===file.name&&e.file.size===file.size&&e.file.lastModified===file.lastModified&&e.file.type===file.type)){
       reject(file,'duplicate',this.duplicateError());continue;
     }
     let id:string;do{id=this.helpId+'-'+(++this.localId);}while(used.has(id));used.add(id);
     const item:VqUploadFile={id,name:file.name,size:file.size,type:file.type,file,status:'pending'};
     next.push(item);good.push(item);
   }
   this.rejections.set(bad);
   if(good.length){this.files.set(next);this.accepted.emit(good);}
   if(bad.length)this.rejected.emit(bad);
   this.announcement.set(good.length?good.length+' file'+(good.length===1?'':'s')+' selected.':'');
 }
 remove(entry:VqUploadFile){
   if(this.locked()||entry.removable===false||!this.files().some(e=>e.id===entry.id))return;
   this.files.set(this.files().filter(item=>item.id!==entry.id));this.removed.emit(entry);this.announcement.set(entry.name+' removed.');this.chooseButton()?.nativeElement.focus({preventScroll:true});
 }
}

export interface VqTransferItem {id:string;label:string;description?:string;disabled?:boolean;}
export type VqTransferDirection='toTarget'|'toSource';
export interface VqTransferMove {direction:VqTransferDirection;keys:readonly string[];targetKeys:readonly string[];}
@Component({
 selector:'vq-transfer',changeDetection:CD.OnPush,host:{'[attr.data-density]':'density()'},
 styles:[common,`
:host{container:vq-transfer / inline-size}
.vq-transfer{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:var(--vq-transfer-gap,.75rem)}
fieldset{min-inline-size:0;margin:0;padding:var(--vq-transfer-padding,.75rem);border:1px solid var(--_border);border-radius:var(--vq-radius,8px);background:var(--vq-transfer-panel-bg,var(--_surface))}
legend{font-weight:650;overflow-wrap:anywhere;max-inline-size:100%}
.vq-transfer-summary{display:flex;justify-content:space-between;flex-wrap:wrap;gap:.25rem}
.vq-transfer-search{inline-size:100%;min-inline-size:0;min-block-size:var(--_vq-size);border:1px solid var(--_border);padding:var(--_vq-block-pad) var(--_vq-inline-pad);border-radius:var(--vq-radius,8px);background:var(--_surface);margin:.5rem 0}
.vq-transfer-row{display:flex;align-items:center;gap:.5rem;min-block-size:var(--_vq-size);padding:.25rem .4rem;cursor:pointer;overflow-wrap:anywhere;border-radius:var(--vq-radius,8px);font-size:var(--_vq-font)}
.vq-transfer-row:has(input:checked){background:var(--_wash)}
.vq-transfer-row:has(input:disabled){opacity:.66;cursor:default}
.vq-transfer-row input{flex:none;inline-size:1rem;block-size:1rem;accent-color:var(--_accent)}
.vq-transfer-content{min-inline-size:0;display:grid;gap:.1rem}
ul{list-style:none;padding:0;margin:.3rem 0 0;max-block-size:var(--vq-transfer-list-height,16rem);overflow:auto;overscroll-behavior:contain}
.vq-transfer-actions{display:grid;gap:.5rem}
.vq-transfer-actions button{padding:.25rem .5rem}
.vq-transfer-arrow{display:inline-block}
:host-context([dir=rtl]) .vq-transfer-arrow{transform:scaleX(-1)}
@container vq-transfer (max-width:540px){.vq-transfer{grid-template-columns:minmax(0,1fr)}.vq-transfer-actions{display:flex;justify-content:center}.vq-transfer-arrow{transform:rotate(90deg)}:host-context([dir=rtl]) .vq-transfer-arrow{transform:rotate(90deg)}}
.vq-transfer-empty{padding:.75rem 0;display:block}
`],
 template:`
 <div class="vq-transfer" role="group" [attr.aria-label]="ariaLabel()">
   <fieldset #sourcePanel [disabled]="disabled()||sourceDisabled()" tabindex="-1">
    <legend>{{sourceTitle()}}</legend>
    <div class="vq-transfer-summary"><small>{{sourceCount()}} {{selectedText()}} · {{sourceItems().length}} {{itemsText()}}</small></div>
    @if(searchable()){<input class="vq-transfer-search" type="search" [attr.aria-label]="searchSourceLabel()" [placeholder]="searchPlaceholder()" [value]="sourceQuery()" (input)="sourceQuery.set($any($event.target).value)" />}
    <label class="vq-transfer-row"><input type="checkbox" [disabled]="!sourceVisibleEnabled().length" [checked]="allSelected('source')" [indeterminate]="someSelected('source')" (change)="selectAll('source',$any($event.target).checked)" />{{selectAllLabel()}}</label>
    <ul [attr.aria-label]="sourceTitle()">
     @for(item of filteredSource();track item.id){<li><label class="vq-transfer-row"><input type="checkbox" [disabled]="item.disabled" [checked]="selected().has(item.id)" (change)="select(item,$any($event.target).checked)" /><span class="vq-transfer-content"><span>{{item.label}}</span>@if(item.description){<small>{{item.description}}</small>}</span></label></li>}
    </ul>
    @if(!filteredSource().length){<small class="vq-transfer-empty">{{searchable()&&sourceQuery().trim()?noResultsText():emptySourceText()}}</small>}
   </fieldset>
   <div class="vq-transfer-actions">
    <button type="button" [disabled]="!canMove('toTarget')" [attr.aria-label]="moveToTargetLabel()" (click)="move('toTarget')"><span aria-hidden="true" class="vq-transfer-arrow">→</span><span class="vq-sr">{{moveToTargetLabel()}}</span></button>
    <button type="button" [disabled]="!canMove('toSource')" [attr.aria-label]="moveToSourceLabel()" (click)="move('toSource')"><span aria-hidden="true" class="vq-transfer-arrow">←</span><span class="vq-sr">{{moveToSourceLabel()}}</span></button>
   </div>
   <fieldset #targetPanel [disabled]="disabled()||targetDisabled()" tabindex="-1">
    <legend>{{targetTitle()}}</legend>
    <div class="vq-transfer-summary"><small>{{targetCount()}} {{selectedText()}} · {{targetItems().length}} {{itemsText()}}</small></div>
    @if(searchable()){<input class="vq-transfer-search" type="search" [attr.aria-label]="searchTargetLabel()" [placeholder]="searchPlaceholder()" [value]="targetQuery()" (input)="targetQuery.set($any($event.target).value)" />}
    <label class="vq-transfer-row"><input type="checkbox" [disabled]="!targetVisibleEnabled().length" [checked]="allSelected('target')" [indeterminate]="someSelected('target')" (change)="selectAll('target',$any($event.target).checked)" />{{selectAllLabel()}}</label>
    <ul [attr.aria-label]="targetTitle()">
     @for(item of filteredTarget();track item.id){<li><label class="vq-transfer-row"><input type="checkbox" [disabled]="item.disabled" [checked]="selected().has(item.id)" (change)="select(item,$any($event.target).checked)" /><span class="vq-transfer-content"><span>{{item.label}}</span>@if(item.description){<small>{{item.description}}</small>}</span></label></li>}
    </ul>
    @if(!filteredTarget().length){<small class="vq-transfer-empty">{{searchable()&&targetQuery().trim()?noResultsText():emptyTargetText()}}</small>}
   </fieldset>
 </div>
 <span role="status" class="vq-sr">{{announcement()}}</span>
 `,
})
export class VqTransfer {
 items=input<readonly VqTransferItem[]>([]);
 targetKeys=model<readonly string[]>([]);
 selectedKeys=model<readonly string[]>([]);
 sourceQuery=model('');
 targetQuery=model('');
 searchable=input(true);
 disabled=input(false);
 sourceDisabled=input(false);
 targetDisabled=input(false);
 density=input<VqOperationsDensity>('regular');
 ariaLabel=input('Transfer items');
 sourceTitle=input('Available');
 targetTitle=input('Selected');
 searchSourceLabel=input('Search available items');
 searchTargetLabel=input('Search selected items');
 searchPlaceholder=input('Search…');
 selectAllLabel=input('Select all visible');
 moveToTargetLabel=input('Move selected to target');
 moveToSourceLabel=input('Move selected to source');
 emptySourceText=input('No available items');
 emptyTargetText=input('No selected items');
 noResultsText=input('No matching items');
 selectedText=input('selected');
 itemsText=input('items');
 moved=output<VqTransferMove>();
 readonly announcement=signal('');
 private readonly sourcePanel=viewChild<ElementRef<HTMLFieldSetElement>>('sourcePanel');
 private readonly targetPanel=viewChild<ElementRef<HTMLFieldSetElement>>('targetPanel');
 readonly byId=computed(()=>{const m=new Map<string,VqTransferItem>();for(const item of this.items())if(!m.has(item.id))m.set(item.id,item);return m;});
 readonly targets=computed(()=>new Set(this.targetKeys()));
 readonly selected=computed(()=>new Set(this.selectedKeys()));
 readonly sourceItems=computed(()=>[...this.byId().values()].filter(i=>!this.targets().has(i.id)));
 readonly targetItems=computed(()=>[...this.targets()].flatMap(id=>{const item=this.byId().get(id);return item?[item]:[];}));
 private filter(items:readonly VqTransferItem[],query:string){const q=query.trim().toLocaleLowerCase();return !this.searchable()||!q?items:items.filter(i=>(i.label+' '+(i.description??'')).toLocaleLowerCase().includes(q));}
 readonly filteredSource=computed(()=>this.filter(this.sourceItems(),this.sourceQuery()));
 readonly filteredTarget=computed(()=>this.filter(this.targetItems(),this.targetQuery()));
 readonly sourceVisibleEnabled=computed(()=>this.filteredSource().filter(i=>!i.disabled));
 readonly targetVisibleEnabled=computed(()=>this.filteredTarget().filter(i=>!i.disabled));
 readonly sourceCount=computed(()=>this.sourceItems().filter(i=>!i.disabled&&this.selected().has(i.id)).length);
 readonly targetCount=computed(()=>this.targetItems().filter(i=>!i.disabled&&this.selected().has(i.id)).length);
 private blocked(side:'source'|'target'){return this.disabled()||(side==='source'?this.sourceDisabled():this.targetDisabled());}
 private visible(side:'source'|'target'){return side==='source'?this.sourceVisibleEnabled():this.targetVisibleEnabled();}
 allSelected(side:'source'|'target'):boolean{const items=this.visible(side);return !!items.length&&items.every(i=>this.selected().has(i.id));}
 someSelected(side:'source'|'target'):boolean{return !this.allSelected(side)&&this.visible(side).some(i=>this.selected().has(i.id));}
 select(item:VqTransferItem,checked:boolean){if(item.disabled||this.blocked(this.targets().has(item.id)?'target':'source'))return;const keys=new Set(this.selectedKeys());checked?keys.add(item.id):keys.delete(item.id);this.selectedKeys.set([...keys]);}
 selectAll(side:'source'|'target',checked:boolean){if(this.blocked(side))return;const keys=new Set(this.selectedKeys());for(const i of this.visible(side))checked?keys.add(i.id):keys.delete(i.id);this.selectedKeys.set([...keys]);}
 canMove(direction:VqTransferDirection):boolean{return !this.blocked('source')&&!this.blocked('target')&&(direction==='toTarget'?this.sourceCount():this.targetCount())>0;}
 move(direction:VqTransferDirection){
   if(!this.canMove(direction))return;
   const forward=direction==='toTarget',items=forward?this.sourceItems():this.targetItems();
   const keys=items.filter(i=>!i.disabled&&this.selected().has(i.id)).map(i=>i.id),moving=new Set(keys);
   const next=forward?[...new Set([...this.targetKeys(),...keys])]:this.targetKeys().filter(k=>!moving.has(k));
   this.targetKeys.set(next);this.selectedKeys.set(this.selectedKeys().filter(k=>!moving.has(k)));
   this.moved.emit({direction,keys,targetKeys:next});
   this.announcement.set(keys.length+' '+this.itemsText()+' moved to '+(forward?this.targetTitle():this.sourceTitle())+'.');
   // The move button becomes disabled once the selected keys are moved.
   // Keep keyboard focus in a meaningful place rather than the document body.
   (forward?this.targetPanel():this.sourcePanel())?.nativeElement.focus({preventScroll:true});
 }
}
