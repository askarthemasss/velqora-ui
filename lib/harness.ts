/**
 * A driver-neutral, dependency-free component testing contract. An E2E adapter
 * should use the driver's real pointer/keyboard/fill operations and await
 * framework stability; the DOM adapter is for in-browser unit tests.
 */
export interface VqHarnessAdapter<N> {
  query(root:N,selector:string):Promise<readonly N[]>;
  text(node:N):Promise<string>;
  accessibleName?(node:N):Promise<string>;
  attribute(node:N,name:string):Promise<string|null>;
  property<T>(node:N,name:string):Promise<T>;
  click(node:N):Promise<void>;
  focus(node:N):Promise<void>;
  fill(node:N,value:string):Promise<void>;
  press?(node:N,key:string):Promise<void>;
  rootFor?(node:N):Promise<N>;
}
export class VqHarnessLoader<N> {
  constructor(readonly root:N,readonly adapter:VqHarnessAdapter<N>){}
  async all(selector:string):Promise<VqHarness<N>[]> {return (await this.adapter.query(this.root,selector)).map(host=>new VqHarness(host,this.adapter));}
  async one(selector:string):Promise<VqHarness<N>> {
    const matches=await this.all(selector);if(matches.length!==1)throw Error(`Expected exactly one harness host for ${selector}, found ${matches.length}`);
    return matches[0];
  }
  async field(selector:string):Promise<VqFieldHarness<N>>{return new VqFieldHarness((await this.one(selector)).host,this.adapter);}
  async button(selector:string):Promise<VqButtonHarness<N>>{return new VqButtonHarness((await this.one(selector)).host,this.adapter);}
  async choice(selector:string):Promise<VqChoiceHarness<N>>{return new VqChoiceHarness((await this.one(selector)).host,this.adapter);}
  async picker(selector:string):Promise<VqPickerHarness<N>>{return new VqPickerHarness((await this.one(selector)).host,this.adapter);}
  async dialog(selector:string):Promise<VqDialogHarness<N>>{return new VqDialogHarness((await this.one(selector)).host,this.adapter);}
  async roles(selector:string):Promise<VqRoleHarness<N>>{return new VqRoleHarness((await this.one(selector)).host,this.adapter);}
  async tabs(selector:string):Promise<VqTabsHarness<N>>{return new VqTabsHarness((await this.one(selector)).host,this.adapter);}
  async table(selector:string):Promise<VqTableHarness<N>>{return new VqTableHarness((await this.one(selector)).host,this.adapter);}
  async tree(selector:string):Promise<VqTreeHarness<N>>{return new VqTreeHarness((await this.one(selector)).host,this.adapter);}
  async checkboxes(selector:string):Promise<VqCheckHarness<N>>{return new VqCheckHarness((await this.one(selector)).host,this.adapter);}
  async range(selector:string):Promise<VqRangeHarness<N>>{return new VqRangeHarness((await this.one(selector)).host,this.adapter);}
  async overlay(selector:string):Promise<VqOverlayHarness<N>>{return new VqOverlayHarness((await this.one(selector)).host,this.adapter);}
}
export class VqHarness<N> {
  constructor(readonly host:N,protected readonly adapter:VqHarnessAdapter<N>){}
  async elements(selector:string):Promise<readonly N[]>{return this.adapter.query(this.host,selector);}
  protected async element(selector:string):Promise<N>{
    const nodes=await this.elements(selector);if(nodes.length!==1)throw Error(`Expected one ${selector}, found ${nodes.length}`);
    return nodes[0];
  }
  async text(){return this.adapter.text(this.host);}
  async errors(){return Promise.all((await this.elements('[role="alert"]')).map(node=>this.adapter.text(node)));}
  protected async linkedPopup(trigger:N):Promise<N>{const id=await this.adapter.attribute(trigger,'aria-controls');if(id&&this.adapter.rootFor){const matches=await this.adapter.query(await this.adapter.rootFor(trigger),'[id='+JSON.stringify(id)+']');if(matches.length===1)return matches[0];}return this.host;}
  /** Explicit aria-label or visible native text; adapters may provide a full accessible-name implementation. */
  protected async name(node:N){return (await this.adapter.accessibleName?.(node)??await this.adapter.attribute(node,'aria-label')??await this.adapter.text(node)).trim();}
  protected async uniqueNamed(nodes:readonly N[],name:string,kind:string):Promise<N>{const matches:N[]=[];for(const node of nodes)if(await this.name(node)===name.trim())matches.push(node);if(matches.length!==1)throw Error(`Expected exactly one ${kind} named ${name}, found ${matches.length}`);return matches[0];}
  protected async disabled(node:N){return !!await this.adapter.property<boolean>(node,'disabled')||await this.adapter.attribute(node,'aria-disabled')==='true';}
}
export class VqFieldHarness<N> extends VqHarness<N>{
  /** Textual single-editor fields only; multi-input ranges/choice groups need
   * their own typed driver rather than an arbitrary first editor. */
  editor(){return this.element('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):not([type=color]),textarea');}
  async value(){return this.adapter.property<string>(await this.editor(),'value');}
  async isDisabled(){return this.disabled(await this.editor());}
  async isReadOnly(){return !!await this.adapter.property<boolean>(await this.editor(),'readOnly');}
  async isInvalid(){return (await this.adapter.attribute(await this.editor(),'aria-invalid'))==='true';}
  async describedBy(){return (await this.adapter.attribute(await this.editor(),'aria-describedby')||'').split(/\s+/).filter(Boolean);}
  async focus(){await this.adapter.focus(await this.editor());}
  async setValue(value:string){const editor=await this.editor();if(await this.disabled(editor)||await this.adapter.property<boolean>(editor,'readOnly'))throw Error('Field is disabled or read-only');await this.adapter.fill(editor,value);}
  async press(key:string){if(!this.adapter.press)throw Error('Adapter does not implement real keyboard interactions');await this.adapter.press(await this.editor(),key);}
}
export class VqButtonHarness<N> extends VqHarness<N> {
  control(){return this.element('button,a[href],a[aria-disabled="true"]');}
  async isDisabled(){return this.disabled(await this.control());}
  async click(){const button=await this.control();if(await this.disabled(button))throw Error('Button is disabled');await this.adapter.click(button);}
}
export class VqChoiceHarness<N> extends VqHarness<N> {
  trigger(){return this.element('[role="combobox"]');}
  async isExpanded(){return await this.adapter.attribute(await this.trigger(),'aria-expanded')==='true';}
  async open(){const trigger=await this.trigger();if(await this.disabled(trigger)||await this.adapter.attribute(trigger,'aria-readonly')==='true')throw Error('Choice is disabled or read-only');if(!await this.isExpanded())await this.adapter.click(trigger);}
  private async optionNodes(){if(!await this.isExpanded())return [];return this.adapter.query(await this.linkedPopup(await this.trigger()),'[role="option"]');}
  async options(){
    const nodes=await this.optionNodes();
    return Promise.all(nodes.map(async node=>({text:await this.adapter.text(node),name:await this.name(node),selected:await this.adapter.attribute(node,'aria-selected')==='true',disabled:await this.disabled(node)})));
  }
  async choose(label:string){
    await this.open();const option=await this.uniqueNamed(await this.optionNodes(),label,'option');
    if(await this.disabled(option))throw Error('Choice option is disabled');
    await this.adapter.click(option);
  }
}
/** Date/time custom picker. Native OS pickers cannot be opened by a DOM adapter. */
export class VqPickerHarness<N> extends VqFieldHarness<N>{
  trigger(){return this.element('button[aria-expanded]');}
  async isExpanded(){return await this.adapter.attribute(await this.trigger(),'aria-expanded')==='true';}
  async open(){const trigger=await this.trigger();if(await this.disabled(trigger))throw Error('Picker disabled or read-only');if(!await this.isExpanded())await this.adapter.click(trigger);}
  async close(){const trigger=await this.trigger();if(await this.isExpanded())await this.adapter.click(trigger);}
  async chooseDate(accessibleLabel:string){
    await this.open();const root=await this.linkedPopup(await this.trigger()),matches:N[]=[];
    for(const button of await this.adapter.query(root,'[role="gridcell"] button'))if(await this.adapter.attribute(button,'aria-label')===accessibleLabel)matches.push(button);
    if(matches.length!==1)throw Error('Expected exactly one date named '+accessibleLabel);
    if(await this.disabled(matches[0]))throw Error('Date is disabled');await this.adapter.click(matches[0]);
  }
}
export class VqDialogHarness<N> extends VqHarness<N>{
  trigger(){return this.element(':scope > button[aria-haspopup="dialog"]');}
  async isOpen(){return (await this.elements(':scope > dialog[open]')).length>0;}
  async open(){if(!await this.isOpen()){const trigger=await this.trigger();if(await this.disabled(trigger))throw Error('Dialog trigger disabled');await this.adapter.click(trigger);}}
  async label(){return this.adapter.attribute(await this.element(':scope > dialog[open]'),'aria-label');}
  async dismiss(){
    const dialog=await this.element(':scope > dialog[open]'),header=await this.adapter.query(dialog,':scope > header button[aria-label]');
    if(header.length!==1)throw Error('Dialog has no unique semantic header dismissal; use close(label, occurrence) or escape()');
    if(await this.disabled(header[0]))throw Error('Dialog action disabled');await this.adapter.click(header[0]);
  }
  async close(accessibleLabel:string,occurrence?:number){
    const dialog=await this.element(':scope > dialog[open]'),matches:N[]=[];
    for(const button of await this.adapter.query(dialog,'button:not(:scope dialog button)'))if(await this.name(button)===accessibleLabel)matches.push(button);
    if(occurrence===undefined&&matches.length!==1)throw Error('Expected exactly one dialog button named '+accessibleLabel+'; choose occurrence explicitly for duplicates');
    const button=matches[occurrence??0];if(!button)throw Error('Requested dialog button occurrence does not exist');
    if(await this.disabled(button))throw Error('Dialog action disabled');await this.adapter.click(button);
  }
  async escape(){if(!this.adapter.press)throw Error('Adapter does not implement real keyboard interactions');const dialog=await this.element(':scope > dialog[open]');await this.adapter.press(dialog,'Escape');}
}
/** Scoped role-based operations for projected/custom components. This is not
 * a complete browser accessible-name algorithm: the adapter can provide one. */
export class VqRoleHarness<N> extends VqHarness<N>{
 async named(role:string,name:string){if(!/^[a-z][a-z-]*$/.test(role))throw Error('Invalid semantic role');const native:Record<string,string>={button:'button:not([role]),a[href][role=button]',link:'a[href]:not([role])',checkbox:'input[type=checkbox]:not([role])',radio:'input[type=radio]:not([role])',slider:'input[type=range]:not([role])',textbox:'textarea:not([role]),input:not([role]):not([type]),input[type=text]:not([role])',searchbox:'input[type=search]:not([role])'};return this.uniqueNamed(await this.elements('[role="'+role+'"]'+(native[role]?','+native[role]:'')),name,role);}
 async clickRole(role:string,name:string){const node=await this.named(role,name);if(await this.disabled(node))throw Error('Role target is disabled');await this.adapter.click(node);}
 async pressRole(role:string,name:string,key:string){if(!this.adapter.press)throw Error('Adapter does not implement real keyboard interactions');await this.adapter.press(await this.named(role,name),key);}
}
export class VqTabsHarness<N> extends VqRoleHarness<N>{
 private async tabNodes(){return this.adapter.query(await this.element(':scope > [role=tablist]'),'[role=tab]');}
 async selected(){const matches:N[]=[];for(const node of await this.tabNodes())if(await this.adapter.attribute(node,'aria-selected')==='true')matches.push(node);if(matches.length!==1)throw Error('Expected exactly one selected tab');return this.name(matches[0]);}
 async select(name:string){const node=await this.uniqueNamed(await this.tabNodes(),name,'tab');if(await this.disabled(node))throw Error('Tab disabled');await this.adapter.click(node);}
 async keys(name:string,key:string){if(!this.adapter.press)throw Error('Adapter does not implement real keyboard interactions');await this.adapter.press(await this.uniqueNamed(await this.tabNodes(),name,'tab'),key);}
}
export class VqTreeHarness<N> extends VqRoleHarness<N>{
 async select(name:string){await this.clickRole('treeitem',name);}
 async keys(name:string,key:string){await this.pressRole('treeitem',name,key);}
 async state(name:string){const node=await this.named('treeitem',name);return {selected:await this.adapter.attribute(node,'aria-selected')==='true',expanded:await this.adapter.attribute(node,'aria-expanded'),checked:await this.adapter.attribute(node,'aria-checked')};}
}
export class VqCheckHarness<N> extends VqHarness<N>{
 async named(name:string){return this.uniqueNamed(await this.elements('input[type=checkbox],input[type=radio],button[role=switch]'),name,'check');}
 async checked(name:string){return (await this.state(name))==='checked';}
 async state(name:string):Promise<'checked'|'unchecked'|'mixed'>{const node=await this.named(name),aria=await this.adapter.attribute(node,'aria-checked');if(aria==='mixed'||await this.adapter.property<boolean>(node,'indeterminate'))return 'mixed';return await this.adapter.property<boolean>(node,'checked')||aria==='true'?'checked':'unchecked';}
 async toggle(name:string){const node=await this.named(name);if(await this.disabled(node))throw Error('Check target is disabled');await this.adapter.click(node);}
}
export class VqRangeHarness<N> extends VqHarness<N>{
 async values(){return Promise.all((await this.elements('input[type=range]')).map(node=>this.adapter.property<string>(node,'value')));}
 async press(name:string,key:string){if(!this.adapter.press)throw Error('Adapter does not implement real keyboard interactions');const node=await this.uniqueNamed(await this.elements('input[type=range]'),name,'range thumb');if(await this.disabled(node))throw Error('Range thumb is disabled');await this.adapter.press(node,key);}
}
export class VqTableHarness<N> extends VqHarness<N>{
 private table(){return this.element(':scope > div > div > table');}
 async rows(){return Promise.all((await this.adapter.query(await this.table(),':scope > tbody > tr:not([aria-hidden=true])')).map(node=>this.adapter.text(node)));}
 async dimensions(){const table=await this.table();return {rows:await this.adapter.attribute(table,'aria-rowcount'),columns:await this.adapter.attribute(table,'aria-colcount')};}
 async sort(name:string){const button=await this.uniqueNamed(await this.adapter.query(await this.table(),':scope > thead > tr > th button'),name,'sort header');if(await this.disabled(button))throw Error('Sort target is disabled');await this.adapter.click(button);}
}
export class VqOverlayHarness<N> extends VqHarness<N>{
 trigger(){return this.element(':scope > button[aria-expanded]');}
 async isOpen(){return await this.adapter.attribute(await this.trigger(),'aria-expanded')==='true';}
 async open(){const trigger=await this.trigger();if(await this.disabled(trigger))throw Error('Popup trigger disabled');if(!await this.isOpen())await this.adapter.click(trigger);}
 async close(){const trigger=await this.trigger();if(await this.isOpen())await this.adapter.click(trigger);}
 async panelText(){if(!await this.isOpen())throw Error('Popup is closed');return this.adapter.text(await this.linkedPopup(await this.trigger()));}
}
export class VqDomHarnessAdapter implements VqHarnessAdapter<HTMLElement>{
  constructor(private readonly stabilize:()=>Promise<void>=async()=>{}){}
  async rootFor(node:HTMLElement){return node.ownerDocument.documentElement;}
  async query(root:HTMLElement,selector:string){await this.stabilize();return Array.from(root.querySelectorAll<HTMLElement>(selector));}
  async text(node:HTMLElement){await this.stabilize();return node.textContent?.trim()??'';}
  async accessibleName(node:HTMLElement){await this.stabilize();const labels=node.getAttribute('aria-labelledby')?.split(/\s+/).map(id=>node.ownerDocument.getElementById(id)?.textContent?.trim()).filter(Boolean).join(' ');if(labels)return labels;const explicit=node.getAttribute('aria-label');if(explicit!==null)return explicit;const nativeLabels='labels' in node?Array.from((node as HTMLInputElement).labels??[]).map(label=>label.textContent?.trim()).filter(Boolean).join(' '):'';const visibleText=(element:Node):string=>element.nodeType===3?element.textContent??'':element.nodeType===1&&(element as Element).matches('[aria-hidden=true],[hidden],script,style')?'':Array.from(element.childNodes).map(visibleText).join(' ');return nativeLabels||visibleText(node).replace(/\s+/g,' ').trim();}
  async attribute(node:HTMLElement,name:string){await this.stabilize();return node.getAttribute(name);}
  async property<T>(node:HTMLElement,name:string){await this.stabilize();return (node as unknown as Record<string,T>)[name];}
  async click(node:HTMLElement){node.click();await this.stabilize();}
  async focus(node:HTMLElement){node.focus();await this.stabilize();}
  async fill(node:HTMLElement,value:string){
    const window=node.ownerDocument.defaultView;
    if(!window||!(node instanceof window.HTMLInputElement||node instanceof window.HTMLTextAreaElement))throw Error('DOM adapter fill requires a native text editor');
    node.focus();node.value=value;node.dispatchEvent(new window.Event('input',{bubbles:true}));await this.stabilize();
  }
}
