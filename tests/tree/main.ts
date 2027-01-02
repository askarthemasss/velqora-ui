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
  <vq-tree id="checked-tree" ariaLabel="Checked folders" [nodes]="checkedNodes()" [expandedKeys]="['parent','disabled-parent','container','lazy']" [(checkedKeys)]="checkedKeys" [(selectedKeys)]="checkSelection" [checkable]="true" [checkMode]="checkMode()" (nodeChecked)="checkEvents.update(n=>n+1)"/>
  <output id="checked-keys">{{checkedKeys().join('|')}}</output><output id="check-selection">{{checkSelection().join('|')}}</output><output id="check-events">{{checkEvents()}}</output><button id="independent" (click)="checkMode.set('independent')">Independent checks</button><button id="load-checked" (click)="loadChecked()">Load checked branch</button>
  <vq-tree id="virtual-tree" ariaLabel="Virtual folders" [nodes]="virtualNodes()" [virtualRowHeight]="48" [virtualViewportHeight]="240" [virtualOverscan]="2" [(checkedKeys)]="virtualChecked" [checkable]="true" selectionMode="none" (keydown.f2)="shrinkVirtual()"/>
  <output id="virtual-checked">{{virtualChecked().join('|')}}</output>
  <ng-template #custom let-node let-depth="depth"><strong>{{node.label}} ({{depth}})</strong></ng-template>
 `
})
class TreeTest {
 virtualNodes=signal<readonly VqTreeNode[]>(Array.from({length:10000},(_,i)=>({id:String(i),label:"Folder "+i,disabled:i===9998})));virtualChecked=signal<readonly string[]>(["0"]);shrinkVirtual(){this.virtualNodes.set([{id:"new",label:"Replacement"}]);}
 checkedNodes=signal<readonly VqTreeNode[]>([{id:'parent',label:'Parent',children:[{id:'a',label:'First'},{id:'b',label:'Second'},{id:'disabled-parent',label:'Protected',disabled:true,children:[{id:'protected-child',label:'Protected child'}]},{id:'container',label:'Container',checkable:false,children:[{id:'nested',label:'Nested leaf'}]}]},{id:'lazy',label:'Lazy checkbox',expandable:true}]);
 checkedKeys=signal<readonly string[]>(['a','protected-child','unknown']);checkSelection=signal<readonly string[]>([]);checkMode=signal<'cascade'|'independent'>('cascade');checkEvents=signal(0);
 loadChecked(){this.checkedNodes.update(nodes=>nodes.map(n=>n.id==='lazy'?{...n,children:[{id:'loaded-check',label:'Loaded check leaf'}]}:n));}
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
