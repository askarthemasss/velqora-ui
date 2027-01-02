import { afterRenderEffect, ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, inject, input, model, signal, untracked } from '@angular/core';
import { VqIcon } from './icon';

export type VqSortDirection='ascending'|'descending';
export interface VqSortState {readonly column:string;readonly direction:VqSortDirection}
/** Shared deterministic three-state sort cycle. */
export function nextVqSort(current:VqSortState|null,column:string,start:VqSortDirection='ascending',disableClear=false):VqSortState|null{
  if(!current||current.column!==column)return {column,direction:start};
  if(current.direction===start)return {column,direction:start==='ascending'?'descending':'ascending'};
  return disableClear?{column,direction:start}:null;
}
/** Reusable sort header, with caller-owned sorting of the underlying dataset. */
@Component({
  selector:'vq-sort',changeDetection:ChangeDetectionStrategy.OnPush,imports:[VqIcon],
  styles:[`
    :host{display:inline-flex;vertical-align:middle;max-width:100%;min-width:0;font:inherit}
    button{display:inline-flex;align-items:center;gap:.375rem;max-width:100%;min-width:24px;min-height:24px;background:transparent;border:0;font:inherit;font-weight:600;color:inherit;border-radius:4px;padding:.25rem .4rem;text-align:start;cursor:pointer}
    button:focus-visible{outline:2px solid var(--vq-focus,var(--vq-accent,#5344ce));outline-offset:2px}
    button:disabled{opacity:.5;cursor:not-allowed}
    .vq-sort-title{overflow-wrap:anywhere;min-width:0}
    .vq-sort-icon{display:flex;align-items:center;flex:none;color:var(--vq-sort-icon,currentColor)}
    .vq-sort-unsorted{font-size:.9em;line-height:1;opacity:.72}
    .vq-sort-live{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
    @media(pointer:coarse){button{min-height:44px;min-width:44px}}
  `],
  template:`<button type="button" [disabled]="disabled()||!column()" [attr.aria-label]="actionLabel()" (click)="activate()"><span class="vq-sort-title">{{label()||column()}}</span><span class="vq-sort-icon" aria-hidden="true">@if(direction();as sorted){<vq-icon [name]="sorted==='ascending'?'up':'down'" [decorative]="true"/>}@else{<span class="vq-sort-unsorted">↕</span>}</span></button><span role="status" class="vq-sort-live" aria-live="polite">{{announcement()}}</span>`
})
export class VqSort {
  column=input.required<string>();
  label=input('');
  state=model<VqSortState|null>(null);
  start=input<VqSortDirection>('ascending');
  disableClear=input(false);
  disabled=input(false);
  ascendingLabel=input('ascending');
  descendingLabel=input('descending');
  clearLabel=input('Clear sort');
  sortLabel=input('Sort');
  announcement=signal('');
  direction=computed(()=>this.state()?.column===this.column()?this.state()!.direction:null);
  next=computed(()=>nextVqSort(this.state(),this.column(),this.start(),this.disableClear()));
  actionLabel=computed(()=>{
    const label=this.label()||this.column(),direction=this.direction(),next=this.next();
    const action=next?this.sortLabel()+' '+label+' '+this.directionLabel(next.direction):this.clearLabel()+' '+label;
    return direction?label+' '+this.directionLabel(direction)+'. '+action:action;
  });
  private readonly host=inject(ElementRef<HTMLElement>).nativeElement;
  private readonly destroy=inject(DestroyRef);
  private header:HTMLTableCellElement|null=null;
  private original:string|null=null;
  constructor(){
    this.destroy.onDestroy(()=>this.restoreHeader());
    afterRenderEffect(()=>{
      const direction=this.direction();
      untracked(()=>{
        const header=this.host.closest('th');
        if(header!==this.header){this.restoreHeader();this.header=header;this.original=header?.getAttribute('aria-sort')??null;}
        if(!header)return;
        if(direction)header.setAttribute('aria-sort',direction);else header.removeAttribute('aria-sort');
      });
    });
  }
  private restoreHeader(){
    if(this.header){if(this.original===null)this.header.removeAttribute('aria-sort');else this.header.setAttribute('aria-sort',this.original);}
    this.header=null;
  }
  private directionLabel(direction:VqSortDirection){return direction==='ascending'?this.ascendingLabel():this.descendingLabel();}
  activate(){
    if(this.disabled()||!this.column())return;
    const next=this.next();
    this.state.set(next);
    this.announcement.set(next?(this.label()||this.column())+' '+this.directionLabel(next.direction):this.clearLabel());
  }
}
