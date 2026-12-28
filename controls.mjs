import "@angular/compiler";
import {
  createEnvironmentInjector,
  runInInjectionContext,
} from "@angular/core";
import * as ui from "./dist/ui/fesm2022/velqora-ui.mjs";
import assert from "node:assert/strict";
const injector = createEnvironmentInjector([]);
let count = 0;
for (const Component of Object.values(ui)) {
  if (!(Component.prototype instanceof ui.VqControl)) continue;
  const c = runInInjectionContext(injector, () => new Component());
  const changes = [];
  let touched = 0;
  c.registerOnChange((x) => changes.push(x));
  c.registerOnTouched(() => touched++);
  const sample = c.checked
    ? true
    : Component === ui.VqMultiSelect
      ? ["dev"]
      : [ui.VqSlider, ui.VqNumber].includes(Component)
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
injector.destroy();
assert.equal(count, 18);
console.log(count, "CVA contracts passed");
