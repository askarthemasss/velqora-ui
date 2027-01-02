/** Physical sides remain physical in RTL; start/end follow writing direction. */
export type VqTooltipPosition = 'top' | 'bottom' | 'left' | 'right' | 'start' | 'end';
type Side = Exclude<VqTooltipPosition, 'start' | 'end'>;
const opposite: Record<Side, Side> = {top:'bottom',bottom:'top',left:'right',right:'left'};

interface AnchorRect {left:number;top:number;right:number;bottom:number;width:number;height:number;}
/** DOM ancestors above these actual native top-layer boundaries do not clip or
 * establish fixed containing blocks for the top-layer content. Guard selectors
 * for browsers where a given native layer API is unavailable. */
export function isNativeTopLayer(el:Element):boolean{
  if(el.ownerDocument.fullscreenElement===el)return true;
  try{if(el.matches(':popover-open'))return true;}catch{}
  if(el.tagName==='DIALOG')try{return el.matches(':modal');}catch{}
  return false;
}
/** Intersect the anchor with the real visual viewport and ordinary ancestor
 * overflow clip rectangles. Popup geometry is not clipped by these ancestors. */
export function visibleAnchorRect(anchor:HTMLElement):AnchorRect|null{
  const win=anchor.ownerDocument.defaultView;if(!win||!anchor.isConnected)return null;
  const viewport=win.visualViewport,doc=anchor.ownerDocument;const raw=anchor.getBoundingClientRect();
  const anchorStyle=win.getComputedStyle(anchor);if(anchorStyle.visibility==='hidden'||anchorStyle.visibility==='collapse'||raw.width<=0||raw.height<=0)return null;
  const x=viewport?.offsetLeft??0,y=viewport?.offsetTop??0;
  let left=Math.max(raw.left,x),top=Math.max(raw.top,y),right=Math.min(raw.right,x+(viewport?.width??doc.documentElement.clientWidth)),bottom=Math.min(raw.bottom,y+(viewport?.height??doc.documentElement.clientHeight));
  const parent=(el:Element):Element|null=>el.parentElement??((el.getRootNode() as ShadowRoot).host??null);
  const clips=(value:string)=>['auto','scroll','hidden','clip','overlay'].includes(value);
  // Native top-layer elements are painted outside their DOM ancestors. Their
  // own scrolling/paint bounds still clip ordinary descendants, but overflow
  // or transforms above that top-layer boundary cannot clip those descendants.
  if(isNativeTopLayer(anchor))return right>left&&bottom>top?{left,top,right,bottom,width:right-left,height:bottom-top}:null;
  let fixed=anchorStyle.position==='fixed';
  for(let ancestor=parent(anchor);ancestor&&ancestor!==doc.body&&ancestor!==doc.documentElement;ancestor=parent(ancestor)){
    const style=win.getComputedStyle(ancestor),paint=/(?:^|\s)(paint|strict|content)(?:\s|$)/.test(style.contain);
    const container=style.transform!=='none'||style.perspective!=='none'||style.filter!=='none'||(style.backdropFilter&&style.backdropFilter!=='none')||/(?:^|\s)(paint|layout|strict|content)(?:\s|$)/.test(style.contain)||/(?:transform|perspective|filter)/.test(style.willChange);
    const boundary=isNativeTopLayer(ancestor);if(fixed&&!container){if(boundary)break;continue;}if(fixed)fixed=false;
    if(clips(style.overflowX)||clips(style.overflowY)||paint){const a=ancestor.getBoundingClientRect(),html=ancestor as HTMLElement,sx=html.offsetWidth?a.width/html.offsetWidth:1,sy=html.offsetHeight?a.height/html.offsetHeight:1;const l=a.left+ancestor.clientLeft*sx,t=a.top+ancestor.clientTop*sy,r=l+ancestor.clientWidth*sx,b=t+ancestor.clientHeight*sy;if(paint||clips(style.overflowX)){left=Math.max(left,l);right=Math.min(right,r);}if(paint||clips(style.overflowY)){top=Math.max(top,t);bottom=Math.min(bottom,b);}}
    if(right<=left||bottom<=top)return null;if(boundary)break;if(style.position==='fixed')fixed=true;
  }
  return right>left&&bottom>top?{left,top,right,bottom,width:right-left,height:bottom-top}:null;
}
/** Position both tooltip presentations identically, including clipped viewports. */
export function placeTooltip(anchor: HTMLElement, panel: HTMLElement, requested: VqTooltipPosition, visible?:AnchorRect|null): boolean {
  const win = anchor.ownerDocument.defaultView;
  if (!win) return false;
  const viewport = win.visualViewport;
  const left=viewport?.offsetLeft??0, top=viewport?.offsetTop??0;
  const right=left+(viewport?.width??anchor.ownerDocument.documentElement.clientWidth);
  const bottom=top+(viewport?.height??anchor.ownerDocument.documentElement.clientHeight);
  const rect=visible===undefined?visibleAnchorRect(anchor):visible, gap=6, edge=6;
  if(!rect)return false;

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
