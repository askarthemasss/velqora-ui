import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { VqCalendar, type VqCalendarRange } from '../../lib/calendar';
@Component({
 selector:'test-calendar',
 imports:[VqCalendar],
 styles:[`:host{display:block;max-width:100%;font:16px system-ui;color:CanvasText;background:Canvas;color-scheme:light dark} section{margin:8px 0} .narrow{max-width:100%;width:300px} output{display:block}`],
 template:`
  <button id="before">Before calendar</button>
  <vq-calendar id="calendar" ariaLabel="Appointment dates" [(value)]="value" [(activeMonth)]="month"
    locale="en-GB" min="2024-01-10" max="2025-03-15" [disabledDate]="blocked" [disabled]="disabled()"
    (dateSelected)="events.update(n=>n+1)" (panelChanged)="panel.update(n=>n+1)"/>
  <button id="after">After calendar</button>
  <output id="value">{{value()}}</output><output id="month">{{month()}}</output><output id="events">{{events()}}</output><output id="panel">{{panel()}}</output>
  <button id="disable" (click)="disabled.set(!disabled())">Toggle disabled</button>
  <vq-calendar id="range" ariaLabel="Stay dates" selectionMode="range" [(range)]="range" activeMonth="2024-02" [disabledDate]="blocked" [disabledRange]="blockedRange"
    (rangeRejected)="rejected.update(n=>n+1)" [firstDayOfWeek]="1" [showAdjacentDays]="false"/>
  <output id="range-value">{{range().start}}|{{range().end}}</output><output id="rejected">{{rejected()}}</output>
  <div dir="rtl" class="narrow"><vq-calendar id="rtl" ariaLabel="RTL calendar" locale="ar-SA" activeMonth="2024-02" value="2024-02-20"/></div>
  <vq-calendar id="custom" ariaLabel="Custom calendar" [cellTemplate]="custom" activeMonth="2024-02" view="year" [firstDayOfWeek]="3" />
  <ng-template #custom let-label="label" let-view="view"><strong>{{label}}</strong><small>{{view}}</small></ng-template>
 `
})
class CalendarTest {
 value=signal('2024-02-29');month=signal('2024-02');range=signal<VqCalendarRange>({start:'',end:''});events=signal(0);panel=signal(0);rejected=signal(0);disabled=signal(false);
 blocked=(date:string)=>date==='2024-02-15';
 blockedRange=(range:VqCalendarRange)=>range.start<='2024-02-15'&&range.end>='2024-02-15';
}
bootstrapApplication(CalendarTest).catch(console.error);
