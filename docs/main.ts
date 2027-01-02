import manifest from "../lib/package.json";
import { parts, tokens } from "./theme";
import { recipes } from "./recipes";
import { api } from "./api";
import customizationData from "./customization.json";
import { StudioCustomizer } from "./customizer";
import { Example as FormWorkflowDemo } from "./form-workflow";
import { formWorkflowCode } from "./form-workflow-code";
import release from "./release.json";
import { Component, signal, computed, HostListener, inject } from "@angular/core";
import { JsonPipe } from "@angular/common";
import { FormsModule, ReactiveFormsModule, FormControl, Validators } from "@angular/forms";
import { form, FormField, email, required } from "@angular/forms/signals";
import { bootstrapApplication } from "@angular/platform-browser";
import {
  VqInput,
  VqSelect, VqCascader,
  VqMultiSelect, VqValueSelect, VqValueMultiSelect,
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
  VqAutocomplete, VqMention,
  VqBottomSheet, VqPopover, VqPopconfirm, VqMenu, VqDrawer, VqSegmented, VqChips, VqAvatar, VqAvatarGroup, VqDescriptions, VqList, VqTree, VqTreeSelect, VqRate, VqStatistic, VqTag, VqTimeline, VqResult, VqCalendar,
  VqGrid, VqGridItem, VqToolbar, VqPageHeader, VqLayout,
  VqUpload, VqTransfer, VqIcon, VqFormField, VqSort, VqNoticeHost,VqOverlay,VqFocusScope,VqSplitter,VqFlex,VqSpace,VqResizable,VqAnchor,VqAffix,VqFloatButton,VqCarousel,VqImagePreview,VqComment,VqCheckList,VqHashCode,VqWatermark,VqVirtualList,VqReorderList,VqNoticeService,
} from "velqora-ui";
const items = [
{"name": "Flex", "tag": "vq-flex", "note": "Projection-only CSS flex container with typed direction, wrap, alignment, justification and logical spacing.", "examples": ["import {Component} from '@angular/core';\nimport {VqFlex} from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqFlex],template:`<vq-flex direction=\"row\" wrap=\"wrap\" [gap]=\"12\" align=\"center\" justify=\"space-between\"><button type=\"button\" style=\"min-height:44px;min-width:44px\">First</button><button type=\"button\" style=\"min-height:44px;min-width:44px\">Second</button><button type=\"button\" style=\"min-height:44px;min-width:44px\">Third</button></vq-flex>`})\nexport class Example {}"]},
{"name": "Space", "tag": "vq-space", "note": "Consistent horizontal or vertical spacing without inserted child wrappers.", "examples": ["import {Component} from '@angular/core';\nimport {VqSpace} from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqSpace],template:`<vq-space direction=\"horizontal\" gap=\"medium\" [wrap]=\"true\"><button type=\"button\" style=\"min-height:44px;min-width:44px\">First</button><button type=\"button\" style=\"min-height:44px;min-width:44px\">Second</button><button type=\"button\" style=\"min-height:44px;min-width:44px\">Third</button></vq-space>`})\nexport class Example {}"]},
{"name": "Resizable", "tag": "vq-resizable", "note": "Single constrained pane. Logical width/height handles support pointer preview/commit and keyboard, respect parent width, cancel without changes and preserve owner models.", "examples": ["import {Component} from '@angular/core';\nimport {VqResizable} from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqResizable],template:`<vq-resizable [width]=\"260\" [height]=\"160\" [minWidth]=\"120\" [maxWidth]=\"500\"><p>Projected panel content</p><button type=\"button\" style=\"min-height:44px;min-width:44px\">Action</button></vq-resizable>`})\nexport class Example {}"]},

{"name": "ValueSelect", "tag": "vq-value-select", "label": "Object choice", "init": {"id": 1, "name": "Alpha"}, "note": "Original typed objects remain the model; compareProperty or caller compareWith controls equality across refreshed options.", "key": "value", "type": "{id:number;name:string}|null", "options": false, "attr": "label=\"Object choice\"", "examples": ["import { Component, signal } from '@angular/core';\nimport { VqValueSelect } from 'velqora-ui';\n\n@Component({selector:'app-example',imports:[VqValueSelect],template:`<vq-value-select label=\"Object choice\" [options]=\"options\" compareProperty=\"id\" [(value)]=\"entry\"/>`})\nexport class Example {options=[{id:'a',label:'Alpha',value:{id:1,name:'Alpha'}},{id:'b',label:'Beta',value:{id:2,name:'Beta'}}];entry=signal<{id:number;name:string}|null>({id:1,name:'Alpha'});}\n", "import { Component, signal } from '@angular/core';\nimport { VqValueSelect } from 'velqora-ui';\n\n@Component({selector:'app-example',imports:[VqValueSelect],template:`<vq-value-select label=\"Object choice\" [options]=\"options\" compareProperty=\"id\" [(value)]=\"entry\"/>`})\nexport class Example {options=[{id:'a',label:'Alpha',value:{id:1,name:'Alpha'}},{id:'b',label:'Beta',value:{id:2,name:'Beta'}}];entry:{id:number;name:string}|null={id:1,name:'Alpha'};}\n", "import { Component, signal } from '@angular/core';\nimport { VqValueSelect } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n@Component({selector:'app-example',imports:[VqValueSelect, ReactiveFormsModule],template:`<vq-value-select label=\"Object choice\" [options]=\"options\" compareProperty=\"id\" [formControl]=\"entry\"/>`})\nexport class Example {options=[{id:'a',label:'Alpha',value:{id:1,name:'Alpha'}},{id:'b',label:'Beta',value:{id:2,name:'Beta'}}];entry=new FormControl<{id:number;name:string}|null>({id:1,name:'Alpha'},{nonNullable:true});}\n", "import { Component, signal } from '@angular/core';\nimport { VqValueSelect } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n@Component({selector:'app-example',imports:[VqValueSelect, FormField],template:`<vq-value-select label=\"Object choice\" [options]=\"options\" compareProperty=\"id\" [formField]=\"fields.entry\"/>`})\nexport class Example {options=[{id:'a',label:'Alpha',value:{id:1,name:'Alpha'}},{id:'b',label:'Beta',value:{id:2,name:'Beta'}}];fields=form(signal({entry:{id:1,name:'Alpha'} as {id:number;name:string}|null}));}\n", "import { Component, signal } from '@angular/core';\nimport { VqValueSelect } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n@Component({selector:'app-example',imports:[VqValueSelect, FormsModule],template:`<vq-value-select label=\"Object choice\" [options]=\"options\" compareProperty=\"id\" [(ngModel)]=\"entry\"/>`})\nexport class Example {options=[{id:'a',label:'Alpha',value:{id:1,name:'Alpha'}},{id:'b',label:'Beta',value:{id:2,name:'Beta'}}];entry:{id:number;name:string}|null={id:1,name:'Alpha'};}\n"]},
{"name": "ValueMultiSelect", "tag": "vq-value-multi-select", "label": "Object choices", "init": [{"id": 1, "name": "Alpha"}], "note": "Original typed objects remain the model; compareProperty or caller compareWith controls equality across refreshed options.", "key": "value", "type": "{id:number;name:string}[]", "options": false, "attr": "label=\"Object choices\"", "examples": ["import { Component, signal } from '@angular/core';\nimport { VqValueMultiSelect } from 'velqora-ui';\n\n@Component({selector:'app-example',imports:[VqValueMultiSelect],template:`<vq-value-multi-select label=\"Object choices\" [options]=\"options\" compareProperty=\"id\" [(value)]=\"entry\"/>`})\nexport class Example {options=[{id:'a',label:'Alpha',value:{id:1,name:'Alpha'}},{id:'b',label:'Beta',value:{id:2,name:'Beta'}}];entry=signal<{id:number;name:string}[]>([{id:1,name:'Alpha'}]);}\n", "import { Component, signal } from '@angular/core';\nimport { VqValueMultiSelect } from 'velqora-ui';\n\n@Component({selector:'app-example',imports:[VqValueMultiSelect],template:`<vq-value-multi-select label=\"Object choices\" [options]=\"options\" compareProperty=\"id\" [(value)]=\"entry\"/>`})\nexport class Example {options=[{id:'a',label:'Alpha',value:{id:1,name:'Alpha'}},{id:'b',label:'Beta',value:{id:2,name:'Beta'}}];entry:{id:number;name:string}[]=[{id:1,name:'Alpha'}];}\n", "import { Component, signal } from '@angular/core';\nimport { VqValueMultiSelect } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n@Component({selector:'app-example',imports:[VqValueMultiSelect, ReactiveFormsModule],template:`<vq-value-multi-select label=\"Object choices\" [options]=\"options\" compareProperty=\"id\" [formControl]=\"entry\"/>`})\nexport class Example {options=[{id:'a',label:'Alpha',value:{id:1,name:'Alpha'}},{id:'b',label:'Beta',value:{id:2,name:'Beta'}}];entry=new FormControl<{id:number;name:string}[]>([{id:1,name:'Alpha'}],{nonNullable:true});}\n", "import { Component, signal } from '@angular/core';\nimport { VqValueMultiSelect } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n@Component({selector:'app-example',imports:[VqValueMultiSelect, FormField],template:`<vq-value-multi-select label=\"Object choices\" [options]=\"options\" compareProperty=\"id\" [formField]=\"fields.entry\"/>`})\nexport class Example {options=[{id:'a',label:'Alpha',value:{id:1,name:'Alpha'}},{id:'b',label:'Beta',value:{id:2,name:'Beta'}}];fields=form(signal({entry:[{id:1,name:'Alpha'}] as {id:number;name:string}[]}));}\n", "import { Component, signal } from '@angular/core';\nimport { VqValueMultiSelect } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n@Component({selector:'app-example',imports:[VqValueMultiSelect, FormsModule],template:`<vq-value-multi-select label=\"Object choices\" [options]=\"options\" compareProperty=\"id\" [(ngModel)]=\"entry\"/>`})\nexport class Example {options=[{id:'a',label:'Alpha',value:{id:1,name:'Alpha'}},{id:'b',label:'Beta',value:{id:2,name:'Beta'}}];entry:{id:number;name:string}[]=[{id:1,name:'Alpha'}];}\n"]},

  {
    name: "Input",
    tag: "vq-input",
    label: "Project name",
    init: "Orbit",
    note: "Composition input waits for the final text.",
    key: "value",
    type: "string",
    options: false,
    attr: 'label="Project name"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqInput } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqInput],\n  template: `<vq-input label=\"Project name\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<string>(\"Orbit\");\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqInput } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqInput],\n  template: `<vq-input label=\"Project name\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"Orbit\";\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqInput } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqInput, ReactiveFormsModule],\n  template: `<vq-input label=\"Project name\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<string>(\"Orbit\", {nonNullable:true});\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqInput } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqInput, FormField],\n  template: `<vq-input label=\"Project name\"\n    [formField]=\"fields.entry\" [forceInvalid]=\"serverRejected()\"\n    errorText=\"This project name is already taken.\" />\n    <button type=\"button\" (click)=\"serverRejected.set(!serverRejected())\">Toggle sample server error</button>`\n})\nexport class Example {\n  fields = form(signal({entry: \"Orbit\" as string}));\n  serverRejected = signal(false);\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqInput } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqInput, FormsModule],\n  template: `<vq-input label=\"Project name\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"Orbit\";\n}",
    ],
  },
  {
    name: "Select",
    tag: "vq-select",
    label: "Environment",
    init: "prod",
    note: "Stable IDs support late arriving options. Reserve the empty ID for clearing.",
    key: "value",
    type: "string",
    options: true,
    attr: 'label="Environment" [options]="options"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqSelect } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSelect],\n  template: `<vq-select label=\"Environment\" [options]=\"options\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<string>(\"prod\");\n  options = [\n    {id:'dev', label:'Development'},\n    {id:'prod', label:'Production'}\n  ];\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqSelect } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSelect],\n  template: `<vq-select label=\"Environment\" [options]=\"options\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"prod\";\n  options = [\n    {id:'dev', label:'Development'},\n    {id:'prod', label:'Production'}\n  ];\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqSelect } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSelect, ReactiveFormsModule],\n  template: `<vq-select label=\"Environment\" [options]=\"options\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<string>(\"prod\", {nonNullable:true});\n  options = [\n    {id:'dev', label:'Development'},\n    {id:'prod', label:'Production'}\n  ];\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqSelect } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSelect, FormField],\n  template: `<vq-select label=\"Environment\" [options]=\"options\"\n    [formField]=\"fields.entry\" />`\n})\nexport class Example {\n  fields = form(signal({entry: \"prod\" as string}));\n  options = [\n    {id:'dev', label:'Development'},\n    {id:'prod', label:'Production'}\n  ];\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqSelect } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSelect, FormsModule],\n  template: `<vq-select label=\"Environment\" [options]=\"options\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"prod\";\n  options = [\n    {id:'dev', label:'Development'},\n    {id:'prod', label:'Production'}\n  ];\n}",
    ],
  },
  {
    name: "MultiSelect",
    tag: "vq-multi-select",
    label: "Environments",
    init: ["prod", "dev"],
    note: "Toggle options individually or remove a chip. Import VqMultiSelect to use vq-select multiple or vq-multi-select.",
    key: "value",
    type: "string[]",
    options: true,
    attr: 'label="Environments" [options]="options"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqMultiSelect } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqMultiSelect],\n  template: `<vq-multi-select label=\"Environments\" [options]=\"options\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<string[]>([\"prod\",\"dev\"]);\n  options = [\n    {id:'dev', label:'Development'},\n    {id:'prod', label:'Production'}\n  ];\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqMultiSelect } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqMultiSelect],\n  template: `<vq-multi-select label=\"Environments\" [options]=\"options\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry: string[] = [\"prod\",\"dev\"];\n  options = [\n    {id:'dev', label:'Development'},\n    {id:'prod', label:'Production'}\n  ];\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqMultiSelect } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqMultiSelect, ReactiveFormsModule],\n  template: `<vq-multi-select label=\"Environments\" [options]=\"options\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<string[]>([\"prod\",\"dev\"], {nonNullable:true});\n  options = [\n    {id:'dev', label:'Development'},\n    {id:'prod', label:'Production'}\n  ];\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqMultiSelect } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqMultiSelect, FormField],\n  template: `<vq-multi-select label=\"Environments\" [options]=\"options\"\n    [formField]=\"fields.entry\" />`\n})\nexport class Example {\n  fields = form(signal({entry: [\"prod\",\"dev\"] as string[]}));\n  options = [\n    {id:'dev', label:'Development'},\n    {id:'prod', label:'Production'}\n  ];\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqMultiSelect } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqMultiSelect, FormsModule],\n  template: `<vq-multi-select label=\"Environments\" [options]=\"options\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: string[] = [\"prod\",\"dev\"];\n  options = [\n    {id:'dev', label:'Development'},\n    {id:'prod', label:'Production'}\n  ];\n}",
    ],
  },
  {
    name: "Radio",
    tag: "vq-radio",
    label: "Environment",
    init: "dev",
    note: "Plain borderless choices by default; boxed style is optional. Set a unique group per form question. Arrow keys change the choice.",
    key: "value",
    type: "string",
    options: true,
    attr: 'label="Environment" [options]="options" group="stage"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqRadio } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqRadio],\n  template: `<vq-radio label=\"Environment\" [options]=\"options\" group=\"stage\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<string>(\"dev\");\n  options = [\n    {id:'dev', label:'Development'},\n    {id:'prod', label:'Production'}\n  ];\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqRadio } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqRadio],\n  template: `<vq-radio label=\"Environment\" [options]=\"options\" group=\"stage\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"dev\";\n  options = [\n    {id:'dev', label:'Development'},\n    {id:'prod', label:'Production'}\n  ];\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqRadio } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqRadio, ReactiveFormsModule],\n  template: `<vq-radio label=\"Environment\" [options]=\"options\" group=\"stage\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<string>(\"dev\", {nonNullable:true});\n  options = [\n    {id:'dev', label:'Development'},\n    {id:'prod', label:'Production'}\n  ];\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqRadio } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqRadio, FormField],\n  template: `<vq-radio label=\"Environment\" [options]=\"options\" group=\"stage\"\n    [formField]=\"fields.entry\" />`\n})\nexport class Example {\n  fields = form(signal({entry: \"dev\" as string}));\n  options = [\n    {id:'dev', label:'Development'},\n    {id:'prod', label:'Production'}\n  ];\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqRadio } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqRadio, FormsModule],\n  template: `<vq-radio label=\"Environment\" [options]=\"options\" group=\"stage\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"dev\";\n  options = [\n    {id:'dev', label:'Development'},\n    {id:'prod', label:'Production'}\n  ];\n}",
    ],
  },
  {
    name: "Switch",
    tag: "vq-switch",
    label: "Auto deploy",
    init: true,
    note: "Space toggles an immediate setting.",
    key: "checked",
    type: "boolean",
    options: false,
    attr: 'label="Auto deploy"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqSwitch } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSwitch],\n  template: `<vq-switch label=\"Auto deploy\"\n    [(checked)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<boolean>(true);\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqSwitch } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSwitch],\n  template: `<vq-switch label=\"Auto deploy\"\n    [(checked)]=\"entry\" />`\n})\nexport class Example {\n  entry: boolean = true;\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqSwitch } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSwitch, ReactiveFormsModule],\n  template: `<vq-switch label=\"Auto deploy\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<boolean>(true, {nonNullable:true});\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqSwitch } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSwitch, FormField],\n  template: `<vq-switch label=\"Auto deploy\"\n    [formField]=\"fields.entry\" />`\n})\nexport class Example {\n  fields = form(signal({entry: true as boolean}));\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqSwitch } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSwitch, FormsModule],\n  template: `<vq-switch label=\"Auto deploy\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: boolean = true;\n}",
    ],
  },
  {"name": "CheckboxGroup", "tag": "vq-checkbox-group", "note": "Native grouped checkboxes with immutable string[] selection, optional mixed-state Select all, min/max and required counts. Disabled or unavailable selected IDs are retained by user operations. Select all adds enabled choices in catalogue order up to maxSelected and cannot mark all checked when the cap prevents it. At the cap, deselect an option to make room. The native fieldset describes group selection requirements without marking every checkbox individually required.", "label": "Access permissions", "key": "value", "type": "string[]", "init": ["dev"], "options": true, "examples": ["import { Component, signal } from '@angular/core';\nimport { VqCheckboxGroup } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqCheckboxGroup],template:`<vq-checkbox-group label=\"Access permissions\" [options]=\"options\" [selectAll]=\"true\" [minSelected]=\"1\" [maxSelected]=\"3\" [(value)]=\"entry\"/>`})\nexport class Example { entry=signal<string[]>(['dev']); options=[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]; }", "import { Component, signal } from '@angular/core';\nimport { VqCheckboxGroup } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqCheckboxGroup],template:`<vq-checkbox-group label=\"Access permissions\" [options]=\"options\" [selectAll]=\"true\" [minSelected]=\"1\" [maxSelected]=\"3\" [(value)]=\"entry\"/>`})\nexport class Example { entry:string[]=['dev']; options=[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]; }", "import { Component, signal } from '@angular/core';\nimport { VqCheckboxGroup } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n@Component({selector:'app-example',imports:[VqCheckboxGroup,ReactiveFormsModule],template:`<vq-checkbox-group label=\"Access permissions\" [options]=\"options\" [selectAll]=\"true\" [minSelected]=\"1\" [maxSelected]=\"3\" [formControl]=\"entry\"/>`})\nexport class Example { entry=new FormControl<string[]>(['dev'],{nonNullable:true}); options=[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]; }", "import { Component, signal } from '@angular/core';\nimport { VqCheckboxGroup } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n@Component({selector:'app-example',imports:[VqCheckboxGroup,FormField],template:`<vq-checkbox-group label=\"Access permissions\" [options]=\"options\" [selectAll]=\"true\" [minSelected]=\"1\" [maxSelected]=\"3\" [formField]=\"fields.entry\"/>`})\nexport class Example { fields=form(signal({entry:['dev'] as string[]})); options=[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]; }", "import { Component, signal } from '@angular/core';\nimport { VqCheckboxGroup } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n@Component({selector:'app-example',imports:[VqCheckboxGroup,FormsModule],template:`<vq-checkbox-group label=\"Access permissions\" [options]=\"options\" [selectAll]=\"true\" [minSelected]=\"1\" [maxSelected]=\"3\" [(ngModel)]=\"entry\"/>`})\nexport class Example { entry:string[]=['dev']; options=[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]; }"]},
  {"name": "MultiToggle", "tag": "vq-multi-toggle", "note": "Native grouped toggle buttons with immutable string[] selection, optional mixed-state Select all, min/max and required counts. Disabled or unavailable selected IDs are retained by user operations. Select all adds enabled choices in catalogue order up to maxSelected and cannot mark all checked when the cap prevents it. At the cap, deselect an option to make room. The native fieldset describes group selection requirements without marking every checkbox individually required.", "label": "Display options", "key": "value", "type": "string[]", "init": ["dev"], "options": true, "examples": ["import { Component, signal } from '@angular/core';\nimport { VqMultiToggle } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqMultiToggle],template:`<vq-multi-toggle label=\"Display options\" [options]=\"options\" [selectAll]=\"true\" [minSelected]=\"1\" [maxSelected]=\"3\" [(value)]=\"entry\"/>`})\nexport class Example { entry=signal<string[]>(['dev']); options=[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]; }", "import { Component, signal } from '@angular/core';\nimport { VqMultiToggle } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqMultiToggle],template:`<vq-multi-toggle label=\"Display options\" [options]=\"options\" [selectAll]=\"true\" [minSelected]=\"1\" [maxSelected]=\"3\" [(value)]=\"entry\"/>`})\nexport class Example { entry:string[]=['dev']; options=[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]; }", "import { Component, signal } from '@angular/core';\nimport { VqMultiToggle } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n@Component({selector:'app-example',imports:[VqMultiToggle,ReactiveFormsModule],template:`<vq-multi-toggle label=\"Display options\" [options]=\"options\" [selectAll]=\"true\" [minSelected]=\"1\" [maxSelected]=\"3\" [formControl]=\"entry\"/>`})\nexport class Example { entry=new FormControl<string[]>(['dev'],{nonNullable:true}); options=[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]; }", "import { Component, signal } from '@angular/core';\nimport { VqMultiToggle } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n@Component({selector:'app-example',imports:[VqMultiToggle,FormField],template:`<vq-multi-toggle label=\"Display options\" [options]=\"options\" [selectAll]=\"true\" [minSelected]=\"1\" [maxSelected]=\"3\" [formField]=\"fields.entry\"/>`})\nexport class Example { fields=form(signal({entry:['dev'] as string[]})); options=[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]; }", "import { Component, signal } from '@angular/core';\nimport { VqMultiToggle } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n@Component({selector:'app-example',imports:[VqMultiToggle,FormsModule],template:`<vq-multi-toggle label=\"Display options\" [options]=\"options\" [selectAll]=\"true\" [minSelected]=\"1\" [maxSelected]=\"3\" [(ngModel)]=\"entry\"/>`})\nexport class Example { entry:string[]=['dev']; options=[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]; }"]},
  {"name": "SelectionList", "tag": "vq-selection-list", "note": "Native grouped selection-list choices with immutable string[] selection, optional mixed-state Select all, min/max and required counts. Disabled or unavailable selected IDs are retained by user operations. Select all adds enabled choices in catalogue order up to maxSelected and cannot mark all checked when the cap prevents it. At the cap, deselect an option to make room. The native fieldset describes group selection requirements without marking every checkbox individually required.", "label": "Project access", "key": "value", "type": "string[]", "init": ["dev"], "options": true, "examples": ["import { Component, signal } from '@angular/core';\nimport { VqSelectionList } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqSelectionList],template:`<vq-selection-list label=\"Project access\" [options]=\"options\" [selectAll]=\"true\" [minSelected]=\"1\" [maxSelected]=\"3\" [(value)]=\"entry\"/>`})\nexport class Example { entry=signal<string[]>(['dev']); options=[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]; }", "import { Component, signal } from '@angular/core';\nimport { VqSelectionList } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqSelectionList],template:`<vq-selection-list label=\"Project access\" [options]=\"options\" [selectAll]=\"true\" [minSelected]=\"1\" [maxSelected]=\"3\" [(value)]=\"entry\"/>`})\nexport class Example { entry:string[]=['dev']; options=[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]; }", "import { Component, signal } from '@angular/core';\nimport { VqSelectionList } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n@Component({selector:'app-example',imports:[VqSelectionList,ReactiveFormsModule],template:`<vq-selection-list label=\"Project access\" [options]=\"options\" [selectAll]=\"true\" [minSelected]=\"1\" [maxSelected]=\"3\" [formControl]=\"entry\"/>`})\nexport class Example { entry=new FormControl<string[]>(['dev'],{nonNullable:true}); options=[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]; }", "import { Component, signal } from '@angular/core';\nimport { VqSelectionList } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n@Component({selector:'app-example',imports:[VqSelectionList,FormField],template:`<vq-selection-list label=\"Project access\" [options]=\"options\" [selectAll]=\"true\" [minSelected]=\"1\" [maxSelected]=\"3\" [formField]=\"fields.entry\"/>`})\nexport class Example { fields=form(signal({entry:['dev'] as string[]})); options=[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]; }", "import { Component, signal } from '@angular/core';\nimport { VqSelectionList } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n@Component({selector:'app-example',imports:[VqSelectionList,FormsModule],template:`<vq-selection-list label=\"Project access\" [options]=\"options\" [selectAll]=\"true\" [minSelected]=\"1\" [maxSelected]=\"3\" [(ngModel)]=\"entry\"/>`})\nexport class Example { entry:string[]=['dev']; options=[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]; }"]},
  {
    name: "Checkbox",
    tag: "vq-checkbox",
    label: "Send receipt",
    init: true,
    note: "Use for independent choices.",
    key: "checked",
    type: "boolean",
    options: false,
    attr: 'label="Send receipt"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqCheckbox } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqCheckbox],\n  template: `<vq-checkbox label=\"Send receipt\"\n    [(checked)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<boolean>(true);\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqCheckbox } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqCheckbox],\n  template: `<vq-checkbox label=\"Send receipt\"\n    [(checked)]=\"entry\" />`\n})\nexport class Example {\n  entry: boolean = true;\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqCheckbox } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqCheckbox, ReactiveFormsModule],\n  template: `<vq-checkbox label=\"Send receipt\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<boolean>(true, {nonNullable:true});\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqCheckbox } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqCheckbox, FormField],\n  template: `<vq-checkbox label=\"Send receipt\"\n    [formField]=\"fields.entry\" />`\n})\nexport class Example {\n  fields = form(signal({entry: true as boolean}));\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqCheckbox } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqCheckbox, FormsModule],\n  template: `<vq-checkbox label=\"Send receipt\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: boolean = true;\n}",
    ],
  },
  {
    name: "Textarea",
    tag: "vq-textarea",
    label: "Notes",
    init: "New release",
    note: "Preserves line breaks.",
    key: "value",
    type: "string",
    options: false,
    attr: 'label="Notes"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqTextarea } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTextarea],\n  template: `<vq-textarea label=\"Notes\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<string>(\"New release\");\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqTextarea } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTextarea],\n  template: `<vq-textarea label=\"Notes\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"New release\";\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqTextarea } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTextarea, ReactiveFormsModule],\n  template: `<vq-textarea label=\"Notes\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<string>(\"New release\", {nonNullable:true});\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqTextarea } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTextarea, FormField],\n  template: `<vq-textarea label=\"Notes\"\n    [formField]=\"fields.entry\" />`\n})\nexport class Example {\n  fields = form(signal({entry: \"New release\" as string}));\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqTextarea } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTextarea, FormsModule],\n  template: `<vq-textarea label=\"Notes\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"New release\";\n}",
    ],
  },
  {
    name: "Number",
    tag: "vq-number",
    label: "Seats",
    init: 4,
    note: "Clearing returns null.",
    key: "value",
    type: "number|null",
    options: false,
    attr: 'label="Seats"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqNumber } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqNumber],\n  template: `<vq-number label=\"Seats\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<number|null>(4);\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqNumber } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqNumber],\n  template: `<vq-number label=\"Seats\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry: number|null = 4;\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqNumber } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqNumber, ReactiveFormsModule],\n  template: `<vq-number label=\"Seats\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<number|null>(4, {nonNullable:true});\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqNumber } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqNumber, FormField],\n  template: `<vq-number label=\"Seats\"\n    [formField]=\"fields.entry\" />`\n})\nexport class Example {\n  fields = form(signal({entry: 4 as number|null}));\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqNumber } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqNumber, FormsModule],\n  template: `<vq-number label=\"Seats\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: number|null = 4;\n}",
    ],
  },
  {
    name: "Slider",
    tag: "vq-slider",
    label: "Volume",
    init: 65,
    note: "Native range between 0 and 100.",
    key: "value",
    type: "number",
    options: false,
    attr: 'label="Volume"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqSlider } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSlider],\n  template: `<vq-slider label=\"Volume\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<number>(65);\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqSlider } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSlider],\n  template: `<vq-slider label=\"Volume\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry: number = 65;\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqSlider } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSlider, ReactiveFormsModule],\n  template: `<vq-slider label=\"Volume\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<number>(65, {nonNullable:true});\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqSlider } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSlider, FormField],\n  template: `<vq-slider label=\"Volume\"\n    [formField]=\"fields.entry\" />`\n})\nexport class Example {\n  fields = form(signal({entry: 65 as number}));\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqSlider } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSlider, FormsModule],\n  template: `<vq-slider label=\"Volume\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: number = 65;\n}",
    ],
  },
  {
    name: "RangeSlider",
    tag: "vq-range-slider",
    label: "Budget",
    init: [20, 80],
    note: "Ordered two-thumb range with distinct accessible labels, keyboard and form ownership.",
    key: "value",
    type: "[number, number]",
    options: false,
    attr: 'label="Budget"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqRangeSlider } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqRangeSlider],\n  template: `<vq-range-slider label=\"Budget\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<[number, number]>([20,80]);\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqRangeSlider } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqRangeSlider],\n  template: `<vq-range-slider label=\"Budget\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry: [number, number] = [20,80];\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqRangeSlider } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqRangeSlider, ReactiveFormsModule],\n  template: `<vq-range-slider label=\"Budget\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<[number, number]>([20,80], {nonNullable:true});\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqRangeSlider } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqRangeSlider, FormField],\n  template: `<vq-range-slider label=\"Budget\"\n    [formField]=\"fields.entry\" />`\n})\nexport class Example {\n  fields = form(signal({entry: [20,80] as [number, number]}));\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqRangeSlider } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqRangeSlider, FormsModule],\n  template: `<vq-range-slider label=\"Budget\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: [number, number] = [20,80];\n}",
    ],
  },
  {
    name: "TimeRange",
    tag: "vq-time-range",
    label: "Working hours",
    init: ['09:00', '17:00'],
    note: "Local paired endpoints with existing accessible picker overlays, configurable labels and Angular form ownership.",
    key: "value",
    type: "[string, string]",
    options: false,
    attr: 'label="Working hours"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqTimeRange } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTimeRange],\n  template: `<vq-time-range label=\"Working hours\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<[string, string]>(['09:00', '17:00']);\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqTimeRange } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTimeRange],\n  template: `<vq-time-range label=\"Working hours\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry: [string, string] = ['09:00', '17:00'];\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqTimeRange } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTimeRange, ReactiveFormsModule],\n  template: `<vq-time-range label=\"Working hours\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<[string, string]>(['09:00', '17:00'], {nonNullable:true});\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqTimeRange } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTimeRange, FormField],\n  template: `<vq-time-range label=\"Working hours\"\n    [formField]=\"fields.entry\" />`\n})\nexport class Example {\n  fields = form(signal({entry: ['09:00', '17:00'] as [string, string]}));\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqTimeRange } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTimeRange, FormsModule],\n  template: `<vq-time-range label=\"Working hours\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: [string, string] = ['09:00', '17:00'];\n}",
    ],
  },
  {
    name: "DateRange",
    tag: "vq-date-range",
    label: "Booking dates",
    init: ['2026-12-28', '2026-12-31'],
    note: "Local paired endpoints with existing accessible picker overlays, configurable labels and Angular form ownership.",
    key: "value",
    type: "[string, string]",
    options: false,
    attr: 'label="Booking dates"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqDateRange } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqDateRange],\n  template: `<vq-date-range label=\"Booking dates\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<[string, string]>(['2026-12-28', '2026-12-31']);\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqDateRange } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqDateRange],\n  template: `<vq-date-range label=\"Booking dates\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry: [string, string] = ['2026-12-28', '2026-12-31'];\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqDateRange } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqDateRange, ReactiveFormsModule],\n  template: `<vq-date-range label=\"Booking dates\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<[string, string]>(['2026-12-28', '2026-12-31'], {nonNullable:true});\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqDateRange } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqDateRange, FormField],\n  template: `<vq-date-range label=\"Booking dates\"\n    [formField]=\"fields.entry\" />`\n})\nexport class Example {\n  fields = form(signal({entry: ['2026-12-28', '2026-12-31'] as [string, string]}));\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqDateRange } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqDateRange, FormsModule],\n  template: `<vq-date-range label=\"Booking dates\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: [string, string] = ['2026-12-28', '2026-12-31'];\n}",
    ],
  },
  {
    name: "Date",
    tag: "vq-date",
    label: "Start date",
    init: "2026-12-28",
    note: "Custom calendar and local YYYY-MM-DD text, without timezone conversion. Native mode is explicit.",
    key: "value",
    type: "string",
    options: false,
    attr: 'label="Start date"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqDate } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqDate],\n  template: `<vq-date label=\"Start date\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<string>(\"2026-12-28\");\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqDate } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqDate],\n  template: `<vq-date label=\"Start date\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"2026-12-28\";\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqDate } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqDate, ReactiveFormsModule],\n  template: `<vq-date label=\"Start date\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<string>(\"2026-12-28\", {nonNullable:true});\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqDate } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqDate, FormField],\n  template: `<vq-date label=\"Start date\"\n    [formField]=\"fields.entry\" />`\n})\nexport class Example {\n  fields = form(signal({entry: \"2026-12-28\" as string}));\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqDate } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqDate, FormsModule],\n  template: `<vq-date label=\"Start date\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"2026-12-28\";\n}",
    ],
  },
  {
    name: "Time",
    tag: "vq-time",
    label: "Start time",
    init: "09:30",
    note: "Local HH:mm input with a compact custom time panel and explicit native mode.",
    key: "value",
    type: "string",
    options: false,
    attr: 'label="Start time"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqTime } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTime],\n  template: `<vq-time label=\"Start time\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<string>(\"09:30\");\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqTime } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTime],\n  template: `<vq-time label=\"Start time\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"09:30\";\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqTime } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTime, ReactiveFormsModule],\n  template: `<vq-time label=\"Start time\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<string>(\"09:30\", {nonNullable:true});\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqTime } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTime, FormField],\n  template: `<vq-time label=\"Start time\"\n    [formField]=\"fields.entry\" />`\n})\nexport class Example {\n  fields = form(signal({entry: \"09:30\" as string}));\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqTime } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTime, FormsModule],\n  template: `<vq-time label=\"Start time\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"09:30\";\n}",
    ],
  },
  {
    name: "Color",
    tag: "vq-color",
    label: "Accent",
    init: "#6554ec",
    note: "Supply six hex digits with a leading hash.",
    key: "value",
    type: "string",
    options: false,
    attr: 'label="Accent"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqColor } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqColor],\n  template: `<vq-color label=\"Accent\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<string>(\"#6554ec\");\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqColor } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqColor],\n  template: `<vq-color label=\"Accent\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"#6554ec\";\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqColor } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqColor, ReactiveFormsModule],\n  template: `<vq-color label=\"Accent\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<string>(\"#6554ec\", {nonNullable:true});\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqColor } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqColor, FormField],\n  template: `<vq-color label=\"Accent\"\n    [formField]=\"fields.entry\" />`\n})\nexport class Example {\n  fields = form(signal({entry: \"#6554ec\" as string}));\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqColor } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqColor, FormsModule],\n  template: `<vq-color label=\"Accent\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"#6554ec\";\n}",
    ],
  },
  {
    name: "Password",
    tag: "vq-password",
    label: "Password",
    init: "",
    note: "Masked entry. Never log the model.",
    key: "value",
    type: "string",
    options: false,
    attr: 'label="Password"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqPassword } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqPassword],\n  template: `<vq-password label=\"Password\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<string>(\"\");\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqPassword } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqPassword],\n  template: `<vq-password label=\"Password\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"\";\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqPassword } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqPassword, ReactiveFormsModule],\n  template: `<vq-password label=\"Password\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<string>(\"\", {nonNullable:true});\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqPassword } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqPassword, FormField],\n  template: `<vq-password label=\"Password\"\n    [formField]=\"fields.entry\" />`\n})\nexport class Example {\n  fields = form(signal({entry: \"\" as string}));\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqPassword } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqPassword, FormsModule],\n  template: `<vq-password label=\"Password\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"\";\n}",
    ],
  },
  {
    name: "Email",
    tag: "vq-email",
    label: "Work email",
    init: "team@example.com",
    note: "Add an email validator to your form.",
    key: "value",
    type: "string",
    options: false,
    attr: 'label="Work email"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqEmail } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqEmail],\n  template: `<vq-email label=\"Work email\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<string>(\"team@example.com\");\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqEmail } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqEmail],\n  template: `<vq-email label=\"Work email\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"team@example.com\";\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqEmail } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl, Validators } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqEmail, ReactiveFormsModule],\n  template: `<vq-email label=\"Work email\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<string>(\"team@example.com\", {nonNullable:true, validators:[Validators.required, Validators.email]});\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqEmail } from 'velqora-ui';\nimport { FormField, form, email, required } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqEmail, FormField],\n  template: `<vq-email label=\"Work email\"\n    [formField]=\"fields.entry\" />`\n})\nexport class Example {\n  fields = form(signal({entry: \"team@example.com\" as string}), path => { required(path.entry); email(path.entry); });\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqEmail } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqEmail, FormsModule],\n  template: `<vq-email label=\"Work email\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"team@example.com\";\n}",
    ],
  },
  {
    name: "Search",
    tag: "vq-search",
    label: "Search projects",
    init: "",
    note: "Debounce remote queries in the parent.",
    key: "value",
    type: "string",
    options: false,
    attr: 'label="Search projects"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqSearch } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSearch],\n  template: `<vq-search label=\"Search projects\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<string>(\"\");\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqSearch } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSearch],\n  template: `<vq-search label=\"Search projects\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"\";\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqSearch } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSearch, ReactiveFormsModule],\n  template: `<vq-search label=\"Search projects\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<string>(\"\", {nonNullable:true});\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqSearch } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSearch, FormField],\n  template: `<vq-search label=\"Search projects\"\n    [formField]=\"fields.entry\" />`\n})\nexport class Example {\n  fields = form(signal({entry: \"\" as string}));\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqSearch } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSearch, FormsModule],\n  template: `<vq-search label=\"Search projects\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"\";\n}",
    ],
  },
  {
    name: "Tel",
    tag: "vq-tel",
    label: "Phone",
    init: "+91",
    note: "Keeps leading zeros and dialing codes.",
    key: "value",
    type: "string",
    options: false,
    attr: 'label="Phone"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqTel } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTel],\n  template: `<vq-tel label=\"Phone\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<string>('+91');\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqTel } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTel],\n  template: `<vq-tel label=\"Phone\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = '+91';\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqTel } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTel, ReactiveFormsModule],\n  template: `<vq-tel label=\"Phone\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<string>('+91', {nonNullable:true});\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqTel } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTel, FormField],\n  template: `<vq-tel label=\"Phone\"\n    [formField]=\"fields.entry\" />`\n})\nexport class Example {\n  fields = form(signal({entry: '+91' as string}));\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqTel } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTel, FormsModule],\n  template: `<vq-tel label=\"Phone\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = '+91';\n}",
    ],
  },
  {
    name: "Url",
    tag: "vq-url",
    label: "Website",
    init: "https://example.com",
    note: "Validate the scheme before navigation.",
    key: "value",
    type: "string",
    options: false,
    attr: 'label="Website"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqUrl } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqUrl],\n  template: `<vq-url label=\"Website\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<string>(\"https://example.com\");\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqUrl } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqUrl],\n  template: `<vq-url label=\"Website\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"https://example.com\";\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqUrl } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqUrl, ReactiveFormsModule],\n  template: `<vq-url label=\"Website\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<string>(\"https://example.com\", {nonNullable:true});\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqUrl } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqUrl, FormField],\n  template: `<vq-url label=\"Website\"\n    [formField]=\"fields.entry\" />`\n})\nexport class Example {\n  fields = form(signal({entry: \"https://example.com\" as string}));\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqUrl } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqUrl, FormsModule],\n  template: `<vq-url label=\"Website\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"https://example.com\";\n}",
    ],
  },
  {
    name: "Month",
    tag: "vq-month",
    label: "Billing month",
    init: "2026-12",
    note: "YYYY-MM. Falls back to text on older browsers.",
    key: "value",
    type: "string",
    options: false,
    attr: 'label="Billing month"',
    examples: [
      "import { Component, signal } from '@angular/core';\nimport { VqMonth } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqMonth],\n  template: `<vq-month label=\"Billing month\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry = signal<string>(\"2026-12\");\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqMonth } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqMonth],\n  template: `<vq-month label=\"Billing month\"\n    [(value)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"2026-12\";\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqMonth } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqMonth, ReactiveFormsModule],\n  template: `<vq-month label=\"Billing month\"\n    [formControl]=\"entry\" />`\n})\nexport class Example {\n  entry = new FormControl<string>(\"2026-12\", {nonNullable:true});\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqMonth } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqMonth, FormField],\n  template: `<vq-month label=\"Billing month\"\n    [formField]=\"fields.entry\" />`\n})\nexport class Example {\n  fields = form(signal({entry: \"2026-12\" as string}));\n}",
      "import { Component, signal } from '@angular/core';\nimport { VqMonth } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqMonth, FormsModule],\n  template: `<vq-month label=\"Billing month\"\n    [(ngModel)]=\"entry\" />`\n})\nexport class Example {\n  entry: string = \"2026-12\";\n}",
    ],
  },
  {
    name: "Button",
    note: 'Emits pressed on activation. Defaults to type button. Set type="submit" inside a form or bind disabled while saving.',
    tag: "vq-button",
    ex: "<vq-button>Save changes</vq-button>",
    examples: [
      "import { Component } from '@angular/core';\nimport { VqButton } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqButton],\n  template: `<vq-button>Save changes</vq-button>`\n})\nexport class Example {}",
    ],
  },
  {
    name: "Accordion",
    note: "Repeat with a shared group for exclusive expansion. Bind [(open)] to control state.",
    tag: "vq-accordion",
    ex: '<vq-accordion title="Deployment details">Build completed in 23 seconds.</vq-accordion>',
    examples: [
      "import { Component } from '@angular/core';\nimport { VqAccordion } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqAccordion],\n  template: `<vq-accordion title=\"Deployment details\">Build completed in 23 seconds.</vq-accordion>`\n})\nexport class Example {}",
    ],
  },
  {
    name: "Table",
    note: "Pass immutable records with unique id strings and column keys. Click a header to sort the local data numerically or alphabetically. Page large datasets upstream.",
    tag: "vq-table",
    ex: "<vq-table [pageSize]=\"1\" caption=\"Releases\" [columns]=\"['App','Build']\" [rows]=\"[{id:'1',App:'Console',Build:20},{id:'2',App:'Atlas',Build:7}]\"></vq-table>",
    examples: [
      "import { Component } from '@angular/core';\nimport { VqTable } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqTable],\n  template: `<vq-table [pageSize]=\"1\" caption=\"Releases\" [columns]=\"['App','Build']\" [rows]=\"[{id:'1',App:'Console',Build:20},{id:'2',App:'Atlas',Build:7}]\"></vq-table>`\n})\nexport class Example {}",
    ],
  },
  {
    name: "Dialog",
    note: "Native modal with focus containment and Escape handling. Supply a title and trigger label. Listen to closed for cleanup.",
    tag: "vq-dialog",
    ex: "<vq-dialog confirmLabel=\"Continue\" title=\"Release notes\" trigger=\"View release\">Your build is ready.</vq-dialog>",
    examples: [
      "import { Component } from '@angular/core';\nimport { VqDialog } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqDialog],\n  template: `<vq-dialog confirmLabel=\"Continue\" title=\"Release notes\" trigger=\"View release\">Your build is ready.</vq-dialog>`\n})\nexport class Example {}",
    ],
  },
  {
    name: "Pagination",
    note: "One-based page. Bind [(page)] for two-way navigation and supply a positive integer page count. Reset page when filtering.",
    tag: "vq-pagination",
    ex: '<vq-pagination [pageSize]="10" [pages]="8"></vq-pagination>',
    examples: [
      "import { Component } from '@angular/core';\nimport { VqPagination } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqPagination],\n  template: `<vq-pagination [pageSize]=\"10\" [pages]=\"8\"></vq-pagination>`\n})\nexport class Example {}",
    ],
  },
  {
    name: "Card",
    note: "Projects Angular content under an optional title, with optional header and footer. Use for self-contained summaries.",
    tag: "vq-card",
    ex: '<vq-card title="Production">Last deployed 8 minutes ago.</vq-card>',
    examples: [
      "import { Component } from '@angular/core';\nimport { VqCard } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqCard],\n  template: `<vq-card title=\"Production\">Last deployed 8 minutes ago.</vq-card>`\n})\nexport class Example {}",
    ],
  },
  {
    name: "Badge",
    note: "Short noninteractive status. Always include a text label.",
    tag: "vq-badge",
    ex: "<vq-badge>Published</vq-badge>",
    examples: [
      "import { Component } from '@angular/core';\nimport { VqBadge } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqBadge],\n  template: `<vq-badge>Published</vq-badge>`\n})\nexport class Example {}",
    ],
  },
  {
    name: "Alert",
    note: "Polite live status. Keep mounted and change the projected message for announcements.",
    tag: "vq-alert",
    ex: "<vq-alert severity=\"success\" heading=\"Saved\">All changes saved.</vq-alert>",
    examples: [
      "import { Component } from '@angular/core';\nimport { VqAlert } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqAlert],\n  template: `<vq-alert severity=\"success\" heading=\"Saved\">All changes saved.</vq-alert>`\n})\nexport class Example {}",
    ],
  },
  {
    name: "Progress",
    note: "Task completion from 0 to 100. Omit value for indeterminate work.",
    tag: "vq-progress",
    ex: '<vq-progress label="Uploading" [value]="64"></vq-progress>',
    examples: [
      "import { Component } from '@angular/core';\nimport { VqProgress } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqProgress],\n  template: `<vq-progress label=\"Uploading\" [value]=\"64\"></vq-progress>`\n})\nexport class Example {}",
    ],
  },
  {
    name: "Meter",
    note: "A bounded measurement in percent. Use Progress for a running task.",
    tag: "vq-meter",
    ex: '<vq-meter label="Storage used" [value]="48"></vq-meter>',
    examples: [
      "import { Component } from '@angular/core';\nimport { VqMeter } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqMeter],\n  template: `<vq-meter label=\"Storage used\" [value]=\"48\"></vq-meter>`\n})\nexport class Example {}",
    ],
  },
  {
    name: "Spinner",
    note: "Set label to the action being performed. Motion stops under reduced motion preferences.",
    tag: "vq-spinner",
    ex: '<vq-spinner label="Saving"></vq-spinner>',
    examples: [
      "import { Component } from '@angular/core';\nimport { VqSpinner } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSpinner],\n  template: `<vq-spinner label=\"Saving\"></vq-spinner>`\n})\nexport class Example {}",
    ],
  },
  {
    name: "Divider",
    note: "Semantic horizontal break inheriting the border token.",
    tag: "vq-divider",
    ex: "<vq-divider></vq-divider>",
    examples: [
      "import { Component } from '@angular/core';\nimport { VqDivider } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqDivider],\n  template: `<vq-divider></vq-divider>`\n})\nexport class Example {}",
    ],
  },
  {
    name: "Kbd",
    note: "Visual shortcut hint. Bind the shortcut separately in your host.",
    tag: "vq-kbd",
    ex: "<vq-kbd>Ctrl + K</vq-kbd>",
    examples: [
      "import { Component } from '@angular/core';\nimport { VqKbd } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqKbd],\n  template: `<vq-kbd>Ctrl + K</vq-kbd>`\n})\nexport class Example {}",
    ],
  },
  {
    name: "Breadcrumb",
    note: "Project links and mark the current location with aria-current. Supply your own routerLink imports when using the Angular router.",
    tag: "vq-breadcrumb",
    ex: "<vq-breadcrumb [items]=\"[{label:'Studio',href:'#Input'},{label:'Navigation',href:'#Tabs'},{label:'Breadcrumb'}]\" />",
    examples: [
      "import { Component } from '@angular/core';\nimport { VqBreadcrumb } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqBreadcrumb],\n  template: `<vq-breadcrumb [items]=\"[{label:'Studio',href:'#Input'},{label:'Navigation',href:'#Tabs'},{label:'Breadcrumb'}]\" />`\n})\nexport class Example {}",
    ],
  },
  {
    name: "Tooltip",
    tag: "vq-tooltip",
    note: "Hover or focus the trigger. Escape dismisses the description. Project text rather than another interactive element.",
    examples: [
      "import { Component } from '@angular/core';\nimport { VqTooltip } from 'velqora-ui';\n@Component({selector:'app-example', imports:[VqTooltip], template:`<vq-tooltip text=\"Anyone with this link can read the file\">Sharing</vq-tooltip>`})\nexport class Example {}",
    ],
  },
  {
    name: "Tabs",
    tag: "vq-tabs",
    note: "Arrow keys move between enabled tabs. Home and End jump to the edges. Bind [(selected)] to a zero-based index; it reconciles to the first enabled tab or -1 when none remain. Content accepts strings or a TemplateRef.",
    examples: [
      "import { Component } from '@angular/core';\nimport { VqTabs } from 'velqora-ui';\n@Component({selector:'app-example', imports:[VqTabs], template:`<vq-tabs [items]=\"[{label:'Profile',content:'Edit your personal details.'},{label:'Team',content:'Invite a teammate.'},{label:'Review',content:'Check your settings.'}]\" />`})\nexport class Example {}",
    ],
  },
  {
    name: "Stepper",
    tag: "vq-stepper",
    note: "Bind [(step)] to a zero-based index; it reconciles to the first enabled step or -1 when none remain. Use blocked while validation is pending. Handle (finished) to submit the final step.",
    examples: [
      "import { Component } from '@angular/core';\nimport { VqStepper } from 'velqora-ui';\n@Component({selector:'app-example', imports:[VqStepper], template:`<vq-stepper [items]=\"[{label:'Profile',content:'Edit your personal details.'},{label:'Team',content:'Invite a teammate.'},{label:'Review',content:'Check your settings.'}]\" />`})\nexport class Example {}",
    ],
  },
  {
    name: "SnackBar",
    tag: "vq-snack-bar",
    note: "Bind [(open)] to toggle a notification. Hover or keyboard focus pauses dismissal. Use actionPressed for a custom operation.",
    examples: [
      'import { Component } from \'@angular/core\';\nimport { VqSnackBar } from \'velqora-ui\';\n@Component({selector:\'app-example\', imports:[VqSnackBar], template:`<button type="button" (click)="bar.open.set(true)">Show notification</button><vq-snack-bar #bar message="Draft saved" action="Undo" [duration]="6000"/>`})\nexport class Example {}',
    ],
  },

  {
    "name": "Skeleton",
    "tag": "vq-skeleton",
    "note": "Loading placeholders reserve layout; provide one accessible status per loading region. Decorative placeholders do not make duplicate announcements.",
    "examples": [
      "import { Component } from '@angular/core';\nimport { VqSkeleton } from 'velqora-ui';\n\n@Component({\n selector: 'app-example',\n imports: [VqSkeleton],\n template: `<vq-skeleton shape=\"text\" [lines]=\"3\" width=\"100%\" label=\"Loading invoices\" />`\n})\nexport class Example {}"
    ]
  },
  {
    "name": "Empty",
    "tag": "vq-empty",
    "note": "Use an explicit empty result instead of a fabricated row; optional action emits a typed event. Supply contextual explanation and retry/create actions.",
    "examples": [
      "import { Component } from '@angular/core';\nimport { VqEmpty } from 'velqora-ui';\n\n@Component({\n selector: 'app-example',\n imports: [VqEmpty],\n template: `<vq-empty heading=\"No invoices\" description=\"Create your first invoice.\" actionLabel=\"Create invoice\" />`\n})\nexport class Example {}"
    ]
  },
  {
    "name": "TooltipDirective",
    "tag": "[vqTooltip]",
    "note": "Attach a noninteractive tooltip to an existing focusable element without a wrapper. Hover or focus opens it and Escape dismisses it.",
    "examples": [
      "import { Component } from '@angular/core';\nimport { VqTooltipDirective } from 'velqora-ui';\n\n@Component({\n selector: 'app-example',\n imports: [VqTooltipDirective],\n template: `<button type=\"button\" vqTooltip=\"Export all rows\">Export</button>`\n})\nexport class Example {}"
    ]
  },
  {
    "name": "Autocomplete",
    "tag": "vq-autocomplete",
    "note": "Free-text input with accessible suggestions; select an available item or enter arbitrary text. Use Select for a strict choice ID.",
    "key": "value",
    "type": "string",
    "examples": [
        "import { Component, signal } from '@angular/core';\nimport { VqAutocomplete } from 'velqora-ui';\n\n@Component({\n selector: 'app-example',\n imports: [VqAutocomplete],\n template: `<vq-autocomplete label=\"Fruit\" [suggestions]=\"[{value:'Apple'},{value:'Banana'},{value:'Cherry'}]\" [(value)]=\"entry\" />`\n})\nexport class Example { entry = signal<string>('Apple'); }",
        "import { Component, signal } from '@angular/core';\nimport { VqAutocomplete } from 'velqora-ui';\n\n@Component({\n selector: 'app-example',\n imports: [VqAutocomplete],\n template: `<vq-autocomplete label=\"Fruit\" [suggestions]=\"[{value:'Apple'},{value:'Banana'},{value:'Cherry'}]\" [(value)]=\"entry\" />`\n})\nexport class Example { entry = 'Apple'; }",
        "import { Component, signal } from '@angular/core';\nimport { VqAutocomplete } from 'velqora-ui';\nimport { FormControl, ReactiveFormsModule } from '@angular/forms';\n\n@Component({\n selector: 'app-example',\n imports: [VqAutocomplete, ReactiveFormsModule],\n template: `<vq-autocomplete label=\"Fruit\" [suggestions]=\"[{value:'Apple'},{value:'Banana'},{value:'Cherry'}]\" [formControl]=\"entry\" />`\n})\nexport class Example { entry = new FormControl('Apple', {nonNullable: true}); }",
        "import { Component, signal } from '@angular/core';\nimport { VqAutocomplete } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n\n@Component({\n selector: 'app-example',\n imports: [VqAutocomplete, FormField],\n template: `<vq-autocomplete label=\"Fruit\" [suggestions]=\"[{value:'Apple'},{value:'Banana'},{value:'Cherry'}]\" [formField]=\"fields.entry\" />`\n})\nexport class Example { fields = form(signal({entry: 'Apple'})); }",
        "import { Component, signal } from '@angular/core';\nimport { VqAutocomplete } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n\n@Component({\n selector: 'app-example',\n imports: [VqAutocomplete, FormsModule],\n template: `<vq-autocomplete label=\"Fruit\" [suggestions]=\"[{value:'Apple'},{value:'Banana'},{value:'Cherry'}]\" [(ngModel)]=\"entry\" />`\n})\nexport class Example { entry = 'Apple'; }"
    ]
  }
,
  {
    "name": "Menu",
    "tag": "vq-menu",
    "note": "Action commands, not selectable values. Arrow keys move, Enter runs, Escape returns focus.",
    "ex": "<vq-menu label=\"Project actions\" [items]=\"[{id:'edit',label:'Edit'},{id:'archive',label:'Archive'},{id:'delete',label:'Delete',disabled:true}]\" (action)=\"lastAction=$event\"/>",
    "examples": [
      "import { Component, signal } from '@angular/core';\nimport { VqMenu } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqMenu],\n  template: `<vq-menu\n    label=\"Project actions\"\n    [items]=\"[\n      { id: 'edit', label: 'Edit' },\n      { id: 'archive', label: 'Archive' },\n      { id: 'delete', label: 'Delete', disabled: true },\n    ]\"\n    (action)=\"lastAction = $event\"\n  />`,\n})\nexport class Example {\n  lastAction = '';\n}\n"
    ]
  },
  {
    "name": "Drawer",
    "tag": "vq-drawer",
    "note": "Modal side sheet with native focus trap. Logical start/end follow direction. Bind [(visible)] for external control, and pending/closeOnConfirm for application-owned async actions.",
    "ex": "<vq-drawer trigger=\"View details\" title=\"Project details\" side=\"end\">Build completed. Review deployment details.</vq-drawer>",
    "examples": [
      "import { Component, signal } from '@angular/core';\nimport { VqDrawer } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqDrawer],\n  template: `<vq-drawer trigger=\"View details\" title=\"Project details\" side=\"end\"\n    >Build completed. Review deployment details.</vq-drawer\n  >`,\n})\nexport class Example {}\n"
    ]
  },
  {
    "name": "Segmented",
    "tag": "vq-segmented",
    "note": "Native radio semantics for a compact, mutually exclusive choice. Use stable IDs.",
    "label": "Environment",
    "key": "value",
    "type": "string",
    "init": "dev",
    "options": true,
    "examples": [
      "import { Component, signal } from '@angular/core';\nimport { VqSegmented } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSegmented],\n  template: `<vq-segmented\n    label=\"Environment\"\n    [options]=\"[\n      { id: 'dev', label: 'Development' },\n      { id: 'prod', label: 'Production' },\n      { id: 'test', label: 'Staging', disabled: true },\n    ]\"\n    [(value)]=\"entry\"\n  />`,\n})\nexport class Example {\n  entry = signal<string>('dev');\n}\n",
      "import { Component, signal } from '@angular/core';\nimport { VqSegmented } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqSegmented],\n  template: `<vq-segmented\n    label=\"Environment\"\n    [options]=\"[\n      { id: 'dev', label: 'Development' },\n      { id: 'prod', label: 'Production' },\n      { id: 'test', label: 'Staging', disabled: true },\n    ]\"\n    [(value)]=\"entry\"\n  />`,\n})\nexport class Example {\n  entry: string = 'dev';\n}\n",
      "import { Component, signal } from '@angular/core';\nimport { VqSegmented } from 'velqora-ui';\nimport { FormControl, ReactiveFormsModule } from '@angular/forms';\n@Component({\n  selector: 'app-example',\n  imports: [VqSegmented, ReactiveFormsModule],\n  template: `<vq-segmented\n    label=\"Environment\"\n    [options]=\"[\n      { id: 'dev', label: 'Development' },\n      { id: 'prod', label: 'Production' },\n      { id: 'test', label: 'Staging', disabled: true },\n    ]\"\n    [formControl]=\"entry\"\n  />`,\n})\nexport class Example {\n  entry = new FormControl<string>('dev', { nonNullable: true });\n}\n",
      "import { Component, signal } from '@angular/core';\nimport { VqSegmented } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n@Component({\n  selector: 'app-example',\n  imports: [VqSegmented, FormField],\n  template: `<vq-segmented\n    label=\"Environment\"\n    [options]=\"[\n      { id: 'dev', label: 'Development' },\n      { id: 'prod', label: 'Production' },\n      { id: 'test', label: 'Staging', disabled: true },\n    ]\"\n    [formField]=\"fields.entry\"\n  />`,\n})\nexport class Example {\n  fields = form(signal({ entry: 'dev' as string }));\n}\n",
      "import { Component, signal } from '@angular/core';\nimport { VqSegmented } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n@Component({\n  selector: 'app-example',\n  imports: [VqSegmented, FormsModule],\n  template: `<vq-segmented\n    label=\"Environment\"\n    [options]=\"[\n      { id: 'dev', label: 'Development' },\n      { id: 'prod', label: 'Production' },\n      { id: 'test', label: 'Staging', disabled: true },\n    ]\"\n    [(ngModel)]=\"entry\"\n  />`,\n})\nexport class Example {\n  entry: string = 'dev';\n}\n"
    ]
  },
  {
    "name": "Chips",
    "tag": "vq-chips",
    "note": "Free-form string tags. Enter or comma adds; empty Backspace removes the last tag. Duplicates are rejected.",
    "label": "Topics",
    "key": "value",
    "type": "string[]",
    "init": [
      "Angular"
    ],
    "options": false,
    "examples": [
      "import { Component, signal } from '@angular/core';\nimport { VqChips } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqChips],\n  template: `<vq-chips\n    label=\"Topics\"\n    [maxTags]=\"5\"\n    [maxTagLength]=\"24\"\n    [(value)]=\"entry\"\n  />`,\n})\nexport class Example {\n  entry = signal<string[]>(['Angular']);\n}\n",
      "import { Component, signal } from '@angular/core';\nimport { VqChips } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [VqChips],\n  template: `<vq-chips\n    label=\"Topics\"\n    [maxTags]=\"5\"\n    [maxTagLength]=\"24\"\n    [(value)]=\"entry\"\n  />`,\n})\nexport class Example {\n  entry: string[] = ['Angular'];\n}\n",
      "import { Component, signal } from '@angular/core';\nimport { VqChips } from 'velqora-ui';\nimport { FormControl, ReactiveFormsModule } from '@angular/forms';\n@Component({\n  selector: 'app-example',\n  imports: [VqChips, ReactiveFormsModule],\n  template: `<vq-chips\n    label=\"Topics\"\n    [maxTags]=\"5\"\n    [maxTagLength]=\"24\"\n    [formControl]=\"entry\"\n  />`,\n})\nexport class Example {\n  entry = new FormControl<string[]>(['Angular'], { nonNullable: true });\n}\n",
      "import { Component, signal } from '@angular/core';\nimport { VqChips } from 'velqora-ui';\nimport { FormField, form } from '@angular/forms/signals';\n@Component({\n  selector: 'app-example',\n  imports: [VqChips, FormField],\n  template: `<vq-chips\n    label=\"Topics\"\n    [maxTags]=\"5\"\n    [maxTagLength]=\"24\"\n    [formField]=\"fields.entry\"\n  />`,\n})\nexport class Example {\n  fields = form(signal({ entry: ['Angular'] as string[] }));\n}\n",
      "import { Component, signal } from '@angular/core';\nimport { VqChips } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n@Component({\n  selector: 'app-example',\n  imports: [VqChips, FormsModule],\n  template: `<vq-chips\n    label=\"Topics\"\n    [maxTags]=\"5\"\n    [maxTagLength]=\"24\"\n    [(ngModel)]=\"entry\"\n  />`,\n})\nexport class Example {\n  entry: string[] = ['Angular'];\n}\n"
    ]
  },
  {"name": "Upload", "tag": "vq-upload", "note": "Choose or drop files locally, with accept/size/count checks, removal and caller-owned progress/status. No request is made by the library; use the typed accepted event and a controlled files model to integrate your own transfer adapter.", "examples": ["import { Component, signal } from '@angular/core';\nimport { VqUpload, type VqUploadFile } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqUpload],template:`<vq-upload [(files)]=\"files\" accept=\".txt,image/*\" [multiple]=\"true\" [maxCount]=\"3\" [maxSizeBytes]=\"1048576\" (accepted)=\"onAccepted($event)\" />`})\nexport class Example { files=signal<readonly VqUploadFile[]>([]); onAccepted(entries:readonly VqUploadFile[]) { /* Pass entry.file to your explicitly chosen upload adapter; no network action in this example. */ } }"]},
  {"name": "Transfer", "tag": "vq-transfer", "note": "Two searchable panes with native checkbox selection, filtered select-all, disabled items and controlled target/selection keys. Hidden selected items remain selected; the count shows all movable selections.", "examples": ["import { Component, signal } from '@angular/core';\nimport { VqTransfer, type VqTransferItem, type VqTransferMove } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqTransfer],template:`<vq-transfer [items]=\"items\" [(targetKeys)]=\"target\" [(selectedKeys)]=\"selected\" (moved)=\"lastMove=$event\" />`})\nexport class Example {items:VqTransferItem[]=[{id:'a',label:'Alpha'},{id:'b',label:'Beta'},{id:'c',label:'Blocked',disabled:true}]; target=signal<readonly string[]>(['b']); selected=signal<readonly string[]>([]); lastMove?:VqTransferMove;}"]},
  {"name": "Grid", "tag": "vq-grid", "note": "Responsive native grid using projected VqGridItem or data tiles. Six container-width breakpoints, spans and gap without DOM reorder.", "examples": ["import { Component } from '@angular/core';\nimport { VqGrid } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqGrid],template:`<vq-grid [columns]=\"12\" [tiles]=\"[{id:'a',label:'Overview',span:6},{id:'b',label:'Activity',span:6}]\" />`})\nexport class Example {}"]},
  {"name": "GridItem", "tag": "vq-grid-item", "note": "A child of VqGrid: responsive column spans, row spans, projected content. No standalone layout outside a parent grid.", "examples": ["import { Component } from '@angular/core';\nimport { VqGrid, VqGridItem } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqGrid, VqGridItem],template:`<vq-grid [columns]=\"12\"><vq-grid-item [responsive]=\"{xs:12,md:6}\">Main content</vq-grid-item><vq-grid-item [responsive]=\"{xs:12,md:6}\">Summary</vq-grid-item></vq-grid>`})\nexport class Example {}"]},
  {"name": "Toolbar", "tag": "vq-toolbar", "note": "Structured commands use arrow-key roving focus, RTL, disabled skip and native activation; projected actions retain their original keyboard semantics.", "examples": ["import { Component } from '@angular/core';\nimport { VqToolbar } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqToolbar],template:`<vq-toolbar title=\"Editor\" ariaLabel=\"Edit commands\" appearance=\"bordered\" [commands]=\"[{id:'undo',label:'Undo',icon:'↶',iconOnly:true},{id:'bold',label:'Bold',pressed:true},{id:'save',label:'Save'}]\" />`})\nexport class Example {}"]},
  {"name": "PageHeader", "tag": "vq-page-header", "note": "A semantic heading, subtitle, optional labelled back command, breadcrumb/tags/actions/body projection. Explicit output keeps application routing in the caller.", "examples": ["import { Component } from '@angular/core';\nimport { VqPageHeader } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqPageHeader],template:`<vq-page-header title=\"Deployment\" subtitle=\"Settings and policy\" [headingLevel]=\"2\" [bordered]=\"true\" [showBack]=\"true\" />`})\nexport class Example {}"]},
  {"name": "Layout", "tag": "vq-layout", "note": "Persistent logical side on wide containers; compact containers stack the sidebar, collapsed by default. Independent desktop and compact open models preserve user state.", "examples": ["import { Component } from '@angular/core';\nimport { VqLayout } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqLayout],template:`<vq-layout headerText=\"Workspace\" sidebarText=\"Project navigation\" footerText=\"Build status\" contentLabel=\"Main content\">Dashboard information</vq-layout>`})\nexport class Example {}"]},
  {"name": "Rate", "tag": "vq-rate", "note": "Keyboard-accessible rating with whole or half values, optional clearing, RTL, shared validation and all Angular form binding modes. Zero means unrated and can still be set by the form or a programmatic reset. With allowClear=false, the minimum user-selected value is 1 (or 0.5 with allowHalf); Home selects that minimum, decrement keys stop there (or leave an externally unrated zero unchanged), and repeat clicks, Delete or Backspace cannot clear the rating.", "examples": ["import { Component, signal } from '@angular/core';\nimport { VqRate } from 'velqora-ui';\n\n@Component({selector:'app-example',imports:[VqRate],template:`<vq-rate label=\"Service rating\" [allowHalf]=\"true\" [(value)]=\"entry\" />`})\nexport class Example { entry = signal(2.5); }", "import { Component, signal } from '@angular/core';\nimport { VqRate } from 'velqora-ui';\n\n@Component({selector:'app-example',imports:[VqRate],template:`<vq-rate label=\"Service rating\" [allowHalf]=\"true\" [(value)]=\"entry\" />`})\nexport class Example { entry = 2.5; }", "import { Component, signal } from '@angular/core';\nimport { VqRate } from 'velqora-ui';\nimport { ReactiveFormsModule, FormControl } from '@angular/forms';\n@Component({selector:'app-example',imports:[VqRate,ReactiveFormsModule],template:`<vq-rate label=\"Service rating\" [allowHalf]=\"true\" [formControl]=\"entry\" [required]=\"true\" />`})\nexport class Example { entry = new FormControl(2.5,{nonNullable:true}); }", "import { Component, signal } from '@angular/core';\nimport { VqRate } from 'velqora-ui';\nimport { FormField, form, validate } from '@angular/forms/signals';\n@Component({selector:'app-example',imports:[VqRate,FormField],template:`<vq-rate label=\"Service rating\" [allowHalf]=\"true\" [formField]=\"fields.entry\" />`})\nexport class Example { fields = form(signal({entry:2.5}),p=>{validate(p.entry,({value})=>value()>0?null:{kind:'required',message:'Choose a rating.'});}); }", "import { Component, signal } from '@angular/core';\nimport { VqRate } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n@Component({selector:'app-example',imports:[VqRate,FormsModule],template:`<vq-rate label=\"Service rating\" [allowHalf]=\"true\" [(ngModel)]=\"entry\" />`})\nexport class Example { entry = 2.5; }"], "label": "Service rating", "init": 2.5, "key": "value", "type": "number", "options": false, "attr": "label=\"Service rating\" [allowHalf]=\"true\""},
  {"name": "Statistic", "tag": "vq-statistic", "note": "Semantic label and value, locale-aware numbers, exact fraction precision, affixes, loading, custom templates and placeholder.", "examples": ["import { Component } from '@angular/core';\nimport { VqStatistic } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqStatistic],template:`<vq-statistic label=\"Revenue\" [value]=\"12345.678\" locale=\"de-DE\" [precision]=\"2\" prefix=\"€\" suffix=\"EUR\" />`})\nexport class Example {}"]},
  {"name": "Tag", "tag": "vq-tag", "note": "Status and categorization tags with independent checkable and removable models, disabled state and optional borders.", "examples": ["import { Component } from '@angular/core';\nimport { VqTag } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqTag],template:`<vq-tag label=\"Open\" [checkable]=\"true\" [checked]=\"true\" />`})\nexport class Example {}"]},
  {"name": "Timeline", "tag": "vq-timeline", "note": "Ordered activity history with readable statuses, time labels, alignment, alternate positions, reverse ordering and pending item.", "examples": ["import { Component } from '@angular/core';\nimport { VqTimeline } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqTimeline],template:`<vq-timeline [items]=\"[{id:'a',title:'Created',tone:'success'},{id:'b',title:'Review',tone:'warning',statusLabel:'Pending'}]\" />`})\nexport class Example {}"]},
  {"name": "Result", "tag": "vq-result", "note": "Operation feedback with accessible heading, semantic status, explanatory content, configurable actions and optional live announcement.", "examples": ["import { Component } from '@angular/core';\nimport { VqResult } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqResult],template:`<vq-result status=\"404\" title=\"Page not found\" subtitle=\"Check the URL or return home\" [actions]=\"[{id:'home',label:'Return home',primary:true}]\" />`})\nexport class Example {}"]},
  {"name": "Avatar", "tag": "vq-avatar", "note": "Named avatar, image load/error fallback, explicit initials, square or circle; decorative when adjacent text labels the same person. Use srcSet without src for responsive images; image events retain the src string when provided, otherwise report the selected candidate or declared set.", "examples": ["import { Component } from '@angular/core';\nimport { VqAvatar } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqAvatar],template:`<vq-avatar name=\"Ada Lovelace\" size=\"large\" />`})\nexport class Example {}"]},
  {"name": "AvatarGroup", "tag": "vq-avatar-group", "note": "Reveal additional people by expanding the +N button. Stable unique IDs are required.", "examples": ["import { Component } from '@angular/core';\nimport { VqAvatarGroup } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqAvatarGroup],template:`<vq-avatar-group [items]=\"[{id:'a',name:'Ada Lovelace'},{id:'g',name:'Grace Hopper'},{id:'t',name:'Alan Turing'}]\" [max]=\"2\" />`})\nexport class Example {}"]},
  {"name": "Descriptions", "tag": "vq-descriptions", "note": "Display key-value details with semantic description lists. Columns adapt to container width; spans are clamped.", "examples": ["import { Component } from '@angular/core';\nimport { VqDescriptions } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqDescriptions],template:`<vq-descriptions title=\"Deployment\" [bordered]=\"true\" [items]=\"[{id:'env',label:'Environment',value:'Production'},{id:'ver',label:'Version',value:'0.3.8'},{id:'err',label:'Errors',value:0}]\" />`})\nexport class Example {}"]},
  {"name": "List", "tag": "vq-list", "note": "Plain, native navigation and native action list modes are separate. Actions emit the item; unsafe/disabled navigation entries cannot be followed.", "examples": ["import { Component } from '@angular/core';\nimport { VqList } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqList],template:`<vq-list mode=\"plain\" [bordered]=\"true\" [items]=\"[{id:'a',title:'Deployment',description:'Completed',meta:'Today'},{id:'b',title:'Review',description:'Awaiting approval'}]\" />`})\nexport class Example {}"]},
  {"name": "Tree", "tag": "vq-tree", "note": "Controlled hierarchical selection and expansion with keyboard navigation and application-owned lazy children.", "examples": ["import { Component, signal } from '@angular/core';\nimport { VqTree, type VqTreeNode, type VqTreeNodeEvent } from 'velqora-ui';\n\n@Component({\n selector:'app-example', imports:[VqTree],\n template:`<vq-tree class=\"brand-control\" ariaLabel=\"Project files\" [nodes]=\"nodes()\"\n    [(expandedKeys)]=\"expanded\" [(selectedKeys)]=\"selected\"\n    selectionMode=\"multiple\" (loadChildren)=\"load($event)\" />`\n})\nexport class Example {\n nodes=signal<readonly VqTreeNode[]>([{id:'src',label:'Source files',expandable:true,selectable:false}]);\n expanded=signal<readonly string[]>([]);\n selected=signal<readonly string[]>([]);\n load(event: VqTreeNodeEvent) {\n   // Replace this local fixture with an application-owned async provider.\n   this.nodes.update(nodes=>nodes.map(n=>n.id===event.node.id ? {...n,children:[{id:'app',label:'Application'}]} : n));\n }\n}"]},
  {"name": "TreeSelect", "tag": "vq-tree-select", "note": "Searchable hierarchical selection field with stable key arrays, direct or Angular form bindings, independent multiple selection and caller-owned lazy branches.", "examples": ["import { Component, signal } from '@angular/core';\nimport { VqTreeSelect, type VqTreeNode } from 'velqora-ui';\n\n@Component({selector:'app-example',imports:[VqTreeSelect],template:`<vq-tree-select label=\"Project folders\" [nodes]=\"nodes\" [expandedKeys]=\"['src']\" [(value)]=\"entry\"/>`})\nexport class Example {\n  nodes:VqTreeNode[]=[{\"id\": \"src\", \"label\": \"Source\", \"selectable\": false, \"children\": [{\"id\": \"app\", \"label\": \"Application\"}, {\"id\": \"assets\", \"label\": \"Assets\"}, {\"id\": \"locked\", \"label\": \"Restricted\", \"disabled\": true}]}, {\"id\": \"docs\", \"label\": \"Documentation\"}];\n  entry=signal<string[]>(['app']);\n}", "import { Component, signal } from '@angular/core';\nimport { VqTreeSelect, type VqTreeNode } from 'velqora-ui';\n\n@Component({selector:'app-example',imports:[VqTreeSelect],template:`<vq-tree-select label=\"Project folders\" [nodes]=\"nodes\" [expandedKeys]=\"['src']\" [(value)]=\"entry\"/>`})\nexport class Example {\n  nodes:VqTreeNode[]=[{\"id\": \"src\", \"label\": \"Source\", \"selectable\": false, \"children\": [{\"id\": \"app\", \"label\": \"Application\"}, {\"id\": \"assets\", \"label\": \"Assets\"}, {\"id\": \"locked\", \"label\": \"Restricted\", \"disabled\": true}]}, {\"id\": \"docs\", \"label\": \"Documentation\"}];\n  entry:string[]=['app'];\n}", "import { Component, signal } from '@angular/core';\nimport { VqTreeSelect, type VqTreeNode } from 'velqora-ui';\nimport { FormControl, ReactiveFormsModule } from '@angular/forms';\n@Component({selector:'app-example',imports:[VqTreeSelect ,ReactiveFormsModule],template:`<vq-tree-select label=\"Project folders\" [nodes]=\"nodes\" [expandedKeys]=\"['src']\" [formControl]=\"entry\"/>`})\nexport class Example {\n  nodes:VqTreeNode[]=[{\"id\": \"src\", \"label\": \"Source\", \"selectable\": false, \"children\": [{\"id\": \"app\", \"label\": \"Application\"}, {\"id\": \"assets\", \"label\": \"Assets\"}, {\"id\": \"locked\", \"label\": \"Restricted\", \"disabled\": true}]}, {\"id\": \"docs\", \"label\": \"Documentation\"}];\n  entry=new FormControl<string[]>(['app'],{nonNullable:true});\n}", "import { Component, signal } from '@angular/core';\nimport { VqTreeSelect, type VqTreeNode } from 'velqora-ui';\nimport { form, FormField } from '@angular/forms/signals';\n@Component({selector:'app-example',imports:[VqTreeSelect,FormField],template:`<vq-tree-select label=\"Project folders\" [nodes]=\"nodes\" [expandedKeys]=\"['src']\" [formField]=\"fields.entry\"/>`})\nexport class Example {\n  nodes:VqTreeNode[]=[{\"id\": \"src\", \"label\": \"Source\", \"selectable\": false, \"children\": [{\"id\": \"app\", \"label\": \"Application\"}, {\"id\": \"assets\", \"label\": \"Assets\"}, {\"id\": \"locked\", \"label\": \"Restricted\", \"disabled\": true}]}, {\"id\": \"docs\", \"label\": \"Documentation\"}];\n  fields=form(signal({entry:['app'] as string[]}));\n}", "import { Component, signal } from '@angular/core';\nimport { VqTreeSelect, type VqTreeNode } from 'velqora-ui';\nimport { FormsModule } from '@angular/forms';\n@Component({selector:'app-example',imports:[VqTreeSelect,FormsModule],template:`<vq-tree-select label=\"Project folders\" [nodes]=\"nodes\" [expandedKeys]=\"['src']\" [(ngModel)]=\"entry\"/>`})\nexport class Example {\n  nodes:VqTreeNode[]=[{\"id\": \"src\", \"label\": \"Source\", \"selectable\": false, \"children\": [{\"id\": \"app\", \"label\": \"Application\"}, {\"id\": \"assets\", \"label\": \"Assets\"}, {\"id\": \"locked\", \"label\": \"Restricted\", \"disabled\": true}]}, {\"id\": \"docs\", \"label\": \"Documentation\"}];\n  entry:string[]=['app'];\n}"], "key": "value", "type": "string[]", "init": ["app"], "label": "Project folders", "options": false},
  {"name": "Calendar", "tag": "vq-calendar", "note": "Standalone localized month and year grids, controlled local ISO date or range selection, disabled dates, and keyboard navigation.", "examples": ["import { Component, signal } from '@angular/core';\nimport { VqCalendar } from 'velqora-ui';\n@Component({\n  selector:'app-example', imports:[VqCalendar],\n  template: `<vq-calendar ariaLabel=\"Appointments\" locale=\"en-GB\" [(value)]=\"date\" [(activeMonth)]=\"month\" min=\"2024-01-01\" max=\"2025-12-31\"/>`,\n})\nexport class Example {\n  date=signal('2024-02-29');\n  month=signal('2024-02');\n}"]},
  {"name": "BottomSheet", "tag": "vq-bottom-sheet", "note": "Bottom-attached native modal companion to Dialog/Drawer. Focus is contained and restored to the actual opener. Bind [(visible)] for programmatic control; set showTrigger=false to use a caller-owned button. Long content scrolls; pending guards explicit actions.", "examples": ["import { Component, signal } from '@angular/core';\nimport { VqBottomSheet } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqBottomSheet],template:`<vq-bottom-sheet trigger=\"Share report\" title=\"Share report\">Choose which report to share.</vq-bottom-sheet>`})\nexport class Example {}"]},
  {"name": "Popover", "tag": "vq-popover", "note": "Interactive nonmodal contextual dialog. Click, Escape, outside pointer or focus leave close it. Use [(visible)] for controlled state; position start/end follow RTL. Projected interactive content is allowed; use a noninteractive trigger label. Native popovers escape clipped ancestors; older-browser fallback can be clipped.", "examples": ["import { Component } from '@angular/core';\nimport { VqPopover } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqPopover],template:`<vq-popover trigger=\"Project details\" title=\"Deployment\" message=\"The latest build passed\" position=\"bottom\"><a href=\"#Button\">See buttons</a></vq-popover>`})\nexport class Example {  }"]},
  {"name": "Popconfirm", "tag": "vq-popconfirm", "note": "Lightweight confirmation with Cancel focused first. Bind confirmed/cancelled; dismissal never counts as confirmation. For asynchronous work, set closeOnConfirm=false, bind pending, update visible after success and keep the prompt open for failures.", "examples": ["import { Component } from '@angular/core';\nimport { VqPopconfirm } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqPopconfirm],template:`<vq-popconfirm trigger=\"Delete draft\" title=\"Delete draft?\" message=\"This action cannot be undone.\" [danger]=\"true\" (confirmed)=\"removed = true\" (cancelled)=\"removed = false\"/><p>{{ removed ? \"Confirmed\" : \"Not confirmed\" }}</p>`})\nexport class Example { removed = false; }"]},
  {"name": "Icon", "tag": "vq-icon", "note": "Declarative local SVG icons with a typed registry, semantic label, customizable size and caller-controlled RTL mirroring. No network requests, raw SVG or HTML insertion.", "examples": ["import { Component, inject } from '@angular/core';\nimport { VqIcon, VqIconRegistry } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqIcon],template:`<vq-icon name=\"check\" label=\"Completed\" size=\"1.5rem\"/><vq-icon name=\"my-diamond\" label=\"Premium\" color=\"#6241ba\"/>`})\nexport class Example {\n  registry=inject(VqIconRegistry);\n  constructor(){this.registry.register('my-diamond',{paths:['M12 3L21 12 12 21 3 12z'],filled:true});}\n}"]},
  {"name": "FormField", "tag": "vq-form-field", "note": "Reusable field layout around a projected native input, textarea or select marked #vqField. Native, Reactive and Signal Forms state drives accessible feedback. A custom component can bind its inputId and ariaDescribedBy explicitly.", "examples": ["import { Component } from '@angular/core';\nimport { ReactiveFormsModule, FormControl, Validators } from '@angular/forms';\nimport { VqFormField } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqFormField,ReactiveFormsModule],template:`<vq-form-field label=\"Work email\" hint=\"Use your company address\" helpText=\"We use this only for account notices.\"><input #vqField type=\"email\" [formControl]=\"email\" required /></vq-form-field>`})\nexport class Example {email=new FormControl('',{nonNullable:true,validators:[Validators.required,Validators.email]});}"]},
  {"name": "Otp", "tag": "vq-otp", "note": "Single accessible native one-time-code input with configurable 1\u201312 digit/alphanumeric slots, paste, mask and typed Angular bindings. Completion emits no code payload; the model is caller owned. Never put production codes in Studio.", "key": "value", "type": "string", "init": "", "label": "Verification code", "options": false, "examples": ["import {Component,signal} from '@angular/core';\nimport {VqOtp} from 'velqora-ui';\n\n@Component({selector:'app-example',imports:[VqOtp],template:`<vq-otp label=\"Verification code\" [length]=\"6\" [(value)]=\"code\"/>`})\nexport class Example { code=signal(''); }", "import {Component} from '@angular/core';\nimport {VqOtp} from 'velqora-ui';\n\n@Component({selector:'app-example',imports:[VqOtp],template:`<vq-otp label=\"Verification code\" [length]=\"6\" [(value)]=\"code\"/>`})\nexport class Example { code=''; }", "import {Component} from '@angular/core';\nimport {VqOtp} from 'velqora-ui';\nimport {ReactiveFormsModule,FormControl} from '@angular/forms';\n@Component({selector:'app-example',imports:[VqOtp,ReactiveFormsModule],template:`<vq-otp label=\"Verification code\" [length]=\"6\" [formControl]=\"code\"/>`})\nexport class Example { code=new FormControl('',{nonNullable:true}); }", "import {Component,signal} from '@angular/core';\nimport {VqOtp} from 'velqora-ui';\nimport {form,FormField} from '@angular/forms/signals';\n@Component({selector:'app-example',imports:[VqOtp,FormField],template:`<vq-otp label=\"Verification code\" [length]=\"6\" [formField]=\"fields.code\"/>`})\nexport class Example { fields=form(signal({code:''})); }", "import {Component} from '@angular/core';\nimport {VqOtp} from 'velqora-ui';\nimport {FormsModule} from '@angular/forms';\n@Component({selector:'app-example',imports:[VqOtp,FormsModule],template:`<vq-otp label=\"Verification code\" [length]=\"6\" [(ngModel)]=\"code\"/>`})\nexport class Example { code=''; }"]},
  {"name": "FocusScope", "tag": "vq-focus-scope", "note": "Nested keyboard focus containment with release via Escape, optional auto-focus and restoration. This is not background inertness; use native Dialog for modal isolation.", "examples": ["import {Component,signal} from '@angular/core';\nimport {VqFocusScope} from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqFocusScope],template:`<button type=\"button\" (click)=\"active.set(true)\">Activate</button><vq-focus-scope [(active)]=\"active\"><button type=\"button\">First</button><button type=\"button\" (click)=\"active.set(false)\">Release</button></vq-focus-scope>`})\nexport class Example {active=signal(false);}"]},
  {"name": "Mention", "tag": "vq-mention", "note": "Caret-local typed mentions for free text, with explicit trigger characters, caller-owned suggestions and loading, accessible keyboard choices and all Angular form modes.", "examples": ["import {Component,signal} from '@angular/core';\nimport {VqMention} from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqMention],template:\"<vq-mention label=\\\"Message\\\" [suggestions]=\\\"suggestions\\\" [(value)]=\\\"entry\\\" placeholder=\\\"Type @ to mention someone\\\"/>\"})\nexport class Example {suggestions=[{\"value\": \"alex\", \"label\": \"Alex\"}, {\"value\": \"maria\", \"label\": \"Maria\"}, {\"value\": \"locked\", \"label\": \"Locked\", \"disabled\": true}];entry=signal('');}", "import {Component,signal} from '@angular/core';\nimport {VqMention} from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqMention],template:\"<vq-mention label=\\\"Message\\\" [suggestions]=\\\"suggestions\\\" [(value)]=\\\"entry\\\" placeholder=\\\"Type @ to mention someone\\\"/>\"})\nexport class Example {suggestions=[{\"value\": \"alex\", \"label\": \"Alex\"}, {\"value\": \"maria\", \"label\": \"Maria\"}, {\"value\": \"locked\", \"label\": \"Locked\", \"disabled\": true}];entry='';}", "import {Component,signal} from '@angular/core';\nimport {VqMention} from 'velqora-ui';\nimport {FormControl,ReactiveFormsModule} from '@angular/forms';\n@Component({selector:'app-example',imports:[VqMention,ReactiveFormsModule],template:\"<vq-mention label=\\\"Message\\\" [suggestions]=\\\"suggestions\\\" [formControl]=\\\"entry\\\" placeholder=\\\"Type @ to mention someone\\\"/>\"})\nexport class Example {suggestions=[{\"value\": \"alex\", \"label\": \"Alex\"}, {\"value\": \"maria\", \"label\": \"Maria\"}, {\"value\": \"locked\", \"label\": \"Locked\", \"disabled\": true}];entry=new FormControl('',{nonNullable:true});}", "import {Component,signal} from '@angular/core';\nimport {VqMention} from 'velqora-ui';\nimport {FormField,form} from '@angular/forms/signals';\n@Component({selector:'app-example',imports:[VqMention,FormField],template:\"<vq-mention label=\\\"Message\\\" [suggestions]=\\\"suggestions\\\" [formField]=\\\"entry.text\\\" placeholder=\\\"Type @ to mention someone\\\"/>\"})\nexport class Example {suggestions=[{\"value\": \"alex\", \"label\": \"Alex\"}, {\"value\": \"maria\", \"label\": \"Maria\"}, {\"value\": \"locked\", \"label\": \"Locked\", \"disabled\": true}];entry=form(signal({text:''}));}", "import {Component,signal} from '@angular/core';\nimport {VqMention} from 'velqora-ui';\nimport {FormsModule} from '@angular/forms';\n@Component({selector:'app-example',imports:[VqMention,FormsModule],template:\"<vq-mention label=\\\"Message\\\" [suggestions]=\\\"suggestions\\\" [(ngModel)]=\\\"entry\\\" placeholder=\\\"Type @ to mention someone\\\"/>\"})\nexport class Example {suggestions=[{\"value\": \"alex\", \"label\": \"Alex\"}, {\"value\": \"maria\", \"label\": \"Maria\"}, {\"value\": \"locked\", \"label\": \"Locked\", \"disabled\": true}];entry='';}"], "key": "value", "type": "string", "init": "", "label": "Message", "options": false},
  {"name": "Comment", "tag": "vq-comment", "note": "Semantic discussion entry with author/date, optional avatar, projected actions and nested replies. No backend.", "examples": ["import {Component} from '@angular/core';\nimport {VqComment} from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqComment],template:\"<vq-comment author=\\\"Alex\\\" date=\\\"Today\\\" content=\\\"Reviewed the proposal.\\\"><button vqCommentActions type=\\\"button\\\">Reply</button><vq-comment vqCommentReplies author=\\\"Maria\\\" content=\\\"Thank you\\\"/></vq-comment>\"})\nexport class Example {}"]},
  {"name": "CheckList", "tag": "vq-check-list", "note": "Controlled tasks, native checkboxes, progress, disabled items and explicit dismissal. No persistence or backend.", "examples": ["import {Component,signal} from '@angular/core';\nimport {VqCheckList} from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqCheckList],template:\"<vq-check-list [(items)]=\\\"tasks\\\" [showTrigger]=\\\"true\\\"/>\"})\nexport class Example {tasks=signal([{\"id\": \"first\", \"label\": \"Create project\", \"checked\": true}, {\"id\": \"second\", \"label\": \"Invite team\", \"description\": \"Add a collaborator\"}, {\"id\": \"third\", \"label\": \"Publish\", \"disabled\": true}]);}"]},
  {"name": "HashCode", "tag": "vq-hash-code", "note": "Display an arbitrary caller-provided hash, grouped or wrapped, and copy the full original with actual clipboard success/failure.", "examples": ["import {Component} from '@angular/core';\nimport {VqHashCode} from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqHashCode],template:\"<vq-hash-code title=\\\"Build hash\\\" value=\\\"ab1234cd5678ef\\\" mode=\\\"grouped\\\"/>\"})\nexport class Example {}"]},
  {"name": "Watermark", "tag": "vq-watermark", "note": "Decorative repeated text/image watermark with rotated tile and geometry/font/alpha inputs. Never a security feature.", "examples": ["import {Component} from '@angular/core';\nimport {VqWatermark} from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqWatermark],template:\"<vq-watermark [text]=\\\"['Internal','Draft']\\\"><div style=\\\"padding:2rem;min-height:8rem\\\">Projected content <button type=\\\"button\\\">Action</button></div></vq-watermark>\"})\nexport class Example {}"]},
  {"name": "ImagePreview", "tag": "vq-image-preview", "note": "Caller-owned image URLs and meaningful alt text, native modal gallery with navigation, bounded zoom, actual loading and error states. No upload or automatic remote discovery.", "examples": ["import {Component} from '@angular/core';\nimport {VqImagePreview} from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqImagePreview],template:\"<vq-image-preview [items]=\\\"images\\\"/>\"})\nexport class Example {images=[{\"id\": \"one\", \"src\": \"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAIAAAAuKetIAAAAWklEQVR4nO3PsQkAIAxE0czmBo7qSDZOYeEMCQgpHlz9uRdzrNTOvqn97gcAAAAAAAAAAAAAQBnQ7VC2DwAAAAAAAAAAAABQB3Q7lO0DAAAAAAAAAAAAAJT7DxuZK2nvROLwAAAAAElFTkSuQmCC\", \"alt\": \"Violet checkerboard\", \"caption\": \"Original sample pattern one\"}, {\"id\": \"two\", \"src\": \"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAIAAAAuKetIAAAAWklEQVR4nO3PsQkAIAxE0ezgivZO6w6uYOcMCQgpHlz9uRdjzdT2Pan97gcAAAAAAAAAAAAAQBnQ7VC2DwAAAAAAAAAAAABQB3Q7lO0DAAAAAAAAAAAAAJT7D33rqTwIAAr+AAAAAElFTkSuQmCC\", \"alt\": \"Green checkerboard\", \"caption\": \"Original sample pattern two\"}];}"]},
  {"name": "Carousel", "tag": "vq-carousel", "note": "Controlled carousel with logical keyboard navigation, active indicators and optional explicit autoplay. Pauses for focus, pointer and reduced-motion preference.", "examples": ["import {Component,signal} from '@angular/core';\nimport {VqCarousel} from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqCarousel],template:\"<vq-carousel [items]=\\\"items\\\" [(index)]=\\\"index\\\" [loop]=\\\"true\\\"/>\"})\nexport class Example {items=[{\"id\": \"first\", \"label\": \"Start\", \"description\": \"First slide\"}, {\"id\": \"second\", \"label\": \"Details\", \"description\": \"Second slide\"}, {\"id\": \"third\", \"label\": \"Finish\", \"description\": \"Third slide\"}];index=signal(0);}"]},
  {"name": "FloatButton", "tag": "vq-float-button", "note": "Logical floating action stack with typed events, Escape focus restoration, optional contained position and explicit back-to-top target.", "examples": ["import {Component} from '@angular/core';\nimport {VqFloatButton} from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqFloatButton],template:\"<div style=\\\"position:relative;height:12rem;transform:translateZ(0)\\\"><vq-float-button position=\\\"absolute\\\" [actions]=\\\"actions\\\" [expanded]=\\\"true\\\"/></div>\"})\nexport class Example {actions=[{id:'edit',label:'Edit',icon:'edit'},{id:'save',label:'Save',icon:'check'}];}"]},
  {"name": "Anchor", "tag": "vq-anchor", "note": "Native section links and scroll-aware active location. No automatic navigation.", "examples": ["import {Component} from '@angular/core';\nimport {VqAnchor} from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqAnchor],template:\"<div #region style=\\\"height:16rem;overflow:auto\\\"><vq-anchor [items]=\\\"items\\\" [scrollContainer]=\\\"region\\\" [sticky]=\\\"true\\\"/><section id=\\\"overview\\\" style=\\\"min-height:12rem\\\">Overview</section><section id=\\\"details\\\" style=\\\"min-height:12rem\\\">Details</section></div>\"})\nexport class Example {items=[{id:'overview',label:'Overview'},{id:'details',label:'Details'}];}"]},
  {"name": "Affix", "tag": "vq-affix", "note": "Native sticky top or bottom positioning within the scroll ancestor; emits actual affixed state.", "examples": ["import {Component} from '@angular/core';\nimport {VqAffix} from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqAffix],template:\"<div style=\\\"height:12rem;overflow:auto\\\"><div style=\\\"height:6rem\\\">Scroll down</div><vq-affix [offset]=\\\"4\\\"><strong style=\\\"display:block;background:Canvas;padding:.5rem\\\">Sticky toolbar</strong></vq-affix><div style=\\\"height:20rem\\\">Content</div></div>\"})\nexport class Example {}"]},
  {"name": "Splitter", "tag": "vq-splitter", "note": "Two measured controlled panes, actual drag/pointer capture, logical RTL keyboard and accessible separator. Size percent excludes grip; caller owns optional collapse.", "examples": ["import {Component,signal} from '@angular/core';\nimport {VqSplitter} from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqSplitter],template:`<vq-splitter [(size)]=\"ratio\" [minSize]=\"20\" [maxSize]=\"80\"><div vqStartPane>Start pane</div><div vqEndPane>End pane</div></vq-splitter>`})\nexport class Example {ratio=signal(50);}"]},
  {"name": "Overlay", "tag": "vq-overlay", "note": "Reusable non-modal anchored popup with controlled open state, projected or lazy TemplateRef content, viewport-aware logical positions and focus restoration. No modal focus/inert promise.", "examples": ["import {Component,signal} from '@angular/core';\nimport {VqOverlay} from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqOverlay],template:`<vq-overlay triggerLabel=\"Details\" placement=\"end\" [(open)]=\"open\"><p>Project details</p><button type=\"button\" (click)=\"open.set(false)\">Close</button></vq-overlay>`})\nexport class Example {open=signal(false); }"]},
  {"name": "VirtualList", "tag": "vq-virtual-list", "note": "Measured fixed-row virtualization with stable IDs, overscan, keyboard active descendant across offscreen rows and caller-owned selected ID. Project custom fixed-height rows with #vqVirtualRow.", "examples": ["import {Component,signal} from '@angular/core';\nimport {VqVirtualList} from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqVirtualList],template:`<vq-virtual-list [items]=\"rows\" [rowHeight]=\"44\" [viewportHeight]=\"264\" [(selectedId)]=\"selected\"/>`})\nexport class Example {rows=Array.from({length:10000},(_,i)=>({id:String(i),label:'Item '+(i+1)}));selected=signal<string|null>(null);}"]},
  {"name": "ReorderList", "tag": "vq-reorder-list", "note": "Keyboard-friendly reorder buttons, immutable proposed order events and live position announcements. Disabled items are fixed boundaries. Pointer dragging remains separate.", "examples": ["import {Component,signal} from '@angular/core';\nimport {VqReorderList,type VqReorderItem} from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqReorderList],template:`<vq-reorder-list [(items)]=\"items\"/>`})\nexport class Example {items=signal<readonly VqReorderItem[]>([{id:'a',label:'First'},{id:'b',label:'Second'},{id:'c',label:'Third'}]);}"]},
  {"name": "Cascader", "tag": "vq-cascader", "note": "Hierarchical ordered selection path with stable sibling IDs, responsive drill-down, scoped keyboard/RTL, disabled and caller-owned lazy branches. No implied data fetch.", "key": "value", "type": "string[]", "init": ["asia", "india", "chennai"], "label": "Location", "options": false, "examples": ["import {Component,signal} from '@angular/core';\nimport {VqCascader} from 'velqora-ui';\n\n@Component({selector:'app-example',imports:[VqCascader],template:`<vq-cascader label=\"Location\" [options]=\"options\" [(value)]=\"value\"/>`})\nexport class Example { value=signal<string[]>(['asia','india','chennai']); options=[{id:'asia',label:'Asia',children:[{id:'india',label:'India',children:[{id:'chennai',label:'Chennai'},{id:'mumbai',label:'Mumbai'}]},{id:'japan',label:'Japan'}]},{id:'eu',label:'Europe',children:[{id:'de',label:'Germany'}]}]; }", "import {Component} from '@angular/core';\nimport {VqCascader} from 'velqora-ui';\n\n@Component({selector:'app-example',imports:[VqCascader],template:`<vq-cascader label=\"Location\" [options]=\"options\" [(value)]=\"value\"/>`})\nexport class Example { value:string[]=['asia','india','chennai']; options=[{id:'asia',label:'Asia',children:[{id:'india',label:'India',children:[{id:'chennai',label:'Chennai'},{id:'mumbai',label:'Mumbai'}]},{id:'japan',label:'Japan'}]},{id:'eu',label:'Europe',children:[{id:'de',label:'Germany'}]}]; }", "import {Component} from '@angular/core';\nimport {VqCascader} from 'velqora-ui';\nimport {ReactiveFormsModule,FormControl} from '@angular/forms';\n@Component({selector:'app-example',imports:[VqCascader,ReactiveFormsModule],template:`<vq-cascader label=\"Location\" [options]=\"options\" [formControl]=\"value\"/>`})\nexport class Example { value=new FormControl<string[]>(['asia','india','chennai'],{nonNullable:true}); options=[{id:'asia',label:'Asia',children:[{id:'india',label:'India',children:[{id:'chennai',label:'Chennai'},{id:'mumbai',label:'Mumbai'}]},{id:'japan',label:'Japan'}]},{id:'eu',label:'Europe',children:[{id:'de',label:'Germany'}]}]; }", "import {Component,signal} from '@angular/core';\nimport {VqCascader} from 'velqora-ui';\nimport {form,FormField} from '@angular/forms/signals';\n@Component({selector:'app-example',imports:[VqCascader,FormField],template:`<vq-cascader label=\"Location\" [options]=\"options\" [formField]=\"fields.value\"/>`})\nexport class Example { fields=form(signal({value:['asia','india','chennai'] as string[]})); options=[{id:'asia',label:'Asia',children:[{id:'india',label:'India',children:[{id:'chennai',label:'Chennai'},{id:'mumbai',label:'Mumbai'}]},{id:'japan',label:'Japan'}]},{id:'eu',label:'Europe',children:[{id:'de',label:'Germany'}]}]; }", "import {Component} from '@angular/core';\nimport {VqCascader} from 'velqora-ui';\nimport {FormsModule} from '@angular/forms';\n@Component({selector:'app-example',imports:[VqCascader,FormsModule],template:`<vq-cascader label=\"Location\" [options]=\"options\" [(ngModel)]=\"value\"/>`})\nexport class Example { value:string[]=['asia','india','chennai']; options=[{id:'asia',label:'Asia',children:[{id:'india',label:'India',children:[{id:'chennai',label:'Chennai'},{id:'mumbai',label:'Mumbai'}]},{id:'japan',label:'Japan'}]},{id:'eu',label:'Europe',children:[{id:'de',label:'Germany'}]}]; }"]},
  {"name": "NoticeHost", "tag": "vq-notice-host", "note": "Programmatic FIFO notifications, bounded queue, one active host per injector, typed action/dismiss/cancel results. Action notices stay until dismissed by default. Provide a local service for modal scope.", "examples": ["import {Component,inject} from '@angular/core';\nimport {VqNoticeHost,VqNoticeService} from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqNoticeHost],providers:[VqNoticeService],template:`<button type=\"button\" (click)=\"queue()\">Queue notifications</button><vq-notice-host/>`})\nexport class Example { notices=inject(VqNoticeService); queue(){this.notices.enqueue('Saved',{action:'Undo'});this.notices.enqueue('Ready');} }"]},
  {"name": "Sort", "tag": "vq-sort", "note": "Reusable sortable header with shared typed state and accessible direction. Place in a table header; the active header receives aria-sort. The application owns row ordering and may disable the clear state.", "examples": ["import { Component, signal } from '@angular/core';\nimport { VqSort, type VqSortState } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqSort],template:`<table><thead><tr><th scope=\"col\"><vq-sort column=\"name\" label=\"Name\" [(state)]=\"sort\"/></th><th scope=\"col\"><vq-sort column=\"amount\" label=\"Amount\" [(state)]=\"sort\"/></th></tr></thead></table><output>{{sort()?.column}} {{sort()?.direction}}</output>`})\nexport class Example {sort=signal<VqSortState|null>(null);}"]},
] as {
  label?: string;
  attr?: string;
  init?: unknown;
  ex?: string;
  name: string;
  key?: string;
  note: string;
  type?: string;
  options?: boolean;
  examples: string[];
  tag: string;
}[];
@Component({
  selector: "vq-docs",
  imports: [
    JsonPipe,
    StudioCustomizer,
    FormWorkflowDemo,
    FormsModule,
    ReactiveFormsModule,
    FormField,
    VqInput,
    VqSelect, VqCascader,
    VqMultiSelect, VqValueSelect, VqValueMultiSelect,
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
    VqAutocomplete, VqMention,
  VqBottomSheet, VqPopover, VqPopconfirm, VqMenu, VqDrawer, VqSegmented, VqChips, VqAvatar, VqAvatarGroup, VqDescriptions, VqList, VqTree, VqTreeSelect, VqRate, VqStatistic, VqTag, VqTimeline, VqResult, VqCalendar,
  VqGrid, VqGridItem, VqToolbar, VqPageHeader, VqLayout,
  VqUpload, VqTransfer, VqIcon, VqFormField, VqSort, VqNoticeHost,VqOverlay,VqFocusScope,VqSplitter,VqFlex,VqSpace,VqResizable,VqAnchor,VqAffix,VqFloatButton,VqCarousel,VqImagePreview,VqComment,VqCheckList,VqHashCode,VqWatermark,VqVirtualList,VqReorderList,
  ],
  templateUrl: "./app.html",
})
class Docs {
  checklistTasks=signal([{"id": "first", "label": "Create project", "checked": true}, {"id": "second", "label": "Invite team", "description": "Add a collaborator"}, {"id": "third", "label": "Publish", "disabled": true}]);
  sampleImages=[{"id": "one", "src": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAIAAAAuKetIAAAAWklEQVR4nO3PsQkAIAxE0czmBo7qSDZOYeEMCQgpHlz9uRdzrNTOvqn97gcAAAAAAAAAAAAAQBnQ7VC2DwAAAAAAAAAAAABQB3Q7lO0DAAAAAAAAAAAAAJT7DxuZK2nvROLwAAAAAElFTkSuQmCC", "alt": "Violet checkerboard", "caption": "Original sample pattern one"}, {"id": "two", "src": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAIAAAAuKetIAAAAWklEQVR4nO3PsQkAIAxE0ezgivZO6w6uYOcMCQgpHlz9uRdjzdT2Pan97gcAAAAAAAAAAAAAQBnQ7VC2DwAAAAAAAAAAAABQB3Q7lO0DAAAAAAAAAAAAAJT7D33rqTwIAAr+AAAAAElFTkSuQmCC", "alt": "Green checkerboard", "caption": "Original sample pattern two"}];
  carouselItems=[{"id": "first", "label": "Start", "description": "First slide"}, {"id": "second", "label": "Details", "description": "Second slide"}, {"id": "third", "label": "Finish", "description": "Third slide"}];carouselIndex=signal(0);
  floatActions=[{id:"edit",label:"Edit",icon:"edit"},{id:"save",label:"Save",icon:"check"}];
  anchorItems=[{id:"overview",label:"Overview"},{id:"details",label:"Details"}];
  scrollDemoAnchor(event:MouseEvent,container:HTMLElement){const link=(event.target as Element).closest?.("a[href]");if(!link)return;const id=decodeURIComponent(link.getAttribute("href")?.slice(1)??"");const target=Array.from(container.querySelectorAll<HTMLElement>("[id]")).find(node=>node.id===id);if(target){event.preventDefault();container.scrollTop+=target.getBoundingClientRect().top-container.getBoundingClientRect().top-container.clientTop;}}
  focusDemo=signal(false);splitRatio=signal(50);

  demoOverlay=signal(false);virtualRows=Array.from({length:10000},(_,i)=>({id:String(i),label:'Item '+(i+1)}));virtualSelection=signal<string|null>(null);

  cascadeOptions=[{id:'asia',label:'Asia',children:[{id:'india',label:'India',children:[{id:'chennai',label:'Chennai'},{id:'mumbai',label:'Mumbai'}]},{id:'japan',label:'Japan'}]},{id:'eu',label:'Europe',children:[{id:'de',label:'Germany'}]}];
  cascadeValue=signal<string[]>(['asia','india','chennai']);cascadePlain:string[]=['asia','india','chennai'];cascadeControl=new FormControl<string[]>(['asia','india','chennai'],{nonNullable:true});cascadeForm=form(signal({entry:['asia','india','chennai'] as string[]}));

  otpCode=signal('');otpPlain='';otpControl=new FormControl('',{nonNullable:true});otpForm=form(signal({entry:''}));

  readonly notices=inject(VqNoticeService);
  queueNotices(){this.notices.enqueue('Saved',{action:'Undo'});this.notices.enqueue('Ready');}

  treeSelectNodes=[{"id": "src", "label": "Source", "selectable": false, "children": [{"id": "app", "label": "Application"}, {"id": "assets", "label": "Assets"}, {"id": "locked", "label": "Restricted", "disabled": true}]}, {"id": "docs", "label": "Documentation"}];
  treeSelectValue=signal<string[]>(["app"]); treeSelectPlain:string[]=["app"]; treeSelectControl=new FormControl<string[]>(["app"],{nonNullable:true}); treeSelectForm=form(signal({entry:["app"] as string[]}));
  treeSelectLazyNodes=signal<readonly import("velqora-ui").VqTreeNode[]>([{id:"remote",label:"Remote folder",selectable:false,expandable:true}]);
  loadTreeSelect(id:string){this.treeSelectLazyNodes.update(items=>items.map(n=>n.id===id?{...n,children:[{id:"guide",label:"Guide"},{id:"api",label:"API"}]}:n));}
  calendarDate=signal("2024-02-29"); calendarMonth=signal("2024-02");
  menuActions=[{id:"edit",label:"Edit"},{id:"archive",label:"Archive"},{id:"delete",label:"Delete",disabled:true}];
  lastAction=signal("");
  vSegmented=signal<string>("dev");vSegmentedPlain="dev";vSegmentedControl=new FormControl("dev",{nonNullable:true});vSegmentedForm=form(signal({entry:"dev"}));
  checkboxGroupOptions=[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]; checkboxGroupValue=signal<string[]>(["dev"]); checkboxGroupPlain:string[]=["dev"]; checkboxGroupControl=new FormControl<string[]>(["dev"],{nonNullable:true}); checkboxGroupForm=form(signal({entry:["dev"] as string[]}));
  multiToggleOptions=[{id:'dev',label:'Development',description:'Development environment',icon:'check'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]; multiToggleValue=signal<string[]>(["dev"]); multiTogglePlain:string[]=["dev"]; multiToggleControl=new FormControl<string[]>(["dev"],{nonNullable:true}); multiToggleForm=form(signal({entry:["dev"] as string[]}));
  selectionListOptions=[{id:'dev',label:'Development',description:'Development environment',icon:'check'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]; selectionListValue=signal<string[]>(["dev"]); selectionListPlain:string[]=["dev"]; selectionListControl=new FormControl<string[]>(["dev"],{nonNullable:true}); selectionListForm=form(signal({entry:["dev"] as string[]}));
  vChips=signal<string[]>(["Angular"]);vChipsPlain=["Angular"];vChipsControl=new FormControl<string[]>(["Angular"],{nonNullable:true});vChipsForm=form(signal({entry:["Angular"]}));

  formWorkflowCode = formWorkflowCode;
  brandColorPolicy = (value: string) => ["#6241ba","#128056"].includes(value) ? null : "Choose an approved brand color.";
  mentionSuggestions=[{"value": "alex", "label": "Alex"}, {"value": "maria", "label": "Maria"}, {"value": "locked", "label": "Locked", "disabled": true}];
  vMention=signal("");vMentionPlain="";vMentionControl=new FormControl("",{nonNullable:true});vMentionForm=form(signal({entry:""}));
  vAutocomplete = signal("Apple");
  vAutocompletePlain = "Apple";
  vAutocompleteControl = new FormControl("Apple", {nonNullable:true});
  vAutocompleteForm = form(signal({entry:"Apple"}));
  fruitSuggestions = [{value:"Apple"},{value:"Banana"},{value:"Cherry"}];
  serverRejected = signal(false);
  vInput = signal<string>("Orbit");
  vInputPlain: string = "Orbit";
  vInputControl = new FormControl<string>("Orbit", { nonNullable: true });
  vInputForm = form(signal({ entry: "Orbit" as string }));
  vSelect = signal<string>("prod");
  vSelectPlain: string = "prod";
  vSelectControl = new FormControl<string>("prod", { nonNullable: true });
  vSelectForm = form(signal({ entry: "prod" as string }));
  vMultiSelect = signal<string[]>(["prod", "dev"]);
  vMultiSelectPlain: string[] = ["prod", "dev"];
  vMultiSelectControl = new FormControl<string[]>(["prod", "dev"], {
    nonNullable: true,
  });
  vMultiSelectForm = form(signal({ entry: ["prod", "dev"] as string[] }));
  vRadio = signal<string>("dev");
  vRadioPlain: string = "dev";
  vRadioControl = new FormControl<string>("dev", { nonNullable: true });
  vRadioForm = form(signal({ entry: "dev" as string }));
  vSwitch = signal<boolean>(true);
  vSwitchPlain: boolean = true;
  vSwitchControl = new FormControl<boolean>(true, { nonNullable: true });
  vSwitchForm = form(signal({ entry: true as boolean }));
  vCheckbox = signal<boolean>(true);
  vCheckboxPlain: boolean = true;
  vCheckboxControl = new FormControl<boolean>(true, { nonNullable: true });
  vCheckboxForm = form(signal({ entry: true as boolean }));
  vTextarea = signal<string>("New release");
  vTextareaPlain: string = "New release";
  vTextareaControl = new FormControl<string>("New release", {
    nonNullable: true,
  });
  vTextareaForm = form(signal({ entry: "New release" as string }));
  vNumber = signal<number | null>(4);
  vNumberPlain: number | null = 4;
  vNumberControl = new FormControl<number | null>(4, { nonNullable: true });
  vNumberForm = form(signal({ entry: 4 as number | null }));
  vRate = signal(2.5);
  vRatePlain = 2.5;
  vRateControl = new FormControl(2.5,{nonNullable:true});
  vRateForm = form(signal({entry:2.5}));
  typedChoiceOptions=[{id:'a',label:'Alpha',value:{id:1,name:'Alpha'}},{id:'b',label:'Beta',value:{id:2,name:'Beta'}}];
  vValueSelect=signal<{id:number;name:string}|null>({id:1,name:'Alpha'});
  vValueSelectPlain:{id:number;name:string}|null={id:1,name:'Alpha'};
  vValueSelectControl=new FormControl<{id:number;name:string}|null>({id:1,name:'Alpha'},{nonNullable:true});
  vValueSelectForm=form(signal({entry:{id:1,name:'Alpha'} as {id:number;name:string}|null}));
  vValueMultiSelect=signal<{id:number;name:string}[]>([{id:1,name:'Alpha'}]);
  vValueMultiSelectPlain:{id:number;name:string}[]=[{id:1,name:'Alpha'}];
  vValueMultiSelectControl=new FormControl<{id:number;name:string}[]>([{id:1,name:'Alpha'}],{nonNullable:true});
  vValueMultiSelectForm=form(signal({entry:[{id:1,name:'Alpha'}] as {id:number;name:string}[]}));
  vDateRange=signal<[string,string]>(['2026-12-28', '2026-12-31']);
  vDateRangePlain:[string,string]=['2026-12-28', '2026-12-31'];
  vDateRangeControl=new FormControl<[string,string]>(['2026-12-28', '2026-12-31'],{nonNullable:true});
  vDateRangeForm=form(signal({entry:['2026-12-28', '2026-12-31'] as [string,string]}));
  vTimeRange=signal<[string,string]>(['09:00', '17:00']);
  vTimeRangePlain:[string,string]=['09:00', '17:00'];
  vTimeRangeControl=new FormControl<[string,string]>(['09:00', '17:00'],{nonNullable:true});
  vTimeRangeForm=form(signal({entry:['09:00', '17:00'] as [string,string]}));
  vRangeSlider=signal<[number,number]>([20,80]);
  vRangeSliderPlain:[number,number]=[20,80];
  vRangeSliderControl=new FormControl<[number,number]>([20,80],{nonNullable:true});
  vRangeSliderForm=form(signal({entry:[20,80] as [number,number]}));
  vSlider = signal<number>(65);
  vSliderPlain: number = 65;
  vSliderControl = new FormControl<number>(65, { nonNullable: true });
  vSliderForm = form(signal({ entry: 65 as number }));
  vDate = signal<string>("2026-12-28");
  vDatePlain: string = "2026-12-28";
  vDateControl = new FormControl<string>("2026-12-28", { nonNullable: true });
  vDateForm = form(signal({ entry: "2026-12-28" as string }));
  vTime = signal<string>("09:30");
  vTimePlain: string = "09:30";
  vTimeControl = new FormControl<string>("09:30", { nonNullable: true });
  vTimeForm = form(signal({ entry: "09:30" as string }));
  vColor = signal<string>("#6554ec");
  vColorPlain: string = "#6554ec";
  vColorControl = new FormControl<string>("#6554ec", { nonNullable: true });
  vColorForm = form(signal({ entry: "#6554ec" as string }));
  vPassword = signal<string>("");
  vPasswordPlain: string = "";
  vPasswordControl = new FormControl<string>("", { nonNullable: true });
  vPasswordForm = form(signal({ entry: "" as string }));
  vEmail = signal<string>("team@example.com");
  vEmailPlain: string = "team@example.com";
  vEmailControl = new FormControl<string>("team@example.com", {
    nonNullable: true, validators: [Validators.required, Validators.email],
  });
  vEmailForm = form(signal({ entry: "team@example.com" as string }), path => { required(path.entry); email(path.entry); });
  vSearch = signal<string>("");
  vSearchPlain: string = "";
  vSearchControl = new FormControl<string>("", { nonNullable: true });
  vSearchForm = form(signal({ entry: "" as string }));
  vTel = signal<string>("+91");
  vTelPlain: string = "+91";
  vTelControl = new FormControl<string>("+91", { nonNullable: true });
  vTelForm = form(signal({ entry: "+91" as string }));
  vUrl = signal<string>("https://example.com");
  vUrlPlain: string = "https://example.com";
  vUrlControl = new FormControl<string>("https://example.com", {
    nonNullable: true,
  });
  vUrlForm = form(signal({ entry: "https://example.com" as string }));
  vMonth = signal<string>("2026-12");
  vMonthPlain: string = "2026-12";
  vMonthControl = new FormControl<string>("2026-12", { nonNullable: true });
  vMonthForm = form(signal({ entry: "2026-12" as string }));

  options = [
    { id: "dev", label: "Development" },
    { id: "test", label: "Staging" },
    { id: "prod", label: "Production" },
  ];
  recipes = recipes;
  api = api;
  parts = parts;
  tokens = tokens;
  customization = customizationData as Record<string, { example: string; css: string; note: string }>;
  guidePath = computed(() => this.active().name === "TooltipDirective" ? "tooltip-directive" : this.active().tag.slice(3));
  advanced = computed(() => this.customization[this.active().name]);
  apiRows = computed(() => (api[this.active().name] ?? []).map(declaration => {
    const name = declaration.match(/^\w+/)?.[0] ?? declaration;
    const kind = / = input\.required</.test(declaration) ? "Required input"
      : / = model(?:<|\()/.test(declaration) ? "Two-way model"
      : / = output(?:<|\()/.test(declaration) ? "Output"
      : "Optional input";
    const binding = kind === "Output" ? "(" + name + ")"
      : kind === "Two-way model" ? "[(" + name + ")] or [" + name + "] + (" + name + "Change)"
      : "[" + name + "]";
    return { name, kind, binding, declaration };
  }));
  choice = signal(0);
  numberFormatter=(n:number)=>new Intl.NumberFormat('de-DE',{maximumFractionDigits:2}).format(n);
  numberParser=(raw:string)=>/^-?\d+(,\d+)?$/.test(raw.trim())?Number(raw.trim().replace(',','.')):undefined;
  recipe = computed(
    () =>
      recipes[this.active().name][this.choice()] ??
      recipes[this.active().name][0],
  );
  modes = ["Signal", "Variable", "Reactive", "Signal Forms", "ngModel"];
  mode = signal(0);
  query = signal("");
  menu = signal(false);
  dark = signal(false);
  home = signal(!location.hash || location.hash === "#Home");
  componentCount = items.length - 1;
  homeResources = [
    { label: "Component studio", detail: "Try editable previews, real recipes and five binding modes.", href: "#Select", mark: "01" },
    { label: "Component guides", detail: "Read every standalone example, input, output and customization API.", href: "/components/", mark: "02" },
    { label: "Release notes", detail: "Compare published versions, candidate changes and migration notes.", href: "/release-notes/", mark: "03" },
    { label: "Loading and performance", detail: "Learn when Angular can split standalone features with deferred loading.", href: "/components/#performance", mark: "04" },
    { label: "npm package", detail: "View registry metadata, published versions and installation instructions.", href: "https://www.npmjs.com/package/velqora-ui", mark: "05" },
    { label: "GitHub repository", detail: "Browse the open-source library, source, issues and CI.", href: "https://github.com/askarthemasss/velqora-ui", mark: "06" },
    { label: "Security policy", detail: "Report vulnerabilities and understand the release security checks.", href: "https://github.com/askarthemasss/velqora-ui/blob/main/SECURITY.md", mark: "07" },
    { label: "Contributing", detail: "Find development instructions and contribution guidelines.", href: "https://github.com/askarthemasss/velqora-ui/blob/main/CONTRIBUTING.md", mark: "08" },
  ];
  active = signal(
    items.find((x) => x.name === location.hash.slice(1)) ?? items[1],
  );
  filtered = computed(() =>
    items.filter((x) =>
      (x.name + " " + x.tag + (x.name === "Pagination" ? " paginator" : x.name.includes("Select") ? " dropdown" : ""))
        .toLowerCase()
        .includes(this.query().trim().toLowerCase()),
    ),
  );
  code = computed(
    () => this.active().examples[this.mode()] ?? this.active().examples[0],
  );
  version = manifest.version;
  publishedVersion = release.publishedVersion;
  isCandidate = this.version !== this.publishedVersion;
  install = "npm install velqora-ui@" + this.publishedVersion;
  archive = "npm install " + location.origin + "/velqora-ui-" + this.version + ".tgz";
  feedback = signal("");
  async copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      this.feedback.set("Copied");
    } catch {
      this.feedback.set("Select the text to copy");
    }
    setTimeout(() => this.feedback.set(""), 2000);
  }
  @HostListener("window:hashchange") navigate() {
    this.notices.clear();
    this.choice.set(0);
    this.home.set(!location.hash || location.hash === "#Home");
    this.active.set(
      items.find((x) => x.name === location.hash.slice(1)) ?? items[1],
    );
    this.menu.set(false);
    window.scrollTo(0, 0);
  }
}
bootstrapApplication(Docs);
