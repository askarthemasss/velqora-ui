import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { VqDialog,VqDrawer,VqBottomSheet,VqPopover,VqSnackBar } from 'velqora-ui';
@Component({
  selector:'test-modal',imports:[VqDialog,VqDrawer,VqBottomSheet,VqPopover,VqSnackBar],
  template:`<main [attr.dir]="rtl()?'rtl':'ltr'">
    <button id="rtl" type="button" (click)="rtl.set(!rtl())">Toggle direction</button>
    <button id="dialog-open" type="button" (click)="dialog.set(true)">External dialog</button>
    <vq-dialog id="dialog" title="Controlled dialog" [showTrigger]="false" [(visible)]="dialog" [pending]="pendingDialog()"
      [closeOnConfirm]="false" confirmLabel="Submit dialog" [backdropCloses]="true"
      (opened)="opened('dialog')" (closed)="closed('dialog')" (confirmed)="submitDialog()">
      <input aria-label="Dialog content" value="draft" autofocus/>
      <form method="dialog"><button type="submit" class="native-close">Native close</button></form>
      <form method="get"><button type="submit" formmethod="dialog" class="native-override">Native override</button></form>
      <form method="get" (submit)="$event.preventDefault();increment('ordinary-submit')"><button type="submit" class="ordinary-submit">Ordinary submit</button></form>
      <button id="dialog-finish" (click)="pendingDialog.set(false);dialog.set(false)">Finish dialog</button>
      <vq-drawer trigger="Nested drawer" title="Nested drawer">
        <vq-popover trigger="Nested popover" title="Nested popup" message="Details"/>
      </vq-drawer>
    </vq-dialog>
    <button id="drawer-open" type="button" (click)="drawer.set(true)">External drawer</button>
    <vq-drawer id="drawer" title="Controlled drawer" width="20rem" [showTrigger]="false" [(visible)]="drawer" [side]="side()" [showFooter]="true" confirmLabel="Approve" [closeOnConfirm]="false"
      [pending]="pendingDrawer()" (opened)="opened('drawer')" (closed)="closed('drawer')" (confirmed)="submitDrawer()">
      <form method="dialog"><button type="submit" class="native-close">Native close</button></form>
      <form method="get"><button type="submit" formmethod="dialog" class="native-override">Native override</button></form>
      <form method="get" (submit)="$event.preventDefault();increment('ordinary-submit')"><button type="submit" class="ordinary-submit">Ordinary submit</button></form>
      <button id="drawer-finish" type="button" (click)="pendingDrawer.set(false);drawer.set(false)">Finish drawer</button>
      <p>Drawer content</p>
    </vq-drawer>
    <button id="sheet-open" type="button" (click)="sheet.set(true)">External sheet</button>
    <vq-bottom-sheet id="sheet" title="Controlled bottom sheet" [showTrigger]="false" [(visible)]="sheet" width="26rem" maxHeight="70dvh" [showFooter]="true"
      confirmLabel="Approve sheet" [closeOnConfirm]="false" [pending]="pendingSheet()" (opened)="opened('sheet')" (closed)="closed('sheet')" (confirmed)="submitSheet()">
      <p>Sheet content</p><form method="dialog"><button type="submit" class="native-close">Native close</button></form>
      <form method="get"><button type="submit" formmethod="dialog" class="native-override">Native override</button></form>
      <form method="get" (submit)="$event.preventDefault();increment('ordinary-submit')"><button type="submit" class="ordinary-submit">Ordinary submit</button></form>
      <button id="sheet-finish" type="button" (click)="pendingSheet.set(false);sheet.set(false)">Finish sheet</button>
      <div class="long">Long content should scroll.</div>
    </vq-bottom-sheet>
    <button id="drawer-side" type="button" (click)="side.set(side()==='start'?'end':'start')">Drawer side</button>
    <button id="resume-legacy" type="button" (click)="pendingLegacy.set(false)">Finish queued work</button>
    <vq-dialog id="legacy" [pending]="pendingLegacy()" trigger="Legacy trigger" title="Legacy dialog" confirmLabel="Legacy confirm" (opened)="opened('legacy')" (closed)="closed('legacy')" (confirmed)="increment('legacy-confirm')">Legacy content</vq-dialog>
    <vq-drawer id="legacy-drawer" [pending]="pendingLegacy()" trigger="Legacy drawer" title="Legacy drawer" (opened)="opened('legacy-drawer')" (closed)="closed('legacy-drawer')">Legacy drawer content</vq-drawer>
    <vq-bottom-sheet id="legacy-sheet" [pending]="pendingLegacy()" trigger="Sheet trigger" title="Uncontrolled bottom sheet" (opened)="opened('legacy-sheet')" (closed)="closed('legacy-sheet')">Sheet content</vq-bottom-sheet>
    <vq-dialog id="notice-dialog" trigger="Open notice dialog" title="Notice dialog">
      <button id="notice-open" type="button" (click)="notice.set(true)">Notify</button>
      <vq-snack-bar id="modal-snack" action="Undo" message="Saved" [duration]="0" [(open)]="notice"/>
    </vq-dialog>
    <button id="outside" type="button">Outside</button>
    <output id="events">{{read()}}</output>
    <output id="states">{{dialog()}}/{{drawer()}}/{{sheet()}}</output>
  </main>`
})
class Fixture {
  pendingLegacy=signal(true);notice=signal(false);rtl=signal(false);side=signal<'start'|'end'>('end');
  dialog=signal(false);drawer=signal(false);sheet=signal(false);
  pendingDialog=signal(false);pendingDrawer=signal(false);pendingSheet=signal(false);
  events=signal<Record<string,number>>({});
  read(){return JSON.stringify(this.events());}
  increment(key:string){this.events.update(v=>({...v,[key]:(v[key]||0)+1}));}
  opened(key:string){this.increment(key+'-open');}
  closed(key:string){this.increment(key+'-close');}
  submitDialog(){this.increment('dialog-confirm');this.pendingDialog.set(true);}
  submitDrawer(){this.increment('drawer-confirm');this.pendingDrawer.set(true);}
  submitSheet(){this.increment('sheet-confirm');this.pendingSheet.set(true);}
}
bootstrapApplication(Fixture);
