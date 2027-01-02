// Internal, dependency-free vector glyphs. The existing public default strings
// designate standard icons; any other supplied string stays literal text.
export const fieldErrorIconMarkup = `
<span class="vq-feedback-icon vq-error-icon" aria-hidden="true">@if(errorIcon()==='!'){
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true">
    <circle cx="12" cy="12" r="9.2"/><path d="M12 7.5v5.6"/><circle cx="12" cy="16.6" r=".95" fill="currentColor" stroke="none"/>
  </svg>
}@else{<ng-container>{{errorIcon()}}</ng-container>}</span>`;
export const fieldWarningIconMarkup = `
<span class="vq-feedback-icon vq-warning-icon" aria-hidden="true">@if(warningIcon()==='⚠'){
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true">
    <path d="M10.25 4.8a2 2 0 0 1 3.5 0l8 13.2a2 2 0 0 1-1.75 3H4a2 2 0 0 1-1.75-3z"/><path d="M12 9v4.8"/><circle cx="12" cy="17.1" r=".95" fill="currentColor" stroke="none"/>
  </svg>
}@else{<ng-container>{{warningIcon()}}</ng-container>}</span>`;
export const fieldHelpIconMarkup = `
<span class="vq-feedback-icon vq-help-icon" aria-hidden="true">@if(helpIcon()==='ⓘ'){
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true">
    <circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="7.8" r=".95" fill="currentColor" stroke="none"/><path d="M12 11.2v5"/>
  </svg>
}@else{<ng-container>{{helpIcon()}}</ng-container>}</span>`;
export const fieldIconStyles = `
.vq-feedback-icon{
  display:inline-flex;align-items:center;justify-content:center;flex:none;
  min-inline-size:var(--vq-field-icon-size,1.125rem);
  min-block-size:var(--vq-field-icon-size,1.125rem);
  font-size:var(--vq-field-icon-size,1.125rem);line-height:1;white-space:nowrap
}
.vq-feedback-icon>svg[focusable=false]{
  display:block;width:var(--vq-field-icon-size,1.125rem);
  height:var(--vq-field-icon-size,1.125rem);flex:none;pointer-events:none;
  stroke:currentColor;stroke-width:1.8;fill:none
}
.vq-error-icon{
  color:var(--vq-error-icon-color,var(--vq-error-text,var(--vq-error,light-dark(#a9253c,#ff97a9))));
  font-weight:600
}
.vq-warning-icon{
  color:var(--vq-warning-icon-color,var(--vq-warning-text,var(--vq-warning,light-dark(#875000,#facc71))));
  font-weight:600
}
.vq-help-icon{color:var(--vq-help-icon-color,currentColor)}
@media(forced-colors:active){
  .vq-feedback-icon{color:CanvasText}
}
`;
