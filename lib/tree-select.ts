import { DOCUMENT } from '@angular/common';
import {
  afterRenderEffect, ChangeDetectionStrategy as CD, Component, computed, DestroyRef, ElementRef, forwardRef,
  inject, Injector, input, model, output, signal, SimpleChanges, TemplateRef, untracked, viewChild,
} from '@angular/core';
import { AbstractControl, AbstractFormDirective, ControlContainer, FormResetEvent, FormSubmittedEvent, NgForm, ControlValueAccessor, NG_VALIDATORS, NG_VALUE_ACCESSOR, NgControl, ValidationErrors, Validator } from '@angular/forms';
import { FormField, FormValueControl, ValidationError } from '@angular/forms/signals';
import type { Subscription } from 'rxjs';
import { VqTree, VqTreeNode, VqTreeNodeContext, VqTreeNodeEvent, VqTreeExpansionEvent } from './tree';
import { VqTooltipDirective } from './enterprise';
import { VqTooltipPosition } from './tooltip-position';
import { controlDensity } from './density';
import { fieldErrorIconMarkup, fieldWarningIconMarkup, fieldHelpIconMarkup, fieldIconStyles } from './field-icons';

type SearchResult = {nodes: readonly VqTreeNode[], expanded: readonly string[]};
function lookupNodes(nodes: readonly VqTreeNode[]): Map<string,VqTreeNode> {
  const map=new Map<string,VqTreeNode>(), stack=[...nodes].reverse();
  while(stack.length){const node=stack.pop()!;if(map.has(node.id))continue;map.set(node.id,node);for(let i=(node.children?.length??0)-1;i>=0;i--)stack.push(node.children![i]);}
  return map;
}
function searchNodes(nodes: readonly VqTreeNode[], query:string):SearchResult {
  type Work={node:VqTreeNode,parent:VqTreeNode[],inherited:boolean,after:boolean,children:VqTreeNode[]};
  const expanded=new Set<string>(),seen=new Set<string>(),result:VqTreeNode[]=[],stack:Work[]=[];
  function enqueue(items:readonly VqTreeNode[],parent:VqTreeNode[],inherited:boolean){
    for(let i=items.length-1;i>=0;i--)stack.push({node:items[i],parent,inherited,after:false,children:[]});
  }
  enqueue(nodes,result,false);
  while(stack.length){
    const item=stack.pop()!,node=item.node;
    if(item.after){
      if(item.inherited||item.children.length){if(item.children.length)expanded.add(node.id);item.parent.push({...node,children:node.children===undefined?undefined:item.children});}
      continue;
    }
    if(seen.has(node.id))continue;seen.add(node.id);
    const match=item.inherited||node.label.toLocaleLowerCase().includes(query);
    stack.push({...item,after:true,inherited:match});
    enqueue(node.children??[],item.children,match);
  }
  return {nodes:result,expanded:[...expanded]};
}
function safeCss(value:string|undefined,property:string):string|null {
  const v=value?.trim(); if(!v||!/^[#A-Za-z0-9._%+\-*/(),\s]+$/.test(v)||/(?:url|image|expression)\s*\(/i.test(v))return null;
  return typeof CSS==='undefined'||CSS.supports(property,v)?v:null;
}
let instanceSequence=0;
@Component({
  selector:'vq-tree-select',
  imports:[VqTree,VqTooltipDirective],
  changeDetection:CD.OnPush,
  providers:[
    {provide:NG_VALUE_ACCESSOR,multi:true,useExisting:forwardRef(()=>VqTreeSelect)},
    {provide:NG_VALIDATORS,multi:true,useExisting:forwardRef(()=>VqTreeSelect)},
  ],
  host:{'[attr.data-density]':'density()', '[attr.data-appearance]':'appearance()', '[attr.tabindex]':'off() ? null : -1','(focus)':'forwardFocus($event)',
    '[style.--vq-control-width]':'safeStyle(width(),"width")','[style.--vq-control-height]':'safeStyle(height(),"min-height")',
    '[style.--vq-accent]':'safeStyle(accentColor(),"color")','[style.--vq-surface]':'safeStyle(backgroundColor(),"color")',
    '[style.--vq-border]':'safeStyle(borderColor(),"color")','[style.--vq-text]':'safeStyle(textColor(),"color")',
    '[style.--vq-focus]':'safeStyle(focusColor(),"color")','[style.--vq-radius]':'safeStyle(radius(),"border-radius")'},
  styles:[controlDensity+fieldIconStyles+`
    :host{display:block;min-width:0;max-width:100%;font:inherit;color:inherit;--_surface:var(--vq-surface,light-dark(#fff,#202126));--_border:var(--vq-border,light-dark(#777986,#737783));--_text:var(--vq-text,CanvasText);--_accent:var(--vq-accent,#5344ce)}
    .vq-tree-select{display:grid;gap:.25rem;min-width:0;width:var(--vq-control-width,100%);max-width:100%;font-size:var(--_vq-font)}
    label{font-weight:600;color:var(--_text)}
    .vq-tree-select-frame{display:flex;align-items:center;border:1px solid var(--_border);border-radius:var(--vq-radius,7px);background:var(--_surface);min-height:var(--vq-control-height,var(--_vq-size));min-width:0;gap:.125rem}
    :host([data-appearance=filled]) .vq-tree-select-frame{background:color-mix(in srgb,var(--_surface) 93%,currentColor)}
    .vq-tree-select-frame:focus-within{outline:2px solid var(--vq-focus,var(--_accent));outline-offset:2px}
    .vq-tree-select-frame[data-invalid=true]{border-color:var(--vq-error,light-dark(#a32125,#ff9b9b))}
    .vq-tree-select-frame[data-invalid=true]:focus-within{outline-color:var(--vq-error,light-dark(#a32125,#ff9b9b))}
    .vq-tree-select-frame[data-disabled=true]{opacity:.55}
    .vq-trigger,.vq-clear,.vq-help{border:0;background:none;color:inherit;min-height:var(--_vq-target);font:inherit}
    .vq-trigger{display:flex;flex:1;align-items:center;justify-content:space-between;gap:.25rem;min-width:0;text-align:start;cursor:pointer;padding:var(--_vq-block-pad) var(--_vq-inline-pad)}
    .vq-trigger:disabled,.vq-trigger[aria-readonly=true]{cursor:not-allowed}
    .vq-summary{overflow-wrap:anywhere;min-width:0}
    .vq-clear,.vq-help{padding:0 .3rem;min-width:var(--_vq-target);cursor:pointer;flex:none}
    .vq-tree-select-frame>.vq-feedback-icon{margin-inline:.25rem}
    .vq-help{color:var(--vq-accent-text,light-dark(var(--_accent),color-mix(in srgb,var(--_accent) 35%,white)))}
    .vq-warning-icon{color:var(--vq-warning,light-dark(#8c5300,#ffcc89))}
    .vq-placeholder{opacity:.8}
    .vq-trigger:focus-visible{outline:none}
    .vq-clear:focus-visible,.vq-help:focus-visible,.vq-tree-select-search:focus-visible{outline:2px solid var(--vq-focus,var(--_accent));outline-offset:-2px}
    .vq-tree-select-panel{position:fixed;inset:auto;margin:0;padding:.5rem;box-sizing:border-box;width:var(--vq-tree-select-panel-width,280px);max-width:calc(100vw - 16px);overflow:auto;overscroll-behavior:contain;min-height:0;background:var(--_surface);color:var(--_text);border:1px solid var(--_border);border-radius:var(--vq-radius,7px);box-shadow:0 6px 24px #0002;z-index:10000;font-size:var(--_vq-font)}
    .vq-tree-select-search{font:inherit;width:100%;box-sizing:border-box;min-height:var(--_vq-size);padding:var(--_vq-block-pad) var(--_vq-inline-pad);margin-bottom:.25rem;border:1px solid var(--_border);border-radius:var(--vq-radius,7px);color:inherit;background:var(--_surface)}
    .vq-tree-select-status{padding:.25rem;color:inherit}
    .vq-message,.vq-warning{font-size:var(--_vq-detail);margin:0;overflow-wrap:anywhere}
    .vq-error{color:var(--vq-error,light-dark(#a32125,#ff9b9b))}
    .vq-warning{color:var(--vq-warning,light-dark(#8c5300,#ffcc89))}
    .vq-visually-hidden{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  `],
  template:`
    <div class="vq-tree-select" (focusout)="focusLeft($event)" (keydown.escape)="escape($event)">
      @if(label()){<label [attr.id]="ids()?ids()+'-label':null" [attr.for]="ids()?ids()+'-trigger':null">{{label()}} @if(required()){<span aria-hidden="true">*</span>}</label>}
      <div class="vq-tree-select-frame" #frame [attr.data-invalid]="showError()!==''" [attr.data-disabled]="off()">
        <button #trigger type="button" [attr.id]="ids()?ids()+'-trigger':null" class="vq-trigger" [class]="controlClass()" [disabled]="off()" role="combobox" [attr.aria-readonly]="readonly()||readOnly() ? 'true':null" [attr.aria-required]="required() || null"
          [attr.aria-label]="(ariaLabel()||label()||'Tree selection')+': '+summary()" [attr.aria-labelledby]="ariaLabelledBy().trim() ? ariaLabelledBy().trim()+(ids()?' '+ids()+'-summary':'') : null"
          [attr.aria-expanded]="expanded()&&!blocked()" aria-haspopup="dialog" [attr.aria-controls]="expanded()&&!blocked()?ids()+'-panel':null"
          [attr.aria-invalid]="effectiveInvalid()" [attr.aria-busy]="fieldPending()||null" [attr.aria-describedby]="descriptionIds()" [tabIndex]="tabIndex()"
          (click)="expanded()?close(true):open()" (keydown.arrowdown)="$event.preventDefault();open()" (keydown.arrowup)="$event.preventDefault();open()">
          <span class="vq-summary" [attr.id]="ids()?ids()+'-summary':null" [class.vq-placeholder]="!selection().length">{{summary()}}</span><span aria-hidden="true">{{caretIcon()}}</span>
        </button>
        @if(clearable()&&current().length){<button type="button" class="vq-clear" [attr.aria-label]="clearText()" [disabled]="blocked()||loading()||!canClear()" (click)="clear()">{{clearIcon()}}</button>}
        @if(helpDescription()&&helpIcon()){
          <button type="button" class="vq-help vq-field-help" [attr.aria-label]="'Help for '+(ariaLabel()||label()||'tree selection')" [disabled]="off()" [tabIndex]="tabIndex()" [vqTooltip]="helpDescription()" [vqTooltipPosition]="helpPosition()" [vqTooltipDisabled]="off()">
            @if(showError()&&errorIcon()){${fieldErrorIconMarkup}}
            @else if(!showError()&&warningText()&&warningIcon()){${fieldWarningIconMarkup}}
            @else {${fieldHelpIconMarkup}}
          </button>
        } @else if(showError()&&errorIcon()){${fieldErrorIconMarkup}}
        @else if(!showError()&&warningText()&&warningIcon()){${fieldWarningIconMarkup}}
      </div>
      @if(expanded()&&!blocked()){
        <div #panel class="vq-tree-select-panel" [class]="panelClass()" [attr.id]="ids()+'-panel'" role="dialog" [attr.aria-label]="(ariaLabel()||label()||'Tree selection')+' options'" popover="manual" [attr.aria-busy]="loading()||null">
          @if(searchable()){<input #search type="search" class="vq-tree-select-search" [attr.aria-label]="searchLabel()" [placeholder]="searchPlaceholder()" [value]="query()" (input)="filter($event)" (keydown.arrowdown)="focusTree($event)"/>}
          @if(loading()){<div role="status" class="vq-tree-select-status" tabindex="0">{{loadingText()}}</div>}
          @else {
            @if(singleSelectionLocked()){<p role="status" class="vq-tree-select-status">{{ protectedSelectionText() }}</p>}
            <vq-tree #tree [nodes]="filtered().nodes" [expandedKeys]="visibleExpanded()" (expandedKeysChange)="updateExpansion($event)"
              [selectedKeys]="cascadeEnabled()?[]:selection()" (selectedKeysChange)="!cascadeEnabled()?choose($event):null" [checkable]="cascadeEnabled()" [checkOnActivate]="cascadeEnabled()" checkInstructions="Press Space or Enter to toggle a check. Protected checks cannot be changed." [checkNodes]="treeNodes()" [checkedKeys]="cascadeEnabled()?selection():[]" (checkedKeysChange)="cascadeEnabled()?choose($event):null" (nodeActivated)="activated($event)" (nodeExpanded)="nodeExpanded.emit($event)"
              (loadChildren)="loadChildren.emit($event)" [selectionMode]="cascadeEnabled()||singleSelectionLocked()?'none':multiple()?'multiple':'single'"
              [ariaLabel]="(ariaLabel()||label()||'Tree selection')+' tree'" [emptyText]="emptyText()" [showIcons]="showIcons()" [loadingText]="loadingText()" [nodeTemplate]="nodeTemplate()" [density]="density()" [virtualRowHeight]="virtualRowHeight()" [virtualViewportHeight]="virtualViewportHeight()" [virtualOverscan]="virtualOverscan()"/>
          }
        </div>
      }
      @if(helpDescription()){<span class="vq-visually-hidden" [attr.id]="ids()?ids()+'-help':null">{{helpDescription()}}</span>}
      @if(showError()||hint()){<p class="vq-message" [class.vq-error]="!!showError()" [attr.id]="ids()+'-message'" [attr.role]="showError()?'alert':null">{{showError()||hint()}}</p>}
      @if(warningText()){<p class="vq-warning" [attr.id]="ids()+'-warning'">{{warningText()}}</p>}
      @if(fieldPending()){<p class="vq-message" [attr.id]="ids()+'-pending'" role="status">{{pendingText()}}</p>}
    </div>
  `
})
export class VqTreeSelect implements ControlValueAccessor,Validator,FormValueControl<string[]> {
  /** Stable key array in both modes. Single mode accepts at most the first key. */
  value=model<string[]>([]);
  nodes=input<readonly VqTreeNode[]>([]);
  expandedKeys=model<readonly string[]>([]);
  multiple=input(false);
  cascade=input(false);
  virtualRowHeight=input(0);virtualViewportHeight=input(220);virtualOverscan=input(3);
  cascadeEnabled=computed(()=>this.multiple()&&this.cascade());
  label=input('');ariaLabel=input('');ariaLabelledBy=input('');ariaDescribedBy=input('');
  allowRemoveUnavailable=input(false);protectedSelectionText=input('This selection is protected. Change it through the application.');
  placeholder=input('Choose an option');
  searchable=input(true);searchPlaceholder=input('Search options');searchLabel=input('Search tree options');
  loading=input(false);loadingText=input('Loading…');emptyText=input('No matching options');
  clearable=input(true);clearText=input('Clear selection');clearIcon=input('×');caretIcon=input('▾');
  disabled=input(false);readonly=input(false);readOnly=input(false);required=input(false);
  invalid=input(false);forceInvalid=input(false);errorText=input('');requiredText=input('This field is required.');errorIcon=input('!');
  hint=input('');warningText=input('');warningIcon=input('⚠');helpText=input('');tooltip=input('');helpDescription=computed(()=>this.helpText()||this.tooltip());helpIcon=input('ⓘ');helpPosition=input<VqTooltipPosition>('top');
  pending=input(false);pendingText=input('Checking…');errors=input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  dirty=input(false);touched=input(false);touch=output<void>();validationMode=input<'input'|'touched'|'submit'|'always'|'none'>('input');submitted=input(false);
  validateValue=input<((value:string[])=>string|null)>();
  width=input<string>();height=input<string>();accentColor=input<string>();backgroundColor=input<string>();borderColor=input<string>();textColor=input<string>();focusColor=input<string>();radius=input<string>();
  safeStyle(value:string|undefined,property:string){return safeCss(value,property);}
  density=input<'compact'|'regular'|'large'>('regular');appearance=input<'outline'|'filled'>('outline');tabIndex=input(0);
  maxVisibleLabels=input(2);showIcons=input(true);controlClass=input('');panelClass=input('');
  nodeTemplate=input<TemplateRef<VqTreeNodeContext>>();
  nodeExpanded=output<VqTreeExpansionEvent>();loadChildren=output<VqTreeNodeEvent>();
  expandedChange=output<boolean>();committed=output<string[]>();searchChange=output<string>();
  expanded=signal(false);query=signal('');
  ids=signal('');
  private localTouched=signal(false);private localDirty=signal(false);private locked=signal(false);private external=signal<{value:string[]}|null>(null);
  private onChange=(value:string[])=>{};private onTouched=()=>{};private onValidatorChange=()=>{};
  private injector=inject(Injector);private signalField=signal<FormField<unknown>|null>(null);private legacyControl?:AbstractControl|null;private legacySubscription?:Subscription;private legacyState=signal<{dirty:boolean,touched:boolean,errors:ValidationErrors|null,pending:boolean}|null>(null);
  private legacyOwner:AbstractFormDirective|NgForm|null=null;
  private legacyOwnerRoot:AbstractControl|null=null;
  private legacySubmission?:Subscription;
  private legacySubmitted=signal(false);
  private host=inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;private doc=inject(DOCUMENT);private destroy=inject(DestroyRef);
  private panel=viewChild<ElementRef<HTMLElement>>('panel');private frame=viewChild<ElementRef<HTMLElement>>('frame');private trigger=viewChild<ElementRef<HTMLButtonElement>>('trigger');private search=viewChild<ElementRef<HTMLInputElement>>('search');private tree=viewChild<VqTree>('tree');
  off=computed(()=>this.disabled()||this.locked());blocked=computed(()=>this.off()||this.readonly()||this.readOnly());
  readonly current=computed(()=>this.external()?.value??this.value()??[]);
  selection=computed(()=>[...new Set(this.current())].slice(0,this.multiple()?undefined:1));
  treeNodes=computed(()=>{
    if(!this.cascadeEnabled())return this.nodes();
    const seen=new Set<string>(),result:VqTreeNode[]=[],stack:{node:VqTreeNode;target:VqTreeNode[]}[]=[];
    for(const node of [...this.nodes()].reverse())stack.push({node,target:result});
    while(stack.length){const {node,target}=stack.pop()!;if(seen.has(node.id))continue;seen.add(node.id);const children=node.children?[] as VqTreeNode[]:undefined;target.push({...node,checkable:node.selectable!==false&&node.checkable!==false,children});if(children)for(const child of [...node.children??[]].reverse())stack.push({node:child,target:children});}
    return result;
  });
  private lookup=computed(()=>lookupNodes(this.treeNodes()));
  private protectedBranches=computed(()=>{
    const blocked=new Set<string>(),seen=new Set<string>(),stack=this.treeNodes().map(node=>({node,inherited:false}));
    while(stack.length){const {node,inherited}=stack.pop()!;if(seen.has(node.id))continue;seen.add(node.id);const protectedNode=inherited||node.disabled===true;if(protectedNode)blocked.add(node.id);for(const child of node.children??[])stack.push({node:child,inherited:protectedNode});}return blocked;
  });
  private removable(key:string):boolean{
    const node=this.lookup().get(key);
    if(this.cascadeEnabled()&&(this.protectedBranches().has(key)||node?.checkable===false))return false;
    return node ? !node.disabled && node.selectable!==false : this.allowRemoveUnavailable();
  }
  canClear=computed(()=>this.current().some(key=>this.removable(key)));
  singleSelectionLocked=computed(()=>!this.multiple()&&this.current().some(key=>!this.removable(key)));
  summary=computed(()=>{const keys=this.selection();if(!keys.length)return this.placeholder();const max=Math.max(1,Math.trunc(this.maxVisibleLabels())||1);return keys.slice(0,max).map(key=>this.lookup().get(key)?.label??key).join(', ')+(keys.length>max?' +'+(keys.length-max):'');});
  filtered=computed(()=>this.query().trim()?searchNodes(this.treeNodes(),this.query().trim().toLocaleLowerCase()):{nodes:this.treeNodes(),expanded:[]});
  private searchExpanded=signal<readonly string[]|null>(null);
  visibleExpanded=computed(()=>this.query().trim()?(this.searchExpanded()??this.filtered().expanded):this.expandedKeys());
  private error(value:string[]){if(this.required()&&!value.length)return this.requiredText();return this.validateValue()?.(value)||'';}
  fieldPending=computed(()=>!this.off()&&(this.pending()||!!this.legacyState()?.pending||!!this.signalField()?.state().pending()));
  private externalInvalid=computed(()=>this.forceInvalid()||this.invalid()||!!this.signalField()?.state().invalid());
  effectiveInvalid=computed(()=>!this.off()&&(this.externalInvalid()||!!this.legacyState()?.errors||!!this.showError()));
  private externalMessage():string {
    const angular=this.legacyState()?.errors;
    const externalKeys=Object.keys(angular??{}).filter(key=>key!=='vqValidation');
    for(const key of externalKeys){
      const data=angular?.[key];
      const message=typeof data?.message==='string'?data.message:key==='required'?this.requiredText():'';
      if(message)return message;
    }
    const errors=(this.signalField()?.errors()??this.errors()).filter(e=>e.kind!=='vqValidation');
    for(const e of errors){
      if(e.message)return e.message;
      if(e.kind==='required')return this.requiredText();
    }
    return externalKeys.length||errors.length?'Check the selected value.':'';
  }
  showError=computed(()=>{
    const sf=this.signalField()?.state(),legacy=this.legacyState(),invalid=this.externalInvalid(),mode=this.validationMode();
    // FormField supplies invalid even before interaction; only forceInvalid is
    // explicitly application-owned in Signal Forms. Direct invalid remains an
    // immediate external override in existing consumers.
    if((this.forceInvalid()||(!sf&&invalid))&&this.errorText())return this.errorText();
    if(this.off()||mode==='none')return '';
    const touched=sf?sf.touched():legacy?legacy.touched:this.localTouched()||this.touched();
    const dirty=sf?sf.dirty():legacy?legacy.dirty:this.localDirty()||this.dirty();
    const show=this.forceInvalid()||(!sf&&invalid)||mode==='always'||this.submitted()||this.legacySubmitted()||(mode!=='submit'&&(touched||(mode==='input'&&dirty)));
    if(!show)return '';
    const fault=this.externalMessage()||this.error(this.selection());
    return fault?this.errorText()||fault:invalid?this.errorText()||'Check the selected value.':'';
  });
  descriptionIds=computed(()=>[this.ariaDescribedBy(),this.ids()&&(this.showError()||this.hint())?this.ids()+'-message':'',this.ids()&&this.warningText()?this.ids()+'-warning':'',this.ids()&&this.fieldPending()?this.ids()+'-pending':'',this.ids()&&this.helpDescription()?this.ids()+'-help':''].filter(Boolean).join(' ')||null);
  constructor(){
    const window=this.doc.defaultView;let activePanel:HTMLElement|undefined;let observer:ResizeObserver|undefined;
    const outside=(e:Event)=>{if(this.expanded()&&!e.composedPath().includes(this.host))this.close(false,true);};
    const position=()=>{if(this.expanded())this.positionPanel();};
    const cleanup=()=>{observer?.disconnect();observer=undefined;this.doc.removeEventListener('pointerdown',outside,true);this.doc.removeEventListener('scroll',position,true);window?.removeEventListener('resize',position);window?.visualViewport?.removeEventListener('resize',position);window?.visualViewport?.removeEventListener('scroll',position);};
    this.destroy.onDestroy(()=>{cleanup();this.legacySubscription?.unsubscribe();this.legacySubmission?.unsubscribe();});
    afterRenderEffect(()=>{
      const blocked=this.blocked(), el=this.panel()?.nativeElement;
      this.expanded();this.loading();this.searchable();
      untracked(()=>{
        if(!this.ids())this.ids.set('vq-tree-select-'+(++instanceSequence));
        if(blocked&&this.expanded()){this.close(false);return;}
        if(el===activePanel){if(el&&this.doc.activeElement===this.doc.body)(this.search()?.nativeElement??el.querySelector<HTMLElement>('[tabindex="0"]'))?.focus({preventScroll:true});return;}
        cleanup(); activePanel=el;
        if(!el)return;
        if(typeof el.showPopover==='function')el.showPopover();else el.removeAttribute('popover');
        this.positionPanel();
        if (typeof ResizeObserver==='function'){observer=new ResizeObserver(position);observer.observe(el);const frame=this.frame()?.nativeElement;if(frame)observer.observe(frame);}
        this.doc.addEventListener('pointerdown',outside,true);this.doc.addEventListener('scroll',position,true);window?.addEventListener('resize',position);window?.visualViewport?.addEventListener('resize',position);window?.visualViewport?.addEventListener('scroll',position);
        (this.search()?.nativeElement??el.querySelector<HTMLElement>('[tabindex="0"]'))?.focus({preventScroll:true});
      });
    });
  }
  ngDoCheck(){
    const sf=this.injector.get(FormField,null,{self:true});
    if(this.signalField()!==sf)this.signalField.set(sf);
    const control=sf?null:this.injector.get(NgControl,null,{self:true})?.control??null;
    if(control!==this.legacyControl){this.legacySubscription?.unsubscribe();this.legacyControl=control;this.legacySubscription=control?.events.subscribe(()=>this.syncLegacy());}
    this.syncLegacy();
    const directive=control?this.injector.get(ControlContainer,null,{skipSelf:true})?.formDirective:null;
    const owner=(directive instanceof AbstractFormDirective||directive instanceof NgForm)&&directive.control===control?.root?directive:null;
    const root=owner?.control??null;
    if(owner!==this.legacyOwner||root!==this.legacyOwnerRoot){
      this.legacySubmission?.unsubscribe();this.legacyOwner=owner;this.legacyOwnerRoot=root;
      this.legacySubmission=root?.events.subscribe(event=>{
        if(event instanceof FormSubmittedEvent)this.syncSubmission();
        if(event instanceof FormResetEvent)queueMicrotask(()=>{if(!this.destroy.destroyed)this.syncSubmission();});
      });
    }
    this.syncSubmission();
  }
  private syncSubmission(){this.legacySubmitted.set(this.legacyOwner?.submitted??false);}
  private syncLegacy(){const c=this.legacyControl;if(!c){this.legacyState.set(null);return;}const prev=this.legacyState();if(!prev||prev.dirty!==c.dirty||prev.touched!==c.touched||prev.errors!==c.errors||prev.pending!==c.pending)this.legacyState.set({dirty:c.dirty,touched:c.touched,errors:c.errors,pending:c.pending});}
  ngOnChanges(changes:SimpleChanges){if(changes["required"]||changes["validateValue"]||changes["requiredText"]||changes["disabled"])this.onValidatorChange();}
  writeValue(value:string[]|null){this.external.set({value:Array.isArray(value)?value:[]});this.localDirty.set(false);this.localTouched.set(false);queueMicrotask(()=>{if(!this.destroy.destroyed){this.syncLegacy();this.syncSubmission();}});}
  reset(){if(this.expanded())this.close(true);this.localDirty.set(false);this.localTouched.set(false);}
  registerOnChange(fn:(value:string[])=>void){this.onChange=fn;}
  registerOnTouched(fn:()=>void){this.onTouched=fn;}
  registerOnValidatorChange(fn:()=>void){this.onValidatorChange=fn;}
  setDisabledState(disabled:boolean){this.locked.set(disabled);if(disabled)this.close(false);}
  validate(control:AbstractControl):ValidationErrors|null {if(control.disabled||this.disabled())return null;const value=Array.isArray(control.value)?control.value:[];const fault=this.error(value);return fault?{vqValidation:{message:fault}}:null;}
  private markTouched(){this.localTouched.set(true);this.onTouched();this.touch.emit();}
  private commit(keys:string[]){if(this.blocked())return;const before=this.current();this.localDirty.set(true);if(this.external())this.external.set({value:keys});else this.value.set(keys);this.onChange(keys);const after=this.current();if(before.length!==after.length||before.some((key,i)=>key!==after[i]))this.committed.emit(after);}
  private reconcilingTree=false;
  choose(keys:readonly string[]){
    if(this.reconcilingTree||this.blocked()||this.loading()||this.singleSelectionLocked())return;
    const requested=[...new Set(keys)], before=[...new Set(this.current())];
    const selected=this.multiple()?
      [...before.filter(key=>requested.includes(key)||!this.removable(key)),...requested.filter(key=>!before.includes(key)&&this.removable(key))]:
      requested.filter(key=>this.removable(key)).slice(0,1);
    if(selected.length!==before.length||selected.some((key,i)=>key!==before[i]))this.commit(selected);
    // A synchronously rejecting CVA subscriber may restore the old model.
    // The tree's model can otherwise remain changed while its input is equal.
    const tree=this.tree();const accepted=this.selection();
    const binding=this.cascadeEnabled()?tree?.checkedKeys:tree?.selectedKeys;
    if(binding&&(binding().length!==accepted.length||binding().some((key,i)=>key!==accepted[i]))){this.reconcilingTree=true;try{binding.set(accepted);}finally{this.reconcilingTree=false;}}
    if(!this.multiple())this.close(true);
  }
  activated(event:VqTreeNodeEvent){if(!this.multiple()&&!this.singleSelectionLocked()&&event.node.selectable!==false&&!event.node.disabled&&!this.blocked())this.close(true);}
  clear(){if(this.blocked()||this.loading()||!this.canClear())return;this.commit([...new Set(this.current())].filter(key=>!this.removable(key)));this.close(true);}
  updateExpansion(keys:readonly string[]){if(this.query().trim())this.searchExpanded.set(keys);else this.expandedKeys.set(keys);}
  filter(event:Event){this.query.set((event.target as HTMLInputElement).value);this.searchExpanded.set(null);this.searchChange.emit(this.query());}
  open(){if(this.blocked()||this.expanded())return;this.expanded.set(true);this.expandedChange.emit(true);}
  close(restore=false,touch=false){if(restore)this.trigger()?.nativeElement.focus({preventScroll:true});if(!this.expanded()){if(touch)this.markTouched();return;}this.expanded.set(false);this.query.set('');this.searchExpanded.set(null);this.expandedChange.emit(false);if(touch)this.markTouched();}
  escape(e:Event){if(this.expanded()){e.preventDefault();e.stopPropagation();this.close(true);}}
  focus(options?:FocusOptions){if(!this.off())this.trigger()?.nativeElement.focus(options);}
  forwardFocus(e:FocusEvent){if(e.target===this.host)this.focus({preventScroll:true});}
  focusLeft(e:FocusEvent){const target=e.relatedTarget;if(target instanceof Node&&this.host.contains(target))return;const previous=e.target as HTMLElement;
    if(!target&&this.expanded()&&previous?.closest('[role=treeitem]')){queueMicrotask(()=>{if(!this.expanded()||this.destroy.destroyed)return;const current=this.doc.activeElement;if(current&&this.host.contains(current))return;if(!previous.isConnected&&current===this.doc.body){this.tree()?.focus();return;}this.close(false,true);});return;}
    this.close(false,true);}
  focusTree(e:Event){if(this.loading())return;e.preventDefault();this.tree()?.focus();this.panel()?.nativeElement.querySelector<HTMLElement>('[role=tree][tabindex="0"]')?.focus();}
  private positionPanel(){
    const frame=this.frame()?.nativeElement,panel=this.panel()?.nativeElement,win=this.doc.defaultView;if(!frame||!panel||!win)return;
    const rect=frame.getBoundingClientRect(), vv=win.visualViewport, left=vv?.offsetLeft??0, top=vv?.offsetTop??0, width=vv?.width??win.innerWidth,height=vv?.height??win.innerHeight;
    if(rect.bottom<=top||rect.top>=top+height||rect.right<=left||rect.left>=left+width){this.close(false,true);return;}
    const gap=4,margin=8,availableWidth=Math.max(0,width-margin*2),desiredWidth=Math.min(availableWidth,Math.max(rect.width,240));
    const rtl=win.getComputedStyle(frame).direction==='rtl';const x=Math.max(left+margin,Math.min(rtl?rect.right-desiredWidth:rect.left,left+width-margin-desiredWidth));
    const below=top+height-margin-rect.bottom-gap,above=rect.top-top-margin-gap,up=below<Math.min(280,above)&&above>below,availableHeight=Math.max(0,Math.min(320,up?above:below));
    panel.style.width=desiredWidth+'px';panel.style.maxHeight=availableHeight+'px';panel.style.left=x+'px';panel.style.top=(up?Math.max(top+margin,rect.top-gap-Math.min(panel.scrollHeight+2,availableHeight)):Math.max(top+margin,rect.bottom+gap))+'px';
  }
}
