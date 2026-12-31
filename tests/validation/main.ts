import { Component, signal, input, ChangeDetectionStrategy } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { FormField, form, email, required } from '@angular/forms/signals';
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
 <vq-date id="date-disabled" label="Disabled invalid date" [disabled]="pickersLocked()" validationMode="always" [formControl]="invalidDate"/>
 <output id="date-disabled-state">{{invalidDate.value}}|{{invalidDate.invalid}}|{{invalidDate.errors?.['vqPickerValue']?.message}}</output>
 <vq-time id="time-disabled" label="Disabled invalid time" [disabled]="pickersLocked()" validationMode="always" [formControl]="invalidTime"/>
 <output id="time-disabled-state">{{invalidTime.value}}|{{invalidTime.invalid}}|{{invalidTime.errors?.['vqPickerValue']?.message}}</output>
 <vq-date id="date" label="Date" validationMode="always" [required]="true"/>
 `
})
class TestValidation {
 plainEmail = signal('');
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
