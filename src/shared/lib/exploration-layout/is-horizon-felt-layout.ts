/** Paper-approved Felt map shell (artboard a3U7). */
export function isHorizonFeltLayout(): boolean {
  return import.meta.env.NEXT_PUBLIC_HORIZON_FELT_LAYOUT === "true";
}