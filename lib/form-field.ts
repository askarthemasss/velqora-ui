import { afterRenderEffect, APP_ID, ChangeDetectionStrategy, Component, computed, contentChild, DestroyRef, ElementRef, inject, input, signal, untracked, ViewEncapsulation } from '@angular/core';
import { AbstractControl, AbstractFormDirective, ControlContainer, FormResetEvent, FormSubmittedEvent, NgControl, NgForm, Validators } from '@angular/forms';
import { FormField } from '@angular/forms/signals';
import type { Subscription } from 'rxjs';
import { VqIcon } from './icon';
import { VqTooltipDirective } from './enterprise';
import type { VqTooltipPosition } from './tooltip-position';

type NativeField = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
interface FieldState {invalid:boolean;dirty:boolean;touched:boolean;pending:boolean;disabled:boolean;required:boolean;message:string}
const pristine: FieldState={invalid:false,dirty:false,touched:false,pending:false,disabled:false,required:false,message:''};
let fieldSequence=0;
function nativeField(element: HTMLElement|undefined):NativeField|null {
  return element && ['INPUT','SELECT','TEXTAREA'].includes(element.tagName)?element as NativeField:null;
}
function angularMessage(errors:Record<string,unknown>|null|undefined):string {
  if(!errors)return '';
  for(const [key,value] of Object.entries(errors)){
    if(value && typeof value==='object' && 'message' in value && typeof value.message==='string')return value.message;
    if(key==='required')return 'This field is required.';
    if(key==='email')return 'Enter a valid email address.';
    if(key==='minlength')return 'The value is too short.';
    if(key==='maxlength')return 'The value is too long.';
    if(key==='pattern')return 'Enter a value in the required format.';
    if(key==='min'||key==='max')return 'Enter a value within the allowed range.';
  }
  return 'Check the entered value.';
}
@Component({
  selector:'vq-form-field',changeDetection:ChangeDetectionStrategy.OnPush,
  imports:[VqIcon,VqTooltipDirective],
  encapsulation:ViewEncapsulation.None,
  host:{'[attr.data-density]':'density()','[attr.data-appearance]':'appearance()'},
  styles:[`
    vq-form-field{display:block;min-width:0;max-width:100%;font:inherit;color:inherit;--_vq-public-height:2.5rem;--_vq-public-padding:.625rem;--_vq-public-accent:var(--vq-accent,#5344ce);--_vq-public-error:var(--vq-error,light-dark(#a32125,#ff9b9b))}
    vq-form-field[data-density=compact]{--_vq-public-height:2rem;--_vq-public-padding:.5rem}
    vq-form-field[data-density=large]{--_vq-public-height:3rem;--_vq-public-padding:.875rem}
    vq-form-field>.vq-public-field{display:grid;gap:.25rem;min-width:0;max-width:100%}
    vq-form-field .vq-public-label{font-weight:600;font-size:.875rem;overflow-wrap:anywhere}
    vq-form-field .vq-public-frame{display:flex;align-items:center;gap:.25rem;border:1px solid var(--vq-border,light-dark(#767783,#777988));border-radius:var(--vq-radius,8px);min-height:var(--vq-control-height,var(--_vq-public-height));background:var(--vq-surface,Canvas);min-width:0;padding-inline:var(--_vq-public-padding)}
    vq-form-field[data-appearance=filled] .vq-public-frame{background:color-mix(in srgb,var(--vq-surface,Canvas) 93%,currentColor)}
    vq-form-field .vq-public-frame:focus-within{outline:2px solid var(--vq-focus,var(--_vq-public-accent));outline-offset:2px}
    vq-form-field .vq-public-frame[data-invalid=true]{border-color:var(--_vq-public-error)}
    vq-form-field .vq-public-frame[data-invalid=true]:focus-within{outline-color:var(--_vq-public-error)}
    vq-form-field .vq-public-frame[data-disabled=true]{opacity:.55}
    vq-form-field .vq-public-frame>input,vq-form-field .vq-public-frame>textarea,vq-form-field .vq-public-frame>select{flex:1 1 auto;min-width:0;width:100%;max-width:100%;font:inherit;color:inherit;background:transparent;border:0;padding:.375rem 0;outline:none;min-height:var(--_vq-public-height);box-sizing:border-box}
    vq-form-field .vq-public-frame>textarea{resize:vertical}
    vq-form-field .vq-public-frame>.vq-field-affix{display:inline-flex;align-items:center;flex:none}
    vq-form-field .vq-public-frame>.vq-field-affix:empty{display:none}
    vq-form-field .vq-public-help{background:none;border:0;color:inherit;min-width:24px;min-height:24px;cursor:pointer;padding:0;display:grid;place-items:center;font:inherit;flex:none}
    vq-form-field .vq-public-help:focus-visible{outline:2px solid var(--vq-focus,var(--_vq-public-accent));outline-offset:1px;border-radius:4px}
    vq-form-field .vq-public-status{flex:none;margin-inline:.125rem}
    vq-form-field .vq-public-error{color:var(--_vq-public-error)}
    vq-form-field .vq-public-warning{color:var(--vq-warning,light-dark(#8c5300,#ffcc89))}
    vq-form-field .vq-public-message{font-size:.8rem;overflow-wrap:anywhere;margin:0}
    vq-form-field .vq-public-visually-hidden{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  `],
  template:`<div class="vq-public-field">
    @if(label()){<label class="vq-public-label" [attr.for]="labelFor()">{{label()}}@if(requiredIndicator()){<span aria-hidden="true"> *</span>}</label>}
    <div class="vq-public-frame" [attr.data-invalid]="!!showError()" [attr.data-disabled]="effectiveDisabled()">
      <span class="vq-field-affix"><ng-content select="[vqPrefix]"/></span>
      <ng-content/>
      <span class="vq-field-affix"><ng-content select="[vqSuffix]"/></span>
      @if(helpText()){<button type="button" class="vq-public-help" [disabled]="effectiveDisabled()" [attr.aria-label]="'Help for '+(label()||'field')" [vqTooltip]="helpText()" [vqTooltipPosition]="helpPosition()"><vq-icon [name]="showError()?'error':warningText()?'warning':'info'" [decorative]="true" [class.vq-public-error]="!!showError()" [class.vq-public-warning]="!showError()&&!!warningText()"/></button>}
      @else if(showError()||warningText()){<vq-icon class="vq-public-status" [name]="showError()?'error':'warning'" [class.vq-public-error]="!!showError()" [class.vq-public-warning]="!showError()" [decorative]="true"/>}
    </div>
    @if(helpText()){<span [id]="prefix+'-help'" class="vq-public-visually-hidden">{{helpText()}}</span>}
    @if(showError()||hint()){<p [id]="prefix+'-message'" class="vq-public-message" [class.vq-public-error]="!!showError()" [attr.role]="showError()?'alert':null">{{showError()||hint()}}</p>}
    @if(warningText()){<p [id]="prefix+'-warning'" class="vq-public-message vq-public-warning" role="status">{{warningText()}}</p>}
    @if(effectivePending()){<p [id]="prefix+'-pending'" class="vq-public-message" role="status">{{pendingText()}}</p>}
  </div>`
})
export class VqFormField {
  label=input('');
  /** Manual target for a projected custom control with its own inputId. */
  controlId=input('');
  ariaDescribedBy=input('');
  hint=input('');
  errorText=input('');
  warningText=input('');
  helpText=input('');
  helpPosition=input<VqTooltipPosition>('top');
  required=input(false);
  invalid=input(false);
  /** Manual presentation state for a caller-owned custom editor only. */
  manualDisabled=input(false);
  pending=input(false);
  pendingText=input('Checking…');
  submitted=input(false);
  validationMode=input<'input'|'touched'|'submit'|'always'|'none'>('input');
  density=input<'compact'|'regular'|'large'>('regular');
  appearance=input<'outline'|'filled'>('outline');
  readonly prefix='vq-form-field-'+inject(APP_ID)+'-'+(++fieldSequence);
  private readonly destroy=inject(DestroyRef);
  private readonly container=inject(ControlContainer,{optional:true,skipSelf:true});
  private readonly fieldRef=contentChild<unknown,ElementRef<HTMLElement>>('vqField',{read:ElementRef});
  private readonly controlRef=contentChild<unknown,NgControl>('vqField',{read:NgControl});
  private readonly signalRef=contentChild<unknown,FormField<unknown>>('vqField',{read:FormField});
  private readonly nativeId=signal('');
  readonly labelFor=computed(()=>this.nativeId()||this.controlId()||this.prefix+'-input');
  private state=signal<FieldState>(pristine);
  private localDirty=signal(false);private localTouched=signal(false);private localSubmitted=signal(false);
  private legacyControl:AbstractControl|null=null;
  private legacyOwner:AbstractFormDirective|NgForm|null=null;
  private subscription?:Subscription;private ownerSubscription?:Subscription;
  private attached:NativeField|null=null;
  private ownedDescriptions=new Set<string>();
  private cleanupNative=()=>{};
  effectiveDisabled=computed(()=>nativeField(this.fieldRef()?.nativeElement) ? this.state().disabled||!!this.signalRef()?.state().disabled() : this.manualDisabled());
  requiredIndicator=computed(()=>this.required()||this.state().required||!!this.signalRef()?.state().required());
  effectivePending=computed(()=>!this.effectiveDisabled()&&(this.pending()||this.state().pending||!!this.signalRef()?.state().pending()));
  effectiveInvalid=computed(()=>!this.effectiveDisabled()&&(this.invalid()||this.state().invalid||!!this.signalRef()?.state().invalid()));
  showError=computed(()=>{
    if(!this.effectiveInvalid()||this.validationMode()==='none')return '';
    const sf=this.signalRef()?.state(),state=this.state(),mode=this.validationMode();
    const dirty=sf?.dirty()??state.dirty,touched=sf?.touched()??state.touched;
    if(!this.invalid()&&mode!=='always'&&!this.submitted()&&!this.localSubmitted()&&!(mode!=='submit'&&(touched||(mode==='input'&&dirty))))return '';
    const message=sf?.errors().find(error=>error.message)?.message;
    return this.errorText()||message||state.message||'Check the entered value.';
  });
  descriptionIds=computed(()=>[...new Set([...this.ariaDescribedBy().trim().split(/\s+/).filter(Boolean),this.helpText()?this.prefix+'-help':'',this.showError()||this.hint()?this.prefix+'-message':'',this.warningText()?this.prefix+'-warning':'',this.effectivePending()?this.prefix+'-pending':''].filter(Boolean))].join(' ')||null);
  constructor(){
    this.destroy.onDestroy(()=>{this.cleanupNative();this.subscription?.unsubscribe();this.ownerSubscription?.unsubscribe();});
    afterRenderEffect(()=>{
      const element=nativeField(this.fieldRef()?.nativeElement), descriptions=this.descriptionIds(), invalid=this.effectiveInvalid(), generated=this.controlId()||this.prefix+'-input';
      untracked(()=>{
        if(element!==this.attached)this.attach(element,generated);
        if(!element)return;
        this.nativeId.set(element.id||generated);
        if(!element.id)element.id=generated;
        const previous=(element.getAttribute('aria-describedby')||'').split(/\s+/).filter(id=>id&&!this.ownedDescriptions.has(id));
        const incoming=(descriptions??'').split(/\s+/).filter(Boolean);
        this.ownedDescriptions=new Set(incoming.filter(id=>!previous.includes(id)));
        const tokens=[...new Set([...previous,...incoming])];
        if(tokens.length)element.setAttribute('aria-describedby',tokens.join(' '));else element.removeAttribute('aria-describedby');
        if(invalid)element.setAttribute('aria-invalid','true');else element.removeAttribute('aria-invalid');
        this.sync();
      });
    });
  }
  ngDoCheck(){
    const current=this.signalRef()?null:this.controlRef()?.control??null;
    if(current!==this.legacyControl){
      this.subscription?.unsubscribe();this.legacyControl=current;
      this.subscription=current?.events.subscribe(()=>this.sync());
    }
    const directive=this.container?.formDirective;
    const owner=(directive instanceof AbstractFormDirective||directive instanceof NgForm)&&directive.control===current?.root?directive:null;
    if(owner!==this.legacyOwner){
      this.ownerSubscription?.unsubscribe();this.legacyOwner=owner;
      this.ownerSubscription=owner?.control?.events.subscribe(event=>{
        if(event instanceof FormSubmittedEvent)this.localSubmitted.set(owner.submitted);
        if(event instanceof FormResetEvent)queueMicrotask(()=>{if(!this.destroy.destroyed)this.localSubmitted.set(owner.submitted);});
      });
    }
    this.sync();
  }
  private attach(element:NativeField|null,id:string){
    this.cleanupNative();this.attached=element;this.ownedDescriptions.clear();
    this.localTouched.set(false);this.localDirty.set(false);this.localSubmitted.set(false);
    if(!element){this.nativeId.set('');return;}
    const originalId=element.id,originalDescription=element.getAttribute('aria-describedby'),originalInvalid=element.getAttribute('aria-invalid');
    if(!originalId)element.id=id;
    this.nativeId.set(element.id);
    const input=()=>{this.localDirty.set(true);this.sync();};
    const blur=()=>{this.localTouched.set(true);this.sync();};
    const submit=()=>{if(!this.legacyControl||this.legacyOwner){this.localSubmitted.set(true);this.sync();}};
    const reset=()=>queueMicrotask(()=>{if(!this.destroy.destroyed){this.localDirty.set(false);this.localTouched.set(false);this.localSubmitted.set(false);this.sync();}});
    const form=element.form;
    const observer=new MutationObserver(()=>this.sync());
    observer.observe(element,{attributes:true,attributeFilter:['disabled','required','pattern','type','min','max','step','minlength','maxlength','readonly']});
    // A native constraint failure prevents submit from even reaching the form.
    // Treat the browser's explicit validation attempt as submission for native
    // editors only; Angular owns its own validation and submit events.
    const invalid=()=>{if(form&&!this.legacyControl&&!this.signalRef()){this.localSubmitted.set(true);this.sync();}};
    element.addEventListener('invalid',invalid);
    element.addEventListener('input',input);element.addEventListener('change',input);element.addEventListener('blur',blur);
    form?.addEventListener('submit',submit);form?.addEventListener('reset',reset);
    this.cleanupNative=()=>{
      observer.disconnect();
      element.removeEventListener('invalid',invalid);element.removeEventListener('input',input);element.removeEventListener('change',input);element.removeEventListener('blur',blur);
      form?.removeEventListener('submit',submit);form?.removeEventListener('reset',reset);
      if(!originalId&&element.id===id)element.removeAttribute('id');
      if(originalDescription===null)element.removeAttribute('aria-describedby');else element.setAttribute('aria-describedby',originalDescription);
      if(originalInvalid===null)element.removeAttribute('aria-invalid');else element.setAttribute('aria-invalid',originalInvalid);
    };
  }
  private sync(){
    const element=this.attached,c=this.legacyControl;
    const next:FieldState=c?{invalid:c.invalid,dirty:c.dirty,touched:c.touched,pending:c.pending,disabled:c.disabled,required:c.hasValidator(Validators.required)||!!element?.required,message:angularMessage(c.errors)}:
      element?{invalid:!element.validity.valid,dirty:this.localDirty(),touched:this.localTouched(),pending:false,disabled:element.disabled,required:element.required,message:element.validationMessage}:pristine;
    if(this.legacyOwner)this.localSubmitted.set(this.legacyOwner.submitted);
    const previous=this.state();
    if(Object.keys(next).some(key=>next[key as keyof FieldState]!==previous[key as keyof FieldState]))this.state.set(next);
  }
}
