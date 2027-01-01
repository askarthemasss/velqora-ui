# Tree: behavior and verification

VqTree is an original standalone, data-driven tree. Public behavioral references (not copied implementations): [Angular Material/CDK tree](https://material.angular.dev/components/tree/overview), [NG-ZORRO Tree](https://ng.ant.design/components/tree/en), [WAI-ARIA Tree View pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/).

## Controlled expansion and selection

```ts
import { Component, signal } from '@angular/core';
import { VqTree, type VqTreeNode } from 'velqora-ui';

@Component({
  selector: 'app-tree-example',
  imports: [VqTree],
  template: `
    <vq-tree ariaLabel="Project folders" [nodes]="nodes"
      [(expandedKeys)]="expanded" [(selectedKeys)]="selected" />
  `,
})
export class TreeExample {
  nodes: readonly VqTreeNode[] = [
    { id: 'src', label: 'Source', children: [
      { id: 'app', label: 'App' },
      { id: 'assets', label: 'Assets' }
    ] },
    { id: 'docs', label: 'Documentation' }
  ];
  expanded = signal<readonly string[]>(['src']);
  selected = signal<readonly string[]>(['app']);
}
```

Use stable unique IDs across the entire hierarchy; duplicate IDs are ignored. Replace the data/children array immutably to update it. External model writes do not emit user-only node events.

- Selection: single (default), independent multiple selection, or no selection. The single model uses the first key. Disabled nodes are focus-discoverable, but cannot expand/select/activate; a node's disabled flag is not inherited. Nonselectable folders can expand but not select.
- Keyboard: Tab enters/leaves a single roving focus stop; Up/Down move between visible nodes, Home/End jump, logical Forward/Back arrows expand/collapse or move through parent/child relationships (mirrored in RTL), Enter/Space activate, printable text searches visible labels with repeated-letter cycling, and * expands eligible sibling branches. Focus is restored to a visible ancestor/first eligible row if parent-controlled updates remove the focused element.
- Pointer: the leading branch toggle expands/collapses without changing selection; the row selects or activates. Selection does not follow focus.
- Accessibility: use ariaLabel or ariaLabelledBy; each row reports aria-level, posinset/setsize, aria-expanded on branches, aria-selected on selectable nodes, aria-disabled and aria-busy as applicable. A nonselectable folder has no aria-selected state. Labels are plain text, including an optional node icon.
- Density compact/regular/large and logical indentation adapt to the container. Custom nodeTemplate can render noninteractive markup; do not put nested buttons, links, or separate focus stops inside a treeitem.

## Lazy children

Provide a node with `expandable:true` and omitted children. Opening it emits `loadChildren` with the node and depth; the consumer owns the asynchronous work, errors and retry policy. Set `loading:true` while waiting, then replace children and clear loading. Opening again does not request children once the array is supplied. For empty results set children to [] and remove expandable if appropriate. No request is issued for a programmatic expandedKeys write or while loading is true.

```ts
import { Component, signal } from '@angular/core';
import { VqTree, VqTreeNode, VqTreeNodeEvent } from 'velqora-ui';

@Component({
  selector: 'app-lazy-tree-example',
  imports: [VqTree],
  template: `<vq-tree ariaLabel="Documents" [nodes]="nodes()" (loadChildren)="load($event)" />`,
})
export class LazyTreeExample {
  nodes = signal<readonly VqTreeNode[]>([
    { id:'remote', label:'Remote folder', expandable:true, selectable:false }
  ]);
  async load(event:VqTreeNodeEvent){
    this.nodes.update(nodes=>nodes.map(node=>node.id===event.node.id?{...node,loading:true}:node));
    // Local demonstration; replace with your own fetch and handle errors.
    await Promise.resolve();
    this.nodes.update(nodes=>nodes.map(node=>node.id===event.node.id
      ? {...node,loading:false,children:[{id:'guide',label:'User guide'}]} : node));
  }
}
```

## Style tokens

The inherited CSS custom properties `--vq-tree-row-height`, `--vq-tree-indent`, `--vq-tree-hover`, `--vq-tree-selected-bg`, `--vq-tree-selected-color`, `--vq-radius`, `--vq-focus` and shared density variables customize visual behavior. Scope .vq-tree-row, .vq-tree-label, .vq-tree-toggle, .vq-tree-icon, .vq-tree-check, .vq-tree-load and .vq-tree-empty selectors under a class in a global stylesheet.

## Scope

This is not TreeSelect, a checkbox cascade, a virtualized or drag-and-drop tree, or a CVA form field. Filtering/search result presentation and nested interactive node actions are deferred. The independent multiple selection model is not a checked/half-checked cascade.

## Tests

Integrate a tree-tests application target in angular.json and run `CHROME=/path/to/chromium node tree.mjs`. The browser checks selection/model outputs, keyboard interaction and focus, externally driven collapse/removal, lazy loading, disabled behavior, physical RTL arrows, custom templates, empty tree, lowercase tabindex, and horizontal overflow in 320/390/1280 CSS pixel widths across light/dark. Tests compile the actual source through Angular AOT and drive real Chromium. Native screen readers, Firefox/Safari, SSR/hydration and virtualized very-large datasets are not covered by this lane.
