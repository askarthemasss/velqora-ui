import { inject, Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  VqButton, VqAccordion, VqTable, VqDialog, VqPagination, VqCard, VqBadge, VqIcon, VqSort,
  VqAlert, VqProgress, VqMeter, VqSpinner, VqDivider, VqKbd, VqBreadcrumb,
  VqTooltip,VqTooltipDirective, VqTabs, VqStepper, VqSnackBar,
  type VqTableRow, type VqSortState, type VqStep, type VqPanel,
  VqIconRegistry,
} from 'velqora-ui';

@Component({
  selector: 'test-surface',
  imports: [
    VqButton, VqAccordion, VqTable, VqDialog, VqPagination, VqCard, VqBadge, VqIcon, VqSort,
    VqAlert, VqProgress, VqMeter, VqSpinner, VqDivider, VqKbd, VqBreadcrumb,
    VqTooltip,VqTooltipDirective, VqTabs, VqStepper, VqSnackBar,
  ],
  styles: [':host{display:grid;gap:20px;max-width:100%;font:16px system-ui}'],
  template: `
    <vq-button id="link-button" href="#button-destination" iconName="forward" iconPosition="end" (pressed)="linkEvents.update(n=>n+1)">Open target</vq-button>
    <div id="button-destination">Destination</div><output id="link-events">{{linkEvents()}}</output>
    <vq-button id="unsafe-link" href="javascript:alert(1)" (pressed)="linkEvents.update(n=>n+1)">Unsafe</vq-button>
    <vq-button id="disabled-link" href="#button-destination" [busy]="true" (pressed)="linkEvents.update(n=>n+1)">Busy link</vq-button>
    <vq-button id="fab-button" presentation="mini-fab" iconName="plus" [iconOnly]="true" tooltip="Add item" tooltipPosition="right" (pressed)="fabEvents.update(n=>n+1)" />
    <output id="fab-events">{{fabEvents()}}</output>
    <form (submit)="$event.preventDefault();nativeSubmit.update(n=>n+1)"><input value="default"/><vq-button id="submit-button" type="submit">Submit</vq-button><vq-button id="reset-button" type="reset">Reset</vq-button></form><output id="native-submit">{{nativeSubmit()}}</output>
    <vq-button id="button" label="Save" icon="✓" tooltip="Save settings" width="140px" height="48px" tone="#123456"
      style="--vq-button-radius:4px" (pressed)="buttonEvents.update(n=>n+1)"/>
    <output id="button-events">{{buttonEvents()}}</output>
    <vq-button id="invalid-tone" label="Reject image" tone="url(data:image/gif;base64,R0lGODlhAQABAAAAACw=)"/>
    <vq-button id="variable-tone" label="Color token only" tone="var(--not-a-color)" style="--not-a-color:url(data:image/gif;base64,R0lGODlhAQABAAAAACw=)"/>
    <vq-accordion id="accordion" ariaLabel="More details" icon="⌄" [(open)]="expanded"><b vqSummary>Details</b>Body</vq-accordion>
    <output id="expanded">{{expanded()}}</output>
    <ng-template #amount let-value="value" let-row><b class="amount">{{row.id}}:{{value}}</b></ng-template>
    <vq-table id="table" ariaLabel="Orders" [columns]="['name','amount']" [headings]="{name:'Customer',amount:'Price'}"
      [rows]="rows" [searchable]="true" searchPlaceholder="Find customer" searchLabel="Search orders"
      [sortableColumns]="['name']" [cellText]="format" [cellTemplates]="{amount}" [pageSize]="2" [showRowCount]="false"
      (sortChanged)="sort.set($event.column+':'+$event.direction)"/>
    <output id="sort">{{sort()}}</output>
    <vq-table id="numeric-table" [columns]="['amount']" [rows]="numericRows"/>
    <vq-table id="natural-table" [columns]="['name']" [rows]="naturalRows"/>
    <vq-dialog id="dialog" trigger="" triggerAriaLabel="Edit" triggerIcon="✎" ariaLabel="Edit settings" closeLabel="Exit" closeIcon="✕" [showFooter]="false" [showClose]="false" [escapeCloses]="false" [backdropCloses]="true" (closed)="closed.update(n=>n+1)">
      <b vqTrigger>Open</b><b vqHeader>Custom header</b>Dialog body
    </vq-dialog><output id="closed">{{closed()}}</output>
    <vq-pagination id="pagination" [pages]="10" [(page)]="page" [windowSize]="5" label="Results pages" pageLabel="Result page"
      [showFirstLast]="false" [showPageSize]="false" [showSummary]="false" nextIcon="→" backIcon="←"/>
    <output id="page">{{page()}}</output>
    <vq-pagination id="rtl-pagination" dir="rtl" [pages]="10" [(page)]="rtlPage" [showPageSize]="false"/>
    <output id="rtl-page">{{rtlPage()}}</output>
    <table id="sort-headers"><thead><tr>
      <th scope="col" id="first-header"><vq-sort column="name" label="Name" [(state)]="sharedSort"/></th>
      <th scope="col" id="second-header"><vq-sort column="amount" label="Amount" start="descending" [disableClear]="true" [(state)]="sharedSort"/></th>
      <th scope="col" id="disabled-header"><vq-sort column="status" label="Status" [disabled]="true" [(state)]="sharedSort"/></th>
    </tr></thead></table>
    <output id="shared-sort">{{sharedSort()?.column}}|{{sharedSort()?.direction}}</output>
    <button id="set-sort" (click)="sharedSort.set({column:'name',direction:'descending'})">Write sort state</button>
    <vq-icon id="named-icon" name="check" label="Completion" size="24px" color="#6241ba" [strokeWidth]="2.5"/>
    <vq-icon id="mirrored-icon" name="back" label="Go back" dir="rtl"/>
    <vq-icon id="custom-icon" name="app-diamond" label="Premium"/>
    <vq-icon id="decorative-icon" name="download" label="Ignored label" [decorative]="true"/>
    <button id="register-icon" (click)="register()">Register local icon</button>
    <output id="icon-rejected">{{rejectedIcon()}}</output>
    <vq-card id="card"><b vqHeader>Projected title</b>Card contents<b vqFooter>Footer</b></vq-card>
    <vq-badge id="badge" label="Active" icon="●" tooltip="Current status" style="--vq-badge-radius:6px"/>
    <vq-alert id="alert" severity="warning" icon="!" [dismissible]="true" dismissLabel="Close warning" dismissIcon="×" action="Retry"
      (dismissed)="dismissed.update(n=>n+1)" (actionPressed)="actioned.update(n=>n+1)">Review required</vq-alert>
    <output id="alert-events">{{dismissed()}}:{{actioned()}}</output>
    <vq-badge id="count-badge" mode="count" [count]="badgeCount()" [maxCount]="99" ariaLabel="125 unread"><button #vqBadgeTarget [attr.aria-describedby]="badgeDescription()">Inbox</button></vq-badge>
    <span id="existing-badge-description" hidden>Messages</span><span id="next-badge-description" hidden>Updates</span><button id="change-badge-desc" (click)="badgeDescription.set('next-badge-description')">Change description</button><button id="hide-badge" (click)="badgeCount.set(0)">Hide badge</button><vq-badge id="dot-badge" mode="dot" position="bottom-start"><button>Activity</button></vq-badge>
    <vq-badge id="zero-badge" mode="count" [count]="0"><button>Zero</button></vq-badge>
    <vq-progress id="circular" variant="circular" ariaLabel="Circular" [value]="36" [maximum]="60" size="64px" valueText="Thirty-six" />
    <vq-progress id="buffer" mode="buffer" [value]="40" [bufferValue]="80" />
    <vq-progress id="query" mode="query" [value]="10" />
    <vq-progress id="invalid-progress" [maximum]="0" [value]="150" />
    <vq-progress id="progress" ariaLabel="Upload status" [value]="30" valueText="3 of 10" style="--vq-track-height:12px"/>
    <vq-meter id="meter" ariaLabel="CPU usage" [value]="25" valueText="Quarter full" [showScale]="false"/>
    <vq-spinner id="spinner" [decorative]="true" tone="#123456"/><vq-spinner id="spinner-default"/>
    <vq-divider id="divider" orientation="vertical" tone="#123456" [weight]="2" style="--vq-divider-length:20px"/>
    <vq-kbd id="kbd" label="Ctrl" description="Control key"/>
    <vq-breadcrumb id="breadcrumb" [items]="crumbs" separator="/" (itemPressed)="$event.event.preventDefault(); crumb.set($event.item.label)" />
    <output id="crumb">{{crumb()}}</output>
    <vq-tooltip id="tooltip" text="More information" icon="?" ariaLabel="Help" position="bottom"/>
    @if (showEdgeTip()) {
      <div style="position:fixed;top:2px;right:2px;width:78px;height:42px;overflow:hidden;z-index:2">
        <vq-tooltip id="edge-tooltip" icon="?" text="A long tooltip near the corner must remain entirely visible" ariaLabel="Edge help"/>
      </div>
    }
    <button id="remove-edge-tooltip" (click)="showEdgeTip.set(false)">Remove corner help</button>
    <vq-dialog id="tooltip-dialog" trigger="Open tooltip dialog" title="Tooltips in a dialog">
      <vq-tooltip id="inner-tooltip" icon="?" text="Focus-sensitive help" ariaLabel="Dialog help"/>
    </vq-dialog>
    <div style="position:fixed;top:42%;left:45%;width:90px;z-index:20">
      <vq-tooltip id="direction-component" [position]="tooltipSide()" text="Side details">Side help</vq-tooltip>
      <button id="direction-directive" type="button" vqTooltip="Direction details" [vqTooltipPosition]="tooltipSide()">More</button>
    </div>
    <button id="tooltip-top" (click)="tooltipSide.set('top')">Top</button>
    <button id="tooltip-bottom" (click)="tooltipSide.set('bottom')">Bottom</button>
    <button id="tooltip-left" (click)="tooltipSide.set('left')">Left</button>
    <button id="tooltip-right" (click)="tooltipSide.set('right')">Right</button>
    <button id="tooltip-start" (click)="tooltipSide.set('start')">Start</button>
    <button id="tooltip-end" (click)="tooltipSide.set('end')">End</button>
    <vq-tooltip id="tooltip-disabled" text="Unavailable" [disabled]="true">Disabled help</vq-tooltip>
    <vq-tabs id="tabs" orientation="vertical" [items]="panels" [(selected)]="tab"/>
    <output id="tab">{{tab()}}</output>
    <vq-tabs id="rtl-tabs" dir="rtl" [items]="rtlPanels" [(selected)]="rtlTab"/>
    <output id="rtl-tab">{{rtlTab()}}</output>
    <vq-tabs id="key-tabs" selectionMode="id" activation="manual" [(selectedId)]="keyId" [items]="keyTabs()" (closeRequested)="closeKeyTab($event)"/>
    <button id="reorder-tabs" (click)="keyTabs.update(items=>[items[2],items[0],items[1]])">Reorder tabs</button><output id="key-tab-model">{{keyId()}}</output>
    <vq-stepper id="stepper" [items]="panels" [showNumbers]="false" [showNavigation]="false" [linear]="false" [(step)]="step"/>
    <vq-stepper #validatedStepper id="validated-stepper" orientation="vertical" [items]="validatedSteps()" [(step)]="validatedStep" (finished)="stepFinishes.update(n=>n+1)"/>
    <button id="validate-step" (click)="validateStep()">Validate</button>
    <button id="invalidate-prior" (click)="invalidatePrior()">Invalidate prior</button><button id="reset-stepper" (click)="validatedStepper.reset()">Reset stepper</button>
    <button id="pend-step" (click)="pendStep()">Toggle pending</button>
    <output id="validated-step">{{validatedStep()}}|{{stepFinishes()}}</output>
    <output id="step">{{step()}}</output>
    <button id="snack-open" (click)="snack.set(true)">Open notification</button>
    <vq-snack-bar id="snack" [(open)]="snack" message="Saved" [duration]="0" dismissLabel="Close notice" dismissIcon="✕" (dismissed)="snackEvents.update(v=>v+1)"/>
    <output id="snack-events">{{snackEvents()}}</output>
    <button id="rtl-snack-open" (click)="rtlSnack.set(true)">Open RTL notification</button>
    <vq-snack-bar id="rtl-snack" dir="rtl" [(open)]="rtlSnack" message="Notification with an action" action="Undo" [duration]="0"/>
  `,
})
class SurfaceTest {
  linkEvents=signal(0);fabEvents=signal(0);nativeSubmit=signal(0);
  badgeCount=signal(125);badgeDescription=signal("existing-badge-description");
  sharedSort=signal<VqSortState|null>(null);
  private registry=inject(VqIconRegistry);
  rejectedIcon=signal(false);
  register(){
    this.registry.register('app-diamond',{paths:['M12 3L21 12 12 21 3 12z'],filled:true});
    this.rejectedIcon.set(!this.registry.register('app-diamond',{paths:['<script>bad</script>']}));
  }

  rtlPage=signal(4);
  buttonEvents = signal(0);
  expanded = signal(false);
  rows: readonly VqTableRow[] = [{id:'2',name:'Bob',amount:20},{id:'1',name:'Alice',amount:10}];
  numericRows: readonly VqTableRow[] = Object.freeze([
    {id:'a',amount:-2},{id:'b',amount:-12},{id:'c',amount:1.2},{id:'d',amount:1.11},{id:'e',amount:1.03},{id:'f',amount:0},{id:'g',amount:null},
  ]);
  naturalRows: readonly VqTableRow[] = Object.freeze([{id:'a',name:'Item 10'},{id:'b',name:'Item 2'}]);
  format = (value: unknown) => String(value).toUpperCase();
  sort = signal('');
  closed = signal(0);
  page = signal(4);
  dismissed = signal(0);
  actioned = signal(0);
  crumbs = [{label:'Projects',href:'#projects',icon:'⌂',tooltip:'Project list'},{label:'Settings'}];
  crumb = signal('');
  panels = [{label:'One',content:'First content',icon:'★',tooltip:'First section'},{label:'Two',content:'Second content'}];
  showEdgeTip = signal(true);
  tooltipSide = signal<"top"|"bottom"|"left"|"right"|"start"|"end">("top");
  keyId=signal<string|null>('b');
  keyTabs=signal<VqPanel[]>([{id:'a',label:'Alpha',content:'Alpha content'},{id:'b',label:'Beta',content:'Beta content'},{id:'c',label:'Gamma',content:'Gamma content',closable:true}]);
  closeKeyTab(item:VqPanel){this.keyTabs.update(items=>items.filter(tab=>tab.id!==item.id));}
  tab = signal(0);
  rtlPanels = [{label:'First',content:'First'},{label:'Unavailable',content:'Disabled',disabled:true},{label:'Second',content:'Second'},{label:'Third',content:'Third'}];
  rtlTab = signal(0);
  validatedSteps=signal<VqStep[]>([{id:'a',label:'Account',content:'Required details',valid:false,pending:false},{id:'b',label:'Optional preferences',content:'May skip',optional:true,valid:false},{id:'c',label:'Review',content:'Final review',valid:true}]);
  validatedStep=signal(0);stepFinishes=signal(0);
  validateStep(){this.validatedSteps.update(items=>items.map((item,i)=>i===0?{...item,valid:true}:item));}
  invalidatePrior(){this.validatedSteps.update(items=>items.map((item,i)=>i===0?{...item,valid:false}:item));}
  pendStep(){this.validatedSteps.update(items=>items.map((item,i)=>i===0?{...item,pending:!item.pending}:item));}
  step = signal(0);
  snack = signal(false);
  snackEvents = signal(0);
  rtlSnack = signal(false);
}
bootstrapApplication(SurfaceTest).catch(console.error);
