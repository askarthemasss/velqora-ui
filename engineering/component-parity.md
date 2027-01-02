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

## January 1 third-pass implementation and remaining scope

**Candidate branch only; no GitHub issue closure, merge, publication or deployment.**
Independent reviewer verified exact snapshots listed below in real browser
consumers, rather than treating green compilation alone as interaction proof.
The final candidate is a separate 0.3.10 archive; the existing 0.3.9 bytes
are intentionally preserved. Read-only npm metadata verified 0.3.8 as latest,
with 0.3.9 and 0.3.10 absent.

| Issue | Completed and independently exercised at exact heads | Still partial / prerequisites |
|---|---|---|
| #83 | Six-direction physical/logical Tooltip/TooltipDirective placement and collision geometry; current final feedback suite reruns this. | Real native screen-reader/Safari/Firefox testing remains separate, not a defect closure claim. |
| #84 | Single trailing in-field error/warning/help affordance, visible descriptive message and vector geometry, including RTL. | Native AT/other engine certification remains separate. |
| #85 | Actual direct and configured malformed email, correction, generated literals and independently mounted copied examples; expanded genuine invalid/correction cases for new controls. | Exhaustive arbitrary application validation policy testing is caller-specific. |
| #86 | Programmatic required state on composite closed combobox/listbox, real native label and accessible selected summaries, Reactive/Signal/template-driven paths. | Native AT and more external application schemas separately. |
| #87 | Catalog-derived guide count, all generated identities and README directory links kept consistent. | The public deployed website changes only after separate approval. |
| #95 | Registry read-only verified latest 0.3.8; historical 0.3.9 archive remains unpublished; candidate 0.3.10 separate. | Staged publication, environment approval and npm 2FA are owner-controlled, not run. |
| #96 | Dedicated real focused Tooltip scroll-away/return, remains focused and exactly one visible tooltip on return; Escape regression verified. | Other browser/AT combinations not certified. |
| #88 | 0236cde Cascader ordered path/lazy RTL; 52308e2 Tree independent/cascade mixed state and protected keys; 4bd6e18 Tree fixed 10k virtualization; b4f540e TreeSelect full-source cascade across filtered display, virtual popup, protected ancestor/nonselectable/unknown IDs, CVA rollback. | Simultaneous desktop Cascader columns/remote search; variable-height tree and nested/cross-container tree drag remain separate. |
| #89 | Native Avatar/AvatarGroup, List, Descriptions from 0.3.9; public VirtualList fixed row foundation separately verified at 5c46483. | Rich projected/infinite variable-height List integration and complex display templates. |
| #90 | 352f70f recursive nested Menu drill-down with logical keyboard; existing Popover/Popconfirm/Dialog/Drawer/BottomSheet, pending modal bypass fixed 8fbd852. | Simultaneous desktop side-by-side cascading menus and richer item templates; full portal/adapter API not claimed. |
| #91 | 57b7dae grouped Select/MultiSelect, description/icon and noninteractive typed templates, external result query guards, duplicate-first and focused replacement; e19b6c5 strict optionally validated Autocomplete with accepted selection retained across remote eviction; 8430446 Mention with exact caret, async/loading, rollback and simulated IME; CheckboxGroup/Chips/Rate/selection variants verified separately. | Stable string IDs remain intentional. Arbitrary object comparator/typed value migration, complex tag editing/paste and application-owned same-query race handling are distinct design scope. |
| #92 | 2acacd4 paired local DateRange/TimeRange; f343056 shared optional transactional range calendar with endpoint predicate, explicit range predicate, locale week start, stale owner draft guard, exact rollback, Date disabledDate and Time hourStep/minuteStep/disabledTime and 12-hour dropdown labels. | Simultaneous dual-month range grid; week/quarter/comparison and arbitrary locale date-format adapters. Date predicate controls endpoints; caller supplies range predicate for interior restrictions. Subminute custom policies use truthful precise text entry, not an unfiltered slider. |
| #93 | 04c64a5 external page invalidation; 6b058b8 typed Table columns, value/comparator/template, hidden/searchable policy and sticky header; d88f239 fixed 10k row virtualization, page-local native ARIA, eligible full-page select-all and real focus on recycle/owner replacement. Existing Upload/Transfer caller-owned transport. | Variable-height/expanded row virtualization, multi-column sort, resize/reorder/sticky columns, and application-specific upload adapters. |
| #94 | 27ce355 safe Icon; c87b6a2 accessible button/link; e3dde8c FocusScope; 643548b Splitter; baca3b9 responsive side/over/push Layout; 764210f + 9f7aaec Anchor/Affix; aadb5cc FloatButton; 5171880 Carousel; ccd9d88 ImagePreview; 66d3dd0 Comment/CheckList/HashCode/Watermark; all independently exercised, including copy/scroll/touch where applicable. | QR encoding, cron expression editor, graph layout, code editor and experimental-image need vetted implementation/dependency design and explicit approval before downloading/installing. Current dependency set has Angular/RxJS, TypeScript and test/build tools, not vetted QR error correction, graph layout, cron-timezone parser or code editor. No fake placeholder or unsupported algorithm added; Flex/Space/Typography/Pipes map to semantic CSS/Angular built-ins until meaningful wrapper requirements. |
| #98 | 41dc0b1 RTL default pagination icons, custom glyphs preserved. | Scoped defect independently verified; no issue closure before merge. |
| #99 | d19d4bf anchored Badge count/dot, caller/owned dynamic ARIA tokens, intrinsic and logical geometry. | Full Material-specific registry/API compatibility not claimed. |
| #100 | e19c31a optional/required/completed/pending current step revalidation and keyboard/Finish guards. | Caller binds actual form status; no implicit FormGroup builder. |
| #101 | d698663 range slider ordered real thumbs; a50328d vertical real two-thumb mouse/touch, accessible formatter, custom marks and bounded ticks. | General arbitrary rich slider label template and variable precision/custom rendering remain separate. |
| #102 | 4595cd6 native SelectionList/MultiToggle with mixed/protected selection and native semantic descriptions. | Rich projected row templates and alternate single-selection list API. |
| #103 | 077412a linear/circular determinate, buffer/query and reduced-motion progress, honest ARIA. | No Material exact API claim. |
| #104 | 4aeea6f public Sort shared Table algorithm, keyboard/announcement and exclusive aria-sort. | Multi-key sorting remains separate. |
| #105 | 949eb87 projected native FormField, submitted validity, ownership and dynamic ARIA descriptions. | App-specific projected controls still own disabled/readonly semantics. |
| #106 | efd74ed driver-neutral Field/Choice/Picker/Dialog/Button harnesses and DOM adapter. | Per-component harnesses for remaining identities and CDK-specific fixture adapters. |
| #107 | 2fd5c35 scoped FIFO notification queue, host ownership, exact results, focus and provider isolation. | Rich notification templates, deduplication, grouping and priority/replacement policies. |
| #108 | 1292f81 + 06ddbe4 keyed persistent/inert panel native draft retention through actual reorder, scroll overflow and dynamic RTL, owner focus restoration. | Rich tab panel transitions and separate async-close policies. |
| #109 | 5c9bca5 MultiSelect semantic array rollback does not falsely commit. | Scoped defect verified. |
| #110 | 3114955 seven actual native labels/IDs and closed selection accessible name. | Scoped defect verified. |
| #111 | a50769d native OTP, leading zero, actual middle-cell caret, paste, dynamic length, rollback, visual mask and clipboard-safe Studio. | Real OS one-time-code autofill and native IME/AT verification. |
| #112 | 28cdf09 anchored nonmodal Overlay, top-layer, external anchor and stable ID, scroll-follow and nested Escape; e3dde8c FocusScope contains keyboard and restores focus. | Full public portal/adapters, global modal focus scope and SSR/native AT certification. |
| #113 | 5c46483 fixed 10k VirtualList and keyboard ReorderList; 3199c6c same-list captured pointer/touch, disabled barriers, cancellation including rendered owner replacement and actual proposal status. | Variable-height/nested/cross-container drag and automatic edge scrolling. |
| #114 | Complete official tagged family inventory (35 Material / 24 CDK / 77 NG-ZORRO) against actual exported components with scoped issue evidence. | Full upstream API/behavior parity is not established by family inventory or this candidate. |
| #115/#116 | 9ce3ec6 TreeSelect actual untouched form submit/reset plus protected disabled/unknown and single/multiple. | Scoped defects independently verified. |
| #117 | 6618aea real coarse-pointer docs target sizing and 8406b09 complete catalog metadata/console-aware route gate; later 93-route sweep measured 1,669 scoped targets without undersize. | Final candidate exact sweep repeated separately. |
| #118 | 8fbd852 actual native dialog-form pending guard across Dialog, Drawer and BottomSheet. | Scoped defect independently verified. |

The reference families are compared by useful public behaviors, not copied
implementation. All broad issues intentionally remain open until their exact
acceptance criteria are met and reviewed/merged. Firefox/Safari/iOS native date
pickers, VoiceOver/NVDA, real OS IME and SSR/hydration require environment and
manual testing; only available Chromium contexts are certified here.

### Final integration gate and corrected regressions

The broad integration pass discovered further genuine regressions rather than
silently accepting focused tests: `ea9c731` restores configured spacing inside
grouped Select and MultiSelect; `6263e1f` accepts Angular optional nullable
range/Cascader resets while required fields remain invalid and shared calendar
transactions can recover from null. Independently exercised actual native
validation, disabled/re-enabled ownership, touch, rollback and focus at
320/1280px LTR and RTL. `f609084` records a permanent actual Reactive Forms
reset/range regression. `f2cded3` aligns advanced examples and scoped CSS
classes; `e6711b2` exposes previously hidden TreeSelect/Mention form tabs and
real output. The gate now derives recipe and binding counts from the actual
catalog rather than assuming an old fixed component/recipe count.

Verified on the final source: 93 Studio pages, 375 maintained recipes and
160 real binding views (32 field families × five modes), 315 static Angular
examples compiled with strict AOT, 155 clipboard-generated samples compiled
and mounted in a genuine consumer, 33 genuine invalid recipes, 81 measured
light/dark text contrasts, 138 field/tooltip geometry cases, 1,709 scoped
coarse touch target measurements and 1,306 responsive Studio/theme/static
guide checks. Independent reviewer additionally repeated all new exact
behavioral fixtures and both newly exposed five-mode form workflows. Only
Chromium and the tested application policies are certified, not wholesale
official API parity. No issue has been closed, and no publish/deploy occurred.

The exact frozen-candidate serial gate passed all stages in two contiguous
segments: 4m24.089s through the original harness-adapter timing failure,
followed by three successful two-viewport reruns of the corrected semantic
harness waits (`e209fb4`) and the complete remaining serial suffix in
13m26.447s, exit 0. The application/library source and archive did not change
between those segments. All gate scripts were also run independently.
Combined measured serial runtime is approximately 18 minutes before
CI checkout/dependency setup/build/audit. The prior green #97 run
53122963004 had a 7m58s test stage and 8m40s full runner on the smaller
67-component catalog. The final workflow allows 25 minutes instead of 15
without removing, skipping or shortening any test. Actual hosted CI has
not run on this candidate yet.

## Open-issue follow-up after the green 0.3.10 snapshot

This pass starts from the exact previously green PR #97 tree, and keeps the
0.3.10 package bytes and all historical archives immutable. The following are
**local source changes, not released or deployed**. The scoped acceptance
criteria of all 35 still-open issues were revisited; the earlier table remains
historical evidence, not a statement that earlier gaps are still present.
No issue has been closed, merged, or published by this follow-up.

| Issue | New exact-source evidence | Remaining boundaries |
|---|---|---|
| #83, #112 | `8756877` intersects anchor with real overflow-ancestor clipping; independent scroll/resize-hide/recover, focus, Tooltip and Directive, 8 native/fallback contexts. `a1f4e7a` public Overlay fallback portals outside transformed ancestors, including actual native modal ownership, theme token snapshot, logical direction, projected action and destroy cleanup. `56aa8f2` keeps the popup role only on the real panel, not a closed host. | Public Overlay has a scoped fallback portal, not a universal CDK-style portal; internal picker and tooltip transformed no-Popover fallback or dynamic inherited theme while portaled are not certified. |
| #90 | `c2f7eab` adds genuine opt-in persistent nonmodal native Drawer (outside controls remain interactive; dynamic modal transition, pending guard and focus ownership verified). Existing defaults remain modal. | Side-by-side desktop submenu projection and additional contextual APIs are future expansion, not claimed. |
| #91 | `eb1152c` bounded autosize/count and explicit Search; `be2190f`/`989849c` atomic real clipboard paste/edit, rollback, suggestions; `ef2b1d0` owner-controlled choice opening and actual focus; `bd45b31` paired numeric formatter/parser preserving raw malformed draft and numeric/percent model; `e28271f` cap and accessible overflow; `a6ce6f5` explicit freeform MultiSelect tags with protected keys; `a2cf190` additive generic ValueSelect/ValueMultiSelect with original object models, first-wins comparator semantics, fresh-equivalent rollback, offpage retention, actual Reactive/Signal/direct and template-driven forms. | Caller supplies compareWith or compareProperty; same-query asynchronous response ordering is caller-owned. String-ID APIs remain compatible. Display templates retain the documented VqOptionContext, not an arbitrary typed-object rendering API. |
| #92 | `d4d2213` actual controlled single Date/Time and shared range popup, custom calendar cells, local leap day and America/Los_Angeles behavior, classic default, owner rejection, no focus stealing; prior range order/availability/rollback remains verified. | Native OS picker, full locale adapters, simultaneous dual month/week/quarter/comparison grids not claimed. |
| #93 | `acd2cca` keyed projected detail, stable native ARIA, focus recovery and explicit loading/server-error state. `77548c2` measured multi-pin sticky columns in both logical directions. `b39a771` fixed-width virtual columns plus 10,000 rows × 1,000 columns measured 55 mobile/110 desktop mounted cells, real deep scroll, native ARIA and focus/selection restoration. `56aa8f2` preserves stable accessible sort names. | Fixed virtualization explicitly incompatible with detail rows/pins where required; variable-height expansion, multi-key sort and application transport remain separate. |
| #94 | `68c8644` Flex/Space project real caller children with typed CSS direction, wrap, alignment, gap, and standalone Resizable genuinely previews/commits mouse/touch dimensions, cancels on owner replacement/Escape, uses logical keyboard/separator ARIA, and preserves owner sizes across responsive width constraints. Four independent actual contexts plus customizer copy/recipe checks. | Typography and Pipes use semantic HTML/CSS/Angular built-ins. QR encoding, graph layout, cron editor and code editor are distinct dependency/design work; no placeholder or unsupported algorithm. No new packages installed. |
| #102 | `433ace6`/`f479244` single, multiple, vertical and rich projected native selection rows, with native mode-change reconciliation, actual Angular forms/rollback and protected keys. | No claim of every upstream list option. |
| #106 | `6aadba6` optional reproducible real server prerender/hydration with compatible existing Angular dependencies. `2d9fe83` driver-neutral semantic named harnesses for fields/buttons/choice/picker/dialog/tabs/tree/check/range/table/overlay plus generic named roles. `56aa8f2` actual grouped choice semantics, nested owner dialog/table/tabs and stable sort independently tested. | Existing driver must await framework stability; generic DOM name approximation is not a screen reader. Per-component specialized helpers can grow; optional SSR representative scope only. A permanent dedicated CI SSR dependency set and native browser/AT testing remain separate. |
| #107 | `991ddea` actual nested native dialog-scoped notice queue, focus pause/resume and exact teardown/cancellation; previous queue service verified. | Priority, dedupe, grouping and rich templates are optional expansion not claimed. |
| #114 | Full official tagged family inventory still maps 35 Angular Material, 24 CDK directory families and 77 NG-ZORRO docs. This follow-up closes the explicitly scoped additions above in local source; new source has 98 real public component/directive identities (frozen 0.3.10 has 93). | Full exact parity with every upstream API, private feature or dependency-backed experimental component is not established by the inventory or by local tests. |

The previous scoped evidence remains current for #84, #85, #86, #87, #88,
#89, #95, #96, #98, #99, #100, #101, #103, #104, #105, #108, #109,
#110, #111, #113, #115, #116, #117 and #118, including the original user-visible
email validation, trailing field affordance, focused tooltip restore, native
label, TreeSelect, pagination, modal pending and touch target corrections.
No universal assistive-technology, browser engine, native IME or native OS
picker certification is claimed. Remaining broader tree/list/cascader, variable
height/cross-container drag and advanced display/overlay behavior stays tracked
as potential enhancements rather than silently asserted as exact equivalence.

The follow-up added real permanent tests to the existing browser gate; 30
DOM-free CVA contracts and 333 strict copyable Angular examples have passed,
plus the 24 newly introduced recipe variants at 390/1280 and typed controls in
all five binding modes at both widths. Final full-source and isolated packaging
checks are conducted separately; this text is not a release claim.

The independent `68c8644` strict source/UI and docs build also exercised all
98 Studio routes at true 320px, 390px and 1280px (294 route views). Each had
mounted customizer content and nonempty generated markup with zero console
errors or horizontal document overflow. Scoped touch targets measured 1,814
at each coarse width, all at least 44×44px; 1,716 desktop controls were checked
separately. These counts represent geometry and catalog checks, not thousands
of independent interaction tests. `11ced2b` extends the reproducible optional
SSR fixture; its actual compatible Angular 22.3.4 prerender and two browser
hydration runs passed with no errors/warnings, retaining original nodes for
expanded Table, typed object choices and controlled Date, alongside previous
fields/modal/overlay/virtual interactions. All 13 committed historical archive
SHA-256 entries through 0.3.10 match their immutable bytes.

The two newly introduced original-object controls also have genuine empty
required-state recipes and real correction gestures. The expanded docs gate
now covers 35 applicable validation recipes; the copied invalid/corrected
Angular preview suite includes both new fields rather than keeping the old
33-family count.

After the two typed invalid examples were added, the independent exact
`894ff98` sweep measured 1,816 scoped targets per true coarse width and 1,718
on desktop; 98 × three routes remained error- and overflow-free. All 162
exact copied standalone TS samples compiled with strict AOT and mounted in an
independent Chromium consumer. The expanded serial Studio gate initially
caught an obsolete positional recipe-test assumption (new recipes intentionally
precede the old search/bounds samples); selecting the named recipes retains
the original real interactions and passes all 98 previews, 401 maintained
recipes and 170 binding views. This was a test-only correction, not a package
change. The workspace advisory query reported zero known vulnerabilities for
396 locked entries at check time; consumer fresh installation/audit remains
subject to the later approved hosted release workflow.

The subsequent full serial gate found a genuine follow-up regression in the
new accessible sort decoration: a generic surface `span` badge rule padded
the direction glyph, growing three mobile pinned columns to 311.19px within a
302px viewport and incorrectly forcing the responsive non-pinned fallback.
The initial disposable 0.3.11 build was rejected (not released). The scoped
sort glyph style correction preserves explicit column accessible names and
hidden decoration, removes badge padding/background, and restored actual pinned
widths to 228.91px at 320/390 and 221.30px at 1280 in both LTR and RTL. Glyph
width is 8px coarse / 7px desktop. All six actual sticky contexts, physical
scroll, genuine narrow fallback, four combined virtual-column contexts,
semantic harness and external-table tests passed. The previous source test
also now asserts semantic sort state and physical alignment instead of relying
on an incidental browser innerText newline. All historical archives are intact.

The next exact full serial run reached the original contextual suite and
exposed another real regression in the new shared clipping helper: a nested
anchor inside an open native top-layer Popover was visible (y369.4–409.4 and
actual hit-test), but its original transformed DOM clip lay y429–471, so
incorrect traversal above the top layer hid the nested panel. A related
simulated no-Popover public Overlay within a native modal under an outer
transform moved its fallback portal into the modal-inert body. The second
disposable package was rejected, never published. The corrected shared helper
recognizes actual native top-layer popovers, modal dialogs and fullscreen;
clips inside the layer still apply, but earlier DOM ancestors do not. The
public fallback portal stops its containing-block search at that boundary,
retaining inner transforms and actual modal ownership. These claims do not
imply universal transformed *inner picker* CSS fallback or native browser/AT
certification. Own actual browser tests: 12 nested public boundary cases
(320/390/1280 × LTR/RTL × native/simulated fallback), contextual Popover/Popconfirm
6 width/theme and 72 placement/direction cases including actual nested hit-test,
8 ordinary clipping/Tooltip and 8 transformed portal cases, focus scope,
controlled picker and paired ranges. Added 8 ordinary native/simulated CSS
fallback cases for actual Select/MultiSelect, Date and classic Time commit.
Independent reviewer separately passed 24 real nested/ordinary/transformed
native/fallback contexts.

### Final exact isolated follow-up gate

The executable source at `e221c6c0badb114d09614f6c357fc55a0b96e29d` passed the
complete normal **68-stage** serial `npm test`, exit 0, in 16m29s, after two
normal reproducible offline builds. Verified 13 release/dependency policy
unit tests, 30 CVA contracts, 333 static strict-AOT copyable examples, 98
Studio pages, 401 maintained recipes, 170 real binding views, 82 light/dark
contrast checks, 35 genuine visible validation recipes, 138 field/theme/
viewport feedback geometry cases and 8 icon-direction cases, 162 exact
clipboard-generated TS samples compiled and mounted in an independent Angular
consumer, 1,376 responsive/theme/static-guide checks, 101 distinct real
HTTP-200 crawlable pages, all focused browser lanes including the new 12
native/fallback nested top-layer and 8 native/ordinary CSS picker cases, and
final contextual 72 placements, pending modal, TreeSelect and Upload/Transfer
workflows. Independent reviewer additionally recompiled the same final source
and passed representative Angular 22.3.4 SSR/hydration at 320/1280 (original
DOM nodes, typed choices, controlled Date, detail Table, Overlay and virtual
list; zero errors and warnings). Actual native Firefox/Safari/iOS/AT, every
upstream API, and dependency-backed elective components remain explicitly
outside this scoped verification.

A separate **disposable, unpublished** 0.3.11 version/metadata preparation
produced a 668,747-byte six-member archive:

- SHA-256: `e5ad7e3622e452dacd22994e6deee88810811348011b85a005eb0e33a718f16a`
- SRI: `sha512-6D5LRNx6jVxOMNE6l1NJpbWLF6HJF87vrfPdyT7LUdu8MGA68SAi2yUynmZwntI4tHX/wR1H0RSz4EKlSOh5IQ==`

Two normal builds, the independent reviewer's exact separate repack, and all
six archive members versus the tested rebuilt/normalized production output
matched byte-for-byte. Both rejected disposable drafts remain preserved,
never published; all 13 tracked historical archives through 0.3.10 remain
unaltered. All 14 prepared archive checksums match. Existing workspace
locked dependency sources/peer compatibility and installed dependency tree
passed; actual registry-backed npm advisory query found zero known findings
across 396 lock entries at the check time. Read-only registry metadata
confirmed latest published 0.3.8 and absent 0.3.10/0.3.11. No new dependency
was installed and a fresh strict consumer installation/consumer advisory
scan is reserved for the subsequently authorized hosted CI gate. This evidence
only documents the tested source and disposable artifact. Version/metadata/
archive promotion, remote push, merge, GitHub issue closure, deployment and
npm staging/publication have not occurred.
