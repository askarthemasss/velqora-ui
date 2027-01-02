export const recipes: Record<
  string,
  { title: string; example: string; desc: string }[]
> = {
  Sort: [{title:"Three-state sort",example:'<vq-sort column="name" label="Name"/>',desc:'Activate to cycle ascending, descending and unsorted.'},{title:"Descending start",example:'<vq-sort column="amount" label="Amount" start="descending" [disableClear]="true"/>',desc:'Start descending and alternate without clearing.'}],

  FormField: [{title:"Native validation",example:'<vq-form-field label="Work email" hint="Use a valid address"><input #vqField type="email" required/></vq-form-field>',desc:'The projected native field exposes its validity. Edit or blur to see the error and correct it.'},{title:"Prefix and suffix",example:'<vq-form-field label="Budget" hint="Monthly amount"><span vqPrefix>$</span><input #vqField type="number" min="0"/><span vqSuffix>USD</span></vq-form-field>',desc:'Project affixes around a real native editor.'},{"title": "Required and correction", "example": "<vq-form-field label=\"Email\" [required]=\"true\" validationMode=\"always\"><input #vqField type=\"email\" required/></vq-form-field>", "desc": "Actual required validation, not a forced fake status."}],

  Icon: [{title:"Accessible status icon",example:'<vq-icon name="check" label="Completed" size="1.5rem" />',desc:'Supply a label for a meaningful standalone icon.'},{title:"RTL-aware navigation",example:'<div dir="rtl"><vq-icon name="back" label="Go back" /></div>',desc:'Directional built-in icons mirror in RTL unless explicitly disabled.'},{title:"Decorative icon",example:'<vq-button><vq-icon name="download" [decorative]="true"/>Download report</vq-button>',desc:'Keep the button accessible name on the button; the projected icon is decorative.'}],

  Upload: [{"title": "Local selection and limits", "example": "<vq-upload accept=\".txt,image/*\" [multiple]=\"true\" [maxCount]=\"3\" [maxSizeBytes]=\"1048576\" />", "desc": "Use the native chooser or drop files. Invalid types, sizes and counts are rejected locally; always revalidate in the receiving application."}, {"title": "Caller-owned status", "example": "<vq-upload [files]=\"[{id:'report',name:'report.txt',size:1024,status:'success'},{id:'photo',name:'photo.png',size:4096,status:'uploading',progress:45}]\" />", "desc": "Existing descriptors can show status and progress without constructing File objects or initiating uploads."}, {"title": "Protected files", "example": "<vq-upload [readonly]=\"true\" [files]=\"[{id:'a',name:'contract.pdf',size:2048,status:'success',removable:false}]\" />", "desc": "Read-only mode preserves the list; protected files cannot be removed."}],
  Transfer: [{"title": "Search and move", "example": "<vq-transfer [items]=\"[{id:'a',label:'Alpha'},{id:'b',label:'Beta'},{id:'c',label:'Gamma'}]\" [targetKeys]=\"['c']\" />", "desc": "Search either pane, check more than one item, then move them in either direction."}, {"title": "Disabled destination", "example": "<vq-transfer [items]=\"[{id:'a',label:'Alpha'},{id:'b',label:'Beta'}]\" [targetKeys]=\"['b']\" [targetDisabled]=\"true\" />", "desc": "No move is performed when either pane is disabled."}, {"title": "Compact or empty", "example": "<vq-transfer density=\"compact\" [searchable]=\"false\" emptySourceText=\"No available projects\" emptyTargetText=\"No assigned projects\" />", "desc": "A compact control with actionable empty messages and optional search."}],
  Grid: [{"title": "Responsive tiles", "example": "<vq-grid [tiles]=\"[{id:'a',label:'Overview',responsive:{xs:24,md:12}},{id:'b',label:'Activity',responsive:{xs:24,md:12}}]\" />", "desc": "The columns change when the grid container narrows."}, {"title": "Projected grid", "example": "<vq-grid [columns]=\"12\"><vq-grid-item [span]=\"8\">Main content</vq-grid-item><vq-grid-item [span]=\"4\">Summary</vq-grid-item></vq-grid>", "desc": "Compose arbitrary Angular components in grid items."}, {"title": "Row span", "example": "<vq-grid [columns]=\"2\" [rowHeight]=\"56\" [tiles]=\"[{id:'a',label:'Tall',span:1,rowSpan:2},{id:'b',label:'Upper',span:1},{id:'c',label:'Lower',span:1}]\" />", "desc": "A tile spans two fixed-height rows and their gutter."}],
  GridItem: [{"title": "Responsive child", "example": "<vq-grid [columns]=\"12\"><vq-grid-item [responsive]=\"{xs:12,md:6}\">Overview</vq-grid-item><vq-grid-item [responsive]=\"{xs:12,md:6}\">Activity</vq-grid-item></vq-grid>", "desc": "This primitive must be a direct child of Grid."}, {"title": "Rows and spans", "example": "<vq-grid [columns]=\"12\" [rowHeight]=\"45\"><vq-grid-item [span]=\"6\" [rowSpan]=\"2\">Tall item</vq-grid-item><vq-grid-item [span]=\"6\">Top item</vq-grid-item><vq-grid-item [span]=\"6\">Bottom item</vq-grid-item></vq-grid>", "desc": "A row span covers two rows and the intervening gap."}],
  Toolbar: [{"title": "Keyboard actions", "example": "<vq-toolbar title=\"Editor\" ariaLabel=\"Commands\" [commands]=\"[{id:'undo',label:'Undo'},{id:'delete',label:'Delete',disabled:true},{id:'save',label:'Save'}]\" />", "desc": "Arrow keys move; Tab leaves the toolbar; disabled commands are skipped."}, {"title": "Pressed commands", "example": "<vq-toolbar title=\"Formatting\" [commands]=\"[{id:'bold',label:'Bold',pressed:true},{id:'italic',label:'Italic',pressed:false}]\" />", "desc": "Bind activated output to update the pressed state."}, {"title": "Projection", "example": "<vq-toolbar title=\"Workspace\" appearance=\"filled\"><button type=\"button\" vqToolbarActions>Share</button></vq-toolbar>", "desc": "Projected controls retain their own native Tab order; no toolbar role is forced."}],
  PageHeader: [{"title": "Back action", "example": "<vq-page-header title=\"Project details\" subtitle=\"Overview\" [showBack]=\"true\" backLabel=\"Back to projects\" />", "desc": "Bind the back output to an explicit router navigation."}, {"title": "Breadcrumb and actions", "example": "<vq-page-header title=\"Releases\" [bordered]=\"true\"><nav vqPageBreadcrumbs aria-label=\"Location\">Projects / Releases</nav><span vqPageTags>Active</span><button type=\"button\" vqPageActions>Publish</button><p>Release information</p></vq-page-header>", "desc": "Place content in named projection slots."}, {"title": "Disabled back", "example": "<vq-page-header title=\"Settings\" [showBack]=\"true\" [backDisabled]=\"true\" />", "desc": "Disable the back action when the workflow requires it."}],
  Layout: [{"title": "Persistent sidebar", "example": "<vq-layout side=\"start\" headerText=\"Workspace\" sidebarText=\"Project navigation\" footerText=\"Ready\">Dashboard</vq-layout>", "desc": "Hide and show the side panel without covering content."}, {"title": "Compact stacked sidebar", "example": "<vq-layout [breakpoint]=\"1600\" [compactSidebarOpen]=\"true\" sidebarText=\"Project navigation\">Dashboard</vq-layout>", "desc": "A narrow container stacks side content without a modal overlay."}, {"title": "Projection and logical end", "example": "<vq-layout side=\"end\"><strong vqLayoutHeader>Workspace</strong><nav aria-label=\"Sections\" vqLayoutSidebar><a href=\"#overview\">Overview</a></nav><article>Dashboard</article><small vqLayoutFooter>Build complete</small></vq-layout>", "desc": "Logical start and end follow text direction. Slots accept real application content."}, {"title": "Floating navigation", "example": "<vq-layout sidebarMode=\"over\" compactMode=\"over\" [compactSidebarOpen]=\"true\" headerText=\"Projects\" sidebarText=\"Navigation\"><article style=\"min-height:180px\">Dashboard</article></vq-layout>", "desc": "A floating panel does not shift content and restores focus on close."}, {"title": "Push navigation", "example": "<vq-layout sidebarMode=\"push\" compactMode=\"push\" [compactSidebarOpen]=\"true\" [showBackdrop]=\"false\" sidebarText=\"Navigation\"><article style=\"min-height:180px\">Dashboard</article></vq-layout>", "desc": "A push panel moves the content in the logical direction."}],
  Rate: [{"title": "Half-star rating", "example": "<vq-rate label=\"Service rating\" [value]=\"2.5\" [allowHalf]=\"true\" />", "desc": "Use arrows or select either half of a star."}, {"title": "Read only", "example": "<vq-rate label=\"Customer rating\" [value]=\"4\" [readOnly]=\"true\" />", "desc": "Present an existing rating without allowing edits."}, {"title": "Fixed-size scale", "example": "<vq-rate label=\"Difficulty\" [count]=\"3\" [allowClear]=\"false\" character=\"●\" />", "desc": "Use a shorter scale with a custom marker. Home selects 1 instead of zero; decrement keys stop at 1 (or leave an externally unrated zero unchanged), and repeat clicks, Delete or Backspace cannot clear. Form resets may still set zero (unrated). For half-star ratings the selectable minimum is 0.5."}, {"title": "Required rating", "example": "<vq-rate label=\"Experience\" [required]=\"true\" [value]=\"0\" validationMode=\"always\" tooltip=\"Choose at least one star\" />", "desc": "Zero means not rated. In Signal Forms, define the corresponding numeric required rule in the form schema."}],
  Statistic: [{"title": "Currency amount", "example": "<vq-statistic label=\"Revenue\" [value]=\"12345.678\" locale=\"de-DE\" [precision]=\"2\" prefix=\"€\" suffix=\"EUR\" />", "desc": "Format with locale and fixed decimal places."}, {"title": "String identifier", "example": "<vq-statistic label=\"Account ID\" value=\"00123\" />", "desc": "String values preserve leading zeros."}, {"title": "Loading", "example": "<vq-statistic label=\"Revenue\" [loading]=\"true\" loadingLabel=\"Retrieving…\" />", "desc": "Display a loading status instead of stale data."}],
  Tag: [{"title": "Checkable filter", "example": "<vq-tag label=\"Open\" [checkable]=\"true\" [checked]=\"true\" />", "desc": "A native toggle button exposes pressed state."}, {"title": "Removable category", "example": "<vq-tag label=\"Angular\" [removable]=\"true\" />", "desc": "Remove with its own accessible button; bind visible to restore or synchronize."}, {"title": "Borderless status", "example": "<vq-tag label=\"Passed\" tone=\"success\" [bordered]=\"false\" />", "desc": "Static status tag without a border."}],
  Timeline: [{"title": "Activity history", "example": "<vq-timeline [items]=\"[{id:'a',title:'Created',tone:'success'},{id:'b',title:'Review',tone:'warning',statusLabel:'Pending'}]\" />", "desc": "Chronological ordered records with text statuses."}, {"title": "Alternate timeline", "example": "<vq-timeline alignment=\"alternate\" [items]=\"[{id:'a',title:'Created'},{id:'b',title:'Published'}]\" pending=\"Next update\" />", "desc": "Alternates around a central line on wider containers."}, {"title": "Reverse history", "example": "<vq-timeline [reverse]=\"true\" alignment=\"end\" [items]=\"[{id:'a',title:'Created'},{id:'b',title:'Published'}]\" />", "desc": "Reverse records without mutating the supplied array."}],
  Result: [{"title": "Not found", "example": "<vq-result status=\"404\" title=\"Page not found\" subtitle=\"Check the URL or return home\" [actions]=\"[{id:'home',label:'Return home',primary:true}]\" />", "desc": "Result with action; bind actionSelected to implement navigation."}, {"title": "Success", "example": "<vq-result status=\"success\" title=\"Deployment completed\" subtitle=\"The new version is available.\" />", "desc": "Display the successful result of an operation."}, {"title": "Failure action", "example": "<vq-result status=\"error\" title=\"Could not save\" [announce]=\"true\" [actions]=\"[{id:'retry',label:'Retry'},{id:'cancel',label:'Cancel'}]\" />", "desc": "Provide next steps and opt into polite live status feedback."}],
  Avatar: [{"title": "Initials", "example": "<vq-avatar name=\"Ada Lovelace\" initials=\"AL\" />", "desc": "Use initials when no image is available."}, {"title": "Square icon", "example": "<vq-avatar ariaLabel=\"Support team\" icon=\"S\" shape=\"square\" [size]=\"56\" />", "desc": "Icon text fallback and numeric size."}, {"title": "Decorative", "example": "<vq-avatar name=\"Grace Hopper\" [decorative]=\"true\" /><span>Grace Hopper</span>", "desc": "Avoid duplicate accessible names when adjacent visible text names the person."}],
  AvatarGroup: [{"title": "Overflow count", "example": "<vq-avatar-group [items]=\"[{id:'a',name:'Ada Lovelace'},{id:'g',name:'Grace Hopper'},{id:'t',name:'Alan Turing'}]\" [max]=\"2\" />", "desc": "Use Enter or Space to show hidden members; press again to collapse."}, {"title": "Empty", "example": "<vq-avatar-group [items]=\"[]\" emptyText=\"No assigned engineers\" />", "desc": "An empty group reports a contextual message."}, {"title": "Square small", "example": "<vq-avatar-group shape=\"square\" size=\"small\" [items]=\"[{id:'a',name:'Ada Lovelace'},{id:'g',name:'Grace Hopper'}]\" />", "desc": "Logical overlapping direction follows RTL."}],
  Descriptions: [{"title": "Horizontal bordered", "example": "<vq-descriptions [bordered]=\"true\" [items]=\"[{id:'env',label:'Environment',value:'Production'},{id:'err',label:'Errors',value:0}]\" />", "desc": "Zero is data, not an empty value."}, {"title": "Vertical and span", "example": "<vq-descriptions layout=\"vertical\" [columns]=\"2\" [items]=\"[{id:'a',label:'Owner',value:'Engineering'},{id:'b',label:'Notes',value:'This description spans two columns',span:2}]\" />", "desc": "Spans adapt when the available container narrows."}, {"title": "Loading", "example": "<vq-descriptions title=\"Deployment\" [loading]=\"true\" loadingText=\"Retrieving deployment…\" />", "desc": "Loading is distinct from empty details."}],
  List: [{"title": "Plain", "example": "<vq-list [items]=\"[{id:'a',title:'Deployment',description:'Completed',meta:'Today'}]\" />", "desc": "Text-only list creates no Tab stops."}, {"title": "Navigation", "example": "<vq-list mode=\"navigation\" [items]=\"[{id:'a',title:'Details',href:'#details'},{id:'b',title:'Restricted',href:'#restricted',disabled:true}]\" />", "desc": "Only enabled safe links receive native link focus."}, {"title": "Action", "example": "<vq-list mode=\"action\" [items]=\"[{id:'a',title:'Refresh'},{id:'b',title:'Delete',disabled:true}]\" />", "desc": "Bind (activated) for domain-specific logic; native buttons support Space and Enter."}, {"title": "Empty and loading", "example": "<vq-list [loading]=\"true\" loadingText=\"Retrieving activity…\" />", "desc": "Loading uses a status announcement and no fake rows."}],
  Tree: [{"title": "Keyboard and selection", "example": "<vq-tree ariaLabel=\"Project folders\" [nodes]=\"[{id:'src',label:'Source',children:[{id:'app',label:'App'},{id:'assets',label:'Assets'}]},{id:'docs',label:'Documentation'}]\" [expandedKeys]=\"['src']\" [selectedKeys]=\"['app']\" />", "desc": "Use arrows, relative expand/collapse, Home, End, Enter and Space. Stable unique node IDs identify state."}, {"title": "Multiple selection", "example": "<vq-tree selectionMode=\"multiple\" ariaLabel=\"Project folders\" [nodes]=\"[{id:'src',label:'Source',children:[{id:'app',label:'App'},{id:'assets',label:'Assets'}]},{id:'docs',label:'Documentation'}]\" [expandedKeys]=\"['src']\" [selectedKeys]=\"['app']\" />", "desc": "Select multiple nodes independently; disabled and nonselectable nodes never emit selection."}, {"title": "Compact read-only hierarchy", "example": "<vq-tree selectionMode=\"none\" density=\"compact\" ariaLabel=\"Project folders\" [nodes]=\"[{id:'src',label:'Source',children:[{id:'app',label:'App'},{id:'assets',label:'Assets'}]},{id:'docs',label:'Documentation'}]\" [expandedKeys]=\"['src']\" />", "desc": "Expansion remains available without changing the selected model."}, {"title": "Lazy branch", "example": "<vq-tree ariaLabel=\"Remote folder\" [nodes]=\"[{id:'remote',label:'Remote folder',expandable:true,selectable:false}]\" [expandedKeys]=\"['remote']\" loadingText=\"Loading children\u2026\" />", "desc": "The library emits loadChildren on a user expansion of an unloaded branch. The application owns async loading and immutable updates; no network request is made by the library."}, {"title": "Cascading mixed checks", "example": "<vq-tree ariaLabel=\"Project folders\" [checkable]=\"true\" checkMode=\"cascade\" selectionMode=\"none\" [nodes]=\"[{id:'src',label:'Source',children:[{id:'app',label:'App'},{id:'assets',label:'Assets'},{id:'locked',label:'Protected',disabled:true}]}]\" [expandedKeys]=\"['src']\" [checkedKeys]=\"['app','locked']\"/>", "desc": "Space toggles checkbox state independently from Enter selection. Protected and unavailable keys remain; lazy descendants are not silently checked from parent state."}, {"title": "Virtual folder list", "example": "<vq-tree ariaLabel=\"Virtual folders\" [nodes]=\"[{id:'0',label:'Folder 0'},{id:'1',label:'Folder 1'},{id:'2',label:'Folder 2'},{id:'3',label:'Folder 3'},{id:'4',label:'Folder 4'},{id:'5',label:'Folder 5'},{id:'6',label:'Folder 6'},{id:'7',label:'Folder 7'},{id:'8',label:'Folder 8'},{id:'9',label:'Folder 9'},{id:'10',label:'Folder 10'},{id:'11',label:'Folder 11'},{id:'12',label:'Folder 12'},{id:'13',label:'Folder 13'},{id:'14',label:'Folder 14'},{id:'15',label:'Folder 15'},{id:'16',label:'Folder 16'},{id:'17',label:'Folder 17'},{id:'18',label:'Folder 18'},{id:'19',label:'Folder 19'},{id:'20',label:'Folder 20'},{id:'21',label:'Folder 21'},{id:'22',label:'Folder 22'},{id:'23',label:'Folder 23'},{id:'24',label:'Folder 24'},{id:'25',label:'Folder 25'},{id:'26',label:'Folder 26'},{id:'27',label:'Folder 27'},{id:'28',label:'Folder 28'},{id:'29',label:'Folder 29'}]\" [virtualRowHeight]=\"48\" [virtualViewportHeight]=\"220\" [checkable]=\"true\"/>", "desc": "Only the fixed-height visible preorder window mounts. Arrow navigation, End/Home and independent checks remain available for offscreen rows."}],
  TreeSelect: [{"title": "Search nested folders", "example": "<vq-tree-select label=\"Folder\" [nodes]=\"[{id:'src',label:'Source',selectable:false,children:[{id:'app',label:'Application'},{id:'assets',label:'Assets'},{id:'locked',label:'Restricted',disabled:true}]},{id:'docs',label:'Documentation'}]\" [expandedKeys]=\"['src']\"/>", "desc": "Search for Assets; its Source ancestor remains visible. Arrow Down moves focus into the tree, arrows browse and Enter selects."}, {"title": "Multiple independent choices", "example": "<vq-tree-select label=\"Access scopes\" [nodes]=\"[{id:'src',label:'Source',selectable:false,children:[{id:'app',label:'Application'},{id:'assets',label:'Assets'},{id:'locked',label:'Restricted',disabled:true}]},{id:'docs',label:'Documentation'}]\" [expandedKeys]=\"['src']\" [multiple]=\"true\" [value]=\"['app','assets']\"/>", "desc": "Select and deselect independent keys. The popup stays open in multiple mode. Clear removes only enabled, available choices. Disabled and unavailable values are protected; enable allowRemoveUnavailable for unknown keys, or reset the owner model."}, {"title": "Required selection and correction", "example": "<vq-tree-select label=\"Required folder\" [nodes]=\"[{id:'src',label:'Source',selectable:false,children:[{id:'app',label:'Application'},{id:'assets',label:'Assets'},{id:'locked',label:'Restricted',disabled:true}]},{id:'docs',label:'Documentation'}]\" [required]=\"true\" validationMode=\"always\" requiredText=\"Choose a project folder.\" errorIcon=\"!\" helpText=\"Pick a folder from the project.\" helpPosition=\"right\"/>", "desc": "The actual required validator draws the in-control error icon and accessible text; choose Documentation to clear it."}, {"title": "Loading and not found", "example": "<vq-tree-select label=\"Remote data\" [nodes]=\"[]\" [loading]=\"true\" loadingText=\"Loading folders…\" emptyText=\"No folders found\"/>", "desc": "Open the popup to see the caller-owned loading status. Replace nodes and stop loading when the request completes."}, {"title": "Read-only and disabled selection", "example": "<vq-tree-select label=\"Saved folder\" [nodes]=\"[{id:'src',label:'Source',selectable:false,children:[{id:'app',label:'Application'},{id:'assets',label:'Assets'},{id:'locked',label:'Restricted',disabled:true}]},{id:'docs',label:'Documentation'}]\" [value]=\"['app']\" [readonly]=\"true\" />", "desc": "Read-only preserves focus and selected labels but prohibits changes. Disabled controls are removed from normal tab order."}, {"title": "RTL and compact density", "example": "<div dir=\"rtl\"><vq-tree-select label=\"Folder\" [nodes]=\"[{id:'src',label:'Source',selectable:false,children:[{id:'app',label:'Application'},{id:'assets',label:'Assets'},{id:'locked',label:'Restricted',disabled:true}]},{id:'docs',label:'Documentation'}]\" [searchable]=\"false\" density=\"compact\" appearance=\"filled\" radius=\"5px\"/></div>", "desc": "When search is hidden, focus starts in the tree. Left arrow expands in RTL. The popup aligns to the logical leading edge."}, {"title": "Load a branch on demand", "example": "<vq-tree-select label=\"Remote folders\" [nodes]=\"treeSelectLazyNodes()\" (loadChildren)=\"loadTreeSelect($event.node.id)\" />", "desc": "Expand Remote folder; the example supplies local fixture children once requested. The application owns any real network request."},{"title": "Cascading tree selection", "example": "<vq-tree-select label=\"Folders\" [multiple]=\"true\" [cascade]=\"true\" [searchable]=\"true\" [nodes]=\"[{id:'src',label:'Source',children:[{id:'app',label:'App'},{id:'assets',label:'Assets'},{id:'locked',label:'Locked',disabled:true}]}]\" [expandedKeys]=\"['src']\" [value]=\"['app']\"/>", "desc": "Multiple cascade uses full known hierarchy even while search filters the display. Mixed parent, protected disabled/unknown keys and optional fixed-row virtualization."}],

  Calendar: [{"title": "Leap day and navigation", "example": "<vq-calendar ariaLabel=\"Appointment dates\" locale=\"en-GB\" activeMonth=\"2024-02\" value=\"2024-02-29\" />", "desc": "Use arrows, Home/End and PageUp/PageDown; Shift+Page changes year, clamping a leap day. Local ISO dates never become timestamps."}, {"title": "Range selection", "example": "<vq-calendar ariaLabel=\"Stay dates\" selectionMode=\"range\" activeMonth=\"2024-02\" [range]=\"{start:'2024-02-12',end:'2024-02-14'}\" [firstDayOfWeek]=\"1\" [showAdjacentDays]=\"false\" />", "desc": "Click a new start date, then an end. Reverse selection orders endpoints. Clear removes the range. For disabled interior policy use disabledRange in the complete example."}, {"title": "Month and year chooser", "example": "<vq-calendar ariaLabel=\"Billing period\" view=\"year\" activeMonth=\"2024-02\" min=\"2024-01-01\" max=\"2025-12-31\" />", "desc": "Select a month then a day. The heading opens the year chooser, while previous/next stays within the available periods."}, {"title": "Bounded dates", "example": "<vq-calendar ariaLabel=\"Booking dates\" activeMonth=\"2024-02\" min=\"2024-02-10\" max=\"2024-02-20\" density=\"compact\" />", "desc": "Dates outside the inclusive ISO bounds remain discoverable but cannot select. Navigation cannot leave the bounded period."}, {"title": "Localized RTL calendar", "example": "<div dir=\"rtl\"><vq-calendar ariaLabel=\"Arabic calendar\" locale=\"ar-SA\" activeMonth=\"2024-02\" value=\"2024-02-20\" /></div>", "desc": "Visible weekdays, dates and month names are localized; horizontal navigation follows RTL while the underlying Gregorian ISO date remains unchanged."}, {"title": "Custom date content", "example": "<ng-template #calendarDay let-label=\"label\"><strong>{{label}}</strong></ng-template><vq-calendar ariaLabel=\"Custom calendar\" activeMonth=\"2024-02\" [cellTemplate]=\"calendarDay\" />", "desc": "A noninteractive cell template supplies visual content. The calendar retains localized accessible names, focus and selection behavior."}],
  BottomSheet: [{"title": "Contextual details", "example": "<vq-bottom-sheet trigger=\"Share report\" title=\"Share report\">Choose which report to share.</vq-bottom-sheet>", "desc": "Click or keyboard-activate the trigger. Escape, backdrop and explicit close dismiss and restore focus."}, {"title": "External control", "example": "<button type=\"button\" (click)=\"externalSheet.visible.set(true)\">Open from custom button</button><vq-bottom-sheet #externalSheet [showTrigger]=\"false\" title=\"Share report\" [showFooter]=\"true\">Application-owned trigger and content.</vq-bottom-sheet>", "desc": "Bind [(visible)] to a signal for programmatic state, or call the public visible model setter through a template reference."}, {"title": "Bounded scroll content", "example": "<vq-bottom-sheet trigger=\"Review policy\" title=\"Policy\" width=\"24rem\" maxHeight=\"50dvh\" [backdropCloses]=\"false\" [showFooter]=\"true\"><p>Review the policy.</p><p style=\"min-height:35vh\">Long content scrolls instead of leaving the viewport.</p></vq-bottom-sheet>", "desc": "Width and maximum height accept supported CSS lengths; body content scrolls independently while controls remain reachable."}],
  Popover: [{"title": "Interactive details", "example": "<vq-popover trigger=\"View details\" title=\"Deployment\" message=\"Additional context\"><a href=\"#Button\">Button guide</a></vq-popover>", "desc": "Click or use Enter/Space. The popup is focusable and permits interactive content; Escape returns focus to its trigger."}, {"title": "Physical left", "example": "<vq-popover trigger=\"Left\" title=\"Left placement\" position=\"left\" message=\"Falls back when viewport space is insufficient.\"/>", "desc": "Physical left stays left in RTL when space permits."}, {"title": "Logical end", "example": "<vq-popover trigger=\"End\" title=\"Logical end\" position=\"end\" [closeOnOutside]=\"false\" [closeOnFocusOut]=\"false\" message=\"Use the labelled close or Escape.\"/>", "desc": "End follows writing direction. Outside clicks and focus departure can remain open independently."}],
  Popconfirm: [{"title": "Destructive confirmation", "example": "<vq-popconfirm trigger=\"Delete draft\" title=\"Delete draft?\" message=\"This action cannot be undone.\" [danger]=\"true\"/>", "desc": "Cancel is initially focused. Only the explicit Confirm button emits confirmed."}, {"title": "Disabled action", "example": "<vq-popconfirm trigger=\"Remove item\" title=\"Remove item?\" [confirmDisabled]=\"true\" message=\"Select an eligible item first.\"/>", "desc": "The trigger and Cancel still work, but Confirm cannot emit."}, {"title": "Async failure and retry", "example": "<vq-popconfirm trigger=\"Retry archive\" title=\"Archive failed\" errorMessage=\"The service is unavailable. Try again.\" [closeOnConfirm]=\"false\" confirmLabel=\"Retry\"/>", "desc": "Use closeOnConfirm=false, bind pending to an async request, and close visible on success. On failure, clear pending and display errorMessage so retry is possible."}],
  Menu: [{"title": "Keyboard interaction", "desc": "Action commands, not selectable values. Arrow keys move, Enter runs, Escape returns focus.", "example": "<vq-menu label=\"Project actions\" [items]=\"[{id:'edit',label:'Edit'},{id:'archive',label:'Archive'},{id:'delete',label:'Delete',disabled:true}]\" />"}, {"title": "Compact icon and disabled commands", "example": "<vq-menu label=\"Export\" triggerIcon=\"+\" density=\"compact\" [panelWidth]=\"210\" [items]=\"[{id:'csv',label:'CSV'},{id:'pdf',label:'PDF',disabled:true}]\" />", "desc": "Choose a command with arrow keys or tap. A disabled command never emits an action."}, {title:"Nested command menu",example:`<vq-menu label="Project actions" [items]="[{id:'export',label:'Export',children:[{id:'csv',label:'CSV'},{id:'pdf',label:'PDF',disabled:true}]},{id:'separator',label:'',kind:'separator'},{id:'notifications',label:'Notifications',kind:'checkbox',checked:true}]"/>`,desc:"Open a submenu by Enter/Space or logical forward arrow; Back or Escape returns one level. Bind actionPath and checkedChanged to caller-owned state."}],
  Drawer: [{title:"Persistent non-modal drawer",example:`<button type="button" #outsideAction (click)="outsideAction.textContent='Outside action worked'">Outside action</button><vq-drawer title="Review" trigger="Open persistent drawer" mode="persistent" width="170px"><p>Background remains interactive. Escape closes the drawer while focus is inside.</p></vq-drawer>`,desc:"Persistent is a native non-modal fixed sheet: no backdrop or focus trap, background stays interactive. Default modal mode retains native inertness. Use Layout side/push mode when the drawer should reserve layout space."},{"title": "Contextual details", "desc": "Modal contextual side sheet with a native focus trap. Logical start and end follow text direction.", "example": "<vq-drawer trigger=\"View details\" title=\"Project details\" side=\"end\">Build completed. Review deployment details.</vq-drawer>"}, {"title": "Start side and explicit dismissal", "example": "<vq-drawer trigger=\"Review policy\" title=\"Review policy\" side=\"start\" width=\"20rem\" [showFooter]=\"true\" [backdropCloses]=\"false\">Read the policy, then close the sheet.</vq-drawer>", "desc": "The start side follows writing direction. Disable backdrop dismissal when accidental closure would interrupt a task. Escape and labelled close remain available."}, {"title": "External trigger", "example": "<button type=\"button\" (click)=\"externalDrawer.visible.set(true)\">Open externally</button><vq-drawer #externalDrawer [showTrigger]=\"false\" title=\"Controlled drawer\" side=\"start\">Caller-owned trigger and content.</vq-drawer>", "desc": "Use [(visible)] with a signal for controlled state. The actual external opener receives focus after close."}],
  Segmented: [{"title": "Keyboard interaction", "desc": "Native radio semantics for a compact, mutually exclusive choice. Use stable IDs.", "example": "<vq-segmented label=\"Environment\" [options]=\"[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging',disabled:true}]\" [fullWidth]=\"true\" value=\"dev\"/>"}, {"title": "Required choice", "example": "<vq-segmented label=\"Environment\" [options]=\"[{id:'dev',label:'Development'},{id:'prod',label:'Production'}]\" [required]=\"true\" validationMode=\"always\" hint=\"Choose an environment\" />", "desc": "Select a real option to clear the required error. The native group supports keyboard navigation."}],
  Chips: [{title:"Caller-provided suggestions",example:`<vq-chips label="Topics" [suggestions]="['Angular','TypeScript','RxJS']" [suggestionsMinChars]="1" />`,desc:"Type to filter, use Up/Down and Enter or choose an available row. Existing tags and duplicate suggestions are excluded. Free-form input is still allowed; no network request occurs."},{title:"Atomic paste and tag editing",example:`<vq-chips label="Topics" [pasteTokens]="true" [editable]="true" [maxTags]="5" [value]="['Angular']" />`,desc:"Paste comma-separated lines to add all tags in one accepted change. A duplicate, overlength or too-many batch remains in the editor for correction without partial additions. Edit a tag with its accessible Edit button; Enter saves, Escape cancels."},{"title": "Keyboard interaction", "desc": "Free-form string tags. Enter or comma adds; empty Backspace removes the last tag. Duplicates are rejected.", "example": "<vq-chips label=\"Topics\" [maxTags]=\"5\" [maxTagLength]=\"24\" [value]=\"['Angular']\" hint=\"Add a different topic\"/>"}, {"title": "Required tags and limit", "example": "<vq-chips label=\"Topics\" [required]=\"true\" validationMode=\"always\" [maxTags]=\"2\" [maxTagLength]=\"16\" hint=\"Enter or comma commits a tag\" />", "desc": "Commit a tag to clear the required error. Duplicate or excessive tags are rejected without changing the accepted model."}],

  Input: [
    {
      title: "Placeholder and limit",
      example:
        '<vq-input label="Project name" placeholder="Enter a value" [limit]="32" autocomplete="off" hint="Up to 32 characters" />',
      desc: "The browser enforces maxlength while typing. Validate again at submission.",
    },
    {
      title: "Read only",
      example:
        '<vq-input label="Project name" [readOnly]="true" value="Example" />',
      desc: "Read-only fields remain focusable and selectable. Disabled fields skip keyboard focus.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-input label="Project name" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-input label="Project name" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-input label="Project name" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
    {
      title: "Warning and help",
      example: "<vq-input label=\"Project name\" value=\"Orbit\" prefixIcon=\"✦\" suffixIcon=\"✓\" width=\"100%\" height=\"2.75rem\" radius=\"12px\" accentColor=\"#6241ba\" warningText=\"Review before publishing\" warningIcon=\"!\" tooltip=\"Project names appear in the public catalog.\" helpIcon=\"?\" controlClass=\"field-inner\" />",
      desc: "Visible warning text is nonblocking; the keyboard-accessible help icon shows contextual information. The parent owns custom validation.",
    },
    { title: "Actual validation and correction", example: "<vq-input label=\"Project name\" [required]=\"true\" validationMode=\"always\" [validationMessages]=\"{required:'Enter a project name.'}\" />", desc: "Enter a project name to satisfy the required rule." },
  ],
  Select: [{title:"Controlled popup",example:`<input type="checkbox" #openState hidden><button type="button" (click)="openState.checked=true">Open popup</button><button type="button" (click)="openState.checked=false">Close popup</button><vq-select label="Project" [open]="openState.checked" (openChange)="openState.checked=$event" [options]="[{id:'a',label:'Alpha'},{id:'b',label:'Beta'}]" />`,desc:"When open is bound, the owner decides actual visibility. Handle (openChange) to accept or reject requested changes; (expandedChange) reports actual state. Unbound open preserves the self-managed default. Disabled/readonly always hide the popup."},
    {
      title: "Search and clear",
      example:
        "<vq-select label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\"  [searchable]=\"true\" [clearable]=\"true\" searchPlaceholder=\"Find a city\" placeholder=\"Pick a city\" />",
      desc: "Filter by label or ID. Enter accepts the first enabled result. Escape closes the panel. Filtering keeps existing selections. Clear emits an empty string.",
    },
    {
      title: "Default selection",
      example:
        "<vq-select label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\"  value=\"sg\" [clearable]=\"true\" />",
      desc: "Initialize the model to sg before options arrive. Dubai is disabled. In a form set the initial value on the form itself.",
    },
    {
      title: "Keyboard walkthrough",
      example:
        '<vq-select label="Office" [options]="[{id:\'in\',label:\'Chennai\'},{id:\'sg\',label:\'Singapore\'},{id:\'ae\',label:\'Dubai\',disabled:true}]"  [searchable]="true" [clearable]="true" searchPlaceholder="Find a city" [tabIndex]="0" hint="Tab from search to choices" />',
      desc: "The trigger opens a labelled listbox; Arrow Up/Down, Home/End and typing a label move one roving focus without changing selection. Enter or Space selects the focused option. Escape returns to the trigger. Set tabIndex to -1 to skip sequential navigation.",
    },
    {
      title: "Loading options",
      example:
        '<vq-select label="Office" [options]="[]" [loading]="true" [searchable]="true" />',
      desc: "Keep search available while waiting for remote data. Subscribe to (searchChange) and cancel stale requests with switchMap.",
    },
    {
      title: "No results",
      example:
        '<vq-select label="Office" [options]="[]" [searchable]="true" emptyText="No offices found" />',
      desc: "Use a separate message for an empty response. Reserve the empty string for clearing.",
    },
    {
      title: "Compact filled",
      example:
        "<vq-select label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\"  density=\"compact\" appearance=\"filled\" hint=\"Compact layout\" />",
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        "<vq-select label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\"  [disabled]=\"true\" hint=\"Editing is locked\" />",
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        "<vq-select label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\"  [required]=\"true\" [invalid]=\"true\" errorText=\"Review this field\" />",
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
    {
      title: "Custom panel and icons",
      example: "<vq-select label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\" [panelWidth]=\"320\" optionGap=\"6px\" panelClass=\"office-panel\" selectedIcon=\"✓\" caretIcon=\"⌄\" [clearable]=\"true\" clearText=\"Reset\" value=\"in\" />",
      desc: "The panel remains anchored while the width, spacing, glyphs and clear label change independently.",
    },
    { title: "Actual validation and correction", example: "<vq-select label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'}]\" [required]=\"true\" validationMode=\"always\" />", desc: "Select an office to satisfy the required rule." },
    {"title": "Grouped choices and descriptions", "example": "<vq-select label=\"Region\" [options]=\"[{id:'sg',label:'Singapore',group:'Asia',description:'Primary',icon:'check'},{id:'in',label:'India',group:'Asia'},{id:'eu',label:'Europe',group:'Other'}]\" [searchable]=\"true\"/>", "desc": "Options keep stable IDs; groups are named and descriptions are accessible. Use typed optionTemplate and selectionTemplate for noninteractive custom presentation."},
  ],
  ValueSelect: [{title:"Typed object model",example:`<vq-value-select label="Object choice" [options]="[{id:'a',label:'Alpha',value:{id:1,name:'Alpha'}},{id:'b',label:'Beta',value:{id:2,name:'Beta'}}]" compareProperty="id" [value]="{id:1,name:'Alpha'}" [clearable]="true"/>`,desc:"The selected model is the original object (not a transport ID). Compare by stable own property or supply compareWith; duplicate IDs and logically equal options use the first entry."},{title:"Actual validation and correction",example:`<vq-value-select label="Object choice" [options]="[{id:'a',label:'Alpha',value:{id:1,name:'Alpha'}}]" compareProperty="id" [required]="true" validationMode="always"/>`,desc:"The empty original-object model is invalid. Selecting Alpha corrects the real required error and accessible invalid state."}],
  ValueMultiSelect: [{title:"Typed object model",example:`<vq-value-multi-select label="Object choices" [options]="[{id:'a',label:'Alpha',value:{id:1,name:'Alpha'}},{id:'b',label:'Beta',value:{id:2,name:'Beta'}}]" compareProperty="id" [value]="[{id:1,name:'Alpha'}]" [clearable]="true"/>`,desc:"The selected model is the original object (not a transport ID). Compare by stable own property or supply compareWith; duplicate IDs and logically equal options use the first entry."},{title:"Actual validation and correction",example:`<vq-value-multi-select label="Object choices" [options]="[{id:'a',label:'Alpha',value:{id:1,name:'Alpha'}}]" compareProperty="id" [required]="true" validationMode="always"/>`,desc:"The empty original-object model is invalid. Selecting Alpha corrects the real required error and accessible invalid state."}],
  Flex: [{title:"Projected layout",example:`<vq-flex direction="row" wrap="wrap" [gap]="12" align="center" justify="space-between"><button type="button" style="min-height:44px;min-width:44px">First</button><button type="button" style="min-height:44px;min-width:44px">Second</button><button type="button" style="min-height:44px;min-width:44px">Third</button></vq-flex>`,desc:"Projection-only CSS flex container with typed direction, wrap, alignment, justification and logical spacing."}],
  Space: [{title:"Projected layout",example:`<vq-space direction="horizontal" gap="medium" [wrap]="true"><button type="button" style="min-height:44px;min-width:44px">First</button><button type="button" style="min-height:44px;min-width:44px">Second</button><button type="button" style="min-height:44px;min-width:44px">Third</button></vq-space>`,desc:"Consistent horizontal or vertical spacing without inserted child wrappers."}],
  Resizable: [{title:"Resize with keyboard or pointer",example:`<vq-resizable [width]="260" [height]="160" [minWidth]="120" [maxWidth]="500"><p>Projected panel content</p><button type="button" style="min-height:44px;min-width:44px">Action</button></vq-resizable>`,desc:"Single constrained pane. Logical width/height handles support pointer preview/commit and keyboard, respect parent width, cancel without changes and preserve owner models."}],
  MultiSelect: [{title:"Maximum and chip overflow",example:`<vq-multi-select label="Projects" [options]="[{id:'a',label:'Alpha'},{id:'b',label:'Beta'},{id:'c',label:'Charlie'}]" [value]="['a','b']" [maxSelected]="2" [maxVisibleChips]="1" [bulk]="true" />`,desc:"Protected/remote selections count toward the maximum. Existing enabled options can be removed at capacity. Expand hidden chips to view/remove them; over-limit owner values remain intact and are reported invalid."},{title:"Controlled popup",example:`<input type="checkbox" #openState hidden><button type="button" (click)="openState.checked=true">Open popup</button><button type="button" (click)="openState.checked=false">Close popup</button><vq-multi-select label="Projects" [open]="openState.checked" (openChange)="openState.checked=$event" [options]="[{id:'a',label:'Alpha'},{id:'b',label:'Beta'}]" />`,desc:"Bound open is owner-controlled; handle (openChange) for requested visibility changes. Actual changes are reported by (expandedChange). Unbound open remains self-managed."},
    {
      title: "Search and clear",
      example:
        '<vq-multi-select label="Office" [options]="[{id:\'in\',label:\'Chennai\'},{id:\'sg\',label:\'Singapore\'},{id:\'ae\',label:\'Dubai\',disabled:true}]"  [searchable]="true" [clearable]="true" searchPlaceholder="Find a city" [bulk]="true" [size]="5" />',
      desc: "Filter by label or ID. Enter accepts the first enabled result. Escape closes the panel. Filtering keeps existing selections. Clear removes available, enabled selections; protected and unavailable values remain.",
    },
    {
      title: "Default selection",
      example:
        "<vq-multi-select label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\"  [value]=\"['sg']\" [clearable]=\"true\" />",
      desc: "Initialize the model to sg before options arrive. Dubai is disabled. In a form set the initial value on the form itself.",
    },
    {
      title: "Keyboard walkthrough",
      example:
        '<vq-multi-select label="Office" [options]="[{id:\'in\',label:\'Chennai\'},{id:\'sg\',label:\'Singapore\'},{id:\'ae\',label:\'Dubai\',disabled:true}]"  [searchable]="true" [clearable]="true" searchPlaceholder="Find a city" [tabIndex]="0" hint="Tab from search to choices" />',
      desc: "The trigger opens a labelled listbox; Arrow Up/Down, Home/End and typing a label move one roving focus without changing selection. Enter or Space selects the focused option. Escape returns to the trigger. Set tabIndex to -1 to skip sequential navigation.",
    },
    {
      title: "Loading options",
      example:
        '<vq-multi-select label="Office" [options]="[]" [loading]="true" [searchable]="true" />',
      desc: "Keep search available while waiting for remote data. Subscribe to (searchChange) and cancel stale requests with switchMap.",
    },
    {
      title: "No results",
      example:
        '<vq-multi-select label="Office" [options]="[]" [searchable]="true" emptyText="No offices found" />',
      desc: "Use a separate message for an empty response. Reserve the empty string for clearing.",
    },
    {
      title: "Compact filled",
      example:
        "<vq-multi-select label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\"  density=\"compact\" appearance=\"filled\" hint=\"Compact layout\" />",
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        "<vq-multi-select label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\"  [disabled]=\"true\" hint=\"Editing is locked\" />",
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        "<vq-multi-select label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\"  [required]=\"true\" [invalid]=\"true\" errorText=\"Review this field\" />",
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
    {
      title: "Spaced selections and custom chips",
      example: "<vq-multi-select label=\"Offices\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\" [value]=\"['in','sg']\" optionGap=\"8px\" summaryMode=\"labels\" chipClass=\"office-chip\" chipRemoveIcon=\"×\" removeLabel=\"Remove office\" [showChips]=\"true\" />",
      desc: "Separate selected options, choose a label summary, and customize the chip removal affordance.",
    },
    { title: "Actual validation and correction", example: "<vq-multi-select label=\"Offices\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'}]\" [required]=\"true\" validationMode=\"always\" />", desc: "Select at least one office; removing all values restores the required message." },
    {"title": "Grouped choices and descriptions", "example": "<vq-multi-select label=\"Region\" [options]=\"[{id:'sg',label:'Singapore',group:'Asia',description:'Primary',icon:'check'},{id:'in',label:'India',group:'Asia'},{id:'eu',label:'Europe',group:'Other'}]\" [searchable]=\"true\"/>", "desc": "Options keep stable IDs; groups are named and descriptions are accessible. Use typed optionTemplate and selectionTemplate for noninteractive custom presentation."},
    {title:"Create custom tags",example:`<vq-multi-select label="Tags" [options]="[{id:'angular',label:'Angular'},{id:'signals',label:'Signals'}]" [tagMode]="true" [maxSelected]="3" [tagMaxLength]="24" />`,desc:"Type an exact existing option or create a new trimmed, case-sensitive string with Enter or Add tag. Creation respects the cap and does not mutate options; accepted created tags are removable while unknown caller IDs stay protected."},
  ],
  Radio: [
    {
      title: "Default and disabled choices",
      example:
        "<vq-radio label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\" group=\"office\" value=\"in\" />",
      desc: "Arrow keys move through enabled options. Use a unique group name for each question.",
    },
    {
      title: "Compact filled",
      example:
        "<vq-radio label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\" group=\"office\" density=\"compact\" appearance=\"filled\" hint=\"Compact layout\" />",
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        "<vq-radio label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\" group=\"office\" [disabled]=\"true\" hint=\"Editing is locked\" />",
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        "<vq-radio label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\" group=\"office\" [required]=\"true\" [invalid]=\"true\" errorText=\"Review this field\" />",
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
    {
      title: "Optional boxed style",
      example: "<vq-radio label=\"Office\" [options]=\"[{id:'in',label:'Chennai'},{id:'sg',label:'Singapore'},{id:'ae',label:'Dubai',disabled:true}]\" group=\"boxed-office\" value=\"sg\" radioStyle=\"boxed\" orientation=\"vertical\" optionGap=\"8px\" />",
      desc: "Plain borderless radios are the default; boxed choices and vertical orientation are opt-in.",
    },
    { title: "Actual validation and correction", example: "<vq-radio label=\"Environment\" [options]=\"[{id:'dev',label:'Development'},{id:'prod',label:'Production'}]\" group=\"required-environment\" [required]=\"true\" validationMode=\"always\" />", desc: "Select an environment to satisfy the required rule." },
  ],
  Switch: [
    {
      title: "Enabled by default",
      example:
        '<vq-switch label="Auto deploy" [checked]="true" hint="Press Space to toggle" />',
      desc: "Use checkedChange for explicit updates. Use checked for boolean models.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-switch label="Auto deploy" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-switch label="Auto deploy" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-switch label="Auto deploy" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
    {
      title: "Optional label and accessible name",
      example: "<vq-switch ariaLabel=\"Enable reminders\" [checked]=\"true\" width=\"auto\" accentColor=\"#147551\" tooltip=\"Receive scheduled reminders\" />",
      desc: "Omit the visible label when surrounding UI already explains the setting; keep an explicit accessible name.",
    },
    { title: "Actual validation and correction", example: "<vq-switch label=\"Confirm notification\" [checked]=\"false\" [required]=\"true\" validationMode=\"always\" />", desc: "Enable the setting to satisfy the sample required rule." },
  ],
  CheckboxGroup: [{"title": "Mixed select-all", "example": "<vq-checkbox-group label=\"Access permissions\" [options]=\"[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]\" [value]=\"['dev']\" [selectAll]=\"true\"/>", "desc": "Select all is mixed when part of the enabled catalogue is selected. Unavailable or disabled keys are left intact."}, {"title": "Maximum selection", "example": "<vq-checkbox-group label=\"Access permissions\" [options]=\"[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]\" [maxSelected]=\"2\" [value]=\"['dev']\" [selectAll]=\"true\" orientation=\"horizontal\"/>", "desc": "Selecting all adds enabled choices up to the maximum. The control does not claim all checked when only a subset fits."}, {"title": "Required and correction", "example": "<vq-checkbox-group label=\"Access permissions\" [options]=\"[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]\" [required]=\"true\" [value]=\"[]\" validationMode=\"always\" />", "desc": "The group reports its required state. Check an available option to clear the actual validation error."}, {"title": "Read-only existing selections", "example": "<vq-checkbox-group label=\"Access permissions\" [options]=\"[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]\" [value]=\"['dev','restricted']\" [readonly]=\"true\" [selectAll]=\"true\"/>", "desc": "Read-only choices remain focusable but cannot be edited. Disabled selected IDs remain visible and preserved."}],
  MultiToggle: [{"title": "Mixed select-all", "example": "<vq-multi-toggle label=\"Display options\" [options]=\"[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]\" [value]=\"['dev']\" [selectAll]=\"true\"/>", "desc": "Select all is mixed when part of the enabled catalogue is selected. Unavailable or disabled keys are left intact."}, {"title": "Maximum selection", "example": "<vq-multi-toggle label=\"Display options\" [options]=\"[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]\" [maxSelected]=\"2\" [value]=\"['dev']\" [selectAll]=\"true\" orientation=\"horizontal\"/>", "desc": "Selecting all adds enabled choices up to the maximum. The control does not claim all checked when only a subset fits."}, {"title": "Required and correction", "example": "<vq-multi-toggle label=\"Display options\" [options]=\"[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]\" [required]=\"true\" [value]=\"[]\" validationMode=\"always\" />", "desc": "The group reports its required state. Check an available option to clear the actual validation error."}, {"title": "Read-only existing selections", "example": "<vq-multi-toggle label=\"Display options\" [options]=\"[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]\" [value]=\"['dev','restricted']\" [readonly]=\"true\" [selectAll]=\"true\"/>", "desc": "Read-only choices remain focusable but cannot be edited. Disabled selected IDs remain visible and preserved."}],
  SelectionList: [{title:"Exclusive native radio list",example:`<vq-selection-list label="One environment" selectionMode="single" [options]="[{id:'dev',label:'Development'},{id:'prod',label:'Production'}]" [value]="['dev']" />`,desc:"The array model is retained for compatibility. Native radios replace an enabled prior key, but unavailable or disabled selected keys must be explicitly reset by their owner. Select-all is intentionally hidden in exclusive mode."},{"title": "Mixed select-all", "example": "<vq-selection-list label=\"Project access\" [options]=\"[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]\" [value]=\"['dev']\" [selectAll]=\"true\"/>", "desc": "Select all is mixed when part of the enabled catalogue is selected. Unavailable or disabled keys are left intact."}, {"title": "Maximum selection", "example": "<vq-selection-list label=\"Project access\" [options]=\"[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]\" [maxSelected]=\"2\" [value]=\"['dev']\" [selectAll]=\"true\" orientation=\"horizontal\"/>", "desc": "Selecting all adds enabled choices up to the maximum. The control does not claim all checked when only a subset fits."}, {"title": "Required and correction", "example": "<vq-selection-list label=\"Project access\" [options]=\"[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]\" [required]=\"true\" [value]=\"[]\" validationMode=\"always\" />", "desc": "The group reports its required state. Check an available option to clear the actual validation error."}, {"title": "Read-only existing selections", "example": "<vq-selection-list label=\"Project access\" [options]=\"[{id:'dev',label:'Development'},{id:'prod',label:'Production'},{id:'test',label:'Staging'},{id:'restricted',label:'Restricted',disabled:true}]\" [value]=\"['dev','restricted']\" [readonly]=\"true\" [selectAll]=\"true\"/>", "desc": "Read-only choices remain focusable but cannot be edited. Disabled selected IDs remain visible and preserved."}],
  Checkbox: [
    {
      title: "Enabled by default",
      example:
        '<vq-checkbox label="Send receipt" [checked]="true" hint="Press Space to toggle" />',
      desc: "Use checkedChange for explicit updates. Use checked for boolean models.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-checkbox label="Send receipt" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-checkbox label="Send receipt" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-checkbox label="Send receipt" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
    {
      title: "Optional label and mixed state",
      example: "<vq-checkbox ariaLabel=\"Select all releases\" [indeterminate]=\"true\" width=\"auto\" accentColor=\"#147551\" warningText=\"Some releases are selected\" warningIcon=\"!\" />",
      desc: "The checkbox can stand alone without a visible label. An accessible name is still required for the control, and the mixed state is distinct from checked.",
    },
    { title: "Actual validation and correction", example: "<vq-checkbox label=\"Accept the terms\" [checked]=\"false\" [required]=\"true\" validationMode=\"always\" />", desc: "Accept the terms to dismiss the actual required message." },
  ],
  Textarea: [
    {title:"Bounded autosize and character count",example:'<vq-textarea label="Notes" [autosize]="true" [minRows]="2" [maxRows]="6" [showCount]="true" [limit]="200" />',desc:"Type lines to grow and delete to shrink. At six rows, the editor scrolls instead. Count uses the same UTF-16 units as native maxlength."},
    {
      title: "Placeholder and limit",
      example:
        '<vq-textarea label="Notes" placeholder="Enter a value" [limit]="32" autocomplete="off" hint="Up to 32 characters" />',
      desc: "The browser enforces maxlength while typing. Validate again at submission.",
    },
    {
      title: "Read only",
      example:
        '<vq-textarea label="Notes" [readOnly]="true" value="Example" />',
      desc: "Read-only fields remain focusable and selectable. Disabled fields skip keyboard focus.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-textarea label="Notes" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-textarea label="Notes" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-textarea label="Notes" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
    { title: "Actual validation and correction", example: "<vq-textarea label=\"Review notes\" [required]=\"true\" validationMode=\"always\" />", desc: "Enter review notes to satisfy the required rule." },
  ],
  Number: [{title:"Localized numeric editing",example:`<vq-number label="Completion" format="percent" [value]="42.5" [formatter]="formatDecimal" [parser]="parseDecimal" [precision]="2" />`,desc:"The advanced standalone example supplies the actual typed formatter and parser. Enter a decimal comma like 42,5; model stays numeric, malformed draft remains visible, and blur/Enter canonicalizes valid text."},
    {
      title: "Bounds and increments",
      example:
        '<vq-number label="Seats" [minimum]="1" [maximum]="12" [step]="1" [value]="3" />',
      desc: "Native input constraints. Time steps use seconds. These do not replace Angular validators.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-number label="Seats" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-number label="Seats" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-number label="Seats" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
    { title: "Percentage", example: "<vq-number label=\"Completion\" format=\"percent\" [value]=\"42.5\" [precision]=\"2\" [step]=\"0.01\" [minimum]=\"0\" [maximum]=\"100\" percentSymbol=\"%\" percentUnitLabel=\"percent\" validationMode=\"input\" />", desc: "The numeric model stores percentage points: 42.5 represents 42.5%, not 0.425. Defaults are 0\u2013100 in percent mode; precision validates decimal places without silently rounding. Change min/max for other percentage ranges." },
    { title: "Out-of-range percentage", example: "<vq-number label=\"Completion\" format=\"percent\" [value]=\"120\" [precision]=\"2\" [step]=\"0.01\" validationMode=\"always\" [validationMessages]=\"{maximum:'Completion must not exceed 100%.'}\" />", desc: "This real constraint error is visible immediately. Enter a value between 0 and 100 to remove the message. Angular forms still own submission policy." },
  ],
  DateRange:[{title:'Controlled range calendar and cells',example:`<input type="checkbox" #pickerOpen hidden><button type="button" (click)="pickerOpen.checked=true">Open popup</button><button type="button" (click)="pickerOpen.checked=false">Close popup</button><ng-template #dayCell let-label="label" let-selected="selected"><span>{{label}}{{selected?' ✓':''}}</span></ng-template><vq-date-range label="Date range" [value]="['2024-02-01','2024-02-03']" minimum="2024-02-01" maximum="2024-02-29" [cellTemplate]="dayCell" [showRangeCalendar]="true" [rangeCalendarOpen]="pickerOpen.checked" (rangeCalendarOpenChange)="pickerOpen.checked=$event" />`,desc:'The shared transactional calendar uses caller-controlled rangeCalendarOpen. Custom cells apply to custom endpoints and the shared calendar, but retain native date buttons and Apply/Cancel. The explicitly enabled shared calendar remains separate from native endpoint OS pickers.'},
    {title:"Date bounds",example:`<vq-date-range label="Booking dates" [value]="['2026-12-28','2026-12-31']" minimum="2026-12-01" maximum="2027-01-31"/>`,desc:"Use local dates; both accessible calendar controls respect shared bounds."},
    {title:"Reversed dates",example:`<vq-date-range label="Booking dates" [value]="['2026-12-31','2026-12-28']" validationMode="always"/>`,desc:"An invalid reversed range is disclosed rather than silently reordered."},
    {"title": "Shared transactional range selection", "example": "<vq-date-range label=\"Stay\" [value]=\"['2026-12-28','2026-12-31']\" [showRangeCalendar]=\"true\" [firstDayOfWeek]=\"1\"/>", "desc": "Try the live configuration; local ISO model stays unchanged. Shared calendar applies a draft only on confirmation; time inputs enforce their independent increments."},
  ],
  TimeRange:[
    {title:"Working hours",example:`<vq-time-range label="Working hours" [value]="['09:00','17:00']" pickerVariant="list"/>`,desc:"Default simple dropdown for both endpoints."},
    {title:"Overnight",example:`<vq-time-range label="Night shift" [value]="['22:00','06:00']" [allowOvernight]="true"/>`,desc:"Explicitly permit end time before start for overnight ranges."},
    {"title": "Independent hour and minute increments", "example": "<vq-time-range label=\"Shift\" [value]=\"['08:00','16:15']\" [hourStep]=\"2\" [minuteStep]=\"15\" hourFormat=\"12\"/>", "desc": "Try the live configuration; local ISO model stays unchanged. Shared calendar applies a draft only on confirmation; time inputs enforce their independent increments."},
    {"title": "Required and correction", "example": "<vq-time-range label=\"Shift\" [required]=\"true\" validationMode=\"always\"/>", "desc": "Both required endpoint values must be present."},
  ],
  RangeSlider: [
    {title:"Bounds and increments",example:'<vq-range-slider label="Budget" [value]="[20,80]" [step]="5" unit="$"/>',desc:"Choose two ordered numeric endpoints on one track."},
    {title:"Disabled",example:'<vq-range-slider label="Budget" [value]="[20,80]" [disabled]="true"/>',desc:"The form owner can disable the control."},
    {title:"Validation message",example:'<vq-range-slider label="Budget" [value]="[80,20]" validationMode="always"/>',desc:"Invalid caller values display an error without unsolicited model writes."},
    {"title": "Vertical range with marks", "example": "<vq-range-slider label=\"Vertical budget\" [value]=\"[20,80]\" orientation=\"vertical\" [marks]=\"[{value:0,label:'0'},{value:50,label:'50'},{value:100,label:'100'}]\" [step]=\"5\"/>", "desc": "Native two-thumb vertical orientation, logical numeric model and explicit marks. Provide displayWith for custom visible and accessible values."},
  ],
  Slider: [
    {
      title: "Bounds and increments",
      example:
        '<vq-slider label="Volume" [minimum]="0" [maximum]="50" [step]="5" [value]="20" />',
      desc: "Native input constraints. Time steps use seconds. These do not replace Angular validators.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-slider label="Volume" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-slider label="Volume" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-slider label="Volume" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
    { title: "Actual validation and correction", example: "<vq-slider label=\"Capacity\" [minimum]=\"10\" [maximum]=\"100\" [value]=\"0\" validationMode=\"always\" />", desc: "The external model is below the minimum. Move the slider to an allowed value." },
  ],
  Date: [{title:'Controlled calendar and cell template',example:`<input type="checkbox" #pickerOpen hidden><button type="button" (click)="pickerOpen.checked=true">Open popup</button><button type="button" (click)="pickerOpen.checked=false">Close popup</button><ng-template #dayCell let-label="label" let-selected="selected"><span>{{label}}{{selected?' ✓':''}}</span></ng-template><vq-date label="Date" value="2024-02-29" minimum="2024-02-01" maximum="2024-02-29" [cellTemplate]="dayCell" [panelOpen]="pickerOpen.checked" (panelOpenChange)="pickerOpen.checked=$event" />`,desc:'The bound boolean is owner-authoritative for custom visibility; handle panelOpenChange to accept requests. The display-only template leaves the native date button and accessible date name intact. Native OS picker visibility cannot be programmatically controlled.'},
    {
      title: "Bounds and increments",
      example:
        '<vq-date label="Start date" minimum="2027-01-01" maximum="2027-12-31" value="2027-01-15" />',
      desc: "Date constraints use local YYYY-MM-DD values. The picker checks bounds and increments; validate business rules in Angular.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-date label="Start date" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-date label="Start date" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-date label="Start date" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
    {
      title: "Custom picker only",
      example: "<vq-date label=\"Start date\" value=\"2026-12-28\" pickerMode=\"custom\" locale=\"fr-FR\" [firstDayOfWeek]=\"1\" placeholder=\"YYYY-MM-DD\" [panelWidth]=\"320\" panelClass=\"calendar-panel\"><span vq-picker-icon aria-hidden=\"true\">▦</span></vq-date>",
      desc: "The calendar uses French labels and a Monday week start while the model remains ISO. Arrow keys move focus (RTL-aware); Home/End navigate the week; Page Up/Down moves months, Shift moves years. Enter selects, Escape cancels. Native mode remains explicit.",
    },
    { title: "Native picker", example: "<vq-date label=\"Local calendar\" value=\"2027-01-15\" pickerMode=\"native\" />", desc: "Native mode is exclusive; the custom calendar is not shown." },
    { title: "Actual validation and correction", example: "<vq-date label=\"Start date\" minimum=\"2027-01-01\" value=\"2026-12-30\" validationMode=\"always\" />", desc: "The initial committed date precedes the allowed minimum. Choose a date on or after 2027-01-01." },
  ],
  Time: [{title:'Controlled custom time popup',example:`<input type="checkbox" #pickerOpen hidden><button type="button" (click)="pickerOpen.checked=true">Open popup</button><button type="button" (click)="pickerOpen.checked=false">Close popup</button><vq-time label="Time" value="09:30" [panelOpen]="pickerOpen.checked" (panelOpenChange)="pickerOpen.checked=$event" />`,desc:'Owner-controlled panelOpen handles custom popup visibility; Time retains its local HH:mm model, and the native OS picker remains browser-owned.'},
    {
      title: "Bounds and increments",
      example:
        '<vq-time label="Start time" minimum="09:00" maximum="18:00" [step]="900" value="10:30" />',
      desc: "Time constraints use local time strings and steps in seconds. Custom mode supports precision without opening the native picker; validate business rules in Angular.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-time label="Start time" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-time label="Start time" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-time label="Start time" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
    {
      title: "Custom time panel",
      example: "<vq-time label=\"Start time\" value=\"09:30\" pickerMode=\"custom\" placeholder=\"HH:mm\" [panelWidth]=\"320\" panelClass=\"clock-panel\"><span vq-picker-icon aria-hidden=\"true\">◷</span></vq-time>",
      desc: "Choose hour and minute, then apply. Clear and Cancel remain independent; native mode is explicit.",
    },
    { title: "Slider and custom labels", example: "<vq-time label=\"Start time\" value=\"09:30\" pickerVariant=\"slider\" minimum=\"08:00\" maximum=\"18:00\" [step]=\"900\" [pickerLabels]=\"{hour:'Hours',minute:'Minutes',apply:'Confirm time',cancel:'Discard',clear:'Reset time',selectedTime:'Chosen time'}\" />", desc: "Opt into sliders for interactive hour/minute selection over available choices. Apply commits the draft, while Cancel preserves the previous value. Explicit labels customize localization." },
    { title: "Native picker", example: "<vq-time label=\"Local time\" value=\"09:30\" pickerMode=\"native\" />", desc: "Use native mode when system picker appearance is appropriate. It never opens the custom panel." },
    { title: "Second-precision input", example: "<vq-time label=\"Scheduled instant (local)\" value=\"09:30:15\" minimum=\"09:00:15\" [step]=\"30\" pickerVariant=\"slider\" />", desc: "Use HH:mm:ss for precise local-time values. The exact editor remains available when sub-minute steps cannot be represented by hour/minute sliders." },
    { title: "Actual validation and correction", example: "<vq-time label=\"Start time\" minimum=\"09:00\" maximum=\"18:00\" value=\"08:30\" validationMode=\"always\" />", desc: "The initial value precedes business hours. Choose an allowed time and apply." },
    { title: "Classic dropdown picker", example: "<vq-time label=\"Start time\" value=\"09:30\" pickerVariant=\"list\" />", desc: "Compact hour/minute dropdowns are the default. Omit pickerVariant for the same result; select native options, then Apply to commit. Slider and wheel remain explicit alternatives." },
    { title: "Classic wheel picker", example: "<vq-time label=\"Start time\" value=\"09:30\" pickerVariant=\"wheel\" />", desc: "Opt into the original scrolling hour/minute column design. Choose pickerVariant=\"slider\" for sliders or omit pickerVariant for the compact dropdown default. All three use the same Apply/Clear/Cancel transaction." },
    {"title": "12-hour labels and independent increments", "example": "<vq-time label=\"Appointment\" value=\"08:15\" [hourStep]=\"2\" [minuteStep]=\"15\" hourFormat=\"12\"/>", "desc": "Try the live configuration; local ISO model stays unchanged. Shared calendar applies a draft only on confirmation; time inputs enforce their independent increments."},
  ],
  Color: [
    {
      title: "Brand accent",
      example: '<vq-color label="Accent" value="#128056" />',
      desc: "Open the native picker and select a six-digit RGB color.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-color label="Accent" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-color label="Accent" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-color label="Accent" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
    { title: "Actual custom brand validation", example: "<vq-color label=\"Accent\" value=\"#ff0000\" validationMode=\"always\" [validateValue]=\"brandColorPolicy\" [validationMessages]=\"{custom:'Choose one of the approved brand colors.'}\" />", desc: "This example enforces a real brand policy. Use #6241ba or #128056 to clear the error. Define brandColorPolicy as a function returning a corrective string or null, as shown in the standalone customization example." },
  ],
  Password: [
    {
      title: "Placeholder and limit",
      example:
        '<vq-password label="Password" placeholder="Enter a value" [limit]="32" autocomplete="off" hint="Up to 32 characters" />',
      desc: "The browser enforces maxlength while typing. Validate again at submission.",
    },
    {
      title: "Read only",
      example:
        '<vq-password label="Password" [readOnly]="true" value="Example" />',
      desc: "Read-only fields remain focusable and selectable. Disabled fields skip keyboard focus.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-password label="Password" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-password label="Password" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-password label="Password" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
    { title: "Actual validation and correction", example: "<vq-password label=\"Sample password\" [minLength]=\"12\" value=\"short\" validationMode=\"always\" [validationMessages]=\"{minLength:'Use at least 12 characters.'}\" />", desc: "This synthetic sample has too few characters. Enter a longer sample; never enter actual credentials in the studio." },
  ],
  Email: [
    {
      title: "Placeholder and limit",
      example:
        '<vq-email label="Work email" placeholder="Enter a value" [limit]="32" autocomplete="off" hint="Up to 32 characters" />',
      desc: "The browser enforces maxlength while typing. Validate again at submission.",
    },
    {
      title: "Read only",
      example:
        '<vq-email label="Work email" [readOnly]="true" value="Example" />',
      desc: "Read-only fields remain focusable and selectable. Disabled fields skip keyboard focus.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-email label="Work email" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-email label="Work email" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-email label="Work email" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
    { title: "Invalid email and correction", example: "<vq-email label=\"Work email\" value=\"team@\" validationMode=\"always\" [validationMessages]=\"{email:'Enter a complete address, for example team@example.com.'}\" />", desc: "The entered value is invalid, rather than a forced error flag. Edit it to team@example.com to remove the message. The example uses a reserved sample domain." },
    { title: "Validate after blur", example: "<vq-email label=\"Work email\" [required]=\"true\" validationMode=\"touched\" placeholder=\"team@example.com\" />", desc: "Enter malformed text and leave the input. Required and format guidance is shown after touch or owning-form submission; valid input clears the built-in message." },
  ],
  Search: [
    {title:"Explicit search submission",example:'<vq-search label="Search projects" [submitOnEnter]="true" [showSubmit]="true" [required]="true" (searchSubmitted)="searchResult.textContent=$event" /><output #searchResult aria-live="polite"></output>',desc:"Opt in to Enter and the Search button. Bind (searchSubmitted) to an application handler; no network action is performed. Invalid, disabled and pending searches do not emit. The default preserves native form Enter behavior."},
    {
      title: "Placeholder and limit",
      example:
        '<vq-search label="Search projects" placeholder="Enter a value" [limit]="32" autocomplete="off" hint="Up to 32 characters" />',
      desc: "The browser enforces maxlength while typing. Validate again at submission.",
    },
    {
      title: "Read only",
      example:
        '<vq-search label="Search projects" [readOnly]="true" value="Example" />',
      desc: "Read-only fields remain focusable and selectable. Disabled fields skip keyboard focus.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-search label="Search projects" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-search label="Search projects" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-search label="Search projects" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
    { title: "Actual validation and correction", example: "<vq-search label=\"Search projects\" [required]=\"true\" validationMode=\"always\" />", desc: "Enter a search term to satisfy the required rule." },
  ],
  Tel: [
    {
      title: "Placeholder and limit",
      example:
        '<vq-tel label="Phone" placeholder="Enter a value" [limit]="32" autocomplete="off" hint="Up to 32 characters" />',
      desc: "The browser enforces maxlength while typing. Validate again at submission.",
    },
    {
      title: "Read only",
      example: '<vq-tel label="Phone" [readOnly]="true" value="Example" />',
      desc: "Read-only fields remain focusable and selectable. Disabled fields skip keyboard focus.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-tel label="Phone" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-tel label="Phone" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-tel label="Phone" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
    { title: "Actual validation and correction", example: "<vq-tel label=\"Phone number\" value=\"+91123\" nativePattern=\"[0-9]{10}\" validationMode=\"always\" [validationMessages]=\"{pattern:'Enter a 10-digit local number.'}\" />", desc: "This scheme-specific local-number pattern is only an example, not a general phone validity rule." },
  ],
  Url: [
    {
      title: "Placeholder and limit",
      example:
        '<vq-url label="Website" placeholder="Enter a value" [limit]="32" autocomplete="off" hint="Up to 32 characters" />',
      desc: "The browser enforces maxlength while typing. Validate again at submission.",
    },
    {
      title: "Read only",
      example: '<vq-url label="Website" [readOnly]="true" value="Example" />',
      desc: "Read-only fields remain focusable and selectable. Disabled fields skip keyboard focus.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-url label="Website" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-url label="Website" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-url label="Website" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
    { title: "Actual validation and correction", example: "<vq-url label=\"Homepage\" value=\"not a URL\" validationMode=\"always\" />", desc: "Enter an absolute URL such as https://example.com to clear the format error." },
  ],
  Month: [
    {
      title: "Bounds and increments",
      example:
        '<vq-month label="Billing month" minimum="2027-01" maximum="2027-12" value="2027-04" />',
      desc: "Native input constraints. Time steps use seconds. These do not replace Angular validators.",
    },
    {
      title: "Compact filled",
      example:
        '<vq-month label="Billing month" density="compact" appearance="filled" hint="Compact layout" />',
      desc: "Choose compact, regular or large density. Use the filled appearance to emphasize editable surfaces.",
    },
    {
      title: "Disabled",
      example:
        '<vq-month label="Billing month" [disabled]="true" hint="Editing is locked" />',
      desc: "For Reactive Forms call control.disable() so the form and the UI share the same state.",
    },
    {
      title: "Validation message",
      example:
        '<vq-month label="Billing month" [required]="true" [invalid]="true" errorText="Review this field" />',
      desc: "This example forces the error state. Bind invalid to touched and invalid in your app. Provide a specific corrective message.",
    },
    { title: "Actual validation and correction", example: "<vq-month label=\"Billing month\" minimum=\"2027-01\" value=\"2026-12\" validationMode=\"always\" />", desc: "The initial billing month precedes the minimum; choose an allowed month." },
  ],
  Button: [
    {
      title: "Custom settings",
      example:
        '<vq-button variant="outline" [danger]="true" [block]="true" size="large">Review</vq-button>',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Outline",
      example: '<vq-button variant="outline">Review</vq-button>',
      desc: "Use for a secondary action.",
    },
    {
      title: "Pending",
      example:
        '<vq-button [busy]="true" busyText="Saving\u2026">Save</vq-button>',
      desc: "Pending actions block additional presses.",
    },
    {
      title: "Disabled",
      example: '<vq-button [disabled]="true">Continue</vq-button>',
      desc: "Disable until prerequisites are met.",
    },
    {
      title: "Leading icon",
      example: '<vq-button icon="＋" shape="pill">Add item</vq-button>',
      desc: "Use text glyphs or project SVG with vqStart or vqEnd.",
    },
    {
      title: "Icon only",
      example:
        '<vq-button icon="✕" [iconOnly]="true" ariaLabel="Close" variant="soft" shape="pill" />',
      desc: "Supply ariaLabel when omitting button text.",
    },
    {
      title: "Trailing icon",
      example:
        '<vq-button icon="→" iconPosition="end" variant="outline">Next</vq-button>',
      desc: "Use iconPosition to place the glyph after the text.",
    },
    {title:"Navigation link",example:'<vq-button href="/components/" variant="outline" iconName="forward" iconPosition="end">Component guides</vq-button>',desc:"A real anchor preserves native navigation. Disabled, busy or unsafe links cannot navigate."},
    {title:"Icon and FAB",example:'<vq-button presentation="fab" iconName="plus" [iconOnly]="true" ariaLabel="Create item" tooltip="Create item" tooltipPosition="right" />',desc:"Use a local registry icon, explicit accessible name and actual directional tooltip. Legacy native title remains opt-in."},
  ],
  Accordion: [
    {
      title: "Expand and collapse",
      example:
        '<vq-accordion title="Shipping" [open]="true" group="shipping">Ships within 24 hours.</vq-accordion>',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Initially open",
      example:
        '<vq-accordion title="Shipping" [open]="true">Ships within 24 hours.</vq-accordion>',
      desc: "Use openChange to observe toggles.",
    },
    {
      title: "Grouped panels",
      example:
        '<vq-accordion title="Delivery" group="orders">Standard shipping</vq-accordion><vq-accordion title="Returns" group="orders">Within 30 days</vq-accordion>',
      desc: "Only one named panel stays open in supporting browsers.",
    },
  ],
  Table: [{title:"Fixed-width virtual columns",example:`<vq-table [columns]="['a','b','c','d','e','f','g','h','i','j','k','l']" [rows]="[{id:'demo',a:'First',l:'Last'}]" [virtualColumnWidth]="120" />`,desc:"Scroll horizontally: only the fixed-size visible window plus overscan is mounted; native column index/count remain logical. Fixed row virtualization can combine. Pinned columns and variable detail templates use their regular non-column-virtual rendering instead."},{title:"Logical sticky columns",example:`<vq-table [columnDefinitions]="[{key:'name',width:'100px',sticky:'start'},{key:'description',width:'550px'},{key:'status',width:'100px',sticky:'end'}]" [rows]="[{id:'a',name:'Alpha',description:'Long description',status:'Ready'}]" [stickyHeader]="true" />`,desc:"Scroll horizontally to keep pinned start/end columns visible. Multiple pins use measured actual widths; logical sides follow RTL. If pins cannot fit together, the table falls back to scrolling and explains why."},{title:"Expandable row details",example:`<ng-template #details let-row><p>Details for {{row.name}}</p><button type="button">Inspect</button></ng-template><vq-table [columns]="['name']" [rows]="[{id:'a',name:'Alpha'},{id:'b',name:'Beta'}]" [detailTemplate]="details" />`,desc:"Expand by immutable row ID with keyboard or pointer, project any detail content, and bind [(expandedIds)] for caller state. Fixed-height virtual rows intentionally cannot host variable-height details."},{title:"Server failure without stale rows",example:`<vq-table dataMode="external" [columns]="['name']" [rows]="[{id:'a',name:'Stale result'}]" errorText="Could not fetch records. Retry." />`,desc:"An explicit error suppresses stale rows and exposes an alert; keepRowsWhileLoading defaults to true and can be turned off for fresh requests. Recovery is caller-owned."},
    {
      title: "Custom settings",
      example:
        "<vq-table caption=\"Cities\" [searchable]=\"true\" [columns]=\"['City','Seats']\" [rows]=\"[{id:'a',City:'Chennai',Seats:12},{id:'b',City:'Dubai',Seats:3}]\"  [pageSize]=\"1\" />",
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Filter and sort",
      example:
        "<vq-table caption=\"Cities\" [searchable]=\"true\" [columns]=\"['City','Seats']\" [rows]=\"[{id:'a',City:'Chennai',Seats:12},{id:'b',City:'Dubai',Seats:3}]\"  />",
      desc: "Filter across displayed columns. Sorting keeps the original rows intact.",
    },
    {
      title: "Empty state",
      example:
        '<vq-table caption="Orders" [columns]="[\'Order\']" [rows]="[]" emptyText="No open orders"  />',
      desc: "Customize the empty row for the current filter.",
    },
    {
      title: "Externally paged rows",
      example: "<vq-table caption=\"Server result\" dataMode=\"external\" [totalRows]=\"55\" [pageSize]=\"10\" [page]=\"3\" [columns]=\"['City','Seats']\" [rows]=\"[{id:'b',City:'Dubai',Seats:3},{id:'a',City:'Chennai',Seats:12}]\" [searchable]=\"true\" [selectable]=\"true\" [selectedIds]=\"['a','off-page']\" />",
      desc: "The application owns requests and supplies the already-filtered, sorted and paged response. The selection header changes eligible keys on the current page only.",
    },
    {"title": "Typed column configuration", "example": "<vq-table caption=\"Typed columns\" [columnDefinitions]=\"[{key:'City',label:'City',rowHeader:true},{key:'Seats',label:'Seats',align:'end',width:'6rem',searchable:false},{key:'Note',hidden:true}]\" [rows]=\"[{id:'a',City:'Chennai',Seats:12,Note:'Private'},{id:'b',City:'Dubai',Seats:3,Note:'Hidden'}]\" [searchable]=\"true\" [stickyHeader]=\"true\" maxHeight=\"12rem\"/>", "desc": "Configure column labels, visibility, alignment, width, row headers and per-column search/sort. Custom functions and cell templates remain caller code."},
    {"title": "Virtualize fixed-height rows", "example": "<vq-table [columns]=\"['Name']\" [rows]=\"[{id:'0',Name:'Row 0'},{id:'1',Name:'Row 1'},{id:'2',Name:'Row 2'},{id:'3',Name:'Row 3'},{id:'4',Name:'Row 4'},{id:'5',Name:'Row 5'},{id:'6',Name:'Row 6'},{id:'7',Name:'Row 7'},{id:'8',Name:'Row 8'},{id:'9',Name:'Row 9'},{id:'10',Name:'Row 10'},{id:'11',Name:'Row 11'},{id:'12',Name:'Row 12'},{id:'13',Name:'Row 13'},{id:'14',Name:'Row 14'},{id:'15',Name:'Row 15'},{id:'16',Name:'Row 16'},{id:'17',Name:'Row 17'},{id:'18',Name:'Row 18'},{id:'19',Name:'Row 19'}]\" [virtualRowHeight]=\"48\" [virtualViewportHeight]=\"220\" [stickyHeader]=\"true\" [selectable]=\"true\"/>", "desc": "Only a bounded overscanned window mounts. Page selection covers all eligible page rows, not just visible rows; use fixed-height content. Keyboard can focus the scroll region and scroll."},
  ],
  Dialog: [
    {
      title: "Custom settings",
      example:
        '<vq-dialog trigger="Inspect" title="Build report" closeLabel="Done"><strong>12 checks passed</strong></vq-dialog>',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Project details",
      example:
        '<vq-dialog trigger="Inspect" title="Build report"><strong>12 checks passed</strong></vq-dialog>',
      desc: "Escape closes the modal and restores focus.",
    },
    {
      title: "Long content",
      example:
        '<vq-dialog trigger="Read policy" title="Policy"><p>Read before continuing.</p><p>Changes apply to this workspace.</p></vq-dialog>',
      desc: "Use closed to reset transient state.",
    },
    {
      title: "Confirm action",
      example:
        '<vq-dialog trigger="Publish" title="Publish changes?" width="26rem" closeLabel="Cancel" confirmLabel="Publish" [backdropCloses]="true">All team members will see the update.</vq-dialog>',
      desc: "Listen for confirmed. Add vqHeader and vqFooter attributes to projected elements for extra controls.",
    },
    {"title": "External trigger", "example": "<button type=\"button\" (click)=\"externalDialog.visible.set(true)\">Open externally</button><vq-dialog #externalDialog [showTrigger]=\"false\" title=\"Controlled dialog\">Caller-owned trigger and content.</vq-dialog>", "desc": "Use [(visible)] with a signal for controlled state. Native modal focus restores to the actual opener."},
  ],
  Pagination: [
    {
      title: "Custom settings",
      example:
        '<vq-pagination [page]="3" [pages]="5" backLabel="Earlier" nextLabel="Later" />',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Middle page",
      example: '<vq-pagination [page]="3" [pages]="5" />',
      desc: "Use pageChange to fetch the next slice.",
    },
    {
      title: "Single page",
      example: '<vq-pagination [pages]="1" />',
      desc: "Both navigation buttons are disabled.",
    },
  ],
  Card: [
    {
      title: "Custom settings",
      example:
        '<vq-card title="Seats" [raised]="true" subtitle="Current availability"><strong>24 available</strong></vq-card>',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Summary",
      example: '<vq-card title="Seats"><strong>24 available</strong></vq-card>',
      desc: "Project structured content.",
    },
    {
      title: "With action",
      example:
        '<vq-card title="Resources"><a href="#Table">Explore tables</a></vq-card>',
      desc: "Use a link for navigation.",
    },
  ],
  NoticeHost:[{title:"FIFO queue",example:`<button type="button" (click)="notices.enqueue('Saved',{action:'Undo'});notices.enqueue('Ready')">Queue notifications</button><vq-notice-host/>`,desc:"Import and inject VqNoticeService in your component. Its result promise distinguishes action, dismissed, cancelled and overflow; use a local provider for a modal scope."}],
  FocusScope:[{title:"Keyboard scope",example:'<vq-focus-scope [active]="true"><button type="button">First</button><button type="button">Second</button></vq-focus-scope>',desc:"Tab and Shift-Tab wrap while active. Escape releases by default; no background inertness."}],
  Mention:[{"title": "Multiple mention triggers", "example": "<vq-mention label=\"Message\" [suggestions]=\"[{value:'alex',label:'Alex'}]\" [triggers]=\"['@','#']\" placeholder=\"Type @ or #\"/>", "desc": "Use caret-local tokens and explicit caller suggestions."},{"title": "Required and correction", "example": "<vq-mention label=\"Message\" [required]=\"true\" validationMode=\"always\" [suggestions]=\"[{value:'alex',label:'Alex'}]\"/>", "desc": "Actual required validation, not a forced fake status."}],
  Comment:[{"title": "Comment usage", "example": "<vq-comment author=\"Alex\" date=\"Today\" content=\"Reviewed the proposal.\"><button vqCommentActions type=\"button\">Reply</button><vq-comment vqCommentReplies author=\"Maria\" content=\"Thank you\"/></vq-comment>", "desc": "Semantic discussion entry with author/date, optional avatar, projected actions and nested replies. No backend."}],
  CheckList:[{"title": "CheckList usage", "example": "<vq-check-list [items]=\"[{'id': 'first', 'label': 'Create project', 'checked': true}, {'id': 'second', 'label': 'Invite team', 'description': 'Add a collaborator'}, {'id': 'third', 'label': 'Publish', 'disabled': true}]\" [showTrigger]=\"true\"/>", "desc": "Controlled tasks, native checkboxes, progress, disabled items and explicit dismissal. No persistence or backend."}],
  HashCode:[{"title": "HashCode usage", "example": "<vq-hash-code title=\"Build hash\" value=\"ab1234cd5678ef\" mode=\"grouped\"/>", "desc": "Display an arbitrary caller-provided hash, grouped or wrapped, and copy the full original with actual clipboard success/failure."}],
  Watermark:[{"title": "Watermark usage", "example": "<vq-watermark [text]=\"['Internal','Draft']\"><div style=\"padding:2rem;min-height:8rem\">Projected content <button type=\"button\">Action</button></div></vq-watermark>", "desc": "Decorative repeated text/image watermark with rotated tile and geometry/font/alpha inputs. Never a security feature."}],
  ImagePreview:[{"title": "Image gallery", "example": "<vq-image-preview [items]=\"[{'id': 'one', 'src': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAIAAAAuKetIAAAAWklEQVR4nO3PsQkAIAxE0czmBo7qSDZOYeEMCQgpHlz9uRdzrNTOvqn97gcAAAAAAAAAAAAAQBnQ7VC2DwAAAAAAAAAAAABQB3Q7lO0DAAAAAAAAAAAAAJT7DxuZK2nvROLwAAAAAElFTkSuQmCC', 'alt': 'Violet checkerboard', 'caption': 'Original sample pattern one'}, {'id': 'two', 'src': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAIAAAAuKetIAAAAWklEQVR4nO3PsQkAIAxE0ezgivZO6w6uYOcMCQgpHlz9uRdjzdT2Pan97gcAAAAAAAAAAAAAQBnQ7VC2DwAAAAAAAAAAAABQB3Q7lO0DAAAAAAAAAAAAAJT7D33rqTwIAAr+AAAAAElFTkSuQmCC', 'alt': 'Green checkerboard', 'caption': 'Original sample pattern two'}]\" [backdropCloses]=\"true\"/>", "desc": "Open a real image gallery with keyboard navigation and zoom."}],
  Carousel:[{"title": "Controlled slide selection", "example": "<vq-carousel [items]=\"[{id:'a',label:'First'},{id:'b',label:'Second'}]\" [loop]=\"true\"/>", "desc": "Use logical arrows or labeled numbered controls. Autoplay is off by default."}],
  FloatButton:[{"title": "Contained floating actions", "example": "<div style=\"position:relative;height:12rem;transform:translateZ(0)\"><vq-float-button position=\"absolute\" [actions]=\"[{id:'edit',label:'Edit',icon:'edit'}]\" [expanded]=\"true\"/></div>", "desc": "Use explicit position absolute in a relative container."}],
  Anchor:[{"title": "Scroll-aware sections", "example": "<div #anchorDemo style=\"height:16rem;overflow:auto\"><vq-anchor [items]=\"[{id:'overview',label:'Overview'},{id:'details',label:'Details'}]\" [scrollContainer]=\"anchorDemo\" [sticky]=\"true\"/><section id=\"overview\" style=\"min-height:12rem\">Overview</section><section id=\"details\" style=\"min-height:12rem\">Details</section></div>", "desc": "Native fragment navigation."}],
  Affix:[{"title": "Sticky toolbar", "example": "<div style=\"height:12rem;overflow:auto\"><div style=\"height:6rem\">Scroll down</div><vq-affix [offset]=\"4\"><strong style=\"display:block;background:Canvas;padding:.5rem\">Sticky toolbar</strong></vq-affix><div style=\"height:20rem\">Content</div></div>", "desc": "Scroll to stick the toolbar."}],
  Splitter:[{title:"Horizontal bounds",example:'<vq-splitter [size]="40" [minSize]="20" [maxSize]="80"><div vqStartPane>Start pane</div><div vqEndPane>End pane</div></vq-splitter>',desc:"Drag or focus the separator and use arrows to resize."},{title:"Vertical collapsible",example:'<vq-splitter orientation="vertical" height="16rem" [collapsible]="true"><div vqStartPane>Top pane</div><div vqEndPane>Bottom pane</div></vq-splitter>',desc:"Use Up/Down and Home/End; explicit collapse owner model available."}],
  Overlay:[{title:"Scroll-aware popup",example:`<div style="max-height:120px;overflow:auto"><div style="min-height:260px"><vq-overlay triggerLabel="Scroll-aware" scrollPolicy="close"><p>Scroll the anchor container to dismiss.</p></vq-overlay></div></div>`,desc:"The default repositions and hides when the anchor is fully clipped by viewport or overflow ancestors, restoring on return. close closes on anchor ancestor scrolling; ignore retains viewport coordinates but still hides a fully clipped anchor. Popup internal scroll does not close it."},{title:"Logical placement",example:'<vq-overlay triggerLabel="Details" placement="end"><p>Projected details</p></vq-overlay>',desc:"Content is anchored out of document flow and chooses a viewport-safe fallback."},{title:"Focus popup",example:'<vq-overlay triggerLabel="Focus popup" placement="top" [autoFocus]="true"><button type="button">Focus target</button></vq-overlay>',desc:"Auto-focus an interactive control; restore focus on Escape without trapping the whole document."}],
  VirtualList:[{title:"Ten thousand rows",example:'<vq-virtual-list [items]="rows" [viewportHeight]="220" [overscan]="3"/>',desc:"Generate rows with stable unique IDs. Only a bounded fixed-height slice is mounted; use the complete TS example above."}],
  ReorderList:[{title:"Keyboard reorder",example:`<vq-reorder-list [items]="[{id:'a',label:'First'},{id:'b',label:'Second'},{id:'c',label:'Third'}]"/>`,desc:"Use native move buttons with keyboard and pointer; bind reordered for the proposed order."},{title:"Locked boundary",example:`<vq-reorder-list [items]="[{id:'a',label:'First'},{id:'b',label:'Locked boundary',disabled:true},{id:'c',label:'Third'}]"/>`,desc:"Disabled items cannot be moved or crossed."},{"title": "Pointer reorder with keyboard fallback", "example": "<vq-reorder-list [dragEnabled]=\"true\" [items]=\"[{id:'a',label:'First'},{id:'b',label:'Second'},{id:'c',label:'Third'}]\"/>", "desc": "Drag via the handle using pointer or touch; Up/Down buttons remain accessible. Disabled rows are barriers. Same-list fixed rows only; no cross-container drag or auto-scroll."}],
  Cascader:[{title:"Hierarchical path",example:`<vq-cascader label="Location" [options]="[{id:'asia',label:'Asia',children:[{id:'india',label:'India'}]},{id:'eu',label:'Europe',children:[{id:'de',label:'Germany'}]}]" [value]="['asia','india']"/>`,desc:"Ordered hierarchical path, with keyboard logical next/back and labeled breadcrumbs."},{title:"Disabled branch",example:`<vq-cascader label="Location" [options]="[{id:'asia',label:'Asia',children:[{id:'india',label:'India',disabled:true}]}]" [required]="true" validationMode="always"/>`,desc:"Disabled leaf cannot be selected. Caller lazy loading uses loadRequested and hasChildren."},{"title": "Required and correction", "example": "<vq-cascader label=\"Location\" [required]=\"true\" validationMode=\"always\" [options]=\"[{id:'asia',label:'Asia',children:[{id:'india',label:'India'}]}]\"/>", "desc": "Actual required validation, not a forced fake status."}],
  Otp:[{title:"Numeric code",example:'<vq-otp label="Six digits" [length]="6" [required]="true"/>',desc:"Use native numeric keyboard, one-time-code autofill and paste."},{title:"Masked code",example:'<vq-otp label="Masked code" [length]="4" [mask]="true"/>',desc:"Mask only the visual slots, not form ownership."},{title:"Recovery code",example:'<vq-otp label="Recovery code" [length]="8" [digitsOnly]="false" [uppercase]="true"/>',desc:"Allow alphanumeric input and normalize uppercase. Completion never submits automatically."},{"title": "Required and correction", "example": "<vq-otp label=\"Code\" [required]=\"true\" validationMode=\"always\"/>", "desc": "Actual required validation, not a forced fake status."}],
  Badge: [
    {
      title: "Custom settings",
      example:
        '<vq-badge style="--vq-accent:#14805b" [square]="true" tone="#147551">Ready</vq-badge>',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Success",
      example: '<vq-badge style="--vq-accent:#14805b">Ready</vq-badge>',
      desc: "Pair color with a status.",
    },
    {
      title: "Count",
      example: "<vq-badge >12 unread</vq-badge>",
      desc: "Use a descriptive count.",
    },
    {title:"Anchored count",example:'<vq-badge mode="count" [count]="125" [maxCount]="99" ariaLabel="125 unread messages"><button #vqBadgeTarget type="button">Inbox</button></vq-badge>',desc:"Attach a count to any projected anchor without taking additional layout space."},
    {title:"Status dot",example:'<vq-badge mode="dot" position="top-start" ariaLabel="New activity"><button #vqBadgeTarget type="button">Activity</button></vq-badge>',desc:"Show a logical-position dot with explicit accessible status."},
  ],
  Alert: [
    {
      title: "Custom settings",
      example:
        '<vq-alert style="--vq-accent:#cc7814" [urgent]="true" [dismissible]="true">Changes are unsaved.</vq-alert>',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Warning",
      example:
        '<vq-alert style="--vq-accent:#cc7814">Changes are unsaved.</vq-alert>',
      desc: "Text provides meaning without relying on color.",
    },
    {
      title: "Recovery",
      example: '<vq-alert ><a href="#Input">Check the input</a></vq-alert>',
      desc: "Provide an actionable recovery path.",
    },
    {
      title: "Error",
      example:
        '<vq-alert severity="error" heading="Error" [dismissible]="true">Upload failed. Check your connection.</vq-alert>',
      desc: "Uses the assertive alert role.",
    },
    {
      title: "Warning",
      example:
        '<vq-alert severity="warning" heading="Warning" [dismissible]="true">Only two seats remain.</vq-alert>',
      desc: "Use for a potential problem.",
    },
    {
      title: "Info",
      example:
        '<vq-alert severity="info" heading="Info" [dismissible]="true">Your draft is private.</vq-alert>',
      desc: "A polite status update.",
    },
    {
      title: "Attention",
      example:
        '<vq-alert severity="attention" heading="Attention" [dismissible]="true">Review your billing address.</vq-alert>',
      desc: "Highlight a pending task.",
    },
    {
      title: "Success",
      example:
        '<vq-alert severity="success" heading="Success" [dismissible]="true">Your changes are live.</vq-alert>',
      desc: "Confirm a completed action.",
    },
    {
      title: "Neutral",
      example:
        '<vq-alert severity="neutral" heading="Neutral" [dismissible]="true">No recent activity.</vq-alert>',
      desc: "Use for low priority notices.",
    },
    {
      title: "Custom action",
      example:
        '<vq-alert severity="custom" tone="#986410" action="Retry">Waiting for a connection.</vq-alert>',
      desc: "Bind (actionPressed) to a retry handler. Control dismissal with [(visible)].",
    },
  ],
  Progress: [
    {
      title: "Custom settings",
      example:
        '<vq-progress label="Connecting" [maximum]="200" [value]="50" />',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Indeterminate",
      example: '<vq-progress label="Connecting" />',
      desc: "Omit value until a total exists.",
    },
    {
      title: "Complete",
      example: '<vq-progress label="Complete" [value]="100" />',
      desc: "The scale ends at 100.",
    },
    {
      title: "Completion text",
      example:
        '<vq-progress label="Deployment" [value]="100" completeText="Published" tone="#12805b"/>',
      desc: "Use completeText at maximum or disable showValue for a track alone.",
    },
    {title:"Circular progress",example:'<vq-progress label="Uploading" variant="circular" [value]="65" size="5rem" [strokeWidth]="7" />',desc:"Use a determinate circle with an accessible value and configurable ring size."},
    {title:"Buffered progress",example:'<vq-progress label="Streaming" mode="buffer" [value]="30" [bufferValue]="75" />',desc:"Show downloaded progress separately from buffered data."},
    {title:"Query progress",example:'<vq-progress label="Searching" mode="query" />',desc:"Use an indeterminate query animation that respects reduced motion."},
  ],
  Meter: [
    {
      title: "Custom settings",
      example:
        '<vq-meter label="Storage" [value]="10" [maximum]="120" [low]="20" [high]="90" [optimum]="60" />',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Low usage",
      example: '<vq-meter label="Storage" [value]="10" />',
      desc: "Measure an existing quantity.",
    },
    {
      title: "Nearly full",
      example: '<vq-meter label="Capacity" [value]="94" />',
      desc: "Include a visible description for important thresholds.",
    },
    {
      title: "Storage units",
      example:
        '<vq-meter label="Storage" [value]="74" [maximum]="128" unit="GB" tone="#0c897d"/>',
      desc: "Use unit for the readout and showScale for range labels.",
    },
  ],
  Spinner: [
    {
      title: "Custom settings",
      example:
        '<vq-spinner label="Uploading" style="--vq-accent:#128056" [size]="24" [duration]="1400" />',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Uploading",
      example: '<vq-spinner label="Uploading" style="--vq-accent:#128056" />',
      desc: "Supply an accessible status label.",
    },
    {
      title: "Large",
      example: '<vq-spinner label="Refreshing" style="font-size:26px" />',
      desc: "The indicator follows the font size.",
    },
  ],
  Divider: [
    {
      title: "Custom settings",
      example:
        '<vq-divider style="--vq-border:#babbd8" pattern="dashed" [weight]="2" />',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Subtle",
      example: '<vq-divider style="--vq-border:#babbd8" />',
      desc: "Adjust the separating line.",
    },
    {
      title: "High contrast",
      example: '<vq-divider style="--vq-border:#6655e0" />',
      desc: "Use between distinct groups.",
    },
  ],
  Kbd: [
    {
      title: "Custom settings",
      example:
        '<vq-kbd  description="Command menu" [scale]="1.25">\u2318 + K</vq-kbd>',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Mac shortcut",
      example: "<vq-kbd >\u2318 + K</vq-kbd>",
      desc: "Use platform-specific labels.",
    },
    {
      title: "Escape",
      example: "<vq-kbd >Esc</vq-kbd>",
      desc: "A key hint does not register a listener.",
    },
  ],
  Tooltip: [
    {
      title: "Top",
      example:
        '<vq-tooltip text="Anyone with this link can read the file">Sharing</vq-tooltip>',
      desc: "The trigger references its description with aria-describedby.",
    },
    {
      title: "Bottom",
      example:
        '<vq-tooltip position="bottom" text="Updated every hour">Last update</vq-tooltip>',
      desc: "Choose bottom near the top edge.",
    },
    {
      title: "Left",
      example: '<vq-tooltip position="left" text="Previous page">Back</vq-tooltip>',
      desc: "Physical left; if space is limited a visible alternative is selected.",
    },
    {
      title: "Right",
      example: '<vq-tooltip position="right" text="Next page">Next</vq-tooltip>',
      desc: "Physical right, independent of reading direction.",
    },
    {
      title: "Logical start and end (RTL)",
      example: '<div dir="rtl"><vq-tooltip position="start" text="Logical start">Start</vq-tooltip> <vq-tooltip position="end" text="Logical end">End</vq-tooltip></div>',
      desc: "Start and end follow the trigger’s text direction.",
    },
  ],
  Tabs: [
    {
      title: "Line",
      example:
        "<vq-tabs [items]=\"[{label:'Profile',content:'Edit your personal details.'},{label:'Team',content:'Invite a teammate.'},{label:'Review',content:'Check your settings.'}]\" />",
      desc: "Give each tab set a distinct label.",
    },
    {
      title: "Pill",
      example:
        "<vq-tabs variant=\"pill\" [selected]=\"1\" [items]=\"[{label:'Profile',content:'Edit your personal details.'},{label:'Team',content:'Invite a teammate.'},{label:'Review',content:'Check your settings.'}]\" />",
      desc: "Start on the second tab.",
    },
    {
      title: "Template",
      example:
        "<ng-template #settings><strong>Team settings</strong></ng-template><vq-tabs [items]=\"[{label:'Manage',content:settings},{label:'Billing',content:'Unavailable',disabled:true}]\"/>",
      desc: "Pass a local template reference for rich content. Disabled tabs are skipped.",
    },
    {title:"Manual keyed activation",example:`<vq-tabs selectionMode="id" selectedId="b" activation="manual" [items]="[{id:'a',label:'Profile',content:'Profile'},{id:'b',label:'Team',content:'Team'},{id:'c',label:'Billing',content:'Billing',closable:true}]"/>`,desc:"Use stable IDs to retain selection across reorder, arrows to move focus, Enter or Space to activate. Delete requests closure; caller owns the item list."},
    {"title": "Persistent content and scrollable tabs", "example": "<vq-tabs [items]=\"[{id:'a',label:'Overview and details',content:'First panel'},{id:'b',label:'Settings and configuration',content:'Second panel'},{id:'c',label:'History and audit',content:'History panel'}]\" selectionMode=\"id\" overflowMode=\"scroll\" [preserveContent]=\"true\"/>", "desc": "Keep keyed tab panels mounted when switching tabs. Inactive panels are hidden and inert; the tablist scrolls horizontally on narrow layouts."},
  ],
  Stepper: [
    {
      title: "Linear",
      example:
        "<vq-stepper [items]=\"[{label:'Profile',content:'Edit your personal details.'},{label:'Team',content:'Invite a teammate.'},{label:'Review',content:'Check your settings.'}]\" />",
      desc: "Next moves forward. Back returns to a completed step.",
    },
    {
      title: "Free navigation",
      example:
        "<vq-stepper [linear]=\"false\" finishLabel=\"Publish\" [items]=\"[{label:'Profile',content:'Edit your personal details.'},{label:'Team',content:'Invite a teammate.'},{label:'Review',content:'Check your settings.'}]\" />",
      desc: "Allow direct navigation between steps.",
    },
    {
      title: "Blocked",
      example:
        "<vq-stepper [blocked]=\"true\" [items]=\"[{label:'Profile',content:'Edit your personal details.'},{label:'Team',content:'Invite a teammate.'},{label:'Review',content:'Check your settings.'}]\" />",
      desc: "A blocked step prevents forward movement.",
    },
    {title:"Per-step validation",example:`<vq-stepper [items]="[{id:'account',label:'Account',content:'Enter account details',valid:false},{id:'optional',label:'Preferences',content:'Optional preferences',optional:true},{id:'review',label:'Review',content:'Check details'}]" />`,desc:"Caller owns each step validity, pending and completion state. Invalid required steps cannot advance."},
    {title:"Vertical steps",example:`<vq-stepper orientation="vertical" [items]="[{id:'a',label:'Profile',content:'Ready',completed:true},{id:'b',label:'Preferences',content:'Optional',optional:true},{id:'c',label:'Review',content:'Check details'}]" />`,desc:"Keyboard navigation follows logical orientation; Enter activates an available step."},
  ],
  SnackBar: [
    {
      title: "Timed",
      example:
        '<button type="button" (click)="bar.open.set(true)">Show notification</button><vq-snack-bar #bar message="Draft saved" action="Undo" [duration]="6000"/>',
      desc: "Timeout is in milliseconds.",
    },
    {
      title: "Persistent",
      example:
        '<button type="button" (click)="bar.open.set(true)">Show notification</button><vq-snack-bar #bar message="Draft saved" position="top" [duration]="0"/>',
      desc: "Duration zero keeps the message visible until dismissed.",
    },
  ],
  Breadcrumb: [
    {
      title: "Custom settings",
      example:
        '<vq-breadcrumb  label="Page trail" [gap]="5"><a href="#Card">Catalog</a> / <span aria-current="page">Details</span></vq-breadcrumb>',
      desc: "Change the inputs shown in the template to adapt this example. See the API below for types and defaults.",
    },
    {
      title: "Two levels",
      example:
        '<vq-breadcrumb ><a href="#Card">Catalog</a> / <span aria-current="page">Details</span></vq-breadcrumb>',
      desc: "Mark the current item.",
    },
    {
      title: "Three levels",
      example:
        '<vq-breadcrumb ><a href="#Input">Forms</a> / <a href="#Select">Choice</a> / <span aria-current="page">Multiple</span></vq-breadcrumb>',
      desc: "Keep intermediate destinations navigable.",
    },
  ],
  Skeleton: [
  {
    "title": "Text loading",
    "example": "<vq-skeleton shape=\"text\" [lines]=\"4\" width=\"320px\" height=\"1rem\" />",
    "desc": "Four lines with bounded layout."
  },
  {
    "title": "Static circle",
    "example": "<vq-skeleton shape=\"circle\" width=\"48px\" [animated]=\"false\" [decorative]=\"true\" />",
    "desc": "Decorative avatar placeholder: no extra status or motion."
  },
  {
    "title": "Custom appearance",
    "example": "<vq-skeleton shape=\"rect\" width=\"260px\" height=\"100px\" radius=\"16px\" tone=\"#94a3b8\" controlClass=\"brand-placeholder\" />",
    "desc": "Customize dimensions, radius and tone without a separate theme provider."
  }
],
  Empty: [
  {
    "title": "No results",
    "example": "<vq-empty heading=\"No results\" description=\"Try a different search.\" />",
    "desc": "Distinguish empty results from a loading state."
  },
  {
    "title": "Disabled action",
    "example": "<vq-empty heading=\"No invoices\" actionLabel=\"Create invoice\" [actionDisabled]=\"true\" description=\"You need permission to create invoices.\" />",
    "desc": "Explain why an action is unavailable."
  },
  {
    "title": "Projected icon and content",
    "example": "<vq-empty icon=\"\" align=\"start\" heading=\"No invoices\"><span vqEmptyIcon aria-hidden=\"true\">★</span>Check your filters.</vq-empty>",
    "desc": "Project a decorative icon or body text; use an accessible heading."
  }
],
  TooltipDirective: [
  {
    "title": "Existing button",
    "example": "<button type=\"button\" vqTooltip=\"Export all rows\" vqTooltipPosition=\"end\">Export</button>",
    "desc": "Hover or keyboard-focus an existing button. Tooltip supplements its name."
  },
  {
    "title": "Disabled tooltip",
    "example": "<button type=\"button\" vqTooltip=\"Not shown\" [vqTooltipDisabled]=\"true\">No tooltip</button>",
    "desc": "Disables only the tooltip, not the host action."
  },
  {
    "title": "Custom colors",
    "example": "<button type=\"button\" vqTooltip=\"Export CSV\" vqTooltipPosition=\"bottom\" style=\"--vq-tooltip-bg:#123456;--vq-tooltip-text:white\">Export CSV</button>",
    "desc": "Customize placement and tooltip colors using scoped variables. Check contrast."
  },
  {
    title: "Left",
    example: '<button type="button" vqTooltip="Previous page" vqTooltipPosition="left">Back</button>',
    desc: "Use a physical side on any existing focusable trigger.",
  },
  {
    title: "Right",
    example: '<button type="button" vqTooltip="Next page" vqTooltipPosition="right">Next</button>',
    desc: "Physical right, with collision-aware fallback.",
  },
  {
    title: "Top",
    example: '<button type="button" vqTooltip="Default top" vqTooltipPosition="top">Help</button>',
    desc: "The default placement.",
  }
],
  Autocomplete: [
  {
    "title": "Local suggestions",
    "example": "<vq-autocomplete label=\"Fruit\" [suggestions]=\"[{value:'Apple'},{value:'Banana'},{value:'Cherry',disabled:true}]\" placeholder=\"Search or enter a fruit\" />",
    "desc": "Filter local suggestions and skip disabled choices; free text remains allowed."
  },
  {
    "title": "External loading",
    "example": "<vq-autocomplete label=\"Search customer\" filterMode=\"external\" [loading]=\"true\" loadingText=\"Searching…\" [suggestions]=\"[]\" />",
    "desc": "For remote providers, bind loading and supply options through your query handler; this example does not make network calls."
  },
  {
    "title": "External results error",
    "example": "<vq-autocomplete label=\"Search customer\" filterMode=\"external\" loadError=\"Customer service unavailable\" [suggestions]=\"[]\" />",
    "desc": "An external failure is distinct from an empty matching result."
  },
  {
    "title": "Accessible custom field",
    "example": "<vq-autocomplete ariaLabel=\"Fruit\" [suggestions]=\"[{value:'Apple'},{value:'Banana'}]\" [clearable]=\"true\" optionGap=\"6px\" panelClass=\"custom-suggestions\" width=\"100%\" radius=\"12px\" />",
    "desc": "Provide an accessible name when no visible label is used."
  },
  {
    "title": "Required and correction",
    "example": "<vq-autocomplete label=\"Fruit\" [required]=\"true\" validationMode=\"always\" [suggestions]=\"[{value:'Apple'},{value:'Banana'}]\" />",
    "desc": "Enter free text or choose a suggestion to satisfy required validation."
  },
  {"title": "Known suggestion validation", "example": "<vq-autocomplete label=\"Fruit\" [requireSelection]=\"true\" [suggestions]=\"[{value:'Apple',group:'Fruit',description:'Red'},{value:'Carrot',group:'Vegetable'}]\" selectionErrorText=\"Choose an available item\"/>", "desc": "Opt in to requireSelection to validate typed values against known enabled or previously selected suggestions. External resultQuery guards mismatched responses."}
],
};
