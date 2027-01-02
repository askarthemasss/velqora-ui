import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { VqPopover, VqPopconfirm } from 'velqora-ui';
import type { VqTooltipPosition } from 'velqora-ui';
@Component({
  selector:'test-popup',imports:[VqPopover,VqPopconfirm],
  template:`<main>
    <div id="directions">@for(direction of directions;track direction){<button type="button" (click)="side.set(direction)">{{direction}}</button>}</div>
    <button id="before" type="button">Outside</button>
    <div class="clip" [attr.dir]="rtl() ? 'rtl' : 'ltr'">
      <vq-popover trigger="Details" title="Project details" message="Additional project information" [position]="side()" [(visible)]="open" (dismissed)="reason.set($event)">
        <label for="note">Note</label><input id="note" value="draft"/><button id="save" type="button" (click)="saves.set(saves()+1)">Save</button>
        <button id="program-close" type="button" (click)="open.set(false)">Program close</button><vq-popover trigger="Nested" title="Nested details" message="Only this layer should dismiss"/>
      </vq-popover>
    </div>
    <vq-popconfirm trigger="Remove" title="Remove item?" message="You can cancel this action" [position]="side()" [(visible)]="confirmOpen"
      [danger]="true" [pending]="pending()" [confirmDisabled]="confirmDisabled()" [disabled]="disabled()" [closeOnConfirm]="!async()"
      [errorMessage]="error()" (confirmed)="confirmed()" (cancelled)="cancels.set(cancels()+1)" (dismissed)="reason.set($event)"/>
    <button id="toggle" type="button" (click)="open.set(!open())">Toggle popover</button>
    <button id="complete" type="button" (click)="pending.set(false);confirmOpen.set(false)">Complete</button>
    <button id="async" type="button" (click)="async.set(!async())">Change async</button>
    <button id="disable" type="button" (click)="disabled.set(!disabled())">Disable confirm</button>
    <button id="confirm-disabled" type="button" (click)="confirmDisabled.set(!confirmDisabled())">Disable action</button>
    <button id="rtl" type="button" (click)="rtl.set(!rtl())">Direction</button>
    <button id="modal" type="button" (click)="native.showModal()">Native modal</button>
    <dialog #native><vq-popover trigger="Within modal" title="Modal details"><button id="modal-action" type="button">Action</button></vq-popover><vq-popconfirm trigger="Within modal confirm" title="Modal confirmation" [closeOnConfirm]="false" [pending]="modalPending()" (confirmed)="modalPending.set(true)" [(visible)]="modalConfirmOpen"/><button id="finish-modal-confirm" type="button" (click)="modalPending.set(false);modalConfirmOpen.set(false)">Finish request</button><button id="modal-close" type="button" (click)="native.close()">Close modal</button></dialog>
    <div class="edge"><vq-popover trigger="Edge" title="Edge details" position="right" message="Clamped to the viewport edge"/></div>
    <output id="events">{{saves()}}/{{confirms()}}/{{cancels()}}/{{reason()}}</output>
  </main>`
})
class Fixture {
  directions: VqTooltipPosition[]=['top','bottom','left','right','start','end'];
  side=signal<VqTooltipPosition>('bottom'); rtl=signal(false);
  open=signal(false);confirmOpen=signal(false);modalPending=signal(false);modalConfirmOpen=signal(false);pending=signal(false);async=signal(false);confirmDisabled=signal(false);disabled=signal(false);
  saves=signal(0);confirms=signal(0);cancels=signal(0);reason=signal('');error=signal('');
  confirmed(){this.confirms.set(this.confirms()+1);if(this.async())this.pending.set(true);}
}
bootstrapApplication(Fixture);
