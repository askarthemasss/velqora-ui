import {Component,signal} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {FormControl,FormsModule,ReactiveFormsModule,Validators} from '@angular/forms';
import {form,FormField,readonly as readonlyField,disabled as disabledField} from '@angular/forms/signals';
import {VqAutocomplete, type VqAutocompleteSuggestion} from 'velqora-ui';

@Component({
 selector:'test-autocomplete',
 imports:[VqAutocomplete,FormsModule,ReactiveFormsModule,FormField],
 styles:[`
   :host{display:block;padding:12px;max-width:520px;font:16px system-ui}
   section.clip{overflow:hidden;transform:translateZ(0);max-height:110px;width:100%}
   button.control{margin:6px;display:inline-block}
   output{display:block;margin:.5rem 0;overflow-wrap:anywhere}
 `],
 template:`
 <section class="clip" (keydown.escape)="outerEscape.update(n=>n+1)">
  <vq-autocomplete id="plain" label="City" inputId="cityInput" placeholder="Search city" [(value)]="plain" [suggestions]="items"
    (queryChange)="plainQueries.update(v=>[...v,$event])"
    (suggestionSelected)="plainSelected.set($event.value)"
    (expandedChange)="expansions.update(v=>[...v,$event])" controlClass="city-input" panelClass="city-panel"
    optionClass="city-option" optionGap="9px" [panelWidth]="240" radius="4px" prefixIcon="⌕" suffixIcon="↓"/>
  <output id="sentinel">Following content</output>
 </section>
 <output id="plain-state">{{plain()}}|{{plainQueries().join(',')}}|{{plainSelected()}}|{{outerEscape()}}|{{expansions().join(',')}}</output>
 <button class="control" id="write-plain" (click)="plain.set('Remote write')">Write model</button>
 <vq-autocomplete id="external" ariaLabel="Async city" [(value)]="external" [suggestions]="remote()" filterMode="external"
   [minQueryLength]="2" [openOnFocus]="false" [loading]="loading()" [loadError]="loadError()" [clearable]="true"
   (queryChange)="remoteQueries.update(v=>[...v,$event])" (suggestionSelected)="remoteSelected.set($event.value)"/>
 <output id="external-state">{{external()}}|{{remoteQueries().join(',')}}|{{remoteSelected()}}</output>
 <button class="control" id="loading" (click)="loading.update(v=>!v)">Toggle loading</button>
 <button class="control" id="error" (click)="loadError.set(loadError()?'':'Network unavailable')">Toggle error</button>
 <button class="control" id="replace" (click)="remote.set([{value:'server-result',label:'Server response'}])">Replace results</button>
 <vq-autocomplete id="strict" label="Strict" [requireSelection]="true" [formControl]="strictControl" [suggestions]="strictOptions()" filterMode="external" [resultQuery]="strictResult()" (queryChange)="strictQuery.set($event)" (suggestionSelected)="strictPicked.set($event.value)" (keydown.f2)="strictAccept()" (keydown.f3)="strictOptions.set([{value:'other',label:'Other'}])"/>
 <output id="strict-state">{{strictControl.value}}|{{strictControl.invalid}}|{{strictPicked()}}</output>
 <vq-autocomplete id="cva" label="Reactive" [formControl]="classic" [suggestions]="classicOptions"
   (queryChange)="classicQueries.update(v=>[...v,$event])" (suggestionSelected)="classicSelection.set($event.value)"/>
 <output id="cva-state">{{classic.value}}|{{classic.invalid}}|{{classic.touched}}|{{classic.disabled}}|{{classicQueries().join(',')}}|{{classicSelection()}}</output>
 <button class="control" id="reset" (click)="classic.reset()">Reset</button>
 <button class="control" id="disable" (click)="classic.disabled?classic.enable():classic.disable()">Disable</button>
 <vq-autocomplete id="ngmodel" ariaLabel="Template form" [(ngModel)]="templateValue" [suggestions]="items"/>
 <output id="ngmodel-state">{{templateValue}}</output>
 <vq-autocomplete id="sf" ariaLabelledBy="signal-title" [formField]="fields.query" [suggestions]="items"/>
 <span id="signal-title">Signal Forms city</span>
 <output id="sf-state">{{data().query}}</output>
 <button class="control" id="readonly" (click)="locked.update(v=>!v)">Readonly</button>
 <button class="control" id="sf-disable" (click)="disabled.update(v=>!v)">SF disabled</button>
 <button class="control" id="focus-sf" (click)="fields.query().focusBoundControl()">Focus signal input</button>
 <button class="control" id="write-sf" (click)="data.set({query:'Server'})">Write Signal</button>
 <button class="control" id="finish">Finish</button>
 `,
})
class TestAutocomplete {
 strictControl=new FormControl('',{nonNullable:true});strictOptions=signal<readonly VqAutocompleteSuggestion[]>([{value:'known',label:'Known',group:'Group',description:'Primary',icon:'check'},{value:'known',label:'Disabled duplicate',disabled:true}]);strictResult=signal('');strictQuery=signal('');strictPicked=signal('');
 strictAccept(){this.strictResult.set(this.strictQuery());}

 plain=signal(''); plainQueries=signal<string[]>([]); plainSelected=signal('');outerEscape=signal(0);expansions=signal<boolean[]>([]);
 items:VqAutocompleteSuggestion[]=[
   {value:'Chennai',label:'Chennai (India)'},
   {value:'disabled',label:'Disabled option',disabled:true},
   {value:'Singapore'},
   {value:'Singapore',label:'Duplicate ignored'},
   {value:'unsafe',label:'<img src=x onerror=alert(1)>'}
 ];
 external=signal('');remote=signal<VqAutocompleteSuggestion[]>([{value:'not-matching',label:'External option'}]);
 loading=signal(false);loadError=signal('');remoteQueries=signal<string[]>([]);remoteSelected=signal('');
 classic=new FormControl('safe',{nonNullable:true,validators:[Validators.required]});
 classicOptions=[{value:'bad',label:'Reject me'},{value:'fine',label:'Accept me'}];
 classicQueries=signal<string[]>([]);classicSelection=signal('');
 templateValue='';data=signal({query:'init'});locked=signal(false);disabled=signal(false);
 fields=form(this.data,p=>{readonlyField(p.query,()=>this.locked());disabledField(p.query,()=>this.disabled());});
 constructor(){this.classic.valueChanges.subscribe(v=>{if(v==='bad')this.classic.setValue('safe');});}
}
bootstrapApplication(TestAutocomplete).catch(console.error);
