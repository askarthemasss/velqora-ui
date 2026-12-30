import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { VqSkeleton, VqEmpty, VqTooltipDirective } from 'velqora-ui';
@Component({
  selector:'test-enterprise',
  imports:[VqSkeleton,VqEmpty,VqTooltipDirective],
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
    <div dir="rtl"><button id="rtl" vqTooltip="RTL logical start" vqTooltipPosition="start">Help</button></div>
  `
})
class EnterpriseTest{
  calls=signal(0);disabled=signal(false);parentEscape=signal(0);
  tip=signal('Download all customer rows');
  descriptionId=signal('prior-description');
  showTrigger=signal(true);
}
bootstrapApplication(EnterpriseTest).catch(console.error);
