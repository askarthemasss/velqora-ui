# Velqora driver-neutral testing harness

Public VqHarnessLoader provides stable role/semantic-based Field, Button,
Choice, custom Picker, native Dialog, Tabs, Tree, Check, Range, Table, Overlay
and generic Role test helpers. It uses an explicit adapter instead of adding Angular
CDK or a browser driver to the production dependency graph. No CDK harness API
compatibility is claimed.

~~~ts
import { VqHarnessLoader, VqDomHarnessAdapter } from 'velqora-ui';

const loader = new VqHarnessLoader(fixture.nativeElement,
  new VqDomHarnessAdapter(async () => { fixture.detectChanges(); await fixture.whenStable(); }));
const field = await loader.field('vq-email[data-testid=email]');
await field.setValue('team@example.org');
expect(await field.value()).toBe('team@example.org');
expect(await field.errors()).toEqual([]);
~~~

The DOM adapter dispatches normal local native input events. It is a unit-test
adapter, not trusted browser keyboard automation; it deliberately does not
implement press(). For actual Playwright/WebDriver/other E2E interaction,
implement VqHarnessAdapter with its real selectors, clicks, focus, fill and
press operations, and await the framework's stability. Do not use arbitrary
first-editor matching for composite ranges or radio/checkbox groups.

The included regression creates a separate driver adapter and exercises the
actual Velqora consumer in Chromium. Native OS picker internals are not emulated; a browser driver is required for keyboard/overlay behavior. Remaining component-specific harnesses and
CDK-compatible adapters are tracked in issue #106.

## Composite and semantic operations

~~~ts
const choice = await loader.choice('vq-select[data-testid=office]');
await choice.open();
// options() reports both visible text and accessible name; choose() uses the latter.
await choice.choose('Alpha, Primary office');
const tabs = await loader.tabs('vq-tabs[data-testid=settings]');
await tabs.select('Permissions');
const table = await loader.table('vq-table[data-testid=orders]');
await table.sort('Order date');
const check = await loader.checkboxes('vq-selection-list[data-testid=access]');
await check.toggle('Admin');
const overlay = await loader.overlay('vq-overlay[data-testid=details]');
await overlay.open();
expect(await overlay.panelText()).toContain('Details');
// Explicit roles and common native equivalents work for caller-owned content.
const region = await loader.roles('[data-testid=workspace]');
await region.clickRole('button', 'Save');
~~~

Use a driver adapter's optional accessibleName operation for the driver's real
name computation. The DOM adapter resolves direct aria-labelledby, aria-label,
native labels, or visible text; it is not a complete accessible-name algorithm.
Nested Dialog helpers scope to the component's own direct native dialog, not a
projected child dialog. Composite APIs use exact names and fail on ambiguity.
Table rows() returns mounted rows (virtual rows outside the window are not
represented as DOM), and dimensions() reports explicit ARIA counts when supplied.
Named range helpers act only on native range thumbs; paired date/time editors
use individual field/picker harnesses. Overlay helpers cover the built-in trigger;
for external anchor or controlled owner policies, drive the actual owner trigger
and linked public ARIA panel through the adapter.
