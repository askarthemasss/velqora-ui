import {
  Component,
  ComponentRef,
  afterNextRender,
  Injector,
  effect,
  input,
  signal,
  computed,
  untracked,
  viewChild,
  ViewContainerRef,
  reflectComponentType,
  type Type,
  OnInit,
} from "@angular/core";
import { DOCUMENT } from "@angular/common";
import { inject } from "@angular/core";
import {
  VqInput,
  VqSelect, VqCascader,
  VqMultiSelect,VqValueSelect,VqValueMultiSelect,
  VqRadio,
  VqSwitch,
  VqCheckbox, VqCheckboxGroup, VqSelectionList, VqMultiToggle,
  VqTextarea,
  VqNumber,
  VqSlider, VqRangeSlider, VqDateRange, VqTimeRange,
  VqDate,
  VqTime,
  VqColor,
  VqPassword, VqOtp,
  VqEmail,
  VqSearch,
  VqTel,
  VqUrl,
  VqMonth,
  VqButton,
  VqAccordion,
  VqTable,
  VqDialog,
  VqPagination,
  VqCard,
  VqBadge,
  VqAlert,
  VqProgress,
  VqMeter,
  VqSpinner,
  VqDivider,
  VqKbd,
  VqBreadcrumb,
  VqTooltip,
  VqTabs,
  VqStepper,
  VqSnackBar,
  VqSkeleton,
  VqEmpty,
  VqTooltipDirective,
  VqAutocomplete,VqMention, VqBottomSheet, VqPopover, VqPopconfirm, VqMenu, VqDrawer, VqSegmented, VqChips, VqAvatar, VqAvatarGroup, VqDescriptions, VqList, VqTree, VqTreeSelect, VqRate, VqStatistic, VqTag, VqTimeline, VqResult, VqCalendar,
  VqGrid, VqGridItem, VqToolbar, VqPageHeader, VqLayout,
  VqUpload, VqTransfer, VqIcon, VqFormField, VqSort, VqNoticeHost,VqNoticeService,VqOverlay,VqFocusScope,VqSplitter,VqFlex,VqSpace,VqResizable,VqAnchor,VqAffix,VqFloatButton,VqCarousel,VqImagePreview,VqComment,VqCheckList,VqHashCode,VqWatermark,VqVirtualList,VqReorderList,
} from "velqora-ui";
import { api } from "./api";
import {
  seeds,
  describeFields,
  componentMarkup,
  standaloneExample,
  validJson,
  type Literal,
  type Inputs,
  type Field,
  type FieldGroup,
  fieldGroups,
  groupFor,
  friendlyName,
  fieldDescription,
  invalidExamples,
} from "./live-code";

const components: Record<string, Type<unknown>> = {
  NoticeHost:VqNoticeHost,
  Overlay:VqOverlay, FocusScope:VqFocusScope, Splitter:VqSplitter,Flex:VqFlex,Space:VqSpace,Resizable:VqResizable, Anchor:VqAnchor,Affix:VqAffix,FloatButton:VqFloatButton,Carousel:VqCarousel,ImagePreview:VqImagePreview,Comment:VqComment,CheckList:VqCheckList,HashCode:VqHashCode,Watermark:VqWatermark, VirtualList:VqVirtualList, ReorderList:VqReorderList,
  Sort:VqSort, FormField:VqFormField, Icon:VqIcon,
  BottomSheet:VqBottomSheet,
  Popover:VqPopover, Popconfirm:VqPopconfirm,
  Upload:VqUpload,Transfer:VqTransfer,
  Grid:VqGrid,GridItem:VqGridItem,Toolbar:VqToolbar,PageHeader:VqPageHeader,Layout:VqLayout,
  Avatar:VqAvatar, AvatarGroup:VqAvatarGroup, Descriptions:VqDescriptions, List:VqList, Tree:VqTree, TreeSelect:VqTreeSelect, Rate:VqRate, Statistic:VqStatistic, Tag:VqTag, Timeline:VqTimeline, Result:VqResult, Calendar:VqCalendar,
  Menu:VqMenu, Drawer:VqDrawer, Segmented:VqSegmented, Chips:VqChips,
  Input: VqInput,
  Select: VqSelect,
  Cascader:VqCascader,
  MultiSelect: VqMultiSelect, ValueSelect:VqValueSelect, ValueMultiSelect:VqValueMultiSelect,
  Radio: VqRadio,
  Switch: VqSwitch,
  Checkbox: VqCheckbox, CheckboxGroup: VqCheckboxGroup,
  SelectionList:VqSelectionList, MultiToggle:VqMultiToggle,
  Textarea: VqTextarea,
  Number: VqNumber,
  Slider: VqSlider,
  RangeSlider: VqRangeSlider,
  DateRange:VqDateRange,
  TimeRange:VqTimeRange, VqRangeSlider,
  Date: VqDate,
  Time: VqTime,
  Color: VqColor,
  Password: VqPassword,
  Otp:VqOtp,
  Email: VqEmail,
  Search: VqSearch,
  Tel: VqTel,
  Url: VqUrl,
  Month: VqMonth,
  Button: VqButton,
  Accordion: VqAccordion,
  Table: VqTable,
  Dialog: VqDialog,
  Pagination: VqPagination,
  Card: VqCard,
  Badge: VqBadge,
  Alert: VqAlert,
  Progress: VqProgress,
  Meter: VqMeter,
  Spinner: VqSpinner,
  Divider: VqDivider,
  Kbd: VqKbd,
  Breadcrumb: VqBreadcrumb,
  Tooltip: VqTooltip,
  Tabs: VqTabs,
  Stepper: VqStepper,
  SnackBar: VqSnackBar,
  Skeleton: VqSkeleton,
  Empty: VqEmpty,
  Autocomplete: VqAutocomplete, Mention:VqMention,
};

@Component({
  selector: "studio-customizer",
  imports: [VqTooltipDirective,VqFormField,VqNoticeHost,VqFocusScope,VqSplitter,VqAnchor,VqAffix,VqFloatButton,VqWatermark],
  providers:[VqNoticeService],
  template: `
    <section class="builder" aria-label="Interactive component customizer">
      <div class="builder-head">
        <div>
          <small>INTERACTIVE CUSTOMIZER</small>
          <h2>Configure and copy</h2>
          <p>
            Choose a category, customize the component and try it in the live
            preview. Copy the matching template when it is ready; unchanged
            inputs retain their defaults.
          </p>
        </div>
        <button type="button" class="secondary" (click)="reset()">
          Reset customization
        </button>
      </div>
      <div class="builder-grid">
        <div class="builder-preview" id="studio-preview" tabindex="-1">
          <p class="eyebrow">LIVE PREVIEW</p>
          @if (invalidExample()) {
            <div class="example-actions">
              <button type="button" class="secondary" (click)="reset()">
                Valid example
              </button>
              <button type="button" class="secondary" (click)="showInvalid()">
                Try invalid example
              </button>
            </div>
          }
          <div class="builder-stage" (click)="guardPreviewLink($event)" (auxclick)="guardPreviewLink($event)">
            @if (name() === "TooltipDirective") {
              <button
                type="button"
                [vqTooltip]="text('vqTooltip')"
                [vqTooltipDisabled]="config().vqTooltipDisabled === true"
                [vqTooltipPosition]="tooltipPosition()"
              >
                Export
              </button>
            } @else if(name() === "FocusScope"){
              <vq-focus-scope [active]="config().active===true" (activeChange)="updatePreview('active',$event)" [autoFocus]="config().autoFocus!==false" [restoreFocus]="config().restoreFocus!==false" [escapeReleases]="config().escapeReleases!==false" [ariaLabel]="text('ariaLabel')">
                <button type="button">First</button><button type="button" (click)="updatePreview('active',false)">Release</button>
              </vq-focus-scope>
            } @else if(name() === "Watermark"){
              <vq-watermark [text]="$any(config().text??['Internal','Draft'])" [image]="text('image')" [width]="$any(config().width??140)" [height]="$any(config().height??70)" [gapX]="$any(config().gapX??45)" [gapY]="$any(config().gapY??45)" [offsetX]="$any(config().offsetX??0)" [offsetY]="$any(config().offsetY??0)" [rotation]="$any(config().rotation??-22)" [fontSize]="$any(config().fontSize??13)" [opacity]="$any(config().opacity??.16)" [color]="text('color')||'currentColor'"><div style="padding:2rem;min-height:8rem">Projected content <button type="button">Action</button></div></vq-watermark>
            } @else if(name() === "FloatButton"){
              <div style="position:relative;height:14rem;transform:translateZ(0)"><div #floatArea style="height:14rem;overflow:auto"><div style="height:20rem">Scroll content</div></div><vq-float-button [position]="$any(config().position??'absolute')" [actions]="$any(config().actions??[])" [expanded]="config().expanded===true" (expandedChange)="updatePreview('expanded',$event)" [label]="text('label')||'Actions'" [icon]="text('icon')||'plus'" [ariaLabel]="text('ariaLabel')||'Floating actions'" [showLabel]="config().showLabel===true" [disabled]="config().disabled===true" [side]="$any(config().side??'end')" [offset]="$any(config().offset??16)" [backToTop]="config().backToTop===true" [backToTopLabel]="text('backToTopLabel')||'Back to top'" [scrollContainer]="floatArea" [closeOnAction]="config().closeOnAction!==false" (activated)="previewEvent('activated')"/></div>
            } @else if(name() === "Anchor"){
              <div #anchorBox style="height:16rem;overflow:auto" (click)="guardAnchorPreview($event,anchorBox)" (auxclick)="guardAnchorPreview($event,anchorBox)"><vq-anchor [items]="$any(config().items??[])" [scrollContainer]="anchorBox" [sticky]="config().sticky===true" [offset]="$any(config().offset??0)" [ariaLabel]="text('ariaLabel')||'On this page'" [activeId]="$any(config().activeId??null)" (activeIdChange)="updatePreview('activeId',$event)" (activated)="previewEvent('activated')"/>@for(item of $any(config().items??[]);track item.id){<section [id]="item.id" style="min-height:12rem">{{item.label}}</section>}</div>
            } @else if(name() === "Affix"){
              <div style="height:12rem;overflow:auto"><div style="height:6rem">Scroll down</div><vq-affix [side]="$any(config().side??'top')" [offset]="$any(config().offset??0)" [zIndex]="$any(config().zIndex??10)" (affixedChange)="previewEvent('affixedChange')"><strong style="display:block;background:Canvas;padding:.5rem">Sticky toolbar</strong></vq-affix><div style="height:20rem">Content</div></div>
            } @else if(name() === "Splitter"){
              <vq-splitter [size]="$any(config().size??50)" (sizeChange)="updatePreview('size',$event)" [collapsed]="$any(config().collapsed??'none')" (collapsedChange)="updatePreview('collapsed',$event)" (resized)="previewEvent('resized')" [minSize]="$any(config().minSize??10)" [maxSize]="$any(config().maxSize??90)" [step]="$any(config().step??2)" [orientation]="$any(config().orientation??'horizontal')" [height]="text('height')||'20rem'" [ariaLabel]="text('ariaLabel')||'Resize panes'" [disabled]="config().disabled===true" [collapsible]="config().collapsible===true">
                <div vqStartPane>Start pane</div><div vqEndPane>End pane</div>
              </vq-splitter>
            } @else if(name() === "NoticeHost"){
              <button type="button" (click)="notices.enqueue('Saved',{action:'Undo'});notices.enqueue('Ready')">Queue notifications</button>
              <vq-notice-host [enabled]="config().enabled!==false"/>
            } @else if(name() === "FormField"){
              <vq-form-field [label]="text('label')" [controlId]="text('controlId')" [ariaDescribedBy]="text('ariaDescribedBy')" [hint]="text('hint')" [errorText]="text('errorText')" [warningText]="text('warningText')" [helpText]="text('helpText')" [helpPosition]="$any(config().helpPosition ?? 'top')"
                [required]="config().required===true" [invalid]="config().invalid===true" [manualDisabled]="config().manualDisabled===true" [pending]="config().pending===true" [pendingText]="text('pendingText') || 'Checking…'"
                [submitted]="config().submitted===true" [validationMode]="$any(config().validationMode ?? 'input')" [density]="$any(config().density ?? 'regular')" [appearance]="$any(config().appearance ?? 'outline')">
                <input #vqField type="text" [required]="config().required===true" [disabled]="config().manualDisabled===true" />
              </vq-form-field>
            } @else {
              <ng-container #mount></ng-container>
            }
            @if (name() === "SnackBar") {
              <button
                type="button"
                class="secondary"
                (click)="set('open', true)"
              >
                Show notification
              </button>
            }
          </div>
          @if (events().length) {
            <label class="event-control"
              >Add an event binding (optional)
              <select
                [value]="event()"
                (change)="event.set($any($event.target).value)"
              >
                <option value="">No event binding</option>
                @for (e of events(); track e) {
                  <option [value]="e">{{ e }}</option>
                }
              </select></label
            >
            @if(previewNavigation()){<span role="status">{{previewNavigation()}}</span>}
            @if (latestEvent()) {
              <p role="status" class="event-message">
                Last event: {{ latestEvent() }}
              </p>
            }
          }
          <div class="builder-code">
            <div class="builder-code-head">
              <div>
                <strong>Angular template</strong
                ><small>Current inputs · literal one-way example</small>
              </div>
              <button type="button" (click)="copy(markup())">Copy HTML</button
              ><button type="button" (click)="copy(example())">
                Copy standalone TS
              </button>
            </div>
            <pre aria-label="Customized Angular markup">{{ markup() }}</pre>
            @if (event()) {
              <p class="event-help">
                The optional event binding uses <code>lastEvent</code> in your
                class. Copy standalone TS for the complete component.
              </p>
            }
            <span aria-live="polite">{{ feedback() }}</span>
          </div>
        </div>
        <div class="builder-fields">
          <p class="eyebrow">CUSTOMIZE</p>
          <nav class="field-groups" aria-label="Input categories">
            @for (category of groups(); track category) {
              <button
                type="button"
                [class.active]="group() === category && !query()"
                [attr.aria-pressed]="group() === category && !query()"
                (click)="choose(category)"
              >
                {{ category }}
              </button>
            }
          </nav>
          <label class="field-search"
            >Find an input
            <input
              type="search"
              placeholder="Search all inputs…"
              [value]="query()"
              (input)="query.set($any($event.target).value)"
            />
          </label>
          <p class="field-count">
            {{ shown().length }} inputs · changes apply instantly
          </p>
          <div class="field-list">
            @for (field of shown(); track field.name) {
              <div class="builder-field">
                <div class="field-title">
                  <label [for]="'custom-' + field.name"
                    >{{ friendlyName(field.name) }}
                    <small>{{
                      explicit(field.name) ? "Configured" : "Default"
                    }}</small></label
                  >
                  @if (!field.required) {
                    <button
                      type="button"
                      class="clear"
                      [attr.aria-label]="'Use default for ' + field.name"
                      (click)="remove(field.name)"
                    >
                      Reset
                    </button>
                  }
                </div>
                @if (description(field.name)) {
                  <p class="field-description">{{ description(field.name) }}</p>
                }
                @if (field.name === "validationMessages") {
                  <div class="message-editor" id="custom-validationMessages">
                    @for (kind of messageKinds(); track kind) {
                      <label [for]="'custom-validationMessages-' + kind"
                        >{{ friendlyName(kind) }}
                        <input
                          [id]="'custom-validationMessages-' + kind"
                          [value]="messageValue(kind)"
                          placeholder="Use built-in message"
                          (input)="setMessage(kind, $any($event.target).value)"
                        />
                      </label>
                    }
                  </div>
                } @else {
                  @switch (field.kind) {
                    @case ("boolean") {
                      <label class="toggle-field"
                        ><input
                          [id]="'custom-' + field.name"
                          type="checkbox"
                          [checked]="value(field) === true"
                          (change)="
                            set(field.name, $any($event.target).checked)
                          "
                        />
                        {{ value(field) === true ? "On" : "Off" }}</label
                      >
                    }
                    @case ("enum") {
                      <select
                        [id]="'custom-' + field.name"
                        [value]="value(field) ?? ''"
                        (change)="set(field.name, $any($event.target).value)"
                      >
                        @if (field.initial === null) {
                          <option value="" disabled>Library default</option>
                        }
                        @for (choice of field.choices; track choice) {
                          <option [value]="choice">{{ choice }}</option>
                        }
                      </select>
                    }
                    @case ("number") {
                      <input
                        [id]="'custom-' + field.name"
                        type="number"
                        step="any"
                        [value]="value(field) ?? ''"
                        (input)="number(field, $any($event.target).value)"
                      />
                    }
                    @case ("step") {
                      <input
                        [id]="'custom-' + field.name"
                        [value]="value(field)"
                        [placeholder]="field.name === 'rowHeight' ? 'Pixels or auto' : 'Number or any'"
                        (change)="step(field, $any($event.target).value)"
                      />
                    }
                    @case ("json") {
                      <textarea
                        [id]="'custom-' + field.name"
                        rows="4"
                        [value]="drafts()[field.name] ?? json(value(field))"
                        (input)="jsonEdit(field, $any($event.target).value)"
                      ></textarea
                      ><small>JSON · changes apply when valid</small>
                    }
                    @default {
                      <div class="text-field">
                        @if (isColor(field.name)) {
                          <input
                            type="color"
                            [attr.aria-label]="'Pick ' + field.name"
                            [value]="color(field)"
                            (input)="set(field.name, $any($event.target).value)"
                          />
                        }
                        <input
                          [id]="'custom-' + field.name"
                          [value]="value(field)"
                          (input)="set(field.name, $any($event.target).value)"
                        />
                      </div>
                    }
                  }
                }
                @if (fieldErrors()[field.name]) {
                  <small class="invalid" role="alert">{{
                    fieldErrors()[field.name]
                  }}</small>
                }
              </div>
            } @empty {
              <p>No matching inputs. Try a different search.</p>
            }
          </div>
          <a
            class="preview-jump"
            href="#studio-preview"
            (click)="jumpPreview($event)"
            >Back to preview and code ↑</a
          >
        </div>
      </div>
      <p class="builder-foot">
        Import <code>Vq{{ name() }}</code> from <code>velqora-ui</code>.
        @if(invalidExample()) { For reactive, signal and template-driven form binding, see the separate examples below. }
        @if(name()==="Upload"){ Selected file contents stay local; copied code contains metadata, not File objects. Use the accepted event in your application to handle real File objects. }
        Functions and Angular templates are covered in the API reference and advanced examples.
      </p>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        margin: 24px 0;
        min-width: 0;
      }
      .builder {
        border: 1px solid var(--edge);
        border-radius: 12px;
        background: var(--panel);
      }
      .builder-head {
        display: flex;
        align-items: start;
        justify-content: space-between;
        gap: 16px;
        padding: 20px;
        border-bottom: 1px solid var(--edge);
      }
      .builder-head small,
      .eyebrow {
        font: 600 11px monospace;
        letter-spacing: 0.08em;
        color: var(--muted);
        margin: 0;
      }
      h2 {
        font-size: 21px;
        letter-spacing: -0.025em;
        margin: 4px 0;
      }
      p {
        margin: 6px 0;
        color: var(--muted);
      }
      .builder-head p,
      .builder-foot {
        font-size: 13px;
        max-width: 65ch;
      }
      .secondary,
      .clear,
      .builder-code button {
        border: 1px solid var(--edge);
        border-radius: 7px;
        padding: 7px 11px;
        white-space: nowrap;
      }
      .builder-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        min-width: 0;
      }
      .builder-preview {
        padding: 20px;
        min-width: 0;
        background: var(--bg);
        position: sticky;
        top: 80px;
        align-self: start;
        border-radius: 0 0 0 12px;
      }
      .example-actions {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        margin-top: 12px;
      }
      .builder-stage {
        min-height: 132px;
        display: flex;
        flex-direction: column;
        align-items: stretch;
        justify-content: center;
        gap: 12px;
        padding: 16px 0;
        overflow-wrap: anywhere;
      }
      .builder-stage > * {
        max-width: 100%;
      }
      .builder-fields {
        min-width: 0;
        padding: 18px;
        border-left: 1px solid var(--edge);
      }
      .field-list {
        display: grid;
        gap: 10px;
        padding: 10px 0;
      }
      .field-groups {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin: 12px 0;
      }
      .field-groups button {
        border: 1px solid var(--edge);
        border-radius: 7px;
        padding: 8px 10px;
        font-size: 12px;
        font-weight: 600;
      }
      .field-groups button.active {
        background: color-mix(
          in srgb,
          var(--vq-accent, #5745d6) 15%,
          var(--panel)
        );
        border-color: var(--vq-accent, #5745d6);
      }
      .field-search input {
        margin-top: 5px;
      }
      .field-count,
      .field-description {
        font-size: 12px;
        line-height: 1.5;
      }
      .field-description {
        margin: 0 0 8px;
      }
      .preview-jump {
        display: none;
      }
      .field-title {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 5px;
      }
      .builder-field {
        border: 1px solid var(--edge);
        border-radius: 8px;
        padding: 9px;
        min-width: 0;
      }
      .builder-fields label,
      .event-control {
        font-size: 12px;
        font-weight: 600;
        display: block;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .clear {
        font-size: 11px;
        padding: 3px 6px;
      }
      .field-title small {
        font-weight: 400;
        color: var(--muted);
        margin-left: 3px;
      }
      .message-editor {
        display: grid;
        gap: 9px;
      }
      .message-editor input {
        margin-top: 4px;
      }
      .text-field {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .text-field input[type="color"] {
        flex: none;
        width: 36px;
        height: 34px;
        padding: 3px;
      }
      input,
      select,
      textarea {
        width: 100%;
        border: 1px solid var(--edge);
        border-radius: 6px;
        padding: 7px 9px;
        background: var(--panel);
        color: inherit;
        font: inherit;
        font-size: 13px;
        min-width: 0;
      }
      textarea {
        font: 12px/1.5 monospace;
        resize: vertical;
      }
      .toggle-field {
        display: flex !important;
        align-items: center;
        gap: 8px;
      }
      .toggle-field input {
        width: 16px;
        height: 16px;
        accent-color: var(--vq-accent, #5745d6);
      }
      .field-add select,
      .event-control select {
        display: block;
        margin-top: 5px;
      }
      .event-control {
        margin-top: 8px;
      }
      .event-message,
      .invalid {
        font-size: 12px;
      }
      .invalid {
        color: #a9253c;
      }
      :host-context(.dark) .invalid {
        color: #ff97a9;
      }
      .builder-code {
        background: #191a31;
        color: #e6e8ff;
        border: 1px solid var(--edge);
        border-radius: 8px;
        padding: 12px 16px;
        margin-top: 16px;
        min-width: 0;
      }
      .builder-code-head {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .builder-code-head > div {
        flex: 1;
        min-width: 130px;
      }
      .builder-code small {
        display: block;
        font-size: 11px;
        color: #b2b5cf;
      }
      .builder-code button {
        border-color: #ffffff40;
        color: inherit;
      }
      pre {
        font: 12px/1.6 monospace;
        overflow: auto;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        max-height: 300px;
        margin: 12px 0;
      }
      .event-help {
        color: #c3c7e4;
        font-size: 12px;
      }
      .builder-foot {
        margin: 0;
        padding: 12px 20px;
      }
      button:focus-visible,
      input:focus-visible,
      textarea:focus-visible,
      select:focus-visible {
        outline: 2px solid var(--vq-focus, #5745d6);
        outline-offset: 2px;
      }
      @media (max-width: 950px) {
        .builder-grid {
          grid-template-columns: minmax(0, 1fr);
        }
        .builder-fields {
          border-left: 0;
          border-top: 1px solid var(--edge);
        }
        .builder-head {
          flex-wrap: wrap;
        }
        .builder-preview {
          position: static;
        }
        .preview-jump {
          display: inline-block;
          margin-top: 8px;
        }
        pre {
          max-height: 220px;
        }
      }
      @media (max-width: 500px) {
        .builder-head,
        .builder-preview,
        .builder-fields {
          padding: 14px;
        }
        .builder-code {
          padding: 11px;
        }
        .builder-foot {
          padding: 12px 14px;
        }
      }
    `,
  ],
})
export class StudioCustomizer implements OnInit {
  readonly notices=inject(VqNoticeService);
  name = input.required<string>();
  tag = input.required<string>();
  config = signal<Inputs>({});
  drafts = signal<Record<string, string>>({});
  fieldErrors = signal<Record<string, string>>({});
  event = signal("");
  latestEvent = signal("");
  previewNavigation=signal("");
  updatePreview(key:string,value:Literal){this.config.update(current=>({...current,[key]:value}));this.previewEvent(key+"Change");}
  previewEvent(name:string){if(this.event()===name)this.latestEvent.set(name);}
  guardAnchorPreview(event:MouseEvent,container:HTMLElement){const link=(event.target as Element).closest?.("a[href]");if(!link)return;const target=Array.from(container.querySelectorAll<HTMLElement>("[id]")).find(node=>node.id===decodeURIComponent(link.getAttribute("href")?.slice(1)??""));if(target){event.preventDefault();container.scrollTop+=target.getBoundingClientRect().top-container.getBoundingClientRect().top-container.clientTop;}}
  guardPreviewLink(event:MouseEvent){if(this.name()!=="Button"||!(event.target instanceof HTMLElement||event.target instanceof SVGElement))return;const link=(event.target as Element).closest("a[href]");if(link){event.preventDefault();this.previewNavigation.set("Would navigate to "+link.getAttribute("href"));}}
  feedback = signal("");
  fields = computed(() => describeFields(this.name(), api[this.name()] ?? []));
  groups = computed(() =>
    fieldGroups.filter((group) =>
      this.fields().some((f) => groupFor(f.name) === group),
    ),
  );
  group = signal<FieldGroup>("Content");
  query = signal("");
  friendlyName = friendlyName;
  description = fieldDescription;
  invalidExample = computed(() => invalidExamples[this.name()]);
  messageKinds = computed(() => {
    const extras: Record<string, string[]> = {
      Input: ["pattern", "minLength", "maxLength"],
      Textarea: ["minLength", "maxLength"],
      Email: ["email", "pattern", "minLength", "maxLength"],
      Url: ["url", "pattern"],
      Password: ["pattern", "minLength", "maxLength"],
      Otp: ["length","digitsOnly","uppercase"],
      Search: ["pattern", "minLength", "maxLength"],
      Number: ["number", "minimum", "maximum", "step", "precision"],
      Slider: ["minimum", "maximum", "step"],
      RangeSlider: ["minimum", "maximum", "step"],
      DateRange:["minimum","maximum","step"],
      TimeRange:["minimum","maximum","step"],
      Date: ["pattern", "minimum", "maximum"],
      Time: ["pattern", "minimum", "maximum", "step"],
      Color: ["pattern"],
      Tel: ["pattern"],
      Month: ["month", "minimum", "maximum"],
      Autocomplete: ["pattern", "minLength", "maxLength"],
    };
    return ["required", ...(extras[this.name()] ?? []), "custom"];
  });
  messageValue(kind: string) {
    const values = this.config().validationMessages;
    return values && typeof values === "object" && !Array.isArray(values)
      ? String(values[kind] ?? "")
      : "";
  }
  setMessage(kind: string, message: string) {
    const old = this.config().validationMessages;
    const values: Record<string, Literal> =
      old && typeof old === "object" && !Array.isArray(old) ? { ...old } : {};
    if (message) values[kind] = message;
    else delete values[kind];
    if (Object.keys(values).length) this.set("validationMessages", values);
    else this.remove("validationMessages");
  }
  shown = computed(() => {
    const query = this.query().trim().toLowerCase();
    const order = Object.keys(seeds[this.name()].inputs);
    return this.fields()
      .filter((f) =>
        query
          ? [friendlyName(f.name), f.name, fieldDescription(f.name)]
              .join(" ")
              .toLowerCase()
              .includes(query)
          : groupFor(f.name) === this.group(),
      )
      .sort((a, b) => {
        const priority = (f: Field) =>
          f.required ? -2 : order.includes(f.name) ? -1 : 0;
        return priority(a) - priority(b);
      });
  });
  choose(group: FieldGroup) {
    this.query.set("");
    this.group.set(group);
  }
  jumpPreview(event: Event) {
    event.preventDefault();
    this.doc.getElementById("studio-preview")?.focus({ preventScroll: true });
    this.doc
      .getElementById("studio-preview")
      ?.scrollIntoView({ block: "start" });
  }
  showInvalid() {
    const example = this.invalidExample();
    if (!example) return;
    this.reset();
    this.config.update((value) => ({
      ...value,
      ...structuredClone(example),
      validationMode: "always",
    }));
    this.choose("Validation");
  }
  mirror = computed(() =>
    components[this.name()]
      ? reflectComponentType(components[this.name()])
      : null,
  );
  events = computed(
    () => this.mirror()?.outputs.map((x) => x.templateName) ?? [],
  );
  markup = computed(() =>
    componentMarkup(
      this.name() === "TooltipDirective" ? "button" : this.tag(),
      this.config(),
      seeds[this.name()].content,
      this.event(),
    ),
  );
  example = computed(() =>
    standaloneExample(this.name(), this.markup(), this.event()),
  );
  private anchor = viewChild("mount", { read: ViewContainerRef });
  private doc = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private modalDemoAction?: HTMLButtonElement;
  private ref?: ComponentRef<unknown>;
  private applied: Inputs = {};
  private uploadFiles = new Map<string,File>();
  constructor() {
    effect(() => {
      const anchor = this.anchor(),
        type = components[this.name()],
        config = this.config();
      if (!anchor || !type) return;
      untracked(() => this.apply(anchor, type, config));
    });
  }
  ngOnInit() {
    this.reset();
  }
  reset() {
    this.notices.clear();
    // Recreate the preview on explicit reset so private, unbound and
    // transient internal state is reset as well as the configured inputs.
    this.anchor()?.clear();
    this.ref = undefined;
    this.modalDemoAction = undefined;
    this.applied = {};
    this.uploadFiles.clear();
    const config = structuredClone(seeds[this.name()].inputs);
    this.config.set(config);
    this.query.set("");
    this.group.set(this.groups()[0] ?? "Content");
    this.drafts.set({});
    this.fieldErrors.set({});
    this.event.set("");
    this.latestEvent.set("");
    this.previewNavigation.set("");
  }
  private apply(anchor: ViewContainerRef, type: Type<unknown>, config: Inputs) {
    // Removing an explicit input restores its real default (not undefined).
    if (
      !this.ref ||
      Object.keys(this.applied).some((key) => !(key in config))
    ) {
      anchor.clear();
      const mirror = reflectComponentType(type)!;
      const content = seeds[this.name()].content;
      const nodes: Node[] = content !== undefined ? [this.doc.createTextNode(content)] : [];
      this.modalDemoAction = undefined;
      if (["Dialog","Drawer","BottomSheet"].includes(this.name())) {
        // An app owns asynchronous completion and visibility. Studio has no
        // request or application controls; outside editors/Reset are inert.
        // Project a preview-only escape route regardless of configured
        // dismissal flags, without bypassing an actual pending guard.
        const finish = this.doc.createElement("button");
        finish.type = "button";
        finish.textContent = "Close preview (Studio only)";
        finish.title = "Preview control, not included in copied Angular code.";
        // Projected DOM nodes do not receive the component's emulated style
        // scope. Give this Studio-only action its own usable touch target.
        Object.assign(finish.style, {
          display: "block", marginBlockStart: ".75rem", minHeight: "44px", minWidth: "44px",
          maxWidth: "100%", padding: ".45rem .75rem", font: "inherit",
          color: "inherit", background: "transparent", border: "1px solid currentColor",
          borderRadius: ".5rem", cursor: "pointer",
        });
        finish.addEventListener("click", () => {
          const dialog = finish.closest("dialog");
          if (this.config().pending === true) {
            this.set("pending", false);
            afterNextRender(() => {
              if (dialog?.open && finish.isConnected) {
                // Keep the preview action reachable even when all normal
                // close controls are deliberately disabled or hidden.
                finish.focus({preventScroll:true});
              }
            }, { injector: this.injector });
          } else {
            this.set("visible", false);
          }
        });
        this.modalDemoAction = finish;
        nodes.push(finish);
      }
      if(['Flex','Space'].includes(this.name()))for(const label of ['First','Second','Third']){const button=this.doc.createElement('button');button.type='button';button.textContent=label;button.style.minHeight='44px';button.style.minWidth='44px';nodes.push(button);}
      if(this.name()==='Resizable'){const paragraph=this.doc.createElement('p');paragraph.textContent='Projected panel content';const button=this.doc.createElement('button');button.type='button';button.textContent='Action';button.style.minHeight='44px';button.style.minWidth='44px';nodes.push(paragraph,button);}
      const projected = mirror.ngContentSelectors.map(selector => selector === "*" ? nodes : []);
      this.ref = anchor.createComponent(type, { projectableNodes: projected });
      if (this.name() === "GridItem") {
        const grid = anchor.createComponent(VqGrid,{projectableNodes:[[this.ref.location.nativeElement],[]]});
        grid.setInput("columns",12);
      }
      this.applied = {};
      const instance = this.ref.instance as Record<
        string,
        { subscribe?: (callback: (value: unknown) => void) => unknown }
      >;
      for (const out of mirror.outputs) {
        instance[out.propName]?.subscribe?.((value) => {
          const field = this.fields().find(
            (f) => f.model && f.name + "Change" === out.templateName,
          );
          if (field?.name==="files" && this.name()==="Upload" && Array.isArray(value)) {
            // Never serialize native File objects to the clipboard/editor. Keep
            // the original model for the actual preview and cache, and strip
            // precisely the private file reference from code metadata.
            const metadata=value.map(({file,...entry})=>entry);
            if (isLiteral(metadata) && validJson("Upload","files",metadata)) {
              this.uploadFiles.clear();
              for (const entry of value) if (typeof File!=="undefined" && entry?.file instanceof File) this.uploadFiles.set(entry.id,entry.file);
              this.ref?.setInput("files",value);
              this.applied={...this.applied,files:metadata};
              this.config.update(previous=>({...previous,files:metadata}));
              this.drafts.update(previous=>{const next={...previous};delete next.files;return next;});
            }
          } else if (field && !["Password","Otp"].includes(this.name()) && isLiteral(value)) {
            // Synchronize Angular's ComponentRef input cache as well as the
            // editor. Otherwise restoring an earlier input can be skipped.
            this.ref?.setInput(field.name, value);
            this.applied = { ...this.applied, [field.name]: value };
            this.config.update((previous) => ({
              ...previous,
              [field.name]: value,
            }));
            this.drafts.update((previous) => {
              const next = { ...previous };
              delete next[field.name];
              return next;
            });
          }
          if (this.event() === out.templateName)
            this.latestEvent.set(out.templateName);
        });
      }
    }
    const inputs = new Set(
      reflectComponentType(type)!.inputs.map((x) => x.templateName),
    );
    for (const [key, val] of Object.entries(config)) {
      if (
        inputs.has(key) &&
        (!Object.hasOwn(this.applied, key) || this.applied[key] !== val)
      )
        if (this.name()==="Upload" && key==="files" && Array.isArray(val)) {
          const matching=new Map<string,File>();
          const descriptors=val.map(entry=>{
            if(!entry || typeof entry!=="object" || Array.isArray(entry))return entry;
            const file=typeof entry.id==="string"?this.uploadFiles.get(entry.id):undefined;
            if(file && file.name===entry.name && file.size===entry.size && file.type===(entry.type??"")){matching.set(entry.id as string,file);return {...entry,file};}
            return entry;
          });
          this.uploadFiles=matching;this.ref.setInput(key,descriptors);
        } else this.ref.setInput(key, val);
    }
    if(this.name()==="Upload" && !Object.hasOwn(config,"files"))this.uploadFiles.clear();
    if (this.modalDemoAction) {
      this.modalDemoAction.textContent = config.pending === true ? "Finish simulated operation" : "Close preview (Studio only)";
    }
    this.applied = { ...config };
  }
  explicit(key: string) {
    return Object.hasOwn(this.config(), key);
  }
  value(field: Field) {
    return this.explicit(field.name)
      ? this.config()[field.name]
      : field.initial;
  }
  isColor(name: string) {
    return /Color$/.test(name) || name === "tone";
  }
  color(field: Field) {
    const value = this.value(field);
    return typeof value === "string" && /^#[\da-f]{6}$/i.test(value)
      ? value
      : "#5745d6";
  }
  text(key: string) {
    const value = this.config()[key];
    return typeof value === "string" ? value : "";
  }
  tooltipPosition() {
    const value = this.text("vqTooltipPosition");
    return value === "bottom" || value === "left" || value === "right" || value === "start" || value === "end"
      ? value
      : "top";
  }
  set(key: string, value: Literal) {
    this.config.update((previous) => ({ ...previous, [key]: value }));
    this.fieldErrors.update((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }
  remove(key: string) {
    this.config.update((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
    this.drafts.update((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
    this.fieldErrors.update((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }
  number(field: Field, value: string) {
    if(!value.trim() && this.name()==="Upload" && ["maxCount","maxSizeBytes"].includes(field.name)){this.remove(field.name);return;}
    if(this.name()==="Upload" && ["maxCount","maxSizeBytes"].includes(field.name) && (!Number.isInteger(Number(value))||Number(value)<0)){this.invalid(field.name,"Enter a non-negative whole number.");return;}
    if (!value.trim() && field.name === "value" && this.name() === "Number") {
      this.set(field.name, null);
      return;
    }
    if (!value.trim() || !Number.isFinite(Number(value))) {
      this.invalid(field.name, "Enter a finite number.");
      return;
    }
    if (field.name === "headingLevel" && (!Number.isInteger(Number(value)) || Number(value)<1 || Number(value)>6)) {this.invalid(field.name,"Choose a heading level between 1 and 6.");return;}
    this.set(field.name, Number(value));
  }
  step(field: Field, value: string) {
    if (field.name === "rowHeight") {
      if (value.trim() === "auto") {this.set(field.name,"auto");return;}
      if (!value.trim() || !Number.isFinite(Number(value)) || Number(value)<0) {this.invalid(field.name,"Enter a non-negative number or auto.");return;}
      this.set(field.name,Number(value));return;
    }
    if (value.trim() === "any") {
      this.set(field.name, "any");
      return;
    }
    if (
      !value.trim() ||
      !Number.isFinite(Number(value)) ||
      Number(value) <= 0
    ) {
      this.invalid(field.name, "Enter a positive number or any.");
      return;
    }
    this.set(field.name, Number(value));
  }
  json(value: Literal) {
    return JSON.stringify(value, null, 2);
  }
  jsonEdit(field: Field, value: string) {
    this.drafts.update((previous) => ({ ...previous, [field.name]: value }));
    try {
      const parsed: unknown = JSON.parse(value);
      if (!validJson(this.name(), field.name, parsed))
        throw Error("Invalid shape");
      this.set(field.name, parsed);
    } catch {
      this.invalid(
        field.name,
        "Enter valid JSON matching the sample structure. Preview keeps the last valid value.",
      );
    }
  }
  invalid(key: string, message: string) {
    this.fieldErrors.update((previous) => ({ ...previous, [key]: message }));
  }
  async copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      this.feedback.set("Copied");
    } catch {
      this.feedback.set(
        "Clipboard unavailable. Select the template text to copy.",
      );
    }
  }
}
function isLiteral(value: unknown, depth = 0): value is Literal {
  if (depth > 40) return false;
  if (
    value === null ||
    ["string", "boolean"].includes(typeof value) ||
    (typeof value === "number" && Number.isFinite(value))
  )
    return true;
  if (Array.isArray(value)) return value.every(item => isLiteral(item, depth + 1));
  return !!value && typeof value === "object" &&
    (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null) &&
    Object.entries(value).every(([key, item]) =>
      !["__proto__", "constructor", "prototype"].includes(key) && isLiteral(item, depth + 1));
}
