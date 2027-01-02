import { Component,signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { FormsModule,ReactiveFormsModule,FormControl,Validators } from '@angular/forms';
import { form,FormField,required } from '@angular/forms/signals';
import { VqCheckboxGroup,VqOption } from 'velqora-ui';

@Component({
 selector:'test-checkbox-group',
 imports:[FormsModule,ReactiveFormsModule,FormField,VqCheckboxGroup],
 template:`<main>
 <span id="external-group">Access scopes</span>
 <vq-checkbox-group id="direct" label="Scopes" ariaLabelledBy="external-group"
  [options]="options()" [(value)]="value" [selectAll]="true" [minSelected]="2" [maxSelected]="maximum()" [required]="true"
  orientation="horizontal" [readonly]="readonly()" [disabled]="locked()" helpText="Select permissions" (committed)="committed($event)"/>
 <output id="direct-value">{{value().join('|')}}</output><output id="direct-commits">{{commits()}}</output>
 <output id="direct-frozen">{{unchanged()}}</output>
 <button id="cap" type="button" (click)="maximum.set(4)">Set cap four</button>
 <button id="uncap" type="button" (click)="maximum.set(10)">Remove cap</button>
 <button id="lock" type="button" (click)="locked.set(!locked())">Toggle disabled</button>
 <button id="readonly" type="button" (click)="readonly.set(!readonly())">Toggle readonly</button>
 <button id="external-write" type="button" (click)="value.set(['blocked','unlisted','beta'])">External write</button>
 <button id="replace-options" type="button" (click)="options.set(nextOptions)">Replace options</button>
 <vq-checkbox-group id="reactive" label="Reactive" [options]="choices" [selectAll]="true" [required]="true" [minSelected]="2" [formControl]="reactive" (committed)="reactiveCommits.update(n=>n+1)" />
 <output id="reactive-commits">{{reactiveCommits()}}</output>
 <output id="reactive-state">{{reactive.value.join('|')}}/{{reactive.invalid}}/{{reactive.touched}}</output>
 <button id="reset-reactive" type="button" (click)="reactive.reset()">Reset reactive</button>
 <button id="rollback" type="button" (click)="rollback.set(!rollback())">Rollback Reactive changes</button>
 <vq-checkbox-group id="template" label="Template" [options]="choices" [selectAll]="true" [(ngModel)]="templateValue"/>
 <output id="template-value">{{templateValue.join('|')}}</output>
 <vq-checkbox-group id="signal" label="Signal" [options]="choices" [formField]="fields.scopes" [selectAll]="true"/>
 <output id="signal-state">{{data().scopes.join('|')}}/{{fields.scopes().invalid()}}</output>
 <button id="reset-signal" type="button" (click)="fields().reset({scopes:[]})">Reset Signal</button>
 <div dir="rtl"><vq-checkbox-group id="rtl" label="RTL" [options]="choices" [selectAll]="true" [required]="true" validationMode="always"
  helpText="RTL help" helpPosition="right"/></div>
 <button id="after" type="button">After groups</button>
 </main>`
})
class Fixture {
 choices:readonly VqOption[]=[{id:'alpha',label:'Alpha'},{id:'beta',label:'Beta'},{id:'gamma',label:'Gamma'},{id:'blocked',label:'Blocked',disabled:true}];
 nextOptions:readonly VqOption[]=[{id:'beta',label:'Beta'},{id:'delta',label:'Delta'},{id:'blocked',label:'Blocked',disabled:true}];
 options=signal(this.choices);
 initial=['blocked','unlisted','alpha'];
 value=signal(this.initial);maximum=signal(10);locked=signal(false);readonly=signal(false);
 commits=signal(0);unchanged=signal(true);
 committed(keys:string[]){this.commits.update(v=>v+1);this.unchanged.set(this.initial.join('|')==='blocked|unlisted|alpha'&&keys!==this.initial);}
 reactiveCommits=signal(0);reactive=new FormControl<string[]>([],{nonNullable:true,validators:[Validators.required]});
 rollback=signal(false);templateValue:string[]=[];data=signal({scopes:[] as string[]});fields=form(this.data,p=>required(p.scopes));
 constructor(){this.reactive.valueChanges.subscribe(()=>{if(this.rollback())this.reactive.setValue([],{emitEvent:false});});}
}
bootstrapApplication(Fixture);
