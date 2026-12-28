import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { form, FormField, readonly as readonlyField, disabled as disabledField } from '@angular/forms/signals';
import { VqInput,VqCheckbox,VqSwitch,VqSelect,VqMultiSelect,VqRadio,VqTextarea,VqSlider,VqNumber,VqTel,VqTime,VqButton,VqTable } from 'velqora-ui';

@Component({
 selector:'test-consumer',imports:[FormsModule,ReactiveFormsModule,FormField,VqInput,VqCheckbox,VqSwitch,VqSelect,VqMultiSelect,VqRadio,VqTextarea,VqSlider,VqNumber,VqTel,VqTime,VqButton,VqTable],
 template:`
 <button id="toggle-lock" (click)="locked.update(v=>!v)">Toggle readonly</button>
 <button id="toggle-disable" (click)="disabled.update(v=>!v)">Toggle disabled</button>
 <button id="model-update" (click)="data.update(d=>({...d,name:'Server',check:true,toggle:true,pick:'b',multi:['b'],radio:'b',area:'Server textarea',number:9,slider:7,tel:'+44777'}))">Update models</button>
 <vq-input id="name" label="Name" [formField]="fields.name"/>
 <vq-checkbox id="check" label="Check" [formField]="fields.check"/>
 <vq-switch id="switch" label="Switch" [formField]="fields.toggle"/>
 <vq-select id="select" label="Select" [options]="options" [clearable]="true" [formField]="fields.pick"/>
 <vq-multi-select id="multi" label="Multi" [options]="options" [clearable]="true" [formField]="fields.multi"/>
 <vq-radio id="radio" label="Radio" group="schema-radio" [options]="options" [formField]="fields.radio"/>
 <vq-textarea id="area" label="Textarea" [formField]="fields.area"/>
 <vq-number id="number" label="Number" [formField]="fields.number"/>
 <vq-slider id="slider" label="Slider" [minimum]="0" [maximum]="10" [formField]="fields.slider"/>
 <vq-tel id="tel" label="Phone" [formField]="fields.tel"/>
 <vq-input id="explicit-ro" label="Explicit readOnly" [readOnly]="true" [(value)]="explicit"/>
 <button id="focus-name" (click)="fields.name().focusBoundControl({preventScroll:true})">Focus name</button>
 <button id="focus-check" (click)="fields.check().focusBoundControl()">Focus check</button>
 <button id="focus-switch" (click)="fields.toggle().focusBoundControl()">Focus switch</button>
 <button id="focus-radio" (click)="fields.radio().focusBoundControl()">Focus radio</button>
 <button id="focus-select" (click)="fields.pick().focusBoundControl()">Focus select</button>
 <button id="focus-area" (click)="fields.area().focusBoundControl()">Focus textarea</button>
 <button id="focus-tel" (click)="fields.tel().focusBoundControl()">Focus phone</button>
 <output id="signal-model">{{ data().name }}|{{ data().check }}|{{ data().toggle }}|{{ data().pick }}|{{ data().multi.join(',') }}|{{ data().radio }}|{{ data().area }}|{{ data().number }}|{{ data().slider }}|{{ data().tel }}</output>
 <vq-input id="classic-required" label="Classic required" [formControl]="required"/>
 <button id="classic-reset" (click)="required.reset()">Reset</button>
 <button id="classic-disable" (click)="required.disable()">Disable</button>
 <output id="classic-required-state">{{required.value}}|{{required.invalid}}|{{required.touched}}|{{required.disabled}}</output>
 <vq-input id="rollback-input" label="Rollback text" [formControl]="text"/>
 <vq-checkbox id="rollback-check" label="Rollback checkbox" [formControl]="check"/>
 <vq-switch id="rollback-switch" label="Rollback switch" [formControl]="toggle"/>
 <vq-textarea id="rollback-area" label="Rollback textarea" [formControl]="area"/>
 <vq-radio id="rollback-radio" label="Rollback radio" group="classic-radio" [options]="options" [formControl]="radio"/>
 <output id="classic-model">{{text.value}}|{{check.value}}|{{toggle.value}}|{{area.value}}|{{radio.value}}|{{changes()}}</output>
 <vq-input id="direct" label="Direct" [(value)]="direct"/>
 <vq-input id="ngmodel" label="NgModel" [(ngModel)]="ngmodel"/>
 <output id="other-model">{{direct()}}|{{ngmodel}}</output>
 <vq-time id="second-grid" label="Second grid" minimum="09:00:30" maximum="09:02:30" [step]="60" [(value)]="seconds"/>
 <output id="second-model">{{seconds()}}</output>
 <vq-time id="minute-grid" label="Minute grid" minimum="23:00" maximum="01:00" [step]="1800" [(value)]="minutes"/>
 <output id="minute-model">{{minutes()}}</output>
 <button id="before">Before</button><vq-button id="skip" tabindex="-1">Skip</vq-button>
 <vq-button id="normal">Normal</vq-button><vq-button id="bound-skip" [tabindex]="buttonTab()">Bound</vq-button>
 <vq-button id="camel-skip" [tabIndex]="-1">Camel</vq-button><button id="after">After</button>
 <button id="toggle-tab" (click)="buttonTab.set(0)">Enable bound button</button>
 <vq-table id="table" caption="Entries" [columns]="['name']" [rows]="rows" [(page)]="page" [(pageSize)]="size" (pageChange)="pageEvents.update(n=>n+1)" (pageSizeChange)="pageEvents.update(n=>n+1)"/>
 <button id="nan" (click)="page.set(nan)">NaN</button><button id="inf" (click)="page.set(inf)">Infinity</button>
 <button id="neg-inf" (click)="page.set(-inf)">Negative Infinity</button><button id="fraction" (click)="page.set(2.9)">Fractional page</button>
 <button id="large" (click)="page.set(999)">Out of range</button><button id="size-inf" (click)="size.set(inf)">Infinite size</button>
 <button id="size-fraction" (click)="size.set(1.9)">Fractional size</button>
 <output id="page-events">{{pageEvents()}}</output>
 `})
class Consumer {
 locked=signal(true);disabled=signal(false);
 data=signal({name:'Keep',check:false,toggle:false,pick:'a',multi:['a'],radio:'a',area:'Keep textarea',number:3,slider:3,tel:'+91123'});
 fields=form(this.data,p=>{
  readonlyField(p.name,()=>this.locked());readonlyField(p.check,()=>this.locked());
  readonlyField(p.toggle,()=>this.locked());readonlyField(p.pick,()=>this.locked());
  readonlyField(p.multi,()=>this.locked());readonlyField(p.radio,()=>this.locked());
  readonlyField(p.area,()=>this.locked());readonlyField(p.number,()=>this.locked());
  readonlyField(p.slider,()=>this.locked());readonlyField(p.tel,()=>this.locked());
  disabledField(p.name,()=>this.disabled());
 });
 options=[{id:'a',label:'Alpha'},{id:'b',label:'Beta'},{id:'c',label:'Disabled',disabled:true}];
 explicit='Explicit';required=new FormControl('initial',{nonNullable:true,validators:[Validators.required]});text=new FormControl('safe',{nonNullable:true});check=new FormControl(false,{nonNullable:true});toggle=new FormControl(false,{nonNullable:true});
 area=new FormControl('safe-area',{nonNullable:true});radio=new FormControl('a',{nonNullable:true});
 changes=signal(0);
 constructor(){
  this.text.valueChanges.subscribe(()=>{this.changes.update(n=>n+1);this.text.setValue('safe',{emitEvent:false});});
  this.check.valueChanges.subscribe(()=>{this.changes.update(n=>n+1);this.check.setValue(false,{emitEvent:false});});
  this.toggle.valueChanges.subscribe(()=>{this.changes.update(n=>n+1);this.toggle.setValue(false,{emitEvent:false});});
  this.area.valueChanges.subscribe(()=>{this.changes.update(n=>n+1);this.area.setValue('safe-area',{emitEvent:false});});
  this.radio.valueChanges.subscribe(()=>{this.changes.update(n=>n+1);this.radio.setValue('a',{emitEvent:false});});
 }
 direct=signal('direct');ngmodel='classic';
 seconds=signal('09:00:30');minutes=signal('23:30');
 buttonTab=signal(-1);
 rows=[{id:'a',name:'Alpha'},{id:'b',name:'Beta'},{id:'c',name:'Gamma'}];
 page=signal(3);size=signal(1);pageEvents=signal(0);nan=NaN;inf=Infinity;
}
bootstrapApplication(Consumer);
