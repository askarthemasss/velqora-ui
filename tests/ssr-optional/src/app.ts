import {Component,signal,ApplicationConfig} from '@angular/core';import {provideClientHydration} from '@angular/platform-browser';import {FormsModule,ReactiveFormsModule,FormControl} from '@angular/forms';import {VqValueSelect,VqValueMultiSelect,VqTable,VqInput,VqTextarea,VqSelect,VqMultiSelect,VqDate,VqTime,VqDateRange,VqFormField,VqTooltipDirective,VqOverlay,VqFocusScope,VqDialog,VqVirtualList,VqTree,VqTreeSelect,VqCalendar,VqTabs,VqSelectionList,VqChips,VqNoticeHost,VqNoticeService,VqBadge} from '../lib/public-api';
export const config:ApplicationConfig={providers:[provideClientHydration()]};
@Component({selector:'test-consumer',imports:[FormsModule,ReactiveFormsModule,VqValueSelect,VqValueMultiSelect,VqTable,VqInput,VqTextarea,VqSelect,VqMultiSelect,VqDate,VqTime,VqDateRange,VqFormField,VqTooltipDirective,VqOverlay,VqFocusScope,VqDialog,VqVirtualList,VqTree,VqTreeSelect,VqCalendar,VqTabs,VqSelectionList,VqChips,VqNoticeHost,VqBadge],styles:[`:host{display:block;margin:12px;max-width:600px}vq-input,vq-select,vq-date,vq-overlay,vq-tabs,vq-tree{margin-block:8px}`],template:`
<main id="ssr-marker"><h1>Velqora hydration fixture</h1>
<vq-input id="field" label="Hydrated name" [(value)]="name"/><output id="name">{{name()}}</output>
<vq-textarea id="area" label="Hydrated notes" [autosize]="true" [showCount]="true" value="notes"/>
<vq-select id="select" label="Hydrated select" [options]="options" [(value)]="selected"/><output id="selection">{{selected()}}</output>
<vq-multi-select id="multi" label="Hydrated multi" [options]="options" [value]="['a']"/>
<vq-value-select id="typed" label="Typed SSR" compareProperty="id" [options]="typedOptions" [(value)]="typed"/><output id="typed-output">{{typed()?.id}}</output><vq-value-multi-select id="typed-multi" label="Typed many SSR" compareProperty="id" [options]="typedOptions" [value]="[{id:1,name:'Alpha'}]"/><vq-date id="controlled-date" label="Controlled SSR" [value]="'2027-01-02'" [panelOpen]="dateOpen()" (panelOpenChange)="dateOpen.set($event)"/><vq-date id="date" label="Hydrated date" value="2027-01-02"/><vq-time id="time" label="Hydrated time" value="08:30"/>
<vq-date-range id="range" label="Hydrated range" [value]="['2027-01-01','2027-01-02']" [showRangeCalendar]="true"/>
<vq-form-field id="native" label="Email" hint="Hint"><input #vqField type="email" value="team@example.org"/></vq-form-field>
<button id="tooltip" vqTooltip="Hydrated tooltip">Help</button>
<vq-overlay id="overlay" triggerLabel="Hydrated overlay" role="group" [(open)]="open"><button id="inside" type="button">Overlay action</button></vq-overlay>
<vq-overlay id="initial-overlay" role="group" triggerLabel="Open on server" [open]="true"><button type="button">Initially open content</button></vq-overlay>
<vq-focus-scope id="scope" [active]="false"><button type="button">Scope action</button></vq-focus-scope>
<vq-dialog id="dialog" title="Hydrated dialog" trigger="Open dialog">Modal content</vq-dialog>
<vq-virtual-list id="virtual" [items]="items" [rowHeight]="40" [viewportHeight]="120"/>
<vq-tree id="tree" ariaLabel="Hydrated tree" [nodes]="nodes" [expandedKeys]="['r']"/>
<vq-tree-select id="tree-select" label="Hydrated tree-select" [nodes]="nodes" [value]="['a']"/>
<vq-calendar id="calendar" activeMonth="2027-01" value="2027-01-02"/>
<vq-tabs id="tabs" [items]="[{id:'a',label:'Alpha',content:'First panel'},{id:'b',label:'Beta',content:'Second panel'}]" selectionMode="id" selectedId="a"/>
<vq-selection-list id="list" label="Hydrated choice list" selectionMode="single" [options]="options" [value]="['a']"/>
<vq-chips id="chips" label="Hydrated chips" [value]="['one','two']" [editable]="true"/>
<vq-badge id="badge" mode="count" [count]="3"><button #vqBadgeTarget>Messages</button></vq-badge>
<ng-template #rowDetail let-row><button>Details {{row.name}}</button></ng-template><vq-table id="ssr-table" [rows]="[{id:'a',name:'Alpha'},{id:'b',name:'Beta'}]" [columns]="['name']" [detailTemplate]="rowDetail" [expandedIds]="['a']"/><vq-notice-host/>
</main>`})
export class App {dateOpen=signal(true);typed=signal<{id:number;name:string}|null>({id:1,name:'Alpha'});typedOptions=[{id:'a',label:'Alpha',value:{id:1,name:'Alpha'}},{id:'b',label:'Beta',value:{id:2,name:'Beta'}}];name=signal('Sample');selected=signal('a');open=signal(false);options=[{id:'a',label:'Alpha'},{id:'b',label:'Beta'}];items=Array.from({length:100},(_,i)=>({id:String(i),label:'Row '+i}));nodes=[{id:'r',label:'Root',children:[{id:'a',label:'Alpha'},{id:'b',label:'Beta'}]}];}
