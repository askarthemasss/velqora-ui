import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  VqInput, VqSelect, VqMultiSelect, VqRadio, VqCheckbox, VqSwitch,
  VqTextarea, VqNumber, VqSlider, VqDate, VqTime, VqColor, VqPassword,
  VqEmail, VqSearch, VqTel, VqUrl, VqMonth, VqAutocomplete, VqButton,
  VqTable, VqPagination, VqAccordion, VqDialog, VqTabs, VqStepper, VqEmpty, VqTooltip,
} from 'velqora-ui';

@Component({
  selector:'test-density',
  imports:[
    VqInput, VqSelect, VqMultiSelect, VqRadio, VqCheckbox, VqSwitch,
    VqTextarea, VqNumber, VqSlider, VqDate, VqTime, VqColor, VqPassword,
    VqEmail, VqSearch, VqTel, VqUrl, VqMonth, VqAutocomplete, VqButton,
    VqTable, VqPagination, VqAccordion, VqDialog, VqTabs, VqStepper, VqEmpty, VqTooltip,
  ],
  template:`
  @for(size of sizes; track size.density) {
    <section class="group" [id]="size.density">
      <vq-input label="Input" [density]="size.density" value="Value"/>
      <vq-search label="Search" [density]="size.density" value="Search value" [clearable]="true"/>
      <vq-input label="Affix input" [density]="size.density" prefixText="USD" value="Value"/>
      <vq-number label="Number" [density]="size.density" [value]="1"/>
      <vq-number label="Percent" [density]="size.density" format="percent" [value]="10"/>
      <vq-select label="Select" [density]="size.density" [options]="options" value="a" [searchable]="true"/>
      <vq-multi-select label="Multi" [density]="size.density" [options]="options" [value]="['a']"/>
      <vq-select class="feedback-density" label="Required select" [density]="size.density" [options]="options" [required]="true" [invalid]="true" error="Choose one" tooltip="Select help"/>
      <vq-multi-select class="feedback-density" label="Required multi" [density]="size.density" [options]="options" [required]="true" [invalid]="true" error="Choose one" tooltip="Multi help"/>
      <vq-color class="feedback-density" label="Color" [density]="size.density" [invalid]="true" error="Choose one" tooltip="Color help"/>
      <vq-radio [group]="size.density" label="Radio" [density]="size.density" [options]="options" value="a"/>
      <vq-checkbox ariaLabel="Checkbox" [density]="size.density"/>
      <vq-switch label="Switch" [density]="size.density"/>
      <vq-date label="Date" [density]="size.density" value="2026-12-30"/>
      <vq-date label="Native date" [density]="size.density" pickerMode="native"/>
      <vq-time label="Time" [density]="size.density" value="10:00"/>
      <vq-time label="Native time" [density]="size.density" pickerMode="native"/>
      <vq-color label="Color" [density]="size.density" value="#123456"/>
      <vq-password label="Password" [density]="size.density" value="sample"/>
      <vq-email label="Email" [density]="size.density" value="a@example.org"/>
      <vq-tel label="Phone" [density]="size.density" value="+91123" [countries]="countries"/>
      <vq-url label="URL" [density]="size.density" value="https://example.org"/>
      <vq-month label="Month" [density]="size.density" value="2026-12"/>
      <vq-autocomplete label="Autocomplete" [density]="size.density" [suggestions]="suggestions"/>
      <vq-textarea label="Textarea" [density]="size.density" value="Notes"/>
      <vq-slider label="Slider" [density]="size.density" [minimum]="0" [maximum]="10" [value]="2"/>
      <vq-button [size]="size.button">Confirm</vq-button>
      <vq-button [size]="size.button" [iconOnly]="true" icon="✓" ariaLabel="Confirm icon"/>
    </section>
  }
  <section class="group" id="surfaces">
    <vq-table [columns]="['name']" [rows]="rows" [searchable]="true"/>
    <vq-pagination [pages]="4" [page]="2"/>
    <vq-accordion title="Details">Description</vq-accordion>
    <vq-dialog trigger="Open" title="Dialog">Dialog content</vq-dialog>
    <vq-tabs [items]="panels"/>
    <vq-stepper [items]="panels"/>
    <vq-empty actionLabel="Try"/><vq-tooltip text="Help">Help</vq-tooltip>
  </section>
  <section class="group" id="overrides">
    <vq-input height="52px" width="180px" density="compact" value="Custom" ariaLabel="Custom geometry"/>
    <vq-input style="--vq-density-height:3.5rem;--vq-density-font-size:1.125rem" ariaLabel="Custom token" value="Custom"/>
    <vq-button height="52px" width="150px" size="small" label="Custom button"/>
    <vq-button style="--vq-button-min-height:3.5rem" label="Button token"/>
    <vq-select [options]="longOptions" value="long" density="compact" ariaLabel="Long option"/>
  </section>`,
})
export class DensityConsumer {
  sizes = [
    {density:'compact', button:'small'},
    {density:'regular', button:'medium'},
    {density:'large', button:'large'},
  ] as const;
  options = [{id:'a',label:'Alpha'},{id:'b',label:'Beta'}];
  suggestions = [{id:'a',label:'Alpha',value:'Alpha'},{id:'b',label:'Beta',value:'Beta'}];
  longOptions = [{id:'long',label:'A very long label that has to wrap at narrow widths so text remains legible without clipping or truncation'}];
  countries=[{code:'+91',flag:'IN'}];
  rows=[{id:'one',name:'First'}];
  panels=[{label:'First',content:'Details'},{label:'Second',content:'More'}];
}
bootstrapApplication(DensityConsumer);
