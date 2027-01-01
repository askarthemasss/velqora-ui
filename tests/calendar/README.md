# Standalone calendar and range selection

Original behavior implementation, referencing [Angular Material calendar/datepicker](https://material.angular.dev/components/datepicker/overview), [Material Calendar source](https://github.com/angular/components/blob/main/src/material/datepicker/calendar.ts), [NG-ZORRO calendar documentation](https://ng.ant.design/components/calendar/en), and [NG-ZORRO Calendar source](https://github.com/NG-ZORRO/ng-zorro-antd/blob/master/components/calendar/calendar.component.ts).

## Single date and displayed month
```ts
import { Component, signal } from '@angular/core';
import { VqCalendar } from 'velqora-ui';
@Component({
  selector: 'app-calendar-example',
  imports: [VqCalendar],
  template: `<vq-calendar ariaLabel="Appointments" locale="en-GB"
    [(value)]="date" [(activeMonth)]="month"
    min="2024-01-01" max="2025-12-31"/>`,
})
export class CalendarExample {
  date = signal('2024-02-29');
  month = signal('2024-02');
}
```

Values are Gregorian civil dates (YYYY-MM-DD) and panel month values are YYYY-MM. No call converts the date value to a timezone or serializes a UTC timestamp. UTC date arithmetic is an internal representation of calendar fields only; **Today** uses the browser's local calendar date. With no explicit activeMonth, the initial panel follows the selected date or today. Month navigation updates activeMonth, not the value; selecting a day updates value and emits dateSelected. External model writes do not emit user action events.

## Range selection
```ts
import { Component, signal } from '@angular/core';
import { VqCalendar, VqCalendarRange } from 'velqora-ui';
@Component({
  selector: 'app-range-example',
  imports: [VqCalendar],
  template: `
    <vq-calendar selectionMode="range" ariaLabel="Stay dates"
      [(range)]="stay" activeMonth="2024-02"
      [disabledDate]="unavailable" [disabledRange]="crossesUnavailable" />
  `,
})
export class RangeExample {
  stay = signal<VqCalendarRange>({start:'',end:''});
  unavailable = (date:string) => date === '2024-02-15';
  crossesUnavailable = (range:VqCalendarRange) =>
    range.start <= '2024-02-15' && range.end >= '2024-02-15';
}
```

First selection starts a range; the second selects the end, sorting endpoints if picked in reverse order. Selecting another date after a completed range starts a new range. Range values emit on the first selection, completion, or Clear. Dates outside min/max or rejected by disabledDate cannot be chosen. disabledDate governs endpoints; define disabledRange if application rules forbid an unavailable interior day, minimum/maximum trip duration, etc. A rejected range emits rangeRejected, displays an accessible rejection message and retains its pending start. Preview does not set aria-selected.

## Other settings, navigation and templates

The three views are month (day grid), year (months), and multi-year (12-year page). Select a year, then a month, then a day. The period heading jumps to the year chooser and back to days. Previous/next navigates the active period and honors min/max. Locale controls Gregorian localized month/day/year labels, compact weekday headings and first weekday (Intl.Locale week info when available; regional fallback otherwise); firstDayOfWeek explicitly overrides it, with 0 Sunday through 6 Saturday. RTL mirrors horizontal arrows, not chronological navigation. Non-Gregorian calendar systems are not supported.

Each grid has one day/period button in the Tab order, plus normal header/footer controls. Arrows move across dates or cells; Home/End go to the first/last day in the configured week (or period grid row); PageUp/PageDown move a month or a period, with Shift in the month view moving one year; Enter/Space selects. Leap-day year changes clamp to the end of the target month. Disabled cells remain focusable with aria-disabled but cannot select. All controls are inactive when disabled. Day grid announces its period and selection/range changes to assistive technologies.

A cellTemplate accepts VqCalendarCellContext (implicit date key, view, label, selected, disabled, today, adjacent). Use noninteractive text/markup; the enclosing day button already supplies the localized accessible name and keyboard semantics.

CSS variables: --vq-calendar-padding, --vq-calendar-cell-height, --vq-calendar-cell-padding, --vq-calendar-hover, --vq-calendar-preview, --vq-calendar-range-bg, --vq-calendar-range-color, plus standard --vq-surface, --vq-radius, --vq-border, --vq-accent, --vq-on-accent, --vq-focus, and density variables. Scope .vq-calendar, .vq-calendar-header, .vq-calendar-nav, .vq-calendar-period, .vq-calendar-grid, .vq-calendar-day, .vq-calendar-actions, .vq-calendar-status.

Deferred: popup or text-input range picker, time/zone timestamps, CVA/Signal Forms, non-Gregorian calendar adapters, schedule editor and month-view virtualization. The component exposes independent direct models, not a form control. Action, range, previous/next period and view-switch accessible labels can all be overridden via the label inputs; English defaults are independent of the locale used for date formatting.

## Verification

Integrate a calendar-tests application target in angular.json, then run CHROME=/path/to/chromium node calendar.mjs. This builds the actual Angular source with strict templates, checks browser interactions across 320/390/1280 widths × light/dark × Pacific/Kiritimati, America/Los_Angeles, Asia/Kolkata. Includes leap-day navigation, locale weekday ordering and override, min/max, disabled days and disabled range policy, reverse range, clear, year and month switching, RTL, custom template, roving focus, no horizontal overflow, and no JS page errors. No Firefox, Safari, assistive technology or SSR claims.
