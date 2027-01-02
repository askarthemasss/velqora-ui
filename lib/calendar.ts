import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect, booleanAttribute, ChangeDetectionStrategy as CD, Component,
  computed, ElementRef, inject, input, model, numberAttribute, output, signal, TemplateRef, untracked,
} from '@angular/core';
import { controlDensity } from './density';

export type VqCalendarView = 'month'|'year'|'multi-year';
export type VqCalendarSelectionMode = 'single'|'range';
export interface VqCalendarRange { start: string; end: string }
export interface VqCalendarPanel { month: string; view: VqCalendarView }
export interface VqCalendarCellContext {
  /** A local Gregorian ISO date or first day of the month/year in period views. */
  $implicit: string;
  view: VqCalendarView;
  label: string;
  selected: boolean;
  disabled: boolean;
  today: boolean;
  adjacent: boolean;
}
interface Cell { key:string; label:string; aria:string; disabled:boolean; adjacent:boolean; selected:boolean; today:boolean; blank?:boolean; preview:boolean; start:boolean; end:boolean }

const DAY=86400000;
const MIN='0001-01-01', MAX='9999-12-31';
const pad=(n:number,size=2)=>String(n).padStart(size,'0');
function dateOf(year:number,month0:number,day:number) {
  // UTC fields are an arithmetic/Intl rendering surrogate for a *civil*
  // Gregorian date, never a conversion of an input local ISO date to UTC.
  const d=new Date(0);d.setUTCFullYear(year,month0,day);return d;
}
function iso(d:Date) { const y=d.getUTCFullYear();return y>=1&&y<=9999?pad(y,4)+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate()):''; }
function civil(value:string):Date|undefined {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return;
  const [y,m,d]=value.split('-').map(Number);
  const date=dateOf(y!,m!-1,d!);
  return iso(date)===value?date:undefined;
}
function todayIso(){const d=new Date();return pad(d.getFullYear(),4)+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function clamp(value:string, min:string, max:string){return value<min?min:value>max?max:value;}
function shiftDay(value:string,days:number) {
  const d=civil(value)!; const result=new Date(d.getTime()+days*DAY);return iso(result)||(days<0?MIN:MAX);
}
function shiftMonth(value:string,months:number) {
  const date=civil(value)!;
  const target=dateOf(date.getUTCFullYear(),date.getUTCMonth()+months,1);
  if(target.getUTCFullYear()<1)return MIN;if(target.getUTCFullYear()>9999)return MAX;
  const count=dateOf(target.getUTCFullYear(),target.getUTCMonth()+1,0).getUTCDate();
  target.setUTCDate(Math.min(count,date.getUTCDate()));return iso(target);
}
function monthStart(value:string){return value.slice(0,7)+'-01';}
function monthEnd(value:string){ const d=civil(value)!;return iso(dateOf(d.getUTCFullYear(),d.getUTCMonth()+1,0));}
function yearStart(value:string){return value.slice(0,4)+'-01-01';}
function yearEnd(value:string){return value.slice(0,4)+'-12-31';}
function yearPage(year:number){return Math.max(1,Math.floor((year-1)/12)*12+1);}
function validLocale(locale:string){try{return new Intl.Locale(locale).toString();}catch{return 'en-US';}}
function localeWeekStart(locale:string) {
  const l=new Intl.Locale(locale) as Intl.Locale & {getWeekInfo?:()=>{firstDay:number};weekInfo?:{firstDay:number}};
  // Intl week info uses ISO numbering (Monday 1, Sunday 7).
  const day=l.getWeekInfo?.().firstDay ?? l.weekInfo?.firstDay;
  if(day!==undefined)return day%7;
  const region=l.maximize().region;
  return region && ['US','CA','JP','IN','BR','PH','TW','HK','MX','IL','SA','KR'].includes(region)?0:1;
}
function rowGroups<T>(items:readonly T[],size:number){const groups:T[][]=[];for(let i=0;i<items.length;i+=size)groups.push(items.slice(i,i+size));return groups;}

@Component({
 selector:'vq-calendar',
 imports:[NgTemplateOutlet],
 changeDetection:CD.OnPush,
 host:{'[attr.data-density]':'density()','[attr.tabindex]':'-1'},
 styles:[controlDensity+`
    :host{display:block;min-width:0;max-width:100%;font:inherit;color:inherit}
    .vq-calendar{box-sizing:border-box;max-width:100%;min-width:0;color:inherit;padding:var(--vq-calendar-padding,.5rem);
      border:1px solid var(--vq-border,light-dark(#d8dbe4,#515565));border-radius:var(--vq-radius,10px);
      background:var(--vq-surface,Canvas);font-size:var(--_vq-font);overflow-wrap:anywhere}
    .vq-calendar-header{display:flex;gap:.2rem;align-items:center;justify-content:space-between;margin-block-end:.25rem}
    button{box-sizing:border-box;font:inherit;color:inherit;background:transparent;border:0;border-radius:var(--vq-radius,7px);cursor:pointer;min-width:0}
    button:focus-visible{outline:2px solid var(--vq-focus,var(--vq-accent,#5344ce));outline-offset:-2px}
    button:disabled,button[aria-disabled=true]{opacity:.48;cursor:not-allowed}
    .vq-calendar-nav{flex:0 0 auto;width:var(--_vq-size);height:var(--_vq-size);padding:0;font-size:1.15em}
    .vq-calendar-period{flex:1 1 auto;min-height:var(--_vq-size);padding:.25rem;font-weight:650;line-height:1.3}
    .vq-calendar-nav:hover:enabled,.vq-calendar-period:hover:enabled,.vq-calendar-actions button:hover:enabled,.vq-calendar-day:hover:not([aria-disabled=true]):enabled{
      background:var(--vq-calendar-hover,color-mix(in srgb,currentColor 8%,transparent))}
    .vq-calendar-grid{width:100%;table-layout:fixed;border-collapse:separate;border-spacing:1px}
    .vq-calendar-grid th{font-weight:500;text-align:center;font-size:.86em;line-height:1.3;min-width:0;padding:.35rem 0;overflow-wrap:anywhere}
    .vq-calendar-grid td{padding:0;min-width:0;text-align:center;vertical-align:middle}
    .vq-calendar-day{display:flex;flex-direction:column;justify-content:center;align-items:center;width:100%;min-height:var(--vq-calendar-cell-height,var(--_vq-size));
      padding:var(--vq-calendar-cell-padding,.2rem .1rem);line-height:1.2;overflow-wrap:anywhere}
    .vq-calendar-day[data-adjacent=true]{opacity:.62}
    .vq-calendar-day[data-preview=true]{background:var(--vq-calendar-preview,light-dark(#eeeaff,#383253))}
    .vq-calendar-day[data-selected=true]{background:var(--vq-calendar-range-bg,light-dark(#e8e2ff,#41386f));color:var(--vq-calendar-range-color,light-dark(#372785,#ede8ff));font-weight:600}
    .vq-calendar-day[data-start=true],.vq-calendar-day[data-end=true]{background:var(--vq-accent,#5344ce);color:var(--vq-on-accent,#fff);font-weight:650}
    .vq-calendar-day[data-today=true]{box-shadow:inset 0 0 0 1px currentColor}
    .vq-calendar-day[data-selected=true]:hover:not([aria-disabled=true]),.vq-calendar-day[data-preview=true]:hover:not([aria-disabled=true]){filter:brightness(.95)}
    .vq-calendar-actions{display:flex;gap:.5rem;flex-wrap:wrap;justify-content:space-between;align-items:center;margin-block-start:.35rem}
    .vq-calendar-actions button{min-height:var(--_vq-size);padding:.2rem .5rem;text-decoration:underline;text-underline-offset:.15rem}
    .vq-calendar-status{font-size:.85em;min-width:0;max-width:100%}
    .vq-calendar-hidden{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;white-space:nowrap}
    @media(pointer:coarse){.vq-calendar-grid{border-spacing:0}.vq-calendar{padding-inline:min(.35rem,1vw)}}
    @media(forced-colors:active){.vq-calendar-day[data-selected=true],.vq-calendar-day[data-start=true],.vq-calendar-day[data-end=true]{color:HighlightText;background:Highlight}.vq-calendar-day:focus-visible{outline-color:Highlight}}
 `],
 template:`
  <section class="vq-calendar" [class]="controlClass()" role="group" [attr.aria-label]="ariaLabel()||'Calendar'" [attr.aria-disabled]="disabled()?'true':null">
   <div class="vq-calendar-header" #header>
    <button type="button" class="vq-calendar-nav" [attr.aria-label]="previousLabel()" [disabled]="disabled()||!canNavigate(-1)" (click)="navigate(-1)">
      <span aria-hidden="true">{{direction(header)==='rtl'?'›':'‹'}}</span>
    </button>
    <button type="button" class="vq-calendar-period" [disabled]="disabled()" [attr.aria-label]="periodLabel()+', '+periodButtonLabel()" (click)="switchView()">{{periodLabel()}}</button>
    <button type="button" class="vq-calendar-nav" [attr.aria-label]="nextLabel()" [disabled]="disabled()||!canNavigate(1)" (click)="navigate(1)">
      <span aria-hidden="true">{{direction(header)==='rtl'?'‹':'›'}}</span>
    </button>
   </div>
   <table class="vq-calendar-grid" role="grid" [attr.aria-label]="periodLabel()" [attr.aria-multiselectable]="selectionMode()==='range'&&view()==='month'?'true':null" (focusout)="leaveGrid($event)">
    @if(view()==='month'){
      <thead><tr role="row">@for(weekday of weekdays();track weekday.full){<th scope="col" role="columnheader" [attr.aria-label]="weekday.full" [title]="weekday.full">{{weekday.short}}</th>}</tr></thead>
    }
    <tbody>
    @for(row of cellRows();track $index){<tr role="row">@for(cell of row;track cell.key){
      <td role="gridcell" [attr.aria-selected]="!cell.blank ? (cell.selected?'true':'false') : null">
       @if(!cell.blank){
        <button type="button" class="vq-calendar-day" [attr.data-key]="cell.key" [attr.data-adjacent]="cell.adjacent"
          [attr.data-today]="cell.today" [attr.data-selected]="cell.selected" [attr.data-preview]="cell.preview"
          [attr.data-start]="cell.start" [attr.data-end]="cell.end" [attr.aria-label]="cell.aria"
          [attr.aria-current]="cell.today?'date':null" [attr.aria-disabled]="cell.disabled?'true':null"
          [disabled]="disabled()" [attr.tabindex]="!disabled()&&cell.key===activeKey()?effectiveTabIndex():-1"
          (focus)="focusCell(cell,$event)" (mouseenter)="hovered.set(cell.key)" (mouseleave)="hovered.set('')"
          (keydown)="keyDown(cell,$event)" (click)="choose(cell)">
          @if(cellTemplate();as custom){<ng-container [ngTemplateOutlet]="custom" [ngTemplateOutletContext]="context(cell)"/>}
          @else{ {{cell.label}} }
        </button>
       }
      </td>
    }</tr>}
    </tbody>
   </table>
   <div class="vq-calendar-actions">
    @if(showToday()){<button type="button" [disabled]="disabled()||isDateDisabled(today)" (click)="chooseToday()">{{todayLabel()}}</button>}
    @if(showClear()){<button type="button" [disabled]="disabled()||!hasSelection()" (click)="clear()">{{clearLabel()}}</button>}
    <span class="vq-calendar-status" role="status" aria-live="polite">{{selectionText()}}</span>
   </div>
   <span class="vq-calendar-hidden" aria-live="polite">{{periodLabel()}}</span>
  </section>`,
})
export class VqCalendar {
 value = model('');
 range = model<VqCalendarRange>({start:'',end:''});
 activeMonth = model('');
 view = model<VqCalendarView>('month');
 selectionMode = input<VqCalendarSelectionMode>('single');
 locale = input('en-US');
 firstDayOfWeek = input<number>();
 min = input('');
 max = input('');
 disabledDate = input<((date:string)=>boolean)>();
 disabledRange = input<((range:VqCalendarRange)=>boolean)>();
 disabled = input(false,{transform:booleanAttribute});
 showAdjacentDays = input(true,{transform:booleanAttribute});
 showToday = input(true,{transform:booleanAttribute});
 showClear = input(true,{transform:booleanAttribute});
 previousMonthLabel=input('Previous month');
 nextMonthLabel=input('Next month');
 previousYearLabel=input('Previous year');
 nextYearLabel=input('Next year');
 previousYearsLabel=input('Previous 12 years');
 nextYearsLabel=input('Next 12 years');
 chooseYearLabel=input('Choose year');
 chooseYearRangeLabel=input('Choose year range');
 chooseDaysLabel=input('Choose days');
 todayLabel=input('Today');
 clearLabel=input('Clear');
 rangeStartLabel=input('Start date');
 rangeEndLabel=input('End date');
 rangeRejectedLabel=input('This date range is unavailable.');
 ariaLabel=input('');
 density=input<'compact'|'regular'|'large'>('regular');
 tabIndex=input(0,{transform:numberAttribute});
 tabindex=input<number|undefined,unknown>(undefined,{transform:value=>value==null?undefined:numberAttribute(value)});
 readonly effectiveTabIndex=computed(()=>this.tabindex()??this.tabIndex());
 controlClass=input('');
 cellTemplate=input<TemplateRef<VqCalendarCellContext>>();
 dateSelected=output<string>();
 rangeSelected=output<VqCalendarRange>();
 panelChanged=output<VqCalendarPanel>();
 rangeRejected=output<VqCalendarRange>();
 readonly today=todayIso();
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
 private readonly requested=signal('');
 private readonly focusRequest=signal<{key:string; sequence:number}|null>(null);
 private sequence=0;
 private gridFocus=false;
 private lastFocused?:HTMLElement;
 readonly hovered=signal('');
 private rejection=signal<VqCalendarRange|null>(null);

 private readonly language=computed(()=>validLocale(this.locale()));
 private readonly formatters=computed(()=>{
   const locale=this.language();
   const format=(opts:Intl.DateTimeFormatOptions)=>new Intl.DateTimeFormat(locale,{...opts,timeZone:'UTC',calendar:'gregory'});
   return {day:new Intl.NumberFormat(locale,{useGrouping:false}),full:format({dateStyle:'full'}),
     period:format({month:'long',year:'numeric'}),month:format({month:'short'}),monthFull:format({month:'long',year:'numeric'}),year:format({year:'numeric'}),
     weekday:format({weekday:'short'}),weekdayFull:format({weekday:'long'})};
 });
 private readonly startWeek=computed(()=>{
   const day=this.firstDayOfWeek();return day!==undefined&&Number.isInteger(day)&&day>=0&&day<=6?day:localeWeekStart(this.language());
 });
 readonly weekdays=computed(()=>Array.from({length:7},(_,i)=>{
   const d=dateOf(2024,0,7+(this.startWeek()+i)%7),f=this.formatters();
   return {short:f.weekday.format(d),full:f.weekdayFull.format(d)};
 }));
 private readonly lower=computed(()=>civil(this.min())?this.min():MIN);
 private readonly upper=computed(()=>civil(this.max())?this.max():MAX);
 private readonly validRange=computed(()=>{
   const r=this.range(), start=civil(r.start)?r.start:'',end=civil(r.end)?r.end:'';
   return start&&end&&end<start?{start:end,end:start}:{start,end:start?end:''};
 });
 private readonly selectedDate=computed(()=>this.selectionMode()==='range'?this.validRange().start:(civil(this.value())?this.value():''));
 private readonly panel=computed(()=>{
   const m=this.activeMonth(), selected=this.selectedDate();
   const candidate=civil(m+'-01')?m+'-01':selected||this.today;
   return monthStart(this.lower()<=this.upper()?clamp(candidate,this.lower(),this.upper()):candidate);
 });
 readonly periodLabel=computed(()=>{
   const d=civil(this.panel())!, f=this.formatters(), view=this.view();
   if(view==='month')return f.period.format(d);
   if(view==='year')return f.year.format(d);
   const first=yearPage(d.getUTCFullYear()),last=Math.min(first+11,9999);
   return f.year.format(dateOf(first,0,1))+' – '+f.year.format(dateOf(last,0,1));
 });
 readonly previousLabel=computed(()=>this.view()==='month'?this.previousMonthLabel():this.view()==='year'?this.previousYearLabel():this.previousYearsLabel());
 readonly nextLabel=computed(()=>this.view()==='month'?this.nextMonthLabel():this.view()==='year'?this.nextYearLabel():this.nextYearsLabel());
 readonly periodButtonLabel=computed(()=>this.view()==='month'?this.chooseYearLabel():this.view()==='year'?this.chooseYearRangeLabel():this.chooseDaysLabel());
 readonly hasSelection=computed(()=>this.selectionMode()==='range'?!!this.validRange().start:!!this.selectedDate());
 readonly selectionText=computed(()=>{
   if(this.selectionMode()==='single')return this.selectedDate()?this.formatDate(this.selectedDate()):'';
   const r=this.validRange(), rejected=this.rejection();
   if(rejected&&rejected.start===r.start&&rejected.end===r.end)return this.rangeRejectedLabel();
   return r.start ? this.rangeStartLabel()+': '+this.formatDate(r.start)+(r.end?' · '+this.rangeEndLabel()+': '+this.formatDate(r.end):' · '+this.rangeEndLabel()+'…'):'';
 });
 private formatDate(key:string){const date=civil(key);return date?this.formatters().full.format(date):'';}
 isDateDisabled(key:string):boolean {
   return !civil(key)||this.lower()>this.upper()||key<this.lower()||key>this.upper()||!!this.disabledDate()?.(key);
 }
 private overlaps(start:string,end:string){return this.lower()<=this.upper()&&start<=this.upper()&&end>=this.lower();}
 private isRangeDay(key:string) {const r=this.validRange();return !!r.start&&key>=r.start&&key<=(r.end||r.start);}
 private readonly previewRange=computed<VqCalendarRange|undefined>(()=>{
   const r=this.validRange(),hover=this.hovered();
   if(this.selectionMode()!=='range'||!r.start||r.end||!hover||this.isDateDisabled(hover))return undefined;
   const start=hover<r.start?hover:r.start,end=hover>r.start?hover:r.start;
   return this.disabledRange()?.({start,end})?undefined:{start,end};
 });
 private previewDay(key:string){const range=this.previewRange();return !!range&&key>=range.start&&key<=range.end;}
 readonly cells=computed<Cell[]>(()=>{
   const view=this.view(),anchor=civil(this.panel())!,f=this.formatters(),selected=this.selectedDate(),r=this.validRange();
   const today=this.today;
   if(view==='month'){
     const year=anchor.getUTCFullYear(),m=anchor.getUTCMonth();
     const offset=(anchor.getUTCDay()-this.startWeek()+7)%7;
     return Array.from({length:42},(_,i)=>{
       const d=dateOf(year,m,1+i-offset),key=iso(d),adjacent=d.getUTCMonth()!==m;
       if(!key||adjacent&&!this.showAdjacentDays())return {key:'blank'+i,label:'',aria:'',blank:true,disabled:true,adjacent:true,selected:false,today:false,preview:false,start:false,end:false};
       const rangeMode=this.selectionMode()==='range';
       return {key,label:f.day.format(d.getUTCDate()),aria:f.full.format(d),disabled:this.isDateDisabled(key),adjacent,today:key===today,
          selected:rangeMode?this.isRangeDay(key):key===selected,preview:this.previewDay(key),
          start:rangeMode?key===r.start:key===selected,end:rangeMode?key===r.end:key===selected};
     });
   }
   const year=anchor.getUTCFullYear();
   if(view==='year')return Array.from({length:12},(_,i)=>{
     const d=dateOf(year,i,1),key=iso(d),prefix=key.slice(0,7),chosen=!!selected&&selected.startsWith(prefix);
     return {key,label:f.month.format(d),aria:f.monthFull.format(d),disabled:!this.overlaps(key,monthEnd(key)),adjacent:false,today:false,selected:chosen,preview:false,start:chosen,end:chosen};
   });
   const first=yearPage(year);
   return Array.from({length:Math.min(12,10000-first)},(_,i)=>{
     const d=dateOf(first+i,0,1),key=iso(d),chosen=!!selected&&selected.startsWith(key.slice(0,4));
     return {key,label:f.year.format(d),aria:f.year.format(d),disabled:!this.overlaps(key,yearEnd(key)),adjacent:false,today:false,selected:chosen,preview:false,start:chosen,end:chosen};
   });
 });
 readonly cellRows=computed(()=>rowGroups(this.cells(),this.view()==='month'?7:3));
 readonly activeKey=computed(()=>{
   const cells=this.cells(),wanted=this.requested(),panel=this.panel(),view=this.view(),selected=this.selectedDate();
   const candidates=cells.filter(c=>!c.blank);
   const requested=candidates.find(c=>c.key===wanted&&!c.adjacent);
   if(requested)return requested.key;
   const selectionKey=selected?(view==='month'?selected:view==='year'?monthStart(selected):yearStart(selected)):'';
   const choose=candidates.find(c=>c.key===selectionKey&&!c.adjacent&&!c.disabled)||
     candidates.find(c=>c.key===(view==='month'?this.today:view==='year'?monthStart(this.today):yearStart(this.today))&&!c.adjacent&&!c.disabled)||
     candidates.find(c=>!c.adjacent&&!c.disabled)||candidates.find(c=>!c.adjacent)||candidates[0];
   return choose?.key??panel;
 });
 constructor(){
   afterRenderEffect(()=>{
     const request=this.focusRequest(),key=this.activeKey(),disabled=this.disabled();
     untracked(()=>{
       if(disabled)return;
       if(request){
         this.focusKey(request.key);
         this.focusRequest.set(null);
         return;
       }
       const doc=this.host.ownerDocument;
       if(this.gridFocus&&this.lastFocused&&!this.lastFocused.isConnected&&doc.activeElement===doc.body&&doc.hasFocus())this.focusKey(key);
     });
   });
 }
 direction(element:HTMLElement){return element.ownerDocument.defaultView?.getComputedStyle(element).direction==='rtl'?'rtl':'ltr';}
 context(cell:Cell):VqCalendarCellContext{return {$implicit:cell.key,view:this.view(),label:cell.label,selected:cell.selected,disabled:cell.disabled,today:cell.today,adjacent:cell.adjacent};}
 private focusKey(key:string){Array.from(this.host.querySelectorAll<HTMLElement>('.vq-calendar-day')).find(el=>el.dataset['key']===key)?.focus();}
 focusCell(cell:Cell,event:FocusEvent){this.requested.set(cell.key);this.gridFocus=true;this.lastFocused=event.currentTarget as HTMLElement;}
 leaveGrid(event:FocusEvent){if(event.relatedTarget instanceof Node&&!this.host.querySelector('table')?.contains(event.relatedTarget))this.gridFocus=false;this.hovered.set('');}
 private requestFocus(key:string){this.requested.set(key);this.focusRequest.set({key,sequence:++this.sequence});}
 private panelEvent(anchor:string,view:VqCalendarView){
   const m=monthStart(anchor).slice(0,7);
   const oldMonth=this.panel().slice(0,7),oldView=this.view();
   if(m!==oldMonth || this.activeMonth()!==m)this.activeMonth.set(m);
   if(view!==oldView)this.view.set(view);
   if(m!==oldMonth||view!==oldView)this.panelChanged.emit({month:m,view});
 }
 private moveTarget(step:number){const current=this.panel(),v=this.view();return shiftMonth(current,step*(v==='month'?1:v==='year'?12:144));}
 canNavigate(step:number){
   const p=this.panel(),target=this.moveTarget(step),v=this.view();
   if(v==='month')return monthStart(target)!==p&&this.overlaps(monthStart(target),monthEnd(target));
   if(v==='year')return yearStart(target)!==yearStart(p)&&this.overlaps(yearStart(target),yearEnd(target));
   const yr=civil(target)!.getUTCFullYear(),first=yearPage(yr),last=Math.min(first+11,9999);
   return first!==yearPage(civil(p)!.getUTCFullYear())&&this.overlaps(pad(first,4)+'-01-01',pad(last,4)+'-12-31');
 }
 navigate(step:number){if(!this.disabled()&&this.canNavigate(step)){const date=this.moveTarget(step);this.requested.set('');this.panelEvent(date,this.view());}}
 switchView(){if(!this.disabled()){this.requested.set('');this.panelEvent(this.panel(),this.view()==='multi-year'?'month':'multi-year');}}
 choose(cell:Cell){
   if(this.disabled()||cell.disabled)return;
   const view=this.view();
   if(view!=='month'){
     const selected=this.selectedDate(), source=selected||this.today, selectedDay=civil(source)!.getUTCDate();
     const chosen=civil(cell.key)!;
     if(view==='multi-year'){this.panelEvent(cell.key,'year');this.requestFocus(monthStart(cell.key));}
     else {
       const maxDay=civil(monthEnd(cell.key))!.getUTCDate();
       const date=iso(dateOf(chosen.getUTCFullYear(),chosen.getUTCMonth(),Math.min(maxDay,selectedDay)));
       const key=clamp(date,this.lower(),this.upper());
       this.panelEvent(key,'month');this.requestFocus(key);
     }
     return;
   }
   if(cell.adjacent){this.panelEvent(cell.key,'month');this.requestFocus(cell.key);}
   this.selectDate(cell.key);
 }
 private selectDate(key:string){
   if(this.disabled()||this.isDateDisabled(key))return;
   this.rejection.set(null);
   if(this.selectionMode()==='single'){
     if(this.value()!==key)this.value.set(key);
     this.dateSelected.emit(key);
     return;
   }
   const r=this.validRange();
   if(!r.start||r.end){
     const next={start:key,end:''};this.range.set(next);this.rangeSelected.emit(next);return;
   }
   const next=key<r.start?{start:key,end:r.start}:{start:r.start,end:key};
   if(this.disabledRange()?.(next)){this.rejection.set(r);this.rangeRejected.emit(next);return;}
   this.range.set(next);this.rangeSelected.emit(next);
 }
 chooseToday(){if(!this.disabled()&&!this.isDateDisabled(this.today)){this.panelEvent(this.today,'month');this.requested.set(this.today);this.selectDate(this.today);}}
 clear(){
   if(this.disabled())return;
   this.rejection.set(null);
   if(this.selectionMode()==='range'){const empty={start:'',end:''};this.range.set(empty);this.rangeSelected.emit(empty);}
   else if(this.value()){this.value.set('');this.dateSelected.emit('');}
 }
 keyDown(cell:Cell,event:KeyboardEvent){
   if(this.disabled()||event.isComposing||event.altKey||event.ctrlKey||event.metaKey)return;
   if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();this.choose(cell);return;}
   const view=this.view(),direction=this.direction(event.currentTarget as HTMLElement),horiz=direction==='rtl'?-1:1;
   let target:string|undefined;
   const columns=view==='month'?7:3, step=(offset:number)=>view==='month'?shiftDay(cell.key,offset):shiftMonth(cell.key,offset*(view==='year'?1:12));
   switch(event.key){
     case 'ArrowLeft': target=step(-horiz);break;
     case 'ArrowRight':target=step(horiz);break;
     case 'ArrowUp':target=step(-columns);break;
     case 'ArrowDown':target=step(columns);break;
     case 'Home':{
       if(view==='month')target=shiftDay(cell.key,-((civil(cell.key)!.getUTCDay()-this.startWeek()+7)%7));
       else {const idx=this.cells().findIndex(c=>c.key===cell.key);target=this.cells()[Math.floor(idx/columns)*columns]?.key;}
       break;
     }
     case 'End':{
       if(view==='month')target=shiftDay(cell.key,6-((civil(cell.key)!.getUTCDay()-this.startWeek()+7)%7));
       else {const idx=this.cells().findIndex(c=>c.key===cell.key);target=this.cells()[Math.min(this.cells().length-1,Math.floor(idx/columns)*columns+columns-1)]?.key;}
       break;
     }
     case 'PageUp': target=shiftMonth(cell.key,-(view==='month'?(event.shiftKey?12:1):view==='year'?12:144));break;
     case 'PageDown':target=shiftMonth(cell.key,view==='month'?(event.shiftKey?12:1):view==='year'?12:144);break;
     default:return;
   }
   event.preventDefault();event.stopPropagation();
   if(!target||this.lower()>this.upper())return;
   const bounded=clamp(target,this.lower(),this.upper());
   const key=view==='month'?bounded:view==='year'?monthStart(bounded):yearStart(bounded);
   this.panelEvent(key,view);this.hovered.set(view==='month'?key:'');this.requestFocus(key);
 }
 focus(){if(!this.disabled())this.focusKey(this.activeKey());}
}
