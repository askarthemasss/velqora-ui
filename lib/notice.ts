import {ChangeDetectionStrategy,Component,DestroyRef,ElementRef,afterRenderEffect,Injectable,computed,effect,inject,input,signal,untracked} from '@angular/core';
import {VqSnackBar} from './extras';

export type VqNoticeResult='action'|'dismissed'|'cancelled'|'overflow';
export interface VqNoticeOptions {action?:string;duration?:number;position?:'top'|'bottom';dismissLabel?:string;}
export interface VqNoticeRef {readonly id:number;readonly result:Promise<VqNoticeResult>;dismiss():void;}
export interface VqNotice {readonly id:number;readonly message:string;readonly action:string;readonly duration:number;readonly position:'top'|'bottom';readonly dismissLabel:string;}
interface Entry extends VqNotice {readonly settle:(result:VqNoticeResult)=>void;}

/** An application or injector-scoped queue. Only its host displays messages.
 * A queue never fetches data, has no global timers, and settles each notice once. */
@Injectable({providedIn:'root'})
export class VqNoticeService {
 private readonly entries=signal<readonly Entry[]>([]);
 private sequence=0;
 readonly count=computed(()=>this.entries().length);
 readonly current=computed<VqNotice|null>(()=>{const entry=this.entries()[0];if(!entry)return null;const {settle,...notice}=entry;return notice;});
 private readonly owner=signal<symbol|null>(null);
 readonly activeHost=this.owner.asReadonly();
 constructor(){inject(DestroyRef).onDestroy(()=>this.clear());}
 enqueue(message:string,options:VqNoticeOptions={}):VqNoticeRef {
   const id=++this.sequence;
   let settle!:(result:VqNoticeResult)=>void;
   const result=new Promise<VqNoticeResult>(resolve=>settle=resolve);
   const action=options.action?.trim()||'';
   const rawDuration=options.duration??(action?0:5000);
   const duration=Number.isFinite(rawDuration)?Math.max(0,Math.min(2147483647,rawDuration)):action?0:5000;
   if(this.entries().length>=50){settle('overflow');}
   else this.entries.update(items=>[...items,{id,message:String(message),action,duration,position:options.position==='top'?'top':'bottom',dismissLabel:options.dismissLabel||'Dismiss notification',settle}]);
   return {id,result,dismiss:()=>this.resolve(id,'cancelled')};
 }
 /** Complete a queued or visible notice exactly once. */
 resolve(id:number,result:VqNoticeResult){
   const item=this.entries().find(x=>x.id===id);if(!item)return;
   this.entries.update(items=>items.filter(x=>x.id!==id));item.settle(result);
 }
 clear(){const entries=this.entries();this.entries.set([]);for(const entry of entries)entry.settle('cancelled');}
 claim(token:symbol){if(this.owner()===null){this.owner.set(token);return true;}return this.owner()===token;}
 release(token:symbol){if(this.owner()===token)this.owner.set(null);}
}

/** Put one host near the app root, or within an explicitly provided modal service scope.
 * The currently active host releases ownership on destruction. */
@Component({selector:'vq-notice-host',changeDetection:ChangeDetectionStrategy.OnPush,imports:[VqSnackBar],styles:[`:host{display:contents}`],
 host:{'(focusin)':'remember($event)'},template:`@if(enabled()&&service.activeHost()===token){@for(item of visible();track item.id){
  <vq-snack-bar [open]="true" [message]="item.message" [action]="item.action" [duration]="item.duration" [position]="item.position" [dismissLabel]="item.dismissLabel"
    (actionPressed)="service.resolve(item.id,'action')" (dismissed)="service.resolve(item.id,'dismissed')"/>
 }}`})
export class VqNoticeHost {
 enabled=input(true);
 readonly token=Symbol('vq-notice-host');
 readonly service=inject(VqNoticeService);
 private readonly element=inject<ElementRef<HTMLElement>>(ElementRef);
 private previous:HTMLElement|null=null;
 private lastId:number|undefined;
 remember(event:FocusEvent){const target=event.relatedTarget;if(target instanceof HTMLElement&&!this.element.nativeElement.contains(target))this.previous=target;}
 readonly visible=computed(()=>{const item=this.service.current();return item?[item]:[]});
 constructor(){
   const service=this.service;inject(DestroyRef).onDestroy(()=>service.release(this.token));
   effect(()=>{const enabled=this.enabled(),host=service.activeHost();untracked(()=>{if(!enabled&&host===this.token)service.release(this.token);else if(enabled&&host===null)service.claim(this.token);});});
   afterRenderEffect(()=>{
     const id=this.enabled()&&service.activeHost()===this.token?service.current()?.id:undefined;
     if(this.lastId!==undefined&&this.lastId!==id){
       const doc=this.element.nativeElement.ownerDocument;
       if(this.previous?.isConnected&&doc.activeElement===doc.body)this.previous.focus({preventScroll:true});
       this.previous=null;
     }
     this.lastId=id;
   });
 }
}
