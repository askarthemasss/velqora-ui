import { Component, signal } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { VqAvatar, VqAvatarGroup, VqDescriptions, VqList, type VqListItem } from "../../lib/display";

const good = "data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='20'%20height='20'%3E%3Crect%20width='20'%20height='20'%20fill='blue'/%3E%3C/svg%3E";
@Component({
 selector:"app-root",
 imports:[VqAvatar,VqAvatarGroup,VqDescriptions,VqList],
 template:`
  <button id="theme" (click)="dark.set(!dark())">Theme</button><button id="direction" (click)="rtl.set(!rtl())">Direction</button>
  <main [style.color-scheme]="dark()?'dark':'light'" [attr.dir]="rtl()?'rtl':'ltr'">
   <section>
    <vq-avatar id="avatar" name="Ada Lovelace" [src]="src()" [srcSet]="srcSet()" [sizes]="sizes()" [shape]="shape()" (imageError)="errors.update(n=>n+1); lastError.set($event)" (imageLoad)="loads.update(n=>n+1); lastLoad.set($event)" />
    <vq-avatar id="deco" name="Decorative" [decorative]="true" [size]="200" shape="square" />
    <vq-avatar id="icon" ariaLabel="Team" icon="T" size="small"/>
    <button id="bad" (click)="src.set('/missing.png')">Bad image</button>
    <button id="good" (click)="src.set(good)">Good image</button>
    <button id="empty" (click)="src.set('')">No image</button>
    <button id="srcset" (click)="src.set(null);srcSet.set(good+' 1x')">Srcset only</button>
    <button id="badset" (click)="srcSet.set('/missing-set.png 1x')">Bad srcset</button>
    <button id="goodset" (click)="srcSet.set(good+' 1x')">Good srcset</button>
    <button id="both" (click)="src.set(good);srcSet.set(good+' 1x')">Both sources</button>
    <button id="no-set" (click)="srcSet.set('')">No srcset</button>
    <button id="shape" (click)="shape.set('square')">Shape</button>
    <output id="last-error">{{lastError()}}</output><output id="last-load">{{lastLoad()}}</output>
    <output id="errors">{{errors()}}</output><output id="loads">{{loads()}}</output>
   </section>
   <vq-avatar-group id="avatars" [items]="people" [max]="2" size="small" [(expanded)]="expanded"/>
   <output id="expanded">{{expanded()}}</output>
   <vq-avatar-group id="empty-group" />
   <vq-avatar-group id="all-hidden" [items]="people" [max]="0" />
   <ng-template #detail let-item><b>{{item.label}} content</b></ng-template>
   <vq-descriptions id="descriptions" title="Details" [items]="[
     {id:'a',label:'Name',value:'Velqora'},
     {id:'b',label:'Long value',value:long,span:2},
     {id:'c',label:'Zero',value:0},
     {id:'d',label:'False',value:false},
     {id:'e',label:'Missing',value:null},
     {id:'f',label:'Custom',valueTemplate:detail,span:999}
   ]" [columns]="3" [bordered]="true" [layout]="vertical()?'vertical':'horizontal'" [loading]="loading()" />
   <button id="layout" (click)="vertical.set(!vertical())">Layout</button><button id="loading" (click)="loading.set(!loading())">Loading</button>
   <vq-descriptions id="empty-desc" />
   <vq-list id="plain" [items]="items" ariaLabel="Plain items"/>
   <vq-list id="nav" mode="navigation" [items]="items" ariaLabel="Navigation"/>
   <vq-list id="action" mode="action" [items]="items" ariaLabel="Actions" (activated)="activated.set($event.id)" [bordered]="true"/>
   <output id="activated">{{activated()}}</output>
   <vq-list id="list-status" [loading]="loading()"/>
  </main>
 `,
 styles:[`main{padding:8px;background:Canvas;color:CanvasText;display:grid;gap:12px;min-width:0} :host{display:block;min-width:0} section{display:flex;flex-wrap:wrap;gap:8px;min-width:0}output{max-width:100%;overflow-wrap:anywhere}`]
})
class App {
 readonly good=good;
 src=signal<string|null>("");srcSet=signal("");sizes=signal("");shape=signal<"circle"|"square">("circle");errors=signal(0);loads=signal(0);lastError=signal("");lastLoad=signal("");
 dark=signal(false);rtl=signal(false);expanded=signal(false);vertical=signal(false);loading=signal(false);activated=signal("");
 long="A".repeat(180);
 people=[{id:"1",name:"Ada Lovelace"},{id:"2",name:"Grace Hopper"},{id:"3",name:"Alan Turing"},{id:"4",name:"Katherine Johnson"}];
 items:VqListItem[]=[{id:"good",title:"Project",description:"Details",href:"/project",avatar:this.people[0],meta:"Today"},{id:"disabled",title:"Disabled",href:"/disabled",disabled:true},{id:"unsafe",title:"Unsafe",description:this.long,href:"javascript:alert(1)"},{id:"external",title:"External",href:"https://example.com/",external:true},{id:"protocol",title:"Protocol",href:"//evil.example/"},{id:"backslash",title:"Backslash",href:"/\\evil.example/"}];
}
bootstrapApplication(App);
