import { Component,signal } from "@angular/core";
import {VqComment,VqCheckList,VqHashCode,VqWatermark} from "../../lib/utility-display";
import {VqImagePreview} from "../../lib/image-preview";
import {VqTable,type VqTableColumn,VqMention} from "../../lib/public-api";
import {FormControl,ReactiveFormsModule} from "@angular/forms";
import {VqCarousel} from "../../lib/carousel";
import {VqFloatButton} from "../../lib/floating";
import {VqAnchor,VqAffix} from "../../lib/navigation";
import { bootstrapApplication } from "@angular/platform-browser";
import { VqGrid,VqGridItem,VqToolbar,VqPageHeader,VqLayout,type VqToolbarCommand } from "../../lib/layout";
@Component({
 selector:"app-root",
 imports:[VqGrid,VqGridItem,VqToolbar,VqPageHeader,VqLayout,VqAnchor,VqAffix,VqFloatButton,VqCarousel,VqMention,VqTable,VqImagePreview,VqComment,VqCheckList,VqHashCode,VqWatermark,ReactiveFormsModule],
 template:`
  <button id="theme" (click)="dark.set(!dark())">Theme</button><button id="direction" (click)="rtl.set(!rtl())">Direction</button>
  <main [style.color-scheme]="dark()?'dark':'light'" [attr.dir]="rtl()?'rtl':'ltr'">
    <vq-grid id="responsive" [gapX]="12" [gapY]="8">
      <vq-grid-item id="grid-first" [responsive]="{xs:24,sm:12,md:8,lg:6}"><div class="tile">First</div></vq-grid-item>
      <vq-grid-item id="grid-second" [responsive]="{xs:24,sm:12,md:8,lg:6}"><div class="tile">Second</div></vq-grid-item>
      <vq-grid-item id="grid-third" [responsive]="{xs:24,sm:12,md:8,lg:6}"><div class="tile">Third</div></vq-grid-item>
      <vq-grid-item id="grid-clamp" [span]="999"><div class="tile">{{long}}</div></vq-grid-item>
    </vq-grid>
    <div style="width:min(100%,350px)"><vq-grid id="narrow" [columns]="12"><vq-grid-item id="narrow-first" [responsive]="{xs:12,md:6}">Narrow first</vq-grid-item><vq-grid-item id="narrow-second" [responsive]="{xs:12,md:6}">Narrow second</vq-grid-item></vq-grid></div>
    <vq-grid id="data-grid" [columns]="2" [tiles]="[{id:'a',label:'Tile A',span:1},{id:'b',label:'Tile B',description:'Details',span:1}]"/>
    <vq-grid id="rows" [columns]="2" [rowHeight]="24" [gapY]="4"><vq-grid-item id="tall" [span]="1" [rowSpan]="2"><div class="tile">Tall</div></vq-grid-item><vq-grid-item [span]="1">1</vq-grid-item><vq-grid-item [span]="1">2</vq-grid-item></vq-grid>
    <vq-toolbar id="commands" title="Editor" ariaLabel="Edit commands" [commands]="commands()" (activated)="activated($event)" appearance="bordered"/>
    <output id="event">{{event()}}</output>
    <button id="disable-all" (click)="allDisabled.set(!allDisabled())">Toggle disabled commands</button>
    <vq-toolbar id="projected" title="Projected"><button vqToolbarActions>Native action</button></vq-toolbar>
    <vq-page-header id="pageheader" title="Deployment" subtitle="Settings and policy" [headingLevel]="2" [bordered]="true" [showBack]="true" (back)="backCount.update(n=>n+1)" [backDisabled]="backDisabled()">
      <nav vqPageBreadcrumbs aria-label="Location">Projects / Deployment</nav>
      <span vqPageTags>Active</span><button vqPageActions>Run</button>
      <p>Details of deployment</p>
    </vq-page-header>
    <button id="disable-back" (click)="backDisabled.set(!backDisabled())">Toggle back</button><output id="backs">{{backCount()}}</output>
    <div [style.width]="narrowLayout()?'min(100%,400px)':'100%'">
      <vq-layout id="layout" [side]="side()" [(sidebarOpen)]="open" [(compactSidebarOpen)]="compactOpen" (compactChange)="mode.set($event)" contentLabel="Content">
        <strong vqLayoutHeader>Workspace</strong>
        <nav vqLayoutSidebar aria-label="Project navigation"><a href="#home">Home</a> <button id="inside">Sidebar action</button></nav>
        <article><h3>Dashboard</h3><p>{{long}}</p><button id="content-action">Content action</button></article>
        <small vqLayoutFooter>Footer information</small>
      </vq-layout>
    </div>
    <button id="side" (click)="side.set(side()==='start'?'end':'start')">Switch side</button>
    <button id="narrow-layout" (click)="narrowLayout.set(!narrowLayout())">Resize layout</button>
    <button id="switch-floating" (click)="floatingMode.set(floatingMode()==='over'?'push':'over')">Switch floating mode</button>
    <vq-layout id="floating-layout" [sidebarMode]="floatingMode()" [compactMode]="floatingMode()" [side]="side()" [(sidebarOpen)]="floatingOpen" [(compactSidebarOpen)]="floatingCompactOpen" headerText="Project" sidebarText="Navigation"><article style="min-height:220px"><button id="floating-content">Main action</button><p>Content remains available when the sidebar closes.</p></article></vq-layout>
    <vq-layout id="text-layout" headerText="Text header" sidebarText="Text sidebar" footerText="Text footer" [breakpoint]="240">Content text</vq-layout>
    <div id="nav-region" #navRegion style="height:180px;overflow:auto;border:4px solid transparent">
      <vq-anchor [items]="[{id:'section-one',label:'One'},{id:'section-two',label:'Two'},{id:'section-three',label:'Disabled',disabled:true}]" [scrollContainer]="navRegion" [(activeId)]="anchorActive" (activated)="anchorEvent.set($event)"/>
      <section id="section-one" style="height:240px">First section</section><section id="section-two" style="height:80px">Second section</section><section id="section-three" style="height:24px">Disabled section</section>
    </div><output id="anchor-active">{{anchorActive()}}</output><output id="anchor-event">{{anchorEvent()}}</output>
    <div id="affix-region" style="height:160px;overflow:auto;border:4px solid transparent"><div style="height:90px">Before</div><vq-affix [offset]="4" (affixedChange)="affixed.set($event)"><button type="button">Sticky</button></vq-affix><div style="height:300px">After</div></div><output id="affix-state">{{affixed()}}</output>
    <div style="height:220px;position:relative;transform:translateZ(0)"><div id="float-region" #floatRegion style="height:220px;overflow:auto"><div style="height:420px">Content</div></div><vq-float-button position="absolute" [scrollContainer]="floatRegion" [actions]="[{id:'edit',label:'Edit',icon:'edit'},{id:'locked',label:'Locked',disabled:true}]" [backToTop]="true" (activated)="floatEvent.set($event)"/></div><output id="float-event">{{floatEvent()}}</output>
    <button id="enable-auto" (click)="autoCarousel.set(!autoCarousel())">Toggle autoplay</button><vq-carousel id="carousel" [items]="[{id:'a',label:'First'},{id:'b',label:'Second'},{id:'c',label:'Third'}]" [(index)]="carouselIndex" [autoplay]="autoCarousel()" [interval]="1000" [loop]="true"/><output id="carousel-index">{{carouselIndex()}}</output><ng-template #slide let-item><strong>Projected {{item.label}}</strong><input aria-label="Slide input"/></ng-template><vq-carousel id="projected-carousel" [slideTemplate]="slide" [items]="[{id:'a',label:'Alpha'},{id:'b',label:'Beta'}]"/>
    <vq-float-button id="long-floating" [position]="'fixed'" [actions]="manyActions" [(expanded)]="longOpen" side="start"/><button id="many-actions" (click)="longOpen.set(!longOpen())">Toggle long list</button>
    <vq-mention id="mention-direct" label="Message" [(value)]="mentionText" [suggestions]="mentionSuggestions" [triggers]="['@','#']" (suggestionSelected)="selectedMention.set($event.value)" (queryChange)="queryMention.set($event.trigger+$event.query)"/><output id="mention-text">{{mentionText()}}</output><output id="mention-picked">{{selectedMention()}}</output><output id="mention-query">{{queryMention()}}</output>
    <vq-mention id="mention-reactive" label="Reactive message" [formControl]="mentionControl" [suggestions]="mentionSuggestions"/><button id="reset-mention" (click)="mentionControl.reset('')">Reset mention</button><output id="reactive-mention">{{mentionControl.value}}</output>
    <vq-image-preview id="image-preview" [items]="images()" [(index)]="imageIndex"/><output id="image-index">{{imageIndex()}}</output><button id="repair-image" (click)="repairImage()">Repair broken image</button>
    <vq-comment id="comment" author="Alex" date="Today" dateTime="2027-01-01" content="Review completed"><button vqCommentActions type="button" (click)="commentAction.set(true)">Reply</button><vq-comment vqCommentReplies author="Maria" content="Thanks"/></vq-comment><output id="comment-action">{{commentAction()}}</output>
    <vq-check-list id="checklist" [(items)]="checklist" [showTrigger]="true" (changed)="checkEvent.set($event.id)" (dismissed)="checkDismissed.set(true)"/><output id="check-event">{{checkEvent()}}</output><output id="check-dismissed">{{checkDismissed()}}</output>
    <vq-hash-code id="hash-code" [value]="hashValue()" mode="grouped" [groupSize]="3"/><button id="replace-hash" (click)="hashValue.set('new hash')">Replace hash</button>
    <vq-watermark id="watermark" [text]="['Internal','Draft']" [opacity]=".25" [rotation]="-30"><div style="height:140px"><button id="watermark-action" (click)="watermarkClicked.set(true)">Action through watermark</button></div></vq-watermark><output id="watermark-clicked">{{watermarkClicked()}}</output>
    <vq-table id="typed-table" [columnDefinitions]="tableDefs()" [rows]="typedRows" [searchable]="true" [stickyHeader]="true" maxHeight="100px"/><button id="hide-columns" (click)="tableDefs.set([{key:'hidden',hidden:true}])">Hide all</button>
    <vq-table id="virtual-table" [columns]="['name']" [rows]="virtualRows()" (keydown.f2)="virtualRows.set([{id:'new',name:'Replacement'}])" [virtualRowHeight]="48" [virtualViewportHeight]="240" [virtualOverscan]="2" [stickyHeader]="true" [selectable]="true" [(selectedIds)]="virtualSelected" [searchable]="true" [(filterText)]="virtualFilter"/><output id="virtual-selected">{{virtualSelected().join('|')}}</output>
    <output id="open">{{open()}}</output><output id="compact-open">{{compactOpen()}}</output><output id="mode">{{mode()}}</output>
  </main>
 `,
 styles:[`main{padding:8px;background:Canvas;color:CanvasText;display:grid;gap:12px;min-width:0} :host{display:block;min-width:0} .tile{box-sizing:border-box;height:100%;min-width:0;background:color-mix(in srgb,#6241ba 10%,Canvas);padding:4px;overflow-wrap:anywhere} nav{display:flex;gap:6px;flex-wrap:wrap} article p{overflow-wrap:anywhere}`]
})
class App {
 dark=signal(false);rtl=signal(false);event=signal("");pressed=signal(false);allDisabled=signal(false);backCount=signal(0);backDisabled=signal(false);
 narrowLayout=signal(false);side=signal<"start"|"end">("start");open=signal(true);compactOpen=signal(false);mode=signal(false);
 floatingMode=signal<"over"|"push">("over");floatingOpen=signal(false);floatingCompactOpen=signal(false);
 anchorActive=signal<string|null>(null);anchorEvent=signal("");affixed=signal(false);
 floatEvent=signal<string|null>(null);
 autoCarousel=signal(false);carouselIndex=signal(0);
 longOpen=signal(false);manyActions=Array.from({length:18},(_,i)=>({id:String(i),label:"Action "+i}));
 mentionText=signal("");selectedMention=signal("");queryMention=signal("");mentionControl=new FormControl("",{nonNullable:true});mentionSuggestions=[{value:"alex",label:"Alex"},{value:"locked",label:"Locked",disabled:true},{value:"maria",label:"Maria"}];
 images=signal([{"id": "one", "src": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAIAAAAuKetIAAAAWklEQVR4nO3PsQkAIAxE0czmBo7qSDZOYeEMCQgpHlz9uRdzrNTOvqn97gcAAAAAAAAAAAAAQBnQ7VC2DwAAAAAAAAAAAABQB3Q7lO0DAAAAAAAAAAAAAJT7DxuZK2nvROLwAAAAAElFTkSuQmCC", "alt": "Violet checkerboard", "caption": "Original sample pattern one"}, {"id": "two", "src": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAIAAAAuKetIAAAAWklEQVR4nO3PsQkAIAxE0ezgivZO6w6uYOcMCQgpHlz9uRdjzdT2Pan97gcAAAAAAAAAAAAAQBnQ7VC2DwAAAAAAAAAAAABQB3Q7lO0DAAAAAAAAAAAAAJT7D33rqTwIAAr+AAAAAElFTkSuQmCC", "alt": "Green checkerboard", "caption": "Original sample pattern two"},{"id":"broken","src":"broken-image.png","alt":"Broken image"},{"id":"unsafe","src":"javascript:alert(1)","alt":"Unsafe image"}]);repairImage(){this.images.update(xs=>xs.map(x=>x.id==="broken"?{...x,src:xs[1].src}:x));}imageIndex=signal(0);
 commentAction=signal(false);checklist=signal<readonly import("../../lib/utility-display").VqChecklistItem[]>([{id:"one",label:"First",checked:true},{id:"two",label:"Second",checked:false},{id:"three",label:"Disabled",checked:false,disabled:true}]);checkEvent=signal("");checkDismissed=signal(false);hashValue=signal("abcdef123456");watermarkClicked=signal(false);
 typedRows=[{id:"a",name:"Charlie",amount:12,secret:"secret needle"},{id:"b",name:"Beta",amount:-2,secret:"secret needle"},{id:"c",name:"Alpha",amount:3,secret:"secret needle"},{id:"d",name:"Delta",amount:9,secret:"secret needle"},{id:"e",name:"Echo",amount:2,secret:"secret needle"}];
 tableDefs=signal<readonly VqTableColumn[]>([{key:"name",label:"Name",rowHeader:true,compare:(a,b)=>String(a["name"]).length-String(b["name"]).length},{key:"amount",label:"Total",align:"end",width:"6rem",value:row=>Number(row["amount"])*2,searchable:false},{key:"secret",hidden:true}]);
 virtualRows=signal(Array.from({length:10000},(_,i)=>({id:String(i),name:"Row "+i})));virtualSelected=signal(["0"]);virtualFilter=signal("");
 long="A".repeat(180);
 commands=()=>[
 {id:"undo",label:"Undo",icon:"↶",iconOnly:true,disabled:this.allDisabled()},
 {id:"invalid",label:"Locked",disabled:true},
 {id:"bold",label:"Bold",pressed:this.pressed(),disabled:this.allDisabled()},
 {id:"save",label:"Save",disabled:this.allDisabled()}
 ];
 activated(command:VqToolbarCommand){this.event.set(command.id);if(command.id==="bold")this.pressed.update(v=>!v);}
}
bootstrapApplication(App);
