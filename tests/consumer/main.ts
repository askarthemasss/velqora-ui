import { Component, signal, inject } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';
import { form, FormField, required, email, readonly as readonlyField, disabled as disabledField } from '@angular/forms/signals';
import { VqInput,VqTooltipDirective,VqChips,VqCheckbox,VqSwitch,VqSelect,VqCascader,VqMultiSelect,VqValueSelect,VqValueMultiSelect,VqTree,VqRadio,VqTextarea,VqSlider,VqRangeSlider,VqDateRange,VqTimeRange,VqSelectionList,VqMultiToggle,VqNoticeHost,VqMenu,VqOverlay,VqFocusScope,VqSplitter,VqFlex,VqSpace,VqResizable,VqVirtualList,VqReorderList,VqNumber,VqTel,VqTime,VqButton,VqTable,VqPassword,VqOtp,VqDate,VqDialog,VqDrawer,VqTabs,VqStepper,VqSearch, VqFormField, VqNoticeService, type VqNoticeRef, type VqMenuItem, type VqCascaderOption,type VqReorderItem,type VqSplitterCollapse, type VqTableRow, type VqTableColumn, type VqTableQuery, type VqTablePageInvalidation,type VqOption } from 'velqora-ui';

@Component({
 selector:'test-consumer',imports:[FormsModule,ReactiveFormsModule,FormField,VqInput,VqTooltipDirective,VqChips,VqCheckbox,VqSwitch,VqSelect,VqCascader,VqMultiSelect,VqValueSelect,VqValueMultiSelect,VqTree,VqRadio,VqTextarea,VqSlider,VqRangeSlider,VqDateRange,VqTimeRange,VqSelectionList,VqMultiToggle,VqNoticeHost,VqMenu,VqOverlay,VqFocusScope,VqSplitter,VqFlex,VqSpace,VqResizable,VqVirtualList,VqReorderList,VqNumber,VqTel,VqTime,VqButton,VqTable,VqPassword,VqOtp,VqDate,VqDialog,VqDrawer,VqTabs,VqStepper,VqSearch,VqFormField],
 template:`
 <section id="layout-native-fixture" style="width:min(100%,420px)">
  <vq-flex id="native-flex" direction="row" wrap="wrap" [gap]="12" style="width:180px"><button type="button" style="width:80px;min-height:44px">First</button><button type="button" style="width:80px;min-height:44px">Second</button><button type="button" style="width:80px;min-height:44px">Third</button></vq-flex>
  <vq-space id="native-space" direction="vertical" gap="large"><button type="button" style="min-height:44px">One</button><button type="button" style="min-height:44px">Two</button></vq-space>
  <div id="resize-frame" [style.width.px]="resizeAvailable()" style="max-width:100%" (keydown.f2)="resizeWidth.set(170)"><vq-resizable id="native-resize" [(width)]="resizeWidth" [(height)]="resizeHeight" [minWidth]="100" [maxWidth]="500" [minHeight]="100" [maxHeight]="400" [disabled]="resizeDisabled()" [axis]="resizeAxis()" (resized)="resizeCount.update(v=>v+1)"><button id="resize-action" (click)="resizeActions.update(v=>v+1)">Projected action</button></vq-resizable></div>
  <button id="resize-shrink" (click)="resizeAvailable.set(140)">Shrink parent</button><button id="resize-grow" (click)="resizeAvailable.set(300)">Grow parent</button><button id="resize-disable" (click)="resizeDisabled.update(v=>!v)">Toggle disabled</button><button id="resize-axis" (click)="resizeAxis.set('block')">Block only</button><output id="resize-state">{{resizeWidth()}}|{{resizeHeight()}}|{{resizeCount()}}|{{resizeActions()}}</output>
 </section>
 <section id="harness-composites" style="width:min(100%,420px)"><vq-dialog id="harness-parent" title="Parent dialog" trigger="Parent"><vq-dialog id="harness-child" title="Child dialog" trigger="Child"><p>Child detail</p></vq-dialog></vq-dialog><vq-tree id="harness-tree" [nodes]="[{id:'a',label:'Tree Alpha'},{id:'b',label:'Tree Beta'}]" selectionMode="single"/><vq-tabs id="harness-tabs" [items]="[{label:'Overview',content:'First'},{label:'Details',content:'Second'}]"/></section>
 <section id="typed-choice-fixture" style="width:min(100%,420px)">
   <vq-value-select id="typed-single" label="Typed single" [options]="typedOptions()" [compareWith]="typedCompare" [displayWith]="typedDisplay" [formControl]="typedSingle" [clearable]="true" [searchable]="true" (committed)="typedSingleCommits.update(n=>n+1)"/>
   <vq-value-multi-select id="typed-multi" label="Typed multiple" [options]="typedOptions()" compareProperty="id" [displayWith]="typedDisplay" [formControl]="typedMulti" [clearable]="true" [bulk]="true" (committed)="typedMultiCommits.update(n=>n+1)"/>
   <button id="typed-refresh" (click)="refreshTyped()">Refresh options</button><button id="typed-remote" (click)="typedOptions.set([{id:'c',label:'Charlie',value:{id:3,name:'Charlie'}}])">Remote page</button><button id="typed-reject" (click)="typedReject.update(v=>!v)">Reject typed</button><button id="typed-reset" (click)="typedSingle.reset(null);typedMulti.reset([])">Reset typed</button>
   <output id="typed-single-model">{{typedSingle.value?.id}}|{{typedSingle.value?.name}}|{{typedSingleCommits()}}</output><output id="typed-multi-model">{{typedMulti.value[0]?.id}}|{{typedMulti.value[0]?.name}}|{{typedMulti.value[1]?.id}}|{{typedMultiCommits()}}</output>
 </section>
 <section id="advanced-chips-fixture" style="width:min(100%,420px)">
  <vq-chips id="advanced-chips" label="Advanced tags" [suggestions]="['angular','angle','alpha','one','alpha','tool,long']" [formControl]="advancedTags" [pasteTokens]="true" [editable]="true" [maxTags]="4" [maxTagLength]="10" (committed)="tagCommits.update(x=>x+1)"/>
  <button id="tag-reject" (click)="tagReject.update(x=>!x)">Toggle rejection</button><button id="tag-reset" (click)="advancedTags.reset(['one'])">Reset tags</button>
  <output id="tag-state">{{advancedTags.value.join(',')}}|{{tagCommits()}}</output>
 </section>
 <section id="localized-number-fixture" style="width:min(100%,420px)">
  <vq-number id="localized-number" label="Localized amount" [formControl]="localizedAmount" [formatter]="localizedFormatter" [parser]="localizedParser" [minimum]="0" [maximum]="5000" [precision]="2" (committed)="localizedCommits.update(n=>n+1)"/>
  <button id="localized-reset" (click)="localizedAmount.reset(12.5)">Reset amount</button><button id="localized-reject" (click)="localizedReject.update(v=>!v)">Toggle rejection</button>
  <output id="localized-state">{{localizedAmount.value}}|{{localizedAmount.valid}}|{{localizedCommits()}}</output>
 </section>
 <section id="advanced-editor-fixture" style="width:min(100%,420px)">
  <vq-textarea id="auto-area" label="Auto notes" [formControl]="autoNotes" [autosize]="true" [minRows]="2" [maxRows]="4" [showCount]="true" [limit]="200"/>
  <button id="area-reset" (click)="autoNotes.reset('')">Reset editor</button>
  <button id="area-owner" (click)="autoNotes.setValue('One\\nTwo\\nThree\\nFour\\nFive\\nSix')">Owner write</button>
  <output id="area-model">{{autoNotes.value}}</output>
  <form ngNoForm (submit)="$event.preventDefault();nativeSearchCount.update(n=>n+1)">
   <vq-search id="advanced-search" label="Submit query" [formControl]="searchQuery" [submitOnEnter]="true" [showSubmit]="true" [required]="true" [pending]="searchPending()" (searchSubmitted)="searchEvents.update(items=>[...items,$event])"/>
   <vq-search id="native-search" label="Native query" value="native"/><button type="submit">Native submit</button>
  </form>
  <button id="search-pending" (click)="searchPending.update(x=>!x)">Toggle pending</button>
  <output id="search-state">{{searchEvents().join(',')}}|{{nativeSearchCount()}}</output>
 </section>
 <section id="controlled-picker-fixture" style="width:min(100%,420px)">
   <ng-template #customDay let-iso let-label="label" let-disabled="disabled" let-selected="selected"><span class="custom-day" [attr.data-custom-date]="iso">{{label}}{{disabled?' locked':selected?' selected':''}}</span></ng-template>
   <vq-date id="controlled-date" label="Controlled date" minimum="2024-02-01" maximum="2024-02-29" [disabledDate]="pickerUnavailable" [(value)]="pickerDate" [cellTemplate]="customDay" [panelOpen]="pickerDateOpen()" (panelOpenChange)="pickerRequest($event,'date')" [pickerMode]="pickerNative()?'native':'custom'"/>
   <vq-time id="controlled-time" label="Controlled time" [(value)]="pickerTime" [panelOpen]="pickerTimeOpen()" (panelOpenChange)="pickerRequest($event,'time')" [pickerMode]="pickerNative()?'native':'custom'"/>
   <vq-date-range id="controlled-range" label="Controlled range" minimum="2024-02-01" maximum="2024-02-29" [(value)]="pickerRange" [cellTemplate]="customDay" [showRangeCalendar]="true" [rangeCalendarOpen]="pickerRangeOpen()" (rangeCalendarOpenChange)="pickerRequest($event,'range')"/>
   <button id="picker-accept" (click)="pickerAccept.update(v=>!v)">Toggle accept picker proposals</button><button id="picker-owner" (click)="pickerDateOpen.update(v=>!v)">Owner date popup</button><button id="picker-native" (click)="pickerNative.update(v=>!v)">Toggle native</button><output id="picker-state">{{pickerDate()}}|{{pickerTime()}}|{{pickerRange().join(',')}}|{{pickerDateOpen()}}|{{pickerTimeOpen()}}|{{pickerRangeOpen()}}</output>
 </section>
 <section id="nullable-controls">
  <vq-cascader label="Nullable cascade" id="nullable-cascade" [options]="[{id:'one',label:'One'}]" [formControl]="nullableCascade" [required]="nullableRequired()"/>
  <vq-date-range label="Nullable dates" id="nullable-date" [formControl]="nullableDate" [required]="nullableRequired()" [showRangeCalendar]="true"/>
  <vq-time-range label="Nullable times" id="nullable-time" [formControl]="nullableTime" [required]="nullableRequired()"/>
  <vq-range-slider label="Nullable numbers" id="nullable-slider" [formControl]="nullableSlider" [required]="nullableRequired()"/>
  <button id="nullable-reset" (click)="resetNullable()">Reset optional controls</button>
  <button id="nullable-required" (click)="nullableRequired.set(!nullableRequired())">Toggle required</button>
  <output id="nullable-state">{{nullableCascade.value===null}}|{{nullableDate.value===null}}|{{nullableTime.value===null}}|{{nullableSlider.value===null}}|{{nullableCascade.valid}}|{{nullableDate.valid}}|{{nullableTime.valid}}|{{nullableSlider.valid}}</output>
 </section>
 <section id="scope-fixture">
  <button id="scope-launch" (click)="scopeActive.set(true)">Activate scope</button>
  <vq-focus-scope id="focus-scope" [(active)]="scopeActive" ariaLabel="Outer scope">
   <button id="scope-first">First</button><button id="scope-second">Second</button><button id="inner-scope-launch" (click)="innerScopeActive.set(true)">Inner scope</button>
   <vq-focus-scope id="inner-focus-scope" [(active)]="innerScopeActive" ariaLabel="Inner scope"><fieldset disabled><button id="scope-inherited-disabled">Disabled</button></fieldset><button id="inner-first">Inner first</button><button id="inner-last">Inner last</button></vq-focus-scope>
  </vq-focus-scope><output id="scope-model">{{scopeActive()}}|{{innerScopeActive()}}</output>
 </section>
 <section id="splitter-fixture">
  <vq-splitter id="splitter" [(size)]="splitSize" [(collapsed)]="splitCollapsed" [minSize]="20" [maxSize]="80" [collapsible]="true">
   <div vqStartPane>Start pane</div><div vqEndPane>End pane</div>
  </vq-splitter><output id="split-model">{{splitSize()}}|{{splitCollapsed()}}</output>
 </section>
 <section id="clipped-overlay-fixture" style="width:min(100%,400px)">
   <div id="clip-scroll" style="overflow:auto;height:120px;border:4px solid #888;width:min(100%,270px)"><div style="height:360px;padding-block-start:78px"><button #clippedAnchor id="clipped-anchor" vqTooltip="Clipped help" vqTooltipPosition="right">Anchor</button></div></div>
   <ng-template #clippedContent><button id="clipped-target">Popup action</button></ng-template>
   <vq-overlay id="clipped-overlay" [anchor]="clippedAnchor" [content]="clippedContent" [(open)]="clippedOpen" [scrollPolicy]="clippedPolicy()" [closeOnOutside]="false" (closed)="clippedCloses.update(n=>n+1)"/>
   <button id="clip-open" (click)="clippedOpen.set(true)">Open clipped</button><button id="clip-ignore" (click)="clippedPolicy.set('ignore')">Ignore scroll</button><button id="clip-close" (click)="clippedPolicy.set('close')">Close on scroll</button><output id="clip-state">{{clippedOpen()}}|{{clippedCloses()}}</output>
 </section>
 <section id="persistent-drawer-fixture" style="width:min(100%,420px)">
   <button id="drawer-outside" (click)="drawerOutside.update(n=>n+1)">Outside action</button><button id="drawer-owner-mode" (click)="drawerMode.update(v=>v==='modal'?'persistent':'modal')">Switch mode</button><button id="drawer-owner-close" (click)="drawerVisible.set(false)">Owner close</button>
   <vq-drawer id="persistent-drawer" title="Review drawer" trigger="Open review drawer" width="170px" [mode]="drawerMode()" [(visible)]="drawerVisible" [pending]="drawerPending()" (opened)="drawerOpened.update(n=>n+1)" (closed)="drawerClosed.update(n=>n+1)"><button id="drawer-inside">Inside action</button><form method="dialog"><button id="drawer-native-close">Native close</button></form><button id="drawer-pending" (click)="drawerPending.update(v=>!v)">Toggle pending</button></vq-drawer>
   <output id="drawer-state">{{drawerVisible()}}|{{drawerOpened()}}|{{drawerClosed()}}|{{drawerOutside()}}</output>
 </section>
 <section id="public-overlay-fixture">
   <vq-overlay id="outer-overlay" triggerLabel="Outer" ariaLabel="Outer details" role="dialog" placement="end" [autoFocus]="true" (opened)="overlayOpened.update(v=>v+1)" (closed)="overlayClosed.update(v=>v+1)">
    <button type="button" id="outer-target">Outer target</button>
    <vq-overlay id="inner-overlay" triggerLabel="Inner" ariaLabel="Inner details" role="dialog" placement="top" [autoFocus]="true"><button type="button" id="inner-target">Inner target</button></vq-overlay>
   </vq-overlay>
   <output id="overlay-events">{{overlayOpened()}}|{{overlayClosed()}}</output><output id="overlay-marker">Marker after overlay</output>
   <button #externalAnchor id="overlay-external-trigger" (click)="externalPopup.set(true)">External popup</button>
   <vq-overlay id="external-overlay" [anchor]="externalAnchor" [(open)]="externalPopup" placement="bottom"><p>External details</p></vq-overlay>
   <output id="external-overlay-model">{{externalPopup()}}</output>
   <div id="boundary-transform" style="transform:translateZ(0);overflow:hidden;height:56px;padding:4px"><vq-overlay id="boundary-outer" triggerLabel="Open boundary" ariaLabel="Boundary outer"><div id="boundary-scroll" style="height:100px;width:200px;max-width:100%;overflow:auto"><div style="height:16px"></div><vq-overlay id="boundary-inner" triggerLabel="Nested boundary" ariaLabel="Boundary inner"><button type="button">Nested action</button></vq-overlay><div style="height:200px"></div></div></vq-overlay></div>
   <div id="boundary-modal-transform" style="transform:translateZ(0);overflow:hidden;height:56px;padding:4px"><vq-dialog id="boundary-modal" title="Boundary modal" trigger="Open boundary modal"><vq-overlay id="boundary-modal-overlay" triggerLabel="Modal boundary" ariaLabel="Boundary modal details"><button type="button">Modal action</button></vq-overlay></vq-dialog></div>
   <button id="remove-transformed" (click)="transformedAlive.set(false)">Remove overlay</button>
   @if(transformedAlive()){<div id="transformed-container" style="transform:translateZ(0);overflow:hidden;height:56px;padding:4px;--vq-surface:rgb(225,240,246)"><vq-overlay id="transformed-overlay" triggerLabel="Transformed trigger" ariaLabel="Transformed details" [autoFocus]="true" (closed)="transformedClosed.update(v=>v+1)"><button id="transformed-action" (click)="transformedActions.update(v=>v+1)">Projected action</button></vq-overlay></div>}
   <output id="transformed-state">{{transformedActions()}}|{{transformedClosed()}}</output>
 </section>
 <section id="virtual-fixture">
   <vq-virtual-list id="virtual-list" [items]="virtualItems()" [viewportHeight]="220" [rowHeight]="44" [overscan]="3" [(selectedId)]="virtualKey"/>
   <output id="virtual-key">{{virtualKey()}}</output>
   <button id="virtual-reorder" (click)="rotateVirtual()">Rotate</button>
   <vq-reorder-list id="pointer-reorder" (keydown.f2)="pointerOwnerChange()" [dragEnabled]="true" [(items)]="pointerItems" (reordered)="pointerReceipt.set($event.id+':'+$event.from+':'+$event.to);pointerCount.update(x=>x+1)"/>
   <output id="pointer-model">{{pointerKeys()}}|{{pointerReceipt()}}|{{pointerCount()}}</output>
   <vq-reorder-list id="reorder-list" [(items)]="reorderItems" (reordered)="reorderReceipt.set($event.id+':'+$event.from+':'+$event.to)"/>
   <output id="reorder-model">{{reorderItems()[0].id}}|{{reorderReceipt()}}</output>
 </section>
 <section id="cascader-fixture">
   <vq-cascader id="cascade" label="Location" [options]="cascadeOptions()" [(value)]="cascadeValue" (loadRequested)="requestCascade($event)"/>
   <button id="cascade-replace" (click)="cascadeOptions.set([{id:'other',label:'Other'}])">Replace branches</button>
   <button id="cascade-resolve" (click)="resolveCascade()">Resolve lazy branch</button>
   <output id="cascade-model">{{cascadeValue().join('/')}}|{{cascadeRequests().join('/')}}</output>
   <vq-cascader id="cascade-reactive" label="Reactive path" [options]="cascadeOptions()" [formControl]="cascadeControl" [required]="true"/>
   <output id="cascade-reactive-model">{{cascadeControl.value.join('/')}}|{{cascadeControl.valid}}</output>
   <button id="cascade-reset" (click)="cascadeControl.reset([])">Reset path</button>
 </section>
 <section id="menu-fixture">
   <vq-menu id="nested-menu" label="Actions" [items]="menuItems()" [closeOnSelect]="false" (actionPath)="menuPath.set($event)" (checkedChanged)="menuChecked($event.path,$event.checked)"/>
   <output id="menu-path">{{menuPath().join('/')}}</output>
 </section>
 <section id="otp-fixture">
   <vq-otp id="otp-direct" label="Sample code" [length]="6" [(value)]="otpValue" (completed)="otpComplete.update(v=>v+1)" />
   <output id="otp-model">{{otpValue()}}|{{otpComplete()}}</output>
   <vq-otp id="otp-reactive" label="Reactive code" [length]="4" [mask]="true" [digitsOnly]="false" [uppercase]="true" [formControl]="otpControl" />
   <output id="otp-reactive-model">{{otpControl.value}}|{{otpControl.valid}}</output>
   <button id="otp-reset" (click)="otpControl.reset('')">Reset code</button>
   <vq-otp id="otp-sf" label="Signal code" [length]="4" [formField]="otpFields.entry" />
   <output id="otp-sf-model">{{otpFields.entry().value()}}</output>
   <vq-otp id="otp-locked" label="Read only code" [value]="'123456'" [readOnly]="true"/>
 </section>
 <section id="notice-fixture">
  <button id="notice-queue" (click)="queueNotices()">Queue</button>
  <button id="notice-cancel" (click)="firstNotice?.dismiss()">Cancel first</button>
  <button id="notice-switch" (click)="firstHost.set(!firstHost())">Switch host</button>
  <button id="notice-clear" (click)="noticeService.clear()">Clear</button>
  <button id="notice-overflow" (click)="overflowNotices()">Overflow</button>
  <output id="notice-results">{{noticeResults().join(',')}}</output>
  <output id="notice-count">{{noticeService.count()}}</output>
  <vq-notice-host id="host-a" [enabled]="firstHost()"/>
  <vq-notice-host id="host-b"/>
 </section>
 <section id="selection-fixture">
  <ng-template #singleOption let-option let-selected="selected"><span class="test-single-template">{{option.label}} / {{selected?'Chosen':'Available'}}</span></ng-template>
  <vq-selection-list id="single-selection" label="Exclusive selection" [selectionMode]="exclusiveMode()" [formControl]="exclusiveSelection" [options]="selectionOptions" [optionTemplate]="singleOption" [required]="true" [selectAll]="true" validationMode="always" (committed)="exclusiveCommits.update(n=>n+1)"/>
  <button id="single-mode" (click)="exclusiveMode.update(m=>m==='single'?'multiple':'single')">Toggle mode</button><button id="single-invalid" (click)="exclusiveSelection.setValue(['a','b'])">Invalid owner array</button><button id="single-protected" (click)="exclusiveSelection.setValue(['d'])">Protected</button><button id="single-unknown" (click)="exclusiveSelection.setValue(['unknown'])">Unknown</button><button id="single-reset" (click)="exclusiveSelection.reset([])">Reset single</button><button id="single-reject" (click)="exclusiveReject.set(!exclusiveReject())">Toggle rollback</button>
  <output id="single-state">{{exclusiveSelection.value.join(',')}}|{{exclusiveSelection.valid}}|{{exclusiveCommits()}}</output>
   <vq-selection-list id="selection-list" label="Permissions" [options]="selectionOptions" [selectAll]="true" [minSelected]="1" [(value)]="selectionList" />
   <output id="selection-model">{{selectionList().join(',')}}</output>
   <vq-multi-toggle id="multi-toggle" label="Views" [options]="selectionOptions" [formControl]="multiToggleControl" [maxSelected]="2" />
   <output id="multi-toggle-model">{{multiToggleControl.value.join(',')}}</output>
   <button id="toggle-reset" (click)="multiToggleControl.reset(['a'])">Reset toggle</button>
 </section>
 <section id="local-range-fixture">
   <vq-date-range id="shared-range" label="Shared range" [(value)]="sharedDates" [showRangeCalendar]="true" [disabledDate]="dateUnavailable" [disabledRange]="rangeUnavailable" [firstDayOfWeek]="1" (keydown.f2)="sharedDates.set(['2027-01-03','2027-01-04'])"/><output id="shared-model">{{sharedDates().join(',')}}</output>
   <vq-date id="policy-date" label="Policy date" [(value)]="policyDate" [disabledDate]="dateUnavailable"/><output id="policy-date-model">{{policyDate()}}</output>
   <vq-time id="policy-time" label="Policy time" [(value)]="policyTime" [hourStep]="2" [minuteStep]="15" hourFormat="12" [disabledTime]="timeUnavailable"/><output id="policy-time-model">{{policyTime()}}</output>
   <vq-date-range id="date-range" label="Stay" startLabel="Check in" endLabel="Check out" [(value)]="dates" (committed)="dateCommits.update(v=>v+1)" />
   <output id="date-range-model">{{dates().join(',')}}|{{dateCommits()}}</output>
   <vq-time-range id="time-range" label="Shift" [(value)]="times" [allowOvernight]="overnight()" />
   <output id="time-range-model">{{times().join(',')}}</output>
   <button id="allow-overnight" (click)="overnight.set(true)">Overnight</button>
   <vq-date-range id="reactive-range" [formControl]="localDateControl" [required]="true" />
   <button id="reset-date-range" (click)="localDateControl.reset(['2026-12-28','2026-12-31'])">Reset date range</button>
   <output id="reactive-range-model">{{localDateControl.value.join(',')}}|{{localDateControl.valid}}</output>
   <vq-time-range id="sf-time-range" [formField]="timeFields.entry" />
   <output id="sf-time-model">{{timeFields.entry().value().join(',')}}</output>
 </section>
 <section id="range-fixture">
   <vq-range-slider id="range-vertical" label="Vertical budget" orientation="vertical" [marks]="[{value:0,label:'Zero'},{value:50,label:'Middle'},{value:100,label:'Top'}]" [displayWith]="rangeFormat" [step]="5" [(value)]="verticalRange"/><output id="range-vertical-model">{{verticalRange().join(',')}}</output>
   <vq-range-slider id="range-direct" label="Budget" [minimum]="0" [maximum]="100" [step]="5" [(value)]="range" (committed)="rangeCommits.update(v=>v+1)"/>
   <output id="range-model">{{range().join(',')}}|{{rangeCommits()}}</output>
   <vq-range-slider id="range-reactive" label="Reactive" [formControl]="rangeControl" (committed)="rangeReactiveCommits.update(v=>v+1)"/>
   <output id="range-reactive-model">{{rangeControl.value.join(',')}}|{{rangeReactiveCommits()}}</output>
   <button id="range-reject" (click)="rejectRange=!rejectRange">Toggle reject</button>
   <button id="range-reset" (click)="rangeControl.reset([25,75])">Reset</button>
   <vq-range-slider id="range-signal" label="Signal" [formField]="rangeFields.entry"/>
   <output id="range-signal-model">{{rangeFields.entry().value().join(',')}}</output>
   <vq-range-slider id="range-locked" label="Locked" [value]="[20,80]" [readOnly]="true"/>
   <vq-range-slider id="range-invalid" label="Invalid" [value]="[80,20]" validationMode="always"/>
 </section>
 <button id="toggle-lock" (click)="locked.update(v=>!v)">Toggle readonly</button>
 <button id="toggle-disable" (click)="disabled.update(v=>!v)">Toggle disabled</button>
 <button id="model-update" (click)="data.update(d=>({...d,name:'Server',check:true,toggle:true,pick:'b',multi:['b'],radio:'b',area:'Server textarea',number:9,slider:7,tel:'+44777'}))">Update models</button>
 <vq-input id="name" label="Name" [formField]="fields.name"/>
 <vq-checkbox id="check" label="Check" [formField]="fields.check"/>
 <vq-switch id="switch" label="Switch" [formField]="fields.toggle"/>
 <vq-select id="select" label="Select" [options]="options" [clearable]="true" [formField]="fields.pick"/>
 <vq-multi-select id="multi" label="Multi" [options]="options" [clearable]="true" [formField]="fields.multi"/>
 <vq-radio id="radio" label="Radio" group="schema-radio" [options]="options" [formField]="fields.radio"/>
 <vq-textarea id="area" label="Textarea" [formField]="fields.area"/>
 <vq-number id="number" label="Number" [formField]="fields.number"/>
 <vq-slider id="slider" label="Slider" [minimum]="0" [maximum]="10" [formField]="fields.slider"/>
 <vq-tel id="tel" label="Phone" [formField]="fields.tel"/>
 <vq-input id="explicit-ro" label="Explicit readOnly" [readOnly]="true" [(value)]="explicit"/>
 <button id="focus-name" (click)="fields.name().focusBoundControl({preventScroll:true})">Focus name</button>
 <button id="focus-check" (click)="fields.check().focusBoundControl()">Focus check</button>
 <button id="focus-switch" (click)="fields.toggle().focusBoundControl()">Focus switch</button>
 <button id="focus-radio" (click)="fields.radio().focusBoundControl()">Focus radio</button>
 <button id="focus-select" (click)="fields.pick().focusBoundControl()">Focus select</button>
 <button id="focus-area" (click)="fields.area().focusBoundControl()">Focus textarea</button>
 <button id="focus-tel" (click)="fields.tel().focusBoundControl()">Focus phone</button>
 <output id="signal-model">{{ data().name }}|{{ data().check }}|{{ data().toggle }}|{{ data().pick }}|{{ data().multi.join(',') }}|{{ data().radio }}|{{ data().area }}|{{ data().number }}|{{ data().slider }}|{{ data().tel }}</output>
 <vq-input id="classic-required" label="Classic required" [formControl]="required"/>
 <button id="classic-reset" (click)="required.reset()">Reset</button>
 <button id="classic-disable" (click)="required.disable()">Disable</button>
 <output id="classic-required-state">{{required.value}}|{{required.invalid}}|{{required.touched}}|{{required.disabled}}</output>
 <vq-input id="rollback-input" label="Rollback text" [formControl]="text"/>
 <vq-checkbox id="rollback-check" label="Rollback checkbox" [formControl]="check"/>
 <vq-switch id="rollback-switch" label="Rollback switch" [formControl]="toggle"/>
 <vq-textarea id="rollback-area" label="Rollback textarea" [formControl]="area"/>
 <vq-radio id="rollback-radio" label="Rollback radio" group="classic-radio" [options]="options" [formControl]="radio"/>
 <output id="classic-model">{{text.value}}|{{check.value}}|{{toggle.value}}|{{area.value}}|{{radio.value}}|{{changes()}}</output>
 <vq-input id="direct" label="Direct" [(value)]="direct"/>
 <vq-input id="ngmodel" label="NgModel" [(ngModel)]="ngmodel"/>
 <output id="other-model">{{direct()}}|{{ngmodel}}</output>
 <vq-time id="second-grid" pickerVariant="slider" label="Second grid" minimum="09:00:30" maximum="09:02:30" [step]="60" [(value)]="seconds"/>
 <output id="second-model">{{seconds()}}</output>
 <vq-time id="minute-grid" label="Minute grid" minimum="23:00" maximum="01:00" [step]="1800" [(value)]="minutes"/>
 <output id="minute-model">{{minutes()}}</output>
 <vq-time id="wheel-time-grid" ariaLabel="Scrolling clock" pickerVariant="wheel" minimum="08:00" maximum="11:00" [step]="900" [(value)]="wheelTime"/>
 <output id="wheel-time-model">{{wheelTime()}}</output>
 <vq-time id="minute-slider-grid" pickerVariant="slider" ariaLabel="Minute slider" minimum="23:00" maximum="01:00" [step]="1800" [(value)]="sliderMinutes" (committed)="timeCommits.update(v=>v+1)"/>
 <output id="minute-slider-model">{{sliderMinutes()}}|{{timeCommits()}}</output>
 <vq-time id="pending-direct-time" label="Pending direct time" [(value)]="pendingDirectTime" (committed)="pendingTimeCommits.update(v=>v+1)"/>
 <output id="pending-direct-model">{{pendingDirectTime()}}|{{pendingTimeCommits()}}</output>
 <button id="write-pending-direct-time" (click)="pendingDirectTime.set('12:00')">Write direct time</button>
 <vq-time id="reactive-time-slider" pickerVariant="slider" label="Reactive time" minimum="09:00" maximum="09:10" [step]="300" [formControl]="reactiveTime" [pickerLabels]="{hour:'',minute:'Minute slot',apply:'Confirm',cancel:'Dismiss',clear:'Erase'}" (committed)="reactiveTimeCommits.update(v=>v+1)"/>
 <output id="reactive-time-model">{{reactiveTime.value}}|{{reactiveTime.valid}}|{{reactiveTime.touched}}</output>
 <output id="reactive-time-commits">{{reactiveTimeCommits()}}</output>
 <button id="reset-reactive-time" (click)="reactiveTime.reset('09:05')">Reset time</button>
 <button id="write-reactive-time" (click)="reactiveTime.setValue('09:00')">Write time</button>
 <button id="reset-same-reactive-time" (click)="reactiveTime.reset(reactiveTime.value)">Reset same time</button>
 <vq-time id="template-time-slider" pickerVariant="slider" label="Template time" minimum="08:00" maximum="10:00" [step]="900" [(ngModel)]="templateTime"/>
 <output id="template-time-model">{{templateTime}}</output>
 <vq-time id="disabled-time-slider" ariaLabel="Disabled time" [disabled]="true" value="09:00"/>
 <vq-time id="readonly-time-slider" ariaLabel="Readonly time" [readonly]="true" value="09:00"/>
 <vq-date id="custom-date" ariaLabel="Arrival date" [validationMessages]="{pattern: 'Enter a real calendar date.'}" minimum="2026-02-01" maximum="2026-02-28" [step]="2" [formControl]="dateControl" panelClass="custom-calendar" [panelWidth]="260">
   <span vq-picker-icon data-picker-icon>📅</span>
 </vq-date>
 <output id="date-control-state">{{dateControl.value}}|{{dateControl.invalid}}|{{dateControl.touched}}</output>
 <button id="write-date" (click)="dateControl.setValue('2026-02-09')">Write date</button>
 <button id="reset-date" (click)="dateControl.reset(dateControl.value)">Reset date</button>
 <vq-date id="calendar-keyboard" label="Calendar keyboard" [locale]="calendarLocale()" [firstDayOfWeek]="1" minimum="2028-01-01" maximum="2029-03-31" [(value)]="calendarDate"/>
 <output id="calendar-keyboard-model">{{calendarDate()}}</output>
 <button id="calendar-arabic" (click)="calendarLocale.set('ar-SA')">Arabic locale</button>
 <vq-date id="native-date" label="Native date" [pickerMode]="dateMode()" minimum="2026-02-01" maximum="2026-02-28" [(ngModel)]="nativeDate"/>
 <button id="switch-date-mode" (click)="dateMode.set(dateMode()==='native'?'custom':'native')">Switch date mode</button>
 <vq-time id="native-time" label="Native time" [pickerMode]="timeMode()" [step]="0.1" [(ngModel)]="nativeTime"/>
 <button id="switch-time-mode" (click)="timeMode.set(timeMode()==='native'?'custom':'native')">Switch time mode</button>
 <output id="native-picker-state">{{nativeDate}}|{{nativeTime}}</output>
 <vq-date id="native-reactive-date" label="Native reactive date" pickerMode="native" [formControl]="nativeReactiveDate"/>
 <output id="native-reactive-date-state">{{nativeReactiveDate.value}}|{{nativeReactiveDate.invalid}}</output>
 <button id="reset-native-reactive-date" (click)="nativeReactiveDate.reset(nativeReactiveDate.value)">Reset native date</button>
 <vq-time id="native-reactive-time" label="Native reactive time" pickerMode="native" [formControl]="nativeReactiveTime"/>
 <output id="native-reactive-time-state">{{nativeReactiveTime.value}}|{{nativeReactiveTime.invalid}}</output>
 <button id="reset-native-reactive-time" (click)="nativeReactiveTime.reset(nativeReactiveTime.value)">Reset native time</button>
 <vq-time id="fractional-time" pickerVariant="slider" label="Fractional time" minimum="09:00:00.100" maximum="09:00:01.100" [step]="0.1" [(value)]="fractionalTime"/>
 <output id="fractional-time-state">{{fractionalTime()}}</output>
 <vq-date id="sf-date" label="Signal date" [formField]="fields.date"/>
 <vq-time id="sf-time" label="Signal time" [formField]="fields.time"/>
 <output id="sf-pickers">{{data().date}}|{{data().time}}</output>

 <button id="before">Before</button><vq-button id="skip" tabindex="-1">Skip</vq-button>
 <vq-button id="normal">Normal</vq-button><vq-button id="bound-skip" [tabindex]="buttonTab()">Bound</vq-button>
 <vq-button id="camel-skip" [tabIndex]="-1">Camel</vq-button><button id="after">After</button>
 <button id="toggle-tab" (click)="buttonTab.set(0)">Enable bound button</button>
 <vq-table id="table" caption="Entries" [columns]="['name']" [rows]="rows" [(page)]="page" [(pageSize)]="size" (pageChange)="pageEvents.update(n=>n+1)" (pageSizeChange)="pageEvents.update(n=>n+1)"/>
 <button id="nan" (click)="page.set(nan)">NaN</button><button id="inf" (click)="page.set(inf)">Infinity</button>
 <button id="neg-inf" (click)="page.set(-inf)">Negative Infinity</button><button id="fraction" (click)="page.set(2.9)">Fractional page</button>
 <button id="large" (click)="page.set(999)">Out of range</button><button id="size-inf" (click)="size.set(inf)">Infinite size</button>
 <button id="size-fraction" (click)="size.set(1.9)">Fractional size</button>
 <output id="page-events">{{pageEvents()}}</output>
 <vq-password id="visibility" label="Visibility" [toggleable]="togglePassword()" [(value)]="password"/>
 <button id="password-toggle" (click)="togglePassword.update(v=>!v)">Toggle visibility affordance</button>
 <output id="password-value">{{password()}}</output>
 <vq-tel id="intl" label="International number" [(value)]="intl"/>
 <output id="intl-value">{{intl()}}</output>
 <vq-table id="sort-table" caption="Sortable" [columns]="sortColumns()" [rows]="sortRows"/>
 <button id="reorder-cols" (click)="sortColumns.set(['name','city'])">Reorder columns</button>
 <button id="hide-city" (click)="sortColumns.set(['name'])">Hide city</button>
 <button id="restore-city" (click)="sortColumns.set(['city','name'])">Restore city</button>
 <section id="form-field-fixture">
 <span id="existing-description">Existing description</span>
 <span id="first-description">First</span><span id="next-description">Next</span>
 <vq-form-field id="public-field-native" [ariaDescribedBy]="publicDescription()" label="Native email" hint="Company address" helpText="Use work account" warningText="Check domain">
   <span vqPrefix>@</span><input #vqField type="email" required [disabled]="publicDisabled()" aria-describedby="existing-description"/><span vqSuffix>mail</span>
 </vq-form-field>
 <button id="change-description" (click)="publicDescription.set('next-description')">Change description</button>
 <button id="disable-public-native" (click)="publicDisabled.set(true)">Disable native input</button>
 <form ngNoForm id="native-public-form">
   <vq-form-field id="public-field-native-submit" label="Native submit" validationMode="submit"><input #vqField type="email" required/></vq-form-field>
   <button type="submit" id="public-native-submit">Submit native</button><button type="reset" id="public-native-reset">Reset native</button>
 </form>
 <form [formGroup]="publicGroup" id="public-form">
 <vq-form-field id="public-field-reactive" label="Reactive email" validationMode="submit"><input #vqField id="owner-email" type="email" formControlName="email"/></vq-form-field>
 <button type="submit" id="public-submit">Submit</button><button type="reset" id="public-reset">Reset</button>
 </form>
 <vq-form-field id="public-field-signal" label="Signal field"><input #vqField [formField]="publicFields.email" type="email"/></vq-form-field>
 <button id="public-signal-reset" (click)="publicFields().reset({email:''})">Reset signal</button>
 <vq-form-field id="public-field-custom" #shell label="Custom control" controlId="manual-custom" hint="External hint" [invalid]="true" errorText="Externally rejected">
   <vq-input inputId="manual-custom" [ariaDescribedBy]="shell.descriptionIds() || ''" ariaLabel="Custom control"/>
 </vq-form-field>
 </section>
 <section id="labels-fixture">
 <vq-password id="label-password" label="Account password"/>
 <vq-search id="label-search" label="Find a record"/>
 <vq-tel id="label-tel" label="Phone"/>
 <vq-date id="label-date" label="Start date" inputId="start-date-editor"/>
 <vq-time id="label-time" label="Start time" [pickerMode]="labelPickerMode()"/>
 <vq-select id="label-select" label="Location" [options]="options" value="a" inputId="location-editor"/>
 <vq-multi-select id="label-multi" label="Departments" [options]="options" [value]="['a','b']"/>
 <vq-input id="label-optional" ariaLabel="Optional accessible name"/>
 <button id="label-native" (click)="labelPickerMode.set('native')">Switch to native time picker</button>
 </section>
 <section id="virtual-columns-fixture" style="width:min(100%,480px)">
  <ng-template #virtualColumnDetail let-row>{{row.id}}</ng-template>
  <vq-table id="virtual-columns-table" [rows]="manyColumnRows" [columns]="manyColumnKeys()" [virtualColumnWidth]="80" [virtualRowHeight]="56" [virtualViewportHeight]="260" [selectable]="true" [(selectedIds)]="manyColumnSelected" [detailTemplate]="manyColumnConflict()?virtualColumnDetail:undefined" />
  <button id="virtual-column-shrink" (click)="manyColumnKeys.set(manyColumnKeys().slice(0,10))">Shrink columns</button><button id="virtual-column-conflict" (click)="manyColumnConflict.update(v=>!v)">Toggle details</button><output id="virtual-column-state">{{manyColumnSelected().join(',')}}</output>
 </section>
 <section id="sticky-table-fixture" [style.width]="stickyNarrow()?'160px':'min(100%, 480px)'">
  <vq-table id="sticky-table" [rows]="stickyRows" [columnDefinitions]="stickyColumns" [stickyHeader]="true" maxHeight="180px"/>
  <button id="sticky-narrow" (click)="stickyNarrow.update(n=>!n)">Toggle width</button>
 </section>
 <section id="details-table-fixture" style="width:min(100%,420px)">
  <ng-template #detail let-row><button type="button" (click)="detailActions.update(n=>n+1)" (keydown.f2)="detailsExpanded.set([])">Action for {{row.name}}</button></ng-template>
  <vq-table id="details-table" [rows]="detailRows()" [columns]="['name']" dataMode="external" [totalRows]="4" [(page)]="detailPage" [pageSize]="2" [detailTemplate]="detail" [(expandedIds)]="detailsExpanded" [rowExpandable]="detailEligible" [loading]="detailLoading()" [keepRowsWhileLoading]="false" [errorText]="detailError()" [virtualRowHeight]="detailVirtual()?56:0" />
  <button id="details-next" (click)="detailPage.set(2);detailRows.set([{id:'c',name:'Charlie'},{id:'d',name:'Delta'}])">Owner next</button><button id="details-first" (click)="detailPage.set(1);detailRows.set([{id:'a',name:'Alpha'},{id:'b',name:'Beta'}])">Owner first</button>
  <button id="details-loading" (click)="detailLoading.update(v=>!v)">Toggle loading</button><button id="details-error" (click)="detailError.update(v=>v?'':'Server unavailable')">Toggle error</button><button id="details-virtual" (click)="detailVirtual.update(v=>!v)">Toggle virtual</button><output id="details-state">{{detailsExpanded().join(',')}}|{{detailActions()}}</output>
 </section>
 <section id="external-table-fixture">
 <vq-table id="external-table" caption="External page" [columns]="['name']" [rows]="externalRows()" dataMode="external" [totalRows]="externalTotal()" [loading]="externalBusy()" [(page)]="externalPage" [(pageSize)]="externalSize" [(filterText)]="externalFilter" [sortColumn]="externalSort()" [sortDirection]="externalDirection()" [searchable]="true" [selectable]="true" [(selectedIds)]="externalSelection" [rowSelectable]="eligible" (queryChanged)="recordQuery($event)" (pageInvalidated)="recordInvalidation($event)" />
 <button id="external-next-response" (click)="externalRows.set([{id:'d',name:'Delta'},{id:'e',name:'Epsilon',locked:true}])">Apply next page</button>
 <button id="external-shrink" (click)="externalTotal.set(1)">Shrink total</button>
 <button id="external-loading" (click)="externalBusy.set(!externalBusy())">Toggle loading</button>
 <button id="external-reset" (click)="externalPage.set(9); externalSelection.set(['z'])">Set external page and selection</button>
 <output id="external-selection">{{externalSelection().join(',')}}</output>
 <output id="external-query">{{externalRequests()}}|{{lastExternalQuery()}}</output>
 <output id="external-page-model">{{externalPage()}}</output>
 <output id="external-invalidation">{{externalInvalidations()}}</output>
 <button id="external-correct" (click)="externalPage.set(1);externalRows.set([{id:'new',name:'Replacement'}])">Correct page and rows</button>
 </section>
 <vq-password id="skip-password" label="Skip password" tabindex="-1"/>
 <vq-select id="skip-select" label="Skip select" tabindex="-1" [options]="options" value="a" [clearable]="true" [searchable]="true"/>
 <vq-password id="bound-password" label="Bound password" [tabIndex]="passwordTab()"/>
 <button id="restore-tab" (click)="passwordTab.set(0)">Restore focus order</button>
 <vq-date id="fractional-date" label="Decimal step" value="2026-02-01" [step]="0.1"/>
 <vq-date id="integer-date" label="Integer step" value="2026-02-01" [step]="3"/>
 <vq-date id="minimum-date" label="Minimum step" value="2026-02-01" minimum="2026-02-01" [step]="2"/>
 <vq-dialog id="picker-dialog" title="Edit" trigger="Open" [escapeCloses]="dialogEscape()">
   <vq-select id="dialog-select" label="Pick" [options]="options" [searchable]="true"/>
   <vq-multi-select id="dialog-multi" label="Pick many" [options]="options" [searchable]="true"/>
   <vq-date id="dialog-date" label="Pick date" value="2026-02-01"/>
   <vq-time id="dialog-time" label="Pick time" value="09:00"/>
 </vq-dialog>
 <button id="no-dialog-escape" (click)="dialogEscape.set(false)">Keep dialog on Escape</button>
 <div style="width:min(100%,320px)" [attr.dir]="persistDir()">
 <ng-template #persistFirst><label>Persistent first<input aria-label="Persistent first input"/></label></ng-template><ng-template #persistSecond><label>Persistent second<input aria-label="Persistent second input"/></label></ng-template>
 <vq-tabs id="persistent-tabs" [items]="persistOrder(persistFirst,persistSecond)" selectionMode="id" [(selectedId)]="persistSelected" [preserveContent]="true" overflowMode="scroll" (keydown.f2)="persistSelected.set('b')"/>
 </div><button id="persist-rtl" (click)="persistDir.set(persistDir()==='ltr'?'rtl':'ltr')">Toggle tabs direction</button><button id="persist-reorder" (click)="persistReverse.set(!persistReverse())">Reorder tabs</button><button id="persist-last" (click)="persistSelected.set('d')">Select last tab</button>
 <vq-tabs id="fallback-tabs" [items]="panels()" [(selected)]="tab" (selectedChange)="tabEvents.update(n=>n+1)"/>
 <vq-stepper id="fallback-stepper" [items]="panels()" [(step)]="step" (stepChange)="stepEvents.update(n=>n+1)" (finished)="finishEvents.update(n=>n+1)"/>
 <button id="disable-panel" (click)="panels.set([{label:'One',content:'First',disabled:true},{label:'Two',content:'Second'}])">Disable first panel</button>
 <button id="no-panels" (click)="panels.set([])">Remove panels</button>
 <button id="restore-panels" (click)="panels.set([{label:'Three',content:'Third'}])">Restore panel</button>
 <output id="panel-values">{{tab()}}|{{step()}}|{{tabEvents()}}|{{stepEvents()}}|{{finishEvents()}}</output>
 <section id="customization-fixture">
  <span id="custom-native-label">Account code</span>
  <vq-input id="custom-native" ariaLabelledBy="custom-native-label" inputId="custom-native-input" width="240px" height="52px" accentColor="#8a237b" borderColor="#123456" backgroundColor="#abcdef" textColor="#102030" radius="14px" focusColor="#1a2b3c" controlClass="my-inner" prefixIcon="✱" suffixText="USD" [minLength]="2" nativePattern="[A-Z]+" inputMode="text" hint="Expected code" warningText="Check currency" warningIcon="!" helpText="Helpful explanation" helpIcon="?" tooltip="Not shown" [(value)]="customValue" (committed)="customEvents.update(n=>n+1)"/>
  <output id="custom-native-model">{{customValue()}}|{{customEvents()}}</output>
  <button id="custom-native-update" (click)="customValue.set('MODEL')">Update directly</button>
  <vq-input id="custom-unsafe" ariaLabel="Safe CSS" [backgroundColor]="unsafeCss" width="120px;display:none"/>
  <vq-input id="custom-unsafe-token" ariaLabel="Color token only" backgroundColor="var(--not-a-color)" style="--not-a-color:url(data:image/gif;base64,R0lGODlhAQABAAAAACw=)"/>
  <vq-input id="custom-reactive" ariaLabel="Validated account" [formControl]="customForm" [invalid]="customForm.invalid" errorText="Uppercase only" (committed)="reactiveEvents.update(n=>n+1)"/>
  <output id="custom-reactive-model">{{customForm.value}}|{{customForm.invalid}}|{{reactiveEvents()}}</output>
  <button id="custom-reactive-update" (click)="customForm.setValue('SERVER')">Update form</button>
  <vq-input id="custom-rollback" ariaLabel="Rollback" [formControl]="text" (committed)="rollbackEvents.update(n=>n+1)"/>
  <output id="custom-rollback-events">{{rollbackEvents()}}</output>
  <vq-input id="custom-signal" ariaLabel="Signal name" [formField]="customSignalForm.value" (committed)="signalEvents.update(n=>n+1)"/>
  <output id="custom-signal-events">{{signalEvents()}}</output>
  <vq-textarea id="custom-area" ariaLabel="Notes" [rows]="6" resize="none" controlClass="my-area"/>
  <vq-password id="custom-password" ariaLabel="Secret" showLabel="Reveal secret" hideLabel="Mask secret" showIcon="+" hideIcon="-" (visibilityChanged)="visibilityEvent.set($event)"/>
  <output id="custom-visibility-event">{{visibilityEvent()}}</output>
  <vq-search id="custom-field-search" ariaLabel="Find account" [showSearchIcon]="false" clearIcon="E" clearLabel="Erase query" value="Search" (cleared)="clearedEvents.update(n=>n+1)"/>
  <output id="custom-cleared-events">{{clearedEvents()}}</output>
  <vq-tel id="custom-tel" ariaLabel="Phone" countryLabel="Dialling prefix" [showFlags]="false"/>
  <vq-slider id="custom-slider" ariaLabel="Weight" [minimum]="0" [maximum]="100" [value]="7" [showValue]="true" unit="kg"/>
 </section>
 <section id="overlay-fixture" style="display:none;position:fixed;left:12px;top:20px;width:300px;height:96px;overflow:hidden;transform:translateZ(0);z-index:1;background:white">
   <div data-overlay="select"><vq-select label="Overlay select" [options]="options" [searchable]="true"/></div>
   <div data-overlay="multi"><vq-multi-select label="Overlay multi" [options]="options" [searchable]="true"/></div>
   <div data-overlay="date"><vq-date label="Overlay date" value="2026-02-01"/></div>
   <div data-overlay="time"><vq-time label="Overlay time" value="09:00"/></div>
   <output id="overlay-sentinel">Following field</output>
 </section>
 <section id="choice-fixture" style="max-width:320px">
   <span id="external-choice-name">External choice name</span>
   <vq-checkbox id="choice-checkbox" ariaLabel="Accept terms" height="48px" [(checked)]="choiceChecked" [(indeterminate)]="choiceMixed" controlClass="choice-native" [invalid]="true" errorText="Required choice" warningText="Double check" warningIcon="!" helpText="Choice help"/>
   <output id="choice-checkbox-model">{{choiceChecked()}}|{{choiceMixed()}}</output>
   <vq-checkbox id="choice-labeled-checkbox" label="Visible checkbox" labelPosition="before"/>
   <vq-switch id="choice-switch" ariaLabelledBy="external-choice-name" height="48px"/>
   <vq-radio id="choice-plain" ariaLabel="Plain choice" height="48px" group="plain-choice" [options]="options" value="a"/>
   <vq-radio id="choice-boxed" ariaLabel="Boxed choice" group="boxed-choice" [options]="options" value="a" radioStyle="boxed" orientation="vertical" optionClass="choice-row" optionGap="9px"/>
   <ng-template #customChoice let-option let-selected="selected"><strong>Choice {{option.label}}</strong>@if(selected){<span>Selected</span>}</ng-template>
   <ng-template #customSummary let-summary><strong>Custom {{summary}}</strong></ng-template>
   <vq-multi-select id="tag-multi" label="Freeform choice" [options]="[{id:'a',label:'Alpha'},{id:'d',label:'Disabled',disabled:true}]" [formControl]="freeTags" [tagMode]="true" [tagMaxLength]="8" [maxSelected]="3" (tagCreated)="tagMultiCreated.update(n=>n+1)" (committed)="tagMultiCommitted.update(n=>n+1)"/>
   <button id="tag-multi-reject" (click)="tagMultiReject.update(v=>!v)">Toggle tag rejection</button><output id="tag-multi-state">{{freeTags.value.join(',')}}|{{tagMultiCreated()}}|{{tagMultiCommitted()}}</output>
   <vq-multi-select id="limited-multi" label="Limited choices" [options]="[{id:'a',label:'Alpha'},{id:'b',label:'Beta'},{id:'c',label:'Charlie',disabled:true},{id:'d',label:'Delta'}]" [formControl]="limitedMulti" [maxSelected]="limitedCap()" [maxVisibleChips]="1" [bulk]="true" validationMode="always" (committed)="limitedCommits.update(n=>n+1)"/>
   <button id="limited-zero" (click)="limitedCap.set(0)">Zero max</button><button id="limited-raise" (click)="limitedCap.set(4)">Raise max</button><output id="limited-state">{{limitedMulti.value.join(',')}}|{{limitedMulti.valid}}|{{limitedCommits()}}</output>
   <vq-select id="controlled-choice" label="Controlled single" [options]="groupedOptions" [open]="controlledOpen()" [searchable]="true" [disabled]="controlledDisabled()" (openChange)="controlledRequest($event,false)" (expandedChange)="controlledActual.update(a=>[...a,$event])"/>
   <vq-multi-select id="controlled-multi" label="Controlled multiple" [options]="groupedOptions" [open]="controlledMultiOpen()" [searchable]="true" (openChange)="controlledRequest($event,true)" (expandedChange)="controlledMultiActual.update(a=>[...a,$event])"/>
   <button id="control-open-owner" (click)="controlledOpen.update(v=>!v)">Owner toggle open</button><button id="control-open-accept" (click)="controlledAccept.update(v=>!v)">Toggle accept</button><button id="control-open-disable" (click)="controlledDisabled.update(v=>!v)">Toggle disabled</button>
   <output id="controlled-state">{{controlledOpen()}}|{{controlledRequests().join(',')}}|{{controlledActual().join(',')}}|{{controlledMultiOpen()}}|{{controlledMultiRequests().join(',')}}|{{controlledMultiActual().join(',')}}</output>
   <span id="grouped-label">Grouped label</span>
   <vq-select id="grouped-choice" ariaLabelledBy="grouped-label" [options]="groupedOptions" [(value)]="groupedValue" [searchable]="true" [optionTemplate]="customChoice" [selectionTemplate]="customSummary"/>
   <vq-multi-select id="grouped-multi" label="Grouped multiple" [options]="groupedOptions" [(value)]="groupedMulti" [searchable]="true" [bulk]="true"/>
   <vq-select id="remote-choice" label="Remote choice" [options]="remoteChoiceOptions()" [(value)]="remoteChoiceValue" [searchable]="true" filterMode="external" [resultQuery]="remoteResultQuery()" (searchChange)="remoteQuery.set($event)" (keydown.f2)="acceptRemote()" (keydown.f3)="replaceRemote()"/>
   <output id="grouped-values">{{groupedValue()}}|{{groupedMulti().join(',')}}|{{remoteChoiceValue()}}</output>
   <vq-select id="choice-select" ariaLabel="Single choice" [options]="options" value="a" [clearable]="true" clearText="Reset selection" [searchable]="true" searchPlaceholder="Find choices" [panelWidth]="260" optionGap="8px" selectedIcon="★" caretIcon="▾" panelClass="choice-panel" listClass="choice-list" optionClass="choice-option" [loading]="choiceLoading()" loadingText="Waiting for choices" (expandedChange)="choiceExpansions.update(v=>v+($event?'O':'C'))"/>
   <button id="choice-toggle-load" (click)="choiceLoading.update(v=>!v)">Toggle choice loading</button>
   <output id="choice-expanded">{{choiceExpansions()}}</output>
   <vq-multi-select id="choice-multi-default" ariaLabel="Several choices" [options]="options" [value]="['a','b']"/>
   <vq-multi-select id="choice-multi" ariaLabel="Custom choices" [options]="options" [(value)]="choiceValues" summaryMode="labels" [showChips]="choiceChips()" chipClass="choice-chip" chipRemoveIcon="−" removeLabel="Unselect" [bulk]="true" selectMatchesText="Select visible" [showCaret]="false" [searchable]="true" [clearable]="true" clearText="Reset all" [panelWidth]="260" optionGap="8px"/>
   <span id="external-select-label">Deployment environment</span><span id="external-multi-label">Deployment regions</span>
   <vq-select id="choice-required-select" ariaLabelledBy="external-select-label" [options]="options" [required]="true" validationMode="always" [(value)]="requiredSelect" [readonly]="choiceReadOnly()" [disabled]="choiceDisabled()"/>
   <vq-multi-select id="choice-required-multi" ariaLabelledBy="external-multi-label" [options]="options" [required]="true" validationMode="always" [(value)]="requiredMulti" summaryMode="labels" [readonly]="choiceReadOnly()" [disabled]="choiceDisabled()"/>
   <button id="choice-readonly" (click)="choiceReadOnly.set(!choiceReadOnly())">Toggle choice readonly</button>
   <button id="choice-disabled" (click)="choiceDisabled.set(!choiceDisabled())">Toggle choice disabled</button>
   <output id="choice-required-model">{{requiredSelect()}}|{{requiredMulti().join(',')}}</output>
   <button id="choice-toggle-chips" (click)="choiceChips.update(v=>!v)">Toggle chips</button>
   <output id="choice-multi-model">{{choiceValues().join(',')}}</output>
   <vq-multi-select id="retained-direct" label="Direct protected selections" [options]="remoteOptions()" [(value)]="retainedDirect" [clearable]="true" [bulk]="true" [searchable]="true" [allowRemoveUnavailable]="allowUnavailable()" (cleared)="retainedClears.update(n=>n+1)"/>
   <vq-multi-select id="retained-reactive" label="Reactive protected selections" [options]="remoteOptions()" [formControl]="retainedReactive" [clearable]="true"/>
   <vq-multi-select id="retained-template" label="Template protected selections" [options]="remoteOptions()" [(ngModel)]="retainedTemplate" [clearable]="true"/>
   <vq-multi-select id="retained-signal" label="Signal protected selections" [options]="remoteOptions()" [formField]="retainedField.keys" [clearable]="true"/>
   <vq-multi-select id="retained-rollback" label="Rejected protected selections" [options]="remoteOptions()" [formControl]="retainedRollback" [clearable]="true" (committed)="rollbackCommits.update(n=>n+1)" (cleared)="rollbackClears.update(n=>n+1)"/>
   <button id="allow-rollback-clear" (click)="rejectClear.set(false)">Allow clear</button>
   <output id="rollback-clear-state">{{retainedRollback.value.join(',')}}|{{rollbackCommits()}}|{{rollbackClears()}}</output>
   <button id="allow-unavailable" (click)="allowUnavailable.set(true)">Allow unavailable removal</button>
   <button id="remote-page" (click)="remoteOptions.set([{id:'x',label:'Previously unavailable'},{id:'c',label:'Disabled',disabled:true}])">Replace remote page</button>
   <button id="retained-reset" (click)="retainedReactive.reset([]); retainedData.set({keys:[]}); retainedTemplate=[]; retainedDirect.set([])">Reset all models</button>
   <output id="retained-state">{{retainedDirect().join(',')}}|{{retainedReactive.value.join(',')}}|{{retainedTemplate.join(',')}}|{{retainedData().keys.join(',')}}|{{retainedClears()}}</output>
 </section>
 `})
class Consumer {
 drawerVisible=signal(false);drawerMode=signal<'modal'|'persistent'>('persistent');drawerPending=signal(false);drawerOpened=signal(0);drawerClosed=signal(0);drawerOutside=signal(0);

 clippedOpen=signal(false);clippedPolicy=signal<'reposition'|'close'|'ignore'>('reposition');clippedCloses=signal(0);

 pickerDate=signal('2024-02-01');pickerTime=signal('09:30');pickerRange=signal<[string,string]>(['2024-02-01','2024-02-03']);pickerDateOpen=signal(false);pickerTimeOpen=signal(false);pickerRangeOpen=signal(false);pickerNative=signal(false);pickerAccept=signal(false);pickerUnavailable=(iso:string)=>iso==='2024-02-10';pickerRequest(open:boolean,type:'date'|'time'|'range'){if(this.pickerAccept())(type==='date'?this.pickerDateOpen:type==='time'?this.pickerTimeOpen:this.pickerRangeOpen).set(open);}

 manyColumnKeys=signal(Array.from({length:1000},(_,i)=>'c'+i));manyColumnRows:Array<VqTableRow>=Array.from({length:10000},(_,i)=>({id:'r'+i,c0:'First '+i,c500:'Middle '+i,c999:'Last '+i}));manyColumnSelected=signal<string[]>([]);manyColumnConflict=signal(false);

 stickyNarrow=signal(false);stickyColumns:VqTableColumn[]=[{key:'first',label:'First',width:'72px',sticky:'start'},{key:'second',label:'Second',width:'76px',sticky:'start'},{key:'middle',label:'Middle',width:'260px'},{key:'more',label:'More',width:'260px'},{key:'last',label:'Last',width:'72px',sticky:'end'}];stickyRows:Array<VqTableRow>=Array.from({length:8},(_,i)=>({id:String(i),first:'A'+i,second:'B'+i,middle:'Long middle '+i,more:'Long more '+i,last:'Z'+i}));

 detailRows=signal<VqTableRow[]>([{id:'a',name:'Alpha'},{id:'b',name:'Beta'}]);detailPage=signal(1);detailsExpanded=signal<string[]>([]);detailLoading=signal(false);detailError=signal('');detailVirtual=signal(false);detailActions=signal(0);detailEligible=(row:VqTableRow)=>row.id!=='b';

 resizeWidth=signal(220);resizeHeight=signal(160);resizeAvailable=signal(300);resizeDisabled=signal(false);resizeAxis=signal<'inline'|'block'|'both'>('both');resizeCount=signal(0);resizeActions=signal(0);
 typedOptions=signal<{id:string;label:string;disabled?:boolean;value:{id:number;name:string}}[]>([{id:'a',label:'Alpha',value:{id:1,name:'Option Alpha'}},{id:'b',label:'Beta',value:{id:2,name:'Option Beta'}},{id:'duplicate',label:'Duplicate Alpha',value:{id:1,name:'Duplicate'}}]);typedCompare=(a:{id:number},b:{id:number})=>a.id===b.id;typedDisplay=(value:{name:string})=>value.name;typedSingle=new FormControl<{id:number;name:string}|null>({id:1,name:'Owner Alpha'});typedMulti=new FormControl<{id:number;name:string}[]>([{id:1,name:'Owner Alpha'}],{nonNullable:true});typedSingleCommits=signal(0);typedMultiCommits=signal(0);typedReject=signal(false);
 refreshTyped(){this.typedOptions.set([{id:'a',label:'Refreshed Alpha',value:{id:1,name:'Refreshed option Alpha'}},{id:'b',label:'Beta',value:{id:2,name:'Option Beta'}}]);}
 freeTags=new FormControl<string[]>(['d','unknown'],{nonNullable:true});tagMultiCreated=signal(0);tagMultiCommitted=signal(0);tagMultiReject=signal(false);
 limitedMulti=new FormControl<string[]>(['c','missing'],{nonNullable:true});limitedCap=signal(3);limitedCommits=signal(0);

 localizedAmount=new FormControl<number|null>(12.5);localizedCommits=signal(0);localizedReject=signal(false);localizedFormatter=(n:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);localizedParser=(raw:string)=>{const value=raw.trim();if(!/^\$?(?:\d+(?:,\d{3})*|\d+)(?:\.\d+)?$/.test(value))return undefined;return Number(value.replace(/[$,]/g,''));};private localizedSubscription=this.localizedAmount.valueChanges.subscribe(n=>{if(this.localizedReject()&&n===99)this.localizedAmount.setValue(12.5,{emitEvent:false});});

 controlledOpen=signal(false);controlledMultiOpen=signal(false);controlledAccept=signal(false);controlledDisabled=signal(false);controlledRequests=signal<boolean[]>([]);controlledMultiRequests=signal<boolean[]>([]);controlledActual=signal<boolean[]>([]);controlledMultiActual=signal<boolean[]>([]);controlledRequest(open:boolean,multi:boolean){(multi?this.controlledMultiRequests:this.controlledRequests).update(a=>[...a,open]);if(this.controlledAccept())(multi?this.controlledMultiOpen:this.controlledOpen).set(open);}

 advancedTags=new FormControl<string[]>(['one'],{nonNullable:true});tagCommits=signal(0);tagReject=signal(false);private tagSubscription=this.advancedTags.valueChanges.subscribe(values=>{if(this.tagReject()&&values.includes('reject'))this.advancedTags.setValue(['one'],{emitEvent:false});});

 exclusiveSelection=new FormControl<string[]>(['a'],{nonNullable:true});exclusiveCommits=signal(0);exclusiveReject=signal(false);exclusiveMode=signal<'single'|'multiple'>('single');private exclusiveSubscription=this.exclusiveSelection.valueChanges.subscribe(value=>{if(this.exclusiveReject()&&value[0]==='b')this.exclusiveSelection.setValue(['a'],{emitEvent:false});});

 autoNotes=new FormControl('',{nonNullable:true});searchQuery=new FormControl('',{nonNullable:true});searchPending=signal(false);searchEvents=signal<string[]>([]);nativeSearchCount=signal(0);

 pointerItems=signal<readonly VqReorderItem[]>([{id:"a",label:"Alpha"},{id:"b",label:"Beta"},{id:"c",label:"Charlie"},{id:"locked",label:"Locked",disabled:true},{id:"tail",label:"Tail"}]);pointerReceipt=signal("");pointerCount=signal(0);pointerKeys(){return this.pointerItems().map(item=>item.id).join(",");}pointerOwnerChange(){this.pointerItems.update(items=>[items[1],items[0],...items.slice(2)]);}

 verticalRange=signal<[number,number]>([20,80]);rangeFormat=(v:number)=>v+" dollars";
 sharedDates=signal<[string,string]>(['2026-12-28','2026-12-31']);policyDate=signal('2026-12-29');policyTime=signal('08:00');
 dateUnavailable=(date:string)=>date==='2026-12-30';rangeUnavailable=(range:{start:string;end:string})=>range.start==='2026-12-29'&&range.end==='2026-12-31';timeUnavailable=(time:string)=>time==='10:30';

 persistReverse=signal(false);persistOrder(first:any,second:any){const items=[{id:"a",label:"Overview with long label",content:first},{id:"b",label:"Settings with long label",content:second},{id:"c",label:"History and auditing",content:"Third panel"},{id:"d",label:"Final and delivery information",content:"Last panel"}];return this.persistReverse()?[...items].reverse():items;}
 persistDir=signal<"ltr"|"rtl">("ltr");persistSelected=signal<string|null>("a");
 groupedOptions:readonly VqOption[]=[{id:"a",label:"Alpha",group:"First group",description:"Primary",icon:"check"},{id:"b",label:"Beta",group:"First group"},{id:"c",label:"Charlie",group:"Second group"},{id:"a",label:"Duplicate",group:"Second group"}];
 groupedValue=signal("a");groupedMulti=signal<string[]>(["a"]);
 remoteChoiceOptions=signal<readonly VqOption[]>([{id:"old",label:"Old response"}]);remoteResultQuery=signal("");remoteQuery=signal("");remoteChoiceValue=signal("");
 acceptRemote(){this.remoteChoiceOptions.set([{id:"new",label:"Remote supplied result"},{id:"next",label:"Remote second"}]);this.remoteResultQuery.set(this.remoteQuery());}
 replaceRemote(){this.remoteChoiceOptions.set([{id:"replacement",label:"Replacement result"}]);}

 scopeActive=signal(false);innerScopeActive=signal(false);splitSize=signal(50);splitCollapsed=signal<VqSplitterCollapse>('none');
 externalPopup=signal(false);overlayOpened=signal(0);overlayClosed=signal(0);transformedAlive=signal(true);transformedActions=signal(0);transformedClosed=signal(0);
 virtualItems=signal(Array.from({length:10000},(_,index)=>({id:String(index),label:'Item '+(index+1)})));virtualKey=signal<string|null>(null);
 rotateVirtual(){this.virtualItems.update(items=>[...items.slice(-10),...items.slice(0,-10)]);}
 reorderItems=signal<readonly VqReorderItem[]>([{id:'a',label:'First'},{id:'b',label:'Second'},{id:'c',label:'Third'},{id:'locked',label:'Locked',disabled:true},{id:'d',label:'Last'}]);reorderReceipt=signal('');
 cascadeOptions=signal<VqCascaderOption[]>([{id:'asia',label:'Asia',children:[{id:'india',label:'India',children:[{id:'chennai',label:'Chennai'},{id:'blocked',label:'Restricted',disabled:true}]}]},{id:'lazy',label:'Lazy',hasChildren:true}]);
 nullableCascade=new FormControl<string[]>(['one']);nullableDate=new FormControl<[string,string]>(['2026-12-28','2026-12-31']);nullableTime=new FormControl<[string,string]>(['08:00','17:00']);nullableSlider=new FormControl<[number,number]>([25,75]);nullableRequired=signal(false);
 resetNullable(){this.nullableCascade.reset();this.nullableDate.reset();this.nullableTime.reset();this.nullableSlider.reset();}
 cascadeValue=signal<string[]>([]);cascadeRequests=signal<string[]>([]);cascadeControl=new FormControl<string[]>(['asia'],{nonNullable:true});
 requestCascade(path:string[]){this.cascadeRequests.set(path);this.cascadeOptions.update(items=>items.map(item=>item.id===path[0]?{...item,loading:true}:item));}
 resolveCascade(){this.cascadeOptions.update(items=>items.map(item=>item.id==='lazy'?{...item,loading:false,children:[{id:'new',label:'Loaded item'}]}:item));}
 menuItems=signal<VqMenuItem[]>([{id:'export',label:'Export',children:[{id:'csv',label:'CSV'},{id:'pdf',label:'PDF',disabled:true}]},{id:'sep',label:'',kind:'separator'},{id:'notifications',label:'Notifications',kind:'checkbox',checked:false}]);
 menuPath=signal<string[]>([]);
 menuChecked(path:string[],checked:boolean){this.menuPath.set(path);this.menuItems.update(items=>items.map(item=>item.id===path[0]?{...item,checked}:item));}
 otpValue=signal('');otpComplete=signal(0);otpControl=new FormControl('',{nonNullable:true});otpFields=form(signal({entry:''}));
 noticeService=inject(VqNoticeService);firstHost=signal(true);firstNotice?:VqNoticeRef;noticeResults=signal<string[]>([]);
 queueNotices(){this.firstNotice=this.noticeService.enqueue('First',{action:'Undo'});this.firstNotice.result.then(r=>this.noticeResults.update(v=>[...v,r]));this.noticeService.enqueue('Second',{duration:0}).result.then(r=>this.noticeResults.update(v=>[...v,r]));}
 overflowNotices(){for(let i=0;i<51;i++)this.noticeService.enqueue('Notice '+i,{duration:0}).result.then(r=>this.noticeResults.update(v=>[...v,r]));}
 selectionOptions=[{id:'a',label:'Alpha',description:'First choice',icon:'check'},{id:'b',label:'Beta',description:'Second choice'},{id:'d',label:'Disabled',disabled:true}];
 selectionList=signal<string[]>(['a','d','missing']);
 multiToggleControl=new FormControl<string[]>(['a'],{nonNullable:true});
 dates=signal<[string,string]>(['2026-12-28','2026-12-31']);dateCommits=signal(0);
 times=signal<[string,string]>(['22:00','06:00']);overnight=signal(false);
 localDateControl=new FormControl<[string,string]>(['2026-12-28','2026-12-31'],{nonNullable:true});
 timeFields=form(signal({entry:['09:00','17:00'] as [string,string]}));
 range=signal<[number,number]>([20,80]);rangeCommits=signal(0);
 rangeControl=new FormControl<[number,number]>([25,75],{nonNullable:true});rangeReactiveCommits=signal(0);rejectRange=false;
 rangeFields=form(signal({entry:[25,75] as [number,number]}));
 private rangeSubscription=this.rangeControl.valueChanges.subscribe(v=>{if(this.rejectRange)this.rangeControl.setValue([25,75],{emitEvent:false})});

 locked=signal(true);disabled=signal(false);
 data=signal({name:'Keep',check:false,toggle:false,pick:'a',multi:['a'],radio:'a',area:'Keep textarea',number:3,slider:3,tel:'+91123',date:'2026-02-01',time:'09:00'});
 fields=form(this.data,p=>{
  readonlyField(p.name,()=>this.locked());readonlyField(p.check,()=>this.locked());
  readonlyField(p.toggle,()=>this.locked());readonlyField(p.pick,()=>this.locked());
  readonlyField(p.multi,()=>this.locked());readonlyField(p.radio,()=>this.locked());
  readonlyField(p.area,()=>this.locked());readonlyField(p.number,()=>this.locked());
  readonlyField(p.slider,()=>this.locked());readonlyField(p.tel,()=>this.locked());
  disabledField(p.name,()=>this.disabled());
 });
 options=[{id:'a',label:'Alpha'},{id:'b',label:'Beta'},{id:'c',label:'Disabled',disabled:true}];
 explicit='Explicit';required=new FormControl('initial',{nonNullable:true,validators:[Validators.required]});text=new FormControl('safe',{nonNullable:true});check=new FormControl(false,{nonNullable:true});toggle=new FormControl(false,{nonNullable:true});
 area=new FormControl('safe-area',{nonNullable:true});radio=new FormControl('a',{nonNullable:true});
 changes=signal(0);
 constructor(){this.typedSingle.valueChanges.subscribe(value=>{if(this.typedReject()&&value?.id===2)this.typedSingle.setValue({id:1,name:"Owner Alpha"},{emitEvent:false});});this.typedMulti.valueChanges.subscribe(value=>{if(this.typedReject()&&value.some(entry=>entry.id===2))this.typedMulti.setValue([{id:1,name:"Owner Alpha"}],{emitEvent:false});});this.freeTags.valueChanges.subscribe(value=>{if(this.tagMultiReject()&&value.length>2)this.freeTags.setValue(['d','unknown'],{emitEvent:false});});
  this.text.valueChanges.subscribe(()=>{this.changes.update(n=>n+1);this.text.setValue('safe',{emitEvent:false});});
  this.check.valueChanges.subscribe(()=>{this.changes.update(n=>n+1);this.check.setValue(false,{emitEvent:false});});
  this.toggle.valueChanges.subscribe(()=>{this.changes.update(n=>n+1);this.toggle.setValue(false,{emitEvent:false});});
  this.area.valueChanges.subscribe(()=>{this.changes.update(n=>n+1);this.area.setValue('safe-area',{emitEvent:false});});
  this.retainedRollback.valueChanges.subscribe(()=>{if(this.rejectClear())this.retainedRollback.setValue(['a','c','x'],{emitEvent:false});});
  this.radio.valueChanges.subscribe(()=>{this.changes.update(n=>n+1);this.radio.setValue('a',{emitEvent:false});});
 }
 direct=signal('direct');ngmodel='classic';
 seconds=signal('09:00:30');minutes=signal('23:30');
 sliderMinutes=signal('23:30');wheelTime=signal('09:30');timeCommits=signal(0);
 pendingDirectTime=signal('09:00');pendingTimeCommits=signal(0);
 reactiveTime=new FormControl('09:00',{nonNullable:true,validators:[Validators.required]});reactiveTimeCommits=signal(0);templateTime='08:30';
 calendarDate=signal('2028-01-31');calendarLocale=signal('fr-FR');
 dateControl=new FormControl('2026-02-01',{nonNullable:true});nativeDate='2026-02-03';nativeTime='09:00:00.100';dateMode=signal<'native'|'custom'>('native');timeMode=signal<'native'|'custom'>('native');fractionalTime=signal('09:00:00.100');
 nativeReactiveDate=new FormControl('2026-02-03',{nonNullable:true});nativeReactiveTime=new FormControl('09:30',{nonNullable:true});
 buttonTab=signal(-1);
 rows=[{id:'a',name:'Alpha'},{id:'b',name:'Beta'},{id:'c',name:'Gamma'}];
 togglePassword=signal(true);password=signal('secret');
 intl=signal('');
 sortColumns=signal<readonly string[]>(['city','name']);
 sortRows=[{id:'a',city:'B',name:'First'},{id:'b',city:'A',name:'Second'}];
 publicDescription=signal('first-description');publicDisabled=signal(false);
 publicGroup=new FormGroup({email:new FormControl('',{nonNullable:true,validators:[Validators.required,Validators.email]})});
 publicData=signal({email:''});publicFields=form(this.publicData,p=>{required(p.email);email(p.email);});
 labelPickerMode=signal<'native'|'custom'>('custom');
 externalRows=signal<VqTableRow[]>([{id:'c',name:'Charlie',locked:true},{id:'b',name:'Beta'},{id:'a',name:'Alpha'}]);
 externalTotal=signal(15);externalPage=signal(3);externalSize=signal(3);externalFilter=signal('');
 externalSort=signal('name');externalDirection=signal<'ascending'|'descending'>('ascending');
 externalSelection=signal<string[]>(['a','c','z']);externalBusy=signal(false);
 externalRequests=signal(0);lastExternalQuery=signal('');externalInvalidations=signal('');
 recordInvalidation(v:VqTablePageInvalidation){this.externalInvalidations.update(old=>old+v.requestedPage+':'+v.validPage+';');}
 eligible=(row:VqTableRow)=>row['locked']!==true;
 recordQuery(q:VqTableQuery){
  this.externalRequests.update(n=>n+1);this.lastExternalQuery.set([q.filter,q.page,q.pageSize,q.sort?.column??'',q.sort?.direction??''].join('|'));
  this.externalSort.set(q.sort?.column??'');this.externalDirection.set(q.sort?.direction??'ascending');
 }
 passwordTab=signal(-1);dialogEscape=signal(true);
 panels=signal<readonly {label:string;content:string;disabled?:boolean}[]>([{label:'One',content:'First'},{label:'Two',content:'Second'}]);
 tab=signal(0);step=signal(0);tabEvents=signal(0);stepEvents=signal(0);finishEvents=signal(0);
 customValue=signal('AB');customEvents=signal(0);
 unsafeCss='url(https://invalid.example/not-fetched)';
 customForm=new FormControl('AB',{nonNullable:true,validators:[Validators.pattern(/^[A-Z]+$/)]});
 reactiveEvents=signal(0);rollbackEvents=signal(0);signalEvents=signal(0);
 customSignalData=signal({value:'Initial'});customSignalForm=form(this.customSignalData);
 visibilityEvent=signal(false);clearedEvents=signal(0);
 page=signal(3);size=signal(1);pageEvents=signal(0);nan=NaN;inf=Infinity;
 requiredSelect=signal('');requiredMulti=signal<string[]>([]);choiceReadOnly=signal(false);choiceDisabled=signal(false);choiceChecked=signal(false);choiceMixed=signal(true);choiceLoading=signal(false);choiceExpansions=signal("");
 choiceValues=signal<string[]>(["a","b"]);choiceChips=signal(true);
 remoteOptions=signal(this.options);allowUnavailable=signal(false);retainedDirect=signal(['a','c','x']);
 retainedReactive=new FormControl(['a','c','x'],{nonNullable:true});retainedTemplate=['a','c','x'];
 retainedRollback=new FormControl(['a','c','x'],{nonNullable:true});rejectClear=signal(true);rollbackCommits=signal(0);rollbackClears=signal(0);
 retainedData=signal({keys:['a','c','x']});retainedField=form(this.retainedData);retainedClears=signal(0);
}
bootstrapApplication(Consumer);
