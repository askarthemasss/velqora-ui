# Tree Select: hierarchy field

Original composition of Velqora Tree, connected popup and Angular forms. Reference: [NG-ZORRO TreeSelect documentation](https://ng.ant.design/components/tree-select/en). Implements independent selection (single or multiple), searchable loaded hierarchy retaining ancestors, controlled expansion, lazy-load notification, explicit loading/empty, close on selection (single), keyboard navigation inherited from VqTree, escaped/outside focus, visual viewport-aware non-modal popup, optional inline feedback/help, single stable string-array model. No dependencies added.

```ts
import {Component,signal} from '@angular/core';
import {VqTreeSelect,type VqTreeNode} from 'velqora-ui';
@Component({
  imports:[VqTreeSelect],
  template:`<vq-tree-select label="Project folders" [nodes]="nodes"
    [(value)]="selection" [(expandedKeys)]="expanded" [multiple]="true"
    [required]="true" helpText="Choose existing folders" helpPosition="right"
    (committed)="changed($event)" />`
})
export class Example {
  selection=signal<string[]>(['app']);
  expanded=signal<readonly string[]>(['src']);
  nodes:VqTreeNode[]=[{id:'src',label:'Source',selectable:false,children:[
    {id:'app',label:'Application'}, {id:'assets',label:'Assets'},
    {id:'locked',label:'Restricted',disabled:true}
  ]}];
  changed(keys:string[]){ console.log(keys); }
}
```

The value is always a string array, even for single mode, and selected values may refer to not-yet-loaded keys. Unknown keys display as keys until their nodes arrive. In single mode, the first key is shown; subsequent user selection writes a one-element array. For multiple mode, selecting an already selected row toggles that key. Clear writes an empty array. Use stable unique node IDs. Disabled nodes cannot be activated; nonselectable branches can expand. Checkbox cascade/half-check semantics and virtual scroll are not yet implemented.

```html
<vq-tree-select label="Folder" [nodes]="nodes" [formControl]="control" [required]="true"/>
<vq-tree-select label="Folder" [nodes]="nodes" [(ngModel)]="model"/>
<vq-tree-select label="Folder" [nodes]="nodes" [formField]="fields.folder" [multiple]="true"/>
```

Use a nonnullable FormControl<string[]>([]), a string[] variable or Signal Forms data with array value. Readonly prevents mutation but permits focus. The control integrates intrinsic required and optional caller validator and renders inline error icon plus separately associated message. For complex async validation or submitted policies use owning Angular forms and external invalid/errorText or explicit validationMode; there is no built-in HTTP validation.

Lazy branch `{id:'remote',label:'Remote',expandable:true,selectable:false}` emits `loadChildren` on expansion; caller marks loading and replaces its children immutably, including an empty array when finished. Search only includes known loaded data; does not trigger remote calls automatically. Search expansion is temporary and does not overwrite saved expandedKeys.

The popup is a non-modal dialog containing a separate search input and real Tree, rather than nesting buttons within treeitems or pretending a tree is a listbox. Popup fallback for browsers without native Popover API is fixed positioning; nested transformed-clipping fallbacks were not tested. Real native Safari/Firefox and assistive technology manual certification are not claimed.

CSS tokens: --vq-control-width, --vq-control-height, --vq-surface, --vq-text, --vq-border, --vq-accent, --vq-focus, --vq-radius, --vq-error, --vq-warning. Tree tokens also apply: --vq-tree-row-height, --vq-tree-indent, --vq-tree-hover, --vq-tree-selected-bg, --vq-tree-selected-color. Parts: .vq-tree-select .vq-tree-select-frame .vq-trigger .vq-summary .vq-clear .vq-help .vq-feedback-icon .vq-tree-select-panel .vq-tree-select-search .vq-tree-select-status .vq-message .vq-warning. Use density compact/regular/large and appearance outline/filled. Validation modes input/touched/always/none. More advanced cascaded selection, virtual scrolling, tag removal controls, dedicated controlled open state and arbitrary nested content deferred.
