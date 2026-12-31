import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { VqSkeleton, VqEmpty, VqTooltipDirective, VqMenu, VqDrawer, VqSegmented, VqChips } from 'velqora-ui';
@Component({
  selector:'test-enterprise',
  imports:[VqSkeleton,VqEmpty,VqTooltipDirective,VqMenu,VqDrawer,VqSegmented,VqChips,ReactiveFormsModule,FormField],
  styles:[':host{display:block;font:16px system-ui;max-width:100%;overflow-wrap:anywhere} section{margin:12px 0} #near-edge{position:fixed;inset-inline-end:4px;top:1px} #scroll-area{overflow:hidden;max-width:150px;height:36px;transform:translateZ(0)} #tip{margin:2px;border:1px solid;padding:5px}'],
  template:`
    <vq-skeleton id="skeleton" [lines]="4" label="Loading customers" width="260px" height="12px" radius="3px" tone="#789abc" controlClass="custom-skeleton"/>
    <vq-skeleton id="circle" shape="circle" width="42px" [decorative]="true" [animated]="false"/>
    <vq-skeleton id="clamped" [lines]="10000" [decorative]="true" [animated]="false"/>
    <vq-skeleton id="unsafe" tone="url(data:image/gif;base64,R0lGODlhAQABAAAAACw=)" width="100%;background:red"/>
    <vq-empty id="empty" heading="No invoices" description="Create one" actionLabel="Create" (actionPressed)="calls.update(n=>n+1)" [actionDisabled]="disabled()"/>
    <output id="calls">{{calls()}}</output><button id="disable" (click)="disabled.set(!disabled())">Toggle disabled</button>
    <vq-empty id="projection" icon="" heading="" ariaLabel="Empty results" align="start">
      <span vqEmptyIcon aria-hidden="true">★</span><p>Custom body</p>
    </vq-empty>
    <div id="prior-description">Existing description</div>
    <div id="replacement-description">Replacement description</div>
    <div id="scroll-area">
      @if(showTrigger()){
        <button id="tip" [vqTooltip]="tip()" [vqTooltipDisabled]="disabled()" vqTooltipPosition="bottom"
          [attr.aria-describedby]="descriptionId()" style="--vq-tooltip-bg:#123456;--vq-tooltip-text:#fff">Export</button>
      }
    </div>
    <button id="text" (click)="tip.set('&lt;img src=x onerror=alert(1)&gt;')">Replace tooltip</button>
    <button id="description" (click)="descriptionId.set('replacement-description')">Replace description</button>
    <button id="remove" (click)="showTrigger.set(false)">Remove trigger</button>
    <button id="near-edge" vqTooltip="Very long tooltip for viewport overflow checks; repeat repeated repeated repeated repeated repeated repeated repeated repeated repeated repeated repeated repeated" vqTooltipPosition="top">Edge</button>
    <button id="open-modal" (click)="modal.showModal()">Open modal</button>
    <dialog #modal id="modal" aria-label="Modal">
      <button id="inner-tip" vqTooltip="Description in modal">Action</button>
      <button id="inner-other">Other action</button>
    </dialog>
    <section (keydown.escape)="parentEscape.update(n=>n+1); $event.preventDefault()">
      <button id="nested-tip" vqTooltip="Description in nested picker">Action in picker</button>
    </section><output id="parent-escapes">{{parentEscape()}}</output>
    <vq-menu id="unnamed-menu" ariaLabel="Explicit commands" label="" [items]="menuItems"/>
    <section id="menu-clipped" style="overflow:hidden;max-width:130px;transform:translateZ(0)">
      <vq-menu id="menu" [items]="menuItems" (action)="command.set($event)" [disabled]="disabled()" />
      <button id="after-menu">Following control</button>
    </section><output id="command">{{command()}}</output>
    <vq-drawer id="drawer" title="Deployment details" trigger="Open details" (closed)="drawerClosed.update(n=>n+1)"><button id="sheet-action">Inspect</button></vq-drawer>
    <output id="drawer-closed">{{drawerClosed()}}</output>
    <div dir="rtl" style="display:flex;justify-content:start"><vq-menu id="rtl-menu" label="RTL actions" [items]="menuItems"/></div>
    <div dir="rtl"><vq-drawer id="rtl-drawer" title="RTL details" trigger="Open RTL" side="start">Details</vq-drawer></div>
    <vq-segmented id="segment" label="Environment" [options]="menuItems" [(value)]="environment" [required]="true" hint="Choose environment"/>
    <vq-segmented id="segment-two" label="Other" [options]="menuItems" value="edit"/>
    <output id="environment">{{environment()}}</output>
    <vq-chips #chips id="chips" label="Tags" [(value)]="tags" [maxTags]="2" [maxTagLength]="20" hint="Enter to commit" [disabled]="tagsDisabled()" [readOnly]="tagsReadonly()"/>
    <button id="toggle-chip-disabled" (click)="tagsDisabled.set(!tagsDisabled())">Toggle tags disabled</button>
    <button id="toggle-chip-readonly" (click)="tagsReadonly.set(!tagsReadonly())">Toggle tags readonly</button>
    <button id="reset-direct-chips" (click)="chips.reset()">Reset direct chip editor</button>
    <vq-chips id="signal-chips" label="Signal tags" [formField]="chipFields.tags"/>
    <button id="reset-signal-chips" (click)="chipFields.tags().reset()">Reset Signal chip editor</button>
    <vq-chips id="reactive-chips" label="Reactive tags" [formControl]="reactiveTags"/>
    <button id="reset-reactive-chips" (click)="reactiveTags.reset(['Angular'])">Reset Reactive chip editor</button>
    <output id="tags">{{tags().join('|')}}</output>
    <button id="skip-chips-before">Before excluded chip editor</button>
    <vq-chips id="skip-chips" label="Excluded tags" tabindex="-1" [value]="excludedTags" helpText="Enter a tag"/>
    <button id="skip-chips-after">After excluded chip editor</button>
    <vq-chips id="bound-tab-chips" label="Bound tab index tags" [tabIndex]="chipTab()" [value]="excludedTags" helpText="Enter a tag"/>
    <button id="toggle-chip-tab" (click)="chipTab.update(n=>n===-1?0:-1)">Toggle chip tab index</button>
    <div dir="rtl"><button id="rtl" vqTooltip="RTL logical start" vqTooltipPosition="start">Help</button></div>
  `
})
class EnterpriseTest{
  excludedTags=['Angular','TypeScript'];chipTab=signal(-1);
  tagsDisabled=signal(false);tagsReadonly=signal(false);chipFields=form(signal({tags:['Angular']}));reactiveTags=new FormControl<string[]>(['Angular'],{nonNullable:true});
  drawerClosed=signal(0);environment=signal('edit');tags=signal(['Angular']);command=signal('');menuItems=[{id:'edit',label:'Edit'},{id:'delete',label:'Delete',disabled:true},{id:'archive',label:'Archive',icon:'A'}];calls=signal(0);disabled=signal(false);parentEscape=signal(0);
  tip=signal('Download all customer rows');
  descriptionId=signal('prior-description');
  showTrigger=signal(true);
}
bootstrapApplication(EnterpriseTest).catch(console.error);
