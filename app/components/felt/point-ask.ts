export const POINT_ASK_PANEL_WIDTH = 320;
export const POINT_ASK_GAP = 12;
export const POINT_ASK_PAD = 12;

export function formatLatLng(lat: number, lng: number): string {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lng >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(4)}°${ns}, ${Math.abs(lng).toFixed(4)}°${ew}`;
}

export function withPointAskLocation(
  query: string,
  lat: number,
  lng: number
): string {
  const tag = `Location: ${formatLatLng(lat, lng)}`;
  const trimmed = query.trim();
  if (!trimmed || trimmed.includes(tag)) return trimmed;
  return `${trimmed}\n\n${tag}`;
}

export function clampPointAskPanel({
  pinX,
  pinY,
  panelW,
  panelH,
  viewportW,
  viewportH,
  pad = POINT_ASK_PAD,
  gap = POINT_ASK_GAP,
}: {
  pinX: number;
  pinY: number;
  panelW: number;
  panelH: number;
  viewportW: number;
  viewportH: number;
  pad?: number;
  gap?: number;
}): { left: number; top: number } {
  const maxLeft = Math.max(pad, viewportW - pad - panelW);
  const maxTop = Math.max(pad, viewportH - pad - panelH);

  let left = pinX + gap;
  if (left > maxLeft) left = pinX - gap - panelW;
  left = Math.min(maxLeft, Math.max(pad, left));

  let top = pinY - 18;
  top = Math.min(maxTop, Math.max(pad, top));
  return { left, top };
}
