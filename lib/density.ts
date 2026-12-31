// Shared sizing tokens for every interactive component. CSS rem scales with
// user font settings; density changes geometry, not legibility. Component
// inputs (height, size) and existing style variables retain precedence.
export const controlDensity = `
:host{--_vq-density-height:2.5rem;--_vq-density-font:.875rem;--_vq-density-detail:1.5rem;
  --_vq-size:var(--vq-density-height,var(--_vq-density-height));
  --_vq-font:var(--vq-density-font-size,var(--_vq-density-font));
  --_vq-target:var(--vq-density-detail-size,var(--_vq-density-detail));
  --_vq-block-pad:var(--vq-control-padding-block,.25rem);
  --_vq-inline-pad:var(--vq-control-padding-inline,.75rem)}
:host([data-density=compact]){--_vq-density-height:2rem}
:host([data-density=large]){--_vq-density-height:3rem;--_vq-density-font:1rem}
@media(pointer:coarse){
  :host,:host([data-density=compact]),:host([data-density=large]){
    --_vq-density-height:3rem;--_vq-density-detail:2.75rem;--_vq-density-font:1rem
  }
}
`;
