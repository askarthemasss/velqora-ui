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
injector.destroy();
assert.equal(count, 18);
console.log(count, "CVA contracts passed");
