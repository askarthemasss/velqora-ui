/** Physical sides remain physical in RTL; start/end follow writing direction. */
export type VqTooltipPosition = 'top' | 'bottom' | 'left' | 'right' | 'start' | 'end';
type Side = Exclude<VqTooltipPosition, 'start' | 'end'>;
const opposite: Record<Side, Side> = {top:'bottom',bottom:'top',left:'right',right:'left'};

/** Position both tooltip presentations identically, including clipped viewports. */
export function placeTooltip(anchor: HTMLElement, panel: HTMLElement, requested: VqTooltipPosition): boolean {
  const win = anchor.ownerDocument.defaultView;
  if (!win) return false;
  const viewport = win.visualViewport;
  const left=viewport?.offsetLeft??0, top=viewport?.offsetTop??0;
  const right=left+(viewport?.width??anchor.ownerDocument.documentElement.clientWidth);
  const bottom=top+(viewport?.height??anchor.ownerDocument.documentElement.clientHeight);
  const rect=anchor.getBoundingClientRect(), gap=6, edge=6;
  if (rect.bottom<top || rect.top>bottom || rect.right<left || rect.left>right) return false;

  panel.style.width='max-content';
  panel.style.maxHeight=Math.max(0,bottom-top-2*edge)+'px';
  panel.style.overflowY='auto';
  const maxWidth=Math.max(0,right-left-2*edge);
  if (panel.getBoundingClientRect().width>maxWidth) panel.style.width=maxWidth+'px';
  const {width,height}=panel.getBoundingClientRect();
  const rtl=win.getComputedStyle(anchor).direction==='rtl';
  const prefer:Side=requested==='start'?(rtl?'right':'left'):requested==='end'?(rtl?'left':'right'):
    requested==='left'||requested==='right'||requested==='bottom'?requested:'top';
  const available:Record<Side,number>={left:rect.left-left,right:right-rect.right,top:rect.top-top,bottom:bottom-rect.bottom};
  const remaining=(side:Side)=>available[side]-(side==='left'||side==='right'?width:height)-gap-edge;
  const perpendicular:Side[]=prefer==='left'||prefer==='right'?['top','bottom']:['left','right'];
  perpendicular.sort((a,b)=>remaining(b)-remaining(a));
  const choices=[prefer,opposite[prefer],...perpendicular];
  // Prefer the requested side, then its opposite, then a perpendicular
  // side. When nothing fits, use the least clipped side and clamp to viewport.
  const side=choices.find(candidate=>remaining(candidate)>=0) ??
    choices.reduce((best,candidate)=>remaining(candidate)>remaining(best)?candidate:best);
  const x=side==='left'?rect.left-width-gap:side==='right'?rect.right+gap:rect.left+(rect.width-width)/2;
  const y=side==='top'?rect.top-height-gap:side==='bottom'?rect.bottom+gap:rect.top+(rect.height-height)/2;
  panel.style.left=Math.max(left+edge,Math.min(x,right-width-edge))+'px';
  panel.style.top=Math.max(top+edge,Math.min(y,bottom-height-edge))+'px';
  panel.dataset['position']=side;
  return true;
}
