# Velqora driver-neutral testing harness

Public VqHarnessLoader provides stable role/semantic-based Field, Button
Choice, custom Picker and native Dialog test helpers. It uses an explicit adapter instead of adding Angular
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
