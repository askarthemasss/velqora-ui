# Enterprise component parity: evidence and roadmap

Baseline: 0.3.8, merged main `12eaf4fc2f09361988eeaf819a220fbcd104522b`.
Reference: [Angular Material 22.3.6](https://github.com/angular/components/tree/v22.3.6/src/material), [CDK](https://github.com/angular/components/tree/v22.3.6/src/cdk), [NG-ZORRO 22.3.0](https://github.com/NG-ZORRO/ng-zorro-antd/tree/22.3.0/components). [REA](https://github.com/morluto/rea) informed the evidence-first process: public source, actual behavior, failing regression, correction, independent consumer check, explicit limitations. No upstream source copied verbatim; no REA installation required.

The goal is professional behavior and broad useful coverage, not a claim of API-by-API replacement. Each feature needs a typed public API, standalone usage, relevant Angular forms where it is a value control, keyboard/focus behavior, localization/RTL, responsive/touch density, light/dark, copyable code that compiles and mounts, and explicit limitations. Never treat a build alone as proof of the user flow.

## Verified 0.3.8 defects

- [#83](https://github.com/askarthemasss/velqora-ui/issues/83): tooltip component only top/bottom; directive lacks physical left/right. Test actual positioning/fallback, six physical/logical options.
- [#84](https://github.com/askarthemasss/velqora-ui/issues/84): feedback affordances below control, no error icon inside. Test containment and no overlap with native/custom suffix, clear, date, password, etc. Native small selection glyphs use adjacent visual row.
- [#85](https://github.com/askarthemasss/velqora-ui/issues/85): live Studio direct typing and Value editor disagree; generated literal malformed value remains quiet. Test both real paths plus mounted code; preserve empty pristine/explicit timing.
- [#86](https://github.com/askarthemasss/velqora-ui/issues/86): composite required semantics.
- [#87](https://github.com/askarthemasss/velqora-ui/issues/87): stale static component count.
- [#95](https://github.com/askarthemasss/velqora-ui/issues/95): version marker; npm 0.3.8 verified published 2026-12-31 23:20:14 UTC, matching immutable archive.

## Existing identities (baseline) and gaps

| Baseline identity | Remaining feature work |
|---|---|
| Input | Projected affixes, configurable clear, native attributes and cursor controls |
| Select | Typed values/comparator, grouping, templates, controlled visibility, external data, virtualization |
| MultiSelect | Maximum count, tags vs restricted options, grouping, remote and overflow summary |
| Radio | Unique default groups, richer options |
| Switch | Busy guard, checked/unchecked labels/icons |
| Checkbox | Group/select-all/mixed state |
| Textarea | Autosize and character counter/native wrap |
| Number | Formatter/parser, step controls, locale-safe formatting |
| Slider | Dual range, marks, vertical, tooltip |
| Date | Range, date-disabled predicate beyond bounds, calendar modes/templates, locale week |
| Time | 12/24-hour, independent steps, disabled times, confirm/open model |
| Color | Editable text/palette/swatches, RGB/HSV/alpha |
| Password | Opt-in strength guidance, explicit rules, protect sample values |
| Email | Optional stricter policy separate from Angular-compatible syntax; do not equate syntax with deliverability |
| Search | Submit/async loading/debounce hooks |
| Tel | Searchable country metadata and caller-owned numbering policy |
| Url | Explicit allowed schemes and hostname policy |
| Month | Accessible month/year grid for nonnative browsers |
| Autocomplete | Typed suggestions, external stale-result handling, grouping/templates, require-selection mode |
| Segmented | Rich custom options and vertical orientation |
| Chips | Paste tokenization, configurable separators, optional autocomplete/editing |
| Button | Semantic link/button forms, group, duplicate-activation guard |
| Accordion | Projected header/actions, group policy, lazy content |
| Dialog | Controlled/programmatic open, async confirm, context data and focus |
| Drawer | Controlled open, persistent/nonmodal and top/bottom variants |
| Menu | Nested submenu/group/separator/check/radio and separate navigation mode |
| Pagination | External total and controlled page, simple/jump modes |
| Breadcrumb | Responsive overflow and separator |
| Tabs | Dynamic tabs, lazy/closable, overflow and focused/selected distinction |
| Stepper | Completion/error/optional, explicit validation and orientation |
| Tooltip / directive | Delays, trigger/visibility and directional geometry |
| Table | Typed column config, external filtering/sort/page, controlled selection, expansion, virtualization |
| Card | Header/footer/media/action slots |
| Badge | Count cap, dot/offset and hide zero |
| Alert | Description/actions, banner and live region policy |
| Progress | Indeterminate/circle/segments, custom value text |
| Meter | Threshold labels, configurable colors and normalization |
| Spinner | Delayed busy wrapper and feedback |
| Divider | Label and semantic orientation |
| Kbd | Chords and accessible/platform names |
| SnackBar | Service-backed queue, pause/replacement/action lifecycle |
| Skeleton | Structured and decorative loading composition |
| Empty | Error vs empty state, template, retry |

Material's 35 component families are accounted for: all listed existing families or equivalent (button toggle→Segmented, slide toggle→Switch, expansion→Accordion, sort→Table, form field→embedded field system, paginator→Pagination, progress spinner→Spinner) except bottom-sheet, grid-list, icon, list, toolbar, tree and persistent sidenav. The reference inventory included 24 CDK modules and eight ARIA patterns. Use native semantics when a separate wrapper has no user benefit; don't promise CDK implementation compatibility.

NG-ZORRO missing and partial clusters tracked:
- [#88 Tree](https://github.com/askarthemasss/velqora-ui/issues/88): Tree foundation, TreeSelect, Cascader, cascaded selection, virtual tree, drag/drop.
- [#89 Display](https://github.com/askarthemasss/velqora-ui/issues/89): Avatar/AvatarGroup, List, Descriptions; further rich templates and virtual/infinite list.
- [#90 Overlay](https://github.com/askarthemasss/velqora-ui/issues/90): Popover, Popconfirm, nested Menu, controlled Dialog/Drawer, BottomSheet, service-backed Message/Notification. Actual focus and stacking tests are mandatory.
- [#91 Form/choice](https://github.com/askarthemasss/velqora-ui/issues/91): CheckboxGroup, typed and grouped Select/Autocomplete/Tags, form layout, Mention, Rate, optional fields, validation and composition.
- [#92 Calendar/date](https://github.com/askarthemasss/velqora-ui/issues/92): standalone Calendar, range picker, custom date/time policy and locale.
- [#93 Data operations](https://github.com/askarthemasss/velqora-ui/issues/93): Table server-side state and virtualization, pagination, Upload (caller-owned transport), Transfer.
- [#94 Layout/navigation/utilities](https://github.com/askarthemasss/velqora-ui/issues/94): Grid, Layout, Toolbar/PageHeader, Flex/Space, Icon, Splitter/Resizable, Anchor/Affix, FloatButton, Statistic, Tag, Timeline, Result, Image, Carousel; elective Typography, Comment, Watermark, CheckList, HashCode, QRCode, CronExpression, CodeEditor and Graph require user benefit and reviewed dependencies.

This is a grouped backlog, not an exact one-to-one API ledger or proof of parity with every undocumented/experimental upstream export. Current implementation status is recorded separately in release notes and actual public exports. Mark individual capabilities implemented only after source and browser checks; retain open issues until acceptance.

## Acceptance rubric

Record exact commit and browser version. Reproduce in the same actual interaction the user reported, add keyboard/pointer tests across 320/390/768/1024/1440/1920 where relevant, validate viewport edges, focus/RTL and native-vs-custom controls. For data controls test immutable state replacement, disabled/loading/empty/error, invalid/valid/reset, stale async and all supported binding modes. For overlay behavior test escape and focus restoration, top layer/scroll and geometry. Generated examples must be copied, compiled and mounted independently. Registry and archival integrity require existing release workflow; preserve older archives. Test Firefox/Safari/actual AT separately when available; Chromium and automated ARIA checks do not establish that coverage.

## Candidate implementation ledger

This unpublished candidate contains 66 generated public component/directive identities. The following additive families are implemented; broader feature variants listed above remain tracked.

- Responsive Grid and GridItem, Toolbar, PageHeader and persistent responsive Layout with application-owned navigation.
- Calendar supports a standalone accessible ISO date grid with single/range selection and configurable date constraints.
- Popover and Popconfirm provide anchored contextual content and confirmation with keyboard, pending-state and focus handling.
- Rate supports whole/half values and Angular Forms; Statistic, Tag, Timeline and Result provide semantic data and feedback primitives.
- TreeSelect offers hierarchical single/multiple selection, search, lazy children and Angular Forms; cascade and virtualization remain deferred.
- Upload uses native file selection and caller-owned transport; Transfer provides controlled keys, filtering and accessible movement. No network transfer is implicit.
- Dialog and Drawer gain controlled visibility and explicit confirmation/pending guards; BottomSheet provides a bottom-anchored modal with native focus lifecycle.

The user-reported inline error, duplicate affordance, direct email validation and six-direction tooltip cases have dedicated regression tests. This ledger is not a claim of 100% Material/NG-ZORRO API parity. Browser matrix currently uses Chromium; other engines and real assistive technology must be verified separately.

## Independently reviewed follow-up: choices and remaining gaps

Review baseline: exact 0.3.9 candidate `6d751c2`. Compare the official
[Angular ARIA select](https://angular.dev/guide/aria/select),
[Angular Material checkbox](https://material.angular.dev/components/checkbox/overview),
and [NG-ZORRO checkbox group](https://ng.ant.design/components/checkbox/en)
behavior, not implementation internals. A follow-up is a release candidate
only after all review and package checks; this ledger does not announce publication.

| Capability | Follow-up evidence / remaining work |
|---|---|
| Select / MultiSelect | Closed combobox role, required state, external label plus actual selection summary, and existing keyboard/focus operation verified. Chromium does not expose its select-only button combobox's DOM readonly property in the CDP AX results; actual readonly behavior and focus were tested, manual AT certification is outstanding. |
| Date / Time | Precise malformed draft validation is retained when Signal Forms forwards the validator kind without its message. Local and app/schema error precedence, interaction visibility modes, preserved committed values and correction were verified. |
| TreeSelect | Signal Forms pristine/reset timing, explicit external errors, closed combobox semantics and dialog popup keyboard operation verified. Broader hierarchy performance and cascaded selection remain tracked. |
| CheckboxGroup | Native fieldset, explicit selection instructions, individual and mixed select-all checkboxes, required/min/max counts, disabled/unavailable selection preservation, direct/legacy/Signal forms, reset and synchronous CVA rollback verified in six Chromium viewport/theme contexts. A fieldset describes group requirements rather than applying required to each checkbox. |
| MultiSelect Clear | Open behavior-contract gap: individually disabled selected chips cannot be removed, yet global Clear may remove them. Define retained disabled and unavailable-key behavior, test controlled models and document any migration before changing existing semantics. |
| Enterprise data and overlay foundations | Server-side table totals/filter/sort, controlled external data, virtualization, nested menus, services and typed comparators remain priorities after current acceptance. |

CheckboxGroup now covers the grouped-checkbox use case that was missing from
the baseline checkbox family. This is additive, not complete Material,
NG-ZORRO, CDK or ARIA API parity. Browser evidence is Chromium; Safari,
Firefox, manual assistive-technology and SSR/hydration acceptance remain
separate tasks.

## January 1 second-pass review (PR #97 baseline a5409d1)

This is a **local implementation branch**, not a merged/published release.
The independent reviewer compared every documented family (35 Material, 24
CDK modules, 77 NG-ZORRO families) and recorded exact family status in
[#114](https://github.com/askarthemasss/velqora-ui/issues/114). Original source
and public APIs are used as behavioral references; no proprietary
implementation copied. The actual independent consumer/browser regressions
were performed on the named exact commits, not inferred from CI.

| Issue | Scope implemented and verified | Explicit remaining scope |
|---|---|---|
| #91 / #109 | MultiSelect protected disabled and off-page values, opt-in removal and semantic CVA rollback; reviewer independently verified. | Typed comparators, groups/templates, additional async/search and virtualization behaviors. |
| #93 | External table sorting/page/filter query ownership, loading, stable page selection and invalid-page notification; independent 320/1280 verification. | Column/row virtual rendering and rich typed column configuration. |
| #98 | RTL default pagination glyphs, custom user glyphs untouched, keyboard and models independently verified. | No additional scope in this defect. |
| #110 | Real label-for/id for Password, Search, Tel, Select, MultiSelect, Date and Time; focus and accessible summary independently tested. | No additional scope in this defect. |
| #94 | Public typed Icon registry, original inline SVG, safe currentColor, decorative/named, optional RTL and no external fetch. Independent strict AOT/forced colors/touch passed. | Full utility cluster (Splitter/Resizable, Anchor/Affix, FloatButton, Image, Carousel etc.) remains. |
| #115 / #116 | TreeSelect actual form submission policy and protected selection/mode change; direct, Reactive and template-driven independently tested. | Tree cascade/virtualization in #88 remains. |
| #105 | Public FormField native/reactive/signal state and caller-owned manual editor, proper ARIA descriptions and input state; independent strict AOT and real 320/1280 verified. | Material exact API compatibility not claimed; projected custom controls retain responsibility for their own disabled/readonly semantics. |
| #104 | Public standalone Sort, shared Table algorithm and exclusive aria-sort/announcement; independent narrow and desktop keyboard/forced-colors verified. | More complex multi-column ordering is not included. |
| #117 | Coarse pointer docs targets 44×44; independent 70 routes, 1,296 targets passed. | Continue route gate as catalog expands. |
| #118 | Modal pending method=dialog/formmethod bypass blocked across Dialog/Drawer/BottomSheet; ordinary submit preserved. Independent six flows pass. | External caller-initiated close remains explicitly allowed. |
| #103 | Linear/circular, buffer/query/indeterminate, bounded value/ARIA and reduced motion; independent four browser contexts pass. | No exact Material implementation compatibility claim. |
| #101 | Dual-thumb numeric RangeSlider, direct + Angular typed bindings, semantic tuple rollback, actual pointer drag and RTL keyboard, half-step validated independently. | Vertical mode, marks and custom formatter are still open. |
| #100 | Per-step validity, pending, optional, completion and editable metadata; vertical keyboard navigation; local 3 viewport tests passed; independent review pending. | Dynamic external form-control status remains explicit caller binding; no Material API drop-in. |
| #99 | Anchored count/dot, cap/hide zero, logical position and layout/contrast verified. | Explicit projected anchor accessible-describedby follow-up under verification. |
| #114 | All reference families have a recorded coverage status, with exact issue links and known gaps. | The inventory is **not** full feature parity. Remaining open #88–94, #102, #106–108, #111–113 and their scoped gaps continue to be implementation work. |

A separate new permanent gate checks every generated catalog name for a
real CSS part/token entry, actual mounted Studio component and nonempty
copy markup at 390 and 1280 pixels, and fails on caught Angular console errors
as well as uncaught browser exceptions. The first 71-route sweep passed all
142 navigations. Independent clipboard HTML/standalone TS compilation and
mounting verified the four new families Icon, FormField, Sort, RangeSlider
at 320/1280. A full serial copy sweep is part of final acceptance.

### Subsequent exact-head second-pass results

| Issue | Independently verified capability | Remaining scope |
|---|---|---|
| #99 | d19d4bf: explicit projected anchor, owned dynamic ARIA token, cleanup/hide, intrinsic geometry, count and contrast. | Further badge customization beyond scoped count/dot is optional. |
| #100 | e19c31a: prior step revalidation invalid/pending now blocks finish; optional, reset and real keyboard verified. | Caller binds reactive validation/pending; no implicit FormGroup creation. |
| #92 | 2acacd4: public DateRange and TimeRange, paired real local pickers, year-boundary/timezone and ordering, open-ended/overnight policy, bound/required semantics, stale drafts and CVA rollback. | Single integrated range calendar and richer date/time policy/templates. |
| #102 | 4595cd6: public selection list and multi-toggle, actual native choice/description/icon semantics, protected IDs, 44px targets, contrast, all Angular modes. | Further typed comparison, single-selection list API and rich projected row templates. |
| #108 | 7e964a2: keyed tabs retain actual manual mouse/keyboard DOM focus after reordering/removal, owned close event and active fallback. | Explicit persistent-panel content strategy, scroll overflow and async close policy refinement. |
| #107 | 2fd5c35: scoped FIFO notice service, bounded queue, one host, exactly-once action/dismiss/cancel results, focus restoration, local provider independence. | Rich notification rendering, dedup/priorities and replacement policies. |
| #111 | a50769d: native single OTP editor, physical middle slot click, leading zero/paste, uppercase, mask, code excluded from Studio clipboard, dynamic length and forms. | OS autofill and real assistive technology certification remain separate. |
| #106 | efd74ed: driver-neutral field/choice/picker/modal/button harnesses, DOM unit adapter + real Playwright driver, explicit duplicate handling, independent testing. | Add all other component-specific harnesses and CDK adapters; no compatibility claim. |
| #94 | c87b6a2: native anchor/button, safe URI and blocked href, honest registry icons/FAB, shared tooltip, submit/reset and projected content; 3f6d48c Studio click guard. | Other layout/utilities and full Material button API remain. |
| #90 | 352f70f: recursive drill-down menu, nested keyboard RTL, path/check/radio events, separators, one-level Escape/Tab and disabled behavior. | Desktop side-by-side cascade geometry, complex menu item templates, broader portal and dialog/menu policies. |
| #88 | 0236cde: public ordered-path Cascader, lazy caller-owned requests, semantic branch options, disabled, logical forward/back, dynamic branch removal and required forms. | Search/group behavior and desktop simultaneous column mode; Tree cascade/virtual integration remains. |
| #112 | 28cdf09: public caller-owned anchored nonmodal Overlay, projected/template content, stable panel ID, native top layer, external anchor scroll-follow/geometry, focus and one-level Escape, independently tested. | Modal/native focus scope beyond existing Dialog, public portal/overlay adapters, animation variants. |
| #113 | 5c46483: public fixed-row VirtualList bounded ≤13 DOM at 10k, actual keyboard/disabled and manual scroll active descendant, scroll anchor and keyboard ReorderList with stable focus/disabled barriers. | Variable-height virtualization, physical drag/drop, nested lists and integration into Table/Tree. |

All evidence above is from local tested candidates; no new package was
published and previous release archives remain immutable. At 5c46483 the
independent browser sweep covered all 81 actual Studio routes with no Angular
console or uncaught runtime errors. It measured 1,507 scoped touch targets
at true 390px, all at least 44×44. Unedited clipboard TS for sixteen new
families was compiled and mounted independently at 320/1280; the complete
73-route serial copy sweep earlier mounted 125 examples. A final complete
serial sweep is required following remaining additions.

Current remaining work includes layout mode/resizing and sticky navigation,
complex data/choice/tree behavior, virtual/drag integration, rich overlay
templates, missing NG-ZORRO families and explicit browser/AT/SSR verification.
This ledger is deliberately not a claim of complete official API parity.
