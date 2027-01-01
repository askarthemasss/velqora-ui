import {fragmentKey} from './dom-id';
import {ChangeDetectionStrategy,Component,ElementRef,afterRenderEffect,computed,inject,input,model,output,signal,viewChild} from '@angular/core';
export interface VqAnchorItem{id:string;label:string;disabled?:boolean;}
function bounded(value:number,min:number,max:number,fallback:number){return Number.isFinite(value)?Math.max(min,Math.min(max,value)):fallback;}
/** Native fragment links and caller-visible active section. No navigation interception or forced scrolling. */
@Component({selector:'vq-anchor',changeDetection:ChangeDetectionStrategy.OnPush,
 styles:[`
 :host{display:block;min-width:0;max-width:100%}
 :host([data-sticky=true]){position:sticky;inset-block-start:var(--vq-anchor-offset,0px)}
 nav{display:grid;gap:.2rem;border-inline-start:1px solid var(--vq-border,#9598ad);padding-inline-start:.5rem}
 a,span{display:block;text-decoration:none;color:inherit;padding:.35rem .5rem;border-radius:var(--vq-radius,8px);overflow-wrap:anywhere;min-height:2rem;box-sizing:border-box}
 a:hover,a[aria-current=location]{background:color-mix(in srgb,var(--vq-accent,#5344ce) 12%,var(--vq-surface,Canvas))}
 a[aria-current=location]{font-weight:650;border-inline-start:2px solid var(--vq-accent,#5344ce)}
 a:focus-visible{outline:2px solid var(--vq-focus,var(--vq-accent,#5344ce));outline-offset:1px}
 span[aria-disabled=true]{opacity:.5}
 @media(pointer:coarse){a{min-height:44px}}
 `],host:{'[attr.data-sticky]':'sticky()','[style.--vq-anchor-offset]':'safeOffset()+"px"'},
 template:`<nav [attr.aria-label]="ariaLabel()">@for(item of uniqueItems();track item.id){@if(item.disabled){<span aria-disabled="true">{{item.label}}</span>}@else{<a [href]="fragment(item.id)" [attr.aria-current]="activeId()===item.id?'location':null" (click)="activated.emit(item.id)">{{item.label}}</a>}}</nav>`})
export class VqAnchor{
 items=input<readonly VqAnchorItem[]>([]);activeId=model<string|null>(null);ariaLabel=input('On this page');offset=input(0);sticky=input(false);scrollContainer=input<HTMLElement|null>(null);activated=output<string>();
 safeOffset=computed(()=>bounded(this.offset(),0,10000,0));
 uniqueItems=computed(()=>{const seen=new Set<string>();return this.items().filter(item=>!!item.id&&fragmentKey(item.id)!==null&&!seen.has(item.id)&&!!seen.add(item.id));});
 private readonly host=inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
 fragment(id:string){return '#'+(fragmentKey(id)??'');}
 constructor(){afterRenderEffect(cleanup=>{
   const entries=this.uniqueItems(),offset=this.safeOffset(),container=this.scrollContainer();const doc=this.host.ownerDocument,win=doc.defaultView;if(!win)return;
   let frame=0;
   const sectionFor=(id:string)=>container?Array.from(container.querySelectorAll<HTMLElement>('[id]')).find(el=>el.id===id)??null:doc.getElementById(id);
   const update=()=>{
     frame=0;const start=container?container.getBoundingClientRect().top+container.clientTop:0,top=start+offset,max=container?start+container.clientHeight:win.innerHeight;
     const sections=entries.filter(entry=>!entry.disabled).map(entry=>({id:entry.id,el:sectionFor(entry.id)})).filter(entry=>!!entry.el&&(!container||container.contains(entry.el)));
     const rects=sections.map(section=>({id:section.id,rect:section.el!.getBoundingClientRect()}));
     const above=rects.filter(x=>x.rect.top<=top+8&&x.rect.bottom>top).sort((a,b)=>b.rect.top-a.rect.top);
     const visible=rects.filter(x=>x.rect.bottom>top&&x.rect.top<max).sort((a,b)=>a.rect.top-b.rect.top);
     const scroll=container??doc.scrollingElement;const atEnd=!!scroll&&scroll.scrollHeight>scroll.clientHeight+1&&scroll.scrollHeight-scroll.clientHeight-scroll.scrollTop<=1;this.activeId.set((atEnd?visible.at(-1)?.id:null)??above[0]?.id??visible[0]?.id??null);
   };
   const schedule=()=>{if(!frame)frame=win.requestAnimationFrame(update);};
   const root=container??doc;root.addEventListener('scroll',schedule,{capture:true,passive:true});win.addEventListener('resize',schedule);win.addEventListener('hashchange',schedule);
   const observer=typeof win.ResizeObserver==='function'?new win.ResizeObserver(schedule):null;observer?.observe(container??doc.documentElement);
   for(const entry of entries){const section=sectionFor(entry.id);if(section)observer?.observe(section);}
   schedule();cleanup(()=>{if(frame)win.cancelAnimationFrame(frame);observer?.disconnect();root.removeEventListener('scroll',schedule,true);win.removeEventListener('resize',schedule);win.removeEventListener('hashchange',schedule);});
 });}
}
/** Native CSS sticky affinity inside the nearest scroll ancestor. Sentinels
 * measure the actual stuck position without changing document flow. */
@Component({selector:'vq-affix',changeDetection:ChangeDetectionStrategy.OnPush,
 styles:[`
 :host{display:contents}
 .vq-affix-sentinel{display:block;height:0;min-height:0;width:0;pointer-events:none}
 .vq-affix-panel{position:sticky;z-index:var(--vq-affix-z,10)}
 .vq-affix-panel[data-side=top]{top:var(--vq-affix-offset,0px)}
 .vq-affix-panel[data-side=bottom]{bottom:var(--vq-affix-offset,0px)}
 `],
 template:`<span #before class="vq-affix-sentinel" aria-hidden="true"></span><div #panel class="vq-affix-panel" [attr.data-side]="side()" [style.--vq-affix-offset]="safeOffset()+'px'" [style.--vq-affix-z]="safeZ()" [attr.data-affixed]="affixed()"><ng-content/></div><span #after class="vq-affix-sentinel" aria-hidden="true"></span>`})
export class VqAffix{
 side=input<'top'|'bottom'>('top');offset=input(0);zIndex=input(10);affixedChange=output<boolean>();readonly affixed=signal(false);
 safeOffset=computed(()=>bounded(this.offset(),0,10000,0));safeZ=computed(()=>Math.trunc(bounded(this.zIndex(),0,2147483647,10)));
 private before=viewChild<ElementRef<HTMLElement>>('before');private after=viewChild<ElementRef<HTMLElement>>('after');private panel=viewChild<ElementRef<HTMLElement>>('panel');
 constructor(){afterRenderEffect(cleanup=>{
   const panel=this.panel()?.nativeElement,before=this.before()?.nativeElement,after=this.after()?.nativeElement,offset=this.safeOffset(),side=this.side();if(!panel||!before||!after)return;
   const doc=panel.ownerDocument,win=doc.defaultView;if(!win)return;
   let root:HTMLElement|null=panel.parentElement;
   while(root&&root!==doc.body){const style=win.getComputedStyle(root);if(/auto|scroll|hidden/.test(style.overflowY))break;root=root.parentElement;}
   const scroller=root&&root!==doc.body?root:null;let frame=0;
   const update=()=>{frame=0;const rect=panel.getBoundingClientRect(),start=scroller?scroller.getBoundingClientRect().top+scroller.clientTop:0,end=scroller?start+scroller.clientHeight:win.innerHeight;const stuck=side==='top'?before.getBoundingClientRect().top<start+offset-1&&Math.abs(rect.top-start-offset)<2:after.getBoundingClientRect().bottom>end-offset+1&&Math.abs(rect.bottom-end+offset)<2;if(stuck!==this.affixed()){this.affixed.set(stuck);this.affixedChange.emit(stuck);}};
   const schedule=()=>{if(!frame)frame=win.requestAnimationFrame(update);};
   const target=scroller??doc;target.addEventListener('scroll',schedule,{capture:true,passive:true});win.addEventListener('resize',schedule);
   const observer=typeof win.ResizeObserver==='function'?new win.ResizeObserver(schedule):null;observer?.observe(panel);if(scroller)observer?.observe(scroller);schedule();
   cleanup(()=>{if(frame)win.cancelAnimationFrame(frame);observer?.disconnect();target.removeEventListener('scroll',schedule,true);win.removeEventListener('resize',schedule);});
 });}
}
