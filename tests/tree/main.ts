import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { VqTree, type VqTreeNode } from '../../lib/tree';
@Component({
 selector:'test-tree',
 imports:[VqTree],
 styles:[`:host{display:block;max-width:100%;font:16px system-ui;color:CanvasText;background:Canvas;color-scheme:light dark} body{margin:0} section{margin:8px 0} .narrow{max-width:100%;width:250px} output{display:block}`],
 template:`
  <button id="before">Before tree</button>
  <vq-tree id="tree" ariaLabel="Folders" [nodes]="nodes()" [(expandedKeys)]="expanded" [(selectedKeys)]="selected"
    [selectionMode]="multi()?'multiple':'single'" [disabled]="disabled()" (loadChildren)="load($event.node.id)"
    (nodeSelected)="events.update(n=>n+1)" (nodeActivated)="activations.update(n=>n+1)"
    branchIcon="▣" leafIcon="•" (keydown.f2)="expanded.set([])" (keydown.f3)="removeRoot()"/>
  <button id="after">After tree</button>
  <output id="selection">{{selected().join('|')}}</output>
  <output id="expansion">{{expanded().join('|')}}</output>
  <output id="loads">{{loads()}}</output><output id="events">{{events()}}</output><output id="activations">{{activations()}}</output>
  <button id="finish" (click)="finish()">Finish lazy load</button>
  <button id="multi" (click)="multi.set(true)">Multi select</button>
  <button id="disable" (click)="disabled.set(!disabled())">Disable tree</button>
  <button id="remove" (click)="removeRoot()">Remove root</button>
  <div class="narrow" dir="rtl">
    <vq-tree id="rtl" ariaLabel="RTL folders" [nodes]="original" selectionMode="none" density="compact"/>
  </div>
  <vq-tree id="empty" ariaLabel="Empty tree" emptyText="Nothing found"/>
  <p id="label">Labelled tree</p>
  <vq-tree id="labelled" ariaLabelledBy="label" [nodes]="original" [nodeTemplate]="custom" tabindex="-1"/>
  <ng-template #custom let-node let-depth="depth"><strong>{{node.label}} ({{depth}})</strong></ng-template>
 `
})
class TreeTest {
 original: readonly VqTreeNode[] = [
   {id:'root',label:'Root',children:[
     {id:'alpha',label:'Alpha'},
     {id:'beta',label:'Beta',children:[{id:'child',label:'A very long unbroken file name abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyz'}]},
     {id:'disabled',label:'Disabled',disabled:true},
   ]},
   {id:'lazy',label:'Lazy',expandable:true,selectable:false},
   {id:'other',label:'Other'},
   {id:'other2',label:'Other two'},
 ];
 nodes=signal(this.original);
 expanded=signal<readonly string[]>([]);
 selected=signal<readonly string[]>([]);
 multi=signal(false);disabled=signal(false);loads=signal(0);events=signal(0);activations=signal(0);
 load(id:string){this.loads.update(n=>n+1);this.nodes.update(nodes=>nodes.map(n=>n.id===id?{...n,loading:true}:n));}
 removeRoot(){this.nodes.set(this.nodes().filter(n=>n.id!=='root'));}
 finish(){this.nodes.update(nodes=>nodes.map(n=>n.id==='lazy'?{...n,loading:false,children:[{id:'loaded',label:'Loaded'}]}:n));}
}
bootstrapApplication(TreeTest).catch(console.error);
