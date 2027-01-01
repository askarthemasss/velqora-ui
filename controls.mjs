import "@angular/compiler";
import {
  createEnvironmentInjector,
  runInInjectionContext,
  APP_ID, ElementRef,
} from "@angular/core";
import { DOCUMENT } from "@angular/common";
import * as ui from "./dist/ui/fesm2022/velqora-ui.mjs";
import assert from "node:assert/strict";
const injector = createEnvironmentInjector([]);
// Autocomplete allocates per-document accessible IDs in actual Angular apps.
// Provide the tokens in this DOM-free CVA harness; real DOM is tested separately.
const autocompleteInjector = createEnvironmentInjector([{provide:DOCUMENT,useValue:{}},{provide:APP_ID,useValue:"cva-test"},{provide:ElementRef,useValue:{nativeElement:{}}}], injector);
let count = 0;
for (const Component of Object.values(ui)) {
  if (!(Component.prototype instanceof ui.VqControl)) continue;
  const c = runInInjectionContext([ui.VqAutocomplete,ui.VqRate].includes(Component) ? autocompleteInjector : injector, () => new Component());
  const changes = [];
  let touched = 0;
  c.registerOnChange((x) => changes.push(x));
  c.registerOnTouched(() => touched++);
  const sample = c.checked
    ? true
    : [ui.VqMultiSelect,ui.VqChips,ui.VqCheckboxGroup].includes(Component)
      ? ["dev"]
      : [ui.VqSlider, ui.VqNumber,ui.VqRate].includes(Component)
        ? 5
        : "dev";
  c.writeValue(sample);
  assert.deepEqual(c.current(), sample);
  c.writeValue(null);
  assert.equal(c.current(), null);
  c.setDisabledState(true);
  c.commit(sample);
  assert.equal(changes.length, 0);
  c.setDisabledState(false);
  c.commit(sample);
  assert.deepEqual(changes, [sample]);
  c.blur();
  assert.equal(touched, 1);
  count++;
}
const create = (Component) =>
  runInInjectionContext(injector, () => new Component());
const multi = create(ui.VqMultiSelect);
multi.writeValue(["remote", "old"]);
multi.read({
  options: [{ value: "old" }, { value: "new" }],
  selectedOptions: [{ value: "new" }],
});
assert.deepEqual(multi.current(), ["remote", "new"]);
multi.clear();
assert.deepEqual(multi.current(), []);
// CVA-driven disabling must close a choice panel synchronously and emit
// exactly one matching close notification without requiring a view scheduler.
for (const Component of [ui.VqSelect, ui.VqMultiSelect]) {
  const control = create(Component);
  const transitions = [];
  control.expandedChange.subscribe(open => transitions.push(open));
  control.show({ contains() { return false; }, ownerDocument: {} });
  control.query.set("Beta");
  control.setDisabledState(true);
  assert.equal(control.expanded(), false);
  assert.equal(control.query(), "");
  assert.deepEqual(transitions, [true, false]);
  control.setDisabledState(false);
  assert.deepEqual(transitions, [true, false]);
}
const pager = create(ui.VqPagination);
pager.pages = () => 2;
pager.page.set(8);
assert.equal(pager.activePage(), 2);
pager.page.set(-1);
assert.equal(pager.activePage(), 1);
const radio = create(ui.VqRadio);
let blurs = 0;
radio.registerOnTouched(() => blurs++);
const inside = {};
const group = { contains: (node) => node === inside };
radio.leave({ relatedTarget: inside }, group);
assert.equal(blurs, 0);
radio.leave({ relatedTarget: null }, group);
assert.equal(blurs, 1);
const clock = create(ui.VqTime);
clock.minimum = () => "09:00:30";
clock.step = () => 60;
assert.equal(clock.allowed("09", "01"), false);
clock.step = () => 30;
assert.equal(clock.allowed("09", "01"), true);
// Exact synchronous regression: once the bound value reaches the component,
// an already queued stale Apply must never overwrite it.
const staleTrigger = { focus() { assert.fail("Stale Apply focused the trigger"); } };
for (const cva of [false, true]) {
  const pending = create(ui.VqTime);
  const commits = [];
  pending.registerOnChange(value => commits.push(value));
  const write = value => cva ? pending.writeValue(value) : pending.value.set(value);
  write("09:00");
  pending.open();
  pending.setHour("10");
  assert.equal(pending.selectedTime(), "10:00");
  write("12:00");
  assert.equal(pending.expanded(), false);
  pending.apply(staleTrigger);
  assert.equal(pending.current(), "12:00");
  assert.deepEqual(commits, []);
  if (cva) {
    pending.open();
    pending.setHour("10");
    pending.writeValue("12:00");
    pending.apply(staleTrigger);
    assert.equal(pending.current(), "12:00");
    assert.deepEqual(commits, []);
  }
}
autocompleteInjector.destroy();
injector.destroy();
assert.equal(count, 23);
console.log(count, "CVA contracts passed");
