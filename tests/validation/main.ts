import { Component, signal, input, resource, ChangeDetectionStrategy } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule, FormControl, FormGroup, Validators, type ValidationErrors } from '@angular/forms';
import { FormField, form, email, required, submit, validate, validateAsync } from '@angular/forms/signals';
import { Subject } from 'rxjs';
import { VqInput, VqEmail, VqNumber, VqTextarea, VqPassword, VqTel, VqUrl, VqMonth, VqCheckbox, VqSelect, VqMultiSelect, VqRadio, VqSwitch, VqSlider, VqDate, VqColor, VqTime } from 'velqora-ui';


// A reactive control belongs to the parent, but its field sits in a separate
// OnPush view. Silent CVA writes must refresh the child without needing a
// replacement input reference or an ordinary statusChanges event.
@Component({
 selector:'test-silent-onpush',
 changeDetection:ChangeDetectionStrategy.OnPush,
 imports:[ReactiveFormsModule,VqEmail],
 template:'<vq-email id="silent-nested" label="Nested OnPush email" [formControl]="control()" />'
})
class TestSilentOnPush {
 control=input.required<FormControl<string>>();
}

@Component({
 selector:'test-validation',
 imports:[FormsModule,ReactiveFormsModule,FormField,TestSilentOnPush,VqInput,VqEmail,VqNumber,VqTextarea,VqPassword,VqTel,VqUrl,VqMonth,VqCheckbox,VqSelect,VqMultiSelect,VqRadio,VqSwitch,VqSlider,VqDate,VqColor,VqTime],
 template:`
 <button id="blur">Blur fields</button>
 <form [formGroup]="submitGroup" #reactiveForm="ngForm" (ngSubmit)="submitGroup.invalid ? submitEmail.focus() : null">
   <div formGroupName="account">
     <vq-email id="submit-reactive" #submitEmail label="Required account email" formControlName="mail"/>
     <vq-input id="submit-only-reactive" label="Submit-only project" formControlName="project" validationMode="submit"/>
     <output id="submit-only-value">{{submitGroup.controls.account.controls.project.value}}</output>
     <vq-email id="submit-none" label="Hidden errors" formControlName="silent" validationMode="none"/>
   </div>
   <vq-email id="submit-unrelated" label="Unrelated standalone" [formControl]="unrelated"/>
   <button id="submit-reactive-button" type="submit">Submit account</button>
   <button id="reset-reactive-form" type="button" (click)="reactiveForm.resetForm()">Reset account</button>
 </form>
 <form #templateForm="ngForm">
   <vq-email id="submit-template" label="Required contact email" name="mail" [(ngModel)]="templateMail" [required]="true"/>
   <button id="submit-template-button" type="submit">Submit contact</button>
   <button id="reset-template-form" type="button" (click)="templateForm.resetForm()">Reset contact</button>
 </form>
 <vq-input id="submit-direct" label="Direct submit-only" [required]="true" validationMode="submit" [submitted]="directSubmitted()"/>
 <button id="submit-direct-button" type="button" (click)="directSubmitted.set(!directSubmitted())">Toggle direct submit state</button>
 <vq-email id="focus-plain" label="Plain submit email" value="bad" validationMode="submit" [submitted]="focusSubmitted()" focusColor="#6542cb"/>
 <vq-email id="focus-affix" label="Affix submit email" prefixIcon="@" value="bad" validationMode="submit" [submitted]="focusSubmitted()" focusColor="#6542cb"/>
 <button id="toggle-focus-submit" type="button" (click)="focusSubmitted.set(!focusSubmitted())">Toggle email submitted</button>
 <vq-input id="pending-direct" label="Custom async status" [pending]="directPending()" pendingText="Checking custom policy…" hint="No network request." [forceInvalid]="directInvalid()" errorText="Server error should stay visible." />
 <button id="toggle-pending-direct" (click)="directPending.set(!directPending())">Toggle pending</button>
 <button id="toggle-invalid-direct" (click)="directInvalid.set(!directInvalid())">Toggle external error</button>
 <vq-email id="async-reactive" label="Availability" [formControl]="asyncControl" pendingText="Checking account availability…" />
 <output id="async-reactive-state">{{asyncControl.status}}|{{asyncControl.value}}</output>
 <button id="resolve-old" (click)="resolveAsync('old@example.com',true)">Resolve old response</button>
 <button id="resolve-current" (click)="resolveAsync(asyncControl.value,asyncControl.value.startsWith('taken'))">Resolve current response</button>
 <button id="disable-async" (click)="asyncControl.disable()">Disable while checking</button>
 <button id="enable-async" (click)="asyncControl.enable()">Enable async field</button>
 <vq-email id="submit-signal" label="Required Signal email" [formField]="signalSubmitFields.mail"/>
 <button id="submit-signal-button" (click)="submitSignal()">Submit Signal form</button>
 <button id="reset-signal-form" (click)="signalSubmitFields().reset()">Reset Signal form</button>
 <vq-input id="async-signal" label="Signal project" [formField]="signalAsyncFields.name" pendingText="Checking project name…" />
 <output id="async-signal-state">{{signalAsyncFields.name().pending()}}|{{signalAsyncFields.name().invalid()}}</output>
 <button id="resolve-signal" (click)="resolveSignal()">Resolve Signal response</button>
 <vq-email id="email-literal" label="Literal malformed email" value="wrong" />
 <vq-email id="email-pristine-required" label="Pristine required email" [required]="true" />
 <vq-email id="email" label="Email" [(value)]="plainEmail"/>
 <output id="email-value">{{plainEmail()}}</output>
 <vq-email id="email-blur" label="Blur-only email" validationMode="touched"/>
 <p id="external-email-help">Your address is used for account recovery.</p>
 <span id="external-email-label">Alternate email label</span>
 <vq-email id="email-help" label="Help email" ariaLabelledBy="external-email-label" ariaDescribedBy="external-email-help external-email-help" hint="Use your work address." tooltip="Only your team receives updates." warningText="Never share your password."/>
 <vq-email id="email-help-second" label="Second email" hint="Use a second address." tooltip="Second help."/>
 <vq-input id="default-required" label="Required input" [required]="true" value="initial"/>
 <vq-url id="default-url" label="Default URL" />
 <vq-number id="default-number" label="Default bounds" [maximum]="10"/>
 <vq-textarea id="default-textarea" label="Default min length" [minLength]="3"/>
 <vq-checkbox id="default-check" label="Default required checkbox" [required]="true" [checked]="true"/>
 <vq-email id="email-none" label="Suppressed error" validationMode="none"/>
 <vq-email id="email-custom" label="Custom email" validationMode="input" [validationMessages]="{email:'Use a corporate email.'}"/>
 <vq-email id="optional" label="Optional email" validationMode="always"/>
 <vq-email id="off" label="Disabled email" value="broken" [disabled]="true" validationMode="always"/>
 <vq-email id="manual" label="Manual" [invalid]="true" errorText="Server rejected the address." validationMode="none"/>
 <vq-email id="reactive" label="Reactive" [formControl]="reactive" />
 <output id="reactive-state">{{reactive.value}}|{{reactive.invalid}}|{{reactive.touched}}|{{reactive.errors?.['vqValidation']?.kind}}|{{reactive.errors?.['policy']?.message}}|{{reactiveEvents()}}</output>
 <button id="reset-reactive" (click)="reactive.reset()">Reset</button>
 <button id="untouch-reactive" (click)="reactive.markAsUntouched(); reactive.markAsPristine()">Clear touched/pristine</button>
 <button id="touch-reactive" (click)="reactive.markAsTouched()">Mark as touched</button>
 <vq-email id="reenable" label="Re-enabled invalid email" [formControl]="reenable" validationMode="always"/>
 <button id="disable-control" (click)="reenable.disable()">Disable</button>
 <button id="enable-control" (click)="reenable.enable()">Enable</button>
 <output id="reenable-state">{{reenable.disabled}}|{{reenable.invalid}}|{{reenable.errors?.['vqValidation']?.kind}}</output>
 <button id="server-error" (click)="reactive.setErrors({server:{message:'Server policy error.'}});reactive.markAsTouched()">Server error</button>
 <vq-email id="silent" label="Silent reactive email" [formControl]="silent" validationMode="input" (committed)="silentCommits.update(n=>n+1)"/>
 <output id="silent-state">{{silent.value}}|{{silent.invalid}}|{{silent.touched}}|{{silent.dirty}}|{{silent.disabled}}</output>
 <output id="silent-events">{{silentEvents()}}|{{silentCommits()}}</output>
 <button id="silent-normal-touch" (click)="silent.markAsTouched()">Emit touched</button>
 <button id="silent-valid" (click)="silent.setValue('allowed@example.com',{emitEvent:false})">Silent valid value</button>
 <button id="silent-invalid" (click)="silent.setValue('ops@blocked.example',{emitEvent:false})">Silent invalid value</button>
 <button id="silent-server" (click)="silent.setErrors({server:{message:'Silent server error.'}},{emitEvent:false})">Silent server error</button>
 <button id="silent-clear" (click)="silent.setErrors(null,{emitEvent:false})">Silent clear errors</button>
 <button id="silent-touch" (click)="silent.markAsTouched({emitEvent:false})">Silent touched</button>
 <button id="silent-untouch" (click)="silent.markAsUntouched({emitEvent:false})">Silent untouched</button>
 <button id="silent-dirty" (click)="silent.markAsDirty({emitEvent:false})">Silent dirty</button>
 <button id="silent-pristine" (click)="silent.markAsPristine({emitEvent:false})">Silent pristine</button>
 <button id="silent-reset" (click)="silent.reset('ops@blocked.example',{emitEvent:false})">Silent same-value reset</button>
 <button id="silent-disable" (click)="silent.disable({emitEvent:false})">Silent disable</button>
 <button id="silent-enable" (click)="silent.enable({emitEvent:false})">Silent enable</button>
 <test-silent-onpush [control]="nested()"/>
 <output id="nested-state">{{nested().value}}|{{nested().invalid}}|{{nested().touched}}</output>
 <button id="nested-valid" (click)="nested().setValue('valid@example.com',{emitEvent:false})">Silent nested valid</button>
 <button id="nested-invalid" (click)="nested().setValue('ops@blocked.example',{emitEvent:false})">Silent nested invalid</button>
 <button id="nested-reset" (click)="nested().reset('ops@blocked.example',{emitEvent:false})">Silent nested same-value reset</button>
 <button id="nested-replace" (click)="replaceNested()">Replace control instance</button>
 <button id="nested-old-error" (click)="nestedOriginal.setErrors({old:{message:'Old control error.'}});nestedOriginal.markAsTouched()">Old control event</button>
 <button id="nested-new-error" (click)="nested().setErrors({server:{message:'Replacement error.'}});nested().markAsTouched()">New control event</button>


 <vq-email id="signal" label="Signal email" [formField]="fields.mail"/>
 <output id="signal-state">{{data().mail}}|{{fields.mail().invalid()}}|{{fields.mail().touched()}}</output>
 <output id="signal-errors">{{signalErrors()}}</output><button id="reset-signal" (click)="fields.mail().reset()">Reset Signal field</button>
 <vq-email id="signal-manual" label="Signal explicit" [formField]="fields.override" [forceInvalid]="forceInvalid()" errorText="Explicit external error."/>
 <button id="force-invalid" (click)="forceInvalid.set(true)">Force explicit error</button>
 <vq-email id="ngmodel" label="Template-driven email" [(ngModel)]="ngmail" #field="ngModel"/>
 <output id="ngmail-state">{{ngmail}}|{{field.invalid}}|{{field.touched}}</output>
 <vq-number id="percent" label="Discount" format="percent" [precision]="2" [step]="0.01" [(value)]="percent" (committed)="count.update(n=>n+1)" [validationMessages]="{maximum:'Discount may not exceed 100%.'}"/>
 <output id="percent-state">{{percent()}}|{{count()}}</output>
 <button id="write-percent" (click)="percent.set(7)">Replace percent model</button>
 <vq-number id="large-valid" label="Large exact amount" validationMode="always" [value]="1000000000.06" [step]="0.01"/>
 <vq-number id="large-invalid" label="Large off-grid amount" validationMode="always" [value]="1000000000.065" [step]="0.01"/>
 <vq-number id="offset-valid" label="Offset exact amount" validationMode="always" [minimum]="0.05" [value]="0.35" [step]="0.1"/>
 <vq-number id="percent-custom" label="Growth" format="percent" [minimum]="-100" [maximum]="200" [precision]="1" [step]="0.1" percentUnitLabel="percentage points" percentSymbol="pct" [formControl]="growth"/>
 <output id="growth-state">{{growth.value}}|{{growth.invalid}}|{{growth.errors?.['vqValidation']?.kind}}|{{growthEvents()}}</output>
 <button id="reset-growth" (click)="growth.reset()">Reset growth</button>
 <vq-number id="numeric" label="Ordinary decimal" validationMode="always" [value]="0.125"/>
 <vq-number id="required-number" label="Required number" validationMode="always" [required]="true"/>
 <vq-number id="dynamic" label="Dynamic bound" [maximum]="ceiling()" [formControl]="bounded" validationMode="always"/>
 <button id="bound" (click)="ceiling.set(3)">Change maximum</button>
 <output id="bounded-state">{{bounded.errors?.['vqValidation']?.kind}}</output>
 <vq-input id="text" label="Text" validationMode="always" [minLength]="3" value="ab"/>
 <vq-textarea id="textarea" label="Notes" validationMode="always" [limit]="3" value="abcd"/>
 <vq-password id="password" label="Password" validationMode="always" nativePattern="[A-Z]{2}" value="ab"/>
 <vq-input id="custom" label="Custom validation" validationMode="always" value="taken" [validateValue]="checkName"/>
 <vq-url id="url" label="URL" validationMode="always" value="broken"/>
 <vq-tel id="tel" label="Phone" validationMode="always" [minLength]="4" value="+9112"/>
 <vq-tel id="tel-form" label="Reactive phone" validationMode="always" [required]="true" [minLength]="4" [formControl]="telForm"/>
 <button id="write-phone" (click)="telForm.setValue('+4412')">Change dialing code</button>
 <button id="code-only" (click)="telForm.setValue('+91')">Set calling code only</button>
 <output id="tel-form-state">{{telForm.errors?.['vqValidation']?.kind}}</output>
 <vq-month id="month" label="Month" validationMode="always" minimum="2026-01" maximum="2026-10" value="2026-12"/>
 <vq-tel id="tel-dynamic" label="Dynamic country code" validationMode="always" [countries]="phoneCountries()" [minLength]="5" [formControl]="dynamicPhone"/>
 <output id="tel-dynamic-state">{{dynamicPhone.value}}|{{dynamicPhone.invalid}}|{{dynamicPhone.errors?.['vqValidation']?.kind}}</output>
 <button id="change-phone-countries" (click)="phoneCountries.set([{code:'+9',flag:'A'}])">Change available calling codes</button>
 <button id="restore-phone-countries" (click)="phoneCountries.set([{code:'+91',flag:'A'}])">Restore calling codes</button>
 <vq-checkbox id="check" label="Consent" validationMode="always" [required]="true"/>
 <vq-switch id="switch" label="Agreement" validationMode="always" [required]="true"/>
 <vq-radio id="radio" label="Choice" validationMode="always" [required]="true" group="choice" [options]="options"/>
 <vq-select id="select" label="Selection" validationMode="always" [required]="true" [options]="options"/>
 <vq-multi-select id="multi" label="Selections" validationMode="always" [required]="true" [options]="options"/>
 <button id="lock-catalogue" (click)="catalogueLocked.set(!catalogueLocked())">Toggle catalogue read-only</button>
 <button id="disable-catalogue" (click)="catalogueDisabled.set(!catalogueDisabled())">Toggle catalogue disabled</button>
 <vq-select id="lock-select" label="Single catalogue" [searchable]="true" [options]="catalogueOptions" [readOnly]="catalogueLocked()" [disabled]="catalogueDisabled()" (expandedChange)="catalogueEvents.update(e=>e+($event?'O':'C'))" />
 <vq-multi-select id="lock-multi" label="Multiple catalogue" [searchable]="true" [options]="catalogueOptions" [readOnly]="catalogueLocked()" [disabled]="catalogueDisabled()" (expandedChange)="catalogueEvents.update(e=>e+($event?'O':'C'))" />
 <output id="catalogue-events">{{catalogueEvents()}}</output>
 <vq-slider id="slider" label="Quantity" validationMode="always" [minimum]="1" [maximum]="5" [value]="8"/>
 <vq-color id="color-invalid" label="Invalid color" validationMode="always" [formControl]="invalidColor"/>
 <output id="color-invalid-state">{{invalidColor.value}}|{{invalidColor.invalid}}|{{invalidColor.errors?.['vqValidation']?.kind}}</output>
 <button id="color-invalid-reset" (click)="invalidColor.setValue('not a color')">Write invalid color</button>
 <vq-color id="color-empty" label="Optional color" validationMode="always"/>
 <vq-color id="color-required" label="Required color" validationMode="always" [required]="true"/>
 <button id="lock-pickers" (click)="pickersLocked.set(!pickersLocked())">Toggle picker input lock</button>
 <button id="disable-picker-forms" (click)="invalidDate.disable();invalidTime.disable()">Disable picker FormControls</button>
 <button id="enable-picker-forms" (click)="invalidDate.enable();invalidTime.enable()">Enable picker FormControls</button>
 <vq-date id="signal-picker-date" label="Signal picker date" [formField]="pickerFields.date"/>
 <vq-time id="signal-picker-time" label="Signal picker time" [formField]="pickerFields.time" [validationMessages]="{pattern:'Enter a local time.'}"/>
 <output id="signal-picker-date-state">{{pickerData().date}}|{{pickerFields.date().invalid()}}</output>
 <output id="signal-picker-time-state">{{pickerData().time}}|{{pickerFields.time().invalid()}}</output>
 <output id="signal-picker-date-errors">{{pickerErrors('date')}}</output>
 <output id="signal-picker-time-errors">{{pickerErrors('time')}}</output>
 <button id="toggle-picker-policy" (click)="pickerPolicy.set(!pickerPolicy())">Toggle date policy</button>
 <vq-date id="reactive-picker-date" label="Reactive picker date" [formControl]="reactivePickerDate"/>
 <vq-time id="reactive-picker-time" label="Reactive picker time" [formControl]="reactivePickerTime" [validationMessages]="{pattern:'Enter a local time.'}"/>
 <output id="reactive-picker-date-state">{{reactivePickerDate.value}}|{{reactivePickerDate.invalid}}</output>
 <output id="reactive-picker-time-state">{{reactivePickerTime.value}}|{{reactivePickerTime.invalid}}</output>
 <vq-date id="picker-none-date" label="Date none" value="2027-01-01" validationMode="none"/>
 <vq-time id="picker-none-time" label="Time none" value="10:30" validationMode="none"/>
 <vq-date id="picker-touched-date" label="Date touched" value="2027-01-01" validationMode="touched"/>
 <vq-time id="picker-touched-time" label="Time touched" value="10:30" validationMode="touched"/>
 <vq-date id="picker-submit-date" label="Date submit" value="2027-01-01" validationMode="submit" [submitted]="pickerSubmitted()"/>
 <vq-time id="picker-submit-time" label="Time submit" value="10:30" validationMode="submit" [submitted]="pickerSubmitted()"/>
 <button id="submit-pickers" (click)="pickerSubmitted.set(true)">Submit pickers</button>
 <vq-date id="date-disabled" label="Disabled invalid date" [disabled]="pickersLocked()" validationMode="always" [formControl]="invalidDate"/>
 <output id="date-disabled-state">{{invalidDate.value}}|{{invalidDate.invalid}}|{{invalidDate.errors?.['vqPickerValue']?.message}}</output>
 <vq-time id="time-disabled" label="Disabled invalid time" [disabled]="pickersLocked()" validationMode="always" [formControl]="invalidTime"/>
 <output id="time-disabled-state">{{invalidTime.value}}|{{invalidTime.invalid}}|{{invalidTime.errors?.['vqPickerValue']?.message}}</output>
 <vq-date id="date" label="Date" validationMode="always" [required]="true"/>
 `
})
class TestValidation {
 plainEmail = signal('');
 submitGroup = new FormGroup({account:new FormGroup({
   mail:new FormControl('',{nonNullable:true,validators:[Validators.required]}),
   project:new FormControl('',{nonNullable:true,validators:[Validators.required],updateOn:'submit'}),
   silent:new FormControl('',{nonNullable:true,validators:[Validators.required]})
 })});
 unrelated=new FormControl('',{nonNullable:true,validators:[Validators.required]});
 templateMail='';
 directSubmitted=signal(false);
 focusSubmitted=signal(false);
 directPending=signal(false);
 directInvalid=signal(false);
 private asyncRequests=new Map<string,Subject<ValidationErrors|null>>();
 asyncControl=new FormControl('',{nonNullable:true,validators:[Validators.required],asyncValidators:[control=>{
   const request=new Subject<ValidationErrors|null>();this.asyncRequests.set(control.value,request);return request;
 }]});
 resolveAsync(value:string,rejected:boolean){const request=this.asyncRequests.get(value);request?.next(rejected?{unavailable:{message:'Account is unavailable.'}}:null);request?.complete();}
 signalSubmitData=signal({mail:''});
 signalSubmitFields=form(this.signalSubmitData,path=>required(path.mail,{message:'Provide the Signal email.'}));
 submitSignal(){return submit(this.signalSubmitFields,{action:async()=>undefined,onInvalid:()=>this.signalSubmitFields.mail().focusBoundControl()});}
 private signalRequests=new Map<string,(value:boolean)=>void>();
 signalAsyncData=signal({name:''});
 signalAsyncFields=form(this.signalAsyncData,path=>{
   required(path.name);
   validateAsync(path.name,{
     params:ctx=>ctx.value(),
     factory:params=>resource({params,loader:({params})=>new Promise<boolean>(resolve=>{this.signalRequests.set(params,resolve);})}),
     onSuccess:available=>available?null:{kind:'unavailable',message:'Project name is unavailable.'},
     onError:()=>({kind:'network',message:'Unable to check project name.'})
   });
 });
 resolveSignal(){const value=this.signalAsyncData().name;this.signalRequests.get(value)?.(value!=='taken');}
 reactive = new FormControl('', {nonNullable:true, validators:[Validators.required, c=>c.value.endsWith('@blocked.example') ? {policy:{message:'Policy rejects this domain.'}} : null]});
 reactiveEvents=signal(0);
 silent = new FormControl('ops@blocked.example', {nonNullable:true, validators:[c=>c.value.endsWith('@blocked.example') ? {policy:{message:'Policy rejects this domain.'}} : null]});
 silentEvents=signal(0); silentCommits=signal(0);
 nestedOriginal=new FormControl('ops@blocked.example',{nonNullable:true,validators:[c=>c.value.endsWith('@blocked.example')?{policy:{message:'Policy rejects this domain.'}}:null]});
 nested=signal(this.nestedOriginal);
 replaceNested(){ this.nested.set(new FormControl('fresh@example.com',{nonNullable:true})); }

 reenable=new FormControl("invalid",{nonNullable:true});
 telForm=new FormControl("+911234",{nonNullable:true});
 dynamicPhone=new FormControl("+911234",{nonNullable:true});
 phoneCountries=signal([{code:'+91',flag:'A'}]);
 growth=new FormControl(125.5,{nonNullable:true}); growthEvents=signal(0);
 bounded=new FormControl(5,{nonNullable:true}); ceiling=signal(10);
 percent=signal<number|null>(25); count=signal(0);
 forceInvalid=signal(false);
 data=signal({mail:'',override:'ok@example.com'}); fields=form(this.data, path=>{required(path.mail,{message:'Enter your email.'});email(path.mail,{message:'Use a valid schema email.'});});
 signalErrors=()=>this.fields.mail().errors().map(e=>e.kind+':'+e.message).join('|');
 ngmail='';
 checkName=(value:string)=>value==='taken'?'Name is already in use.':null;
 options=[{id:'a',label:'Alpha'}];
 pickerPolicy=signal(false);pickerSubmitted=signal(false);
 pickerData=signal({date:'2027-01-01',time:'10:30'});
 pickerFields=form(this.pickerData,path=>{
  required(path.date);required(path.time);
  validate(path.date,()=>this.pickerPolicy()?{kind:'policy',message:'Application date policy.'}:null);
 });
 pickerErrors(key:'date'|'time'){return this.pickerFields[key]().errors().map(e=>e.kind+':'+(e.message??'')).join('|');}
 reactivePickerDate=new FormControl('2027-01-01',{nonNullable:true,validators:[Validators.required]});
 reactivePickerTime=new FormControl('10:30',{nonNullable:true,validators:[Validators.required]});
 invalidColor=new FormControl('nonsense',{nonNullable:true});
 invalidDate=new FormControl('invalid',{nonNullable:true});
 invalidTime=new FormControl('invalid',{nonNullable:true});
 pickersLocked=signal(true);
 catalogueLocked=signal(false);
 catalogueDisabled=signal(false);
 catalogueEvents=signal('');
 catalogueOptions=[{id:'a',label:'Alpha'},{id:'b',label:'Beta'}];
 constructor(){
  this.nestedOriginal.markAsTouched();
  this.silent.events.subscribe(()=>this.silentEvents.update(n=>n+1));
  this.reactive.valueChanges.subscribe(()=>this.reactiveEvents.update(n=>n+1));
  this.growth.valueChanges.subscribe(()=>this.growthEvents.update(n=>n+1));
 }
}
bootstrapApplication(TestValidation);
