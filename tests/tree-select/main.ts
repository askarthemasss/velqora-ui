import {Component,signal} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule} from '@angular/forms';
import {form, FormField, required, validate} from '@angular/forms/signals';
import {VqTreeSelect} from '../../lib/tree-select';
import {VqTreeNode} from '../../lib/tree';
@Component({
 selector:'test-tree-select', imports:[VqTreeSelect,FormsModule,ReactiveFormsModule,FormField],
 styles:[`:host{display:block;color:CanvasText;background:Canvas;color-scheme:light dark;padding:8px;font:16px system-ui;max-width:100%;box-sizing:border-box} vq-tree-select{max-width:400px;margin:10px 0} .clip{overflow:hidden;transform:translateZ(0)} output{display:block} .container{height:120px;overflow:auto} .spacer{height:110px}`],
 template:`
  <button id="before">Before tree</button>
  <div class="clip"><vq-tree-select id="direct" label="Folder" [(value)]="direct" [nodes]="nodes()" [(expandedKeys)]="open"
    [required]="true" [multiple]="multi()" [disabled]="locked()" [readonly]="readonly()" [loading]="loading()"
    (loadChildren)="load($event.node.id)" (committed)="commits.update(n=>n+1)" (searchChange)="query.set($event)"
    (expandedChange)="state.set($event)" helpText="Pick a folder" helpPosition="left"/></div>
  <div id="below">Below field</div><button id="after">After tree</button>
  <output id="direct-value">{{direct().join('|')}}</output><output id="open-value">{{open().join('|')}}</output>
  <output id="commits">{{commits()}}</output><output id="query">{{query()}}</output><output id="state">{{state()}}</output>
  <button id="multiple" (click)="multi.set(!multi())">Multiple</button>
  <button id="lock" (click)="locked.set(!locked())">Disable</button>
  <button id="readonly" (click)="readonly.set(!readonly())">Readonly</button>
  <button id="loading" (click)="loading.set(!loading())">Loading</button>
  <button id="finish" (click)="finish()">Finish lazy</button>
  <button id="write" (click)="direct.set(['beta'])">Write beta</button>
  <button id="reset" (click)="direct.set([])">Reset direct</button>
  <output id="loads">{{loads()}}</output>
  <vq-tree-select id="reactive" label="Reactive" [nodes]="nodes()" [formControl]="legacy" [required]="true"/>
  <output id="legacy-value">{{legacy.value.join('|')}}</output><output id="valid">{{legacy.valid}}</output><output id="legacy-touched">{{legacy.touched}}</output>
  <button id="reset-legacy" (click)="legacy.reset()">Reset reactive</button>
  <button id="disable-legacy" (click)="legacy.disable()">Disable reactive</button>
  <vq-tree-select id="model" label="Template" [nodes]="nodes()" [(ngModel)]="template"/>
  <output id="template-value">{{template.join('|')}}</output>
  <span id="signal-external-label">Signal folders</span>
  <vq-tree-select id="signal" label="Signal" ariaLabelledBy="signal-external-label" [formField]="fields.tags" [nodes]="nodes()" [multiple]="true" [forceInvalid]="forced()" [errorText]="forced()?'Forced application error.':''" [validationMode]="signalMode()"/>
  <button id="toggle-force" (click)="forced.set(!forced())">Toggle explicit error</button>
  <button id="toggle-policy" (click)="policy.set(!policy())">Toggle schema error</button>
  <button id="toggle-mode" (click)="signalMode.set(signalMode()==='none'?'input':'none')">Toggle validation mode</button>
  <output id="signal-value">{{data().tags.join('|')}}</output><output id="signal-valid">{{fields.tags().valid()}}</output>
  <button id="reset-signal" (click)="fields().reset({tags:[]})">Reset signal</button>
  <vq-tree-select id="retained" label="Retain protected" [nodes]="protectedNodes()" [(value)]="protectedKeys" [multiple]="protectedMultiple()" [loading]="protectedLoading()" [allowRemoveUnavailable]="allowMissing()"/>
  <button id="retained-single" (click)="protectedMultiple.set(false)">Single protected mode</button>
  <button id="retained-allow" (click)="allowMissing.set(true)">Allow removing unknown</button>
  <button id="retained-load" (click)="protectedLoading.set(!protectedLoading())">Toggle protected loading</button>
  <button id="retained-page" (click)="protectedNodes.set([{id:'disabled',label:'Enabled now'}])">New page</button>
  <button id="retained-reset" (click)="protectedKeys.set([])">Reset protected model</button>
  <output id="retained-model">{{protectedKeys().join('|')}}</output>
  <form id="tree-submit-form" [formGroup]="submitForm">
    <vq-tree-select id="submit-tree" label="Request folder" formControlName="folder" [nodes]="nodes()" [required]="true" validationMode="submit"/>
    <button id="submit-tree-button" type="submit">Submit</button><button id="submit-tree-reset" type="reset">Reset</button>
  </form>
  <form id="tree-template-form">
    <vq-tree-select id="submit-template-tree" label="Template request folder" name="folder" [(ngModel)]="templateSubmit" [nodes]="nodes()" [required]="true" validationMode="touched"/>
    <button id="submit-template-button" type="submit">Submit template</button><button id="submit-template-reset" type="reset">Reset template</button>
  </form>
  <vq-tree-select id="app-submitted-tree" label="Signal submit folder" [formField]="submitFields.tags" [nodes]="nodes()" [submitted]="appSubmitted()" validationMode="submit"/>
  <button id="app-submit" (click)="appSubmitted.set(!appSubmitted())">Toggle submitted</button>
  <div dir="rtl"><vq-tree-select id="rtl" label="RTL" [nodes]="nodes()" [searchable]="false" [required]="true" validationMode="always" helpText="RTL folder help" helpPosition="right"/></div>
  <div class="container"><div class="spacer"></div><vq-tree-select id="scroll" label="Scrollable" [nodes]="nodes()"/></div>
  <vq-tree-select id="cascade-select" label="Cascade" [nodes]="cascadeNodes" [multiple]="true" [cascade]="true" [(value)]="cascadeKeys" [expandedKeys]="['parent']"/>
  <output id="cascade-model">{{cascadeKeys().join('|')}}</output>
  <vq-tree-select id="cascade-reactive" label="Reactive cascade" [nodes]="cascadeNodes" [multiple]="true" [cascade]="true" [formControl]="cascadeControl" [expandedKeys]="['parent']" (committed)="cascadeCommits.update(n=>n+1)"/>
  <output id="cascade-reactive-model">{{cascadeControl.value.join('|')}}|{{cascadeCommits()}}</output>
  <vq-tree-select id="virtual-select" label="Virtual folders" [nodes]="virtualNodes" [multiple]="true" [cascade]="true" [virtualRowHeight]="48" [virtualViewportHeight]="220" [(value)]="virtualKeys"/>
  <output id="virtual-select-model">{{virtualKeys().join('|')}}</output>
 `
})
class App {
 cascadeNodes:readonly VqTreeNode[]=[{id:"parent",label:"Parent",children:[{id:"a",label:"Alpha"},{id:"b",label:"Beta"},{id:"locked",label:"Locked",disabled:true,children:[{id:"protected-child",label:"Protected child"}]}]}];
 cascadeKeys=signal<string[]>(["a","protected-child","unknown"]);cascadeControl=new FormControl(["a"],{nonNullable:true});cascadeCommits=signal(0);cascadeRollback=this.cascadeControl.valueChanges.subscribe(value=>{if(value.join("|")!=="a")this.cascadeControl.setValue(["a"],{emitEvent:false});});
 virtualNodes:readonly VqTreeNode[]=Array.from({length:10000},(_,i)=>({id:String(i),label:"Virtual "+i}));virtualKeys=signal<string[]>([]);

 nodes=signal<readonly VqTreeNode[]>([{id:'project',label:'Project',selectable:false,children:[{id:'alpha',label:'Alpha'},{id:'beta',label:'Beta'},{id:'disabled',label:'Disabled',disabled:true}]},{id:'lazy',label:'Lazy',selectable:false,expandable:true},{id:'other',label:'Other'}]);
 direct=signal<string[]>([]);open=signal<readonly string[]>([]);multi=signal(false);locked=signal(false);readonly=signal(false);loading=signal(false);
 commits=signal(0);query=signal('');state=signal(false);loads=signal(0);
 protectedNodes=signal<readonly VqTreeNode[]>([{id:'a',label:'Alpha'},{id:'disabled',label:'Disabled',disabled:true},{id:'b',label:'Beta'}]);protectedKeys=signal(['a','disabled','unknown']);protectedMultiple=signal(true);allowMissing=signal(false);protectedLoading=signal(false);
 legacy=new FormControl<string[]>([],{nonNullable:true});
 submitForm=new FormGroup({folder:new FormControl<string[]>([],{nonNullable:true})});templateSubmit:string[]=[];appSubmitted=signal(false);submitData=signal({tags:[] as string[]});submitFields=form(this.submitData,p=>required(p.tags));
 template:string[]=[];data=signal({tags:[] as string[]});forced=signal(false);policy=signal(false);signalMode=signal<'input'|'none'>('input');fields=form(this.data,p=>{required(p.tags);validate(p.tags,()=>this.policy()?{kind:'policy',message:'Schema policy error.'}:null);});
 load(key:string){this.loads.update(x=>x+1);this.nodes.update(ns=>ns.map(n=>n.id===key?{...n,loading:true}:n));}
 finish(){this.nodes.update(ns=>ns.map(n=>n.id==='lazy'?{...n,loading:false,children:[{id:'loaded',label:'Loaded'}]}:n));}
}
bootstrapApplication(App).catch(console.error);
