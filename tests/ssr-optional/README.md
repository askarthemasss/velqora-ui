# Optional strict Angular SSR and hydration smoke

This standalone integration fixture is not part of the normal CI dependency graph; it does not add a runtime dependency. With a compatible Angular SSR installation already available on the machine, run:

```bash
SSR_NODE_MODULES=/path/to/existing/compatible/node_modules CHROME=/path/to/chromium bash scripts/test-ssr-optional.sh
```

The script creates an isolated temporary consumer, copies the current source, checks compatible versions of Angular platform-server/core/forms/compiler/platform-browser and Angular SSR, then builds a real prerendered Angular application and mounts it in Chromium at 320 and 1280 pixels. No package is installed, network request to a package registry made, archive modified or files changed in the source dependency roots. It compares original hydrated DOM node identities, checks server HTML hydration markers, and interacts with native fields, choices, initially open and closed overlays, a modal and keyboard virtual scrolling. The first independently verified run used Angular 22.3.4 and source `f479244`, with 21 component types, 27 hydration markers, and two successful browser contexts with no errors or hydration warnings. The checked-in optional runner was then executed successfully from source `ef2b1d0`, using matching Angular 22.3.4 and Angular SSR 22.3.2; the actual 320/1280 browsers had no errors or warnings. This is representative smoke coverage, not exhaustive SSR or manual assistive-technology certification. A permanent CI lane requires reviewed matching SSR development dependencies; see #106/#112.

Follow-up: the independent fixture was extended at `acd2cca` and `a2cf190` to verify server-rendered expanded Table detail IDs, generic object choice and initial controlled-open Date. Actual original native nodes remained identical after hydration; typed model changes, the date panel, linked table regions and previous workflows were exercised at both widths. This remains an optional representative scope.
