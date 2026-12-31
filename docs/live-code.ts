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
  Input: { inputs: { label: "Project name", value: "Orbit" } },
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
  Checkbox: { inputs: { label: "Send receipt", checked: true } },
  Textarea: { inputs: { label: "Notes", value: "New release" } },
  Number: { inputs: { label: "Seats", value: 4 } },
  Slider: { inputs: { label: "Volume", value: 65 } },
  Date: { inputs: { label: "Start date", value: "2026-12-28" } },
  Time: { inputs: { label: "Start time", value: "09:30" } },
  Color: { inputs: { label: "Accent", value: "#6554ec" } },
  Password: { inputs: { label: "Password" } },
  Email: { inputs: { label: "Work email", value: "team@example.com" } },
  Search: { inputs: { label: "Search projects", value: "" } },
  Tel: { inputs: { label: "Phone", value: "+91" } },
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
// A few public aliases are not spelled as literal unions in the generated API.
const enums: Record<string, string[]> = {
  VqButtonShape: ["default", "pill", "square"],
  VqButtonSize: ["small", "medium", "large"],
  VqTabVariant: ["line", "pill"],
  VqSkeletonShape: ["text", "rect", "circle"],
  VqTooltipPosition: ["top", "bottom", "start", "end"],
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
  "ariaLabelledBy",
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
      (excluded.has(key) && !(key in seed)) ||
      (name === "Password" && key === "value")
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
    if (choices) {
      const defaultValue = /^["']([^"']*)["']/.exec(args)?.[1];
      fields.push({
        name: key,
        kind: "enum",
        initial: initial ?? defaultValue ?? choices[0],
        choices,
        required,
        model,
      });
      continue;
    }
    if (key === "step" && /"any"/.test(generic)) {
      fields.push({
        name: key,
        kind: "step",
        initial: initial ?? "any",
        required,
        model,
      });
      continue;
    }
    if (
      Array.isArray(initial) ||
      (initial !== null && typeof initial === "object")
    ) {
      fields.push({ name: key, kind: "json", initial, required, model });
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
        initial: initial ?? defaultBoolean === "true",
        required,
        model,
      });
    } else if (
      typeof initial === "number" ||
      defaultNumber !== undefined ||
      /^number(?:\s*\|\s*null)?$/.test(generic) ||
      (/^number\s*\|\s*string$/.test(generic) &&
        ["Number", "Slider"].includes(name))
    ) {
      fields.push({
        name: key,
        kind: "number",
        initial:
          initial ?? (defaultNumber === undefined ? 0 : Number(defaultNumber)),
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
      const fallback =
        key === "accentColor" || key === "tone"
          ? "#5745d6"
          : key === "radius"
            ? "10px"
            : key === "width"
              ? "100%"
              : key === "height"
                ? "40px"
                : "";
      fields.push({
        name: key,
        kind: "string",
        initial: initial ?? defaultString ?? fallback,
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
  return content !== undefined
    ? text + ">" + escapedAttribute(content) + "</" + tag + ">"
    : text + " />";
}
export function standaloneExample(
  name: string,
  markup: string,
  event?: string,
): string {
  // A TS string literal preserves HTML, backticks, interpolation escapes and
  // arbitrary user text without double-interpreting them as TS template syntax.
  return (
    "import { Component } from '@angular/core';\nimport { Vq" +
    name +
    " } from 'velqora-ui';\n\n@Component({\n  selector: 'app-example',\n  imports: [Vq" +
    name +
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
  if (key === "value" && name === "MultiSelect")
    return list && value.every((v) => typeof v === "string");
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
