import { NgTemplateOutlet } from '@angular/common';
import {
  APP_ID,afterRenderEffect, booleanAttribute, ChangeDetectionStrategy as CD, Component,
  computed, ElementRef, inject, input, model, numberAttribute, OnDestroy,
  output, signal, TemplateRef, untracked, viewChild,
} from '@angular/core';
import { controlDensity } from './density';

export type VqTreeSelectionMode = 'none' | 'single' | 'multiple';

export interface VqTreeNode {
  /** Stable unique key across the tree, including collapsed children. */
  id: string;
  label: string;
  icon?: string;
  children?: readonly VqTreeNode[];
  /** Explicit lazy branch: children are not loaded until expansion. */
  expandable?: boolean;
  loading?: boolean;
  disabled?: boolean;
  selectable?: boolean;
  /** Independent checkbox eligibility (does not affect selection). */
  checkable?: boolean;
}

export interface VqTreeNodeEvent {
  node: VqTreeNode;
  depth: number;
}
export interface VqTreeExpansionEvent extends VqTreeNodeEvent {
  expanded: boolean;
}
export interface VqTreeSelectionEvent extends VqTreeNodeEvent {
  selected: boolean;
  keys: readonly string[];
}
export interface VqTreeCheckedEvent extends VqTreeNodeEvent {
  checked:boolean;keys:readonly string[];mixedKeys:readonly string[];
}
export interface VqTreeNodeContext {
  $implicit: VqTreeNode;
  depth: number;
  expanded: boolean;
  selected: boolean;
  checked?:boolean|'mixed';
}
let treeInstructionsId=0;
interface CheckNode {node:VqTreeNode;parent?:string;children:string[];blocked:boolean;}
interface Row {
  node: VqTreeNode;
  depth: number;
  parent?: string;
  pos: number;
  size: number;
  branch: boolean;
}

/** Compute visible preorder once per data/expansion change, not per keystroke. */
function visibleRows(nodes: readonly VqTreeNode[], expanded: ReadonlySet<string>): Row[] {
  const rows: Row[] = [], known = new Set<string>();
  const stack: Row[] = [];
  function group(children: readonly VqTreeNode[], depth: number, parent?: string) {
    const unique: VqTreeNode[] = [];
    for (const node of children) {
      if (known.has(node.id)) continue;
      known.add(node.id);
      unique.push(node);
    }
    for (let i = unique.length - 1; i >= 0; i--) {
      const node = unique[i]!;
      stack.push({node, depth, parent, pos:i+1, size:unique.length,
        branch: node.expandable === true || node.loading === true || !!node.children?.length});
    }
  }
  group(nodes, 1);
  while (stack.length) {
    const row = stack.pop()!;
    rows.push(row);
    if (row.branch && expanded.has(row.node.id)) group(row.node.children ?? [], row.depth + 1, row.node.id);
  }
  return rows;
}

@Component({
  selector:'vq-tree',
  imports:[NgTemplateOutlet],
  changeDetection:CD.OnPush,
  host:{'[attr.data-density]':'density()', '[attr.data-check-mode]':'checkable()?checkMode():null','[attr.tabindex]':'-1'},
  styles:[controlDensity + `
    :host{display:block;min-width:0;max-width:100%;font:inherit;color:inherit}
    .vq-tree{box-sizing:border-box;min-width:0;max-width:100%;font-size:var(--_vq-font);padding:2px}
    .vq-tree-row{display:flex;gap:.25rem;align-items:center;min-width:0;box-sizing:border-box;
      min-height:var(--vq-tree-row-height,var(--_vq-size));padding-block:var(--_vq-block-pad);
      padding-inline-start:min(calc(var(--vq-tree-indent,1.125rem) * var(--vq-tree-level,0)),35%);
      padding-inline-end:.375rem;border-radius:var(--vq-radius,7px);outline-offset:-2px;cursor:pointer}
    .vq-tree[data-virtual=true]{overflow:auto;overscroll-behavior:contain;overflow-anchor:none;padding:0}
    .vq-tree[data-virtual=true] .vq-tree-row{height:var(--vq-tree-virtual-row);min-height:var(--vq-tree-virtual-row);padding-block:0;overflow:hidden}
    .vq-tree[data-virtual=true] .vq-tree-label{max-block-size:calc(var(--vq-tree-virtual-row) - 2px);overflow:hidden}
    .vq-tree[data-virtual=true] .vq-tree-toggle,.vq-tree[data-virtual=true] .vq-tree-checkbox{min-height:0;height:calc(var(--vq-tree-virtual-row) - 2px)}
    .vq-tree-row:hover:not([aria-disabled=true]){background:var(--vq-tree-hover,color-mix(in srgb,currentColor 6%,transparent))}
    .vq-tree-row[aria-selected=true]{background:var(--vq-tree-selected-bg,light-dark(#e9e5ff,#413a76));
      color:var(--vq-tree-selected-color,light-dark(#322584,#e6dfff));font-weight:600}
    .vq-tree-row[aria-selected=true]:hover{background:var(--vq-tree-selected-bg,light-dark(#e9e5ff,#413a76))}
    .vq-tree-row:focus-visible{outline:2px solid var(--vq-focus,var(--vq-accent,#5344ce))}
    .vq-tree-row[aria-disabled=true]{opacity:.55;cursor:not-allowed}
    .vq-tree-toggle{display:grid;place-items:center;flex:0 0 auto;width:max(1.5rem,var(--_vq-target));
      min-height:var(--_vq-target);font-weight:600;color:inherit}
    .vq-tree-toggle:not(.vq-tree-spacer){border-radius:4px}
    .vq-tree-toggle:not(.vq-tree-spacer):hover{background:color-mix(in srgb,currentColor 12%,transparent)}
    .vq-tree-icon{flex:none;text-align:center;min-width:1em}
    .vq-tree-label{min-width:0;flex:1;overflow-wrap:anywhere;line-height:1.4}
    .vq-tree-check{flex:none;font-weight:700}
    .vq-tree-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
    .vq-tree-checkbox{display:grid;place-items:center;flex:none;width:max(1.25rem,var(--_vq-target));min-height:var(--_vq-target);cursor:pointer}
    .vq-tree-checkbox>span{box-sizing:border-box;width:1rem;height:1rem;display:grid;place-items:center;border:1px solid var(--vq-border,#8d8aa1);border-radius:3px;font-size:.85rem;font-weight:700}
    .vq-tree-checkbox[data-state=true]>span,.vq-tree-checkbox[data-state=mixed]>span{background:var(--vq-accent,#5344ce);color:var(--vq-on-accent,#fff);border-color:transparent}
    .vq-tree-checkbox[data-disabled=true]{cursor:not-allowed;opacity:.55}
    @media(forced-colors:active){.vq-tree-checkbox[data-state=true]>span,.vq-tree-checkbox[data-state=mixed]>span{background:Highlight;color:HighlightText;border-color:Highlight}}
    .vq-tree-load{flex:none;font-size:.85em;opacity:.85}
    .vq-tree-empty{padding:var(--_vq-block-pad) var(--_vq-inline-pad);opacity:.8}
    .vq-tree:focus-visible{outline:2px solid var(--vq-focus,var(--vq-accent,#5344ce));outline-offset:0}
    @media(forced-colors:active){
      .vq-tree-row[aria-selected=true]{color:HighlightText;background:Highlight}
      .vq-tree-row:focus-visible,.vq-tree:focus-visible{outline:2px solid Highlight}
    }
  `],
  template:`
    @if(checkable()){<span class="vq-tree-sr" [id]="instructionsId">{{checkInstructions()}}</span><span class="vq-tree-sr" [id]="instructionsId+'-locked'">{{checkDisabledText()}}</span>}
    <div #tree class="vq-tree" [class]="controlClass()" role="tree" [attr.data-virtual]="virtualEnabled()" [style.max-height.px]="virtualEnabled()?safeVirtualHeight():null" [style.--vq-tree-virtual-row]="virtualEnabled()?safeVirtualRow()+'px':null" (scroll)="virtualScroll()"
      [attr.aria-label]="ariaLabelledBy() ? null : (ariaLabel() || 'Tree')"
      [attr.aria-labelledby]="ariaLabelledBy() || null"
      [attr.aria-describedby]="checkable()?instructionsId:null"
      [attr.aria-multiselectable]="selectionMode() === 'multiple' ? 'true' : null"
      [attr.aria-disabled]="disabled() ? 'true' : null"
      [attr.tabindex]="!rows().length && !disabled() ? effectiveTabIndex() : null"
      (focus)="rememberTree($event)" (focusout)="leave($event)">
      @if(virtualEnabled()&&virtualStart()>0){<div aria-hidden="true" role="presentation" [style.height.px]="virtualStart()*safeVirtualRow()"></div>}
      @for(row of renderedRows(); track row.node.id){
        <div class="vq-tree-row" role="treeitem" [attr.data-key]="row.node.id"
          [attr.aria-label]="row.node.label"
          [attr.aria-level]="row.depth" [attr.aria-posinset]="row.pos" [attr.aria-setsize]="row.size"
          [attr.aria-expanded]="row.branch ? isExpanded(row) : null"
          [attr.aria-selected]="canSelect(row) ? isSelected(row) : null"
          [attr.aria-checked]="checkable()&&row.node.checkable!==false?checkState(row.node.id):null"
          [attr.aria-describedby]="checkable()&&row.node.checkable!==false&&!canCheck(row)?instructionsId+'-locked':null"
          [attr.aria-disabled]="isDisabled(row) ? 'true' : null"
          [attr.aria-busy]="row.node.loading ? 'true' : null"
          [attr.tabindex]="!disabled() && activeKey() === row.node.id ? effectiveTabIndex() : -1"
          [style.--vq-tree-level]="row.depth - 1"
          (click)="rowClick(row, $event)" (focus)="remember(row, $event)" (keydown)="keyDown(row, $event)">
          @if(row.branch){
            <span class="vq-tree-toggle" aria-hidden="true" (click)="clickToggle(row, $event)">
              {{isExpanded(row) ? expandedIcon() : (direction(tree) === 'rtl' ? collapsedRtlIcon() : collapsedIcon())}}
            </span>
          }@else{<span class="vq-tree-toggle vq-tree-spacer" aria-hidden="true"></span>}
          @if(checkable()&&row.node.checkable!==false){<span class="vq-tree-checkbox" aria-hidden="true" [attr.data-state]="checkState(row.node.id)" [attr.data-disabled]="!canCheck(row)" (click)="clickCheck(row,$event)"><span>{{checkState(row.node.id)==='mixed'?'−':checkState(row.node.id)?'✓':''}}</span></span>}
          @if(showIcons() && (row.node.icon || (row.branch ? branchIcon() : leafIcon()))){
            <span class="vq-tree-icon" aria-hidden="true">{{row.node.icon || (row.branch ? branchIcon() : leafIcon())}}</span>
          }
          <span class="vq-tree-label">
            @if(nodeTemplate(); as custom){
              <ng-container [ngTemplateOutlet]="custom" [ngTemplateOutletContext]="context(row)"/>
            }@else{ {{row.node.label}} }
          </span>
          @if(row.node.loading){<span class="vq-tree-load" aria-hidden="true">{{loadingText()}}</span>}
          @if(isSelected(row) && selectionMode()!=='none'){<span class="vq-tree-check" aria-hidden="true">✓</span>}
        </div>
      }@empty{<div class="vq-tree-empty">{{emptyText()}}</div>}
      @if(virtualEnabled()&&virtualEnd()<rows().length){<div aria-hidden="true" role="presentation" [style.height.px]="(rows().length-virtualEnd())*safeVirtualRow()"></div>}
    </div>
  `,
})
export class VqTree implements OnDestroy {
  nodes = input<readonly VqTreeNode[]>([]);
  expandedKeys = model<readonly string[]>([]);
  selectedKeys = model<readonly string[]>([]);
  selectionMode = input<VqTreeSelectionMode>('single');
  checkable=input(false);
  checkOnActivate=input(false);
  /** Optional full check graph when display nodes are filtered. */
  checkNodes=input<readonly VqTreeNode[]>();
  checkMode=input<'independent'|'cascade'>('cascade');
  checkInstructions=input("Use Space to change the check independently of activation. Protected checks cannot be changed.");
  checkDisabledText=input("Check locked");
  readonly instructionsId=inject(APP_ID)+"-vq-tree-check-"+treeInstructionsId++;
  checkedKeys=model<readonly string[]>([]);
  nodeChecked=output<VqTreeCheckedEvent>();
  disabled = input(false,{transform:booleanAttribute});
  ariaLabel = input('');
  ariaLabelledBy = input('');
  tabIndex = input(0,{transform:numberAttribute});
  tabindex = input<number|undefined,unknown>(undefined,{transform:(value)=>value==null?undefined:numberAttribute(value)});
  effectiveTabIndex=computed(()=>this.tabindex()??this.tabIndex());
  density = input<'compact'|'regular'|'large'>('regular');
  /** Fixed-height visible preorder virtualization; node templates must fit the row. */
  virtualRowHeight=input(0);virtualViewportHeight=input(320);virtualOverscan=input(3);
  readonly virtualEnabled=computed(()=>Number.isFinite(this.virtualRowHeight())&&this.virtualRowHeight()>0);
  readonly safeVirtualRow=computed(()=>Math.max(48,Math.min(200,Math.round(Number.isFinite(this.virtualRowHeight())?this.virtualRowHeight():48))));
  readonly safeVirtualHeight=computed(()=>Math.max(120,Math.min(1200,Math.round(Number.isFinite(this.virtualViewportHeight())?this.virtualViewportHeight():320))));
  readonly safeOverscan=computed(()=>Math.max(1,Math.min(12,Math.round(Number.isFinite(this.virtualOverscan())?this.virtualOverscan():3))));
  private treeRef=viewChild<ElementRef<HTMLDivElement>>('tree');private virtualTop=signal(0);private requestedFocus:string|null=null;
  readonly virtualStart=computed(()=>this.virtualEnabled()?Math.max(0,Math.min(this.rows().length-1,Math.floor(this.virtualTop()/this.safeVirtualRow())-this.safeOverscan())):0);
  readonly virtualEnd=computed(()=>this.virtualEnabled()?Math.min(this.rows().length,Math.ceil((this.virtualTop()+this.safeVirtualHeight())/this.safeVirtualRow())+this.safeOverscan()):this.rows().length);
  readonly renderedRows=computed(()=>this.virtualEnabled()?this.rows().slice(this.virtualStart(),this.virtualEnd()):this.rows());
  virtualScroll(){
    if(!this.virtualEnabled())return;const tree=this.treeRef()?.nativeElement;if(!tree)return;
    const top=tree.scrollTop,viewStart=Math.floor(top/this.safeVirtualRow()),start=Math.max(0,viewStart-this.safeOverscan()),end=Math.min(this.rows().length,Math.ceil((top+this.safeVirtualHeight())/this.safeVirtualRow())+this.safeOverscan());
    const active=this.activeKey(),index=active===undefined?-1:this.rowIndex().get(active)??-1;
    this.virtualTop.set(top);
    if(!this.requestedFocus&&index>=0&&(index<start||index>=end)){
      const next=this.rows()[Math.min(this.rows().length-1,Math.max(0,viewStart))];if(next){this.lastPath.set(this.pathFor(next));if(this.ownedFocus&&(tree.contains(tree.ownerDocument.activeElement)||tree.ownerDocument.activeElement===tree.ownerDocument.body)){this.requestedFocus=next.node.id;this.focusRendered(next.node.id);}}
    }
  }

  controlClass = input('');
  showIcons = input(true,{transform:booleanAttribute});
  branchIcon = input('');
  leafIcon = input('');
  collapsedIcon = input('▸');
  collapsedRtlIcon = input('◂');
  expandedIcon = input('▾');
  emptyText = input('No items');
  loadingText = input('Loading…');
  nodeTemplate = input<TemplateRef<VqTreeNodeContext>>();
  nodeActivated = output<VqTreeNodeEvent>();
  nodeExpanded = output<VqTreeExpansionEvent>();
  nodeSelected = output<VqTreeSelectionEvent>();
  loadChildren = output<VqTreeNodeEvent>();
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly expandedSet = computed(() => new Set(this.expandedKeys()));
  private readonly selectedSet = computed(() => new Set(this.selectionMode() === 'single' ? this.selectedKeys().slice(0,1) : this.selectedKeys()));
  private readonly checkedSet=computed(()=>new Set(this.checkedKeys()));
  private readonly checkGraph=computed(()=>{
    const graph=new Map<string,CheckNode>(),stack=(this.checkNodes()??this.nodes()).map(node=>({node,parent:undefined as string|undefined,blocked:false})).reverse();
    while(stack.length){const entry=stack.pop()!,id=entry.node.id;if(!id||graph.has(id))continue;const blocked=entry.blocked||entry.node.disabled===true;graph.set(id,{node:entry.node,parent:entry.parent,children:[],blocked});if(entry.parent)graph.get(entry.parent)?.children.push(id);for(const child of [...entry.node.children??[]].reverse())stack.push({node:child,parent:id,blocked});}
    return graph;
  });
  private states(keys:ReadonlySet<string>){
    const graph=this.checkGraph(),result=new Map<string,{state:boolean|'mixed';total:number;checked:number}>();
    for(const [id,entry] of [...graph].reverse()){
      if(entry.blocked){result.set(id,{state:keys.has(id),total:0,checked:0});continue;}
      if(this.checkMode()==='independent'){result.set(id,{state:keys.has(id),total:entry.node.checkable===false?0:1,checked:keys.has(id)?1:0});continue;}
      const descendants=entry.children.map(key=>result.get(key)!).filter(Boolean),total=descendants.reduce((sum,x)=>sum+x.total,0),checked=descendants.reduce((sum,x)=>sum+x.checked,0);
      if(total){result.set(id,{state:checked===0?false:checked===total?true:'mixed',total,checked});}
      else{const eligible=entry.node.checkable!==false;result.set(id,{state:keys.has(id),total:eligible?1:0,checked:eligible&&keys.has(id)?1:0});}
    }
    return result;
  }
  private readonly checkStates=computed(()=>this.states(this.checkedSet()));
  checkState(key:string):boolean|'mixed'{return this.checkStates().get(key)?.state??false;}
  canCheck(row:Row){return this.checkable()&&!this.disabled()&&row.node.checkable!==false&&!this.checkGraph().get(row.node.id)?.blocked;}
  clickCheck(row:Row,event:MouseEvent){event.stopPropagation();if(this.disabled())return;this.focusRow(row);this.toggleCheck(row);}
  private toggleCheck(row:Row){
    if(!this.canCheck(row))return;
    const graph=this.checkGraph(),id=row.node.id,checked=this.checkState(id)!==true,before=this.checkedKeys(),keys=new Set(before);
    if(this.checkMode()==='independent'){if(checked)keys.add(id);else keys.delete(id);}
    else{
      const stack=[id];while(stack.length){const key=stack.pop()!,entry=graph.get(key);if(!entry||entry.blocked)continue;if(entry.node.checkable!==false){if(checked)keys.add(key);else keys.delete(key);}stack.push(...entry.children);}
      // Ancestor keys are normalized only along this affected path, retaining
      // disabled, unavailable and unrelated caller-owned selections.
      const states=this.states(keys);let parent=graph.get(id)?.parent;
      while(parent){const entry=graph.get(parent);if(!entry)break;if(!entry.blocked&&entry.node.checkable!==false){if(states.get(parent)?.state===true)keys.add(parent);else keys.delete(parent);}parent=entry.parent;}
    }
    this.checkedKeys.set([...keys]);
    const actual=this.checkState(id),mixedKeys=[...this.checkStates()].filter(([,state])=>state.state==='mixed').map(([key])=>key);
    const after=this.checkedKeys();if(before.length!==after.length||before.some((key,i)=>key!==after[i]))this.nodeChecked.emit({...this.detail(row),checked:actual===true,keys:after,mixedKeys});
  }
  rows = computed(() => visibleRows(this.nodes(), this.expandedSet()));
  private readonly rowIndex = computed(() => new Map(this.rows().map((r,i)=>[r.node.id,i])));
  private readonly lastPath = signal<readonly string[]>([]);
  activeKey = computed(() => {
    const rows = this.rows(), index = this.rowIndex(),rendered=this.renderedRows();
    const eligible=(key:string)=>index.has(key)&&(!this.virtualEnabled()||rendered.some(row=>row.node.id===key));
    return this.lastPath().find(eligible) ??
      rendered.find(row=>this.isSelected(row))?.node.id ?? rendered[0]?.node.id;
  });
  private lastFocused?: HTMLElement;
  private ownedFocus = false;
  private typeahead = '';
  private typeTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    // A parent-controlled removal/collapse must not strand focus on <body>.
    // Never refocus if another control or a different document owns focus.
    afterRenderEffect(()=>{
      const key = this.activeKey();this.renderedRows();
      const disabled = this.disabled();
      untracked(()=>{
        const doc = this.host.ownerDocument;
        const tree = this.host.querySelector<HTMLElement>('[role=tree]');
        if(this.requestedFocus&&this.virtualEnabled()){const pending=this.requestedFocus;this.requestedFocus=null;const focused=doc.activeElement;if(!disabled&&this.ownedFocus&&(focused===doc.body||tree?.contains(focused)))this.focusRendered(pending);return;}
        if (disabled || !this.ownedFocus || this.lastFocused?.isConnected || !doc.hasFocus()) return;
        if (doc.activeElement!==doc.body && doc.activeElement!==tree) return;
        if (key !== undefined) this.focusKey(key);
        else tree?.focus();
      });
    });
  }
  direction(el: HTMLElement): 'rtl'|'ltr' {
    return el.ownerDocument.defaultView?.getComputedStyle(el).direction==='rtl' ? 'rtl' : 'ltr';
  }
  context(row: Row): VqTreeNodeContext {return {$implicit:row.node,depth:row.depth,expanded:this.isExpanded(row),selected:this.isSelected(row),checked:this.checkState(row.node.id)};}
  isExpanded(row: Row) { return this.expandedSet().has(row.node.id); }
  isSelected(row: Row) { return this.canSelect(row) && this.selectedSet().has(row.node.id); }
  isDisabled(row: Row) { return this.disabled() || row.node.disabled===true; }
  canSelect(row: Row) {return this.selectionMode()!=='none' && row.node.selectable!==false;}
  private detail(row: Row): VqTreeNodeEvent {return {node:row.node,depth:row.depth};}
  private pathFor(row:Row){
    const path: string[] = [], rows=this.rows(), index=this.rowIndex();
    let current: Row|undefined=row;
    while(current){path.push(current.node.id);current=current.parent===undefined?undefined:rows[index.get(current.parent)??-1];}
    return path;
  }
  remember(row: Row, event: FocusEvent) {
    this.lastPath.set(this.pathFor(row));
    this.lastFocused = event.currentTarget as HTMLElement;
    this.ownedFocus = true;
  }
  rememberTree(event: FocusEvent){
    if(event.target!==event.currentTarget)return;
    this.ownedFocus=true;this.lastFocused=undefined;
  }
  leave(event: FocusEvent) {
    const target=event.relatedTarget;
    if (target instanceof Node && !this.host.contains(target)) this.ownedFocus=false;
  }
  private focusRendered(key:string){
    const element = Array.from(this.host.querySelectorAll<HTMLElement>('[role=treeitem]')).find(e=>e.dataset['key']===key);
    if(element){this.requestedFocus=null;element.focus({preventScroll:true});}
  }
  private focusKey(key: string) {
    if(this.virtualEnabled()){
      const index=this.rowIndex().get(key),tree=this.treeRef()?.nativeElement;if(index===undefined||!tree)return;
      const row=this.rows()[index];this.lastPath.set(this.pathFor(row));
      const top=index*this.safeVirtualRow(),bottom=top+this.safeVirtualRow(),viewTop=tree.scrollTop,viewBottom=viewTop+tree.clientHeight;
      if(top<viewTop||bottom>viewBottom){this.requestedFocus=key;tree.scrollTop=top<viewTop?top:Math.max(0,bottom-tree.clientHeight);this.virtualTop.set(tree.scrollTop);}
      this.focusRendered(key);return;
    }
    // Do not interpolate caller-supplied identifiers into CSS selectors.
    const element = Array.from(this.host.querySelectorAll<HTMLElement>('[role=treeitem]')).find(e=>e.dataset['key']===key);
    element?.focus();
  }
  private focusRow(row: Row|undefined) { if(row) this.focusKey(row.node.id); }
  private toggle(row: Row, open = !this.isExpanded(row)) {
    if(!row.branch || this.isDisabled(row) || open===this.isExpanded(row))return;
    const keys=this.expandedKeys();
    this.expandedKeys.set(open?[...keys,row.node.id]:keys.filter(key=>key!==row.node.id));
    this.nodeExpanded.emit({...this.detail(row),expanded:open});
    if(open && row.node.expandable && row.node.children===undefined && !row.node.loading)this.loadChildren.emit(this.detail(row));
  }
  private activate(row: Row) {
    if(this.isDisabled(row))return;
    if(this.checkOnActivate()&&this.canCheck(row)){this.toggleCheck(row);this.nodeActivated.emit(this.detail(row));return;}
    if(this.canSelect(row)){
      const current=this.selectedKeys(), selected=this.isSelected(row);
      if(this.selectionMode()==='multiple'||!selected){
        const keys=this.selectionMode()==='single'?[row.node.id]:selected?current.filter(key=>key!==row.node.id):[...new Set([...current,row.node.id])];
        this.selectedKeys.set(keys);
        this.nodeSelected.emit({...this.detail(row),selected:!selected,keys});
      }
    }else if(row.branch)this.toggle(row);
    this.nodeActivated.emit(this.detail(row));
  }
  rowClick(row: Row, event: MouseEvent) {
    if(this.disabled()) return;
    this.resetSearch();
    (event.currentTarget as HTMLElement).focus();
    this.activate(row);
  }
  clickToggle(row: Row, event: MouseEvent) {
    event.stopPropagation();
    if(this.disabled())return;
    this.resetSearch();
    this.focusRow(row);
    this.toggle(row);
  }
  keyDown(row: Row, event: KeyboardEvent) {
    if(this.disabled() || event.altKey || event.ctrlKey || event.metaKey)return;
    if (event.key.length!==1 || event.key===' ' || event.key==='*') this.resetSearch();
    const rows=this.rows(), index=this.rowIndex().get(row.node.id)??0;
    const openKey=this.direction(event.currentTarget as HTMLElement)==='rtl'?'ArrowLeft':'ArrowRight';
    const closeKey=openKey==='ArrowRight'?'ArrowLeft':'ArrowRight';
    switch(event.key) {
      case 'ArrowDown':this.focusRow(rows[index+1]);break;
      case 'ArrowUp':this.focusRow(rows[index-1]);break;
      case 'Home':this.focusRow(rows[0]);break;
      case 'End':this.focusRow(rows.at(-1));break;
      case openKey:
        if(!this.isDisabled(row) && row.branch && !this.isExpanded(row))this.toggle(row,true);
        else if(this.isExpanded(row) && rows[index+1]?.parent===row.node.id)this.focusRow(rows[index+1]);
        break;
      case closeKey:
        if(!this.isDisabled(row) && row.branch && this.isExpanded(row))this.toggle(row,false);
        else if(row.parent!==undefined)this.focusKey(row.parent);
        break;
      case 'Enter':this.activate(row);break;
      case ' ':if(this.checkable()&&row.node.checkable!==false)this.toggleCheck(row);else this.activate(row);break;
      case '*':
        // APG optional expand siblings; batch the model update so a lazy-load
        // event never clobbers another sibling's expansion.
        {
          const siblings=rows.filter(r=>r.parent===row.parent&&r.branch&&!this.isDisabled(r)&&!this.isExpanded(r));
          if(siblings.length){
            this.expandedKeys.set([...new Set([...this.expandedKeys(),...siblings.map(r=>r.node.id)])]);
            for(const r of siblings){
              this.nodeExpanded.emit({...this.detail(r),expanded:true});
              if(r.node.expandable && r.node.children===undefined && !r.node.loading)this.loadChildren.emit(this.detail(r));
            }
          }
        }
        break;
      default:
        if(event.key.length!==1 || event.isComposing)return;
        this.search(event.key,index);
    }
    event.preventDefault();
    event.stopPropagation();
  }
  private resetSearch(){
    if(this.typeTimer!==undefined)clearTimeout(this.typeTimer);
    this.typeTimer=undefined;this.typeahead='';
  }
  private search(key: string,index: number) {
    const normalized=key.toLocaleLowerCase();
    if(this.typeTimer!==undefined)clearTimeout(this.typeTimer);
    const repeated=this.typeahead.length>0&&[...this.typeahead].every(c=>c===normalized);
    this.typeahead=repeated?normalized:this.typeahead+normalized;
    this.typeTimer=setTimeout(()=>{this.typeahead='';this.typeTimer=undefined;},550);
    const rows=this.rows();
    for(let step=1;step<=rows.length;step++){
      const candidate=rows[(index+step)%rows.length];
      if(candidate?.node.label.toLocaleLowerCase().startsWith(this.typeahead)){this.focusRow(candidate);break;}
    }
  }
  focus() {const key=this.activeKey();if(!this.disabled()&&key!==undefined)this.focusKey(key);}
  ngOnDestroy(){this.resetSearch();}
}
