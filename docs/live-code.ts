// The preview and the copyable markup consume the same JSON-safe input record.
// Keep one-way literal examples here; binding recipes teach form/model wiring.
export type Literal =
  null | string | number | boolean | Literal[] | { [key: string]: Literal };
export type Inputs = Record<string, Literal>;
export interface Field {
  name: string;
  kind: "string" | "number" | "boolean" | "enum" | "json" | "step";
  initial: Literal;
  choices?: string[];
  required: boolean;
  model: boolean;
}
const options = [
  { id: "dev", label: "Development" },
  { id: "test", label: "Staging" },
  { id: "prod", label: "Production" },
];
const panels = [
  { label: "Profile", content: "Edit your personal details." },
  { label: "Team", content: "Invite a teammate." },
  { label: "Review", content: "Check your settings." },
];
export const seeds: Record<string, { inputs: Inputs; content?: string }> = {
  Sort: {inputs:{column:"name",label:"Name",state:{column:"name",direction:"ascending"}}},
  NoticeHost:{inputs:{}},
  FocusScope:{inputs:{active:false}},
  Mention:{inputs:{label:"Message",placeholder:"Type @ to mention someone",suggestions:[{"value": "alex", "label": "Alex"}, {"value": "maria", "label": "Maria"}, {"value": "locked", "label": "Locked", "disabled": true}],triggers:["@"]}},
  Comment:{inputs:{"author": "Alex", "date": "Today", "content": "Reviewed the proposal."}},
  CheckList:{inputs:{"items": [{"id": "first", "label": "Create project", "checked": true}, {"id": "second", "label": "Invite team", "description": "Add a collaborator"}, {"id": "third", "label": "Publish", "disabled": true}], "title": "Getting started", "showTrigger": true}},
  HashCode:{inputs:{"title": "Build hash", "value": "ab1234cd5678ef", "mode": "grouped"}},
  Watermark:{inputs:{"text": ["Internal", "Draft"], "rotation": -22, "opacity": 0.16}},
  ImagePreview:{inputs:{items:[{"id": "one", "src": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAIAAAAuKetIAAAAWklEQVR4nO3PsQkAIAxE0czmBo7qSDZOYeEMCQgpHlz9uRdzrNTOvqn97gcAAAAAAAAAAAAAQBnQ7VC2DwAAAAAAAAAAAABQB3Q7lO0DAAAAAAAAAAAAAJT7DxuZK2nvROLwAAAAAElFTkSuQmCC", "alt": "Violet checkerboard", "caption": "Original sample pattern one"}, {"id": "two", "src": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAIAAAAuKetIAAAAWklEQVR4nO3PsQkAIAxE0ezgivZO6w6uYOcMCQgpHlz9uRdjzdT2Pan97gcAAAAAAAAAAAAAQBnQ7VC2DwAAAAAAAAAAAABQB3Q7lO0DAAAAAAAAAAAAAJT7D33rqTwIAAr+AAAAAElFTkSuQmCC", "alt": "Green checkerboard", "caption": "Original sample pattern two"}]}},
  Carousel:{inputs:{items:[{"id": "first", "label": "Start", "description": "First slide"}, {"id": "second", "label": "Details", "description": "Second slide"}, {"id": "third", "label": "Finish", "description": "Third slide"}],index:0,loop:true}},
  FloatButton:{inputs:{position:"absolute",actions:[{id:"edit",label:"Edit",icon:"edit"},{id:"save",label:"Save",icon:"check"}],expanded:true}},
  Anchor:{inputs:{items:[{id:"overview",label:"Overview"},{id:"details",label:"Details"}],sticky:true}},
  Affix:{inputs:{offset:4}},
  Flex:{inputs:{direction:'row',wrap:'wrap',align:'center',justify:'start',gap:'12px'}},
  Space:{inputs:{direction:'horizontal',wrap:true,gap:'medium'}},
  Resizable:{inputs:{width:260,height:160,minWidth:120,maxWidth:500,axis:'both'}},
  Splitter:{inputs:{size:50}},
  Overlay:{inputs:{triggerLabel:"Details",placement:"end"},content:"Projected details"},
  VirtualList:{inputs:{items:Array.from({length:20},(_,i)=>({id:String(i),label:"Item "+(i+1)})),viewportHeight:220}},
  ReorderList:{inputs:{items:[{id:"a",label:"First"},{id:"b",label:"Second"},{id:"c",label:"Third"}]}},

  FormField: {inputs:{label:"Project name",hint:"Use a short name",controlId:"sample-field"}},
  Icon: {inputs:{name:"check",label:"Completed",size:"1.5rem",color:"#6241ba"}},
  Upload: {"inputs": {"multiple": true, "maxCount": 3, "accept": ".txt,image/*", "maxSizeBytes": 1048576, "files": [{"id": "report", "name": "report.txt", "size": 1024, "status": "success"}, {"id": "photo", "name": "photo.png", "size": 4096, "status": "uploading", "progress": 45}]}},
  Transfer: {"inputs": {"items": [{"id": "a", "label": "Alpha", "description": "Project owner"}, {"id": "b", "label": "Beta"}, {"id": "c", "label": "Blocked", "disabled": true}, {"id": "d", "label": "Delta"}], "targetKeys": ["d"]}},
  Grid: {"inputs": {"columns": 12, "tiles": [{"id": "a", "label": "Overview", "span": 6}, {"id": "b", "label": "Activity", "span": 6}], "gapX": 12, "gapY": 12}},
  GridItem: {"inputs": {"span": 12, "responsive": {"xs": 12, "md": 6}, "rowSpan": 1}, "content": "Projected child content"},
  Toolbar: {"inputs": {"title": "Editor", "ariaLabel": "Edit commands", "appearance": "bordered", "commands": [{"id": "undo", "label": "Undo", "icon": "↶", "iconOnly": true}, {"id": "bold", "label": "Bold", "pressed": true}, {"id": "save", "label": "Save"}]}},
  PageHeader: {"inputs": {"title": "Deployment", "subtitle": "Settings and policy", "headingLevel": 2, "bordered": true, "showBack": true}},
  Layout: {"inputs": {"headerText": "Workspace", "sidebarText": "Project navigation", "footerText": "Build status", "contentLabel": "Main content"}, "content": "Dashboard information"},
  Rate: {"inputs": {"label": "Service rating", "value": 2.5, "allowHalf": true}},
  Statistic: {"inputs": {"label": "Revenue", "value": 12345.678, "locale": "de-DE", "precision": 2, "prefix": "€", "suffix": "EUR"}},
  Tag: {"inputs": {"label": "Review", "checkable": true, "removable": true, "tone": "info"}},
  Timeline: {"inputs": {"items": [{"id": "a", "title": "Created", "tone": "success", "time": "Jan 1"}, {"id": "b", "title": "Review", "tone": "warning", "statusLabel": "Pending"}], "alignment": "alternate"}},
  Result: {"inputs": {"status": "404", "title": "Page not found", "subtitle": "Check the URL or return home", "actions": [{"id": "home", "label": "Return home", "primary": true}]}},
  Avatar: {"inputs": {"name": "Ada Lovelace", "size": "large"}},
  AvatarGroup: {"inputs": {"items": [{"id": "a", "name": "Ada Lovelace"}, {"id": "g", "name": "Grace Hopper"}, {"id": "t", "name": "Alan Turing"}], "max": 2}},
  Descriptions: {"inputs": {"title": "Deployment", "bordered": true, "items": [{"id": "env", "label": "Environment", "value": "Production"}, {"id": "ver", "label": "Version", "value": "0.3.8"}, {"id": "err", "label": "Errors", "value": 0}]}},
  List: {"inputs": {"mode": "plain", "bordered": true, "items": [{"id": "a", "title": "Deployment", "description": "Completed", "meta": "Today"}, {"id": "b", "title": "Review", "description": "Awaiting approval"}]}},
  Tree: {"inputs": {"ariaLabel": "Project folders", "nodes": [{"id": "src", "label": "Source", "children": [{"id": "app", "label": "App"}, {"id": "assets", "label": "Assets"}]}, {"id": "docs", "label": "Documentation"}], "expandedKeys": ["src"], "selectedKeys": ["app"]}},
  TreeSelect: {"inputs": {"label": "Project folders", "nodes": [{"id": "src", "label": "Source", "selectable": false, "children": [{"id": "app", "label": "Application"}, {"id": "assets", "label": "Assets"}, {"id": "locked", "label": "Restricted", "disabled": true}]}, {"id": "docs", "label": "Documentation"}], "expandedKeys": ["src"], "value": ["app"]}},
  Calendar: {inputs:{ariaLabel:"Appointments",locale:"en-GB",activeMonth:"2024-02",value:"2024-02-29"}},
  BottomSheet:{inputs:{trigger:"Share report",title:"Share report"},content:"Choose which report to share."},
  Popover: {inputs:{trigger:"Project details",title:"Deployment",message:"The latest build passed",position:"bottom"}},
  Popconfirm: {inputs:{trigger:"Delete draft",title:"Delete draft?",message:"This action cannot be undone.",danger:true}},
  Menu: {inputs:{label:"Project actions",items:[{id:"edit",label:"Edit"},{id:"archive",label:"Archive"},{id:"delete",label:"Delete",disabled:true}]}},
  Drawer:{inputs:{trigger:"View details",title:"Project details"},content:"Build completed. Review deployment details."},
  Segmented:{inputs:{label:"Environment",value:"dev",options}},
  Chips:{inputs:{label:"Topics",value:["Angular"]}},
  Input: { inputs: { label: "Project name", value: "Orbit" } },
  ValueSelect:{inputs:{label:"Object choice",options:[{id:'a',label:'Alpha',value:{id:1,name:'Alpha'}},{id:'b',label:'Beta',value:{id:2,name:'Beta'}}],compareProperty:"id",value:{id:1,name:"Alpha"}}},
  ValueMultiSelect:{inputs:{label:"Object choices",options:[{id:'a',label:'Alpha',value:{id:1,name:'Alpha'}},{id:'b',label:'Beta',value:{id:2,name:'Beta'}}],compareProperty:"id",value:[{id:1,name:"Alpha"}]}},
  Select: { inputs: { label: "Environment", value: "prod", options } },
  MultiSelect: {
    inputs: { label: "Environments", value: ["prod", "dev"], options },
  },
  Radio: {
    inputs: {
      label: "Environment",
      value: "dev",
      options,
      group: "studio-custom-radio",
    },
  },
  Switch: { inputs: { label: "Auto deploy", checked: true } },
  CheckboxGroup: {inputs:{label:"Access permissions",options:[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}],value:["dev"],selectAll:true}},
  MultiToggle: {inputs:{label:"Display options",options:[{id:'dev',label:'Development',description:'Development environment',icon:'check'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}],value:["dev"],selectAll:true}},
  SelectionList: {inputs:{label:"Project access",options:[{id:'dev',label:'Development',description:'Development environment',icon:'check'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}],value:["dev"],selectAll:true}},
  Checkbox: { inputs: { label: "Send receipt", checked: true } },
  Textarea: { inputs: { label: "Notes", value: "New release" } },
  Number: { inputs: { label: "Seats", value: 4 } },
  DateRange: { inputs: { label: "Booking dates", value: ["2026-12-28","2026-12-31"] } },
  TimeRange: { inputs: { label: "Working hours", value: ["09:00","17:00"] } },
  RangeSlider: { inputs: { label: "Budget", value: [20,80] } },
  Slider: { inputs: { label: "Volume", value: 65 } },
  Date: { inputs: { label: "Start date", value: "2026-12-28" } },
  Time: { inputs: { label: "Start time", value: "09:30" } },
  Color: { inputs: { label: "Accent", value: "#6554ec" } },
  Cascader:{inputs:{label:"Location",options:[{id:"asia",label:"Asia",children:[{id:"india",label:"India"}]},{id:"eu",label:"Europe",children:[{id:"de",label:"Germany"}]}],value:["asia","india"]}},
  Otp:{inputs:{label:"Verification code"}},
  Password: { inputs: { label: "Password" } },
  Email: { inputs: { label: "Work email", value: "team@example.com" } },
  Search: { inputs: { label: "Search projects", value: "" } },
  Tel: { inputs: { label: "Phone", value: "+919876543210" } },
  Url: { inputs: { label: "Website", value: "https://example.com" } },
  Month: { inputs: { label: "Billing month", value: "2026-12" } },
  Button: { inputs: {}, content: "Save changes" },
  Accordion: {
    inputs: { title: "Deployment details" },
    content: "Build completed in 23 seconds.",
  },
  Table: {
    inputs: {
      pageSize: 1,
      caption: "Releases",
      columns: ["App", "Build"],
      rows: [
        { id: "1", App: "Console", Build: 20 },
        { id: "2", App: "Atlas", Build: 7 },
      ],
    },
  },
  Dialog: {
    inputs: {
      confirmLabel: "Continue",
      title: "Release notes",
      trigger: "View release",
    },
    content: "Your build is ready.",
  },
  Pagination: { inputs: { pageSize: 10, pages: 8 } },
  Card: {
    inputs: { title: "Production" },
    content: "Last deployed 8 minutes ago.",
  },
  Badge: { inputs: {}, content: "Published" },
  Alert: {
    inputs: { severity: "success", heading: "Saved" },
    content: "All changes saved.",
  },
  Progress: { inputs: { label: "Uploading", value: 64 } },
  Meter: { inputs: { label: "Storage used", value: 48 } },
  Spinner: { inputs: { label: "Saving" } },
  Divider: { inputs: {} },
  Kbd: { inputs: {}, content: "Ctrl + K" },
  Breadcrumb: {
    inputs: {
      items: [
        { label: "Studio" },
        { label: "Navigation" },
        { label: "Breadcrumb" },
      ],
    },
  },
  Tooltip: {
    inputs: { text: "Anyone with this link can read the file" },
    content: "Sharing",
  },
  Tabs: { inputs: { items: panels } },
  Stepper: { inputs: { items: panels } },
  SnackBar: {
    inputs: {
      message: "Draft saved",
      action: "Undo",
      duration: 6000,
      open: false,
    },
  },
  Skeleton: {
    inputs: {
      shape: "text",
      lines: 3,
      width: "100%",
      label: "Loading invoices",
    },
  },
  Empty: {
    inputs: {
      heading: "No invoices",
      description: "Create your first invoice.",
      actionLabel: "Create invoice",
    },
  },
  TooltipDirective: {
    inputs: { vqTooltip: "Export all rows" },
    content: "Export",
  },
  Autocomplete: {
    inputs: {
      label: "Fruit",
      value: "Apple",
      suggestions: [
        { value: "Apple" },
        { value: "Banana" },
        { value: "Cherry" },
      ],
    },
  },
};
// Concrete examples, not placeholder labels: the preview and generated
// template share feedback inputs. A valid initial value avoids an alarming
// first render; the validation tab lets readers try a real invalid value.
const fieldHelp: Record<string, string> = {
  Segmented: "Choose one environment.",
  Chips: "Add a tag or remove one of the selected tags.",
  Input: "Use a name that teammates recognize.",
  Select: "Choose one environment for this deployment.",
  MultiSelect: "Choose one or more environments.",
  Radio: "Only one environment can be selected.",
  Switch: "Turn on to enable automatic deployments.",
  Checkbox: "Choose whether to receive a receipt.",
  CheckboxGroup: "Choose the permissions needed. Unavailable selections are preserved.",
  Textarea: "Add release context for the team.",
  Number: "Enter the number of seats.",
  Rate: "Choose a rating from the stars or use the arrow keys.",
  RangeSlider: "Choose an ordered numeric range.",
  Slider: "Adjust the volume within its permitted range.",
  Date: "Choose the local calendar date; no timezone conversion.",
  Time: "Choose a local time in hours and minutes.",
  Color: "Choose a six-digit RGB color.",
  Password: "Try a sample password; its value is never copied.",
  Email: "Use an address like team@example.com.",
  Search: "Enter a project name or keyword.",
  Tel: "Choose the country code, then enter the local number.",
  Url: "Include https:// and a complete hostname.",
  Month: "Choose a billing month and year.",
  Mention:"Type @ to mention someone.",
  Autocomplete: "Enter free text or select a matching suggestion.",
};
for (const [name, tooltip] of Object.entries(fieldHelp)) {
  Object.assign(seeds[name].inputs, {
    tooltip,
  });
}
Object.assign(seeds.Email.inputs, {
  placeholder: "name@example.com",
  hint: "Try entering an invalid address, then correct it.",
});
Object.assign(seeds.Url.inputs, { placeholder: "https://example.com" });

// A few public aliases are not spelled as literal unions in the generated API.
const enums: Record<string, string[]> = {
  VqCalendarView: ["month","year","multi-year"],
  VqCalendarSelectionMode: ["single","range"],
  VqTreeSelectionMode: ["none","single","multiple"],
  VqOperationsDensity: ["compact","regular","large"],
  VqLayoutAlign: ["start","center","end","stretch"],
  VqToolbarDensity: ["compact","regular","large"],
  VqAvatarSize: ["small","regular","large"],
  VqAvatarShape: ["circle","square"],
  VqFeedbackDensity: ["compact","regular","large"],
  VqFeedbackTone: ["neutral","info","success","warning","error"],
  VqResultStatus: ["success","error","info","warning","403","404","500"],
  VqDisplayDensity: ["compact","regular","large"],
  VqButtonShape: ["default", "pill", "square"],
  VqButtonSize: ["small", "medium", "large"],
  VqTabVariant: ["line", "pill"],
  VqSkeletonShape: ["text", "rect", "circle"],
  VqTooltipPosition: ["top", "bottom", "left", "right", "start", "end"],
  "keyof typeof this.palette": [
    "info",
    "success",
    "warning",
    "attention",
    "error",
    "neutral",
    "custom",
  ],
};
const excluded = new Set([
  "validateValue",
  "errors",
  "cellText",
  "cellTemplates",
  "slideTemplate",
  "ariaLabelledBy",
  "ariaDescribedBy",
  "inputId",
  "tabindex",
  "tabIndex",
  "controlClass",
  "panelClass",
  "listClass",
  "optionClass",
  "chipClass",
  "group",
  "touched",
  "dirty",
]);
// No arbitrary function/template/error-tree editors. Scalar APIs and the actual
// sample arrays are a safe and practical subset; the complete API is below.
export function describeFields(name: string, declarations: string[]): Field[] {
  const seed = seeds[name].inputs;
  const fields: Field[] = [];
  for (const declaration of declarations) {
    const match =
      /^(\w+)(?:\s*:[\s\S]*?)?\s*=\s*(input(?:\.required)?|model)(?:<([\s\S]*?)>)?\((.*)\);$/.exec(
        declaration,
      );
    if (!match) continue;
    const [, key, origin, generic = "", args] = match;
    const required = origin === "input.required",
      model = origin === "model";
    if (
      (excluded.has(key) && !(key in seed)) || (["Anchor","FloatButton"].includes(name)&&key==="scrollContainer") ||
      (["Password","Otp"].includes(name) && key === "value")
    )
      continue;
    const initial = seed[key];
    const literals = [...generic.matchAll(/["']([^"']+)["']/g)].map(
      (m) => m[1],
    );
    const choices =
      enums[generic] ??
      (literals.length >= 2 && !/number\s*\|/.test(generic)
        ? literals
        : undefined);
    if(name==="RangeSlider"&&key==="marks"){fields.push({name:key,kind:"json",initial:[],required,model});continue;}
    if(name==="Tree"&&key==="checkedKeys"){fields.push({name:key,kind:"json",initial:[],required,model});continue;}
    if(name==="Table"&&key==="columnDefinitions"){fields.push({name:key,kind:"json",initial:[],required,model});continue;}
    if (name==="Transfer" && ["targetKeys","selectedKeys"].includes(key)) {
      fields.push({name:key,kind:"json",initial:[],required,model});continue;
    }
    if (name === "Calendar" && key === "range") {
      fields.push({name:key,kind:"json",initial:{start:"",end:""},required,model});
      continue;
    }
    if (key === "validationMessages") {
      fields.push({
        name: key,
        kind: "json",
        initial: {},
        required,
        model,
      });
      continue;
    }
    if (choices) {
      const defaultValue = /^["']([^"']*)["']/.exec(args)?.[1];
      fields.push({
        name: key,
        kind: "enum",
        initial: defaultValue ?? null,
        choices,
        required,
        model,
      });
      continue;
    }
    if (name === "Grid" && key === "rowHeight") {
      fields.push({name:key,kind:"step",initial:"auto",required,model});
      continue;
    }
    if (name === "PageHeader" && key === "headingLevel") {
      fields.push({name:key,kind:"number",initial:1,required,model});
      continue;
    }
    if (key === "step" && /"any"/.test(generic)) {
      fields.push({
        name: key,
        kind: "step",
        initial: null,
        required,
        model,
      });
      continue;
    }
    if (
      Array.isArray(initial) ||
      (initial !== null && typeof initial === "object")
    ) {
      fields.push({
        name: key,
        kind: "json",
        initial: Array.isArray(initial) ? [] : {},
        required,
        model,
      });
      continue;
    }
    const defaultString = /^["']([^"']*)["']/.exec(args)?.[1];
    const defaultNumber = /^-?\d+(?:\.\d+)?(?=,|$)/.exec(args)?.[0];
    const defaultBoolean = /^(true|false)(?=,|$)/.exec(args)?.[1];
    if (
      typeof initial === "boolean" ||
      defaultBoolean !== undefined ||
      generic === "boolean"
    ) {
      fields.push({
        name: key,
        kind: "boolean",
        initial: defaultBoolean === "true",
        required,
        model,
      });
    } else if (
      typeof initial === "number" ||
      defaultNumber !== undefined ||
      /^number(?:\s*\|\s*(?:null|undefined))?$/.test(generic) ||
      (/^number\s*\|\s*string$/.test(generic) &&
        ["Number", "Slider"].includes(name))
    ) {
      fields.push({
        name: key,
        kind: "number",
        initial: defaultNumber === undefined ? null : Number(defaultNumber),
        required,
        model,
      });
    } else if (
      typeof initial === "string" ||
      defaultString !== undefined ||
      /^string(?:\s*\|\s*undefined)?(?:\s*,\s*string\s*\|\s*undefined)?$/.test(
        generic,
      ) ||
      /^number\s*\|\s*string$/.test(generic)
    ) {
      fields.push({
        name: key,
        kind: "string",
        initial: defaultString ?? "",
        required,
        model,
      });
    }
  }
  return fields;
}
function escapedAttribute(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
// String content containing Angular interpolation or markup syntax is encoded
// as an Angular string expression, with literal braces represented as escapes.
function expression(value: Literal): string {
  if (typeof value === "string")
    return (
      "'" +
      value.replace(
        /[\u0000-\u001f\\'{}\u2028\u2029]/g,
        (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"),
      ) +
      "'"
    );
  if (Array.isArray(value)) return "[" + value.map(expression).join(", ") + "]";
  if (value !== null && typeof value === "object")
    return (
      "{" +
      Object.entries(value)
        .map(([k, v]) => expression(k) + ": " + expression(v))
        .join(", ") +
      "}"
    );
  return JSON.stringify(value);
}
export function attribute(key: string, value: Literal): string {
  if (typeof value === "string" && !/[{}\r\n]/.test(value))
    return key + '="' + escapedAttribute(value) + '"';
  return "[" + key + ']="' + escapedAttribute(expression(value)) + '"';
}
export function componentMarkup(
  tag: string,
  inputs: Inputs,
  content?: string,
  event?: string,
): string {
  if (tag === "vq-grid-item") {
    return "<vq-grid [columns]=\"12\">\n" + componentMarkupInner(tag, inputs, content, event) + "\n</vq-grid>";
  }
  return componentMarkupInner(tag,inputs,content,event);
}
function componentMarkupInner(tag:string,inputs:Inputs,content?:string,event?:string):string {
  const isDirective = tag === "button";
  const attributes = [
    ...(isDirective
      ? [
          'type="button"',
          ...(!Object.hasOwn(inputs, "vqTooltip") ? ['vqTooltip=""'] : []),
        ]
      : []),
    ...Object.entries(inputs).map(([k, v]) => attribute(k, v)),
    ...(event ? ["(" + event + ')="lastEvent = $event"'] : []),
  ];
  const text =
    "<" + tag + (attributes.length ? "\n  " + attributes.join("\n  ") : "");
  if(tag==="vq-focus-scope")return text+" #scope><button type=\"button\">First</button><button type=\"button\" (click)=\"scope.active.set(false)\">Release</button></vq-focus-scope>";
  if(tag==="vq-float-button"&&inputs.position!=="fixed")return '<div style="position:relative;height:14rem;transform:translateZ(0)"><div #floatArea style="height:14rem;overflow:auto"><div style="height:20rem">Scroll content</div></div>'+text+' [scrollContainer]="floatArea" /></div>';
  if(tag==="vq-anchor")return '<div #anchorRegion style="height:16rem;overflow:auto">\n'+text+' [scrollContainer]="anchorRegion" />'+(Array.isArray(inputs.items)?inputs.items.map((item:any)=>'<section id="'+escapedAttribute(String(item.id??''))+'" style="min-height:12rem">'+escapedAttribute(String(item.label??''))+'</section>').join(''):'')+'</div>';
  if(tag==="vq-affix")return '<div style="height:12rem;overflow:auto"><div style="height:6rem">Scroll down</div>'+text+'><strong style="display:block;background:Canvas;padding:.5rem">Sticky toolbar</strong></vq-affix><div style="height:20rem">Content</div></div>';
  if(tag==="vq-watermark")return text+'><div style="padding:2rem;min-height:8rem">Projected content <button type="button">Action</button></div></vq-watermark>';
  if(tag==='vq-flex'||tag==='vq-space')return text+'><button type="button" style="min-height:44px;min-width:44px">First</button><button type="button" style="min-height:44px;min-width:44px">Second</button><button type="button" style="min-height:44px;min-width:44px">Third</button></'+tag+'>';
  if(tag==='vq-resizable')return text+'><p>Projected panel content</p><button type="button" style="min-height:44px;min-width:44px">Action</button></vq-resizable>';
  if(tag==="vq-splitter")return text+"><div vqStartPane>Start pane</div><div vqEndPane>End pane</div></vq-splitter>";
  if(tag==="vq-notice-host")return '<button type="button" (click)="notices.enqueue(\'Saved\', {action: \'Undo\'}); notices.enqueue(\'Ready\')">Queue notifications</button>\n'+text+" />";
  if(tag === "vq-form-field")return text + ">\n  <input #vqField type=\"text\"" + (inputs.required===true ? " required" : "") + (inputs.manualDisabled===true ? " disabled" : "") + " />\n</vq-form-field>";
  return content !== undefined
    ? text + ">" + escapedAttribute(content) + "</" + tag + ">"
    : text + " />";
}
export function standaloneExample(
  name: string,
  markup: string,
  event?: string,
): string {
  if(name==="NoticeHost")return "import { Component, inject } from '@angular/core';\nimport { VqNoticeHost, VqNoticeService } from 'velqora-ui';\n@Component({selector:'app-example',imports:[VqNoticeHost],providers:[VqNoticeService],template:"+JSON.stringify(markup)+"})\nexport class Example { notices=inject(VqNoticeService); }";
  // A TS string literal preserves HTML, backticks, interpolation escapes and
  // arbitrary user text without double-interpreting them as TS template syntax.
  const imports = name === "GridItem" ? "VqGrid, VqGridItem" : "Vq" + name;
  return (
    "import { Component } from '@angular/core';\nimport { " +
    imports +
    " } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [" +
    imports +
    "],\n  template: " +
    JSON.stringify(markup) +
    "\n})\nexport class Example {" +
    (event ? "\n  lastEvent: unknown;\n" : "") +
    "}"
  );
}
export function validJson(
  name: string,
  key: string,
  value: unknown,
): value is Literal {
  if (key === "validationMessages") {
    const kinds = [
      "required",
      "email",
      "url",
      "pattern",
      "minLength",
      "maxLength",
      "minimum",
      "maximum",
      "step",
      "number",
      "precision",
      "month",
      "custom",
    ];
    return (
      value !== null &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      Object.entries(value).every(
        ([k, v]) => kinds.includes(k) && typeof v === "string",
      )
    );
  }
  if(["DateRange","TimeRange"].includes(name)&&key==="value")return Array.isArray(value)&&value.length===2&&value.every(v=>typeof v==="string");
  if(name==="RangeSlider"&&key==="value")return Array.isArray(value)&&value.length===2&&value.every(v=>typeof v==="number"&&Number.isFinite(v));
  if(name==="Sort" && key==="state")return value===null ||
    (!!value&&typeof value==="object"&&!Array.isArray(value)&&Object.keys(value).every(k=>["column","direction"].includes(k))&&
    "column" in value&&typeof value.column==="string"&&!!value.column&&"direction" in value&&["ascending","descending"].includes(String(value.direction)));
  const list = Array.isArray(value);
  const objects =
    list &&
    value.every(
      (v) => v !== null && typeof v === "object" && !Array.isArray(v),
    );
  const keys = (v: Record<string, unknown>, allowed: string[]) =>
    Object.keys(v).every((k) => allowed.includes(k));
  const optionalString = (v: Record<string, unknown>, k: string) =>
    v[k] === undefined || typeof v[k] === "string";
  const optionalBool = (v: Record<string, unknown>, k: string) =>
    v[k] === undefined || typeof v[k] === "boolean";
  // Validate structured inputs using the component's public data contract.
  const id = (v: Record<string, unknown>) => typeof v.id === "string" && !!v.id;
  const unique = (vs: Record<string, unknown>[]) => new Set(vs.map(v => v.id)).size === vs.length;
  const avatar = (v: unknown): boolean => !!v && typeof v === "object" && !Array.isArray(v) &&
    keys(v as Record<string, unknown>, ["id","name","src","initials","icon"]) &&
    id(v as Record<string, unknown>) && typeof (v as Record<string, unknown>).name === "string" &&
    ["src","initials","icon"].every(k => optionalString(v as Record<string, unknown>,k));
  const responsiveSpan = (v: unknown) => !!v && typeof v === "object" && !Array.isArray(v) &&
  Object.entries(v).every(([k,n]) => ["xs","sm","md","lg","xl","xxl"].includes(k) && typeof n === "number" && Number.isFinite(n));
const optionalNumber = (v: Record<string,unknown>, k: string) => v[k]===undefined || (typeof v[k]==="number" && Number.isFinite(v[k]));
if(name==="GridItem" && key==="responsive")return responsiveSpan(value);
if(name==="Grid" && key==="tiles")return objects && value.every(v=>keys(v,["id","label","description","span","responsive","rowSpan"]) && typeof v.id==="string" && !!v.id && typeof v.label==="string" && optionalString(v,"description") && optionalNumber(v,"span") && optionalNumber(v,"rowSpan") && (v.responsive===undefined||responsiveSpan(v.responsive))) && new Set(value.map(v=>v.id)).size===value.length;
if(name==="Toolbar" && key==="commands")return objects && value.every(v=>keys(v,["id","label","icon","disabled","pressed","iconOnly"]) && typeof v.id==="string" && !!v.id && typeof v.label==="string" && optionalString(v,"icon") && optionalBool(v,"disabled") && optionalBool(v,"pressed") && optionalBool(v,"iconOnly")) && new Set(value.map(v=>v.id)).size===value.length;
  if (name === "Rate" && key === "tooltips") return list && value.every(v=>typeof v==="string");
  if (name === "Result" && key === "actions") return objects && unique(value) && value.every(v=>keys(v,["id","label","disabled","primary"]) && id(v) && typeof v.label==="string" && optionalBool(v,"disabled") && optionalBool(v,"primary"));
  if (name === "Timeline" && key === "items") return objects && unique(value) && value.every(v=>keys(v,["id","title","description","time","dateTime","tone","statusLabel","marker","position"]) && id(v) && typeof v.title==="string" && ["description","time","dateTime","statusLabel","marker"].every(k=>optionalString(v,k)) && (v.tone===undefined||["neutral","info","success","warning","error"].includes(String(v.tone))) && (v.position===undefined||["start","end"].includes(String(v.position))));
  if(name==="Upload" && key==="files") return objects && unique(value) && value.every(v=>keys(v,["id","name","size","type","status","progress","message","removable"]) && id(v) && typeof v.name==="string" && typeof v.size==="number" && Number.isFinite(v.size) && v.size>=0 && optionalString(v,"type") && optionalString(v,"message") && optionalBool(v,"removable") && (v.status===undefined || ["pending","uploading","success","error"].includes(v.status)) && (v.progress===undefined || typeof v.progress==="number" && Number.isFinite(v.progress) && v.progress>=0 && v.progress<=100));
  if(name==="Transfer" && key==="items")return objects && unique(value) && value.every(v=>keys(v,["id","label","description","disabled"]) && id(v) && typeof v.label==="string" && optionalString(v,"description") && optionalBool(v,"disabled"));
  if(name==="Transfer" && ["targetKeys","selectedKeys"].includes(key))return list && value.every(v=>typeof v==="string") && new Set(value).size===value.length;
  if (name === "AvatarGroup" && key === "items") return objects && value.every(avatar) && unique(value);
  if (name === "Descriptions" && key === "items") return objects && unique(value) && value.every(v =>
    keys(v,["id","label","value","span"]) && id(v) && typeof v.label === "string" &&
    (v.value === undefined || v.value === null || ["string","boolean"].includes(typeof v.value) || typeof v.value === "number" && Number.isFinite(v.value)) &&
    (v.span===undefined || typeof v.span==="number" && Number.isFinite(v.span)));
  if (name === "List" && key === "items") return objects && unique(value) && value.every(v =>
    keys(v,["id","title","description","meta","avatar","href","external","disabled"]) && id(v) &&
    typeof v.title === "string" && ["description","meta","href"].every(k=>optionalString(v,k)) &&
    ["external","disabled"].every(k=>optionalBool(v,k)) && (v.avatar===undefined || avatar(v.avatar)));
  if(name === "Calendar" && key === "range") {
    const iso=(v:unknown)=>{
      if(typeof v!=="string")return false;
      if(v==="")return true;
      if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
      const [y,m,d]=v.split("-").map(Number);
      if(y<1||m<1||m>12||d<1)return false;
      const count=[31,y%4===0&&(y%100!==0||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31][m-1];
      return d<=count;
    };
    if(!value||typeof value!=="object"||Array.isArray(value))return false;
    const r=value as Record<string,unknown>;
    return keys(r,["start","end"])&&iso(r.start)&&iso(r.end)&&(!r.end||!!r.start);
  }
  if (name === "TreeSelect" && ["value","expandedKeys"].includes(key)) return list && value.every(v=>typeof v==="string") && new Set(value).size===value.length;
  if (name === "Tree" && ["selectedKeys","expandedKeys"].includes(key)) return list && value.every(v=>typeof v==="string") && new Set(value).size===value.length;
  if (["Tree","TreeSelect"].includes(name) && key === "nodes") {
    const seen = new Set<string>();
    const nodes = (xs: unknown, depth: number): boolean => Array.isArray(xs) && depth <= 40 && xs.every(v => {
      if (!v || typeof v!=="object" || Array.isArray(v) ||
        !keys(v,["id","label","icon","children","expandable","loading","disabled","selectable","checkable"]) ||
        !id(v) || typeof v.label!=="string" || seen.has(v.id) ||
        !optionalString(v,"icon") || !["expandable","loading","disabled","selectable","checkable"].every(k=>optionalBool(v,k))) return false;
      seen.add(v.id);
      return v.children===undefined || nodes(v.children,depth+1);
    });
    return nodes(value,0);
  }
  if (key === "value" && (name === "MultiSelect" || name === "Chips" || name === "CheckboxGroup" || name === "SelectionList" || name === "MultiToggle"))
    return list && value.every((v) => typeof v === "string");
  if(name==="Table"&&key==="columnDefinitions")return objects&&value.every(v=>keys(v,["key","label","hidden","width","align","sortable","searchable","rowHeader","sticky"])&&typeof v.key==="string"&&!!v.key&&optionalString(v,"label")&&optionalString(v,"width")&&["hidden","sortable","searchable","rowHeader"].every(k=>optionalBool(v,k))&&(v.align===undefined||["start","center","end"].includes(String(v.align)))&&(v.sticky===undefined||["start","end"].includes(String(v.sticky))))&&new Set(value.map(v=>v.key)).size===value.length;
  if(name==="RangeSlider"&&key==="marks")return objects&&value.every(v=>keys(v,["value","label"])&&typeof v.value==="number"&&Number.isFinite(v.value)&&optionalString(v,"label"))&&new Set(value.map(v=>v.value)).size===value.length;
  if(name==="Tree"&&key==="checkedKeys")return list&&value.every(v=>typeof v==="string")&&new Set(value).size===value.length;
  if (key === "columns")
    return (
      list &&
      value.every((v) => typeof v === "string") &&
      new Set(value).size === value.length
    );
  if (key === "rows")
    return (
      objects &&
      value.every(
        (v) =>
          typeof v.id === "string" &&
          !!v.id &&
          Object.values(v).every(
            (x) =>
              x === null ||
              typeof x === "string" ||
              typeof x === "boolean" ||
              (typeof x === "number" && Number.isFinite(x)),
          ),
      ) &&
      new Set(value.map((v) => v.id)).size === value.length
    );
  if(name==="Mention"&&key==="triggers")return Array.isArray(value)&&value.every(x=>typeof x==="string"&&x.length===1&&!/\s/.test(x));
  if(name==="Mention"&&key==="suggestions")return objects&&value.every(v=>keys(v,["value","label","disabled"])&&typeof v.value==="string"&&optionalString(v,"label")&&optionalBool(v,"disabled"))&&new Set(value.map(v=>v.value)).size===value.length;
  if(name==="CheckList"&&key==="items")return objects&&unique(value)&&value.every(v=>keys(v,["id","label","description","checked","disabled"])&&id(v)&&typeof v.label==="string"&&optionalString(v,"description")&&optionalBool(v,"checked")&&optionalBool(v,"disabled"));
  if(name==="Watermark"&&key==="text")return Array.isArray(value)&&value.every(x=>typeof x==="string");
  if(name==="ImagePreview"&&key==="items")return objects&&unique(value)&&value.every(v=>keys(v,["id","src","alt","caption"])&&id(v)&&typeof v.src==="string"&&typeof v.alt==="string"&&optionalString(v,"caption"));
  if(name==="Carousel"&&key==="items")return objects&&unique(value)&&value.every(v=>keys(v,["id","label","description"])&&id(v)&&typeof v.label==="string"&&optionalString(v,"description"));
  if(name==="FloatButton"&&key==="actions")return objects&&unique(value)&&value.every(v=>keys(v,["id","label","icon","disabled"])&&id(v)&&typeof v.label==="string"&&optionalString(v,"icon")&&optionalBool(v,"disabled"));
  if(["Anchor","VirtualList","ReorderList"].includes(name)&&key==="items")return objects&&value.every(v=>keys(v,["id","label","disabled"])&&typeof v.id==="string"&&!!v.id&&typeof v.label==="string"&&optionalBool(v,"disabled"))&&new Set(value.map(v=>v.id)).size===value.length;
  if(name==="Cascader"&&key==="value")return Array.isArray(value)&&value.every(v=>typeof v==="string");
  if(name==="Cascader"&&key==="options"){
    const branch=(nodes:unknown,depth:number):boolean=>Array.isArray(nodes)&&depth<20&&nodes.every(v=>!!v&&typeof v==="object"&&!Array.isArray(v)&&keys(v,["id","label","children","disabled","loading","hasChildren"])&&typeof v.id==="string"&&!!v.id&&typeof v.label==="string"&&["disabled","loading","hasChildren"].every(k=>optionalBool(v,k))&&(v.children===undefined||branch(v.children,depth+1)))&&new Set(nodes.map(v=>v.id)).size===nodes.length;
    return branch(value,0);
  }
  if(["ValueSelect","ValueMultiSelect"].includes(name)&&key==="options")return objects&&value.every(v=>keys(v,["id","label","value","disabled","group","description","icon"])&&id(v)&&typeof v.label==="string"&&!!v.value&&typeof v.value==="object"&&!Array.isArray(v.value)&&optionalBool(v,"disabled")&&["group","description","icon"].every(k=>optionalString(v,k)))&&unique(value);
  if(name==="ValueSelect"&&key==="value")return value===null||!!value&&typeof value==="object"&&!Array.isArray(value);
  if(name==="ValueMultiSelect"&&key==="value")return objects;
  if(key==="options"&&["Select","MultiSelect"].includes(name))return objects&&value.every(v=>keys(v,["id","label","disabled","group","description","icon"])&&id(v)&&typeof v.label==="string"&&optionalBool(v,"disabled")&&["group","description","icon"].every(k=>optionalString(v,k)))&&new Set(value.map(v=>v.id)).size===value.length;
  if(key==="options"&&["CheckboxGroup","SelectionList","MultiToggle"].includes(name))return objects&&value.every(v=>keys(v,["id","label","disabled","description","icon"])&&typeof v.id==="string"&&!!v.id&&typeof v.label==="string"&&optionalBool(v,"disabled")&&optionalString(v,"description")&&optionalString(v,"icon"))&&new Set(value.map(v=>v.id)).size===value.length;
  if (key === "options")
    return (
      objects &&
      value.every(
        (v) =>
          keys(v, ["id", "label", "disabled"]) &&
          typeof v.id === "string" &&
          !!v.id &&
          typeof v.label === "string" &&
          optionalBool(v, "disabled"),
      ) &&
      new Set(value.map((v) => v.id)).size === value.length
    );
  if(name==="Autocomplete"&&key==="suggestions")return objects&&value.every(v=>keys(v,["value","label","disabled","group","description","icon"])&&typeof v.value==="string"&&optionalBool(v,"disabled")&&["label","group","description","icon"].every(k=>optionalString(v,k)))&&new Set(value.map(v=>v.value)).size===value.length;
  if (key === "suggestions")
    return (
      objects &&
      value.every(
        (v) =>
          keys(v, ["value", "label", "disabled"]) &&
          typeof v.value === "string" &&
          optionalString(v, "label") &&
          optionalBool(v, "disabled"),
      )
    );
  if(key==="items"&&name==="Menu"){
    const branch=(nodes:unknown,depth:number):boolean=>Array.isArray(nodes)&&depth<12&&nodes.every(v=>!!v&&typeof v==="object"&&!Array.isArray(v)&&keys(v,["id","label","disabled","icon","children","kind","checked","group"])&&typeof v.id==="string"&&!!v.id&&typeof v.label==="string"&&optionalBool(v,"disabled")&&optionalBool(v,"checked")&&optionalString(v,"icon")&&optionalString(v,"group")&&(v.kind===undefined||["command","checkbox","radio","separator"].includes(v.kind as string))&&(v.children===undefined||branch(v.children,depth+1)))&&new Set(nodes.map(v=>v.id)).size===nodes.length;
    return branch(value,0);
  }
  if(key==="items"&&name==="Tabs")return objects&&value.every(v=>keys(v,["id","label","content","disabled","icon","tooltip","closable"])&&typeof v.label==="string"&&typeof v.content==="string"&&["id","icon","tooltip"].every(k=>optionalString(v,k))&&["disabled","closable"].every(k=>optionalBool(v,k)))&&new Set(value.filter(v=>v.id!==undefined).map(v=>v.id)).size===value.filter(v=>v.id!==undefined).length;
  if(key==="items"&&name==="Stepper")return objects&&value.every(v=>keys(v,["id","label","content","disabled","icon","tooltip","completed","optional","valid","pending","editable"])&&typeof v.label==="string"&&typeof v.content==="string"&&["id","icon","tooltip"].every(k=>optionalString(v,k))&&["disabled","completed","optional","valid","pending","editable"].every(k=>optionalBool(v,k)))&&new Set(value.filter(v=>v.id!==undefined).map(v=>v.id)).size===value.filter(v=>v.id!==undefined).length;
  if (key === "items")
    return (
      objects &&
      value.every(
        (v) =>
          typeof v.label === "string" &&
          optionalString(v, "icon") &&
          optionalString(v, "tooltip") &&
          (name === "Breadcrumb"
            ? keys(v, ["label", "href", "icon", "tooltip"]) &&
              optionalString(v, "href")
            : keys(v, ["label", "content", "disabled", "icon", "tooltip"]) &&
              typeof v.content === "string" &&
              optionalBool(v, "disabled")),
      )
    );
  return false;
}

export type FieldGroup =
  "Content" | "Appearance" | "Validation" | "Help & accessibility" | "Advanced";
export const fieldGroups: FieldGroup[] = [
  "Content",
  "Appearance",
  "Validation",
  "Help & accessibility",
  "Advanced",
];
export function groupFor(key: string): FieldGroup {
  if (
    /^(label|value|checked|indeterminate|placeholder|options|suggestions|items|columns|rows|title|heading|description|message|caption|content|text|trigger|actionLabel|confirmLabel|cancelLabel|emptyText|loadingText|clearText)$/.test(
      key,
    )
  )
    return "Content";
  if (
    /^(required|invalid|forceInvalid|errorText|errorIcon|validationMode|validationMessages|submitted|pending|pendingText|minimum|maximum|minLength|minSelected|maxSelected|maxTags|maxTagLength|duplicateMessage|limitMessage|lengthMessage|limit|nativePattern|precision|step|format|disabled|readonly|readOnly)$/.test(
      key,
    )
  )
    return "Validation";
  if (/^(aria|hint|help|tooltip|warning|vqTooltip)/i.test(key))
    return "Help & accessibility";
  if (
    /(?:Color|Radius|Width|Height|Icon|Gap|Class|Style|Size|Position)$/.test(
      key,
    ) ||
    /^(density|appearance|tone|radius|width|height|variant|shape|size|align|orientation|severity|side|fullWidth)$/.test(
      key,
    )
  )
    return "Appearance";
  return "Advanced";
}
const labels: Record<string, string> = {
  value: "Value",
  label: "Field label",
  ariaLabel: "Accessible name",
  checked: "Selected",
  placeholder: "Placeholder",
  helpText: "Help text",
  tooltip: "Tooltip description",
  helpIcon: "Help icon",
  helpPosition: "Help tooltip placement",
  errorIcon: "Error icon",
  position: "Preferred placement",
  hint: "Hint below field",
  required: "Required",
  maxTags: "Maximum number of tags",
  minSelected: "Minimum selected options",
  maxSelected: "Maximum selected options",
  selectAll: "Show select-all control",
  selectionInstructions: "Accessible selection instructions",
  maxTagLength: "Maximum characters per tag",
  separator: "Additional commit key",
  side: "Drawer side (logical)",
  fullWidth: "Stretch to full width",
  validationMode: "When to show errors",
  submitted: "Form submitted (external)",
  pending: "Pending operation",
  pendingText: "Pending message",
  validationMessages: "Per-error messages",
  errorText: "Error message override",
  warningText: "Warning message",
  warningIcon: "Warning icon",
  prefixIcon: "Leading icon",
  suffixIcon: "Trailing icon",
  accentColor: "Accent color",
  invalid: "External invalid state",
  forceInvalid: "Force invalid state",
  radius: "Corner radius",
  minLength: "Minimum length",
  limit: "Maximum length",
  nativePattern: "Allowed pattern",
  readonly: "Read only",
  readOnly: "Read only (camel-case)",
  vqTooltip: "Tooltip description",
  vqTooltipPosition: "Tooltip placement",
};
export const friendlyName = (key: string) =>
  labels[key] ??
  key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/^./, (c) => c.toUpperCase());
const fieldDescriptions: Record<string, string> = {
  allowClear: "Allow the user to clear the rating. If off, Home and decrement keys stop at one star (0.5 with half stars), or leave an externally unrated zero unchanged, and repeated clicks, Delete and Backspace cannot clear. External resets to zero remain allowed.",
  files:"File metadata only. Actual files selected in the preview remain local and are never embedded in generated code. Editing matching metadata preserves the native File.",
  maxSizeBytes:"Maximum bytes per file. Reset for no limit.",
  maxCount:"Maximum file count. Reset for no limit.",
  targetKeys:"IDs in the target pane. Unknown IDs are retained for asynchronously supplied items.",
  selectedKeys:"Checked item IDs in either pane, including items hidden by filtering.",
  closeOnOutside: "Dismiss when the pointer is pressed outside the layer.",
  closeOnFocusOut: "Dismiss when keyboard focus leaves the trigger and panel.",
  closeOnConfirm: "Close after confirmation. Turn off for caller-managed asynchronous work and bind visible and pending.",
  minSelected: "Minimum distinct selections required; the form reports a minimum error if fewer are selected.",
  maxSelected: "Maximum distinct selections; additional options become disabled at the cap while selected values remain removable.",
  selectAll: "Selects enabled choices in order up to the cap. Unavailable or disabled selected IDs are never removed by this action.",
  label: "Visible text. Optional if the control has an accessible name.",
  value:
    "Starting model value. It also updates when you interact with the preview.",
  tooltip: "Text shown on hover, focus or tap using the trailing help button.",
  helpText: "Alternate help message; takes precedence over tooltip text.",
  helpIcon: "Trailing help icon inside the field. Default ⓘ renders a standard circle-info SVG; other strings are literal. An empty string hides the button but keeps its accessible description.",
  helpPosition: "Preferred tooltip side. Left/right are physical; start/end follow reading direction. Placement falls back if space is limited.",
  errorIcon: "Decorative circle-alert SVG for the legacy default !. Other strings render literally; empty hides the icon but retains the error message and invalid state.",
  warningIcon: "Decorative warning triangle SVG for the legacy default ⚠. Other strings render literally; empty hides the icon. Errors take priority; warning text remains below.",
  hint: "Persistent context beneath the control; replaced by an error when invalid.",
  validationMode:
    "Input: after editing, blur or submit; malformed nonempty direct email literals also show immediately. Touched: after blur or submit. Submit: only after submit. Always: even for initial invalid values. None: hide built-in messages.",
  submitted:
    "Explicit submit state for app-managed forms; classic form directives are observed automatically.",
  pending:
    "External pending activity. Form controls stay editable; native modal layers and Popconfirm prevent repeat confirmation or accidental dismissal.",
  pendingText:
    "Announced while validation is in progress. Leave blank to hide the text, while retaining the busy state.",
  validationMessages:
    "Enter a translated or application-specific message for each validation rule. Leave blank to use the built-in message.",
  errorText: "Override the displayed message when validation fails.",
  required: "Make an empty value invalid. Optional by default.",
  disabled: "Disable editing and intrinsic validation.",
  readonly: "Prevent editing without removing the current value.",
  prefixIcon: "Place a glyph before the value.",
  suffixIcon: "Place a glyph after the value.",
  ariaLabel:
    "Give the control an accessible name, especially when the visible label is hidden.",
  nativePattern: "Full-value regular-expression pattern (not JavaScript code).",
  options: "List of id, label and optional disabled fields.",
  maxTags: "Maximum number of tags. Omit for no limit.",
  maxTagLength: "Maximum character count per tag. Omit for no limit.",
  separator: "Additional key that commits a tag; clear to use Enter only.",
  side: "Logical start or end. Respects writing direction.",
  density:
    "Compact, regular or large desktop control sizes. Touch targets stay accessible.",
};
export const fieldDescription = (key: string) => fieldDescriptions[key] ?? "";

// Real invalid model examples. The invalid values are copied with exactly the
// constraints that explain them. Password uses an empty required value only.
export const invalidExamples: Record<string, Inputs> = {
  Input: { required: true, value: "" },
  Select: { required: true, value: "" },
  ValueSelect:{required:true,value:null},ValueMultiSelect:{required:true,value:[]},
  MultiSelect: { required: true, value: [] },
  Radio: { required: true, value: "" },
  Switch: { required: true, checked: false },
  Checkbox: { required: true, checked: false },
  CheckboxGroup: {required:true,value:[]},
  Textarea: { required: true, value: "" },
  Number: { maximum: 10, value: 11 },
  Rate: {required:true,value:0},
  Slider: { maximum: 100, value: 101 },
  RangeSlider: { maximum:100,value:[80,20] },
  Date: { required: true, value: "" },
  Time: { required: true, value: "" },
  Color: { value: "not a color" },
  Password: { required: true },
  Otp:{required:true},
  Email: { value: "test" },
  Search: { required: true, value: "" },
  Tel: { required: true, value: "" },
  Url: { value: "not a url" },
  Month: { required: true, value: "" },
  Autocomplete: { required: true, value: "" },
  Segmented: {required:true,value:""},
  Chips: {required:true,value:[]},
  TreeSelect: {required:true,value:[]},
  DateRange:{required:true,value:["",""]},
  TimeRange:{required:true,value:["",""]},
  SelectionList:{required:true,value:[]},
  MultiToggle:{required:true,value:[]},
  Mention:{required:true,value:""},
  Cascader:{required:true,value:[]},
  FormField:{required:true},
};
